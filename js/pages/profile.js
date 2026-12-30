const avatarLg = document.querySelector(".profile-avatar-lg")
const avatarSm = document.querySelector(".photo-avatar-sm")
const profileNameEl = document.querySelector(".profile-name")
const profileEmailEl = document.querySelector(".profile-email")
const profileRoleBadge = document.querySelector(".profile-role-badge")
const profileSinceEl = document.querySelector(".profile-since-val")

const uploadPhotoBtn = document.querySelector(".btn-photo-upload")
const removePhotoBtn = document.querySelector(".btn-photo-remove")

const forms = document.querySelectorAll(".profile-form")
const infoForm = forms[0]
const emailForm = forms[1]
const passwordForm = forms[2]

const fullNameInput = document.querySelector("#full-name")
const phoneInput = document.querySelector("#phone-number")
const currentEmailInput = document.querySelector("#current-email")
const newEmailInput = document.querySelector("#new-email")
const emailPasswordInput = document.querySelector("#email-password")
const currentPassInput = document.querySelector("#current-password")
const newPassInput = document.querySelector("#new-password")
const confirmPassInput = document.querySelector("#confirm-password")

const USERS_KEY = STORAGE_KEYS.users || "cinepop_users"
const CURRENT_USER_KEY = STORAGE_KEYS.currentUser || "cinepop_current_user"

// pakai activeUser biar tidak bentrok dengan currentUser di layout.js
let activeUser = null

// input file tersembunyi dibuat via JS biar HTML tetap bersih
const fileInput = el("input")
fileInput.type = "file"
fileInput.accept = "image/png,image/jpeg,image/webp"
fileInput.className = "hidden"
document.body.append(fileInput)

function showToast(message) {
  const oldToast = document.querySelector(".toast-success")
  if (oldToast) oldToast.remove()

  const toast = el("div", "toast-success")
  toast.append(el("i", "fa-regular fa-circle-check"), ` ${message}`)
  document.body.append(toast)

  setTimeout(() => {
    toast.remove()
  }, 2600)
}

function showFieldError(inputEl, message) {
  inputEl.classList.add("input-error")
  const oldErr = inputEl.closest(".form-group").querySelector(".error-text")
  if (oldErr) oldErr.remove()

  inputEl.closest(".form-group").append(el("p", "error-text", message))
}

function clearFormErrors(formEl) {
  formEl.querySelectorAll(".error-text").forEach((node) => node.remove())
  formEl.querySelectorAll(".input-error").forEach((node) => node.classList.remove("input-error"))
}

function renderAvatar(targetEl, user) {
  if (!targetEl) return
  targetEl.textContent = ""

  if (user.photo) {
    targetEl.style.backgroundImage = `url("${user.photo}")`
    targetEl.style.backgroundSize = "cover"
    targetEl.style.backgroundPosition = "center"
  } else {
    targetEl.style.backgroundImage = ""
    const name = user.fullname || user.name || "User"
    targetEl.textContent = name.charAt(0).toUpperCase()
  }
}

function formatMemberSince(dateStr) {
  if (!dateStr) return "-"
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return "-"
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function renderProfile() {
  const name = activeUser.fullname || activeUser.name || "User"
  const roleLabel = activeUser.role === "admin" ? "Admin" : "Customer"

  renderAvatar(avatarLg, activeUser)
  renderAvatar(avatarSm, activeUser)

  if (profileNameEl) profileNameEl.textContent = name
  if (profileEmailEl) profileEmailEl.textContent = activeUser.email
  if (profileSinceEl) profileSinceEl.textContent = formatMemberSince(activeUser.createdAt)

  if (profileRoleBadge) {
    profileRoleBadge.textContent = ""
    profileRoleBadge.append(el("i", "fa-regular fa-user"), ` ${roleLabel}`)
  }

  if (fullNameInput) fullNameInput.value = name
  if (phoneInput) phoneInput.value = activeUser.phone || ""
  if (currentEmailInput) currentEmailInput.value = activeUser.email

  if (removePhotoBtn) {
    removePhotoBtn.classList.toggle("hidden", !activeUser.photo)
  }

  // ikut update nama di badge navbar
  const navUserName = document.querySelector(".nav-user .user-name")
  if (navUserName) navUserName.textContent = name
}

// simpan perubahan ke daftar users dan sesi login aktif
function persistUser(updatedUser) {
  const users = getData(USERS_KEY) || []
  const idx = users.findIndex((u) => {
    if (activeUser.id && u.id) return u.id === activeUser.id
    return u.email === activeUser.email
  })

  if (idx !== -1) {
    users[idx] = updatedUser
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }

  activeUser = updatedUser
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser))
  renderProfile()
}

