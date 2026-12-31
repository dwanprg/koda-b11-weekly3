const mainEl = document.querySelector("main")

const summaryPoster = document.querySelector(".summary-poster")
const summaryBadges = document.querySelector(".summary-badges")
const summaryTitle = document.querySelector(".summary-title")
const summaryMeta = document.querySelector(".summary-meta")
const backMovieBtn = document.querySelector(".btn-back-movie")

const paymentGrid = document.querySelector(".payment-grid")
const selectedSeatsWrap = document.querySelector(".selected-seats")
const orderRows = document.querySelectorAll(".order-row")
const totalVal = document.querySelector(".total-val")
const promoAppliedBox = document.querySelector(".promo-applied")
const promoAppliedText = document.querySelector(".promo-applied-text")
const confirmBtn = document.querySelector(".btn-continue")
const backSeatsBtn = document.querySelector(".btn-back-seats")

const PAYMENT_LABELS = {
  card: "Card",
  bank: "Bank transfer",
  qris: "QRIS",
  ewallet: "E-wallet",
}

const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"

let draftBooking = null
let selectedMethod = "card"

function formatShortDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })
}

function formatLongDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

// bikin kode CP-XXXXXX
function generateBookingCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = "CP-"
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

function createTicketField(iconClass, labelText, valueNode, extraClass = "") {
  const field = el("div", extraClass ? `dt-field ${extraClass}` : "dt-field")
  const label = el("span", "dt-label")
  label.append(el("i", iconClass), ` ${labelText}`)
  field.append(label, valueNode)
  return field
}

function updateMovieSummary() {
  if (summaryPoster && draftBooking.posterPath) {
    summaryPoster.className = "summary-poster"
    summaryPoster.style.backgroundImage = `url("${getPosterUrl(draftBooking.posterPath)}")`
    summaryPoster.style.backgroundSize = "cover"
    summaryPoster.style.backgroundPosition = "center"
  }

  if (summaryTitle) summaryTitle.textContent = draftBooking.movieTitle

  if (summaryBadges) {
    const pills = summaryBadges.querySelectorAll(".summary-pill")
    if (pills[0]) {
      pills[0].textContent = ""
      pills[0].append(el("i", "fa-regular fa-calendar"), ` ${formatShortDate(draftBooking.date)}`)
    }
    if (pills[1]) {
      pills[1].textContent = ""
      pills[1].append(el("i", "fa-regular fa-clock"), ` ${draftBooking.time}`)
    }
    if (pills[2]) pills[2].textContent = draftBooking.ageRating || "NR"
  }

  if (summaryMeta) {
    const spans = summaryMeta.querySelectorAll("span")
    if (spans[0]) {
      spans[0].textContent = ""
      spans[0].append(el("i", "fa-solid fa-door-open"), ` ${draftBooking.studioName}`)
    }
    if (spans[1]) {
      spans[1].textContent = ""
      spans[1].append(el("i", "fa-regular fa-clock"), ` ${draftBooking.seats.length} seats`)
    }
    if (spans[2]) {
      spans[2].textContent = ""
      spans[2].append(el("i", "fa-solid fa-ticket"), ` ${formatRupiah(draftBooking.price)} / seat`)
    }
  }

  if (backMovieBtn) backMovieBtn.href = `../movie-detail.html?id=${draftBooking.movieId}`
  if (backSeatsBtn) backSeatsBtn.href = `seat-selection.html?showtimeId=${draftBooking.showtimeId}`
}

function updateOrderSidebar() {
  if (selectedSeatsWrap) {
    selectedSeatsWrap.textContent = ""
    draftBooking.seats.forEach((seat) => {
      selectedSeatsWrap.append(el("span", "seat-tag", seat))
    })
  }

  if (orderRows[0]) {
    orderRows[0].firstElementChild.textContent = `Seats (${draftBooking.seats.length} × ${formatRupiah(draftBooking.price)})`
    orderRows[0].querySelector(".order-val").textContent = formatRupiah(draftBooking.subtotal)
  }

  if (orderRows[1]) {
    const discountVal = orderRows[1].querySelector(".order-val")
    const hasDiscount = draftBooking.discount > 0
    discountVal.textContent = hasDiscount ? `- ${formatRupiah(draftBooking.discount)}` : formatRupiah(0)
    discountVal.classList.toggle("promo-discount", hasDiscount)
  }

  if (totalVal) totalVal.textContent = formatRupiah(draftBooking.total)

  if (promoAppliedBox && promoAppliedText) {
    if (draftBooking.promoCode && draftBooking.discount > 0) {
      promoAppliedBox.style.display = ""
      promoAppliedText.textContent = ""
      promoAppliedText.append(
        el("i", "fa-regular fa-circle-check"),
        " ",
        el("strong", "", draftBooking.promoCode),
        ` applied, saving ${formatRupiah(draftBooking.discount)}`
      )
    } else {
      promoAppliedBox.style.display = "none"
    }
  }
}

