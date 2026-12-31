const tbody = document.getElementById("studios-tbody")
const countText = document.getElementById("studios-count-text")

// modal add/edit
const studioModal = document.getElementById("studio-modal")
const modalTitle = document.getElementById("modal-title")
const studioForm = document.getElementById("studio-form")
const nameInput = document.getElementById("studio-name")
const rowsInput = document.getElementById("studio-rows")
const colsInput = document.getElementById("studio-cols")
const aisleInput = document.getElementById("studio-aisle")
const submitBtn = document.getElementById("btn-submit-studio")
const seatPreview = document.getElementById("seat-preview")
const previewSummary = document.getElementById("preview-summary")

// modal delete
const deleteModal = document.getElementById("delete-modal")
const deleteText = document.getElementById("delete-text")
const confirmDeleteBtn = document.getElementById("btn-confirm-delete")

// toast
const toast = document.getElementById("toast")
const toastText = document.getElementById("toast-text")

let editingId = null
let deletingId = null
let toastTimer = null

function showToast(message) {
  toastText.textContent = message
  toast.classList.remove("hidden")
  toast.classList.add("flex")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden")
    toast.classList.remove("flex")
  }, 2500)
}

function updateSidebarBadges() {
  const map = {
    "badge-movies": STORAGE_KEYS.movies,
    "badge-categories": STORAGE_KEYS.categories || "cinepop_categories",
    "badge-studios": STORAGE_KEYS.studios,
    "badge-showtimes": STORAGE_KEYS.showtimes,
    "badge-promos": STORAGE_KEYS.promos,
    "badge-bookings": STORAGE_KEYS.bookings,
    "badge-users": STORAGE_KEYS.users,
  }
  Object.entries(map).forEach(([id, key]) => {
    const badge = document.getElementById(id)
    if (badge) badge.textContent = getData(key).length
  })
}

function renderSeatPreview() {
  const rows = Math.max(0, Math.min(15, Number(rowsInput.value) || 0))
  const cols = Math.max(0, Math.min(20, Number(colsInput.value) || 0))
  const aisle = Math.max(0, Number(aisleInput.value) || 0)

  seatPreview.replaceChildren()

  for (let r = 0; r < rows; r++) {
    const rowEl = document.createElement("div")
    rowEl.className = "flex items-center gap-1"

    const label = document.createElement("span")
    label.className = "w-4 text-[10px] font-bold text-[var(--text-dark-muted)] font-[var(--font-mono)]"
    label.textContent = String.fromCharCode(65 + r)
    rowEl.append(label)

    for (let c = 1; c <= cols; c++) {
      const seat = document.createElement("span")
      seat.className = "w-4 h-4 rounded-[4px] bg-[var(--accent)] border border-[var(--accent-dark)]/40 shrink-0"
      if (aisle > 0 && c === aisle && c < cols) {
        seat.classList.add("mr-3")
      }
      rowEl.append(seat)
    }
    seatPreview.append(rowEl)
  }

  const total = rows * cols
  const aisleInfo = aisle > 0 && aisle < cols ? `aisle after seat ${aisle}` : "no aisle"
  previewSummary.textContent = `${rows} rows × ${cols} seats = ${total} seats total · ${aisleInfo}`
}

function renderTable() {
  const studios = getData(STORAGE_KEYS.studios)
  const showtimes = getData(STORAGE_KEYS.showtimes)

  countText.textContent = `${studios.length} screen${studios.length === 1 ? "" : "s"} configured`
  tbody.replaceChildren()

  if (studios.length === 0) {
    const emptyRow = document.createElement("tr")
    const emptyCell = document.createElement("td")
    emptyCell.colSpan = 4
    emptyCell.className = "text-center text-[var(--text-dark-muted)] py-6"
    emptyCell.textContent = "No studios configured yet."
    emptyRow.append(emptyCell)
    tbody.append(emptyRow)
    updateSidebarBadges()
    return
  }

  studios.forEach((studio) => {
    const tr = document.createElement("tr")
    const aisle = studio.aisleAfter ?? 0
    const capacity = studio.rows * studio.cols
    const upcomingCount = showtimes.filter((s) => Number(s.studioId) === Number(studio.id)).length

    // kolom studio
    const tdStudio = document.createElement("td")
    const title = document.createElement("div")
    title.className = "cell-title"
    title.textContent = studio.name
    const sub = document.createElement("div")
    sub.className = "cell-sub"
    sub.textContent = `${studio.rows} rows × ${studio.cols} seats · ${aisle > 0 ? `aisle after seat ${aisle}` : "no aisle"}`
    tdStudio.append(title, sub)

    // kolom capacity
    const tdCap = document.createElement("td")
    const capBadge = document.createElement("span")
    capBadge.className = "px-2.5 py-1 rounded-full bg-[var(--sand)] text-[var(--bg-dark)] text-[11px] font-bold"
    capBadge.textContent = `${capacity} seats`
    tdCap.append(capBadge)

    // kolom showtimes
    const tdShow = document.createElement("td")
    const showBadge = document.createElement("span")
    showBadge.className = upcomingCount > 0
      ? "px-2.5 py-1 rounded-full bg-[var(--sand)] text-[var(--bg-dark)] text-[11px] font-bold"
      : "px-2.5 py-1 rounded-full bg-[var(--border-dark)] text-[var(--text-dark-muted)] text-[11px] font-bold"
    showBadge.textContent = upcomingCount > 0 ? `${upcomingCount} upcoming` : "No showtimes"
    tdShow.append(showBadge)

    // kolom actions
    const tdActions = document.createElement("td")
    const actionWrap = document.createElement("div")
    actionWrap.className = "flex items-center gap-2"

    const editBtn = document.createElement("button")
    editBtn.type = "button"
    editBtn.className = "px-3.5 py-1.5 rounded-full bg-[var(--sand)] border border-[var(--border-dark)] text-[var(--bg-dark)] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 hover:opacity-85"
    const editIcon = document.createElement("i")
    editIcon.className = "fa-solid fa-pen"
    editBtn.append(editIcon, " Edit")
    editBtn.addEventListener("click", () => openStudioModal(studio))

    const delBtn = document.createElement("button")
    delBtn.type = "button"
    delBtn.className = "px-3.5 py-1.5 rounded-full bg-[var(--danger)] text-[var(--cream)] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 hover:bg-[var(--danger-hover)]"
    const delIcon = document.createElement("i")
    delIcon.className = "fa-regular fa-trash-can"
    delBtn.append(delIcon, " Delete")
    delBtn.addEventListener("click", () => openDeleteModal(studio))

    actionWrap.append(editBtn, delBtn)
    tdActions.append(actionWrap)

    tr.append(tdStudio, tdCap, tdShow, tdActions)
    tbody.append(tr)
  })

  updateSidebarBadges()
}

