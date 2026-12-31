// The cartoon couple, drawn from scratch every frame. A pose is a bag of numbers that
// ease toward their targets, so any pose can melt into any other.
import { looks } from '../config.js';
import { clamp, damp, TAU } from '../core/util.js';
import { INK, fillHeart, ink, line, oval, shape } from './draw.js';

export const REST = {
  turn: 0, lean: 0, bob: 0, lift: 0, squash: 0, headX: 0, headY: 0, tilt: 0,
  lx: -17, ly: -20, rx: 17, ry: -20, step: 0, sit: 0, blush: 0.35, brow: 0, look: 0, peck: 0,
};
export const newPose = () => ({ ...REST, eyes: 'open', mouth: 'smile', back: false, phase: 0, over: false, blink: 0 });

export function easePose(p, target, dt, rate = 11) {
  for (const k in REST) p[k] = damp(p[k], target[k] ?? REST[k], rate, dt);
  p.eyes = target.eyes ?? 'open';
  p.mouth = target.mouth ?? 'smile';
  p.back = target.back ?? false;
  p.over = target.over ?? false;
}

const SCARF = shape('M-32 5C-34-20-19-33 0-33S34-20 32 5C31 17 23 27 12 30H-12C-23 27-31 17-32 5Z');
const SCARF_BACK = shape('M-32 5C-34-20-19-33 0-33S34-20 32 5C32 20 24 31 15 40Q0 46-15 40C-24 31-32 20-32 5Z');
const FACE = shape('M-27-4C-28 14-16 25 0 25S28 14 27-4C26-22 14-28 0-28S-26-22-27-4Z');
const HAIR = shape('M-27.5-9C-34-17-33-29-23-35C-22-44-9-49 1-43C11-52 29-46 31-31C35-22 31-14 27.5-9C25-11 25.5-14 23-17C15-13 8-15 3-20C-3-13-15-11-22-17C-25-14-25-11-27.5-9Z');
const FADE = shape('M-27-6C-28-14-24-20-20-22L-22.5-10L-25 2ZM27-6C28-14 24-20 20-22L22.500-10L25 2Z');
const HAIR_BACK = shape('M-28.5 0C-34-14-33-29-23-35C-22-44-9-49 1-43C11-52 29-46 31-31C35-20 32-8 28.5 0C24 12 14 16 0 16S-24 12-28.5 0Z');
const SHIRT = shape('M-8-43C-13-42-14-38-14-33L-13.500-17Q0-13 13.500-17L14-33C14-38 13-42 8-43Z');
const COLLAR = shape('M-9-43L0-35L-7-32.500ZM9-43L0-35L7-32.500Z');

function eye(ctx, x, y, kind, w, side, look, her, iris) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, 1);
  ctx.strokeStyle = '#3c1f2c';
  ctx.lineWidth = 2.6;
  if (kind === 'happy') {
    ctx.beginPath(); ctx.arc(0, 3, 5.4, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  } else if (kind === 'closed') {
    ctx.beginPath(); ctx.arc(0, -2, 5.4, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    if (her) line(ctx, [side * 4.8, 1.2, side * 7.4, 3], '#3c1f2c', 1.8);
  } else if (kind === 'heart') {
    fillHeart(ctx, 0, 0.5, 14, '#e8486f');
    oval(ctx, -2.6, -2, 1.4, 1.1, 'rgba(255,255,255,.85)');
  } else if (kind === 'squeeze') {
    ctx.beginPath();
    ctx.moveTo(side * -4, -4.5); ctx.lineTo(side * 3.5, 0); ctx.lineTo(side * -4, 4.5);
    ctx.stroke();
  } else if (kind === 'dizzy') {
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let a = 0; a < 11; a += 0.4) ctx.lineTo(Math.cos(a) * a * 0.55, Math.sin(a) * a * 0.55);
    ctx.stroke();
  } else {
    const sad = kind === 'sad';
    const big = kind === 'sparkle' ? 1.14 : 1;
    ctx.scale(big, big);
    oval(ctx, look, 0, 5.2, 6.8, '#32191f');
    oval(ctx, look, 2.4, 4, 3.7, iris);
    oval(ctx, look - 1.6, -2.7, 2.1, 2.3, '#fff');
    oval(ctx, look + 2, 2.4, 1.1, 1.2, 'rgba(255,255,255,.9)');
    if (kind === 'sparkle') oval(ctx, look - 1.8, 3.6, 0.9, 0.9, '#fff');
    if (sad) oval(ctx, look, 4.6, 4, 1.8, 'rgba(255,255,255,.75)');
    if (her) {
      line(ctx, [side * 3.6, -5, side * 6, -7.4, side * 7.4, -7.2], '#3c1f2c', 1.9);
      line(ctx, [side * 4.8, -3, side * 6.6, -4.2, side * 8, -4], '#3c1f2c', 1.6);
    }
  }
  ctx.restore();
}

