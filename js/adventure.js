/* ============================================
   ACCURANT - ADVENTURE.JS
   Mode BERPETUALANG: 30 stage berurutan, ditampilkan sebagai roda stage
   MENDATAR (versi landscape dari layar Perjalanan lama).

     Bab I   (1-10)  Sarang Monster  : goblin, kelelawar, serigala, orc; bos Naga Bara.
                                       Kesulitan Easy -> Normal.
     Bab II  (11-20) Jalur Petualang : karakter petualang (Kesatria Junior) campur monster.
                                       Kesulitan Normal -> Hard.
     Bab III (21-30) Negeri Iblis    : iblis kentang; bos Raja Iblis.
                                       Kesulitan Hard -> Extreme.

   Kekuatan musuh tiap stage TETAP (pengali `mult` di bawah), tidak ikut naik
   dengan level akun seperti di Arena. Stage berikutnya terbuka setelah stage
   sebelumnya dimenangkan. Bonus hadiah hanya saat pertama kali menang.

   Progres disimpan di data game (storage.js, field "adventure") dan di
   localStorage terpisah sebagai cadangan.
   ============================================ */

const ADV_KEY = "accurant_adventure_v1";

const ADV_CHAPTERS = [
  { id: 1, name: "Sarang Monster", from: 1, to: 10, color: "#6bc98f" },
  { id: 2, name: "Jalur Petualang", from: 11, to: 20, color: "#e0a04a" },
  { id: 3, name: "Negeri Iblis", from: 21, to: 30, color: "#d65a5a" }
];

/* Lawan petualang (Kesatria Junior) untuk Bab II, tetap per stage. */
const ADV_HEROES = [
  "char_oleander", "char_sam", "char_eric", "char_rey", "char_angel", "char_mala", "char_jeff", "char_steven",
  "char_quinn", "char_eugeo", "char_peter", "char_gloo", "char_leon", "char_raser", "char_shelly", "char_lucario",
  "char_vincent", "char_alexandru", "char_vloryn", "char_nicolay"
];

