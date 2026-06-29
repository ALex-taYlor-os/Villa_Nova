const navbarHTML = `
<nav class="navbar" aria-label="Navigation principale">
  <a href="index.html" class="navbar__logo" aria-label="VillaNova - Accueil">
    <span class="navbar__logo-icone" aria-hidden="true">VN</span>
    <span class="navbar__logo-nom">VillaNova</span>
  </a>
  <button class="navbar__menu-btn" id="menu-btn" aria-controls="menu-dropdown" aria-expanded="false" aria-label="Ouvrir le menu">
    <span class="navbar__menu-btn-barre" aria-hidden="true"></span>
    <span class="navbar__menu-btn-barre" aria-hidden="true"></span>
    <span class="navbar__menu-btn-barre" aria-hidden="true"></span>
  </button>
  <div class="navbar__dropdown" id="menu-dropdown">
    <ul class="navbar__dropdown-grid" role="list">
      <li><a href="index.html"       class="navbar__dropdown-lien"> Événements </a></li>
      <li><a href="mobilite.html"     class="navbar__dropdown-lien"> Mobilité </a></li>
      <li><a href="quartiers.html"    class="navbar__dropdown-lien"> Nos quartiers </a></li>
      <li><a href="contact.html"      class="navbar__dropdown-lien"> Contact </a></li>
      
    </ul>
  </div>
</nav>
<div class="navbar__overlay" id="menu-overlay" aria-hidden="true"></div>
`;


// Concernant la nav bar et son intégration
document.getElementById("navbar-container").innerHTML = navbarHTML;

// Initialiser le menu
const menuBtn      = document.getElementById("menu-btn");
const menuDropdown = document.getElementById("menu-dropdown");
const menuOverlay  = document.getElementById("menu-overlay");

function ouvrirMenu() {
  menuDropdown.classList.add("is-open");
  menuBtn.setAttribute("aria-expanded", "true");
  menuBtn.setAttribute("aria-label", "Fermer le menu");
  menuBtn.classList.add("is-open");
  menuOverlay.classList.add("is-visible");
  menuDropdown.querySelector("a")?.focus();
}

function fermerMenu() {
  menuDropdown.classList.remove("is-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Ouvrir le menu");
  menuBtn.classList.remove("is-open");
  menuOverlay.classList.remove("is-visible");
  menuBtn.focus();
}

menuBtn.addEventListener("click", () => {
  menuBtn.getAttribute("aria-expanded") === "true" ? fermerMenu() : ouvrirMenu();
});

menuOverlay.addEventListener("click", fermerMenu);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") fermerMenu();
});

menuDropdown.querySelectorAll(".navbar__dropdown-lien").forEach(lien => {
  lien.addEventListener("click", () => fermerMenu());
});