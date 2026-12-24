/** Whatever is heard has been drawn: a name that no voice has is silent, and nobody would see it. */
import { expect, it } from 'vitest';
import type { Moment } from '../../audio';
import { FRAME } from '../../audio/types';
import { BLOWS } from './blows';
import sound from './sound';
import type { Card, KinBoard } from './types';

const card = { name: 'Sizzle', form: 'sizzle', kind: 'creature', size: 'small', art: '', text: '' } as Card;
const side = (front: string) => ({ candles: 4, front, bench: [], ghosts: [], hand_size: 3, deck: 9, used: [] });
const board = { turn: 3, whose: 'you', deciding: 'main', no_attack_yet: false, you: side('a1'), foe: side('b1'), cards: { a1: card, b1: { ...card, size: 'vast' } } } as unknown as KinBoard;
const heard = (beat: Record<string, unknown>) =>
  sound.hears({ is: 'beat', beat, step: { kind: 'attack', beats: [beat] }, before: board, after: board, theirs: false, usual: [] } as unknown as Moment<KinBoard>);

const LIGHTS = ['ember', 'rain', 'leaf', 'sun', 'moon'];
const KINDS = ['draw', 'take', 'regain', 'lay', 'front', 'feed', 'eat', 'light', 'dye', 'grow', 'shrink', 'blow', 'hurt', 'heal', 'candles', 'relight', 'fall', 'charm', 'place',
  'sleep', 'hold', 'burn', 'guard', 'rage', 'power', 'swallow', 'home', 'back', 'gone', 'unlight'];

it('has a voice for every one of the frame, but for `down`, since its `play` is heard down to the table, and for `deal`, since the frame deals its first hand; and a step of the tutorial sounds the same in every game', () => {
  expect(FRAME.filter((name) => !['down', 'deal', 'learnt'].includes(name) && !(name in sound.voices))).toEqual([]);
});

it('has a voice for everything that happens, on either side', () => {
  for (const kind of KINDS) {
    for (const id of ['a1', 'b1']) {
      const cues = heard({ kind, id, to: id, who: id === 'a1' ? 'you' : 'foe', n: 3, lights: LIGHTS.slice(0, 4), comes: true });
      expect(cues?.length, kind).toBeGreaterThan(0);
      for (const { voice } of cues!) expect(sound.voices, `${kind}: ${voice}`).toHaveProperty(voice);
    }
  }
});

it('is struck harder the more it hurts, with what was thrown at it', () => {
  const by = (n: number) => heard({ kind: 'hurt', id: 'b1', n, struck: true, how: 'Spit' })!.map((c) => c.voice);
  expect([by(1), by(3), by(7)]).toEqual([['graze', 'scorch'], ['hit', 'scorch'], ['slam', 'scorch']]);
  for (const how of Object.keys(BLOWS)) expect(heard({ kind: 'hurt', id: 'b1', n: 3, struck: true, how }), how).toHaveLength(2);
});

it('meets paper on paper where a blow does nothing', () => {
  const voices = (force: number) => heard({ kind: 'blow', id: 'a1', on: 'b1', force })!.map((c) => c.voice);
  expect([voices(0), voices(2)]).toEqual([['leap', 'blocked'], ['leap']]);
});

it('goes back deeper from one of the largest than from any other', () => {
  expect([true, false].map((vast) => heard({ kind: 'shrink', id: 'a1', vast })!.map((c) => c.voice))).toEqual([['dwindle'], ['shrink']]);
});

it('lets a charm of yours be heard as it leaves the hand (`drop`), and not once more as it is played; theirs is heard as it comes', () => {
  const played = (theirs: boolean) => sound.hears({ is: 'move', beat: null, step: { kind: 'play', beats: [] }, before: board, after: board, theirs, usual: [{ voice: 'play' }] } as unknown as Moment<KinBoard>);
  expect([played(false), played(true)]).toEqual([[], [{ voice: 'play' }]]);
});