/* enemies: "goblin" dkk = monster; "hero:N" = petualang ke-N dari ADV_HEROES. */
const ADVENTURE_STAGES = [
  // ----- Bab I: Sarang Monster -----
  { name: "Pinggir Hutan", desc: "Dua goblin iseng menghadang jalan.", enemies: ["goblin", "goblin"], diff: "easy", mult: 0.55 },
  { name: "Jalan Setapak", desc: "Goblin membawa teman bersayap.", enemies: ["goblin", "goblin", "bat"], diff: "easy", mult: 0.6 },
  { name: "Mulut Gua", desc: "Kawanan kelelawar keluar dari kegelapan.", enemies: ["bat", "bat", "bat"], diff: "easy", mult: 0.65 },
  { name: "Lolongan Malam", desc: "Serigala memimpin gerombolan goblin.", enemies: ["wolf", "goblin", "goblin"], diff: "easy", mult: 0.7 },
  { name: "Kawanan Serigala", desc: "Tiga serigala berburu bersama.", enemies: ["wolf", "wolf", "wolf"], diff: "normal", mult: 0.75 },
  { name: "Kemah Orc", desc: "Orc pertama dan pengikut goblinnya.", enemies: ["orc", "goblin", "goblin"], diff: "normal", mult: 0.8 },
  { name: "Lembah Gelap", desc: "Orc dijaga kelelawar dari atas.", enemies: ["orc", "bat", "bat"], diff: "normal", mult: 0.85 },
  { name: "Benteng Kayu", desc: "Orc dan serigala menjaga benteng.", enemies: ["orc", "wolf", "wolf"], diff: "normal", mult: 0.9 },
  { name: "Gerbang Sarang", desc: "Pasukan terkuat sebelum sarang naga.", enemies: ["orc", "wolf", "wolf", "goblin"], diff: "normal", mult: 0.9 },
  { name: "Sarang Naga Bara", desc: "BOS: Naga Bara dan kelelawar penjaganya.", enemies: ["dragon", "bat"], diff: "normal", mult: 0.9, boss: true },
  // ----- Bab II: Jalur Petualang -----
  { name: "Pertemuan Pertama", desc: "Seorang petualang menantang bersama goblin bayarannya.", enemies: ["hero:0", "goblin", "goblin"], diff: "normal", mult: 0.85 },
  { name: "Kedai Persimpangan", desc: "Dua petualang dan kelelawar peliharaan.", enemies: ["hero:1", "hero:2", "bat"], diff: "normal", mult: 0.88 },
  { name: "Pemburu Serigala", desc: "Petualang yang menjinakkan serigala.", enemies: ["hero:3", "hero:4", "wolf", "wolf"], diff: "normal", mult: 0.92 },
  { name: "Pengawal Orc", desc: "Dua petualang menyewa orc sebagai tameng.", enemies: ["hero:5", "hero:6", "orc"], diff: "normal", mult: 0.95 },
  { name: "Regu Pemburu", desc: "Tiga petualang dan serigala pelacak.", enemies: ["hero:7", "hero:8", "hero:9", "wolf"], diff: "hard", mult: 0.98 },
  { name: "Jembatan Tua", desc: "Petualang menjaga jembatan bersama orc dan goblin.", enemies: ["hero:10", "hero:11", "orc", "goblin"], diff: "hard", mult: 1.02 },
  { name: "Guild Bayangan", desc: "Tiga anggota guild dan orc pengawal.", enemies: ["hero:12", "hero:13", "hero:14", "orc"], diff: "hard", mult: 1.05 },
  { name: "Arena Liar", desc: "Petualang mengadu dua orc.", enemies: ["hero:15", "hero:16", "orc", "orc"], diff: "hard", mult: 1.08 },
  { name: "Pos Perbatasan", desc: "Penjaga perbatasan dan serigala patroli.", enemies: ["hero:17", "hero:18", "hero:19", "wolf"], diff: "hard", mult: 1.12 },
  { name: "Ketua Para Petualang", desc: "Tiga petualang terkuat menguji tekadmu.", enemies: ["hero:15", "hero:13", "hero:18"], diff: "hard", mult: 1.1, boss: true },
  // ----- Bab III: Negeri Iblis -----
  { name: "Retakan Neraka", desc: "Iblis kentang pertama merangkak keluar.", enemies: ["imp", "imp", "imp"], diff: "hard", mult: 1.5 },
  { name: "Padang Belerang", desc: "Iblis kentang dan si penyulut api.", enemies: ["imp", "imp", "impFire"], diff: "hard", mult: 1.6 },
  { name: "Desa Terbakar", desc: "Api, cakar, dan kutukan dukun.", enemies: ["imp", "impFire", "impShaman"], diff: "hard", mult: 1.7 },
  { name: "Sungai Lahar", desc: "Dua penyulut dilindungi dukun.", enemies: ["impFire", "impFire", "impShaman"], diff: "hard", mult: 1.8 },
  { name: "Benteng Tulang", desc: "Pasukan iblis kentang lengkap.", enemies: ["imp", "imp", "impFire", "impShaman"], diff: "extreme", mult: 1.9 },
  { name: "Altar Kutukan", desc: "Dua dukun saling menyembuhkan.", enemies: ["impFire", "impFire", "impShaman", "impShaman"], diff: "extreme", mult: 2.0 },
  { name: "Lorong Api", desc: "Serbuan iblis tanpa henti.", enemies: ["imp", "imp", "impFire", "impFire"], diff: "extreme", mult: 2.1 },
  { name: "Gerbang Istana", desc: "Penjaga gerbang istana Raja Iblis.", enemies: ["impFire", "impFire", "impShaman", "imp"], diff: "extreme", mult: 2.2 },
  { name: "Aula Takhta", desc: "Pengawal pribadi Raja Iblis.", enemies: ["impFire", "impFire", "impShaman", "impShaman"], diff: "extreme", mult: 2.3 },
  { name: "Takhta Raja Iblis", desc: "BOS TERAKHIR: Raja Iblis bersama dukun dan penyulut apinya.", enemies: ["demonKing", "impShaman", "impFire"], diff: "extreme", mult: 1.85, boss: true }
];
ADVENTURE_STAGES.forEach(function (s, i) {
  s.no = i + 1;
  s.rewardCoins = 60 + 25 * s.no + (s.boss ? 150 + 10 * s.no : 0);
  s.rewardExp = 30 + 12 * s.no + (s.boss ? 60 : 0);
});

