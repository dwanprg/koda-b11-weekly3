const summaryPoster = document.querySelector(".summary-poster")
const summaryBadges = document.querySelector(".summary-badges")
const summaryTitle = document.querySelector(".summary-title")
const summaryMeta = document.querySelector(".summary-meta")
const backMovieBtn = document.querySelector(".btn-back-movie")

const seatGrid = document.querySelector(".seat-grid")
const seatHint = document.querySelector(".seat-map-hint")

const orderCard = document.querySelector(".order-card")
const orderEmpty = orderCard.querySelector(".order-empty")
const orderRows = orderCard.querySelectorAll(".order-row")
const totalVal = orderCard.querySelector(".total-val")
const promoForm = orderCard.querySelector(".promo-form")
const promoInput = orderCard.querySelector(".promo-input")
const promoChips = orderCard.querySelectorAll(".promo-chip")
const promoSuggestions = orderCard.querySelector(".promo-suggestions")
const continueBtn = orderCard.querySelector(".btn-continue")

const MAX_SEATS = 8

// daftar kode promo yang tersedia
function getActivePromos() {
  const list = getData(STORAGE_KEYS.promos) || []
  return list.filter((p) => p.active !== false && p.code)
}

function findPromo(code) {
  return getActivePromos().find((p) => p.code.toUpperCase() === code) || null
}

function renderPromoChips() {
  if (!promoSuggestions) return
  promoSuggestions.textContent = ""
  const promos = getActivePromos()
  if (!promos.length) return

  promoSuggestions.append(el("span", "promo-label", "Try:"))
  promos.slice(0, 3).forEach((p) => {
    const chip = el("button", "promo-chip")
    chip.type = "button"
    const isPercent = p.type === "percent" || Boolean(p.discountPercent)
    const icon = isPercent ? "fa-solid fa-percent" : "fa-solid fa-tag"
    chip.append(el("i", icon), ` ${p.code.toUpperCase()}`)
    chip.addEventListener("click", () => applyPromo(p.code))
    promoSuggestions.append(chip)
  })
}

// state halaman
let currentShowtime = null
let currentStudio = null
let currentMovie = null
let selectedSeats = []
let appliedPromoCode = null
let toastTimer = null

// tampilkan toast sementara di pojok layar lalu hapus otomatis setelah 3 detik
function showToast(message) {
  const old = document.querySelector(".toast-success")
  if (old) old.remove()

  const toast = el("div", "toast-success")
  toast.append(el("i", "fa-regular fa-circle-check"), el("span", "", message))
  document.body.append(toast)

  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.remove(), 3000)
}

// hitung diskon (type, value, maxDiscount, minSpend)
function calculateDiscount(subtotal) {
  if (!appliedPromoCode) return 0
  const promo = findPromo(appliedPromoCode)
  if (!promo) return 0

  const minSpend = Number(promo.minSpend) || 0
  if (subtotal < minSpend) return 0

  const isPercent = promo.type === "percent" || Boolean(promo.discountPercent)
  const value = Number(promo.value ?? promo.discountPercent ?? promo.discountAmount) || 0
  let raw = isPercent ? Math.round((subtotal * value) / 100) : value

  if (isPercent && Number(promo.maxDiscount) > 0) {
    raw = Math.min(raw, Number(promo.maxDiscount))
  }
  return Math.min(subtotal, raw)
}

// format tanggal (contoh: Tue, 22 Dec)
function formatShortDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })
}

