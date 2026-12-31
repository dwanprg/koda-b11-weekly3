// key localStorage
const PROMOS_KEY = STORAGE_KEYS.promos || "cinepop_promos"

// seed awal jika localStorage promos masih kosong
const DEFAULT_PROMOS = [
  {
    id: 1,
    code: "FLASH20",
    type: "percent",
    value: 20,
    maxDiscount: 25000,
    minSpend: 0,
    usageLimit: null,
    used: 0,
    description: "20% off any order, no minimum.",
    validFrom: "",
    validUntil: "2027-01-07",
    active: false,
  },
  {
    id: 2,
    code: "HEMAT15",
    type: "fixed",
    value: 15000,
    maxDiscount: null,
    minSpend: 80000,
    usageLimit: 50,
    used: 0,
    description: "Rp 15.000 off orders over Rp 80.000",
    validFrom: "2026-12-17",
    validUntil: "2026-12-31",
    active: true,
  },
  {
    id: 3,
    code: "POPCORN10",
    type: "percent",
    value: 10,
    maxDiscount: 20000,
    minSpend: 50000,
    usageLimit: 100,
    used: 2,
    description: "10% off any booking, up to Rp 20.000",
    validFrom: "2026-12-17",
    validUntil: "2027-01-16",
    active: true,
  },
]

// elemen jQuery
const $promosBody = $("#promosBody")
const $promoCount = $("#promoCount")

const $promoModal = $("#promoModal")
const $modalTitle = $("#modalTitle")
const $btnSavePromo = $("#btnSavePromo")
const $promoForm = $("#promoForm")
const $inputCode = $("#inputCode")
const $inputType = $("#inputType")
const $inputDesc = $("#inputDesc")
const $labelValue = $("#labelValue")
const $inputValue = $("#inputValue")
const $maxCapWrap = $("#maxCapWrap")
const $inputMaxDiscount = $("#inputMaxDiscount")
const $inputMinSpend = $("#inputMinSpend")
const $inputUsageLimit = $("#inputUsageLimit")
const $inputValidFrom = $("#inputValidFrom")
const $inputValidUntil = $("#inputValidUntil")
const $promoExampleText = $("#promoExampleText")

const $deleteModal = $("#deleteModal")
const $deleteDesc = $("#deleteDesc")
const $toastEl = $("#adminToast")
const $toastText = $("#adminToastText")

let editingId = null
let deletingId = null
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

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`
}

function showToast(message) {
  $toastText.text(message)
  $toastEl.removeClass("hidden").css("display", "flex").stop(true, true).hide().fadeIn(180)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    $toastEl.fadeOut(220, () => $toastEl.addClass("hidden"))
  }, 2500)
}

function getPromos() {
  const saved = getData(PROMOS_KEY)
  if (saved && saved.length > 0) return saved
  saveData(PROMOS_KEY, DEFAULT_PROMOS)
  return DEFAULT_PROMOS
}

function updateSidebarBadges() {
  const map = {
    "badge-movies": (getData(STORAGE_KEYS.movies) || []).length,
    "badge-categories": (getData(STORAGE_KEYS.categories) || []).length,
    "badge-studios": (getData(STORAGE_KEYS.studios) || []).length,
    "badge-showtimes": (getData(STORAGE_KEYS.showtimes) || []).length,
    "badge-promos": getPromos().length,
    "badge-bookings": (getData(STORAGE_KEYS.bookings) || []).length,
    "badge-users": (getData(STORAGE_KEYS.users) || []).length,
  }
  $.each(map, (id, value) => {
    $(`#${id}`).text(value)
  })
}

// buat deskripsi otomatis jika dikosongkan
function buildAutoDescription(type, value, maxDiscount, minSpend) {
  if (type === "percent") {
    const capText = maxDiscount > 0 ? ` up to ${formatRupiah(maxDiscount)}` : ""
    const minText = minSpend > 0 ? ` on orders over ${formatRupiah(minSpend)}` : ", no minimum"
    return `${value}% off${capText}${minText}`
  }
  const minText = minSpend > 0 ? ` orders over ${formatRupiah(minSpend)}` : " any order"
  return `${formatRupiah(value)} off${minText}`
}