// ganti isi <main> ke tiket digital
function renderConfirmedView(booking) {
  if (!mainEl) return
  document.title = `CinePop - Payment Confirmed (${booking.bookingCode})`
  mainEl.textContent = ""

  const section = el("section", "confirmed-section")

  const header = el("div", "confirmed-header")
  const iconWrap = el("div", "confirmed-icon")
  iconWrap.append(el("i", "fa-solid fa-check"))
  header.append(
    iconWrap,
    el("h1", "confirmed-title", "Payment confirmed!"),
    el(
      "p",
      "confirmed-sub",
      `Booking ${booking.bookingCode} is confirmed with ${booking.paymentLabel}. ${booking.seats.length} seats at ${booking.time}.`
    )
  )

  const ticket = el("article", "digital-ticket")

  const dtHeader = el("div", "dt-header")
  const dtMovie = el("div", "dt-movie")
  dtMovie.append(
    el("h2", "dt-title", booking.movieTitle),
    el("p", "dt-meta", `${formatShortDate(booking.date).toUpperCase()} · ${booking.time}`)
  )
  const dtBadge = el("span", "dt-badge")
  dtBadge.append(el("i", "fa-regular fa-circle-check"), " Confirmed")
  dtHeader.append(dtMovie, dtBadge)

  const dividerWrap = el("div", "dt-divider-wrap")
  dividerWrap.append(
    el("span", "dt-notch dt-notch-left"),
    el("div", "dt-divider"),
    el("span", "dt-notch dt-notch-right")
  )

  const dtBody = el("div", "dt-body")

  const codeGroup = el("div", "dt-code-group")
  const codeLabel = el("span", "dt-label")
  codeLabel.append(el("i", "fa-solid fa-tag"), " BOOKING CODE")
  codeGroup.append(codeLabel, el("p", "dt-code", booking.bookingCode))

  // pakai cloneNode(true) dari 1 template tag kursi
  const seatTags = el("div", "selected-seats")
  const seatTemplate = el("span", "seat-tag")
  booking.seats.forEach((seat) => {
    const tag = seatTemplate.cloneNode(true)
    tag.textContent = seat
    seatTags.append(tag)
  })

  const dtGrid = el("div", "dt-grid")
  dtGrid.append(
    createTicketField("fa-regular fa-calendar", "DATE", el("p", "dt-val", formatLongDate(booking.date))),
    createTicketField("fa-regular fa-clock", "SHOWTIME", el("p", "dt-val", booking.time)),
    createTicketField("fa-solid fa-door-open", "STUDIO", el("p", "dt-val", booking.studioName)),
    createTicketField("fa-regular fa-credit-card", "TOTAL PAID", el("p", "dt-val dt-mono", formatRupiah(booking.total))),
    createTicketField("fa-regular fa-credit-card", "PAYMENT METHOD", el("p", "dt-val", booking.paymentLabel), "dt-full"),
    createTicketField("fa-solid fa-grip", "SEATS", seatTags, "dt-full")
  )

  const dtSummary = el("div", "dt-summary")
  const breakdown = el("p", "dt-breakdown")
  breakdown.append(`${booking.seats.length} seats × ${formatRupiah(booking.price)}`)
  if (booking.promoCode && booking.discount > 0) {
    breakdown.append(" · ", el("span", "dt-promo", `${booking.promoCode} - ${formatRupiah(booking.discount)}`))
  }
  dtSummary.append(breakdown, el("span", "dt-total", formatRupiah(booking.total)))

  const barcodeWrap = el("div", "dt-barcode-wrap")
  const barcode = el("div", "dt-barcode")
  barcode.setAttribute("aria-label", "Ticket barcode")
  barcodeWrap.append(
    barcode,
    el("p", "dt-hint", "Show this code at the door and arrive 10 minutes before showtime.")
  )

  dtBody.append(codeGroup, dtGrid, dtSummary, barcodeWrap)
  ticket.append(dtHeader, dividerWrap, dtBody)

  const actions = el("div", "confirmed-actions")

  const ticketsLink = el("a", "btn-ticket-primary")
  ticketsLink.href = "tickets.html"
  ticketsLink.append(el("i", "fa-solid fa-tag"), " My Tickets")

  const printBtn = el("button", "btn-ticket-secondary")
  printBtn.type = "button"
  printBtn.append(el("i", "fa-solid fa-print"), " Print ticket")
  printBtn.addEventListener("click", () => window.print())

  const moviesLink = el("a", "btn-ticket-link")
  moviesLink.href = "../movies.html"
  moviesLink.append(el("i", "fa-solid fa-arrow-left"), " Back to movies")

  actions.append(ticketsLink, printBtn, moviesLink)

  section.append(header, ticket, actions)
  mainEl.append(section)
}

