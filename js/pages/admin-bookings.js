// key localStorage
const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"

// seed awal jika localStorage bookings masih kosong
const DEFAULT_BOOKINGS = [
  {
    id: 1,
    code: "CP-DNKMN9",
    bookedAt: "2026-12-17",
    customerName: "Bruce",
    customerEmail: "bruce@cinepop.net",
    movieTitle: "Avengers: Doomsday",
    showDate: "2026-12-22",
    showTime: "12:30",
    studio: "Studio 2",
    studioName: "Studio 2 - Velvet Room",
    seats: ["D4", "D5"],
    pricePerSeat: 40000,
    promoCode: "POPCORN10",
    discount: 8000,
    total: 72000,
    paymentMethod: "Card",
    status: "confirmed",
  },
  {
    id: 2,
    code: "CP-KDZPUK",
    bookedAt: "2026-12-17",
    customerName: "Bruce",
    customerEmail: "bruce@cinepop.net",
    movieTitle: "Avengers: Doomsday",
    showDate: "2026-12-22",
    showTime: "12:30",
    studio: "Studio 2",
    studioName: "Studio 2 - Velvet Room",
    seats: ["A5", "A6"],
    pricePerSeat: 40000,
    promoCode: "",
    discount: 0,
    total: 80000,
    paymentMethod: "QRIS",
    status: "confirmed",
  },
  {
    id: 3,
    code: "CP-69V36P",
    bookedAt: "2026-12-17",
    customerName: "Bruce",
    customerEmail: "bruce@cinepop.net",
    movieTitle: "Dune: Part Three",
    showDate: "2026-12-22",
    showTime: "16:00",
    studio: "Studio 2",
    studioName: "Studio 2 - Velvet Room",
    seats: ["B4", "B5", "C4"],
    pricePerSeat: 40000,
    promoCode: "",
    discount: 0,
    total: 120000,
    paymentMethod: "Card",
    status: "confirmed",
  },
  {
    id: 4,
    code: "CP-86EWNG",
    bookedAt: "2026-12-17",
    customerName: "Bruce",
    customerEmail: "bruce@cinepop.net",
    movieTitle: "Project Hail Mary",
    showDate: "2026-12-22",
    showTime: "19:30",
    studio: "Studio 2",
    studioName: "Studio 2 - Velvet Room",
    seats: ["E7", "E8"],
    pricePerSeat: 50000,
    promoCode: "POPCORN10",
    discount: 10000,
    total: 90000,
    paymentMethod: "E-Wallet",
    status: "confirmed",
  },
]

// elemen jQuery
const $filterSearch = $("#filterSearch")
const $filterStatus = $("#filterStatus")
const $filterMovie = $("#filterMovie")
const $filterPeriod = $("#filterPeriod")
const $bookingSummary = $("#bookingSummary")
const $bookingsBody = $("#bookingsBody")

const $ticketModal = $("#ticketModal")
const $ticketModalTitle = $("#ticketModalTitle")
const $ticketCustomer = $("#ticketCustomer")
const $ticketMovie = $("#ticketMovie")
const $ticketShowShort = $("#ticketShowShort")
const $ticketStatusBadge = $("#ticketStatusBadge")
const $ticketCode = $("#ticketCode")
const $ticketDate = $("#ticketDate")
const $ticketTime = $("#ticketTime")
const $ticketStudio = $("#ticketStudio")
const $ticketTotalPaid = $("#ticketTotalPaid")
const $ticketPayment = $("#ticketPayment")
const $ticketSeats = $("#ticketSeats")
const $ticketPriceBreakdown = $("#ticketPriceBreakdown")
const $ticketFinalPrice = $("#ticketFinalPrice")
const $ticketBarcode = $("#ticketBarcode")

const $cancelModal = $("#cancelModal")
const $cancelDesc = $("#cancelDesc")
const $toastEl = $("#adminToast")
const $toastText = $("#adminToastText")

let cancellingId = null
let toastTimer = null

