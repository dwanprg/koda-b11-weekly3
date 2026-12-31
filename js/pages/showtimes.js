// key localStorage
const SHOWTIMES_KEY = STORAGE_KEYS.showtimes || "cinepop_showtimes"
const MOVIES_KEY = STORAGE_KEYS.movies || "cinepop_movies"
const STUDIOS_KEY = STORAGE_KEYS.studios || "cinepop_studios"
const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"
const CATEGORIES_KEY = STORAGE_KEYS.categories || "cinepop_categories"
const PROMOS_KEY = STORAGE_KEYS.promos || "cinepop_promos"
const USERS_KEY = STORAGE_KEYS.users || "cinepop_users"

// state halaman
const PER_PAGE = 8
let currentPage = 1
let editingId = null
let deletingId = null
let toastTimer = null

let showtimes = []
let movies = []
let studios = []
let bookings = []

// elemen filter & tabel
const filterMovieEl = document.getElementById("filterMovie")
const filterStudioEl = document.getElementById("filterStudio")
const filterPeriodEl = document.getElementById("filterPeriod")
const filterDateEl = document.getElementById("filterDate")
const btnClearFilters = document.getElementById("btnClearFilters")
const showtimesBody = document.getElementById("showtimesBody")
const paginationEl = document.getElementById("pagination")

// elemen modal form
const btnAddSchedule = document.getElementById("btnAddSchedule")
const showtimeModal = document.getElementById("showtimeModal")
const modalTitle = document.getElementById("modalTitle")
const btnCloseModal = document.getElementById("btnCloseModal")
const btnCancelModal = document.getElementById("btnCancelModal")
const showtimeForm = document.getElementById("showtimeForm")
const inputMovie = document.getElementById("inputMovie")
const inputStudio = document.getElementById("inputStudio")
const inputDate = document.getElementById("inputDate")
const inputTime = document.getElementById("inputTime")
const inputPrice = document.getElementById("inputPrice")
const overlapAlert = document.getElementById("overlapAlert")
const overlapAlertText = document.getElementById("overlapAlertText")
const btnSaveShowtime = document.getElementById("btnSaveShowtime")

// elemen modal hapus & toast
const deleteModal = document.getElementById("deleteModal")
const deleteDesc = document.getElementById("deleteDesc")
const btnCloseDelete = document.getElementById("btnCloseDelete")
const btnCancelDelete = document.getElementById("btnCancelDelete")
const btnConfirmDelete = document.getElementById("btnConfirmDelete")
const toastEl = document.getElementById("adminToast")
const toastTextEl = document.getElementById("adminToastText")

// hitung kapasitas studio (dukung rows*cols maupun field capacity)
function getStudioCapacity(studio) {
  if (!studio) return 60
  return Number(studio.capacity) || (Number(studio.rows) * Number(studio.cols)) || 60
}

// simpan jadwal ke localStorage
function saveShowtimes() {
  localStorage.setItem(SHOWTIMES_KEY, JSON.stringify(showtimes))
}

// tampilkan notifikasi toast
function showToast(msg) {
  toastTextEl.textContent = msg
  toastEl.classList.remove("hidden")
  toastEl.classList.add("inline-flex")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden")
    toastEl.classList.remove("inline-flex")
  }, 2500)
}

// format hari relatif dengan Moment.js
function formatDayLabel(dateStr) {
  if (!dateStr) return "-"
  const target = moment(dateStr, "YYYY-MM-DD")
  if (target.isSame(moment(), "day")) return "Today"
  if (target.isSame(moment().add(1, "day"), "day")) return "Tomorrow"
  return target.format("ddd, D MMM")
}

// format tanggal lengkap dengan Moment.js
function formatFullDate(dateStr) {
  if (!dateStr) return "-"
  return moment(dateStr, "YYYY-MM-DD").format("ddd, D MMM YYYY")
}

// format menit ke jam & menit
function formatDuration(mins) {
  const m = Number(mins) || 120
  const h = Math.floor(m / 60)
  const r = m % 60
  return h > 0 ? `${h}h ${r}m` : `${r}m`
}

