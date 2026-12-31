// key localStorage
const MOVIES_KEY = STORAGE_KEYS.movies || "cinepop_movies"
const SHOWTIMES_KEY = STORAGE_KEYS.showtimes || "cinepop_showtimes"
const STUDIOS_KEY = STORAGE_KEYS.studios || "cinepop_studios"
const BOOKINGS_KEY = STORAGE_KEYS.bookings || "cinepop_bookings"
const CATEGORIES_KEY = STORAGE_KEYS.categories || "cinepop_categories"
const PROMOS_KEY = STORAGE_KEYS.promos || "cinepop_promos"
const USERS_KEY = STORAGE_KEYS.users || "cinepop_users"

// opsi ikon & gradient poster
const POSTER_ICONS = [
  { name: "film", cls: "fa-solid fa-film" },
  { name: "bolt", cls: "fa-solid fa-bolt" },
  { name: "smile", cls: "fa-regular fa-face-smile" },
  { name: "heart", cls: "fa-regular fa-heart" },
  { name: "compass", cls: "fa-regular fa-compass" },
  { name: "moon", cls: "fa-regular fa-moon" },
  { name: "star", cls: "fa-regular fa-star" },
  { name: "eye", cls: "fa-regular fa-eye" },
  { name: "map", cls: "fa-regular fa-map" },
  { name: "house", cls: "fa-solid fa-house" },
  { name: "cloud", cls: "fa-solid fa-cloud" },
  { name: "music", cls: "fa-solid fa-music" },
  { name: "book", cls: "fa-solid fa-book-open" },
  { name: "search", cls: "fa-solid fa-magnifying-glass" },
  { name: "award", cls: "fa-solid fa-award" },
  { name: "feather", cls: "fa-solid fa-feather" },
  { name: "chip", cls: "fa-solid fa-microchip" },
  { name: "camera", cls: "fa-solid fa-camera" },
  { name: "clock", cls: "fa-regular fa-clock" },
  { name: "headphones", cls: "fa-solid fa-headphones" },
  { name: "pulse", cls: "fa-solid fa-heart-pulse" },
  { name: "anchor", cls: "fa-solid fa-anchor" },
  { name: "sun", cls: "fa-solid fa-sun" },
  { name: "target", cls: "fa-regular fa-circle-dot" },
]

const POSTER_GRADIENTS = [
  "linear-gradient(135deg, #f97316, #ec4899)",
  "linear-gradient(135deg, #3b82f6, #06b6d4)",
  "linear-gradient(135deg, #a855f7, #ec4899)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #10b981, #06b6d4)",
  "linear-gradient(135deg, #1e293b, #4338ca)",
  "linear-gradient(135deg, #fb7185, #f97316)",
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
]

const DEFAULT_CATEGORY_NAMES = [
  "Action", "Comedy", "Sci-Fi", "Drama", "Horror",
  "Animation", "Adventure", "Romance", "Thriller", "Crime",
]

// state halaman
const PER_PAGE = 10
let currentPage = 1
let editingId = null
let deletingId = null
let toastTimer = null
let posterMode = "url"
let uploadedPosterData = ""
let selectedPosterIcon = POSTER_ICONS[0]
let selectedPosterGradient = POSTER_GRADIENTS[0]

let movies = []
let showtimes = []

// elemen jQuery
const $catalogCount = $("#catalogCount")
const $moviesBody = $("#moviesBody")
const $pagination = $("#pagination")

const $movieModal = $("#movieModal")
const $modalTitle = $("#modalTitle")
const $btnSaveMovie = $("#btnSaveMovie")
const $movieForm = $("#movieForm")
const $inputTitle = $("#inputTitle")
const $inputSynopsis = $("#inputSynopsis")
const $inputDuration = $("#inputDuration")
const $inputRating = $("#inputRating")
const $categoriesCheckboxes = $("#categoriesCheckboxes")
const $inputVisible = $("#inputVisible")

