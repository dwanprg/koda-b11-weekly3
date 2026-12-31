const detailSection = document.querySelector(".detail-section")
const showtimesBox = document.querySelector(".showtimes-box")
const showtimesSub = document.querySelector(".showtimes-sub")
const showtimeCount = document.querySelector(".showtime-count")
const marqueeGrid = document.querySelector(".marquee-grid")

// ambil rating usia US (G, PG, PG-13, R)
function getAgeRating(detail) {
  const results = detail?.release_dates?.results || []
  const us = results.find((item) => item.iso_3166_1 === "US")
  const cert = us?.release_dates?.find((r) => r.certification)?.certification
  return cert || "NR"
}

// ubah menit ke format "2h 32m"
function formatRuntime(minutes) {
  if (!minutes) return "-"
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}h ${m}m` : `${m}m`
}

// format tanggal buat label tab (contoh: Tuesday / Tue, 22 Dec)
function formatDateTab(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return {
    day: d.toLocaleDateString("en-US", { weekday: "long" }),
    short: d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }),
  }
}

function renderDetailHero(movie, movieShowtimes) {
  if (!detailSection) return
  detailSection.textContent = ""

  const ageRating = getAgeRating(movie)
  const hasShowtime = movieShowtimes.length > 0
  const minPrice = hasShowtime ? Math.min(...movieShowtimes.map((s) => s.price)) : null

  const card = el("div", "detail-card")

  const poster = el("div", "detail-poster")
  poster.style.backgroundImage = `url("${getPosterUrl(movie.poster_path)}")`
  poster.style.backgroundSize = "cover"
  poster.style.backgroundPosition = "center"
  poster.append(el("span", "rating-pill", ageRating))

  const info = el("div", "detail-info")
  const backLink = el("a", "detail-back")
  backLink.href = "index.html#now-showing"
  backLink.append(el("i", "fa-solid fa-arrow-left"), " Now Showing")

  const genres = el("div", "detail-genres")
    ; (movie.genres || []).forEach((g) => {
      const pill = el("span", "detail-genre-pill")
      pill.append(el("i", "fa-solid fa-film"), ` ${g.name}`)
      genres.append(pill)
    })

  const meta = el("div", "detail-meta")
  const makeMeta = (icon, text) => {
    const pill = el("span", "meta-pill")
    pill.append(el("i", icon), ` ${text}`)
    return pill
  }
  meta.append(
    makeMeta("fa-regular fa-star", `Rated ${ageRating}`),
    makeMeta("fa-regular fa-clock", formatRuntime(movie.runtime)),
    makeMeta("fa-regular fa-calendar", `${movieShowtimes.length} upcoming showtime${movieShowtimes.length === 1 ? "" : "s"}`)
  )
  if (minPrice) meta.append(makeMeta("fa-solid fa-ticket", `From ${formatRupiah(minPrice)}`))

  const desc = el("p", "detail-desc", movie.overview || "No synopsis available.")

  const actions = el("div", "detail-actions")
  if (hasShowtime) {
    const pickBtn = el("a", "btn-primary")
    pickBtn.href = "#showtimes"
    pickBtn.append(el("i", "fa-regular fa-calendar"), " Pick a showtime")

    const allBtn = el("a", "btn-outline")
    allBtn.href = "movies.html"
    allBtn.append(el("i", "fa-solid fa-arrow-left"), " All movies")
    actions.append(pickBtn, allBtn)
  } else {
    const browseBtn = el("a", "btn-primary")
    browseBtn.href = "movies.html"
    browseBtn.append(el("i", "fa-solid fa-film"), " Browse movies")
    actions.append(browseBtn)
  }

  info.append(backLink, genres, el("h1", "detail-title", movie.title), meta, desc, actions)
  card.append(poster, info)
  detailSection.append(card)
}

function renderShowtimes(movieShowtimes, studios) {
  if (!showtimesBox) return
  showtimesBox.textContent = ""

  // kalau belum ada jadwal, tampilkan empty state
  if (!movieShowtimes.length) {
    if (showtimesSub) showtimesSub.textContent = "Upcoming screenings for this film."
    if (showtimeCount) showtimeCount.textContent = ""

    const empty = el("div", "showtimes-empty")
    const icon = el("div", "empty-icon")
    icon.append(el("i", "fa-regular fa-calendar"))

    const browseBtn = el("a", "btn-primary")
    browseBtn.href = "movies.html"
    browseBtn.append(el("i", "fa-solid fa-film"), " Browse movies")

    empty.append(
      icon,
      el("h3", "empty-title", "No upcoming showtimes"),
      el("p", "empty-desc", "This movie has no scheduled screenings right now. Check back soon or explore another film."),
      browseBtn
    )
    showtimesBox.append(empty)
    return
  }

  if (showtimesSub) showtimesSub.textContent = "Pick a date, then choose a showtime."
  if (showtimeCount) {
    showtimeCount.textContent = `${movieShowtimes.length} showtime${movieShowtimes.length === 1 ? "" : "s"}`
  }

  // ambil daftar tanggal unik dan urutkan
  const dates = [...new Set(movieShowtimes.map((s) => s.date))].sort()
  let activeDate = dates[0]

  const tabsWrap = el("div", "date-tabs")
  const grid = el("div", "showtimes-grid")
  const user = getCurrentUser()

  const renderCardsByDate = () => {
    grid.textContent = ""
    const list = movieShowtimes.filter((s) => s.date === activeDate)

    list.forEach((s) => {
      const studio = studios.find((st) => st.id === s.studioId)
      const totalSeats = studio ? studio.rows * studio.cols : 0
      const seatsLeft = Math.max(0, totalSeats - (s.bookedSeats?.length || 0))

      const card = el("a", "showtime-card")
      // sesuaikan path halaman pilih kursi kalau sudah dibuat
      card.href = user ? `user/seat-selection.html?showtimeId=${s.id}` : "login.html"

      const top = el("div", "showtime-card-top")
      top.append(el("span", "showtime-time", s.time), el("i", "fa-solid fa-arrow-right showtime-arrow"))

      const bottom = el("div", "showtime-card-bottom")
      bottom.append(
        el("span", "showtime-price", formatRupiah(s.price)),
        el("span", "seats-badge", `${seatsLeft} seats left`)
      )

      card.append(top, el("p", "showtime-studio", studio ? studio.name : "Studio"), bottom)
      grid.append(card)
    })
  }

  dates.forEach((date) => {
    const label = formatDateTab(date)
    const btn = el("button", date === activeDate ? "date-tab active" : "date-tab")
    btn.type = "button"
    btn.append(el("span", "tab-day", label.day), el("span", "tab-date", label.short))

    btn.addEventListener("click", () => {
      activeDate = date
      tabsWrap.querySelectorAll(".date-tab").forEach((t) => t.classList.remove("active"))
      btn.classList.add("active")
      renderCardsByDate()
    })
    tabsWrap.append(btn)
  })

  renderCardsByDate()

  const note = el("p", "showtime-note")
  note.append(
    el("i", "fa-solid fa-circle-info"),
    user
      ? " Pick a showtime to continue choosing your seats."
      : " Pick a showtime and you will be asked to log in before choosing seats."
  )

  showtimesBox.append(tabsWrap, grid, note)
}

function renderMarquee(movies, currentId, showtimes) {
  if (!marqueeGrid) return
  marqueeGrid.textContent = ""

  const others = movies.filter((m) => m.id !== currentId).slice(0, 4)
  others.forEach((m) => {
    const info = getShowtimeInfo(m.id, showtimes)
    const card = el("a", "marquee-card")
    card.href = `movie-detail.html?id=${m.id}`

    const poster = el("div", "marquee-poster")
    poster.style.backgroundImage = `url("${getPosterUrl(m.poster_path)}")`
    poster.style.backgroundSize = "cover"
    poster.style.backgroundPosition = "center"

    const body = el("div", "marquee-info")
    const metaText = [
      m.release_date || "-",
      info.hasShowtime ? `From ${formatRupiah(info.minPrice)}` : "No showtimes",
    ].join(" · ")

    body.append(
      el("h3", "", m.title),
      el("p", "marquee-meta", metaText),
      el("span", "marquee-link", "View film →")
    )

    card.append(poster, body)
    marqueeGrid.append(card)
  })
}

async function initMovieDetail() {
  const movieId = Number(new URLSearchParams(window.location.search).get("id"))
  if (!movieId) {
    if (detailSection) detailSection.append(el("p", "", "Movie not found."))
    return
  }

  const showtimes = getData(STORAGE_KEYS.showtimes)
  const studios = getData(STORAGE_KEYS.studios)
  const movieShowtimes = showtimes.filter((s) => String(s.movieId) === String(movieId))

  try {
    const [movie, nowPlayingRes] = await Promise.all([
      fetchMovieDetail(movieId),
      fetchMoviesNowPlaying(1),
    ])

    document.title = `CinePop - ${movie.title}`
    renderDetailHero(movie, movieShowtimes)
    renderShowtimes(movieShowtimes, studios)
    renderMarquee(nowPlayingRes.results || [], movieId, showtimes)
  } catch (err) {
    console.error(err)
    if (detailSection) detailSection.append(el("p", "", "Failed to load movie detail."))
  }
}

initMovieDetail()
