// key localStorage
const MOVIES_KEY = STORAGE_KEYS.movies || "cinepop_movies"
const SHOWTIMES_KEY = STORAGE_KEYS.showtimes || "cinepop_showtimes"
const STUDIOS_KEY = STORAGE_KEYS.studios || "cinepop_studios"
const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"
const CATEGORIES_KEY = STORAGE_KEYS.categories || "cinepop_categories"
const PROMOS_KEY = STORAGE_KEYS.promos || "cinepop_promos"
const USERS_KEY = STORAGE_KEYS.users || "cinepop_users"

// state halaman
const PER_PAGE = 10
let currentPage = 1
let editingId = null
let deletingId = null
let toastTimer = null

let movies = []
let showtimes = []

// map genre TMDb bawaan
const TMDB_GENRES = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  18: "Drama",
  14: "Fantasy",
  27: "Horror",
  10749: "Romance",
  878: "Sci-Fi",
  53: "Thriller",
}

// elemen DOM
const catalogCountEl = document.getElementById("catalogCount")
const searchMovieEl = document.getElementById("searchMovie")
const moviesBody = document.getElementById("moviesBody")
const paginationEl = document.getElementById("pagination")
const btnSyncTmdb = document.getElementById("btnSyncTmdb")
const btnAddMovie = document.getElementById("btnAddMovie")

// elemen modal form
const movieModal = document.getElementById("movieModal")
const modalTitle = document.getElementById("modalTitle")
const btnCloseModal = document.getElementById("btnCloseModal")
const btnCancelModal = document.getElementById("btnCancelModal")
const movieForm = document.getElementById("movieForm")
const inputTitle = document.getElementById("inputTitle")
const inputRating = document.getElementById("inputRating")
const inputDuration = document.getElementById("inputDuration")
const inputCategories = document.getElementById("inputCategories")
const inputPoster = document.getElementById("inputPoster")
const inputSynopsis = document.getElementById("inputSynopsis")

// elemen modal hapus & toast
const deleteModal = document.getElementById("deleteModal")
const deleteDesc = document.getElementById("deleteDesc")
const btnCloseDelete = document.getElementById("btnCloseDelete")
const btnCancelDelete = document.getElementById("btnCancelDelete")
const btnConfirmDelete = document.getElementById("btnConfirmDelete")
const toastEl = document.getElementById("adminToast")
const toastTextEl = document.getElementById("adminToastText")

// simpan ke localStorage
function saveMovies() {
  localStorage.setItem(MOVIES_KEY, JSON.stringify(movies))
}

// tampilkan notifikasi toast
function showToast(msg) {
  toastTextEl.textContent = msg
  toastEl.classList.remove("hidden")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2500)
}

// format menit ke "2h 15m"
function formatDuration(mins) {
  const m = Number(mins) || 120
  const h = Math.floor(m / 60)
  const r = m % 60
  return h > 0 ? `${h}h ${r}m` : `${r}m`
}

// ambil URL poster
function resolvePosterUrl(movie) {
  const raw = movie.posterPath || movie.poster_path || movie.poster || ""
  if (!raw) return ""
  if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("../")) return raw
  if (raw.startsWith("/")) return `https://image.tmdb.org/t/p/w200${raw}`
  return `../${raw}`
}

// hitung jadwal upcoming untuk satu film dengan Moment.js
function countUpcomingShowtimes(movieId) {
  const now = moment()
  return showtimes.filter((st) => {
    if (String(st.movieId) !== String(movieId)) return false
    const stTime = moment(`${st.date} ${st.time || "00:00"}`, "YYYY-MM-DD HH:mm")
    return stTime.isSameOrAfter(now)
  }).length
}

