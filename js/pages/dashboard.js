// key localStorage
const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"
const USERS_KEY = STORAGE_KEYS.users || "cinepop_users"
const MOVIES_KEY = STORAGE_KEYS.movies || "cinepop_movies"
const CATEGORIES_KEY = STORAGE_KEYS.categories || "cinepop_categories"
const STUDIOS_KEY = STORAGE_KEYS.studios || "cinepop_studios"
const PROMOS_KEY = STORAGE_KEYS.promos || "cinepop_promos"

// hindari bentrok dengan currentUser di layout.js
let activeUser = null

// elemen DOM
const pageSubEl = document.querySelector(".admin-page-sub")
const statCards = document.querySelectorAll(".stats-grid .admin-stat-card")
const upcomingBody = document.querySelector(".dashboard-grid .admin-table tbody")
const topMoviesList = document.querySelector(".top-movies-list")
const allTables = document.querySelectorAll(".admin-main .admin-table tbody")

function isCancelledStatus(status) {
  return String(status || "").toLowerCase() === "cancelled"
}

const recentBody = allTables[allTables.length - 1]

// cek hari ini
function isToday(dateStr) {
  const today = new Date()
  const y = today.getFullYear()
  const m = String(today.getMonth() + 1).padStart(2, "0")
  const d = String(today.getDate()).padStart(2, "0")
  return dateStr === `${y}-${m}-${d}`
}

// cek besok
function isTomorrow(dateStr) {
  const tmr = new Date()
  tmr.setDate(tmr.getDate() + 1)
  const y = tmr.getFullYear()
  const m = String(tmr.getMonth() + 1).padStart(2, "0")
  const d = String(tmr.getDate()).padStart(2, "0")
  return dateStr === `${y}-${m}-${d}`
}

// format label tanggal
function formatDayLabel(dateStr) {
  if (!dateStr) return "-"
  if (isToday(dateStr)) return "Today"
  if (isTomorrow(dateStr)) return "Tomorrow"
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })
}

// ubah jadwal ke timestamp
function getShowtimeTimestamp(st) {
  return new Date(`${st.date}T${st.time || "00:00"}:00`).getTime()
}

// cari URL poster (fallback ke movies dan bookings)
function resolvePosterUrl(item, movies = [], bookings = []) {
  const movieTitle = item.movieTitle || item.title
  const movie = movies.find(
    (m) =>
      (item.movieId && String(m.id) === String(item.movieId)) ||
      (movieTitle && m.title === movieTitle)
  )
  const booking = bookings.find(
    (b) =>
      (item.movieId && String(b.movieId) === String(item.movieId)) ||
      (movieTitle && b.movieTitle === movieTitle)
  )

  const raw =
    item.posterPath ||
    item.poster ||
    item.posterUrl ||
    item.poster_path ||
    movie?.posterPath ||
    movie?.poster ||
    movie?.posterUrl ||
    movie?.poster_path ||
    booking?.posterPath ||
    booking?.poster ||
    ""

  if (!raw) return ""
  if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("../")) {
    return raw
  }
  if (raw.startsWith("/")) {
    return `https://image.tmdb.org/t/p/w200${raw}`
  }
  return `../${raw}`
}

// update badge sidebar
function updateSidebarBadges(data) {
  const counts = {
    "movies.html": data.movies.length,
    "categories.html": data.categories.length,
    "studios.html": data.studios.length,
    "showtimes.html": data.showtimes.length,
    "promos.html": data.promos.length,
    "bookings.html": data.bookings.length,
    "users.html": data.users.length,
  }

  document.querySelectorAll(".sidebar-nav .sidebar-link").forEach((link) => {
    const href = link.getAttribute("href")
    const badge = link.querySelector(".sidebar-badge")
    if (badge && Object.hasOwn(counts, href)) {
      badge.textContent = counts[href]
    }
  })
}

// isi 1 kartu statistik
function renderStatCard(card, value, metaIcon, metaText) {
  if (!card) return
  const valEl = card.querySelector(".stat-value")
  const metaEl = card.querySelector(".stat-meta")
  if (valEl) valEl.textContent = value
  if (metaEl) {
    metaEl.textContent = ""
    metaEl.append(el("i", metaIcon), ` ${metaText}`)
  }
}

