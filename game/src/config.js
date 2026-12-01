// Lumen Rush — tuning constants. One place for every number the game
// balances on, so waves, speeds and scoring can be tuned without touching
// the simulation or the renderer.
export const ARENA = { width: 1280, height: 800 };

export const PLAYER = {
  radius: 20,
  accel: 2600,          // px/s^2 toward the desired velocity
  maxSpeed: 380,        // px/s
  dashSpeed: 900,       // px/s while dashing
  dashTime: 0.18,       // seconds of dash
  dashCooldown: 2.2,    // seconds between dashes
  invulnTime: 2.0,      // seconds of safety after a shadow hit
};

export const ORBS = {
  target: 6,            // orbs kept floating on the field
  radius: 13,
  goldenChance: 0.14,   // share of spawns that are golden (worth 5x)
  basePoints: 10,
  goldenPoints: 50,
  comboWindow: 3.0,     // seconds to keep the combo alive
  driftMin: 22,         // px/s drift speed range
  driftMax: 60,
  bobAmp: 10,
};

export const SHADOWS = {
  baseCount: 3,         // shadows on wave 1; +1 per wave
  maxCount: 13,
  radius: 26,
  speedBase: 70,        // px/s on wave 1
  speedPerWave: 16,
  wobble: 0.9,          // radians/s of steering wobble
};

export const WAVES = {
  // orbs to collect to clear wave N: 6 + 2*N
  quota: (wave) => 6 + wave * 2,
  bannerTime: 1.6,      // seconds the "WAVE N" banner stays up
};

export const LIVES_START = 3;

// Seeded RNG (mulberry32) so screenshot scenes replay exactly.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
