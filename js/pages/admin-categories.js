// daftar 24 ikon & 10 warna sesuai desain modal
const CATEGORY_ICONS = [
  "fa-film", "fa-bolt", "fa-regular fa-face-smile", "fa-regular fa-heart",
  "fa-regular fa-compass", "fa-regular fa-moon", "fa-regular fa-star", "fa-regular fa-eye",
  "fa-regular fa-map", "fa-solid fa-house", "fa-solid fa-cloud", "fa-solid fa-music",
  "fa-solid fa-book-open", "fa-solid fa-magnifying-glass", "fa-solid fa-award", "fa-solid fa-feather",
  "fa-solid fa-microchip", "fa-solid fa-camera", "fa-regular fa-clock", "fa-solid fa-headphones",
  "fa-solid fa-heart-pulse", "fa-solid fa-anchor", "fa-solid fa-sun", "fa-regular fa-circle-dot",
]

const CATEGORY_COLORS = [
  "#ecd6c1", "#efeae2", "#d8e6df", "#d6d1c6", "#becbcc",
  "#f0dedd", "#e3eceb", "#cfa684", "#d9d1c2", "#e2dfd8",
]

// seed awal jika localStorage categories masih kosong
const DEFAULT_CATEGORIES = [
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
]

const ITEMS_PER_PAGE = 10

// ambil elemen dengan jQuery
const $categoriesBody = $("#categoriesBody")
const $categoryCount = $("#categoryCount")
const $pagination = $("#pagination")

const $categoryModal = $("#categoryModal")
const $modalTitle = $("#modalTitle")
const $btnSaveCategory = $("#btnSaveCategory")
const $categoryForm = $("#categoryForm")
const $inputName = $("#inputName")

const $previewPill = $("#previewPill")
const $previewIcon = $("#previewIcon")
const $previewText = $("#previewText")
const $iconGrid = $("#iconGrid")
const $colorGrid = $("#colorGrid")

const $deleteModal = $("#deleteModal")
const $deleteDesc = $("#deleteDesc")

const $toastEl = $("#adminToast")
const $toastText = $("#adminToastText")

let editingId = null
let deletingId = null
let selectedIcon = "fa-solid fa-tag"
let selectedColor = CATEGORY_COLORS[0]
let currentPage = 1
let toastTimer = null

// batasi halaman khusus admin
function guardAdmin() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return false
  }
  if (user.role !== "admin") {
    window.location.href = "../index.html"
    return false
  }
  return true
}

function toSlug(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

// pastikan class Font Awesome lengkap
function normalizeIcon(icon) {
  if (!icon) return "fa-solid fa-tag"
  return icon.includes("fa-solid") || icon.includes("fa-regular") ? icon : `fa-solid ${icon}`
}

function showToast(message) {
  $toastText.text(message)
  $toastEl.removeClass("hidden").css("display", "flex").stop(true, true).hide().fadeIn(180)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    $toastEl.fadeOut(220, () => $toastEl.addClass("hidden"))
  }, 2400)
}

function getCategories() {
  const saved = getData(STORAGE_KEYS.categories)
  if (saved && saved.length > 0) return saved
  saveData(STORAGE_KEYS.categories, DEFAULT_CATEGORIES)
  return DEFAULT_CATEGORIES
}

function updateSidebarBadges() {
  const map = {
    "badge-movies": getData(STORAGE_KEYS.movies).length,
    "badge-categories": getCategories().length,
    "badge-studios": getData(STORAGE_KEYS.studios).length,
    "badge-showtimes": getData(STORAGE_KEYS.showtimes).length,
    "badge-promos": getData(STORAGE_KEYS.promos).length,
    "badge-bookings": getData(STORAGE_KEYS.bookings).length,
    "badge-users": getData(STORAGE_KEYS.users).length,
  }
  $.each(map, (id, value) => {
    $(`#${id}`).text(value)
  })
}

function countMoviesInCategory(categoryName) {
  const movies = getData(STORAGE_KEYS.movies)
  const target = categoryName.toLowerCase()
  return movies.filter((movie) => {
    const list = Array.isArray(movie.categories)
      ? movie.categories
      : String(movie.categories || "").split(",")
    return list.some((c) => c.trim().toLowerCase() === target)
  }).length
}

// update tampilan preview di modal
function updatePreview() {
  const text = $inputName.val().trim() || "Category name"
  $previewText.text(text)
  $previewIcon.attr("class", `${normalizeIcon(selectedIcon)} text-[11px]`)
  $previewPill.css("background-color", selectedColor)
}

