// Furniture, walls and flowers. Everything is painted once into a bitmap and then reused.
import { seeded, TAU } from '../core/util.js';
import { INK, P, fillHeart, glow, heart, line, oval, rr, shadow, vgrad } from './draw.js';

export const TITLE = '"Elsie Swash Caps", Georgia, serif';
export const HAND = 'Mali, "Comic Sans MS", cursive';
const petals = [P.pink, P.rose, '#fff', P.lavender, '#fbd08a', '#f7a48f'];

export function flower(ctx, x, y, s, col, core = '#f3bd62') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + x;
    oval(ctx, x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.52, s * 0.52, col);
  }
  oval(ctx, x, y, s * 0.36, s * 0.36, core);
}
export function rose(ctx, x, y, s, col = P.rose) {
  oval(ctx, x, y, s, s * 0.94, col);
  ctx.strokeStyle = 'rgba(120,30,70,.38)'; ctx.lineWidth = Math.max(0.8, s * 0.16);
  ctx.beginPath(); ctx.arc(x, y, s * 0.62, 0.3, 4.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + s * 0.06, y, s * 0.3, 2.6, 7.4); ctx.stroke();
  oval(ctx, x - s * 0.35, y - s * 0.42, s * 0.24, s * 0.16, 'rgba(255,255,255,.45)');
}
export function leaf(ctx, x, y, s, a, col = P.leaf) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.5, -s * 0.45, s, 0); ctx.quadraticCurveTo(s * 0.5, s * 0.45, 0, 0);
  ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
// Roses and leaves scattered along a curve given as a function of 0..1.
export function garland(ctx, at, n, size, seed = 7, cols = [P.rose, P.pink, '#fff4ef', P.lavender]) {
  const r = seeded(seed);
  for (let i = 0; i <= n * 2; i++) { const [x, y] = at(i / (n * 2)); leaf(ctx, x + r(-3, 3), y + r(-3, 3), size * 1.7, r(TAU), i % 2 ? P.leaf : P.leafDark); }
  for (let i = 0; i <= n; i++) { const [x, y] = at(i / n); rose(ctx, x + r(-3, 3), y + r(-3, 3), size * r(0.75, 1.15), cols[(r() * cols.length) | 0]); }
}
export function bush(ctx, x, y, w, h, seed = 1, flowers = 7, cols = petals) {
  const r = seeded(seed);
  for (let i = 0; i < 11; i++) oval(ctx, x + r(-w / 2, w / 2) * 0.85, y - r(h * 0.15, h * 0.75), w * 0.2, h * 0.3, i % 3 ? P.leafDark : '#5f8f72');
  for (let i = 0; i < 9; i++) oval(ctx, x + r(-w / 2, w / 2) * 0.75, y - r(h * 0.3, h * 0.9), w * 0.15, h * 0.2, i % 2 ? P.leaf : '#a5caab');
  for (let i = 0; i < flowers; i++) rose(ctx, x + r(-w / 2, w / 2) * 0.82, y - r(h * 0.15, h * 0.95), Math.min(w, h) * r(0.07, 0.11), cols[(r() * cols.length) | 0]);
}

