## WEEKLY 3

membuat program booking cinema menggunakan html dan styling css.

## Fitur & Daftar Halaman

### Public
- [x] `index.html` — Homepage (Hero, Three taps to showtime, Now Showing)
- [x] `movies.html` — Daftar semua film (All Movies)
- [x] `movie-detail.html` — Detail film dengan jadwal tayang (With Showtime)
- [x] `movie-detail-empty.html` — Detail film tanpa jadwal tayang (Without Showtime)

### Auth
- [x] `login.html` — Halaman Login
- [x] `register.html` — Halaman Register

### User
- [x] `user/seat-selection.html` — Pilih kursi & kode promo
- [x] `user/payment.html` — Alur pembayaran (Payment Flow)
- [ ] `user/tickets.html` — Tiket yang dimiliki (Owned Tickets)
- [ ] `user/profile.html` — Profil pengguna & dropdown navbar

### Admin
- [ ] `admin/dashboard.html` — Dashboard admin
- [ ] `admin/movies.html` — Daftar film admin
- [ ] `admin/movies-manage.html` — Tambah/edit film
- [ ] `admin/movie-created.html` — Detail film yang baru dibuat
- [ ] `admin/categories.html` — Kelola kategori film
- [ ] `admin/studios.html` — Kelola studio bioskop
- [ ] `admin/showtimes.html` — Kelola jadwal tayang
- [ ] `admin/promos.html` — Kelola kode promo
- [ ] `admin/bookings.html` — Daftar pemesanan (List Booking)
- [ ] `admin/users.html` — Daftar pengguna (List Users)

---

## Struktur Folder

```text
CinePop/
├── index.html                  # Public: Homepage
├── movies.html                 # Public: All movies
├── movie-detail.html           # Public: Detail With Showtime
├── movie-detail-empty.html     # Public: Detail Without Showtime
│
├── login.html                  # Auth: Login
├── register.html               # Auth: Register
│
├── user/
│   ├── seat-selection.html     # User: Seat selection Flow + Promo
│   ├── payment.html            # User: Payment Flow
│   ├── tickets.html            # User: Owned Tickets
│   └── profile.html            # User: Profile + Navbar Dropdown
│
├── admin/
│   ├── dashboard.html          # Admin: Dashboard
│   ├── movies.html             # Admin: Movies
│   ├── movies-manage.html      # Admin: Movies - Manage Movie
│   ├── movie-created.html      # Admin: Created Movie Detail
│   ├── categories.html         # Admin: Categories - Manage Categories
│   ├── studios.html            # Admin: Studios - Manage Studio
│   ├── showtimes.html          # Admin: Showtimes - Manage Showtime
│   ├── promos.html             # Admin: Promos - Manage Promo
│   ├── bookings.html           # Admin: Bookings - List Booking
│   └── users.html              # Admin: Users - List Users
│
├── style/
│   ├── style.css               # Global: reset, :root, navbar, footer
│   ├── auth.css                # Khusus login.html & register.html
│   ├── public.css              # Khusus index, movies, movie-detail
│   ├── user.css                # Khusus seat-selection, payment, tickets, profile
│   └── admin.css               # Khusus sidebar, topbar, kartu & tabel admin
│
├── assets/
│   ├── images/                 # logo.png & poster film
│   └── icon/                   # icon-user.png, icon-point.png, dll.
│
└── README.md
```

---