// render pilihan ikon di modal
function renderIconPicker() {
  $iconGrid.empty()
  CATEGORY_ICONS.forEach((iconClass) => {
    const fullClass = normalizeIcon(iconClass)
    const isActive = normalizeIcon(selectedIcon) === fullClass

    const $btn = $("<button>", {
      type: "button",
      class: `icon-option w-full aspect-square rounded-lg flex justify-center items-center text-xs transition ${isActive ? "bg-dark text-cream" : "bg-sand/60 text-dark hover:bg-sand"
        }`,
      "data-icon": fullClass,
    }).append($("<i>", { class: fullClass }))

    $iconGrid.append($btn)
  })
}

// render pilihan warna di modal
function renderColorPicker() {
  $colorGrid.empty()
  CATEGORY_COLORS.forEach((color) => {
    const isActive = selectedColor.toLowerCase() === color.toLowerCase()

    const $btn = $("<button>", {
      type: "button",
      class: `color-option w-7 h-7 rounded-lg transition ${isActive ? "ring-2 ring-dark ring-offset-1 ring-offset-cream" : "border border-dark/15"
        }`,
      css: { backgroundColor: color },
      "data-color": color,
      "aria-label": `Color ${color}`,
    })

    $colorGrid.append($btn)
  })
}

// render tombol pagination jika > 10 kategori
function renderPagination(totalItems) {
  $pagination.empty()
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE)
  if (totalPages <= 1) return

  const $prevBtn = $("<button>", {
    type: "button",
    class: "page-btn w-8 h-8 rounded-full border border-sand bg-cream-light text-dark text-xs disabled:opacity-40",
    "data-page": currentPage - 1,
    disabled: currentPage === 1,
  }).append($("<i>", { class: "fa-solid fa-arrow-left text-[10px]" }))
  $pagination.append($prevBtn)

  for (let i = 1; i <= totalPages; i++) {
    const $pageBtn = $("<button>", {
      type: "button",
      class: `page-btn w-8 h-8 rounded-full text-xs font-bold transition ${i === currentPage
        ? "bg-accent text-footer"
        : "border border-sand bg-cream-light text-dark hover:bg-sand"
        }`,
      "data-page": i,
      text: String(i),
    })
    $pagination.append($pageBtn)
  }

  const $nextBtn = $("<button>", {
    type: "button",
    class: "page-btn w-8 h-8 rounded-full border border-sand bg-cream-light text-dark text-xs disabled:opacity-40",
    "data-page": currentPage + 1,
    disabled: currentPage === totalPages,
  }).append($("<i>", { class: "fa-solid fa-arrow-right text-[10px]" }))
  $pagination.append($nextBtn)
}

// render tabel kategori pakai jQuery (tanpa innerHTML)
function renderCategories() {
  const categories = getCategories()
  const totalPages = Math.max(1, Math.ceil(categories.length / ITEMS_PER_PAGE))
  if (currentPage > totalPages) currentPage = totalPages

  const start = (currentPage - 1) * ITEMS_PER_PAGE
  const pageItems = categories.slice(start, start + ITEMS_PER_PAGE)

  $categoryCount.text(`${categories.length} ${categories.length === 1 ? "category" : "categories"}`)
  $categoriesBody.empty()

  if (pageItems.length === 0) {
    $categoriesBody.append(
      $("<tr>").append(
        $("<td>", {
          colspan: 3,
          class: "py-8 text-center text-xs text-dark-muted",
          text: "No categories yet.",
        })
      )
    )
    renderPagination(0)
    return
  }

  pageItems.forEach((cat) => {
    const totalMovies = countMoviesInCategory(cat.name)
    const iconClass = normalizeIcon(cat.icon)
    const bgColor = cat.color || CATEGORY_COLORS[0]

    const $categoryPill = $("<span>", {
      class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-dark border border-dark/10",
      css: { backgroundColor: bgColor },
    }).append($("<i>", { class: `${iconClass} text-[11px]` }), document.createTextNode(cat.name))

    const $usedBadge = $("<span>", {
      class: `inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${totalMovies > 0 ? "bg-[#ecd6c1] text-dark" : "bg-sand/70 text-dark-muted"
        }`,
      text: totalMovies > 0 ? `${totalMovies} ${totalMovies === 1 ? "movie" : "movies"}` : "Unused",
    })

    const $editBtn = $("<button>", {
      type: "button",
      class: "btn-edit px-3 py-1.5 rounded-full border border-sand bg-sand/60 text-dark text-[11px] font-bold hover:bg-sand transition",
      "data-id": cat.id,
    }).append($("<i>", { class: "fa-regular fa-pen-to-square mr-1" }), "Edit")

    const $deleteBtn = $("<button>", {
      type: "button",
      class: "btn-delete px-3 py-1.5 rounded-full bg-danger text-cream text-[11px] font-bold hover:bg-danger-hover transition",
      "data-id": cat.id,
    }).append($("<i>", { class: "fa-regular fa-trash-can mr-1" }), "Delete")

    const $row = $("<tr>", { class: "border-b border-border-dark last:border-b-0" }).append(
      $("<td>", { class: "py-2.5 px-4" }).append($categoryPill),
      $("<td>", { class: "py-2.5 px-4" }).append($usedBadge),
      $("<td>", { class: "py-2.5 px-4" }).append(
        $("<div>", { class: "flex items-center gap-2" }).append($editBtn, $deleteBtn)
      )
    )

    $categoriesBody.append($row)
  })

  renderPagination(categories.length)
}

