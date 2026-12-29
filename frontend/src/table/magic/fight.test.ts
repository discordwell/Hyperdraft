/** Who stands where in a fight, and with which number: what one looks at moves nobody, and nothing is pressed by accident. */
import { hardOf, rowOf } from './struck';
import { expect, it } from 'vitest';
import { answer, question, thing } from '../kit/acting';
import type { Move, Step } from '../types';
import { standsBeside, type Laid } from './beside';
import { between, lays, withLaid } from './lay';
import { standAside, widest } from './ranks';
import { magic } from './rules';
import { clockOf } from './clock';
import { blowOf, goes, type Way } from './strikes';
import { athome, fightOf, lastTold, weighed, type Combat, type Lane, type MagicBoard } from './shape';

const lane = (attacker: string, more: Partial<Lane> = {}): Lane => ({ attacker, at: 'p2', blockers: [], dies: false, kills: [], through: 1, ...more });
const fight = (stage: Combat['stage'], ...lanes: Lane[]): Combat => ({ by: 'you', stage, lanes, result: null, could: [] });

// The promise (2026-12-22): one looks at a move in a fight, and only what it changes looks different.
it('what is looked at in a fight moves nobody: the ninja stands where the other goes back, and who is taken back waits at home', () => {
  const then = weighed(fight('blocked', lane('a'), lane('b'), lane('c')), fight('blocked', lane('b'), lane('ninja', { through: 5 })));
  expect(then!.lanes.map((l) => [l.attacker, l.instead, l.through])).toEqual([['a', 'ninja', 5], ['b', undefined, 1], ['c', undefined, 0]]);
  const row = [{ id: 'a', ghost: false }, { id: 'b', ghost: false }], now = fight('attacked', lane('x', { blockers: ['b'] }));
  expect(athome(row, now, now)).toEqual([row[0]]);
  expect(athome(row, now, fight('attacked', lane('x')))).toEqual([row[0], { id: 'b', ghost: true }]);
  expect(fightOf({ combat: fight('done', lane('a')) } as MagicBoard)).toBeNull(); // and after the blows all are in their rows again
});

// 2026-12-24: on an attacker for whom she gave up three others stood 7, 0, 8, 0, 9.
it('a fight keeps every number it had while they choose something of their own, unless who stands in the way has changed', () => {
  const told = (foe: number, ...lanes: Lane[]): Combat => ({ ...fight('blocked', ...lanes), result: { you: 20, foe, dies: [] } }), open = (more: Partial<Lane> = {}) => fight('blocked', lane('a', { through: null, ...more }));
  const shown = (...fights: Combat[]) => { const all = fights.map((combat, n) => ({ n, board: { turn: 6, combat } })) as unknown as Step<MagicBoard>[], n = all.length - 1, is = lastTold(fightOf(all[n].board), all, n)!; return [is.lanes[0].through, is.result?.foe]; };
  expect(shown(told(13, lane('a', { through: 7 })), open())).toEqual([7, 13]);
  expect(shown(told(13, lane('a', { through: 7 })), open(), told(12, lane('a', { through: 8 })))).toEqual([8, 12]);
  expect(shown(told(13, lane('a', { through: 7 })), open({ blockers: ['x'] }))[0]).toBeNull();
});

// 2026-12-22: thirteen attackers in one line were 21 pixels wide each on a phone, and nothing could be blocked.
it('a crowd breaks into lines, nobody at home stands in a lane, and who guards keeps its side while another goes out', () => {
  expect([1, 2, 3].map((k) => widest(Array(13).fill(1), k))).toEqual([13, 7, 5]);
  const stays = (...at: number[]) => at.map((n) => ({ wide: 1, at: n })), one = { stays: [], out: [0], all: 1 };
  const { attack, left, right } = standAside({ stays: stays(0, 2, 3), out: [1], all: 4 }, { stays: stays(0, 1), out: [], all: 2 }, 1);
  expect([attack.map((s) => s.side), left, right]).toEqual([['left', 'right', 'right'], 1, 2]);
  const guards = (out: number[], ...at: number[]) => standAside(one, { stays: stays(...at), out, all: 4 }, 1).guard.map((s) => s.side), before = guards([], 0, 1, 2, 3);
  expect(guards([1], 0, 2, 3)).toEqual([before[0], before[2], before[3]]);
});

