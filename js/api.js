// instance Axios jika CDN axios tersedia
const tmdbClient =
  typeof axios !== "undefined"
    ? axios.create({
      baseURL: API_CONFIG.baseUrl,
      params: {
        api_key: API_CONFIG.apiKey,
        language: "id-ID",
      },
    })
    : null

if (tmdbClient) {
  tmdbClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
      console.error("TMDB Axios Error:", error.message)
      return Promise.reject(error)
    }
  )
}

// helper fetch (Axios jika ada, fallback ke Fetch API)
async function fetchTmdb(endpoint, errorMsg) {
  if (tmdbClient) {
    try {
      return await tmdbClient.get(endpoint)
    } catch {
      throw new Error(errorMsg)
    }
  }
  const sep = endpoint.includes("?") ? "&" : "?"
  const url = `${API_CONFIG.baseUrl}${endpoint}${sep}api_key=${API_CONFIG.apiKey}&language=id-ID`
  const res = await fetch(url)
  if (!res.ok) throw new Error(errorMsg)
  return res.json()
}

// film yang lagi tayang
const fetchMoviesNowPlaying = (page = 1) =>
  fetchTmdb(`/movie/now_playing?page=${page}`, "Failed to retrieve movie data")

// cari film, pakai encodeURIComponent biar spasi / tanda & aman di url
const searchMovies = (query, page = 1) =>
  fetchTmdb(`/search/movie?query=${encodeURIComponent(query)}&page=${page}`, "Failed to find the movie")

// detail film sekalian ambil data rating usia (release_dates)
const fetchMovieDetail = (movieId) =>
  fetchTmdb(`/movie/${movieId}?append_to_response=release_dates`, "Failed to retrieve movie details")

// ambil genre dengan fetch().then().catch()
const fetchGenres = () =>
  fetch(`${API_CONFIG.baseUrl}/genre/movie/list?api_key=${API_CONFIG.apiKey}&language=id-ID`)
    .then((res) => {
      if (!res.ok) throw new Error("Failed to capture the genre")
      return res.json()
    })
    .catch((err) => {
      console.error(err)
      return { genres: [] }
    })

// pakai gambar lokal kalau poster dari tmdb kosong
const getPosterUrl = (path) => {
  if (path) return `${API_CONFIG.imageUrl}${path}`
  const inSubfolder = /\/(user|admin)\//.test(window.location.pathname)
  return inSubfolder ? "../assets/images/no-poster.jpeg" : "assets/images/no-poster.jpeg"
}
