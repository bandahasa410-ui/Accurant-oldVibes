/* ============================================
   ACCURANT - RANKTICKETS.JS
   Tiket melihat daftar kedudukan + kartu karakter yang belum dirilis.

   - Kedudukan yang masih terkunci level akun (progression.js) tidak lagi
     benar-benar disembunyikan: pemain bisa memakai TIKET untuk melihat
     kartu-kartunya SEKALI (sampai pindah tab / wilayah / keluar toko).
     Daftar skill kedudukan terkunci TETAP tidak ditampilkan.
   - Tiket dibeli di Toko > Tiket, atau langsung di tab yang terkunci.
   - Kartu baru (Adam, Zero, Rayen, Zio, Zagan) tampil tanpa skill dan
     belum bisa dibeli ("Segera hadir").
   - Kedudukan baru "Empty Void" di samping Pluto (shopRegions.js).
   ============================================ */

/* Harga tiket sekali lihat (koin). Urut dari yang termurah. */
const RANK_TICKET_PRICE = {
  Sovereign: 150, Aberation: 200, Master: 250,
  Abyss: 300, Vanguard: 500, Insurgent: 500, Devil: 600, Sentinel: 650,
  Anarch: 1000, Imperator: 1800, Void: 2500, "Empty Void": 10000
};

// Kedudukan baru ikut terkunci level akun seperti kedudukan lain (progression.js).
Object.assign(PROGRESSION.unlockLevel, {
  Insurgent: 28, Anarch: 32, Imperator: 36, Void: 40, "Empty Void": 60
});

/* Kedudukan baru di samping Pluto: isinya hanya bisa dilihat dengan tiket. */
SHOP_REGIONS.push({ id: "emptyvoid", name: "Empty Void", color: "#c3cbe0", ranks: [], lockRank: "Empty Void" });

/* ---------- Kartu karakter yang belum dirilis (tanpa skill) ---------- */
const PREVIEW_RANK_MULT = { Sentinel: 2.9, Anarch: 3.3, Imperator: 3.5, Void: 3.7 };
const PREVIEW_PLACE = {
  Sentinel:  { region: "auravania", rank: 2 },
  Imperator: { region: "auravania", rank: 3 },
  Anarch:    { region: "rebels",    rank: 4 },
  Void:      { region: "gehenna",   rank: 3 }
};

function makePreviewCharacter(key, name, rank, icon, st) {
  const m = PREVIEW_RANK_MULT[rank];
  const s = Object.assign({}, BASE_STATS, st || {}); // charactersExtra.js
  return {
    id: "char_" + key, name: name, role: "Belum diungkap", icon: icon,
    elite: true, preview: true, rank: rank, placement: PREVIEW_PLACE[rank],
    energy: "mana", powerSystem: "",
    maxHP: Math.round(s.hp * m), maxMana: Math.round(s.mana * m),
    attack: Math.round(s.atk * m), defense: Math.round(s.def * m), speed: s.spd,
    price: 0, skills: []
  };
}

const PREVIEW_CHARACTERS = [
  makePreviewCharacter("zero", "Zero", "Sentinel", "🌑", { hp: 870, atk: 152, spd: 34 }),
  makePreviewCharacter("rayen", "Rayen", "Imperator", "🦅", { hp: 860, atk: 155, spd: 33 }),
  makePreviewCharacter("zio", "Zio", "Imperator", "⚜️", { hp: 900, atk: 150, def: 66, spd: 30 }),
  makePreviewCharacter("adam", "Adam", "Anarch", "🍎", { hp: 880, atk: 156, spd: 32 }),
  makePreviewCharacter("zagan", "Zagan", "Void", "🕳️", { hp: 900, atk: 158, spd: 31 })
];

/* ---------- Stok tiket (disimpan) ---------- */
const RT_KEY = "accurant_rank_tickets_v1";
let rankTickets = {};   // nama kedudukan -> jumlah tiket
let rtPeek = null;      // kedudukan yang sedang dilihat dengan tiket (sekali lihat)

function rtClean(obj) {
  const out = {};
  if (obj && typeof obj === "object") {
    Object.keys(RANK_TICKET_PRICE).forEach(function (r) {
      const n = Math.floor(Number(obj[r]) || 0);
      if (n > 0) out[r] = Math.min(99, n);
    });
  }
  return out;
}

