// One small wrapper around <dialog>: focus stays inside, Escape closes, nothing behind it can be pressed.
import { el, wait } from '../core/util.js';

export function openDialog(cls, label, children, { onClose, closable = true } = {}) {
  const d = el('dialog', { class: `dlg ${cls}`, 'aria-label': label });
  d.append(...[].concat(children).filter(Boolean));
  document.body.append(d);
  d.showModal ? d.showModal() : d.setAttribute('open', '');
  let closing;
  const close = (value) => (closing ||= (async () => {
    d.classList.add('closing');
    await wait(220);
    if (d.open && d.close) d.close();
    d.remove();
    onClose?.(value);
  })());
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (closable) close(); });
  d.addEventListener('pointerdown', (e) => { if (closable && e.target === d) { const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) close(); } });
  return { el: d, close };
}
export const closeButton = (fn, label = 'Close') => el('button', { class: 'x', type: 'button', 'aria-label': label, onclick: fn, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' });
