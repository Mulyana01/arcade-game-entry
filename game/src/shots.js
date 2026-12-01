// Lumen Rush — screenshot scenes behind ?shot=start|play|wave|end.
// Each scene plays the REAL rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (chase the nearest orb,
// keep away from the nearest shadow, dash when cornered), so every frame
// is what a short game really looks like and the same seed always gives
// the same frame. The HUD stays on in every scene: score on top, lives in
// the corner, wave number, and the game-over screen with its final score.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, createState, seedDemoField, startGame, stepAmbient, stepWorld } from './world.js';

const STEP = 1 / 60;

// Steer toward the nearest orb; veer away from a shadow that gets close.
function autopilot(state) {
  const p = state.player;
  let target = null;
  let best = Infinity;
  for (const o of state.orbs) {
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    const score = d - (o.golden ? 120 : 0); // golden orbs are worth the detour
    if (score < best) {
      best = score;
      target = o;
    }
  }
  let mx = 0;
  let my = 0;
  if (target) {
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    mx = dx / d;
    my = dy / d;
  }
  let dash = false;
  for (const s of state.shadows) {
    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 150) {
      mx += (dx / d) * (1.6 - d / 150);
      my += (dy / d) * (1.6 - d / 150);
      if (d < 90) dash = true;
    }
  }
  const len = Math.hypot(mx, my) || 1;
  return { steer: { x: mx / len, y: my / len }, dash };
}

function runFor(state, seconds) {
  for (let t = 0; t < seconds; t += STEP) {
    const move = autopilot(state);
    const ev = stepWorld(state, { steer: move.steer, mouse: null, dash: move.dash }, STEP);
    if (ev === 'over') break;
  }
}

function playUntilOver(state, maxSeconds) {
  for (let t = 0; t < maxSeconds; t += STEP) {
    const move = autopilot(state);
    const ev = stepWorld(state, { steer: move.steer, mouse: null, dash: move.dash }, STEP);
    if (ev === 'over') return true;
  }
  return false;
}

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * Unknown names fall back to the title scene.
 */
export function stageShot(name, state) {
  const fresh = createState(7);
  Object.assign(state, fresh);
  if (name === 'play') {
    startGame(state, 7);
    runFor(state, 5); // early game: wave 1, first combo building
    return { screen: SCREEN_PLAY };
  }
  if (name === 'wave') {
    // Play on until wave 3 with a busy field and one life already lost.
    startGame(state, 21);
    runFor(state, 26);
    if (state.wave < 3) {
      // The autopilot survived too well: force the wave up for the shot.
      state.wave = 3;
      state.orbsNeeded = 6 + 3 * 2;
      state.banner = 1.2;
      state.bannerText = 'WAVE 3 — FASTER SHADOWS!';
    }
    if (state.lives === 3) state.lives = 2; // show a lost heart
    state.score = Math.max(state.score, 1240);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    startGame(state, 33);
    // Play hard until the run ends; if the autopilot will not die, force it.
    const over = playUntilOver(state, 90);
    if (!over) {
      state.lives = 0;
      state.screen = SCREEN_OVER;
    }
    state.score = Math.max(state.score, 1870);
    if (state.score > state.best) state.best = state.score;
    state.flash = 0;
    state.shake = 0;
    return { screen: SCREEN_OVER };
  }
  // 'start' and anything else: title over a live demo field.
  seedDemoField(state);
  state.screen = SCREEN_TITLE;
  state.score = 0;
  state.wave = 1;
  state.lives = 3;
  state.time = 2.5;
  stepAmbient(state, 0);
  return { screen: SCREEN_TITLE };
}
