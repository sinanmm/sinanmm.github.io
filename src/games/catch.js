import { Actor } from '../world/actor.js';
import { Fx, paintParticles } from '../world/fx.js';
import { bush } from '../art/scenery.js';
import { INK, canvas, glow, line, oval, rr, vgrad } from '../art/draw.js';
import { clamp, damp, rand } from '../core/util.js';
import { easePose } from '../art/chibi.js';
import { gameCanvas } from '../ui/stage.js';

const GOAL = 10;

export default function ({ body, sound, progress, done, dialog }) {
  const art = paintParticles(), fx = new Fx(50);
  const her = new Actor('her'), him = new Actor('him');
  const hearts = [];
  let caught = 0, next = 0.6, want = null, x = 0, over = false, bg = null;
  const keys = { l: 0, r: 0 };
  progress(0, GOAL);
  const key = (v) => (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = v; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = v; else return; e.preventDefault(); want = null; };
  const kd = key(1), ku = key(0);
  dialog.addEventListener('keydown', kd); dialog.addEventListener('keyup', ku);

  const g = gameCanvas(body, {
    resize(s) {
      x ||= s.W / 2;
      bg = canvas(s.W, s.H); const c = bg.getContext('2d');
      c.fillStyle = vgrad(c, 0, s.H, '#c9b6ec', '#f6bcd0', '#ffe2c6'); c.fillRect(0, 0, s.W, s.H);
      glow(c, s.W * 0.5, s.H * 0.78, s.W * 0.7, '255,246,214', 0.8);
      for (let i = 0; i < 7; i++) { const cx = rand(s.W), cy = rand(s.H * 0.5); for (const [a, b, r] of [[-18, 4, 13], [0, -3, 18], [19, 4, 14]]) oval(c, cx + a, cy + b, r, r * 0.65, 'rgba(255,255,255,.4)'); }
      oval(c, s.W / 2, s.H + 30, s.W * 0.9, 96, '#b5dcb0');
      for (let i = 0; i * 70 < s.W + 70; i++) bush(c, i * 70, s.H + 8, 100, 56, i + 3, 5);
    },
    down: (px) => { want = px; }, move: (px, py, e) => { if (e.buttons || e.pointerType === 'mouse') want = px; },
    update(dt, s) {
      const { ctx, W, H, t } = s, ground = H - 26;
      const x0 = x;
      if (keys.l || keys.r) x += (keys.r - keys.l) * 420 * dt; else if (want !== null) x = damp(x, want, 13, dt);
      x = clamp(x, 34, W - 34);
      const v = (x - x0) / Math.max(dt, 0.001);
      ctx.drawImage(bg, 0, 0, W, H);

      // Nanu drifts along on a cloud, tossing his heart about
      him.x = W / 2 + Math.sin(t * 0.8) * (W * 0.32); him.y = 132 + Math.sin(t * 2) * 4;
      him.play(next < 0.25 ? 'blowOut' : 'celebrate', Math.cos(t * 0.8) > 0 ? 1 : -1); him.update(dt, 0); him.pose.lift = 0;
      ctx.save(); ctx.translate(him.x, him.y); ctx.scale(0.8, 0.8); ctx.translate(-him.x, -him.y); him.draw(ctx); ctx.restore();
      for (const [a, b, r] of [[-32, 2, 20], [-10, -4, 24], [14, -3, 25], [36, 3, 18]]) oval(ctx, him.x + a, him.y + b, r, r * 0.62, '#fff');
      if (!over && (next -= dt) < 0) { next = rand(0.62, 0.95); hearts.push({ x: him.x + rand(-20, 20), y: him.y - 10, vx: rand(-40, 40), k: rand(9), s: rand(34, 42), vy: rand(105, 150) + Math.min(40, H * 0.05) }); }

      const top = ground - 112;
      for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        h.y += h.vy * dt; h.x += (h.vx + Math.sin(t * 2.4 + h.k) * 46) * dt; h.x = clamp(h.x, 22, W - 22);
        ctx.drawImage(art.bigheart, h.x - h.s / 2, h.y - h.s / 2, h.s, h.s);
        if (!over && h.y > top - 16 && h.y < top + 40 && Math.abs(h.x - x) < 46) {
          hearts.splice(i, 1); caught++; progress(caught, GOAL); sound.sfx('catch'); fx.burst('hearts', x, top - 4, 7, { up: true, speed: 120, size: 15 });
          if (caught >= GOAL) { over = true; setTimeout(done, 900); }
        } else if (h.y > H + 30) hearts.splice(i, 1);
      }
      her.x = x; her.y = ground;
      her.update(dt, 0);
      easePose(her.pose, { lx: -25, ly: -82, rx: 25, ry: -82, turn: clamp(v / 320, -0.8, 0.8), lean: clamp(v / 4200, -0.09, 0.09), step: Math.min(1, Math.abs(v) / 200), eyes: over ? 'heart' : 'open', mouth: 'open', blush: 0.6 }, dt, 14);
      her.pose.phase += Math.abs(v) * dt * 0.06;
      her.drawShadow(ctx); her.draw(ctx);
      ctx.save(); ctx.translate(x + her.pose.lean * 90, top + 14); ctx.rotate(her.pose.lean); // basket
      for (let i = 0; i < Math.min(caught, 5); i++) ctx.drawImage(art.heart, -27 + i * 9, -20 - (i % 2) * 5, 20, 20);
      rr(ctx, -34, -9, 68, 24, [5, 5, 13, 13], '#e3b98c', INK, 2.2); for (let i = -2; i <= 2; i++) line(ctx, [i * 12, -6, i * 10, 12], 'rgba(120,70,50,.35)', 2); rr(ctx, -37, -14, 74, 9, 4, '#f6b9c8', INK, 2);
      ctx.restore();
      fx.update(dt); fx.draw(ctx);
    },
  });
  return () => { g.stop(); dialog.removeEventListener('keydown', kd); dialog.removeEventListener('keyup', ku); };
}
