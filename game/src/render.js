// Lumen Rush — all canvas drawing. One draw(state) per frame: the arena,
// the entities, the HUD (always on, so every screenshot shows score, lives
// and wave), then the title / game-over overlays.
import { ARENA, ORBS } from './config.js';
import { SCREEN_OVER, SCREEN_TITLE } from './world.js';

const TAU = Math.PI * 2;

function glowCircle(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function drawBackground(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  g.addColorStop(0, '#0b1030');
  g.addColorStop(0.55, '#101736');
  g.addColorStop(1, '#0a0e24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  // Star field (fixed pseudo-random dots, stable per frame).
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137.5) % ARENA.width;
    const y = (i * 89.3) % ARENA.height;
    const tw = 0.25 + 0.35 * Math.abs(Math.sin(state.time * 0.7 + i));
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Faint grid so motion reads at a glance.
  ctx.strokeStyle = 'rgba(120,160,255,0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= ARENA.width; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ARENA.height);
  }
  for (let y = 80; y <= ARENA.height; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(ARENA.width, y);
  }
  ctx.stroke();

  // Soft nebula blobs for depth.
  glowCircle(ctx, 220, 180, 260, 'rgba(64,90,220,0.16)', 'rgba(64,90,220,0)');
  glowCircle(ctx, 1080, 620, 300, 'rgba(150,60,180,0.13)', 'rgba(150,60,180,0)');
  glowCircle(ctx, 640, 420, 320, 'rgba(30,140,160,0.10)', 'rgba(30,140,160,0)');
}

function orbGlowColor(o) {
  // A translucent halo colour matching the orb's core colour.
  if (o.golden) return 'rgba(255,217,77,0.35)';
  return `hsla(${o.hue} 100% 68% / 0.35)`;
}

function drawOrb(ctx, o) {
  const bob = Math.sin(o.phase) * ORBS.bobAmp * 0.3;
  const y = o.y + bob;
  const color = o.golden ? '#ffd94d' : `hsl(${o.hue} 100% 68%)`;
  glowCircle(ctx, o.x, y, o.r * 3.1, orbGlowColor(o), 'rgba(0,0,0,0)');
  glowCircle(ctx, o.x, y, o.r, '#ffffff', color);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(o.x - o.r * 0.3, y - o.r * 0.35, o.r * 0.32, 0, TAU);
  ctx.fill();
  if (o.golden) {
    // Star sparkle marks the 5x orb.
    ctx.strokeStyle = '#fff7cc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x - o.r - 8, y);
    ctx.lineTo(o.x + o.r + 8, y);
    ctx.moveTo(o.x, y - o.r - 8);
    ctx.lineTo(o.x, y + o.r + 8);
    ctx.stroke();
  }
}