// 2026-12-24: Verdurous Gearhulk asked four times where one counter goes.
it('four counters are shared out in one question, each creature stands there as large as it will be, and Undo goes back behind the first', () => {
  const asks = (lay: object, more: object = {}) => ({ you: { creatures: ['hulk', 'mentor'] }, foe: { creatures: ['ogre'] }, ask: { kind: 'choice', prompt: '', least: 1, lay, ...more },
    cards: { hulk: { power: 4, toughness: 4, counters: { '+1/+1': 1 } }, mentor: { power: 2, toughness: 2 }, ogre: { power: 3, toughness: 3 } } }) as unknown as MagicBoard;
  const four = { of: 4, got: [], again: true, more: 1 }, laid = (...of: [string, number][]) => new Map(of), size = (b: MagicBoard, id: string) => [b.cards[id].power, b.cards[id].toughness];
  expect(lays(asks(four), laid(['hulk', 3]))).toMatchObject({ ready: false });
  expect(lays(asks(four), laid(['hulk', 3], ['mentor', 1]))).toMatchObject({ ready: true });
  const then = withLaid(asks(four), laid(['hulk', 3], ['mentor', 1])); // Conclave Mentor gives each one more
  expect([size(then, 'hulk'), size(then, 'mentor')]).toEqual([[8, 8], [4, 4]]);
  expect(size(withLaid(asks({ ...four, got: ['hulk'] }), laid(['hulk', 2])), 'hulk')).toEqual([6, 6]); // while they are made one after another
  expect(lays(asks({ of: 2, got: [], again: false, more: 0 }, { least: 0 }), laid(['ogre', 1]))).toMatchObject({ ready: true, once: true }); // "up to two" may be fewer, and each once
  expect([between(asks({ ...four, got: ['hulk'] })), between(asks(four))]).toEqual([true, false]);
});

// 2026-12-24: Mulldrifter let go on the table was evoked, because the place for that lay on the way there; and "Warp" lay below the window.
it('the second way to use a card stands in the window, on no button, and never on the table or on the way there', () => {
  const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, width: right - left, height: bottom - top });
  const phone: Laid = { card: box(115, 420, 275, 643), label: { width: 272, height: 42 }, hand: box(6, 546, 384, 716), row: box(0, 306, 390, 450), fights: false, buttons: [box(6, 795, 76, 838), box(232, 780, 290, 838), box(300, 756, 382, 838)], window: { width: 390, height: 844 } };
  const desk: Laid = { card: box(740, 690, 940, 934), label: { width: 314, height: 43 }, hand: box(200, 691, 1478, 931), row: box(0, 382, 1728, 564), fights: false, buttons: [box(1482, 750, 1714, 786), box(1586, 794, 1714, 922)], window: { width: 1728, height: 934 } };
  const lying: Laid = { ...phone, card: box(300, 180, 440, 376), hand: box(195, 285, 600, 390), row: box(0, 188, 844, 246), buttons: [box(608, 294, 692, 378), box(702, 250, 830, 378)], window: { width: 844, height: 390 } };
  const warp = (l: Laid, rests: Laid['card']): Laid => ({ ...l, card: box(20, 71, 200, 320), rests, label: { width: 121, height: 54 }, row: box(0, 422, l.window.width, l.window.height), hand: box(0, rests.top, l.window.width, l.window.height + 60), buttons: [] });
  const held = { ...warp(lying, box(370, 300, 450, 412)), label: { width: 314, height: 44 }, buttons: lying.buttons }; // 2026-12-25: on a phone on its side "Evoke" lay over Undo and over the middle of the big button
  const buried: Laid = { ...lying, card: box(18, 259, 102, 375), hand: null, label: { width: 448, height: 85 } }; // 2026-12-28: from the graveyard it lay over the creature the spell was for
  const crew: Laid = { ...lying, card: box(498, 180, 548, 240), hand: null, others: [box(482, 90, 568, 152)], label: { width: 72, height: 44 } }; // 2026-12-28: "Crew" lay on a creature of theirs
  const free = (l: Laid, ...boxes: Laid['card'][]): [Laid, Laid['card'][]] => [l, boxes];
  const laid = [...[6, 60, 115, 180, 224].map((x) => free({ ...phone, card: box(x, 420, x + 160, 643) }, box(0, 306, 390, 716), ...phone.buttons)), free(desk, desk.row!, ...desk.buttons), free(lying, lying.row!, lying.card, ...lying.buttons), free(held, held.rests!, ...held.buttons), free(buried, buried.row!, buried.card, ...buried.buttons), free(crew, crew.card, ...crew.others!, ...crew.buttons),
    ...[box(150, 680, 240, 860), box(290, 680, 380, 860)].map((rests) => free(warp(phone, rests), rests))];
  for (const [l, boxes] of laid) {
    const p = standsBeside(l), meets = (b: Laid['card']) => p.left < b.left + b.width && p.left + l.label.width > b.left && p.top < b.top + b.height && p.top + l.label.height > b.top;
    expect(p.left >= 0 && p.top >= 0 && p.left + l.label.width <= l.window.width && p.top + l.label.height <= l.window.height).toBe(true);
    expect(boxes.filter(meets)).toEqual([]);
  }
});