const $btnTabUrl = $("#btnTabUrl")
const $btnTabUpload = $("#btnTabUpload")
const $posterUrlWrap = $("#posterUrlWrap")
const $posterUploadWrap = $("#posterUploadWrap")
const $inputPosterUrl = $("#inputPosterUrl")
const $inputPosterFile = $("#inputPosterFile")
const $posterPreviewBox = $("#posterPreviewBox")
const $posterPreviewIcon = $("#posterPreviewIcon")
const $posterPreviewText = $("#posterPreviewText")
const $posterIconGrid = $("#posterIconGrid")
const $posterGradientGrid = $("#posterGradientGrid")

const $deleteModal = $("#deleteModal")
const $deleteDesc = $("#deleteDesc")
const $toastEl = $("#adminToast")
const $toastText = $("#adminToastText")

function saveMovies() {
  localStorage.setItem(MOVIES_KEY, JSON.stringify(movies))
}

function showToast(msg) {
  $toastText.text(msg)
  $toastEl.removeClass("hidden").css("display", "flex").stop(true, true).hide().fadeIn(180)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    $toastEl.fadeOut(220, () => $toastEl.addClass("hidden"))
  }, 2500)
}

function formatDuration(mins) {
  const m = Number(mins) || 120
  const h = Math.floor(m / 60)
  const r = m % 60
  return h > 0 ? `${h}h ${r}m` : `${r}m`
}

function resolvePosterUrl(movie) {
  const raw = movie.posterPath || movie.poster_path || movie.poster || ""
  if (!raw) return ""
  if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("../")) return raw
  if (raw.startsWith("/")) return `https://image.tmdb.org/t/p/w200${raw}`
  return `../${raw}`
}

// hitung jadwal upcoming dengan Moment.js
function countUpcomingShowtimes(movieId) {
  const now = moment()
  return showtimes.filter((st) => {
    if (String(st.movieId) !== String(movieId)) return false
    const stTime = moment(`${st.date} ${st.time || "00:00"}`, "YYYY-MM-DD HH:mm")
    return stTime.isSameOrAfter(now)
  }).length
}

function getAvailableCategories() {
  const saved = getData(CATEGORIES_KEY) || []
  if (saved.length > 0) return saved.map((c) => c.name || c).filter(Boolean)
  return DEFAULT_CATEGORY_NAMES
}

function updateSidebarBadges() {
  const map = {
    "badge-movies": movies.length,
    "badge-categories": (getData(CATEGORIES_KEY) || []).length,
    "badge-studios": (getData(STUDIOS_KEY) || []).length,
    "badge-showtimes": showtimes.length,
    "badge-promos": (getData(PROMOS_KEY) || []).length,
    "badge-bookings": (getData(BOOKINGS_KEY) || []).length,
    "badge-users": (getData(USERS_KEY) || []).length,
  }
  $.each(map, (id, value) => {
    $(`#${id}`).text(value)
  })
}

// render checkbox kategori di modal
function renderCategoryCheckboxes(selected = []) {
  const selectedLower = selected.map((s) => String(s).toLowerCase())
  $categoriesCheckboxes.empty()

  getAvailableCategories().forEach((name) => {
    const isChecked = selectedLower.includes(name.toLowerCase())
    const $label = $("<label>", {
      class: "inline-flex items-center gap-1.5 text-xs text-dark cursor-pointer",
    }).append(
      $("<input>", {
        type: "checkbox",
        name: "categories",
        value: name,
        checked: isChecked,
        class: "w-3.5 h-3.5 accent-[#c28e64] rounded",
      }),
      document.createTextNode(name)
    )
    $categoriesCheckboxes.append($label)
  })
}

// update tampilan preview poster di modal
function updatePosterPreview() {
  const url = posterMode === "url" ? $inputPosterUrl.val().trim() : uploadedPosterData

  if (url) {
    $posterPreviewBox.css({
      backgroundImage: `url("${url}")`,
      background: "",
    })
    $posterPreviewBox.css("background-image", `url("${url}")`)
    $posterPreviewIcon.hide()
    $posterPreviewText.text("Custom poster image preview.")
  } else {
    $posterPreviewBox.css({
      backgroundImage: selectedPosterGradient,
    })
    $posterPreviewIcon.attr("class", selectedPosterIcon.cls).show()
    $posterPreviewText.text(`Icon "${selectedPosterIcon.name}" on the selected gradient.`)
  }
}

