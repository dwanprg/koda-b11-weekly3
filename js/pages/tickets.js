const ticketsGrid = document.querySelector(".tickets-grid")
const ticketsStats = document.querySelector(".tickets-stats")
const filterTabsWrap = document.querySelector(".ticket-filters")

const modalBackdrop = document.querySelector(".modal-backdrop")
const modalBody = document.querySelector(".modal-body")
const modalCloseBtn = document.querySelector(".modal-close")
const modalFooterCloseBtn = document.querySelector(".btn-modal-close")
const modalPrintBtn = document.querySelector(".btn-modal-print")

const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"

// pakai activeUser biar ga bentrok sama currentUser di layout.js
let activeUser = null
let activeFilter = "all"

function isCancelledStatus(status) {
  return String(status || "").toLowerCase() === "cancelled"
}

function formatShortDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
}

function formatLongDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
}

function isUpcoming(booking) {
  if (!booking.date) return false
  const showTs = new Date(`${booking.date}T${booking.time || "00:00"}:00`).getTime()
  return showTs >= Date.now()
}

// ambil booking milik user yang lagi login
function getUserBookings() {
  const all = getData(BOOKINGS_KEY) || []
  const userKey = activeUser.id || activeUser.email
  return all.filter((b) => b.userId === userKey)
}

function updateStats(bookings) {
  if (!ticketsStats) return
  const total = bookings.length
  const confirmed = bookings.filter((b) => !isCancelledStatus(b.status)).length
  const cancelled = bookings.filter((b) => isCancelledStatus(b.status)).length
  const spent = bookings
    .filter((b) => !isCancelledStatus(b.status))
    .reduce((sum, b) => sum + (b.total || 0), 0)

  ticketsStats.textContent = `${total} bookings · ${confirmed} confirmed · ${cancelled} cancelled · ${formatRupiah(spent)} spent`
}

function createTicketCard(booking) {
  const isCancelled = booking.status === "Cancelled"
  const card = el("article", "ticket-item")

  const header = el("div", "ti-header")
  const badge = el("span", "dt-badge")
  badge.append(
    el("i", isCancelled ? "fa-regular fa-circle-xmark" : "fa-regular fa-circle-check"),
    ` ${isCancelled ? "Cancelled" : "Confirmed"}`
  )
  header.append(el("span", "ti-code", booking.bookingCode), badge)

  const body = el("div", "ti-body")
  body.append(el("h2", "ti-title", booking.movieTitle))

  const meta = el("div", "ti-meta")
  const dateRow = el("p", "ti-meta-row")
  dateRow.append(el("i", "fa-regular fa-calendar"), ` ${formatShortDate(booking.date)} · ${booking.time}`)
  const studioRow = el("p", "ti-meta-row")
  studioRow.append(el("i", "fa-solid fa-door-open"), ` ${booking.studioName}`)
  meta.append(dateRow, studioRow)

  if (booking.promoCode && booking.discount > 0) {
    const promoRow = el("p", "ti-meta-row")
    promoRow.append(el("i", "fa-solid fa-percent"), ` Promo ${booking.promoCode} · saved ${formatRupiah(booking.discount)}`)
    meta.append(promoRow)
  }

  const seatsWrap = el("div", "selected-seats")
  booking.seats.forEach((seat) => seatsWrap.append(el("span", "seat-tag", seat)))

  const footer = el("div", "ti-footer")
  const priceWrap = el("div", "ti-price")
  priceWrap.append(
    el("span", "ti-price-label", "TOTAL PAID"),
    el("span", "ti-price-val", formatRupiah(booking.total))
  )

  const actions = el("div", "ti-actions")
  const viewBtn = el("button", "btn-ti-view")
  viewBtn.type = "button"
  viewBtn.dataset.action = "view"
  viewBtn.dataset.code = booking.bookingCode
  viewBtn.append(el("i", "fa-solid fa-tag"), " View ticket")
  actions.append(viewBtn)

  // tombol cancel cuma muncul kalau belum dibatalkan
  if (!isCancelled && isUpcoming(booking)) {
    const cancelBtn = el("button", "btn-ti-cancel")
    cancelBtn.type = "button"
    cancelBtn.dataset.action = "cancel"
    cancelBtn.dataset.code = booking.bookingCode
    cancelBtn.append(el("i", "fa-regular fa-circle-xmark"), " Cancel")
    actions.append(cancelBtn)
  }

  footer.append(priceWrap, actions)
  body.append(meta, seatsWrap, footer)
  card.append(header, body)
  return card
}

function renderTickets() {
  if (!ticketsGrid) return
  const bookings = getUserBookings()
  updateStats(bookings)

  const filtered = bookings.filter((b) => {
    if (activeFilter === "confirmed") return !isCancelledStatus(b.status)
    if (activeFilter === "cancelled") return isCancelledStatus(b.status)
    return true
  })

  ticketsGrid.textContent = ""
  if (filtered.length === 0) {
    ticketsGrid.append(el("p", "order-empty", "No tickets found for this filter."))
    return
  }

  filtered.forEach((booking) => ticketsGrid.append(createTicketCard(booking)))
}

