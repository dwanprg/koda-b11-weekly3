const currentUser = getCurrentUser()
// ambil nama file dari url, default index.html
const pageName = window.location.pathname.split("/").pop() || "index.html"

function createLogo() {
  const link = el("a", "logo")
  link.href = "index.html"

  const box = el("div", "logo-box")
  const img = el("img")
  img.src = "assets/images/logo.png"
  img.alt = "CinePop Logo"
  box.append(img)

  link.append(box, el("span", "brand-name", "CinePop"))
  return link
}

function createNavLink(href, iconClass, text, isActive) {
  const a = el("a", isActive ? "nav-pill active" : "nav-item")
  a.href = href
  a.append(el("i", iconClass), ` ${text}`)
  return a
}

function renderNavbar() {
  const navbar = document.querySelector(".navbar")
  if (!navbar) return

  navbar.textContent = ""
  navbar.append(createLogo())

  // di halaman login/register cuma tampil tombol back
  if (pageName === "login.html" || pageName === "register.html") {
    const backBtn = el("a", "btn-back")
    backBtn.href = "index.html"
    backBtn.append(el("i", "fa-solid fa-arrow-left"), " Back to home")
    navbar.append(backBtn)
    return
  }

  const nav = el("nav", "nav-links")
  nav.append(
    createNavLink("index.html#now-showing", "fa-solid fa-film", "Now Showing", pageName === "index.html"),
    createNavLink("movies.html", "fa-solid fa-magnifying-glass", "Search movies", pageName === "movies.html")
  )

  if (currentUser) {
    const name = currentUser.fullname || currentUser.name
    nav.append(
      createNavLink("user/tickets.html", "fa-solid fa-ticket", "My Tickets", false),
      createNavLink("user/profile.html", "fa-regular fa-user", name, false)
    )

    const logoutBtn = el("button", "btn-signup-nav")
    logoutBtn.type = "button"
    logoutBtn.append(el("i", "fa-solid fa-right-from-bracket"), " Log out")
    logoutBtn.addEventListener("click", () => {
      logout()
      window.location.href = "index.html"
    })
    nav.append(logoutBtn)
  } else {
    nav.append(createNavLink("login.html", "fa-solid fa-right-to-bracket", "Log in", false))

    const registerLink = el("a", "btn-signup-nav")
    registerLink.href = "register.html"
    registerLink.append(el("i", "fa-solid fa-user-plus"), " Sign up")
    nav.append(registerLink)
  }

  navbar.append(nav)
}

function createFooterCol(title, items) {
  const col = el("div", "footer-col")
  const ul = el("ul")

  items.forEach(({ label, href }) => {
    const li = el("li")
    const a = el("a", "", label)
    a.href = href
    li.append(a)
    ul.append(li)
  })

  col.append(el("h3", "", title), ul)
  return col
}

function renderFooter() {
  const footer = document.querySelector(".footer")
  if (!footer) return

  footer.textContent = ""

  const top = el("div", "footer-top")
  const brand = el("div", "footer-brand")
  brand.append(
    createLogo(),
    el("p", "", "Pick tonight’s movie, choose your seat, and walk in with a ticket already in your pocket.")
  )

  const exploreItems = [
    { label: "Now Showing", href: "index.html#now-showing" },
    { label: "Browse all movies", href: "movies.html" },
  ]
  // sembunyikan login/signup kalau sudah login
  if (!currentUser) {
    exploreItems.push({ label: "Log in", href: "login.html" })
    exploreItems.push({ label: "Sign up", href: "register.html" })
  }

  const boxOfficeItems = [
    { label: "Admin panel", href: "admin/dashboard.html" },
    { label: "Schedules", href: "admin/showtimes.html" },
  ]

  const links = el("div", "footer-links")
  links.append(
    createFooterCol("EXPLORE", exploreItems),
    createFooterCol("BOX OFFICE", boxOfficeItems)
  )

  top.append(brand, links)

  const bottom = el("div", "footer-bottom")
  bottom.append(el("p", "", `© ${new Date().getFullYear()} CinePop.`))

  footer.append(top, bottom)
}

renderNavbar()
renderFooter()
