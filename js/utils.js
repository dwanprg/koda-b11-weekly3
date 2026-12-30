const DEFAULT_PRICE = 45000

// helper elemen DOM
function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function formatRupiah(num) {
  return "Rp " + num.toLocaleString("id-ID")
}

// cari jadwal terdekat dan harga paling murah dari showtimes
function getShowtimeInfo(movieId, showtimes) {
  const list = showtimes.filter((item) => item.movieId === movieId)
  if (list.length === 0) {
    return { hasShowtime: false, nextLabel: "No showtimes yet", minPrice: null }
  }
  const minPrice = Math.min(...list.map((item) => item.price))
  return { hasShowtime: true, nextLabel: `Next: ${list[0].date}`, minPrice }
}

// template kartu film, dipakai index & movies
function createMovieCard(movie, genreMap, showtimes) {
  const info = getShowtimeInfo(movie.id, showtimes)
  const price = info.minPrice || DEFAULT_PRICE

  const article = el("article", "movie-card")

  const poster = el("div", "movie-poster")
  poster.style.backgroundImage = `url("${getPosterUrl(movie.poster_path)}")`
  poster.style.backgroundSize = "cover"
  poster.style.backgroundPosition = "center"

  const next = el("p", "poster-next")
  next.append(el("i", "fa-regular fa-calendar"), ` ${info.nextLabel}`)
  poster.append(
    el("span", "rating-pill", movie.vote_average ? `★ ${movie.vote_average.toFixed(1)}` : "-"),
    next
  )

  const body = el("div", "movie-body")
  // tampilkan max 2 genre, sisanya ditulis +n
  const genreList = el("div", "genre-list")
  const ids = movie.genre_ids || []
  ids.slice(0, 2).forEach((id) => genreList.append(el("span", "genre-pill", genreMap[id] || "Movie")))
  if (ids.length > 2) genreList.append(el("span", "genre-more", `+${ids.length - 2}`))

  const release = el("p", "movie-duration")
  release.append(el("i", "fa-regular fa-calendar"), ` ${movie.release_date || "-"}`)

  const overview = movie.overview || "No synopsis available."
  const desc = el("p", "movie-desc", overview.length > 110 ? overview.slice(0, 110) + "..." : overview)

  const footer = el("div", "movie-footer")
  const priceWrap = el("div", "movie-price")
  priceWrap.append(el("span", "price-label", "FROM"), el("span", "price-val", formatRupiah(price)))

  // arahkan ke detail kosong kalau belum ada jadwal
  const link = el("a", "btn-ticket", "Get tickets →")
  link.href = `${info.hasShowtime ? "movie-detail.html" : "movie-detail-empty.html"}?id=${movie.id}`

  footer.append(priceWrap, link)
  body.append(genreList, el("h3", "movie-title", movie.title), release, desc, footer)
  article.append(poster, body)
  return article
}