// batasi halaman khusus admin
function guardAdmin() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return false
  }
  if (user.role !== "admin") {
    window.location.href = "../index.html"
    return false
  }
  return true
}

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`
}

function showToast(message) {
  $toastText.text(message)
  $toastEl.removeClass("hidden").css("display", "flex").stop(true, true).hide().fadeIn(180)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    $toastEl.fadeOut(220, () => $toastEl.addClass("hidden"))
  }, 2500)
}

function getBookings() {
  const saved = getData(BOOKINGS_KEY)
  if (saved && saved.length > 0) return saved
  saveData(BOOKINGS_KEY, DEFAULT_BOOKINGS)
  return DEFAULT_BOOKINGS
}

function updateSidebarBadges() {
  const map = {
    "badge-movies": (getData(STORAGE_KEYS.movies) || []).length,
    "badge-categories": (getData(STORAGE_KEYS.categories) || []).length,
    "badge-studios": (getData(STORAGE_KEYS.studios) || []).length,
    "badge-showtimes": (getData(STORAGE_KEYS.showtimes) || []).length,
    "badge-promos": (getData(STORAGE_KEYS.promos) || []).length,
    "badge-bookings": getBookings().length,
    "badge-users": (getData(STORAGE_KEYS.users) || []).length,
  }
  $.each(map, (id, value) => {
    $(`#${id}`).text(value)
  })
}

// isi pilihan filter Movie dari daftar film yang ada di bookings
function populateMovieFilter() {
  const current = $filterMovie.val()
  const titles = [...new Set(getBookings().map((b) => b.movieTitle).filter(Boolean))].sort()
  $filterMovie.empty().append($("<option>", { value: "all", text: "All movies" }))
  titles.forEach((title) => {
    $filterMovie.append($("<option>", { value: title, text: title }))
  })
  if (current && titles.includes(current)) $filterMovie.val(current)
}

// filter data berdasarkan input user
function getFilteredBookings(allBookings) {
  const q = $filterSearch.val().trim().toLowerCase()
  const status = $filterStatus.val()
  const movie = $filterMovie.val()
  const period = $filterPeriod.val()
  const today = moment().startOf("day")

  return allBookings.filter((b) => {
    if (q) {
      const hay = `${b.code || ""} ${b.customerName || ""} ${b.customerEmail || ""} ${b.movieTitle || ""}`.toLowerCase()
      if (!hay.includes(q)) return false
    }

    const st = String(b.status || "confirmed").toLowerCase()
    if (status !== "all" && st !== status) return false
    if (movie !== "all" && b.movieTitle !== movie) return false

    if (period !== "all" && b.showDate) {
      const showDay = moment(b.showDate, "YYYY-MM-DD").startOf("day")
      if (period === "today" && !showDay.isSame(today)) return false
      if (period === "upcoming" && showDay.isBefore(today)) return false
      if (period === "past" && !showDay.isBefore(today)) return false
    }

    return true
  })
}

