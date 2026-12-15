// EMBERFALL v0.2 — Mortal Kombat-style 2.5D fighter.
// Side-view rounds, combos, block, special meter, best-of-3, KO.
// Stage + fighters styled after Keontre's horror-fight edit: lava arena,
// ash, red runes, flaming sword vs horned demon. Mobile + PC controls.
import * as THREE from "three";
import { CHARACTERS, BOSSES, getCharacter } from "./characters.js";
import { loadSave, storeSave } from "./save.js";
// ---- main menu theme: "Iron Threshold" (Keontre's track), loops in menu
const menuMusic = new Audio();
(async () => { // theme is split into parts for hosting; reassemble in browser
  const chunks = await Promise.all(Array.from({ length: 20 }, (_, i) =>
    fetch(`assets/music/main-menu.part${String(i).padStart(2, "0")}`).then((r) => r.arrayBuffer())));
  menuMusic.src = URL.createObjectURL(new Blob(chunks, { type: "audio/mpeg" }));
})();
menuMusic.loop = true; menuMusic.volume = 0.85;
let musicOn = true, musicStarted = false;
import { SHARD_PACKS, buyCharacterWithShards, buyCharacterIAP, buyShardPack } from "./shop.js";

const save = loadSave();
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------------ menu

// Coded SVG portrait per character: skin/hair from their appearance data,
// armor + trim colors, glowing emblem, and their weapon silhouette.
function portraitURI(c) {
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");
  const { armor, trim } = c.colors, { skin, hair, longHair, horns } = c.appearance;
  const weapon = {
    greatsword: `<path d="M168 150 L196 40 L204 40 L190 150Z" fill="${hex(trim)}"/>`,
    katana: `<path d="M170 150 Q205 90 210 35 L218 38 Q210 105 188 155Z" fill="${hex(trim)}"/>`,
    scythe: `<rect x="188" y="45" width="7" height="120" fill="#4a3220"/><path d="M192 48 Q240 55 248 95 Q215 70 192 68Z" fill="${hex(trim)}"/>`,
    staff: `<rect x="192" y="55" width="7" height="115" fill="#33241a"/><circle cx="196" cy="45" r="17" fill="${hex(trim)}"/>`,
    bow: `<path d="M185 35 Q235 100 185 168" stroke="#5a3a20" stroke-width="8" fill="none"/><line x1="185" y1="35" x2="185" y2="168" stroke="#ddd" stroke-width="2"/>`,
    axe: `<rect x="190" y="45" width="8" height="125" fill="#4a3220"/><path d="M196 45 Q245 60 240 105 Q215 85 196 88Z" fill="#b8bcc4"/>`,
    hammer: `<rect x="190" y="60" width="8" height="110" fill="#4a3220"/><rect x="162" y="30" width="64" height="36" rx="6" fill="${hex(trim)}"/>`,
    spear: `<rect x="192" y="55" width="6" height="120" fill="#4a3220"/><path d="M195 15 L208 58 L182 58Z" fill="${hex(trim)}"/>`,
    claws: `<path d="M175 165 L185 105 M195 168 L200 102 M215 165 L215 105" stroke="${hex(trim)}" stroke-width="7" stroke-linecap="round"/>`,
    daggers: `<path d="M180 165 L198 95 L208 98 L196 168Z" fill="${hex(trim)}"/>`,
  }[c.weaponType] || `<path d="M172 155 L198 45 L206 45 L192 155Z" fill="${hex(trim)}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 190">
    <defs><radialGradient id="g" cx=".5" cy=".35" r=".85">
      <stop offset="0" stop-color="${hex(trim)}" stop-opacity=".45"/>
      <stop offset="1" stop-color="#0a0405"/></radialGradient></defs>
    <rect width="260" height="190" fill="url(#g)"/>
    ${horns ? `<path d="M82 62 Q55 25 62 5 Q88 32 102 45Z" fill="#141017"/><path d="M148 62 Q175 25 168 5 Q142 32 128 45Z" fill="#141017"/>` : ""}
    ${longHair ? `<rect x="82" y="55" width="66" height="95" rx="24" fill="${hex(hair)}"/>` : ""}
    <path d="M35 190 Q45 128 115 122 Q185 128 195 190Z" fill="${hex(armor)}"/>
    <circle cx="48" cy="140" r="24" fill="${hex(armor)}"/><circle cx="182" cy="140" r="24" fill="${hex(armor)}"/>
    <rect x="102" y="98" width="26" height="34" fill="${hex(skin)}"/>
    <ellipse cx="115" cy="72" rx="36" ry="42" fill="${hex(skin)}"/>
    <path d="M79 68 Q82 28 115 28 Q148 28 151 68 Q132 46 115 48 Q96 46 79 68Z" fill="${hex(hair)}"/>
    <circle cx="101" cy="74" r="4" fill="${c.isBoss ? "#ff3300" : "#14100c"}"/>
    <circle cx="129" cy="74" r="4" fill="${c.isBoss ? "#ff3300" : "#14100c"}"/>
    <path d="M104 96 Q115 101 126 96" stroke="#6b3a2e" stroke-width="3" fill="none"/>
    <path d="M115 138 l13 16 -13 16 -13 -16Z" fill="${hex(trim)}"/>
    ${weapon}</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function renderMenu() {
  if (musicOn && musicStarted && menuMusic.paused) menuMusic.play().catch(() => {});
  const nextBoss = BOSSES[Math.min(save.bossProgress, BOSSES.length - 1)];
  $("wallet").textContent = `🔥 ${save.shards.toLocaleString()} Ember Shards · Wins: ${save.wins}`;
  $("boss-ladder").innerHTML = save.bossProgress >= BOSSES.length
    ? "🏆 BOSS LADDER CLEARED — every Warden has fallen. Rematch any boss from the roster."
    : `⚔ BOSS LADDER ${save.bossProgress + 1}/${BOSSES.length} — Next: <b>${nextBoss.name}</b> (${nextBoss.difficulty.toFixed(2)}x difficulty) · Beat a boss to unlock buying them with shards`;
  const grid = $("character-grid"); grid.innerHTML = "";
  for (const c of CHARACTERS) {
    const owned = save.ownedCharacters.includes(c.id);
    const selected = save.selectedCharacter === c.id;
    const hex = (n) => "#" + n.toString(16).padStart(6, "0");
    const card = document.createElement("div");
    card.className = "card" + (selected ? " selected" : "");
    card.innerHTML = `
      <img class="portrait" src="assets/portraits/${c.id}.jpg" alt="${c.name}" loading="lazy"
           onerror="this.onerror=null;this.src='${portraitURI(c)}'">
      <div class="rarity">${c.rarity}</div><h3>${c.name}</h3>
      <div class="title">${c.title}</div>
      <div class="stats">HP ${c.stats.health} · DMG ${c.stats.damage} · Speed ${c.stats.speed}</div>
      <div class="stats">🗡 ${c.primaryWeapon}${c.secondaryWeapon ? `<br>🛡 ${c.secondaryWeapon}` : ""}</div>
      <div class="ability">✨ ${c.ability}</div>
      ${c.isBoss && !save.defeatedBosses.includes(c.id) && !owned ? '<div class="ability">🔒 Beat this boss to unlock coin purchase</div>' : ""}`;
    const btn = document.createElement("button");
    if (selected) { btn.textContent = "SELECTED"; btn.disabled = true; }
    else if (owned) btn.textContent = "SELECT",
      btn.onclick = () => { save.selectedCharacter = c.id; storeSave(save); renderMenu(); };
    else {
      const coinLocked = c.isBoss && !save.defeatedBosses.includes(c.id);
      btn.textContent = coinLocked ? "🔒 BEAT BOSS FIRST" : `UNLOCK — ${c.priceShards.toLocaleString()} 🔥`;
      btn.disabled = coinLocked || save.shards < c.priceShards;
      btn.onclick = () => {
        if (buyCharacterWithShards(save, c).ok) { save.selectedCharacter = c.id; storeSave(save); }
        renderMenu();
      };
      const iap = document.createElement("button");
      iap.textContent = c.isBoss ? `BUY NOW — $${(2.99 + c.bossIndex).toFixed(2)}` : "BUY NOW — $2.99";
      iap.onclick = async () => {
        iap.textContent = "PROCESSING…"; iap.disabled = true;
        if ((await buyCharacterIAP(save, c)).ok) { save.selectedCharacter = c.id; storeSave(save); }
        renderMenu();
      };
      card.appendChild(iap);
    }
    card.appendChild(btn); grid.appendChild(card);
  }
  const shop = $("shop-grid"); shop.innerHTML = "";
  for (const pack of SHARD_PACKS) {
    const card = document.createElement("div"); card.className = "card";
    card.innerHTML = `<h3>${pack.name}</h3><div class="stats">🔥 ${pack.shards.toLocaleString()} Ember Shards</div>`;
    const btn = document.createElement("button");
    btn.textContent = pack.priceLabel;
    btn.onclick = async () => { btn.textContent = "PROCESSING…"; btn.disabled = true; await buyShardPack(save, pack); renderMenu(); };
    card.appendChild(btn); shop.appendChild(card);
  }
}
renderMenu();

// ------------------------------------------------------------------ scene
const renderer = new THREE.WebGLRenderer({ canvas: $("game"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x12080a);
scene.fog = new THREE.Fog(0x1c0b0b, 40, 120);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

scene.add(new THREE.AmbientLight(0x705060, 1.25));
const key = new THREE.DirectionalLight(0xffd9b0, 1.4); key.position.set(6, 18, 22); scene.add(key);
const lavaGlow = new THREE.PointLight(0xff5500, 700, 80, 1.8); lavaGlow.position.set(0, 2, 6); scene.add(lavaGlow);

const STAGE_X = 15; // fighters clamp to [-STAGE_X, STAGE_X]

function makeStageTexture() {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512;
  const x = cv.getContext("2d");
  const sky = x.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#101820"); sky.addColorStop(0.55, "#241014"); sky.addColorStop(1, "#3a1408");
  x.fillStyle = sky; x.fillRect(0, 0, 1024, 512);
  x.fillStyle = "#0c0a10"; // castle / gate silhouettes
  x.fillRect(430, 90, 164, 330); x.fillRect(400, 60, 60, 360); x.fillRect(564, 60, 60, 360);
  x.beginPath(); x.moveTo(430, 420); x.lineTo(430, 250); x.quadraticCurveTo(512, 170, 594, 250); x.lineTo(594, 420); x.closePath();
  x.fillStyle = "#ff5a00"; x.globalAlpha = 0.85; x.fill(); x.globalAlpha = 1;
  x.fillStyle = "#0c0a10";
  for (const bx of [40, 150, 760, 880]) { x.fillRect(bx, 190, 90, 230); x.beginPath(); x.moveTo(bx - 8, 190); x.lineTo(bx + 45, 120); x.lineTo(bx + 98, 190); x.fill(); }
  for (let i = 0; i < 260; i++) { // embers
    x.fillStyle = `rgba(255,${90 + Math.random() * 120},30,${0.35 + Math.random() * 0.6})`;
    x.beginPath(); x.arc(Math.random() * 1024, Math.random() * 512, 1 + Math.random() * 2.4, 0, 7); x.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildStage() {
  // Painted backdrop from the edit itself — this is what makes it look like the video.
  const tex = makeStageTexture();
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(86, 40),
    new THREE.MeshBasicMaterial({ map: tex }));
  backdrop.position.set(0, 13, -20); scene.add(backdrop);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(90, 1.6, 26),
    new THREE.MeshStandardMaterial({ color: 0x2a2830, roughness: 0.95 }));
  floor.position.set(0, -0.8, 0); scene.add(floor);

  const lava = new THREE.Mesh(new THREE.PlaneGeometry(120, 30),
    new THREE.MeshStandardMaterial({ color: 0x661a00, emissive: 0xff4400, emissiveIntensity: 1.5 }));
  lava.rotation.x = -Math.PI / 2; lava.position.set(0, -1.75, 14); scene.add(lava);

  const stone = new THREE.MeshStandardMaterial({ color: 0x201e26, roughness: 1 });
  for (const x of [-19, -12.5, 12.5, 19]) {
    const h = 15 + Math.abs(x) % 5;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, h, 7), stone);
    pillar.position.set(x, h / 2, -7); scene.add(pillar);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xff7700, emissive: 0xff5500, emissiveIntensity: 3 }));
    flame.position.set(x, h + 1, -7); scene.add(flame);
    const light = new THREE.PointLight(0xff7733, 220, 32, 1.9);
    light.position.copy(flame.position); scene.add(light);
  }
}
buildStage();

function box(w, h, d, color, emissive = 0) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, emissive: color, emissiveIntensity: emissive }));
}

function buildWeapon(type, trim) {
  const g = new THREE.Group();
  const steel = 0xb8bcc4;
  const blade = (w, h, d, c, e = 0) => { const m = box(w, h, d, c, e); g.add(m); return m; };
  switch (type) {
    case "greatsword": case "sword": case "katana": case "rapier": case "scimitar": case "twinblades": {
      const b = blade(0.09, type === "greatsword" ? 2.5 : 1.9, 0.26, trim, 1.5); b.position.y = 1.25;
      const guard = blade(0.62, 0.12, 0.4, 0x554433); guard.position.y = 0.12; break; }
    case "axe": case "spade": {
      const haft = blade(0.11, 2.1, 0.11, 0x4a3220); haft.position.y = 0.9;
      const head = blade(0.85, 0.75, 0.14, steel); head.position.set(0.32, 1.8, 0); break; }
    case "hammer": case "maul": case "club": case "fists": case "gauntlets": {
      const haft = blade(0.12, 1.8, 0.12, 0x4a3220); haft.position.y = 0.75;
      const head = blade(0.95, 0.7, 0.7, trim, 0.9); head.position.y = 1.75; break; }
    case "spear": case "trident": case "glaive": {
      const shaft = blade(0.09, 3.1, 0.09, 0x4a3220); shaft.position.y = 1.3;
      const tip = blade(0.3, 0.85, 0.08, trim, 1.8); tip.position.y = 3.1; break; }
    case "staff": case "whip": {
      const shaft = blade(0.09, 2.9, 0.09, 0x33241a); shaft.position.y = 1.25;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 14),
        new THREE.MeshStandardMaterial({ color: trim, emissive: trim, emissiveIntensity: 3 }));
      orb.position.y = 2.95; g.add(orb); break; }
    case "scythe": {
      const shaft = blade(0.09, 3, 0.09, 0x2a2018); shaft.position.y = 1.3;
      const arc = blade(1.7, 0.16, 0.3, trim, 1.6); arc.position.set(0.75, 2.85, 0); arc.rotation.z = -0.35; break; }
    case "bow": case "crossbows": {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.09, 8, 20, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.8 }));
      arc.rotation.z = -Math.PI / 2; arc.position.y = 1.1; g.add(arc);
      const arrow = blade(0.06, 1.7, 0.06, trim, 1.6); arrow.position.y = 1.1; break; }
    case "kyoketsu": {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 20),
        new THREE.MeshStandardMaterial({ color: 0xb8bcc4, roughness: 0.4 }));
      ring.position.y = 0.15; g.add(ring);
      const chain = blade(0.07, 1.5, 0.07, 0x888888); chain.position.y = 1.05; chain.rotation.z = 0.25;
      const hook = blade(0.34, 0.95, 0.1, trim, 1.8); hook.position.set(0.28, 1.95, 0); hook.rotation.z = -0.4;
      const spike = blade(0.12, 0.6, 0.1, trim, 1.8); spike.position.set(0.55, 2.2, 0); spike.rotation.z = -1.1;
      break; }
    case "daggers": case "claws": {
      for (const s of [-0.18, 0, 0.18]) {
        const c = blade(0.07, 0.95, 0.16, trim, 1.4); c.position.set(s, 0.55, 0); c.rotation.z = s * 1.4;
      } break; }
    default: {
      const b = blade(0.1, 2, 0.28, trim, 1.4); b.position.y = 1.1; }
  }
  return g;
}

// A person, not a robot: head/face/hair, neck, tapered torso, segmented
// arms with hands, legs with boots, their primary weapon in the right hand,
// shield/secondary on the left. Bosses scale up with horns/wings/glow.
function buildFighter(character) {
  const g = new THREE.Group();
  const { armor, trim } = character.colors;
  const { skin, hair, longHair, scale, horns, wings } = character.appearance;
  const mat = (c, rough = 0.8, e = 0) => new THREE.MeshStandardMaterial(
    { color: c, roughness: rough, emissive: c, emissiveIntensity: e });
  const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); g.add(mesh); return mesh; };

  // legs + boots
  for (const s of [-1, 1]) {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 1.25, 10), mat(0x1d1d24)), s * 0.36, 1.35, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.15, 10), mat(armor)), s * 0.36, 0.55, 0);
    add(box(0.42, 0.28, 0.78, 0x141014), s * 0.36, 0.14, -0.14);
  }
  // hips, belt, tapered torso, chest plate, shoulders
  add(box(1.05, 0.55, 0.68, 0x1d1d24), 0, 2.15, 0);
  add(box(1.12, 0.22, 0.74, trim, 0.55), 0, 2.48, 0);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.55, 1.55, 12), mat(armor, 0.65)), 0, 3.3, 0);
  add(box(1.25, 0.95, 0.24, armor), 0, 3.55, -0.52);
  add(box(0.34, 0.34, 0.1, trim, 2.6), 0, 3.62, -0.68); // glowing core / emblem
  for (const s of [-1, 1])
    add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), mat(armor, 0.6)), s * 0.92, 4.02, 0);
  // cape
  const cape = add(box(1.35, 2.7, 0.1, character.colors.cape, 0), 0, 2.75, 0.55);
  cape.rotation.x = 0.09;
  // neck + head + face + hair
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.42, 10), mat(skin, 0.65)), 0, 4.28, 0);
  const head = add(new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 16), mat(skin, 0.6)), 0, 4.85, 0);
  head.scale.set(0.92, 1.08, 0.98);
  for (const s of [-1, 1]) {
    add(box(0.11, 0.09, 0.05, character.isBoss ? 0xff3300 : 0x14100c, character.isBoss ? 4 : 0), s * 0.19, 4.92, -0.48);
    add(box(0.2, 0.05, 0.04, hair), s * 0.19, 5.08, -0.48); // brows
  }
  add(box(0.09, 0.2, 0.1, skin), 0, 4.72, -0.52); // nose
  add(box(0.26, 0.05, 0.04, 0x6b3a2e), 0, 4.48, -0.48); // mouth
  const hairCap = add(new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 14), mat(hair, 0.95)), 0, 5.02, 0.08);
  hairCap.scale.set(0.96, 0.82, 1);
  if (longHair) add(box(0.85, 1.7, 0.24, hair), 0, 4.25, 0.48);
  if (horns) for (const s of [-1, 1]) {
    const horn = add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.35, 9), mat(0x141017, 0.6)), s * 0.55, 5.55, 0);
    horn.rotation.z = -s * 0.55;
  }
  if (wings) for (const s of [-1, 1]) {
    const wing = add(box(2.6, 1.5, 0.08, 0x1a0f14), s * 1.7, 3.9, 0.62);
    wing.rotation.z = s * 0.5;
  }
  // arms: upper + forearm + hand, weapon in right, shield/secondary left
  const arms = {};
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.98, 3.95, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.23, 1.05, 10), mat(armor, 0.7));
    upper.position.y = -0.5; arm.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.95, 10), mat(skin, 0.65));
    fore.position.y = -1.45; arm.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat(skin, 0.65));
    hand.position.y = -2.02; arm.add(hand);
    g.add(arm); arms[s < 0 ? "left" : "right"] = arm;
  }
  const weapon = buildWeapon(character.weaponType, trim);
  weapon.position.set(0, -2.05, 0); weapon.rotation.z = 2.75;
  arms.right.add(weapon);
  if (character.secondaryWeapon && /shield|aegis/i.test(character.secondaryWeapon)) {
    const shield = box(0.95, 1.45, 0.14, armor);
    shield.position.set(-0.25, -1.55, -0.3); arms.left.add(shield);
    const emblem = box(0.4, 0.4, 0.06, trim, 2); emblem.position.set(-0.25, -1.5, -0.42); arms.left.add(emblem);
  }
  const light = new THREE.PointLight(trim, character.isBoss ? 260 : 80, 20, 1.8);
  light.position.y = 3.6; g.add(light);
  g.scale.setScalar(scale);
  g.userData = { arms, weapon, character };
  return g;
}
const buildKnight = buildFighter;
const buildWarden = () => buildFighter(BOSSES[0]);

// ------------------------------------------------------------------ fight
let p1, p2, particles = [], projectiles = [];
let state = "menu"; // menu | intro | fight | ko | end
let round = 1, timer = 60, stateTime = 0, shake = 0, hitStop = 0;

function makeFighter(mesh, hp, damage, speed, isBoss = false) {
  return { mesh, hp, maxHp: hp, damage, speed, isBoss, vy: 0, grounded: true,
    facing: 1, attackCd: 0, hurtCd: 0, swing: 0, swingKind: "light",
    blocking: false, meter: 0, combo: 0, comboTimer: 0, wins: 0, aiCd: 1, dead: false };
}
let F1, F2;

function showMessage(text) { $("message").textContent = text; }
function pips(n) { return "●".repeat(n) + "○".repeat(Math.max(0, 2 - n)); }

function updateHUD() {
  const set = (id, f) => {
    const pct = Math.max(0, (f.hp / f.maxHp) * 100);
    $(id + "-hp").style.width = pct + "%";
    $(id + "-chip").style.width = pct + "%";
  };
  set("p1", F1); set("p2", F2);
  $("p1-pips").textContent = pips(F1.wins);
  $("p2-pips").textContent = pips(F2.wins);
  $("timer").textContent = Math.max(0, Math.ceil(timer));
  $("meter").style.width = Math.min(100, F1.meter) + "%";
  const comboEl = $("combo");
  if (F1.combo >= 2) { comboEl.classList.remove("hidden"); $("combo-count").textContent = F1.combo; }
  else comboEl.classList.add("hidden");
}

function resetPositions() {
  p1.position.set(-7, 0, 0); p2.position.set(7, 0, 0);
  for (const f of [F1, F2]) { f.vy = 0; f.grounded = true; f.swing = 0; f.dead = false; f.mesh.rotation.z = 0; }
}

function startMatch() {
  const character = getCharacter(save.selectedCharacter);
  if (p1) scene.remove(p1);
  if (p2) scene.remove(p2);
  const bossChar = BOSSES[Math.min(save.bossProgress, BOSSES.length - 1)];
  p1 = buildFighter(character); scene.add(p1);
  p2 = buildFighter(bossChar); scene.add(p2);
  F1 = makeFighter(p1, character.stats.health * 4, character.stats.damage, character.stats.speed * 0.95);
  F2 = makeFighter(p2, bossChar.stats.health * 3.4, bossChar.stats.damage, bossChar.stats.speed, true);
  F2.character = bossChar;
  $("p1-name").textContent = character.name.toUpperCase();
  $("p2-name").textContent = bossChar.name.toUpperCase();
  round = 1;
  $("menu").classList.add("hidden");
  $("end-screen").classList.add("hidden");
  $("hud").classList.remove("hidden");
  menuMusic.pause();
  startRound();
}

function startRound() {
  F1.hp = F1.maxHp; F2.hp = F2.maxHp;
  F1.meter = Math.min(F1.meter, 50); F2.meter = 0;
  F1.combo = F2.combo = 0;
  timer = 60;
  resetPositions();
  state = "intro"; stateTime = 0;
  showMessage(`ROUND ${round}`);
  updateHUD();
}

function endMatch(won) {
  state = "end";
  const bossChar = F2.character || BOSSES[0];
  let reward = 80, unlockNote = "";
  if (won) {
    save.wins++;
    reward = 400 + bossChar.bossIndex * 250;
    if (!save.defeatedBosses.includes(bossChar.id)) {
      save.defeatedBosses.push(bossChar.id);
      unlockNote = ` ${bossChar.name} is now unlockable with shards — or buy them instantly.`;
    }
    if (save.bossProgress <= bossChar.bossIndex)
      save.bossProgress = Math.min(save.bossProgress + 1, BOSSES.length);
  } else save.losses++;
  save.shards += reward;
  storeSave(save);
  $("hud").classList.add("hidden");
  $("end-title").textContent = won ? "FATALITY" : "YOU DIED";
  $("end-text").textContent = won
    ? `${bossChar.name} falls. +${reward} 🔥 (Balance: ${save.shards.toLocaleString()}).${unlockNote}`
    : `${bossChar.name} keeps the throne. +${reward} 🔥 — unlock a stronger fighter and rematch.`;
  $("end-screen").classList.remove("hidden");
  renderMenu();
}

function sparks(pos, color = 0xff7722, n = 16) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6),
      new THREE.MeshBasicMaterial({ color }));
    m.position.copy(pos);
    scene.add(m);
    particles.push({ mesh: m, life: 0.45,
      vel: new THREE.Vector3((Math.random() - 0.5) * 11, Math.random() * 8, (Math.random() - 0.5) * 4) });
  }
}

function strike(attacker, defender, kind) {
  if (state !== "fight" || attacker.attackCd > 0 || attacker.dead) return;
  const heavy = kind === "heavy";
  attacker.attackCd = heavy ? 0.72 : 0.42;
  attacker.swing = 1; attacker.swingKind = kind;
  const dist = Math.abs(defender.mesh.position.x - attacker.mesh.position.x);
  const heightDiff = Math.abs(defender.mesh.position.y - attacker.mesh.position.y);
  const reach = attacker.isBoss ? 6.4 : 5.2;
  setTimeout(() => {
    if (state !== "fight" || defender.dead) return;
    if (dist > reach || heightDiff > 4.2) return;
    let dmg = attacker.damage * (heavy ? 1.75 : 1) * (0.9 + Math.random() * 0.25);
    if (defender.blocking && defender.grounded) dmg *= 0.12;
    defender.hp -= dmg;
    defender.hurtCd = 0.25;
    defender.mesh.position.x += attacker.facing * (heavy ? 1.5 : 0.7) * (defender.blocking ? 0.3 : 1);
    attacker.meter = Math.min(100, attacker.meter + (heavy ? 14 : 9));
    defender.meter = Math.min(100, defender.meter + 7);
    attacker.combo++; attacker.comboTimer = 1.3;
    hitStop = heavy ? 0.09 : 0.045;
    shake = heavy ? 0.5 : 0.22;
    sparks(defender.mesh.position.clone().add(new THREE.Vector3(0, defender.isBoss ? 5 : 3, 0)),
      defender.blocking ? 0xffcc66 : 0xff5522, heavy ? 26 : 15);
    updateHUD();
    if (defender.hp <= 0) ko(attacker, defender);
  }, heavy ? 190 : 120);
}

function special(attacker, defender) {
  if (state !== "fight" || attacker.meter < 50 || attacker.attackCd > 0) return;
  attacker.meter -= 50; attacker.attackCd = 0.8; attacker.swing = 1; attacker.swingKind = "heavy";
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff4400, emissiveIntensity: 3.5 }));
  mesh.position.copy(attacker.mesh.position).add(new THREE.Vector3(attacker.facing * 1.6, attacker.isBoss ? 5 : 3.1, 0));
  scene.add(mesh);
  projectiles.push({ mesh, vx: attacker.facing * 21, from: attacker, to: defender, life: 2.2 });
  updateHUD();
}

function jump(f) {
  if (state === "fight" && f.grounded && !f.dead) { f.vy = 13.5; f.grounded = false; }
}

function ko(winner, loser) {
  loser.hp = 0; loser.dead = true;
  winner.wins++;
  state = "ko"; stateTime = 0;
  showMessage("K.O.");
  shake = 0.9;
  sparks(loser.mesh.position.clone().add(new THREE.Vector3(0, 4, 0)), 0xff3300, 42);
  updateHUD();
}

// ------------------------------------------------------------------ input
const keys = {}, held = { left: false, right: false, block: false };
addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (!F1) return;
  if (e.code === "KeyJ" || e.code === "Space") { strike(F1, F2, "light"); e.preventDefault(); }
  if (e.code === "KeyK") strike(F1, F2, "heavy");
  if (e.code === "KeyL") special(F1, F2);
  if (e.code === "KeyW" || e.code === "ArrowUp") jump(F1);
});
addEventListener("keyup", (e) => { keys[e.code] = false; });

function bindHold(el, on, off) {
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); on(); });
  for (const ev of ["pointerup", "pointercancel"]) el.addEventListener(ev, off);
}
document.querySelectorAll("[data-hold]").forEach((el) => {
  const dir = el.dataset.hold;
  bindHold(el, () => { held[dir] = true; }, () => { held[dir] = false; });
});
bindHold($("btn-block"), () => { held.block = true; }, () => { held.block = false; });
$("btn-jump").addEventListener("pointerdown", (e) => { e.preventDefault(); if (F1) jump(F1); });
$("btn-light").addEventListener("pointerdown", (e) => { e.preventDefault(); if (F1) strike(F1, F2, "light"); });
$("btn-heavy").addEventListener("pointerdown", (e) => { e.preventDefault(); if (F1) strike(F1, F2, "heavy"); });
$("btn-special").addEventListener("pointerdown", (e) => { e.preventDefault(); if (F1) special(F1, F2); });
$("btn-fight").addEventListener("click", startMatch);
$("btn-again").addEventListener("click", startMatch);
$("btn-menu").addEventListener("click", () => {
  $("end-screen").classList.add("hidden");
  $("menu").classList.remove("hidden");
  state = "menu"; renderMenu();
});

// ------------------------------------------------------------------ AI
function bossAI(dt) {
  F2.aiCd -= dt;
  const dist = F1.mesh.position.x - F2.mesh.position.x;
  const adist = Math.abs(dist);
  F2.blocking = false;
  if (F2.aiCd > 0) return;
  const aggression = 0.42 + (F2.character?.bossIndex || 0) * 0.045 + round * 0.1 + (F2.hp < F2.maxHp / 2 ? 0.2 : 0);
  const roll = Math.random();
  if (F2.meter >= 50 && adist > 8 && roll < 0.7) { special(F2, F1); F2.aiCd = 0.9; return; }
  if (adist > 5.6) {
    F2.mesh.position.x += Math.sign(dist) * F2.speed * dt * 3.2;
    if (roll < 0.012) jump(F2);
  } else if (roll < aggression) {
    strike(F2, F1, Math.random() < 0.38 ? "heavy" : "light");
    F2.aiCd = 0.55 + Math.random() * 0.75;
  } else if (roll < aggression + 0.22) {
    F2.blocking = true; F2.aiCd = 0.45;
  } else {
    F2.mesh.position.x -= Math.sign(dist) * F2.speed * dt * 2;
    F2.aiCd = 0.3;
  }
}

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
function animateFighter(f, dt, t) {
  const m = f.mesh;
  // gravity / jump
  if (!f.grounded) {
    f.vy -= 34 * dt;
    m.position.y += f.vy * dt;
    if (m.position.y <= 0) { m.position.y = 0; f.grounded = true; f.vy = 0; }
  }
  m.position.x = THREE.MathUtils.clamp(m.position.x, -STAGE_X, STAGE_X);
  // face opponent
  const foe = f === F1 ? F2 : F1;
  if (foe && !f.dead) f.facing = foe.mesh.position.x >= m.position.x ? 1 : -1;
  m.rotation.y += ((f.facing === 1 ? Math.PI / 2 : -Math.PI / 2) - m.rotation.y) * Math.min(1, dt * 16);
  // idle breathing + swing
  const bob = f.dead ? 0 : Math.sin(t * 3.2 + (f.isBoss ? 2 : 0)) * 0.09;
  m.children.forEach((c) => { if (c !== m.userData.arms?.left && c !== m.userData.arms?.right) c.position.y += 0; });
  m.position.y += bob * dt * 8;
  if (m.position.y < 0 && f.grounded) m.position.y = 0;
  const arms = m.userData.arms;
  if (arms) {
    if (f.swing > 0) {
      f.swing = Math.max(0, f.swing - dt * 3.4);
      const s = Math.sin(f.swing * Math.PI);
      arms.right.rotation.z = -s * (f.swingKind === "heavy" ? 2.5 : 1.8);
      arms.left.rotation.z = s * 0.7;
    } else if (f.blocking) {
      arms.right.rotation.z = -1.15; arms.left.rotation.z = -1.15;
    } else {
      arms.right.rotation.z = Math.sin(t * 3.2) * 0.14 - 0.25;
      arms.left.rotation.z = -Math.sin(t * 3.2) * 0.14 + 0.25;
    }
  }
  if (f.dead) m.rotation.z += ((-Math.PI / 2) - m.rotation.z) * Math.min(1, dt * 5);
  f.attackCd -= dt; f.hurtCd -= dt;
  f.comboTimer -= dt;
  if (f.comboTimer <= 0) f.combo = 0;
}

function tick() {
  requestAnimationFrame(tick);
  let dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  lavaGlow.intensity = 660 + Math.sin(t * 2.4) * 150;
  if (hitStop > 0) { hitStop -= dt; dt *= 0.12; }

  if (state === "intro") {
    stateTime += dt;
    if (stateTime > 1.15 && stateTime <= 1.2) showMessage("FIGHT!");
    if (stateTime > 1.75) { state = "fight"; showMessage(""); }
  } else if (state === "fight") {
    timer -= dt;
    if (timer <= 0) {
      timer = 0;
      ko(F1.hp >= F2.hp ? F1 : F2, F1.hp >= F2.hp ? F2 : F1);
      showMessage("TIME UP");
    }
    // player movement
    F1.blocking = held.block || keys.KeyS || keys.ArrowDown;
    let mx = 0;
    if (held.left || keys.KeyA || keys.ArrowLeft) mx -= 1;
    if (held.right || keys.KeyD || keys.ArrowRight) mx += 1;
    if (mx && !F1.blocking) F1.mesh.position.x += mx * F1.speed * dt;
    // keep fighters from overlapping
    const gap = F2.mesh.position.x - F1.mesh.position.x;
    if (Math.abs(gap) < 2.6) {
      const push = (2.6 - Math.abs(gap)) / 2 * Math.sign(gap || 1);
      F1.mesh.position.x -= push; F2.mesh.position.x += push;
    }
    bossAI(dt);
    updateHUD();
  } else if (state === "ko") {
    stateTime += dt;
    if (stateTime > 2.4) {
      if (F1.wins >= 2) endMatch(true);
      else if (F2.wins >= 2) endMatch(false);
      else { round++; startRound(); }
    }
  }

  if (F1 && F2 && state !== "menu") {
    animateFighter(F1, dt, t);
    animateFighter(F2, dt, t + 1.7);
  }

  // projectiles + particles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.mesh.position.x += p.vx * dt; p.life -= dt;
    let dead = p.life <= 0 || Math.abs(p.mesh.position.x) > STAGE_X + 4;
    if (state === "fight" && Math.abs(p.mesh.position.x - p.to.mesh.position.x) < 1.7 &&
        Math.abs(p.mesh.position.y - (p.to.mesh.position.y + 3)) < 3.4) {
      let dmg = p.from.damage * 2.1;
      if (p.to.blocking && p.to.grounded) dmg *= 0.15;
      p.to.hp -= dmg; p.to.hurtCd = 0.25;
      p.from.combo++; p.from.comboTimer = 1.3;
      shake = Math.max(shake, 0.4);
      sparks(p.mesh.position, 0xff6622, 24);
      updateHUD();
      if (p.to.hp <= 0) ko(p.from, p.to);
      dead = true;
    }
    if (dead) { scene.remove(p.mesh); projectiles.splice(i, 1); }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vel.y -= 16 * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
  }

  // camera: MK side view, tracks midpoint, zooms with distance
  shake = Math.max(0, shake - dt * 2.2);
  const sx = (Math.random() - 0.5) * shake, sy = (Math.random() - 0.5) * shake;
  if (F1 && F2 && state !== "menu") {
    const mid = (F1.mesh.position.x + F2.mesh.position.x) / 2;
    const dist = Math.abs(F2.mesh.position.x - F1.mesh.position.x);
    const camZ = THREE.MathUtils.clamp(17 + dist * 0.85, 19, 34);
    camera.position.lerp(new THREE.Vector3(mid * 0.72 + sx, 6.4 + sy, camZ), Math.min(1, dt * 5));
    camera.lookAt(mid * 0.82, 4.1, 0);
  } else {
    camera.position.set(Math.sin(t * 0.1) * 7, 6.5, 27);
    camera.lookAt(0, 4.2, 0);
  }
  renderer.render(scene, camera);
}

// Menu backdrop fighters
p1 = buildFighter(getCharacter(save.selectedCharacter)); p1.position.set(-7, 0, 0); scene.add(p1);
p2 = buildFighter(BOSSES[Math.min(save.bossProgress, BOSSES.length - 1)]); p2.position.set(7, 0, 0); scene.add(p2);
F1 = makeFighter(p1, 600, 28, 9);
F2 = makeFighter(p2, 950, 30, 5.6, true);
tick();

document.addEventListener("pointerdown", () => {
  if (musicOn && !musicStarted && !$("menu").classList.contains("hidden")) {
    musicStarted = true; menuMusic.play().catch(() => {});
  }
});
document.getElementById("music-btn")?.addEventListener("click", (e) => {
  musicOn = !musicOn;
  e.target.textContent = musicOn ? "🎸 MAIN MENU THEME: ON" : "🔇 MAIN MENU THEME: OFF";
  if (musicOn) { musicStarted = true; menuMusic.play().catch(() => {}); }
  else menuMusic.pause();
});

document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => {
  document.getElementById(b.dataset.go)?.scrollIntoView({ behavior: "smooth" });
}));
setInterval(() => {
  const hw = document.getElementById("hero-wallet"), w = document.getElementById("wallet");
  if (hw && w) hw.textContent = w.textContent;
}, 600);
