const LATITUDE   = 43.2965;
const LONGITUDE  = 5.3698;
const VILLE      = "Marseille";

// Éco-conception : cache 30 min — la météo ne change pas à chaque visite
const METEO_CACHE_KEY = "villenova_meteo";
const METEO_CACHE_TTL = 30 * 60 * 1000;

async function chargerMeteo() {
  try {
    const cached = sessionStorage.getItem(METEO_CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < METEO_CACHE_TTL) {
        afficherMeteo(data);
        return;
      }
    }

    const reponse = await fetch(
  `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&forecast_days=6&timezone=auto&models=meteofrance_seamless`
);
    if (!reponse.ok) throw new Error(`Erreur météo : ${reponse.status}`);

    const data = await reponse.json();

    sessionStorage.setItem(METEO_CACHE_KEY, JSON.stringify({
      data,
      timestamp: Date.now()
    }));

    afficherMeteo(data);

  } catch (erreur) {
    console.error("Erreur météo :", erreur);
    const el = document.getElementById("hero-meteo");
    if (el) el.hidden = true;
  }
}

const CDN = "https://cdn.jsdelivr.net/gh/metno/weathericons@main/weather/svg";

function iconeImg(slug, alt, size = 48) {
  // alt est lu par les lecteurs d'écran ; role="img" renforce la sémantique
  return `<img src="${CDN}/${slug}.svg" alt="${alt}" role="img" width="${size}" height="${size}" loading="lazy" class="hero__meteo-svg" onerror="this.style.display='none'">`;
}

function obtenirIconeMeteo(code, size = 48) {
  if (code <= 2)  return { icone: iconeImg("clearsky_day",     "Ensoleillé",            size), texte: "Ensoleillé" };
  if (code === 3)  return { icone: iconeImg("cloudy",            "Couvert",               size), texte: "Couvert" };
  if (code <= 49)  return { icone: iconeImg("fog",               "Brouillard",            size), texte: "Brouillard" };
  if (code <= 59)  return { icone: iconeImg("lightrain",         "Bruine",                size), texte: "Bruine" };
  if (code <= 65)  return { icone: iconeImg("rain",              "Pluie",                 size), texte: "Pluie" };
  if (code <= 67)  return { icone: iconeImg("sleet",             "Pluie verglaçante",     size), texte: "Pluie verglaçante" };
  if (code <= 75)  return { icone: iconeImg("snow",              "Neige",                 size), texte: "Neige" };
  if (code <= 79)  return { icone: iconeImg("heavysnow",         "Grésil",                size), texte: "Grésil" };
  if (code <= 82)  return { icone: iconeImg("rainshowers_day",   "Averses",               size), texte: "Averses" };
  if (code <= 86)  return { icone: iconeImg("snowshowers_day",   "Averses de neige",      size), texte: "Averses de neige" };
  if (code <= 99)  return { icone: iconeImg("rainandthunder",    "Orage",                 size), texte: "Orage" };
  return                  { icone: iconeImg("cloudy",            "",                      size), texte: "" };
}

function filtrerAlertes({ humidite, vent }) {
  const alertes = [];
  if (humidite > 70) alertes.push(` ${humidite}%`);
  if (vent > 50)     alertes.push(` ${vent} km/h`);
  return alertes.join(" · ");
}

function formaterJour(dateISO, index) {
  if (index === 0) return "Auj.";
  const date = new Date(dateISO + "T12:00:00");
  return date.toLocaleDateString("fr-FR", { weekday: "long" });
}

function afficherMeteo(data) {
  const actuel   = data.current;
  const temp     = Math.round(actuel.temperature_2m);
  const humidite = actuel.relative_humidity_2m;
  const vent     = Math.round(actuel.wind_speed_10m);
  const { icone, texte } = obtenirIconeMeteo(actuel.weather_code);

  const el = document.getElementById("hero-meteo");
  if (!el) return;

  // Alertes textuelles pour lecteurs d'écran
  const alertesTexte = [];
  if (humidite > 70) alertesTexte.push(`humidité ${humidite}%`);
  if (vent > 50)     alertesTexte.push(`vent ${vent} km/h`);

  // Description complète lue par les lecteurs d'écran sur le bloc météo actuel
  const ariaActuel = [
    `Météo actuelle à ${VILLE}`,
    `${temp} degrés Celsius`,
    texte,
    alertesTexte
  ].filter(Boolean).join(", ");

  let previsionHTML = "";
  if (data.daily) {
    const { time, temperature_2m_max, temperature_2m_min, weather_code, precipitation_probability_max } = data.daily;
    const jours = [];
    for (let i = 1; i <= 3; i++) {
      if (!time[i] ) break;
      const { icone: icJour, texte: texteJour } = obtenirIconeMeteo(weather_code[i], 32);
      const pluie = precipitation_probability_max[i] ?? 0;
      const labelJour = formaterJour(time[i], i);
      const ariaJour = [
        labelJour,
        texteJour,
        `maximum ${Math.round(temperature_2m_max[i])}°`,
        `minimum ${Math.round(temperature_2m_min[i])}°`,
        pluie > 70 ? `risque de pluie ${pluie}%` : ""
      ].filter(Boolean).join(", ");

      jours.push(`
        <div class="hero__meteo-prevision-jour" role="group" aria-label="${ariaJour}">
          <span class="hero__meteo-prevision-label" aria-hidden="true">${labelJour}</span>
          <span class="hero__meteo-prevision-icone" aria-hidden="true">${icJour}</span>
          <span class="hero__meteo-prevision-temps" aria-hidden="true">
            <span class="hero__meteo-prevision-max">${Math.round(temperature_2m_max[i])}°</span>
          </span>
          ${pluie > 70 ? `<span class="hero__meteo-prevision-pluie" aria-hidden="true"> ${pluie}%</span>` : ""}
        </div>
      `);
    }
    previsionHTML = `
      <div class="hero__meteo-previsions" role="list" aria-label="Prévisions météo sur 4 jours">
        ${jours.join("")}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="hero__meteo-actuel" role="region" aria-label="${ariaActuel}">
      <span class="hero__meteo-icone" aria-hidden="true">${icone}</span>
      <div class="hero__meteo-info" aria-hidden="true">
        <span class="hero__meteo-ville">${VILLE}</span>
        <span class="hero__meteo-temp">${temp}°C — ${texte}</span>
        ${filtrerAlertes({ humidite, vent })
          ? `<span class="hero__meteo-extra">${filtrerAlertes({ humidite, vent })}</span>`
          : ""}
      </div>
    </div>
    ${previsionHTML}
  `;
}

document.addEventListener("DOMContentLoaded", chargerMeteo);