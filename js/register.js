const registerForm = document.querySelector(".login-form")
const fullnameInput = document.getElementById("fullname")
const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password")
const confirmInput = document.getElementById("confirm-password")
const togglePasswordBtn = document.querySelector(".toggle-password")
const toggleIcon = togglePasswordBtn.querySelector("i")

registerForm.setAttribute("novalidate", true)

// toggle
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

  // daftar user di localStorage
  const users = JSON.parse(localStorage.getItem("users")) || []
  const alreadyExists = users.some((user) => user.email === email)

  if (alreadyExists) {
    showError(emailInput, "Email is already registered.")
    return
  }

  users.push({
    fullname,
    email,
    password
  })

  localStorage.setItem("users", JSON.stringify(users))

  alert("Account created successfully! Please log in.")
  window.location.href = "login.html"
})