function createModalField(iconClass, labelText, valueNode, extraClass = "") {
  const field = el("div", extraClass ? `dt-field ${extraClass}` : "dt-field")
  const label = el("span", "dt-label")
  label.append(el("i", iconClass), ` ${labelText}`)
  field.append(label, valueNode)
  return field
}

// isi modal tiket digital lalu tampilkan
function handleEscClose(e) {
  if (e.key === "Escape") closeTicketModal()
}

function openTicketModal(booking) {
  if (!modalBackdrop || !modalBody) return
  const isCancelled = isCancelledStatus(booking.status)
  modalBody.textContent = ""

  const ticket = el("article", "digital-ticket")

  const dtHeader = el("div", "dt-header")
  const dtMovie = el("div", "dt-movie")
  dtMovie.append(
    el("h2", "dt-title", booking.movieTitle),
    el("p", "dt-meta", `${formatShortDate(booking.date).toUpperCase()} · ${booking.time}`)
  )
  const dtBadge = el("span", "dt-badge")
  dtBadge.append(
    el("i", isCancelled ? "fa-regular fa-circle-xmark" : "fa-regular fa-circle-check"),
    ` ${isCancelled ? "Cancelled" : "Confirmed"}`
  )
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

  // decode token Base64 jika tersedia
  if (booking.ticketToken) {
    const decoded = decodeTicketToken(booking.ticketToken)
    if (decoded) console.log("Verified Ticket Token:", decoded)
  }

  const dtGrid = el("div", "dt-grid")
  dtGrid.append(
    createModalField("fa-regular fa-calendar", "DATE", el("p", "dt-val", formatLongDate(booking.date))),
    createModalField("fa-regular fa-clock", "SHOWTIME", el("p", "dt-val", booking.time)),
    createModalField("fa-solid fa-door-open", "STUDIO", el("p", "dt-val", booking.studioName)),
    createModalField("fa-regular fa-credit-card", "TOTAL PAID", el("p", "dt-val dt-mono", formatRupiah(booking.total))),
    createModalField("fa-regular fa-credit-card", "PAYMENT METHOD", el("p", "dt-val", booking.paymentLabel || "Card"), "dt-full"),
    createModalField("fa-solid fa-grip", "SEATS", seatTags, "dt-full")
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
  modalBody.append(ticket)

  modalBackdrop.classList.remove("hidden")
  document.addEventListener("keydown", handleEscClose)
}

function closeTicketModal() {
  if (modalBackdrop) modalBackdrop.classList.add("hidden")
  document.removeEventListener("keydown", handleEscClose)
}

function cancelBooking(bookingCode) {
  const allBookings = getData(BOOKINGS_KEY) || []
  const idx = allBookings.findIndex((b) => b.bookingCode === bookingCode)
  if (idx === -1) return

  const target = allBookings[idx]
  if (!isUpcoming(target)) {
    window.alert("Past showtimes can no longer be cancelled.")
    return
  }

  const ok = window.confirm(`Cancel booking ${bookingCode}? The seats will be released.`)
  if (!ok) return

  target.status = "Cancelled"
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(allBookings))

  const showtimes = getData(STORAGE_KEYS.showtimes) || []
  const stIndex = showtimes.findIndex((s) => String(s.id) === String(target.showtimeId))
  if (stIndex !== -1) {
    const existing = showtimes[stIndex].bookedSeats || []
    showtimes[stIndex].bookedSeats = existing.filter((seat) => !target.seats.includes(seat))
    localStorage.setItem(STORAGE_KEYS.showtimes, JSON.stringify(showtimes))
  }

  renderTickets()
}

if (filterTabsWrap) {
  filterTabsWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-tab")
    if (!btn) return

    activeFilter = btn.dataset.filter
    filterTabsWrap.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.classList.toggle("active", tab === btn)
    })
    renderTickets()
  })
}

if (ticketsGrid) {
  ticketsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]")
    if (!btn) return

    const code = btn.dataset.code
    if (btn.dataset.action === "view") {
      const booking = getUserBookings().find((b) => b.bookingCode === code)
      if (booking) openTicketModal(booking)
    } else if (btn.dataset.action === "cancel") {
      cancelBooking(code)
    }
  })
}

if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeTicketModal)
if (modalFooterCloseBtn) modalFooterCloseBtn.addEventListener("click", closeTicketModal)
if (modalPrintBtn) modalPrintBtn.addEventListener("click", () => window.print())
if (modalBackdrop) {
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeTicketModal()
  })
}
// tutup modal pakai tombol Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalBackdrop && !modalBackdrop.classList.contains("hidden")) {
    closeTicketModal()
  }
})

function initTickets() {
  activeUser = getCurrentUser()
  if (!activeUser) {
    window.location.href = "../login.html"
    return
  }
  renderTickets()
}

initTickets()
