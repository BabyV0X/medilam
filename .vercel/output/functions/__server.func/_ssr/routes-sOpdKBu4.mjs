import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as Play, d as Heart, f as ArrowUp, i as Trophy, l as Pause, n as Volume2, o as RotateCcw, p as ArrowDown, r as Turtle, s as Rabbit, t as VolumeX, u as House } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-sOpdKBu4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function loadImage(url) {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
		img.onerror = () => resolve(null);
		img.src = url;
	});
}
async function loadFrames(prefix, count) {
	return (await Promise.all(Array.from({ length: count }, (_, i) => loadImage(`/game/${prefix}-${i}.png`)))).filter((img) => img !== null);
}
async function loadSprites() {
	const [hero, ride, jump, duck, hurt, bird, cone, crate, rock, flower, trees, city, sad, cheer] = await Promise.all([
		loadImage("/game/hero.png"),
		loadFrames("ride", 4),
		loadFrames("jump", 4),
		loadFrames("duck", 4),
		loadFrames("hurt", 4),
		loadFrames("bird", 4),
		loadImage("/game/cone.png"),
		loadImage("/game/crate.png"),
		loadImage("/game/rock.png"),
		loadImage("/game/flower.png"),
		loadImage("/game/trees.png"),
		loadImage("/game/bg-city.jpg"),
		loadImage("/game/sad.png?v=3"),
		loadImage("/game/cheer.png")
	]);
	return {
		hero,
		ride,
		jump,
		duck,
		hurt,
		bird,
		cone,
		crate,
		rock,
		flower,
		trees,
		city,
		sad,
		cheer
	};
}
var Sfx = class {
	ctx = null;
	engine = null;
	engineGain = null;
	muted = false;
	unlock() {
		if (typeof window === "undefined") return;
		const AC = window.AudioContext ?? window.webkitAudioContext;
		if (!AC) return;
		if (!this.ctx) {
			const ctx = new AC();
			const osc = ctx.createOscillator();
			osc.type = "triangle";
			osc.frequency.value = 58;
			const filter = ctx.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.value = 220;
			const gain = ctx.createGain();
			gain.gain.value = 0;
			osc.connect(filter);
			filter.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			this.ctx = ctx;
			this.engine = osc;
			this.engineGain = gain;
		}
		if (this.ctx.state === "suspended") this.ctx.resume();
	}
	purr(speedNorm, on) {
		if (!this.ctx || !this.engine || !this.engineGain) return;
		const now = this.ctx.currentTime;
		const vol = !on || this.muted ? 0 : .016 + speedNorm * .022;
		this.engine.frequency.setTargetAtTime(54 + speedNorm * 48, now, .12);
		this.engineGain.gain.setTargetAtTime(vol, now, .08);
	}
	tone(freq, dur, type, gain, slide = 0) {
		if (!this.ctx || this.muted) return;
		const now = this.ctx.currentTime;
		const osc = this.ctx.createOscillator();
		const amp = this.ctx.createGain();
		osc.type = type;
		osc.frequency.setValueAtTime(freq, now);
		if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur);
		amp.gain.setValueAtTime(gain, now);
		amp.gain.exponentialRampToValueAtTime(1e-4, now + dur);
		osc.connect(amp);
		amp.connect(this.ctx.destination);
		osc.start(now);
		osc.stop(now + dur + .02);
	}
	jump() {
		this.tone(420, .14, "sine", .07, 280);
	}
	flower() {
		this.tone(660, .1, "sine", .06, 220);
		window.setTimeout(() => this.tone(880, .12, "sine", .05), 70);
	}
	yeah() {
		if (!this.ctx || this.muted) return;
		const ctx = this.ctx;
		const now = ctx.currentTime;
		const dur = .38;
		const osc = ctx.createOscillator();
		const shaper = ctx.createWaveShaper();
		const curve = /* @__PURE__ */ new Float32Array(256);
		for (let i = 0; i < 256; i++) curve[i] = Math.tanh((i / 128 - 1) * 2.4);
		shaper.curve = curve;
		osc.type = "sawtooth";
		osc.frequency.setValueAtTime(280, now);
		osc.frequency.exponentialRampToValueAtTime(460, now + .07);
		osc.frequency.exponentialRampToValueAtTime(210, now + dur);
		const noise = ctx.createBufferSource();
		const nbuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .06), ctx.sampleRate);
		const data = nbuf.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		noise.buffer = nbuf;
		const nfilt = ctx.createBiquadFilter();
		nfilt.type = "highpass";
		nfilt.frequency.value = 1800;
		const ng = ctx.createGain();
		ng.gain.setValueAtTime(.08, now);
		ng.gain.exponentialRampToValueAtTime(1e-4, now + .05);
		const formants = [
			{
				f: 520,
				q: 7,
				g: .85,
				glide: 680
			},
			{
				f: 2200,
				q: 9,
				g: .38,
				glide: 1450
			},
			{
				f: 2900,
				q: 6,
				g: .16
			}
		];
		const amp = ctx.createGain();
		amp.gain.setValueAtTime(1e-4, now);
		amp.gain.exponentialRampToValueAtTime(.2, now + .025);
		amp.gain.setValueAtTime(.16, now + .12);
		amp.gain.exponentialRampToValueAtTime(1e-4, now + dur);
		osc.connect(shaper);
		for (const spec of formants) {
			const filter = ctx.createBiquadFilter();
			const gain = ctx.createGain();
			filter.type = "bandpass";
			filter.Q.value = spec.q;
			filter.frequency.setValueAtTime(spec.f, now);
			if (spec.glide) filter.frequency.exponentialRampToValueAtTime(spec.glide, now + .16);
			gain.gain.value = spec.g;
			shaper.connect(filter);
			filter.connect(gain);
			gain.connect(amp);
		}
		noise.connect(nfilt);
		nfilt.connect(ng);
		ng.connect(amp);
		amp.connect(ctx.destination);
		osc.start(now);
		noise.start(now);
		osc.stop(now + dur + .02);
		noise.stop(now + .06);
	}
	ting() {
		this.tone(1560, .07, "sine", .045, 180);
		window.setTimeout(() => this.tone(1880, .09, "sine", .04, 120), 115);
	}
	loan() {
		this.tone(520, .08, "sine", .06, 160);
		window.setTimeout(() => this.tone(780, .12, "sine", .05, 80), 80);
	}
	cheer() {
		this.tone(523, .12, "sine", .06);
		window.setTimeout(() => this.tone(659, .12, "sine", .055), 120);
		window.setTimeout(() => this.tone(784, .18, "sine", .05), 240);
	}
	hurt() {
		this.tone(180, .22, "triangle", .08, -100);
	}
	over() {
		this.tone(392, .16, "sine", .06);
		window.setTimeout(() => this.tone(330, .22, "sine", .05), 140);
	}
};
var SAVE_KEY = "me-di-lam-v1";
var NAMES$1 = [
	"Bé",
	"Na",
	"Bo",
	"An",
	"Mẹ",
	"Ú"
];
var JUMP_CODES = /* @__PURE__ */ new Set([
	"KeyW",
	"ArrowUp",
	"Space"
]);
var DUCK_CODES = /* @__PURE__ */ new Set(["KeyS", "ArrowDown"]);
var SLOW_CODES = /* @__PURE__ */ new Set(["KeyA", "ArrowLeft"]);
var FAST_CODES = /* @__PURE__ */ new Set(["KeyD", "ArrowRight"]);
function loadSave() {
	const blank = {
		v: 1,
		name: "Bé",
		muted: false,
		scores: []
	};
	try {
		const raw = localStorage.getItem(SAVE_KEY);
		if (!raw) return blank;
		const parsed = JSON.parse(raw);
		return {
			v: 1,
			name: typeof parsed.name === "string" && parsed.name ? parsed.name : "Bé",
			muted: Boolean(parsed.muted),
			scores: Array.isArray(parsed.scores) ? parsed.scores.filter(validScore).slice(0, 8) : []
		};
	} catch {
		return blank;
	}
}
function validScore(row) {
	return !!row && typeof row.score === "number" && typeof row.name === "string";
}
function createEngine(canvas, sprites, onHud) {
	const ctxMaybe = canvas.getContext("2d");
	if (!ctxMaybe) throw new Error("Canvas không dùng được");
	const ctx = ctxMaybe;
	const sfx = new Sfx();
	const save = loadSave();
	sfx.muted = save.muted;
	const ents = Array.from({ length: 20 }, () => ({
		alive: false,
		kind: "cone",
		x: 0,
		w: 0,
		h: 0,
		phase: 0
	}));
	const puffs = Array.from({ length: 56 }, () => ({
		on: false,
		x: 0,
		y: 0,
		vx: 0,
		vy: 0,
		life: 0,
		max: 1,
		r: 8,
		warm: 0
	}));
	const floats = Array.from({ length: 6 }, () => ({
		on: false,
		text: "",
		x: 0,
		y: 0,
		life: 0
	}));
	let viewW = 390;
	let viewH = 520;
	let dpr = 1;
	let groundY = 400;
	let heroW = 200;
	let phase = "menu";
	let camera = 0;
	let ahead = 800;
	let speed = 240;
	let feetY = 400;
	let vy = 0;
	let grounded = true;
	let coyote = .14;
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
	let finale = "none";
	let finaleT = 0;
	let won = false;
	let cheerN = 0;
	let wheelSpin = 0;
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
	const keys = /* @__PURE__ */ new Set();
	let qaKeys = null;
	let qaSteer = null;
	let prevQaJump = false;
	let jumpEdges = 0;
	let jumpBuffer = 0;
	let airJumps = 0;
	let spinning = false;
	let spinT = 0;
	let smokeAcc = 0;
	const buttons = {
		slow: false,
		fast: false,
		jump: false,
		duck: false
	};
	let ptr = null;
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	function bestScore() {
		return save.scores.reduce((m, row) => Math.max(m, row.score), 0);
	}
	function persist() {
		try {
			localStorage.setItem(SAVE_KEY, JSON.stringify(save));
		} catch {}
	}
	function hud() {
		const span = Math.max(1, maxSpeed() - minSpeed());
		return {
			phase,
			score: Math.floor(score),
			best: bestScore(),
			lives,
			speedNorm: clamp((speed - minSpeed()) / span, 0, 1),
			muted: sfx.muted,
			name: save.name,
			scores: save.scores.slice(0, 5),
			record,
			ready,
			won,
			ending: finale !== "none"
		};
	}
	function emit(force = false) {
		const now = performance.now();
		if (!force && now - lastEmit < 90) return;
		lastEmit = now;
		onHud(hud());
	}
	function layout() {
		groundY = viewH * .72;
		heroW = clamp(Math.min(viewH * .4, viewW * .4), 112, 250);
	}
	function minSpeed() {
		const ramp = Math.min(.28, runTime / 100);
		return heroW * (1.12 + ramp);
	}
	function maxSpeed() {
		const ramp = Math.min(.28, runTime / 100);
		return heroW * (2.25 + ramp);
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
		speed = minSpeed();
		feetY = groundY;
		vy = 0;
		grounded = true;
		coyote = .14;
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
		propTick = 0;
		lesson = 0;
	}
	function spawn(kind, x, w, h) {
		for (const e of ents) {
			if (e.alive) continue;
			e.alive = true;
			e.kind = kind;
			e.x = x;
			e.w = w;
			e.h = h;
			e.phase = Math.random() * Math.PI * 2;
			return;
		}
	}
	function spawnPattern() {
		if (runTime < 4.2) {
			spawn("book", ahead, heroW * .2, runTime > 1.5 ? heroW * .3 : 0);
			ahead += heroW * 1.45;
			return;
		}
		const gap = Math.max(heroW * 2.7, speed * 1.32);
		if (lesson < 3) {
			const stepLesson = lesson;
			lesson += 1;
			if (stepLesson === 0) spawn("cone", ahead, heroW * .18, heroW * .15);
			else if (stepLesson === 1) spawn("pit", ahead, heroW * .36, heroW * .14);
			else spawn("bird", ahead, heroW * .34, heroW * .18);
			ahead += gap;
			return;
		}
		const roll = Math.random();
		if (roll < .14) {
			spawn("loan", ahead, heroW * .24, heroW * 1.5);
			ahead += gap;
			return;
		}
		if (roll < .36) {
			spawn("book", ahead, heroW * .2, 0);
			spawn("book", ahead + heroW * .7, heroW * .2, heroW * .32);
			spawn("book", ahead + heroW * 1.35, heroW * .2, 0);
			ahead += heroW * 2.3;
			return;
		}
		if (roll < .58) {
			const t = Math.min(1, runTime / 55);
			const pitW = heroW * (.32 + t * .14 + Math.random() * .04);
			spawn("pit", ahead, pitW, heroW * .14);
			ahead += gap + pitW * .3;
			return;
		}
		if (roll < .78) {
			spawn("bird", ahead, heroW * .34, heroW * .18);
			ahead += gap;
			return;
		}
		const kinds = [
			"cone",
			"crate",
			"rock"
		];
		const kind = kinds[propTick % kinds.length] ?? "cone";
		propTick += 1;
		const h = kind === "rock" ? heroW * .08 : kind === "crate" ? heroW * .16 : heroW * .15;
		spawn(kind, ahead, heroW * .18, h);
		ahead += gap;
	}
	function takePuff() {
		for (const p of puffs) if (!p.on) return p;
		return null;
	}
	function emitSmoke(x, y, burst, warm) {
		const n = burst ? 12 : 1;
		for (let i = 0; i < n; i++) {
			const p = takePuff();
			if (!p) return;
			p.on = true;
			p.x = x + (Math.random() - .5) * (burst ? 26 : 6);
			p.y = y + (Math.random() - .5) * (burst ? 16 : 4);
			p.vx = -40 - Math.random() * (burst ? 90 : 40);
			p.vy = -20 - Math.random() * 50;
			p.life = burst ? .45 + Math.random() * .35 : .55 + Math.random() * .35;
			p.max = p.life;
			p.r = (burst ? 10 : 7) + Math.random() * 8;
			p.warm = warm;
		}
	}
	function floatText(text, x, y) {
		for (const f of floats) {
			if (f.on) continue;
			f.on = true;
			f.text = text;
			f.x = x;
			f.y = y;
			f.life = .95;
			return;
		}
	}
	function hurt(reason) {
		if (invuln > 0 || phase !== "playing" || dying > 0 || finale !== "none") return;
		lives -= 1;
		invuln = 1.75;
		hurtT = .7;
		flash = 1;
		shake = reason === "pit" ? 14 : 8;
		if (reason === "pit") dipT = .4;
		speed = Math.max(minSpeed(), speed * .62);
		sfx.hurt();
		const px = playerX();
		emitSmoke(px - heroW * .2, feetY - heroW * .1, true, reason === "pit" ? .7 : .2);
		floatText(reason === "pit" ? "Xụp ổ gà!" : "Ái da!", px, feetY - heroW * .85);
		try {
			navigator.vibrate?.(reason === "pit" ? 36 : 18);
		} catch {}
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
			at: sessionId
		});
		save.scores.sort((a, b) => b.score - a.score);
		save.scores = save.scores.slice(0, 8);
		persist();
		if (!won) sfx.over();
		sfx.purr(0, false);
		emit(true);
	}
	function playerX() {
		const span = Math.max(1, maxSpeed() - minSpeed());
		const bias = (clamp((speed - minSpeed()) / span, 0, 1) - .15) * Math.min(22, heroW * .08);
		const half = heroW * .5;
		return Math.max(half + 20, Math.min(viewW * .34, viewW - half - 16)) + bias;
	}
	function readInput() {
		const held = qaKeys ?? keys;
		let slow = buttons.slow || has(held, SLOW_CODES);
		let fast = buttons.fast || has(held, FAST_CODES);
		let duck = buttons.duck || has(held, DUCK_CODES);
		let jump = buttons.jump || has(held, JUMP_CODES);
		if (qaSteer !== null) {
			if (qaSteer > .2) slow = true;
			if (qaSteer < -.2) fast = true;
		}
		if (ptr) {
			slow = slow || ptr.slow;
			fast = fast || ptr.fast;
			duck = duck || ptr.duck;
			jump = jump || ptr.jump;
		}
		const qaJump = qaKeys ? has(qaKeys, JUMP_CODES) : false;
		if (qaKeys && qaJump && !prevQaJump) jumpEdges += 1;
		prevQaJump = qaJump;
		return {
			slow,
			fast,
			duck,
			jump
		};
	}
	function groundHop() {
		vy = -heroW * 2.45;
		grounded = false;
		coyote = 0;
		holdJump = 0;
		cutApplied = false;
		squash = .08;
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
		squash = .04;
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
		jumpBuffer = .14;
	}
	function spinAngle() {
		if (!spinning) return 0;
		const u = clamp(spinT / .82, 0, 1);
		const eased = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
		return -Math.PI * 2 * eased;
	}
	function headHit(px) {
		const angle = spinAngle();
		const pivot = heroW * .48;
		const lx = -heroW * .06;
		const relY = -heroW * .84 + pivot;
		const c = Math.cos(angle);
		const s = Math.sin(angle);
		const wx = px + lx * c - relY * s;
		const wy = feetY - pivot + lx * s + relY * c;
		const size = heroW * .15;
		return {
			x: wx - size * .5,
			y: wy - size * .5,
			w: size,
			h: size
		};
	}
	function lampGlow() {
		if (!spinning) return 0;
		let peak = 0;
		for (const t0 of [.1, .42]) {
			const d = Math.abs(spinT - t0);
			if (d < .07) peak = Math.max(peak, 1 - d / .07);
		}
		return peak;
	}
	function rollWheels(dist) {
		wheelSpin += dist / Math.max(24, heroW * .1);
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
	function stepArrival(dt) {
		finaleT += dt;
		speed = Math.max(0, speed - heroW * 1.6 * dt);
		if (finale === "cheer") speed = 0;
		camera += speed * dt;
		rollWheels(speed * dt);
		if (finale === "arrive" && (speed < heroW * .2 || finaleT > 1.5)) {
			finale = "cheer";
			finaleT = 0;
			speed = 0;
			grounded = true;
			feetY = groundY;
			sfx.cheer();
			floatText("Hoan hô!", playerX(), groundY - heroW * .95);
		}
		if (finale === "cheer") {
			const tick = Math.floor(finaleT * 2.2);
			if (tick > cheerN) {
				cheerN = tick;
				const notes = [
					"Hoan hô!",
					"Giỏi quá!",
					"Vỗ tay!"
				];
				floatText(notes[tick % notes.length] ?? "Hoan hô!", playerX() + (tick % 3 - 1) * heroW * .35, groundY - heroW * (.7 + tick % 2 * .2));
			}
			if (finaleT > 2.5) {
				won = true;
				finishRun();
			}
		}
		stepPuffs(dt);
		stepFloats(dt);
		decayJuice(dt);
	}
	function step(dt) {
		layout();
		animT += dt;
		if (phase === "menu") {
			camera += heroW * .32 * dt;
			rollWheels(heroW * .32 * dt);
			if (grounded) feetY = groundY;
			const px = playerX();
			smokeAcc += dt;
			if (smokeAcc > .08) {
				smokeAcc = 0;
				emitSmoke(camera + px - heroW * .36, feetY - heroW * .16, false, 0);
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
		const lo = minSpeed();
		const hi = maxSpeed();
		if (dying <= 0) {
			if (input.fast && !input.slow) speed += (hi - lo) * 1.15 * dt;
			else if (input.slow && !input.fast) speed -= (hi - lo) * 1.15 * dt;
		}
		speed = clamp(speed, lo, hi);
		camera += speed * dt;
		rollWheels(speed * dt);
		if (dying > 0) {
			dying -= dt;
			finaleT += dt;
			speed = Math.max(0, speed - heroW * 1.8 * dt);
			camera += speed * dt;
			rollWheels(speed * dt);
			if (finale === "fall" && finaleT > .9) finale = "sad";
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
		if (input.duck) duckTimer = Math.max(duckTimer, .08);
		else duckTimer = Math.max(0, duckTimer - dt);
		jumpBuffer = Math.max(0, jumpBuffer - dt);
		while (jumpEdges > 0) {
			jumpEdges -= 1;
			tryJump();
		}
		if (!grounded) {
			const rising = vy < 0;
			const grav = spinning && rising ? heroW * 5.05 : input.jump && rising && holdJump < .28 && airJumps < 2 ? heroW * 2.7 : heroW * 5.8;
			if (!spinning && !input.jump && rising && !cutApplied && holdJump > .02) {
				vy *= .62;
				cutApplied = true;
			}
			vy += grav * dt;
			if (vy > heroW * 3.4) vy = heroW * 3.4;
			feetY += vy * dt;
			holdJump += dt;
			if (spinning) {
				spinT += dt;
				if (spinT >= .82) spinning = false;
			}
			if (feetY >= groundY) {
				feetY = groundY;
				vy = 0;
				grounded = true;
				coyote = .14;
				squash = .14;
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
			coyote = .14;
			vy = 0;
			if (spinning) {
				spinning = false;
				spinT = 0;
			}
		}
		if (!grounded) coyote = Math.max(0, coyote - dt);
		const ducking = duckTimer > 0 && grounded;
		score += speed / Math.max(1, heroW) * dt * 26;
		if (finale === "none" && score >= 5e3) beginArrive();
		let guard = 0;
		while (ahead < camera + viewW + heroW * 1.3 && guard < 5) {
			spawnPattern();
			guard += 1;
		}
		const px = playerX();
		const hitW = heroW * .28;
		const hitH = heroW * (ducking ? .28 : .56);
		const pLeft = px - hitW / 2;
		const pTop = feetY - hitH;
		for (const e of ents) {
			if (!e.alive) continue;
			const sx = e.x - camera;
			if (sx < -heroW * 1.4) {
				e.alive = false;
				continue;
			}
			if (invuln > 0) continue;
			if (e.kind === "pit") {
				const lip = e.w * .16;
				const left = sx - e.w / 2 + lip;
				const right = sx + e.w / 2 - lip;
				if (px > left && px < right && feetY > groundY - heroW * .07) hurt("pit");
				continue;
			}
			if (e.kind === "book") {
				const box = bookBox(e, sx);
				if (rects(pLeft, pTop, hitW, hitH, box.x, box.y, box.w, box.h)) {
					e.alive = false;
					score += 40;
					sfx.flower();
					floatText("+40", px, feetY - heroW * .7);
				}
				continue;
			}
			if (e.kind === "loan") {
				if (spinning) {
					const box = loanBox(e, sx);
					if (rects(px - heroW * .5, feetY - heroW * 1.15, heroW, heroW * 1.2, box.x, box.y, box.w, box.h)) {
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
				const bw = heroW * .2;
				const bh = heroW * .11;
				const bx = sx - bw / 2;
				const by = groundY - heroW * .9 - bh / 2;
				const head = headHit(px);
				if (rects(head.x, head.y, head.w, head.h, bx, by, bw, bh)) hurt("bump");
				continue;
			}
			const bw = e.w * .85;
			const bh = e.h;
			if (rects(pLeft, pTop, hitW, hitH, sx - bw / 2, groundY - bh, bw, bh)) hurt("bump");
		}
		const exhaustX = camera + px - heroW * .36;
		const exhaustY = feetY - heroW * .15 + (dipT > 0 ? heroW * .06 : 0);
		smokeAcc += dt;
		const rate = .075 - (speed - lo) / Math.max(1, hi - lo) * .04;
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
	function decayJuice(dt) {
		flash = Math.max(0, flash - dt * 1.8);
		shake = Math.max(0, shake - dt * 22);
		squash = Math.max(0, squash - dt * 1.3);
	}
	function stepPuffs(dt) {
		for (const p of puffs) {
			if (!p.on) continue;
			p.life -= dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.r += dt * 14;
			if (p.life <= 0) p.on = false;
		}
	}
	function stepFloats(dt) {
		for (const f of floats) {
			if (!f.on) continue;
			f.life -= dt;
			f.y -= dt * 36;
			if (f.life <= 0) f.on = false;
		}
	}
	function frameOf(list, index) {
		if (list.length === 0) return sprites.hero;
		return list[(index % list.length + list.length) % list.length] ?? sprites.hero;
	}
	function render() {
		layout();
		const px = playerX();
		const dip = dipT > 0 ? Math.sin((1 - dipT / .4) * Math.PI) * heroW * .1 : 0;
		const ducking = duckTimer > 0 && grounded && phase === "playing";
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const jx = shake > 0 && !reduce ? (Math.random() - .5) * shake : 0;
		const jy = shake > 0 && !reduce ? (Math.random() - .5) * shake : 0;
		ctx.translate(jx, jy);
		ctx.clearRect(-20, -20, viewW + 40, viewH + 40);
		const sky = ctx.createLinearGradient(0, 0, 0, groundY);
		sky.addColorStop(0, "#8ecae6");
		sky.addColorStop(.55, "#d7f0fb");
		sky.addColorStop(1, "#fff1dc");
		ctx.fillStyle = sky;
		ctx.fillRect(0, 0, viewW, viewH);
		if (sprites.city) {
			const ih = groundY * 1.08;
			const iw = sprites.city.width / sprites.city.height * ih;
			const shift = -mod(camera * .16, iw);
			const y = groundY - ih + heroW * .18;
			ctx.drawImage(sprites.city, shift, y, iw, ih);
			ctx.drawImage(sprites.city, shift + iw, y, iw, ih);
			if (shift + iw * 2 < viewW) ctx.drawImage(sprites.city, shift + iw * 2, y, iw, ih);
		}
		if (sprites.trees) {
			const th = heroW * 1.25;
			const tw = sprites.trees.width / sprites.trees.height * th;
			const shift = -mod(camera * .42, tw);
			const y = groundY - th + 10;
			ctx.drawImage(sprites.trees, shift, y, tw, th);
			ctx.drawImage(sprites.trees, shift + tw, y, tw, th);
			if (shift + tw * 2 < viewW) ctx.drawImage(sprites.trees, shift + tw * 2, y, tw, th);
		}
		ctx.fillStyle = "#cbb89a";
		ctx.fillRect(0, groundY - 8, viewW, 12);
		ctx.fillStyle = "#4e4a46";
		ctx.fillRect(0, groundY, viewW, viewH - groundY);
		ctx.fillStyle = "#3c3835";
		ctx.fillRect(0, groundY + 18, viewW, 8);
		for (const e of ents) {
			if (!e.alive || e.kind !== "pit") continue;
			drawPit(e.x - camera, e.w, e.h);
		}
		ctx.fillStyle = "#efe6d6";
		const dash = 22;
		const offset = -mod(camera, 40);
		for (let x = offset; x < viewW; x += 40) {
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
			if (!p.on || p.life > p.max * .45) continue;
			drawPuff(p);
		}
		const shadowW = heroW * (grounded ? .32 : .2);
		ctx.fillStyle = "rgba(42,33,24,0.2)";
		ctx.beginPath();
		ctx.ellipse(px, groundY + 2, shadowW, heroW * .04, 0, 0, Math.PI * 2);
		ctx.fill();
		drawActor(px, dip, ducking);
		for (const p of puffs) {
			if (!p.on || p.life <= p.max * .45) continue;
			drawPuff(p);
		}
		for (const e of ents) {
			if (!e.alive || e.kind !== "bird") continue;
			drawBird(e);
		}
		const span = Math.max(1, maxSpeed() - minSpeed());
		const norm = clamp((speed - minSpeed()) / span, 0, 1);
		if (phase === "playing" && norm > .62 && !reduce) {
			ctx.strokeStyle = "rgba(255,248,243,0.45)";
			ctx.lineWidth = 3;
			ctx.beginPath();
			for (let i = 0; i < 3; i++) {
				const y = feetY - heroW * (.18 + i * .08);
				const x0 = px - heroW * (.7 + i * .08);
				ctx.moveTo(x0, y);
				ctx.lineTo(x0 - heroW * .18, y);
			}
			ctx.stroke();
		}
		ctx.font = `700 ${Math.max(16, heroW * .11)}px "Be Vietnam Pro", sans-serif`;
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
			const g = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * .2, viewW / 2, viewH / 2, viewH * .7);
			g.addColorStop(0, "rgba(215,38,61,0)");
			g.addColorStop(1, `rgba(215,38,61,${.38 * flash})`);
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, viewW, viewH);
		}
	}
	function drawPit(center, w, depth) {
		const x = center - w / 2;
		ctx.fillStyle = "#241c18";
		ctx.beginPath();
		ctx.moveTo(x + 8, groundY + 1);
		ctx.lineTo(x + w * .2, groundY + depth);
		ctx.quadraticCurveTo(x + w / 2, groundY + depth + 16, x + w * .8, groundY + depth);
		ctx.lineTo(x + w - 8, groundY + 1);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = "#120e0c";
		ctx.beginPath();
		ctx.ellipse(x + w / 2, groundY + depth * .72, w * .22, depth * .28, 0, 0, Math.PI * 2);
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
	function drawProp(e) {
		if (e.kind === "book") {
			drawBook(e);
			return;
		}
		if (e.kind === "loan") {
			drawLoan(e);
			return;
		}
		const img = e.kind === "cone" ? sprites.cone : e.kind === "crate" ? sprites.crate : sprites.rock;
		const sx = e.x - camera;
		if (!img) return;
		const targetH = e.kind === "rock" ? heroW * .13 : e.kind === "crate" ? heroW * .28 : heroW * .32;
		const targetW = targetH * (img.width / img.height);
		ctx.drawImage(img, sx - targetW / 2, groundY - targetH, targetW, targetH);
	}
	function bookBox(e, sx) {
		const bob = Math.sin(animT * 3 + e.phase) * 3;
		const lift = e.h + bob;
		const bh = heroW * .22;
		const bw = bh * 1.55;
		return {
			x: sx - bw / 2,
			y: groundY - lift - bh,
			w: bw,
			h: bh
		};
	}
	function drawBook(e) {
		const { x, y, w: bw, h: bh } = bookBox(e, e.x - camera);
		ctx.save();
		ctx.fillStyle = "rgba(42,28,18,0.22)";
		ctx.beginPath();
		ctx.ellipse(x + bw * .5, y + bh + 4, bw * .36, bh * .08, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#f6f1e8";
		roundRect(x + bw * .06, y + 2, bw * .94, bh - 2, bh * .08);
		ctx.fill();
		ctx.fillStyle = "#8f1d2c";
		roundRect(x, y, bw, bh, bh * .1);
		ctx.fill();
		ctx.strokeStyle = "#e6c56a";
		ctx.lineWidth = Math.max(1.25, bh * .045);
		roundRect(x + bw * .06, y + bh * .1, bw * .88, bh * .8, bh * .08);
		ctx.stroke();
		ctx.fillStyle = "#f8e7a8";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		fitCenterText("Sổ tiết kiệm", x + bw * .5, y + bh * .5, bw * .84, Math.max(8, bh * .28));
		ctx.restore();
	}
	function loanBox(e, sx) {
		const bob = Math.sin(animT * 2.2 + e.phase) * 4;
		const lift = e.h + bob;
		const bh = heroW * .24;
		const bw = bh * 1.2;
		return {
			x: sx - bw / 2,
			y: groundY - lift - bh,
			w: bw,
			h: bh
		};
	}
	function drawLoan(e) {
		const { x, y, w: bw, h: bh } = loanBox(e, e.x - camera);
		ctx.save();
		ctx.fillStyle = "rgba(42,28,18,0.16)";
		ctx.beginPath();
		ctx.ellipse(x + bw * .5, y + bh + 3, bw * .32, 3, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#1d4e89";
		roundRect(x, y + bh * .12, bw, bh * .88, bh * .08);
		ctx.fill();
		ctx.fillStyle = "#163a68";
		roundRect(x + bw * .08, y, bw * .42, bh * .18, 3);
		ctx.fill();
		ctx.fillStyle = "#f4efe4";
		roundRect(x + bw * .1, y + bh * .34, bw * .8, bh * .42, 3);
		ctx.fill();
		ctx.fillStyle = "#1d4e89";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		fitCenterText("Hồ sơ vay", x + bw * .5, y + bh * .55, bw * .74, Math.max(8, bh * .22));
		ctx.restore();
	}
	function fitCenterText(text, cx, cy, maxW, px) {
		let size = px;
		ctx.font = `700 ${size}px "Be Vietnam Pro", sans-serif`;
		const measured = ctx.measureText(text).width;
		if (measured > maxW && measured > 0) size = Math.max(7, size * (maxW / measured));
		ctx.font = `700 ${size}px "Be Vietnam Pro", sans-serif`;
		ctx.fillText(text, cx, cy);
	}
	function roundRect(x, y, w, h, r) {
		ctx.beginPath();
		ctx.roundRect(x, y, w, h, r);
	}
	function drawBird(e) {
		const img = frameOf(sprites.bird, Math.floor(animT * 10));
		const sx = e.x - camera;
		const bw = heroW * .26;
		const bob = Math.sin(animT * 2.4 + e.phase) * heroW * .02;
		const cy = groundY - heroW * .9 + bob;
		if (!img) {
			ctx.fillStyle = "#6b4a32";
			ctx.beginPath();
			ctx.ellipse(sx, cy, 16, 8, 0, 0, Math.PI * 2);
			ctx.fill();
			return;
		}
		const bh = bw * (img.height / img.width);
		ctx.drawImage(img, sx - bw / 2, cy - bh * .5, bw, bh);
	}
	function drawPuff(p) {
		const a = clamp(p.life / p.max, 0, 1);
		ctx.globalAlpha = a * .55;
		ctx.fillStyle = p.warm > .4 ? "#c9b4a4" : "#f4f1ec";
		ctx.beginPath();
		ctx.arc(p.x - camera, p.y, p.r, 0, Math.PI * 2);
		ctx.fill();
		ctx.globalAlpha = 1;
	}
	function drawActor(px, dip, ducking) {
		if (phase === "menu" || finale === "none" || finale === "arrive") {
			drawPlayer(px, dip, ducking);
			return;
		}
		if (finale === "fall") {
			drawFall(px);
			return;
		}
		if (finale === "sad" || phase === "over" && !won) {
			drawScene(sprites.sad, px, heroW * 1.35, false);
			return;
		}
		if (finale === "cheer" || phase === "over" && won) {
			drawScene(sprites.cheer, px, heroW * 1.7, true);
			return;
		}
		drawPlayer(px, dip, ducking);
	}
	function drawFall(px) {
		const u = clamp(finaleT / .9, 0, 1);
		const img = sprites.ride[0] ?? sprites.hero;
		ctx.save();
		ctx.globalAlpha = 1 - u * .85;
		ctx.translate(px - u * heroW * .42, groundY);
		ctx.rotate(-u * .85);
		if (img) {
			const ref = sprites.ride[0]?.width || img.width || 1;
			const s = heroW / ref;
			const w = img.width * s;
			const h = img.height * s;
			ctx.drawImage(img, -w / 2, -h, w, h);
		}
		ctx.restore();
		if (u > .45) {
			ctx.save();
			ctx.globalAlpha = (u - .45) / .55;
			drawScene(sprites.sad, px, heroW * 1.35, false);
			ctx.restore();
		}
	}
	function drawScene(img, px, targetW, cheer) {
		if (!img) drawSceneFallback(px, cheer);
		else {
			const w = targetW;
			const h = targetW * (img.height / img.width);
			ctx.drawImage(img, px - w * .48, groundY - h, w, h);
		}
		if (!cheer) return;
		for (let i = 0; i < 6; i++) {
			const bob = Math.sin(finaleT * 9 + i) * heroW * .03;
			const x = px + (i - 2.5) * heroW * .16;
			const y = groundY - heroW * (.55 + i % 3 * .16) + bob;
			ctx.globalAlpha = .75;
			ctx.fillStyle = i % 2 === 0 ? "#f2c14d" : "#e4572e";
			ctx.beginPath();
			ctx.arc(x, y, heroW * .018, 0, Math.PI * 2);
			ctx.fill();
			ctx.globalAlpha = 1;
		}
	}
	function drawSceneFallback(px, cheer) {
		ctx.fillStyle = "#f26b1d";
		ctx.beginPath();
		ctx.ellipse(px + heroW * .18, groundY - heroW * .1, heroW * .26, heroW * .08, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#2a2118";
		ctx.beginPath();
		ctx.arc(px - heroW * .02, groundY - heroW * .1, heroW * .045, 0, Math.PI * 2);
		ctx.arc(px + heroW * .32, groundY - heroW * .1, heroW * .045, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#c4313f";
		ctx.fillRect(px - heroW * .34, groundY - heroW * .5, heroW * .14, heroW * .4);
		ctx.fillStyle = "#f1c7a3";
		ctx.beginPath();
		ctx.arc(px - heroW * .27, groundY - heroW * .58, heroW * .06, 0, Math.PI * 2);
		ctx.fill();
		if (!cheer) return;
		ctx.fillStyle = "#3d6b4f";
		for (const ox of [
			-.55,
			.5,
			.68
		]) ctx.fillRect(px + heroW * ox, groundY - heroW * .42, heroW * .08, heroW * .32);
	}
	function drawPlayer(px, dip, ducking) {
		let pose = "ride";
		let index = Math.floor(animT * (6 + speed / Math.max(1, heroW) * 2));
		if (hurtT > 0) {
			pose = "hurt";
			index = Math.min(3, Math.floor((1 - hurtT / .7) * 4));
		} else if (ducking) {
			pose = "duck";
			index = Math.floor(animT * 8);
		} else if (!grounded) {
			pose = "jump";
			index = vy < 0 ? holdJump < .1 ? 0 : 1 : feetY > groundY - heroW * .12 ? 3 : 2;
		}
		const list = sprites[pose];
		const img = frameOf(list, index) ?? sprites.hero;
		const ref = sprites.ride[0]?.width || img?.width || 1;
		const mul = pose === "duck" ? .9 : pose === "hurt" ? .92 : 1;
		const blink = invuln > 0 && Math.floor(animT * 14) % 2 === 0;
		ctx.save();
		ctx.translate(px, feetY + dip);
		const angle = spinAngle();
		if (angle !== 0) {
			ctx.translate(0, -heroW * .48);
			ctx.rotate(angle);
			ctx.translate(0, heroW * .48);
		}
		const bob = grounded && pose === "ride" && !reduce ? Math.sin(animT * 14) * 1.4 : 0;
		ctx.translate(0, bob);
		if (pose === "hurt" && !reduce) ctx.rotate(Math.sin(animT * 28) * .05);
		ctx.scale(1 + squash * .4, 1 - squash);
		ctx.globalAlpha = blink ? .4 : 1;
		if (img) {
			const s = heroW / ref * mul;
			const w = img.width * s;
			const h = img.height * s;
			if (hurtT > .35) ctx.filter = "saturate(1.35) brightness(1.25)";
			ctx.drawImage(img, -w / 2, -h, w, h);
			ctx.filter = "none";
			if (pose !== "hurt") drawRollingWheels(w, h);
			const glow = lampGlow();
			if (glow > .02) {
				const lx = w * .34;
				const ly = -h * .3;
				const rad = h * .18;
				const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, rad);
				g.addColorStop(0, `rgba(255,252,230,${.95 * glow})`);
				g.addColorStop(.35, `rgba(255,214,90,${.55 * glow})`);
				g.addColorStop(1, "rgba(255,190,60,0)");
				ctx.fillStyle = g;
				ctx.beginPath();
				ctx.arc(lx, ly, rad, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = `rgba(255,255,245,${.9 * glow})`;
				ctx.beginPath();
				ctx.arc(lx, ly, h * .035, 0, Math.PI * 2);
				ctx.fill();
			}
		} else drawFallback(ctx);
		ctx.restore();
	}
	function drawRollingWheels(w, h) {
		for (const s of [{
			fx: .2,
			fy: .905,
			rad: .078
		}, {
			fx: .86,
			fy: .89,
			rad: .07
		}]) {
			const cx = -w / 2 + s.fx * w;
			const cy = -h + s.fy * h;
			const rad = s.rad * w;
			ctx.save();
			ctx.beginPath();
			ctx.arc(cx, cy, rad * .72, 0, Math.PI * 2);
			ctx.clip();
			ctx.translate(cx, cy);
			ctx.rotate(wheelSpin);
			ctx.strokeStyle = "rgba(255, 248, 236, 0.95)";
			ctx.lineWidth = Math.max(1.6, rad * .16);
			ctx.lineCap = "round";
			ctx.beginPath();
			for (let i = 0; i < 3; i++) {
				const a = i * Math.PI / 3;
				ctx.moveTo(Math.cos(a) * rad * .18, Math.sin(a) * rad * .18);
				ctx.lineTo(Math.cos(a) * rad * .7, Math.sin(a) * rad * .7);
				ctx.moveTo(-Math.cos(a) * rad * .18, -Math.sin(a) * rad * .18);
				ctx.lineTo(-Math.cos(a) * rad * .7, -Math.sin(a) * rad * .7);
			}
			ctx.stroke();
			ctx.restore();
			ctx.fillStyle = "#f4efe6";
			ctx.beginPath();
			ctx.arc(cx, cy, Math.max(2, rad * .16), 0, Math.PI * 2);
			ctx.fill();
		}
	}
	function drawFallback(g) {
		g.fillStyle = "#f26b1d";
		g.fillRect(-heroW * .28, -heroW * .28, heroW * .56, heroW * .16);
		g.fillStyle = "#2a2118";
		g.beginPath();
		g.arc(-heroW * .16, -heroW * .08, heroW * .07, 0, Math.PI * 2);
		g.arc(heroW * .18, -heroW * .08, heroW * .07, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#d7263d";
		g.fillRect(-heroW * .05, -heroW * .48, heroW * .16, heroW * .28);
	}
	function loop(ts) {
		if (disposed) return;
		if (!lastTs) lastTs = ts;
		let delta = (ts - lastTs) / 1e3;
		lastTs = ts;
		if (delta > .1) delta = .1;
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
	function onKeyDown(e) {
		if (e.repeat) return;
		if (JUMP_CODES.has(e.code) || DUCK_CODES.has(e.code) || SLOW_CODES.has(e.code) || FAST_CODES.has(e.code) || e.code === "KeyP" || e.code === "Escape") e.preventDefault();
		sfx.unlock();
		keys.add(e.code);
		if (!qaKeys && JUMP_CODES.has(e.code) && phase === "playing") jumpEdges += 1;
		if (!qaKeys && DUCK_CODES.has(e.code) && phase === "playing") duckTimer = Math.max(duckTimer, .48);
		if (e.code === "KeyP" || e.code === "Escape") {
			if (phase === "playing") pause();
			else if (phase === "paused") resume();
		}
	}
	function onKeyUp(e) {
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
		getX: () => playerX(),
		getFeet: () => feetY,
		setKeys: (codes) => {
			qaKeys = new Set(codes);
		},
		setSteer: (v) => {
			qaSteer = v;
		},
		start: () => start()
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
			if (!NAMES$1.includes(name)) return;
			save.name = name;
			if (sessionId) {
				const row = save.scores.find((s) => s.id === sessionId);
				if (row) row.name = name;
				save.scores.sort((a, b) => b.score - a.score);
			}
			persist();
			emit(true);
		},
		button: (action, down) => {
			sfx.unlock();
			buttons[action] = down;
			if (action === "jump" && down && phase === "playing") jumpEdges += 1;
			if (action === "duck" && down && phase === "playing") duckTimer = Math.max(duckTimer, .5);
		},
		pointer: (type, x, y) => {
			sfx.unlock();
			if (phase !== "playing") return;
			if (type === "down") {
				ptr = {
					sx: x,
					sy: y,
					axis: "none",
					slow: false,
					fast: false,
					jump: false,
					duck: false
				};
				return;
			}
			if (!ptr) return;
			if (type === "up") {
				const moved = Math.hypot(x - ptr.sx, y - ptr.sy);
				if (ptr.axis === "none" && moved < 22) {
					if (y < viewH * .62) jumpEdges += 1;
					else duckTimer = Math.max(duckTimer, .5);
				}
				ptr = null;
				jumpHeld = false;
				return;
			}
			const dx = x - ptr.sx;
			const dy = y - ptr.sy;
			if (ptr.axis === "none" && Math.hypot(dx, dy) > 20) ptr.axis = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
			ptr.slow = false;
			ptr.fast = false;
			ptr.jump = false;
			ptr.duck = false;
			if (ptr.axis === "h") {
				ptr.fast = dx > 18;
				ptr.slow = dx < -18;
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
		}
	};
}
function has(set, codes) {
	for (const code of codes) if (set.has(code)) return true;
	return false;
}
function clamp(v, lo, hi) {
	return Math.max(lo, Math.min(hi, v));
}
function rects(ax, ay, aw, ah, bx, by, bw, bh) {
	return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
function mod(n, m) {
	if (m <= 0) return 0;
	return (n % m + m) % m;
}
var NAMES = [
	"Bé",
	"Na",
	"Bo",
	"An",
	"Mẹ",
	"Ú"
];
var EMPTY = {
	phase: "menu",
	score: 0,
	best: 0,
	lives: 3,
	speedNorm: 0,
	muted: false,
	name: "Bé",
	scores: [],
	record: false,
	ready: false,
	won: false,
	ending: false
};
function formatScore(n) {
	return Math.floor(n).toLocaleString("vi-VN");
}
function MomGame() {
	const canvasRef = (0, import_react.useRef)(null);
	const engineRef = (0, import_react.useRef)(null);
	const [hud, setHud] = (0, import_react.useState)(EMPTY);
	const phase = hud.phase;
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		let dead = false;
		let engine = null;
		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			engine?.resize(rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1));
		};
		loadSprites().then((sprites) => {
			if (dead) return;
			engine = createEngine(canvas, sprites, setHud);
			engineRef.current = engine;
			resize();
		});
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);
		window.addEventListener("resize", resize);
		return () => {
			dead = true;
			ro.disconnect();
			window.removeEventListener("resize", resize);
			engine?.dispose();
			engineRef.current = null;
		};
	}, []);
	const hold = (action) => ({
		onPointerDown: (e) => {
			e.preventDefault();
			e.currentTarget.setPointerCapture(e.pointerId);
			engineRef.current?.button(action, true);
		},
		onPointerUp: (e) => {
			e.preventDefault();
			engineRef.current?.button(action, false);
		},
		onPointerCancel: () => engineRef.current?.button(action, false),
		onLostPointerCapture: () => engineRef.current?.button(action, false)
	});
	const onCanvasPointer = (type) => (e) => {
		if (phase !== "playing") return;
		const rect = e.currentTarget.getBoundingClientRect();
		if (type === "down") e.currentTarget.setPointerCapture(e.pointerId);
		engineRef.current?.pointer(type, e.clientX - rect.left, e.clientY - rect.top);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "game-root",
		"data-phase": phase,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "stage",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					onPointerDown: onCanvasPointer("down"),
					onPointerMove: onCanvasPointer("move"),
					onPointerUp: onCanvasPointer("up"),
					onPointerCancel: onCanvasPointer("up"),
					onContextMenu: (e) => e.preventDefault()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudBar, {
					hud,
					onPause: () => engineRef.current?.pause(),
					showPause: phase === "playing"
				}),
				phase === "menu" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overlay",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "panel",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "eyebrow",
								children: "Vespa cam · áo dài đỏ"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Mẹ đi làm" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "help",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {}), "Nhảy một lần qua ổ gà. Nhảy lần hai: xe và mẹ lộn một vòng, đèn kêu ting ting."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, {}), "Chim bay ngang đầu. Cúi để né — chỉ đụng đầu mới mất mạng."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rabbit, {}), "Nhanh được nhiều điểm. Chậm thì dễ né."] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "keys-hint",
								children: "Sổ tiết kiệm +40 điểm. Hồ sơ vay bay cao +80 điểm, chỉ lấy được khi nhảy lần hai và lộn vòng. Vuốt: lên là nhảy, xuống là cúi, ngang là nhanh hoặc chậm."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Names, {
								hud,
								onPick: (name) => engineRef.current?.setName(name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "btn btn-primary",
								onClick: () => engineRef.current?.start(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Chơi nào"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, { hud }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "btn btn-secondary",
								onClick: () => engineRef.current?.toggleMute(),
								children: [hud.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {}), hud.muted ? "Bật tiếng" : "Tắt tiếng"]
							})
						]
					})
				}) : null,
				phase === "paused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overlay center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "panel",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Tạm dừng" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "keys-hint",
								children: "Mẹ dừng xe một chút. Bấm chơi tiếp khi bé sẵn sàng."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "btn-row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "btn btn-primary",
										onClick: () => engineRef.current?.resume(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Chơi tiếp"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "btn btn-secondary",
										onClick: () => engineRef.current?.restart(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {}), "Chơi lại"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "btn btn-secondary",
										onClick: () => engineRef.current?.toggleMute(),
										children: [hud.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {}), hud.muted ? "Bật tiếng" : "Tắt tiếng"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "btn btn-secondary",
										onClick: () => engineRef.current?.home(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, {}), "Về nhà"]
									})
								]
							})
						]
					})
				}) : null,
				phase === "over" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overlay end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "panel",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "eyebrow",
								children: hud.won ? "Tới ngân hàng" : hud.record ? "Kỷ lục mới" : "Hết mạng rồi"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: hud.won ? "Mẹ tới nơi rồi!" : hud.record ? "Giỏi quá!" : "Mẹ nghỉ một chút" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "big-score",
								children: formatScore(hud.score)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "keys-hint",
								children: hud.won ? "Mọi người vỗ tay chúc mừng mẹ." : `Kỷ lục ${formatScore(hud.best)}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Names, {
								hud,
								onPick: (name) => engineRef.current?.setName(name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, { hud }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "btn-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "btn btn-primary",
									onClick: () => engineRef.current?.restart(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {}), "Chơi lại"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "btn btn-secondary",
									onClick: () => engineRef.current?.home(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, {}), "Về nhà"]
								})]
							})
						]
					})
				}) : null
			]
		}), phase === "playing" && !hud.ending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dock",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "key key-slow",
					...hold("slow"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Turtle, {}), "Chậm"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "key key-fast",
					...hold("fast"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rabbit, {}), "Nhanh"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "key key-duck",
					...hold("duck"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, {}), "Cúi"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "key key-jump",
					...hold("jump"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {}), "Nhảy"]
				})
			]
		}) : null]
	});
}
function HudBar({ hud, onPause, showPause }) {
	const dots = [
		0,
		1,
		2,
		3
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hud",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pill",
				"aria-label": `Còn ${hud.lives} mạng`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hearts",
					children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: i < hud.lives ? "heart on" : "heart off" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pill",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "score-block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "score-label",
						children: "Điểm"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "score-num",
						children: formatScore(hud.score)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "speed-dots",
					"aria-hidden": "true",
					children: dots.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: hud.speedNorm > i / dots.length ? "on" : "" }, i))
				})]
			}),
			showPause ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "icon-btn",
				"aria-label": "Tạm dừng",
				onClick: onPause,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "icon-btn",
				"aria-hidden": "true"
			})
		]
	});
}
function Names({ hud, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "chips",
		role: "group",
		"aria-label": "Tên trên bảng điểm",
		children: NAMES.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: hud.name === name ? "chip on" : "chip",
			onClick: () => onPick(name),
			children: name
		}, name))
	});
}
function Board({ hud }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
		className: "board",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "board-title",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "size-4" }), "Bảng điểm cao"]
		}), hud.scores.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "empty",
			children: "Chưa có điểm. Bé chơi ván đầu nhé."
		}) : hud.scores.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			i + 1,
			". ",
			row.name
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatScore(row.score) })] }, row.id ?? `${row.name}-${i}`))]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MomGame, {});
}
//#endregion
export { Home as component };