// hitung rentang waktu mulai & selesai dengan Moment.js
function getSlotRange(dateStr, timeStr, durationMins) {
  const start = moment(`${dateStr} ${timeStr || "00:00"}`, "YYYY-MM-DD HH:mm")
  const end = start.clone().add(Number(durationMins) || 120, "minutes")
  return { start: start.valueOf(), end: end.valueOf() }
}

// ambil URL poster dengan fallback
function resolvePosterUrl(item) {
  const movie = movies.find((m) => String(m.id) === String(item.movieId))
  const booking = bookings.find((b) => String(b.movieId) === String(item.movieId))
  const raw =
    item.posterPath ||
    item.poster ||
    movie?.posterPath ||
    movie?.poster_path ||
    movie?.poster ||
    booking?.posterPath ||
    ""

  if (!raw) return ""
  if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("../")) return raw
  if (raw.startsWith("/")) return `https://image.tmdb.org/t/p/w200${raw}`
  return `../${raw}`
}

// ambil durasi film
function getMovieDuration(movieId, fallback) {
  const movie = movies.find((m) => String(m.id) === String(movieId))
  return Number(fallback || movie?.duration || movie?.runtime) || 120
}

// perbarui angka badge di sidebar
function updateSidebarBadges() {
  const counts = {
    "movies.html": movies.length,
    "categories.html": (getData(CATEGORIES_KEY) || []).length,
    "studios.html": studios.length,
    "showtimes.html": showtimes.length,
    "promos.html": (getData(PROMOS_KEY) || []).length,
    "bookings.html": bookings.length,
    "users.html": (getData(USERS_KEY) || []).length,
  }

  document.querySelectorAll(".sidebar-nav .sidebar-link").forEach((link) => {
    const href = link.getAttribute("href")
    const badge = link.querySelector(".sidebar-badge")
    if (badge && Object.hasOwn(counts, href)) {
      badge.textContent = counts[href]
    }
  })
}

// isi dropdown filter & modal form
function populateOptions() {
  const allMoviesOpt = el("option", "", "All movies")
  allMoviesOpt.value = ""
  filterMovieEl.replaceChildren(allMoviesOpt)
  inputMovie.replaceChildren()

  movies.forEach((m) => {
    const optF = el("option", "", m.title || "Untitled")
    optF.value = String(m.id)
    filterMovieEl.append(optF)

    const optM = el("option", "", m.title || "Untitled")
    optM.value = String(m.id)
    inputMovie.append(optM)
  })

  const allStudiosOpt = el("option", "", "All studios")
  allStudiosOpt.value = ""
  filterStudioEl.replaceChildren(allStudiosOpt)
  inputStudio.replaceChildren()

  studios.forEach((s) => {
    const optF = el("option", "", s.name || `Studio ${s.id}`)
    optF.value = String(s.id)
    filterStudioEl.append(optF)

    const optS = el("option", "", `${s.name || "Studio"} (${getStudioCapacity(s)} seats)`)
    optS.value = String(s.id)
    inputStudio.append(optS)
  })
}

// validasi bentrok jadwal di studio yang sama (membaca via FormData)
function checkOverlap() {
  const { movieId, studioId, date, time } = Object.fromEntries(new FormData(showtimeForm))

  if (!movieId || !studioId || !date || !time) {
    overlapAlert.classList.add("hidden")
    overlapAlert.classList.remove("flex")
    btnSaveShowtime.disabled = false
    return false
  }

  const newSlot = getSlotRange(date, time, getMovieDuration(movieId))

  const conflict = showtimes.find((st) => {
    if (editingId !== null && String(st.id) === String(editingId)) return false
    if (String(st.studioId) !== String(studioId)) return false
    if (st.date !== date) return false

    const existing = getSlotRange(st.date, st.time, getMovieDuration(st.movieId, st.duration))
    return newSlot.start < existing.end && newSlot.end > existing.start
  })

  if (conflict) {
    const title =
      conflict.movieTitle ||
      movies.find((m) => String(m.id) === String(conflict.movieId))?.title ||
      "another movie"
    overlapAlertText.textContent = `Overlaps with ${title} at ${conflict.time} (${formatDayLabel(conflict.date)}) in this studio. Pick another time or studio.`
    overlapAlert.classList.remove("hidden")
    overlapAlert.classList.add("flex")
    btnSaveShowtime.disabled = true
    return true
  }

  overlapAlert.classList.add("hidden")
  overlapAlert.classList.remove("flex")
  btnSaveShowtime.disabled = false
  return false
}

