/* ============================================
   ACCURANT - ARENAMODES.JS
   Alur menu baru:

     Beranda ── Berpetualang ── roda stage (adventure.js) ── pilih tim ── arena
             └─ Arena ──┬─ Main Mandiri ── Roulette / Roster (tampilan lama)
                        └─ Main Dadu ──── pilih 4 karakter ── arena dadu (dice.js)

   Main Mandiri: pilihan kesulitan DIHAPUS. Sistem memilih sendiri Normal
   atau Hard (diacak tiap kali masuk layar pilih tim), sisanya sama.

   File ini membungkus fungsi layar pilih tim (selection.js) supaya satu
   layar itu dipakai empat mode: roulette, roster, adventure, dice.
   ============================================ */

const SOLO_DIFFICULTIES = ["normal", "hard"];
ARENA_MODE_NAME.adventure = "Berpetualang";
ARENA_MODE_NAME.dice = "Main Dadu";

function isSoloMode(m) { return m === "roulette" || m === "roster"; }

/* ---------- Layar Arena (pilih cara main) ---------- */

function goToArenaHub() {
  arenaMode = null;
  arenaRewardInfo = null;
  currentDifficulty = null;
  freeBattleEnemyTeam = null;
  hideAllScreens(); // main.js
  document.getElementById("arena-hub-screen").classList.remove("hidden");
  document.getElementById("arena-hub-note").classList.add("hidden");
  updateAccountBar();
}

function hubNote(text) {
  const n = document.getElementById("arena-hub-note");
  n.textContent = text;
  n.classList.remove("hidden");
}

/* Tombol Beranda diganti salinannya supaya pendengar lama (langsung ke Menu Arena) hilang. */
function replaceButton(id) {
  const old = document.getElementById(id);
  const fresh = old.cloneNode(true);
  old.parentNode.replaceChild(fresh, old);
  return fresh;
}

function withStarter(next) {
  if (typeof needsStarterPick === "function" && needsStarterPick()) {
    showStarterPick(next); // uiPatches.js: pilih 1 dari 3 karakter gratis
    return;
  }
  next();
}

replaceButton("home-arena-btn").addEventListener("click", function () { withStarter(goToArenaHub); });
document.getElementById("home-adventure-btn").addEventListener("click", function () {
  withStarter(function () { goToAdventureScreen(); }); // adventure.js
});
document.getElementById("arena-hub-back-btn").addEventListener("click", function () { goToHomeScreen(); });
document.getElementById("arena-solo-btn").addEventListener("click", function () { goToArenaMenu(); }); // arena.js
document.getElementById("arena-dice-btn").addEventListener("click", function () {
  const n = getAvailableCharacters().length;
  if (n < DICE_TEAM_SIZE) {
    hubNote("Main Dadu butuh " + DICE_TEAM_SIZE + " karakter. Kamu baru punya " + n + ". Rekrut lagi di Toko > Toko Karakter.");
    return;
  }
  enterDiceSelection(); // dice.js
});
// Menu Roulette/Roster: tombol kembali sekarang ke layar Arena, bukan Beranda.
replaceButton("arena-menu-back-btn").addEventListener("click", goToArenaHub);


/* ---------- Layar pilih tim: dipakai semua mode ---------- */

resetSelectionScreen = (function (orig) {
  return function () {
    orig();
    if (isSoloMode(arenaMode)) {
      const key = SOLO_DIFFICULTIES[Math.floor(Math.random() * SOLO_DIFFICULTIES.length)];
      chooseDifficulty(key); // langsung ke pilih tim, tanpa kartu kesulitan
    } else if (arenaMode === "adventure") {
      chooseDifficulty(advActiveStage ? advActiveStage.diff : "normal");
    } else if (arenaMode === "dice") {
      chooseDifficulty("normal");
      selectedCharacterIds = selectedCharacterIds.slice(0, DICE_TEAM_SIZE);
      renderSelectionGrid();
      updateStartButton();
    }
  };
})(resetSelectionScreen);

onSelectionBack = (function (orig) {
  return function () {
    if (arenaMode === "adventure" && selectionPhase === "player") {
      const i = advActiveStage ? advActiveStage.no - 1 : 0;
      goToAdventureScreen(i);
      return;
    }
    if (arenaMode === "dice" && selectionPhase === "player") { goToArenaHub(); return; }
    if (isSoloMode(arenaMode) && selectionPhase === "player") { goToArenaMenu(); return; }
    orig();
  };
})(onSelectionBack);

selectionInstructionText = (function (orig) {
  return function () {
    if (selectionPhase === "player") {
      const diff = DIFFICULTY_LEVELS[currentDifficulty] ? DIFFICULTY_LEVELS[currentDifficulty].label : "";
      if (arenaMode === "adventure" && advActiveStage) {
        return "Stage " + advActiveStage.no + " · " + advActiveStage.name + " (" + diff + "). Pilih 1-4 karakter untuk timmu.";
      }
      if (arenaMode === "dice") {
        return "Main Dadu: pilih TEPAT " + DICE_TEAM_SIZE + " karakter. Di arena, ketuk karakter lalu lempar dadu: angka dadu = nomor skill yang dipakai.";
      }
      if (isSoloMode(arenaMode)) {
        return orig() + " Kesulitan kali ini: " + diff + " (dipilih sistem, Normal–Hard).";
      }
    }
    return orig();
  };
})(selectionInstructionText);

