/* ============================================
   ACCURANT - DICE.JS
   Mode MAIN DADU (dari layar Arena):
     1. Pilih TEPAT 4 karakter.
     2. Langsung masuk arena melawan 4 lawan setara (aturan Roulette Normal).
     3. Giliranmu: ketuk karakter, lalu tekan "Lempar Dadu".
        Angka dadu 1-6 = nomor skill yang dipakai (dadu 3 = skill ke-3).
        Kalau skill itu belum bisa dipakai (energi kurang, Blind, sudah dipakai),
        dadu turun ke skill terdekat yang bisa. Skill yang perlu target:
        ketuk targetnya (tidak bisa dibatalkan setelah dadu dilempar).
     4. Musuh juga melempar dadu, dengan aturan yang sama.

   Tampilan: setiap karakter di arena dadu memakai gambar stikman dari
   assets/stickmen/stick-1..8.png, dibagi ACAK setiap kali arena dimulai
   (termasuk saat "Ulang"). Tampilan Main Mandiri tetap orang lidi lama.
   ============================================ */

const DICE_TEAM_SIZE = 4;
const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const STICKMAN_ART = [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return "assets/stickmen/stick-" + n + ".png"; });

let diceBattle = false; // true selama pertarungan Main Dadu berjalan
let diceRoll = null;    // { unitId, n, skill } setelah pemain melempar dadu untuk karakter itu
let diceRolling = false;
let diceLocked = false; // dadu sudah dilempar untuk aksi ini: tidak bisa batal / ganti karakter

function enterDiceSelection() {
  arenaMode = "dice";
  arenaRewardInfo = null;
  currentDifficulty = null;
  freeBattleEnemyTeam = null;
  hideAllScreens();
  document.getElementById("selection-screen").classList.remove("hidden");
  resetSelectionScreen(); // dibungkus arenaModes.js
}

/* ---------- gambar stikman acak ---------- */

window.diceFigureSvg = function (unit) {
  return '<svg viewBox="0 0 64 92" class="fh-svg fh-dice" aria-hidden="true">' +
    '<ellipse cx="32" cy="88" rx="17" ry="3.6" class="f-shadow"/>' +
    '<image href="' + unit.diceArt + '" x="0" y="0" width="64" height="88" preserveAspectRatio="xMidYMax meet"/>' +
    '</svg>';
};

initBattle = (function (orig) {
  return function () {
    diceBattle = arenaMode === "dice";
    diceRoll = null;
    diceRolling = false;
    diceLocked = false;
    const r = orig.apply(this, arguments);
    if (diceBattle) {
      const art = shuffled(STICKMAN_ART); // arena.js
      allUnits.forEach(function (u, i) { u.diceArt = art[i % art.length]; });
      logMessage("🎲 Main Dadu: ketuk karakter, lalu lempar dadu. Angka dadu = nomor skill.");
      renderArena();
    }
    return r;
  };
})(initBattle);

/* ---------- memilih skill dari angka dadu ---------- */

function diceSkillUsable(unit, skill) {
  return !unitSkillBlocked(unit, skill) && getValidTargets(unit, skill).length > 0; // mechanics.js / battle.js
}

/** Skill untuk angka n. Mana/energi skill itu kurang = giliran HANGUS (burned).
 *  Kalau terhalang hal lain (tidak ada target, disegel, dll), turun ke skill
 *  terdekat di bawahnya, lalu di atasnya. */
function diceResolveSkill(unit, n) {
  const skills = unit.skills;
  if (!skills || skills.length === 0) return null;
  const start = (n - 1) % skills.length;
  const want = skills[start];
  if (diceSkillUsable(unit, want)) return { skill: want, fallback: false };
  if (want.manaCost > unit.currentMana) return { skill: null, burned: true, wanted: want };
  for (let i = start - 1; i >= 0; i--) if (diceSkillUsable(unit, skills[i])) return { skill: skills[i], fallback: true, wanted: want };
  for (let i = start + 1; i < skills.length; i++) if (diceSkillUsable(unit, skills[i])) return { skill: skills[i], fallback: true, wanted: want };
  return { skill: null, fallback: true, wanted: want };
}

function diceRollLog(unit, n, res) {
  let t = "🎲 " + unit.name + " melempar dadu: " + n;
  if (res.burned) return t + " → " + res.wanted.name + ", tapi " + unitEnergyName(unit) + " tidak cukup. Giliran hangus!";
  if (!res.skill) return t + ". Tidak ada skill yang bisa dipakai, giliran hangus.";
  if (res.fallback) t += " (" + res.wanted.name + " belum bisa) → turun ke " + res.skill.name;
  else t += " → " + res.skill.name;
  return t + ".";
}

