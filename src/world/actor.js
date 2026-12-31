import { drawChibi, easePose, newPose } from '../art/chibi.js';
import { bouquet, envelope } from '../art/cat.js';
import { shadow } from '../art/draw.js';
import { clamp, damp } from '../core/util.js';
import { poses } from './poses.js';

export class Actor {
  constructor(who) {
    this.who = who;
    this.x = this.y = 0;
    this.pose = newPose();
    this.t = Math.random() * 5;
    this.speed = 0; // how fast it is actually moving
    this.gait = 0;
    this.face = 0; // -1 left .. 1 right, 0 toward us
    this.back = false;
    this.act = null; // scripted pose name; null means everyday walking and standing
    this.actDir = 1;
    this.actT = 0;
    this.nextBlink = 2;
    this.carry = null;
  }
  place(x, y) { this.x = x; this.y = y; this.speed = 0; }
  play(name, dir = this.actDir) { if (this.act !== name) this.actT = 0; this.act = name; this.actDir = dir; return this; }
  stop() { this.act = null; }
  heading(dx, dy) {
    const m = Math.hypot(dx, dy);
    if (m < 0.01) return;
    this.back = dy < 0 && Math.abs(dy) > Math.abs(dx) * 1.2;
    this.wish = clamp((dx / m) * 1.25, -1, 1);
  }
  update(dt, moved) {
    this.t += dt;
    this.actT += dt;
    this.speed = damp(this.speed, moved / Math.max(dt, 0.001), 14, dt);
    const moving = this.speed > 14;
    this.running = this.speed > 225;
    this.gait = damp(this.gait, moving ? Math.min(1, this.speed / 150) : 0, 12, dt);
    if (this.wish !== undefined) this.face = damp(this.face, this.wish, 12, dt);
    this.pose.phase += moving ? this.speed * dt * (this.running ? 0.05 : 0.058) : this.act ? dt * 7 : 0;
    this.nextBlink -= dt;
    if (this.nextBlink < 0) { this.pose.blink = 0.13; this.nextBlink = 1.8 + Math.random() * 3; }
    this.pose.blink = Math.max(0, this.pose.blink - dt);
    let target;
    if (this.act === 'hold' && moving) target = { ...poses.walk(this.t, this), ...pickHand(poses.hold(this.t, this, this.actDir), this.actDir) };
    else if (this.act && !(moving && this.walkWhileActing)) target = poses[this.act](this.actT, this, this.actDir);
    else if (moving) target = poses.walk(this.t, this);
    else { this.back = false; target = poses.idle(this.t, this); }
    easePose(this.pose, target, dt, this.act ? 9 : 13);
  }
  drawShadow(ctx) { shadow(ctx, this.x, this.y - 1, 23 - this.pose.lift * 0.3, 7.5 - this.pose.lift * 0.1, 0.2); }
  draw(ctx, part = 'all') {
    ctx.save();
    ctx.translate(this.x, this.y);
    drawChibi(ctx, this.who, this.pose, part);
    if (this.carry && part === 'all') {
      const right = this.actDir > 0;
      const hx = right ? this.pose.rx : this.pose.lx, hy = (right ? this.pose.ry : this.pose.ly) - this.pose.lift;
      if (this.carry === 'flowers') bouquet(ctx, hx, hy - 6, 1.25); else envelope(ctx, hx, hy - 6, 24);
    }
    ctx.restore();
  }
}
const pickHand = (p, d) => (d > 0 ? { rx: p.rx, ry: p.ry } : { lx: p.lx, ly: p.ly });
