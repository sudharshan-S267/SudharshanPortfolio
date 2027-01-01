const VS = `#version 300 es
in vec4 aA; in vec3 aB;
uniform vec2 uView; uniform vec3 uPos,uAxis,uSide,uThird; uniform vec2 uBend,uShift;
uniform float uLen,uSize,uFerrule,uShadow,uScale;
out vec3 vN; out vec2 vT; flat out int vPart; out float vAng;
void main(){
  float t=aA.x, ca=cos(aA.y), sa=sin(aA.y); int part=int(aB.x+.5);
  float along = t*uLen;
  vec3 p = uAxis*along + uSide*(ca*aA.z*uSize) + uThird*(sa*aA.w*uSize);
  float bl=uFerrule*uLen, k=clamp(1.-along/bl,0.,1.);
  p.xy += uBend*(1.-k*k);
  p.z = max(p.z, 0.);
  p*=uScale; p += uPos;
  vN = normalize(uSide*ca*aA.w + uThird*sa*aA.z - uAxis*aB.y*.6);
  vT = vec2(t, clamp(along/bl,0.,1.)); vPart=part; vAng=aA.y;
  vec2 q = p.xy;
  if(uShadow>0.){ q += vec2(.55,.62)*p.z*.5 + uShift*(1.2+p.z*.08); }
  gl_Position = vec4(q.x/uView.x*2.-1., 1.-q.y/uView.y*2., uShadow>0.?0.:-p.z/2400., 1.);
}`;

const FS = `#version 300 es
precision highp float;
in vec3 vN; in vec2 vT; flat in int vPart; in float vAng; out vec4 o;
uniform vec3 uPaint,uHandle,uTip,uHair; uniform float uShadow,uLoad,uAlpha;
float h1(float x){ return fract(sin(x*91.7)*43758.5); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
void main(){
  if(uShadow>0.){ o=vec4(vec3(.03,.03,.10)*uShadow,uShadow)*uAlpha; return; }
  vec3 n=normalize(vN), L=normalize(vec3(-.45,-.62,.72)), H=normalize(L+vec3(0,0,1));
  float d=max(dot(n,L),0.), s=max(dot(n,H),0.), rim=pow(1.-max(n.z,0.),2.5); vec3 c;
  if(vPart==0){
    float st=n1(vAng*14.)*.6+n1(vAng*37.+vT.x*8.)*.4;
    float lv=uLoad+.16*(n1(vAng*9.+3.)-.5);
    float m=smoothstep(lv+.05,lv-.05,vT.y);
    vec3 hair=uHair*(.62+.6*st)*(.45+.75*d);
    vec3 pt=uPaint*(.34+.85*d)*(.82+.32*st)+pow(s,38.)*.75+pow(s,8.)*.10;
    c=mix(hair*mix(1.,.72,smoothstep(.8,1.,vT.y)),pt,m);
  } else if(vPart==1){
    float r=n.x*.55+n.y*.75;
    float e=.42+.40*sin(r*5.2+1.1)+.35*smoothstep(.55,.75,-r)-.25*smoothstep(.35,.8,r);
    float ring=smoothstep(.0,.5,abs(fract(vT.x*46.)-.5));
    c=vec3(.93,.92,.90)*clamp(e,.12,1.15)*(.82+.18*ring)+pow(s,60.)*.8;
  } else {
    vec3 b=vPart==2?uHandle:(vPart==3?uTip:(vPart==4?vec3(.86,.68,.46):vec3(.12,.12,.14)));
    c=b*(.30+.80*d)+pow(s,70.)*.85+pow(s,10.)*.10+rim*vec3(.55,.62,.75)*.22;
  }
  o=vec4(c,1.)*uAlpha;
}`;

type ProfilePoint = [number, number, number, number];