// filter dan urutkan jadwal
function getFilteredShowtimes() {
  const movieFilter = filterMovieEl.value
  const studioFilter = filterStudioEl.value
  const periodFilter = filterPeriodEl.value
  const dateFilter = filterDateEl.value
  const now = moment().valueOf()

  return showtimes
    .filter((st) => {
      if (movieFilter && String(st.movieId) !== movieFilter) return false
      if (studioFilter && String(st.studioId) !== studioFilter) return false
      if (dateFilter && st.date !== dateFilter) return false

      const startTs = getSlotRange(st.date, st.time, st.duration).start
      if (periodFilter === "upcoming" && startTs < now) return false
      if (periodFilter === "past" && startTs >= now) return false
      return true
    })
    .sort((a, b) => getSlotRange(a.date, a.time).start - getSlotRange(b.date, b.time).start)
}

// render tombol pagination
function renderPagination(totalItems) {
  paginationEl.replaceChildren()
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE))
  if (totalPages <= 1) return

  const baseBtn = "w-8 h-8 rounded-full border border-sand text-xs font-bold flex justify-center items-center transition disabled:opacity-40 disabled:cursor-not-allowed"
  const normalBtn = `${baseBtn} bg-cream-light text-dark hover:bg-sand`
  const activeBtn = `${baseBtn} bg-accent border-accent text-footer`

  const prevBtn = el("button", normalBtn)
  prevBtn.type = "button"
  prevBtn.append(el("i", "fa-solid fa-arrow-left"))
  prevBtn.disabled = currentPage === 1
  prevBtn.addEventListener("click", () => {
    currentPage--
    renderTable()
  })
  paginationEl.append(prevBtn)

  for (let i = 1; i <= totalPages; i++) {
    const btn = el("button", i === currentPage ? activeBtn : normalBtn, String(i))
    btn.type = "button"
    btn.addEventListener("click", () => {
      currentPage = i
      renderTable()
    })
    paginationEl.append(btn)
  }

  const nextBtn = el("button", normalBtn)
  nextBtn.type = "button"
  nextBtn.append(el("i", "fa-solid fa-arrow-right"))
  nextBtn.disabled = currentPage === totalPages
  nextBtn.addEventListener("click", () => {
    currentPage++
    renderTable()
  })
  paginationEl.append(nextBtn)
}