// render 4 kartu statistik
function renderStats(data) {
  const confirmedBookings = data.bookings.filter((b) => !isCancelledStatus(b.status))
  const revenue = confirmedBookings.reduce((sum, b) => sum + (b.total || 0), 0)
  const ticketsSold = confirmedBookings.reduce((sum, b) => sum + (b.seats ? b.seats.length : 0), 0)
  const uniqueMovies = new Set(confirmedBookings.map((b) => b.movieTitle)).size

  const now = Date.now()
  const upcoming = data.showtimes.filter((st) => getShowtimeTimestamp(st) >= now)
  const leftToday = upcoming.filter((st) => isToday(st.date)).length

  const customers = data.users.filter((u) => u.role !== "admin").length
  const admins = data.users.filter((u) => u.role === "admin").length

  renderStatCard(statCards[0], formatRupiah(revenue), "fa-regular fa-circle-check", `${confirmedBookings.length} confirmed bookings`)
  renderStatCard(statCards[1], String(ticketsSold), "fa-solid fa-arrow-trend-up", `Across ${uniqueMovies} movies`)
  renderStatCard(statCards[2], String(upcoming.length), "fa-regular fa-clock", `${leftToday} left today`)
  renderStatCard(statCards[3], String(customers), "fa-solid fa-shield-halved", `${admins} admin`)
}

// render 6 jadwal terdekat
function renderUpcomingShowtimes(showtimes, studios, movies, bookings) {
  if (!upcomingBody) return
  upcomingBody.textContent = ""

  const now = Date.now()
  const upcoming = showtimes
    .filter((st) => getShowtimeTimestamp(st) >= now)
    .sort((a, b) => getShowtimeTimestamp(a) - getShowtimeTimestamp(b))
    .slice(0, 6)

  if (upcoming.length === 0) {
    const tr = el("tr")
    const td = el("td", "cell-sub", "No upcoming showtimes.")
    td.colSpan = 3
    tr.append(td)
    upcomingBody.append(tr)
    return
  }

  upcoming.forEach((st) => {
    const studio = studios.find((s) => s.id === st.studioId)
    const capacity = Number(studio?.capacity) || (Number(studio?.rows) * Number(studio?.cols)) || 60
    const booked = st.bookedSeats ? st.bookedSeats.length : 0
    const pct = Math.min(100, Math.round((booked / capacity) * 100))

    const tr = el("tr")

    // film
    const tdMovie = el("td")
    const movieCell = el("div", "movie-cell")
    const poster = el("div", "mini-poster")
    const posterUrl = resolvePosterUrl(st, movies, bookings)
    if (posterUrl) {
      poster.style.backgroundImage = `url("${posterUrl}")`
      poster.style.backgroundSize = "cover"
      poster.style.backgroundPosition = "center"
    }
    // cari data film untuk fallback judul & subtitle
    const movie = movies.find((m) => String(m.id) === String(st.movieId))
    const booking = bookings.find((b) => String(b.movieId) === String(st.movieId))
    const title = st.movieTitle || movie?.title || booking?.movieTitle || "Untitled"
    const sub = st.meta || st.studioName || studio?.name || "-"

    const movieMeta = el("div")
    movieMeta.append(
      el("p", "cell-title", title),
      el("p", "cell-sub", sub)
    )
    movieCell.append(poster, movieMeta)
    tdMovie.append(movieCell)

    // waktu
    const tdWhen = el("td")
    tdWhen.append(
      el("p", "cell-title", formatDayLabel(st.date)),
      el("p", "cell-sub", `${st.time || "-"} · ${st.studioName || studio?.name || "-"}`)
    )

    // okupansi
    const tdOcc = el("td")
    const occWrap = el("div", "occupancy-wrap")
    const bar = el("div", "occupancy-bar")
    const fill = el("div", "occupancy-fill")
    fill.style.width = `${pct}%`
    bar.append(fill)
    occWrap.append(bar, el("span", "occupancy-text", `${booked}/${capacity}`))
    tdOcc.append(occWrap)

    tr.append(tdMovie, tdWhen, tdOcc)
    upcomingBody.append(tr)
  })
}

