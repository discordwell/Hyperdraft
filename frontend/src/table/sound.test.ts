/** What is heard, and when nothing may be. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { heardFirst, heardIn } from './heard';
import type { Beat, Board, Step } from './types';

const board = (you: object = {}, foe: object = {}, imp: object | null = { health: 5 }): Board => ({
  turn: 1, you: { hand: ['bolt'], life: 20, ...you }, foe: { units: imp ? ['imp'] : [], life: 20, hand_size: 3, ...foe },
  cards: { bolt: { name: 'Bolt' }, ...(imp && { imp: { name: 'Imp', ...imp } }) },
});
const step = (kind: string, more: Partial<Step> = {}): Step => ({
  n: 1, by: 'you', kind, label: '', source: null, targets: [], placement: null, board: board(), beats: [], undoes: null, ...more,
});
const heard = (before: Board, after: Board, kind = 'play', beat: Beat | null = null) => heardIn(before, after, step(kind), beat, false).map((h) => h.sound);

it('a move begins with the sound of what it is', () => {
  expect(heardFirst(step('play', { source: 'bolt', board: board({ hand: [] }) }), board())).toBe('play');
  expect(heardFirst(step('play', { source: 'theirs', by: 'foe' }), board())).toBe('play');
  expect(heardFirst(step('lay', { by: 'foe', board: board({}, { hand_size: 2 }) }), board())).toBe('play');
  expect(heardFirst(step('attack', { source: 'imp' }), board())).toBeNull();
  expect(heardFirst(step('end_turn'), board())).toBe('end');
  expect(heardFirst(step('pass'), board())).toBeNull();
  expect(heardFirst(step('pass', { board: { ...board(), turn: 2 } }), board())).toBe('end');
  expect(heardFirst(step('block', { source: 'imp' }), board())).toBe('block');
});

it('the numbers say the rest: a hit, a blow stopped, a guard put up, a fall, a card drawn', () => {
  expect(heard(board(), board({}, { life: 17 }))).toEqual(['hit']);
  expect(heard(board(), board({}, { life: 25 }))).toEqual([]);
  expect(heard(board({ armor: 4 }), board({ armor: 1 }))).toEqual(['blocked']);
  expect(heard(board({ armor: 4 }), board({ armor: 0, life: 18 }))).toEqual(['hit']);
  expect(heard(board({}, {}, { words: ['Shield'] }), board({}, {}, { words: [] }))).toEqual(['blocked']);
  expect(heard(board({ armor: 0 }), board({ armor: 5 }))).toEqual(['block']);
  expect(heard(board(), board({}, {}, null), 'attack')).toEqual(['hit', 'fall']);
  expect(heard(board(), board({}, {}, null))).toEqual(['fall']);
  expect(heard(board(), board({}, { hand_size: 4 }))).toEqual(['draw']);
  expect(heard(board(), board(), 'fight')).toEqual(['hit']);
});

it('one blow is one hit, though a beat for the clash and one for the hurt both show it', () => {
  const beats = [{ what: 'clash' }, { what: 'hurt' }] as unknown as Beat[];
  const seen = (after: Board, beat: Beat) => heardIn(board(), after, step('attack', { beats }), beat, false).map((h) => h.sound);
  expect([...seen(board(), { kind: 'clash' }), ...seen(board({}, { life: 17 }), { kind: 'hurt' })]).toEqual(['hit']);
});

it('a beat may name its own sound, or none', () => {
  const hurts = board({}, { life: 17 });
  expect(heard(board(), hurts, 'play', { kind: 'x', sound: 'win' })).toEqual(['win']);
  expect(heard(board(), hurts, 'play', { kind: 'x', sound: null })).toEqual([]);
  expect(heard(board(), board(), 'play', { kind: 'x', words: 'Countered' })).toEqual(['blocked']);
});

const started: { gain: number; at: number }[] = [];
let made = 0;
beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
  started.length = made = 0;
  vi.stubGlobal('fetch', async () => new Response(new ArrayBuffer(8)));
  vi.stubGlobal('AudioContext', class {
    state = 'running';
    currentTime = 0;
    constructor() { made++; }
    resume = async () => {};
    suspend = async () => { this.state = 'suspended'; };
    decodeAudioData = async () => ({ duration: 0.5, sampleRate: 100, getChannelData: () => new Float32Array([0, 0, 1]) });
    createGain = () => ({ gain: { value: 1 }, connect() {} });
    createBufferSource = () => {
      let gain = { gain: { value: 1 } };
      return { connect: (to: typeof gain) => (gain = to), start: (at: number) => started.push({ gain: gain.gain.value, at }) };
    };
  });
});
afterEach(() => vi.unstubAllGlobals());

async function sounds() {
  const player = await import('./sound');
  const stop = player.listen();
  const press = async () => {
    window.dispatchEvent(new Event('pointerdown'));
    await new Promise((done) => setTimeout(done, 5));
  };
  return { ...player, press, stop };
}

it('nothing is loaded or heard before the first press', async () => {
  const { play, press, stop } = await sounds();
  play('hit');
  expect(made).toBe(0);
  await press();
  play('hit');
  expect(started).toHaveLength(1);
  stop();
});

it('one kind is never heard twice at once, and the other side is quieter', async () => {
  const { play, press, stop } = await sounds();
  await press();
  play('hit');
  play('hit');
  play('fall', { theirs: true });
  expect(started).toHaveLength(2);
  expect(started[1].gain).toBeLessThan(started[0].gain);
  stop();
});

it('the switch is remembered, and off means nothing is even loaded', async () => {
  const before = await sounds();
  before.switchSound(false);
  before.stop();
  vi.resetModules();
  const { soundOn, play, press, switchSound, stop } = await sounds();
  await press();
  play('hit');
  expect([soundOn(), made, started.length]).toEqual([false, 0, 0]);
  switchSound(true);
  await press();
  play('hit');
  expect(started).toHaveLength(1);
  stop();
});
