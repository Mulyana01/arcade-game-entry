// Lumen Rush — boot and game loop. Wires input, sound and the simulation
// together, runs one fixed step per animation frame, and honours
// ?shot=<scene> for staged screenshots (the scene is set up before the
// first painted frame, so a headless capture sees the finished scene).
import { ARENA } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, createState, seedDemoField, startGame, stepAmbient, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));

const state = createState(Number.isFinite(seedParam) ? seedParam : 7);
const input = new Input(canvas);
const sounds = new SoundBank();

try {
  state.best = Number(localStorage.getItem('lumen-rush-best') || 0) || 0;
} catch {
  state.best = 0;
}

function saveBest() {
  try {
    localStorage.setItem('lumen-rush-best', String(state.best));
  } catch {
    // Storage may be unavailable; the best score just lives for the session.
  }
}

let shotScene = null;
if (shotName) {
  shotScene = stageShot(shotName, state);
  state.screen = shotScene.screen;
} else {
  seedDemoField(state);
  state.screen = SCREEN_TITLE;
}

function playEventSound(ev) {
  if (ev === 'collect') sounds.collect(state.combo);
  if (ev === 'golden') sounds.golden();
  if (ev === 'wave') sounds.waveClear();
  if (ev === 'hit') sounds.hit();
  if (ev === 'over') {
    sounds.gameOver();
    saveBest();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (!shotName) {
    if (state.screen === SCREEN_TITLE) {
      stepAmbient(state, dt);
      if (input.takeStart()) {
        sounds.unlock();
        startGame(state);
      }
    } else if (state.screen === SCREEN_PLAY) {
      const dashPressed = input.takeDash();
      const ev = stepWorld(state, {
        steer: input.keyVector(),
        mouse: input.mouse,
        dash: dashPressed,
      }, dt);
      if (ev) playEventSound(ev);
      if (dashPressed && state.player.dashTime > 0) sounds.dash();
    } else if (state.screen === SCREEN_OVER) {
      if (input.takeRestart()) {
        sounds.unlock();
        startGame(state);
      }
    }
    // Any stray start/restart presses are consumed so they cannot leak
    // into the next screen.
    input.takeStart();
    input.takeRestart();
  }

  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
