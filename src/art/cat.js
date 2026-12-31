// The museum's resident cats. One body, many moods.
import { TAU } from '../core/util.js';
import { INK, fillHeart, ink, line, oval, rr, shape } from './draw.js';

export const coats = {
  cream: { fur: '#fff1df', shade: '#f3d9bd', ear: '#f7a8b4', patch: null },
  peach: { fur: '#fbc9a0', shade: '#eda877', ear: '#f493a2', patch: '#fff1df', stripes: '#e79c68' },
  grey: { fur: '#cfc6db', shade: '#b3a6c6', ear: '#f4a8bb', patch: '#f8f3fb', stripes: '#a99bbf' },
  rose: { fur: '#fbd3da', shade: '#eeb0bf', ear: '#e98aa4', patch: '#fff5f2' },
  cocoa: { fur: '#8f6a68', shade: '#775453', ear: '#f0a0a8', patch: '#f8e6d8' },
  calico: { fur: '#fff6ea', shade: '#ecd8c2', ear: '#f7a8b4', patch: null, spots: ['#f2ab74', '#7d5a5c'] },
};

const HEAD = shape('M-24 2C-26-6-25-12-24-26C-23-31-17-29-11-20Q0-23 11-20C17-29 23-31 24-26C25-12 26-6 24 2C22 14 12 18 0 18S-22 14-24 2Z');
const EARS = shape('M-21-24L-14-18Q-19-14-21-9ZM21-24L14-18Q19-14 21-9Z');
const BODY = shape('M-14-24C-20-16-22-6-19 0Q0 5 19 0C22-6 20-16 14-24Z');
const LOAF = shape('M-26-2C-30-18-16-26 2-26S32-16 28-2Q0 5-26-2Z');

