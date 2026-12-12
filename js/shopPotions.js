/* ============================================
   ACCURANT - SHOPPOTIONS.JS
   Toko Ramuan yang lebih rapi:
     - Filter bentuk : Semua / Minum / Lempar
     - Filter tahap  : Semua / I / II / III
     - Filter jenis  : Semua / Penyembuh / Regenerasi / ...
     - Centang "Yang kupunya" untuk melihat stok di tas
   Semua ramuan tampil dalam satu kisi (tanpa baris geser per tahap).

   Toko RACIK RAMUAN dihapus dari menu (ramuan Tahap II/III dan ramuan
   lempar sudah bisa dibeli jadi di sini). Bagian lain Toko tidak diubah:
   Alat Bantu, Kunci, Toko Artefak, Toko Karakter. Bagian Tiket diisi
   rankTickets.js (tiket melihat daftar kedudukan).
   ============================================ */

const potionFilter = { form: "drink", tier: 0, kind: "all", owned: false };

function spChip(label, active, onClick) {
  const b = shEl("button", "sp-chip" + (active ? " active" : ""), label); // shopHub.js
  b.type = "button";
  b.setAttribute("aria-pressed", active ? "true" : "false");
  b.addEventListener("click", onClick);
  return b;
}

function spFilterRow(label, chips) {
  const row = shEl("div", "sp-filter-row");
  row.appendChild(shEl("span", "sp-filter-label", label));
  const box = shEl("div", "sp-chips");
  chips.forEach(function (c) { box.appendChild(c); });
  row.appendChild(box);
  return row;
}

function spSet(key, value) {
  potionFilter[key] = value;
  renderShopScreen(); // shop.js
}

function spPotionList() {
  const forms = potionFilter.form === "all" ? ["drink", "splash"] : [potionFilter.form];
  const tiers = potionFilter.tier ? [potionFilter.tier] : [1, 2, 3].filter(function (t) { return t <= MAX_POTION_TIER; });
  const out = [];
  forms.forEach(function (form) {
    tiers.forEach(function (tier) {
      readyPotionsFor(form, tier).forEach(function (item) { // shopHub.js
        if (potionFilter.kind !== "all" && item.kind !== potionFilter.kind) return;
        if (potionFilter.owned && getInventoryCount(item.id) <= 0) return;
        out.push(item);
      });
    });
  });
  return out;
}

function spCard(item) {
  const card = shReadyCard(item); // shopHub.js
  card.classList.add("sp-card");
  const art = card.querySelector(".sh-card-art");
  if (art) art.appendChild(shEl("span", "sp-tier sp-tier-" + item.tier, "Tahap " + SH_ROMAN[item.tier]));
  if (item.form === "splash") card.classList.add("sp-card-splash");
  return card;
}

function renderPotionShop(parent) {
  const sec = shEl("div", "sh-section sp-section");
  const head = shEl("div", "sp-head");
  head.appendChild(shEl("h3", "sh-title", "🧪 Toko Ramuan"));
  const list = spPotionList();
  head.appendChild(shEl("span", "sp-count", list.length + " ramuan"));
  sec.appendChild(head);

  const filters = shEl("div", "sp-filters");
  const line = shEl("div", "sp-filter-line");
  line.appendChild(spFilterRow("Bentuk", [
    spChip("Semua", potionFilter.form === "all", function () { spSet("form", "all"); }),
    spChip("Minum", potionFilter.form === "drink", function () { spSet("form", "drink"); }),
    spChip("Lempar", potionFilter.form === "splash", function () { spSet("form", "splash"); })
  ]));
  const tierChips = [spChip("Semua", !potionFilter.tier, function () { spSet("tier", 0); })];
  for (let t = 1; t <= MAX_POTION_TIER; t++) {
    tierChips.push(spChip(SH_ROMAN[t], potionFilter.tier === t, (function (tt) { return function () { spSet("tier", tt); }; })(t)));
  }
  line.appendChild(spFilterRow("Tahap", tierChips));
  const ownChip = spChip("✓ Yang kupunya", potionFilter.owned, function () { spSet("owned", !potionFilter.owned); });
  ownChip.classList.add("sp-chip-own");
  line.appendChild(ownChip);
  filters.appendChild(line);
  const kindChips = [spChip("Semua", potionFilter.kind === "all", function () { spSet("kind", "all"); })];
  POTION_KIND_ORDER.forEach(function (k) {
    kindChips.push(spChip(POTION_KINDS[k].name, potionFilter.kind === k, function () { spSet("kind", k); }));
  });
  filters.appendChild(spFilterRow("Jenis", kindChips));
  sec.appendChild(filters);

  const grid = shEl("div", "sp-grid");
  if (list.length === 0) {
    grid.appendChild(shEl("p", "sp-empty", potionFilter.owned ? "Belum ada ramuan seperti ini di tasmu." : "Tidak ada ramuan untuk filter ini."));
  } else {
    list.forEach(function (item) { grid.appendChild(spCard(item)); });
  }
  sec.appendChild(grid);
  parent.appendChild(sec);
}

renderShopHub = function (list) {
  const wrap = shEl("div", "sh-wrap");

  /* ----- 1. Ramuan (dengan filter) ----- */
  renderPotionShop(wrap);

  /* ----- 2-4. Belum tersedia (tidak diubah) ----- */
  wrap.appendChild(shEl("hr", "sh-divider"));
  shLockedSection(wrap, "🛠️ Alat Bantu", 5, "");
  wrap.appendChild(shEl("hr", "sh-divider"));
  renderTicketShop(wrap); // rankTickets.js: tiket melihat daftar kedudukan
  wrap.appendChild(shEl("hr", "sh-divider"));
  shLockedSection(wrap, "🗝️ Kunci", 4, "");
  wrap.appendChild(shEl("hr", "sh-divider"));

  /* ----- 5. Tombol menu (Racik Ramuan dihapus) ----- */
  const menus = shEl("div", "sh-menus");
  [
    { view: "artifact", label: "Toko Artefak", sub: "Mantra & benda sihir", icon: "🗡️" },
    { view: "character", label: "Toko Karakter", sub: "Rekrut karakter baru", icon: "" }
  ].forEach(function (m) {
    const btn = shEl("button", "sh-menu-btn");
    if (m.icon) btn.appendChild(shEl("span", "sh-menu-icon", m.icon));
    const txt = shEl("span", "sh-menu-text");
    txt.appendChild(shEl("span", "sh-menu-label", m.label));
    txt.appendChild(shEl("span", "sh-menu-sub", m.sub));
    btn.appendChild(txt);
    btn.appendChild(shEl("span", "sh-menu-go", "›"));
    btn.addEventListener("click", function () { openShopView(m.view); });
    menus.appendChild(btn);
  });
  wrap.appendChild(menus);
  list.appendChild(wrap);
};

/* Jaga-jaga: kalau ada yang masih membuka layar racik, kembalikan ke menu Toko. */
openShopView = (function (orig) {
  return function (view) {
    return orig(view === "craft" ? "hub" : view);
  };
})(openShopView);
