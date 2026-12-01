// Lumen Rush — the simulation. Pure state + step function: no canvas, no
// audio, no DOM here, so screenshot scenes can run the real rules forward
// deterministically and the game loop just calls stepWorld every frame.
import { ARENA, LIVES_START, ORBS, PLAYER, SHADOWS, WAVES, makeRng } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const TAU = Math.PI * 2;

export function createState(seed) {
  const state = {
    rng: makeRng(seed),
    time: 0,
    screen: SCREEN_TITLE,
    score: 0,
    best: 0,
    combo: 0,
    comboTimer: 0,
    lives: LIVES_START,
    wave: 1,
    orbsCollected: 0,
    orbsNeeded: WAVES.quota(1),
    banner: 0,            // seconds left on the wave banner
    bannerText: '',
    shake: 0,
    flash: 0,             // red flash after a hit, 0..1
    player: {
      x: ARENA.width / 2, y: ARENA.height * 0.62,
      vx: 0, vy: 0, r: PLAYER.radius,
      dashTime: 0, dashCooldown: 0, invuln: 0, trail: [],
    },
    orbs: [],
    shadows: [],
    particles: [],
    popups: [],
    stats: { collected: 0, golden: 0, dashed: 0, hits: 0 },
  };
  return state;
}

export function resetState(state) {
  const fresh = createState(7);
  // Keep the seeded rng fresh but preserve the best score across resets.
  const best = state ? state.best : 0;
  Object.assign(state, fresh);
  state.best = best;
}

function rand(state, min, max) {
  return min + state.rng() * (max - min);
}

function spawnOrb(state, golden) {
  const isGolden = golden ?? state.rng() < ORBS.goldenChance;
  const angle = state.rng() * TAU;
  const speed = rand(state, ORBS.driftMin, ORBS.driftMax);
  state.orbs.push({
    x: rand(state, 60, ARENA.width - 60),
    y: rand(state, 110, ARENA.height - 90),
    vx: Math.cos(angle) * speed,
    vy: Math.abs(Math.sin(angle)) * speed * 0.6 + 14, // mostly downward drift
    r: isGolden ? ORBS.radius + 4 : ORBS.radius,
    golden: isGolden,
    phase: state.rng() * TAU,
    hue: isGolden ? 45 : [190, 150, 320][Math.floor(state.rng() * 3)],
  });
}

function spawnShadow(state) {
  // Enter from a random edge, steering toward the player.
  const edge = Math.floor(state.rng() * 4);
  const m = 40;
  let x = 0;
  let y = 0;
  if (edge === 0) { x = rand(state, m, ARENA.width - m); y = -m; }
  if (edge === 1) { x = ARENA.width + m; y = rand(state, m, ARENA.height - m); }
  if (edge === 2) { x = rand(state, m, ARENA.width - m); y = ARENA.height + m; }
  if (edge === 3) { x = -m; y = rand(state, m, ARENA.height - m); }
  const speed = SHADOWS.speedBase + (state.wave - 1) * SHADOWS.speedPerWave;
  state.shadows.push({
    x, y, r: SHADOWS.radius + rand(state, -4, 6),
    speed: speed * rand(state, 0.85, 1.15),
    wobblePhase: state.rng() * TAU,
    wobbleAmp: rand(state, 0.4, 1.0),
    rot: state.rng() * TAU,
    rotSpeed: rand(state, -0.8, 0.8),
  });
}

function fillField(state) {
  while (state.orbs.length < ORBS.target) spawnOrb(state);
  const want = Math.min(SHADOWS.baseCount + (state.wave - 1), SHADOWS.maxCount);
  while (state.shadows.length < want) spawnShadow(state);
}

export function startGame(state, seed) {
  const best = state.best;
  const fresh = createState(seed ?? Math.floor(Math.random() * 1e9));
  Object.assign(state, fresh);
  state.best = best;
  state.screen = SCREEN_PLAY;
  state.banner = WAVES.bannerTime;
  state.bannerText = 'WAVE 1 — COLLECT THE LIGHT';
  fillField(state);
}

function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color, life: 1 });
}

function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * TAU;
    const sp = rand(state, 60, 260);
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: rand(state, 0.35, 0.7), maxLife: 0.7, color, size: rand(state, 2, 5),
    });
  }
}

function collectOrb(state, orb, index) {
  state.orbs.splice(index, 1);
  state.combo += 1;
  state.comboTimer = ORBS.comboWindow;
  const mult = state.combo;
  const points = (orb.golden ? ORBS.goldenPoints : ORBS.basePoints) * mult;
  state.score += points;
  state.orbsCollected += 1;
  state.stats.collected += 1;
  if (orb.golden) state.stats.golden += 1;
  burst(state, orb.x, orb.y, orb.golden ? '#ffd94d' : '#7fe7ff', orb.golden ? 22 : 12);
  addPopup(state, orb.x, orb.y - 18, `+${points}`, orb.golden ? '#ffd94d' : '#bff3ff');
  if (state.orbsCollected >= state.orbsNeeded) {
    state.wave += 1;
    state.orbsCollected = 0;
    state.orbsNeeded = WAVES.quota(state.wave);
    state.banner = WAVES.bannerTime;
    state.bannerText = `WAVE ${state.wave} — FASTER SHADOWS!`;
    state.score += 100 * state.wave; // wave-clear bonus
    return 'wave';
  }
  return 'collect';
}