/* ---------- panel dadu (menggantikan panel skill) ---------- */

function renderDicePanel(unit) {
  if (typeof hideItemPanel === "function") hideItemPanel(true);
  const panel = document.getElementById("skill-panel");
  const title = document.getElementById("skill-panel-title");
  const list = document.getElementById("skill-list");
  const cancel = document.getElementById("skill-cancel-btn");
  const rolled = !!(diceRoll && diceRoll.unitId === unit.id);

  title.textContent = rolled
    ? "🎲 " + unit.name + " dapat " + diceRoll.n + " · " + diceRoll.skill.name +
      (diceRoll.burned ? " · " + unitEnergyName(unit) + " kurang, HANGUS!" : pendingSkill ? " · ketuk target" : "")
    : (bonusUnitId === unit.id ? "⚡ Giliran ekstra " : "Giliran ") + unit.name + " · lempar dadu";
  list.innerHTML = "";
  list.classList.add("dice-list");

  const rows = document.createElement("div");
  rows.className = "dice-rows";
  unit.skills.slice(0, 6).forEach(function (skill, i) {
    const row = document.createElement("div");
    row.className = "dice-row";
    if (!diceSkillUsable(unit, skill)) row.classList.add("is-blocked");
    if (rolled && diceRoll.skill.id === skill.id) row.classList.add(diceRoll.burned ? "is-burned" : "is-picked");
    row.innerHTML = "<span class='dice-row-face'>" + DICE_FACES[i] + "</span>" +
      "<span class='dice-row-name'>" + skill.name + "</span>" +
      "<span class='dice-row-cost'>" + skill.manaCost + " " + unitEnergyName(unit) + "</span>";
    rows.appendChild(row);
  });
  list.appendChild(rows);

  const side = document.createElement("div");
  side.className = "dice-side";
  const cube = document.createElement("div");
  cube.className = "dice-cube-big" + (rolled ? " is-done" : "");
  cube.id = "dice-cube-big";
  cube.textContent = rolled ? DICE_FACES[diceRoll.n - 1] : "🎲";
  side.appendChild(cube);
  if (!rolled) {
    const btn = document.createElement("button");
    btn.className = "dice-roll-btn";
    btn.textContent = "Lempar Dadu";
    btn.disabled = diceRolling;
    btn.addEventListener("click", function () { rollDiceFor(unit); });
    side.appendChild(btn);
    side.appendChild(Object.assign(document.createElement("p"), {
      className: "dice-side-note", textContent: "Energi skill kurang = giliran hangus."
    }));
  } else {
    side.appendChild(Object.assign(document.createElement("p"), {
      className: "dice-side-note",
      textContent: diceRoll.burned ? "Giliran hangus." : pendingSkill ? "Ketuk target yang menyala." : "Skill dijalankan..."
    }));
  }
  list.appendChild(side);

  if (cancel) cancel.classList.toggle("hidden", diceLocked);
  panel.classList.remove("targeting");
  panel.classList.add("dice-panel");
  panel.classList.remove("hidden");
  document.body.classList.add("skill-panel-open");
}

function rollDiceFor(unit) {
  if (diceRolling || !pendingActor || pendingActor.id !== unit.id || battleEnded) return;
  diceRolling = true;
  diceLocked = true;
  const cube = document.getElementById("dice-cube-big");
  const btn = document.querySelector(".dice-roll-btn");
  const cancel = document.getElementById("skill-cancel-btn");
  if (btn) btn.disabled = true;
  if (cancel) cancel.classList.add("hidden");
  if (cube) cube.classList.add("is-rolling");

  const n = 1 + Math.floor(Math.random() * 6);
  let ticks = 0;
  const spin = setInterval(function () {
    ticks++;
    if (cube) cube.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
    if (ticks >= 9) {
      clearInterval(spin);
      if (cube) { cube.textContent = DICE_FACES[n - 1]; cube.classList.remove("is-rolling"); cube.classList.add("is-done"); }
      setTimeout(function () { applyDiceResult(unit, n); }, 380);
    }
  }, 75);
}

