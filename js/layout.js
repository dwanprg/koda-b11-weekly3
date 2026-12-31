const currentUser = getCurrentUser()
const pageName = window.location.pathname.split("/").pop() || "index.html"
const inSubfolder =
  window.location.pathname.includes("/user/") ||
  window.location.pathname.includes("/admin/")
const base = inSubfolder ? "../" : ""

function createLogo() {
  const link = el("a", "logo")
  link.href = `${base}index.html`

  const box = el("div", "logo-box")
  const img = el("img")
  img.src = `${base}assets/images/logo.png`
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

// badge profil user + dropdown menu
function createUserBadge(user) {
  const name = user.fullname || user.name || "User"
  const initial = name.charAt(0).toUpperCase()
  const role = (user.role || "customer").toUpperCase()

  const menu = el("div", "user-menu")

  const btn = el("button", "nav-user")
  btn.type = "button"

  const meta = el("div", "user-meta")
  meta.append(
    el("span", "user-name", name),
    el("span", "user-role", role)
  )

  btn.append(
    el("span", "user-avatar", initial),
    meta,
    el("i", "fa-solid fa-chevron-down user-chevron")
  )

  const dropdown = el("div", "user-dropdown hidden")

  const profileLink = el("a", "user-dropdown-item")
  profileLink.href = `${base}user/profile.html`
  profileLink.append(el("i", "fa-solid fa-user"), " Profile")

  const logoutLink = el("a", "user-dropdown-item")
  logoutLink.href = "#"
  logoutLink.append(el("i", "fa-solid fa-right-from-bracket"), " Log out")
  logoutLink.addEventListener("click", (e) => {
    e.preventDefault()
    localStorage.removeItem(STORAGE_KEYS.currentUser)
    window.location.href = `${base}index.html`
  })

  dropdown.append(profileLink, logoutLink)
  menu.append(btn, dropdown)

  btn.addEventListener("click", (e) => {
    e.stopPropagation()
    dropdown.classList.toggle("hidden")
  })

  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) {
      dropdown.classList.add("hidden")
    }
  })

  return menu
}

function renderNavbar() {
  const navbar = document.querySelector(".navbar")
  if (!navbar) return

  // pastikan navbar bisa jadi acuan posisi dropdown mobile
  navbar.classList.add("relative")
  navbar.replaceChildren(createLogo())

  // di halaman login/register cuma tampil tombol back
  if (pageName === "login.html" || pageName === "register.html") {
    const backBtn = el("a", "btn-back")
    backBtn.href = `${base}index.html`
    backBtn.append(el("i", "fa-solid fa-arrow-left"), " Back to home")
    navbar.append(backBtn)
    return
  }

  const nav = el(
    "nav",
    "nav-links hidden md:flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-4 absolute md:static top-full left-0 right-0 p-4 md:p-0 bg-[var(--bg-panel)] md:bg-transparent border-b border-[var(--border-light)] md:border-none z-50 shadow-lg md:shadow-none"
  )
  const isNowShowingActive =
    pageName === "index.html" || pageName === "seat-selection.html"
  const isAdminPage = window.location.pathname.includes("/admin/")

  nav.append(
    createNavLink(`${base}index.html#now-showing`, "fa-solid fa-film", "Now Showing", isNowShowingActive),
    createNavLink(`${base}movies.html`, "fa-solid fa-magnifying-glass", "Search movies", pageName === "movies.html")
  )

  if (currentUser) {
    if (currentUser.role === "admin") {
      nav.append(
        createNavLink(`${base}admin/dashboard.html`, "fa-solid fa-table-columns", "Admin panel", isAdminPage)
      )
    } else {
      nav.append(
        createNavLink(`${base}user/tickets.html`, "fa-solid fa-ticket", "My Tickets", pageName === "tickets.html")
      )
    }

    nav.append(createUserBadge(currentUser))
  } else {
    nav.append(createNavLink(`${base}login.html`, "fa-solid fa-right-to-bracket", "Log in", false))

    const registerLink = el("a", "btn-signup-nav")
    registerLink.href = `${base}register.html`
    registerLink.append(el("i", "fa-solid fa-user-plus"), " Sign up")
    nav.append(registerLink)
  }

  // tombol hamburger khusus mobile (Tailwind)
  const toggleBtn = el(
    "button",
    "inline-flex md:hidden w-[38px] h-[38px] rounded-[10px] border border-[var(--border-light)] bg-[var(--bg-panel)] text-[var(--cream)] text-base items-center justify-center cursor-pointer"
  )
  toggleBtn.type = "button"
  toggleBtn.setAttribute("aria-label", "Toggle menu")
  const toggleIcon = el("i", "fa-solid fa-bars")
  toggleBtn.append(toggleIcon)

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation()
    const isHidden = nav.classList.toggle("hidden")
    nav.classList.toggle("flex", !isHidden)
    toggleIcon.className = isHidden ? "fa-solid fa-bars" : "fa-solid fa-xmark"
  })

  // tutup menu kalau klik di luar navbar
  document.addEventListener("click", (e) => {
    if (!navbar.contains(e.target) && !nav.classList.contains("hidden")) {
      nav.classList.add("hidden")
      nav.classList.remove("flex")
      toggleIcon.className = "fa-solid fa-bars"
    }
  })

  navbar.append(toggleBtn, nav)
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
    { label: "Now Showing", href: `${base}index.html#now-showing` },
    { label: "Browse all movies", href: `${base}movies.html` },
  ]
  if (currentUser) {
    exploreItems.push({ label: "My Tickets", href: `${base}user/tickets.html` })
    exploreItems.push({ label: "Profile", href: `${base}user/profile.html` })
  } else {
    exploreItems.push({ label: "Log in", href: `${base}login.html` })
    exploreItems.push({ label: "Sign up", href: `${base}register.html` })
  }

  const boxOfficeItems = [
    { label: "Admin panel", href: `${base}admin/dashboard.html` },
    { label: "Schedules", href: `${base}admin/showtimes.html` },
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
