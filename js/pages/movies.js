const moviesGrid = document.querySelector(".movies-grid")
const pagination = document.querySelector(".pagination")
const genreButtons = document.querySelectorAll(".filter-genre-pill")
const filtersForm = document.querySelector(".filters-form")
const collapseBtn = document.querySelector(".filters-collapse")

const searchInput = document.querySelector("#search")
const availabilitySelect = document.querySelector("#availability")
const maxPriceSelect = document.querySelector("#max-price")
const sortBySelect = document.querySelector("#sort-by")

const GENRE_ALIAS = { "sci-fi": "science fiction" }

let currentPage = 1
let totalPages = 1
let currentQuery = ""
let selectedGenres = []
let genreMap = {}
let genreNameToId = {}
let rawMovies = []
let searchTimer = null

function applyFiltersAndRender() {
  if (!moviesGrid) return
  const showtimes = getData(STORAGE_KEYS.showtimes)
  const availability = availabilitySelect?.value || "any"
  const maxPrice = maxPriceSelect?.value || "any"
  const sortBy = sortBySelect?.value || "featured"

  const filtered = rawMovies.filter((movie) => {
    const info = getShowtimeInfo(movie.id, showtimes)
    const price = info.minPrice || DEFAULT_PRICE
    const ids = movie.genre_ids || []

    if (selectedGenres.length && !selectedGenres.some((g) => ids.includes(g))) return false
    if (availability === "showing" && !info.hasShowtime) return false
    if (availability === "upcoming" && info.hasShowtime) return false
    if (maxPrice !== "any" && price > Number(maxPrice)) return false
    return true
  })

  if (sortBy === "title-asc") filtered.sort((a, b) => a.title.localeCompare(b.title))
  if (sortBy === "price-low") {
    filtered.sort(
      (a, b) =>
        (getShowtimeInfo(a.id, showtimes).minPrice || DEFAULT_PRICE) -
        (getShowtimeInfo(b.id, showtimes).minPrice || DEFAULT_PRICE)
    )
  }

  moviesGrid.textContent = ""
  if (!filtered.length) return moviesGrid.append(el("p", "", "No movies match your filters."))
  filtered.forEach((movie) => moviesGrid.append(createMovieCard(movie, genreMap, showtimes)))
}

function renderPagination() {
  if (!pagination) return
  pagination.textContent = ""
  const maxShow = Math.min(totalPages, 500)
  if (maxShow <= 1) return

  const makeArrow = (iconClass, target, disabled, label) => {
    const btn = el("button", "page-btn")
    btn.type = "button"
    btn.disabled = disabled
    btn.setAttribute("aria-label", label)
    btn.append(el("i", iconClass))
    btn.addEventListener("click", () => {
      loadMovies(target)
      window.scrollTo({ top: 0, behavior: "smooth" })
    })
    return btn
  }

  pagination.append(
    makeArrow("fa-solid fa-chevron-left", currentPage - 1, currentPage <= 1, "Previous page"),
    el("span", "page-dots", `${currentPage} / ${maxShow}`),
    makeArrow("fa-solid fa-chevron-right", currentPage + 1, currentPage >= maxShow, "Next page")
  )
}

async function loadMovies(page = 1) {
  if (!moviesGrid) return
  currentPage = page
  moviesGrid.textContent = ""
  moviesGrid.append(el("p", "", "Loading movies..."))

  try {
    const res = currentQuery ? await searchMovies(currentQuery, page) : await fetchMoviesNowPlaying(page)
    rawMovies = res.results || []
    totalPages = res.total_pages || 1
    applyFiltersAndRender()
    renderPagination()
  } catch (err) {
    console.error(err)
    moviesGrid.textContent = ""
    moviesGrid.append(el("p", "", "Failed to load movies. Check your connection or API key."))
  }
}

async function initMoviesPage() {
  collapseBtn?.addEventListener("click", () => {
    const isHidden = filtersForm.style.display === "none"
    filtersForm.style.display = isHidden ? "" : "none"
    collapseBtn.textContent = isHidden ? "Collapse ∧" : "Expand ∨"
  })

  searchInput?.addEventListener("input", () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      currentQuery = searchInput.value.trim()
      loadMovies(1)
    }, 400)
  })

  filtersForm?.addEventListener("submit", (e) => {
    e.preventDefault()
    currentQuery = searchInput?.value.trim() || ""
    loadMovies(1)
  })

    ;[availabilitySelect, maxPriceSelect, sortBySelect].forEach((sel) => {
      sel?.addEventListener("change", applyFiltersAndRender)
    })

  try {
    const { genres = [] } = await fetchGenres()
    genres.forEach((g) => {
      genreMap[g.id] = g.name
      genreNameToId[g.name.toLowerCase()] = g.id
    })
  } catch (err) {
    console.error(err)
  }

  genreButtons.forEach((btn) => {
    const label = btn.textContent.trim().toLowerCase()
    btn.addEventListener("click", () => {
      if (label === "all genres") {
        selectedGenres = []
      } else {
        const id = genreNameToId[GENRE_ALIAS[label] || label]
        if (!id) return
        selectedGenres = selectedGenres.includes(id)
          ? selectedGenres.filter((g) => g !== id)
          : [...selectedGenres, id]
      }
      genreButtons.forEach((b) => {
        const bLabel = b.textContent.trim().toLowerCase()
        const bId = genreNameToId[GENRE_ALIAS[bLabel] || bLabel]
        b.classList.toggle("active", bLabel === "all genres" ? !selectedGenres.length : selectedGenres.includes(bId))
      })
      applyFiltersAndRender()
    })
  })

  loadMovies(1)
}

initMoviesPage()
