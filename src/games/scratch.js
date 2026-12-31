import { scratchRewards } from '../config.js';
import { drawCat } from '../art/cat.js';
import { P, fillHeart, vgrad } from '../art/draw.js';
import { HAND, flower } from '../art/scenery.js';
import { el, reducedMotion, seeded, shuffle } from '../core/util.js';

const CATS = [['cream', 'happy'], ['rose', 'blush'], ['peach', 'laugh'], ['grey', 'letter'], ['cocoa', 'dance'], ['calico', 'shy'], ['cream', 'flowers']];
const COLS = 14, ROWS = 9;

export default function ({ body, sound, progress, done }) {
  const deck = shuffle(scratchRewards);
  let n = 0;
  const timers = [];
  progress(0, deck.length);
  const holder = el('div', { class: 'scratch' });
  const btn = el('button', { class: 'candy', type: 'button' }, 'Reveal');
  body.append(holder, el('div', { class: 'options n1' }, btn));

  function deal() {
    const cat = el('canvas', { width: 240, height: 200, 'aria-hidden': 'true' }), c = cat.getContext('2d');
    c.lineCap = c.lineJoin = 'round'; c.translate(112, 186); c.scale(2.4, 2.4); drawCat(c, ...CATS[n % CATS.length], 1.1, { wave: true });
    const prize = el('p', { class: 'prize', 'aria-hidden': 'true' }, deck[n]);
    const foil = el('canvas', { class: 'foil', 'aria-label': 'Scratch here' });
    const card = el('div', { class: 'ticket' }, el('div', { class: 'under' }, el('small', {}, `Love coupon no. ${n + 1}`), cat, prize), foil);
    holder.replaceChildren(card);
    const r = card.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = card.clientWidth, H = card.clientHeight;
    foil.width = W * k; foil.height = H * k;
    const x = foil.getContext('2d'); x.scale(k, k);
    x.fillStyle = vgrad(x, 0, H, '#d9b8ee', '#f3abc0'); x.fillRect(0, 0, W, H);
    const rnd = seeded(n + 4);
    for (let i = 0; i < 46; i++) { const a = rnd(W), b = rnd(H); i % 3 ? fillHeart(x, a, b, rnd(9, 20), 'rgba(255,255,255,.34)') : flower(x, a, b, rnd(4, 8), 'rgba(255,255,255,.5)', 'rgba(247,205,130,.8)'); }
    x.fillStyle = '#7a3d62'; x.font = `600 21px ${HAND}`; x.textAlign = 'center'; x.fillText('Scratch me!', W / 2, H / 2 + 7);
    fillHeart(x, W / 2, H / 2 - 36, 32, '#fff'); fillHeart(x, W / 2, H / 2 - 36, 22, P.rose);

    const hit = new Set();
    let last = null, open = false, noise = 0;
    const rub = (e) => {
      const b = foil.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = 46;
      x.beginPath(); x.moveTo(last ? last[0] : px, last ? last[1] : py); x.lineTo(px + 0.1, py); x.stroke();
      const steps = last ? Math.ceil(Math.hypot(px - last[0], py - last[1]) / 14) + 1 : 1;
      for (let i = 0; i <= steps; i++) { const ax = last ? last[0] + ((px - last[0]) * i) / steps : px, ay = last ? last[1] + ((py - last[1]) * i) / steps : py; for (const [dx, dy] of [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]]) { const cx = Math.floor(((ax + dx) / W) * COLS), cy = Math.floor(((ay + dy) / H) * ROWS); if (cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS) hit.add(cy * COLS + cx); } }
      last = [px, py];
      const now = performance.now(); if (now - noise > 60) { noise = now; sound.sfx('scratch'); }
      if (hit.size > COLS * ROWS * 0.5) reveal();
    };
    foil.addEventListener('pointerdown', (e) => { if (open) return; foil.setPointerCapture(e.pointerId); last = null; rub(e); });
    foil.addEventListener('pointermove', (e) => { if (last && !open) for (const c2 of e.getCoalescedEvents?.() ?? [e]) if (!open) rub(c2); });
    for (const t of ['pointerup', 'pointercancel']) foil.addEventListener(t, () => (last = null));
    function reveal() {
      if (open) return;
      open = true; n++; progress(n, deck.length);
      foil.classList.add('gone'); card.classList.add('open'); prize.removeAttribute('aria-hidden'); prize.setAttribute('role', 'status');
      sound.sfx('sparkle');
      btn.textContent = n === deck.length ? 'Collect them all ❤️' : 'Next card';
      btn.onclick = () => { if (n === deck.length) { btn.disabled = true; done(); } else { sound.sfx('flip'); deal(); } };
    }
    btn.textContent = 'Reveal'; btn.onclick = reveal;
    if (!reducedMotion()) card.animate([{ transform: `translateY(${r.height * 0.3}px) rotate(-5deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  }
  deal();
  return () => timers.forEach(clearTimeout);
}