function applyDiceResult(unit, n) {
  diceRolling = false;
  if (battleEnded || !pendingActor || pendingActor.id !== unit.id) return;
  const res = diceResolveSkill(unit, n);
  logMessage(diceRollLog(unit, n, res));

  if (res.burned) {
    // Energi skill hasil dadu kurang: giliran hangus. Tampilkan sebentar dulu.
    diceRoll = { unitId: unit.id, n: n, skill: res.wanted, burned: true };
    pendingSkill = null;
    renderDicePanel(unit);
    setTimeout(function () {
      if (battleEnded || !pendingActor || pendingActor.id !== unit.id) return;
      // Pengguna Artifact tidak pulih sendiri: Charge mulai diisi ulang supaya tidak buntu.
      if (typeof canOfferRecharge === "function" && canOfferRecharge(unit)) startCharging(unit);
      diceRoll = null;
      finishPlayerAction(unit, true);
    }, 1100);
    return;
  }

  if (!res.skill) {
    if (typeof canOfferRecharge === "function" && canOfferRecharge(unit)) {
      startCharging(unit); // Artifact kehabisan Charge: isi ulang otomatis, tidak memakan giliran
      logMessage("🔋 " + unit.name + " mengisi ulang Charge. Pilih karakter lain.");
      diceRoll = null;
      diceLocked = false;
      pendingActor = null;
      pendingSkill = null;
      hideSkillPanel();
      renderArena();
      return;
    }
    diceRoll = null;
    finishPlayerAction(unit, true);
    return;
  }

  diceRoll = { unitId: unit.id, n: n, skill: res.skill };
  pendingSkill = res.skill;
  if (skillNeedsManualTarget(res.skill)) {
    renderArena();
    renderDicePanel(unit);
  } else {
    pendingSkill = null; // skill tanpa pilih target: jalan sendiri, ketukan diabaikan sementara
    renderDicePanel(unit);
    setTimeout(function () {
      if (battleEnded || !pendingActor || pendingActor.id !== unit.id) return;
      executeSkill(unit, res.skill, getValidTargets(unit, res.skill));
    }, 450);
  }
}

showSkillPanel = (function (orig) {
  return function (unit) {
    if (!diceBattle) {
      const panel = document.getElementById("skill-panel");
      panel.classList.remove("dice-panel");
      document.getElementById("skill-list").classList.remove("dice-list");
      const cancel = document.getElementById("skill-cancel-btn");
      if (cancel) cancel.classList.remove("hidden");
      return orig.apply(this, arguments);
    }
    renderDicePanel(unit);
  };
})(showSkillPanel);

onCancelActorSelection = (function (orig) {
  return function () {
    if (diceBattle && diceLocked) {
      logMessage("Dadu sudah dilempar. Ketuk target yang menyala.");
      return;
    }
    return orig.apply(this, arguments);
  };
})(onCancelActorSelection);

finishPlayerAction = (function (orig) {
  return function () {
    diceRoll = null;
    diceRolling = false;
    diceLocked = false;
    return orig.apply(this, arguments);
  };
})(finishPlayerAction);

/* Selama dadu berputar / skill tanpa target berjalan, ketukan karakter diabaikan.
   Saat menunggu target, hanya ketukan ke target yang diteruskan. */
onUnitSlotClick = (function (orig) {
  return function () {
    if (diceBattle && diceLocked && !pendingSkill) return;
    return orig.apply(this, arguments);
  };
})(onUnitSlotClick);

// Tombol "Batal" dipasang battle.js dengan referensi fungsi lama; arahkan lewat pembungkus di atas.
(function () {
  const cancel = document.getElementById("skill-cancel-btn");
  if (!cancel) return;
  cancel.addEventListener("click", function (e) {
    if (diceBattle && diceLocked) {
      e.stopImmediatePropagation();
      onCancelActorSelection();
    }
  }, true);
})();

/* ---------- musuh juga melempar dadu ---------- */

decideEnemyAction = (function (orig) {
  return function (actor) {
    if (!diceBattle) return orig.apply(this, arguments);
    const n = 1 + Math.floor(Math.random() * 6);
    const res = diceResolveSkill(actor, n);
    if (typeof showDiceRoll === "function") showDiceRoll(n); // mechanics.js: dadu di tengah layar
    logMessage(diceRollLog(actor, n, res));
    if (res.burned && typeof canOfferRecharge === "function" && canOfferRecharge(actor)) startCharging(actor);
    if (!res.skill) return null;
    const valid = getValidTargets(actor, res.skill);
    const targets = skillNeedsManualTarget(res.skill) ? [valid[Math.floor(Math.random() * valid.length)]] : valid;
    return { skill: res.skill, targets: targets };
  };
})(decideEnemyAction);
