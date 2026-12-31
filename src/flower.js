// Watches the original flower animation from outside and reports when it has finished blooming.
//
// The animation hands the camera over to the visitor on its final frame. Its controls answer a wheel event
// (by cancelling it) only once that has happened, so an empty, motionless wheel event tells us the exact moment
// without changing a byte of the original page, however fast or slow the device is.
import { wait } from './core/util.js';

function finished(canvas, View) {
  const probe = new View.WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 0 });
  canvas.dispatchEvent(probe);
  return probe.defaultPrevented;
}

export async function flowerFinished(frame) {
  if (!window.WebGL2RenderingContext) return 'unsupported';
  let watched = 0, bare = 0;
  for (;;) {
    await wait(300);
    if (document.hidden) continue; // the animation sleeps in a hidden tab, so do we
    const view = frame.contentWindow, doc = frame.contentDocument;
    if (!doc || doc.readyState !== 'complete') { if ((bare += 0.3) > 45) return 'unsupported'; continue; }
    const canvas = doc.querySelector('canvas');
    if (!canvas) { if ((bare += 0.3) > 12) return 'unsupported'; continue; }
    if (canvas.getContext('webgl2')?.isContextLost()) return 'unsupported';
    watched += 0.3;
    if (watched > 1 && finished(canvas, view)) return 'bloomed';
    if (watched > 90) return 'bloomed'; // never leave her waiting
  }
}

export function removeFlower(frame) {
  // Dropping the frame ends its render loop and gives its graphics memory back before the museum opens.
  try { frame.contentDocument.querySelector('canvas')?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* already gone */ }
  frame.src = 'about:blank';
  frame.remove();
}