function mouth(ctx, y, kind) {
  ctx.strokeStyle = '#6d2f3f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (kind === 'open' || kind === 'laugh') {
    const w = kind === 'laugh' ? 7 : 5;
    const h = kind === 'laugh' ? 9 : 6.5;
    ctx.moveTo(-w, y - 1);
    ctx.quadraticCurveTo(0, y + 1, w, y - 1);
    ctx.quadraticCurveTo(w * 0.8, y + h, 0, y + h);
    ctx.quadraticCurveTo(-w * 0.8, y + h, -w, y - 1);
    ctx.fillStyle = '#9b3a4c';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.stroke();
    oval(ctx, 0, y + h * 0.78, w * 0.5, h * 0.2, '#f08a98');
    return;
  } else if (kind === 'kiss') {
    fillHeart(ctx, 0, y + 1.4, 7.5, '#dd5573');
    return;
  } else if (kind === 'o') {
    ctx.ellipse(0, y + 2, 2.6, 3.4, 0, 0, TAU);
    ctx.fillStyle = '#9b3a4c'; ctx.fill();
  } else if (kind === 'pout') ctx.arc(0, y + 5, 4, Math.PI * 1.2, Math.PI * 1.8);
  else if (kind === 'wavy') {
    ctx.moveTo(-6, y + 2); ctx.quadraticCurveTo(-3, y - 2, 0, y + 1.5); ctx.quadraticCurveTo(3, y + 5, 6, y + 1);
  } else if (kind === 'shy') {
    ctx.moveTo(-3.5, y + 1); ctx.quadraticCurveTo(0, y + 2.6, 3.5, y);
  } else ctx.arc(0, y - 3, 5, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
}

function arm(ctx, side, sx, sy, hx, hy, sleeve, skin) {
  const dx = hx - sx, dy = hy - sy;
  const d = Math.hypot(dx, dy) || 1;
  const slack = Math.sqrt(Math.max(0, 23 * 23 - d * d)) * 0.34;
  // The elbow falls outward and a little down, like a real one.
  let nx = -dy / d, ny = dx / d;
  if (nx * side < 0) { nx = -nx; ny = -ny; }
  const ex = (sx + hx) / 2 + nx * slack, ey = (sy + hy) / 2 + ny * slack + slack * 0.15;
  const path = () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx, hy); };
  oval(ctx, hx, hy, 5.1, 5.1, skin, INK, 2);
  path(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke();
  path(); ctx.strokeStyle = sleeve; ctx.lineWidth = 8; ctx.stroke();
  const a = Math.atan2(hy - ey, hx - ex);
  oval(ctx, hx + Math.cos(a) * 2.6, hy + Math.sin(a) * 2.6, 4, 4, skin);
}

function herBody(ctx, p, L, swing) {
  const sit = p.sit;
  const drop = sit * 9;
  for (const s of [-1, 1]) {
    const up = Math.max(0, Math.sin(p.phase + (s > 0 ? Math.PI : 0))) * p.step * 5;
    const kick = sit * Math.sin(p.phase * 0.5 + s) * 2;
    oval(ctx, s * 7 + p.turn * 3 + kick, -3.5 - up + drop, 6.4, 4.6, '#d9708f', INK, 2);
  }
  const hem = 20 + sit * 4;
  const hy = -9 + sit * 8;
  const d = new Path2D();
  d.moveTo(-8, -43);
  d.bezierCurveTo(-14, -40, -15 - sit * 2, -24, -hem + swing, hy);
  d.quadraticCurveTo(-hem * 0.55 + swing, hy + 4.5, -hem * 0.3 + swing, hy + 1.5);
  d.quadraticCurveTo(swing, hy + 5.5, hem * 0.3 + swing, hy + 1.5);
  d.quadraticCurveTo(hem * 0.55 + swing, hy + 4.5, hem + swing, hy);
  d.bezierCurveTo(15 + sit * 2, -24, 14, -40, 8, -43);
  d.closePath();
  ctx.fillStyle = L.dress; ctx.fill(d);
  ctx.save(); ctx.clip(d);
  ctx.fillStyle = L.dressShade;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(6 - p.turn * 8, -44, 20, 52);
  ctx.globalAlpha = 1;
  line(ctx, [-24, hy - 3, swing, hy + 3, 24, hy - 3], 'rgba(255,255,255,.75)', 2.4);
  for (const [x, y] of [[-8, -18], [3, -23], [10, -15], [-3, -13]]) fillHeart(ctx, x + swing * 0.6, y, 4.6, 'rgba(255,255,255,.7)');
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke(d);
}