function openStudioModal(studio = null) {
  editingId = studio ? studio.id : null
  modalTitle.replaceChildren()
  const icon = document.createElement("i")
  icon.className = "fa-solid fa-tv"
  modalTitle.append(icon, studio ? " Edit studio" : " Add studio")

  nameInput.value = studio ? studio.name : ""
  rowsInput.value = studio ? studio.rows : 8
  colsInput.value = studio ? studio.cols : 10
  aisleInput.value = studio ? (studio.aisleAfter ?? 0) : 0

  submitBtn.replaceChildren()
  const saveIcon = document.createElement("i")
  saveIcon.className = "fa-regular fa-floppy-disk"
  submitBtn.append(saveIcon, studio ? " Save changes" : " Add studio")

  renderSeatPreview()
  studioModal.classList.remove("hidden")
  studioModal.classList.add("flex")
  nameInput.focus()
}

function closeStudioModal() {
  studioModal.classList.add("hidden")
  studioModal.classList.remove("flex")
  editingId = null
}

function openDeleteModal(studio) {
  deletingId = studio.id
  deleteText.replaceChildren(
    "Delete ",
    Object.assign(document.createElement("strong"), { textContent: studio.name }),
    " and its seat layout permanently? This cannot be undone."
  )
  deleteModal.classList.remove("hidden")
  deleteModal.classList.add("flex")
}

function closeDeleteModal() {
  deleteModal.classList.add("hidden")
  deleteModal.classList.remove("flex")
  deletingId = null
}

// event listeners
document.getElementById("btn-add-studio").addEventListener("click", () => openStudioModal())
document.getElementById("btn-close-modal").addEventListener("click", closeStudioModal)
document.getElementById("btn-cancel-modal").addEventListener("click", closeStudioModal)
document.getElementById("btn-close-delete").addEventListener("click", closeDeleteModal)
document.getElementById("btn-cancel-delete").addEventListener("click", closeDeleteModal)

  ;[rowsInput, colsInput, aisleInput].forEach((input) => {
    input.addEventListener("input", renderSeatPreview)
  })

studioForm.addEventListener("submit", (e) => {
  e.preventDefault()
  const name = nameInput.value.trim()
  const rows = Number(rowsInput.value)
  const cols = Number(colsInput.value)
  const aisleAfter = Number(aisleInput.value) || 0

  if (!name || rows < 1 || cols < 1) return

  const studios = getData(STORAGE_KEYS.studios)

  if (editingId !== null) {
    const idx = studios.findIndex((s) => s.id === editingId)
    if (idx !== -1) {
      studios[idx] = { ...studios[idx], name, rows, cols, aisleAfter }
    }
    saveData(STORAGE_KEYS.studios, studios)
    closeStudioModal()
    renderTable()
    showToast("Studio updated.")
  } else {
    const nextId = studios.length ? Math.max(...studios.map((s) => s.id)) + 1 : 1
    studios.push({ id: nextId, name, rows, cols, aisleAfter })
    saveData(STORAGE_KEYS.studios, studios)
    closeStudioModal()
    renderTable()
    showToast("Studio added.")
  }
})

confirmDeleteBtn.addEventListener("click", () => {
  if (deletingId === null) return
  const studios = getData(STORAGE_KEYS.studios).filter((s) => s.id !== deletingId)
  saveData(STORAGE_KEYS.studios, studios)
  closeDeleteModal()
  renderTable()
  showToast("Studio deleted.")
})

function initStudios() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "../login.html"
    return
  }
  if (user.role !== "admin") {
    window.location.href = "../index.html"
    return
  }
  renderTable()
}

initStudios()
