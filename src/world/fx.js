// A small, capped pool of particles. Every kind is one pre-drawn picture.
import { INK, P, canvas, fillHeart, glow, oval } from '../art/draw.js';
import { flower } from '../art/scenery.js';
import { rand, TAU } from '../core/util.js';

const SIZE = 64;
const art = {};
function make(kind, paint) {
  const c = canvas(SIZE, SIZE);
  const x = c.getContext('2d');
  x.translate(SIZE / 2, SIZE / 2); x.lineCap = x.lineJoin = 'round';
  paint(x);
  art[kind] = c;
}
function lips(x, k = 1) {
  x.scale(k, k);
  x.beginPath(); x.moveTo(-24, -1); x.quadraticCurveTo(-12, -19, 0, -9); x.quadraticCurveTo(12, -19, 24, -1); x.quadraticCurveTo(0, 26, -24, -1); x.closePath();
  x.fillStyle = '#e4486c'; x.fill(); x.strokeStyle = INK; x.lineWidth = 2.6; x.stroke();
  x.beginPath(); x.moveTo(-22, -1); x.quadraticCurveTo(-8, 5, 0, 0); x.quadraticCurveTo(8, 5, 22, -1); x.strokeStyle = '#a82a4c'; x.lineWidth = 2.4; x.stroke();
  oval(x, -9, 10, 5, 2, 'rgba(255,255,255,.55)');
}
let made = false;
export function paintParticles() {
  if (made) return art;
  made = true;
  [['heart', '#f0708e'], ['heart2', '#f8a9bc'], ['heart3', '#d9486f'], ['heart4', '#fff']].forEach(([k, c]) => make(k, (x) => { fillHeart(x, 0, 0, 54, c); oval(x, -12, -9, 6, 4, 'rgba(255,255,255,.6)'); }));
  make('bigheart', (x) => { fillHeart(x, 0, 0, 60, INK); fillHeart(x, 0, 0, 53, '#ee5f82'); oval(x, -12, -9, 7, 4.500, 'rgba(255,255,255,.75)'); });
  make('petal', (x) => { x.rotate(0.5); x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-26, 8, -16, -22, 0, -16); x.bezierCurveTo(16, -22, 26, 8, 0, 22); x.fillStyle = '#f49bb2'; x.fill(); x.beginPath(); x.moveTo(0, 18); x.quadraticCurveTo(-6, 0, 0, -12); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.stroke(); });
  make('petal2', (x) => { x.rotate(-0.4); x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-24, 8, -14, -22, 0, -15); x.bezierCurveTo(14, -22, 24, 8, 0, 22); x.fillStyle = '#ffdce2'; x.fill(); });
  make('spark', (x) => { glow(x, 0, 0, 30, '255,240,190', 0.8); x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 5 : 24; x.lineTo(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); } x.closePath(); x.fillStyle = '#fff6d8'; x.fill(); });
  make('firefly', (x) => { glow(x, 0, 0, 30, '255,244,176', 1); oval(x, 0, 0, 4, 4, '#fffbe0'); });
  make('kiss', (x) => lips(x));
  make('note', (x) => { x.fillStyle = P.violet; oval(x, -10, 16, 9, 7, P.violet); x.fillRect(-4, -22, 5, 38); x.beginPath(); x.moveTo(1, -22); x.quadraticCurveTo(20, -16, 14, 2); x.quadraticCurveTo(12, -10, 1, -10); x.fill(); });
  make('drop', (x) => { x.beginPath(); x.moveTo(0, -22); x.quadraticCurveTo(18, 4, 0, 20); x.quadraticCurveTo(-18, 4, 0, -22); x.fillStyle = '#9fd4f3'; x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); });
  make('flower', (x) => flower(x, 0, 0, 22, '#fff'));
  make('zzz', (x) => { x.font = '600 34px Mali, sans-serif'; x.fillStyle = P.dusk; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('z', 0, 0); });
  [['conf1', P.rose], ['conf2', P.lavender], ['conf3', '#f7d98f'], ['conf4', P.leaf]].forEach(([k, c]) => make(k, (x) => { x.fillStyle = c; x.fillRect(-10, -5, 20, 10); }));
  return art;
}
const HEARTS = ['heart', 'heart2', 'heart3'];
const CONF = ['conf1', 'conf2', 'conf3', 'conf4', 'heart', 'heart2'];

export class Fx {
  constructor(max = 90) { this.max = max; this.list = []; paintParticles(); }
  add(kind, x, y, o = {}) {
    if (this.list.length >= this.max) this.list.shift();
    const k = kind === 'hearts' ? HEARTS[(Math.random() * 3) | 0] : kind === 'confetti' ? CONF[(Math.random() * 6) | 0] : kind === 'petals' ? (Math.random() > 0.4 ? 'petal' : 'petal2') : kind;
    const p = { k, x, y, vx: 0, vy: 0, g: 0, drag: 0, size: 14, rot: 0, vr: 0, sway: 0, seed: Math.random() * 9, t: 0, life: 1.6, fade: 0.35, ...o };
    this.list.push(p);
    return p;
  }
  burst(kind, x, y, n, o = {}) {
    const speed = o.speed || 90;
    for (let i = 0; i < n; i++) {
      const a = o.up ? -Math.PI / 2 + rand(-0.9, 0.9) : rand(TAU), s = speed * rand(0.4, 1);
      this.add(kind, x + rand(-6, 6), y + rand(-6, 6), { vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 1.6, g: o.g ?? -20, size: (o.size || 14) * rand(0.6, 1.2), rot: rand(-0.4, 0.4), vr: kind === 'confetti' ? rand(-7, 7) : rand(-0.8, 0.8), sway: 10, life: (o.life || 1.6) * rand(0.7, 1.15) });
    }
  }
  rise(kind, x, y, spread = 40, size = 14) {
    this.add(kind, x + rand(-spread, spread), y + rand(-10, 10), { vy: -rand(24, 48), sway: rand(8, 20), size: size * rand(0.6, 1.15), life: rand(1.6, 2.8), rot: rand(-0.3, 0.3) });
  }
  update(dt) {
    let j = 0;
    for (const p of this.list) {
      p.t += dt;
      if (p.t >= p.life) { p.done?.(); continue; }
      p.vy += p.g * dt;
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; }
      p.x += (p.vx + Math.sin(p.t * 2.4 + p.seed) * p.sway) * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
      this.list[j++] = p;
    }
    this.list.length = j;
  }
  draw(ctx) {
    for (const p of this.list) {
      const u = p.t / p.life;
      const pop = Math.min(1, p.t * 7), out = u > 1 - p.fade ? (1 - u) / p.fade : 1;
      const s = p.size * pop;
      ctx.globalAlpha = out * (p.alpha ?? 1) * (p.k === 'firefly' ? 0.55 + 0.45 * Math.sin(p.t * 3 + p.seed) : 1);
      if (Math.abs(p.rot) < 0.02) ctx.drawImage(art[p.k], p.x - s / 2, p.y - s / 2, s, s);
      else {
        const c = Math.cos(p.rot) * s / SIZE, n = Math.sin(p.rot) * s / SIZE;
        ctx.save(); ctx.transform(c, n, -n, c, p.x, p.y); ctx.drawImage(art[p.k], -SIZE / 2, -SIZE / 2); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
}
