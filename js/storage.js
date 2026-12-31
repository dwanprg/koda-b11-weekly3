// nama key yang disimpan di localStorage
const STORAGE_KEYS = {
  movies: "cinepop_movies",
  studios: "cinepop_studios",
  showtimes: "cinepop_showtimes",
  promos: "cinepop_promos",
  users: "cinepop_users",
  bookings: "cinepop_bookings",
  currentUser: "cinepop_current_user",
  categories: "cinepop_categories",
}

// data dummy awal saat pertama dibuka
const SEED_DATA = {
  movies: [],
  categories: [
    { id: 1, name: "Action", slug: "action", icon: "fa-bolt", color: "#ecd6c1" },
    { id: 2, name: "Adventure", slug: "adventure", icon: "fa-regular fa-compass", color: "#e3eceb" },
    { id: 3, name: "Animation", slug: "animation", icon: "fa-regular fa-star", color: "#f0dedd" },
    { id: 4, name: "Comedy", slug: "comedy", icon: "fa-regular fa-face-smile", color: "#efeae2" },
    { id: 5, name: "Crime", slug: "crime", icon: "fa-solid fa-shield-halved", color: "#becbcc" },
    { id: 6, name: "Drama", slug: "drama", icon: "fa-solid fa-feather", color: "#d9d1c2" },
    { id: 7, name: "Horror", slug: "horror", icon: "fa-regular fa-moon", color: "#becbcc" },
    { id: 8, name: "Romance", slug: "romance", icon: "fa-regular fa-heart", color: "#cfa684" },
    { id: 9, name: "Sci-Fi", slug: "sci-fi", icon: "fa-solid fa-microchip", color: "#e3eceb" },
    { id: 10, name: "Thriller", slug: "thriller", icon: "fa-solid fa-heart-pulse", color: "#d6d1c6" },
  ],
  studios: [
    { id: 1, name: "Studio 1 - Popcorn Hall", rows: 8, cols: 12, aisleAfter: 6 },
    { id: 2, name: "Studio 2 - Velvet Room", rows: 6, cols: 10, aisleAfter: 5 },
  ],
  // movieId disesuaikan sama id film dari tmdb
  showtimes: [
    {
      id: 1,
      movieId: 1003596,
      studioId: 1,
      date: "2026-12-31",
      time: "14:00",
      price: 45000,
      bookedSeats: ["A1", "A2"],
    },
    {
      id: 2,
      movieId: 1,
      studioId: 2,
      date: "2026-12-31",
      time: "19:30",
      price: 50000,
      bookedSeats: ["B3"],
    },
    {
      id: 3,
      movieId: 2,
      studioId: 1,
      date: "2027-01-01",
      time: "16:00",
      price: 50000,
      bookedSeats: [],
    },
  ],
  // disamakan dengan skema admin-promos.js
  promos: [
    {
      id: 1,
      code: "CINEPOP10",
      type: "percent",
      value: 10,
      maxDiscount: 20000,
      minSpend: 50000,
      usageLimit: 100,
      used: 0,
      description: "10% off any booking, up to Rp 20.000",
      validFrom: "2026-12-01",
      validUntil: "2027-01-31",
      active: true,
    },
    {
      id: 2,
      code: "HEMAT15K",
      type: "fixed",
      value: 15000,
      maxDiscount: null,
      minSpend: 80000,
      usageLimit: 50,
      used: 0,
      description: "Rp 15.000 off orders over Rp 80.000",
      validFrom: "2026-12-01",
      validUntil: "2027-01-31",
      active: true,
    },
  ],
  // akun tes login
  users: [
    {
      id: 1,
      name: "Admin CinePop",
      fullname: "Admin CinePop",
      email: "admin@cinepop.com",
      password: "admin123",
      role: "admin",
      createdAt: "2026-12-01T00:00:00.000Z",
    },
    {
      id: 2,
      name: "User Demo",
      fullname: "User Demo",
      email: "user@cinepop.com",
      password: "user123",
      role: "user",
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  ],
  bookings: [],
}

// ambil & simpan array/object ke localStorage
function getData(key) {
  const raw = localStorage.getItem(key)
  return raw ? JSON.parse(raw) : []
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// isi localStorage jika key-nya kosong
function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.movies)) saveData(STORAGE_KEYS.movies, SEED_DATA.movies)
  if (!localStorage.getItem(STORAGE_KEYS.categories)) saveData(STORAGE_KEYS.categories, SEED_DATA.categories)
  if (!localStorage.getItem(STORAGE_KEYS.studios)) saveData(STORAGE_KEYS.studios, SEED_DATA.studios)
  if (!localStorage.getItem(STORAGE_KEYS.showtimes)) saveData(STORAGE_KEYS.showtimes, SEED_DATA.showtimes)
  if (!localStorage.getItem(STORAGE_KEYS.promos)) saveData(STORAGE_KEYS.promos, SEED_DATA.promos)
  if (!localStorage.getItem(STORAGE_KEYS.users)) saveData(STORAGE_KEYS.users, SEED_DATA.users)
  if (!localStorage.getItem(STORAGE_KEYS.bookings)) saveData(STORAGE_KEYS.bookings, SEED_DATA.bookings)
}

// cek user yang login
function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.currentUser)
  return raw ? JSON.parse(raw) : null
}

function setCurrentUser(user) {
  saveData(STORAGE_KEYS.currentUser, user)
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.currentUser)
}

initStorage()
