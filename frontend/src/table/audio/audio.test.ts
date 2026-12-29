/** When something may be heard. What it sounds like is listened to, and measured in a browser (`frontend/hear.mjs`). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Music, Palette, Place, Voice } from './types';

const voice = (): Voice => ({ ms: 100, level: -6, draw() {} });
vi.mock('./common', () => ({ common: { voices: Object.fromEntries(['press', 'hit', 'fall', 'over', 'learnt'].map((name) => [name, voice()])), rooms: {}, room: () => [] } satisfies Palette }));

/** A game with a music of one tone: a stroke on each beat, two in a scene that is `hot`. */
let asked = 0;
const piece: Music = {
  beat: 0.5, beats: 4, gain: 0, scenes: ['calm', 'hot'],
  instruments: { drum: { seconds: 1, draw() {} } },
  scene: (at) => ('board' in at && (at.board as { hot?: boolean }).hot ? 'hot' : 'calm'),
  begin: () => ({ bar: (scene) => (scene === 'hot' ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, 1, 2, 3]).map((at) => ({ on: 'drum', at })) }),
  ends: { holds: [{ on: 'drum', at: 0 }], win: [{ on: 'drum', at: 1 }], loss: [] },
};
vi.mock('../games/depths/sound.ts', () => ({ default: { voices: { own: voice(), ends: { ...voice(), level: 0 }, win: voice() }, rooms: {}, room: () => [], music: async () => (asked++, { default: piece }) } satisfies Palette }));

