// Lumen Rush — keyboard + mouse input. Keyboard (arrows / WASD) steers with
// acceleration; the mouse steers by attraction; Space dashes. The game reads
// only this object's snapshot each frame, never raw events.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: canvas.width / 2, y: canvas.height / 2, active: false, movedAt: -10 };
    this.dashQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this._canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (e.key === ' ') this.dashQueued = true;
      if (e.key === 'Enter') this.startQueued = true;
      if (e.key === 'r' || e.key === 'R') this.restartQueued = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
      this.mouse.active = true;
      this.mouse.movedAt = performance.now() / 1000;
    });
    canvas.addEventListener('pointerdown', (e) => {
      this.startQueued = true;
      this.restartQueued = true;
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
      this.mouse.active = true;
      this.mouse.movedAt = performance.now() / 1000;
      if (e.button === 2) this.dashQueued = true;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('blur', () => this.keys.clear());
  }

  // Unit steering vector from the held keys, or null when none are held.
  keyVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('d')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('w')) y -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('s')) y += 1;
    if (x === 0 && y === 0) return null;
    const len = Math.hypot(x, y);
    return { x: x / len, y: y / len };
  }

  takeDash() {
    const d = this.dashQueued;
    this.dashQueued = false;
    return d;
  }

  takeStart() {
    const s = this.startQueued;
    this.startQueued = false;
    return s;
  }

  takeRestart() {
    const r = this.restartQueued;
    this.restartQueued = false;
    return r;
  }
}
