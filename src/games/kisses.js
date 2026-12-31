import { Actor } from '../world/actor.js';
import { Fx, paintParticles } from '../world/fx.js';
import { canvas, glow, oval, vgrad } from '../art/draw.js';
import { bush } from '../art/scenery.js';
import { pick, rand } from '../core/util.js';
import { gameCanvas } from '../ui/stage.js';

const GOAL = 12;

export default function ({ body, sound, progress, done, dialog }) {
  const art = paintParticles(), fx = new Fx(60);
  const her = new Actor('her'), him = new Actor('him');
  const kisses = []; let got = 0, next = 0.2, over = false, bg, cheer = 0;
  progress(0, GOAL);
  const take = (k) => { kisses.splice(kisses.indexOf(k), 1); got++; cheer = 0.9; progress(got, GOAL); sound.sfx('kiss'); fx.burst('hearts', k.x, k.y, 8, { speed: 130, size: 17 }); if (got >= GOAL) { over = true; setTimeout(done, 1200); } };
  const g = gameCanvas(body, {
    resize(s) {
      bg = canvas(s.W, s.H); const c = bg.getContext('2d');
      c.fillStyle = vgrad(c, 0, s.H, '#6d5aa8', '#c384b8', '#ffc3b6'); c.fillRect(0, 0, s.W, s.H);
      for (let i = 0; i < 50; i++) oval(c, rand(s.W), rand(s.H * 0.6), 1.2, 1.2, 'rgba(255,255,255,.85)');
      glow(c, s.W * 0.78, s.H * 0.14, 110, '255,246,222', 0.85); oval(c, s.W * 0.78, s.H * 0.14, 28, 28, '#fff6de');
      oval(c, s.W / 2, s.H + 34, s.W * 0.85, 92, '#8fbf9b'); for (let i = 0; i * 74 < s.W + 74; i++) bush(c, i * 74, s.H + 10, 104, 58, i + 21, 6);
    },
    down(x, y) { if (over) return; let best = null, bd = 48; for (const k of kisses) { const d = Math.hypot(k.x - x, k.y - y); if (d < bd) { bd = d; best = k; } } if (best) take(best); },
    update(dt, s) {
      const { ctx, W, H, t } = s;
      ctx.drawImage(bg, 0, 0, W, H);
      her.x = W / 2 + 36; him.x = W / 2 - 36; her.y = him.y = H - 30; cheer = Math.max(0, cheer - dt);
      if (over) { her.play('melt', -1); him.play('celebrate', 1); } else if (cheer) { her.play('laugh', -1); him.play('heartEyes', 1); } else { her.play('lookAt', -1); him.play('kissReady', 1); }
      for (const a of [him, her]) { a.update(dt, 0); a.drawShadow(ctx); a.draw(ctx); }
      if (!over && (next -= dt) < 0 && kisses.length < 9) { next = rand(0.35, 0.7); kisses.push({ x: rand(44, W - 44), y: H - 120, v: rand(46, 82), k: rand(9), s: rand(44, 58), tone: pick(['255,220,230', '232,214,255', '255,236,204']) }); }
      for (let i = kisses.length - 1; i >= 0; i--) {
        const k = kisses[i]; k.y -= k.v * dt; k.x += Math.sin(t * 1.7 + k.k) * 24 * dt;
        if (k.y < -40) { kisses.splice(i, 1); continue; }
        const r = k.s * 0.72, wob = Math.sin(t * 4 + k.k) * 1.6;
        oval(ctx, k.x, k.y, r + wob, r - wob, `rgba(${k.tone},.34)`, 'rgba(255,255,255,.75)', 1.8); oval(ctx, k.x - r * 0.4, k.y - r * 0.46, r * 0.2, r * 0.12, 'rgba(255,255,255,.85)');
        ctx.drawImage(art.kiss, k.x - k.s / 2, k.y - k.s / 2, k.s, k.s);
      }
      fx.update(dt); fx.draw(ctx);
    },
  });
  const key = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !(e.target instanceof HTMLButtonElement) && !over && kisses.length) { e.preventDefault(); take(kisses[0]); } };
  dialog.addEventListener('keydown', key);
  return () => { g.stop(); dialog.removeEventListener('keydown', key); };
}
