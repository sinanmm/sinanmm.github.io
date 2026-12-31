// The few pieces of scenery that never stand still.
import { INK, canvas, glow, line, oval } from '../art/draw.js';

let halo;
export function lampGlow(ctx, x, y, t, r = 74) {
  if (!halo) { halo = canvas(128, 128); const c = halo.getContext('2d'); glow(c, 64, 64, 64, '255,220,150', 0.85); }
  ctx.globalAlpha = 0.62 + Math.sin(t * 5 + x) * 0.05 + Math.sin(t * 13 + x * 2) * 0.03;
  ctx.drawImage(halo, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}
export function flames(ctx, p, t) {
  for (let i = 0; i < 3; i++) { const x = p.x + (i - 1) * 15, k = 1 + Math.sin(t * 11 + i * 2 + p.x) * 0.14; oval(ctx, x, p.y - 42 + i * 4, 3 * k, 6.5 * k, '#ffcf6e'); oval(ctx, x, p.y - 40 + i * 4, 1.5, 3.4, '#fff8dc'); }
}
function swan(ctx, s) {
  ctx.save(); ctx.scale(s, 1);
  oval(ctx, -2, 3, 26, 6, 'rgba(90,130,170,.25)');
  ctx.beginPath(); ctx.moveTo(-27, -11); ctx.quadraticCurveTo(-24, 5, 0, 4); ctx.quadraticCurveTo(19, 3, 18, -8); ctx.bezierCurveTo(8, -16, -10, -19, -27, -11); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  const neck = () => { ctx.beginPath(); ctx.moveTo(13, -7); ctx.bezierCurveTo(2, -22, 6, -45, 20, -43); ctx.quadraticCurveTo(27, -42, 27, -34); };
  neck(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke(); neck(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(25, -36); ctx.lineTo(31, -29); ctx.lineTo(24.500, -29); ctx.closePath(); ctx.fillStyle = '#f2a05c'; ctx.fill();
  oval(ctx, 23.5, -38, 1.3, 1.5, INK);
  line(ctx, [-20, -9, -6, -4, 6, -8], 'rgba(90,49,69,.3)', 1.8);
  ctx.restore();
}
export const live = {
  swans(ctx, t) {
    for (let i = 0; i < 3; i++) { const k = (t * 0.32 + i / 3) % 1; ctx.beginPath(); ctx.ellipse(560, 186, 26 + k * 58, 7 + k * 17, 0, 0, 7); ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 2; ctx.stroke(); }
    const b = Math.sin(t * 1.5) * 1.4;
    for (const s of [1, -1]) { ctx.save(); ctx.translate(560 - s * 28, 188 + b * s); swan(ctx, s); ctx.restore(); }
  },
};
