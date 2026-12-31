// The museum's floor plan. Coordinates: 0,0 is the top-left of the floor, the back wall is above it (negative y).
import { finale, text } from '../config.js';
import { seeded, TAU } from '../core/util.js';
import { INK, P, fillHeart, glow, heart, line, oval, rr, vgrad } from '../art/draw.js';
import { envelope } from '../art/cat.js';
import * as S from '../art/scenery.js';

// A prop is painted once: w = full width, h = height above its base. `solid` is [half width, depth].
const prop = (x, y, w, h, draw, solid, extra) => ({ x, y, w, h, draw, solid, ...extra });
const door = (side, at, to, label) => ({ side, at, to, label });

const hearts = (col, s = 9) => (ctx, x, y) => fillHeart(ctx, x, y, s, col);
const NIGHT = ['#5b4a8a', '#a07ab8', '#f0a9b8'];

function planks(ctx, w, h, a, b, seam, size = 34) {
  const r = seeded(9);
  for (let y = 0, j = 0; y < h + 46; y += size, j++) {
    ctx.fillStyle = j % 2 ? a : b; ctx.fillRect(0, y, w, size);
    line(ctx, [0, y, w, y], seam, 1.4);
    for (let x = r(0, 160); x < w; x += r(150, 260)) line(ctx, [x, y, x, y + size], seam, 1.4);
    for (let i = 0; i < 5; i++) { const x = r(w), l = r(20, 60); line(ctx, [x, y + size * r(0.3, 0.7), x + l, y + size * r(0.3, 0.7)], 'rgba(255,255,255,.18)', 1.6); }
  }
}
function diamonds(ctx, w, h, a, b, s = 58) {
  ctx.fillStyle = a; ctx.fillRect(0, 0, w, h + 46);
  ctx.fillStyle = b;
  for (let j = 0, y = 0; y < h + 90; y += s * 0.42, j++) for (let x = (j % 2) * s / 2; x < w + s; x += s) {
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.42); ctx.lineTo(x + s / 2, y); ctx.lineTo(x, y + s * 0.42); ctx.lineTo(x - s / 2, y); ctx.closePath();
    if (j % 2) ctx.fill();
  }
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,226,214,.4)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h + 46);
}

