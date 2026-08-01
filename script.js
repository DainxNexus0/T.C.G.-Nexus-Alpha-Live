// script.js - Implements Pokémon TCG search integrated with index.html
// Matches DOM IDs used in index.html: searchInput (input) and results (container)

const input = document.getElementById("searchInput");
const results = document.getElementById("results");

function setStatus(message) {
  results.innerHTML = `<div class="status">${message}</div>`;
}

function clearResults() {
  results.innerHTML = "";
}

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

function cardHtml(card) {
  const img = card.images?.small || "";
  const setName = card.set?.name || "Unknown set";
  const number = card.number ?? "?";
  const rarity = card.rarity || "Unranked";
  const price = getPrice(card);
  const foil = isFoil(card.rarity);

  return `
    <div class="card" style="max-width:420px;margin:12px auto;padding:12px;border-radius:12px;border:1px solid rgba(212,175,55,.25);background:linear-gradient(145deg,#0b0b0b,#050505);">
      ${img ? `<img src="${img}" alt="${escapeHtml(card.name)}" style="width:100%;border-radius:8px;display:block;margin-bottom:8px;">` : ""}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="flex:1">
          <div style="font-weight:700;font-size:18px;color:#fff">${escapeHtml(card.name)}</div>
          <div style="color:#cfcfcf;font-size:13px;margin-top:6px">${escapeHtml(setName)} · #${escapeHtml(number.toString())}</div>
          <div style="color:#e6c86b;font-weight:600;margin-top:6px;display:inline-block;padding:6px 10px;border-radius:16px;background:linear-gradient(135deg,#ffd700,#8b6508);color:#000">${escapeHtml(rarity)}</div>
          ${foil ? `<span style="margin-left:8px;padding:6px 10px;border-radius:16px;background:rgba(255,255,255,0.06);color:#fff;font-weight:600">FOIL</span>` : ""}
        </div>
        <div style="min-width:90px;text-align:right">
          ${price != null ? `<div style="font-weight:800;color:#d4af37;font-size:18px">$${price.toFixed(2)}</div>` : `<div style="color:#999">No price</div>`}
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(s) {
  if (!s) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Global function used by the index.html button (onclick="searchCards()")
async function searchCards() {
  const raw = (input?.value || "").trim();
  if (!raw) {
    setStatus("Enter a card name.");
    return;
  }

  setStatus("Searching cards...");

  const query = encodeURIComponent(raw);
  const url = `https://api.pokemontcg.io/v2/cards?q=name:${query}*&pageSize=24&orderBy=-set.releaseDate`;

  try {
    // If you have an API key from https://dev.pokemontcg.io/, uncomment and add it here:
    // const res = await fetch(url, { headers: { "X-Api-Key": "YOUR_KEY_HERE" } });

    const res = await fetch(url);
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const json = await res.json();
    const list = json.data || [];

    if (!list.length) {
      setStatus("No cards found. Try a different name or check spelling.");
      return;
    }

    // Build results HTML
    clearResults();
    const cardsHtml = list.map(cardHtml).join("\n");
    results.innerHTML = cardsHtml;
  } catch (err) {
    console.error("searchCards error:", err);
    setStatus("Couldn't load cards. Check your connection and try again.");
  }
}

// allow Enter key to trigger search
if (input) {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchCards();
    }
  });
}

// expose to global scope (in case index.html calls it directly)
window.searchCards = searchCards;