export function wallpaper(ctx, w, wall, top, bottom, motif) {
  ctx.fillStyle = vgrad(ctx, -wall, 0, top, bottom); ctx.fillRect(0, -wall, w, wall);
  ctx.save(); ctx.beginPath(); ctx.rect(0, -wall, w, wall); ctx.clip();
  for (let j = 0, y = -wall + 16; y < 0; y += 26, j++) for (let x = (j % 2) * 22 + 8; x < w; x += 44) motif(ctx, x, y);
  ctx.restore();
}
export function wainscot(ctx, w, h, face, edge) {
  ctx.fillStyle = face; ctx.fillRect(0, -h, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(0, -h - 5, w, 6);
  ctx.fillStyle = edge; ctx.fillRect(0, -h + 1, w, 2);
  const n = Math.round(w / 78), step = w / n;
  for (let i = 0; i < n; i++) {
    rr(ctx, i * step + 11, -h + 12, step - 22, h - 26, 4, null, edge, 2);
    line(ctx, [i * step + 14, -15, i * step + step - 14, -15], 'rgba(255,255,255,.8)', 2);
  }
  ctx.fillStyle = edge; ctx.fillRect(0, -8, w, 8);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, -8, w, 2);
}
export function crown(ctx, w, wall, col = '#fffaf4', edge = '#e9c9bd') {
  ctx.fillStyle = col; ctx.fillRect(0, -wall, w, 13);
  ctx.fillStyle = edge; ctx.fillRect(0, -wall + 13, w, 2.5);
  for (let x = 14; x < w; x += 28) { ctx.beginPath(); ctx.arc(x, -wall + 15, 11, 0, Math.PI); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1.6; ctx.stroke(); }
}
export function dropLight(ctx, w, alpha = 0.16) { // soft shade where wall meets floor
  ctx.fillStyle = vgrad(ctx, 0, 46, `rgba(110,55,85,${alpha})`, 'rgba(110,55,85,0)'); ctx.fillRect(0, 0, w, 46);
}
export function windowArch(ctx, x, y, w, h, sky = ['#c9b4ea', '#f8c1cd', '#ffe3c2'], moon = false) {
  const path = (g) => { ctx.beginPath(); ctx.moveTo(x - w / 2 - g, y + g); ctx.lineTo(x - w / 2 - g, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2 + g, Math.PI, 0); ctx.lineTo(x + w / 2 + g, y + g); ctx.closePath(); };
  path(9); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.strokeStyle = '#d9b3a6'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); path(0); ctx.clip();
  ctx.fillStyle = vgrad(ctx, y - h, y, ...sky); ctx.fillRect(x - w, y - h - 10, w * 2, h + 20);
  if (moon) {
    glow(ctx, x + w * 0.12, y - h * 0.66, w * 0.6, '255,246,222', 0.7);
    oval(ctx, x + w * 0.12, y - h * 0.66, w * 0.17, w * 0.17, '#fff6de');
    const r = seeded(x | 0); for (let i = 0; i < 16; i++) oval(ctx, x + r(-w / 2, w / 2), y - r(h * 0.3, h), 1, 1, 'rgba(255,255,255,.9)');
  } else {
    glow(ctx, x, y - h * 0.25, w * 0.9, '255,240,205', 0.8);
    for (const [dx, dy, s] of [[-0.25, 0.7, 1], [0.22, 0.52, 0.8], [-0.1, 0.36, 0.6]]) for (const o of [-1, 0, 1]) oval(ctx, x + dx * w + o * 9 * s, y - h * dy - (o ? 0 : 4 * s), 9 * s, 6.5 * s, 'rgba(255,255,255,.72)');
  }
  oval(ctx, x - w * 0.3, y + 4, w * 0.5, h * 0.17, moon ? '#6c5a92' : '#b7a4d6'); oval(ctx, x + w * 0.34, y + 6, w * 0.5, h * 0.2, moon ? '#5a4a80' : '#a48fca');
  ctx.restore();
  line(ctx, [x, y, x, y - h], '#fffaf3', 5); line(ctx, [x - w / 2, y - h * 0.42, x + w / 2, y - h * 0.42], '#fffaf3', 5);
  for (const s of [-1, 1]) { // curtains
    ctx.beginPath(); ctx.moveTo(x + s * (w / 2 + 17), y - h - 9);
    ctx.quadraticCurveTo(x + s * w * 0.1, y - h * 0.95, x + s * w * 0.34, y - h * 0.4);
    ctx.quadraticCurveTo(x + s * w * 0.5, y - h * 0.3, x + s * w * 0.42, y + 14); ctx.lineTo(x + s * (w / 2 + 21), y + 14); ctx.closePath();
    ctx.fillStyle = 'rgba(255,226,228,.93)'; ctx.fill(); ctx.strokeStyle = 'rgba(196,118,140,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    line(ctx, [x + s * (w / 2 + 10), y - h, x + s * (w * 0.44), y - h * 0.5, x + s * (w / 2 + 11), y + 12], 'rgba(214,138,158,.35)', 2);
    rose(ctx, x + s * w * 0.37, y - h * 0.38, 5.5);
  }
  rr(ctx, x - w / 2 - 24, y - h - 14, w + 48, 8, 4, P.gold, 'rgba(120,70,40,.5)', 1.4);
}
export function doorArch(ctx, x, w, h, inside = ['#ffe9c4', '#f7b9c0'], seed = 3, gate = false) {
  const path = (g) => { ctx.beginPath(); ctx.moveTo(x - w / 2 - g, 0); ctx.lineTo(x - w / 2 - g, -h + w / 2); ctx.arc(x, -h + w / 2, w / 2 + g, Math.PI, 0); ctx.lineTo(x + w / 2 + g, 0); ctx.closePath(); };
  path(12); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.strokeStyle = '#d3a69c'; ctx.lineWidth = 2.4; ctx.stroke();
  path(0); ctx.fillStyle = vgrad(ctx, -h, 0, ...inside); ctx.fill();
  ctx.save(); ctx.clip();
  glow(ctx, x, -h * 0.35, w * 0.8, '255,250,226', 0.9);
  if (!gate) for (const s of [-1, 1]) { // open door leaves
    ctx.beginPath(); ctx.moveTo(x + s * w / 2, 2); ctx.lineTo(x + s * w * 0.3, 10); ctx.lineTo(x + s * w * 0.3, -h + 6); ctx.lineTo(x + s * w / 2, -h); ctx.closePath();
    ctx.fillStyle = '#e8a8b6'; ctx.fill(); ctx.strokeStyle = '#b9657f'; ctx.lineWidth = 2; ctx.stroke();
    fillHeart(ctx, x + s * w * 0.4, -h * 0.5, 13, '#fff1ea');
  }
  ctx.restore();
  garland(ctx, (t) => { const a = Math.PI * (1 + t); return [x + Math.cos(a) * (w / 2 + 7), -h + w / 2 + Math.sin(a) * (w / 2 + 7)]; }, 13, 7.5, seed);
}
export function sign(ctx, x, y, label, o = {}) {
  const size = o.size || 15;
  ctx.font = `${size}px ${o.font || TITLE}`;
  const w = ctx.measureText(label).width + size * 2, h = size * 1.95;
  if (o.hang) for (const s of [-1, 1]) line(ctx, [x + s * w * 0.32, y - h / 2, x + s * w * 0.26, y - h / 2 - o.hang], '#b98568', 1.8);
  rr(ctx, x - w / 2, y - h / 2 + 2.500, w, h, 9, 'rgba(100,45,70,.22)');
  rr(ctx, x - w / 2, y - h / 2, w, h, 9, o.fill || '#fff8ee', o.edge || '#c98a7c', 2);
  rr(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 6, null, 'rgba(219,136,154,.55)', 1);
  ctx.fillStyle = o.color || '#8c3d5c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 1);
}
export function rug(ctx, x, y, rx, ry, col, edge) {
  oval(ctx, x, y + 3, rx, ry, 'rgba(100,45,70,.14)');
  oval(ctx, x, y, rx, ry, edge);
  oval(ctx, x, y, rx - 9, ry - 7, '#fff5ec');
  oval(ctx, x, y, rx - 14, ry - 11, col);
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; oval(ctx, x + Math.cos(a) * (rx - 26), y + Math.sin(a) * (ry - 20), 2.6, 2.1, 'rgba(255,255,255,.7)'); }
}
export function lightPool(ctx, x, y, w, skew, len, color = '255,242,214', a = 0.5) {
  const g = ctx.createLinearGradient(0, y, 0, y + len); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * w * 0.27 - w * 0.22, y); ctx.lineTo(x + s * w * 0.27 + w * 0.22, y); ctx.lineTo(x + s * w * 0.32 + w * 0.26 + skew, y + len); ctx.lineTo(x + s * w * 0.32 - w * 0.26 + skew, y + len); ctx.fill(); }
}
export function sideWalls(ctx, w, h, face, edge, gaps = {}) {
  for (const s of ['w', 'e']) {
    const x = s === 'w' ? 0 : w - 20, inner = s === 'w' ? 18 : w - 20;
    const gap = gaps[s];
    const part = (y0, y1) => { ctx.fillStyle = face; ctx.fillRect(x, y0, 20, y1 - y0); ctx.fillStyle = edge; ctx.fillRect(inner, y0, 2.4, y1 - y0); };
    if (gap == null) { part(0, h); continue; }
    part(0, gap - 62); part(gap + 62, h);
    // light and a runner spilling through the opening
    const ox = s === 'w' ? 0 : w;
    const g = ctx.createRadialGradient(ox, gap, 0, ox, gap, 130); g.addColorStop(0, 'rgba(255,240,206,.95)'); g.addColorStop(1, 'rgba(255,240,206,0)');
    ctx.fillStyle = g; ctx.fillRect(ox - 130, gap - 62, 260, 124);
    rr(ctx, s === 'w' ? -10 : w - 74, gap - 34, 84, 68, 8, '#eda3b4', '#fff3ea', 3);
    fillHeart(ctx, s === 'w' ? 44 : w - 44, gap, 22, '#fff3ea');
    for (const dy of [-62, 62]) { rr(ctx, x - 3, gap + dy - 9, 26, 18, 5, '#fffaf3', '#c98a7c', 2); rose(ctx, x + 10, gap + dy, 6); }
  }
  // the low front wall
}
export function frontWall(ctx, w, h, face, edge, gap) {
  const part = (x0, x1) => { ctx.fillStyle = face; ctx.fillRect(x0, h - 14, x1 - x0, 60); ctx.fillStyle = edge; ctx.fillRect(x0, h - 14, x1 - x0, 3); ctx.fillStyle = 'rgba(80,30,60,.10)'; ctx.fillRect(x0, h + 6, x1 - x0, 40); };
  if (gap == null) return part(0, w);
  const g = ctx.createRadialGradient(gap, h + 20, 0, gap, h + 20, 130); g.addColorStop(0, 'rgba(255,240,206,.95)'); g.addColorStop(1, 'rgba(255,240,206,0)');
  ctx.fillStyle = g; ctx.fillRect(gap - 130, h - 110, 260, 160);
  part(0, gap - 66); part(gap + 66, w);
  rr(ctx, gap - 42, h - 50, 84, 60, 8, '#eda3b4', '#fff3ea', 3); fillHeart(ctx, gap, h - 22, 22, '#fff3ea');
  for (const s of [-66, 66]) rose(ctx, gap + s, h - 12, 7);
}

