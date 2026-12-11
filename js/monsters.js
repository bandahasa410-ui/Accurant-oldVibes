/* ============================================
   ACCURANT - MONSTERS.JS
   Musuh khusus mode Berpetualang: goblin, kelelawar, serigala, orc, naga,
   iblis kentang, dan Raja Iblis. Mereka TIDAK masuk CHARACTER_DATABASE,
   jadi tidak muncul di Toko, Museum, Koleksi, atau Roulette.

   Formatnya sama dengan karakter biasa (skill dibuat buildSkill dari
   charactersExtra.js), jadi mesin pertarungan dan AI musuh langsung jalan.
   Biaya mana dihitung dengan rumus yang sama (skillValue).

   makeMonster(key, mult) -> salinan monster dengan stat dikali `mult`
   (pengali stage, dipakai adventure.js untuk keseimbangan).
   Gambar di arena: monsterFigureSvg() (dipanggil fighters.js).
   ============================================ */

/* Stat dasar = setara satu karakter Junior pada pengali 1. */
const MONSTER_DEFS = {
  goblin: {
    name: "Goblin", role: "Monster · Gerombolan", icon: "👺", art: "goblin",
    stats: { hp: 600, mana: 320, atk: 125, def: 30, spd: 34 },
    skills: [
      ["Tusukan Belati", "A1", 420, "Belati karatan menusuk satu musuh."],
      ["Lempar Batu", "A1", 330, "Batu runcing dilempar ke satu musuh."],
      ["Tawa Licik", "D1", 0, "Tawa mengejek: DEF satu musuh turun 30% selama 2 giliran.", { deb: ["defense", 0.3, 2] }],
      ["Serbuan Gerombolan", "AA", 260, "Goblin menyerbu seluruh musuh."],
      ["Tikaman Kejam", "A1", 850, "Tikaman dari belakang ke satu musuh."]
    ]
  },
  bat: {
    name: "Kelelawar", role: "Monster · Gua", icon: "🦇", art: "bat",
    stats: { hp: 460, mana: 300, atk: 115, def: 20, spd: 46 },
    skills: [
      ["Gigitan Penghisap", "A1", 380, "Menggigit satu musuh dan menghisap darahnya.", { selfHeal: 200 }],
      ["Sayap Tajam", "A1", 480, "Sayap setajam pisau menyayat satu musuh."],
      ["Jeritan Sonik", "D1", 0, "Jeritan memekakkan: satu musuh Blind 1 giliran.", { blind: 1 }],
      ["Kawanan Kelelawar", "AA", 320, "Kawanan kelelawar menyambar seluruh musuh."]
    ]
  },
  wolf: {
    name: "Serigala", role: "Monster · Hutan", icon: "🐺", art: "wolf",
    stats: { hp: 700, mana: 320, atk: 140, def: 35, spd: 40 },
    skills: [
      ["Cakaran", "A1", 480, "Cakaran cepat ke satu musuh."],
      ["Gigitan Leher", "A1", 380, "Gigitan dalam, lukanya terus berdarah 3 giliran.", { poison: [0.2, 3] }],
      ["Lolongan", "BA", 0, "Lolongan kawanan: ATK seluruh tim +25% selama 3 giliran.", { buf: ["attack", 0.25, 3] }],
      ["Terkaman Kawanan", "A1", 950, "Terkaman ganas ke satu musuh."]
    ]
  },
  orc: {
    name: "Orc", role: "Monster · Prajurit", icon: "👹", art: "orc",
    stats: { hp: 1050, mana: 340, atk: 155, def: 60, spd: 22 },
    skills: [
      ["Hantaman Gada", "A1", 600, "Gada besar menghantam satu musuh."],
      ["Sapuan Gada", "AA", 300, "Gada disapu ke seluruh musuh."],
      ["Amukan", "BS", 0, "Mengamuk: ATK diri sendiri +50% selama 3 giliran.", { buf: ["attack", 0.5, 3] }],
      ["Kulit Batu", "SHS", 500, "Kulit mengeras jadi perisai untuk diri sendiri."],
      ["Hentakan Gempa", "SA", 0, "Hentakan bumi: seluruh musuh tidak bisa bermain 1x.", { stun: 1 }]
    ]
  },
  dragon: {
    name: "Naga Bara", role: "Bos · Penguasa Hutan", icon: "🐉", art: "dragon", boss: true,
    stats: { hp: 2000, mana: 620, atk: 165, def: 65, spd: 30 },
    skills: [
      ["Cakar Naga", "A1", 700, "Cakar raksasa mencabik satu musuh."],
      ["Napas Api", "AA", 420, "Semburan api ke seluruh musuh."],
      ["Kibasan Ekor", "AA", 380, "Ekor raksasa menyapu seluruh musuh."],
      ["Raungan Naga", "DA", 0, "Raungan menakutkan: ATK seluruh musuh turun 25% selama 3 giliran.", { deb: ["attack", 0.25, 3] }],
      ["Sisik Baja", "SHS", 700, "Sisik naga mengeras jadi perisai."],
      ["Badai Api Naga", "AA", 950, "Badai api pamungkas, membakar seluruh musuh 2 giliran.", { burn: [0.15, 2] }]
    ]
  },
  imp: {
    name: "Iblis Kentang", role: "Iblis · Prajurit Rendahan", icon: "😈", art: "imp",
    stats: { hp: 680, mana: 330, atk: 140, def: 45, spd: 36 },
    skills: [
      ["Cakar Kentang", "A1", 500, "Cakar kecil tapi ngotot ke satu musuh."],
      ["Tawa Iblis", "D1", 0, "Tawa menyebalkan: DEF satu musuh turun 30% selama 2 giliran.", { deb: ["defense", 0.3, 2] }],
      ["Kerumunan Iblis", "AA", 380, "Iblis kentang berkerumun menyerang seluruh musuh."],
      ["Gigitan Neraka", "A1", 800, "Gigitan bertaring panas ke satu musuh."]
    ]
  },
  impFire: {
    name: "Iblis Kentang Api", role: "Iblis · Penyulut", icon: "🔥", art: "impFire",
    stats: { hp: 620, mana: 380, atk: 155, def: 35, spd: 38 },
    skills: [
      ["Bola Api Kecil", "A1", 550, "Bola api dilempar ke satu musuh."],
      ["Hujan Bara", "AA", 350, "Bara berjatuhan ke seluruh musuh."],
      ["Kentang Bakar", "A1", 400, "Lemparan kentang membara, membakar satu musuh 2 giliran.", { burn: [0.2, 2] }],
      ["Ledakan Kentang", "AA", 800, "Kentang meledak menghantam seluruh musuh."]
    ]
  },
  impShaman: {
    name: "Iblis Kentang Dukun", role: "Iblis · Dukun", icon: "🧿", art: "impShaman",
    stats: { hp: 600, mana: 420, atk: 130, def: 40, spd: 32 },
    skills: [
      ["Kutukan Kecil", "D1", 0, "Kutukan: ATK satu musuh turun 30% selama 3 giliran.", { deb: ["attack", 0.3, 3] }],
      ["Ramuan Busuk", "HA", 450, "Ramuan aneh yang memulihkan HP seluruh iblis."],
      ["Racun Kentang", "A1", 300, "Racun kentang busuk, berjalan 4 giliran.", { poison: [0.22, 4] }],
      ["Kabut Gelap", "SA", 0, "Kabut gelap: seluruh musuh Blind 1 giliran.", { blind: 1 }],
      ["Tongkat Tulang", "A1", 550, "Pukulan tongkat tulang ke satu musuh."]
    ]
  },
  demonKing: {
    name: "Raja Iblis", role: "Bos · Penguasa Neraka", icon: "👑", art: "demonKing", boss: true,
    stats: { hp: 2400, mana: 720, atk: 185, def: 75, spd: 32 },
    skills: [
      ["Cakar Kegelapan", "A1", 800, "Cakar hitam merobek satu musuh."],
      ["Gelombang Neraka", "AA", 420, "Gelombang api neraka ke seluruh musuh."],
      ["Perisai Neraka", "SHS", 900, "Perisai api hitam untuk dirinya sendiri."],
      ["Teriakan Raja", "DA", 0, "Teriakan menggetarkan: ATK seluruh musuh turun 25% selama 3 giliran.", { deb: ["attack", 0.25, 3] }],
      ["Santapan Jiwa", "HS", 700, "Menyerap jiwa, memulihkan HP dirinya."],
      ["Murka Raja Iblis", "AA", 950, "Skill pamungkas: neraka runtuh ke seluruh musuh."]
    ]
  },

  /* ----- Petualang biasa (Bab II): kelas-kelas lama yang lemah ----- */
  knight: {
    name: "Ksatria", role: "Petualang · Tank", icon: "🛡️", art: "hero_knight", hero: true,
    stats: { hp: 960, mana: 300, atk: 135, def: 60, spd: 20 },
    skills: [
      ["Tebasan Pedang", "A1", 600, "Serangan dasar dengan pedang ke satu musuh."],
      ["Tebasan Ganda", "A1", 840, "Dua kali tebasan cepat ke satu musuh."],
      ["Hantaman Perisai", "A1", 720, "Hantaman perisai: DEF musuh turun 20% selama 2 giliran.", { deb: ["defense", 0.2, 2] }],
      ["Benteng Baja", "SHS", 700, "Perisai baja untuk dirinya sendiri."],
      ["Sabetan Badai", "AA", 540, "Putaran pedang ke seluruh musuh."],
      ["Murka Ksatria", "A1", 1320, "Serangan pamungkas, damage besar ke satu musuh."]
    ]
  },
  mage: {
    name: "Penyihir", role: "Petualang · Sihir", icon: "🔮", art: "hero_mage", hero: true,
    stats: { hp: 540, mana: 520, atk: 170, def: 22, spd: 25 },
    skills: [
      ["Percikan Api", "A1", 660, "Serangan sihir dasar ke satu musuh."],
      ["Bola Es", "A1", 900, "Bola es: SPD musuh turun 20% selama 2 giliran.", { deb: ["speed", 0.2, 2] }],
      ["Kutukan Bakar", "A1", 360, "Kutukan api yang membakar satu musuh.", { burn: [0.15, 2] }],
      ["Ledakan Arcane", "A1", 1140, "Ledakan sihir kuat ke satu musuh."],
      ["Hujan Meteor", "AA", 600, "Meteor sihir ke seluruh musuh."],
      ["Malapetaka Arcane", "A1", 1560, "Skill pamungkas, damage sihir sangat besar ke satu musuh."]
    ]
  },
  archer: {
    name: "Pemanah", role: "Petualang · Jarak Jauh", icon: "🏹", art: "hero_archer", hero: true,
    stats: { hp: 600, mana: 400, atk: 155, def: 30, spd: 35 },
    skills: [
      ["Panah Cepat", "A1", 660, "Tembakan panah dasar ke satu musuh."],
      ["Panah Berbisa", "A1", 720, "Panah beracun ke satu musuh.", { poison: [0.15, 2] }],
      ["Bidikan Lemah", "D1", 0, "DEF satu musuh turun 30% selama 3 giliran.", { deb: ["defense", 0.3, 3] }],
      ["Tembakan Presisi", "A1", 1020, "Tembakan akurat dengan damage tinggi."],
      ["Hujan Panah", "AA", 480, "Hujan panah ke seluruh musuh."],
      ["Panah Penghabisan", "A1", 1380, "Skill pamungkas, satu panah mematikan."]
    ]
  },
  berserker: {
    name: "Pendekar", role: "Petualang · Petarung", icon: "⚔️", art: "hero_berserker", hero: true,
    stats: { hp: 780, mana: 330, atk: 180, def: 33, spd: 30 },
    skills: [
      ["Tebasan Liar", "A1", 660, "Serangan dasar yang kuat."],
      ["Amukan Ganda", "A1", 900, "Dua serangan beruntun ke satu musuh."],
      ["Darah Mendidih", "BS", 0, "ATK dirinya naik 30% selama 3 giliran.", { buf: ["attack", 0.3, 3] }],
      ["Hantaman Bumi", "AA", 510, "Menghantam tanah, kena seluruh musuh."],
      ["Cengkeraman Maut", "A1", 1080, "Cengkeraman kuat ke satu musuh."],
      ["Murka Tanpa Batas", "A1", 1440, "Skill pamungkas, damage sangat besar ke satu musuh."]
    ]
  },
  assassin: {
    name: "Assassin", role: "Petualang · Pembunuh Bayangan", icon: "🗡️", art: "hero_assassin", hero: true,
    stats: { hp: 510, mana: 350, atk: 165, def: 21, spd: 45 },
    skills: [
      ["Tikaman Bayangan", "A1", 720, "Serangan cepat dari bayangan."],
      ["Sayatan Beracun", "A1", 660, "Sayatan beracun ke satu musuh.", { poison: [0.15, 2] }],
      ["Langkah Senyap", "BS", 0, "SPD dirinya naik 40% selama 3 giliran.", { buf: ["speed", 0.4, 3] }],
      ["Tebasan Beruntun", "A1", 1020, "Tiga tebasan cepat ke satu musuh."],
      ["Kabut Pembunuh", "AA", 450, "Menyerang seluruh musuh dari dalam kabut."],
      ["Eksekusi Senyap", "A1", 1500, "Skill pamungkas, damage mematikan ke satu musuh."]
    ]
  },
  paladin: {
    name: "Paladin", role: "Petualang · Tank Suci", icon: "✨", art: "hero_paladin", hero: true,
    stats: { hp: 900, mana: 420, atk: 110, def: 52, spd: 18 },
    skills: [
      ["Pukulan Suci", "A1", 600, "Serangan dasar dengan cahaya suci."],
      ["Cahaya Pemulih", "H1", 540, "Memulihkan HP satu sekutu."],
      ["Tameng Cahaya", "SH1", 600, "Perisai cahaya untuk satu sekutu."],
      ["Hukuman Suci", "A1", 900, "Serangan suci ke satu musuh."],
      ["Gelombang Suci", "AA", 420, "Cahaya suci ke seluruh musuh."],
      ["Berkat Terakhir", "HA", 720, "Skill pamungkas, memulihkan HP seluruh sekutu."]
    ]
  },
  elementalist: {
    name: "Elementalis", role: "Petualang · Sihir Elemen", icon: "🌪️", art: "hero_elementalist", hero: true,
    stats: { hp: 525, mana: 500, atk: 160, def: 24, spd: 27 },
    skills: [
      ["Pukulan Angin", "A1", 600, "Serangan sihir angin dasar."],
      ["Petir Menyambar", "A1", 840, "Petir ke satu musuh."],
      ["Badai Pasir", "DA", 0, "SPD seluruh musuh turun 30% selama 3 giliran.", { deb: ["speed", 0.3, 3] }],
      ["Gelombang Kejut", "AA", 480, "Kejutan listrik ke seluruh musuh."],
      ["Tornado Elemen", "AA", 600, "Tornado ke seluruh musuh."],
      ["Murka Alam", "AA", 960, "Skill pamungkas, damage besar ke seluruh musuh."]
    ]
  }
};

