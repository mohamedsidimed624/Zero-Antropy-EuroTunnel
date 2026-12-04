/* =====================================================================
 * SHUTTLE RUSH — Mission sous la Manche
 * Runner arcade en pseudo-3D (Canvas 2D, TypeScript, sans dépendance).
 * Fonce dans le tunnel sous la Manche : change de voie, esquive les
 * obstacles, ramasse les billets et les bonus, active le turbo, et réponds
 * aux quiz en traversant la bonne porte. Objectif : la France !
 * ===================================================================== */

export type GameMode = "classique";
export type GameState = "title" | "playing" | "paused" | "result";

export interface GameResult {
  victory: boolean;
  score: number;
  distanceKm: number;
  coins: number;
  quizCorrect: number;
  quizTotal: number;
  nearMisses: number;
  stars: 0 | 1 | 2 | 3;
  bestScore: number;
  newBest: boolean;
}

export interface GameSnapshot {
  state: GameState;
  score: number;
  progressKm: number;
  speedKmh: number;
  hearts: number;
  lane: number;
}

export interface TunnelGameOptions {
  onFinish?: (r: GameResult) => void;
  onStateChange?: (s: GameState) => void;
  muted?: boolean;
  /** Préfixe de la clé localStorage du record. */
  storageKey?: string;
  /** Mode démo (jury, tests) : les obstacles ne font pas perdre de vie. */
  invincible?: boolean;
}

export interface TunnelGameHandle {
  start(): void;
  pause(): void;
  resume(): void;
  toMenu(): void;
  setMuted(m: boolean): void;
  getSnapshot(): GameSnapshot;
  destroy(): void;
}

/* ----------------------------- Constantes ----------------------------- */

const SEG = 5; // longueur d'un segment (m)
const DRAW = 150; // segments dessinés
const R = 6; // rayon du tunnel
const CEN = 2.5; // hauteur du centre au-dessus du sol
const ALPHA = Math.asin(CEN / R);
const HALF_FLOOR = Math.sqrt(R * R - CEN * CEN);
const LANE = 3.2;
const CAM_BACK = 13;
const CAM_H = 7;
const HIT_Z = 3;
const GOAL = 9000; // longueur de jeu (représente 50,45 km)
const REAL_KM = 50.45;
const ARCH_N = 22;
const QUIZ_AT = [0.15, 0.32, 0.5, 0.66, 0.83];
const DARK_ZONES: [number, number][] = [
  [0.4, 0.455],
  [0.74, 0.785],
];
const CAVERNS: [number, number][] = [
  [0.245, 0.285],
  [0.875, 0.9],
];
const SEA: [number, number] = [0.09, 0.92];
const FONT = '"Trebuchet MS", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const inZone = (p: number, zs: [number, number][]) => zs.some(([a, b]) => p >= a && p < b);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): string =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

/* ------------------------------ Quiz ---------------------------------- */

interface Question {
  q: string;
  good: string;
  bad: [string, string];
  fact: string;
}

const QUESTIONS: Question[] = [
  { q: "Inauguration du tunnel ?", good: "1994", bad: ["1984", "2004"], fact: "Inauguré le 6 mai 1994." },
  { q: "Longueur du tunnel ?", good: "50 km", bad: ["12 km", "200 km"], fact: "50,45 km, dont ~38 km sous la mer." },
  { q: "Combien de tubes ?", good: "3", bad: ["1", "6"], fact: "2 tunnels ferroviaires + 1 galerie de service." },
  { q: "Profondeur maximale ?", good: "75 m", bad: ["5 m", "900 m"], fact: "Environ 75 m sous le niveau de la mer." },
  { q: "Année de la jonction ?", good: "1990", bad: ["1970", "2001"], fact: "Anglais et Français se rejoignent le 1er déc. 1990." },
  { q: "Roche traversée ?", good: "Craie bleue", bad: ["Granite", "Basalte"], fact: "Une craie imperméable, facile à creuser." },
  { q: "Rameaux de secours tous les… ?", good: "375 m", bad: ["10 m", "10 km"], fact: "Ils relient les tubes à la galerie de service." },
  { q: "Pays reliés ?", good: "FR – UK", bad: ["FR – BE", "FR – IE"], fact: "Coquelles (France) – Folkestone (Royaume-Uni)." },
  { q: "Le Shuttle transporte… ?", good: "Véhicules", bad: ["Du charbon", "Des bateaux"], fact: "Voitures, cars et camions avec leurs passagers." },
  { q: "Nombre de tunneliers ?", good: "11", bad: ["2", "50"], fact: "11 tunneliers géants ont creusé le tunnel." },
];

/* ------------------------------ Entités ------------------------------- */

type EType = "coin" | "energy" | "shield" | "magnet" | "x2" | "cart" | "rocks" | "barrier" | "puddle" | "gate";
const OBSTACLES: EType[] = ["cart", "rocks", "barrier"];

interface Ent {
  z: number;
  lane: number;
  x: number;
  type: EType;
  done: boolean;
  label?: string;
  correct?: boolean;
  quiz?: number;
  result?: "ok" | "ko";
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

interface Floater {
  text: string;
  x: number;
  y: number;
  life: number;
  color: string;
  big: boolean;
}

interface Button {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hold?: boolean;
}

/* -------------------------------- Son --------------------------------- */

class Sound {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  music: GainNode | null = null;
  noise: AudioBuffer | null = null;
  muted: boolean;
  nextNote = 0;
  step = 0;

  constructor(muted: boolean) {
    this.muted = muted;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(ctx.destination);
      this.music = ctx.createGain();
      this.music.gain.value = 0.5;
      this.music.connect(this.master);
      const len = Math.floor(ctx.sampleRate * 0.5);
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.nextNote = ctx.currentTime + 0.1;
    } catch {
      this.ctx = null;
    }
  }

  tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, slide = 0, dest?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest ?? this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  hiss(dur: number, vol: number, when = 0, freq = 6000, dest?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx || !this.noise || !this.master) return;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = freq > 2000 ? "highpass" : "lowpass";
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest ?? this.master);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  /** Petite musique synthwave dont le tempo suit la vitesse. */
  tickMusic(tempo: number, intensity: number) {
    const ctx = this.ctx;
    if (!ctx || !this.music) return;
    const bass = [45, 45, 57, 45, 43, 43, 55, 43, 41, 41, 53, 41, 43, 43, 55, 47];
    const lead = [69, 0, 72, 0, 76, 0, 74, 72, 67, 0, 71, 0, 74, 0, 72, 71];
    const stepDur = 60 / tempo / 2;
    if (this.nextNote < ctx.currentTime) this.nextNote = ctx.currentTime + 0.02;
    while (this.nextNote < ctx.currentTime + 0.12) {
      const st = this.step % 16;
      const t = this.nextNote;
      const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
      this.tone(hz(bass[st]), stepDur * 0.9, "sawtooth", 0.07, t, 0, this.music);
      if (st % 4 === 0) this.tone(140, 0.18, "sine", 0.35, t, 0.3, this.music);
      if (st % 2 === 1) this.hiss(0.04, 0.05, t, 7000, this.music);
      if (st % 8 === 4) this.hiss(0.12, 0.09, t, 1800, this.music);
      if (intensity > 0.45 && lead[st]) this.tone(hz(lead[st]), stepDur * 1.6, "square", 0.025, t, 0, this.music);
      this.nextNote += stepDur;
      this.step++;
    }
  }

  coin(pitch: number) {
    this.tone(988 * pitch, 0.08, "square", 0.05);
    this.tone(1319 * pitch, 0.16, "square", 0.05, (this.ctx?.currentTime ?? 0) + 0.06);
  }
  power() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, "triangle", 0.09, (this.ctx?.currentTime ?? 0) + i * 0.05));
  }
  hit() {
    this.hiss(0.4, 0.4, 0, 900);
    this.tone(120, 0.35, "sawtooth", 0.2, 0, 0.4);
  }
  whoosh() {
    this.hiss(0.15, 0.08, 0, 2500);
  }
  near() {
    this.tone(660, 0.1, "triangle", 0.06, 0, 1.6);
  }
  splash() {
    this.hiss(0.3, 0.15, 0, 1200);
  }
  good() {
    [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.18, "square", 0.07, (this.ctx?.currentTime ?? 0) + i * 0.08));
  }
  bad() {
    this.tone(220, 0.25, "sawtooth", 0.1);
    this.tone(165, 0.4, "sawtooth", 0.1, (this.ctx?.currentTime ?? 0) + 0.2);
  }
  boost() {
    this.tone(200, 0.4, "sawtooth", 0.05, 0, 3);
  }
  victory() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.25, "triangle", 0.1, (this.ctx?.currentTime ?? 0) + i * 0.11));
  }
  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.35, "sawtooth", 0.08, (this.ctx?.currentTime ?? 0) + i * 0.18));
  }
  click() {
    this.tone(1200, 0.05, "square", 0.04);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.05);
  }
  destroy() {
    if (this.ctx) void this.ctx.close().catch(() => undefined);
    this.ctx = null;
  }
}

/* ------------------------------ Outils dessin -------------------------- */

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, sz: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + sz * 0.3);
  ctx.bezierCurveTo(x, y, x - sz * 0.5, y, x - sz * 0.5, y + sz * 0.3);
  ctx.bezierCurveTo(x - sz * 0.5, y + sz * 0.6, x, y + sz * 0.75, x, y + sz);
  ctx.bezierCurveTo(x, y + sz * 0.75, x + sz * 0.5, y + sz * 0.6, x + sz * 0.5, y + sz * 0.3);
  ctx.bezierCurveTo(x + sz * 0.5, y, x, y, x, y + sz * 0.3);
  ctx.closePath();
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
}

