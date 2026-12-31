// The frame every mini-game plays in: title, progress, celebration, play again.
import { games } from '../config.js';
import { drawCatPair } from '../art/cat.js';
import { el } from '../core/util.js';
import { closeButton, openDialog } from './dialog.js';

export function openGame(id, mod, { sound }) {
  return new Promise((resolve) => {
    const g = games[id];
    let won = false, cleanup, stopParty;
    const score = el('p', { class: 'score', 'aria-live': 'polite' });
    const body = el('div', { class: `play play-${id}` });
    const d = openDialog('game', g.title, [el('header', {}, el('div', {}, el('h2', {}, g.title), el('p', {}, g.how)), score), body], { onClose: () => { cleanup?.(); stopParty?.(); resolve(won); } });
    d.el.append(closeButton(() => d.close(), 'Back to the museum'));
    function start() {
      cleanup?.(); stopParty?.(); cleanup = stopParty = null;
      body.replaceChildren(); score.textContent = '';
      cleanup = mod.default({ body, sound, dialog: d.el, progress: (n, of) => { score.textContent = `${n} / ${of}`; }, done });
    }
    function done() {
      won = true;
      sound.sfx('celebrate');
      const c = el('canvas', { width: 420, height: 260, 'aria-hidden': 'true' }), x = c.getContext('2d'), t0 = performance.now();
      let raf;
      const paint = (n) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 420, 260); x.translate(210, 240); x.scale(2.6, 2.6); drawCatPair(x, 'cream', 'rose', 'hug', (n - t0) / 1000); raf = requestAnimationFrame(paint); };
      raf = requestAnimationFrame(paint);
      stopParty = () => cancelAnimationFrame(raf);
      const back = el('button', { class: 'candy', type: 'button', onclick: () => d.close() }, 'Back to Nanu ❤️');
      body.append(el('div', { class: 'won', role: 'status' }, c, el('h3', {}, g.done), el('div', { class: 'options n2' }, back, el('button', { class: 'candy soft', type: 'button', onclick: start }, 'Play again'))));
      setTimeout(() => back.focus({ preventScroll: true }), 400);
    }
    start();
  });
}

/** A crisp canvas filling `body`, with a loop that sleeps when the tab does. */
export function gameCanvas(body, { update, resize, down, move, up }) {
  const canvas = el('canvas', { class: 'play-canvas' });
  body.append(canvas);
  const ctx = canvas.getContext('2d');
  const s = { canvas, ctx, W: 0, H: 0, t: 0 };
  let raf, last = 0;
  const fit = () => { const r = body.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); s.W = r.width; s.H = r.height; canvas.width = r.width * k; canvas.height = r.height * k; s.k = k; resize?.(s); };
  const ro = new ResizeObserver(fit); ro.observe(body); fit();
  const loop = (now) => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; s.t += dt; ctx.setTransform(s.k, 0, 0, s.k, 0, 0); ctx.lineCap = ctx.lineJoin = 'round'; update(dt, s); };
  raf = requestAnimationFrame(loop);
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); down?.(...pos(e), e); });
  canvas.addEventListener('pointermove', (e) => move?.(...pos(e), e));
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, (e) => up?.(...pos(e), e));
  s.stop = () => { cancelAnimationFrame(raf); ro.disconnect(); };
  return s;
}
