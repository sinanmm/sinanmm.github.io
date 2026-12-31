import { audio as cfg } from '../config.js';
import { musicUrl } from 'virtual:media';
import { store } from '../core/util.js';
import { bar } from './score.js';
import { RATE, voices, ZONES } from './voices.js';

const BEAT = 60 / cfg.tempo;

export class Sound {
  constructor() {
    this.on = false;
    this.mood = 0;
    this.samples = { piano: new Map(), pluck: new Map(), bell: new Map(), pad: new Map() };
    this.listeners = new Set();
    document.addEventListener('visibilitychange', () => this.sync());
    // iOS may interrupt audio (a phone call, another app); the next touch brings it back.
    addEventListener('pointerdown', () => { if (this.on && this.ctx && this.ctx.state !== 'running') this.ctx.resume(); }, true);
  }
  // Must be called from inside a tap or key press.
  enable() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older Safari */ }
      const ctx = (this.ctx = new AC({ latencyHint: 'playback' }));
      this.out = ctx.createDynamicsCompressor();
      this.out.threshold.value = -12; this.out.ratio.value = 3; this.out.attack.value = 0.01; this.out.release.value = 0.3;
      this.master = ctx.createGain(); this.master.gain.value = 0;
      this.master.connect(this.out).connect(ctx.destination);
      this.music = ctx.createGain(); this.music.gain.value = cfg.musicVolume; this.music.connect(this.master);
      this.fx = ctx.createGain(); this.fx.gain.value = cfg.sfxVolume; this.fx.connect(this.master);
      this.room = ctx.createConvolver(); this.room.normalize = true; this.room.buffer = this.hall(2.1);
      const wet = ctx.createGain(); wet.gain.value = 0.55; this.room.connect(wet); wet.connect(this.music);
      const wetFx = ctx.createGain(); wetFx.gain.value = 0.25; this.fxSend = wetFx; wetFx.connect(this.room);
      this.bus = {};
      for (const [v, level, send, pan] of [['piano', 1, 0.3, 0], ['pluck', 0.9, 0.34, 0.16], ['bell', 0.9, 0.6, -0.2], ['pad', 0.95, 0.4, 0]]) {
        const g = ctx.createGain(); g.gain.value = level; const s = ctx.createGain(); s.gain.value = send; let tail = g;
        if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; }
        tail.connect(this.music); g.connect(s); s.connect(this.room); this.bus[v] = g;
      }
      this.renderInstruments();
    }
    this.ctx.resume();
    this.on = true; store.set('sound', true);
    this.fade(1, 2.2);
    this.sync(); this.tell();
  }
  disable() {
    this.on = false; store.set('sound', false);
    if (this.ctx) { this.fade(0, 0.5); clearTimeout(this.sleep); this.sleep = setTimeout(() => this.sync(), 700); }
    this.tell();
  }
  toggle() { this.on ? this.disable() : this.enable(); }
  tell() { this.listeners.forEach((f) => f(this.on)); }
  fade(to, sec) { const g = this.master.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + sec); }
  sync() { // nothing runs while muted or out of sight
    if (!this.ctx) return;
    const live = this.on && !document.hidden;
    if (live) { this.ctx.resume(); this.file?.play().catch(() => {}); if (!this.timer) this.timer = setInterval(() => this.schedule(), 260); this.schedule(); }
    else { clearInterval(this.timer); this.timer = 0; this.ctx.suspend(); this.file?.pause(); }
  }
  hall(sec) {
    const { ctx } = this, n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.42 - 0.34 * t); d[i] = lp * (1 - t) ** 2.6 * (i < 260 ? i / 260 : 1); } }
    return b;
  }
  keep({ v, m, data }) { const b = this.ctx.createBuffer(1, data.length, RATE); b.copyToChannel(data, 0); this.samples[v].set(m, b); if (v === 'pad' && m === ZONES.pad[ZONES.pad.length - 1]) this.ready = true; }
  renderInstruments() {
    if (musicUrl) {
      this.file = new Audio(musicUrl); this.file.loop = true; this.file.preload = 'auto';
      this.ctx.createMediaElementSource(this.file).connect(this.music);
    }
    const here = async () => { for (const v of ['piano', 'pad', 'pluck', 'bell']) for (const m of ZONES[v]) { if (!this.samples[v].has(m)) this.keep({ v, m, data: voices[v](m) }); await new Promise((r) => setTimeout(r, 12)); } };
    try {
      const w = new Worker(new URL('./render.worker.js', import.meta.url), { type: 'module' });
      w.onmessage = ({ data }) => { if (data.done) w.terminate(); else this.keep(data); };
      w.onerror = () => { w.terminate(); here(); };
    } catch { here(); }
  }
  setMood(mood, restart) { // the finale begins at the top of the tune
    this.mood = mood;
    if (restart) this.jump = true;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.bus.pad.gain.setTargetAtTime(mood === 2 ? 1.25 : 0.95, t, mood === 2 ? 9 : 2);
    this.music.gain.setTargetAtTime(cfg.musicVolume * (mood === 2 ? 1.22 : 1), t, mood === 2 ? 7 : 2);
  }
  schedule() {
    if (!this.on || this.file || !this.ready || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (!this.nextBar || this.nextBar < now - 0.2) { this.nextBar = now + 0.25; this.barNo ??= 0; }
    while (this.nextBar < now + 1.3) {
      if (this.jump) { this.jump = false; this.barNo = 0; }
      for (const e of bar(this.barNo, this.mood)) this.note(e.v, e.m, this.nextBar + e.at * BEAT, e.len * BEAT, e.vel);
      this.nextBar += 4 * BEAT; this.barNo++;
    }
  }
  note(v, m, at, len, vel, dest = this.bus[v]) {
    const set = this.samples[v];
    if (!set.size) return;
    let best = null; for (const z of set.keys()) if (best === null || Math.abs(z - m) < Math.abs(best - m)) best = z;
    const { ctx } = this, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = set.get(best); src.playbackRate.value = 2 ** ((m - best) / 12);
    src.connect(g).connect(dest);
    if (v === 'pad') {
      src.loop = true;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel, at + Math.min(1.1, len * 0.45)); g.gain.setValueAtTime(vel, at + len - 0.1); g.gain.linearRampToValueAtTime(0, at + len + 1.3);
      src.start(at, (m * 0.37) % 3); src.stop(at + len + 1.4);
    } else {
      g.gain.setValueAtTime(vel, at); g.gain.setTargetAtTime(0, at + len, 0.28);
      src.start(at); src.stop(at + len + 1.6);
    }
  }

  /* ---------- little sounds ---------- */
  tone(f0, f1, at, len, vol, type = 'sine') {
    const { ctx } = this, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, len / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.fx); o.start(t); o.stop(t + len + 0.02); return g;
  }
  hiss(f0, f1, at, len, vol, q = 2) {
    const { ctx } = this, t = ctx.currentTime + at;
    if (!this.white) { this.white = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = this.white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.white; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b).connect(g).connect(this.fx); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
  }
  chime(m, at, vol = 0.22) {
    if (this.samples.bell.size) { this.note('bell', m, this.ctx.currentTime + at, 1.2, vol, this.fx); this.note('bell', m, this.ctx.currentTime + at, 1.2, vol, this.fxSend); } else this.tone(440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), at, 0.7, vol * 0.7);
  }
  sfx(name) {
    if (!this.on || !this.ctx || this.ctx.state !== 'running') return;
    const c = this.chime.bind(this);
    ({
      kiss: () => { this.hiss(1500, 3800, 0, 0.1, 0.16, 3); this.tone(620, 1500, 0.02, 0.085, 0.13); this.tone(1300, 420, 0.1, 0.07, 0.3); this.hiss(2600, 900, 0.1, 0.06, 0.25, 1.4); c(90, 0.16, 0.1); c(93, 0.26, 0.08); },
      hug: () => { this.hiss(380, 700, 0, 0.5, 0.09, 0.8); [62, 66, 69, 74].forEach((m, i) => this.samples.pluck.size && this.note('pluck', m, this.ctx.currentTime + 0.06 + i * 0.07, 1.4, 0.32, this.fx)); },
      heartbeat: () => { for (const t of [0, 0.86]) { this.tone(150, 62, t, 0.16, 0.6); this.tone(120, 54, t + 0.22, 0.2, 0.42); } },
      sparkle: () => [86, 90, 93, 98, 102].forEach((m, i) => c(m, i * 0.065, 0.13)),
      celebrate: () => { [74, 78, 81, 86].forEach((m, i) => { c(m, i * 0.09, 0.24); c(m + 12, i * 0.09 + 0.02, 0.1); }); [81, 86, 90].forEach((m) => c(m, 0.44, 0.2)); },
      chime: () => { c(86, 0, 0.2); c(93, 0.13, 0.2); },
      pop: () => { this.tone(420, 980, 0, 0.07, 0.3); this.hiss(1800, 2600, 0, 0.04, 0.12); },
      boing: () => { this.tone(210, 520, 0, 0.12, 0.26, 'triangle'); this.tone(520, 250, 0.12, 0.16, 0.2, 'triangle'); },
      bonk: () => { this.tone(330, 130, 0, 0.14, 0.4, 'triangle'); c(84, 0.12, 0.08); c(83, 0.24, 0.08); },
      door: () => { this.hiss(500, 1500, 0, 0.42, 0.08, 0.9); [74, 81, 86].forEach((m, i) => c(m, 0.08 + i * 0.09, 0.12)); },
      flip: () => { this.hiss(1400, 2800, 0, 0.07, 0.12, 1.2); },
      catch: () => { this.tone(660, 1320, 0, 0.09, 0.18); c(93, 0.03, 0.14); },
      scratch: () => this.hiss(2600 + Math.random() * 900, 3400, 0, 0.07, 0.06, 1),
      yum: () => { this.tone(300, 460, 0, 0.09, 0.22, 'triangle'); this.tone(320, 500, 0.13, 0.1, 0.2, 'triangle'); c(90, 0.22, 0.1); },
      meow: () => {
        const { ctx } = this, t = ctx.currentTime, o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(), k = 0.9 + Math.random() * 0.35;
        o.type = 'sawtooth'; o.frequency.setValueAtTime(560 * k, t); o.frequency.linearRampToValueAtTime(820 * k, t + 0.12); o.frequency.linearRampToValueAtTime(520 * k, t + 0.42);
        b.type = 'bandpass'; b.Q.value = 3.4; b.frequency.setValueAtTime(900, t); b.frequency.linearRampToValueAtTime(2300, t + 0.14); b.frequency.linearRampToValueAtTime(1000, t + 0.42);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.06); g.gain.setValueAtTime(0.3, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        o.connect(b).connect(g).connect(this.fx); o.start(t); o.stop(t + 0.48);
      },
    })[name]?.();
  }
}
