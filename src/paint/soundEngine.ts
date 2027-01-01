/* The sound of bristles on canvas, made from filtered noise. Off until you turn it on. */
let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let band: BiquadFilterNode | null = null;
let on = false;

function start() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AudioCtx();
  const n = ctx.sampleRate * 2;
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    last = last * 0.82 + (Math.random() * 2 - 1) * 0.18;
    d[i] = last * 3;
  }
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.loop = true;
  band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 2200;
  band.Q.value = 0.7;
  gain = ctx.createGain();
  gain.gain.value = 0;
  s.connect(band).connect(gain).connect(ctx.destination);
  s.start();
}

export const Sound = {
  toggle(): boolean {
    if (!ctx) start();
    on = !on;
    ctx?.resume();
    return on;
  },
  update(activity: number, t: number) {
    if (!ctx || !gain || !band) return;
    const swish = 0.55 + 0.45 * Math.sin(t * 9) * Math.sin(t * 3.7 + 1);
    gain.gain.setTargetAtTime(on ? activity * swish * 0.22 : 0, ctx.currentTime, 0.05);
    band.frequency.setTargetAtTime(1500 + 1800 * activity * swish, ctx.currentTime, 0.06);
  },
  reset() {
    on = false;
    if (gain && ctx) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
  },
};
