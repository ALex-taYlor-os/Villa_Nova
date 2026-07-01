const API_URL = "https://api.openagenda.com/v2/agendas/9039674/events?key=f3f7299a2ce94c248ad317a5b196e24d";

let allEvents = [];

async function recupererDonnees() {
  try {
    const reponse = await fetch(API_URL);
    if (!reponse.ok) {
      throw new Error('Erreur réseau.');
    }
    const donneesJSON = await reponse.json();
    return donneesJSON;
  } catch (erreur) {
    console.error('Erreur:', erreur);
  }
}



function ajoutMotFiltre(donnees) {
  const motCles = new Set();
  motCles.add("Tous");
  donnees.events.forEach(event => {
    event.keywords && event.keywords.fr ? event.keywords.fr.forEach(mot => motCles.add(mot)) : null;
  });
  return motCles;
}



function afficherListeEvenements(events) {
  const conteneur = document.getElementById("conteneur");
  conteneur.innerHTML = "";
  if (events.length === 0) {
    conteneur.innerHTML = '<p>Aucun événement pour cette catégorie.</p>';
    return;
  }
  const fragment = document.createDocumentFragment();
  events.forEach(evenement => {
    const carte = document.createElement("div");
    carte.classList.add("carte");
    carte.innerHTML = `
      <img >
      <h3>${evenement.title?.fr ?? evenement.description?.fr ?? "Sans titre"}</h3>
      <p>${evenement.dateRange?.fr ?? ""}</p>
      <p></p>

    `;
    fragment.appendChild(carte);
  });

  conteneur.appendChild(fragment);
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

      afficherListeEvenements(filtered);
    });

    filterContainer.appendChild(btn);
  });
}





async function afficherEvenements() {
  const donnees = await recupererDonnees();
  if (!donnees) return;

  allEvents = donnees.events;

  const motCles = ajoutMotFiltre(donnees);
  renderFilters(motCles);

  afficherListeEvenements(allEvents);
}





afficherEvenements();