// render isi tabel jadwal
function renderTable() {
  const filtered = getFilteredShowtimes()
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  if (currentPage > totalPages) currentPage = totalPages

  const startIdx = (currentPage - 1) * PER_PAGE
  const pageItems = filtered.slice(startIdx, startIdx + PER_PAGE)

  showtimesBody.replaceChildren()

  if (pageItems.length === 0) {
    const tr = el("tr")
    const td = el("td", "py-4 text-[11px] text-dark-muted", "No schedules found.")
    td.colSpan = 4
    tr.append(td)
    showtimesBody.append(tr)
    renderPagination(0)
    return
  }

  pageItems.forEach((st, idx) => {
    const studio = studios.find((s) => String(s.id) === String(st.studioId))
    const movie = movies.find((m) => String(m.id) === String(st.movieId))
    const booking = bookings.find((b) => String(b.movieId) === String(st.movieId))

    const title = st.movieTitle || movie?.title || booking?.movieTitle || "Untitled"
    const studioName = st.studioName || studio?.name || `Studio ${st.studioId}`
    const duration = formatDuration(getMovieDuration(st.movieId, st.duration))
    const capacity = st.totalSeats || getStudioCapacity(studio)
    const booked = Array.isArray(st.bookedSeats) ? st.bookedSeats.length : 0
    const pct = Math.min(100, Math.round((booked / capacity) * 100))

    const isLast = idx === pageItems.length - 1
    const tdBorder = isLast ? "pt-3 pr-2.5" : "py-3 pr-2.5 border-b border-border-dark"

    const tr = el("tr")

    // kolom movie
    const tdMovie = el("td", `${tdBorder} align-middle`)
    const movieCell = el("div", "flex items-center gap-2.5")
    const poster = el("div", "w-8 h-[46px] rounded-md bg-footer bg-cover bg-center bg-no-repeat shrink-0")
    const posterUrl = resolvePosterUrl(st)
    if (posterUrl) poster.style.backgroundImage = `url("${posterUrl}")`

    const movieMeta = el("div")
    movieMeta.append(
      el("p", "text-xs font-bold text-dark", title),
      el("p", "text-[11px] text-dark-muted", `${studioName} · ${duration}`)
    )
    movieCell.append(poster, movieMeta)
    tdMovie.append(movieCell)

    // kolom waktu & harga
    const tdWhen = el("td", `${tdBorder} align-middle`)
    tdWhen.append(
      el("p", "text-xs font-bold text-dark", `${formatDayLabel(st.date)} · ${st.time || "-"}`),
      el("p", "text-[11px] text-dark-muted", `${formatFullDate(st.date)} · ${formatRupiah(st.price || 0)}`)
    )

    // kolom okupansi kursi
    const tdOcc = el("td", `${tdBorder} align-middle`)
    const occWrap = el("div", "flex items-center gap-2")
    const bar = el("div", "w-[72px] h-1.5 rounded-full bg-sand overflow-hidden")
    const fill = el("div", "h-full rounded-full bg-accent")
    fill.style.width = `${pct}%`
    bar.append(fill)
    occWrap.append(bar, el("span", "font-mono text-[11px] text-dark-muted", `${booked}/${capacity}`))
    tdOcc.append(occWrap, el("p", "text-[11px] text-dark-muted", `${Math.max(0, capacity - booked)} seats left`))

    // kolom aksi
    const tdActions = el("td", `${isLast ? "pt-3" : "py-3 border-b border-border-dark"} align-middle`)
    const actionWrap = el("div", "inline-flex items-center gap-1.5")

    const editBtn = el("button", "px-3 py-1.5 rounded-full bg-sand text-dark text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-sand-hover transition")
    editBtn.type = "button"
    editBtn.append(el("i", "fa-regular fa-pen-to-square"), " Edit")
    editBtn.addEventListener("click", () => openFormModal(st))

    const delBtn = el("button", "px-3 py-1.5 rounded-full bg-danger text-cream text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-danger-hover transition")
    delBtn.type = "button"
    delBtn.append(el("i", "fa-regular fa-trash-can"), " Delete")
    delBtn.addEventListener("click", () => openDeleteModal(st, title, studioName))

    actionWrap.append(editBtn, delBtn)
    tdActions.append(actionWrap)

    tr.append(tdMovie, tdWhen, tdOcc, tdActions)
    showtimesBody.append(tr)
  })

  renderPagination(filtered.length)
}

// buka modal tambah / edit
function openFormModal(item = null) {
  editingId = item ? item.id : null
  modalTitle.replaceChildren(el("i", "fa-regular fa-calendar"), item ? " Edit showtime" : " Add showtime")
  btnSaveShowtime.replaceChildren(el("i", "fa-regular fa-floppy-disk"), item ? " Save changes" : " Add showtime")

  if (item) {
    inputMovie.value = String(item.movieId)
    inputStudio.value = String(item.studioId)
    inputDate.value = item.date || moment().format("YYYY-MM-DD")
    inputTime.value = item.time || "14:00"
    inputPrice.value = item.price || 50000
  } else {
    inputDate.value = moment().format("YYYY-MM-DD")
    inputTime.value = "14:00"
    inputPrice.value = 50000
  }

  checkOverlap()
  showtimeModal.classList.remove("hidden")
  showtimeModal.classList.add("flex")
}

