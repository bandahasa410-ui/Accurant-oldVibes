/* ============================================
   ACCURANT - MUSEUM2.JS
   Tampilan Museum baru (menggantikan halaman geser satu-per-satu):

     [ filter kedudukan: Semua | Milikku | Junior | Senior | ... ]   [ DETAIL ]
     [ kisi kartu karakter (potret + nama + ✓ milikmu)          ]   potret, nama, sistem · kedudukan
     [ "42 karakter · 12 milikmu"                                ]   bar HP / energi / serang / tahan / cepat
                                                                     daftar skill (biaya + keterangan)

   Data sama seperti Museum lama: semua Kesatria yang kedudukannya sudah
   terbuka di level akunmu (progression.js), sudah dimiliki atau belum.
   ============================================ */

const museumState = { filter: "all", selectedId: null, shownId: null };

function m2El(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function museumCharacters() {
  return CHARACTER_DATABASE.filter(function (c) {
    return c.elite && (typeof isCharacterVisible !== "function" || isCharacterVisible(c));
  });
}

function isOwnedChar(c) { return ownedCharacterIds.indexOf(c.id) !== -1; }

function museumFiltered(all) {
  if (museumState.filter === "all") return all;
  if (museumState.filter === "owned") return all.filter(isOwnedChar);
  return all.filter(function (c) { return c.rank === museumState.filter; });
}

function museumStatMax(all) {
  const max = { hp: 1, mana: 1, atk: 1, def: 1, spd: 1 };
  all.forEach(function (c) {
    max.hp = Math.max(max.hp, c.maxHP);
    max.mana = Math.max(max.mana, c.maxMana);
    max.atk = Math.max(max.atk, c.attack);
    max.def = Math.max(max.def, c.defense);
    max.spd = Math.max(max.spd, c.speed);
  });
  return max;
}

function museumStatRow(label, value, max, cls) {
  const row = m2El("div", "m2-stat");
  row.appendChild(m2El("span", "m2-stat-label", label));
  const track = m2El("span", "m2-stat-track");
  const fill = m2El("span", "m2-stat-fill " + cls);
  fill.style.width = Math.max(4, Math.round((value / max) * 100)) + "%";
  track.appendChild(fill);
  row.appendChild(track);
  row.appendChild(m2El("span", "m2-stat-val", String(value)));
  return row;
}

function museumDetail(c, max) {
  const box = m2El("div", "m2-detail");
  if (!c) {
    box.appendChild(m2El("p", "m2-empty", "Belum ada karakter di sini."));
    return box;
  }
  const head = m2El("div", "m2-head");
  const portrait = m2El("div", "char-portrait m2-portrait-big");
  setPortrait(portrait, c); // characters.js
  head.appendChild(portrait);
  const info = m2El("div", "m2-info");
  info.appendChild(m2El("div", "m2-name", c.name));
  info.appendChild(m2El("div", "m2-role", c.role + " · " + (c.rank || "-") + " · Elit"));
  const owned = isOwnedChar(c);
  const badge = m2El("span", "m2-badge" + (owned ? " is-owned" : ""), owned ? "✓ Milikmu" : "Belum dimiliki · " + c.price + " koin");
  info.appendChild(badge);
  head.appendChild(info);
  box.appendChild(head);

  const stats = m2El("div", "m2-stats");
  stats.appendChild(museumStatRow("HP", c.maxHP, max.hp, "is-hp"));
  stats.appendChild(museumStatRow(energyName(c), c.maxMana, max.mana, "is-mana")); // charactersExtra.js
  stats.appendChild(museumStatRow("Serang", c.attack, max.atk, "is-atk"));
  stats.appendChild(museumStatRow("Tahan", c.defense, max.def, "is-def"));
  stats.appendChild(museumStatRow("Cepat", c.speed, max.spd, "is-spd"));
  box.appendChild(stats);

  box.appendChild(m2El("div", "m2-skill-title", "SKILL"));
  const unit = createRuntimeUnit(c, "player"); // angka damage sama dengan di pertarungan
  const skills = m2El("div", "m2-skills");
  c.skills.forEach(function (s, i) {
    const row = m2El("div", "m2-skill");
    const top = m2El("div", "m2-skill-top");
    top.appendChild(m2El("span", "m2-skill-name", (i + 1) + ". " + s.name));
    top.appendChild(m2El("span", "m2-skill-cost", s.manaCost + " " + energyName(c).toLowerCase()));
    row.appendChild(top);
    let detail = s.description || "";
    let preview = "";
    try { preview = getSkillPreviewText(unit, s) || ""; } catch (e) { preview = ""; }
    const meta = getTargetLabel(s.target) + (preview ? " · " + preview : "");
    row.appendChild(m2El("div", "m2-skill-desc", detail));
    row.appendChild(m2El("div", "m2-skill-meta", meta));
    skills.appendChild(row);
  });
  box.appendChild(skills);
  return box;
}

function renderMuseumScreen() {
  const screen = document.getElementById("museum-screen");
  const hint = document.getElementById("museum-hint");
  const track = document.getElementById("museum-track");
  if (hint) hint.classList.add("hidden");
  if (track) track.classList.add("hidden");

  let root = document.getElementById("museum2");
  const prevGridScroll = root ? (root.querySelector(".m2-grid") || {}).scrollTop || 0 : 0;
  const prevDetailScroll = root ? (root.querySelector(".m2-detail") || {}).scrollTop || 0 : 0;
  if (!root) {
    root = m2El("div", "m2-root");
    root.id = "museum2";
    screen.appendChild(root);
  }
  root.innerHTML = "";

  const all = museumCharacters();
  const max = museumStatMax(all);
  const list = museumFiltered(all);
  if (!list.some(function (c) { return c.id === museumState.selectedId; })) {
    museumState.selectedId = list.length ? list[0].id : null;
  }

  /* ----- panel kiri ----- */
  const left = m2El("div", "m2-left");
  const chips = m2El("div", "m2-chips");
  const ranks = RANK_ORDER.filter(function (r) { return all.some(function (c) { return c.rank === r; }); });
  [{ key: "all", label: "Semua" }, { key: "owned", label: "Milikku" }]
    .concat(ranks.map(function (r) { return { key: r, label: r }; }))
    .forEach(function (f) {
      const b = m2El("button", "m2-chip" + (museumState.filter === f.key ? " active" : ""), f.label);
      b.type = "button";
      b.addEventListener("click", function () {
        museumState.filter = f.key;
        museumState.selectedId = null;
        renderMuseumScreen();
        const g = document.querySelector("#museum2 .m2-grid");
        if (g) g.scrollTop = 0;
      });
      chips.appendChild(b);
    });
  left.appendChild(chips);

  const grid = m2El("div", "m2-grid");
  list.forEach(function (c) {
    const card = m2El("button", "m2-card" + (c.id === museumState.selectedId ? " active" : ""));
    card.type = "button";
    const p = m2El("div", "char-portrait m2-portrait");
    setPortrait(p, c);
    card.appendChild(p);
    card.appendChild(m2El("span", "m2-card-name", c.name));
    if (isOwnedChar(c)) card.appendChild(m2El("span", "m2-check", "✓"));
    card.addEventListener("click", function () {
      museumState.selectedId = c.id;
      renderMuseumScreen();
    });
    grid.appendChild(card);
  });
  if (list.length === 0) grid.appendChild(m2El("p", "m2-empty", "Belum ada karakter untuk filter ini."));
  left.appendChild(grid);
  const ownedCount = all.filter(isOwnedChar).length;
  left.appendChild(m2El("div", "m2-foot", all.length + " karakter · " + ownedCount + " milikmu"));
  root.appendChild(left);

  /* ----- panel kanan ----- */
  const sel = list.find(function (c) { return c.id === museumState.selectedId; }) || null;
  root.appendChild(museumDetail(sel, max));

  const g = root.querySelector(".m2-grid");
  if (g) g.scrollTop = prevGridScroll;
  const d = root.querySelector(".m2-detail");
  if (d) d.scrollTop = museumState.shownId === museumState.selectedId ? prevDetailScroll : 0; // karakter lain: mulai dari atas
  museumState.shownId = museumState.selectedId;
}