let advCleared = 0;          // jumlah stage yang sudah tamat (stage 1..advCleared selesai)
let advActiveStage = null;   // stage yang sedang dimainkan (objek dari ADVENTURE_STAGES)
let advFocus = 0;            // index stage di tengah roda
let advSuppressTapUntil = 0;

/* ---------- data musuh ---------- */

function advEnemyTeam(stage) {
  return stage.enemies.map(function (e) {
    if (e.indexOf("hero:") === 0) {
      const id = ADV_HEROES[Number(e.slice(5)) % ADV_HEROES.length];
      return scaledCharacter(id, stage.mult) || makeMonster("goblin", stage.mult);
    }
    return makeMonster(e, stage.mult);
  }).filter(Boolean);
}

function advEnemyPreview(stage) {
  return stage.enemies.map(function (e) {
    if (e.indexOf("hero:") === 0) {
      const id = ADV_HEROES[Number(e.slice(5)) % ADV_HEROES.length];
      const c = CHARACTER_DATABASE.find(function (x) { return x.id === id; });
      return { name: c ? c.name : "Petualang", icon: c ? c.icon : "🧝", hero: true };
    }
    const d = MONSTER_DEFS[e];
    return { name: d.name, icon: d.icon, boss: !!d.boss };
  });
}

function advChapterOf(stage) {
  return ADV_CHAPTERS.find(function (c) { return stage.no >= c.from && stage.no <= c.to; });
}

function advIsUnlocked(index) { return index <= advCleared; }
function advIsCleared(index) { return index < advCleared; }

/* ---------- simpan / muat ---------- */

function advSave() {
  try { localStorage.setItem(ADV_KEY, String(advCleared)); } catch (e) { /* abaikan */ }
  if (typeof saveGame === "function") saveGame();
}

function advApplyLoaded(n) {
  const v = Math.max(0, Math.min(ADVENTURE_STAGES.length, Math.floor(Number(n) || 0)));
  if (v > advCleared) advCleared = v;
}

(function advLoad() {
  try { advApplyLoaded(localStorage.getItem(ADV_KEY)); } catch (e) { /* abaikan */ }
  try {
    const raw = localStorage.getItem(SAVE_KEY); // storage.js
    if (raw) advApplyLoaded(JSON.parse(raw).adventure);
  } catch (e) { /* abaikan */ }
})();

buildSaveData = (function (orig) { // storage.js: progres ikut kode cadangan
  return function () {
    const d = orig.apply(this, arguments);
    d.adventure = advCleared;
    return d;
  };
})(buildSaveData);

applySaveData = (function (orig) { // storage.js: memuat dari kode cadangan
  return function (data) {
    const r = orig.apply(this, arguments);
    if (r && r.ok) {
      advCleared = 0;
      advApplyLoaded(data && data.adventure);
      try { localStorage.setItem(ADV_KEY, String(advCleared)); } catch (e) { /* abaikan */ }
    }
    return r;
  };
})(applySaveData);

resetAllData = (function (orig) { // storage.js
  return function () {
    advCleared = 0;
    try { localStorage.removeItem(ADV_KEY); } catch (e) { /* abaikan */ }
    return orig.apply(this, arguments);
  };
})(resetAllData);

/* ---------- layar ---------- */

