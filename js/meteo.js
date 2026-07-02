const LATITUDE   = 43.2965;
const LONGITUDE  = 5.3698;
const CITY       = "Marseille";


async function loadWeather() {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&forecast_days=6&timezone=auto&models=meteofrance_seamless`
    );
    if (!response.ok) throw new Error(`Weather error: ${response.status}`);

    const data = await response.json();
    
    displayWeather(data);

  } catch (error) {
    console.error("Weather error:", error);
    const el = document.getElementById("hero-weather");
    if (el) el.hidden = true;
  }
}

const CDN = "https://cdn.jsdelivr.net/gh/metno/weathericons@main/weather/svg";

function iconImg(slug, alt, size = 48) {
  // alt is read by screen readers; role="img" reinforces the semantics
  return `<img src="${CDN}/${slug}.svg" alt="${alt}" role="img" width="${size}" height="${size}" loading="lazy" class="hero__weather-svg" onerror="this.style.display='none'">`;
}

function getWeatherIcon(code, size = 50) {
  if (code <= 2)  return { icon: iconImg("clearsky_day",     "Ensoleillé",            size), text: "Ensoleillé" };
  if (code === 3)  return { icon: iconImg("cloudy",            "Couvert",               size), text: "Couvert" };
  if (code <= 49)  return { icon: iconImg("fog",               "Brouillard",            size), text: "Brouillard" };
  if (code <= 59)  return { icon: iconImg("lightrain",         "Bruine",                size), text: "Bruine" };
  if (code <= 65)  return { icon: iconImg("rain",              "Pluie",                 size), text: "Pluie" };
  if (code <= 67)  return { icon: iconImg("sleet",             "Pluie verglaçante",     size), text: "Pluie verglaçante" };
  if (code <= 75)  return { icon: iconImg("snow",              "Neige",                 size), text: "Neige" };
  if (code <= 79)  return { icon: iconImg("heavysnow",         "Grésil",                size), text: "Grésil" };
  if (code <= 82)  return { icon: iconImg("rainshowers_day",   "Averses",               size), text: "Averses" };
  if (code <= 86)  return { icon: iconImg("snowshowers_day",   "Averses de neige",      size), text: "Averses de neige" };
  if (code <= 99)  return { icon: iconImg("rainandthunder",    "Orage",                 size), text: "Orage" };
  return                  { icon: iconImg("cloudy",            "",                      size), text: "" };
}

function filterAlerts({ humidity, wind }) {
  const alerts = [];
  if (humidity > 70) alerts.push(` ${humidity}%`);
  if (wind > 50)     alerts.push(` ${wind} km/h`);
  return alerts.join(" · ");
}

function formatDay(dateISO, index) {
  if (index === 0) return "Auj.";
  const date = new Date(dateISO + "T12:00:00");
  return date.toLocaleDateString("fr-FR", { weekday: "long" });
}

function displayWeather(data) {
  const current   = data.current;
  const temp     = Math.round(current.temperature_2m);
  const humidity = current.relative_humidity_2m;
  const wind     = Math.round(current.wind_speed_10m);
  const { icon, text } = getWeatherIcon(current.weather_code);

  const el = document.getElementById("hero-weather");
  if (!el) return;

 
  const alertsText = [];
  if (humidity > 70) alertsText.push(`humidité ${humidity}%`);
  if (wind > 50)     alertsText.push(`vent ${wind} km/h`);

  // Full description read by screen readers on the current weather block
  const currentAria = [
    `Météo actuelle à ${CITY}`,
    `${temp} degrés Celsius`,
    text,
    alertsText
  ].filter(Boolean).join(", ");

  let forecastHTML = "";
  if (data.daily) {
    const { time, temperature_2m_max, temperature_2m_min, weather_code, precipitation_probability_max } = data.daily;
    const days = [];
    
    for (let i = 1; i <= 3; i++) {
      if (!time[i] ) break;
      const { icon: dayIcon, text: dayText } = getWeatherIcon(weather_code[i], 32);
      const rain = precipitation_probability_max[i] ?? 0;
      const dayLabel = formatDay(time[i], i);
      const dayAria = [
        dayLabel,
        dayText,
        `maximum ${Math.round(temperature_2m_max[i])}°`,
        `minimum ${Math.round(temperature_2m_min[i])}°`,
        rain > 70 ? `risque de pluie ${rain}%` : ""
      ].filter(Boolean).join(", ");

      days.push(`
        <div class="hero__weather-forecast-day" role="group" aria-label="${dayAria}">
          <span class="hero__weather-forecast-label" aria-hidden="true">${dayLabel}</span>
          <span class="hero__weather-forecast-icon" aria-hidden="true">${dayIcon}</span>
          <span class="hero__weather-forecast-temp" aria-hidden="true">
            <span class="hero__weather-forecast-max">${Math.round(temperature_2m_max[i])}°</span>
          </span>
          ${rain > 70 ? `<span class="hero__weather-forecast-rain" aria-hidden="true"> ${rain}%</span>` : ""}
        </div>
      `);
    }
    forecastHTML = `
      <div class="hero__weather-forecast" role="list" aria-label="Prévisions météo sur 4 days">
        ${days.join("")}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="hero__weather-current" role="region" aria-label="${currentAria}">
      <span class="hero__weather-icon" aria-hidden="true">${icon}</span>
      <div class="hero__weather-info" aria-hidden="true">
        <span class="hero__weather-city">${CITY}</span>
        <span class="hero__weather-temp">${temp}°C — ${text}</span>
        ${filterAlerts({ humidity, wind })
          ? `<span class="hero__weather-extra">${filterAlerts({ humidity, wind })}</span>`
          : ""}
      </div>
    </div>
    ${forecastHTML}
  `;
}

document.addEventListener("DOMContentLoaded", loadWeather);