// update tampilan input & contoh perhitungan Rp 100.000
function updateFormPreview() {
  const type = $inputType.val()
  const value = Math.max(0, Number($inputValue.val()) || 0)
  const maxCap = Math.max(0, Number($inputMaxDiscount.val()) || 0)
  const minSpend = Math.max(0, Number($inputMinSpend.val()) || 0)

  if (type === "percent") {
    $labelValue.text("Discount (%)")
    $inputValue.attr("max", 100)
    $maxCapWrap.removeClass("hidden").addClass("flex")
  } else {
    $labelValue.text("Discount amount (Rp)")
    $inputValue.removeAttr("max")
    $maxCapWrap.removeClass("flex").addClass("hidden")
  }

  const sampleOrder = 100000
  let saving = type === "percent" ? Math.round((sampleOrder * value) / 100) : value
  if (type === "percent" && maxCap > 0) saving = Math.min(saving, maxCap)
  saving = Math.min(saving, sampleOrder)
  const finalPay = sampleOrder - saving

  $promoExampleText.empty()
  if (minSpend > sampleOrder) {
    $promoExampleText.append(
      "Example: orders must be at least ",
      $("<strong>", { text: formatRupiah(minSpend) }),
      " to redeem this code."
    )
  } else {
    $promoExampleText.append(
      "Example: a ",
      $("<strong>", { text: formatRupiah(sampleOrder) }),
      " order saves ",
      $("<strong>", { text: formatRupiah(saving) }),
      ", so the customer pays ",
      $("<strong>", { text: formatRupiah(finalPay) })
    )
  }
}

