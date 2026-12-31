// Collision boxes and a tiny path finder on a coarse grid.
import { clamp } from './util.js';
const CELL = 20;
const BODY = 15;

export class Nav {
  constructor(room) {
    this.room = room;
    this.boxes = room.solids.map(([x, y, w, h]) => [x - BODY, y - 8, x + w + BODY, y + h + 8]);
    for (const p of room.props) if (p.solid) this.boxes.push([p.x - p.solid[0] - BODY, p.y - p.solid[1] - 4, p.x + p.solid[0] + BODY, p.y + 9]);
    for (const c of room.cats) if (!c.perch) { const w = c.pair ? 40 : c.mood === 'sleep' ? 42 : 24; this.boxes.push([c.x - w - BODY + 4, c.y - 16, c.x + w + BODY - 4, c.y + 9]); }
    this.cols = Math.ceil(room.w / CELL); this.rows = Math.ceil(room.h / CELL);
    this.grid = new Uint8Array(this.cols * this.rows);
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) this.grid[j * this.cols + i] = this.free((i + 0.5) * CELL, (j + 0.5) * CELL) ? 0 : 1;
  }
  inBounds(x, y) {
    const { w, h, doors } = this.room;
    if (x >= 38 && x <= w - 38 && y >= 16 && y <= h - 26) return true;
    return doors.some((d) => (d.side === 'n' && Math.abs(x - d.at) < 40 && y > -16 && y < 30) || (d.side === 's' && Math.abs(x - d.at) < 46 && y > h - 40 && y < h + 24)
      || (d.side === 'w' && Math.abs(y - d.at) < 44 && x > -20 && x < 50) || (d.side === 'e' && Math.abs(y - d.at) < 44 && x < this.room.w + 20 && x > this.room.w - 50));
  }
  free(x, y) {
    if (!this.inBounds(x, y)) return false;
    for (const b of this.boxes) if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return false;
    return true;
  }
  // Moves as far as possible, sliding along whatever is in the way.
  step(a, dx, dy) {
    const x0 = a.x, y0 = a.y;
    if (!this.free(x0, y0)) { a.x += dx; a.y += dy; const p = this.nearest(a.x, a.y); a.x = p.x; a.y = p.y; return Math.hypot(a.x - x0, a.y - y0); }
    if (this.free(a.x + dx, a.y + dy)) { a.x += dx; a.y += dy; }
    else if (this.free(a.x + dx, a.y)) a.x += dx;
    else if (this.free(a.x, a.y + dy)) a.y += dy;
    return Math.hypot(a.x - x0, a.y - y0);
  }
  nearest(x, y) {
    x = clamp(x, 38, this.room.w - 38); y = clamp(y, 16, this.room.h - 26);
    if (this.free(x, y)) return { x, y };
    for (let r = 6; r < 420; r += 6) for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + Math.PI / 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (this.free(px, py)) return { x: px, y: py };
    }
    return { x, y };
  }
  clear(ax, ay, bx, by) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 8);
    for (let i = 1; i <= n; i++) if (!this.free(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
    return true;
  }
  path(ax, ay, bx, by, exact = false) {
    const end = exact ? { x: bx, y: by } : this.nearest(bx, by);
    if (this.clear(ax, ay, end.x, end.y)) return [end];
    const { cols, rows, grid } = this;
    const cell = (x, y) => clamp((y / CELL) | 0, 0, rows - 1) * cols + clamp((x / CELL) | 0, 0, cols - 1);
    const openNear = (c) => { if (!grid[c]) return c; const cx = c % cols, cy = (c / cols) | 0; for (let r = 1; r < 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = cx + i, y = cy + j; if (x >= 0 && y >= 0 && x < cols && y < rows && !grid[y * cols + x]) return y * cols + x; } return c; };
    const s = openNear(cell(ax, ay)), goal = openNear(cell(end.x, end.y));
    const from = new Int32Array(cols * rows).fill(-1), cost = new Float32Array(cols * rows).fill(1e9);
    const gx = goal % cols, gy = (goal / cols) | 0;
    const open = [[0, s]]; cost[s] = 0;
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const c = open.splice(bi, 1)[0][1];
      if (c === goal) break;
      const cx = c % cols, cy = (c / cols) | 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const x = cx + i, y = cy + j; if ((!i && !j) || x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const n = y * cols + x; if (grid[n] || (i && j && (grid[cy * cols + x] || grid[y * cols + cx]))) continue;
        const g = cost[c] + (i && j ? 1.414 : 1);
        if (g < cost[n]) { cost[n] = g; from[n] = c; open.push([g + Math.hypot(x - gx, y - gy), n]); }
      }
    }
    if (from[goal] < 0) return [end];
    const pts = [end];
    for (let c = goal; c !== s && c >= 0; c = from[c]) pts.push({ x: ((c % cols) + 0.5) * CELL, y: (((c / cols) | 0) + 0.5) * CELL });
    pts.reverse();
    const out = []; let cx = ax, cy = ay; // drop corners we can see past
    for (let i = 0; i < pts.length; ) { let k = pts.length - 1; while (k > i && !this.clear(cx, cy, pts[k].x, pts[k].y)) k--; out.push(pts[k]); cx = pts[k].x; cy = pts[k].y; i = k + 1; }
    return out;
  }
}
