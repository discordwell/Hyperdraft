/** When something may be heard. What it sounds like is listened to, and measured in a browser (`frontend/hear.mjs`). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Palette, Voice } from './types';

const voice = (): Voice => ({ ms: 100, level: -6, draw() {} });
vi.mock('./common', () => ({ common: { voices: Object.fromEntries(['press', 'hit', 'fall', 'over', 'learnt'].map((name) => [name, voice()])), rooms: {}, room: () => [] } satisfies Palette }));

/** An audio context as far as this needs one: every node takes everything, and what is started is written down. */
const started: { name: string; gain: number; at: number; loop: boolean; stopped?: boolean }[] = [];
let drawn = 0, clock = 0, wall = 0;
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
  started.length = drawn = clock = wall = 0;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.stubGlobal('AudioContext', class extends Context {
    state = 'suspended';
    get currentTime() { return clock; }
    resume = async () => { this.state = 'running'; };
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
  vi.spyOn(performance, 'now').mockImplementation(() => wall);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const names = () => started.map((s) => s.name);
/** So long after the page was opened, on the clock of the sounds too. */
const at = async (ms: number) => {
  [wall, clock] = [ms, ms / 1000];
  await vi.advanceTimersByTimeAsync(200);
};
/** Every page that is opened listens to the one window there is: the one before it goes. */
let heard: [string, EventListenerOrEventListenerObject][] = [];
async function page() {
  for (const [type, by] of heard.splice(0)) window.removeEventListener(type, by, true);
  const audio = await import('./index'), listens = vi.spyOn(window, 'addEventListener');
  audio.listen();
  heard = listens.mock.calls.map(([type, by]) => [type, by as EventListener]);
  listens.mockRestore();
  const press = async () => {
    window.dispatchEvent(new Event('pointerdown'));
    await vi.dynamicImportSettled();
    await vi.advanceTimersByTimeAsync(2000);
    started.length = 0;
  };
  return { ...audio, press };
}

// A browser lets nobody be heard before they have pressed something, and a page that has begun drawing sounds by then is slow for nothing.
it('nothing is drawn or heard before the first press', async () => {
  const { say, press } = await page();
  say('hit');
  await vi.advanceTimersByTimeAsync(2000);
  expect([drawn, started.length]).toEqual([0, 0]);
  await press();
  say('hit');
  expect(names()).toEqual(['hit']);
});

it('off is off, and it is remembered', async () => {
  (await page()).switchSound(false);
  vi.resetModules();
  const { soundOn, say, press, switchSound } = await page();
  await press();
  say('hit');
  expect([soundOn(), drawn, started.length]).toEqual([false, 0, 0]);
  switchSound(true);
  await press();
  say('hit');
  expect(names()).toEqual(['hit']);
});

// 2026-12-29, Kindling on a phone: the ways a card can be used came up under the finger that touched it, one of them not to be had now, and
// the click of that touch fell on it: a card that came up as it should was heard to be refused.
it('what comes up under a finger is not heard as pressed', async () => {
  const { press } = await page();
  await press();
  document.body.innerHTML = '<div class="t-table"><i data-thing="card"></i><button id="way"></button></div>';
  const [card, way] = [document.querySelector('i')!, document.querySelector('#way')!];
  const clicks = (on: Element) => on.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
  card.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  clicks(way);
  expect(names()).toEqual([]);
  way.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  clicks(way);
  expect(names()).toEqual(['press']);
});

// 24, the tutorials: that a step is done has a sound of its own, and the card that did it is heard first.
it('a step of the tutorial is heard after what its card sounds like, and never under it', async () => {
  const { say, sayAfterAll, press } = await page();
  await press();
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
});