// perbarui badge angka di sidebar
function updateSidebarBadges() {
  const counts = {
    "movies.html": movies.length,
    "categories.html": (getData(CATEGORIES_KEY) || []).length,
    "studios.html": (getData(STUDIOS_KEY) || []).length,
    "showtimes.html": showtimes.length,
    "promos.html": (getData(PROMOS_KEY) || []).length,
    "bookings.html": (getData(BOOKINGS_KEY) || []).length,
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

// tarik film dari TMDb via Axios (menggunakan API_CONFIG dari js/config.js)
async function syncFromTmdb() {
  const baseUrl = typeof API_CONFIG !== "undefined" ? API_CONFIG.baseUrl : "https://api.themoviedb.org/3"
  const apiKey = typeof API_CONFIG !== "undefined" ? API_CONFIG.apiKey : ""

  if (!apiKey) {
    showToast("API_CONFIG.apiKey not found in js/config.js.")
    return
  }

  btnSyncTmdb.disabled = true
  btnSyncTmdb.replaceChildren(el("i", "fa-solid fa-spinner fa-spin"), " Syncing...")

  try {
    const res = await axios.get(`${baseUrl}/movie/now_playing`, {
      params: { api_key: apiKey, language: "id-ID", page: 1 },
    })

    const results = res.data?.results || []
    let added = 0

    results.forEach((item) => {
      const exists = movies.some((m) => String(m.id) === String(item.id))
      if (exists) return

      const cats = (item.genre_ids || [])
        .map((id) => TMDB_GENRES[id])
        .filter(Boolean)

      movies.push({
        id: item.id,
        title: item.title || "Untitled",
        rating: item.adult ? "R" : "PG-13",
        duration: 120,
        categories: cats.length ? cats : ["Drama"],
        posterPath: item.poster_path || "",
        overview: item.overview || "",
        visible: true,
      })
      added++
    })

    saveMovies()
    updateSidebarBadges()
    renderTable()
    showToast(added > 0 ? `${added} movies synced from TMDb.` : "Catalog is already up to date.")
  } catch (err) {
    console.error(err)
    showToast("Failed to fetch movies from TMDb.")
  } finally {
    btnSyncTmdb.disabled = false
    btnSyncTmdb.replaceChildren(el("i", "fa-solid fa-arrows-rotate"), " Sync TMDb")
  }
}

// filter berdasarkan pencarian
function getFilteredMovies() {
  const q = searchMovieEl.value.trim().toLowerCase()
  if (!q) return movies
  return movies.filter((m) => (m.title || "").toLowerCase().includes(q))
}

// render pagination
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

// render tabel film
function renderTable() {
  const filtered = getFilteredMovies()
  catalogCountEl.textContent = `${filtered.length} titles in the catalog`

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  if (currentPage > totalPages) currentPage = totalPages

  const startIdx = (currentPage - 1) * PER_PAGE
  const pageItems = filtered.slice(startIdx, startIdx + PER_PAGE)

  moviesBody.replaceChildren()

  if (pageItems.length === 0) {
    const tr = el("tr")
    const td = el("td", "py-5 text-xs text-dark-muted", "No movies in catalog yet. Click 'Sync TMDb' or '+ Add movie'.")
    td.colSpan = 4
    tr.append(td)
    moviesBody.append(tr)
    renderPagination(0)
    return
  }

  pageItems.forEach((movie, idx) => {
    const isVisible = movie.visible !== false
    const categories = Array.isArray(movie.categories) ? movie.categories : []
    const upcomingCount = countUpcomingShowtimes(movie.id)

    const isLast = idx === pageItems.length - 1
    const tdBorder = isLast ? "pt-3 pr-3" : "py-3 pr-3 border-b border-border-dark"

    const tr = el("tr")

    // kolom MOVIE
    const tdMovie = el("td", `${tdBorder} align-middle`)
    const movieCell = el("div", "flex items-center gap-3")
    const poster = el("div", "w-10 h-[56px] rounded-md bg-footer bg-cover bg-center bg-no-repeat shrink-0")
    const posterUrl = resolvePosterUrl(movie)
    if (posterUrl) poster.style.backgroundImage = `url("${posterUrl}")`

    const meta = el("div", "flex flex-col gap-0.5")
    meta.append(
      el("p", "text-xs font-bold text-dark leading-snug", movie.title || "Untitled"),
      el("p", "text-[11px] text-dark-muted", `${movie.rating || "PG-13"} · ${formatDuration(movie.duration || movie.runtime)}`)
    )

    const statusBadge = el(
      "span",
      isVisible
        ? "mt-1 w-fit px-2 py-0.5 rounded-full bg-success-bg text-dark text-[10px] font-bold inline-flex items-center gap-1"
        : "mt-1 w-fit px-2 py-0.5 rounded-full bg-sand text-dark-muted text-[10px] font-bold inline-flex items-center gap-1"
    )
    statusBadge.append(
      el("i", isVisible ? "fa-regular fa-eye text-[9px]" : "fa-regular fa-eye-slash text-[9px]"),
      isVisible ? " Visible" : " Hidden"
    )
    meta.append(statusBadge)

    movieCell.append(poster, meta)
    tdMovie.append(movieCell)

    // kolom CATEGORIES
    const tdCats = el("td", `${tdBorder} align-middle`)
    const catWrap = el("div", "flex flex-wrap gap-1.5 max-w-[200px]")
    const shownCats = categories.slice(0, 2)
    shownCats.forEach((cat) => {
      catWrap.append(
        el("span", "px-2.5 py-0.5 rounded-full bg-sand/70 text-dark text-[10px] font-semibold", cat)
      )
    })
    if (categories.length > 2) {
      catWrap.append(
        el("span", "px-2 py-0.5 rounded-full bg-cream-light border border-sand text-dark-muted text-[10px] font-bold", `+${categories.length - 2}`)
      )
    }
    tdCats.append(catWrap)

    // kolom SHOWTIMES
    const tdShow = el("td", `${tdBorder} align-middle`)
    const showBadge = el(
      "span",
      upcomingCount > 0
        ? "px-2.5 py-1 rounded-full bg-accent-bg border border-accent-border text-dark text-[10px] font-bold whitespace-nowrap"
        : "px-2.5 py-1 rounded-full bg-cream-light border border-sand text-dark-muted text-[10px] font-semibold whitespace-nowrap",
      upcomingCount > 0 ? `${upcomingCount} upcoming` : "No showtimes"
    )
    tdShow.append(showBadge)

    // kolom ACTIONS (grid 2x2)
    const tdActions = el("td", `${isLast ? "pt-3" : "py-3 border-b border-border-dark"} align-middle`)
    const actionGrid = el("div", "grid grid-cols-2 gap-1.5 w-fit")

    const viewBtn = el("a", "px-2.5 py-1.5 rounded-full bg-cream-light border border-sand text-dark text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-sand transition whitespace-nowrap")
    viewBtn.href = `../movie-detail.html?id=${movie.id}`
    viewBtn.append(el("i", "fa-solid fa-arrow-up-right-from-square text-[10px]"), " View page")

    const editBtn = el("button", "px-2.5 py-1.5 rounded-full bg-sand text-dark text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-sand-hover transition")
    editBtn.type = "button"
    editBtn.append(el("i", "fa-regular fa-pen-to-square text-[10px]"), " Edit")
    editBtn.addEventListener("click", () => openFormModal(movie))

    const toggleBtn = el("button", "px-2.5 py-1.5 rounded-full bg-sand/70 text-dark text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-sand transition")
    toggleBtn.type = "button"
    toggleBtn.append(
      el("i", isVisible ? "fa-regular fa-eye-slash text-[10px]" : "fa-regular fa-eye text-[10px]"),
      isVisible ? " Hide" : " Show"
    )
    toggleBtn.addEventListener("click", () => toggleVisibility(movie.id))

    const delBtn = el("button", "px-2.5 py-1.5 rounded-full bg-danger text-cream text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-danger-hover transition")
    delBtn.type = "button"
    delBtn.append(el("i", "fa-regular fa-trash-can text-[10px]"), " Delete")
    delBtn.addEventListener("click", () => openDeleteModal(movie))

    actionGrid.append(viewBtn, editBtn, toggleBtn, delBtn)
    tdActions.append(actionGrid)

    tr.append(tdMovie, tdCats, tdShow, tdActions)
    moviesBody.append(tr)
  })

  renderPagination(filtered.length)
}

// toggle status Visible / Hidden
function toggleVisibility(movieId) {
  movies = movies.map((m) =>
    String(m.id) === String(movieId) ? { ...m, visible: m.visible === false } : m
  )
  saveMovies()
  renderTable()
  showToast("Movie visibility updated.")
}

// buka modal tambah / edit
function openFormModal(movie = null) {
  editingId = movie ? movie.id : null
  modalTitle.replaceChildren(el("i", "fa-solid fa-film"), movie ? " Edit movie" : " Add movie")

  if (movie) {
    inputTitle.value = movie.title || ""
    inputRating.value = movie.rating || "PG-13"
    inputDuration.value = movie.duration || movie.runtime || 120
    inputCategories.value = Array.isArray(movie.categories) ? movie.categories.join(", ") : ""
    inputPoster.value = movie.posterPath || movie.poster_path || movie.poster || ""
    inputSynopsis.value = movie.overview || ""
  } else {
    movieForm.reset()
    inputRating.value = "PG-13"
    inputDuration.value = 120
  }

  movieModal.classList.remove("hidden")
}

function closeFormModal() {
  movieModal.classList.add("hidden")
  editingId = null
}

// buka modal hapus
function openDeleteModal(movie) {
  deletingId = movie.id
  deleteDesc.textContent = `Delete "${movie.title}" from the catalog? This cannot be undone.`
  deleteModal.classList.remove("hidden")
}

function closeDeleteModal() {
  deleteModal.classList.add("hidden")
  deletingId = null
}

// simpan film via FormData
movieForm.addEventListener("submit", (e) => {
  e.preventDefault()
  const data = Object.fromEntries(new FormData(movieForm))
  const categories = (data.categories || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  const payload = {
    title: data.title.trim(),
    rating: data.rating || "PG-13",
    duration: Number(data.duration) || 120,
    categories: categories.length ? categories : ["Drama"],
    posterPath: data.posterPath.trim(),
    overview: data.overview.trim(),
  }

  if (editingId !== null) {
    movies = movies.map((m) =>
      String(m.id) === String(editingId) ? { ...m, ...payload } : m
    )
    showToast("Movie updated.")
  } else {
    const nextId = movies.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1
    movies.unshift({ id: nextId, ...payload, visible: true })
    showToast("Movie added.")
  }

  saveMovies()
  updateSidebarBadges()
  renderTable()
  closeFormModal()
})

// konfirmasi hapus
btnConfirmDelete.addEventListener("click", () => {
  if (deletingId === null) return
  movies = movies.filter((m) => String(m.id) !== String(deletingId))
  saveMovies()
  updateSidebarBadges()
  renderTable()
  closeDeleteModal()
  showToast("Movie deleted.")
})

// event listener
searchMovieEl.addEventListener("input", () => {
  currentPage = 1
  renderTable()
})

btnSyncTmdb.addEventListener("click", syncFromTmdb)
btnAddMovie.addEventListener("click", () => openFormModal(null))
btnCloseModal.addEventListener("click", closeFormModal)
btnCancelModal.addEventListener("click", closeFormModal)
btnCloseDelete.addEventListener("click", closeDeleteModal)
btnCancelDelete.addEventListener("click", closeDeleteModal)

// inisialisasi halaman
function initMovies() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return
  }
  if (user.role !== "admin") {
    window.location.href = "../index.html"
    return
  }

  movies = getData(MOVIES_KEY) || []
  showtimes = getData(SHOWTIMES_KEY) || []

  updateSidebarBadges()
  renderTable()
}

initMovies()
