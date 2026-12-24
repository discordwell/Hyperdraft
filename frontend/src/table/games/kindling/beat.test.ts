/** How long what happens in a match has to be seen, late in a long turn of theirs, when all goes faster. */
import { expect, it } from 'vitest';
import { played } from '../../beats';
import { PACE_MS, tellingOf } from '../../pace';
import type { Beat, Step } from '../../types';
import { beat, flight } from './beat';
import type { Card, KinBoard } from './types';

const LATE = 9; // so many parts of the pace have gone by since the person did anything
const card = { name: 'Coinfang', form: 'coinfang', kind: 'creature', size: 'big', art: '', text: '', health: 7, attacks: [{ name: 'Bite', n: 3 }] } as unknown as Card;
const side = (front: string | null, candles: number) => ({ candles, front, bench: [], ghosts: [], hand_size: 3, deck: 9, used: [] });
const board = (mine: string | null, candles: number, health = 7) => ({
  turn: 8, whose: 'foe', deciding: 'main', no_attack_yet: false, you: side(mine, candles), foe: side('b1', 4), cards: { a1: { ...card, health }, b1: card },
}) as unknown as KinBoard;

function blowOf(before: KinBoard, after: KinBoard, beats: Beat[]): number {
  const step = (n: number, more: Partial<Step<KinBoard>>) => ({ n, by: null, kind: '', label: '', source: null, targets: [], placement: null, beats: [], undoes: null, board: before, ...more }) as Step<KinBoard>;
  const steps = [step(0, {}), step(1, {}), step(2, { by: 'foe', kind: 'attack', source: 'b1', beats, board: after })];
  return tellingOf(steps, 2, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: LATE }).beats[0];
}

it('winds up for a candle of yours as long as for a creature of yours', () => {
  const creature = blowOf(board('a1', 3), board('a1', 3, 4), [{ kind: 'attack', id: 'b1', on: 'a1', n: 0 }, { kind: 'hurt', id: 'a1', n: 3 }]);
  const candle = blowOf(board(null, 3), board(null, 2), [{ kind: 'attack', id: 'b1', on: null, n: 0 }, { kind: 'candles', who: 'you', n: 1, left: 2 }]);
  expect(candle).toBeCloseTo(creature);
});

it('says from whom what is hurt without a blow gets it', () => {
  const now = { ...board('a1', 3), you: { ...side('a1', 3), bench: ['a2'] }, foe: { ...side('b1', 4), bench: ['b2'] }, cards: { a1: card, a2: card, b1: card, b2: card } } as unknown as KinBoard;
  const sent = (...beats: object[]) => {
    const step = { n: 1, by: 'you', kind: 'feed', label: '', source: null, targets: [], placement: null, beats, undoes: null, board: now } as unknown as Step<KinBoard>;
    return beats.map((b) => (beat(b as Record<string, unknown>, now, step) as { sends?: object } | null)?.sends);
  };
  const hurt = (id: string, by?: string) => ({ kind: 'hurt', id, n: 2, by }), feeds = { kind: 'feed', id: 'x', to: 'a2' }, fall = { kind: 'fall', id: 'b2' };
  expect(sent(feeds, { kind: 'light', id: 'a2', lights: [] }, hurt('b1', 'a2'))).toEqual([{ from: 'a2', to: 'b1' }, undefined, undefined]);
  expect(sent(feeds, hurt('b1', 'a1'))[0], 'who is fed is not always who does it').toEqual({ from: 'a1', to: 'b1' });
  expect(sent({ kind: 'attack', id: 'a1', on: 'b1', n: 0 }, hurt('b1', 'a1'), hurt('b2', 'a1'), hurt('a1', 'b1')), 'over to the next, and back').toEqual([undefined, { from: 'b1', to: 'b2' }, { from: 'b1', to: 'a1' }, undefined]);
  expect(sent(fall, hurt('a1', 'b2'))).toEqual([{ from: 'b2', to: 'a1' }, undefined]);
  expect(sent(fall, { kind: 'candles', who: 'foe', n: 1, left: 2 }, { kind: 'draw', who: 'you', id: 'x' }, hurt('a1', 'b2')), 'however much comes between').toEqual([undefined, undefined, { from: 'b2', to: 'a1' }, undefined]);
  expect(sent({ kind: 'gone', id: 'g1' }, { kind: 'relight', who: 'foe', n: 1, left: 4 })[0], 'a ghost becomes the flame').toEqual({ from: 'g1', to: 'kin:candle:foe:3' });
  expect(sent({ kind: 'charm', who: 'you', id: 'x' }, hurt('b1')), 'a charm is on its way by itself').toEqual([undefined, undefined]);
});

it('throws back who is struck, and nobody whom a fire takes after the blow', () => {
  const now = board('a1', 3), after = board('a1', 0);
  const beats = [{ kind: 'attack', id: 'b1', on: 'a1', n: 0 }, { kind: 'hurt', id: 'a1', n: 2, by: 'b1' }, { kind: 'hurt', id: 'a1', n: 9 }, { kind: 'fall', id: 'a1' }];
  const step = { n: 1, by: 'foe', kind: 'attack', label: '', source: null, targets: [], placement: null, beats, undoes: null, board: after } as unknown as Step<KinBoard>;
  const [, blow, fire, fall] = beats.map((b) => beat(b, now, step) as unknown as { struck?: boolean; more?: boolean; took?: number });
  expect([blow.struck, blow.more, blow.took]).toEqual([true, false, 2]);
  expect([fire.struck, fire.took, fall.struck]).toEqual([false, 7, false]);
});

