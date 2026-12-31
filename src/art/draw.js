import { TAU } from '../core/util.js';

export const INK = '#5a3145';
export const P = {
  cream: '#fff7ef', milk: '#fdebe0', blush: '#fbd9db', pink: '#f6b9c8', rose: '#e98aa4', deep: '#cf5f82', wine: '#9c3f63',
  lilac: '#e4d7f3', lavender: '#cdb8ea', violet: '#a68acb', dusk: '#6d5590', night: '#3a2a55',
  gold: '#e9bd72', honey: '#f7dca3', wood: '#c99a7a', woodDark: '#a67659', leaf: '#8fb996', leafDark: '#6a9a7b', mint: '#cfe5d3',
};

export function heart(ctx, x, y, s) {
  // s is the full width. Centred on x, y.
  const k = s / 32;
  ctx.moveTo(x, y + 14 * k);
  ctx.bezierCurveTo(x - 24 * k, y - 1 * k, x - 16 * k, y - 18 * k, x, y - 7 * k);
  ctx.bezierCurveTo(x + 16 * k, y - 18 * k, x + 24 * k, y - 1 * k, x, y + 14 * k);
  ctx.closePath();
}
export function fillHeart(ctx, x, y, s, fill) {
  ctx.beginPath();
  heart(ctx, x, y, s);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function oval(ctx, x, y, rx, ry, fill, stroke, lw = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
export function rr(ctx, x, y, w, h, r, fill, stroke, lw = 2) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  ctx.beginPath();
  ctx.moveTo(x + a, y);
  ctx.lineTo(x + w - b, y); ctx.quadraticCurveTo(x + w, y, x + w, y + b);
  ctx.lineTo(x + w, y + h - c); ctx.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
  ctx.lineTo(x + d, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - d);
  ctx.lineTo(x, y + a); ctx.quadraticCurveTo(x, y, x + a, y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
// Runs an SVG-style path string; browsers cache nothing here, so shapes used every frame keep a Path2D.
const cache = new Map();
export function shape(d) {
  let p = cache.get(d);
  if (!p) cache.set(d, (p = new Path2D(d)));
  return p;
}
export function ink(ctx, path, fill, stroke = INK, lw = 2.2) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(path); }
}
export function line(ctx, pts, stroke, lw = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  if (pts.length === 6) ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  else for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}
export function vgrad(ctx, y0, y1, ...stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}
export function glow(ctx, x, y, r, color, alpha = 1) {
  // color must be an "r,g,b" string.
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},${alpha})`);
  g.addColorStop(0.45, `rgba(${color},${alpha * 0.38})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function shadow(ctx, x, y, rx, ry, alpha = 0.18) {
  oval(ctx, x, y, rx, ry, `rgba(92,42,72,${alpha})`);
}
export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}