function hisBody(ctx, p, L, swing) {
  const sit = p.sit;
  for (const s of [-1, 1]) {
    const a = p.phase + (s > 0 ? Math.PI : 0);
    const up = Math.max(0, Math.sin(a)) * p.step * 6;
    const side = Math.cos(a) * p.step * 5 * p.turn;
    const x = s * (7 - Math.abs(p.turn) * 1.5) - side * 0.6;
    const drop = sit * 7;
    const kick = sit * Math.sin(p.phase * 0.5 + s * 2) * 2;
    ctx.beginPath();
    ctx.moveTo(s * 7, -20); ctx.lineTo(x + kick, -8 - up + drop);
    ctx.strokeStyle = INK; ctx.lineWidth = 13.5; ctx.stroke();
    ctx.strokeStyle = L.pants; ctx.lineWidth = 9.5; ctx.stroke();
    oval(ctx, x + p.turn * 2.5 + kick, -3.6 - up + drop, 7, 4.8, '#fffaf4', INK, 2);
    line(ctx, [x + p.turn * 2.5 + kick - 5, -2.2 - up + drop, x + p.turn * 2.5 + kick + 5, -2.2 - up + drop], '#e98aa4', 1.6);
  }
  ctx.save();
  ctx.transform(1, 0, swing * 0.015, 1, 0, 0);
  ink(ctx, SHIRT, L.shirt);
  ctx.save(); ctx.clip(SHIRT);
  ctx.globalAlpha = 0.5; ctx.fillStyle = L.shirtShade; ctx.fillRect(7 - p.turn * 8, -44, 20, 34); ctx.globalAlpha = 1;
  ctx.restore();
  if (!p.back) {
    const cx = p.turn * 5;
    line(ctx, [cx, -35, cx, -16], 'rgba(60,25,50,.35)', 1.4);
    for (const y of [-29, -23]) oval(ctx, cx, y, 1.2, 1.2, '#fff4e6');
    ctx.save(); ctx.translate(cx * 0.8, 0); ink(ctx, COLLAR, L.shirt, INK, 1.7); ctx.restore();
    fillHeart(ctx, cx + 7.500, -30, 5, '#ffd9df');
  }
  ctx.restore();
}

