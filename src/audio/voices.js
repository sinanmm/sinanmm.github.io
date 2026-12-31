// The instruments, synthesised note by note with plain arithmetic (no recordings).
// Runs in a worker in the browser, and in Node when checking the score.
export const RATE = 32000;
const TAU = Math.PI * 2;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// Adds one decaying sine without calling Math.sin for every sample.
function ring(out, f, amp, tau, phase = 0, from = 0) {
  if (f > RATE * 0.45) return;
  const w = (TAU * f) / RATE, k = Math.exp(-1 / (tau * RATE));
  const c = Math.cos(w) * k, s = Math.sin(w) * k;
  let x = Math.sin(phase) * amp, y = Math.cos(phase) * amp;
  for (let i = from; i < out.length; i++) { out[i] += x; const nx = x * c + y * s; y = y * c - x * s; x = nx; }
}
function finish(out, peak, attack = 0.004, release = 0.25) {
  const a = attack * RATE, r = release * RATE, n = out.length;
  let max = 0;
  for (let i = 0; i < n; i++) { if (i < a) out[i] *= i / a; if (i > n - r) out[i] *= (n - i) / r; max = Math.max(max, Math.abs(out[i])); }
  const g = peak / (max || 1);
  for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}
function noise(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; }

// Soft felt piano: stretched partials, two strings per note, a quick bloom and a long tail.
export function piano(m) {
  const f = hz(m), low = Math.min(1.6, (261 / f) ** 0.55);
  const out = new Float32Array(RATE * Math.min(5, 2.4 + low * 1.7));
  const stretch = 0.00035 * (f / 261) ** 1.2;
  for (let n = 1; n <= 14; n++) {
    const fn = f * n * Math.sqrt(1 + stretch * n * n);
    if (fn > 6500) break;
    const amp = (Math.exp(-0.42 * (n - 1)) / n ** 0.7) * (0.35 + 0.65 * Math.abs(Math.sin((Math.PI * n) / 7.3)));
    const tau = (1.9 * low) / (1 + 0.42 * (n - 1));
    ring(out, fn * 0.99985, amp * 0.55, tau, n);
    ring(out, fn * 1.0002, amp * 0.45, tau * 1.25, n * 2);
    ring(out, fn, amp * 0.5, tau * 0.16, n * 3);
  }
  const r = noise(m * 97 + 1); let lp = 0; // the felt hammer
  for (let i = 0; i < RATE * 0.03; i++) { lp += (r() - lp) * 0.12; out[i] += lp * 0.5 * Math.exp(-i / (RATE * 0.006)); }
  return finish(out, 0.8, 0.005, 0.5);
}
// Nylon guitar: a plucked string that loses its brightness as it rings.
export function pluck(m) {
  const f = hz(m), n = Math.floor(RATE * 2.4), out = new Float32Array(n);
  const period = RATE / f - 0.38; // the softening filter below already delays the string by 0.38 samples
  const len = Math.floor(period - 0.1), frac = period - len;
  const line = new Float32Array(len + 1), r = noise(m * 131 + 7);
  let p = 0;
  for (let i = 0; i < len; i++) { p += (r() - p) * 0.38; line[i] = p; }
  const pick = Math.max(1, Math.floor(len * 0.22));
  const src = line.slice(); for (let i = 0; i < len; i++) line[i] = src[i] - src[(i + pick) % len] * 0.8;
  const damp = 0.9965 - 0.0012 * (f / 440); let last = 0, idx = 0, ap = 0, apIn = 0;
  const c = (1 - frac) / (1 + frac);
  for (let i = 0; i < n; i++) {
    const v = line[idx]; out[i] = v;
    const filtered = (v * 0.62 + last * 0.38) * damp; last = v;
    const tuned = c * filtered + apIn - c * ap; apIn = filtered; ap = tuned; // fractional tuning
    line[idx] = tuned; idx = (idx + 1) % len;
  }
  ring(out, f * 0.5, 0.05, 0.12);
  return finish(out, 0.75, 0.003, 0.5);
}
// Music-box bell.
export function bell(m) {
  const f = hz(m), out = new Float32Array(RATE * 2.8);
  for (const [ratio, amp, tau] of [[1, 1, 1.1], [2.0, 0.24, 0.6], [2.76, 0.2, 0.34], [5.4, 0.1, 0.14], [8.93, 0.04, 0.06]]) { ring(out, f * ratio, amp, tau); ring(out, f * ratio * 1.0013, amp * 0.4, tau * 1.1, 1); }
  return finish(out, 0.7, 0.002, 0.6);
}
// Warm string pad. Every partial completes whole cycles in the loop, so it repeats without a seam.
export function pad(m) {
  const sec = 4, out = new Float32Array(RATE * sec), f = hz(m), r = noise(m * 17 + 3);
  for (const cents of [-9, -4, 0, 5, 8]) for (let n = 1; n <= 9; n++) {
    const fn = Math.round(f * n * 2 ** (cents / 1200) * sec) / sec;
    if (fn > 3600) break;
    const amp = 1 / n ** 1.75 / (1 + (fn / 1500) ** 2), ph = r() * Math.PI, w = (TAU * fn) / RATE;
    const c = Math.cos(w), s = Math.sin(w); let x = Math.sin(ph) * amp, y = Math.cos(ph) * amp;
    for (let i = 0; i < out.length; i++) { out[i] += x; const nx = x * c + y * s; y = y * c - x * s; x = nx; }
  }
  let max = 0; for (const v of out) max = Math.max(max, Math.abs(v));
  for (let i = 0; i < out.length; i++) out[i] *= 0.5 / max;
  return out;
}
// Which pitches get rendered; the ones between are reached by a tiny change of speed.
export const ZONES = {
  piano: [35, 39, 43, 47, 51, 55, 59, 63, 67, 71, 75, 79, 83, 87],
  pluck: [47, 52, 57, 62, 67, 72, 77, 82],
  bell: [74, 80, 86, 92, 98],
  pad: [45, 50, 55, 60, 65, 70, 75],
};
export const voices = { piano, pluck, bell, pad };
