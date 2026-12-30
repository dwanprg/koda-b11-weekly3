# Weekly 3 - CinePop

Web booking tiket bioskop berbasis **Vanilla HTML5, CSS3, dan JavaScript** yang terintegrasi dengan **TMDb API**.
  - User untuk cari film, cek jadwal, pilih kursi, bayar, sampai lihat tiket.
  - Admin untuk kelola film, kategori, studio, jadwal, promo, data booking, dan user.

Pembagian halaman:
- **Public**: halaman depan untuk cari film, lihat daftar film, dan cek detail/jadwal (`index.html`, `movies.html`, `movie-detail.html`, `movie-detail-empty.html`)
- **Auth**: halaman masuk dan daftar akun (`login.html`, `register.html`)
- **User**: alur booking dari pilih kursi, kode promo, bayar, lihat tiket, sampai profil (`user/seat-selection.html`, `user/payment.html`, `user/tickets.html`, `user/profile.html`)
- **Admin**: dashboard sebagai pintu masuk (`admin/dashboard.html`), lalu modul katalog (`movies`, `movies-manage`, `movie-created`, `categories`) dan modul operasional (`studios`, `showtimes`, `promos`, `bookings`, `users`)

---

## Alur Pemesanan

User:
1. Buka `index.html` atau `movies.html`, lalu pilih film
2. Cek detail dan jadwal di `movie-detail.html` (kalau belum ada jadwal, arahkan ke `movie-detail-empty.html`)
3. Kalau belum login, masuk atau daftar dulu lewat `login.html` / `register.html`
4. Pilih kursi dan masukkan kode promo (opsional) di `user/seat-selection.html`
5. Pilih metode bayar dan konfirmasi di `user/payment.html`
6. Tiket terbit dan tampil di `user/tickets.html`

Admin:
1. Buka `admin/dashboard.html`
2. Pilih modul katalog (`movies`, `movies-manage`, `movie-created`, `categories`) atau operasional (`studios`, `showtimes`, `promos`, `bookings`, `users`)

---

## Flowchart

### User

```mermaid
flowchart TD
    A[Mulai] --> B[Cari film]
    B --> C{Ada jadwal?}
    C -- Tidak --> D[movie-detail-empty.html]
    D --> B
    C -- Ya --> E[movie-detail.html]
    E --> F{Sudah login?}
    F -- Belum --> G[login / register]
    G --> H[Pilih kursi & promo]
    F -- Sudah --> H
    H --> I[Pilih metode bayar]
    I --> J{Konfirmasi?}
    J -- Belum --> I
    J -- Ya --> K[Tiket terbit]
    K --> L[tickets.html]
    L --> M[Selesai]
```

### Admin

```mermaid
flowchart LR
    A[Dashboard] --> B{Modul}
    B -- Katalog --> C[movies / manage / movie-created / categories]
    B -- Operasional --> D[studios / showtimes / promos / bookings / users]
```

---

## Pseudocode

### User
```text
START
  DISPLAY index.html OR movies.html
  INPUT film_dipilih

  IF film_dipilih.jadwal == KOSONG THEN
    DISPLAY movie-detail-empty.html
    GO TO movies.html
  ELSE
    DISPLAY movie-detail.html
    INPUT jadwal_dipilih

    IF user.sudah_login == FALSE THEN
      DISPLAY login.html OR register.html
      PROSES login sampai berhasil
    ENDIF

    DISPLAY user/seat-selection.html
    INPUT daftar_kursi (minimal 1 kursi kosong)
    subtotal = jumlah(daftar_kursi) * harga_tiket

    INPUT kode_promo (opsional)
    IF kode_promo != KOSONG AND cek_valid(kode_promo) == TRUE THEN
      diskon = hitung_diskon(subtotal, kode_promo)
      total = subtotal - diskon
    ELSE
      total = subtotal
    ENDIF

    DISPLAY user/payment.html
    konfirmasi = FALSE
    WHILE konfirmasi == FALSE
      DISPLAY ringkasan_pesanan, total
      INPUT metode_bayar
      INPUT konfirmasi (TRUE / FALSE)
    ENDWHILE

    SIMPAN data_booking
    UBAH status daftar_kursi menjadi "terisi"
    BUAT tiket
    DISPLAY user/tickets.html
  ENDIF
END
```

### Admin
```text
START
  DISPLAY admin/dashboard.html
  INPUT modul

  IF modul == "katalog" THEN
    DISPLAY admin/movies.html OR admin/categories.html
    // tambah/edit: admin/movies-manage.html -> admin/movie-created.html
  ELSE IF modul == "operasional" THEN
    DISPLAY admin/studios.html OR admin/showtimes.html OR admin/promos.html OR admin/bookings.html OR admin/users.html
  ENDIF
END
```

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
├── css/
│   ├── style.css               # Global: reset, :root, navbar, footer
│   ├── auth.css                # Khusus login.html & register.html
│   ├── public.css              # Khusus index, movies, movie-detail
│   ├── user.css                # Khusus seat-selection, payment, tickets, profile
│   └── admin.css               # Khusus sidebar, topbar, kartu & tabel admin
│
├── js/
│   ├── config.js               # Konfigurasi API TMDb (diabaikan oleh git)
│   ├── storage.js              # Helper localStorage & seed data
│   ├── api.js                  # Semua fungsi fetch TMDb
│   ├── utils.js                # Helper bersama (el, formatRupiah, getShowtimeInfo, createMovieCard)
│   ├── layout.js               # Render navbar & footer dinamis
│   └── pages/                  # Logika khusus per halaman
│       ├── index.js
│       ├── movies.js
│       ├── movie-detail.js
│       ├── auth.js
│       ├── user.js
│       └── admin.js
│
├── assets/
│   ├── images/                 # logo.png, no-poster.jpeg, poster film
│   └── icon/                   # icon-user.png
│
├── .gitignore
└── README.md
```

---

## Cara Menjalankan Proyek

1. **Buat file konfigurasi API (`js/config.js`)**
   File ini diabaikan oleh `.gitignore` demi keamanan API key:
   ```javascript
   const API_CONFIG = {
     baseUrl: "https://api.themoviedb.org/3",
     apiKey: "YOUR_TMDB_API_KEY",
     imageUrl: "https://image.tmdb.org/t/p/w500",
   };
   ```

2. **Jalankan dengan Live Server**
   Buka proyek di VS Code dan jalankan `index.html` menggunakan ekstensi **Live Server**.

3. **Akun Demo** (otomatis dibuat oleh `js/storage.js`):
   - **Admin**: `admin@cinepop.com` / `admin123`
   - **User**: `user@cinepop.com` / `user123`

---

## Fitur & Daftar Halaman

### Public
- [ ] `index.html` — Homepage (Hero, Three taps to showtime, Now Showing)
- [ ] `movies.html` — Daftar semua film (All Movies)
- [ ] `movie-detail.html` — Detail film dengan jadwal tayang (With Showtime)
- [ ] `movie-detail-empty.html` — Detail film tanpa jadwal tayang (Without Showtime)

### Auth
- [ ] `login.html` — Halaman Login
- [ ] `register.html` — Halaman Register

### User
- [ ] `user/seat-selection.html` — Pilih kursi & kode promo
- [ ] `user/payment.html` — Alur pembayaran (Payment Flow)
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
