const registerForm = document.querySelector(".login-form")
const fullnameInput = document.getElementById("fullname")
const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password")
const confirmInput = document.getElementById("confirm-password")
const togglePasswordBtn = document.querySelector(".toggle-password")
const toggleIcon = togglePasswordBtn.querySelector("i")

// nonaktifkan validasi bawaan browser
registerForm.setAttribute("novalidate", true)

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
fullnameInput.addEventListener("input", () => clearError(fullnameInput))
emailInput.addEventListener("input", () => clearError(emailInput))
passwordInput.addEventListener("input", () => clearError(passwordInput))
confirmInput.addEventListener("input", () => clearError(confirmInput))

registerForm.addEventListener("submit", (e) => {
  e.preventDefault()

  const formData = new FormData(registerForm)
  const fullname = (formData.get("fullname") || "").trim()
  const email = (formData.get("email") || "").trim().toLowerCase()
  const password = formData.get("password") || ""
  const confirmPassword = formData.get("confirm-password") || ""

  let isValid = true

  if (!fullname) {
    showError(fullnameInput, "Full name is required.")
    isValid = false
  }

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

  if (!confirmPassword) {
    showError(confirmInput, "Please confirm your password.")
    isValid = false
  } else if (password !== confirmPassword) {
    showError(confirmInput, "Passwords do not match.")
    isValid = false
  }

  if (!isValid) return

  // ambil & simpan daftar user pakai helper dari js/storage.js
  const users = getData(STORAGE_KEYS.users)
  const alreadyExists = users.some((user) => user.email === email)

  if (alreadyExists) {
    showError(emailInput, "Email is already registered.")
    return
  }

  users.push({
    id: Date.now(),
    fullname,
    email,
    password,
    role: "user",
    createdAt: new Date().toISOString(),
  })

  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users))

  alert("Account created successfully! Please log in.")
  window.location.href = "login.html"
})
