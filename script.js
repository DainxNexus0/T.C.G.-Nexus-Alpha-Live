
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
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="flex:1;min-width:0;">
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

// Debounce timer so rapid repeated searches don't flood the API
let searchTimer = null;
const DEBOUNCE_MS = 350;

// Helper to perform fetch with optional headers (supports API key placeholder)
async function fetchCards(url) {
  // If you have an API key from https://dev.pokemontcg.io/, uncomment and set it here at deploy time (do NOT commit real keys):
  // const headers = { "X-Api-Key": window.POKEMON_TCG_API_KEY || "YOUR_KEY_HERE" };
  const headers = {};
  try {
    const res = await fetch(url, { headers });