if (paymentGrid) {
  paymentGrid.addEventListener("change", (e) => {
    const radio = e.target.closest('input[name="payment-method"]')
    if (!radio) return

    selectedMethod = radio.value

    paymentGrid.querySelectorAll(".payment-option").forEach((option) => {
      const isSelected = option.contains(radio)
      option.classList.toggle("selected", isSelected)

      const oldCheck = option.querySelector(".payment-check")
      if (oldCheck) oldCheck.remove()

      if (isSelected) {
        option.append(el("i", "fa-regular fa-circle-check payment-check"))
      }
    })
  })
}

if (confirmBtn) {
  confirmBtn.addEventListener("click", () => {
    const user = getCurrentUser()
    if (!user || !draftBooking) return

    // tandai kursi jadi booked
    const showtimes = getData(STORAGE_KEYS.showtimes) || []
    const stIndex = showtimes.findIndex((s) => String(s.id) === String(draftBooking.showtimeId))
    if (stIndex !== -1) {
      const existing = showtimes[stIndex].bookedSeats || []
      showtimes[stIndex].bookedSeats = Array.from(new Set([...existing, ...draftBooking.seats]))
      localStorage.setItem(STORAGE_KEYS.showtimes, JSON.stringify(showtimes))
    }

    const bookingCode = generateBookingCode()
    const displayName = user.fullname || user.name || "Customer"
    const newBooking = {
      ...draftBooking,
      id: Date.now(),
      code: bookingCode,
      bookingCode,
      userId: user.id || user.email,
      userName: displayName,
      customerName: displayName,
      customerEmail: user.email || "",
      showDate: draftBooking.date,
      showTime: draftBooking.time,
      pricePerSeat: draftBooking.price,
      paymentMethod: PAYMENT_LABELS[selectedMethod] || "Card",
      paymentLabel: PAYMENT_LABELS[selectedMethod] || "Card",
      status: "Confirmed",
      bookedAt: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    }

    newBooking.ticketToken = encodeTicketToken(newBooking)

    const bookings = getData(BOOKINGS_KEY) || []
    bookings.unshift(newBooking)
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))

    if (draftBooking.promoCode && draftBooking.discount > 0) {
      const promos = getData(STORAGE_KEYS.promos) || []
      const updatedPromos = promos.map((p) =>
        p.code.toUpperCase() === draftBooking.promoCode.toUpperCase()
          ? { ...p, used: (Number(p.used) || 0) + 1 }
          : p
      )
      localStorage.setItem(STORAGE_KEYS.promos, JSON.stringify(updatedPromos))
    }

    localStorage.removeItem("cinepop_draft_booking")

    // update URL biar aman waktu di-refresh
    history.replaceState(null, "", `payment.html?code=${bookingCode}`)
    renderConfirmedView(newBooking)
    window.scrollTo({ top: 0, behavior: "smooth" })
  })
}

function initPayment() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return
  }

  // kalau sudah ada ?code= langsung tampilkan tiket
  const code = new URLSearchParams(window.location.search).get("code")
  if (code) {
    const bookings = getData(BOOKINGS_KEY) || []
    const found = bookings.find((b) => b.bookingCode === code)
    if (found) {
      renderConfirmedView(found)
      return
    }
  }

  const rawDraft = localStorage.getItem("cinepop_draft_booking")
  if (!rawDraft) {
    window.location.href = "../movies.html"
    return
  }

  draftBooking = JSON.parse(rawDraft)
  updateMovieSummary()
  updateOrderSidebar()
}

initPayment()
