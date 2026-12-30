async function fetchTmdb(endpoint, errorMsg) {
  const sep = endpoint.includes("?") ? "&" : "?"
  const url = `${API_CONFIG.baseUrl}${endpoint}${sep}api_key=${API_CONFIG.apiKey}&language=id-ID`
  const res = await fetch(url)
  if (!res.ok) throw new Error(errorMsg)
  return res.json()
}

const fetchMoviesNowPlaying = (page = 1) =>
  fetchTmdb(`/movie/now_playing?page=${page}`, "Failed to retrieve movie data")

const searchMovies = (query, page = 1) =>
  fetchTmdb(`/search/movie?query=${encodeURIComponent(query)}&page=${page}`, "Failed to find the movie")

const fetchMovieDetail = (movieId) =>
  fetchTmdb(`/movie/${movieId}?append_to_response=release_dates`, "Failed to retrieve movie details")

const fetchGenres = () =>
  fetchTmdb("/genre/movie/list", "Failed to capture the genre")

const getPosterUrl = (path) =>
  path ? `${API_CONFIG.imageUrl}${path}` : "assets/images/no-poster.jpeg"
