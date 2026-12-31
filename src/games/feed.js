import { drawCat } from '../art/cat.js';
import { Fx, paintParticles } from '../world/fx.js';
import { INK, canvas, oval, rr, vgrad } from '../art/draw.js';
import { rug } from '../art/scenery.js';
import { el, smooth } from '../core/util.js';
import { gameCanvas } from '../ui/stage.js';

const MOODS = ['cry', 'shy', 'happy', 'blush', 'laugh', 'dance'];
const WORDS = ['So... hungry... for love...', 'Oh! For me?', 'Yummy! More, please!', 'My tummy feels warm and fuzzy.', 'Hehehe! It tickles!', 'I am full of love!'];

export default function ({ body, sound, progress, done, dialog }) {
  const art = paintParticles(), fx = new Fx(60);
  let fed = 0, chew = 0, over = false, held = null, bg;
  const hearts = Array.from({ length: 5 }, (_, i) => ({ i, x: 0, y: 0, state: 'home' }));
  progress(0, 5);
  const words = el('p', { class: 'cat-says', 'aria-live': 'polite' }, WORDS[0]);
  const mouth = (s) => [s.W / 2, s.H * 0.5];
  const k = (s) => Math.min(3.6, s.H / 150, s.W / 90);
  const eat = (h) => {
    h.state = 'eaten'; fed++; chew = 0.8; progress(fed, 5); sound.sfx('yum'); words.textContent = WORDS[fed];
    const [mx, my] = mouth(g); fx.burst('hearts', mx, my - 10, 9 + fed * 2, { up: true, speed: 170, size: 20 });
    if (fed === 5) { over = true; sound.sfx('meow'); setTimeout(done, 1900); }
  };
  const send = (h) => { if (h && h.state !== 'eaten' && h.state !== 'fly') { h.state = 'fly'; h.t = 0; h.x0 = h.x; h.y0 = h.y; } };
  const g = gameCanvas(body, {
    resize(s) {
      bg = canvas(s.W, s.H); const c = bg.getContext('2d');
      c.fillStyle = vgrad(c, 0, s.H, '#fff1e4', '#fbd9db'); c.fillRect(0, 0, s.W, s.H);
      c.fillStyle = '#f1cfb4'; c.fillRect(0, s.H * 0.6, s.W, s.H); c.fillStyle = '#fff8f0'; c.fillRect(0, s.H * 0.6 - 9, s.W, 9);
      c.save(); c.translate(s.W / 2, s.H * 0.68); const z = Math.min(1.6, s.W / 420); c.scale(z, z); rug(c, 0, 0, 210, 62, '#dccbf2', '#b99ae0'); c.restore();
      const n = 5, gap = Math.min(76, (s.W - 40) / n), y = s.H - Math.max(44, s.H * 0.09);
      s.shelf = [s.W / 2 - gap * 2.5 - 6, y - 32, gap * 5 + 12, 64];
      hearts.forEach((h, i) => { h.hx = s.W / 2 + (i - 2) * gap; h.hy = y; if (h.state === 'home') { h.x = h.hx; h.y = h.hy; } });
    },
    down(px, py) { held = hearts.find((h) => (h.state === 'home' || h.state === 'back') && Math.hypot(h.x - px, h.y - py) < 40) || null; if (held) { held.state = 'held'; held.moved = 0; sound.sfx('pop'); } },
    move(px, py) { if (held) { held.moved += Math.hypot(px - held.x, py - held.y); held.x = px; held.y = py; } },
    up() { const h = held; held = null; if (!h) return; const [mx, my] = mouth(g); if (h.moved < 14 || Math.hypot(h.x - mx, h.y - my) < 110) send(h); else h.state = 'back'; },
    update(dt, s) {
      const { ctx, W, H, t } = s, [mx, my] = mouth(s), z = k(s);
      ctx.drawImage(bg, 0, 0, W, H);
      rr(ctx, ...s.shelf, 20, 'rgba(255,250,244,.92)', INK, 2.2);
      chew = Math.max(0, chew - dt);
      ctx.save(); ctx.translate(W / 2, my + 32 * z); oval(ctx, 0, 0, 25 * z, 6 * z, 'rgba(92,42,72,.16)'); const b = chew ? Math.abs(Math.sin(chew * 16)) * 0.05 : 0; ctx.scale(z * (1 + b), z * (1 - b)); drawCat(ctx, 'calico', chew && !over ? 'yum' : MOODS[fed], t); ctx.restore();
      if (over && Math.random() < 0.2) fx.rise('hearts', W / 2, my - 40, W * 0.3, 24);
      for (const h of hearts) {
        if (h.state === 'eaten') continue;
        if (h.state === 'fly') { h.t += dt * 2.3; const e = smooth(Math.min(1, h.t)); h.x = h.x0 + (mx - h.x0) * e; h.y = h.y0 + (my - h.y0) * e - Math.sin(e * Math.PI) * 60; if (h.t >= 1) { eat(h); continue; } }
        if (h.state === 'back') { h.x += (h.hx - h.x) * Math.min(1, dt * 10); h.y += (h.hy - h.y) * Math.min(1, dt * 10); if (Math.hypot(h.x - h.hx, h.y - h.hy) < 1) h.state = 'home'; }
        const size = h.state === 'held' ? 62 : 48 + Math.sin(t * 3 + h.i) * 2.5;
        ctx.drawImage(art.bigheart, h.x - size / 2, h.y - size / 2, size, size);
      }
      fx.update(dt); fx.draw(ctx);
    },
  });
  const key = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); send(hearts.find((h) => h.state === 'home')); } };
  dialog.addEventListener('keydown', key);
  body.append(words, el('button', { class: 'candy soft assist', type: 'button', onclick: () => send(hearts.find((h) => h.state === 'home')) }, 'Give a heart'));
  return () => { g.stop(); dialog.removeEventListener('keydown', key); };
}