/**
 * Membuat satu monster siap tempur.
 * @param {string} key  - kunci di MONSTER_DEFS
 * @param {number} mult - pengali kekuatan stage (HP, mana, ATK, DEF, biaya)
 */
function makeMonster(key, mult) {
  const def = MONSTER_DEFS[key];
  if (!def) return null;
  const m = mult || 1;
  const st = def.stats;
  const cid = "mon_" + key;
  const ch = {
    id: cid, name: def.name, role: def.role, icon: def.icon,
    elite: false, monster: true, boss: !!def.boss, monsterArt: def.art,
    powerSystem: def.hero ? "Petualang" : "Monster", energy: "mana",
    maxHP: Math.round(st.hp * m), maxMana: Math.round(st.mana * m),
    attack: Math.round(st.atk * m), defense: Math.round(st.def * m), speed: st.spd,
    skills: def.skills.map(function (d, i) { return buildSkill(cid, i + 1, d, m); }) // charactersExtra.js
  };
  // Biaya mana: rumus yang sama dengan karakter (charactersExtra.js), dibatasi 70% max mana.
  ch.skills.forEach(function (s) {
    s.value = Math.round(skillValue(s, ch) * 100) / 100;
    const cost = (COST_BASE + COST_PER_VALUE * s.value) * m;
    s.manaCost = Math.max(15, Math.round(cost / 5) * 5);
    s.manaCost = Math.min(s.manaCost, Math.max(15, Math.round(ch.maxMana * COST_CAP / 5) * 5));
  });
  // Skill pamungkas (skill terakhir yang kuat) butuh 55% mana, bos 60%:
  // tidak bisa dipakai beruntun, jadi pemain punya waktu membalas.
  const ult = ch.skills[ch.skills.length - 1];
  if (def.boss || ult.value >= 2) {
    const frac = def.boss ? 0.6 : 0.55;
    ult.manaCost = Math.max(ult.manaCost, Math.round(ch.maxMana * frac / 5) * 5);
  }
  return ch;
}