// upload & hapus foto profil
if (uploadPhotoBtn) {
  uploadPhotoBtn.addEventListener("click", () => fileInput.click())
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0]
  if (!file) return

  const allowedTypes = ["image/png", "image/jpeg", "image/webp"]
  if (!allowedTypes.includes(file.type)) {
    window.alert("Please choose a PNG, JPG, or WebP image.")
    fileInput.value = ""
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    window.alert("Image size must be 5 MB or less.")
    fileInput.value = ""
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    persistUser({ ...activeUser, photo: reader.result })
    showToast("Profile photo updated")
    fileInput.value = ""
  }
  reader.readAsDataURL(file)
})

if (removePhotoBtn) {
  removePhotoBtn.addEventListener("click", () => {
    persistUser({ ...activeUser, photo: "" })
    showToast("Profile photo removed")
  })
}

// form 1: personal info
if (infoForm) {
  infoForm.addEventListener("submit", (e) => {
    e.preventDefault()
    clearFormErrors(infoForm)

    const newName = fullNameInput.value.trim()
    const newPhone = phoneInput.value.trim()

    if (newName.length < 2 || newName.length > 80) {
      showFieldError(fullNameInput, "Full name must be between 2 and 80 characters.")
      return
    }

    if (newPhone && !/^[0-9+\-\s]+$/.test(newPhone)) {
      showFieldError(phoneInput, "Only digits, spaces, + and - are allowed.")
      return
    }

    persistUser({
      ...activeUser,
      fullname: newName,
      name: newName,
      phone: newPhone,
    })
    showToast("Personal info saved")
  })
}

// form 2: email address
if (emailForm) {
  emailForm.addEventListener("submit", (e) => {
    e.preventDefault()
    clearFormErrors(emailForm)

    const newEmail = newEmailInput.value.trim().toLowerCase()
    const pass = emailPasswordInput.value

    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      showFieldError(newEmailInput, "Enter a valid email address.")
      return
    }

    if (newEmail === activeUser.email.toLowerCase()) {
      showFieldError(newEmailInput, "New email must be different from your current email.")
      return
    }

    const users = getData(USERS_KEY) || []
    const alreadyUsed = users.some((u) => u.email.toLowerCase() === newEmail)
    if (alreadyUsed) {
      showFieldError(newEmailInput, "This email is already registered.")
      return
    }

    if (pass !== activeUser.password) {
      showFieldError(emailPasswordInput, "Current password is incorrect.")
      return
    }

    persistUser({ ...activeUser, email: newEmail })
    emailForm.reset()
    currentEmailInput.value = newEmail
    showToast("Email address updated")
  })
}

// form 3: password
if (passwordForm) {
  passwordForm.addEventListener("submit", (e) => {
    e.preventDefault()
    clearFormErrors(passwordForm)

    const oldPass = currentPassInput.value
    const nextPass = newPassInput.value
    const confirmPass = confirmPassInput.value

    if (oldPass !== activeUser.password) {
      showFieldError(currentPassInput, "Current password is incorrect.")
      return
    }

    if (nextPass.length < 6) {
      showFieldError(newPassInput, "New password must be at least 6 characters.")
      return
    }

    if (nextPass !== confirmPass) {
      showFieldError(confirmPassInput, "Passwords do not match.")
      return
    }

    persistUser({ ...activeUser, password: nextPass })
    passwordForm.reset()
    showToast("Password updated")
  })
}

// toggle show/hide password di semua input password
document.querySelectorAll(".password-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = btn.closest(".password-input-wrap").querySelector("input")
    const icon = btn.querySelector("i")
    const isHidden = input.type === "password"

    input.type = isHidden ? "text" : "password"
    icon.className = isHidden ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"
  })
})

function initProfile() {
  activeUser = getCurrentUser()
  if (!activeUser) {
    window.location.href = "../login.html"
    return
  }
  renderProfile()
}

initProfile()
