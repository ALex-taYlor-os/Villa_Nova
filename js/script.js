const container = document.getElementById("events");
const API_URL = "https://api.openagenda.com/v2/agendas/9039674/events?key=f3f7299a2ce94c248ad317a5b196e24d";

//  cache 5 min pour éviter les requêtes répétées
const CACHE_KEY = "villenova_events";
const CACHE_TTL = 5 * 60 * 1000;

let allEvents = [];

async function fetchEvents() {
  try {
    // Vérifier le cache sessionStorage avant tout appel réseau
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_TTL) {
        allEvents = data;
        renderFilters(getKeywords(allEvents));
        displayEvents(allEvents);
        return; // zéro requête réseau
      }
    }

    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Erreur HTTP : ${res.status}`);
    const data = await res.json();

    // Stocker en cache
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({
      data: data.events,
      timestamp: Date.now()
    }));

    allEvents = data.events;
    renderFilters(getKeywords(allEvents));
    displayEvents(allEvents);

  } catch (err) {
    console.error("Erreur chargement événements :", err);
    // Bouton retry pour éviter un rechargement complet de page
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:2rem">
        <p style="color:#666;margin-bottom:1rem">Impossible de charger les événements.</p>
        <button class="btn" onclick="fetchEvents()">Réessayer</button>
      </div>`;
  }
}

function getKeywords(events) {
  const keywords = new Set();
  keywords.add("Tous");
  events.forEach(event => {
    const words = event.keywords?.fr || [];
    words.forEach(word => keywords.add(word));
  });
  return [...keywords];
}

function renderFilters(keywords) {
  const filterContainer = document.getElementById("filtres");
  filterContainer.innerHTML = "";

  keywords.forEach(word => {
    const btn = document.createElement("button");
    btn.className = "filtres__btn";
    btn.textContent = word;
    btn.setAttribute("aria-pressed", word === "Tous" ? "true" : "false");
    if (word === "Tous") btn.classList.add("is-active");

    btn.addEventListener("click", () => {
      document.querySelectorAll(".filtres__btn").forEach(b => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

      const filtered = word === "Tous"
        ? allEvents
        : allEvents.filter(event => {
            const words = event.keywords?.fr || [];
            return words.some(w => w.toLowerCase() === word.toLowerCase());
          });

      displayEvents(filtered);
    });

    filterContainer.appendChild(btn);
  });
}

function displayEvents(events) {
  container.innerHTML = "";

  if (events.length === 0) {
    container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#666">Aucun événement pour cette catégorie.</p>';
    return;
  }

  // Éco-conception : fragment = un seul reflow DOM au lieu de N
  const fragment = document.createDocumentFragment();

  events.forEach((event, index) => {
    const card = document.createElement("article");
    card.classList.add("card");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `${event.title.fr} — ${event.dateRange?.fr || ""}`);

    const imageUrl  = event.image ? event.image.base + event.image.filename : null;


    // Thumbnail pour mobile 
    const thumbInfo = event.image?.variants?.find(v => v.type === "thumbnail");
    const mobileUrl = thumbInfo ? event.image.base + thumbInfo.filename : imageUrl;

    card.innerHTML = `
      ${imageUrl ? `
        <picture>
          <source media="(max-width: 640px)" srcset="${mobileUrl}">
          <img
            class="card__image"
            src="${imageUrl}"
            alt="${event.title.fr}"
            width="700"
            height="180"
            loading="${index < 2 ? "eager" : "lazy"}"
          >
        </picture>` : ""}
      <div class="card__body">
        <h2 class="card__title">${event.title.fr}</h2>
        <p class="card__date">${event.dateRange?.fr || ""}</p>
        <p class="card__location">${event.location?.name || "Lieu inconnu"}</p>
      </div>
    `;

    card.addEventListener("click", () => {
      window.location.href = `event_description.html?id=${event.uid}`;
    });

    // keydown remplace keypress (déprécié)
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });

    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

fetchEvents();