// Prey Upon, held over a creature of theirs, said only "Choose what it goes for, or put it back": it wanted one's own fighter first (a new player, 2026-12-28).
it('a spell for two is given to either of them first, but where the first one gets something else than the second', () => {
  const made = (pairs: string[][], ...spots: string[]) => {
    const all = magic.moves!(pairs.map((targets) => ({ id: targets.join(' and '), kind: 'cast', label: '', source: 'card', placement: null, targets, modes: [], x: null, why_not: null }) as unknown as Move), {} as MagicBoard);
    let hold = { source: 'card', picked: [] as readonly string[] };
    for (const spot of spots) {
      const got = answer(all, hold, thing(spot));
      if (got?.kind !== 'more') return got?.kind === 'move' ? got.move.id : got;
      hold = got.hold as typeof hold;
    }
    return [...question(all, hold).spots.keys()].sort();
  };
  const prey = [['mine', 'theirs'], ['other', 'theirs']], set = [['a', 'b'], ['a', 'c'], ['b', 'c']], ordered = [['a', 'b'], ['b', 'a']];
  expect(made(prey, 'theirs')).toEqual([thing('mine'), thing('other')]);
  expect(made(prey, 'theirs', 'other')).toBe('other and theirs');
  expect(made(prey, 'other', 'theirs')).toBe('other and theirs');
  expect(made(set, 'c', 'a')).toBe('a and c');
  expect(made(ordered, 'b', 'a')).toBe('b and a');
  expect(made([[], ['a'], ['a', 'b']])).toEqual([thing('a'), thing('b')]); // let go on the open board it goes for nobody only by its button
});

// Seen in a film, 2026-12-29: a Ninja struck a Vampire, both struck by vanishing, and for 150 ms the lane was empty.
it('nobody goes out of sight as they strike', () => {
  const ways: Way[] = ['run', 'swoop', 'pounce', 'ram', 'dash', 'slide', 'throw'];
  expect(ways.filter((way) => goes(way, 0, 200, clockOf(800, null)).some((frame) => 'opacity' in frame))).toEqual([]);
});

// Four who filmed both games anew, 2026-12-29: a hit for 1 and one for 8 were the same thud, and seven blows in a row were one noise seven times.
it('a blow at a life weighs by what was left of it, and one after another on the same life are a row', () => {
  expect([[1, 20], [2, 20], [4, 20], [8, 20], [6, 13], [6, 40], [2, 4]].map(([n, had]) => hardOf(n, had))).toEqual(['nick', 'nick', 'hurt', 'maim', 'maim', 'hurt', 'hurt']);
  const blow = (to: string) => ({ kind: 'blow', blows: [['a', to, 1]] }), beats = [blow('foe'), blow('elf'), blow('foe'), blow('foe'), blow('foe')];
  expect([0, 2, 3, 4].map((i) => rowOf(beats, i, 'foe'))).toEqual([{ nth: 0, of: 1 }, { nth: 0, of: 3 }, { nth: 1, of: 3 }, { nth: 2, of: 3 }]);
});

// 2026-12-29, seen in a film: the second of two attackers struck a life that was gone already, and the die broke twice.
it('the life that ends the match is struck to nothing once', () => {
  const board = (life: number) => ({ stack: [], active: 'you', cards: { a: { name: 'Ant' }, b: { name: 'Bat' } }, you: { id: 'p1', life: 20, creatures: ['a', 'b'] }, foe: { id: 'p2', life, creatures: [] } }) as unknown as MagicBoard;
  const blow = (by: string) => ({ kind: 'blow', blows: [[by, 'p2', 3]] });
  expect(blowOf(blow('a'), board(3))).toMatchObject({ last: true, set: { 'foe.life': 0 } });
  expect(blowOf(blow('b'), board(0))).toBeNull();
  expect(blowOf({ kind: 'blow', blows: [['b', 'p2', 3], ['b', 'a', 2], ['a', 'b', 2]] }, board(0))).toBeNull(); // in one beat with a pair that fights
  expect(blowOf({ kind: 'blow', blows: [['b', 'p2', 3], ['a', 'p1', 20]] }, board(0))).toMatchObject({ last: true, blows: [['a', 'p1', 20]] }); // both fall
});