export function catFace(ctx, coat, mood, t, blink = false) {
  const c = coats[coat];
  ink(ctx, HEAD, c.fur);
  ctx.save(); ctx.clip(HEAD);
  if (c.spots) { oval(ctx, -17, -14, 13, 12, c.spots[0]); oval(ctx, 19, -18, 11, 11, c.spots[1]); }
  if (c.patch) oval(ctx, 0, 13, 13, 10, c.patch);
  if (c.stripes) for (const x of [-6, 0, 6]) line(ctx, [x, -24, x * 0.7, -12 + Math.abs(x) * 0.3], c.stripes, 3);
  ctx.restore();
  ctx.fillStyle = c.ear; ctx.fill(EARS);
  ink(ctx, HEAD, null);

  const dark = '#44222f';
  const lid = blink && ['happy', 'flowers', 'letter', 'shy'].includes(mood);
  ctx.strokeStyle = dark; ctx.lineWidth = 2.4;
  const arc = (x, up) => { ctx.beginPath(); ctx.arc(x, up ? 2 : -3, 4.6, up ? Math.PI * 1.1 : Math.PI * 0.1, up ? Math.PI * 1.9 : Math.PI * 0.9); ctx.stroke(); };
  if (mood === 'sleep' || lid) { arc(-10, false); arc(10, false); }
  else if (['blush', 'dance', 'kiss', 'hug', 'yum'].includes(mood)) { arc(-10, true); arc(10, true); }
  else if (mood === 'laugh') {
    for (const s of [-1, 1]) {
      line(ctx, [s * 14, -5, s * 7, -1.500, s * 7, -1.5], dark, 2.4); line(ctx, [s * 14, 2, s * 7, -1.5, s * 7, -1.5], dark, 2.4);
      const d = (t * 1.6 + (s > 0 ? 0.5 : 0)) % 1;
      oval(ctx, s * (17 + d * 7), 0 + d * 6, 2.4, 3, `rgba(120,190,235,${1 - d})`);
    }
  } else {
    const cry = mood === 'cry';
    for (const s of [-1, 1]) {
      oval(ctx, s * 10, -1, 4.4, 5.4, dark);
      oval(ctx, s * 10 - 1.4, -3, 1.8, 2, '#fff');
      oval(ctx, s * 10 + 1.4, 1.4, 1, 1, '#fff');
      if (cry) oval(ctx, s * 10, 2.6, 3.4, 1.6, 'rgba(255,255,255,.8)');
    }
    if (mood === 'angry') for (const s of [-1, 1]) line(ctx, [s * 15, -10, s * 6, -6], dark, 2.6);
    if (cry) {
      for (const s of [-1, 1]) {
        line(ctx, [s * 15, -8, s * 7, -11], dark, 2.2);
        line(ctx, [s * 11, 5, s * 14, 10, s * 13, 17], 'rgba(128,196,238,.9)', 3.4);
        for (let i = 0; i < 2; i++) {
          const d = (t * 1.3 + i * 0.5) % 1;
          oval(ctx, s * (15 + d * 14), 4 - Math.sin(d * Math.PI) * 9 + d * 12, 2.2, 2.8, `rgba(128,196,238,${1 - d * d})`);
        }
      }
    }
  }
  const b = mood === 'blush' || mood === 'shy' || mood === 'kiss' ? 0.9 : mood === 'angry' ? 0.75 : 0.5;
  ctx.globalAlpha = b;
  oval(ctx, -16, 6, 4.4, 2.8, mood === 'angry' ? '#ef5a62' : '#f58398'); oval(ctx, 16, 6, 4.4, 2.8, mood === 'angry' ? '#ef5a62' : '#f58398');
  ctx.globalAlpha = 1;
  // nose, mouth, whiskers
  ctx.beginPath(); ctx.moveTo(-2, 3.4); ctx.lineTo(2, 3.4); ctx.lineTo(0, 5.6); ctx.closePath(); ctx.fillStyle = '#d9607a'; ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 1.7; ctx.beginPath();
  if (mood === 'cry' || mood === 'angry') { ctx.arc(0, 11, 3.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  else if (mood === 'laugh' || mood === 'dance' || mood === 'happy' || mood === 'yum') {
    ctx.moveTo(-5, 6); ctx.quadraticCurveTo(0, 8, 5, 6); ctx.quadraticCurveTo(4, 13, 0, 13); ctx.quadraticCurveTo(-4, 13, -5, 6);
    ctx.fillStyle = '#a23f50'; ctx.fill(); ctx.stroke(); oval(ctx, 0, 11, 2.4, 1.4, '#f593a0');
  } else if (mood === 'kiss') fillHeart(ctx, 0, 8.6, 6, '#dd5573');
  else { ctx.arc(-2.6, 5.6, 2.6, 0.2, Math.PI * 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(2.6, 5.6, 2.6, Math.PI * 0.1, Math.PI * 0.95); ctx.stroke(); }
  for (const s of [-1, 1]) { line(ctx, [s * 20, 3, s * 28, 1.500], 'rgba(90,49,69,.45)', 1.2); line(ctx, [s * 20, 6, s * 28, 7.5], 'rgba(90,49,69,.45)', 1.2); }
}

function tail(ctx, c, t, speed = 2.4) {
  const w = Math.sin(t * speed) * 8;
  const p = () => { ctx.beginPath(); ctx.moveTo(14, -4); ctx.bezierCurveTo(30, -4, 32 + w * 0.4, -16, 27 + w, -27); };
  p(); ctx.strokeStyle = INK; ctx.lineWidth = 10.5; ctx.stroke();
  p(); ctx.strokeStyle = c.shade; ctx.lineWidth = 6.5; ctx.stroke();
}
const paw = (ctx, c, x, y, r = 4.6) => oval(ctx, x, y, r, r * 0.9, c.patch || c.fur, INK, 1.9);
const limb = (ctx, c, x1, y1, x2, y2) => {
  line(ctx, [x1, y1, x2, y2], INK, 10); line(ctx, [x1, y1, x2, y2], c.fur, 6.4); paw(ctx, c, x2, y2);
};

export function envelope(ctx, x, y, w, seal = '#e0607f') {
  const h = w * 0.66;
  rr(ctx, x - w / 2, y - h / 2, w, h, w * 0.08, '#fff8ee', INK, Math.max(1.4, w * 0.05));
  line(ctx, [x - w * 0.46, y - h * 0.42, x, y + h * 0.18, x, y + h * 0.18], '#d8b7a6', w * 0.04);
  line(ctx, [x + w * 0.46, y - h * 0.42, x, y + h * 0.18, x, y + h * 0.18], '#d8b7a6', w * 0.04);
  fillHeart(ctx, x, y + h * 0.12, w * 0.32, seal);
}
export function bouquet(ctx, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.lineTo(0, 15); ctx.closePath();
  ctx.fillStyle = '#fff3e4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  for (const [fx, fy, col] of [[-8, -7, '#f6a6b8'], [8, -7, '#cdb8ea'], [0, -6, '#fff'], [-4, -13, '#e8718f'], [5, -13, '#fbd08a']]) {
    for (let i = 0; i < 5; i++) oval(ctx, fx + Math.cos(i * 1.257) * 3, fy + Math.sin(i * 1.257) * 3, 2.7, 2.7, col);
    oval(ctx, fx, fy, 1.7, 1.7, '#e9a94f');
  }
  ctx.restore();
}

/** Feet at 0,0. mood: happy blush shy cry angry laugh dance flowers letter sleep yum */
export function drawCat(ctx, coat, mood, t, o = {}) {
  const c = coats[coat];
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const breathe = Math.sin(t * 2.2) * 0.6;
  if (mood === 'sleep') {
    if (o.cushion !== false) {
      ctx.save(); ctx.translate(0, -2); ctx.scale(1, 0.62);
      ctx.beginPath(); ctx.fillStyle = '#d9708f';
      fillHeart(ctx, 0, -8, 96, '#b9506f'); fillHeart(ctx, 0, -14, 94, '#ec8fa8'); fillHeart(ctx, 0, -14, 72, '#f6b3c3');
      ctx.restore();
    }
    ctx.translate(0, -8);
    ctx.scale(1, 1 + breathe * 0.02);
    ink(ctx, LOAF, c.fur);
    if (c.stripes) for (const x of [6, 13, 20]) line(ctx, [x, -24, x + 2, -14], c.stripes, 3);
    line(ctx, [27, -4, 12, 5, -4, 0], INK, 9.5); line(ctx, [27, -4, 12, 5, -4, 0], c.shade, 6);
    ctx.translate(-13, -15); ctx.rotate(-0.12);
    catFace(ctx, coat, 'sleep', t);
    ctx.restore();
    return;
  }
  const dance = mood === 'dance', laugh = mood === 'laugh', cry = mood === 'cry';
  if (dance) { ctx.translate(Math.sin(t * 5) * 4, -Math.abs(Math.sin(t * 5)) * 5); ctx.rotate(Math.sin(t * 5) * 0.12); }
  if (laugh) ctx.translate(Math.sin(t * 26) * 0.9, -Math.abs(Math.sin(t * 9)) * 2);
  if (mood === 'angry') ctx.translate(Math.sin(t * 30) * 0.5, 0);
  tail(ctx, c, t, mood === 'angry' ? 7 : 2.4);
  ink(ctx, BODY, c.fur);
  if (c.patch) oval(ctx, 0, -8, 9, 9, c.patch);
  paw(ctx, c, -8, -0.5, 5.4); paw(ctx, c, 8, -0.5, 5.4);
  if (mood === 'letter') { // little postbag strap
    line(ctx, [-13, -22, 12, -6], '#9c6a55', 3); rr(ctx, 7, -10, 13, 10, 2, '#c98f6f', INK, 1.6);
  }
  if (dance) { limb(ctx, c, -14, -18, -25, -30 + Math.sin(t * 10) * 4); limb(ctx, c, 14, -18, 25, -30 - Math.sin(t * 10) * 4); }
  ctx.save();
  ctx.translate(0, -36 + breathe + (o.nod || 0));
  ctx.rotate(cry ? Math.sin(t * 3) * 0.06 : mood === 'shy' ? 0.1 : Math.sin(t * 1.4) * 0.035);
  catFace(ctx, coat, mood, t, (t + (o.seed || 0)) % 4.2 > 4.05);
  if (mood === 'letter') {
    ctx.beginPath(); ctx.ellipse(0, -22, 15, 6.5, 0, Math.PI, TAU); ctx.lineTo(18, -20); ctx.lineTo(-18, -20); ctx.closePath();
    ctx.fillStyle = '#e98aa4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.stroke(); fillHeart(ctx, 0, -24, 7, '#fff');
  }
  if (mood === 'angry') {
    ctx.strokeStyle = '#e4485f'; ctx.lineWidth = 2.4;
    for (const a of [0, 1.57, 3.14, 4.71]) { ctx.beginPath(); ctx.arc(24 + Math.cos(a) * 5, -26 + Math.sin(a) * 5, 3, a + 2.2, a + 4.1); ctx.stroke(); }
  }
  ctx.restore();
  if (mood === 'shy') { limb(ctx, c, -13, -17, -9, -27 + breathe); limb(ctx, c, 13, -17, 9, -27 + breathe); }
  if (cry) { limb(ctx, c, -13, -16, -17, -24); limb(ctx, c, 13, -16, 17, -24); }
  if (laugh) { limb(ctx, c, -13, -16, -4, -10); limb(ctx, c, 13, -16, 4, -11); }
  if (mood === 'flowers') { bouquet(ctx, 0, -13, 1.1); paw(ctx, c, -6, -8); paw(ctx, c, 6, -8); }
  if (mood === 'letter') { envelope(ctx, -2, -10, 21); paw(ctx, c, -12, -8); paw(ctx, c, 8, -7); }
  if (mood === 'happy' && o.wave) limb(ctx, c, 14, -18, 26, -32 + Math.sin(t * 9) * 4);
  ctx.restore();
}

/** Two cats together: kind is 'kiss' or 'hug'. */
export function drawCatPair(ctx, a, b, kind, t) {
  const near = kind === 'kiss' ? 21 + Math.max(0, Math.sin(t * 1.6)) * 4 : 16;
  const sway = Math.sin(t * 1.6) * 0.05;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.rotate(kind === 'hug' ? sway : 0);
  for (const [coat, s] of [[a, -1], [b, 1]]) {
    const c = coats[coat];
    ctx.save();
    ctx.translate(s * (near - 3), 0); ctx.scale(-s, 1);
    ctx.save(); ctx.scale(-1, 1); tail(ctx, c, t + s); ctx.restore();
    ink(ctx, BODY, c.fur); if (c.patch) oval(ctx, 3, -8, 8, 8, c.patch);
    paw(ctx, c, -7, -0.5, 5); paw(ctx, c, 7, -0.5, 5);
    ctx.restore();
  }
  for (const [coat, s] of [[a, -1], [b, 1]]) {
    ctx.save();
    ctx.translate(s * (near + 2), -36); ctx.rotate(-s * (kind === 'kiss' ? 0.16 : -0.12) + sway);
    if (kind === 'hug') ctx.translate(-s * 2, 0);
    catFace(ctx, coat, kind, t);
    ctx.restore();
    if (kind === 'hug') limb(ctx, coats[coat], s * 24, -15, -s * 8, -12 + s * 3);
  }
  ctx.restore();
}
