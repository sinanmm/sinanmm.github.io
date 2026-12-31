import { voices, ZONES } from './voices.js';
// The piano comes first so the music can begin while the rest is still being made.
for (const v of ['piano', 'pad', 'pluck', 'bell']) {
  for (const m of ZONES[v]) { const data = voices[v](m); postMessage({ v, m, data }, [data.buffer]); }
}
postMessage({ done: true });
