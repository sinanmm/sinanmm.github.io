// One thumb is enough: drag anywhere for a joystick, tap to walk there. Keyboard and mouse work too.
import { clamp } from './util.js';

const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const REACH = 54;

export function createInput(surface, stick, { onTap, onAction, blocked }) {
  const held = new Set();
  const vec = { x: 0, y: 0, run: false, active: false };
  let pid = null, sx = 0, sy = 0, t0 = 0, dragging = false;
  const knob = stick.firstElementChild;
  const abort = new AbortController();
  const on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: abort.signal, ...o });

  function rest() { dragging = false; pid = null; vec.x = vec.y = 0; vec.active = false; stick.classList.remove('live'); stick.style.transform = ''; knob.style.transform = ''; }

  on(surface, 'pointerdown', (e) => {
    if (pid !== null || (e.pointerType === 'mouse' && e.button)) return;
    pid = e.pointerId; sx = e.clientX; sy = e.clientY; t0 = performance.now();
    try { surface.setPointerCapture(pid); } catch { /* the pointer may already be gone */ }
  });
  on(surface, 'pointermove', (e) => {
    if (e.pointerId !== pid || blocked()) return;
    let dx = e.clientX - sx, dy = e.clientY - sy;
    const d = Math.hypot(dx, dy);
    if (!dragging && d < 11) return;
    if (!dragging) { dragging = true; vec.active = true; stick.classList.add('live'); }
    if (d > REACH) { // the base trails behind the thumb
      sx += dx * (1 - REACH / d); sy += dy * (1 - REACH / d);
      dx *= REACH / d; dy *= REACH / d;
    }
    const m = clamp((Math.hypot(dx, dy) - 7) / (REACH - 7));
    const a = Math.atan2(dy, dx);
    vec.x = Math.cos(a) * m; vec.y = Math.sin(a) * m;
    stick.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-50%)`;
    knob.style.transform = `translate3d(${dx}px,${dy}px,0)`;
  });
  const up = (e) => {
    if (e.pointerId !== pid) return;
    const tap = !dragging && e.type === 'pointerup' && performance.now() - t0 < 450;
    rest();
    if (tap && !blocked()) onTap(e.clientX, e.clientY);
  };
  on(surface, 'pointerup', up); on(surface, 'pointercancel', up); on(surface, 'lostpointercapture', up);
  on(surface, 'touchmove', (e) => e.cancelable && e.preventDefault(), { passive: false }); // older iOS ignores touch-action
  on(surface, 'contextmenu', (e) => e.preventDefault());

  on(window, 'keydown', (e) => {
    if (blocked() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (KEYS[e.code]) { held.add(e.code); e.preventDefault(); } else if (e.key === 'Shift') vec.run = true;
    else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); onAction(); }
  });
  on(window, 'keyup', (e) => { held.delete(e.code); if (e.key === 'Shift') vec.run = false; });
  on(window, 'blur', () => { held.clear(); vec.run = false; rest(); });

  return {
    // Direction wanted right now, or null.
    read() {
      if (blocked()) { held.clear(); return null; }
      if (dragging) return Math.hypot(vec.x, vec.y) > 0.02 ? { x: vec.x, y: vec.y, run: Math.hypot(vec.x, vec.y) > 0.94 } : null;
      let x = 0, y = 0;
      for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; }
      const m = Math.hypot(x, y);
      return m ? { x: x / m, y: y / m, run: vec.run } : null;
    },
    reset: rest,
    destroy: () => abort.abort(),
  };
}