function renderPosterIconGrid() {
  $posterIconGrid.empty()
  POSTER_ICONS.forEach((item) => {
    const isActive = selectedPosterIcon.name === item.name
    const $btn = $("<button>", {
      type: "button",
      class: `poster-icon-btn w-full aspect-square rounded-lg flex justify-center items-center text-xs transition ${isActive ? "bg-dark text-cream" : "bg-sand/60 text-dark hover:bg-sand"
        }`,
      "data-name": item.name,
      "data-cls": item.cls,
    }).append($("<i>", { class: item.cls }))
    $posterIconGrid.append($btn)
  })
}

function renderPosterGradientGrid() {
  $posterGradientGrid.empty()
  POSTER_GRADIENTS.forEach((grad) => {
    const isActive = selectedPosterGradient === grad
    const $btn = $("<button>", {
      type: "button",
      class: `poster-grad-btn w-7 h-7 rounded-lg transition ${isActive ? "ring-2 ring-dark ring-offset-1 ring-offset-cream" : "border border-dark/15"
        }`,
      css: { backgroundImage: grad },
      "data-grad": grad,
    })
    $posterGradientGrid.append($btn)
  })
}

function setPosterTab(mode) {
  posterMode = mode
  if (mode === "url") {
    $btnTabUrl.removeClass("bg-sand/70 text-dark hover:bg-sand").addClass("bg-accent text-footer")
    $btnTabUpload.removeClass("bg-accent text-footer").addClass("bg-sand/70 text-dark hover:bg-sand")
    $posterUrlWrap.removeClass("hidden").addClass("flex")
    $posterUploadWrap.removeClass("flex").addClass("hidden")
  } else {
    $btnTabUpload.removeClass("bg-sand/70 text-dark hover:bg-sand").addClass("bg-accent text-footer")
    $btnTabUrl.removeClass("bg-accent text-footer").addClass("bg-sand/70 text-dark hover:bg-sand")
    $posterUploadWrap.removeClass("hidden").addClass("flex")
    $posterUrlWrap.removeClass("flex").addClass("hidden")
  }
  updatePosterPreview()
}

// render pagination
function renderPagination(totalItems) {
  $pagination.empty()
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE))
  if (totalPages <= 1) return

  const $prevBtn = $("<button>", {
    type: "button",
    class: "page-btn w-8 h-8 rounded-full border border-sand bg-cream-light text-dark text-xs disabled:opacity-40",
    "data-page": currentPage - 1,
    disabled: currentPage === 1,
  }).append($("<i>", { class: "fa-solid fa-arrow-left text-[10px]" }))
  $pagination.append($prevBtn)

  for (let i = 1; i <= totalPages; i++) {
    const $btn = $("<button>", {
      type: "button",
      class: `page-btn w-8 h-8 rounded-full text-xs font-bold transition ${i === currentPage
        ? "bg-accent text-footer"
        : "border border-sand bg-cream-light text-dark hover:bg-sand"
        }`,
      "data-page": i,
      text: String(i),
    })
    $pagination.append($btn)
  }

  const $nextBtn = $("<button>", {
    type: "button",
    class: "page-btn w-8 h-8 rounded-full border border-sand bg-cream-light text-dark text-xs disabled:opacity-40",
    "data-page": currentPage + 1,
    disabled: currentPage === totalPages,
  }).append($("<i>", { class: "fa-solid fa-arrow-right text-[10px]" }))
  $pagination.append($nextBtn)
}