// format durasi menit ke "2h 32m"
function formatRuntime(minutes) {
  if (!minutes) return "-"
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}h ${m}m` : `${m}m`
}

// ambil rating usia US dari data TMDb (G, PG, PG-13, R)
function getAgeRating(detail) {
  const results = detail?.release_dates?.results || []
  const us = results.find((item) => item.iso_3166_1 === "US")
  const cert = us?.release_dates?.find((r) => r.certification)?.certification
  return cert || "NR"
}

// update isi movie summary card yang sudah ada di HTML
function updateMovieSummary() {
  if (summaryPoster) {
    summaryPoster.className = "summary-poster"
    summaryPoster.style.backgroundImage = `url("${getPosterUrl(currentMovie.poster_path)}")`
    summaryPoster.style.backgroundSize = "cover"
    summaryPoster.style.backgroundPosition = "center"
  }

  if (summaryTitle) summaryTitle.textContent = currentMovie.title

  if (summaryBadges) {
    const pills = summaryBadges.querySelectorAll(".summary-pill")
    if (pills[0]) {
      pills[0].textContent = ""
      pills[0].append(el("i", "fa-regular fa-calendar"), ` ${formatShortDate(currentShowtime.date)}`)
    }
    if (pills[1]) {
      pills[1].textContent = ""
      pills[1].append(el("i", "fa-regular fa-clock"), ` ${currentShowtime.time}`)
    }
    if (pills[2]) {
      pills[2].textContent = getAgeRating(currentMovie)
    }
  }

  if (summaryMeta) {
    const spans = summaryMeta.querySelectorAll("span")
    if (spans[0]) {
      spans[0].textContent = ""
      spans[0].append(el("i", "fa-solid fa-door-open"), ` ${currentStudio ? currentStudio.name : "Studio"}`)
    }
    if (spans[1]) {
      spans[1].textContent = ""
      spans[1].append(el("i", "fa-regular fa-clock"), ` ${formatRuntime(currentMovie.runtime)}`)
    }
    if (spans[2]) {
      spans[2].textContent = ""
      spans[2].append(el("i", "fa-solid fa-ticket"), ` ${formatRupiah(currentShowtime.price)} / seat`)
    }
  }

  if (backMovieBtn) {
    backMovieBtn.href = `../movie-detail.html?id=${currentMovie.id}`
  }
}

// tandai kursi HTML yang sudah ada dengan data-seat & status taken dari localStorage
function syncSeatMap() {
  if (!seatGrid) return
  const booked = currentShowtime.bookedSeats || []
  const rows = Number(currentStudio?.rows) || 6
  const cols = Number(currentStudio?.cols) || 10
  const aisleAfter = Number(currentStudio?.aisleAfter) || 0

  seatGrid.replaceChildren()

  for (let r = 0; r < rows; r++) {
    const rowLabel = String.fromCharCode(65 + r)
    const rowEl = el("div", "seat-row")
    rowEl.append(el("span", "row-label", rowLabel))

    const hasAisle = aisleAfter > 0 && aisleAfter < cols
    const splitAt = hasAisle ? aisleAfter : cols

    const makeGroup = (startCol, endCol) => {
      const group = el("div", "seat-group")
      for (let c = startCol; c <= endCol; c++) {
        const seatId = `${rowLabel}${c}`
        const btn = el("button", "seat-btn")
        btn.type = "button"
        btn.dataset.seat = seatId

        if (booked.includes(seatId)) {
          btn.classList.add("taken")
          btn.disabled = true
          btn.append(el("i", "fa-solid fa-xmark"))
        } else {
          btn.textContent = String(c)
        }
        group.append(btn)
      }
      return group
    }

    rowEl.append(makeGroup(1, splitAt))
    if (hasAisle) rowEl.append(makeGroup(splitAt + 1, cols))

    seatGrid.append(rowEl)
  }
}

// update sidebar order & tambahkan elemen dinamis (.selected-seats dan .promo-applied)
function updateOrderSidebar() {
  const count = selectedSeats.length
  const subtotal = count * currentShowtime.price
  const discount = calculateDiscount(subtotal)
  const total = Math.max(0, subtotal - discount)

  // tukar tampilan .order-empty <-> .selected-seats
  const oldTags = orderCard.querySelector(".selected-seats")
  if (oldTags) oldTags.remove()

  if (count === 0) {
    if (orderEmpty) orderEmpty.style.display = ""
  } else {
    if (orderEmpty) orderEmpty.style.display = "none"
    const tagsWrap = el("div", "selected-seats")
    selectedSeats.forEach((seat) => tagsWrap.append(el("span", "seat-tag", seat)))
    orderEmpty.after(tagsWrap)
  }

  // update baris harga kursi
  if (orderRows[0]) {
    orderRows[0].firstElementChild.textContent = `Seats (${count} × ${formatRupiah(currentShowtime.price)})`
    orderRows[0].querySelector(".order-val").textContent = formatRupiah(subtotal)
  }

  // update baris diskon promo
  if (orderRows[1]) {
    const discountVal = orderRows[1].querySelector(".order-val")
    discountVal.textContent = discount > 0 ? `- ${formatRupiah(discount)}` : formatRupiah(0)
    discountVal.classList.toggle("promo-discount", discount > 0)
  }

  // update total
  if (totalVal) totalVal.textContent = formatRupiah(total)

  // tambah/hapus badge .promo-applied di bawah .promo-suggestions
  const oldApplied = orderCard.querySelector(".promo-applied")
  if (oldApplied) oldApplied.remove()

  if (appliedPromoCode) {
    const appliedWrap = el("div", "promo-applied")
    const text = el("p", "promo-applied-text")
    text.append(
      el("i", "fa-regular fa-circle-check"),
      " ",
      el("strong", "", appliedPromoCode),
      ` applied, saving ${formatRupiah(discount)}`
    )

    const removeBtn = el("button", "promo-remove")
    removeBtn.type = "button"
    removeBtn.setAttribute("aria-label", "Remove promo")
    removeBtn.append(el("i", "fa-solid fa-xmark"))
    removeBtn.addEventListener("click", () => {
      appliedPromoCode = null
      if (promoInput) promoInput.value = ""
      updateOrderSidebar()
    })

    appliedWrap.append(text, removeBtn)
    promoSuggestions.after(appliedWrap)
  }

  // update tombol continue
  if (continueBtn) {
    continueBtn.textContent = ""
    if (count === 0) {
      continueBtn.disabled = true
      continueBtn.textContent = "Select seats to continue"
    } else {
      continueBtn.disabled = false
      continueBtn.append(el("i", "fa-solid fa-ticket"), " Continue to payment")
    }
  }

  // update teks petunjuk di bawah grid kursi
  if (seatHint) {
    seatHint.textContent = count
      ? `${count} of ${MAX_SEATS} seats selected. Prices are per seat.`
      : `Tap a seat to pick it. Max ${MAX_SEATS} seats per order.`
  }
}

// pasang promo code dari input form atau promo chip
function applyPromo(rawCode) {
  const code = (rawCode || "").trim().toUpperCase()
  if (!code) return

  if (!findPromo(code)) {
    showToast(`Promo "${code}" is invalid or inactive.`)
    return
  }

  appliedPromoCode = code
  if (promoInput) promoInput.value = code
  const discount = calculateDiscount(selectedSeats.length * currentShowtime.price)
  updateOrderSidebar()
  showToast(`Promo ${code} applied. You save ${formatRupiah(discount)}.`)
}

// event delegation untuk klik kursi di dalam grid
if (seatGrid) {
  seatGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".seat-btn")
    if (!btn || btn.disabled) return

    const seatId = btn.dataset.seat
    const index = selectedSeats.indexOf(seatId)

    if (index !== -1) {
      selectedSeats.splice(index, 1)
      btn.classList.remove("selected")
    } else {
      if (selectedSeats.length >= MAX_SEATS) {
        showToast(`Maximum ${MAX_SEATS} seats per order.`)
        return
      }
      selectedSeats.push(seatId)
      selectedSeats.sort()
      btn.classList.add("selected")
    }

    updateOrderSidebar()
  })
}

// submit form promo
if (promoForm) {
  promoForm.addEventListener("submit", (e) => {
    e.preventDefault()
    applyPromo(promoInput.value)
  })
}

// klik chip promo
promoChips.forEach((chip) => {
  chip.addEventListener("click", () => applyPromo(chip.textContent))
})

// lanjut ke payment.html sambil simpan draft booking ke localStorage
if (continueBtn) {
  continueBtn.addEventListener("click", () => {
    if (!selectedSeats.length) return
    const subtotal = selectedSeats.length * currentShowtime.price
    const discount = calculateDiscount(subtotal)

    localStorage.setItem(
      "cinepop_draft_booking",
      JSON.stringify({
        showtimeId: currentShowtime.id,
        movieId: currentMovie.id,
        movieTitle: currentMovie.title,
        posterPath: currentMovie.poster_path,
        studioName: currentStudio ? currentStudio.name : "Studio",
        date: currentShowtime.date,
        time: currentShowtime.time,
        price: currentShowtime.price,
        seats: selectedSeats,
        promoCode: appliedPromoCode,
        subtotal,
        discount,
        total: Math.max(0, subtotal - discount),
      })
    )
    window.location.href = "payment.html"
  })
}

// inisialisasi halaman: cek login, cari jadwal dari URL, lalu muat detail film dari API
async function initSeatSelection() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return
  }

  const showtimeId = new URLSearchParams(window.location.search).get("showtimeId")
  const showtimes = getData(STORAGE_KEYS.showtimes)
  const studios = getData(STORAGE_KEYS.studios)

  currentShowtime = showtimes.find((s) => String(s.id) === String(showtimeId))
  if (!currentShowtime) {
    if (summaryTitle) summaryTitle.textContent = "Showtime not found."
    return
  }

  currentStudio = studios.find((st) => String(st.id) === String(currentShowtime.studioId))

  try {
    currentMovie = await fetchMovieDetail(currentShowtime.movieId)
    document.title = `CinePop - Select Seats (${currentMovie.title})`
    renderPromoChips()
    updateMovieSummary()
    syncSeatMap()
    updateOrderSidebar()
  } catch (err) {
    console.error(err)
    if (summaryTitle) summaryTitle.textContent = "Failed to load movie details."
  }
}

initSeatSelection()
