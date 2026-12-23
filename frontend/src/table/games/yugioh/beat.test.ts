import { expect, it } from 'vitest';
import type { Beat, Step } from '../../types';
import { patched } from '../../kit/compare';
import { beat } from './beat';
import { clockOf } from './strike';
import type { DuelBoard } from './types';

/** 2026-12-23: a struck monster stood cracked until the life had gone down; and the one that had broken it walked on into the empty middle. */
it('breaks who falls under the blow, before the life goes down, and leaves nobody attacking one that is gone', () => {
  const side = (id: string | null, grave: string[] = []) => ({ monsters: [id], backs: [], hand: [], grave, banished: [], extra: [], life: 8000 });
  const cards = { a: { name: 'Blade', stands: 'atk' }, t: { name: 'Wall', stands: 'atk' } };
  const before = { active: 'you', you: side('a'), foe: side('t'), cards, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, foe: { ...side(null, ['t']), life: 7400 } } as unknown as DuelBoard;
  const beats = [
    { what: 'attack', who: 'you', card: 'a', target: 't' },
    { what: 'clash', card: 'a', target: 't', attack: 1600, against: 1000, to_attacker: 0, to_target: 600 },
    { what: 'hurt', who: 'foe', n: 600, card: 'a' },
    { what: 'destroy', who: 'foe', card: 't', by: 'battle' },
  ];
  const step = { n: 1, by: 'you', kind: 'attack', source: 'a', targets: ['t'], beats, board: after } as unknown as Step<DuelBoard>;
  let board = before;
  const seen = beats.map((raw) => {
    const b = beat(raw, board, step)!;
    board = patched(board, b.set);
    return { what: b.kind, stands: board.foe.monsters[0], life: board.foe.life, fights: !!board.moment };
  });
  expect(seen).toEqual([
    { what: 'attack', stands: 't', life: 8000, fights: true }, { what: 'clash', stands: 't', life: 8000, fights: true },
    { what: 'destroy', stands: null, life: 8000, fights: false }, { what: 'hurt', stands: null, life: 7400, fights: false },
  ]);
});

/** 2026-12-23: a face-down card that was guessed right broke with its back up: nobody saw what it had been. */
it('turns up a card that was guessed right before it breaks, and shows nothing of one that was not', () => {
  const side = (backs: string[], grave: string[] = []) => ({ monsters: [], backs, hand: [], grave, banished: [], extra: [], life: 8000 });
  const back = { kind: 'back', hidden: true, answers: [] };
  const before = { active: 'you', you: side([]), foe: side(['t']), cards: { t: back }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const seen = (right: boolean) => {
    const beats = [{ what: 'guess', who: 'you', card: 't', said: 'attack', right }, ...(right ? [{ what: 'destroy', who: 'foe', card: 't' }] : [])];
    const after = right ? { ...before, foe: side([], ['t']), cards: { t: { kind: 'trap', name: 'Mirror Force', answers: ['attack'] } } } : before;
    const step = { n: 1, by: 'you', kind: 'guess', source: 't', targets: [], beats, board: after } as unknown as Step<DuelBoard>;
    const { cards, foe } = patched(before, beat(beats[0], before, step)!.set);
    return [foe.backs, cards.t.hidden, cards.t.name];
  };
  expect(seen(true)).toEqual([['t'], undefined, 'Mirror Force']);
  expect(seen(false)).toEqual([['t'], true, undefined]);
});

/** 2026-12-23: a monster that attacked the player struck the bare floor, and the life went down a third of a second later, far from it. */
it('takes from a life at the very moment a monster runs into it', () => {
  const side = (id: string | null, life = 8000) => ({ monsters: [id], backs: [], hand: [], grave: [], banished: [], extra: [], life });
  const before = { active: 'you', you: side('a'), foe: side(null, 1600), cards: { a: { name: 'Blade', stands: 'atk' } }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const told = (n: number) => {
    const beats = [{ what: 'clash', card: 'a', target: null, attack: n, to_target: n }, { what: 'hurt', who: 'foe', n, card: 'a' }];
    const step = { n: 1, by: 'you', kind: 'attack', source: 'a', targets: [], beats, board: before } as unknown as Step<DuelBoard>;
    const [blow, falls] = [beat(beats[0], before, step)!, beat(beats[1], before, step)!] as [Beat & Parameters<typeof clockOf>[1], Beat];
    const ms = 500 * blow.lasts!;
    return { late: ms - clockOf(ms, blow).meets, life: falls.set!['foe.life'], whole: clockOf(ms, blow).whole };
  };
  expect(told(1500)).toEqual({ late: 0, life: 100, whole: 500 });
  expect(told(1600)).toEqual({ late: 0, life: 0, whole: 800 });
});

/** 2026-12-23: a monster of theirs came down on the court while it was still held up beside it: one card, seen twice. */
it('lays down the card that was held up, and leaves up a spell that brings another', () => {
  const none = { monsters: [null], backs: [null], hand: [], grave: [], banished: [], extra: [], life: 8000 };
  const before = { active: 'foe', you: none, foe: none, cards: {}, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, foe: { ...none, monsters: ['m'] }, cards: { m: { name: 'Blade' }, s: { name: 'Call' } } } as unknown as DuelBoard;
  const lays = (source: string) => beat({ what: 'land', who: 'foe', card: 'm', stands: 'atk' }, before, { n: 1, by: 'foe', kind: 'summon', source, targets: [], beats: [{ what: 'land', who: 'foe', card: 'm', stands: 'atk' }], board: after } as unknown as Step<DuelBoard>)!.down;
  expect([lays('m'), lays('s')]).toEqual([true, undefined]);
});