// render tabel film
function renderTable() {
  $catalogCount.text(`${movies.length} titles in the catalog`)

  const totalPages = Math.max(1, Math.ceil(movies.length / PER_PAGE))
  if (currentPage > totalPages) currentPage = totalPages

  const startIdx = (currentPage - 1) * PER_PAGE
  const pageItems = movies.slice(startIdx, startIdx + PER_PAGE)

  $moviesBody.empty()

  if (pageItems.length === 0) {
    $moviesBody.append(
      $("<tr>").append(
        $("<td>", {
          colspan: 4,
          class: "py-8 px-4 text-center text-xs text-dark-muted",
          text: "No movies in catalog yet. Click '+ Add movie'.",
        })
      )
    )
    renderPagination(0)
    return
  }

  pageItems.forEach((movie) => {
    const isVisible = movie.visible !== false
    const categories = Array.isArray(movie.categories) ? movie.categories : []
    const upcomingCount = countUpcomingShowtimes(movie.id)
    const posterUrl = resolvePosterUrl(movie)

    // kolom MOVIE
    const $poster = $("<div>", {
      class: "w-10 h-[56px] rounded-md bg-footer bg-cover bg-center bg-no-repeat shrink-0 flex justify-center items-center text-cream text-sm",
    })
    if (posterUrl) {
      $poster.css("background-image", `url("${posterUrl}")`)
    } else {
      $poster.css("background-image", movie.posterGradient || POSTER_GRADIENTS[0])
      $poster.append($("<i>", { class: movie.posterIcon || "fa-solid fa-film" }))
    }

    const $statusBadge = $("<span>", {
      class: isVisible
        ? "mt-1 w-fit px-2 py-0.5 rounded-full bg-success-bg text-dark text-[10px] font-bold inline-flex items-center gap-1"
        : "mt-1 w-fit px-2 py-0.5 rounded-full bg-sand text-dark-muted text-[10px] font-bold inline-flex items-center gap-1",
    }).append(
      $("<i>", { class: isVisible ? "fa-regular fa-eye text-[9px]" : "fa-regular fa-eye-slash text-[9px]" }),
      isVisible ? " Visible" : " Hidden"
    )

    const $movieCell = $("<div>", { class: "flex items-center gap-3" }).append(
      $poster,
      $("<div>", { class: "flex flex-col gap-0.5" }).append(
        $("<p>", { class: "text-xs font-bold text-dark leading-snug", text: movie.title || "Untitled" }),
        $("<p>", {
          class: "text-[11px] text-dark-muted",
          text: `${movie.rating || "PG-13"} · ${formatDuration(movie.duration || movie.runtime)}`,
        }),
        $statusBadge
      )
    )

    // kolom CATEGORIES
    const $catWrap = $("<div>", { class: "flex flex-wrap gap-1.5 max-w-[200px]" })
    categories.slice(0, 2).forEach((cat) => {
      $catWrap.append(
        $("<span>", {
          class: "px-2.5 py-0.5 rounded-full bg-sand/70 text-dark text-[10px] font-semibold",
          text: cat,
        })
      )
    })
    if (categories.length > 2) {
      $catWrap.append(
        $("<span>", {
          class: "px-2 py-0.5 rounded-full bg-cream-light border border-sand text-dark-muted text-[10px] font-bold",
          text: `+${categories.length - 2}`,
        })
      )
    }

    // kolom SHOWTIMES
    const $showBadge = $("<span>", {
      class: upcomingCount > 0
        ? "px-2.5 py-1 rounded-full bg-accent-bg border border-accent-border text-dark text-[10px] font-bold whitespace-nowrap"
        : "px-2.5 py-1 rounded-full bg-cream-light border border-sand text-dark-muted text-[10px] font-semibold whitespace-nowrap",
      text: upcomingCount > 0 ? `${upcomingCount} upcoming` : "No showtimes",
    })

    // kolom ACTIONS (grid 2x2)
    const $viewBtn = $("<a>", {
      href: `../movie-detail.html?id=${movie.id}`,
      class: "px-2.5 py-1.5 rounded-full bg-cream-light border border-sand text-dark text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-sand transition whitespace-nowrap",
    }).append($("<i>", { class: "fa-solid fa-arrow-up-right-from-square text-[10px]" }), " View page")

    const $editBtn = $("<button>", {
      type: "button",
      class: "btn-edit px-2.5 py-1.5 rounded-full bg-sand text-dark text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-sand-hover transition",
      "data-id": movie.id,
    }).append($("<i>", { class: "fa-regular fa-pen-to-square text-[10px]" }), " Edit")

    const $toggleBtn = $("<button>", {
      type: "button",
      class: "btn-toggle px-2.5 py-1.5 rounded-full bg-sand/70 text-dark text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-sand transition",
      "data-id": movie.id,
    }).append(
      $("<i>", { class: isVisible ? "fa-regular fa-eye-slash text-[10px]" : "fa-regular fa-eye text-[10px]" }),
      isVisible ? " Hide" : " Show"
    )

    const $delBtn = $("<button>", {
      type: "button",
      class: "btn-delete px-2.5 py-1.5 rounded-full bg-danger text-cream text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-danger-hover transition",
      "data-id": movie.id,
    }).append($("<i>", { class: "fa-regular fa-trash-can text-[10px]" }), " Delete")

    const $row = $("<tr>", { class: "border-b border-border-dark last:border-b-0" }).append(
      $("<td>", { class: "py-3 px-4 align-middle" }).append($movieCell),
      $("<td>", { class: "py-3 px-4 align-middle" }).append($catWrap),
      $("<td>", { class: "py-3 px-4 align-middle" }).append($showBadge),
      $("<td>", { class: "py-3 px-4 align-middle" }).append(
        $("<div>", { class: "grid grid-cols-2 gap-1.5 w-fit" }).append($viewBtn, $editBtn, $toggleBtn, $delBtn)
      )
    )

    $moviesBody.append($row)
  })

  renderPagination(movies.length)
}

