import { Painting, Stroke, StrokeOptions } from './paintEngine';
import type { BrushDrawable, BrushKind } from './brushesEngine';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

const HANDLES: [string, string][] = [
  ['#B3201A', '#17161A'],
  ['#17161A', '#FFC20E'],
  ['#0B6B50', '#F4F2EA'],
  ['#D9A05B', '#B3201A'],
  ['#1C2FA8', '#FFC20E'],
  ['#E9E4D6', '#17161A'],
  ['#7A2A16', '#E5B24A'],
  ['#E8A300', '#17161A'],
];

export interface CrewStep {
  pg?: Painting;
  make?: () => Stroke;
  to?: number;
  speed?: number;
  color: string;
  width?: number;
  press?: number;
  wash?: HTMLElement;
  live?: Stroke | null;
}

export interface CrewTask {
  key: string;
  kind: 'brush' | 'wide' | 'pencil';
  needs: CrewTask[];
  order: number;
  steps: CrewStep[];
  done: boolean;
  busy: boolean;
  wanted?: boolean;
  redo?: boolean;
  swarm?: boolean;
  top: number;
  bottom: number;
  x?: number;
  time?: number;
  age?: number;
  was?: number;
  run?: (f: number, df: number) => void;
  onDone?: () => void;
}

const tasks: CrewTask[] = [];
const agents: Agent[] = [];
const state = { speed: 1, paused: false, still: false, activity: 0, press: 0 };

export const step = {
  stroke: (pg: Painting, pts: [number, number][], o: StrokeOptions, speed: number): CrewStep => ({
    pg,
    make: () => new Stroke(pg, pts, o),
    speed,
    color: o.c ? (Array.isArray(o.c[0]) ? '#888888' : (o.c[0] as string)) : '#888888',
    width: o.width ?? 40,
    press: o.press ?? 1,
  }),
  part: (pg: Painting, holder: () => Stroke, to: number, speed: number, color: string, width: number): CrewStep => ({
    pg,
    make: holder,
    to,
    speed,
    color,
    width,
    press: 1,
  }),
  wash: (el: HTMLElement, color: string): CrewStep => ({ wash: el, color }),
};

function add(o: Partial<CrewTask> & { key: string; top: number; bottom: number }): CrewTask {
  const t: CrewTask = Object.assign({ kind: 'brush' as const, needs: [], order: 0, steps: [], done: false, busy: false }, o);
  tasks.push(t);
  return t;
}

const want = (t: CrewTask) => {
  if (!t.done && !t.wanted) {
    t.wanted = true;
    t.needs.forEach(want);
  }
};
const ready = (t: CrewTask) => !t.done && !t.busy && t.needs.every((n) => n.done);

function complete(t: CrewTask) {
  t.done = true;
  t.busy = false;
  t.onDone && t.onDone();
  Crew.changed && Crew.changed();
}

function washTo(el: HTMLElement, f: number) {
  if (f >= 1) {
    el.classList.remove('wash');
    el.classList.add('washed');
    el.style.removeProperty('--w');
  } else {
    el.style.setProperty('--w', (f * 118).toFixed(1));
  }
}

function instant(t: CrewTask) {
  if (t.done) return;
  t.needs.forEach(instant);
  if (t.run) {
    t.run(1, 1);
    return complete(t);
  }
  for (const s of t.steps) {
    if (s.wash) {
      washTo(s.wash, 1);
      continue;
    }
    const k = (s.live = s.live || s.make!());
    k.paintTo(s.to ? s.to * k.len : k.len);
  }
  agents.forEach((a) => a.task === t && a.drop());
  complete(t);
}

let made = 0;

export class Agent implements BrushDrawable {
  i: number;
  want: 'brush' | 'wide' | 'pencil';
  kind: BrushKind;
  handle: string;
  tip: string;
  hair: string;
  paint: string;
  load: number;
  temp: boolean;
  size: number;
  len: number;
  az: number;
  az0: number;
  tilt: number;
  roll: number;
  z: number;
  bx = 0;
  by = 0;
  vx = 0;
  vy = 0;
  hx = 0;
  hy = 0;
  x: number;
  y: number;
  state: 'idle' | 'fly' | 'work' = 'idle';
  wait = 0;
  leaving = false;
  task: CrewTask | null = null;
  n = -1;
  s: CrewStep | null = null;
  k: Stroke | null = null;
  u = 0;
  end = 0;
  box = { x: 0, y: 0, w: 0, h: 0 };
  newSize = 34;
  dur = 0.5;
  from = { x: 0, y: 0, z: 0, size: 34 };
  to = { x: 0, y: 0 };
  t = 0;
  fly = 0.3;
  arc = 90;
  bulge = 0;
  newPaint = '#1C2FD0';
  f = 0;
  on = false;
  tx?: number;
  ty?: number;