export function buildRooms(photos) {
  const rooms = {};

  /* ---------------- Entrance hall ---------------- */
  rooms.hall = {
    name: 'Entrance Hall', w: 1120, h: 600, wall: 226, start: { x: 560, y: 420 },
    doors: [door('n', 560, 'gallery', 'Memory Gallery'), door('w', 300, 'lounge', 'Cat Café'), door('e', 300, 'garden', 'Flower Garden')],
    paint(ctx, { w, h, wall }) {
      S.wallpaper(ctx, w, wall, '#fbdfdc', '#f8cdd1', hearts('rgba(255,255,255,.42)'));
      S.wainscot(ctx, w, 74, '#fff6ef', '#ecc8c4'); S.crown(ctx, w, wall);
      S.windowArch(ctx, 180, -62, 108, 132); S.windowArch(ctx, 940, -62, 108, 132);
      S.garland(ctx, (t) => [290 + t * 140, -198 + Math.sin(t * Math.PI) * 26], 11, 7, 5);
      S.garland(ctx, (t) => [690 + t * 140, -198 + Math.sin(t * Math.PI) * 26], 11, 7, 8);
      S.doorArch(ctx, 560, 112, 158);
      S.sign(ctx, 560, -188, text.museum, { size: 18, hang: 26 });
      diamonds(ctx, w, h, '#fff3ea', '#f9dcdc');
      S.dropLight(ctx, w);
      rr(ctx, 512, 0, 96, 250, 4, '#eb9fb1', '#fff3ea', 4);
      S.rug(ctx, 560, 330, 236, 116, '#f3b3c1', '#e48fa6');
      ctx.save(); ctx.translate(560, 328); ctx.scale(1, 0.62); fillHeart(ctx, 0, 0, 176, '#fbe0e2'); fillHeart(ctx, 0, 0, 138, '#f3b3c1'); ctx.restore();
      S.lightPool(ctx, 180, 0, 120, 90, 330); S.lightPool(ctx, 940, 0, 120, -90, 330);
      S.sideWalls(ctx, w, h, '#f3c3c8', '#fff3ea', { w: 300, e: 300 }); S.frontWall(ctx, w, h, '#f3c3c8', '#fff3ea');
    },
    props: [
      prop(462, 8, 60, 215, (c) => S.column(c, 178), [20, 12]), prop(658, 8, 60, 215, (c) => S.column(c, 178), [20, 12]),
      prop(408, 34, 80, 130, (c) => S.planter(c, 3, true), [22, 16]), prop(712, 34, 80, 130, (c) => S.planter(c, 8, true), [22, 16]),
      prop(180, 96, 150, 70, (c) => S.bench(c), [70, 26], { seat: true }),
      prop(1066, 118, 80, 90, (c) => S.planter(c, 21), [24, 16]), prop(56, 118, 80, 90, (c) => S.planter(c, 22), [24, 16]),
      prop(56, 548, 80, 90, (c) => S.planter(c, 23), [24, 16]), prop(1066, 548, 80, 90, (c) => S.planter(c, 24), [24, 16]),
      prop(866, 214, 70, 30, (c) => S.balloons(c), [14, 10], { balloons: true }),
    ],
    frames: [{ x: 360, y: -88, w: 92, h: 104, photo: 0 }, { x: 760, y: -88, w: 92, h: 104, photo: 1 }],
    cats: [
      { x: 330, y: 420, coat: 'cream', mood: 'happy', wave: true, q: 'q1' },
      { x: 800, y: 450, coat: 'rose', mood: 'blush', q: 'q8' },
      { x: 968, y: 100, coat: 'cream', mood: 'flowers', say: 'These flowers are for the prettiest visitor today. That is you!' },
    ],
  };

  /* ---------------- Memory gallery ---------------- */
  const wallSlots = [150, 330, 790, 970];
  const left = Math.max(0, photos.length - wallSlots.length);
  const rows = Math.max(1, Math.ceil(left / 4));
  const gh = 330 + rows * 300;
  const frames = wallSlots.map((x, i) => ({ x, y: -72, w: 142, h: 176, photo: i, lit: true }));
  const partitions = [];
  for (let r = 0; r < rows; r++) {
    const here = Math.min(4, Math.max(0, left - r * 4));
    const l = Math.ceil(here / 2), rgt = here - l;
    for (const [side, n, off] of [[-1, l, 0], [1, rgt, l]]) {
      const px = 560 + side * 316, py = 330 + r * 300;
      partitions.push(prop(px, py, 400, 236, (c) => S.partition(c, 372), [190, 16]));
      const count = Math.max(1, n);
      for (let k = 0; k < count; k++) frames.push({ x: px + (count === 2 ? (k ? 88 : -88) : 0), y: py - 34, w: count === 2 ? 148 : 176, h: 160, photo: n ? 4 + r * 4 + off + k : -1, base: py, secret: r === 0 && side === 1 && k === 0 });
    }
  }
  rooms.gallery = {
    name: 'Memory Gallery', w: 1120, h: gh, wall: 276,
    doors: [door('n', 560, 'secret', 'Our Secret Room'), door('s', 560, 'hall', 'Entrance Hall'), door('w', 160, 'letters', 'Love Letters'), door('e', 160, 'games', 'Game Parlour')],
    paint(ctx, { w, h, wall }) {
      S.wallpaper(ctx, w, wall, '#d897a9', '#c9849b', (c, x, y) => { oval(c, x, y, 5, 8, null, 'rgba(255,235,235,.17)', 1.6); fillHeart(c, x, y, 6, 'rgba(255,235,235,.2)'); });
      S.wainscot(ctx, w, 52, '#fff1ea', '#e2b3b1'); S.crown(ctx, w, wall, '#fff6ef', '#d99aa7');
      for (const x of wallSlots) { rr(ctx, x - 24, -wall + 30, 48, 8, 4, P.gold, INK, 1.6); const g = ctx.createLinearGradient(0, -wall + 38, 0, -40); g.addColorStop(0, 'rgba(255,238,196,.75)'); g.addColorStop(1, 'rgba(255,238,196,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20, -wall + 38); ctx.lineTo(x + 20, -wall + 38); ctx.lineTo(x + 106, -46); ctx.lineTo(x - 106, -46); ctx.fill(); }
      S.doorArch(ctx, 560, 124, 178, ['#ffd9a8', '#e8718f'], 9);
      fillHeart(ctx, 560, -206, 40, INK); fillHeart(ctx, 560, -206, 35, P.gold); oval(ctx, 560, -208, 4, 4, INK); rr(ctx, 558, -208, 4, 11, 1, INK);
      planks(ctx, w, h, '#ecc9a8', '#e7c09d', 'rgba(150,95,75,.32)');
      S.dropLight(ctx, w, 0.22);
      rr(ctx, 502, -2, 116, h + 60, 4, '#d9708f', '#f7d9a4', 4);
      for (let y = 40; y < h; y += 64) fillHeart(ctx, 560, y, 24, 'rgba(255,235,235,.4)');
      for (const x of wallSlots) { const g = ctx.createRadialGradient(x, 30, 0, x, 30, 120); g.addColorStop(0, 'rgba(255,244,212,.55)'); g.addColorStop(1, 'rgba(255,244,212,0)'); ctx.save(); ctx.translate(0, 16); ctx.scale(1, 0.55); ctx.fillStyle = g; ctx.fillRect(x - 120, -30, 240, 200); ctx.restore(); }
      S.sideWalls(ctx, w, h, '#b9748d', '#fff1ea', { w: 160, e: 160 }); S.frontWall(ctx, w, h, '#b9748d', '#fff1ea', 560);
    },
    props: [
      ...partitions,
      prop(240, 26, 190, 50, (c) => S.rope(c, 170)), prop(880, 26, 190, 50, (c) => S.rope(c, 170)),
      prop(250, 440, 150, 70, (c) => S.bench(c, '#cdb8ea'), [70, 24], { seat: true }),
      prop(1052, gh - 40, 80, 90, (c) => S.planter(c, 31), [24, 16]), prop(68, gh - 40, 80, 90, (c) => S.planter(c, 32), [24, 16]),
    ],
    frames,
    cats: [
      { x: 420, y: gh - 86, coat: 'peach', mood: 'shy', q: 'q9' },
      { x: 716, y: gh - 100, pair: ['cream', 'cocoa'], mood: 'kiss', q: 'q5' },
      { x: 924, y: 452, coat: 'peach', mood: 'sleep' },
    ],
  };

  /* ---------------- Flower garden ---------------- */
  rooms.garden = {
    name: 'Flower Garden', w: 1240, h: 640, wall: 250, outdoor: true,
    doors: [door('w', 330, 'hall', 'Entrance Hall'), door('n', 900, 'games', 'Game Parlour')],
    paint(ctx, { w, h, wall }) {
      ctx.fillStyle = vgrad(ctx, -wall, 0, '#b8a5e3', '#e9b4d3', '#ffc9bf', '#ffe6bf'); ctx.fillRect(0, -wall, w, wall);
      glow(ctx, 360, -70, 260, '255,244,206', 0.95); oval(ctx, 360, -74, 38, 38, '#fff3cf');
      const r = seeded(12);
      for (let i = 0; i < 9; i++) { const x = r(w), y = -r(150, 236), s = r(0.7, 1.5); for (const [dx, dy, k] of [[-20, 4, 14], [0, -3, 19], [20, 3, 15], [38, 7, 10]]) oval(ctx, x + dx * s, y + dy * s, k * s, k * 0.62 * s, `rgba(255,255,255,${r(0.4, 0.62)})`); }
      for (const [c, y, a] of [['#c3a9db', -72, 34], ['#a99bcf', -50, 26], ['#9dbfae', -34, 18]]) { ctx.beginPath(); ctx.moveTo(0, 0); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, y - Math.sin(x * 0.007 + a) * a - Math.sin(x * 0.017 + a) * a * 0.4); ctx.lineTo(w, 0); ctx.fillStyle = c; ctx.fill(); }
      for (let x = -10; x < w + 40; x += 52) if (Math.abs(x - 900) > 78) S.bush(ctx, x, 12, 84, 74, x + 60, 5, [P.pink, '#fff', P.rose]);
      ctx.fillStyle = vgrad(ctx, 0, h, '#bfe0b8', '#a5d0a6'); ctx.fillRect(0, 0, w, h + 46);
      for (let i = 0; i < 340; i++) { const x = r(w), y = r(8, h + 30), s = r(3, 7); line(ctx, [x, y, x - 2, y - s], r() > 0.5 ? 'rgba(98,152,112,.5)' : 'rgba(236,250,222,.6)', 1.5); }
      for (let i = 0; i < 46; i++) S.flower(ctx, r(30, w - 30), r(30, h - 20), r(2.6, 4), r() > 0.5 ? '#fff' : '#ffd9e2');
      const stone = (x, y, a, b) => { oval(ctx, x, y + 2, a, b, 'rgba(90,110,90,.25)'); oval(ctx, x, y, a, b, '#f6e6dc'); oval(ctx, x - a * 0.2, y - b * 0.25, a * 0.6, b * 0.4, 'rgba(255,255,255,.5)'); };
      for (let x = 20; x < 1150; x += 47) stone(x, 332 + Math.sin(x * 0.012) * 34, r(20, 26), r(12, 15));
      for (let y = 6; y < 330; y += 33) stone(900 + Math.sin(y * 0.03) * 16, y, r(20, 26), r(11, 14));
      // heart pond
      ctx.save(); ctx.translate(560, 194); ctx.scale(1, 0.56);
      fillHeart(ctx, 0, 4, 262, '#8fb39a'); fillHeart(ctx, 0, 0, 252, '#fff3ea'); fillHeart(ctx, 0, 0, 222, '#9fcbe6'); fillHeart(ctx, 0, 0, 168, '#b9def0'); ctx.restore();
      S.doorArch(ctx, 900, 118, 156, ['#ffe9c4', '#f7b9c0'], 14, true);
      S.sideWalls(ctx, w, h, '#86b391', '#d8efd4', { w: 330 }); S.frontWall(ctx, w, h, '#86b391', '#d8efd4');
    },
    props: [
      prop(1078, 150, 190, 230, (c) => S.tree(c), [20, 14]), prop(1078, 206, 150, 70, (c) => S.bench(c, '#f3b7c3'), [70, 22], { seat: true }),
      prop(200, 112, 200, 70, (c) => S.flowerBed(c, 190, 3, [P.rose, P.pink, '#fff']), [98, 20], { flowers: true }),
      prop(270, 520, 200, 70, (c) => S.flowerBed(c, 190, 5, [P.lavender, '#b99ae0', '#fff']), [98, 20], { flowers: true }),
      prop(640, 560, 200, 70, (c) => S.flowerBed(c, 190, 8, ['#fbd08a', '#f7a48f', P.pink]), [98, 20], { flowers: true }),
      prop(1010, 520, 200, 70, (c) => S.flowerBed(c, 190, 13, [P.rose, '#fff', P.lavender]), [98, 20], { flowers: true }),
      prop(780, 120, 50, 140, (c) => S.lantern(c), [10, 8], { lamp: [0, -106] }), prop(420, 470, 50, 140, (c) => S.lantern(c), [10, 8], { lamp: [0, -106] }),
      prop(816, 470, 70, 30, (c) => S.balloons(c), [14, 10], { balloons: true }),
    ],
    solids: [[470, 150, 180, 62], [510, 212, 100, 34]],
    cats: [
      { x: 392, y: 262, pair: ['rose', 'grey'], mood: 'hug', q: 'q10' },
      { x: 742, y: 266, coat: 'peach', mood: 'laugh', q: 'q4' },
      { x: 128, y: 224, coat: 'cocoa', mood: 'dance', say: 'I dance because Nilu is here!' },
    ],
    live: ['swans'], ambient: 'garden',
  };

  /* ---------------- Love letter room ---------------- */
  rooms.letters = {
    name: 'Love Letter Room', w: 980, h: 580, wall: 236,
    doors: [door('e', 320, 'gallery', 'Memory Gallery'), door('s', 300, 'lounge', 'Cat Café')],
    paint(ctx, { w, h, wall }) {
      S.wallpaper(ctx, w, wall, '#d9c8ee', '#cbb5e4', (c, x, y) => { oval(c, x, y, 2.2, 2.2, 'rgba(255,255,255,.7)'); fillHeart(c, x + 22, y + 12, 6, 'rgba(255,255,255,.28)'); });
      S.wainscot(ctx, w, 56, '#f6effc', '#cdb6e2'); S.crown(ctx, w, wall, '#fbf6ff', '#c4a9de');
      S.bookcase(ctx, 34, 150, 206, 3); S.bookcase(ctx, 796, 150, 206, 8);
      S.windowArch(ctx, 490, -58, 120, 142, NIGHT, true);
      for (const [x0, x1, seed] of [[200, 408, 2], [574, 780, 6]]) {
        line(ctx, [x0, -196, (x0 + x1) / 2, -158, x1, -196], '#8c6a92', 2);
        const r = seeded(seed);
        for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, x = x0 + t * (x1 - x0), y = -196 + Math.sin(t * Math.PI) * 19; ctx.save(); ctx.translate(x, y + 16); ctx.rotate(r(-0.12, 0.12)); envelope(ctx, 0, 0, 30, [P.rose, '#b48ad6', P.gold][i % 3]); rr(ctx, -2, -17, 4, 11, 1.5, P.wood); ctx.restore(); }
      }
      planks(ctx, w, h, '#d9b79f', '#d2ad95', 'rgba(120,70,70,.35)', 38); S.dropLight(ctx, w, 0.24);
      S.rug(ctx, 490, 350, 230, 112, '#cbb2e6', '#a98bd0');
      ctx.save(); ctx.translate(490, 350); ctx.scale(1, 0.62); envelope(ctx, 0, 0, 170, '#e98aa4'); ctx.restore();
      S.lightPool(ctx, 490, 0, 130, 10, 260, '214,205,255', 0.42);
      for (const x of [230, 750]) { ctx.save(); ctx.translate(x, 110); ctx.scale(1, 0.5); glow(ctx, 0, 0, 190, '255,226,168', 0.5); ctx.restore(); }
      S.sideWalls(ctx, w, h, '#b79ad6', '#f6effc', { e: 320 }); S.frontWall(ctx, w, h, '#b79ad6', '#f6effc', 300);
    },
    props: [
      prop(490, 92, 170, 110, (c) => S.desk(c), [80, 26], { desk: true, lamp: [-57, -90] }),
      prop(230, 70, 56, 132, (c) => S.lamp(c), [14, 10], { lamp: [0, -104] }), prop(750, 70, 56, 132, (c) => S.lamp(c), [14, 10], { lamp: [0, -104] }),
      prop(100, 180, 64, 106, (c) => S.mailbox(c), [24, 14], { mail: true }),
      prop(760, 470, 150, 70, (c) => S.bench(c, '#cdb8ea'), [70, 24], { seat: true }),
      prop(920, 200, 80, 90, (c) => S.planter(c, 41), [24, 16]),
    ],
    cats: [
      { x: 330, y: 212, coat: 'grey', mood: 'letter', q: 'q2' },
      { x: 660, y: 262, coat: 'calico', mood: 'angry', q: 'q7' },
      { x: 140, y: 480, coat: 'cream', mood: 'sleep' },
    ],
    ambient: 'dust',
  };

  /* ---------------- Cat café ---------------- */
  rooms.lounge = {
    name: 'Cat Café', w: 1000, h: 580, wall: 226,
    doors: [door('e', 320, 'hall', 'Entrance Hall'), door('n', 780, 'letters', 'Love Letters')],
    paint(ctx, { w, h, wall }) {
      S.wallpaper(ctx, w, wall, '#fff1e2', '#ffe7d4', (c, x, y) => { oval(c, x, y, 3.6, 3, 'rgba(240,170,170,.35)'); for (const [a, b] of [[-5, -4], [-1.7, -6], [1.7, -6], [5, -4]]) oval(c, x + a, y + b, 1.5, 1.8, 'rgba(240,170,170,.35)'); });
      S.wainscot(ctx, w, 66, '#e6d8f6', '#c5afe0'); S.crown(ctx, w, wall, '#fffaf3', '#eac7b4');
      S.windowArch(ctx, 160, -58, 116, 134);
      for (const [x, y] of [[330, -150], [330, -98], [540, -150]]) { rr(ctx, x - 58, y, 116, 9, 4, P.wood, INK, 2); const r = seeded(x + y * -1); for (let i = 0; i < 4; i++) { const jx = x - 40 + i * 27; if (i % 2) S.flower(ctx, jx, y - 24, 8, r() > 0.5 ? P.pink : P.lavender); if (i % 2) line(ctx, [jx, y - 14, jx, y - 20], P.leafDark, 2); rr(ctx, jx - 9, y - 16, 18, 16, 5, [P.pink, '#fff', P.lavender, '#f7dca3'][i], INK, 1.8); if (!(i % 2)) { ctx.beginPath(); ctx.arc(jx + 10, y - 8, 4, -1.4, 1.4); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); fillHeart(ctx, jx, y - 8, 8, P.rose); } } }
      S.sign(ctx, 540, -90, 'Free cuddles, all day', { size: 14, hang: 14 });
      S.doorArch(ctx, 780, 108, 150, undefined, 6);
      planks(ctx, w, h, '#f7dcc4', '#f3d3b8', 'rgba(170,110,90,.28)', 40); S.dropLight(ctx, w);
      S.rug(ctx, 430, 350, 214, 108, '#dccbf2', '#b99ae0');
      ctx.save(); ctx.translate(430, 356); ctx.scale(1, 0.66); oval(ctx, 0, 20, 58, 48, '#fbeef6'); for (const [a, b] of [[-78, -30], [-30, -72], [30, -72], [78, -30]]) oval(ctx, a, b, 21, 27, '#fbeef6'); ctx.restore();
      S.lightPool(ctx, 160, 0, 126, 80, 300);
      S.sideWalls(ctx, w, h, '#ecc9b0', '#fffaf3', { e: 320 }); S.frontWall(ctx, w, h, '#ecc9b0', '#fffaf3');
    },
    props: [
      prop(400, 64, 190, 84, (c) => S.sofa(c), [90, 24], { seat: true }),
      prop(120, 150, 100, 140, (c) => S.catTree(c), [42, 14]),
      prop(610, 60, 56, 132, (c) => S.lamp(c), [14, 10], { lamp: [0, -104] }),
      prop(942, 120, 80, 90, (c) => S.planter(c, 51), [24, 16]), prop(60, 540, 80, 90, (c) => S.planter(c, 52), [24, 16]),
      prop(660, 500, 124, 30, (c) => { oval(c, 0, -4, 54, 14, '#fff6ee', INK, 2.2); oval(c, 0, -6, 44, 9, '#f6b9c8', 'rgba(90,49,69,.4)', 1.4); for (let i = -2; i <= 2; i++) fillHeart(c, i * 15, -9 - (i % 2 ? 0 : 3), 13, i % 2 ? P.rose : P.deep); }, [52, 12]),
    ],
    cats: [
      { x: 736, y: 474, coat: 'calico', mood: 'yum', game: 'feed' },
      { x: 236, y: 300, coat: 'grey', mood: 'cry', q: 'q3' },
      { x: 612, y: 280, coat: 'peach', mood: 'laugh', q: 'q6' },
      { x: 104, y: 24, z: 150, coat: 'cream', mood: 'happy', perch: true, dx: 0, dy: 0, say: 'From up here, Nilu still looks the cutest.' },
      { x: 300, y: 500, coat: 'cocoa', mood: 'sleep' },
      { x: 864, y: 200, coat: 'rose', mood: 'shy', say: 'Y-you smell like flowers...' },
    ],
  };

  /* ---------------- Game parlour ---------------- */
  rooms.games = {
    name: 'Game Parlour', w: 1000, h: 600, wall: 226,
    doors: [door('w', 330, 'gallery', 'Memory Gallery'), door('s', 700, 'garden', 'Flower Garden')],
    paint(ctx, { w, h, wall }) {
      ctx.fillStyle = '#fff2ea'; ctx.fillRect(0, -wall, w, wall); ctx.fillStyle = '#fbd3d8'; for (let x = 0; x < w; x += 56) ctx.fillRect(x, -wall, 28, wall);
      S.wainscot(ctx, w, 44, '#fff8f2', '#f0b9c4'); S.crown(ctx, w, wall, '#fffaf4', '#f0b9c4');
      for (let k = 0; k < 4; k++) { const x0 = k * 250, r = seeded(k + 3); line(ctx, [x0, -186, x0 + 125, -136, x0 + 250, -186], '#b07a92', 2); for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8, x = x0 + t * 250, y = -186 + Math.sin(t * Math.PI) * 25; ctx.beginPath(); ctx.moveTo(x - 12, y - 1); ctx.lineTo(x + 12, y - 1); ctx.lineTo(x, y + 22); ctx.closePath(); ctx.fillStyle = [P.rose, P.lavender, '#f7dca3', '#fff', P.pink][(r() * 5) | 0]; ctx.fill(); ctx.strokeStyle = 'rgba(90,49,69,.45)'; ctx.lineWidth = 1.4; ctx.stroke(); } }
      ctx.fillStyle = '#d8c6ef'; ctx.fillRect(0, 0, w, h + 46);
      const r = seeded(5); for (let j = 0, y = 26; y < h + 40; y += 46, j++) for (let x = (j % 2) * 34 + 20; x < w; x += 68) { if ((x + j) % 3 < 1) S.flower(ctx, x, y, 6, 'rgba(255,255,255,.6)', 'rgba(247,196,120,.8)'); else fillHeart(ctx, x, y, r(11, 16), (j + x) % 2 ? 'rgba(255,255,255,.4)' : 'rgba(240,160,184,.5)'); }
      S.dropLight(ctx, w);
      S.sideWalls(ctx, w, h, '#f3b9c4', '#fff8f2', { w: 330 }); S.frontWall(ctx, w, h, '#f3b9c4', '#fff8f2', 700);
    },
    props: [
      prop(140, 96, 176, 172, (c) => S.stall(c, '#f6a9bb', P.rose, (x) => { for (const [a, b, s] of [[-30, -28, 17], [0, -22, 24], [32, -30, 15]]) fillHeart(x, a, b, s, '#fff'); }), [70, 28], { game: 'catch' }),
      prop(370, 96, 176, 172, (c) => S.stall(c, '#c5aee6', P.lavender, (x) => { for (const [a, k] of [[-28, 0], [0, 1], [28, 0]]) { rr(x, a - 11, -40, 22, 29, 4, k ? '#fff' : '#f6b9c8', INK, 1.6); fillHeart(x, a, -25, 12, k ? P.rose : '#fff'); } }), [70, 28], { game: 'match' }),
      prop(620, 96, 176, 172, (c) => S.stall(c, '#f3cf94', P.gold, (x) => { rr(x, -36, -41, 72, 31, 5, '#fff8ee', INK, 1.8); fillHeart(x, 0, -26, 19, P.rose); for (const a of [-24, 24]) S.flower(x, a, -26, 6, P.pink); }), [70, 28], { game: 'scratch' }),
      prop(850, 96, 176, 172, (c) => S.stall(c, '#f2949f', '#e8718f', (x) => { for (const a of [-30, 0, 30]) { x.beginPath(); x.moveTo(a - 12, -26); x.quadraticCurveTo(a - 5, -36, a, -30); x.quadraticCurveTo(a + 5, -36, a + 12, -26); x.quadraticCurveTo(a, -13, a - 12, -26); x.fillStyle = '#fff'; x.fill(); line(x, [a - 11, -26, a, -23, a + 11, -26], '#e8718f', 1.8); } }), [70, 28], { game: 'kisses' }),
      prop(300, 470, 150, 70, (c) => S.bench(c, '#f7dca3'), [70, 24], { seat: true }),
      prop(938, 540, 80, 90, (c) => S.planter(c, 61), [24, 16]), prop(66, 548, 80, 90, (c) => S.planter(c, 62), [24, 16]),
      prop(500, 330, 70, 30, (c) => S.balloons(c), [14, 10], { balloons: true }),
    ],
    cats: [
      { x: 860, y: 330, coat: 'cocoa', mood: 'dance', say: 'Bet you a hundred kisses you will win!' },
      { x: 180, y: 300, coat: 'rose', mood: 'blush', say: 'Nanu practised all day and still lost to me.' },
    ],
  };

  /* ---------------- Secret anniversary room ---------------- */
  const spots = [[148, 0, 128], [288, 0, 116], [612, 0, 116], [752, 0, 128]];
  rooms.secret = {
    name: finale.room, w: 900, h: 560, wall: 270, night: true, start: { x: 450, y: 470 },
    doors: [door('s', 450, 'gallery', 'Memory Gallery')],
    paint(ctx, { w, h, wall }) {
      S.wallpaper(ctx, w, wall, '#54386f', '#8a4f7e', hearts('rgba(255,214,226,.13)', 10));
      ctx.save(); ctx.beginPath(); ctx.rect(0, -wall, w, wall); ctx.clip();
      glow(ctx, 450, -130, 330, '255,190,170', 0.6);
      // moonlit heart window
      fillHeart(ctx, 450, -138, 186, '#fff1e2'); fillHeart(ctx, 450, -138, 170, '#6d5aa8');
      ctx.save(); ctx.beginPath(); heart(ctx, 450, -138, 168); ctx.clip();
      ctx.fillStyle = vgrad(ctx, -220, -60, '#4b3c86', '#b57ab5', '#ffb9a8'); ctx.fillRect(340, -240, 220, 200);
      glow(ctx, 478, -160, 70, '255,246,222', 0.9); oval(ctx, 478, -160, 19, 19, '#fff6de');
      const r0 = seeded(4); for (let i = 0; i < 34; i++) oval(ctx, r0(360, 540), -r0(100, 225), 1.1, 1.1, '#fff'); ctx.restore();
      ctx.restore();
      // drapes
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 450 + s * (450 - i * 24); ctx.beginPath(); ctx.moveTo(x, -wall); ctx.quadraticCurveTo(x - s * 30, -120, x - s * 6, 2); ctx.lineTo(x + s * 30, 2); ctx.lineTo(x + s * 30, -wall); ctx.closePath(); ctx.fillStyle = i % 2 ? '#c8638a' : '#b4527a'; ctx.fill(); }
      for (let k = 0; k < 6; k++) { const x = k * 150; ctx.beginPath(); ctx.moveTo(x, -wall); ctx.quadraticCurveTo(x + 75, -wall + 74, x + 150, -wall); ctx.closePath(); ctx.fillStyle = k % 2 ? '#c8638a' : '#d4749a'; ctx.fill(); S.garland(ctx, (t) => [x + t * 150, -wall + 4 + Math.sin(t * Math.PI) * 36], 9, 6.500, k + 2); }
      ctx.fillStyle = vgrad(ctx, 0, h, '#7a4a7d', '#5d3b6c'); ctx.fillRect(0, 0, w, h + 46);
      for (let y = 20, j = 0; y < h + 40; y += 40, j++) for (let x = (j % 2) * 40; x < w; x += 80) { ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 38, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 38, y); ctx.closePath(); ctx.fillStyle = 'rgba(255,214,226,.07)'; ctx.fill(); }
      S.dropLight(ctx, w, 0.4);
      ctx.save(); ctx.translate(450, 270); ctx.scale(1, 0.55); glow(ctx, 0, 0, 420, '255,196,170', 0.62); ctx.restore();
      rr(ctx, 404, 300, 92, h - 250, 4, 'rgba(246,185,200,.55)', 'rgba(255,241,226,.6)', 3);
      S.stage(ctx, 450, 262, 190, 84);
      const r = seeded(77); for (let i = 0; i < 90; i++) { const a = r(TAU), d = r(60, 330); ctx.save(); ctx.translate(450 + Math.cos(a) * d, 290 + Math.sin(a) * d * 0.55); ctx.rotate(r(TAU)); oval(ctx, 0, 0, 5.500, 3.2, r() > 0.5 ? 'rgba(244,152,176,.85)' : 'rgba(255,214,222,.8)'); ctx.restore(); }
      S.frontWall(ctx, w, h, '#4a2f5c', '#f0bfd0', 450);
    },
    props: [
      prop(80, 180, 150, 110, (c) => { S.bush(c, 0, 0, 132, 92, 71, 20, [P.rose, P.pink, '#fff', '#f7a48f']); }, [58, 20]),
      prop(820, 180, 150, 110, (c) => { S.bush(c, 0, 0, 132, 92, 72, 20, [P.rose, P.pink, '#fff', P.lavender]); }, [58, 20]),
      prop(118, 450, 150, 110, (c) => { S.bush(c, 0, 0, 140, 88, 73, 22, [P.rose, '#fff', P.lavender]); }, [60, 20]),
      prop(782, 450, 150, 110, (c) => { S.bush(c, 0, 0, 140, 88, 74, 22, [P.pink, '#fff', P.rose]); }, [60, 20]),
      ...[[212, 262, 4], [688, 262, 5], [262, 92, 3], [638, 92, 6], [240, 400, 7], [660, 400, 8]].map(([x, y, s]) => prop(x, y, 60, 60, (c) => S.candles(c, 3, s), [20, 8], { lamp: [0, -36] })),
    ],
    frames: spots.slice(0, 4).map(([x, , w2], i) => ({ x, y: -74, w: w2 * 0.86, h: w2, photo: photos.length > i ? (i < 2 ? i : photos.length - 4 + i) : -1, gold: true })),
    cats: [
      { x: 330, y: 372, coat: 'cream', mood: 'flowers' }, { x: 570, y: 372, coat: 'grey', mood: 'blush' },
      { x: 180, y: 340, pair: ['rose', 'cream'], mood: 'hug' }, { x: 720, y: 340, pair: ['peach', 'cocoa'], mood: 'kiss' },
    ],
    finale: true, ambient: 'petals',
  };
  for (const [id, r] of Object.entries(rooms)) Object.assign(r, { id, frames: r.frames || [], live: r.live || [], solids: r.solids || [], start: r.start });
  return rooms;
}
