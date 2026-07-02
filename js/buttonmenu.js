const navbarHTML = `
<nav class="navbar" aria-label="Navigation principale">
  <a href="index.html" class="navbar__logo" aria-label="VillaNova - Accueil">
    <span class="navbar__logo-icon" aria-hidden="true">VN</span>
    <span class="navbar__logo-name">VillaNova</span>
  </a>
  <button class="navbar__menu-btn" id="menu-btn" aria-controls="menu-dropdown" aria-expanded="false" aria-label="Ouvrir le menu">
    <span class="navbar__menu-btn-bar" aria-hidden="true"></span>
    <span class="navbar__menu-btn-bar" aria-hidden="true"></span>
    <span class="navbar__menu-btn-bar" aria-hidden="true"></span>
  </button>
  <div class="navbar__dropdown" id="menu-dropdown">
    <ul class="navbar__dropdown-grid" role="list">
      <li><a href="index.html"       class="navbar__dropdown-link"> Événements </a></li>
      <li><a href="mobilite.html"     class="navbar__dropdown-link"> Mobilité </a></li>
      <li><a href="quartiers.html"    class="navbar__dropdown-link"> Nos quartiers </a></li>
      <li><a href="contact.html"      class="navbar__dropdown-link"> Contact </a></li>
      
    </ul>
  </div>
</nav>
<div class="navbar__overlay" id="menu-overlay" aria-hidden="true"></div>
`;



document.getElementById("navbar-container").innerHTML = navbarHTML;


const menuBtn      = document.getElementById("menu-btn");
const menuDropdown = document.getElementById("menu-dropdown");
const menuOverlay  = document.getElementById("menu-overlay");

function openMenu() {
  menuDropdown.classList.add("is-open");
  menuBtn.setAttribute("aria-expanded", "true");
  menuBtn.setAttribute("aria-label", "Fermer le menu");
  menuBtn.classList.add("is-open");
  menuOverlay.classList.add("is-visible");
  menuDropdown.querySelector("a")?.focus();
}

function closeMenu() {
  menuDropdown.classList.remove("is-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Ouvrir le menu");
  menuBtn.classList.remove("is-open");
  menuOverlay.classList.remove("is-visible");
  menuBtn.focus();
}

menuBtn.addEventListener("click", () => {
  menuBtn.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu();
});

menuOverlay.addEventListener("click", closeMenu);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") closeMenu();
});

menuDropdown.querySelectorAll(".navbar__dropdown-link").forEach(link => {
  link.addEventListener("click", () => closeMenu());
});