  constructor(kind: 'brush' | 'wide' | 'pencil', o: { temp?: boolean } = {}) {
    const i = made++;
    const h = HANDLES[(i * 5 + 1) % HANDLES.length];
    this.i = i;
    this.want = kind;
    this.kind = kind === 'brush' ? (i % 3 === 1 ? 'round' : 'flat') : kind;
    this.handle = kind === 'pencil' ? '#FFC20E' : kind === 'wide' ? '#D9A668' : h[0];
    this.tip = kind === 'pencil' ? '#E98E9C' : kind === 'wide' ? '#B3201A' : h[1];
    this.hair = kind === 'wide' ? '#E6D3AE' : ['#C08F55', '#8A5A30', '#E0C48E'][i % 3];
    this.paint = ['#1C2FD0', '#FFC20E', '#E5391B', '#0B7F5C'][i % 4];
    this.load = 0.6;
    this.temp = !!o.temp;
    this.size = kind === 'pencil' ? 11 : kind === 'wide' ? 150 : 34;
    this.len = this.length(this.size);
    this.az = -0.9 + ((i % 5) - 2) * 0.09;
    this.az0 = this.az;
    this.tilt = 0.7;
    this.roll = 0.4;
    this.z = 60;
    this.home();
    this.x = this.hx;
    this.y = this.hy + scrollY;
  }

  length(s: number) {
    return this.want === 'pencil' ? 210 : this.want === 'wide' ? clamp(s * 2.5, 260, 760) : clamp(120 + s * 2.35, 165, 640);
  }

  home() {
    const w = innerWidth;
    const h = innerHeight;
    const f = (this.i * 0.618 + 0.2) % 1;
    const side = this.want === 'wide' ? 0 : this.i % 4;
    [this.hx, this.hy] =
      side === 0
        ? [this.want === 'wide' ? -900 : -520, h * (0.3 + f * 0.6)]
        : side === 1
          ? [w + 140, h * f]
          : side === 2
            ? [w * f, -170]
            : [w * f, h + 640];
  }

  take(t: CrewTask) {
    this.task = t;
    t.busy = true;
    this.n = -1;
    this.next(true);
  }

  drop() {
    this.task = this.s = this.k = null;
    this.state = 'idle';
    this.wait = 0.02;
  }

  next(first = false) {
    if (!this.task) return;
    const s = this.task.steps[++this.n];
    if (!s) {
      const t = this.task;
      this.task = this.s = null;
      this.state = 'idle';
      this.wait = 0.02;
      complete(t);
      return;
    }
    this.s = s;
    let to: { x: number; y: number };
    if (s.wash) {
      const r = s.wash.getBoundingClientRect();
      this.box = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
      to = this.washAt(0);
      this.newSize = clamp(r.height * 0.5, 20, 46);
      this.dur = clamp(r.width / 1100, 0.3, 0.75) * (1 + clamp(r.height / 500, 0, 0.5));
    } else {
      this.k = s.live = s.live || s.make!();
      this.u = this.k.u;
      this.end = s.to ? s.to * this.k.len : this.k.len;
      const p = this.k.at(this.u);
      to = { x: p.x + s.pg!.x, y: p.y + s.pg!.y };
      this.newSize = this.want === 'pencil' ? 11 : clamp((s.width ?? 40) * 0.84, 9, 330);
    }
    const d = Math.hypot(to.x - this.x, to.y - this.y);
    this.from = { x: this.x, y: this.y, z: this.z, size: this.size };
    this.to = to;
    this.t = 0;
    this.fly = first ? clamp(d / 1900, 0.2, 0.62) : clamp(d / 3400, 0.03, 0.4);
    this.arc = first ? 90 + this.size * 0.5 : clamp(d * 0.35, 6, 80);
    this.bulge = (this.i % 2 ? 1 : -1) * d * (first ? 0.16 : 0.08);
    this.newPaint = s.color;
    this.state = 'fly';
  }

  washAt(f: number) {
    const b = this.box;
    return { x: b.x + b.w * f, y: b.y + b.h * (0.5 + 0.42 * Math.sin(f * 17)) };
  }

