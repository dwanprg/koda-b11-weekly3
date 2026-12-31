# Weekly 3 - CinePop

Web booking tiket bioskop berbasis **Vanilla HTML5, CSS3, Tailwind CSS, dan JavaScript** yang terintegrasi dengan **TMDb API**.
- **User**: cari film, cek jadwal, pilih kursi, pakai kode promo, bayar, lihat/cetak tiket, sampai kelola profil.
- **Admin**: kelola film, kategori, studio, jadwal tayang, promo, data booking, dan daftar user.

Pembagian halaman:
- **Public**: halaman depan untuk cari film, lihat daftar film, dan cek detail/jadwal (`index.html`, `movies.html`, `movie-detail.html`)
- **Auth**: halaman masuk dan daftar akun (`login.html`, `register.html`)
- **User**: alur booking dari pilih kursi, kode promo, bayar, lihat tiket, sampai profil (`user/seat-selection.html`, `user/payment.html`, `user/tickets.html`, `user/profile.html`)
- **Admin**: dashboard sebagai pintu masuk (`admin/dashboard.html`), lalu modul katalog (`movies`, `categories`) dan modul operasional (`studios`, `showtimes`, `promos`, `bookings`, `users`)

---

## Alur Pemesanan

### User
1. Buka `index.html` atau `movies.html`, lalu pilih film
2. Cek detail dan jadwal di `movie-detail.html` (jika belum ada jadwal, menampilkan *empty state* langsung di halaman tersebut)
3. Kalau belum login, masuk atau daftar dulu lewat `login.html` / `register.html`
4. Pilih kursi dan masukkan kode promo (opsional) di `user/seat-selection.html`
5. Pilih metode bayar dan konfirmasi di `user/payment.html`
6. Tiket digital langsung tampil di `user/payment.html?code=...` dan tersimpan di `user/tickets.html`

### Admin
1. Buka `admin/dashboard.html`
2. Pilih modul katalog (`movies`, `categories`) atau operasional (`studios`, `showtimes`, `promos`, `bookings`, `users`)

---

## Flowchart

### User

```mermaid
flowchart LR
    A[Mulai] --> B[Cari film]
    B --> C{Ada jadwal?}
    C -- Tidak --> D[Empty state di movie-detail.html]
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
    B -- Katalog --> C[movies / categories]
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
    DISPLAY movie-detail.html (empty state)
    GO TO movies.html
  ELSE
    DISPLAY movie-detail.html
    INPUT jadwal_dipilih

    IF user.sudah_login == FALSE THEN
      DISPLAY login.html OR register.html
      PROSES login sampai berhasil
    ENDIF

    DISPLAY user/seat-selection.html
    INPUT daftar_kursi (minimal 1 kursi kosong, maks 8 kursi)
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
    UPDATE jumlah pemakaian kode_promo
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
├── movie-detail.html           # Public: Detail With Showtime & Empty State
│
├── login.html                  # Auth: Login
├── register.html               # Auth: Register
│
├── user/
│   ├── seat-selection.html     # User: Seat selection Flow + Promo
│   ├── payment.html            # User: Payment Flow & Digital Ticket
│   ├── tickets.html            # User: Owned Tickets
│   └── profile.html            # User: Profile + Navbar Dropdown
│
├── admin/
│   ├── dashboard.html          # Admin: Dashboard
│   ├── movies.html             # Admin: Movies CRUD
│   ├── categories.html         # Admin: Categories CRUD
│   ├── studios.html            # Admin: Studios CRUD & Seat Preview
│   ├── showtimes.html          # Admin: Showtimes CRUD & Overlap Check
│   ├── promos.html             # Admin: Promos CRUD
│   ├── bookings.html           # Admin: Bookings Management
│   └── users.html              # Admin: Users & Spend Stats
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
│   ├── amd-helper.js           # Modul AMD untuk penerapan RequireJS
│   ├── tailwind-config.js      # Konfigurasi tema Tailwind CSS
│   ├── utils.js                # Helper bersama (el, formatRupiah, getShowtimeInfo, createMovieCard)
│   ├── layout.js               # Render navbar & footer dinamis
│   └── pages/                  # Logika khusus per halaman
│       ├── index.js
│       ├── movies.js
│       ├── movie-detail.js
│       ├── login.js
│       ├── register.js
│       ├── seat-selection.js
│       ├── payment.js
│       ├── tickets.js
│       ├── profile.js
│       ├── dashboard.js
│       ├── admin-movies.js
│       ├── admin-categories.js
│       ├── admin-studios.js
│       ├── showtimes.js
│       ├── admin-promos.js
│       ├── admin-bookings.js
│       └── admin-users.js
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
- [x] `index.html` — Homepage (Hero, Three taps to showtime, Now Showing)
- [x] `movies.html` — Daftar semua film (All Movies)
- [x] `movie-detail.html` — Detail film dengan jadwal tayang (With Showtime) dan *empty state* (Without Showtime)

### Auth
- [x] `login.html` — Halaman Login
- [x] `register.html` — Halaman Register

### User
- [x] `user/seat-selection.html` — Pilih kursi & kode promo
- [x] `user/payment.html` — Alur pembayaran & tiket digital
- [x] `user/tickets.html` — Tiket yang dimiliki (Owned Tickets)
- [x] `user/profile.html` — Profil pengguna & dropdown navbar

### Admin
- [x] `admin/dashboard.html` — Dashboard admin
- [x] `admin/movies.html` — Kelola film (CRUD, filter kategori, preview poster)
- [x] `admin/categories.html` — Kelola kategori film
- [x] `admin/studios.html` — Kelola studio bioskop & preview layout kursi
- [x] `admin/showtimes.html` — Kelola jadwal tayang & cek bentrok slot
- [x] `admin/promos.html` — Kelola kode promo
- [x] `admin/bookings.html` — Daftar pemesanan & batalkan booking
- [x] `admin/users.html` — Daftar pengguna & statistik belanja