/* ================================ JEU ================================== */

export function createTunnelGame(canvas: HTMLCanvasElement, opts: TunnelGameOptions = {}): TunnelGameHandle {
  const c2d = canvas.getContext("2d");
  if (!c2d) throw new Error("Canvas 2D indisponible");
  const ctx: CanvasRenderingContext2D = c2d;
  const storageKey = opts.storageKey ?? "shuttle-rush";
  const sound = new Sound(!!opts.muted);

  // Géométrie de l'arche (pré-calculée)
  const archCos: number[] = [];
  const archSin: number[] = [];
  for (let k = 0; k <= ARCH_N; k++) {
    const th = -ALPHA + ((Math.PI + 2 * ALPHA) * k) / ARCH_N;
    archCos.push(Math.cos(th));
    archSin.push(Math.sin(th));
  }

  // Écran
  let W = 800;
  let H = 450;
  let dpr = 1;
  let s = 1;
  let horizon = 0;
  let isTouch = false;
  try {
    isTouch = window.matchMedia("(pointer: coarse)").matches;
  } catch {
    isTouch = false;
  }

  // Piste
  const NSEG = Math.ceil((GOAL + DRAW * SEG + 400) / SEG);
  const curve = new Float32Array(NSEG);
  const segY = new Float32Array(NSEG);

  function buildTrack(seed: number) {
    const r = rng(seed);
    curve.fill(0);
    let i = 70;
    while (i < NSEG) {
      const len = 50 + Math.floor(r() * 110);
      const choices = [0, 0, 0.009, -0.009, 0.016, -0.016, 0.024, -0.024];
      const c = choices[Math.floor(r() * choices.length)];
      for (let j = 0; j < len && i + j < NSEG; j++) curve[i + j] = c * Math.sin((Math.PI * j) / len);
      i += len;
    }
    for (let k = 0; k < NSEG; k++) {
      const z = k * SEG;
      segY[k] = -36 * smooth(150, 1900, z) + 36 * smooth(GOAL - 1700, GOAL - 100, z) + 2.5 * Math.sin(z / 230) * smooth(300, 900, z);
    }
  }

  const yAt = (z: number) => {
    const f = z / SEG;
    const i = clamp(Math.floor(f), 0, NSEG - 2);
    return lerp(segY[i], segY[i + 1], clamp(f - i, 0, 1));
  };

  // État
  let state: GameState = "title";
  let destroyed = false;
  let raf = 0;
  let lastT = 0;
  let time = 0;
  let pos = 0;
  let prevPos = 0;
  let speed = 0;
  let lane = 0;
  let px = 0; // position latérale
  let tilt = 0;
  let hearts = 3;
  let invuln = 0;
  let shield = 0;
  let magnet = 0;
  let x2 = 0;
  let energy = 40;
  let boosting = false;
  let slowT = 0;
  let score = 0;
  let coins = 0;
  let combo = 0;
  let nearMisses = 0;
  let quizCorrect = 0;
  let quizDone = 0;
  let hits = 0;
  let shake = 0;
  let flashT = 0;
  let flashCol = "#fff";
  let ents: Ent[] = [];
  let spawnZ = 0;
  let quizList: Question[] = [];
  let activeQuiz = -1;
  let banner: { text: string; sub: string; t: number; color: string } | null = null;
  const announced = new Set<string>();
  let result: GameResult | null = null;
  let particles: Particle[] = [];
  let floaters: Floater[] = [];
  let r: () => number = Math.random;
  const keys = new Set<string>();
  const holds = new Map<string, number>();
  let buttons: Button[] = [];
  let hoverBtn = "";
  let swipe: { id: number; x: number; y: number; t: number } | null = null;

  // Projection (mise à jour à chaque image)
  let camZ = 0;
  let camX = 0;
  let camY = 0;
  let baseSeg = 0;
  const offs = new Float32Array(DRAW + 2);

  const getBest = () => {
    try {
      return Number(window.localStorage.getItem(`${storageKey}-best`)) || 0;
    } catch {
      return 0;
    }
  };
  const setBest = (v: number) => {
    try {
      window.localStorage.setItem(`${storageKey}-best`, String(v));
    } catch {
      /* indisponible */
    }
  };

  function resize() {
    const b = canvas.getBoundingClientRect();
    W = Math.max(320, b.width || canvas.clientWidth || 800);
    H = Math.max(200, b.height || canvas.clientHeight || 450);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    s = clamp(Math.min(W / 1280, H / 720), 0.45, 1.5);
    horizon = H * 0.34;
  }
  resize();
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null;
  ro?.observe(canvas);

  function setState(ns: GameState) {
    state = ns;
    opts.onStateChange?.(ns);
  }

  /* ------------------------------ Partie ------------------------------ */

  function reset(seed: number) {
    buildTrack(seed);
    r = rng(seed * 7 + 3);
    pos = 0;
    prevPos = 0;
    speed = 30;
    lane = 0;
    px = 0;
    tilt = 0;
    hearts = 3;
    invuln = 0;
    shield = 0;
    magnet = 0;
    x2 = 0;
    energy = 40;
    boosting = false;
    slowT = 0;
    score = 0;
    coins = 0;
    combo = 0;
    nearMisses = 0;
    quizCorrect = 0;
    quizDone = 0;
    hits = 0;
    shake = 0;
    flashT = 0;
    ents = [];
    spawnZ = 160;
    particles = [];
    floaters = [];
    banner = null;
    activeQuiz = -1;
    announced.clear();
    result = null;
    const pool = [...QUESTIONS];
    quizList = [];
    for (let i = 0; i < QUIZ_AT.length; i++) quizList.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  }

  function start() {
    reset(Math.floor(Math.random() * 1e9));
    sound.ensure();
    sound.power();
    showBanner("C'est parti !", "Direction la France 🇫🇷", "#ffd23f", 2.2);
    setState("playing");
  }

  function finish(victory: boolean) {
    if (victory) {
      score += 2000 + hearts * 1000;
      sound.victory();
    } else sound.gameOver();
    score = Math.round(score);
    const best = getBest();
    const newBest = score > best;
    if (newBest) setBest(score);
    let stars: 0 | 1 | 2 | 3 = 0;
    if (victory) {
      stars = 1;
      if (quizCorrect >= 4) stars++;
      if (hits <= 1) stars++;
    }
    result = {
      victory,
      score,
      distanceKm: (Math.min(pos, GOAL) / GOAL) * REAL_KM,
      coins,
      quizCorrect,
      quizTotal: QUIZ_AT.length,
      nearMisses,
      stars: stars as 0 | 1 | 2 | 3,
      bestScore: Math.max(best, score),
      newBest,
    };
    keys.clear();
    holds.clear();
    setState("result");
    opts.onFinish?.(result);
  }

  function showBanner(text: string, sub: string, color: string, t = 2.6) {
    banner = { text, sub, t, color };
  }

  const mult = () => Math.min(8, 1 + Math.floor(combo / 12)) * (x2 > 0 ? 2 : 1);

  /* ------------------------------ Apparition -------------------------- */

  function add(z: number, laneI: number, type: EType, extra: Partial<Ent> = {}) {
    ents.push({ z, lane: laneI, x: laneI * LANE, type, done: false, ...extra });
  }

  function coinLine(z: number, laneI: number, n: number, step = 7) {
    for (let i = 0; i < n; i++) add(z + i * step, laneI, "coin");
  }

  function spawnAhead() {
    while (spawnZ < pos + 780 && spawnZ < GOAL - 150) {
      const z = spawnZ;
      const p = z / GOAL;
      // Quiz : zone dégagée
      const qi = QUIZ_AT.findIndex((q) => z > q * GOAL - 170 && z < q * GOAL + 50);
      if (qi >= 0) {
        const gz = QUIZ_AT[qi] * GOAL;
        if (!ents.some((e) => e.type === "gate" && e.quiz === qi)) {
          const q = quizList[qi];
          const answers = [q.good, q.bad[0], q.bad[1]].sort(() => r() - 0.5);
          answers.forEach((a, i) => add(gz, i - 1, "gate", { label: a, correct: a === q.good, quiz: qi }));
          coinLine(gz - 140, 0, 4, 9);
        }
        spawnZ = gz + 70;
        continue;
      }
      // Cavernes : pluie de bonus
      if (inZone(p, CAVERNS)) {
        for (let l = -1; l <= 1; l++) add(z, l, "coin");
        if (r() < 0.12) add(z + 12, Math.floor(r() * 3) - 1, (["shield", "magnet", "x2", "energy"] as EType[])[Math.floor(r() * 4)]);
        spawnZ += 14;
        continue;
      }
      const dark = inZone(p, DARK_ZONES);
      const L = Math.floor(r() * 3) - 1;
      const other = ((L + 2 + Math.floor(r() * 2)) % 3) - 1;
      const ob = (): EType => (dark ? "cart" : OBSTACLES[Math.floor(r() * OBSTACLES.length)]);
      const roll = r();
      if (roll < 0.22) {
        // ligne de billets, éventuellement en zigzag
        coinLine(z, L, 6);
        if (r() < 0.5) coinLine(z + 48, other, 5);
      } else if (roll < 0.46) {
        add(z, L, ob());
        coinLine(z - 30, other, 4, 8);
      } else if (roll < 0.68 && p > 0.12) {
        const free = L;
        for (let l = -1; l <= 1; l++) if (l !== free) add(z, l, ob());
        coinLine(z - 10, free, 3, 7);
      } else if (roll < 0.8 && p > 0.3) {
        const a = L;
        let b = Math.floor(r() * 3) - 1;
        if (b === a) b = a === 0 ? 1 : 0;
        add(z, a, ob());
        add(z + 36 + (1 - p) * 20, b, ob());
        coinLine(z + 6, b, 3, 8);
      } else if (roll < 0.88 && !dark) {
        add(z, L, "puddle");
        coinLine(z - 20, L, 5, 6);
      } else {
        const pw: EType[] = ["energy", "energy", "shield", "magnet", "x2"];
        add(z, L, pw[Math.floor(r() * pw.length)]);
        coinLine(z - 28, L, 3, 8);
        if (r() < 0.5) add(z + 20, other, ob());
      }
      spawnZ += lerp(92, 50, p) + r() * 26;
    }
  }

  /* ------------------------------ Mise à jour ------------------------- */

  function burst(x: number, y: number, n: number, color: string, spd = 260, size = 4) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = spd * (0.3 + Math.random() * 0.7) * s;
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80 * s, life: 0.6 + Math.random() * 0.4, max: 1, color, size: size * s * (0.6 + Math.random()) });
    }
  }
  function floater(text: string, color: string, big = false, y?: number) {
    floaters.push({ text, x: W / 2 + (px - camX) * 30 * s, y: y ?? H * 0.55, life: 1.1, color, big });
  }

  function update(dt: number) {
    time += dt;
    for (const pt of particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 500 * s * dt;
    }
    particles = particles.filter((pt) => pt.life > 0);
    for (const f of floaters) {
      f.life -= dt;
      f.y -= 70 * s * dt;
    }
    floaters = floaters.filter((f) => f.life > 0);
    if (banner) {
      banner.t -= dt;
      if (banner.t <= 0) banner = null;
    }
    shake = Math.max(0, shake - dt * 2.5);
    flashT = Math.max(0, flashT - dt);

    if (state === "title") {
      pos += 55 * dt;
      if (pos > GOAL * 0.6) pos = 600;
      speed = 55;
      px = Math.sin(time * 0.7) * LANE;
      if (pos < 700) {
        ents = [];
        spawnZ = pos + 120;
      }
      spawnAhead();
      ents = ents.filter((e) => e.z > pos - 5);
      setCamera();
      return;
    }
    if (state !== "playing") return;

    const p = pos / GOAL;
    // Commandes
    const wantBoost = keys.has("ArrowUp") || keys.has("KeyW") || keys.has("KeyZ") || keys.has("ShiftLeft") || keys.has("ShiftRight") || holds.has("boost");
    const brake = keys.has("ArrowDown") || keys.has("KeyS") || holds.has("brake");
    const wasBoost = boosting;
    boosting = wantBoost && energy > 0.5 && !brake;
    if (boosting && !wasBoost) sound.boost();
    if (boosting) energy = Math.max(0, energy - 26 * dt);

    // Vitesse
    let target = lerp(40, 82, smooth(0, 0.95, p));
    if (boosting) target *= 1.5;
    if (brake) target *= 0.6;
    if (slowT > 0) {
      target *= 0.65;
      slowT -= dt;
    }
    const gate = ents.find((e) => e.type === "gate" && !e.done && e.z - pos < 460 && e.z > pos);
    if (gate) target = Math.min(target, 50);
    speed += (target - speed) * Math.min(1, dt * (boosting ? 3 : 1.6));

    prevPos = pos;
    pos += speed * dt;
    score += speed * dt * 0.5 * mult();

    // Déplacement latéral
    const tx = lane * LANE;
    const dx = tx - px;
    const mv = Math.sign(dx) * Math.min(Math.abs(dx), 16 * dt);
    px += mv;
    tilt += (mv / Math.max(dt, 1e-3) / 16 - tilt) * Math.min(1, dt * 12);

    invuln = Math.max(0, invuln - dt);
    shield = Math.max(0, shield - dt);
    magnet = Math.max(0, magnet - dt);
    x2 = Math.max(0, x2 - dt);

    // Annonces de zones
    const announce = (key: string, cond: boolean, text: string, sub: string, color: string) => {
      if (cond && !announced.has(key)) {
        announced.add(key);
        showBanner(text, sub, color, 3);
      }
    };
    announce("sea", p > SEA[0], "Tu passes sous la mer !", "Jusqu'à 75 m sous les vagues", "#4cc9f0");
    DARK_ZONES.forEach(([a], i) => announce("dark" + i, p > a - 0.004, "Panne d'éclairage !", "Suis les billets lumineux", "#ff9f1c"));
    CAVERNS.forEach(([a], i) => announce("cav" + i, p > a, "Caverne de croisement", "Pluie de bonus !", "#c77dff"));
    announce("light", p > 0.955, "La lumière au bout du tunnel !", "Bienvenue en France 🇫🇷", "#ffd23f");

    if (gate && activeQuiz !== gate.quiz && gate.quiz !== undefined) {
      activeQuiz = gate.quiz;
      sound.click();
    }

    spawnAhead();
    collide();

    // Aimant
    if (magnet > 0) {
      for (const e of ents) {
        if (e.type === "coin" && !e.done && e.z - pos < 70 && e.z > pos) e.x += (px - e.x) * Math.min(1, dt * 7);
      }
    }
    ents = ents.filter((e) => e.z > pos - 5);

    // Musique
    sound.tickMusic(118 + speed * 0.6, p);

    setCamera();

    if (pos >= GOAL) finish(true);
  }

  function setCamera() {
    camZ = pos - CAM_BACK;
    camX = px * 0.72;
    camY = yAt(pos) + CAM_H;
  }

  function collide() {
    const hz0 = prevPos + HIT_Z;
    const hz1 = pos + HIT_Z;
    for (const e of ents) {
      if (e.done || e.z <= hz0 || e.z > hz1) continue;
      const d = Math.abs(e.x - px);
      const sxp = W / 2 + (px - camX) * 30 * s;
      const syp = H * 0.72;
      switch (e.type) {
        case "coin":
          if (d < 2.1 || (magnet > 0 && d < 7)) {
            e.done = true;
            coins++;
            combo++;
            score += 20 * mult();
            energy = Math.min(100, energy + 1.2);
            sound.coin(1 + Math.min(combo % 12, 11) * 0.03);
            burst(sxp, syp - 120 * s, 6, "#ffd23f", 200, 3);
          }
          break;
        case "energy":
        case "shield":
        case "magnet":
        case "x2":
          if (d < 2.3) {
            e.done = true;
            sound.power();
            burst(sxp, syp - 120 * s, 18, "#7df9ff", 300, 4);
            if (e.type === "energy") {
              energy = Math.min(100, energy + 35);
              floater("+ ÉNERGIE", "#7df9ff", true);
            } else if (e.type === "shield") {
              shield = 10;
              floater("BOUCLIER", "#4cc9f0", true);
            } else if (e.type === "magnet") {
              magnet = 9;
              floater("AIMANT", "#ff6b6b", true);
            } else {
              x2 = 10;
              floater("SCORE x2", "#c77dff", true);
            }
          }
          break;
        case "puddle":
          if (d < 2.3) {
            e.done = true;
            if (!boosting) slowT = 1;
            sound.splash();
            burst(sxp, syp, 22, "#8ecae6", 330, 4);
          }
          break;
        case "gate": {
          const chosen = Math.round(px / LANE);
          if (e.lane !== chosen) {
            e.done = true;
            continue;
          }
          e.done = true;
          quizDone++;
          const all = ents.filter((g) => g.quiz === e.quiz);
          for (const g of all) {
            g.done = true;
            g.result = g.correct ? "ok" : g === e ? "ko" : undefined;
          }
          const q = quizList[e.quiz ?? 0];
          if (e.correct) {
            quizCorrect++;
            combo += 6;
            score += 1500 * (x2 > 0 ? 2 : 1);
            energy = Math.min(100, energy + 30);
            sound.good();
            flashT = 0.35;
            flashCol = "rgba(128,237,153,0.35)";
            floater("+1500 BONNE RÉPONSE !", "#80ed99", true);
            if (hearts < 3) {
              hearts++;
              floater("+1 VIE ♥", "#ff4d6d", true, H * 0.47);
            }
            showBanner("Bravo !", q.fact, "#80ed99", 3.2);
          } else {
            combo = 0;
            sound.bad();
            flashT = 0.35;
            flashCol = "rgba(255,80,80,0.3)";
            showBanner(`Raté ! C'était « ${q.good} »`, q.fact, "#ff6b6b", 3.6);
          }
          activeQuiz = -1;
          break;
        }
        default: {
          // Obstacles
          if (d < 2.45) {
            e.done = true;
            if (boosting && e.type === "rocks") {
              score += 100 * mult();
              floater("BOUM ! +100", "#ffd23f");
              burst(sxp, syp - 60 * s, 26, "#adb5bd", 380, 5);
              shake = 0.3;
              sound.hit();
              break;
            }
            if (invuln > 0) break;
            if (opts.invincible) {
              shake = 0.3;
              burst(sxp, syp - 80 * s, 20, "#ff9f1c", 300, 4);
              break;
            }
            if (shield > 0) {
              shield = 0;
              invuln = 1;
              sound.hit();
              burst(sxp, syp - 80 * s, 30, "#4cc9f0", 380, 4);
              floater("BOUCLIER BRISÉ", "#4cc9f0", true);
              shake = 0.4;
              break;
            }
            hearts--;
            hits++;
            combo = 0;
            invuln = 1.6;
            speed *= 0.5;
            shake = 0.8;
            flashT = 0.4;
            flashCol = "rgba(255,40,40,0.45)";
            sound.hit();
            burst(sxp, syp - 80 * s, 40, "#ff9f1c", 420, 5);
            if (hearts <= 0) {
              finish(false);
              return;
            }
          } else if (d < 4.6 && speed > 45 && invuln <= 0) {
            nearMisses++;
            combo += 2;
            score += 50 * mult();
            sound.near();
            floater("FRÔLÉ ! +" + 50 * mult(), "#ff9f1c");
          }
        }
      }
    }
  }

  /* -------------------------------- Rendu ----------------------------- */

  interface Proj {
    x: number;
    y: number;
    k: number;
  }
  function proj(x: number, y: number, z: number): Proj {
    const dz = Math.max(0.6, z - camZ);
    const k = (1 / dz) * (W / 2);
    return { x: W / 2 + (x - camX) * k, y: horizon - (y - camY) * k, k };
  }
  function offAt(z: number) {
    const f = z / SEG - baseSeg;
    const n = clamp(Math.floor(f), 0, DRAW);
    return lerp(offs[n], offs[n + 1], clamp(f - n, 0, 1));
  }

  // Palettes
  const LAND_A: RGB = [122, 118, 112];
  const LAND_B: RGB = [104, 101, 97];
  const SEA_A: RGB = [64, 102, 138];
  const SEA_B: RGB = [52, 86, 120];
  const CAV_A: RGB = [104, 70, 150];
  const CAV_B: RGB = [86, 56, 128];
  const FOG: RGB = [10, 14, 24];
  const FLOOR: RGB = [52, 54, 60];

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buttons = [];
    const shx = shake > 0 ? (Math.random() - 0.5) * 22 * shake * s : 0;
    const shy = shake > 0 ? (Math.random() - 0.5) * 22 * shake * s : 0;
    ctx.save();
    ctx.translate(shx, shy);
    drawWorld();
    ctx.restore();
    if (flashT > 0) {
      ctx.fillStyle = flashCol;
      ctx.globalAlpha = clamp(flashT / 0.35, 0, 1);
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    drawFx();
    if (state === "playing" || state === "paused") drawHUD();
    if (state === "title") drawTitle();
    if (state === "paused") drawPause();
    if (state === "result") drawResult();
    canvas.style.cursor = hoverBtn ? "pointer" : "default";
  }

  function drawWorld() {
    baseSeg = Math.floor(camZ / SEG);
    // Décalages de courbe
    let off = 0;
    let d = 0;
    for (let n = 0; n <= DRAW + 1; n++) {
      offs[n] = off;
      const i = clamp(baseSeg + n, 0, NSEG - 1);
      d += curve[i];
      off += d;
    }
    const exitVisible = state !== "title" && GOAL + 30 - camZ < DRAW * SEG;
    // Fond : obscurité au loin, ou lumière de sortie
    ctx.fillStyle = "#05070d";
    ctx.fillRect(-30, -30, W + 60, H + 60);

    const zA0 = baseSeg * SEG;
    const lastN = exitVisible ? Math.min(DRAW, Math.floor((GOAL + 30 - zA0) / SEG)) : DRAW;
    if (exitVisible) {
      const ez = zA0 + (lastN + 1) * SEG;
      const c = proj(offs[Math.min(lastN + 1, DRAW)], yAt(ez) + CEN, ez);
      const rad = R * c.k * 1.05;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, rad * 3);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.3, "#fff6d5");
      g.addColorStop(1, "rgba(255,230,160,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-30, -30, W + 60, H + 60);
    }

    const rails = new Path2D();
    const sleepers = new Path2D();
    const cables: [number, number][][] = [[], []];
    const lamps: { x: number; y: number; k: number; f: number }[] = [];
    const signs: { x: number; y: number; k: number; km: number; f: number }[] = [];

    for (let n = lastN; n >= 0; n--) {
      const i = baseSeg + n;
      if (i < 0 || i >= NSEG - 1) continue;
      let zA = i * SEG;
      const zB = zA + SEG;
      if (zB - camZ < 0.8) continue;
      if (zA - camZ < 0.8) zA = camZ + 0.8;
      const yA = segY[i];
      const yB = segY[i + 1];
      const cA = proj(offs[n], yA + CEN, zA);
      const cB = proj(offs[n + 1], yB + CEN, zB);
      const p = zA / GOAL;
      const fog = Math.pow(n / DRAW, 0.6);
      const sea = smooth(SEA[0] - 0.02, SEA[0] + 0.02, p) * (1 - smooth(SEA[1] - 0.02, SEA[1] + 0.02, p));
      const cav = inZone(p, CAVERNS) ? 1 : 0;
      const stripe = i % 2 === 0;
      const lit = i % 8 === 0 || i % 8 === 1 ? 1.18 : 1;
      let base: RGB = stripe ? [lerp(LAND_A[0], SEA_A[0], sea), lerp(LAND_A[1], SEA_A[1], sea), lerp(LAND_A[2], SEA_A[2], sea)] : [lerp(LAND_B[0], SEA_B[0], sea), lerp(LAND_B[1], SEA_B[1], sea), lerp(LAND_B[2], SEA_B[2], sea)];
      if (cav) base = stripe ? CAV_A : CAV_B;
      base = [base[0] * lit, base[1] * lit, base[2] * lit];
      // Anneau (évidé)
      ctx.beginPath();
      const rA = R * cA.k;
      const rB = R * cB.k;
      for (let k = 0; k <= ARCH_N; k++) {
        const x = cA.x + archCos[k] * rA;
        const y = cA.y - archSin[k] * rA;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      for (let k = ARCH_N; k >= 0; k--) {
        const x = cB.x + archCos[k] * rB;
        const y = cB.y - archSin[k] * rB;
        if (k === ARCH_N) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = mix(base, FOG, fog);
      ctx.fill("evenodd");
      // Sol
      const fA = cA.y + CEN * cA.k;
      const fB = cB.y + CEN * cB.k;
      ctx.beginPath();
      ctx.moveTo(cA.x - HALF_FLOOR * cA.k, fA);
      ctx.lineTo(cA.x + HALF_FLOOR * cA.k, fA);
      ctx.lineTo(cB.x + HALF_FLOOR * cB.k, fB);
      ctx.lineTo(cB.x - HALF_FLOOR * cB.k, fB);
      ctx.closePath();
      ctx.fillStyle = mix(stripe ? FLOOR : [46, 48, 54], FOG, fog);
      ctx.fill();
      // Voies
      for (let l = -1; l <= 1; l++) {
        for (const rx of [-0.75, 0.75]) {
          const xa = cA.x + (l * LANE + rx) * cA.k;
          const xb = cB.x + (l * LANE + rx) * cB.k;
          rails.moveTo(xa, fA);
          rails.lineTo(xb, fB);
        }
        if (stripe) {
          sleepers.moveTo(cA.x + (l * LANE - 1.1) * cA.k, fA);
          sleepers.lineTo(cA.x + (l * LANE + 1.1) * cA.k, fA);
        }
      }
      // Câbles le long des parois
      const ky = 0.2;
      if (n >= 3) cables[0].push([cA.x - Math.sqrt(1 - ky * ky) * rA, cA.y - ky * rA]);
      if (n >= 3) cables[1].push([cA.x + Math.sqrt(1 - ky * ky) * rA, cA.y - ky * rA]);
      if (i % 8 === 0 && n >= 3) lamps.push({ x: cA.x, y: cA.y - rA * 0.97, k: cA.k, f: fog });
      const kmEvery = GOAL / REAL_KM;
      const kmIdx = Math.floor(zA / kmEvery);
      if (n >= 3 && Math.floor((zA - SEG) / kmEvery) !== kmIdx && kmIdx > 0 && kmIdx % 2 === 0) signs.push({ x: cA.x + rA * 0.86, y: cA.y - rA * 0.1, k: cA.k, km: kmIdx, f: fog });
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(190,200,210,0.55)";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.stroke(rails);
    ctx.strokeStyle = "rgba(20,20,24,0.55)";
    ctx.lineWidth = Math.max(1, 3 * s);
    ctx.stroke(sleepers);
    // Câbles
    for (const [cc, col] of [
      [cables[0], "rgba(255,190,60,0.5)"],
      [cables[1], "rgba(80,200,255,0.45)"],
    ] as [[number, number][], string][]) {
      ctx.beginPath();
      cc.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, 2.5 * s);
      ctx.stroke();
    }
    // Lampes
    for (const l of lamps) {
      const a = 1 - l.f;
      const rad = Math.max(3, 1.6 * l.k);
      const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, rad * 3);
      g.addColorStop(0, `rgba(255,240,200,${0.8 * a})`);
      g.addColorStop(1, "rgba(255,240,200,0)");
      ctx.fillStyle = g;
      ctx.fillRect(l.x - rad * 3, l.y - rad * 3, rad * 6, rad * 6);
      ctx.fillStyle = `rgba(255,250,230,${a})`;
      ctx.fillRect(l.x - rad, l.y - rad * 0.2, rad * 2, rad * 0.4 + 1);
    }
    // Panneaux kilométriques
    for (const sg of signs) {
      if (sg.f > 0.7) continue;
      const w = 1.3 * sg.k;
      const h = 0.8 * sg.k;
      ctx.globalAlpha = 1 - sg.f;
      ctx.fillStyle = "#f8f9fa";
      ctx.fillRect(sg.x - w / 2, sg.y - h / 2, w, h);
      ctx.fillStyle = "#14213d";
      ctx.font = `800 ${Math.max(6, 0.5 * sg.k)}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(sg.km), sg.x, sg.y + 1);
      ctx.textBaseline = "alphabetic";
      ctx.globalAlpha = 1;
    }

    // Entités (du plus loin au plus proche)
    const vis = ents.filter((e) => !(e.done && e.type !== "gate") && e.z > pos + HIT_Z - 0.5 && e.z - camZ < DRAW * SEG).sort((a, b) => b.z - a.z);
    for (const e of vis) drawEnt(e);

    // Vitesse : traînées
    if (state === "playing" && (boosting || speed > 70)) {
      const a = boosting ? 0.35 : 0.12;
      ctx.strokeStyle = `rgba(200,240,255,${a})`;
      ctx.lineWidth = 2 * s;
      const cx = W / 2;
      const cy = horizon;
      for (let k = 0; k < 26; k++) {
        const ang = (k / 26) * Math.PI * 2 + k;
        const t = (time * (boosting ? 3 : 1.6) + k * 0.37) % 1;
        const r0 = (0.25 + t) * Math.max(W, H) * 0.6;
        const r1 = r0 + 60 * s * (0.5 + t);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.stroke();
      }
    }

    drawTrain();

    // Panne d'éclairage
    const p = pos / GOAL;
    let dark = 0;
    for (const [a, b] of DARK_ZONES) dark = Math.max(dark, smooth(a - 0.006, a, p) * (1 - smooth(b, b + 0.006, p)));
    if (dark > 0 && state !== "title") {
      const tp = proj(px, yAt(pos) + 2, pos + 2);
      const g = ctx.createRadialGradient(tp.x, horizon + 20 * s, 30 * s, tp.x, horizon + 40 * s, Math.max(W, H) * 0.55);
      g.addColorStop(0, `rgba(0,0,0,${0.15 * dark})`);
      g.addColorStop(0.35, `rgba(0,0,0,${0.75 * dark})`);
      g.addColorStop(1, `rgba(0,0,0,${0.96 * dark})`);
      ctx.fillStyle = g;
      ctx.fillRect(-30, -30, W + 60, H + 60);
      // Éléments lumineux visibles dans le noir
      for (const e of vis) {
        if (e.type === "coin" || e.type === "cart" || e.type === "energy" || e.type === "shield" || e.type === "magnet" || e.type === "x2") {
          const pr = proj(e.x + offAt(e.z), yAt(e.z) + (e.type === "cart" ? 2.7 : 1.2), e.z);
          const rad = Math.max(4, (e.type === "cart" ? 1.2 : 0.8) * pr.k);
          const col = e.type === "cart" ? (Math.floor(time * 6) % 2 ? "255,120,0" : "255,200,0") : e.type === "coin" ? "255,215,64" : "125,249,255";
          const gg = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, rad * 2.5);
          gg.addColorStop(0, `rgba(${col},${0.9 * dark})`);
          gg.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = gg;
          ctx.fillRect(pr.x - rad * 2.5, pr.y - rad * 2.5, rad * 5, rad * 5);
        }
      }
      drawTrainLights(dark);
    }
  }

  function drawEnt(e: Ent) {
    const x = e.x + offAt(e.z);
    const y = yAt(e.z);
    const b = proj(x, y, e.z);
    const k = b.k;
    if (b.y < -50 || k < 0.4) return;
    const fog = clamp((e.z - camZ) / (DRAW * SEG), 0, 1);
    ctx.save();
    ctx.globalAlpha = 1 - Math.pow(fog, 2);
    switch (e.type) {
      case "coin": {
        const cy = b.y - 1.3 * k + Math.sin(time * 5 + e.z) * 0.15 * k;
        const w = Math.abs(Math.cos(time * 4 + e.z * 0.3)) * 0.75 * k + 0.08 * k;
        const g = ctx.createRadialGradient(b.x, cy, 0, b.x, cy, 1.4 * k);
        g.addColorStop(0, "rgba(255,215,64,0.45)");
        g.addColorStop(1, "rgba(255,215,64,0)");
        ctx.fillStyle = g;
        ctx.fillRect(b.x - 1.4 * k, cy - 1.4 * k, 2.8 * k, 2.8 * k);
        ctx.fillStyle = "#ffb703";
        ctx.beginPath();
        ctx.ellipse(b.x, cy, w, 0.75 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.ellipse(b.x, cy, w * 0.68, 0.52 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "energy":
      case "shield":
      case "magnet":
      case "x2": {
        const cy = b.y - 1.6 * k + Math.sin(time * 4) * 0.2 * k;
        const col = e.type === "energy" ? "#4cc9f0" : e.type === "shield" ? "#3a86ff" : e.type === "magnet" ? "#ef476f" : "#9d4edd";
        const g = ctx.createRadialGradient(b.x, cy, 0, b.x, cy, 2 * k);
        g.addColorStop(0, col + "aa");
        g.addColorStop(1, col + "00");
        ctx.fillStyle = g;
        ctx.fillRect(b.x - 2 * k, cy - 2 * k, 4 * k, 4 * k);
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + time;
          ctx.lineTo(b.x + Math.cos(a) * 0.95 * k, cy + Math.sin(a) * 0.95 * k);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, 0.1 * k);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = `900 ${Math.max(7, 0.9 * k)}px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(e.type === "energy" ? "⚡" : e.type === "shield" ? "◈" : e.type === "magnet" ? "U" : "x2", b.x, cy + 0.05 * k);
        ctx.textBaseline = "alphabetic";
        break;
      }
      case "cart": {
        const w = 2.7 * k;
        const h = 2.3 * k;
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, w * 0.6, 0.3 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f77f00";
        rr(ctx, b.x - w / 2, b.y - h - 0.3 * k, w, h, 0.2 * k);
        ctx.fill();
        ctx.fillStyle = "#d35400";
        ctx.fillRect(b.x - w / 2, b.y - h * 0.45, w, h * 0.12);
        // Bandes de danger
        ctx.save();
        ctx.beginPath();
        ctx.rect(b.x - w / 2, b.y - h * 0.32, w, h * 0.22);
        ctx.clip();
        for (let i = -4; i < 8; i++) {
          ctx.fillStyle = i % 2 ? "#111" : "#ffd23f";
          ctx.beginPath();
          const sx = b.x - w / 2 + i * 0.4 * k;
          ctx.moveTo(sx, b.y - h * 0.1);
          ctx.lineTo(sx + 0.4 * k, b.y - h * 0.1);
          ctx.lineTo(sx + 0.8 * k, b.y - h * 0.32);
          ctx.lineTo(sx + 0.4 * k, b.y - h * 0.32);
          ctx.fill();
        }
        ctx.restore();
        ctx.fillStyle = "#222";
        ctx.fillRect(b.x - w * 0.42, b.y - 0.35 * k, 0.5 * k, 0.35 * k);
        ctx.fillRect(b.x + w * 0.42 - 0.5 * k, b.y - 0.35 * k, 0.5 * k, 0.35 * k);
        const on = Math.floor(time * 6) % 2 === 0;
        ctx.fillStyle = on ? "#ffea00" : "#ff7b00";
        ctx.beginPath();
        ctx.arc(b.x, b.y - h - 0.55 * k, 0.28 * k, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "rocks": {
        const pts: [number, number, number, string][] = [
          [-0.8, 0.55, 0.75, "#6c757d"],
          [0.75, 0.5, 0.7, "#868e96"],
          [0, 0.95, 0.95, "#7d8790"],
          [-0.3, 1.55, 0.55, "#949ca4"],
          [0.45, 1.35, 0.5, "#6c757d"],
        ];
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, 1.6 * k, 0.3 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        for (const [ox, oy, rad, col] of pts) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(b.x + ox * k, b.y - oy * k, rad * k, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.arc(b.x + (ox - rad * 0.3) * k, b.y - (oy + rad * 0.3) * k, rad * 0.4 * k, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "barrier": {
        const w = 2.8 * k;
        ctx.fillStyle = "#495057";
        ctx.fillRect(b.x - w / 2, b.y - 1.9 * k, 0.18 * k, 1.9 * k);
        ctx.fillRect(b.x + w / 2 - 0.18 * k, b.y - 1.9 * k, 0.18 * k, 1.9 * k);
        ctx.save();
        rr(ctx, b.x - w / 2, b.y - 2.1 * k, w, 0.75 * k, 0.1 * k);
        ctx.clip();
        for (let i = -2; i < 10; i++) {
          ctx.fillStyle = i % 2 ? "#ffffff" : "#e63946";
          ctx.beginPath();
          const sx = b.x - w / 2 + i * 0.45 * k;
          ctx.moveTo(sx, b.y - 1.35 * k);
          ctx.lineTo(sx + 0.45 * k, b.y - 1.35 * k);
          ctx.lineTo(sx + 0.9 * k, b.y - 2.1 * k);
          ctx.lineTo(sx + 0.45 * k, b.y - 2.1 * k);
          ctx.fill();
        }
        ctx.restore();
        const on = Math.floor(time * 4) % 2 === 0;
        for (const sx of [-1, 1]) {
          ctx.fillStyle = on === sx > 0 ? "#ff3b3b" : "#5c0000";
          ctx.beginPath();
          ctx.arc(b.x + sx * w * 0.35, b.y - 2.35 * k, 0.2 * k, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "puddle": {
        ctx.fillStyle = "rgba(76,201,240,0.55)";
        ctx.beginPath();
        ctx.ellipse(b.x, b.y - 0.05 * k, 1.5 * k, 0.35 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = Math.max(1, 0.06 * k);
        ctx.beginPath();
        ctx.ellipse(b.x, b.y - 0.05 * k, (0.5 + ((time * 0.8) % 1)) * k, (0.12 + ((time * 0.8) % 1) * 0.2) * k, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Gouttes du plafond
        const dy = ((time * 2 + e.z) % 1) * 4 * k;
        ctx.fillStyle = "rgba(160,220,255,0.8)";
        ctx.fillRect(b.x - 0.05 * k, b.y - 5 * k + dy, 0.1 * k, 0.35 * k);
        break;
      }
      case "gate": {
        const w = 2.9 * k;
        const h = 1.6 * k;
        const top = b.y - 4.3 * k;
        const col = e.result === "ok" ? "#2b9348" : e.result === "ko" ? "#c1121f" : "#1d4ed8";
        ctx.fillStyle = "#adb5bd";
        ctx.fillRect(b.x - w / 2, top, 0.15 * k, 4.3 * k);
        ctx.fillRect(b.x + w / 2 - 0.15 * k, top, 0.15 * k, 4.3 * k);
        ctx.fillStyle = col;
        rr(ctx, b.x - w / 2, top, w, h, 0.25 * k);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, 0.08 * k);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        let fs = 0.62 * k;
        ctx.font = `900 ${fs}px ${FONT}`;
        while (ctx.measureText(e.label ?? "").width > w * 0.88 && fs > 4) {
          fs *= 0.9;
          ctx.font = `900 ${fs}px ${FONT}`;
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(e.label ?? "", b.x, top + h / 2);
        ctx.textBaseline = "alphabetic";
        // Rideau lumineux
        ctx.fillStyle = col === "#1d4ed8" ? "rgba(76,201,240,0.12)" : col === "#2b9348" ? "rgba(128,237,153,0.2)" : "rgba(255,80,80,0.2)";
        ctx.fillRect(b.x - w / 2 + 0.15 * k, top + h, w - 0.3 * k, 4.3 * k - h);
        break;
      }
    }
    ctx.restore();
  }

  function trainBox() {
    const p = proj(px + offAt(pos + 1), yAt(pos + 1), pos + 1);
    const k = p.k;
    return { x: p.x, y: p.y, k, w: 2.9 * k, h: 3.5 * k };
  }

  function drawTrain() {
    const t = trainBox();
    const blink = invuln > 0 && Math.floor(time * 14) % 2 === 0;
    if (blink) return;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(-tilt * 0.08);
    const w = t.w;
    const h = t.h;
    // Ombre
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.62, 0.32 * t.k, 0, 0, Math.PI * 2);
    ctx.fill();
    // Turbo : flammes bleues
    if (boosting && state === "playing") {
      for (const sx of [-0.32, 0.32]) {
        const fl = (0.6 + Math.random() * 0.5) * t.k;
        const g = ctx.createRadialGradient(sx * w, -0.4 * t.k, 0, sx * w, -0.4 * t.k, fl * 1.6);
        g.addColorStop(0, "rgba(180,240,255,0.95)");
        g.addColorStop(0.4, "rgba(76,201,240,0.6)");
        g.addColorStop(1, "rgba(76,201,240,0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx * w - fl * 1.6, -0.4 * t.k - fl * 1.6, fl * 3.2, fl * 3.2);
      }
    }
    // Caisse
    const body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    body.addColorStop(0, "#cfd6dc");
    body.addColorStop(0.18, "#f8f9fa");
    body.addColorStop(0.82, "#f1f3f5");
    body.addColorStop(1, "#b8c1c8");
    ctx.fillStyle = body;
    rr(ctx, -w / 2, -h, w, h - 0.35 * t.k, 0.35 * t.k);
    ctx.fill();
    // Toit
    ctx.fillStyle = "#adb5bd";
    rr(ctx, -w * 0.46, -h - 0.15 * t.k, w * 0.92, 0.35 * t.k, 0.15 * t.k);
    ctx.fill();
    // Vitre arrière avec une voiture à bord
    ctx.fillStyle = "#1b263b";
    rr(ctx, -w * 0.36, -h * 0.86, w * 0.72, h * 0.36, 0.2 * t.k);
    ctx.fill();
    ctx.fillStyle = "#e63946";
    rr(ctx, -w * 0.22, -h * 0.66, w * 0.44, h * 0.14, 0.15 * t.k);
    ctx.fill();
    rr(ctx, -w * 0.15, -h * 0.76, w * 0.3, h * 0.12, 0.12 * t.k);
    ctx.fill();
    // Bandes
    ctx.fillStyle = "#1f5aa6";
    ctx.fillRect(-w / 2, -h * 0.42, w, h * 0.12);
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(-w / 2, -h * 0.28, w, h * 0.05);
    // Feux arrière
    for (const sx of [-0.38, 0.38]) {
      ctx.fillStyle = "#ff2e2e";
      rr(ctx, sx * w - 0.22 * t.k, -h * 0.2, 0.44 * t.k, 0.22 * t.k, 0.08 * t.k);
      ctx.fill();
      const g = ctx.createRadialGradient(sx * w, -h * 0.09, 0, sx * w, -h * 0.09, 0.8 * t.k);
      g.addColorStop(0, "rgba(255,46,46,0.5)");
      g.addColorStop(1, "rgba(255,46,46,0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx * w - 0.8 * t.k, -h * 0.09 - 0.8 * t.k, 1.6 * t.k, 1.6 * t.k);
    }
    // Bogies
    ctx.fillStyle = "#212529";
    ctx.fillRect(-w * 0.44, -0.4 * t.k, w * 0.25, 0.4 * t.k);
    ctx.fillRect(w * 0.19, -0.4 * t.k, w * 0.25, 0.4 * t.k);
    // Bouclier
    if (shield > 0 && (shield > 2 || Math.floor(time * 8) % 2 === 0)) {
      ctx.strokeStyle = "rgba(76,201,240,0.9)";
      ctx.lineWidth = 3 * s;
      ctx.fillStyle = "rgba(76,201,240,0.15)";
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.5, w * 0.78, h * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTrainLights(a: number) {
    const t = trainBox();
    const g = ctx.createRadialGradient(t.x, horizon + 30 * s, 0, t.x, horizon + 30 * s, 260 * s);
    g.addColorStop(0, `rgba(255,245,210,${0.18 * a})`);
    g.addColorStop(1, "rgba(255,245,210,0)");
    ctx.fillStyle = g;
    ctx.fillRect(t.x - 260 * s, horizon - 230 * s, 520 * s, 520 * s);
  }

  function drawFx() {
    for (const pt of particles) {
      ctx.globalAlpha = clamp(pt.life / 0.6, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    for (const f of floaters) {
      ctx.globalAlpha = clamp(f.life / 0.5, 0, 1);
      ctx.font = `900 ${(f.big ? 26 : 18) * s}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4 * s;
      ctx.strokeStyle = "rgba(0,0,0,0.7)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  /* -------------------------------- HUD ------------------------------- */

  function pill(x: number, y: number, w: number, h: number, bg = "rgba(8,12,24,0.72)") {
    ctx.fillStyle = bg;
    rr(ctx, x, y, w, h, h / 2);
    ctx.fill();
  }

  function addButton(b: Button, label: string, style: "primary" | "ghost" | "round" = "primary") {
    buttons.push(b);
    const hot = hoverBtn === b.id || holds.has(b.id);
    if (style === "round") {
      ctx.fillStyle = hot ? "rgba(255,255,255,0.3)" : "rgba(8,12,24,0.6)";
      ctx.beginPath();
      ctx.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = style === "primary" ? (hot ? "#ffe066" : "#ffd23f") : hot ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)";
      rr(ctx, b.x, b.y, b.w, b.h, 14 * s);
      ctx.fill();
      if (style === "ghost") {
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.fillStyle = style === "primary" ? "#1a1033" : "#fff";
    ctx.font = `900 ${Math.min(20 * s, b.h * 0.4)}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.textBaseline = "alphabetic";
  }

  function drawHUD() {
    const m = mult();
    // Score
    pill(14 * s, 14 * s, 230 * s, 58 * s);
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = `800 ${10 * s}px ${FONT}`;
    ctx.fillText("SCORE", 34 * s, 33 * s);
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${26 * s}px ${FONT}`;
    ctx.fillText(Math.floor(score).toLocaleString("fr-FR"), 34 * s, 61 * s);
    // Multiplicateur
    const mx = 170 * s;
    ctx.fillStyle = m >= 4 ? "#ff006e" : m >= 2 ? "#fb5607" : "rgba(255,255,255,0.15)";
    rr(ctx, mx, 24 * s, 62 * s, 38 * s, 12 * s);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = `900 ${20 * s * (1 + (m > 1 ? 0.05 * Math.sin(time * 10) : 0))}px ${FONT}`;
    ctx.fillText("x" + m, mx + 31 * s, 51 * s);
    // Combo
    const cp = (combo % 12) / 12;
    pill(14 * s, 78 * s, 230 * s, 10 * s, "rgba(255,255,255,0.12)");
    ctx.fillStyle = "#ffd23f";
    rr(ctx, 14 * s, 78 * s, Math.max(10 * s, 230 * s * (m >= 8 ? 1 : cp)), 10 * s, 5 * s);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.font = `700 ${10 * s}px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillText(`🎫 ${coins} billets · combo ${combo}`, 16 * s, 104 * s);

    // Progression
    const p = clamp(pos / GOAL, 0, 1);
    const bw = Math.min(440 * s, W - 560 * s);
    if (bw > 120 * s) {
      const bx = (W - bw) / 2;
      pill(bx - 16 * s, 14 * s, bw + 32 * s, 58 * s);
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      rr(ctx, bx, 44 * s, bw, 8 * s, 4 * s);
      ctx.fill();
      const sea0 = bx + bw * SEA[0];
      const sea1 = bx + bw * SEA[1];
      ctx.fillStyle = "rgba(76,201,240,0.45)";
      ctx.fillRect(sea0, 44 * s, sea1 - sea0, 8 * s);
      ctx.fillStyle = "#ffd23f";
      rr(ctx, bx, 44 * s, Math.max(8 * s, bw * p), 8 * s, 4 * s);
      ctx.fill();
      for (const q of QUIZ_AT) {
        ctx.fillStyle = q < p ? "#80ed99" : "#ffffff";
        ctx.beginPath();
        ctx.arc(bx + bw * q, 48 * s, 3.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(bx + bw * p, 48 * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `800 ${11 * s}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText("🇬🇧", bx - 4 * s, 34 * s);
      ctx.textAlign = "right";
      ctx.fillText("🇫🇷", bx + bw + 4 * s, 34 * s);
      ctx.textAlign = "center";
      const depth = Math.round(-yAt(pos) * 2);
      ctx.fillText(`km ${(p * REAL_KM).toFixed(1).replace(".", ",")} · ${depth > 2 ? depth + " m sous la mer" : "à l'air libre"} · ${Math.round(speed * 3.6)} km/h`, bx + bw / 2, 34 * s);
    }

    // Cœurs, énergie, bonus
    const rx = W - 214 * s;
    pill(rx, 14 * s, 200 * s, 58 * s);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < hearts ? "#ff4d6d" : "rgba(255,255,255,0.18)";
      heart(ctx, rx + 32 * s + i * 30 * s, 22 * s, 22 * s);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    rr(ctx, rx + 110 * s, 30 * s, 74 * s, 26 * s, 8 * s);
    ctx.fill();
    ctx.fillStyle = energy > 25 ? "#4cc9f0" : "#ff9f1c";
    rr(ctx, rx + 110 * s, 30 * s, Math.max(6 * s, 74 * s * (energy / 100)), 26 * s, 8 * s);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${12 * s}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("⚡ TURBO", rx + 147 * s, 48 * s);
    let ix = rx + 200 * s;
    const pws: [number, number, string, string][] = [
      [shield, 10, "◈", "#3a86ff"],
      [magnet, 9, "U", "#ef476f"],
      [x2, 10, "x2", "#9d4edd"],
    ];
    for (const [v, max, lbl, col] of pws) {
      if (v <= 0) continue;
      ix -= 44 * s;
      const cx = ix + 20 * s;
      const cy = 100 * s;
      ctx.fillStyle = "rgba(8,12,24,0.7)";
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.arc(cx, cy, 16 * s, -Math.PI / 2, -Math.PI / 2 + (v / max) * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${13 * s}px ${FONT}`;
      ctx.fillText(lbl, cx, cy + 5 * s);
    }

    // Quiz actif
    const gate = ents.find((e) => e.type === "gate" && !e.done && e.z > pos);
    if (gate && gate.quiz !== undefined && gate.z - pos < 460) {
      const q = quizList[gate.quiz];
      const gates = ents.filter((e) => e.quiz === gate.quiz).sort((a, b) => a.lane - b.lane);
      const qw = Math.min(620 * s, W - 30 * s);
      const qx = (W - qw) / 2;
      const qy = 122 * s;
      ctx.fillStyle = "rgba(29,78,216,0.92)";
      rr(ctx, qx, qy, qw, 92 * s, 18 * s);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffd23f";
      ctx.font = `900 ${11 * s}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText(`QUIZ ${gate.quiz + 1}/${QUIZ_AT.length} · PASSE PAR LA BONNE PORTE · ${Math.max(0, Math.ceil((gate.z - pos) / Math.max(speed, 1)))} s`, W / 2, qy + 20 * s);
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${22 * s}px ${FONT}`;
      ctx.fillText(q.q, W / 2, qy + 48 * s);
      ctx.font = `800 ${13 * s}px ${FONT}`;
      const lbls = ["◀ ", "▲ ", "▶ "];
      gates.forEach((g, i) => {
        const cx = qx + qw * (0.2 + i * 0.3);
        const sel = Math.round(px / LANE) === g.lane;
        ctx.fillStyle = sel ? "#ffd23f" : "rgba(255,255,255,0.15)";
        rr(ctx, cx - 80 * s, qy + 60 * s, 160 * s, 24 * s, 12 * s);
        ctx.fill();
        ctx.fillStyle = sel ? "#1a1033" : "#fff";
        ctx.fillText(lbls[i] + (g.label ?? ""), cx, qy + 77 * s);
      });
    }

    // Bannière
    if (banner) {
      const a = clamp(Math.min(banner.t * 2, 1), 0, 1);
      const yb = gate && gate.z - pos < 460 ? H * 0.62 : H * 0.3;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = "center";
      const sc = 1 + Math.max(0, banner.t - 2.3) * 0.6;
      ctx.font = `900 ${34 * s * sc}px ${FONT}`;
      ctx.lineWidth = 6 * s;
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.strokeText(banner.text, W / 2, yb);
      ctx.fillStyle = banner.color;
      ctx.fillText(banner.text, W / 2, yb);
      ctx.font = `700 ${16 * s}px ${FONT}`;
      ctx.lineWidth = 4 * s;
      ctx.strokeText(banner.sub, W / 2, yb + 28 * s);
      ctx.fillStyle = "#fff";
      ctx.fillText(banner.sub, W / 2, yb + 28 * s);
      ctx.restore();
    }

    // Commandes
    addButton({ id: "pause", x: W - 58 * s, y: H - 58 * s, w: 44 * s, h: 44 * s }, "❚❚", "round");
    addButton({ id: "mute", x: W - 110 * s, y: H - 58 * s, w: 44 * s, h: 44 * s }, sound.muted ? "🔇" : "🔊", "round");
    if (isTouch) {
      addButton({ id: "boost", x: W - 120 * s, y: H - 196 * s, w: 96 * s, h: 96 * s, hold: true }, "TURBO", "round");
      addButton({ id: "brake", x: 24 * s, y: H - 150 * s, w: 80 * s, h: 80 * s, hold: true }, "FREIN", "round");
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = `700 ${11 * s}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText("Glisse ou touche à gauche / à droite pour changer de voie", W / 2, H - 14 * s);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = `700 ${11 * s}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText("← → changer de voie · ↑ turbo · ↓ freiner · P pause · M son", 16 * s, H - 14 * s);
    }
  }

  /* ------------------------------ Écrans ------------------------------ */

  function drawTitle() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(10,6,30,0.55)");
    g.addColorStop(0.6, "rgba(10,6,30,0.3)");
    g.addColorStop(1, "rgba(10,6,30,0.85)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    const ty = H * 0.25;
    ctx.save();
    ctx.translate(W / 2, ty);
    ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.font = `900 ${Math.min(92 * s, W * 0.11)}px ${FONT}`;
    ctx.lineWidth = 10 * s;
    ctx.strokeStyle = "#1a1033";
    ctx.strokeText("SHUTTLE RUSH", 0, 0);
    const tg = ctx.createLinearGradient(0, -70 * s, 0, 10 * s);
    tg.addColorStop(0, "#ffe066");
    tg.addColorStop(1, "#ff7b00");
    ctx.fillStyle = tg;
    ctx.fillText("SHUTTLE RUSH", 0, 0);
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.font = `800 ${20 * s}px ${FONT}`;
    ctx.fillText("Mission sous la Manche · 50 km jusqu'à la France", W / 2, ty + 40 * s);
    const pulse = 1 + 0.04 * Math.sin(time * 5);
    const bw = 260 * s * pulse;
    const bh = 70 * s * pulse;
    addButton({ id: "play", x: W / 2 - bw / 2, y: H * 0.47 - bh / 2, w: bw, h: bh }, "▶  JOUER", "primary");
    const best = getBest();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = `700 ${14 * s}px ${FONT}`;
    ctx.fillText(best ? `Record : ${best.toLocaleString("fr-FR")}` : "Entrée pour jouer", W / 2, H * 0.47 + bh / 2 + 26 * s);
    // Légende
    const items: [string, string, string][] = [
      ["#ffd23f", "Billets", "points + combo"],
      ["#4cc9f0", "Bonus", "turbo, bouclier, aimant, x2"],
      ["#f77f00", "Obstacles", "esquive-les !"],
      ["#1d4ed8", "Quiz", "passe par la bonne porte"],
    ];
    const cw = Math.min(210 * s, (W - 40 * s) / 4);
    const sx0 = W / 2 - (cw * items.length) / 2;
    const iy = H * 0.72;
    items.forEach(([col, t, d], i) => {
      const cx = sx0 + cw * i + cw / 2;
      ctx.fillStyle = "rgba(8,12,24,0.7)";
      rr(ctx, cx - cw / 2 + 6 * s, iy, cw - 12 * s, 70 * s, 14 * s);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, iy + 20 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${13 * s}px ${FONT}`;
      ctx.fillText(t, cx, iy + 46 * s);
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = `600 ${10 * s}px ${FONT}`;
      ctx.fillText(d, cx, iy + 61 * s);
    });
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = `700 ${12 * s}px ${FONT}`;
    ctx.fillText(isTouch ? "Glisse à gauche / à droite · TURBO pour accélérer" : "← → changer de voie · ↑ turbo · ↓ freiner", W / 2, H - 18 * s);
    addButton({ id: "mute", x: W - 58 * s, y: 14 * s, w: 44 * s, h: 44 * s }, sound.muted ? "🔇" : "🔊", "round");
  }

  function drawPause() {
    ctx.fillStyle = "rgba(6,8,20,0.65)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${40 * s}px ${FONT}`;
    ctx.fillText("PAUSE", W / 2, H * 0.34);
    const bw = 230 * s;
    const bh = 54 * s;
    addButton({ id: "resume", x: W / 2 - bw / 2, y: H * 0.41, w: bw, h: bh }, "Reprendre", "primary");
    addButton({ id: "restart", x: W / 2 - bw / 2, y: H * 0.41 + bh + 12 * s, w: bw, h: bh }, "Recommencer", "ghost");
    addButton({ id: "menu", x: W / 2 - bw / 2, y: H * 0.41 + 2 * (bh + 12 * s), w: bw, h: bh }, "Menu", "ghost");
  }

  function drawResult() {
    if (!result) return;
    const res = result;
    ctx.fillStyle = "rgba(6,8,20,0.72)";
    ctx.fillRect(0, 0, W, H);
    const pw = Math.min(520 * s, W - 30 * s);
    const ph = Math.min(H - 30 * s, 420 * s);
    const pxl = (W - pw) / 2;
    const py = (H - ph) / 2;
    ctx.fillStyle = "rgba(20,14,48,0.96)";
    rr(ctx, pxl, py, pw, ph, 24 * s);
    ctx.fill();
    ctx.strokeStyle = res.victory ? "#ffd23f" : "#ff4d6d";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = "center";
    let y = py + 50 * s;
    ctx.fillStyle = res.victory ? "#ffd23f" : "#ff4d6d";
    ctx.font = `900 ${30 * s}px ${FONT}`;
    ctx.fillText(res.victory ? "Bienvenue en France ! 🇫🇷" : "Shuttle immobilisé !", W / 2, y);
    y += 22 * s;
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = `600 ${13 * s}px ${FONT}`;
    ctx.fillText(res.victory ? "Traversée réussie sous la Manche" : `Arrêté au km ${res.distanceKm.toFixed(1).replace(".", ",")} sur 50`, W / 2, y);
    y += 40 * s;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < res.stars ? "#ffd23f" : "rgba(255,255,255,0.15)";
      star(ctx, W / 2 + (i - 1) * 50 * s, y, 20 * s);
      ctx.fill();
    }
    y += 62 * s;
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${46 * s}px ${FONT}`;
    ctx.fillText(res.score.toLocaleString("fr-FR"), W / 2, y);
    y += 24 * s;
    ctx.font = `800 ${13 * s}px ${FONT}`;
    ctx.fillStyle = res.newBest ? "#80ed99" : "rgba(255,255,255,0.6)";
    ctx.fillText(res.newBest ? "★ NOUVEAU RECORD ★" : `Record : ${res.bestScore.toLocaleString("fr-FR")}`, W / 2, y);
    y += 30 * s;
    const stats: [string, string][] = [
      ["Billets", String(res.coins)],
      ["Quiz", `${res.quizCorrect}/${res.quizTotal}`],
      ["Frôlés", String(res.nearMisses)],
      ["Distance", `${res.distanceKm.toFixed(1).replace(".", ",")} km`],
    ];
    const cw = (pw - 40 * s) / stats.length;
    stats.forEach(([l, v], i) => {
      const cx = pxl + 20 * s + cw * i + cw / 2;
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      rr(ctx, cx - cw / 2 + 5 * s, y, cw - 10 * s, 58 * s, 12 * s);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${18 * s}px ${FONT}`;
      ctx.fillText(v, cx, y + 27 * s);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = `700 ${10 * s}px ${FONT}`;
      ctx.fillText(l, cx, y + 45 * s);
    });
    const bw = Math.min(190 * s, (pw - 60 * s) / 2);
    const bh = 52 * s;
    const by = py + ph - bh - 24 * s;
    addButton({ id: "restart", x: W / 2 - bw - 8 * s, y: by, w: bw, h: bh }, "Rejouer", "primary");
    addButton({ id: "menu", x: W / 2 + 8 * s, y: by, w: bw, h: bh }, "Menu", "ghost");
  }

  /* ------------------------------ Entrées ----------------------------- */

  function move(dir: number) {
    if (state !== "playing") return;
    const nl = clamp(lane + dir, -1, 1);
    if (nl !== lane) {
      lane = nl;
      sound.whoosh();
    }
  }

  function action(id: string) {
    sound.ensure();
    switch (id) {
      case "play":
      case "restart":
        start();
        break;
      case "pause":
        pause();
        break;
      case "resume":
        resume();
        break;
      case "menu":
        toMenu();
        break;
      case "mute":
        sound.setMuted(!sound.muted);
        break;
    }
  }

  function pause() {
    if (state !== "playing") return;
    keys.clear();
    holds.clear();
    setState("paused");
  }
  function resume() {
    if (state !== "paused") return;
    setState("playing");
  }
  function toMenu() {
    keys.clear();
    holds.clear();
    reset(42);
    pos = 600;
    setState("title");
  }

  const isTyping = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
  };
  const GAME_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);

  function onKeyDown(e: KeyboardEvent) {
    if (isTyping(e) || !canvas.isConnected) return;
    const k = e.code;
    sound.ensure();
    if (state === "playing") {
      if (GAME_KEYS.has(k)) e.preventDefault();
      if (e.repeat && (k === "ArrowLeft" || k === "ArrowRight" || k === "KeyA" || k === "KeyQ" || k === "KeyD")) return;
      if (k === "ArrowLeft" || k === "KeyA" || k === "KeyQ") move(-1);
      else if (k === "ArrowRight" || k === "KeyD") move(1);
      else if (k === "KeyP" || k === "Escape") pause();
      else if (k === "KeyM") sound.setMuted(!sound.muted);
      else keys.add(k);
    } else if (state === "paused") {
      if (k === "KeyP" || k === "Escape" || k === "Enter") {
        e.preventDefault();
        resume();
      }
    } else if (state === "title") {
      if (k === "Enter" || k === "Space") {
        e.preventDefault();
        start();
      }
    } else if (state === "result") {
      if (k === "Enter" || k === "KeyR" || k === "Space") {
        e.preventDefault();
        start();
      } else if (k === "Escape") toMenu();
    }
  }
  function onKeyUp(e: KeyboardEvent) {
    keys.delete(e.code);
  }

  function pointerPos(e: PointerEvent) {
    const b = canvas.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H };
  }
  function hit(x: number, y: number): Button | undefined {
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return undefined;
  }
  function onPointerDown(e: PointerEvent) {
    if (e.pointerType === "touch") isTouch = true;
    sound.ensure();
    const { x, y } = pointerPos(e);
    const b = hit(x, y);
    if (b) {
      e.preventDefault();
      if (b.hold) {
        holds.set(b.id, e.pointerId);
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      } else action(b.id);
      return;
    }
    if (state === "playing") swipe = { id: e.pointerId, x, y, t: performance.now() };
    else if (state === "title") start();
  }
  function onPointerUp(e: PointerEvent) {
    for (const [id, pid] of holds) if (pid === e.pointerId) holds.delete(id);
    if (swipe && swipe.id === e.pointerId && state === "playing") {
      const { x } = pointerPos(e);
      const dx = x - swipe.x;
      if (Math.abs(dx) > 30 * s) move(Math.sign(dx));
      else move(swipe.x < W / 2 ? -1 : 1);
      swipe = null;
    }
  }
  function onPointerMove(e: PointerEvent) {
    const { x, y } = pointerPos(e);
    hoverBtn = hit(x, y)?.id ?? "";
    if (swipe && swipe.id === e.pointerId && state === "playing") {
      const dx = x - swipe.x;
      if (Math.abs(dx) > 45 * s) {
        move(Math.sign(dx));
        swipe.x = x;
        swipe.id = -999; // un seul changement par geste
      }
    }
  }
  function onBlur() {
    keys.clear();
    holds.clear();
    if (state === "playing") pause();
  }
  function onVisibility() {
    if (document.hidden) onBlur();
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointermove", onPointerMove);
  const onLeave = () => {
    hoverBtn = "";
  };
  canvas.addEventListener("pointerleave", onLeave);

  /* ------------------------------ Boucle ------------------------------ */
  reset(42);
  pos = 600;
  setCamera();
  function frame(t: number) {
    if (destroyed) return;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
    lastT = t;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    start,
    pause,
    resume,
    toMenu,
    setMuted: (m) => sound.setMuted(m),
    getSnapshot: () => ({
      state,
      score: Math.floor(score),
      progressKm: (clamp(pos, 0, GOAL) / GOAL) * REAL_KM,
      speedKmh: speed * 3.6,
      hearts,
      lane,
    }),
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onLeave);
      sound.destroy();
    },
  };
}
