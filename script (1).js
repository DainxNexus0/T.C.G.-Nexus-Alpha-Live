const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const grid = document.getElementById("results-grid");
const loader = document.getElementById("loader");
const noResults = document.getElementById("no-results");

const FOIL_RARITIES = [
  "rare holo",
  "rare ultra",
  "rare secret",
  "rare rainbow",
  "amazing rare",
];

function isFoil(rarity) {
  if (!rarity) return false;
  const r = rarity.toLowerCase();
  return FOIL_RARITIES.includes(r) || r.includes("holo") || r.includes("secret") || r.includes("rainbow");
}

function getPrice(card) {
  const prices = card.tcgplayer?.prices;
  if (!prices) return null;
  const market =
    prices.holofoil?.market ??
    prices.normal?.market ??
    prices.reverseHolofoil?.market ??
    prices["1stEditionHolofoil"]?.market ??
    null;
  return market;
}

function cardTemplate(card) {
  const foil = isFoil(card.rarity);
  const price = getPrice(card);
  const img = card.images?.small || "";
  const setName = card.set?.name || "Unknown set";

  return `
    <div class="card ${foil ? "is-foil" : ""}">
      <div class="card-image-wrap">
        ${img ? `<img class="card-image" src="${img}" alt="${card.name}" loading="lazy" />` : ""}
        <div class="holo-overlay"></div>
      </div>
      <div class="card-body">
        <p class="card-name">${card.name}</p>
        <div class="card-meta">
          <span>${setName} · #${card.number ?? "?"}</span>
          <span>${card.rarity || "Unranked"}</span>
        </div>
        ${price != null ? `<span class="card-price">$${price.toFixed(2)}</span>` : ""}
      </div>
    </div>
  `;
}

function renderCards(list) {
  grid.innerHTML = "";
  if (!list.length) {
    noResults.classList.remove("hidden");
    return;
  }
  noResults.classList.add("hidden");
  grid.innerHTML = list.map(cardTemplate).join("");
}

async function searchCards(query) {
  const trimmed = query.trim();
  if (!trimmed) return;

  loader.classList.remove("hidden");
  grid.innerHTML = "";
  noResults.classList.add("hidden");

  try {
    const url = `https://api.pokemontcg.io/v2/cards?q=name:${encodeURIComponent(
      trimmed
    )}*&pageSize=24&orderBy=-set.releaseDate`;

    // If you have a free API key from https://dev.pokemontcg.io/, add it here:
    // const res = await fetch(url, { headers: { "X-Api-Key": "YOUR_KEY_HERE" } });
    const res = await fetch(url);

    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    renderCards(data.data || []);
  } catch (err) {
    grid.innerHTML = "";
    noResults.classList.remove("hidden");
    noResults.querySelector(".no-results-title").textContent = "Couldn't load cards";
    noResults.querySelector(".no-results-text").textContent =
      "Check your connection and try again.";
  } finally {
    loader.classList.add("hidden");
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  searchCards(input.value);
});