function toggleVisibility(movieId) {
  movies = movies.map((m) =>
    String(m.id) === String(movieId) ? { ...m, visible: m.visible === false } : m
  )
  saveMovies()
  renderTable()
  showToast("Movie visibility updated.")
}

function openFormModal(movie = null) {
  editingId = movie ? movie.id : null
  uploadedPosterData = ""
  $inputPosterFile.val("")

  if (movie) {
    $modalTitle.empty().append($("<i>", { class: "fa-regular fa-pen-to-square" }), " Edit movie")
    $btnSaveMovie.empty().append($("<i>", { class: "fa-regular fa-floppy-disk" }), " Save changes")
    $inputTitle.val(movie.title || "")
    $inputSynopsis.val(movie.overview || "")
    $inputDuration.val(movie.duration || movie.runtime || 120)
    $inputRating.val(movie.rating || "PG-13")
    $inputVisible.prop("checked", movie.visible !== false)
    renderCategoryCheckboxes(Array.isArray(movie.categories) ? movie.categories : [])

    const existingPoster = movie.posterPath || movie.poster_path || movie.poster || ""
    if (existingPoster.startsWith("data:")) {
      uploadedPosterData = existingPoster
      $inputPosterUrl.val("")
      setPosterTab("upload")
    } else {
      $inputPosterUrl.val(existingPoster)
      setPosterTab("url")
    }

    selectedPosterIcon = POSTER_ICONS.find((i) => i.cls === movie.posterIcon) || POSTER_ICONS[0]
    selectedPosterGradient = movie.posterGradient || POSTER_GRADIENTS[0]
  } else {
    $modalTitle.empty().append($("<i>", { class: "fa-solid fa-film" }), " Add movie")
    $btnSaveMovie.empty().append($("<i>", { class: "fa-regular fa-floppy-disk" }), " Add movie")
    $movieForm[0].reset()
    $inputRating.val("PG-13")
    $inputVisible.prop("checked", true)
    renderCategoryCheckboxes([])
    $inputPosterUrl.val("")
    selectedPosterIcon = POSTER_ICONS[0]
    selectedPosterGradient = POSTER_GRADIENTS[0]
    setPosterTab("url")
  }

  renderPosterIconGrid()
  renderPosterGradientGrid()
  updatePosterPreview()
  $movieModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
  $inputTitle.trigger("focus")
}

function closeFormModal() {
  $movieModal.fadeOut(150, () => $movieModal.addClass("hidden"))
  editingId = null
}

