/** When something may be heard, what is, and how loud. The drawing itself is measured in a browser (`frontend/hear.mjs`). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loudness } from './loud';
import type { Palette, Voice } from './types';

/** An audio context as far as this needs one: every node takes everything, and what is started is written down. */
const started: { name: string; gain: number; at: number; loop: boolean; stopped?: boolean }[] = [];
let made = 0, drawn = 0, clock = 0, may = true;
class Param {
  value = 1;
  setValueAtTime = (v: number) => void (this.value = v);
  linearRampToValueAtTime = (v: number) => void (this.value = v);
  setTargetAtTime = (v: number) => void (this.value = v);
  exponentialRampToValueAtTime() {}
  setValueCurveAtTime() {}
  cancelScheduledValues() {}
}
class Node {
  to: Node | null = null;
  buffer: { __name?: string } | null = null;
  loop = false;
  gain = new Param(); frequency = new Param(); Q = new Param(); pan = new Param(); threshold = new Param(); knee = new Param();
  ratio = new Param(); attack = new Param(); release = new Param(); normalize = true; type = ''; curve = null;
  connect(to: Node) { return (this.to = to); }
  setPeriodicWave() {}
  log: (typeof started)[number] | null = null;
  start(at = 0) {
    if (this.buffer?.__name) started.push(this.log = { name: this.buffer.__name, gain: this.to?.gain.value ?? 0, at, loop: this.loop });
  }
  stop() { if (this.log) this.log.stopped = true; }
}
class Context {
  destination = new Node();
  sampleRate = 48_000;
  createGain = () => new Node(); createBiquadFilter = () => new Node(); createOscillator = () => new Node(); createBufferSource = () => new Node();
  createDynamicsCompressor = () => new Node(); createStereoPanner = () => new Node(); createWaveShaper = () => new Node(); createConvolver = () => new Node();
  createPeriodicWave = () => ({});
  createBuffer = (channels: number, length: number, sampleRate: number) => {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { numberOfChannels: channels, length, sampleRate, duration: length / sampleRate, getChannelData: (c: number) => data[c] };
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
  started.length = made = drawn = clock = 0;
  may = true;
  vi.stubGlobal('AudioContext', class extends Context {
    state = 'suspended';
    get currentTime() { return clock; }
    constructor() { super(); made++; }
    resume = async () => { if (may) this.state = 'running'; };
    suspend = async () => { this.state = 'suspended'; };
  });
  vi.stubGlobal('OfflineAudioContext', class extends Context {
    constructor(readonly channels: number, readonly frames: number, sampleRate: number) { super(); this.sampleRate = sampleRate; }
    startRendering = async () => {
      drawn++;
      const buffer = this.createBuffer(this.channels, this.frames, this.sampleRate);
      for (let c = 0; c < this.channels; c++) buffer.getChannelData(c).fill(0.5, 0, 4800);
      return buffer;
    };
  });
  vi.stubGlobal('requestIdleCallback', (go: () => void) => setTimeout(go, 0));
});
afterEach(() => vi.unstubAllGlobals());

const voice = (level: number): Voice => ({ ms: 100, level, draw() {} });
const palette = (voices: Palette['voices'], rooms: string[] = []): Palette => ({
  voices, rooms: Object.fromEntries(['hall', 'storm'].map((name) => [name, { seconds: 1, tail: 0.1, level: -16, draw() {} }])), room: () => rooms,
});
const rest = (ms = 0) => new Promise((done) => setTimeout(done, ms));
async function page() {
  const audio = await import('./index');
  audio.listen();
  const press = async () => {
    window.dispatchEvent(new Event('pointerdown'));
    await vi.waitFor(async () => {
      const before = drawn;
      await rest(30);
      expect(drawn === before && (drawn > 20 || !audio.soundOn())).toBe(true); // all is drawn
    }, 5000);
  };
  return { ...audio, press };
}
async function player(own: Palette | null, rooms: string[] = []) {
  const [{ Player }, { common }] = await Promise.all([import('./player'), import('./common')]);
  const context = new AudioContext();
  await context.resume();
  const made = new Player(context, common, 1);
  made.enter(own, rooms);
  const settled = async () => {
    for (let before = -1; before !== drawn;) {
      before = drawn;
      await rest(40);
    }
  };
  await settled();
  return { player: made, settled };
}

