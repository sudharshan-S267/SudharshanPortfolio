const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float weave(vec2 p){ vec2 q=p*1.55+vec2(vn(p*.05),vn(p.yx*.05))*2.5;
  return (.5+.5*sin(q.x)*sin(q.y))*.7+.3*vn(p*vec2(.35,1.4)); }`;

const STROKE_VS = `#version 300 es
in vec2 aPos; in vec2 aUV; uniform vec2 uSize; out vec2 vP; out vec2 vUV;
void main(){ vP=aPos; vUV=aUV; gl_Position=vec4(aPos/uSize*2.-1.,0,1); }`;

const STROKE_FS = `#version 300 es
precision highp float;
in vec2 vP; in vec2 vUV;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oH;
uniform int uMode;            // 0 pigment, 1 picture, 2 pencil, 3 ribbon, 4 soft shadow, 5 flat fill
uniform float uW,uL,uSeed,uBody,uDry,uRag,uAlpha,uLod,uTime,uMaskOn,uClipRag;
uniform vec3 uC1,uC2,uC3; uniform vec3 uPal[6];
uniform vec4 uMaskRect,uSrcRect,uClip; uniform vec2 uFade;
uniform sampler2D uMask,uSrc;
${NOISE}
void main(){
  float a=1., u=vUV.x, v=vUV.y;
  if(uClip.z>0.){
    vec2 r=(vec2(vn(vP*.09+uSeed),vn(vP.yx*.09+7.))-.5)*uClipRag;
    vec2 q=vP+r, lo=q-uClip.xy, hi=uClip.xy+uClip.zw-q;
    a*=smoothstep(-.6,.6,min(min(lo.x,lo.y),min(hi.x,hi.y)));
  }
  if(uMode==4){
    vec2 d=abs(vP-uSrcRect.xy-uSrcRect.zw*.5)-uSrcRect.zw*.5+uW;
    float s=length(max(d,0.))+min(max(d.x,d.y),0.);
    a=uAlpha*(1.-smoothstep(-uW*.4,uW,s)); oC=vec4(uC1*a,a); oH=vec4(0.); oH.a=0.; return;
  }
  if(uMode==5){ a*=uAlpha; oC=vec4(uC1*a,a); oH=vec4(uBody*a,uTime*a,0,a); return; }

  float px=v*uW*.5;
  float s1=vn(vec2(px*.42+uSeed*17.,u*.005+uSeed)), s2=vn(vec2(px*1.15+uSeed*5.,u*.011));
  float s3=vn(vec2(px*.11+uSeed*3.,u*.0035+uSeed*2.));
  float streak=s1*.55+s2*.45;

  if(uMode==2){
    vec2 q=(vP-uSrcRect.xy)/uSrcRect.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) discard;
    float g=texture(uSrc,q).r; if(uFade.y>uFade.x) a*=1.-smoothstep(uFade.x,uFade.y,vP.y);
    a*=g*uAlpha*smoothstep(1.,.75,abs(v))*(.8+.35*s2);
    if(a<.01) discard;
    oC=vec4(uC1*a,a); oH=vec4(0.,0.,0.,0.); return;
  }

  float sd=v<0.?9.:31.;
  float side=vn(vec2(u*.035,sd+uSeed))*.55+vn(vec2(u*.16,sd*2.+uSeed))*.45;
  float ew=1.-uRag*side;
  a*=smoothstep(ew,ew-min(.5,3./uW),abs(v));
  float e0=(.04+.5*vn(vec2(px*.3,uSeed*3.)))*uRag*uW*1.3, e1=(.02+.9*vn(vec2(px*.34+4.,uSeed*7.)))*uRag*uW*2.2;
  a*=smoothstep(e0-2.5,e0+2.5,u)*smoothstep(e1-3.,e1+3.,uL-u);
  float d=uDry*smoothstep(.3,1.,u/uL);
  float th=mix(-.25,.66,d);
  a*=smoothstep(th-.09,th+.09,streak*.82+weave(vP)*.18);
  if(uFade.y>uFade.x){
    float f=(vP.y-uFade.x)/(uFade.y-uFade.x);
    a*=1.-smoothstep(-.06,.06,f-(.15+.85*(vn(vec2(vP.x*.09,uSeed))*.55+vn(vec2(vP.x*.33,2.))*.45)));
  }
  if(uMaskOn>0.){
    vec2 j=(vec2(vn(vP*.35),vn(vP.yx*.35+3.))-.5)*1.7;
    a*=smoothstep(.35,.65,texture(uMask,(vP+j-uMaskRect.xy)/uMaskRect.zw).r);
  }
  vec3 c;
  if(uMode==1){
    vec2 q=vP+(vec2(s1,s2)-.5)*uLod*3.;
    vec2 uv=(q-uSrcRect.xy)/uSrcRect.zw;
    if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) discard;
    c=textureLod(uSrc,uv,uLod).rgb; a*=smoothstep(.3,.7,texture(uSrc,uv).a);
    c*=1.+(streak-.5)*(.06+.05*uLod);
  } else if(uMode==3){
    float t=clamp(u/uL,0.,.9999)*5.+(s1-.5)*.5+(s3-.5)*.35; t=clamp(t,0.,4.999); int i=int(t);
    c=mix(uPal[i],uPal[i+1],smoothstep(.25,.75,fract(t)));
    c=mix(c,vec3(1.),smoothstep(.68,.9,s1)*.16); c*=.9+.2*s2;
  } else {
    c=mix(uC1,uC2,smoothstep(.35,.72,s3*.6+s1*.4)); c=mix(c,uC3,smoothstep(.62,.86,s1*.7+s2*.3)*.75);
    c*=.93+.14*s2;
  }
  a*=uAlpha;
  if(a<.004) discard;
  float rim=smoothstep(.62,.93,abs(v)/ew)*(uMode==1?.10:.38), blob=exp(-(uL-u)/(uW*.22))*.35;
  float h=uBody*(.36+(s1-.45)*.62+(s2-.45)*.26+(s3-.5)*.4+rim+blob);
  oC=vec4(c*a,a); oH=vec4(max(h,0.02)*a,uTime*a,0.,a);
}`;

const VIEW_VS = `#version 300 es
in vec2 aPos; uniform vec4 uRect; uniform vec2 uView; out vec2 vL;
void main(){ vL=aPos*uRect.zw; vec2 p=(uRect.xy+vL)/uView*2.-1.; gl_Position=vec4(p.x,-p.y,0,1); }`;

const VIEW_FS = `#version 300 es
precision highp float;
in vec2 vL; out vec4 o;
uniform sampler2D uCol,uHgt; uniform vec2 uSize,uDoc; uniform vec3 uBase,uLamp; uniform float uTime,uHas,uPx;
${NOISE}
float H(vec2 p){ return texture(uHgt,p/uSize).r; }
void main(){
  vec2 p=vL, d=p+uDoc; float w=weave(d);
  vec3 lv=vec3(uLamp.xy-p,uLamp.z); vec3 L=normalize(lv);
  float e=.9; float wx=weave(d+vec2(e,0))-w, wy=weave(d+vec2(0,e))-w;
  vec3 base=uBase*(1.-.045*(1.-w));
  vec3 nb=normalize(vec3(-wx*.16,-wy*.16,1.));
  float vig=1.-.05*smoothstep(500.,1500.,length(lv.xy));
  vec3 col=base*mix(1.,dot(nb,L)/L.z,.55);
  if(uHas>0.){
    vec4 c=texture(uCol,p/uSize);
    vec2 ht=texture(uHgt,p/uSize).rg; float h=ht.r;
    float s=max(uPx,.5);
    float hl=H(p-vec2(s,0)),hr=H(p+vec2(s,0)),hu=H(p-vec2(0,s)),hd=H(p+vec2(0,s));
    vec2 g=vec2(hr-hl,hd-hu)/(2.*s)*2.3;
    vec3 n=normalize(vec3(-g+vec2(-wx,-wy)*.05,1.));
    float df=dot(n,L)/L.z;
    vec2 ld=normalize(lv.xy+1e-3);
    float occ=max(0.,H(p+ld*2.6)-h)*.55+max(0.,H(p+ld*5.5)-h)*.3;
    col*=1.-min(occ,.5)*.7;
    float ao=clamp(1.+(h-(hl+hr+hu+hd)*.25)*1.3,.75,1.15);
    vec3 pc=c.a>0.?c.rgb/c.a:vec3(0.);
    float lum=dot(pc,vec3(.3,.6,.1));
    vec3 lit=pc*(.40+.60*clamp(df,.2,1.7))*ao*(1.-min(occ,.4)*.5);
    vec3 hv=normalize(L+vec3(0,0,1)); float nh=max(dot(n,hv),0.);
    float age=c.a>.01?uTime-ht.g/max(c.a,.01):99., wet=.34+.66*exp(-max(age,0.)/3.5);
    float sp=pow(nh,70.)*.8+pow(nh,14.)*.09; sp*=smoothstep(.02,.2,h);
    lit+=vec3(1.,.985,.95)*sp*wet*(.75-.25*lum);
    col=mix(col,lit,c.a);
  }
  o=vec4(col*vig,1.);
}`;

/* GPU Kuwahara Oil + DoG Hatched Pencil shaders for live image preparation */
const PROC_VS = `#version 300 es
in vec2 aPos; out vec2 vUV;
void main(){ vUV=aPos; gl_Position=vec4(aPos*2.-1.,0,1); }`;

const OIL_FS = `#version 300 es
precision highp float;
in vec2 vUV; out vec4 o;
uniform sampler2D uTex; uniform vec2 uTexel; uniform float uRad, uSat, uIsPortrait;
vec3 rgb2hsv(vec3 c){
  vec4 K=vec4(0.,-1./3.,2./3.,-1.), p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));
  vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));
  float d=q.x-min(q.w,q.y), e=1e-10;
  return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)), d/(q.x+e), q.x);
}
vec3 hsv2rgb(vec3 c){
  vec4 K=vec4(1.,2./3.,1./3.,3.); vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);
  return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);
}
vec3 sampleBleed(vec2 uv){
  vec4 s=texture(uTex,uv);
  if(uIsPortrait<.5 || s.a>.35) return s.rgb;
  vec3 acc=vec3(0.); float wsum=0.;
  for(int i=0;i<8;i++){
    float a=float(i)*.785398;
    for(float d=2.;d<=12.;d+=5.){
      vec4 n=texture(uTex,uv+vec2(cos(a),sin(a))*uTexel*d);
      float w=n.a; acc+=n.rgb*w; wsum+=w;
    }
  }
  return wsum>.01 ? acc/wsum : s.rgb;
}
void main(){
  int r=int(uRad);
  vec3 m[4]; vec3 s2[4];
  for(int k=0;k<4;k++){ m[k]=vec3(0.); s2[k]=vec3(0.); }
  float cnt=float((r+1)*(r+1));
  for(int j=-4;j<=4;j++){
    if(abs(j)>r) continue;
    for(int i=-4;i<=4;i++){
      if(abs(i)>r) continue;
      vec3 c=sampleBleed(vUV+vec2(float(i),float(j))*uTexel);
      if(i<=0&&j<=0){ m[0]+=c; s2[0]+=c*c; }
      if(i>=0&&j<=0){ m[1]+=c; s2[1]+=c*c; }
      if(i<=0&&j>=0){ m[2]+=c; s2[2]+=c*c; }
      if(i>=0&&j>=0){ m[3]+=c; s2[3]+=c*c; }
    }
  }
  vec3 bestM=m[0]/cnt; float minV=1e9;
  for(int k=0;k<4;k++){
    vec3 mk=m[k]/cnt;
    vec3 vk=max(s2[k]/cnt-mk*mk,0.);
    float v=vk.r+vk.g+vk.b;
    if(v<minV){ minV=v; bestM=mk; }
  }
  if(uSat!=1.){
    vec3 hsv=rgb2hsv(bestM);
    hsv.y=clamp(hsv.y*uSat,0.,1.);
    bestM=hsv2rgb(hsv);
  }
  float al=uIsPortrait>.5 ? clamp((texture(uTex,vUV).a-.35)/.4,0.,1.) : 1.;
  o=vec4(bestM,al);
}`;

const PENCIL_FS = `#version 300 es
precision highp float;
in vec2 vUV; out vec4 o;
uniform sampler2D uTex; uniform vec2 uTexel, uRes; uniform float uTone, uIsPortrait;
${NOISE}
float lum(vec2 uv){
  vec4 s=texture(uTex,uv);
  float g=dot(s.rgb,vec3(.299,.587,.114));
  return uIsPortrait>.5 ? mix(1.,g,s.a) : g;
}
float blurL(vec2 uv, float rad){
  float acc=0., ws=0.;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){
    float w=exp(-float(x*x+y*y)/4.5);
    acc+=lum(uv+vec2(float(x),float(y))*uTexel*rad)*w; ws+=w;
  }
  return acc/ws;
}
void main(){
  float a=blurL(vUV, .9);
  float b=blurL(vUV, 2.2);
  float line=pow(clamp((b-a)*15.-.08,0.,1.),.8);
  vec2 px=vUV*uRes;
  float wob=vn(px*.03)*45.;
  float hatch=pow(.5+.5*sin((px.x*.8+px.y+wob)*.85),1.5);
  float shade=clamp((.42-blurL(vUV,3.2))*2.2,0.,1.)*hatch*uTone*1.8;
  float grain=.75+.45*vn(px*.55);
  float al=texture(uTex,vUV).a;
  float dark=uIsPortrait>.5 ? clamp((.18-a)*6.5,0.,1.)*.72 : 0.;
  float outV=clamp(max(max(line,shade),dark)*grain,0.,1.);
  if(uIsPortrait>.5){
    float edge=0.;
    for(int i=0;i<4;i++){
      float ang=float(i)*1.5708;
      edge=max(edge, abs(al-texture(uTex,vUV+vec2(cos(ang),sin(ang))*uTexel*1.8).a));
    }
    outV*=smoothstep(.15,.65,al);
    outV=max(outV,edge*.8*grain);
  }
  o=vec4(outV,outV,outV,1.);
}`;

const HEX: Record<string, number[]> = {};
export const rgb = (h: string | number[]): number[] =>
  Array.isArray(h)
    ? h
    : HEX[h] || (HEX[h] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));

let gl: WebGL2RenderingContext;
let canvas: HTMLCanvasElement;
let P1: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
let P2: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
let POil: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
let PPencil: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
let quad: WebGLBuffer;
let ribbon: WebGLBuffer;
let blank: WebGLTexture;
let pad = 0;
let viewW = 0;
let viewH = 0;
let ratio = 1;
let buf = new Float32Array(4096);
const paintings: Painting[] = [];
let dirty = true;
let lastWet = -9;
export const lamp = { x: 0.3, y: 0.1, tx: 0.3, ty: 0.1 };

function program(vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [t, s] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getShaderInfoLog(o) || 'Shader compile error');
    }
    gl.attachShader(p, o);
  }
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.bindAttribLocation(p, 1, 'aUV');
  gl.linkProgram(p);
  const u: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i)!.name.replace('[0]', '');
    u[a] = gl.getUniformLocation(p, a);
  }
  return { p, u };
}

function texture(
  w: number,
  h: number,
  ifmt: number,
  fmt: number,
  type: number,
  data?: TexImageSource | null,
  mip = false
) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (data) gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, fmt, type, data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

const images = new Map<string, WebGLTexture>();
const loadedUrls = new Map<string, HTMLImageElement>();

export async function decodePicture(
  key: string,
  url: string,
  opts: { isPortrait?: boolean; radius?: number; tone?: number } = {}
): Promise<void> {
  if (images.has(`${key}:paint`) && images.has(`${key}:pencil`)) return;
  let im = loadedUrls.get(url);
  if (!im) {
    im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = url;
    await im.decode();
    loadedUrls.set(url, im);
  }
  const targetW = opts.isPortrait ? 900 : 960;
  const w = Math.min(targetW, im.naturalWidth || targetW);
  const h = Math.round(((im.naturalHeight || w) * w) / (im.naturalWidth || w));

  // Upload source image to temporary texture
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const srcTex = texture(0, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im, false);

  const renderPass = (
    progObj: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> },
    setUniforms: () => void,
    mip: boolean
  ) => {
    const outTex = texture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, false);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, outTex, 0);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.useProgram(progObj.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.disableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, srcTex);
    gl.uniform1i(progObj.u.uTex, 0);
    gl.uniform2f(progObj.u.uTexel, 1 / w, 1 / h);
    setUniforms();
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.deleteFramebuffer(fbo);
    if (mip) {
      gl.bindTexture(gl.TEXTURE_2D, outTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return outTex;
  };

  if (!images.has(`${key}:paint`)) {
    const paintTex = renderPass(
      POil,
      () => {
        gl.uniform1f(POil.u.uRad, opts.radius ?? (opts.isPortrait ? 4 : 2));
        gl.uniform1f(POil.u.uSat, opts.isPortrait ? 1.22 : 1.08);
        gl.uniform1f(POil.u.uIsPortrait, opts.isPortrait ? 1 : 0);
      },
      true
    );
    images.set(`${key}:paint`, paintTex);
  }

  if (!images.has(`${key}:pencil`)) {
    const pencilTex = renderPass(
      PPencil,
      () => {
        gl.uniform2f(PPencil.u.uRes, w, h);
        gl.uniform1f(PPencil.u.uTone, opts.tone ?? (opts.isPortrait ? 0.28 : 0.14));
        gl.uniform1f(PPencil.u.uIsPortrait, opts.isPortrait ? 1 : 0);
      },
      false
    );
    images.set(`${key}:pencil`, pencilTex);
  }

  gl.deleteTexture(srcTex);
}

function getPicture(key: string, layer: 'paint' | 'pencil'): WebGLTexture {
  return images.get(`${key}:${layer}`) || blank;
}

export const now = () => performance.now() / 1000;

export class Painting {
  el: HTMLElement;
  base: number[];
  x = 0;
  y = 0;
  w = 0;
  h = 0;
  scale = 1;
  tw = 0;
  th = 0;
  col: WebGLTexture | null = null;
  hgt: WebGLTexture | null = null;
  fbo: WebGLFramebuffer | null = null;
  mask: WebGLTexture | null = null;
  maskRect: [number, number, number, number] = [0, 0, 1, 1];

  constructor(el: HTMLElement, base: string | number[]) {
    this.el = el;
    this.base = rgb(base);
    this.measure();
    paintings.push(this);
  }
  measure() {
    const r = this.el.getBoundingClientRect();
    this.x = r.left + scrollX;
    this.y = r.top + scrollY;
    this.w = r.width;
    this.h = r.height;
  }
  alloc() {
    if (this.fbo) return;
    const cap = 9e6;
    this.scale = Math.min(ratio, Math.sqrt(cap / Math.max(1, this.w * this.h)), gl.getParameter(gl.MAX_TEXTURE_SIZE) / Math.max(1, this.h));
    this.tw = Math.max(1, Math.round(this.w * this.scale));
    this.th = Math.max(1, Math.round(this.h * this.scale));
    this.col = texture(this.tw, this.th, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    this.hgt = texture(this.tw, this.th, gl.RG16F, gl.RG, gl.HALF_FLOAT);
    this.fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.col, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.hgt, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  free() {
    if (this.fbo) {
      gl.deleteTexture(this.col);
      gl.deleteTexture(this.hgt);
      gl.deleteFramebuffer(this.fbo);
    }
    if (this.mask) gl.deleteTexture(this.mask);
    this.fbo = this.mask = this.col = this.hgt = null;
  }
}

export interface StrokeOptions {
  width?: number;
  mode?: number;
  c?: (string | number[])[];
  pal?: (string | number[])[];
  body?: number;
  dry?: number;
  rag?: number;
  alpha?: number;
  lod?: number;
  smooth?: boolean;
  clipRag?: number;
  clip?: [number, number, number, number];
  fade?: [number, number];
  rect?: [number, number, number, number];
  masked?: boolean;
  src?: [string, 'paint' | 'pencil'];
  live?: boolean;
  press?: number;
}

let seedN = 1;
export class Stroke {
  pg: Painting;
  o: Required<Pick<StrokeOptions, 'width' | 'mode' | 'c' | 'body' | 'dry' | 'rag' | 'alpha' | 'lod' | 'smooth' | 'clipRag'>> & StrokeOptions;
  seed: number;
  u = 0;
  live: boolean;
  pts: [number, number][] = [];
  step = 3;
  len = 1;
  N: [number, number][] = [];

  constructor(painting: Painting, pts: [number, number][], o: StrokeOptions = {}) {
    this.pg = painting;
    this.o = Object.assign(
      {
        width: 40,
        mode: 0,
        c: ['#000000', '#000000', '#000000'],
        body: 1,
        dry: 0.25,
        rag: 0.16,
        alpha: 1,
        lod: 0,
        smooth: true,
        clipRag: 0,
      },
      o
    );
    this.seed = ((seedN = (seedN * 16807) % 2147483647) / 2147483647) * 40;
    this.live = !!o.live;
    this.setPath(this.o.smooth ? curve(pts) : pts);
  }
  setPath(pts: [number, number][]) {
    const step = Math.max(2.5, Math.min(9, this.o.width * 0.12));
    const out: [number, number][] = [pts[0]];
    let last = pts[0];
    let left = step;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1];
      const b = pts[i];
      let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (d >= left) {
        const t = left / d;
        a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        out.push(a);
        d -= left;
        left = step;
      }
      left -= d;
      last = b;
    }
    if (out.length < 2) out.push([last[0] + 0.01, last[1]]);
    this.pts = out;
    this.step = step;
    this.len = (out.length - 1) * step;
    this.N = [];
    for (let i = 0; i < out.length; i++) this.N.push(this.normal(i));
  }
  normal(i: number): [number, number] {
    const p = this.pts;
    const r = Math.max(1, Math.round((this.o.width * 0.1) / this.step));
    const a = p[Math.max(0, i - r)];
    const b = p[Math.min(p.length - 1, i + r)];
    const x = b[0] - a[0];
    const y = b[1] - a[1];
    const l = Math.hypot(x, y) || 1;
    return [-y / l, x / l];
  }
  at(u: number) {
    const f = Math.max(0, Math.min(this.pts.length - 1.001, u / this.step));
    const i = f | 0;
    const t = f - i;
    const a = this.pts[i];
    const b = this.pts[i + 1];
    const n = this.N[i];
    const m = this.N[i + 1];
    return {
      x: a[0] + (b[0] - a[0]) * t,
      y: a[1] + (b[1] - a[1]) * t,
      nx: n[0] + (m[0] - n[0]) * t,
      ny: n[1] + (m[1] - n[1]) * t,
    };
  }
  half(u: number) {
    const W = this.o.width;
    const k = Math.min(1, u / (W * 0.3));
    const e = this.live ? 1 : Math.min(1, (this.len - u) / (W * 0.3));
    return W * 0.5 * (0.8 + 0.2 * Math.sqrt(Math.max(0, Math.min(k, e)))) * (1 + 0.035 * Math.sin(u * 0.021 + this.seed));
  }
  paintTo(u1: number) {
    u1 = Math.min(u1, this.len);
    const u0 = this.u;
    if (u1 <= u0 + 0.01) return;
    const us = [u0];
    for (let k = Math.floor(u0 / this.step) + 1; k * this.step < u1 - 0.01; k++) us.push(k * this.step);
    us.push(u1);
    if (us.length * 8 > buf.length) buf = new Float32Array(us.length * 16);
    let j = 0;
    for (const u of us) {
      const p = this.at(u);
      const h = this.half(u);
      buf[j++] = p.x + p.nx * h;
      buf[j++] = p.y + p.ny * h;
      buf[j++] = u;
      buf[j++] = 1;
      buf[j++] = p.x - p.nx * h;
      buf[j++] = p.y - p.ny * h;
      buf[j++] = u;
      buf[j++] = -1;
    }
    this.u = u1;
    lay(this.pg, this.o, buf.subarray(0, j), j / 4, this.live ? 1e6 : this.len, this.seed);
  }
}

function lay(pg: Painting, o: Stroke['o'], data: Float32Array, count: number, len: number, seed: number) {
  pg.alloc();
  const { p, u } = P1;
  gl.useProgram(p);
  gl.bindFramebuffer(gl.FRAMEBUFFER, pg.fbo);
  gl.viewport(0, 0, pg.tw, pg.th);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, ribbon);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
  gl.uniform2f(u.uSize, pg.w, pg.h);
  gl.uniform1i(u.uMode, o.mode);
  gl.uniform1f(u.uW, o.width);
  gl.uniform1f(u.uL, len);
  gl.uniform1f(u.uSeed, seed);
  gl.uniform1f(u.uBody, o.body);
  gl.uniform1f(u.uDry, o.dry);
  gl.uniform1f(u.uRag, o.rag);
  gl.uniform1f(u.uAlpha, o.alpha);
  gl.uniform1f(u.uLod, o.lod);
  gl.uniform1f(u.uTime, now());
  gl.uniform3fv(u.uC1, rgb(o.c[0]));
  gl.uniform3fv(u.uC2, rgb(o.c[1] || o.c[0]));
  gl.uniform3fv(u.uC3, rgb(o.c[2] || o.c[0]));
  if (o.pal) gl.uniform3fv(u.uPal, o.pal.flatMap(rgb));
  gl.uniform4fv(u.uClip, o.clip || [0, 0, 0, 0]);
  gl.uniform1f(u.uClipRag, o.clipRag || 0);
  gl.uniform2fv(u.uFade, o.fade || [0, 0]);
  gl.uniform4fv(u.uSrcRect, o.rect || [0, 0, 1, 1]);
  gl.uniform1f(u.uMaskOn, o.masked && pg.mask ? 1 : 0);
  gl.uniform4fv(u.uMaskRect, pg.maskRect || [0, 0, 1, 1]);
  gl.uniform1i(u.uMask, 0);
  gl.uniform1i(u.uSrc, 1);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, pg.mask || blank);
  const src = o.src ? getPicture(...o.src) : blank;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, src);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);
  gl.activeTexture(gl.TEXTURE0);
  dirty = true;
  lastWet = now();
}

export function box(pg: Painting, x: number, y: number, w: number, h: number, o: StrokeOptions) {
  const d = new Float32Array([x, y, 0, -1, x + w, y, w, -1, x, y + h, 0, 1, x + w, y + h, w, 1]);
  lay(pg, Object.assign({ width: 1, mode: 0, body: 0.1, dry: 0, rag: 0, alpha: 1, lod: 0, smooth: true, clipRag: 0, c: ['#ffffff'] }, o), d, 4, w, 1);
}

export const shadow = (pg: Painting, x: number, y: number, w: number, h: number, blur: number, alpha: number, color = '#070B3A') =>
  box(pg, x - blur, y - blur, w + blur * 2, h + blur * 2, {
    mode: 4,
    width: blur,
    alpha,
    c: [color],
    rect: [x - blur * 0.2, y - blur * 0.2, w + blur * 0.4, h + blur * 0.4],
  });

export function curve(p: [number, number][]): [number, number][] {
  if (p.length < 3) return p;
  const out: [number, number][] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i];
    const b = p[i];
    const c = p[i + 1];
    const d = p[i + 2] || c;
    const n = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 8));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
        0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3),
      ]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

function view(pg: Painting, ox: number, oy: number, vw: number, vh: number, lx: number, ly: number, t: number) {
  const { p, u } = P2;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(0);
  gl.disableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform4f(u.uRect, pg.x + ox, oy, pg.w, pg.h);
  gl.uniform2f(u.uView, vw, vh);
  gl.uniform2f(u.uSize, pg.w, pg.h);
  gl.uniform2f(u.uDoc, pg.x, pg.y);
  gl.uniform3fv(u.uBase, pg.base);
  gl.uniform3f(u.uLamp, lx, ly, 520);
  gl.uniform1f(u.uTime, t);
  gl.uniform1f(u.uHas, pg.fbo ? 1 : 0);
  gl.uniform1f(u.uPx, pg.fbo ? 1 / pg.scale : 1);
  gl.uniform1i(u.uCol, 0);
  gl.uniform1i(u.uHgt, 1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, pg.hgt || blank);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, pg.col || blank);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

let seenY = -1;

export const Paint = {
  init(el: HTMLCanvasElement): boolean {
    canvas = el;
    const ctx = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!ctx) return false;
    gl = ctx;
    this.setup();
    return true;
  },
  setup() {
    gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    P1 = program(STROKE_VS, STROKE_FS);
    P2 = program(VIEW_VS, VIEW_FS);
    POil = program(PROC_VS, OIL_FS);
    PPencil = program(PROC_VS, PENCIL_FS);
    quad = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    ribbon = gl.createBuffer()!;
    blank = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    images.clear();
  },
  resize() {
    if (!canvas) return;
    viewW = document.documentElement.clientWidth;
    pad = Math.round(innerHeight * 0.16);
    viewH = innerHeight + pad * 2;
    ratio = Math.min(devicePixelRatio || 1, viewW < 700 ? 1.75 : 2);
    canvas.width = Math.round(viewW * ratio);
    canvas.height = Math.round(viewH * ratio);
    canvas.style.width = viewW + 'px';
    canvas.style.height = viewH + 'px';
    dirty = true;
  },
  render(force = false) {
    if (!gl || !canvas) return;
    const t = now();
    const y = scrollY;
    lamp.x += (lamp.tx - lamp.x) * 0.06;
    lamp.y += (lamp.ty - lamp.y) * 0.06;
    const moving = Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > 0.002;
    if (!force && !dirty && !moving && y === seenY && t - lastWet > 9) return;
    dirty = false;
    seenY = y;
    const top = Math.max(0, Math.min(y - pad, document.documentElement.scrollHeight - viewH));
    canvas.style.transform = `translate3d(0,${top}px,0)`;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.clearColor(0.945, 0.95, 0.94, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const L = [lamp.x * viewW, y + lamp.y * innerHeight];
    for (const pg of paintings) {
      if (pg.y < top + viewH && pg.y + pg.h > top) {
        view(pg, 0, pg.y - top, viewW, viewH, L[0] - pg.x, L[1] - pg.y, t);
      }
    }
  },
  snapshot(pg: Painting, x: number, y: number, w: number, h: number, s = 2) {
    const W = Math.round(w * s);
    const H = Math.round(h * s);
    const t = texture(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    const f = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    view(pg, -pg.x - x, -y, w, h, x + w * 0.2, y - 80, now());
    const px = new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.deleteFramebuffer(f);
    gl.deleteTexture(t);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d')!;
    const im = c.createImageData(W, H);
    for (let r = 0; r < H; r++) im.data.set(px.subarray((H - 1 - r) * W * 4, (H - r) * W * 4), r * W * 4);
    c.putImageData(im, 0, 0);
    dirty = true;
    return cv;
  },
  maskFrom: (cv: HTMLCanvasElement) => texture(0, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv),
  decodePicture,
  Painting,
  Stroke,
  box,
  shadow,
  curve,
  now,
  paintings,
  lamp,
  clear() {
    paintings.forEach((p) => p.free());
    paintings.length = 0;
    dirty = true;
  },
  touch() {
    dirty = true;
  },
  get lost() {
    return gl ? gl.isContextLost() : false;
  },
};
