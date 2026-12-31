const moviesGrid = document.querySelector(".movies-grid")
const posterStack = document.querySelector(".poster-stack")
const statNums = document.querySelectorAll(".stat-num")

// isi angka statistik di hero
function renderStats(totalMovies, showtimes, studios) {
  if (statNums.length < 3) return
  statNums[0].textContent = totalMovies
  statNums[1].textContent = showtimes.length
  statNums[2].textContent = studios.length
}

// 3 poster tumpuk di kanan hero
function renderHeroStack(movies) {
  if (!posterStack || movies.length < 3) return
  const positions = ["stack-left", "stack-center", "stack-right"]
  posterStack.textContent = ""

  movies.slice(0, 3).forEach((movie, i) => {
    const card = el("div", `stack-card ${positions[i]}`)

    const poster = el("div", "stack-poster")
    poster.style.backgroundImage = `url("${getPosterUrl(movie.poster_path)}")`
    poster.style.backgroundSize = "cover"
    poster.style.backgroundPosition = "center"
    poster.append(el("span", "rating-pill", movie.vote_average ? movie.vote_average.toFixed(1) : "-"))

    const info = el("div", "stack-info")
    const meta = el("p", "stack-time")
    meta.append(el("i", "fa-regular fa-calendar"), ` ${movie.release_date || "-"}`)
    info.append(el("p", "stack-title", movie.title), meta)

    card.append(poster, info)
    posterStack.append(card)
  })
}

async function initHomePage() {
  const showtimes = getData(STORAGE_KEYS.showtimes)
  const studios = getData(STORAGE_KEYS.studios)

  try {
    // ambil daftar film & genre barengan
    const [movieRes, genreRes] = await Promise.all([fetchMoviesNowPlaying(1), fetchGenres()])
    const genreMap = {}
      ; (genreRes.genres || []).forEach((g) => (genreMap[g.id] = g.name))

    const movies = movieRes.results || []
    renderStats(movieRes.total_results || movies.length, showtimes, studios)
    renderHeroStack(movies)

    // di home cukup tampilkan 4 film dulu
    if (moviesGrid) {
      moviesGrid.textContent = ""
      movies.slice(0, 4).forEach((movie) => moviesGrid.append(createMovieCard(movie, genreMap, showtimes)))
    }
  } catch (err) {
    console.error(err)
    if (moviesGrid) {
      moviesGrid.textContent = ""
      moviesGrid.append(el("p", "", "Failed to load movies. Check your connection or API key."))
    }
  }
}

initHomePage()

if (typeof require === "function") {
  require(["js/amd-helper"], (helper) => {
    console.log(helper.getGreeting())
  })
}
