import type { SpriteSet } from "@/game/assets";
import { Sfx } from "@/game/sfx";

export type Phase = "menu" | "playing" | "paused" | "over";

export type ScoreEntry = { id: number; name: string; score: number; at: number; time?: number };

export type Hud = {
  phase: Phase;
  score: number;
  best: number;
  lives: number;
  speedNorm: number;
  gear: 0 | 1 | 2;
  time: number;
  muted: boolean;
  name: string;
  scores: ScoreEntry[];
  record: boolean;
  ready: boolean;
  won: boolean;
  ending: boolean;
};

type Kind = "cone" | "crate" | "rock" | "pit" | "bird" | "book" | "loan" | "light";

type Ent = {
  alive: boolean;
  kind: Kind;
  x: number;
  w: number;
  h: number;
  phase: number;
};

type Puff = {
  on: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  warm: number;
};

type Floater = { on: boolean; text: string; x: number; y: number; life: number };

type Save = { v: 1; name: string; muted: boolean; scores: ScoreEntry[] };

const SAVE_KEY = "me-di-lam-v1";
const NAMES = ["Bé", "Na", "Bo", "An", "Mẹ", "Ú"];

const JUMP_CODES = new Set(["KeyW", "ArrowUp", "Space"]);
const DUCK_CODES = new Set(["KeyS", "ArrowDown"]);
const SLOW_CODES = new Set(["KeyA", "ArrowLeft"]);
const FAST_CODES = new Set(["KeyD", "ArrowRight"]);

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getGear: () => number;
      holding: () => number;
      getX: () => number;
      getFeet: () => number;
      setKeys: (codes: string[]) => void;
      setSteer: (v: number) => void;
      start: () => void;
    };
  }
}

function loadSave(): Save {
  const blank: Save = { v: 1, name: "Bé", muted: false, scores: [] };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return blank;
    const parsed = JSON.parse(raw) as Partial<Save>;
    return {
      v: 1,
      name: typeof parsed.name === "string" && parsed.name ? parsed.name : "Bé",
      muted: Boolean(parsed.muted),
      scores: Array.isArray(parsed.scores) ? parsed.scores.filter(validScore).slice(0, 8) : [],
    };
  } catch {
    return blank;
  }
}

function validScore(row: ScoreEntry): row is ScoreEntry {
  return !!row && typeof row.score === "number" && typeof row.name === "string";
}

function byRank(a: ScoreEntry, b: ScoreEntry) {
  return b.score - a.score || (a.time ?? 1e9) - (b.time ?? 1e9);
}