  update(dt: number, rate: number) {
    const px = this.x;
    const py = this.y;
    let press = 0;
    if (this.state === 'fly') {
      this.t += (dt * rate) / this.fly;
      const t = clamp(this.t, 0, 1);
      const e = ease(t);
      const a = this.from;
      const b = this.to;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.sin(e * Math.PI) * this.bulge;
      this.x = a.x + dx * e - (dy / d) * k;
      this.y = a.y + dy * e + (dx / d) * k;
      this.z = a.z * (1 - e) + Math.sin(e * Math.PI) * this.arc;
      this.size = a.size + (this.newSize - a.size) * Math.min(1, e * 1.4);
      if (t > 0.3) {
        this.paint = this.newPaint;
        this.load = 0.72;
      }
      if (t >= 1) {
        this.state = 'work';
        this.f = 0;
        this.z = 0;
      }
    } else if (this.state === 'work' && this.s) {
      press = 1;
      state.press += this.want === 'wide' ? 3 : 1;
      if (this.s.wash) {
        this.f += (dt * rate) / this.dur;
        const p = this.washAt(clamp(this.f, 0, 1));
        this.x = p.x;
        this.y = p.y;
        washTo(this.s.wash, clamp(this.f, 0, 1));
        this.z = 3;
        press = 0.6;
        if (this.f >= 1) this.next();
      } else if (this.k) {
        const L = this.end;
        const w = this.k.o.width;
        const slow = clamp(Math.min(this.u + w * 0.25, L - this.u + w * 0.2) / (w * 0.9), 0.32, 1);
        this.u = Math.min(L, this.u + (this.s.speed ?? 1000) * slow * dt * rate);
        this.k.paintTo(this.u);
        const p = this.k.at(this.u);
        this.x = p.x + this.s.pg!.x;
        this.y = p.y + this.s.pg!.y;
        this.load = 0.74 - (0.4 * this.u) / this.k.len;
        press = this.s.press ?? 1;
        if (this.u >= L - 0.01) this.next();
      }
    } else {
      this.wait -= dt;
      if (this.wait < -0.35) {
        const hy = this.hy + scrollY;
        const k = 1 - Math.exp(-dt * 1.7);
        this.x += (this.hx - this.x) * k;
        this.y += (hy - this.y) * k;
        this.z += (80 - this.z) * k * 2;
      } else {
        this.z += (34 - this.z) * dt * 5;
        this.y -= 26 * dt;
      }
    }
    const ix = 1 / Math.max(dt, 0.004);
    const k = 1 - Math.exp(-dt * 16);
    this.vx += ((this.x - px) * ix - this.vx) * k;
    this.vy += ((this.y - py) * ix - this.vy) * k;
    const v = Math.hypot(this.vx, this.vy);
    const B = this.len * 0.2 * press * clamp(v / 700, 0.15, 1);
    this.bx += ((v > 5 ? (this.vx / v) * B : 0) - this.bx) * k;
    this.by += ((v > 5 ? (this.vy / v) * B : 0) - this.by) * k;
    this.len += (this.length(this.size) - this.len) * Math.min(1, dt * 14);
    this.az += (this.az0 + clamp(this.vx / 2600, -0.32, 0.32) - this.az) * k * 0.5;
    this.tilt += ((press ? 0.82 : 0.52) - this.tilt) * k * 0.5;
    if (v > 60 && press) {
      const r = Math.atan2(this.vy, this.vx);
      const d = ((((r - this.roll) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2;
      this.roll += d * k * 0.7;
    }
  }

  get seen() {
    const y = this.y - scrollY;
    return this.x > -820 && this.x < innerWidth + 130 && y > -160 && y < innerHeight + 620;
  }
}

function update(dt: number) {
  if (state.paused) return;
  const top = scrollY;
  const vh = innerHeight;
  const end = top + vh >= document.documentElement.scrollHeight - 4;
  state.press = 0;
  let quick = 5;
  const open: CrewTask[] = [];
  for (const t of tasks) {
    if (t.done) continue;
    if (t.bottom < top - 40 && !t.busy && quick > 0) {
      quick--;
      instant(t);
      continue;
    }
    if (!t.wanted && !end && t.top > top + vh * 0.93) continue;
    if (!ready(t)) {
      t.needs.forEach(want);
      continue;
    }
    if (state.still) {
      if (quick-- > 0) instant(t);
      continue;
    }
    if (t.run && t.time) {
      t.age = (t.age || 0) + (dt * state.speed) / t.time;
      const f = Math.min(1, t.age);
      const was = t.was || 0;
      t.run(f, f - was);
      t.was = f;
      if (f >= 1) complete(t);
      continue;
    }
    open.push(t);
  }
  open.sort((a, b) => a.order - b.order || a.top - b.top);
  const free = agents.filter((a) => a.state === 'idle' && a.wait <= 0 && !a.leaving);
  for (const t of open) {
    let best: Agent | undefined;
    let bd = 1e9;
    for (const a of free) {
      if (a.want === t.kind && !a.task) {
        const d = Math.hypot(a.x - (t.x ?? innerWidth / 2), a.y - t.top);
        if (d < bd) {
          bd = d;
          best = a;
        }
      }
    }
    if (best) best.take(t);
  }
  for (const a of agents) {
    const off = a.task && !a.task.swarm && (a.task.bottom < top || a.task.top > top + vh);
    a.update(dt, state.speed * (off ? 3.5 : 1));
  }
  for (let i = agents.length - 1; i >= 0; i--) {
    if (agents[i].temp && agents[i].state === 'idle' && agents[i].wait < -3) agents.splice(i, 1);
  }
  state.activity += (Math.min(1, state.press / 6) - state.activity) * Math.min(1, dt * 10);
}

export const Crew = {
  tasks,
  agents,
  state,
  step,
  add,
  instant,
  update,
  Agent,
  washTo,
  changed: null as (() => void) | null,
  hire(kind: 'brush' | 'wide' | 'pencil', n: number, o?: { temp?: boolean }) {
    for (let i = 0; i < n; i++) agents.push(new Agent(kind, o));
  },
  reset() {
    tasks.length = 0;
    agents.length = 0;
    made = 0;
  },
  waiting: () => tasks.some((t) => !t.done && t.top < scrollY + innerHeight * 0.8 && t.bottom > scrollY),
  progress: (): [number, number] => [tasks.filter((t) => t.done).length, tasks.length],
};