function drawShadow(ctx, s, time) {
  // Wobbly blob: a circle whose edge breathes, dark violet with red eyes.
  const wob = Math.sin(time * 2 + s.rot) * 3;
  glowCircle(ctx, s.x, s.y, s.r * 2.2, 'rgba(120,40,120,0.30)', 'rgba(0,0,0,0)');
  ctx.fillStyle = '#241533';
  ctx.strokeStyle = '#5b2a72';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const lobes = 9;
  for (let i = 0; i <= lobes; i++) {
    const a = (i / lobes) * TAU + s.rot * 0.2;
    const r = s.r + Math.sin(a * 3 + s.wobblePhase) * 4 + wob * 0.3;
    const x = s.x + Math.cos(a) * r;
    const y = s.y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Two glowing eyes that track the player.
  const ex = Math.cos(s.rot) * 4;
  const ey = Math.sin(s.rot) * 4;
  ctx.fillStyle = '#ff3b4d';
  ctx.beginPath();
  ctx.arc(s.x - 9 + ex, s.y - 5 + ey, 4.5, 0, TAU);
  ctx.arc(s.x + 9 + ex, s.y - 5 + ey, 4.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffd7db';
  ctx.beginPath();
  ctx.arc(s.x - 9 + ex, s.y - 5 + ey, 1.8, 0, TAU);
  ctx.arc(s.x + 9 + ex, s.y - 5 + ey, 1.8, 0, TAU);
  ctx.fill();
}

function drawPlayer(ctx, state) {
  const p = state.player;
  const blink = p.invuln > 0 && Math.floor(state.time * 12) % 2 === 0;
  // Dash trail.
  for (const t of p.trail) {
    ctx.globalAlpha = t.life * 2.2;
    glowCircle(ctx, t.x, t.y, p.r * 0.9, 'rgba(255,240,170,0.8)', 'rgba(255,240,170,0)');
  }
  ctx.globalAlpha = 1;
  if (blink) ctx.globalAlpha = 0.35;
  glowCircle(ctx, p.x, p.y, p.r * 3.4, 'rgba(255,236,140,0.55)', 'rgba(255,236,140,0)');
  glowCircle(ctx, p.x, p.y, p.r, '#fffbe8', '#ffd94d');
  // Face: two eyes and a smile, so Lumen reads as a character.
  ctx.fillStyle = '#3a2c00';
  ctx.beginPath();
  ctx.arc(p.x - 7, p.y - 3, 3.2, 0, TAU);
  ctx.arc(p.x + 7, p.y - 3, 3.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3a2c00';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(p.x, p.y + 2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, state) {
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px system-ui, sans-serif';
  for (const pp of state.popups) {
    ctx.globalAlpha = Math.max(0, pp.life);
    ctx.fillStyle = pp.color;
    ctx.fillText(pp.text, pp.x, pp.y);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  // Top bar: wave left, score centre, lives right — always visible.
  ctx.fillStyle = 'rgba(6,10,28,0.72)';
  ctx.fillRect(0, 0, ARENA.width, 64);
  ctx.fillStyle = 'rgba(140,170,255,0.25)';
  ctx.fillRect(0, 64, ARENA.width, 2);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`WAVE ${state.wave}`, 28, 34);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#c8d6ff';
  ctx.fillText(`ORBS ${state.orbsCollected}/${state.orbsNeeded}`, 28, 54);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}`, ARENA.width / 2, 30);
  if (state.combo >= 2) {
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillStyle = state.combo >= 5 ? '#ffd94d' : '#7fe7ff';
    ctx.fillText(`COMBO x${state.combo}`, ARENA.width / 2, 55);
  } else {
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#8fa3d9';
    ctx.fillText('collect orbs to build a combo', ARENA.width / 2, 55);
  }

  // Lives as hearts, top right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px system-ui, sans-serif';
  for (let i = 0; i < 3; i++) {
    const x = ARENA.width - 34 - i * 36;
    ctx.fillStyle = i < state.lives ? '#ff5d73' : 'rgba(255,93,115,0.22)';
    ctx.fillText('♥', x, 32);
  }
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c8d6ff';
  ctx.fillText('LIVES', ARENA.width - 34, 56);

  // Dash meter, bottom left.
  const p = state.player;
  const ready = p.dashCooldown <= 0;
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = ready ? '#7fe7ff' : '#5b6b96';
  ctx.fillText(ready ? 'DASH READY  [SPACE]' : 'DASH …', 24, ARENA.height - 24);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(24, ARENA.height - 16, 120, 6);
  ctx.fillStyle = ready ? '#7fe7ff' : '#3d4a72';
  const frac = ready ? 1 : 1 - p.dashCooldown / 2.2;
  ctx.fillRect(24, ARENA.height - 16, 120 * Math.max(0, Math.min(1, frac)), 6);

  // Best score, bottom right.
  ctx.textAlign = 'right';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3d9';
  ctx.fillText(`BEST ${Math.max(state.best, state.score).toLocaleString('en-US')}`, ARENA.width - 24, ARENA.height - 24);

  // Wave banner.
  if (state.banner > 0) {
    const a = Math.min(1, state.banner / 0.4);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#4d7dff';
    ctx.shadowBlur = 24;
    ctx.fillText(state.bannerText, ARENA.width / 2, 150);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,12,32,0.82)';
  ctx.strokeStyle = 'rgba(127,231,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(5,8,22,0.55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  panel(ctx, ARENA.width / 2 - 330, 190, 660, 420);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.shadowColor = '#ff9d00';
  ctx.shadowBlur = 30;
  ctx.fillText('LUMEN RUSH', ARENA.width / 2, 285);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Catch the light. Dodge the dark.', ARENA.width / 2, 335);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Move:  ARROWS / WASD  or  MOUSE', ARENA.width / 2, 400);
  ctx.fillText('Dash:  SPACE  (brief burst + shield)', ARENA.width / 2, 432);
  ctx.fillText('Golden orbs are worth 5x — grab them in a combo!', ARENA.width / 2, 464);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('PRESS ENTER OR CLICK TO PLAY', ARENA.width / 2, 540);
  ctx.globalAlpha = 1;
  if (state.best > 0) {
    ctx.fillStyle = '#8fa3d9';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE  ${state.best.toLocaleString('en-US')}`, ARENA.width / 2, 580);
  }
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(10,4,14,0.62)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  panel(ctx, ARENA.width / 2 - 320, 170, 640, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5d73';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = '#ff0033';
  ctx.shadowBlur = 26;
  ctx.fillText('GAME OVER', ARENA.width / 2, 265);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', ARENA.width / 2, 330);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText(state.score.toLocaleString('en-US'), ARENA.width / 2, 405);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`You reached WAVE ${state.wave}  •  ${state.stats.collected} orbs collected`, ARENA.width / 2, 465);
  if (state.score >= state.best && state.score > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', ARENA.width / 2, 505);
  } else {
    ctx.fillStyle = '#8fa3d9';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`Best score: ${state.best.toLocaleString('en-US')}`, ARENA.width / 2, 505);
  }
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', ARENA.width / 2, 565);
  ctx.globalAlpha = 1;
}

export function draw(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    const m = state.shake * 14;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawBackground(ctx, state);
  for (const o of state.orbs) drawOrb(ctx, o);
  for (const s of state.shadows) drawShadow(ctx, s, state.time);
  if (state.screen !== SCREEN_TITLE) drawPlayer(ctx, state);
  drawParticles(ctx, state);
  drawPopups(ctx, state);
  ctx.restore();

  drawHud(ctx, state);

  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,40,70,${state.flash * 0.22})`;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  }
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state);
  if (state.screen === SCREEN_OVER) drawGameOver(ctx, state);
}
