// key localStorage
const USERS_KEY = STORAGE_KEYS.users || "cinepop_users"
const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"

// seed awal jika localStorage users masih kosong
const DEFAULT_USERS = [
  {
    id: 1,
    name: "Administrator",
    email: "admin@cinepop.net",
    role: "admin",
    joinedAt: "2026-12-17",
  },
  {
    id: 2,
    name: "Bruce",
    email: "bruce@cinepop.net",
    role: "customer",
    joinedAt: "2026-12-17",
  },
]

// elemen jQuery
const $usersSummary = $("#usersSummary")
const $usersBody = $("#usersBody")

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

function getUsers() {
  const saved = getData(USERS_KEY)
  if (saved && saved.length > 0) return saved
  saveData(USERS_KEY, DEFAULT_USERS)
  return DEFAULT_USERS
}

function updateSidebarBadges() {
  const map = {
    "badge-movies": (getData(STORAGE_KEYS.movies) || []).length,
    "badge-categories": (getData(STORAGE_KEYS.categories) || []).length,
    "badge-studios": (getData(STORAGE_KEYS.studios) || []).length,
    "badge-showtimes": (getData(STORAGE_KEYS.showtimes) || []).length,
    "badge-promos": (getData(STORAGE_KEYS.promos) || []).length,
    "badge-bookings": (getData(BOOKINGS_KEY) || []).length,
    "badge-users": getUsers().length,
  }
  $.each(map, (id, value) => {
    $(`#${id}`).text(value)
  })
}

// hitung statistik booking per user
function getUserBookingStats(user, allBookings) {
  const email = String(user.email || "").toLowerCase()
  const matched = allBookings.filter((b) => {
    const byEmail = email && String(b.customerEmail || "").toLowerCase() === email
    const byId = b.userId !== undefined && String(b.userId) === String(user.id)
    return byEmail || byId
  })

  const confirmed = matched.filter(
    (b) => String(b.status || "confirmed").toLowerCase() === "confirmed"
  )
  const seats = confirmed.reduce(
    (sum, b) => sum + (Array.isArray(b.seats) ? b.seats.length : 0),
    0
  )
  const spend = confirmed.reduce((sum, b) => sum + (Number(b.total) || 0), 0)

  return {
    totalBookings: matched.length,
    confirmedCount: confirmed.length,
    seatsCount: seats,
    confirmedSpend: spend,
  }
}

// render baris tabel users pakai jQuery (tanpa innerHTML)
function renderUsers() {
  const currentUser = getCurrentUser()
  const users = getUsers()
  const bookings = getData(BOOKINGS_KEY) || []

  const adminCount = users.filter((u) => u.role === "admin").length
  const customerCount = users.length - adminCount

  $usersSummary.text(
    `${users.length} ${users.length === 1 ? "account" : "accounts"} · ${customerCount} ${customerCount === 1 ? "customer" : "customers"} · ${adminCount} ${adminCount === 1 ? "admin" : "admins"}`
  )

  $usersBody.empty()

  if (users.length === 0) {
    $usersBody.append(
      $("<tr>").append(
        $("<td>", {
          colspan: 5,
          class: "py-8 px-4 text-center text-xs text-dark-muted",
          text: "No registered accounts yet.",
        })
      )
    )
    return
  }

  users.forEach((user) => {
    const isAdmin = user.role === "admin"
    const isCurrent =
      currentUser &&
      (String(currentUser.id) === String(user.id) ||
        String(currentUser.email || "").toLowerCase() === String(user.email || "").toLowerCase())

    const stats = getUserBookingStats(user, bookings)
    const initial = String(user.name || user.email || "?").charAt(0).toUpperCase()
    const rawDate = user.joinedAt || user.createdAt
    const joinedText = rawDate ? moment(rawDate).format("ddd, D MMM YYYY") : "-"

    // kolom USER
    const $avatar = $("<span>", {
      class: `w-9 h-9 rounded-full font-display text-sm font-extrabold flex justify-center items-center shrink-0 ${isAdmin ? "bg-sand text-dark" : "bg-accent text-footer"
        }`,
      text: initial,
    })

    const $nameLine = $("<p>", { class: "text-xs font-bold text-dark leading-snug" }).append(
      document.createTextNode(user.name || "Unnamed")
    )
    if (isCurrent) {
      $nameLine.append(" ", $("<span>", { class: "font-normal text-dark-muted", text: "(you)" }))
    }

    const $userCol = $("<div>", { class: "flex items-center gap-3" }).append(
      $avatar,
      $("<div>", { class: "flex flex-col gap-0.5" }).append(
        $nameLine,
        $("<p>", { class: "text-[11px] text-dark-muted", text: user.email || "-" })
      )
    )

    // kolom ROLE
    const $roleBadge = $("<span>", {
      class: `px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap ${isAdmin ? "bg-panel text-cream" : "bg-[#ecd6c1] text-dark"
        }`,
    }).append(
      $("<i>", { class: isAdmin ? "fa-solid fa-shield-halved text-[9px]" : "fa-regular fa-user text-[9px]" }),
      isAdmin ? " Admin" : " Customer"
    )

    // kolom BOOKINGS
    const $bookingsCol =
      stats.totalBookings > 0
        ? $("<div>", { class: "flex flex-col gap-0.5" }).append(
          $("<p>", {
            class: "text-xs font-bold text-dark",
            text: `${stats.totalBookings} ${stats.totalBookings === 1 ? "booking" : "bookings"}`,
          }),
          $("<p>", {
            class: "text-[11px] text-dark-muted",
            text: `${stats.confirmedCount} confirmed · ${stats.seatsCount} ${stats.seatsCount === 1 ? "seat" : "seats"}`,
          })
        )
        : $("<span>", { class: "text-xs text-dark-muted", text: "No bookings yet" })

    const $row = $("<tr>", { class: "border-b border-border-dark last:border-b-0" }).append(
      $("<td>", { class: "py-3 px-4 align-middle" }).append($userCol),
      $("<td>", { class: "py-3 px-4 align-middle" }).append($roleBadge),
      $("<td>", { class: "py-3 px-4 align-middle text-xs font-bold text-dark", text: joinedText }),
      $("<td>", { class: "py-3 px-4 align-middle" }).append($bookingsCol),
      $("<td>", {
        class: "py-3 px-4 align-middle font-mono text-xs font-bold text-dark",
        text: formatRupiah(stats.confirmedSpend),
      })
    )

    $usersBody.append($row)
  })
}

// inisialisasi halaman
if (guardAdmin()) {
  updateSidebarBadges()
  renderUsers()
}