function face(ctx, p, who, L) {
  const her = who === 'her';
  const t = p.turn;
  const fx = t * 7.5;
  const look = clamp(p.look + t * 1.2, -2.2, 2.2);
  const lid = p.eyes === 'open' && p.blink > 0 ? 'closed' : p.eyes;
  const wl = 1 - Math.max(0, -t) * 0.34, wr = 1 - Math.max(0, t) * 0.34;
  const ex = (her ? 11.8 : 11.2) - Math.abs(t) * 1.6;
  const ey = her ? 4 : 2;
  ctx.save();
  ctx.translate(fx, 0);
  // blush
  const b = p.blush;
  if (b > 0.02) {
    ctx.globalAlpha = Math.min(0.85, 0.25 + b * 0.6);
    oval(ctx, -ex - 5, ey + 10, 5.6 * wl, 3.5, '#f4687f');
    oval(ctx, ex + 5, ey + 10, 5.6 * wr, 3.5, '#f4687f');
    ctx.globalAlpha = 1;
    if (b > 0.75) for (const s of [-1, 1]) for (const o of [-2, 1.5]) line(ctx, [s * (ex + 5) + o + 1, ey + 8.3, s * (ex + 5) + o - 0.8, ey + 11.7], '#d9506d', 1.2);
  }
  if (L.glasses) for (const [s, w] of [[-1, wl], [1, wr]]) oval(ctx, s * ex, ey + 0.6, 10.6 * w, 10.6, 'rgba(255,255,255,.22)');
  eye(ctx, -ex, ey, lid, wl, -1, look, her, L.iris);
  eye(ctx, ex, ey, lid, wr, 1, look, her, L.iris);
  // brows
  const brow = p.brow * 3; // above zero is worried, below is grumpy
  const by = her ? -9 : -8;
  ctx.lineCap = 'round';
  line(ctx, [-ex - 5 * wl, by + brow * 0.6, -ex, by - 2.4, -ex + 5 * wl, by - 0.4 - brow], her ? '#5d3a35' : L.hair, her ? 1.7 : 3.3);
  line(ctx, [ex - 5 * wr, by - 0.4 - brow, ex, by - 2.4, ex + 5 * wr, by + brow * 0.6], her ? '#5d3a35' : L.hair, her ? 1.7 : 3.3);
  if (L.glasses) {
    for (const [s, w] of [[-1, wl], [1, wr]]) {
      oval(ctx, s * ex, ey + 0.6, 10.6 * w, 10.6, null, L.glasses, 1.9);
      line(ctx, [s * ex - 6 * w, ey - 4.5, s * ex - 3 * w, ey - 7.5], 'rgba(255,255,255,.75)', 1.6);
    }
    line(ctx, [-ex + 10.6 * wl, ey, 0, ey - 2, ex - 10.6 * wr, ey], L.glasses, 1.9);
  }
  oval(ctx, t * 1.5, her ? 11 : 7.4, 1.5, 1, 'rgba(150,75,60,.55)');
  if (L.moustache) {
    ctx.beginPath();
    ctx.moveTo(t, 10);
    ctx.bezierCurveTo(3, 8.6, 7, 9.6, 8.6, 13.2); ctx.bezierCurveTo(5, 13.6, 2, 13.6, t, 12.2);
    ctx.bezierCurveTo(-2, 13.6, -5, 13.6, -8.6, 13.2); ctx.bezierCurveTo(-7, 9.6, -3, 8.6, t, 10);
    ctx.fillStyle = L.hair; ctx.fill();
    ctx.translate(t + p.peck * 12, 0);
    mouth(ctx, 15.4, p.mouth);
  } else {
    ctx.translate(t + p.peck * 12, 0);
    mouth(ctx, 15.5, p.mouth);
  }
  ctx.restore();
}

function herHead(ctx, p, L) {
  if (p.back) {
    ink(ctx, SCARF_BACK, L.scarf);
    ctx.save(); ctx.clip(SCARF_BACK);
    line(ctx, [-20, -20, 2, 12, 14, 40], L.scarfShade, 2);
    line(ctx, [6, -30, 14, 0, 6, 38], L.scarfShade, 1.8);
    ctx.restore();
    return;
  }
  const t = p.turn;
  ink(ctx, SCARF, L.scarf);
  ctx.save(); ctx.clip(SCARF);
  ctx.globalAlpha = 0.55;
  oval(ctx, -t * 24 + 22, 6, 13, 34, L.scarfShade);
  ctx.globalAlpha = 1;
  line(ctx, [-25, -16, -8, -30.500, 16, -27], 'rgba(255,255,255,.6)', 3);
  line(ctx, [-29, -2, -29, 18, -8, 29], L.scarfShade, 1.8);
  line(ctx, [-24, 14, -14, 27, 14, 27], L.scarfShade, 1.8);
  line(ctx, [29, 0, 26, 20, 4, 30], L.scarfShade, 1.8);
  ctx.restore();
  const ox = t * 6, rx = 25 - Math.abs(t) * 1.4;
  oval(ctx, ox, 3.6, rx + 1.4, 22.4, L.scarfShade, INK, 1.8);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(ox, 4.6, rx, 21.6, 0, 0, TAU); ctx.fillStyle = L.skin; ctx.fill(); ctx.clip();
  // under-scarf, then a soft shadow where the fabric meets the face
  oval(ctx, ox, -26.5, rx + 4, 14.4, L.scarfShade);
  oval(ctx, ox, -28.5, rx + 4, 14, '#fff1f2');
  ctx.restore();
  face(ctx, p, 'her', L);
  // the little flower pin
  const px = -t * 9 - 24, py = -13;
  for (let i = 0; i < 5; i++) oval(ctx, px + Math.cos(i * TAU / 5) * 4.2, py + Math.sin(i * TAU / 5) * 4.2, 3.6, 3.6, '#fffaf5', 'rgba(90,49,69,.55)', 1);
  oval(ctx, px, py, 2.6, 2.6, '#f7c667');
}