function goToAdventureScreen(focusIndex) {
  arenaMode = null;
  arenaRewardInfo = null;
  currentDifficulty = null;
  freeBattleEnemyTeam = null;
  advActiveStage = null;
  hideAllScreens(); // main.js
  document.getElementById("adventure-screen").classList.remove("hidden");
  updateAccountBar();
  renderAdventureScreen(typeof focusIndex === "number" ? focusIndex : Math.min(advCleared, ADVENTURE_STAGES.length - 1));
}

function advDiffLabel(key) {
  const cfg = DIFFICULTY_LEVELS[key];
  return cfg ? cfg.label : key;
}

function advEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function createAdventureCard(stage, index) {
  const unlocked = advIsUnlocked(index);
  const cleared = advIsCleared(index);
  const ch = advChapterOf(stage);
  const card = advEl("div", "adv-card" + (unlocked ? "" : " locked") + (cleared ? " completed" : "") + (stage.boss ? " boss" : ""));
  card.style.setProperty("--chap", ch.color);

  const top = advEl("div", "adv-card-top");
  top.appendChild(advEl("span", "adv-card-no", "Stage " + stage.no));
  top.appendChild(advEl("span", "adv-diff adv-diff-" + stage.diff, advDiffLabel(stage.diff)));
  card.appendChild(top);

  card.appendChild(advEl("div", "adv-card-title", (stage.boss ? "★ " : "") + stage.name));
  card.appendChild(advEl("div", "adv-card-desc", stage.desc));

  const foes = advEl("div", "adv-foes");
  advEnemyPreview(stage).forEach(function (f) {
    const chip = advEl("span", "adv-foe" + (f.boss ? " is-boss" : "") + (f.hero ? " is-hero" : ""));
    chip.appendChild(advEl("span", "adv-foe-ic", f.icon));
    chip.appendChild(advEl("span", "adv-foe-name", f.name));
    foes.appendChild(chip);
  });
  card.appendChild(foes);

  const foot = advEl("div", "adv-card-foot");
  let status;
  if (!unlocked) status = "🔒 Terkunci";
  else if (cleared) status = "✓ Selesai · bisa diulang";
  else status = "Bonus pertama: +" + stage.rewardCoins + " koin · +" + stage.rewardExp + " EXP";
  foot.appendChild(advEl("span", "adv-card-status", status));
  const go = advEl("button", "adv-go", unlocked ? (cleared ? "Ulangi" : "Mulai") : "Terkunci");
  go.disabled = !unlocked;
  go.addEventListener("click", function (e) {
    e.stopPropagation();
    if (Date.now() < advSuppressTapUntil) return;
    if (index !== advFocus) { advFocus = index; updateAdventureWheel(); return; }
    startAdventureStage(index);
  });
  foot.appendChild(go);
  card.appendChild(foot);

  card.addEventListener("click", function () {
    if (Date.now() < advSuppressTapUntil) return;
    if (index !== advFocus) { advFocus = index; updateAdventureWheel(); return; }
    if (!unlocked) {
      card.classList.add("deny");
      setTimeout(function () { card.classList.remove("deny"); }, 450);
    }
  });
  return card;
}

/* Posisi & ukuran kartu menurut jaraknya dari tengah (0 = tengah). */
const ADV_SLOT_X = [0, 64, 108, 140];        // persen lebar kartu
const ADV_SLOT_SCALE = [1, 0.78, 0.6, 0.48];
const ADV_SLOT_OPACITY = [1, 0.75, 0.35, 0];

