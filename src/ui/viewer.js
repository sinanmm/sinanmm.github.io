// A photograph lifts off the wall, fills the screen, and goes back to its frame when closed.
import { clamp, el, reducedMotion } from '../core/util.js';
import { closeButton, openDialog } from './dialog.js';

export function openViewer(world, index, frame) {
  const { m, photos, captionOf, sound } = world;
  const calm = reducedMotion();
  const start = index, secretAt = Math.min(photos.length - 1, 4);
  m.busy = true;
  const stage = el('div', { class: 'photo-stage' });
  const caption = el('p', { class: 'caption', 'aria-live': 'polite' });
  const count = el('p', { class: 'count' });
  const nav = photos.length > 1 && [arrow(-1, 'Previous photograph'), arrow(1, 'Next photograph')];
  function arrow(dir, label) { return el('button', { class: `turn ${dir < 0 ? 'prev' : 'next'}`, type: 'button', 'aria-label': label, onclick: () => go(dir), html: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>` }); }
  const d = openDialog('viewer', 'Photograph', [stage, el('div', { class: 'photo-text' }, caption, count), ...(nav || [])], { onClose: () => { m.busy = false; m.resume('viewer'); } });
  d.el.append(closeButton(() => leave(), 'Close photograph'));
  d.el.addEventListener('cancel', (e) => { e.stopImmediatePropagation(); e.preventDefault(); leave(); }, true);

  let fig;
  function build(i) {
    const p = photos[i], r = p.width / p.height;
    const box = stage.getBoundingClientRect();
    const w = Math.min(box.width, box.height * r), h = w / r;
    const img = el('img', { alt: captionOf(i), decoding: 'async', draggable: 'false', width: Math.round(w), height: Math.round(h), srcset: p.sizes.map((s) => `${s.url} ${s.w}w`).join(', '), sizes: `${Math.round(w)}px`, src: p.sizes[p.sizes.length - 1].url });
    const f = el('figure', { class: 'print', style: `width:${w}px;height:${h}px;background-image:url(${p.blur})` }, img);
    img.onerror = () => { f.classList.add('lost'); img.remove(); f.append(el('span', {}, 'This picture is shy today. Our memory is still here.')); };
    if (i === secretAt) f.prepend(el('button', { class: 'peek', type: 'button', 'aria-label': 'Something is behind this photograph', onclick: found, html: '<svg viewBox="0 0 64 60"><path d="M32 56C-10 28 8-4 32 15 56-4 74 28 32 56Z"/></svg>' }));
    caption.textContent = captionOf(i); count.textContent = `${i + 1} of ${photos.length}`;
    return f;
  }
  function found(e) {
    e.stopPropagation();
    m.surprise('photo'); sound.sfx('sparkle');
    caption.textContent = 'You found the heart hidden behind it. It was always yours.';
    e.currentTarget.classList.add('out');
  }
  // Where the frame hangs on screen right now.
  function wall() {
    const z = m.cam.z, w = frame.dw * z, h = frame.dh * z;
    const m2 = frame.w > 110 ? 11 : 8;
    return { x: m.ox + (frame.x - frame.dw / 2) * z, y: m.oy + (frame.y + 6 - m2 - 2 - frame.dh) * z, w, h };
  }
  function fly(open) {
    if (calm) return stage.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { duration: 180, fill: 'both' }).finished;
    const a = wall(), b = fig.getBoundingClientRect();
    const from = `translate(${a.x - b.left}px,${a.y - b.top}px) scale(${a.w / b.width},${a.h / b.height})`;
    fig.style.transformOrigin = '0 0';
    return fig.animate(open ? [{ transform: from }, { transform: 'none' }] : [{ transform: 'none' }, { transform: from }], { duration: open ? 520 : 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }).finished.then((x) => open && x.cancel());
  }
  stage.append((fig = build(index)));
  sound.sfx('flip');
  fly(true).then(() => m.pause('viewer')); // the world rests while the picture covers it

  let turning = false;
  async function go(dir) {
    if (turning || photos.length < 2) return;
    turning = true;
    index = (index + dir + photos.length) % photos.length;
    sound.sfx('flip');
    const old = fig; fig = build(index);
    stage.append(fig);
    const far = calm ? 0 : innerWidth;
    const from = old.style.transform || 'none'; old.style.transform = '';
    old.animate([{ transform: from, opacity: 1 }, { transform: `translateX(${-dir * far}px) rotate(${-dir * 5}deg)`, opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'both' });
    await fig.animate([{ transform: `translateX(${dir * far}px) rotate(${dir * 5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.catch(() => {});
    old.remove(); turning = false;
  }
  let sx = null, sy = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('.peek')) return; sx = e.clientX; sy = e.clientY; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (sx !== null && !turning) { const dx = e.clientX - sx, dy = e.clientY - sy; fig.style.transform = Math.abs(dx) > Math.abs(dy) ? `translateX(${dx}px) rotate(${dx * 0.012}deg)` : `translateY(${Math.max(0, dy)}px) scale(${1 - clamp(dy / 1400, 0, 0.2)})`; } });
  const drop = (e) => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && photos.length > 1) return go(dx < 0 ? 1 : -1); if (dy > 110) return leave(); fig.style.transition = 'transform .25s'; fig.style.transform = ''; const f = fig; setTimeout(() => (f.style.transition = ''), 260); };
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
  d.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });

  let leaving = false;
  async function leave() {
    if (leaving) return;
    leaving = true;
    m.resume('viewer');
    d.el.classList.add('fading');
    if (index === start && !calm) { fig.style.transform = ''; await fly(false).catch(() => {}); }
    d.close();
  }
}