function hisHead(ctx, p, L) {
  const t = p.turn;
  if (p.back) {
    for (const s of [-1, 1]) oval(ctx, s * 28, 4, 5, 6, L.skin, INK, 2);
    ink(ctx, FACE, L.skin);
    ink(ctx, HAIR_BACK, L.hair);
    line(ctx, [-16, -30, -6, -38, 4, -30], 'rgba(255,214,220,.25)', 2.6);
    line(ctx, [-10, 4, 0, 9, 11, 4], 'rgba(255,214,220,.18)', 2.4);
    return;
  }
  for (const s of [-1, 1]) {
    if (t * s > 0.35) continue; // the far ear hides behind the face
    const x = s * 27.5 - t * 5 * (t * s < 0 ? 1 : 0);
    oval(ctx, x, 4, 5.2, 6.4, L.skin, INK, 2);
    oval(ctx, x, 4.6, 2.4, 3.4, 'rgba(170,90,70,.4)');
  }
  ink(ctx, FACE, L.skin);
  ctx.globalAlpha = 0.42; ctx.fillStyle = L.hair; ctx.fill(FADE); ctx.globalAlpha = 1;
  face(ctx, p, 'him', L);
  ctx.save();
  ctx.transform(1, 0, -t * 0.07, 1, t * 1.5, 0);
  ink(ctx, HAIR, L.hair);
  line(ctx, [-18, -33, -8, -43, 1, -36], 'rgba(255,214,220,.34)', 2.6);
  line(ctx, [8, -40, 21, -42, 26, -29], 'rgba(255,214,220,.34)', 2.6);
  line(ctx, [-13, -22, -5, -31, 3, -25], 'rgba(255,214,220,.2)', 2);
  line(ctx, [12, -20, 18, -26, 20, -33], 'rgba(255,214,220,.2)', 2);
  ctx.restore();
}

export function drawArm(ctx, who, p, side) {
  const L = looks[who];
  const l = side < 0;
  const w = who === 'her' ? 11 : 12;
  arm(ctx, side, side * w * (1 - Math.abs(p.turn) * 0.25) , -37, l ? p.lx : p.rx, l ? p.ly : p.ry, who === 'her' ? L.dress : L.shirt, L.skin);
}

// Draws with the feet at 0,0. `part` is 'all', 'body' or 'arms', so hugs can lay one person's arms over the other.
export function drawChibi(ctx, who, p, part = 'all') {
  const skipArms = part === 'body';
  const L = looks[who];
  const her = who === 'her';
  const walk = Math.abs(Math.sin(p.phase)) * p.step * 3;
  const swing = Math.sin(p.phase) * p.step * 2.2 + p.lean * 8;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.translate(0, -p.lift);
  ctx.rotate(p.lean);
  const k = her ? 1 : 1.06;
  ctx.scale(k * (1 + p.squash * 0.5), k * (1 - p.squash));
  ctx.translate(0, p.bob);

  if (part === 'arms') {
    drawArm(ctx, who, p, -1); drawArm(ctx, who, p, 1);
    ctx.restore();
    return;
  }
  if (p.back && !skipArms) { drawArm(ctx, who, p, -1); drawArm(ctx, who, p, 1); }
  (her ? herBody : hisBody)(ctx, p, L, swing);
  ctx.save();
  ctx.translate(0, -walk);
  const high = (y) => y < -44 || p.over;
  if (!p.back && !skipArms) {
    if (!high(p.ly)) drawArm(ctx, who, p, -1);
    if (!high(p.ry)) drawArm(ctx, who, p, 1);
  }
  if (her) {
    // scarf drape over the shoulders
    ctx.beginPath();
    ctx.moveTo(-18, -39); ctx.quadraticCurveTo(-17, -29, -6 + p.turn * 4, -26 + (p.back ? 3 : 0));
    ctx.quadraticCurveTo(5 + p.turn * 3, -20, 9, -29); ctx.quadraticCurveTo(17, -31, 18, -39);
    ctx.quadraticCurveTo(0, -50, -18, -39); ctx.closePath();
    ctx.fillStyle = L.scarf; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    if (!p.back) { line(ctx, [-12, -36, -2, -29, 12, -36], L.scarfShade, 2); line(ctx, [-4, -30, 3, -27, 7, -30], L.scarfShade, 1.6); }
  }
  ctx.save();
  ctx.translate(p.headX + p.turn * 1.5, -64 + p.headY - walk * 0.4);
  ctx.rotate(p.tilt);
  (her ? herHead : hisHead)(ctx, p, L);
  ctx.restore();
  if (!p.back && !skipArms) {
    if (high(p.ly)) drawArm(ctx, who, p, -1);
    if (high(p.ry)) drawArm(ctx, who, p, 1);
  }
  ctx.restore();
  ctx.restore();
}