it('nothing is drawn or heard before the first press', async () => {
  const { say, press } = await page();
  say('hit');
  await rest(20);
  expect([drawn, started.length]).toEqual([0, 0]);
  await press();
  say('hit');
  expect(started.map((s) => s.name)).toEqual(['hit']);
});

it('off means that nothing is drawn, and it is remembered', async () => {
  (await page()).switchSound(false);
  vi.resetModules();
  const { soundOn, say, press, switchSound } = await page();
  await press();
  say('hit');
  expect([soundOn(), made, drawn, started.length]).toEqual([false, 0, 0, 0]);
  switchSound(true);
  await press();
  say('hit');
  expect(started).toHaveLength(1);
});

it('the same voice twice at once is one, theirs is softer, and later is heard later', async () => {
  const { player: it } = await player(null);
  it.play({ voice: 'hit' });
  it.play({ voice: 'hit' });
  it.play({ voice: 'hit', after: 0.3 }, true);
  expect(started).toHaveLength(2);
  expect(started[1].at).toBeCloseTo(0.3);
  expect(started[1].gain).toBeLessThan(started[0].gain);
});

it('a voice of the game takes the place of the frame\'s, and one blow of its own is heard in every weight', async () => {
  const { player: it } = await player(palette({ hit: voice(-3), weld: voice(-6) }));
  for (const name of ['hit', 'slam', 'graze', 'weld', 'press']) {
    clock += 1;
    it.play({ voice: name });
  }
  expect(started.map((s) => s.name)).toEqual(['hit', 'hit', 'hit', 'weld', 'press']);
  const [hit, slam, graze] = started.map((s) => s.gain);
  expect(slam).toBeGreaterThan(hit);
  expect(graze).toBeLessThan(hit);
});

it('what is not there in time is not heard late', async () => {
  const { Player } = await import('./player');
  const { common } = await import('./common');
  may = false;
  const context = new AudioContext();
  const it = new Player(context, common, 1);
  it.enter(null, []);
  it.play({ voice: 'press' });
  await rest(20);
  may = true;
  await context.resume();
  it.settleOwed();
  await vi.waitFor(() => expect(started.map((s) => s.name)).toEqual(['press'])); // the first press of all, a moment later
  may = false;
  await context.suspend();
  it.play({ voice: 'hit' });
  await rest(200);
  may = true;
  await context.resume();
  it.settleOwed();
  expect(started).toHaveLength(1);
});

it('a room goes on until the next one is there, and one that stays is not begun again', async () => {
  const own = palette({});
  const { player: it, settled } = await player(own, ['hall']);
  const rooms = () => started.filter((s) => s.loop).map((s) => `${s.name}${s.stopped ? ' gone' : ''}`);
  expect(rooms()).toEqual(['hall']);
  it.enter(own, ['hall', 'storm']);
  await settled();
  expect(rooms()).toEqual(['hall', 'storm']);
  it.enter(own, ['storm']);
  expect(rooms()).toEqual(['hall gone', 'storm']);
  it.enter(null, []);
  expect(rooms()).toEqual(['hall gone', 'storm gone']);
});

it('loudness is what the standard says: a tone of 997 Hz at full scale is -3 LUFS', async () => {
  for (const rate of [48_000, 32_000]) {
    const tone = Float32Array.from({ length: rate * 2 }, (_, i) => Math.sin((2 * Math.PI * 997 * i) / rate));
    const { peak, most, whole } = await loudness([tone], rate);
    expect(peak).toBeCloseTo(0, 1);
    expect(most).toBeCloseTo(-3.01, 1);
    expect(whole).toBeCloseTo(-3.01, 1);
  }
});
