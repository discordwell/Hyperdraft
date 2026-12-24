/** A blow is pulled onto whoever it strikes, in front or on the bench. Only the one in front took it: Alley Reaper, who strikes others, was sent at him and
 * told for 0, and Forked Lightning asked for its second one apart (2026-12-24). Whom the rules offer is held by `tests/table/test_kindling.py`. */
import { beforeAll, expect, it } from 'vitest';
import { answer, question, thing } from '../../kit/acting';
import { loadGame, type GameModule } from '../../module';
import type { Move } from '../../types';
import type { KinBoard } from './types';

let game: GameModule<KinBoard>;
beforeAll(async () => { game = (await loadGame('kindling')) as unknown as GameModule<KinBoard>; }, 30_000);

const attack = (id: string, targets: string[], more: Partial<Move> = {}): Move => ({ id, label: id, kind: 'attack', source: 'a', targets, modes: [0], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more });
const board = (also?: string[]) => ({ you: { front: 'a', bench: [] }, foe: { front: 'f', bench: ['b1', 'b2'] }, cards: { a: { attacks: [{ name: 'x', also }] } } }) as unknown as KinBoard;
/** What letting go on each of them makes. */
function pulls(moves: Move[], on: KinBoard): Record<string, string> {
  const all = game.moves!(moves, on), hold = { source: 'a', picked: [] };
  return Object.fromEntries([...question(all, hold).spots.keys()].map((spot) => { const got = answer(all, hold, spot, undefined, (m) => game.sole!(m, on)); return [spot, got?.kind === 'move' ? got.move.id : got?.kind ?? '']; }));
}
const [f, b1, b2] = ['f', 'b1', 'b2'].map(thing);

it.each([
  ['at one in front', [attack('one', ['f'])], undefined, { [f]: 'one' }],
  ['at one that is hurt, on the bench', [attack('hurt', ['b2'])], undefined, { [b2]: 'hurt' }],
  ['at the one in front and one more', [attack('with b1', ['f', 'b1']), attack('with b2', ['f', 'b2'])], undefined, { [f]: 'more', [b1]: 'with b1', [b2]: 'with b2' }],
  ['at the one in front and the only other one', [attack('with b1', ['f', 'b1'])], undefined, { [f]: 'with b1', [b1]: 'with b1' }],
  ['at all of them', [attack('rain', ['f'])], ['b1', 'b2'], { [f]: 'rain', [b1]: 'rain', [b2]: 'rain' }],
  ['at the one in front, and a light for one of your own', [attack('scatter', ['f', 'mine'])], undefined, { [f]: 'scatter' }],
  ['at nobody', [attack('candle', [], { placement: 'front_foe' })], undefined, { 'place:front_foe': 'candle', table: 'candle' }],
])('%s', (_, moves, also, made) => expect(pulls(moves, board(also))).toEqual(made));
