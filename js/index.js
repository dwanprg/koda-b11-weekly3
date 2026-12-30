const moviesGrid = document.querySelector(".movies-grid")
const posterStack = document.querySelector(".poster-stack")
const statNums = document.querySelectorAll(".stat-num")

function formatRupiah(num) {
  return "Rp " + num.toLocaleString("id-ID")
}

// ambil jadwal terdekat dan harga termurah untuk 1 film
function getMovieShowtimeInfo(movieId, showtimes) {
  const list = showtimes.filter((item) => item.movieId === movieId)
  if (list.length === 0) {
    return { hasShowtime: false, nextLabel: "No showtimes yet", minPrice: null }
  }

  let minPrice = list[0].price
  for (let i = 1; i < list.length; i++) {
    if (list[i].price < minPrice) minPrice = list[i].price
  }

  return {
    hasShowtime: true,
    nextLabel: `Next: ${list[0].date}`,
    minPrice,
  }
}

// isi angka statistik di hero
function renderStats(totalMovies, showtimes, studios) {
  if (statNums.length < 3) return
  statNums[0].textContent = totalMovies
  statNums[1].textContent = showtimes.length
  statNums[2].textContent = studios.length
}

// 3 poster unggulan di bagian kanan hero
function renderHeroStack(movies) {
  if (!posterStack || movies.length < 3) return

  const positions = ["stack-left", "stack-center", "stack-right"]
  posterStack.textContent = ""

  for (let i = 0; i < 3; i++) {
    const movie = movies[i]

    const card = document.createElement("div")
    card.className = `stack-card ${positions[i]}`

    const poster = document.createElement("div")
    poster.className = "stack-poster"
    poster.style.backgroundImage = `url("${getPosterUrl(movie.poster_path)}")`
    poster.style.backgroundSize = "cover"
    poster.style.backgroundPosition = "center"

    const rating = document.createElement("span")
    rating.className = "rating-pill"
    rating.textContent = movie.vote_average ? movie.vote_average.toFixed(1) : "-"
    poster.append(rating)

    const info = document.createElement("div")
    info.className = "stack-info"

    const title = document.createElement("p")
    title.className = "stack-title"
    title.textContent = movie.title

    const meta = document.createElement("p")
    meta.className = "stack-time"
    const icon = document.createElement("i")
    icon.className = "fa-regular fa-calendar"
    meta.append(icon, ` ${movie.release_date || "-"}`)

    info.append(title, meta)
    card.append(poster, info)
    posterStack.append(card)
  }
}

// buat 1 kartu film untuk grid Now Showing
function createMovieCard(movie, genreMap, showtimes) {
  const info = getMovieShowtimeInfo(movie.id, showtimes)

  const article = document.createElement("article")
  article.className = "movie-card"

  const poster = document.createElement("div")
  poster.className = "movie-poster"
  poster.style.backgroundImage = `url("${getPosterUrl(movie.poster_path)}")`
  poster.style.backgroundSize = "cover"
  poster.style.backgroundPosition = "center"

  const rating = document.createElement("span")
  rating.className = "rating-pill"
  rating.textContent = movie.vote_average ? `★ ${movie.vote_average.toFixed(1)}` : "-"

  const next = document.createElement("p")
  next.className = "poster-next"
  const calIcon = document.createElement("i")
  calIcon.className = "fa-regular fa-calendar"
  next.append(calIcon, ` ${info.nextLabel}`)

  poster.append(rating, next)

  const body = document.createElement("div")
  body.className = "movie-body"

  // tampilkan maksimal 2 genre + sisanya (+n)
  const genreList = document.createElement("div")
  genreList.className = "genre-list"
  const ids = movie.genre_ids || []

  for (let i = 0; i < Math.min(ids.length, 2); i++) {
    const pill = document.createElement("span")
    pill.className = "genre-pill"
    pill.textContent = genreMap[ids[i]] || "Movie"
    genreList.append(pill)
  }
  if (ids.length > 2) {
    const more = document.createElement("span")
    more.className = "genre-more"
    more.textContent = `+${ids.length - 2}`
    genreList.append(more)
  }

  const title = document.createElement("h3")
  title.className = "movie-title"
  title.textContent = movie.title

  const release = document.createElement("p")
  release.className = "movie-duration"
  const clockIcon = document.createElement("i")
  clockIcon.className = "fa-regular fa-calendar"
  release.append(clockIcon, ` ${movie.release_date || "-"}`)

  const desc = document.createElement("p")
  desc.className = "movie-desc"
  const text = movie.overview || "No synopsis available."
  desc.textContent = text.length > 110 ? text.slice(0, 110) + "..." : text

  const footer = document.createElement("div")
  footer.className = "movie-footer"

  const priceWrap = document.createElement("div")
  priceWrap.className = "movie-price"

  const priceLabel = document.createElement("span")
  priceLabel.className = "price-label"
  priceLabel.textContent = "FROM"

  const priceVal = document.createElement("span")
  priceVal.className = "price-val"
  // pakai harga default sementara kalau film belum punya jadwal
  priceVal.textContent = info.minPrice ? formatRupiah(info.minPrice) : "Rp 45.000"

  priceWrap.append(priceLabel, priceVal)

  const link = document.createElement("a")
  link.className = "btn-ticket"
  link.href = info.hasShowtime
    ? `movie-detail.html?id=${movie.id}`
    : `movie-detail-empty.html?id=${movie.id}`
  link.textContent = "Get tickets →"

  footer.append(priceWrap, link)
  body.append(genreList, title, release, desc, footer)
  article.append(poster, body)
  return article
}

async function initHomePage() {
  const showtimes = getData(STORAGE_KEYS.showtimes)
  const studios = getData(STORAGE_KEYS.studios)

  try {
    const [movieRes, genreRes] = await Promise.all([
      fetchMoviesNowPlaying(1),
      fetchGenres(),
    ])

    const genreMap = {}
    const genres = genreRes.genres || []
    for (let i = 0; i < genres.length; i++) {
      genreMap[genres[i].id] = genres[i].name
    }

    const movies = movieRes.results || []
    renderStats(movieRes.total_results || movies.length, showtimes, studios)
    renderHeroStack(movies)

    if (moviesGrid) {
      moviesGrid.textContent = ""
      const limit = Math.min(movies.length, 4)
      for (let i = 0; i < limit; i++) {
        moviesGrid.append(createMovieCard(movies[i], genreMap, showtimes))
      }
    }
  } catch (err) {
    console.error(err)
    if (moviesGrid) {
      moviesGrid.textContent = ""
      const msg = document.createElement("p")
      msg.textContent = "Failed to load movies. Check your connection or API key."
      moviesGrid.append(msg)
    }
  }
}

initHomePage()
