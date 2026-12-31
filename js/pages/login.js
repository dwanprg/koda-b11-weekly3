const loginForm = document.querySelector(".login-form")
const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password")
const togglePasswordBtn = document.querySelector(".toggle-password")
const toggleIcon = togglePasswordBtn.querySelector("i")

// nonaktifkan validasi bawaan browser
loginForm.setAttribute("novalidate", true)

// toggle show/hide password
togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password"
  passwordInput.type = isHidden ? "text" : "password"
  toggleIcon.className = isHidden ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"
})

function showError(input, message) {
  clearError(input)
  const error = document.createElement("p")
  error.className = "error-text"
  error.textContent = message
  const group = input.closest(".input-group")
  group.append(error)
  input.classList.add("input-error")
}

function clearError(input) {
  const group = input.closest(".input-group")
  const oldError = group.querySelector(".error-text")
  if (oldError) oldError.remove()
  input.classList.remove("input-error")
}

function validateEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email)
}

// hapus error saat user mulai mengetik
emailInput.addEventListener("input", () => clearError(emailInput))
passwordInput.addEventListener("input", () => clearError(passwordInput))

// formData + validasi + simpan sesi ke localStorage
loginForm.addEventListener("submit", (e) => {
  e.preventDefault()

  const formData = new FormData(loginForm)
  const email = (formData.get("email") || "").trim().toLowerCase()
  const password = formData.get("password") || ""

  let isValid = true

  if (!email) {
    showError(emailInput, "Email is required.")
    isValid = false
  } else if (!validateEmail(email)) {
    showError(emailInput, "Please enter a valid email address.")
    isValid = false
  }

  if (!password) {
    showError(passwordInput, "Password is required.")
    isValid = false
  } else if (password.length < 6) {
    showError(passwordInput, "Password must be at least 6 characters.")
    isValid = false
  }

  if (!isValid) return

  // ambil daftar user pakai helper dari js/storage.js
  const users = getData(STORAGE_KEYS.users)
  const foundUser = users.find(
    (user) => user.email === email && user.password === password
  )

  if (!foundUser) {
    showError(passwordInput, "Invalid email or password.")
    return
  }

  // simpan user aktif ke key STORAGE_KEYS.currentUser
  localStorage.setItem(
    STORAGE_KEYS.currentUser,
    JSON.stringify({
      id: foundUser.id,
      fullname: foundUser.fullname || foundUser.name || "User",
      email: foundUser.email,
      role: foundUser.role || "user",
    })
  )

  const displayName = foundUser.fullname || foundUser.name || "User"
  alert(`Welcome back, ${displayName}!`)
  window.location.href = foundUser.role === "admin" ? "admin/dashboard.html" : "index.html"
})