// render 3 film terlaris
function renderTopMovies(bookings, movies) {
  if (!topMoviesList) return
  topMoviesList.textContent = ""

  const map = new Map()
  bookings
    .filter((b) => !isCancelledStatus(b.status))
    .forEach((b) => {
      const title = b.movieTitle || "Untitled"
      const current = map.get(title) || {
        movieId: b.movieId || "",
        title,
        tickets: 0,
        revenue: 0,
        posterPath: b.posterPath || b.poster || "",
      }
      current.tickets += b.seats ? b.seats.length : 0
      current.revenue += b.total || 0
      map.set(title, current)
    })

  // urutkan film terlaris dengan Lodash _.orderBy (fallback ke .sort() bawaan)
  const values = Array.from(map.values())
  const ranked = (
    typeof _ !== "undefined"
      ? _.orderBy(values, ["tickets", "revenue"], ["desc", "desc"])
      : values.sort((a, b) => b.tickets - a.tickets || b.revenue - a.revenue)
  ).slice(0, 3)

  if (ranked.length === 0) {
    topMoviesList.append(el("p", "cell-sub", "No ticket sales yet."))
    return
  }

  ranked.forEach((item, index) => {
    const row = el("div", "top-movie-item")
    const poster = el("div", "top-poster")
    const posterUrl = resolvePosterUrl(item, movies, bookings)
    if (posterUrl) {
      poster.style.backgroundImage = `url("${posterUrl}")`
      poster.style.backgroundSize = "cover"
      poster.style.backgroundPosition = "center"
    }

    const info = el("div", "top-movie-info")
    info.append(
      el("p", "cell-title", item.title),
      el("p", "cell-sub", `${item.tickets} tickets sold`)
    )

    row.append(
      el("span", "rank-badge", String(index + 1)),
      poster,
      info,
      el("span", "top-movie-rev", formatRupiah(item.revenue))
    )
    topMoviesList.append(row)
  })
}

// render 5 booking terbaru
function renderRecentBookings(bookings, users) {
  if (!recentBody) return
  recentBody.textContent = ""

  const latest = [...bookings].reverse().slice(0, 5)
  if (latest.length === 0) {
    const tr = el("tr")
    const td = el("td", "cell-sub", "No bookings yet.")
    td.colSpan = 6
    tr.append(td)
    recentBody.append(tr)
    return
  }

  latest.forEach((b) => {
    const user = users.find((u) => (u.id && u.id === b.userId) || u.email === b.userId || u.email === b.customerEmail)
    const isCancelled = isCancelledStatus(b.status)
    const seats = b.seats || []

    const tr = el("tr")

    // customer
    const tdCustomer = el("td")
    tdCustomer.append(
      el("p", "cell-title", user?.fullname || user?.name || b.customerName || b.userName || "Customer"),
      el("p", "cell-sub", user?.email || b.customerEmail || b.userEmail || b.userId || "-")
    )

    // kursi
    const tdSeats = el("td")
    tdSeats.append(
      el("p", "cell-title", `${seats.length} seats`),
      el("p", "cell-sub", seats.join(", "))
    )

    // status
    const tdStatus = el("td")
    const badge = el("span", isCancelled ? "status-badge cancelled" : "status-badge confirmed")
    badge.append(
      el("i", isCancelled ? "fa-regular fa-circle-xmark" : "fa-regular fa-circle-check"),
      ` ${isCancelled ? "Cancelled" : "Confirmed"}`
    )
    tdStatus.append(badge)

    tr.append(
      el("td", "cell-mono", b.bookingCode || b.code || "-"),
      tdCustomer,
      el("td", "", b.movieTitle || "-"),
      tdSeats,
      el("td", "cell-mono", formatRupiah(b.total || 0)),
      tdStatus
    )
    recentBody.append(tr)
  })
}

// inisialisasi & cek role admin
function initDashboard() {
  activeUser = getCurrentUser()
  if (!activeUser) {
    window.location.href = "../login.html"
    return
  }
  if (activeUser.role !== "admin") {
    window.location.href = "../index.html"
    return
  }

  if (pageSubEl) {
    const name = activeUser.fullname || activeUser.name || "Administrator"
    pageSubEl.textContent = `Welcome back, ${name}. Here is how CinePop is doing.`
  }

  const data = {
    bookings: getData(BOOKINGS_KEY) || [],
    showtimes: getData(STORAGE_KEYS.showtimes) || [],
    users: getData(USERS_KEY) || [],
    movies: getData(MOVIES_KEY) || [],
    categories: getData(CATEGORIES_KEY) || [],
    studios: getData(STUDIOS_KEY) || [],
    promos: getData(PROMOS_KEY) || [],
  }

  updateSidebarBadges(data)
  renderStats(data)
  renderUpcomingShowtimes(data.showtimes, data.studios, data.movies, data.bookings)
  renderTopMovies(data.bookings, data.movies)
  renderRecentBookings(data.bookings, data.users)
}

initDashboard()