it('never sets off before the moment it flies in, however short that is', () => {
  for (let ms = 0; ms <= 1200; ms += 5) {
    const { sets, takes } = flight(ms, 0.45, 160, 300);
    expect(sets).toBeGreaterThanOrEqual(0);
    expect(sets + takes).toBeCloseTo(ms);
  }
});

it('burns a card of theirs on whoever of theirs it is for, or where it leaves its matches, and one that is thrown at you in their hand', () => {
  const now = { ...board('a1', 3), foe: { ...side('b1', 4), bench: ['b2'], cards_to_feed: 1 }, cards: { a1: card, b1: card, b2: card } } as unknown as KinBoard;
  const burnsOn = (who: 'you' | 'foe', more: number, ...beats: object[]) => {
    const all = [{ kind: 'charm', who, id: 'x' }, ...beats], after = { ...now, foe: { ...now.foe, cards_to_feed: more } } as KinBoard;
    return (beat(all[0] as Record<string, unknown>, now, { n: 1, by: who, kind: 'play', label: '', source: 'x', targets: [], placement: null, beats: all, undoes: null, board: after } as unknown as Step<KinBoard>) as { burnsOn?: string | string[] }).burnsOn;
  };
  const light = (id: string) => ({ kind: 'light', id, lights: ['leaf'] });
  expect(burnsOn('foe', 1, { kind: 'rage', id: 'b1', n: 3 }), 'Temper').toEqual(['b1']);
  expect(burnsOn('foe', 3), 'Bellows').toBe('matches');
  expect(burnsOn('foe', 1, { kind: 'hurt', id: 'a1', n: 2 }), 'Firecracker').toBeUndefined();
  expect(burnsOn('foe', 1, light('b1'), light('b2')), 'Morning Dew: between them').toEqual(['b1', 'b2']);
  expect(burnsOn('foe', 1, { kind: 'unlight', id: 'b2', lights: ['leaf'] }, light('b1')), 'Harvest: from one to the other').toEqual(['b2', 'b1']);
  expect(burnsOn('foe', 1, { kind: 'unlight', id: 'a1', lights: ['leaf'] }, light('b1')), 'Light Fingers takes from you').toBeUndefined();
  expect(burnsOn('you', 1, { kind: 'rage', id: 'a1', n: 3 }), 'yours burns where you let go of it').toBeUndefined();
});

it('leaves the stand of who is swallowed empty until the jaws are gone, and then the others close up', () => {
  const now = { ...board('a1', 3), you: { ...side('a1', 3), bench: ['a2', 'a3'] }, cards: { a1: card, a2: card, a3: card, b1: card } } as unknown as KinBoard;
  const beats = [{ kind: 'power', id: 'a1' }, { kind: 'swallow', id: 'a2', by: 'a1' }, { kind: 'heal', id: 'a1', n: 4 }];
  const step = { n: 1, by: 'you', kind: 'power', label: '', source: 'a1', targets: ['a2'], placement: null, beats, undoes: null, board: { ...now, you: { ...now.you, bench: ['a3'] } } } as unknown as Step<KinBoard>;
  expect(played(step, now, beat).map(({ beat: { kind }, board: b }) => [kind, b.you.bench, !!b.cards.a2.swallowed])).toEqual([
    ['power', ['a2', 'a3'], false], ['swallow', ['a2', 'a3'], true], ['heal', ['a3'], true]]);
});

// Call the Pack with one creature among the six: it went into the hand like any card that is drawn (2026-12-24).
it('holds up the one card that was found and came by itself; one that you chose is not', () => {
  const before = { ...board('a1', 3), looking: ['n'], deciding: 'take' } as unknown as KinBoard, found = { ...card, name: 'Rattle' };
  const after = { ...board('a1', 3), you: { ...side('a1', 3), hand: ['n'], hand_size: 4 }, cards: { ...before.cards, n: found } } as unknown as KinBoard;
  const steps = (kind: string) => [{ beats: [], board: before }, { beats: [], board: before }, { kind, source: 'n', beats: [{ kind: 'take', who: 'you', id: 'n' }], board: after }]
    .map((s, n) => ({ n, by: n ? 'you' : null, kind: '', label: '', source: null, targets: [], placement: null, undoes: null, ...s }) as unknown as Step<KinBoard>);
  const told = (kind: string) => tellingOf(steps(kind), 2, { beat }, { others: (s) => s?.kind === 'alone', read: () => true, waited: 0 });
  const fetched = told('alone');
  expect([fetched.turned.map((c) => c?.id), fetched.beats[0] * PACE_MS > 700]).toEqual([['n'], true]);
  expect((fetched.inside[0].board.you.hand ?? [])).toEqual([]); // out of the card held up it goes into the hand
  expect(told('take').turned).toEqual([null]);
  expect(told('take').inside[0].board.you.hand).toEqual(['n']);
});
