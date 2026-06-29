const container = document.getElementById("detail");

// Éco-conception : vérifier l'id avant tout appel réseau
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!id) {
  container.innerHTML = `
    <p style="color:#666;text-align:center;padding:2rem">Événement introuvable.</p>
    <div style="text-align:center">
      <a href="index.html" class="btn">← Retour aux événements</a>
    </div>`;
} else {
  // Éco-conception : cache 10 min par événement
  const CACHE_KEY  = `villenova_event_${id}`;
  const CACHE_TTL  = 10 * 60 * 1000; //moins de 5min avant changement on appelle le cache sinon on refait un appel API
  const API_URL    = `https://api.openagenda.com/v2/agendas/9039674/events/${id}?key=f3f7299a2ce94c248ad317a5b196e24d`;

  async function fetchDetail() {
    try {
      // Vérifier le cache sessionStorage
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_TTL) {
          displayDetail(data);
          return;
        }
      }
      // si on obtient une erreur sur le réseau
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`Erreur HTTP : ${res.status}`);
      const data = await res.json();
      const event = data.event || data;

      // Stocker en cache
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({
        data: event,
        timestamp: Date.now()
      }));

      displayDetail(event);

    } catch (err) {
      console.error("Erreur chargement détail :", err);
      container.innerHTML = `
        <p style="color:#666;text-align:center;padding:2rem">Impossible de charger cet événement.</p>
        <div style="text-align:center">
          <button class="btn" onclick="fetchDetail()">Réessayer</button>
          <a href="index.html" class="btn" style="margin-left:.5rem">← Retour</a>
        </div>`;
    }
  }

  function displayDetail(event) {
    const imageUrl  = event.image ? event.image.base + event.image.filename : null;

    // Éco-conception : mobile = image légère (thumbnail ou base), desktop = full si dispo
    const thumbInfo = event.image?.variants?.find(v => v.type === "thumbnail");
    const fullInfo  = event.image?.variants?.find(v => v.type === "full");

    const mobileUrl = thumbInfo ? event.image.base + thumbInfo.filename : imageUrl;
    const fullUrl   = fullInfo ? event.image.base + fullInfo.filename : imageUrl;

    // Dimensions réelles de l'image affichée par défaut (desktop)
    const displayWidth  = fullInfo?.size?.width  || event.image?.size?.width  || 700;
    const displayHeight = fullInfo?.size?.height || event.image?.size?.height || 394;

    
    const lat = event.location?.latitude;
    const lng = event.location?.longitude;
    const mapsUrl = (lat && lng)
      ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
      : event.location?.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${event.location.address} ${event.location.city || ""}`.trim()
          )}`
        : null;

    // Mettre à jour le titre de la page
    document.title = `${event.title?.fr || event.title?.en || "Événement"} — VillaNova`;

    container.innerHTML = `
      ${imageUrl ? `
        <picture>
          <source media="(max-width: 640px)" srcset="${mobileUrl}">
          <img
            class="detail__image"
            src="${fullUrl || imageUrl}"
            alt="${event.title.fr}"
            width="${displayWidth}"
            height="${displayHeight}"
            loading="eager"
          >
        </picture>` : ""}
      <h1 class="detail__title">${event.title.fr}</h1>
      <p class="detail__date">${event.dateRange?.fr || ""}</p>
      <p class="detail__meta"><strong>Lieu :</strong> ${event.location?.name || "Inconnu"} — ${event.location?.city || ""}</p>
      <p class="detail__meta"><strong>Adresse :</strong> ${event.location?.address || ""}</p>
      ${mapsUrl ? `
        <p class="detail__meta">
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="detail__maps-lien">
             Voir sur Google Maps
          </a>
        </p>` : ""}
      <p class="detail__desc">${event.description?.fr || "Pas de description disponible."}</p>
    `;
  }

  fetchDetail();
}