/** The wall is the largest picture on the screen. While they fed a small one on their bench, card after card, it went back to the one in front after each (2026-12-23). */
import { expect, it } from 'vitest';
import { patched } from '../../kit/compare';
import type { Beat, Step, Who } from '../../types';
import { beat } from './beat';
import { keepsTheWall } from './keeps';
import type { KinBoard } from './types';

const side = (front: string | null, bench: string[]) => ({ candles: 6, front, bench, ghosts: [], hand_size: 4, deck: 9, used: [] });
const being = (form: string) => ({ name: form, form, kind: 'creature', size: 'small', art: '', text: '', health: 5, lights: [], can_become: [] });
const board = { turn: 3, whose: 'foe', turn_of: 'foe', deciding: 'main', you: side('a1', ['a2']), foe: side('b1', ['b2', 'b3']), cards: Object.fromEntries(['a1', 'a2', 'b1', 'b2', 'b3'].map((id) => [id, being(id)])) } as unknown as KinBoard;
const step = (by: Who, kind: string, more: Partial<Step<KinBoard>>, ...beats: object[]) => ({ by, kind, label: '', source: null, targets: [], placement: null, board, undoes: null, ...more, beats }) as unknown as Step<KinBoard>;
const feeds = (by: Who, to: string) => step(by, 'feed', { source: 'x', placement: `mouth_${to}` }, { kind: 'feed', who: by, id: 'x', to }, { kind: 'light', id: to, lights: ['ember'] });
const begins = (who: Who) => step(who === 'foe' ? 'you' : 'foe', 'end', {}, { kind: 'turn', who, turn: 3 });

/** Who has their part of the wall, one after another, as the page is drawn: between two steps, as each begins, and at each of its beats. */
function wall(who: Who, ...told: Step<KinBoard>[]): string[] {
  const steps = told.map((s, n) => ({ ...s, n })), seen: string[] = [];
  const see = (at: Parameters<typeof keepsTheWall>[0]) => {
    const now = keepsTheWall(at)[who] ?? 'front';
    if (seen[seen.length - 1] !== now) seen.push(now);
  };
  steps.forEach((now, n) => {
    see({ steps, step: now, coming: null, beats: [] });
    const coming = steps[n + 1], shown: Beat[] = [];
    if (!coming) return;
    see({ steps, step: now, coming, beats: [] });
    let on = now.board;
    for (const raw of coming.beats) {
      const b = beat(raw, on, coming);
      if (!b) continue;
      on = patched(on, b.set);
      shown.push(b);
      see({ steps, step: now, coming, beats: [...shown] });
    }
  });
  return seen;
}
const blow = step('foe', 'attack', { source: 'b1', targets: ['a1'] }, { kind: 'attack', id: 'b1', on: 'a1', n: 0 }, { kind: 'hurt', id: 'a1', n: 2, by: 'b1' }, { kind: 'unlight', id: 'b2', lights: ['ember'] }, { kind: 'turn', who: 'you', turn: 4 });

it('goes to whoever is fed once, and back once, as the front strikes', () => {
  const grows = step('foe', 'grow', { source: 'b2', placement: 'form_b2' }, { kind: 'grow', who: 'foe', id: 'b2', form: 'b2' });
  const lays = step('foe', 'lay', { source: 'b9' }, { kind: 'lay', who: 'foe', id: 'b9' });
  expect(wall('foe', begins('foe'), feeds('foe', 'b2'), feeds('foe', 'b2'), lays, grows, feeds('foe', 'b2'), blow, begins('foe'))).toEqual(['front', 'b2', 'front']);
});

it('goes on to somebody else who is fed, and stays with them', () => {
  expect(wall('foe', begins('foe'), feeds('foe', 'b2'), feeds('foe', 'b3'), blow)).toEqual(['front', 'b2', 'b3', 'front']);
});

it('is the front’s again when somebody comes there, or the turn goes over without a blow', () => {
  const comes = step('foe', 'step', { source: 'b2' }, { kind: 'front', who: 'foe', id: 'b2' });
  expect(wall('foe', begins('foe'), feeds('foe', 'b2'), comes, begins('you'))).toEqual(['front', 'b2', 'front']);
  expect(wall('foe', begins('foe'), feeds('foe', 'b2'), begins('you'))).toEqual(['front', 'b2', 'front']);
});

it('has two halves: what is fed on one side is nothing to the other', () => {
  expect(wall('you', begins('foe'), feeds('foe', 'b2'), blow)).toEqual(['front']);
  expect(wall('you', begins('you'), feeds('you', 'a2'), feeds('you', 'a2'))).toEqual(['front', 'a2']);
});
