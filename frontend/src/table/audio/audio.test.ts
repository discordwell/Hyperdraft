/** When something may be heard, what is, and how loud. The drawing itself is measured in a browser (`frontend/hear.mjs`). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loudness } from './loud';
import type { Palette, Voice } from './types';

/** An audio context as far as this needs one: every node takes everything, and what is started is written down. */
const started: { name: string; gain: number; at: number; loop: boolean; stopped?: boolean }[] = [];
let made = 0, drawn = 0, clock = 0, wall = 0, may = true;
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
  started.length = made = drawn = clock = wall = 0;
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
  vi.spyOn(performance, 'now').mockImplementation(() => wall); // a busy machine is no slower here
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const voice = (level: number): Voice => ({ ms: 100, level, draw() {} });
const palette = (voices: Palette['voices'], rooms: string[] = []): Palette => ({
  voices, rooms: Object.fromEntries(['hall', 'storm'].map((name) => [name, { seconds: 1, tail: 0.1, level: -16, draw() {} }])), room: () => rooms,
});
const rest = (ms = 0) => new Promise((done) => setTimeout(done, ms));
/** Until so many more takes and rooms are drawn, and laid. */
const until = async (count: number) => {
  await vi.waitFor(() => expect(drawn).toBe(count), { timeout: 15_000, interval: 5 });
  await rest(20);
};
/** Every take of the frame's voices, those left out that a game's own stand for. */
const takesOf = async (left: string[] = []) => {
  const { common } = await import('./common');
  return Object.entries(common.voices).reduce((n, [name, v]) => n + (left.includes(name) ? 0 : v.variants ?? 1), 0);
};
/** Every page that is opened listens to the one window there is: the one before it goes. */
let heard: [string, EventListenerOrEventListenerObject][] = [];
async function page() {
  for (const [type, by] of heard.splice(0)) window.removeEventListener(type, by, true);
  const audio = await import('./index');
  const listens = vi.spyOn(window, 'addEventListener');
  audio.listen();
  heard = listens.mock.calls.map(([type, by]) => [type, by as EventListener]);
  listens.mockRestore();
  const press = async () => {
    window.dispatchEvent(new Event('pointerdown'));
    if (audio.soundOn()) await until(await takesOf());
    else await rest(50);
  };
  return { ...audio, press };
}
async function player(own: Palette | null, rooms: string[] = [], left: string[] = []) {
  const [{ Player }, { common }] = await Promise.all([import('./player'), import('./common')]);
  const context = new AudioContext();
  await context.resume();
  const it = new Player(context, common, 1);
  it.enter(own, rooms);
  await until(await takesOf(left) + Object.keys(own?.voices ?? {}).length + rooms.length);
  return it;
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
  const it = await player(null);
  it.play({ voice: 'hit' });
  it.play({ voice: 'hit' });
  it.play({ voice: 'hit', after: 0.3 }, true);
  expect(started).toHaveLength(2);
  expect(started[1].at).toBeCloseTo(0.3);
  expect(started[1].gain).toBeLessThan(started[0].gain);
});

it('a voice of the game takes the place of the frame\'s, and one blow of its own is heard in every weight', async () => {
  const it = await player(palette({ hit: voice(-3), weld: voice(-6) }), [], ['hit', 'graze', 'slam', 'hurt']);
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
  wall += 200;
  await until(await takesOf());
  may = true;
  await context.resume();
  it.settleOwed();
  expect(started.map((s) => s.name)).toEqual(['press']); // the first of all, a moment later
  may = false;
  await context.suspend();
  it.play({ voice: 'hit' });
  wall += 200;
  may = true;
  await context.resume();
  it.settleOwed();
  expect(started).toHaveLength(1);
});

it('what is asked for before its turn to be drawn has come is drawn at once, and heard at its moment', async () => {
  let turn = () => {};
  vi.stubGlobal('requestIdleCallback', (go: () => void) => void (turn = go)); // a page that is never idle
  const [{ Player }, { common }] = await Promise.all([import('./player'), import('./common')]);
  const context = new AudioContext();
  await context.resume();
  const it = new Player(context, common, 1);
  it.enter(palette({ weld: voice(-6) }), []);
  await rest(20);
  expect(drawn).toBe(1); // the press, and no more
  it.play({ voice: 'weld', after: 0.3 });
  wall += 100;
  await rest(20);
  expect(started.map((s) => s.name)).toEqual(['weld']);
  expect(started[0].at).toBeCloseTo(0.2);
  vi.stubGlobal('requestIdleCallback', (go: () => void) => setTimeout(go, 0));
  turn();
  await until(await takesOf() + 1); // and not once more
});