// render baris tabel bookings
function renderBookings() {
  const all = getBookings()
  const filtered = getFilteredBookings(all)

  const confirmedList = filtered.filter((b) => String(b.status || "confirmed").toLowerCase() === "confirmed")
  const confirmedValue = confirmedList.reduce((sum, b) => sum + (Number(b.total) || 0), 0)

  $bookingSummary.text(
    `Showing ${filtered.length} of ${all.length} bookings · ${confirmedList.length} confirmed · ${formatRupiah(confirmedValue)} confirmed value`
  )

  $bookingsBody.empty()

  if (filtered.length === 0) {
    $bookingsBody.append(
      $("<tr>").append(
        $("<td>", {
          colspan: 7,
          class: "py-8 px-4 text-center text-xs text-dark-muted",
          text: "No bookings match your filters.",
        })
      )
    )
    return
  }

  filtered.forEach((b) => {
    const isConfirmed = String(b.status || "confirmed").toLowerCase() === "confirmed"
    const seats = Array.isArray(b.seats) ? b.seats : []
    const bookedText = b.bookedAt ? moment(b.bookedAt, "YYYY-MM-DD").format("ddd, D MMM YYYY") : "-"
    const showDateText = b.showDate ? moment(b.showDate, "YYYY-MM-DD").format("ddd, D MMM") : "-"

    // kolom CODE
    const $codeCol = $("<div>", { class: "flex flex-col gap-0.5" }).append(
      $("<span>", { class: "font-mono text-xs font-bold text-dark", text: b.code || "-" }),
      $("<span>", { class: "text-[11px] text-dark-muted leading-tight", text: bookedText })
    )

    // kolom CUSTOMER
    const $customerCol = $("<div>", { class: "flex flex-col gap-0.5" }).append(
      $("<span>", { class: "text-xs font-bold text-dark", text: b.customerName || "-" }),
      $("<span>", { class: "text-[11px] text-dark-muted", text: b.customerEmail || "-" })
    )

    // kolom MOVIE & SHOW
    const $movieCol = $("<div>", { class: "flex flex-col gap-0.5 max-w-[170px]" }).append(
      $("<span>", { class: "text-xs font-bold text-dark leading-snug", text: b.movieTitle || "-" }),
      $("<span>", {
        class: "text-[11px] text-dark-muted leading-snug",
        text: `${showDateText} · ${b.showTime || "-"} · ${b.studio || "-"}`,
      })
    )

    // kolom SEATS
    const $seatsCol = $("<div>", { class: "flex flex-col gap-0.5" }).append(
      $("<span>", { class: "text-xs font-bold text-dark", text: `${seats.length} ${seats.length === 1 ? "seat" : "seats"}` }),
      $("<span>", { class: "text-[11px] text-dark-muted leading-snug max-w-[90px]", text: seats.join(", ") || "-" })
    )

    // kolom TOTAL
    const $totalCol = $("<div>", { class: "flex flex-col gap-0.5" }).append(
      $("<span>", { class: "text-xs font-bold text-dark", text: formatRupiah(b.total) })
    )
    if (b.promoCode && Number(b.discount) > 0) {
      $totalCol.append(
        $("<span>", {
          class: "text-[10px] text-dark-muted leading-tight",
          text: `${b.promoCode} - ${formatRupiah(b.discount)}`,
        })
      )
    }

    // kolom STATUS
    const $statusBadge = $("<span>", {
      class: isConfirmed
        ? "px-2.5 py-1 rounded-full bg-success-bg text-dark text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap"
        : "px-2.5 py-1 rounded-full bg-sand text-dark-muted text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap",
    }).append(
      $("<i>", { class: isConfirmed ? "fa-regular fa-circle-check" : "fa-regular fa-circle-xmark" }),
      isConfirmed ? " Confirmed" : " Cancelled"
    )

    // kolom ACTIONS
    const $ticketBtn = $("<button>", {
      type: "button",
      class: "btn-ticket px-3 py-1.5 rounded-full border border-sand bg-sand/60 text-dark text-[11px] font-bold inline-flex items-center gap-1 hover:bg-sand transition",
      "data-id": b.id,
    }).append($("<i>", { class: "fa-solid fa-ticket text-[10px]" }), " Ticket")

    const $actionsCol = $("<div>", { class: "flex flex-col gap-1.5 items-start" }).append($ticketBtn)
    if (isConfirmed) {
      const $cancelBtn = $("<button>", {
        type: "button",
        class: "btn-cancel px-3 py-1.5 rounded-full bg-danger text-cream text-[11px] font-bold inline-flex items-center gap-1 hover:bg-danger-hover transition",
        "data-id": b.id,
      }).append($("<i>", { class: "fa-regular fa-circle-xmark text-[10px]" }), " Cancel")
      $actionsCol.append($cancelBtn)
    }

    const $row = $("<tr>", { class: "border-b border-border-dark last:border-b-0" }).append(
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($codeCol),
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($customerCol),
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($movieCol),
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($seatsCol),
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($totalCol),
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($statusBadge),
      $("<td>", { class: "py-3 px-3.5 align-middle" }).append($actionsCol)
    )

    $bookingsBody.append($row)
  })
}

// generate bar visual barcode deterministik dari kode booking
function renderBarcode(code) {
  $ticketBarcode.empty()
  const seed = String(code || "CINEPOP")
  const totalBars = 48
  for (let i = 0; i < totalBars; i++) {
    const ch = seed.charCodeAt(i % seed.length)
    const widthClass = (ch + i) % 3 === 0 ? "w-[3px]" : (ch + i) % 2 === 0 ? "w-[2px]" : "w-[1px]"
    $ticketBarcode.append(
      $("<span>", { class: `${widthClass} bg-dark/85 rounded-[1px]` })
    )
  }
}

