const currentUser = JSON.parse(localStorage.getItem("currentUser"))
const pageName = window.location.pathname.split("/").pop() || "index.html"

// navbar
function createLogo() {
  const link = document.createElement("a")
  link.className = "logo"
  link.href = "index.html"

  const box = document.createElement("div")
  box.className = "logo-box"

  const img = document.createElement("img")
  img.src = "assets/images/logo.png"
  img.alt = "CinePop Logo"
  box.append(img)

  const brand = document.createElement("span")
  brand.className = "brand-name"
  brand.textContent = "CinePop"

  link.append(box, brand)
  return link
}

function renderNavbar() {
  const navbar = document.querySelector(".navbar")
  if (!navbar) return

  navbar.textContent = ""
  navbar.append(createLogo())

  if (pageName === "login.html" || pageName === "register.html") {
    const backBtn = document.createElement("a")
    backBtn.className = "btn-back"
    backBtn.href = "index.html"

    const icon = document.createElement("i")
    icon.className = "fa-solid fa-arrow-left"
    backBtn.append(icon, " Back to home")
    navbar.append(backBtn)
    return
  }

  const navRight = document.createElement("div")
  navRight.className = "nav-actions"

  if (currentUser) {
    const greeting = document.createElement("span")
    greeting.className = "nav-user"
    greeting.textContent = `Hi, ${currentUser.fullname}`

    const logoutBtn = document.createElement("button")
    logoutBtn.type = "button"
    logoutBtn.className = "btn-back"
    logoutBtn.textContent = "Log out"
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("currentUser")
      window.location.href = "login.html"
    })

    navRight.append(greeting, logoutBtn)
  } else {
    const loginLink = document.createElement("a")
    loginLink.className = "btn-back"
    loginLink.href = "login.html"
    loginLink.textContent = "Log in"

    const registerLink = document.createElement("a")
    registerLink.className = "btn-back"
    registerLink.href = "register.html"
    registerLink.textContent = "Sign up"

    navRight.append(loginLink, registerLink)
  }

  navbar.append(navRight)
}

//footer
function createFooterCol(title, items) {
  const col = document.createElement("div")
  col.className = "footer-col"

  const h3 = document.createElement("h3")
  h3.textContent = title

  const ul = document.createElement("ul")

  for (let i = 0; i < items.length; i++) {
    const li = document.createElement("li")
    const a = document.createElement("a")
    a.href = items[i].href
    a.textContent = items[i].label
    li.append(a)
    ul.append(li)
  }

  col.append(h3, ul)
  return col
}

function renderFooter() {
  const footer = document.querySelector(".footer")
  if (!footer) return

  footer.textContent = ""

  const top = document.createElement("div")
  top.className = "footer-top"

  const brand = document.createElement("div")
  brand.className = "footer-brand"

  const desc = document.createElement("p")
  desc.textContent = "Pick tonight’s movie, choose your seat, and walk in with a ticket already in your pocket."
  brand.append(createLogo(), desc)

  const links = document.createElement("div")
  links.className = "footer-links"

  const exploreItems = [
    { label: "Now Showing", href: "index.html#now-showing" },
    { label: "Browse all movies", href: "movies.html" }
  ]

  if (!currentUser) {
    exploreItems.push({ label: "Log in", href: "login.html" })
    exploreItems.push({ label: "Sign up", href: "register.html" })
  }

  const boxOfficeItems = [
    { label: "Admin panel", href: "admin/dashboard.html" },
    { label: "Schedules", href: "admin/showtimes.html" }
  ]

  links.append(
    createFooterCol("EXPLORE", exploreItems),
    createFooterCol("BOX OFFICE", boxOfficeItems)
  )

  top.append(brand, links)

  const bottom = document.createElement("div")
  bottom.className = "footer-bottom"

  const copy = document.createElement("p")
  copy.textContent = `© ${new Date().getFullYear()} CinePop.`
  bottom.append(copy)

  footer.append(top, bottom)
}

renderNavbar()
renderFooter()