it('a room goes on until the next one is there, and one that stays is not begun again', async () => {
  const own = palette({});
  const it = await player(own, ['hall']);
  const rooms = () => started.filter((s) => s.loop).map((s) => `${s.name}${s.stopped ? ' gone' : ''}`);
  expect(rooms()).toEqual(['hall']);
  it.enter(own, ['hall', 'storm']);
  await until(drawn + 1);
  expect(rooms()).toEqual(['hall', 'storm']);
  it.enter(own, ['storm']);
  expect(rooms()).toEqual(['hall gone', 'storm']);
  it.enter(null, []);
  expect(rooms()).toEqual(['hall gone', 'storm gone']);
});

it('a sharp first moment does not hold the body of a blow down', async () => {
  vi.stubGlobal('OfflineAudioContext', class extends Context {
    constructor(_: number, readonly frames: number) { super(); }
    startRendering = async () => {
      const buffer = this.createBuffer(1, this.frames, 48_000), data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = 0.12 * Math.sin((2 * Math.PI * 300 * i) / 48_000) * Math.exp(-i / 4800) + (i > 20 && i < 60 ? 0.22 : 0);
      return buffer;
    };
  });
  const { askedOf, drawVoice } = await import('./player');
  for (const level of [0, -3, -8]) {
    const data = (await drawVoice('hit', { ms: 300, level, draw() {} }, 0))!.getChannelData(0);
    const { most, peak } = await loudness([data, data], 48_000); // both loudspeakers
    expect(Math.abs(most - askedOf(level))).toBeLessThan(1);
    expect(peak - most).toBeLessThan(13);
  }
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

it('what waits for its thing is heard as that one touches the table, once, or when it lies there by itself', async () => {
  const { say, touched, press } = await page();
  await press();
  started.length = 0;
  say('hit', { touch: 'a', after: 0.15 });
  say('graze', { touch: 'b', after: 0.15 });
  expect(touched('c')).toBe(false);
  expect(started).toEqual([]);
  expect(touched('a')).toBe(true);
  expect(started.map((s) => s.name)).toEqual(['hit']);
  await vi.waitFor(() => expect(started.map((s) => s.name)).toEqual(['hit', 'graze']));
  expect(touched('b')).toBe(true); // it touches the table later than it was waited for: it has been heard
  expect(touched('b')).toBe(false);
  expect(started).toHaveLength(2);
});

it('a blow that lands later is counted from when its picture begins to move, and that is late on a slow page', async () => {
  const { say, press } = await page();
  await press();
  let frames: (() => void)[] = [];
  vi.stubGlobal('requestAnimationFrame', (go: () => void) => frames.push(go));
  const drawnAt = (ms: number) => {
    [wall, clock] = [ms, ms / 1000];
    const now = frames;
    frames = [];
    now.forEach((go) => go());
  };
  for (const [first, second, lands] of [[8, 16, 0.308], [100, 250, 0.533]]) {
    [wall, clock, started.length] = [0, 0, 0];
    say('hit', { after: 0.3 });
    drawnAt(first);
    drawnAt(second);
    expect(started.map((s) => s.name)).toEqual(['hit']);
    expect(started[0].at).toBeCloseTo(lands, 3);
  }
  say('slam');
  expect(started.map((s) => s.name)).toEqual(['hit', 'slam']); // what is heard now waits for nothing
});

it('a step of the tutorial is heard after what its card sounds like, and never under it', async () => {
  const { say, sayAfterAll, press } = await page();
  await press();
  started.length = 0;
  const at = async (ms: number) => {
    [wall, clock] = [ms, ms / 1000];
    await rest(160); // it asks every 60 ms
  };
  const names = () => started.map((s) => s.name);
  say('hit');
  sayAfterAll('learnt');
  await at(200); // the blow still rings
  say('fall');
  await at(300);
  say('over'); // the pointer goes its way meanwhile
  expect(names()).toEqual(['hit', 'fall', 'over']);
  await at(900);
  await at(1200);
  expect(names()).toEqual(['hit', 'fall', 'over', 'learnt']);
  const off = sayAfterAll('learnt'); // taken back before it was heard
  off();
  await at(2000);
  expect(names()).toHaveLength(4);
});

it('the noise of a place does not come round before the place does', async () => {
  const { Synth } = await import('./synth');
  const synth = new Synth(new OfflineAudioContext(2, 100, 1000), 1, 40, 3);
  await synth.finish(() => null);
  const { buffer } = synth.noise(0, 43) as unknown as { buffer: AudioBuffer };
  expect(buffer.duration).toBeGreaterThanOrEqual(43);
  expect(buffer.getChannelData(0).slice(-1000).some((x) => x !== 0)).toBe(true); // to its end
});