// buka modal detail tiket
function openTicketModal(booking) {
  const isConfirmed = String(booking.status || "confirmed").toLowerCase() === "confirmed"
  const seats = Array.isArray(booking.seats) ? booking.seats : []
  const unitPrice = Number(booking.pricePerSeat) || (seats.length ? Math.round((Number(booking.total) + Number(booking.discount || 0)) / seats.length) : 0)

  $ticketModalTitle.empty().append($("<i>", { class: "fa-solid fa-ticket" }), ` Booking ${booking.code}`)
  $ticketCustomer.text(`${booking.customerName || "-"} · ${booking.customerEmail || "-"}`)
  $ticketMovie.text(booking.movieTitle || "-")
  $ticketShowShort.text(
    `${booking.showDate ? moment(booking.showDate, "YYYY-MM-DD").format("ddd, D MMM") : "-"} · ${booking.showTime || "-"}`
  )

  $ticketStatusBadge
    .attr(
      "class",
      isConfirmed
        ? "px-3 py-1 rounded-full bg-success-bg text-dark text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
        : "px-3 py-1 rounded-full bg-sand text-dark-muted text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
    )
    .empty()
    .append(
      $("<i>", { class: isConfirmed ? "fa-regular fa-circle-check" : "fa-regular fa-circle-xmark" }),
      isConfirmed ? " Confirmed" : " Cancelled"
    )

  $ticketCode.text(booking.code || "-")
  $ticketDate.text(booking.showDate ? moment(booking.showDate, "YYYY-MM-DD").format("dddd, D MMMM YYYY") : "-")
  $ticketTime.text(booking.showTime || "-")
  $ticketStudio.text(booking.studioName || booking.studio || "-")
  $ticketTotalPaid.text(formatRupiah(booking.total))
  $ticketPayment.text(booking.paymentMethod || "Card")

  $ticketSeats.empty()
  seats.forEach((seat) => {
    $ticketSeats.append(
      $("<span>", {
        class: "px-2.5 py-1 rounded-full bg-dark text-cream font-mono text-[10px] font-bold",
        text: seat,
      })
    )
  })

  const parts = [`${seats.length} ${seats.length === 1 ? "seat" : "seats"} × ${formatRupiah(unitPrice)}`]
  if (booking.promoCode && Number(booking.discount) > 0) {
    parts.push(`${booking.promoCode} - ${formatRupiah(booking.discount)}`)
  }
  $ticketPriceBreakdown.text(parts.join(" · "))
  $ticketFinalPrice.text(formatRupiah(booking.total))
  renderBarcode(booking.code)

  $ticketModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
}

function closeTicketModal() {
  $ticketModal.fadeOut(150, () => $ticketModal.addClass("hidden"))
}

function openCancelModal(booking) {
  cancellingId = booking.id
  $cancelDesc.empty().append(
    "Cancel booking ",
    $("<strong>", { class: "text-dark", text: booking.code }),
    " for ",
    $("<strong>", { class: "text-dark", text: booking.movieTitle }),
    "? Its seats will be released."
  )
  $cancelModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
}

function closeCancelModal() {
  $cancelModal.fadeOut(150, () => $cancelModal.addClass("hidden"))
  cancellingId = null
}

// event delegation tombol tabel
$bookingsBody.on("click", ".btn-ticket", function () {
  const id = $(this).data("id")
  const booking = getBookings().find((b) => String(b.id) === String(id))
  if (booking) openTicketModal(booking)
})

$bookingsBody.on("click", ".btn-cancel", function () {
  const id = $(this).data("id")
  const booking = getBookings().find((b) => String(b.id) === String(id))
  if (booking) openCancelModal(booking)
})

// konfirmasi cancel booking
$("#btnConfirmCancel").on("click", () => {
  if (cancellingId === null) return
  const allBookings = getBookings()
  const target = allBookings.find((b) => String(b.id) === String(cancellingId))

  const updated = allBookings.map((b) =>
    String(b.id) === String(cancellingId) ? { ...b, status: "Cancelled" } : b
  )
  saveData(BOOKINGS_KEY, updated)

  // lepaskan kembali kursi di jadwal tayang terkait
  if (target && target.showtimeId && Array.isArray(target.seats)) {
    const showtimes = getData(STORAGE_KEYS.showtimes) || []
    const stIndex = showtimes.findIndex((s) => String(s.id) === String(target.showtimeId))
    if (stIndex !== -1) {
      const existing = showtimes[stIndex].bookedSeats || []
      showtimes[stIndex].bookedSeats = existing.filter((seat) => !target.seats.includes(seat))
      saveData(STORAGE_KEYS.showtimes, showtimes)
    }
  }

  closeCancelModal()
  renderBookings()
  showToast("Booking cancelled.")
})

// event filter & reset
$filterSearch.on("input", renderBookings)
$filterStatus.on("change", renderBookings)
$filterMovie.on("change", renderBookings)
$filterPeriod.on("change", renderBookings)

$("#btnClearFilters").on("click", () => {
  $filterSearch.val("")
  $filterStatus.val("all")
  $filterMovie.val("all")
  $filterPeriod.val("all")
  renderBookings()
})

// event modal
$("#btnCloseTicket, #btnCloseTicketFooter").on("click", closeTicketModal)
$("#btnPrintTicket").on("click", () => window.print())
$("#btnCloseCancel, #btnCancelKeep").on("click", closeCancelModal)

// inisialisasi halaman
if (guardAdmin()) {
  populateMovieFilter()
  updateSidebarBadges()
  renderBookings()
}