// tutup modal form
function closeFormModal() {
  showtimeModal.classList.add("hidden")
  showtimeModal.classList.remove("flex")
  editingId = null
}

// buka modal konfirmasi hapus
function openDeleteModal(item, title, studioName) {
  deletingId = item.id
  deleteDesc.textContent = `Delete ${title} at ${item.time} on ${formatFullDate(item.date)} (${studioName})? This cannot be undone.`
  deleteModal.classList.remove("hidden")
  deleteModal.classList.add("flex")
}

// tutup modal hapus
function closeDeleteModal() {
  deleteModal.classList.add("hidden")
  deleteModal.classList.remove("flex")
  deletingId = null
}

// simpan data baru atau hasil edit dengan FormData
showtimeForm.addEventListener("submit", (e) => {
  e.preventDefault()
  if (checkOverlap()) return

  const data = Object.fromEntries(new FormData(showtimeForm))
  const movie = movies.find((m) => String(m.id) === String(data.movieId))
  const studio = studios.find((s) => String(s.id) === String(data.studioId))

  const payload = {
    movieId: Number(data.movieId) || data.movieId,
    movieTitle: movie?.title || "Untitled",
    posterPath: movie?.posterPath || movie?.poster_path || movie?.poster || "",
    duration: Number(movie?.duration || movie?.runtime) || 120,
    studioId: Number(data.studioId) || data.studioId,
    studioName: studio?.name || `Studio ${data.studioId}`,
    totalSeats: getStudioCapacity(studio),
    date: data.date,
    time: data.time,
    price: Number(data.price) || 50000,
  }

  if (editingId !== null) {
    showtimes = showtimes.map((st) =>
      String(st.id) === String(editingId) ? { ...st, ...payload } : st
    )
    showToast("Showtime updated.")
  } else {
    const nextId = showtimes.reduce((max, st) => Math.max(max, Number(st.id) || 0), 0) + 1
    showtimes.push({ id: nextId, ...payload, bookedSeats: [] })
    showToast("Showtime added.")
  }

  saveShowtimes()
  updateSidebarBadges()
  renderTable()
  closeFormModal()
})

// hapus jadwal terpilih
btnConfirmDelete.addEventListener("click", () => {
  if (deletingId === null) return
  showtimes = showtimes.filter((st) => String(st.id) !== String(deletingId))
  saveShowtimes()
  updateSidebarBadges()
  renderTable()
  closeDeleteModal()
  showToast("Showtime deleted.")
})

  // listener filter
  ;[filterMovieEl, filterStudioEl, filterPeriodEl, filterDateEl].forEach((ctrl) => {
    ctrl.addEventListener("change", () => {
      currentPage = 1
      renderTable()
    })
  })

btnClearFilters.addEventListener("click", () => {
  filterMovieEl.value = ""
  filterStudioEl.value = ""
  filterPeriodEl.value = "upcoming"
  filterDateEl.value = ""
  currentPage = 1
  renderTable()
})

  // cek bentrok otomatis saat input diubah
  ;[inputMovie, inputStudio, inputDate, inputTime].forEach((ctrl) => {
    ctrl.addEventListener("change", checkOverlap)
  })

// listener tombol modal
btnAddSchedule.addEventListener("click", () => openFormModal(null))
btnCloseModal.addEventListener("click", closeFormModal)
btnCancelModal.addEventListener("click", closeFormModal)
btnCloseDelete.addEventListener("click", closeDeleteModal)
btnCancelDelete.addEventListener("click", closeDeleteModal)

// inisialisasi halaman
function initShowtimes() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return
  }
  if (user.role !== "admin") {
    window.location.href = "../index.html"
    return
  }

  showtimes = getData(SHOWTIMES_KEY) || []
  movies = getData(MOVIES_KEY) || []
  studios = getData(STUDIOS_KEY) || []
  bookings = getData(BOOKINGS_KEY) || []

  populateOptions()
  updateSidebarBadges()
  renderTable()
}

initShowtimes()