// render baris tabel promo pakai jQuery (tanpa innerHTML)
function renderPromos() {
  const promos = [...getPromos()].sort((a, b) => a.code.localeCompare(b.code))
  $promoCount.text(`${promos.length} ${promos.length === 1 ? "code" : "codes"} configured`)
  $promosBody.empty()

  if (promos.length === 0) {
    $promosBody.append(
      $("<tr>").append(
        $("<td>", {
          colspan: 5,
          class: "py-8 px-4 text-center text-xs text-dark-muted",
          text: "No promos configured yet. Click '+ Add promo'.",
        })
      )
    )
    return
  }

  promos.forEach((promo) => {
    const isActive = promo.active !== false
    const type = promo.type || "percent"
    const value = Number(promo.value) || 0
    const maxCap = Number(promo.maxDiscount) || 0
    const minSpend = Number(promo.minSpend) || 0
    const used = Number(promo.used) || 0
    const limit = promo.usageLimit ? Number(promo.usageLimit) : null

    // kolom PROMO
    const $statusBadge = $("<span>", {
      class: isActive
        ? "px-2 py-0.5 rounded-full bg-success-bg text-dark text-[10px] font-bold"
        : "px-2 py-0.5 rounded-full bg-sand text-dark-muted text-[10px] font-bold",
      text: isActive ? "Active" : "Paused",
    })

    const $promoCol = $("<div>", { class: "flex flex-col gap-0.5 max-w-[230px]" }).append(
      $("<div>", { class: "flex items-center gap-2" }).append(
        $("<span>", { class: "font-mono text-xs font-bold text-dark", text: promo.code }),
        $statusBadge
      ),
      $("<p>", {
        class: "text-[11px] text-dark-muted leading-snug",
        text: promo.description || buildAutoDescription(type, value, maxCap, minSpend),
      })
    )
    if (!isActive) {
      $promoCol.append(
        $("<span>", { class: "text-[10px] text-dark-muted", text: "Currently paused" })
      )
    }

    // kolom DISCOUNT
    const mainDiscount = type === "percent" ? `${value}% off` : `${formatRupiah(value)} off`
    const subParts = []
    if (type === "percent" && maxCap > 0) subParts.push(`Max ${formatRupiah(maxCap)}`)
    if (minSpend > 0) subParts.push(`Min. ${formatRupiah(minSpend)}`)

    const $discountCol = $("<div>", { class: "flex flex-col gap-0.5 max-w-[160px]" }).append(
      $("<p>", { class: "text-xs font-bold text-dark", text: mainDiscount }),
      subParts.length
        ? $("<p>", { class: "text-[11px] text-dark-muted leading-snug", text: subParts.join(" · ") })
        : null
    )

    // kolom VALIDITY (Moment.js)
    const untilText = promo.validUntil
      ? `Until ${moment(promo.validUntil, "YYYY-MM-DD").format("ddd, D MMM YYYY")}`
      : "No end date"
    const fromText = promo.validFrom
      ? `Starts ${moment(promo.validFrom, "YYYY-MM-DD").format("ddd, D MMM YYYY")}`
      : "Already started"

    const $validityCol = $("<div>", { class: "flex flex-col gap-0.5 max-w-[140px]" }).append(
      $("<p>", { class: "text-xs font-bold text-dark leading-snug", text: untilText }),
      $("<p>", { class: "text-[11px] text-dark-muted leading-snug", text: fromText })
    )

    // kolom USAGE
    const $usageCol = $("<div>", { class: "flex flex-col gap-0.5" }).append(
      $("<p>", { class: "text-xs font-bold text-dark", text: `${used} used` }),
      $("<p>", {
        class: "text-[11px] text-dark-muted",
        text: limit ? `Limit ${limit}` : "No usage limit",
      })
    )

    // kolom ACTIONS
    const $editBtn = $("<button>", {
      type: "button",
      class: "btn-edit px-3 py-1.5 rounded-full border border-sand bg-sand/60 text-dark text-[11px] font-bold inline-flex items-center gap-1 hover:bg-sand transition",
      "data-id": promo.id,
    }).append($("<i>", { class: "fa-regular fa-pen-to-square text-[10px]" }), " Edit")

    const $toggleBtn = $("<button>", {
      type: "button",
      class: "btn-toggle px-3 py-1.5 rounded-full border border-sand bg-sand/60 text-dark text-[11px] font-bold inline-flex items-center gap-1 hover:bg-sand transition",
      "data-id": promo.id,
    }).append(
      $("<i>", { class: isActive ? "fa-solid fa-pause text-[10px]" : "fa-solid fa-play text-[10px]" }),
      isActive ? " Pause" : " Activate"
    )

    const $deleteBtn = $("<button>", {
      type: "button",
      class: "btn-delete px-3 py-1.5 rounded-full bg-danger text-cream text-[11px] font-bold inline-flex items-center gap-1 hover:bg-danger-hover transition w-fit",
      "data-id": promo.id,
    }).append($("<i>", { class: "fa-regular fa-trash-can text-[10px]" }), " Delete")

    const $actionsCol = $("<div>", { class: "flex flex-col gap-1.5" }).append(
      $("<div>", { class: "flex items-center gap-1.5" }).append($editBtn, $toggleBtn),
      $deleteBtn
    )

    const $row = $("<tr>", { class: "border-b border-border-dark last:border-b-0" }).append(
      $("<td>", { class: "py-3 px-4 align-top" }).append($promoCol),
      $("<td>", { class: "py-3 px-4 align-top" }).append($discountCol),
      $("<td>", { class: "py-3 px-4 align-top" }).append($validityCol),
      $("<td>", { class: "py-3 px-4 align-top" }).append($usageCol),
      $("<td>", { class: "py-3 px-4 align-top" }).append($actionsCol)
    )

    $promosBody.append($row)
  })
}

function openAddModal() {
  editingId = null
  $modalTitle.empty().append($("<i>", { class: "fa-solid fa-percent" }), " Add promo")
  $btnSavePromo.empty().append($("<i>", { class: "fa-regular fa-floppy-disk" }), " Create promo")
  $promoForm[0].reset()
  $inputType.val("percent")
  $inputValue.val(10)
  $inputMaxDiscount.val(20000)
  $inputMinSpend.val(50000)
  updateFormPreview()
  $promoModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
  $inputCode.trigger("focus")
}

function openEditModal(promo) {
  editingId = promo.id
  $modalTitle.empty().append($("<i>", { class: "fa-regular fa-pen-to-square" }), " Edit promo")
  $btnSavePromo.empty().append($("<i>", { class: "fa-regular fa-floppy-disk" }), " Save changes")
  $inputCode.val(promo.code || "")
  $inputType.val(promo.type || "percent")
  $inputDesc.val(promo.description || "")
  $inputValue.val(promo.value || 10)
  $inputMaxDiscount.val(promo.maxDiscount || "")
  $inputMinSpend.val(promo.minSpend || 0)
  $inputUsageLimit.val(promo.usageLimit || "")
  $inputValidFrom.val(promo.validFrom || "")
  $inputValidUntil.val(promo.validUntil || "")
  updateFormPreview()
  $promoModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
  $inputCode.trigger("focus")
}