function openAddModal() {
  editingId = null
  selectedIcon = "fa-solid fa-tag"
  selectedColor = CATEGORY_COLORS[0]
  $modalTitle.empty().append($("<i>", { class: "fa-solid fa-layer-group" }), " Add category")
  $btnSaveCategory.empty().append($("<i>", { class: "fa-regular fa-floppy-disk" }), " Add category")
  $categoryForm[0].reset()
  renderIconPicker()
  renderColorPicker()
  updatePreview()
  $categoryModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
  $inputName.trigger("focus")
}

function openEditModal(cat) {
  editingId = cat.id
  selectedIcon = normalizeIcon(cat.icon)
  selectedColor = cat.color || CATEGORY_COLORS[0]
  $modalTitle.empty().append($("<i>", { class: "fa-regular fa-pen-to-square" }), " Edit category")
  $btnSaveCategory.empty().append($("<i>", { class: "fa-regular fa-floppy-disk" }), " Save changes")
  $inputName.val(cat.name)
  renderIconPicker()
  renderColorPicker()
  updatePreview()
  $categoryModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
  $inputName.trigger("focus")
}

function closeCategoryModal() {
  $categoryModal.fadeOut(150, () => $categoryModal.addClass("hidden"))
  editingId = null
}

function openDeleteModal(cat) {
  deletingId = cat.id
  $deleteDesc.empty().append(
    "Delete the category ",
    $("<strong>", { class: "text-dark", text: cat.name }),
    "? This cannot be undone."
  )
  $deleteModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
}

function closeDeleteModal() {
  $deleteModal.fadeOut(150, () => $deleteModal.addClass("hidden"))
  deletingId = null
}

// event delegation tabel, picker, & pagination
$categoriesBody.on("click", ".btn-edit", function () {
  const id = $(this).data("id")
  const cat = getCategories().find((c) => String(c.id) === String(id))
  if (cat) openEditModal(cat)
})

$categoriesBody.on("click", ".btn-delete", function () {
  const id = $(this).data("id")
  const cat = getCategories().find((c) => String(c.id) === String(id))
  if (cat) openDeleteModal(cat)
})

$iconGrid.on("click", ".icon-option", function () {
  selectedIcon = $(this).data("icon")
  renderIconPicker()
  updatePreview()
})

$colorGrid.on("click", ".color-option", function () {
  selectedColor = $(this).data("color")
  renderColorPicker()
  updatePreview()
})

$pagination.on("click", ".page-btn", function () {
  const page = Number($(this).data("page"))
  if (page >= 1) {
    currentPage = page
    renderCategories()
  }
})

$inputName.on("input", updatePreview)

// simpan kategori baru / edit
$categoryForm.on("submit", (e) => {
  e.preventDefault()
  const name = $inputName.val().trim()
  if (!name) return

  const categories = getCategories()
  const slug = toSlug(name)

  const duplicate = categories.find(
    (c) => c.slug === slug && String(c.id) !== String(editingId)
  )
  if (duplicate) {
    showToast("Category already exists.")
    return
  }

  if (editingId !== null) {
    const idx = categories.findIndex((c) => String(c.id) === String(editingId))
    if (idx !== -1) {
      categories[idx] = { ...categories[idx], name, slug, icon: selectedIcon, color: selectedColor }
    }
    showToast("Category updated.")
  } else {
    categories.push({ id: Date.now(), name, slug, icon: selectedIcon, color: selectedColor })
    showToast("Category added.")
  }

  saveData(STORAGE_KEYS.categories, categories)
  closeCategoryModal()
  updateSidebarBadges()
  renderCategories()
})

// hapus kategori
$("#btnConfirmDelete").on("click", () => {
  if (deletingId === null) return
  const updated = getCategories().filter((c) => String(c.id) !== String(deletingId))
  saveData(STORAGE_KEYS.categories, updated)
  closeDeleteModal()
  updateSidebarBadges()
  renderCategories()
  showToast("Category deleted.")
})

$("#btnAddCategory").on("click", openAddModal)
$("#btnCloseModal, #btnCancelModal").on("click", closeCategoryModal)
$("#btnCloseDelete, #btnCancelDelete").on("click", closeDeleteModal)

// inisialisasi halaman
if (guardAdmin()) {
  updateSidebarBadges()
  renderCategories()
}