function openDeleteModal(movie) {
  deletingId = movie.id
  $deleteDesc.empty().append(
    "Delete ",
    $("<strong>", { class: "text-dark", text: movie.title }),
    " from the catalog? This cannot be undone."
  )
  $deleteModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
}

function closeDeleteModal() {
  $deleteModal.fadeOut(150, () => $deleteModal.addClass("hidden"))
  deletingId = null
}

// event delegation tabel & pagination
$moviesBody.on("click", ".btn-edit", function () {
  const id = $(this).data("id")
  const movie = movies.find((m) => String(m.id) === String(id))
  if (movie) openFormModal(movie)
})

$moviesBody.on("click", ".btn-toggle", function () {
  toggleVisibility($(this).data("id"))
})

$moviesBody.on("click", ".btn-delete", function () {
  const id = $(this).data("id")
  const movie = movies.find((m) => String(m.id) === String(id))
  if (movie) openDeleteModal(movie)
})

$pagination.on("click", ".page-btn", function () {
  const page = Number($(this).data("page"))
  if (page >= 1) {
    currentPage = page
    renderTable()
  }
})

// event poster tabs, upload, preview, icon & gradient
$btnTabUrl.on("click", () => setPosterTab("url"))
$btnTabUpload.on("click", () => setPosterTab("upload"))
$inputPosterUrl.on("input", updatePosterPreview)

$inputPosterFile.on("change", function () {
  const file = this.files && this.files[0]
  if (!file) {
    uploadedPosterData = ""
    updatePosterPreview()
    return
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedPosterData = e.target.result
    updatePosterPreview()
  }
  reader.readAsDataURL(file)
})

$posterIconGrid.on("click", ".poster-icon-btn", function () {
  selectedPosterIcon = { name: $(this).data("name"), cls: $(this).data("cls") }
  renderPosterIconGrid()
  updatePosterPreview()
})

$posterGradientGrid.on("click", ".poster-grad-btn", function () {
  selectedPosterGradient = $(this).data("grad")
  renderPosterGradientGrid()
  updatePosterPreview()
})

// simpan film baru / hasil edit
$movieForm.on("submit", (e) => {
  e.preventDefault()
  const title = $inputTitle.val().trim()
  if (!title) return

  const checkedCats = $categoriesCheckboxes
    .find("input[name='categories']:checked")
    .map((_, el) => el.value)
    .get()

  const posterPath = posterMode === "url" ? $inputPosterUrl.val().trim() : uploadedPosterData

  const payload = {
    title,
    overview: $inputSynopsis.val().trim(),
    duration: Number($inputDuration.val()) || 120,
    rating: $inputRating.val() || "PG-13",
    categories: checkedCats.length ? checkedCats : ["Drama"],
    posterPath,
    posterIcon: selectedPosterIcon.cls,
    posterGradient: selectedPosterGradient,
    visible: $inputVisible.is(":checked"),
  }

  if (editingId !== null) {
    movies = movies.map((m) =>
      String(m.id) === String(editingId) ? { ...m, ...payload } : m
    )
    showToast("Movie updated.")
  } else {
    const nextId = movies.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1
    movies.unshift({ id: nextId, ...payload })
    showToast("Movie added to the catalog.")
  }

  saveMovies()
  updateSidebarBadges()
  renderTable()
  closeFormModal()
})

// konfirmasi hapus
$("#btnConfirmDelete").on("click", () => {
  if (deletingId === null) return
  movies = movies.filter((m) => String(m.id) !== String(deletingId))
  saveMovies()
  updateSidebarBadges()
  renderTable()
  closeDeleteModal()
  showToast("Movie deleted.")
})

$("#btnAddMovie").on("click", () => openFormModal(null))
$("#btnCloseModal, #btnCancelModal").on("click", closeFormModal)
$("#btnCloseDelete, #btnCancelDelete").on("click", closeDeleteModal)

// inisialisasi halaman
function initMovies() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return
  }
  if (user.role !== "admin") {
    window.location.href = "../index.html"
    return
  }

  movies = getData(MOVIES_KEY) || []
  showtimes = getData(SHOWTIMES_KEY) || []

  updateSidebarBadges()
  renderTable()
}

initMovies()