(function rtLoad() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); // storage.js
    const fromSave = raw ? JSON.parse(raw).rankTickets : null;
    const own = JSON.parse(localStorage.getItem(RT_KEY) || "null");
    rankTickets = rtClean(fromSave || own);
  } catch (e) { rankTickets = {}; }
})();

function rtSave() {
  try { localStorage.setItem(RT_KEY, JSON.stringify(rankTickets)); } catch (e) { /* abaikan */ }
  if (typeof saveGame === "function") saveGame();
}

buildSaveData = (function (orig) {
  return function () {
    const d = orig.apply(this, arguments);
    d.rankTickets = rankTickets;
    return d;
  };
})(buildSaveData);

applySaveData = (function (orig) {
  return function (data) {
    const r = orig.apply(this, arguments);
    if (r && r.ok) {
      rankTickets = rtClean(data && data.rankTickets);
      try { localStorage.setItem(RT_KEY, JSON.stringify(rankTickets)); } catch (e) { /* abaikan */ }
    }
    return r;
  };
})(applySaveData);

resetAllData = (function (orig) {
  return function () {
    rankTickets = {};
    rtPeek = null;
    try { localStorage.removeItem(RT_KEY); } catch (e) { /* abaikan */ }
    return orig.apply(this, arguments);
  };
})(resetAllData);

function rtCount(rank) { return rankTickets[rank] || 0; }

/** Kedudukan ini masih terkunci level akun (butuh tiket untuk melihat isinya)? */
function rtIsLocked(rank) {
  return !!rank && typeof isRankUnlocked === "function" && !isRankUnlocked(rank);
}

function buyRankTicket(rank) {
  const price = RANK_TICKET_PRICE[rank];
  if (!price || playerAccount.coins < price) return false;
  playerAccount.coins -= price;
  rankTickets[rank] = rtCount(rank) + 1;
  rtSave();
  updateAccountBar(); // account.js
  return true;
}

/** Pakai satu tiket (beli dulu kalau belum punya) untuk melihat kedudukan ini sekali. */
function useRankTicket(rank) {
  if (rtCount(rank) <= 0 && !buyRankTicket(rank)) return;
  rankTickets[rank] -= 1;
  if (rankTickets[rank] <= 0) delete rankTickets[rank];
  rtPeek = rank;
  rtSave();
  renderShopScreen(); // shop.js
}

// Keluar dari Toko Karakter / membukanya lagi: tiket yang dipakai sudah habis.
openShopView = (function (orig) {
  return function () {
    rtPeek = null;
    return orig.apply(this, arguments);
  };
})(openShopView);

/* ---------- Bagian "Tiket" di halaman Toko ---------- */
function renderTicketShop(parent) {
  const sec = shEl("div", "sh-section rt-section"); // shopHub.js
  const head = shEl("div", "sp-head");
  head.appendChild(shEl("h3", "sh-title", "🎫 Tiket Melihat Daftar"));
  head.appendChild(shEl("span", "sp-count", "Sekali lihat per tiket"));
  sec.appendChild(head);

  const grid = shEl("div", "rt-grid");
  Object.keys(RANK_TICKET_PRICE).forEach(function (rank) {
    const price = RANK_TICKET_PRICE[rank];
    const open = !rtIsLocked(rank);
    const card = shEl("div", "rt-card" + (open ? " is-open" : "") + (rank === "Empty Void" ? " is-void" : ""));
    card.appendChild(shEl("span", "rt-card-ico", "🎫"));
    const txt = shEl("div", "rt-card-text");
    txt.appendChild(shEl("span", "rt-card-sub", "Tiket melihat daftar"));
    txt.appendChild(shEl("span", "rt-card-name", rank));
    card.appendChild(txt);
    if (rtCount(rank) > 0) card.appendChild(shEl("span", "rt-card-own", "×" + rtCount(rank)));
    const buy = shEl("button", "shop-buy-btn rt-buy");
    if (open) {
      buy.textContent = "Sudah terbuka";
      buy.disabled = true;
    } else {
      buy.appendChild(createCoinLabel(price)); // emblems.js
      buy.disabled = playerAccount.coins < price;
      buy.addEventListener("click", function () { if (buyRankTicket(rank)) renderShopScreen(); });
    }
    card.appendChild(buy);
    grid.appendChild(card);
  });
  sec.appendChild(grid);
  parent.appendChild(sec);
}