/* ---------- things that stand on the floor: base at 0,0 ---------- */
export function bench(ctx, col = '#f3b7c3', w = 132) {
  shadow(ctx, 0, 1, w * 0.52, 10);
  for (const s of [-1, 1]) { rr(ctx, s * w * 0.4 - 5, -20, 10, 21, 3, P.woodDark, INK, 2); }
  rr(ctx, -w / 2, -56, w, 30, 14, '#fff6ee', INK, 2.2);
  rr(ctx, -w / 2 + 7, -50, w - 14, 22, 10, col, 'rgba(90,49,69,.35)', 1.4);
  for (let i = -1; i <= 1; i++) fillHeart(ctx, i * w * 0.28, -39, 11, 'rgba(255,255,255,.75)');
  rr(ctx, -w / 2 - 3, -29, w + 6, 17, 8, P.wood, INK, 2.2);
  rr(ctx, -w / 2 + 3, -30, w - 6, 9, 5, col, 'rgba(90,49,69,.4)', 1.4);
}
export function planter(ctx, seed = 1, topiary = false) {
  shadow(ctx, 0, 1, 26, 8);
  if (topiary) {
    rr(ctx, -3, -52, 6, 26, 2, P.woodDark, INK, 1.6);
    ctx.beginPath(); heart(ctx, 0, -76, 66); ctx.fillStyle = P.leafDark; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.clip(); const r = seeded(seed); for (let i = 0; i < 26; i++) oval(ctx, r(-32, 32), -r(44, 108), 8, 6, i % 2 ? P.leaf : '#7dab8b'); ctx.restore();
    const r2 = seeded(seed + 5); for (let i = 0; i < 7; i++) rose(ctx, r2(-22, 22), -r2(66, 92), 4.4, i % 2 ? P.pink : '#fff');
  } else bush(ctx, 0, -22, 62, 54, seed, 9);
  ctx.beginPath(); ctx.moveTo(-19, -28); ctx.lineTo(19, -28); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath();
  ctx.fillStyle = '#fff4ea'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  rr(ctx, -22, -32, 44, 8, 3, '#f3b7c3', INK, 2); fillHeart(ctx, 0, -13, 11, P.rose);
}
export function column(ctx, h = 190) {
  shadow(ctx, 0, 2, 28, 8);
  rr(ctx, -15, -h, 30, h - 6, 3, '#fffaf4', '#c9a39b', 2);
  for (const x of [-7, 0, 7]) line(ctx, [x, -h + 14, x, -14], 'rgba(214,170,166,.55)', 2);
  rr(ctx, -21, -13, 42, 14, 4, '#fff4ea', '#c9a39b', 2); rr(ctx, -21, -h - 4, 42, 15, 4, '#fff4ea', '#c9a39b', 2);
  garland(ctx, (t) => [Math.sin(t * 13) * 15, -14 - t * (h - 26)], 13, 5.6, 11);
}
export function lamp(ctx) {
  shadow(ctx, 0, 1, 18, 6);
  line(ctx, [0, 0, 0, -96], INK, 6); line(ctx, [0, 0, 0, -96], P.gold, 3);
  rr(ctx, -12, -5, 24, 7, 3, P.gold, INK, 1.8);
  ctx.beginPath(); ctx.moveTo(-12, -124); ctx.lineTo(12, -124); ctx.lineTo(23, -92); ctx.quadraticCurveTo(0, -84, -23, -92); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -124, -88, '#ffdfe0', '#fff2d6'); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}
