// ambil daftar film yang lagi tayang
async function fetchMoviesNowPlaying(page = 1) {
  const url = `${API_CONFIG.baseUrl}/movie/now_playing?api_key=${API_CONFIG.apiKey}&language=id-ID&page=${page}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to retrieve movie data");
  return res.json();
}

// cari film dari kata kunci
async function searchMovies(query, page = 1) {
  const url = `${API_CONFIG.baseUrl}/search/movie?api_key=${API_CONFIG.apiKey}&language=id-ID&query=${encodeURIComponent(query)}&page=${page}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to find the movie");
  return res.json();
}

// detail satu film berdasarkan id tmdb
async function fetchMovieDetail(movieId) {
  const url = `${API_CONFIG.baseUrl}/movie/${movieId}?api_key=${API_CONFIG.apiKey}&language=id-ID`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to retrieve movie details");
  return res.json();
}

// list genre buat filter/kategori
async function fetchGenres() {
  const url = `${API_CONFIG.baseUrl}/genre/movie/list?api_key=${API_CONFIG.apiKey}&language=id-ID`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to capture the genre");
  return res.json();
}

// fallback kalau film nggak punya poster
function getPosterUrl(path) {
  if (!path) return "assets/images/no-poster.jpeg";
  return `${API_CONFIG.imageUrl}${path}`;
}
