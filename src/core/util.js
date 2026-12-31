export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeBack = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (list) => list[(Math.random() * list.length) | 0];
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

// Repeatable randomness, so painted rooms look the same every time they are rebuilt.
export function seeded(seed) {
  let s = seed >>> 0;
  return (a = 1, b) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return b === undefined ? r * a : a + r * (b - a);
  };
}

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Goes through a list in random order and only repeats once everything has been seen.
export function deck(list) {
  let left = [];
  let last;
  return () => {
    if (!left.length) {
      left = shuffle(list);
      if (left.length > 1 && left[left.length - 1] === last) left.reverse();
    }
    return (last = left.pop());
  };
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'style') node.style.cssText = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false).map((c) => (typeof c === 'string' ? c.replace(/(\w)'(\w)/g, '$1\u2019$2') : c)));
  return node;
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const KEY = 'little-love-world';
export const store = {
  data: (() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  })(),
  get(k, d) { return this.data[k] ?? d; },
  set(k, v) {
    this.data[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* private mode: just forget */ }
  },
};