updateStartButton = (function (orig) {
  return function () {
    orig();
    const button = document.getElementById("start-battle-btn");
    const hint = document.getElementById("arena-reward-hint");
    const count = selectedCharacterIds.length;
    if (selectionPhase !== "player") return;
    if (arenaMode === "adventure" && advActiveStage) {
      const ready = count >= MIN_TEAM_SIZE;
      button.disabled = !ready;
      button.textContent = ready ? "Mulai Stage " + advActiveStage.no + " (" + count + " lawan " + advActiveStage.enemies.length + ")" : "Pilih minimal 1 karakter";
      const info = adventureRewardInfo();
      hint.textContent = info.modeLabel + " · hadiah ×" + info.mult;
    } else if (arenaMode === "dice") {
      const ready = count === DICE_TEAM_SIZE;
      button.disabled = !ready;
      button.textContent = ready ? "🎲 Masuk Arena Dadu" : "Pilih " + DICE_TEAM_SIZE + " karakter (" + count + "/" + DICE_TEAM_SIZE + ")";
      hint.textContent = "Lawan: 4 karakter setara timmu · tampilan stikman diacak tiap arena";
    }
  };
})(updateStartButton);

// Tombol mulai untuk mode baru. Dipasang capture supaya jalan sebelum pendengar bawaan (selection.js).
document.getElementById("start-battle-btn").addEventListener("click", function (e) {
  if (arenaMode !== "adventure" && arenaMode !== "dice") return;
  e.stopImmediatePropagation();
  const team = buildChosenTeam(); // selection.js
  if (arenaMode === "adventure") {
    if (team.length < MIN_TEAM_SIZE || !advActiveStage) return;
    freeBattleEnemyTeam = advEnemyTeam(advActiveStage);
    startBattle(team); // main.js (dibungkus animasi arenaIntro.js)
  } else {
    if (team.length !== DICE_TEAM_SIZE) return;
    currentDifficulty = "normal";
    freeBattleEnemyTeam = buildRouletteEnemies(team).enemies; // arena.js: 4 lawan setara
    startBattle(team);
  }
}, true);


/* ---------- Hadiah & kekuatan musuh per mode ---------- */

computeArenaRewardInfo = (function (orig) {
  return function (team, enemies) {
    if (arenaMode === "adventure") return adventureRewardInfo(); // adventure.js
    if (arenaMode === "dice") {
      return { mult: 1, modeLabel: "Main Dadu", note: "Untung-untungan: dadu yang memilih skill." };
    }
    return orig(team, enemies);
  };
})(computeArenaRewardInfo);

/* Berpetualang: kekuatan musuh tetap (tidak diskalakan level akun, AI tidak dinaikkan). */
function withoutArenaMode(fn, self, args) {
  const saved = arenaMode;
  arenaMode = null;
  try { return fn.apply(self, args); } finally { arenaMode = saved; }
}

initBattle = (function (orig) {
  return function () {
    if (arenaMode === "adventure") return withoutArenaMode(orig, this, arguments);
    return orig.apply(this, arguments);
  };
})(initBattle);

decideEnemyAction = (function (orig) {
  return function () {
    if (arenaMode === "adventure") return withoutArenaMode(orig, this, arguments);
    return orig.apply(this, arguments);
  };
})(decideEnemyAction);


/* ---------- Layar hasil ---------- */

showResultScreen = (function (orig) {
  return function (won) {
    const r = orig.apply(this, arguments);
    const mode = lastBattle ? lastBattle.mode : null;
    const arenaBtn = document.getElementById("result-arena-btn");
    let nextBtn = document.getElementById("result-next-btn");
    if (!nextBtn) {
      nextBtn = document.createElement("button");
      nextBtn.id = "result-next-btn";
      nextBtn.className = "result-btn result-btn-primary";
      arenaBtn.parentNode.insertBefore(nextBtn, arenaBtn);
      nextBtn.addEventListener("click", onResultNextStage);
    }
    nextBtn.classList.add("hidden");
    arenaBtn.classList.add("result-btn-primary");

    if (mode === "adventure") {
      onAdventureBattleEnd(won); // adventure.js
      arenaBtn.textContent = "🗺 Peta Petualangan";
      const next = adventureNextIndex();
      if (won && next >= 0) {
        nextBtn.textContent = "▶ Stage " + (next + 1);
        nextBtn.classList.remove("hidden");
        arenaBtn.classList.remove("result-btn-primary");
      }
    } else if (mode === "dice") {
      arenaBtn.textContent = "🎲 Main Dadu Lagi";
    } else {
      arenaBtn.textContent = "⚔ Main Mandiri";
    }
    return r;
  };
})(showResultScreen);

function onResultNextStage() {
  const next = adventureNextIndex();
  if (next < 0) { goToAdventureScreen(); return; }
  startAdventureStage(next); // pilih tim dulu (formasi terakhir sudah terpasang)
}

document.getElementById("result-arena-btn").addEventListener("click", function (e) {
  const mode = lastBattle ? lastBattle.mode : null;
  if (mode !== "adventure" && mode !== "dice") return;
  e.stopImmediatePropagation();
  if (mode === "adventure") {
    goToAdventureScreen(advActiveStage ? Math.min(advActiveStage.no, ADVENTURE_STAGES.length - 1) : undefined);
  } else {
    enterDiceSelection(); // dice.js
  }
}, true);