const flat: ProfilePoint[] = [
  [0, 0.4, 0.015, 0], [0.02, 0.47, 0.05, 0], [0.08, 0.52, 0.1, 0], [0.16, 0.52, 0.135, 0], [0.225, 0.49, 0.13, 0],
  [0.225, 0.505, 0.145, 1], [0.25, 0.5, 0.15, 1], [0.31, 0.36, 0.17, 1], [0.36, 0.2, 0.185, 1],
  [0.36, 0.17, 0.17, 2], [0.42, 0.185, 0.185, 2], [0.5, 0.165, 0.165, 2], [0.66, 0.115, 0.115, 2], [0.84, 0.085, 0.085, 2], [0.9, 0.082, 0.082, 2],
  [0.9, 0.084, 0.084, 3], [0.97, 0.078, 0.078, 3], [0.992, 0.05, 0.05, 3], [1, 0, 0, 3],
];
const round: ProfilePoint[] = [
  [0, 0.0, 0.0, 0], [0.02, 0.16, 0.13, 0], [0.07, 0.33, 0.28, 0], [0.13, 0.43, 0.39, 0], [0.19, 0.41, 0.39, 0], [0.225, 0.36, 0.35, 0],
  [0.225, 0.375, 0.375, 1], [0.26, 0.365, 0.365, 1], [0.37, 0.29, 0.29, 1],
  [0.37, 0.26, 0.26, 2], [0.45, 0.31, 0.31, 2], [0.54, 0.27, 0.27, 2], [0.7, 0.17, 0.17, 2], [0.88, 0.11, 0.11, 2],
  [0.88, 0.115, 0.115, 3], [0.96, 0.1, 0.1, 3], [0.99, 0.06, 0.06, 3], [1, 0, 0, 3],
];
const wide: ProfilePoint[] = [
  [0, 0.47, 0.012, 0], [0.03, 0.5, 0.035, 0], [0.12, 0.515, 0.062, 0], [0.24, 0.505, 0.07, 0], [0.3, 0.495, 0.07, 0],
  [0.3, 0.51, 0.082, 1], [0.34, 0.51, 0.085, 1], [0.41, 0.505, 0.085, 1],
  [0.41, 0.49, 0.072, 2], [0.47, 0.47, 0.075, 2], [0.53, 0.32, 0.078, 2], [0.59, 0.13, 0.078, 2], [0.7, 0.095, 0.075, 2], [0.86, 0.115, 0.075, 2],
  [0.86, 0.118, 0.078, 3], [0.96, 0.115, 0.072, 3], [0.99, 0.08, 0.05, 3], [1, 0, 0, 3],
];
const pencil: ProfilePoint[] = [
  [0, 0, 0, 5], [0.03, 0.16, 0.16, 5], [0.03, 0.16, 0.16, 4], [0.105, 0.5, 0.5, 4], [0.105, 0.5, 0.5, 2], [0.9, 0.5, 0.5, 2],
  [0.9, 0.52, 0.52, 1], [0.95, 0.52, 0.52, 1], [0.95, 0.48, 0.48, 3], [0.99, 0.44, 0.44, 3], [1, 0, 0, 3],
];

export type BrushKind = 'flat' | 'round' | 'wide' | 'pencil';

const KIND: Record<BrushKind, [ProfilePoint[], number, number]> = {
  flat: [flat, 0.225, 28],
  round: [round, 0.225, 24],
  wide: [wide, 0.3, 28],
  pencil: [pencil, 0.03, 6],
};

export interface BrushDrawable {
  kind: BrushKind;
  x: number;
  y: number;
  z: number;
  az: number;
  tilt: number;
  roll: number;
  bx?: number;
  by?: number;
  len: number;
  size: number;
  alpha?: number;
  paint: string | number[];
  handle: string | number[];
  tip: string | number[];
  hair?: string | number[];
  load?: number;
}

let gl: WebGL2RenderingContext | null = null;
let cv: HTMLCanvasElement | null = null;
let prog: WebGLProgram | null = null;
let U: Record<string, WebGLUniformLocation | null> = {};
let w = 0;
let h = 0;
let dpr = 1;
const mesh: Partial<Record<BrushKind, { buf: WebGLBuffer; n: number; fer: number }>> = {};