function updateAdventureWheel() {
  const wheel = document.getElementById("adv-wheel");
  if (!wheel) return;
  const last = ADV_SLOT_X.length - 1;
  Array.prototype.forEach.call(wheel.querySelectorAll(".adv-card"), function (card, i) {
    const off = i - advFocus;
    const a = Math.min(Math.abs(off), last);
    const sign = off < 0 ? -1 : 1;
    const locked = card.classList.contains("locked");
    card.style.transform = "translate(calc(-50% + " + (sign * ADV_SLOT_X[a]) + "%), -50%) scale(" + ADV_SLOT_SCALE[a] + ")";
    card.style.opacity = String(ADV_SLOT_OPACITY[a] * (locked && a > 0 ? 0.7 : 1));
    card.style.zIndex = String(10 - a);
    card.style.pointerEvents = Math.abs(off) > 2 ? "none" : "auto";
    card.classList.toggle("focus", off === 0);
  });

  const stage = ADVENTURE_STAGES[advFocus];
  const ch = advChapterOf(stage);
  const counter = document.getElementById("adv-counter");
  if (counter) counter.textContent = "Bab " + ["I", "II", "III"][ch.id - 1] + " · Stage " + stage.no + " / " + ADVENTURE_STAGES.length + " · " + advCleared + " stage selesai";

  document.querySelectorAll(".adv-chap").forEach(function (b) {
    b.classList.toggle("active", Number(b.dataset.chap) === ch.id);
  });
  const prev = wheel.querySelector(".adv-arrow-prev");
  const next = wheel.querySelector(".adv-arrow-next");
  if (prev) prev.disabled = advFocus <= 0;
  if (next) next.disabled = advFocus >= ADVENTURE_STAGES.length - 1;
}

function moveAdventureFocus(step) {
  const n = Math.max(0, Math.min(ADVENTURE_STAGES.length - 1, advFocus + step));
  if (n === advFocus) return;
  advFocus = n;
  updateAdventureWheel();
}

function bindAdventureGestures(wheel) {
  if (wheel.dataset.bound === "1") return;
  wheel.dataset.bound = "1";
  let startX = null;
  let wheelLockUntil = 0;
  wheel.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest(".adv-arrow")) return;
    startX = e.clientX;
  });
  wheel.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) >= 24) {
      const steps = Math.max(1, Math.min(3, Math.round(Math.abs(dx) / 90)));
      moveAdventureFocus(dx < 0 ? steps : -steps); // geser ke kiri = stage berikutnya
      advSuppressTapUntil = Date.now() + 300;
    }
  });
  wheel.addEventListener("pointercancel", function () { startX = null; });
  wheel.addEventListener("wheel", function (e) {
    e.preventDefault();
    if (Date.now() < wheelLockUntil) return;
    wheelLockUntil = Date.now() + 220;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    moveAdventureFocus(d > 0 ? 1 : -1);
  }, { passive: false });
}

function renderAdventureScreen(focusIndex) {
  const chaps = document.getElementById("adv-chapters");
  chaps.innerHTML = "";
  ADV_CHAPTERS.forEach(function (c) {
    const done = Math.max(0, Math.min(10, advCleared - (c.from - 1)));
    const b = advEl("button", "adv-chap");
    b.dataset.chap = String(c.id);
    b.style.setProperty("--chap", c.color);
    b.appendChild(advEl("span", "adv-chap-name", "Bab " + ["I", "II", "III"][c.id - 1] + " · " + c.name));
    b.appendChild(advEl("span", "adv-chap-prog", done + "/10"));
    const locked = advCleared < c.from - 1;
    if (locked) b.classList.add("locked");
    b.addEventListener("click", function () {
      advFocus = Math.max(c.from - 1, Math.min(c.to - 1, advCleared));
      if (advFocus < c.from - 1 || advFocus > c.to - 1) advFocus = c.from - 1;
      updateAdventureWheel();
    });
    chaps.appendChild(b);
  });

  const wheel = document.getElementById("adv-wheel");
  wheel.innerHTML = "";
  wheel.classList.add("no-anim");
  ADVENTURE_STAGES.forEach(function (s, i) { wheel.appendChild(createAdventureCard(s, i)); });

  const prev = advEl("button", "adv-arrow adv-arrow-prev", "‹");
  prev.setAttribute("aria-label", "Stage sebelumnya");
  prev.addEventListener("click", function () { moveAdventureFocus(-1); });
  const next = advEl("button", "adv-arrow adv-arrow-next", "›");
  next.setAttribute("aria-label", "Stage berikutnya");
  next.addEventListener("click", function () { moveAdventureFocus(1); });
  wheel.appendChild(prev);
  wheel.appendChild(next);
  bindAdventureGestures(wheel);

  advFocus = Math.max(0, Math.min(ADVENTURE_STAGES.length - 1, focusIndex || 0));
  updateAdventureWheel();
  requestAnimationFrame(function () { requestAnimationFrame(function () { wheel.classList.remove("no-anim"); }); });
}