export type Engine = {
  resize: (w: number, h: number, dpr: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  home: () => void;
  toggleMute: () => void;
  setName: (name: string) => void;
  button: (action: "slow" | "fast" | "jump" | "duck", down: boolean) => void;
  pointer: (type: "down" | "move" | "up", x: number, y: number) => void;
  dispose: () => void;
};

export function createEngine(
  canvas: HTMLCanvasElement,
  sprites: SpriteSet,
  onHud: (hud: Hud) => void,
): Engine {
  const ctxMaybe = canvas.getContext("2d");
  if (!ctxMaybe) throw new Error("Canvas không dùng được");
  const ctx: CanvasRenderingContext2D = ctxMaybe;

  const sfx = new Sfx();
  const save = loadSave();
  sfx.muted = save.muted;

  const ents: Ent[] = Array.from({ length: 28 }, () => ({
    alive: false,
    kind: "cone" as Kind,
    x: 0,
    w: 0,
    h: 0,
    phase: 0,
  }));
  const puffs: Puff[] = Array.from({ length: 56 }, () => ({
    on: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    max: 1,
    r: 8,
    warm: 0,
  }));
  const floats: Floater[] = Array.from({ length: 6 }, () => ({
    on: false,
    text: "",
    x: 0,
    y: 0,
    life: 0,
  }));

  let viewW = 390;
  let viewH = 520;
  let dpr = 1;
  let groundY = 400;
  let heroW = 200;
  let phase: Phase = "menu";
  let camera = 0;
  let ahead = 800;
  let speed = 240;
  let feetY = 400;
  let vy = 0;
  let grounded = true;
  let coyote = 0.14;
  let jumpHeld = false;
  let holdJump = 0;
  let cutApplied = false;
  let duckTimer = 0;
  let lives = 3;
  let score = 0;
  let runTime = 0;
  let animT = 0;
  let invuln = 0;
  let hurtT = 0;
  let dipT = 0;
  let dying = 0;
  let finale: "none" | "fall" | "sad" | "arrive" | "cheer" = "none";
  let finaleT = 0;
  let won = false;
  let cheerN = 0;
  let gear: 0 | 1 | 2 = 1;
  let holdLight: Ent | null = null;
  let holdT = 0;
  let nextLight = 0;
  let prevKeySlow = false;
  let prevKeyFast = false;
  let cityLoop: HTMLCanvasElement | null = null;
  let treeLoop: HTMLCanvasElement | null = null;
  let flash = 0;
  let shake = 0;
  let squash = 0;
  let propTick = 0;
  let lesson = 0;
  let sessionId = 0;
  let record = false;
  let ready = true;
  let lastEmit = 0;
  let raf = 0;
  let lastTs = 0;
  let acc = 0;
  let disposed = false;
  const keys = new Set<string>();
  let qaKeys: Set<string> | null = null;
  let qaSteer: number | null = null;
  let prevQaJump = false;
  let jumpEdges = 0;
  let jumpBuffer = 0;
  let airJumps = 0;
  let spinning = false;
  let spinT = 0;
  let smokeAcc = 0;
  const buttons = { slow: false, fast: false, jump: false, duck: false };
  let ptr: {
    sx: number;
    sy: number;
    axis: "none" | "h" | "v";
    latched: boolean;
    jump: boolean;
    duck: boolean;
  } | null = null;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function bestScore() {
    return save.scores.reduce((m, row) => Math.max(m, row.score), 0);
  }

  function persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      /* ignore quota */
    }
  }

  function hud(): Hud {
    return {
      phase,
      score: Math.floor(score),
      best: bestScore(),
      lives,
      speedNorm: gear === 0 ? 0.2 : gear === 2 ? 0.84 : 0.5,
      gear,
      time: runTime,
      muted: sfx.muted,
      name: save.name,
      scores: save.scores.slice(0, 5),
      record,
      ready,
      won,
      ending: finale !== "none",
    };
  }

  function emit(force = false) {
    const now = performance.now();
    if (!force && now - lastEmit < 90) return;
    lastEmit = now;
    onHud(hud());
  }

  function layout() {
    groundY = viewH * 0.72;
    heroW = clamp(Math.min(viewH * 0.4, viewW * 0.4), 112, 250);
  }

  function minSpeed() {
    return heroW * 0.72;
  }

  function maxSpeed() {
    return heroW * 1.22;
  }

  function gearSpeed(level = gear) {
    if (level <= 0) return heroW * 0.72;
    if (level >= 2) return heroW * 1.22;
    return heroW * 0.96;
  }

  function clearWorld() {
    for (const e of ents) e.alive = false;
    for (const p of puffs) p.on = false;
    for (const f of floats) f.on = false;
  }

  function resetRun() {
    layout();
    clearWorld();
    camera = 0;
    ahead = viewW + heroW * 1.6;
    speed = gearSpeed(1);
    feetY = groundY;
    vy = 0;
    grounded = true;
    coyote = 0.14;
    holdJump = 0;
    cutApplied = false;
    duckTimer = 0;
    lives = 3;
    score = 0;
    runTime = 0;
    invuln = 0;
    hurtT = 0;
    dipT = 0;
    dying = 0;
    finale = "none";
    finaleT = 0;
    won = false;
    cheerN = 0;
    flash = 0;
    shake = 0;
    squash = 0;
    record = false;
    sessionId = 0;
    jumpEdges = 0;
    jumpBuffer = 0;
    airJumps = 0;
    spinning = false;
    spinT = 0;
    gear = 1;
    speed = gearSpeed(1);
    holdLight = null;
    holdT = 0;
    nextLight = viewW * 0.55 + heroW * 5.2;
    prevKeySlow = false;
    prevKeyFast = false;
    propTick = 0;
    lesson = 0;
  }

  function spawn(kind: Kind, x: number, w: number, h: number) {
    for (const e of ents) {
      if (e.alive) continue;
      e.alive = true;
      e.kind = kind;
      e.x = x;
      e.w = w;
      e.h = h;
      e.phase = kind === "light" ? 0 : Math.random() * Math.PI * 2;
      return;
    }
  }

  function spawnPattern() {
    if (runTime < 3.2 && ahead < camera + viewW * 0.9) {
      spawn("book", ahead, heroW * 0.2, runTime > 1.5 ? heroW * 0.3 : 0);
      ahead += heroW * 1.45;
      return;
    }
    const gap = heroW * 2.55;
    if (lesson >= 3 && blockedByLight(ahead)) {
      ahead = Math.max(ahead + heroW, nextLight + heroW * 1.7);
      for (const e of ents) {
        if (e.alive && e.kind === "light") ahead = Math.max(ahead, e.x + heroW * 1.7);
      }
      return;
    }
    if (lesson < 3) {
      const stepLesson = lesson;
      lesson += 1;
      if (stepLesson === 0) spawn("cone", ahead, heroW * 0.18, heroW * 0.15);
      else if (stepLesson === 1) spawn("pit", ahead, heroW * 0.36, heroW * 0.14);
      else spawn("bird", ahead, heroW * 0.34, heroW * 0.18);
      ahead += gap;
      return;
    }
    const roll = Math.random();
    if (roll < 0.14) {
      spawn("loan", ahead, heroW * 0.24, heroW * 1.5);
      ahead += gap;
      return;
    }
    if (roll < 0.36) {
      spawn("book", ahead, heroW * 0.2, 0);
      spawn("book", ahead + heroW * 0.7, heroW * 0.2, heroW * 0.32);
      spawn("book", ahead + heroW * 1.35, heroW * 0.2, 0);
      ahead += heroW * 2.3;
      return;
    }
    if (roll < 0.58) {
      const t = Math.min(1, runTime / 55);
      const pitW = heroW * (0.32 + t * 0.14 + Math.random() * 0.04);
      spawn("pit", ahead, pitW, heroW * 0.14);
      ahead += gap + pitW * 0.3;
      return;
    }
    if (roll < 0.78) {
      spawn("bird", ahead, heroW * 0.34, heroW * 0.18);
      ahead += gap;
      return;
    }
    const kinds: Kind[] = ["cone", "crate", "rock"];
    const kind = kinds[propTick % kinds.length] ?? "cone";
    propTick += 1;
    const h = kind === "rock" ? heroW * 0.08 : kind === "crate" ? heroW * 0.16 : heroW * 0.15;
    spawn(kind, ahead, heroW * 0.18, h);
    ahead += gap;
  }

  function blockedByLight(x: number) {
    const before = Math.max(heroW * 4.2, viewW);
    const after = heroW * 1.5;
    if (x > nextLight - before && x < nextLight + after) return true;
    for (const e of ents) {
      if (e.alive && e.kind === "light" && x > e.x - before && x < e.x + after) return true;
    }
    return false;
  }

  function spawnLights() {
    if (lesson < 3) return;
    let guard = 0;
    while (nextLight < camera + viewW + heroW * 3.6 && guard < 3) {
      spawn("light", nextLight, heroW * 0.16, heroW * 0.8);
      nextLight += heroW * 11;
      guard += 1;
    }
  }

  function gearUp() {
    if (holdLight || phase !== "playing" || dying > 0 || finale !== "none") return;
    if (gear < 2) gear = (gear + 1) as 0 | 1 | 2;
  }

  function gearDown() {
    if (holdLight || phase !== "playing" || dying > 0 || finale !== "none") return;
    if (gear > 0) {
      gear = (gear - 1) as 0 | 1 | 2;
      return;
    }
    tryStopForLight();
  }

  function tryStopForLight() {
    const px = playerX();
    let best: Ent | null = null;
    let bestDx = Infinity;
    for (const e of ents) {
      if (!e.alive || e.kind !== "light" || e.phase !== 0) continue;
      const sx = e.x - camera;
      if (sx < px - heroW * 0.1 || sx > viewW + heroW * 2.8) continue;
      if (sx < bestDx) {
        bestDx = sx;
        best = e;
      }
    }
    if (!best) return;
    holdLight = best;
    holdT = 0;
  }

  function pollKeyGears() {
    const held = qaKeys ?? keys;
    const slow = has(held, SLOW_CODES);
    const fast = has(held, FAST_CODES);
    if (slow && !prevKeySlow) gearDown();
    if (fast && !prevKeyFast) gearUp();
    prevKeySlow = slow;
    prevKeyFast = fast;
  }

  function stepCruise(dt: number) {
    const px = playerX();
    if (holdLight && (!holdLight.alive || holdLight.phase !== 0)) {
      holdLight = null;
      holdT = 0;
    }
    if (holdLight) {
      const dx = holdLight.x - (camera + px);
      if (dx > heroW * 0.42) {
        speed = gearSpeed(0);
        camera += speed * dt;
      } else if (dx > 1.5) {
        const step = Math.min(Math.max(heroW * 0.2, dx * 2.6) * dt, dx);
        camera += step;
        speed = step / Math.max(dt, 0.001);
      } else {
        speed = 0;
        holdT += dt;
        if (holdT >= 1) {
          holdLight.phase = 1;
          score += 100;
          sfx.flower();
          floatText("+100", px, groundY - heroW * 0.95);
          gear = 1;
          speed = gearSpeed(1);
          holdLight = null;
          holdT = 0;
        }
      }
      return;
    }
    const target = gearSpeed(gear);
    speed += (target - speed) * Math.min(1, dt * 5);
    camera += speed * dt;
    for (const e of ents) {
      if (!e.alive || e.kind !== "light" || e.phase !== 0) continue;
      const dx = e.x - (camera + px);
      if (dx < -heroW * 0.05 && dx > -heroW * 0.55) {
        e.phase = 3;
        score = Math.max(0, score - 100);
        sfx.nope();
        floatText("-100", px, groundY - heroW * 0.95);
      }
    }
  }

  function takePuff(): Puff | null {
    for (const p of puffs) if (!p.on) return p;
    return null;
  }

  function emitSmoke(x: number, y: number, burst: boolean, warm: number) {
    const n = burst ? 12 : 1;
    for (let i = 0; i < n; i++) {
      const p = takePuff();
      if (!p) return;
      p.on = true;
      p.x = x + (Math.random() - 0.5) * (burst ? 26 : 6);
      p.y = y + (Math.random() - 0.5) * (burst ? 16 : 4);
      p.vx = -40 - Math.random() * (burst ? 90 : 40);
      p.vy = -20 - Math.random() * 50;
      p.life = burst ? 0.45 + Math.random() * 0.35 : 0.55 + Math.random() * 0.35;
      p.max = p.life;
      p.r = (burst ? 10 : 7) + Math.random() * 8;
      p.warm = warm;
    }
  }

  function floatText(text: string, x: number, y: number) {
    for (const f of floats) {
      if (f.on) continue;
      f.on = true;
      f.text = text;
      f.x = x;
      f.y = y;
      f.life = 0.95;
      return;
    }
  }

  function hurt(reason: "pit" | "bump") {
    if (invuln > 0 || phase !== "playing" || dying > 0 || finale !== "none") return;
    lives -= 1;
    invuln = 1.75;
    hurtT = 0.7;
    flash = 1;
    shake = reason === "pit" ? 14 : 8;
    if (reason === "pit") dipT = 0.4;
    if (gear > 0) gear = (gear - 1) as 0 | 1 | 2;
    speed = gearSpeed();
    holdLight = null;
    holdT = 0;
    sfx.hurt();
    const px = playerX();
    emitSmoke(px - heroW * 0.2, feetY - heroW * 0.1, true, reason === "pit" ? 0.7 : 0.2);
    floatText(reason === "pit" ? "Xụp ổ gà!" : "Ái da!", px, feetY - heroW * 0.85);
    try {
      navigator.vibrate?.(reason === "pit" ? 36 : 18);
    } catch {
      /* no haptic */
    }
    if (lives <= 0) {
      dying = 2.05;
      finale = "fall";
      finaleT = 0;
      spinning = false;
    }
    emit(true);
  }

  function finishRun() {
    phase = "over";
    const value = Math.floor(score);
    record = value > 0 && value >= bestScore();
    sessionId = Date.now();
    save.scores.push({
      id: sessionId,
      name: save.name,
      score: value,
      at: sessionId,
      time: Math.max(0, Math.round(runTime)),
    });
    save.scores.sort(byRank);
    save.scores = save.scores.slice(0, 8);
    persist();
    if (!won) sfx.over();
    sfx.purr(0, false);
    emit(true);
  }

  function playerX() {
    const span = Math.max(1, maxSpeed() - minSpeed());
    const norm = clamp((speed - minSpeed()) / span, 0, 1);
    const bias = (norm - 0.15) * Math.min(22, heroW * 0.08);
    const half = heroW * 0.5;
    const base = Math.max(half + 20, Math.min(viewW * 0.34, viewW - half - 16));
    return base + bias;
  }

  function readInput() {
    const held = qaKeys ?? keys;
    let slow = buttons.slow || has(held, SLOW_CODES);
    let fast = buttons.fast || has(held, FAST_CODES);
    let duck = buttons.duck || has(held, DUCK_CODES);
    let jump = buttons.jump || has(held, JUMP_CODES);
    if (qaSteer !== null) {
      if (qaSteer > 0.2) slow = true;
      if (qaSteer < -0.2) fast = true;
    }
    if (ptr) {
      duck = duck || ptr.duck;
      jump = jump || ptr.jump;
    }
    const qaJump = qaKeys ? has(qaKeys, JUMP_CODES) : false;
    if (qaKeys && qaJump && !prevQaJump) jumpEdges += 1;
    prevQaJump = qaJump;
    return { slow, fast, duck, jump };
  }

  function groundHop() {
    vy = -heroW * 2.45;
    grounded = false;
    coyote = 0;
    holdJump = 0;
    cutApplied = false;
    squash = 0.08;
    airJumps = 1;
    spinning = false;
    spinT = 0;
    sfx.jump();
  }

  function flipHop() {
    vy = -heroW * 2.75;
    grounded = false;
    coyote = 0;
    holdJump = 0;
    cutApplied = true;
    squash = 0.04;
    airJumps = 2;
    spinning = true;
    spinT = 0;
    sfx.jump();
    sfx.ting();
    sfx.yeah();
  }

  function tryJump() {
    if (dying > 0 || phase !== "playing") return;
    if (airJumps === 0) {
      groundHop();
      return;
    }
    if (!grounded && airJumps === 1) {
      flipHop();
      return;
    }
    jumpBuffer = 0.14;
  }

  function spinAngle() {
    if (!spinning) return 0;
    const u = clamp(spinT / 0.82, 0, 1);
    const eased = u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;
    return -Math.PI * 2 * eased;
  }

  function headHit(px: number) {
    const angle = spinAngle();
    const pivot = heroW * 0.48;
    const lx = -heroW * 0.06;
    const ly = -heroW * 0.84;
    const relY = ly + pivot;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const wx = px + lx * c - relY * s;
    const wy = feetY - pivot + lx * s + relY * c;
    const size = heroW * 0.15;
    return { x: wx - size * 0.5, y: wy - size * 0.5, w: size, h: size };
  }

  function lampGlow() {
    if (!spinning) return 0;
    let peak = 0;
    for (const t0 of [0.1, 0.42]) {
      const d = Math.abs(spinT - t0);
      if (d < 0.07) peak = Math.max(peak, 1 - d / 0.07);
    }
    return peak;
  }

  function beginArrive() {
    finale = "arrive";
    finaleT = 0;
    spinning = false;
    spinT = 0;
    if (!grounded) {
      grounded = true;
      feetY = groundY;
      vy = 0;
    }
  }

  function stepArrival(dt: number) {
    finaleT += dt;
    speed = Math.max(0, speed - heroW * 1.6 * dt);
    if (finale === "cheer") speed = 0;
    camera += speed * dt;
    if (finale === "arrive" && (speed < heroW * 0.2 || finaleT > 1.5)) {
      finale = "cheer";
      finaleT = 0;
      speed = 0;
      grounded = true;
      feetY = groundY;
      sfx.cheer();
      floatText("Hoan hô!", playerX(), groundY - heroW * 0.95);
    }
    if (finale === "cheer") {
      const tick = Math.floor(finaleT * 2.2);
      if (tick > cheerN) {
        cheerN = tick;
        const notes = ["Hoan hô!", "Giỏi quá!", "Vỗ tay!"];
        floatText(notes[tick % notes.length] ?? "Hoan hô!", playerX() + ((tick % 3) - 1) * heroW * 0.35, groundY - heroW * (0.7 + (tick % 2) * 0.2));
      }
      if (finaleT > 5) {
        won = true;
        finishRun();
      }
    }
    stepPuffs(dt);
    stepFloats(dt);
    decayJuice(dt);
  }

  function step(dt: number) {
    layout();
    if (phase === "menu" || (phase === "playing" && finale !== "sad")) animT += dt;
    if (phase === "menu") {
      camera += heroW * 0.32 * dt;
      if (grounded) feetY = groundY;
      const px = playerX();
      smokeAcc += dt;
      if (smokeAcc > 0.08) {
        smokeAcc = 0;
        emitSmoke(camera + px - heroW * 0.36, feetY - heroW * 0.16, false, 0);
      }
      stepPuffs(dt);
      stepFloats(dt);
      return;
    }
    if (phase !== "playing") {
      stepPuffs(dt);
      stepFloats(dt);
      return;
    }

    runTime += dt;
    const input = readInput();

    if (dying > 0) {
      dying -= dt;
      finaleT += dt;
      speed = 0;
      if (finale === "fall" && finaleT > 0.9) finale = "sad";
      if (dying <= 0) finishRun();
      stepPuffs(dt);
      stepFloats(dt);
      decayJuice(dt);
      return;
    }

    if (finale === "arrive" || finale === "cheer") {
      stepArrival(dt);
      return;
    }

    const lo = minSpeed();
    const hi = maxSpeed();
    pollKeyGears();
    stepCruise(dt);

    if (input.duck) duckTimer = Math.max(duckTimer, 0.08);
    else duckTimer = Math.max(0, duckTimer - dt);

    jumpBuffer = Math.max(0, jumpBuffer - dt);
    while (jumpEdges > 0) {
      jumpEdges -= 1;
      tryJump();
    }

    if (!grounded) {
      const rising = vy < 0;
      const grav =
        spinning && rising
          ? heroW * 5.05
          : input.jump && rising && holdJump < 0.28 && airJumps < 2
            ? heroW * 2.7
            : heroW * 5.8;
      if (!spinning && !input.jump && rising && !cutApplied && holdJump > 0.02) {
        vy *= 0.62;
        cutApplied = true;
      }
      vy += grav * dt;
      if (vy > heroW * 3.4) vy = heroW * 3.4;
      feetY += vy * dt;
      holdJump += dt;
      if (spinning) {
        spinT += dt;
        if (spinT >= 0.82) spinning = false;
      }
      if (feetY >= groundY) {
        feetY = groundY;
        vy = 0;
        grounded = true;
        coyote = 0.14;
        squash = 0.14;
        cutApplied = false;
        airJumps = 0;
        spinning = false;
        spinT = 0;
        if (jumpBuffer > 0) {
          jumpBuffer = 0;
          tryJump();
        }
      }
    } else {
      feetY = groundY;
      coyote = 0.14;
      vy = 0;
      if (spinning) {
        spinning = false;
        spinT = 0;
      }
    }
    if (!grounded) coyote = Math.max(0, coyote - dt);

    const ducking = duckTimer > 0 && grounded;
    score += (speed / Math.max(1, heroW)) * dt * 26;
    if (finale === "none" && score >= 5000) beginArrive();

    let guard = 0;
    spawnLights();
    while (ahead < camera + viewW + heroW * 1.8 && guard < 5) {
      spawnPattern();
      guard += 1;
    }

    const px = playerX();
    const hitW = heroW * 0.28;
    const hitH = heroW * (ducking ? 0.28 : 0.56);
    const pLeft = px - hitW / 2;
    const pTop = feetY - hitH;

    for (const e of ents) {
      if (!e.alive) continue;
      const sx = e.x - camera;
      if (sx < -heroW * 1.4) {
        e.alive = false;
        continue;
      }
      if (e.kind === "light") continue;
      if (invuln > 0) continue;
      if (e.kind === "pit") {
        const lip = e.w * 0.16;
        const left = sx - e.w / 2 + lip;
        const right = sx + e.w / 2 - lip;
        if (px > left && px < right && feetY > groundY - heroW * 0.07) hurt("pit");
        continue;
      }
      if (e.kind === "book") {
        const box = bookBox(e, sx);
        if (rects(pLeft, pTop, hitW, hitH, box.x, box.y, box.w, box.h)) {
          e.alive = false;
          score += 40;
          sfx.flower();
          floatText("+40", px, feetY - heroW * 0.7);
        }
        continue;
      }
      if (e.kind === "loan") {
        if (spinning) {
          const box = loanBox(e, sx);
          const reachX = px - heroW * 0.5;
          const reachY = feetY - heroW * 1.15;
          if (rects(reachX, reachY, heroW, heroW * 1.2, box.x, box.y, box.w, box.h)) {
            e.alive = false;
            score += 80;
            sfx.loan();
            floatText("+80", px, box.y);
          }
        }
        continue;
      }
      if (e.kind === "bird") {
        if (ducking) continue;
        const bw = heroW * 0.2;
        const bh = heroW * 0.11;
        const bx = sx - bw / 2;
        const by = groundY - heroW * 0.9 - bh / 2;
        const head = headHit(px);
        if (rects(head.x, head.y, head.w, head.h, bx, by, bw, bh)) hurt("bump");
        continue;
      }
      const bw = e.w * 0.85;
      const bh = e.h;
      const bx = sx - bw / 2;
      const by = groundY - bh;
      if (rects(pLeft, pTop, hitW, hitH, bx, by, bw, bh)) hurt("bump");
    }

    const exhaustX = camera + px - heroW * 0.36;
    const exhaustY = feetY - heroW * 0.15 + (dipT > 0 ? heroW * 0.06 : 0);
    smokeAcc += dt;
    const rate = 0.075 - ((speed - lo) / Math.max(1, hi - lo)) * 0.04;
    if (smokeAcc > rate) {
      smokeAcc = 0;
      emitSmoke(exhaustX, exhaustY, false, 0);
    }

    stepPuffs(dt);
    stepFloats(dt);
    decayJuice(dt);
    if (invuln > 0) invuln -= dt;
    if (hurtT > 0) hurtT -= dt;
    if (dipT > 0) dipT -= dt;
  }

  function decayJuice(dt: number) {
    flash = Math.max(0, flash - dt * 1.8);
    shake = Math.max(0, shake - dt * 22);
    squash = Math.max(0, squash - dt * 1.3);
  }

  function stepPuffs(dt: number) {
    for (const p of puffs) {
      if (!p.on) continue;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 14;
      if (p.life <= 0) p.on = false;
    }
  }

  function stepFloats(dt: number) {
    for (const f of floats) {
      if (!f.on) continue;
      f.life -= dt;
      f.y -= dt * 36;
      if (f.life <= 0) f.on = false;
    }
  }

  function feathered(img: HTMLImageElement, fadeFrac: number, bottomFrac: number) {
    const w = img.width;
    const h = img.height;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, w);
    canvas.height = Math.max(1, h);
    const g = canvas.getContext("2d");
    if (!g || w < 8 || h < 8) return canvas;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "destination-out";
    const fade = Math.max(8, Math.round(w * fadeFrac));
    const left = g.createLinearGradient(0, 0, fade, 0);
    left.addColorStop(0, "rgba(0,0,0,1)");
    left.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = left;
    g.fillRect(0, 0, fade, h);
    const right = g.createLinearGradient(w - fade, 0, w, 0);
    right.addColorStop(0, "rgba(0,0,0,0)");
    right.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = right;
    g.fillRect(w - fade, 0, fade, h);
    if (bottomFrac > 0) {
      const band = Math.max(6, Math.round(h * bottomFrac));
      const bot = g.createLinearGradient(0, h - band, 0, h);
      bot.addColorStop(0, "rgba(0,0,0,0)");
      bot.addColorStop(1, "rgba(0,0,0,1)");
      g.fillStyle = bot;
      g.fillRect(0, h - band, w, band);
    }
    g.globalCompositeOperation = "source-over";
    return canvas;
  }

  function citySheet() {
    const img = sprites.city;
    if (!img || img.width < 2) return null;
    if (!cityLoop) cityLoop = feathered(img, 0.14, 0.1);
    return cityLoop;
  }

  function treeSheet() {
    const img = sprites.trees;
    if (!img || img.width < 2) return null;
    if (!treeLoop) treeLoop = feathered(img, 0.16, 0.08);
    return treeLoop;
  }

  function drawStrip(sheet: HTMLCanvasElement, fadeFrac: number, parallax: number, height: number, y: number) {
    const iw = (sheet.width / sheet.height) * height;
    const span = Math.max(12, iw * (1 - fadeFrac));
    let x = -mod(camera * parallax, span) - span;
    const limit = viewW + iw * fadeFrac;
    for (; x < limit; x += span) ctx.drawImage(sheet, x, y, iw, height);
  }

  function frameOf(list: HTMLImageElement[], index: number) {
    if (list.length === 0) return sprites.hero;
    const i = ((index % list.length) + list.length) % list.length;
    return list[i] ?? sprites.hero;
  }

  function render() {
    layout();
    const px = playerX();
    const dip =
      dipT > 0 ? Math.sin((1 - dipT / 0.4) * Math.PI) * heroW * 0.1 : 0;
    const ducking = duckTimer > 0 && grounded && phase === "playing";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const jx = shake > 0 && !reduce ? (Math.random() - 0.5) * shake : 0;
    const jy = shake > 0 && !reduce ? (Math.random() - 0.5) * shake : 0;
    ctx.translate(jx, jy);
    ctx.clearRect(-20, -20, viewW + 40, viewH + 40);

    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#b7dae8");
    sky.addColorStop(0.62, "#e7f3f6");
    sky.addColorStop(1, "#f3eadc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    const city = citySheet();
    if (city) drawStrip(city, 0.14, 0.16, groundY * 1.08, groundY - groundY * 1.08 + heroW * 0.16);

    const trees = treeSheet();
    if (trees) drawStrip(trees, 0.16, 0.42, heroW * 1.22, groundY - heroW * 1.22 + 8);

    const veil = ctx.createLinearGradient(0, groundY - heroW * 0.16, 0, groundY + 6);
    veil.addColorStop(0, "rgba(196,184,166,0)");
    veil.addColorStop(1, "rgba(196,184,166,0.92)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, groundY - heroW * 0.16, viewW, heroW * 0.22);

    ctx.fillStyle = "#c4b8a6";
    ctx.fillRect(0, groundY - 4, viewW, 12);
    ctx.fillStyle = "#4a4642";
    ctx.fillRect(0, groundY + 6, viewW, viewH - groundY);
    ctx.fillStyle = "#3c3835";
    ctx.fillRect(0, groundY + 18, viewW, 8);

    for (const e of ents) {
      if (!e.alive || e.kind !== "pit") continue;
      drawPit(e.x - camera, e.w, e.h);
    }

    ctx.fillStyle = "#efe6d6";
    const dash = 22;
    const gap = 18;
    const offset = -mod(camera, dash + gap);
    for (let x = offset; x < viewW; x += dash + gap) {
      let blocked = false;
      for (const e of ents) {
        if (!e.alive || e.kind !== "pit") continue;
        const left = e.x - camera - e.w / 2;
        const right = left + e.w;
        if (x + dash > left && x < right) blocked = true;
      }
      if (!blocked) ctx.fillRect(x, groundY + 34, dash, 4);
    }

    for (const e of ents) {
      if (!e.alive || e.kind === "pit" || e.kind === "bird") continue;
      drawProp(e);
    }

    for (const p of puffs) {
      if (!p.on || p.life > p.max * 0.45) continue;
      drawPuff(p);
    }

    const shadowW = heroW * (grounded ? 0.32 : 0.2);
    ctx.fillStyle = "rgba(42,33,24,0.2)";
    ctx.beginPath();
    ctx.ellipse(px, groundY + 2, shadowW, heroW * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();

    drawActor(px, dip, ducking);
    drawLightWarning();

    for (const p of puffs) {
      if (!p.on || p.life <= p.max * 0.45) continue;
      drawPuff(p);
    }

    for (const e of ents) {
      if (!e.alive || e.kind !== "bird") continue;
      drawBird(e);
    }

    if (phase === "playing" && gear === 2 && !reduce && !holdLight) {
      ctx.strokeStyle = "rgba(255,248,243,0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const y = feetY - heroW * (0.18 + i * 0.08);
        const x0 = px - heroW * (0.7 + i * 0.08);
        ctx.moveTo(x0, y);
        ctx.lineTo(x0 - heroW * 0.18, y);
      }
      ctx.stroke();
    }

    ctx.font = `700 ${Math.max(16, heroW * 0.11)}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = "center";
    for (const f of floats) {
      if (!f.on) continue;
      ctx.globalAlpha = clamp(f.life, 0, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#fffdf8";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.text.startsWith("+") ? "#f26b1d" : "#d7263d";
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }

    if (flash > 0) {
      const g = ctx.createRadialGradient(
        viewW / 2,
        viewH / 2,
        viewH * 0.2,
        viewW / 2,
        viewH / 2,
        viewH * 0.7,
      );
      g.addColorStop(0, "rgba(215,38,61,0)");
      g.addColorStop(1, `rgba(215,38,61,${0.38 * flash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, viewH);
    }
  }

  function drawPit(center: number, w: number, depth: number) {
    const x = center - w / 2;
    ctx.fillStyle = "#241c18";
    ctx.beginPath();
    ctx.moveTo(x + 8, groundY + 1);
    ctx.lineTo(x + w * 0.2, groundY + depth);
    ctx.quadraticCurveTo(x + w / 2, groundY + depth + 16, x + w * 0.8, groundY + depth);
    ctx.lineTo(x + w - 8, groundY + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#120e0c";
    ctx.beginPath();
    ctx.ellipse(x + w / 2, groundY + depth * 0.72, w * 0.22, depth * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a332e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 4, groundY);
    ctx.lineTo(x + 16, groundY + 7);
    ctx.moveTo(x + w + 2, groundY);
    ctx.lineTo(x + w - 18, groundY + 6);
    ctx.stroke();
  }

  function drawProp(e: Ent) {
    if (e.kind === "book") {
      drawBook(e);
      return;
    }
    if (e.kind === "loan") {
      drawLoan(e);
      return;
    }
    if (e.kind === "light") {
      drawLight(e);
      return;
    }
    const img =
      e.kind === "cone" ? sprites.cone : e.kind === "crate" ? sprites.crate : sprites.rock;
    const sx = e.x - camera;
    if (!img) return;
    const targetH = e.kind === "rock" ? heroW * 0.13 : e.kind === "crate" ? heroW * 0.28 : heroW * 0.32;
    const targetW = targetH * (img.width / img.height);
    ctx.drawImage(img, sx - targetW / 2, groundY - targetH, targetW, targetH);
  }

  function bookBox(e: Ent, sx: number) {
    const bob = Math.sin(animT * 3 + e.phase) * 3;
    const lift = e.h + bob;
    const bh = heroW * 0.3;
    const bw = bh * 0.86;
    return { x: sx - bw / 2, y: groundY - lift - bh, w: bw, h: bh };
  }

  function drawLight(e: Ent) {
    const sx = e.x - camera;
    const red = e.phase !== 1;
    const go = e.phase === 1;
    const glow = red ? 0.8 + Math.sin(animT * 3.2) * 0.2 : 1;
    const lineY = groundY + 30;
    ctx.fillStyle = red ? "rgba(255,250,244,0.92)" : "rgba(255,250,244,0.4)";
    for (let i = -1; i <= 1; i++) ctx.fillRect(sx + i * heroW * 0.1 - heroW * 0.02, lineY, heroW * 0.045, 14);
    const baseX = sx + heroW * 0.22;
    const baseY = groundY - 1;
    ctx.fillStyle = "rgba(42,33,24,0.2)";
    ctx.beginPath();
    ctx.ellipse(baseX, baseY + 2, heroW * 0.045, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3a3532";
    const poleW = Math.max(4, heroW * 0.024);
    ctx.fillRect(baseX - poleW / 2, baseY - heroW * 0.86, poleW, heroW * 0.86);
    const hw = heroW * 0.12;
    const hh = heroW * 0.28;
    const hx = baseX - hw * 0.35;
    const hy = baseY - heroW * 0.98;
    ctx.fillStyle = "#2a2624";
    roundRect(hx, hy, hw, hh, 4);
    ctx.fill();
    ctx.fillStyle = red ? `rgba(255,64,64,${glow})` : "#5a3333";
    ctx.beginPath();
    ctx.arc(hx + hw * 0.5, hy + hh * 0.3, hw * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = go ? "#3dce6c" : "#24382c";
    ctx.beginPath();
    ctx.arc(hx + hw * 0.5, hy + hh * 0.7, hw * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLightWarning() {
    let soon = false;
    for (const e of ents) {
      if (!e.alive || e.kind !== "light" || e.phase !== 0) continue;
      const sx = e.x - camera;
      if (sx > viewW - heroW * 0.05 && sx < viewW + heroW * 2.8) soon = true;
    }
    if (!soon || phase !== "playing" || finale !== "none") return;
    const x = viewW - heroW * 0.28;
    const y = groundY - heroW * 1.05;
    ctx.save();
    ctx.fillStyle = "rgba(42,33,24,0.12)";
    ctx.beginPath();
    ctx.ellipse(x + heroW * 0.08, y + heroW * 0.34, heroW * 0.07, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b2725";
    roundRect(x, y, heroW * 0.16, heroW * 0.32, 5);
    ctx.fill();
    ctx.fillStyle = `rgba(255,59,59,${0.75 + Math.sin(animT * 6) * 0.25})`;
    ctx.beginPath();
    ctx.arc(x + heroW * 0.08, y + heroW * 0.1, heroW * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#234433";
    ctx.beginPath();
    ctx.arc(x + heroW * 0.08, y + heroW * 0.21, heroW * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBook(e: Ent) {
    const box = bookBox(e, e.x - camera);
    const { x, y, w: bw, h: bh } = box;
    ctx.save();
    ctx.fillStyle = "rgba(42,28,18,0.2)";
    ctx.beginPath();
    ctx.ellipse(x + bw * 0.5, y + bh * 0.92, bw * 0.32, bh * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f0b429";
    ctx.beginPath();
    ctx.moveTo(x + bw * 0.28, y + bh * 0.34);
    ctx.quadraticCurveTo(x + bw * 0.02, y + bh * 0.5, x + bw * 0.14, y + bh * 0.86);
    ctx.quadraticCurveTo(x + bw * 0.5, y + bh * 1.02, x + bw * 0.86, y + bh * 0.86);
    ctx.quadraticCurveTo(x + bw * 0.98, y + bh * 0.5, x + bw * 0.72, y + bh * 0.34);
    ctx.quadraticCurveTo(x + bw * 0.5, y + bh * 0.46, x + bw * 0.28, y + bh * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffe7a3";
    ctx.beginPath();
    ctx.ellipse(x + bw * 0.4, y + bh * 0.58, bw * 0.1, bh * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c4841d";
    ctx.lineWidth = Math.max(2, bh * 0.06);
    ctx.beginPath();
    ctx.arc(x + bw * 0.5, y + bh * 0.28, bw * 0.16, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = "#e8a317";
    ctx.beginPath();
    ctx.arc(x + bw * 0.5, y + bh * 0.36, bw * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff8e6";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitCenterText("₫", x + bw * 0.52, y + bh * 0.64, bw * 0.5, bh * 0.28);
    ctx.restore();
  }

  function loanBox(e: Ent, sx: number) {
    const bob = Math.sin(animT * 2.2 + e.phase) * 4;
    const lift = e.h + bob;
    const bh = heroW * 0.28;
    const bw = bh * 1.15;
    return { x: sx - bw / 2, y: groundY - lift - bh, w: bw, h: bh };
  }

  function drawLoan(e: Ent) {
    const box = loanBox(e, e.x - camera);
    const { x, y, w: bw, h: bh } = box;
    ctx.save();
    ctx.fillStyle = "rgba(42,28,18,0.16)";
    ctx.beginPath();
    ctx.ellipse(x + bw * 0.5, y + bh + 3, bw * 0.28, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e23b4a";
    ctx.beginPath();
    ctx.moveTo(x + bw * 0.18, y + bh * 0.22);
    ctx.lineTo(x + bw * 0.5, y + bh * 0.42);
    ctx.lineTo(x + bw * 0.82, y + bh * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.arc(x + bw * 0.5, y + bh * 0.58, bw * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff6d2";
    ctx.lineWidth = Math.max(1.5, bh * 0.045);
    ctx.beginPath();
    ctx.arc(x + bw * 0.5, y + bh * 0.58, bw * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#8a4b12";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitCenterText("Thưởng", x + bw * 0.5, y + bh * 0.58, bw * 0.5, bh * 0.2);
    ctx.restore();
  }

  function fitCenterText(text: string, cx: number, cy: number, maxW: number, px: number) {
    let size = px;
    ctx.font = `700 ${size}px "Be Vietnam Pro", sans-serif`;
    const measured = ctx.measureText(text).width;
    if (measured > maxW && measured > 0) size = Math.max(7, size * (maxW / measured));
    ctx.font = `700 ${size}px "Be Vietnam Pro", sans-serif`;
    ctx.fillText(text, cx, cy);
  }

  function roundRect(x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawBird(e: Ent) {
    const img = frameOf(sprites.bird, Math.floor(animT * 10));
    const sx = e.x - camera;
    const bw = heroW * 0.26;
    const bob = Math.sin(animT * 2.4 + e.phase) * heroW * 0.02;
    const cy = groundY - heroW * 0.9 + bob;
    if (!img) {
      ctx.fillStyle = "#6b4a32";
      ctx.beginPath();
      ctx.ellipse(sx, cy, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const bh = bw * (img.height / img.width);
    ctx.drawImage(img, sx - bw / 2, cy - bh * 0.5, bw, bh);
  }

  function drawPuff(p: Puff) {
    const a = clamp(p.life / p.max, 0, 1);
    ctx.globalAlpha = a * 0.55;
    ctx.fillStyle = p.warm > 0.4 ? "#c9b4a4" : "#f4f1ec";
    ctx.beginPath();
    ctx.arc(p.x - camera, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawActor(px: number, dip: number, ducking: boolean) {
    if (phase === "menu" || finale === "none" || finale === "arrive") {
      drawPlayer(px, dip, ducking);
      return;
    }
    if (finale === "fall") {
      drawFall(px);
      return;
    }
    if (finale === "sad" || (phase === "over" && !won)) {
      drawScene(sprites.sad, px, heroW * 1.35, false);
      return;
    }
    if (finale === "cheer" || (phase === "over" && won)) {
      drawScene(sprites.cheer, px, heroW * 1.7, true);
      return;
    }
    drawPlayer(px, dip, ducking);
  }

  function drawFall(px: number) {
    const u = clamp(finaleT / 0.9, 0, 1);
    const img = sprites.ride[0] ?? sprites.hero;
    ctx.save();
    ctx.globalAlpha = 1 - u * 0.85;
    ctx.translate(px - u * heroW * 0.42, groundY);
    ctx.rotate(-u * 0.85);
    if (img) {
      const ref = sprites.ride[0]?.width || img.width || 1;
      const s = heroW / ref;
      const w = img.width * s;
      const h = img.height * s;
      ctx.drawImage(img, -w / 2, -h, w, h);
    }
    ctx.restore();
    if (u > 0.45) {
      ctx.save();
      ctx.globalAlpha = (u - 0.45) / 0.55;
      drawScene(sprites.sad, px, heroW * 1.35, false);
      ctx.restore();
    }
  }

  function drawScene(img: HTMLImageElement | null, px: number, targetW: number, cheer: boolean) {
    if (!img) {
      drawSceneFallback(px, cheer);
    } else {
      const w = targetW;
      const h = targetW * (img.height / img.width);
      ctx.drawImage(img, px - w * 0.48, groundY - h, w, h);
    }
    if (!cheer) return;
    for (let i = 0; i < 6; i++) {
      const bob = Math.sin(finaleT * 9 + i) * heroW * 0.03;
      const x = px + (i - 2.5) * heroW * 0.16;
      const y = groundY - heroW * (0.55 + (i % 3) * 0.16) + bob;
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = i % 2 === 0 ? "#f2c14d" : "#e4572e";
      ctx.beginPath();
      ctx.arc(x, y, heroW * 0.018, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawSceneFallback(px: number, cheer: boolean) {
    ctx.fillStyle = "#f26b1d";
    ctx.beginPath();
    ctx.ellipse(px + heroW * 0.18, groundY - heroW * 0.1, heroW * 0.26, heroW * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2118";
    ctx.beginPath();
    ctx.arc(px - heroW * 0.02, groundY - heroW * 0.1, heroW * 0.045, 0, Math.PI * 2);
    ctx.arc(px + heroW * 0.32, groundY - heroW * 0.1, heroW * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c4313f";
    ctx.fillRect(px - heroW * 0.34, groundY - heroW * 0.5, heroW * 0.14, heroW * 0.4);
    ctx.fillStyle = "#f1c7a3";
    ctx.beginPath();
    ctx.arc(px - heroW * 0.27, groundY - heroW * 0.58, heroW * 0.06, 0, Math.PI * 2);
    ctx.fill();
    if (!cheer) return;
    ctx.fillStyle = "#3d6b4f";
    for (const ox of [-0.55, 0.5, 0.68]) {
      ctx.fillRect(px + heroW * ox, groundY - heroW * 0.42, heroW * 0.08, heroW * 0.32);
    }
  }

  function drawPlayer(px: number, dip: number, ducking: boolean) {
    let pose: "ride" | "jump" | "duck" | "hurt" = "ride";
    let index = Math.floor(animT * (6 + (speed / Math.max(1, heroW)) * 2));
    if (hurtT > 0) {
      pose = "hurt";
      index = Math.min(3, Math.floor((1 - hurtT / 0.7) * 4));
    } else if (ducking) {
      pose = "duck";
      index = Math.floor(animT * 8);
    } else if (!grounded) {
      pose = "jump";
      index = vy < 0 ? (holdJump < 0.1 ? 0 : 1) : feetY > groundY - heroW * 0.12 ? 3 : 2;
    }
    const list = sprites[pose];
    const img = frameOf(list, index) ?? sprites.hero;
    const ref = sprites.ride[0]?.width || img?.width || 1;
    const mul = pose === "duck" ? 0.9 : pose === "hurt" ? 0.92 : 1;
    const blink = invuln > 0 && Math.floor(animT * 14) % 2 === 0;

    ctx.save();
    ctx.translate(px, feetY + dip);
    const angle = spinAngle();
    if (angle !== 0) {
      ctx.translate(0, -heroW * 0.48);
      ctx.rotate(angle);
      ctx.translate(0, heroW * 0.48);
    }
    const bob = grounded && pose === "ride" && !reduce ? Math.sin(animT * 14) * 1.4 : 0;
    ctx.translate(0, bob);
    if (pose === "hurt" && !reduce) ctx.rotate(Math.sin(animT * 28) * 0.05);
    ctx.scale(1 + squash * 0.4, 1 - squash);
    ctx.globalAlpha = blink ? 0.4 : 1;

    if (img) {
      const s = (heroW / ref) * mul;
      const w = img.width * s;
      const h = img.height * s;
      if (hurtT > 0.35) ctx.filter = "saturate(1.35) brightness(1.25)";
      ctx.drawImage(img, -w / 2, -h, w, h);
      ctx.filter = "none";
      const glow = lampGlow();
      if (glow > 0.02) {
        const lx = w * 0.34;
        const ly = -h * 0.3;
        const rad = h * 0.18;
        const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, rad);
        g.addColorStop(0, `rgba(255,252,230,${0.95 * glow})`);
        g.addColorStop(0.35, `rgba(255,214,90,${0.55 * glow})`);
        g.addColorStop(1, "rgba(255,190,60,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,245,${0.9 * glow})`;
        ctx.beginPath();
        ctx.arc(lx, ly, h * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      drawFallback(ctx);
    }
    ctx.restore();
  }

  function drawFallback(g: CanvasRenderingContext2D) {
    g.fillStyle = "#f26b1d";
    g.fillRect(-heroW * 0.28, -heroW * 0.28, heroW * 0.56, heroW * 0.16);
    g.fillStyle = "#2a2118";
    g.beginPath();
    g.arc(-heroW * 0.16, -heroW * 0.08, heroW * 0.07, 0, Math.PI * 2);
    g.arc(heroW * 0.18, -heroW * 0.08, heroW * 0.07, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#d7263d";
    g.fillRect(-heroW * 0.05, -heroW * 0.48, heroW * 0.16, heroW * 0.28);
  }

  function loop(ts: number) {
    if (disposed) return;
    if (!lastTs) lastTs = ts;
    let delta = (ts - lastTs) / 1000;
    lastTs = ts;
    if (delta > 0.1) delta = 0.1;
    acc += delta;
    let steps = 0;
    while (acc >= 1 / 60 && steps < 5) {
      step(1 / 60);
      acc -= 1 / 60;
      steps += 1;
    }
    const span = Math.max(1, maxSpeed() - minSpeed());
    const norm = clamp((speed - minSpeed()) / span, 0, 1);
    sfx.purr(norm, phase === "playing" || phase === "menu");
    render();
    emit(false);
    raf = requestAnimationFrame(loop);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.repeat) return;
    if (JUMP_CODES.has(e.code) || DUCK_CODES.has(e.code) || SLOW_CODES.has(e.code) || FAST_CODES.has(e.code) || e.code === "KeyP" || e.code === "Escape") {
      e.preventDefault();
    }
    sfx.unlock();
    keys.add(e.code);
    if (!qaKeys && JUMP_CODES.has(e.code) && phase === "playing") jumpEdges += 1;
    if (!qaKeys && DUCK_CODES.has(e.code) && phase === "playing") duckTimer = Math.max(duckTimer, 0.48);
    if (e.code === "KeyP" || e.code === "Escape") {
      if (phase === "playing") pause();
      else if (phase === "paused") resume();
    }
  }

  function onKeyUp(e: KeyboardEvent) {
    keys.delete(e.code);
  }

  function onBlur() {
    keys.clear();
    buttons.slow = false;
    buttons.fast = false;
    buttons.jump = false;
    buttons.duck = false;
    ptr = null;
  }

  function onHide() {
    if (document.hidden && phase === "playing") pause();
  }

  function pause() {
    if (phase !== "playing") return;
    phase = "paused";
    sfx.purr(0, false);
    emit(true);
  }

  function resume() {
    if (phase !== "paused") return;
    phase = "playing";
    lastTs = 0;
    acc = 0;
    emit(true);
  }

  function start() {
    sfx.unlock();
    if (phase === "playing") return;
    resetRun();
    phase = "playing";
    lastTs = 0;
    acc = 0;
    emit(true);
  }

  function restart() {
    sfx.unlock();
    resetRun();
    phase = "playing";
    lastTs = 0;
    acc = 0;
    emit(true);
  }

  function home() {
    phase = "menu";
    finale = "none";
    finaleT = 0;
    won = false;
    clearWorld();
    grounded = true;
    feetY = groundY;
    sfx.purr(0, false);
    emit(true);
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onHide);

  window.__controlsTest = {
    getYaw: () => 0,
    getSpeed: () => speed,
    getGear: () => gear,
    holding: () => (holdLight ? 1 : 0),
    getX: () => playerX(),
    getFeet: () => feetY,
    setKeys: (codes) => {
      qaKeys = new Set(codes);
    },
    setSteer: (v) => {
      qaSteer = v;
    },
    start: () => start(),
  };

  raf = requestAnimationFrame(loop);
  emit(true);

  return {
    resize: (w, h, nextDpr) => {
      viewW = Math.max(1, w);
      viewH = Math.max(1, h);
      dpr = nextDpr || 1;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      layout();
      if (grounded) feetY = groundY;
    },
    start,
    pause,
    resume,
    restart,
    home,
    toggleMute: () => {
      sfx.muted = !sfx.muted;
      save.muted = sfx.muted;
      if (sfx.muted) sfx.purr(0, false);
      persist();
      emit(true);
    },
    setName: (name) => {
      if (!NAMES.includes(name)) return;
      save.name = name;
      if (sessionId) {
        const row = save.scores.find((s) => s.id === sessionId);
        if (row) row.name = name;
        save.scores.sort(byRank);
      }
      persist();
      emit(true);
    },
    button: (action, down) => {
      sfx.unlock();
      buttons[action] = down;
      if (action === "jump" && down && phase === "playing") jumpEdges += 1;
      if (action === "duck" && down && phase === "playing") duckTimer = Math.max(duckTimer, 0.5);
      if (action === "slow" && down) gearDown();
      if (action === "fast" && down) gearUp();
    },
    pointer: (type, x, y) => {
      sfx.unlock();
      if (phase !== "playing") return;
      if (type === "down") {
        ptr = { sx: x, sy: y, axis: "none", latched: false, jump: false, duck: false };
        return;
      }
      if (!ptr) return;
      if (type === "up") {
        const moved = Math.hypot(x - ptr.sx, y - ptr.sy);
        if (ptr.axis === "none" && moved < 22) {
          if (y < viewH * 0.62) jumpEdges += 1;
          else duckTimer = Math.max(duckTimer, 0.5);
        }
        ptr = null;
        jumpHeld = false;
        return;
      }
      const dx = x - ptr.sx;
      const dy = y - ptr.sy;
      if (ptr.axis === "none" && Math.hypot(dx, dy) > 20) {
        ptr.axis = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      }
      ptr.jump = false;
      ptr.duck = false;
      if (ptr.axis === "h") {
        if (!ptr.latched && Math.abs(dx) > 36) {
          ptr.latched = true;
          if (dx > 0) gearUp();
          else gearDown();
        }
      } else if (ptr.axis === "v") {
        if (dy < -24) {
          if (!jumpHeld) jumpEdges += 1;
          ptr.jump = true;
          jumpHeld = true;
        } else if (dy > 28) {
          ptr.duck = true;
          jumpHeld = false;
        }
      }
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onHide);
      if (window.__controlsTest) delete window.__controlsTest;
      sfx.purr(0, false);
    },
  };
}

function has(set: Set<string>, codes: Set<string>) {
  for (const code of codes) if (set.has(code)) return true;
  return false;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function rects(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function mod(n: number, m: number) {
  if (m <= 0) return 0;
  return ((n % m) + m) % m;
}