function build() {
  if (!gl) return;
  prog = gl.createProgram()!;
  for (const [t, s] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, FS],
  ] as const) {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getShaderInfoLog(o) || 'Brush shader error');
    }
    gl.attachShader(prog, o);
  }
  gl.bindAttribLocation(prog, 0, 'aA');
  gl.bindAttribLocation(prog, 1, 'aB');
  gl.linkProgram(prog);
  U = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < count; i++) {
    const n = gl.getActiveUniform(prog, i)!.name;
    U[n] = gl.getUniformLocation(prog, n);
  }
  (Object.keys(KIND) as BrushKind[]).forEach((k) => {
    const [pf, fer, seg] = KIND[k];
    const v: number[] = [];
    for (let i = 0; i < pf.length - 1; i++) {
      const a = pf[i];
      const b = pf[i + 1];
      if (a[3] !== b[3] || (a[0] === b[0] && a[1] === b[1])) continue;
      const sl = ((b[1] - a[1]) / Math.max(0.004, b[0] - a[0])) * 0.12;
      for (let s = 0; s < seg; s++) {
        const p = (s / seg) * Math.PI * 2;
        const q = ((s + 1) / seg) * Math.PI * 2;
        const V = (r: ProfilePoint, g: number) => v.push(r[0], g, r[1], r[2], a[3], sl, 0);
        V(a, p);
        V(b, p);
        V(a, q);
        V(a, q);
        V(b, p);
        V(b, q);
      }
    }
    const buf = gl!.createBuffer()!;
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(v), gl!.STATIC_DRAW);
    mesh[k] = { buf, n: v.length / 7, fer };
  });
}

const rgb = (c: string | number[]) =>
  Array.isArray(c) ? c : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: number[]) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return a.map((x) => x / l);
};

export const Brushes = {
  init(el: HTMLCanvasElement): boolean {
    cv = el;
    gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return false;
    build();
    cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
    cv.addEventListener('webglcontextrestored', build);
    return true;
  },
  resize() {
    if (!cv) return;
    w = document.documentElement.clientWidth;
    h = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * dpr;
    cv.height = h * dpr;
  },
  draw(list: BrushDrawable[]) {
    if (!gl || !cv || !prog) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!list.length) return;
    gl.useProgram(prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.uniform2f(U.uView, w, h);

    const set = (b: BrushDrawable) => {
      const m = mesh[b.kind]!;
      gl!.bindBuffer(gl!.ARRAY_BUFFER, m.buf);
      gl!.vertexAttribPointer(0, 4, gl!.FLOAT, false, 28, 0);
      gl!.vertexAttribPointer(1, 3, gl!.FLOAT, false, 28, 16);
      const ct = Math.cos(b.tilt);
      const ax = [Math.cos(b.az) * ct, Math.sin(b.az) * ct, Math.sin(b.tilt)];
      const pr = [-Math.sin(b.roll), Math.cos(b.roll), 0];
      const dt = pr[0] * ax[0] + pr[1] * ax[1];
      const side = unit([pr[0] - ax[0] * dt, pr[1] - ax[1] * dt, -ax[2] * dt]);
      gl!.uniform3f(U.uPos, b.x, b.y, b.z);
      gl!.uniform3fv(U.uAxis, ax);
      gl!.uniform3fv(U.uSide, side);
      gl!.uniform3fv(U.uThird, cross(ax, side));
      gl!.uniform2f(U.uBend, b.bx || 0, b.by || 0);
      gl!.uniform1f(U.uLen, b.len);
      gl!.uniform1f(U.uSize, b.size);
      gl!.uniform1f(U.uFerrule, m.fer);
      gl!.uniform1f(U.uScale, 1 + b.z / 1500);
      gl!.uniform1f(U.uAlpha, b.alpha ?? 1);
      return m.n;
    };

    const soft = list.length > 26 ? 6 : 30;
    gl.disable(gl.DEPTH_TEST);
    gl.uniform1f(U.uShadow, 0.4 / soft);
    for (const b of list) {
      const n = set(b);
      for (let j = 0; j < soft; j++) {
        const a = j * 2.4;
        const r = Math.sqrt((j + 0.5) / soft);
        gl.uniform2f(U.uShift, Math.cos(a) * r, Math.sin(a) * r);
        gl.drawArrays(gl.TRIANGLES, 0, n);
      }
    }

    gl.uniform1f(U.uShadow, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    for (const b of list) {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const n = set(b);
      gl.uniform3fv(U.uPaint, rgb(b.paint));
      gl.uniform3fv(U.uHandle, rgb(b.handle));
      gl.uniform3fv(U.uTip, rgb(b.tip));
      gl.uniform3fv(U.uHair, rgb(b.hair || '#C89A62'));
      gl.uniform1f(U.uLoad, b.load ?? 0.62);
      gl.drawArrays(gl.TRIANGLES, 0, n);
    }
  },
};