export function rope(ctx, w = 120) {
  for (const s of [-1, 1]) { shadow(ctx, s * w / 2, 0, 9, 4); rr(ctx, s * w / 2 - 2.5, -34, 5, 34, 2, P.gold, INK, 1.6); fillHeart(ctx, s * w / 2, -38, 13, P.gold); }
  line(ctx, [-w / 2, -29, 0, -8, w / 2, -29], INK, 6.4); line(ctx, [-w / 2, -29, 0, -8, w / 2, -29], P.rose, 3.6);
}
export function sofa(ctx) {
  shadow(ctx, 0, 2, 92, 12);
  rr(ctx, -86, -74, 172, 60, 24, '#c9b2e6', INK, 2.4);
  for (const s of [-1, 0, 1]) { oval(ctx, s * 44, -50, 3, 3, 'rgba(90,49,69,.35)'); }
  rr(ctx, -72, -34, 144, 26, 11, '#dccbf2', INK, 2.2); line(ctx, [0, -32, 0, -10], 'rgba(90,49,69,.35)', 1.8);
  for (const s of [-1, 1]) { rr(ctx, s * 82 - 15, -46, 30, 44, 13, '#c9b2e6', INK, 2.4); }
  ctx.save(); ctx.translate(-52, -46); ctx.rotate(-0.2); fillHeart(ctx, 0, 0, 36, INK); fillHeart(ctx, 0, 0, 31, P.pink); ctx.restore();
}
export function catTree(ctx) {
  shadow(ctx, 0, 1, 44, 10);
  rr(ctx, -40, -12, 80, 13, 6, '#f6c9d1', INK, 2.2);
  for (const [x, h] of [[-20, 118], [22, 76]]) { rr(ctx, x - 7, -h, 14, h - 10, 3, '#f1dcc2', INK, 2); for (let y = -h + 9; y < -16; y += 9) line(ctx, [x - 6, y, x + 6, y + 3], '#cda98a', 1.6); }
  rr(ctx, -46, -128, 56, 14, 7, '#dccbf2', INK, 2.2); rr(ctx, -2, -84, 52, 13, 6, '#f6c9d1', INK, 2.2);
  line(ctx, [40, -71, 42, -50], INK, 1.4); fillHeart(ctx, 42, -45, 13, P.rose);
}
export function desk(ctx) {
  shadow(ctx, 0, 2, 78, 10);
  rr(ctx, -70, -46, 16, 47, 3, P.woodDark, INK, 2.2); rr(ctx, 54, -46, 16, 47, 3, P.woodDark, INK, 2.2);
  rr(ctx, -54, -46, 108, 20, 3, '#b98a6c', INK, 2); rr(ctx, -14, -41, 28, 10, 3, P.wood, INK, 1.4); oval(ctx, 0, -36, 2, 2, P.gold);
  rr(ctx, -78, -62, 156, 19, 6, P.wood, INK, 2.4);
  ctx.save(); ctx.translate(-16, -56); ctx.rotate(-0.06); rr(ctx, -24, -7, 46, 12, 2, '#fffaf0', INK, 1.4); for (const y of [-3, 0]) line(ctx, [-18, y, 14, y], '#d9a3b0', 1.2); ctx.restore();
  rr(ctx, 26, -72, 13, 13, 3, '#6d5590', INK, 1.8); line(ctx, [33, -72, 40, -88, 52, -100], INK, 4); line(ctx, [33, -72, 40, -88, 52, -100], '#fff', 2.4);
  rr(ctx, -62, -82, 9, 22, 2, '#fff6e6', INK, 1.6); oval(ctx, -57.5, -90, 3, 6, '#ffd37a');
}
export function mailbox(ctx) {
  shadow(ctx, 0, 1, 22, 7);
  rr(ctx, -5, -44, 10, 45, 3, P.woodDark, INK, 2);
  ctx.beginPath(); ctx.moveTo(-27, -44); ctx.lineTo(-27, -70); ctx.arc(0, -70, 27, Math.PI, 0); ctx.lineTo(27, -44); ctx.closePath();
  ctx.fillStyle = P.rose; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  rr(ctx, -16, -72, 32, 6, 3, INK); rr(ctx, -13, -82, 26, 14, 1, '#fffaf0', INK, 1.6); fillHeart(ctx, 0, -56, 15, '#fff3ea');
}
export function stall(ctx, col, trim, icon) {
  shadow(ctx, 0, 2, 74, 11);
  for (const s of [-1, 1]) rr(ctx, s * 62 - 4, -128, 8, 128, 2, '#fff6ee', INK, 2);
  rr(ctx, -68, -50, 136, 51, 7, col, INK, 2.4);
  rr(ctx, -60, -42, 120, 34, 5, null, 'rgba(255,255,255,.75)', 2);
  icon(ctx);
  rr(ctx, -74, -58, 148, 13, 5, '#fff6ee', INK, 2.2);
  const n = 7, w = 156 / n;
  for (let i = 0; i < n; i++) {
    const x = -78 + i * w;
    ctx.beginPath(); ctx.moveTo(x + 5 - i * 1.4, -154); ctx.lineTo(x + w + 3 - i * 1.4, -154); ctx.lineTo(x + w, -122); ctx.arc(x + w / 2, -122, w / 2, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = i % 2 ? '#fff6ee' : trim; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  }
  rr(ctx, -72, -161, 146, 9, 4, '#fff6ee', INK, 2);
}
export function flowerBed(ctx, w, seed, cols) {
  shadow(ctx, 0, 2, w * 0.54, 12, 0.14);
  const r = seeded(seed);
  rr(ctx, -w / 2, -18, w, 22, 11, '#a67a63', INK, 2.2);
  for (let i = 0; i < w / 5; i++) leaf(ctx, r(-w / 2 + 8, w / 2 - 8), -r(8, 18), r(12, 20), -r(0.9, 2.2), i % 2 ? P.leaf : P.leafDark);
  const n = Math.round(w / 15);
  for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) {
    const x = -w / 2 + 13 + (i + (row ? 0.5 : 0)) * ((w - 26) / n) + r(-3, 3), y = -r(22, 32) - (1 - row) * 13;
    line(ctx, [x, -8, x + r(-2, 2), y], P.leafDark, 2.2);
    const c = cols[(r() * cols.length) | 0];
    if (r() > 0.5) { // tulip
      ctx.beginPath(); ctx.moveTo(x - 6, y - 7); ctx.quadraticCurveTo(x - 7, y + 5, x, y + 5); ctx.quadraticCurveTo(x + 7, y + 5, x + 6, y - 7); ctx.lineTo(x + 2.500, y - 2); ctx.lineTo(x, y - 9); ctx.lineTo(x - 2.5, y - 2); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(120,40,75,.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    } else flower(ctx, x, y - 1, 8, c);
  }
  rr(ctx, -w / 2 - 3, -7, w + 6, 11, 5, '#fff1e6', INK, 2);
}
export function tree(ctx, seed = 4) {
  shadow(ctx, 0, 2, 62, 14);
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-7, -40, -12, -92); ctx.lineTo(10, -92); ctx.quadraticCurveTo(9, -38, 17, 0); ctx.closePath();
  ctx.fillStyle = P.woodDark; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  line(ctx, [4, -70, 26, -92, 38, -112], INK, 11); line(ctx, [4, -70, 26, -92, 38, -112], P.woodDark, 7);
  const r = seeded(seed);
  const blobs = [[-46, -130, 38], [44, -136, 38], [0, -168, 48], [-24, -112, 34], [28, -108, 32], [0, -136, 44]];
  for (const [x, y, s] of blobs) oval(ctx, x, y, s + 2.4, s * 0.9 + 2.4, INK);
  for (const [x, y, s] of blobs) oval(ctx, x, y, s, s * 0.9, '#f3a9bb');
  for (const [x, y, s] of blobs) oval(ctx, x - s * 0.18, y - s * 0.22, s * 0.7, s * 0.58, '#fac5d1');
  for (let i = 0; i < 34; i++) { const b = blobs[(r() * 6) | 0]; flower(ctx, b[0] + r(-0.8, 0.8) * b[2], b[1] + r(-0.75, 0.7) * b[2], r(3.4, 5.4), i % 3 ? '#fff3f4' : '#f087a2', '#e8a0ae'); }
}
export function lantern(ctx) {
  shadow(ctx, 0, 1, 14, 5);
  rr(ctx, -4, -92, 8, 93, 3, '#7a5a78', INK, 2); rr(ctx, -10, -7, 20, 8, 3, '#7a5a78', INK, 2);
  rr(ctx, -13, -122, 26, 30, 7, '#ffe6b0', INK, 2.2); rr(ctx, -16, -128, 32, 9, 4, '#7a5a78', INK, 2); fillHeart(ctx, 0, -106, 13, '#fff9e6');
}
export function balloons(ctx) {
  for (const [x, y] of [[-20, -118], [18, -128], [0, -152]]) line(ctx, [0, -8, x * 0.4, -60, x, y + 18], 'rgba(90,49,69,.6)', 1.4);
  shadow(ctx, 0, 1, 15, 5); rr(ctx, -12, -14, 24, 15, 5, '#fff4ea', INK, 2); fillHeart(ctx, 0, -7, 9, P.rose);
}
export function balloon(ctx, x, y, s, col) {
  ctx.beginPath(); heart(ctx, x, y, s); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(x - s * 0.24, y - s * 0.17); ctx.rotate(-0.6); oval(ctx, 0, 0, s * 0.13, s * 0.07, 'rgba(255,255,255,.75)'); ctx.restore();
}
export function partition(ctx, w, h = 214) {
  shadow(ctx, 0, 4, w * 0.52, 12, 0.22);
  rr(ctx, -w / 2, -h, w, h, 6, '#e9b4c0', INK, 2.6);
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 2, -h + 14, w - 4, h - 40); ctx.clip();
  for (let x = -w / 2 + 12; x < w / 2; x += 24) line(ctx, [x, -h, x, 0], 'rgba(255,240,238,.35)', 9);
  ctx.restore();
  rr(ctx, -w / 2 - 6, -h - 7, w + 12, 16, 6, '#fff6ee', INK, 2.4); rr(ctx, -w / 2 - 4, -20, w + 8, 21, 5, '#fff6ee', INK, 2.4);
}
export function stage(ctx, x, y, rx, ry) {
  oval(ctx, x, y + 14, rx, ry, '#8c4f77'); oval(ctx, x, y, rx, ry, '#c98bab'); oval(ctx, x, y, rx - 8, ry - 6, '#f0bfd0');
  ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, ry / rx); fillHeart(ctx, 0, 0, rx * 1.2, '#f7d3dc'); ctx.restore();
}
export function candles(ctx, n = 3, seed = 1) {
  const r = seeded(seed);
  shadow(ctx, 0, 0, n * 9, 6);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 15, h = r(16, 38); rr(ctx, x - 5, -h, 10, h, 3, '#fff3e2', INK, 1.7); line(ctx, [x - 2, -h + 3, x - 2, -h + r(8, 14)], '#e9c9b4', 1.6); }
}
export function bookcase(ctx, x, w, h, seed) {
  const r = seeded(seed);
  rr(ctx, x, -h, w, h, 5, '#a67a80', INK, 2.4);
  const rows = 4, rh = (h - 18) / rows;
  for (let j = 0; j < rows; j++) {
    const y0 = -h + 9 + j * rh; ctx.fillStyle = '#6f4a5a'; ctx.fillRect(x + 8, y0, w - 16, rh - 7);
    let bx = x + 11;
    while (bx < x + w - 22) {
      const k = r();
      if (k < 0.12) { fillHeart(ctx, bx + 10, y0 + rh - 17, 17, '#fff1ea'); bx += 23; continue; }
      const bw = r(7, 12), bh = r(rh * 0.55, rh * 0.84);
      rr(ctx, bx, y0 + rh - 7 - bh, bw, bh, 1.5, [P.pink, P.lavender, P.cream, P.rose, '#f7dca3', '#b9d5c0', '#d9a3b8'][(r() * 7) | 0], 'rgba(60,25,45,.55)', 1.2); bx += bw + 1;
    }
  }
}
