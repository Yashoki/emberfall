// Emberfall music engine — procedural heavy metal / rock / punk.
// Every character gets their own theme song, generated from their id:
// riff pattern, scale, tempo, and distortion all differ per fighter.
// JBlack's theme is fast punk-metal with purple-electric lead stabs.
// No audio files needed; everything is synthesized live with WebAudio.

let ctx = null, master = null, timer = null, step = 0, current = null;
let enabled = true;

function ensureCtx() {
  if (ctx) return ctx;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.5;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp); comp.connect(ctx.destination);
  return ctx;
}

function hash(str) {
  let h = 2166136261;
  for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
function rng(seed) { // deterministic per-character randomness
  let s = seed || 1;
  return () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; };
}

// Genre by character: JBlack = punk-metal, bosses = doom/heavy, etc.
export function themeFor(character) {
  if (!character) return { name: "Emberfall Main Theme", genre: "heavy metal", bpm: 142, root: 40, mode: [0, 3, 5, 6, 7, 10], seed: 666 };
  const h = hash(character.id), r = rng(h);
  const genre = character.id === "jblack" ? "punk metal"
    : character.isBoss ? (character.bossIndex > 8 ? "doom metal" : "heavy metal")
    : ["heavy metal", "hard rock", "punk rock", "metalcore"][h % 4];
  return {
    name: `${character.name} — ${character.superpower}`,
    genre,
    bpm: character.id === "jblack" ? 188 : Math.round(118 + r() * 62),
    root: 34 + (h % 8), // drop-tuned MIDI root
    mode: [0, 3, 5, 6, 7, 10], // minor / phrygian flavor
    seed: h,
  };
}

function distortion(amount) {
  const ws = ctx.createWaveShaper();
  const curve = new Float32Array(512);
  for (let i = 0; i < 512; i++) {
    const x = i / 256 - 1;
    curve[i] = Math.tanh(amount * x);
  }
  ws.curve = curve; return ws;
}
const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

function guitar(note, t, dur, gainVal = 0.32) {
  for (const detune of [-6, 6]) { // double-tracked
    const osc = ctx.createOscillator(); osc.type = "sawtooth";
    osc.frequency.value = freq(note); osc.detune.value = detune;
    const shaper = distortion(6);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(shaper); shaper.connect(lp); lp.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
}
function bass(note, t, dur) {
  const osc = ctx.createOscillator(); osc.type = "square"; osc.frequency.value = freq(note - 12);
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.34, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(lp); lp.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function kick(t) {
  const osc = ctx.createOscillator(); osc.type = "sine";
  osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + 0.18);
}
function noiseHit(t, dur, freqHz, gainVal) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freqHz;
  const g = ctx.createGain(); g.gain.value = gainVal;
  src.connect(bp); bp.connect(g); g.connect(master); src.start(t);
}

function playStep(theme, riff, s, t) {
  const sixteenth = 60 / theme.bpm / 4;
  const bar = Math.floor(s / 16) % 8;
  const roots = [0, 0, 0, 3, 0, 0, 5, 3]; // verse/chorus progression
  const root = theme.root + roots[bar];
  const idx = riff[s % 16];
  // palm-muted chug riff + power chord stabs
  if (idx >= 0) {
    const note = root + theme.mode[idx % theme.mode.length] + (idx > 5 ? 12 : 0);
    guitar(note, t, sixteenth * 0.92);
    guitar(note + 7, t, sixteenth * 0.92, 0.2); // fifth = power chord
    bass(root, t, sixteenth * 0.95);
  }
  // drums: punk = driving 8ths, metal = double kick
  const punk = theme.genre.includes("punk");
  if (s % 4 === 0) kick(t);
  if (!punk && (s % 16 === 6 || s % 16 === 14)) kick(t);
  if (punk && s % 2 === 0) kick(t);
  if (s % 8 === 4) noiseHit(t, 0.14, 1900, 0.5); // snare
  noiseHit(t, 0.04, 8200, s % 2 ? 0.1 : 0.16); // hats
  // JBlack purple-electric lead stab every 2 bars
  if (theme.seed === hash("jblack") && s % 32 === 28) {
    guitar(root + 24, t, sixteenth * 3, 0.22);
    guitar(root + 27, t + sixteenth, sixteenth * 3, 0.22);
  }
}

export function playTheme(character) {
  if (!enabled) return null;
  ensureCtx();
  if (ctx.state === "suspended") ctx.resume();
  stopMusic();
  const theme = themeFor(character);
  const r = rng(theme.seed);
  // nu-metal syncopated bounce riff, varied per character
  const base = [0,-1,-1,0,-1,0,-1,-1,0,-1,-1,3,-1,0,5,-1];
  const riff = base.map((v, i) => i % 4 === 0 ? 0
    : (r() < 0.18 ? -1 : (v < 0 && r() < 0.35 ? Math.floor(r() * 6) : v)));
  current = theme; step = 0;
  const sixteenth = 60 / theme.bpm / 4;
  let nextTime = ctx.currentTime + 0.06;
  timer = setInterval(() => {
    while (nextTime < ctx.currentTime + 0.18) {
      playStep(theme, riff, step, nextTime);
      step++; nextTime += sixteenth;
    }
  }, 40);
  return theme;
}
export function stopMusic() { if (timer) { clearInterval(timer); timer = null; } current = null; }
export function setMusicEnabled(on) {
  enabled = on;
  if (!on) stopMusic();
  return enabled;
}
export function musicEnabled() { return enabled; }
export function nowPlaying() { return current; }