/** An audio context as far as this needs one: every node takes everything, and what is started is written down. */
const started: { name: string; gain: number; at: number; loop: boolean; stopped?: boolean }[] = [];
let drawn = 0, clock = 0, wall = 0;
const rates: number[] = []; // of what was drawn, in its order: a voice has 48 kHz, a tone of the music 24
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
  playbackRate = new Param(); onended = null;
  disconnect() {}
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
  started.length = rates.length = drawn = clock = wall = asked = 0;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.stubGlobal('AudioContext', class extends Context {
    state = 'suspended';
    private told = new Set<() => void>();
    addEventListener = (_: string, tell: () => void) => void this.told.add(tell);
    removeEventListener = (_: string, tell: () => void) => void this.told.delete(tell);
    get currentTime() { return clock; }
    private turn(state: string) { this.state = state; this.told.forEach((tell) => tell()); }
    resume = async () => this.turn('running');
    suspend = async () => this.turn('suspended');
  });
  vi.stubGlobal('OfflineAudioContext', class extends Context {
    constructor(readonly channels: number, readonly frames: number, sampleRate: number) { super(); this.sampleRate = sampleRate; }
    startRendering = async () => {
      drawn++;
      rates.push(this.sampleRate);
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

const door: Place = { page: 'door' }, match = (hot = false): Place => ({ page: 'match', board: { hot } as never });
const music = () => started.filter((s) => s.name.startsWith('music'));
/** So long it goes on, in steps in which a page would come round to it. */
const go = async (from: number, to: number) => {
  for (let ms = from; ms <= to; ms += 100) {
    [wall, clock] = [ms, ms / 1000];
    await vi.advanceTimersByTimeAsync(100);
  }
};
async function playing(at: Place = match()) {
  const audio = await page();
  audio.enter('depths', at);
  await vi.dynamicImportSettled();
  await audio.press();
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(2000);
  return audio;
}

it('music at 0 costs nothing: it is not fetched, not drawn and not played, and moved to 0 it stops', async () => {
  (await page()).setMusicLoud(0);
  vi.resetModules();
  const { setMusicLoud, musicLoud } = await playing();
  const without = drawn;
  await go(0, 5000);
  expect([musicLoud(), asked, music().length]).toEqual([0, 0, 0]);
  setMusicLoud(0.5);
  await vi.dynamicImportSettled();
  await go(5000, 9000);
  expect([asked, drawn - without]).toEqual([1, 1]);
  expect(music().length).toBeGreaterThan(8);
  setMusicLoud(0);
  await vi.advanceTimersByTimeAsync(1000);
  const [heard, timers] = [music().length, vi.getTimerCount()];
  expect(music().filter((s) => s.at > clock).every((s) => s.stopped)).toBe(true);
  await go(9000, 14000);
  expect([music().length, timers]).toEqual([heard, 0]);
});

it('a page in the background is silent, and its music goes on from there', async () => {
  await playing();
  await go(0, 4000);
  Object.defineProperty(document, 'hidden', { configurable: true, value: true });
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.advanceTimersByTimeAsync(0);
  const heard = started.length;
  expect(vi.getTimerCount()).toBe(0); // the clock of the sounds stands still too: nothing waits for it
  await vi.advanceTimersByTimeAsync(60_000);
  expect(started.length).toBe(heard);
  delete (document as { hidden?: boolean }).hidden;
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.advanceTimersByTimeAsync(0);
  await go(4000, 7000);
  const beats = music().map((s) => s.at);
  expect(beats.length).toBeGreaterThan(heard);
  expect(beats.slice(1).map((at, i) => Math.round((at - beats[i]) * 1000))).toEqual(beats.slice(1).map(() => 500)); // no beat is lost or doubled
});

it('the one switch for all sound mutes the music too, and under the wiki, where it is not in sight, there is none', async () => {
  const { switchSound, restMusic } = await playing();
  await go(0, 3000);
  switchSound(false);
  const heard = music().length;
  expect(heard).toBeGreaterThan(3);
  expect(vi.getTimerCount()).toBe(0);
  await go(3000, 6000);
  expect(music().length).toBe(heard);
  switchSound(true);
  await go(6000, 9000);
  expect(music().length).toBeGreaterThan(heard);
  restMusic(true);
  const before = music().length;
  await go(9000, 12_000);
  expect(music().length).toBe(before);
  restMusic(false);
  await go(12_000, 14_000);
  expect(music().length).toBeGreaterThan(before);
});

it('the sounds of the match are drawn before any of its music, and are heard as loud and as soon under it', async () => {
  const { say, setMusicLoud } = await playing();
  expect(rates.indexOf(24_000)).toBe(8); // five of the frame, three of the game
  await go(0, 4000);
  const sound = () => {
    started.length = 0;
    say('hit');
    say('own');
    return started.filter((s) => !s.name.startsWith('music')).map(({ name, gain, at }) => [name, gain, at - clock]);
  };
  const under = sound();
  setMusicLoud(0);
  await at(6000);
  expect(under).toEqual(sound());
  expect(under).toHaveLength(2);
});

it('a scene comes in with the next bar, and the last page has the end of the music in its own sound', async () => {
  const { enter, say } = await playing(door);
  await go(0, 3000);
  enter('depths', match(true));
  started.length = 0;
  await go(3000, 9000);
  const beats = music().map((s) => s.at), first = beats.findIndex((at, i) => i > 0 && at - beats[i - 1] < 0.3) - 1;
  expect(first).toBeGreaterThanOrEqual(0);
  expect(beats.slice(first, first + 9).map((at) => Math.round((at - beats[first]) * 100))).toEqual([0, 25, 50, 75, 100, 125, 150, 175, 200]);
  const laid = music();
  say('ends');
  // 2026-12-29, Depths lost on film: the page says that the match is over 3.8 s after the blow that ended it, and a heart beat on through that.
  expect(laid.filter((s) => s.at > clock + 0.1).every((s) => s.stopped)).toBe(true);
  started.length = 0;
  enter('depths', match(true));
  await go(9000, 12000);
  expect(music()).toEqual([]);
  enter('depths', { page: 'end', board: {} as never, won: true });
  say('win');
  expect(started.map((s) => [s.name, Math.round((s.at - clock) * 10)])).toEqual([['win', 0], ['music drum', 5]]);
  started.length = 0;
  enter('depths', match()); // Again
  await go(12_000, 14_000);
  expect(music().length).toBeGreaterThan(2);
});