function hitByShadow(state, shadow) {
  if (state.player.invuln > 0 || state.player.dashTime > 0) return null;
  state.lives -= 1;
  state.stats.hits += 1;
  state.combo = 0;
  state.comboTimer = 0;
  state.player.invuln = PLAYER.invulnTime;
  state.shake = 0.45;
  state.flash = 1;
  burst(state, state.player.x, state.player.y, '#ff5d73', 26);
  // Knock the player away from the shadow.
  const dx = state.player.x - shadow.x;
  const dy = state.player.y - shadow.y;
  const d = Math.hypot(dx, dy) || 1;
  state.player.vx = (dx / d) * 520;
  state.player.vy = (dy / d) * 520;
  if (state.lives <= 0) {
    state.screen = SCREEN_OVER;
    if (state.score > state.best) state.best = state.score;
    return 'over';
  }
  return 'hit';
}

// Move the player toward `steer` (a unit vector) or toward the mouse point.
function movePlayer(state, steer, mouse, dt) {
  const p = state.player;
  const dashing = p.dashTime > 0;
  const top = dashing ? PLAYER.dashSpeed : PLAYER.maxSpeed;
  let tx = 0;
  let ty = 0;
  if (steer) {
    tx = steer.x * top;
    ty = steer.y * top;
  } else if (mouse && mouse.active) {
    const dx = mouse.x - p.x;
    const dy = mouse.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      const sp = Math.min(top, d * 6);
      tx = (dx / d) * sp;
      ty = (dy / d) * sp;
    }
  }
  const k = Math.min(1, (PLAYER.accel / top) * dt);
  p.vx += (tx - p.vx) * k;
  p.vy += (ty - p.vy) * k;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.x = Math.max(p.r, Math.min(ARENA.width - p.r, p.x));
  p.y = Math.max(p.r + 56, Math.min(ARENA.height - p.r, p.y));
  if (dashing) {
    p.trail.push({ x: p.x, y: p.y, life: 0.25 });
    if (p.trail.length > 14) p.trail.shift();
  }
  for (const t of p.trail) t.life -= dt;
  p.trail = p.trail.filter((t) => t.life > 0);
}

// One fixed step of the live game. Returns an event name for sound/UX, or null.
export function stepWorld(state, input, dt) {
  state.time += dt;
  if (state.screen !== SCREEN_PLAY) return null;
  const p = state.player;
  if (p.dashCooldown > 0) p.dashCooldown -= dt;
  if (p.dashTime > 0) p.dashTime -= dt;
  if (p.invuln > 0) p.invuln -= dt;
  if (state.banner > 0) state.banner -= dt;
  if (state.shake > 0) state.shake -= dt;
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.2);
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  if (input.dash && p.dashCooldown <= 0 && p.dashTime <= 0) {
    p.dashTime = PLAYER.dashTime;
    p.dashCooldown = PLAYER.dashCooldown;
    state.stats.dashed += 1;
  }
  movePlayer(state, input.steer, input.mouse, dt);

  // Orbs drift, bob and bounce off the walls.
  for (const o of state.orbs) {
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.phase += dt * 3;
    if (o.x < o.r + 8 || o.x > ARENA.width - o.r - 8) o.vx *= -1;
    if (o.y < 96 || o.y > ARENA.height - o.r - 8) o.vy *= -1;
  }

  // Shadows hunt the player with a wobble, so their paths stay readable.
  for (const s of state.shadows) {
    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const d = Math.hypot(dx, dy) || 1;
    const wob = Math.sin(state.time * SHADOWS.wobble + s.wobblePhase) * s.wobbleAmp;
    const ca = Math.cos(wob);
    const sa = Math.sin(wob);
    const hx = (dx / d) * ca - (dy / d) * sa;
    const hy = (dx / d) * sa + (dy / d) * ca;
    s.x += hx * s.speed * dt;
    s.y += hy * s.speed * dt;
    s.rot += s.rotSpeed * dt;
  }

  // Particles and popups age out.
  for (const pt of state.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.985;
    pt.vy *= 0.985;
    pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  for (const pp of state.popups) {
    pp.y -= 42 * dt;
    pp.life -= dt * 1.4;
  }
  state.popups = state.popups.filter((pp) => pp.life > 0);

  // Collect orbs.
  let event = null;
  for (let i = state.orbs.length - 1; i >= 0; i--) {
    const o = state.orbs[i];
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (d < o.r + p.r + 4) {
      const ev = collectOrb(state, o, i);
      if (ev === 'wave') event = 'wave';
      else if (!event) event = o.golden ? 'golden' : 'collect';
    }
  }
  while (state.orbs.length < ORBS.target) spawnOrb(state);

  // Shadow contact.
  for (const s of state.shadows) {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < s.r + p.r - 6) {
      const ev = hitByShadow(state, s);
      if (ev === 'over') return 'over';
      if (ev === 'hit') event = 'hit';
      break; // one hit per step at most
    }
  }
  fillField(state);
  return event;
}

// Ambient drift used on the title screen: orbs float, nothing can hurt you.
export function stepAmbient(state, dt) {
  state.time += dt;
  for (const o of state.orbs) {
    o.x += o.vx * dt * 0.5;
    o.y += o.vy * dt * 0.5;
    o.phase += dt * 3;
    if (o.x < o.r + 8 || o.x > ARENA.width - o.r - 8) o.vx *= -1;
    if (o.y < 96 || o.y > ARENA.height - o.r - 8) o.vy *= -1;
  }
  for (const pt of state.particles) {
    pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
}

export function seedDemoField(state) {
  // A lively backdrop for the title screen: orbs only, no shadows.
  state.orbs = [];
  state.shadows = [];
  for (let i = 0; i < ORBS.target + 2; i++) spawnOrb(state);
}
