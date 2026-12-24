/** The line of an attack. "You attack Nightreader with Alley Reaper for 0" stood over a blow that had brought down another one on their bench (2026-12-24). */
import { expect, it } from 'vitest';
import type { Beat, Step } from '../../types';
import type { KinBoard, Told } from './types';
import { inside, tell } from './words';

const names = { a: 'Skyfork', f: 'Mossling', b1: 'Rattle', b2: 'Rattle', b3: 'Sip', me: 'Petal' };
const board = { cards: Object.fromEntries(Object.entries(names).map(([id, name]) => [id, { name }])) } as unknown as KinBoard;
const hurt = (id: string, n: number, by = 'a') => ({ kind: 'hurt', id, n, by }), fall = (id: string) => ({ kind: 'fall', id, side: 'foe' }), turn = { kind: 'turn', who: 'foe' };
const attack = (targets: string[], ...beats: object[]) => ({ kind: 'attack', by: 'you', source: 'a', targets, placement: null, label: '', board, beats: [{ kind: 'attack', id: 'a', on: targets[0], n: 0 }, ...beats] }) as unknown as Step<KinBoard>;
/** The line, and what the log says under it. */
const said = (step: Step<KinBoard>) => [tell(step, board), ...(step.beats as unknown as (Beat & Told)[]).map((b) => inside(b, step, board).says).filter(Boolean)];

it.each([
  ['one is hit', attack(['f'], hurt('f', 4), turn), ['attacks Mossling with Skyfork for 4']],
  ['one falls', attack(['f'], hurt('f', 4), fall('f'), turn), ['brings down Mossling with Skyfork']],
  ['only one on their bench is hit', attack(['b1'], hurt('b1', 3), turn), ['attacks Rattle with Skyfork for 3']],
  ['another one is hit too', attack(['f', 'b1'], hurt('f', 4), hurt('b1', 2), turn), ['attacks Mossling for 4 and Rattle for 2 with Skyfork']],
  ['one of the two falls', attack(['f', 'b1'], hurt('f', 4), hurt('b1', 2), fall('b1'), turn), ['brings down Rattle and deals 4 to Mossling with Skyfork']],
  ['both fall', attack(['f', 'b1'], hurt('f', 4), hurt('b1', 2), fall('f'), fall('b1'), turn), ['brings down Mossling and Rattle with Skyfork']],
  ['all are hit', attack(['f'], hurt('f', 6), hurt('b1', 2), hurt('b2', 2), hurt('b3', 2), turn), ['attacks Mossling for 6 and Rattle, another Rattle and Sip for 2 with Skyfork']],
  ['in two blows, and the one hit stings', attack(['f'], hurt('f', 2), hurt('a', 2, 'f'), hurt('f', 2), hurt('a', 2, 'f'), turn), ['attacks Mossling with Skyfork for 4', 'Skyfork takes 2 damage', 'Skyfork takes 2 damage']],
  ['nobody is hurt', attack(['f'], turn), ['attacks Mossling with Skyfork for 0']],
  ['what comes after the turn went over is no part of it', attack(['f'], hurt('f', 4), turn, hurt('b1', 2, 'me'), fall('b1')), ['attacks Mossling with Skyfork for 4', 'Rattle takes 2 damage', 'Rattle falls']],
])('names who was hit and who fell: %s', (_, step, lines) => expect(said(step)).toEqual(lines));