/* Unit di arena ikut membawa jenis gambar monster. */
createRuntimeUnit = (function (orig) {
  return function (character, team) {
    const u = orig(character, team);
    if (character.monsterArt) {
      u.monsterArt = character.monsterArt;
      u.isBoss = !!character.boss;
    }
    return u;
  };
})(createRuntimeUnit);


/* ---------- GAMBAR MONSTER (SVG, viewBox 64 x 92 seperti orang lidi) ---------- */
(function () {
  "use strict";

  function eyes(x1, x2, y) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="1.4" class="f-eye f-mon-eye"/><circle cx="' + x2 + '" cy="' + y + '" r="1.4" class="f-eye f-mon-eye"/>';
  }
  function deadFace(x, y) {
    return '<path d="M' + (x - 6) + ' ' + (y - 2) + 'l4 4M' + (x - 2) + ' ' + (y - 2) + 'l-4 4M' + (x + 2) + ' ' + (y - 2) + 'l4 4M' + (x + 6) + ' ' + (y - 2) + 'l-4 4" class="f-x"/>';
  }

  const ART = {
    goblin: function (dead) {
      return '<path d="M31 30v22M31 36l-12 9M31 36l13 6M31 52l-9 24M31 52l9 24" class="f-line"/>' +
        '<path d="M22 18 8 13l13 10M40 18l14-5-13 10" class="f-line f-mon-ear"/>' +
        '<circle cx="31" cy="21" r="9" class="f-head"/>' +
        (dead ? deadFace(31, 21) : eyes(27.5, 34.5, 20) + '<path d="M27 25.5q4 2 8 0" class="f-mon-mouth"/>') +
        '<path d="M44 42 55 31M52 30l4 4" class="f-weapon"/>';
    },
    bat: function (dead) {
      return '<path d="M31 34C22 22 11 24 3 31c5 0 8 3 9 7 3-3 7-3 9 0 2-3 6-3 10-4Z" class="f-mon-wing"/>' +
        '<path d="M33 34c9-12 20-10 28-3-5 0-8 3-9 7-3-3-7-3-9 0-2-3-6-3-10-4Z" class="f-mon-wing"/>' +
        '<ellipse cx="32" cy="40" rx="6" ry="9" class="f-head"/>' +
        '<path d="M28 32l-2-7 5 4M36 32l2-7-5 4" class="f-line"/>' +
        (dead ? deadFace(32, 38) : eyes(29.5, 34.5, 37) + '<path d="M30 42l1 2 1-2M33 42l1 2 1-2" class="f-mon-fang"/>') +
        '<path d="M29 49l-2 6M35 49l2 6" class="f-line"/>';
    },
    wolf: function (dead) {
      return '<path d="M16 46h28M20 46l-4 24M26 46l2 24M38 46l-2 24M44 46l4 24" class="f-line"/>' +
        '<path d="M16 46C10 40 6 42 3 36" class="f-line"/>' +
        '<path d="M44 46l6-12" class="f-line"/>' +
        '<path d="M46 31l-2-9 6 6M54 31l3-9 2 9" class="f-line f-mon-ear"/>' +
        '<path d="M44 30h14l5 6-5 4H46Z" class="f-head"/>' +
        (dead ? deadFace(52, 33) : '<circle cx="53" cy="33" r="1.4" class="f-eye f-mon-eye"/><path d="M57 39l1 2 1-2" class="f-mon-fang"/>');
    },
    orc: function (dead) {
      return '<path d="M31 30v26M31 36 14 48M31 36l17 8M31 56 19 84M31 56l12 28" class="f-line f-mon-thick"/>' +
        '<circle cx="31" cy="18" r="11" class="f-head"/>' +
        (dead ? deadFace(31, 17) : eyes(27, 35, 15) + '<path d="M26 23v-4M36 23v-4" class="f-mon-tusk"/>') +
        '<path d="M48 44 58 16" class="f-mon-club"/><ellipse cx="58" cy="16" rx="5" ry="7" class="f-mon-clubhead"/>';
    },
    dragon: function (dead) {
      return '<path d="M30 40C20 14 5 16 0 22c7 2 10 7 10 13 5-4 11-3 14 2 2-4 4-3 6 3Z" class="f-mon-wing f-mon-wing-big"/>' +
        '<path d="M8 58h34M12 58l-3 22M20 58l1 22M34 58l-1 22M42 58l3 22" class="f-line f-mon-thick"/>' +
        '<path d="M8 58C2 52 0 60-6 54" class="f-line f-mon-thick"/>' +
        '<path d="M42 58l10-24" class="f-line f-mon-thick"/>' +
        '<path d="M50 22l-3-10 7 7M60 22l4-10 0 10" class="f-line f-mon-horn"/>' +
        '<path d="M48 22h16l6 8-6 5H50Z" class="f-head"/>' +
        (dead ? deadFace(57, 27) : '<circle cx="58" cy="27" r="1.6" class="f-eye f-mon-eye"/><path d="M64 34l1 3 1-3M60 35l1 3 1-3" class="f-mon-fang"/>') +
        '<path d="M70 30c4-2 7 0 9-3" class="f-mon-fire"/>';
    },
    imp: function (dead, variant) {
      let extra = "";
      if (variant === "fire") extra = '<path d="M31 8c-4 4-5 7-2 10-3-1-5 1-5 3 3-1 5 0 7 1 2-1 4-2 7-1 0-2-2-4-5-3 3-3 2-6-2-10Z" class="f-mon-fire-fill"/>';
      if (variant === "shaman") extra = '<path d="M47 44 53 12" class="f-weapon"/><circle cx="53" cy="10" r="3.6" class="f-mon-skull"/>';
      return '<path d="M24 26l-3-9 7 5M38 26l3-9-7 5" class="f-line f-mon-horn"/>' +
        '<ellipse cx="31" cy="44" rx="15" ry="19" class="f-head f-mon-potato"/>' +
        '<path d="M18 46 10 54M44 46l8 6M24 61l-4 22M38 61l4 22" class="f-line"/>' +
        '<path d="M44 56c8 2 10 10 14 8l-3-4" class="f-line"/>' +
        (dead ? deadFace(31, 38) : eyes(26, 36, 37) + '<path d="M25 46q6 4 12 0M28 46l1 3 1-3M33 46l1 3 1-3" class="f-mon-mouth"/>') +
        extra;
    },
    // Petualang: orang lidi biasa + perlengkapan kelasnya.
    hero: function (dead, cls) {
      const gear = {
        knight: '<path d="M47 43 60 17M44 36l8 4" class="f-weapon"/><path d="M10 37h12v9c0 5-6 9-6 9s-6-4-6-9Z" class="f-hero-shield"/>',
        mage: '<path d="M47 45 55 14" class="f-weapon"/><circle cx="55.5" cy="11.5" r="4.2" class="f-orb"/><path d="M20 8 31 -6 42 8Z" class="f-hero-hat"/>',
        archer: '<path d="M50 22c10 8 10 28 0 36" class="f-weapon"/><path d="M50 22v36M47 40h14" class="f-hero-string"/>',
        berserker: '<path d="M47 43 58 15" class="f-weapon"/><path d="M53 15c5-4 11-2 12 3-4 0-7 2-8 6-2-4-3-7-4-9Z" class="f-hero-axe"/><path d="M22 9h18" class="f-hero-band"/>',
        assassin: '<path d="M20 16c0-12 22-12 22 0l-2-9c-4-4-14-4-18 0Z" class="f-hero-hood"/><path d="M47 43 54 34M15 45l-5-7" class="f-weapon"/>',
        paladin: '<path d="M47 43 57 22" class="f-weapon"/><rect x="51" y="14" width="12" height="8" rx="1.5" class="f-hero-hammer"/><ellipse cx="31" cy="2" rx="9" ry="2.4" class="f-hero-halo"/>',
        elementalist: '<path d="M47 45 55 14" class="f-weapon"/><path d="M56 6c5 2 5 7 0 8-4 1-6-3-3-5" class="f-hero-swirl"/><path d="M12 40c-4-3-2-8 2-7" class="f-hero-swirl"/>'
      }[cls] || "";
      const face = dead
        ? '<path d="M25.5 11.5l4 4M29.5 11.5l-4 4M33.5 11.5l4 4M37.5 11.5l-4 4" class="f-x"/>'
        : '<circle cx="27.5" cy="13.5" r="1.3" class="f-eye"/><circle cx="34.5" cy="13.5" r="1.3" class="f-eye"/>';
      return '<path d="M31 24v32M31 31 17 45M31 31l16 12M31 56 20 84M31 56l11 28" class="f-line"/>' +
        '<circle cx="31" cy="14" r="9.2" class="f-head"/>' + face + gear;
    },
    demonKing: function (dead) {
      return '<path d="M31 26c-12 8-16 30-22 56h44c-6-26-10-48-22-56Z" class="f-mon-cape"/>' +
        '<path d="M31 24v32M31 32 15 46M31 32l17 12M31 56 20 84M31 56l11 28" class="f-line f-mon-thick"/>' +
        '<path d="M22 12 13 0l12 7M40 12l9-12-12 7" class="f-line f-mon-horn"/>' +
        '<path d="M23 7l3-5 3 4 2-5 2 5 3-4 3 5" class="f-mon-crown"/>' +
        '<circle cx="31" cy="15" r="9.5" class="f-head"/>' +
        (dead ? deadFace(31, 15) : eyes(27.5, 34.5, 14) + '<path d="M27 19.5q4 -2 8 0" class="f-mon-mouth"/>') +
        '<path d="M48 44 58 12M54 16l8-4-2 8" class="f-mon-scythe"/>';
    }
  };

  window.monsterFigureSvg = function (unit) {
    const dead = !unit.alive;
    const art = unit.monsterArt;
    let body;
    if (art === "impFire") body = ART.imp(dead, "fire");
    else if (art === "impShaman") body = ART.imp(dead, "shaman");
    else if (art && art.indexOf("hero_") === 0) body = ART.hero(dead, art.slice(5));
    else body = (ART[art] || ART.goblin)(dead);
    const big = art === "dragon" || art === "demonKing";
    const hero = art && art.indexOf("hero_") === 0;
    return '<svg viewBox="' + (big ? "-8 -6 84 100" : hero ? "-2 -8 68 100" : "0 0 64 92") + '" class="fh-svg fh-monster fh-mon-' + art + '" aria-hidden="true">' +
      '<ellipse cx="31" cy="87" rx="' + (big ? 26 : 17) + '" ry="3.6" class="f-shadow"/>' +
      '<g class="f-body">' + body + '</g></svg>';
  };
})();