/* ---------- memulai stage ---------- */

/** Dari kartu stage: buka layar pilih tim (1-4 karakter). */
function startAdventureStage(index) {
  if (!advIsUnlocked(index)) return;
  if (getAvailableCharacters().length === 0) {
    if (typeof needsStarterPick === "function" && needsStarterPick()) {
      showStarterPick(function () { startAdventureStage(index); }); // uiPatches.js
    }
    return;
  }
  advActiveStage = ADVENTURE_STAGES[index];
  arenaMode = "adventure";
  currentDifficulty = advActiveStage.diff;
  freeBattleEnemyTeam = advEnemyTeam(advActiveStage);
  hideAllScreens();
  document.getElementById("selection-screen").classList.remove("hidden");
  resetSelectionScreen(); // selection.js (dibungkus arenaModes.js: langsung ke pilih tim)
}

/** Info hadiah pertarungan petualangan (dipakai computeArenaRewardInfo di arenaModes.js). */
function adventureRewardInfo() {
  const s = advActiveStage;
  if (!s) return { mult: 1, modeLabel: "Berpetualang", note: "" };
  const mult = Math.round((0.55 + 0.04 * s.no) * 100) / 100;
  return {
    mult: mult,
    modeLabel: "Berpetualang · Stage " + s.no + " · " + advDiffLabel(s.diff),
    note: s.name + ". Kekuatan musuh tetap, tidak ikut level akunmu."
  };
}

/** Dipanggil saat pertarungan petualangan selesai (arenaModes.js). */
function onAdventureBattleEnd(won) {
  const s = advActiveStage;
  if (!s) return;
  const stats = document.getElementById("result-stats");
  const idx = s.no - 1;
  if (won) {
    if (idx === advCleared) {
      advCleared = Math.min(ADVENTURE_STAGES.length, advCleared + 1);
      const up = addAccountRewards(s.rewardCoins, s.rewardExp); // account.js
      advSave();
      let html = "<p class='result-journey-note'>🏁 Stage " + s.no + " selesai! Bonus pertama kali +" + s.rewardCoins + " Koin & +" + s.rewardExp + " EXP.</p>";
      if (up) html += "<p class='result-levelup'>Level Akun naik jadi " + playerAccount.level + "!</p>";
      if (s.no === ADVENTURE_STAGES.length) html += "<p class='result-perfect'>👑 Raja Iblis tumbang. Petualanganmu tamat!</p>";
      else if (s.boss) html += "<p class='result-perfect'>★ Bos dikalahkan! Bab berikutnya terbuka.</p>";
      stats.insertAdjacentHTML("beforeend", html);
      updateAccountBar();
    } else {
      stats.insertAdjacentHTML("beforeend", "<p class='result-journey-note'>Stage ini sudah pernah selesai, tidak ada bonus tambahan.</p>");
    }
  } else {
    stats.insertAdjacentHTML("beforeend", "<p class='result-journey-note'>Stage belum selesai. Coba susun tim lain atau bawa ramuan.</p>");
  }
}

/** Stage sesudah yang barusan dimainkan, kalau sudah terbuka. */
function adventureNextIndex() {
  if (!advActiveStage) return -1;
  const n = advActiveStage.no; // index stage berikutnya = no
  return n < ADVENTURE_STAGES.length && advIsUnlocked(n) ? n : -1;
}

document.getElementById("adventure-back-btn").addEventListener("click", function () { goToHomeScreen(); });