function closePromoModal() {
  $promoModal.fadeOut(150, () => $promoModal.addClass("hidden"))
  editingId = null
}

function openDeleteModal(promo) {
  deletingId = promo.id
  $deleteDesc.empty().append(
    "Delete promo ",
    $("<strong>", { class: "text-dark", text: promo.code }),
    " permanently? This cannot be undone."
  )
  $deleteModal.removeClass("hidden").css("display", "flex").hide().fadeIn(150)
}

function closeDeleteModal() {
  $deleteModal.fadeOut(150, () => $deleteModal.addClass("hidden"))
  deletingId = null
}

// event delegation tombol di tabel
$promosBody.on("click", ".btn-edit", function () {
  const id = $(this).data("id")
  const promo = getPromos().find((p) => String(p.id) === String(id))
  if (promo) openEditModal(promo)
})

$promosBody.on("click", ".btn-toggle", function () {
  const id = $(this).data("id")
  const updated = getPromos().map((p) =>
    String(p.id) === String(id) ? { ...p, active: p.active === false } : p
  )
  saveData(PROMOS_KEY, updated)
  renderPromos()
  showToast("Promo status updated.")
})

$promosBody.on("click", ".btn-delete", function () {
  const id = $(this).data("id")
  const promo = getPromos().find((p) => String(p.id) === String(id))
  if (promo) openDeleteModal(promo)
})

// live preview saat input berubah
$inputType.on("change", updateFormPreview)
$inputValue.on("input", updateFormPreview)
$inputMaxDiscount.on("input", updateFormPreview)
$inputMinSpend.on("input", updateFormPreview)

// simpan promo baru / edit
$promoForm.on("submit", (e) => {
  e.preventDefault()
  const code = $inputCode.val().trim().toUpperCase()
  if (!code) return

  const validFrom = $inputValidFrom.val()
  const validUntil = $inputValidUntil.val()
  if (validFrom && validUntil && moment(validUntil).isBefore(moment(validFrom))) {
    showToast("End date must be after start date.")
    return
  }

  const promos = getPromos()
  const duplicate = promos.find(
    (p) => p.code.toUpperCase() === code && String(p.id) !== String(editingId)
  )
  if (duplicate) {
    showToast("Promo code already exists.")
    return
  }

  const type = $inputType.val()
  const value = Math.max(1, Number($inputValue.val()) || 0)
  const maxDiscount = type === "percent" && $inputMaxDiscount.val() ? Number($inputMaxDiscount.val()) : null
  const minSpend = Math.max(0, Number($inputMinSpend.val()) || 0)
  const usageLimit = $inputUsageLimit.val() ? Number($inputUsageLimit.val()) : null
  const description = $inputDesc.val().trim() || buildAutoDescription(type, value, maxDiscount || 0, minSpend)

  const payload = {
    code,
    type,
    value,
    maxDiscount,
    minSpend,
    usageLimit,
    description,
    validFrom,
    validUntil,
  }

  if (editingId !== null) {
    const updated = promos.map((p) =>
      String(p.id) === String(editingId) ? { ...p, ...payload } : p
    )
    saveData(PROMOS_KEY, updated)
    showToast("Promo updated.")
  } else {
    promos.push({ id: Date.now(), ...payload, used: 0, active: true })
    saveData(PROMOS_KEY, promos)
    showToast("Promo created.")
  }

  closePromoModal()
  updateSidebarBadges()
  renderPromos()
})

// hapus promo
$("#btnConfirmDelete").on("click", () => {
  if (deletingId === null) return
  const updated = getPromos().filter((p) => String(p.id) !== String(deletingId))
  saveData(PROMOS_KEY, updated)
  closeDeleteModal()
  updateSidebarBadges()
  renderPromos()
  showToast("Promo deleted.")
})

$("#btnAddPromo").on("click", openAddModal)
$("#btnCloseModal, #btnCancelModal").on("click", closePromoModal)
$("#btnCloseDelete, #btnCancelDelete").on("click", closeDeleteModal)

// inisialisasi halaman
if (guardAdmin()) {
  updateSidebarBadges()
  renderPromos()
}
