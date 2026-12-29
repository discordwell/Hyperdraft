/** What a step of a duel shows, moment by moment: each test names what was seen wrongly, and when (December 2026). */
import { expect, it } from 'vitest';
import { played } from '../../beats';
import { tellingOf } from '../../pace';
import type { Step } from '../../types';
import { beat, leaves } from './beat';
import game from './index';
import { castOf } from './cast';
import { isUp } from './held';
import { duel, step } from './scene.fixture';
import sound from './sound';
import { greatest, historyOf } from './Story';
import { clockOf } from './strike';
import type { DuelBoard } from './types';

type Told = Record<string, unknown>;
/** The moments of the step that leads from `before` to `after`: what each is, and the board as it stands then. */
const told = (before: DuelBoard, beats: Told[], after: DuelBoard = before, more: Told = {}) => played(step(after, beats, more), before, beat).map(({ beat: b, board }) => ({ ...b, board, what: b.kind }));
const blade = { name: 'Blade', kind: 'monster', stands: 'atk', atk: 1600 }, link = (card: string, by = 'foe') => ({ card, by, targets: [], undone: false });
const back = { kind: 'back', hidden: true, down: true, answers: [] }, trap = { kind: 'trap', name: 'Mirror Force', answers: ['attack'] };

// 23: a struck monster stood cracked until the life had gone down, and the one that had broken it walked on into the empty middle.
it('whoever falls breaks under the blow, before the life goes down, and nobody attacks one that is gone', () => {
  const before = duel({ a: blade, t: { ...blade, name: 'Wall' } }, { monsters: ['a'] }, { monsters: ['t'] }), after = duel(before.cards, { monsters: ['a'] }, { grave: ['t'], life: 7400 });
  const seen = told(before, [{ what: 'attack', who: 'you', card: 'a', target: 't' }, { what: 'clash', card: 'a', target: 't', attack: 1600, against: 1000, to_attacker: 0, to_target: 600 }, { what: 'hurt', who: 'foe', n: 600, card: 'a' }, { what: 'destroy', who: 'foe', card: 't', by: 'battle' }], after, { kind: 'attack', source: 'a', targets: ['t'] });
  expect(seen.map(({ what, board }) => [what, board.foe.monsters[0], board.foe.life, !!board.moment])).toEqual([['attack', 't', 8000, true], ['clash', 't', 8000, true], ['destroy', null, 8000, false], ['hurt', null, 7400, false]]);
});

// 23: a monster that attacked the player struck the bare floor, and the life went down a third of a second later, far from it.
// 24: after the blow that ended the match its monster walked home, and the court broke long after.
it('a life goes down as the monster runs into it, and whoever took the last of it stays there', () => {
  const at = (life: number) => duel({ a: blade }, { monsters: ['a'] }, { life }), blow = (n: number) => {
    const [, clash, falls] = told(at(1600), [{ what: 'attack', who: 'you', card: 'a', target: null }, { what: 'clash', card: 'a', target: null, attack: n, to_target: n }, { what: 'hurt', who: 'foe', n, card: 'a' }], at(1600 - n), { kind: 'attack', source: 'a' });
    const ms = 500 * clash.lasts!;
    return { late: ms - clockOf(ms, clash as unknown as Parameters<typeof clockOf>[1]).meets, life: falls.board.foe.life, stays: !!falls.board.moment };
  };
  expect([blow(1500), blow(1600)]).toEqual([{ late: 0, life: 100, stays: false }, { late: 0, life: 0, stays: true }]);
});

// 23: a face-down card that was guessed right broke with its back up. 24: Mobius broke one, and red shards were all that was ever seen of Mirror Force.
it('what lies face-down is turned up before it breaks, and shows nothing when the guess was wrong', () => {
  const before = duel({ a: back, m: { ...back, stands: 'set' } }, {}, { backs: ['a'], monsters: ['m'] }), after = duel({ a: trap, m: blade }, {}, { grave: ['a', 'm'] });
  const seen = (then: DuelBoard, ...beats: Told[]) => told(before, beats, then).map(({ board }) => [board.foe.backs[0], board.cards.a.name, board.foe.monsters[0], board.cards.m.name]);
  const breaks = (card: string) => ({ what: 'destroy', who: 'foe', card });
  expect(seen(after, { what: 'bare', cards: { a: trap, m: blade } }, breaks('a'), breaks('m'))).toEqual([['a', 'Mirror Force', 'm', 'Blade'], [null, 'Mirror Force', null, 'Blade']]); // and all at once
  expect(seen(after, { what: 'guess', who: 'you', card: 'a', said: 'attack', right: true }, breaks('a'))[0].slice(0, 2)).toEqual(['a', 'Mirror Force']);
  expect(seen(before, { what: 'guess', who: 'you', card: 'a', said: 'attack', right: false })[0].slice(0, 2)).toEqual(['a', undefined]);
});

// 23: a trap was put on the pile, and then somebody broke. 24: Lightning Vortex, which asks for a card first, struck the canal.
it('a card goes to what it takes from where it lies, before that breaks, and stays until all is done', () => {
  const table = { beatMs: 500, lookingBack: false }, cards = { a: blade, b: blade, s: { name: 'Raigeki Break', kind: 'trap' }, v: { name: 'Lightning Vortex', kind: 'spell', up: true }, h: { name: 'Frog' } };
  const before = duel(cards, { monsters: ['a'] }, { backs: ['s'] }, { chain: [link('s')] }), after = duel(cards, { grave: ['a'] }, { grave: ['s'] });
  const answers = { by: 'foe', kind: 'answer', source: 's' }, [works, breaks] = told(before, [{ what: 'works', who: 'foe', card: 's' }, { what: 'destroy', who: 'you', card: 'a' }], after, answers);
  expect(castOf(before, { ...table, coming: step(after, [], answers), beat: works, beats: [works] })?.on).toEqual(['a']);
  expect([breaks.board.you.monsters[0], breaks.board.chain.map((l) => l.card), breaks.board.foe.grave]).toEqual([null, ['s'], []]);

  const asked = duel(cards, { hand: ['h'], hand_size: 1, backs: ['v'] }, { monsters: ['a', 'b'] }), done = duel(cards, { grave: ['h', 'v'] }, { grave: ['a', 'b'] });
  const beats = [{ what: 'discard', who: 'you', card: 'h' }, { what: 'works', who: 'you', card: 'v' }, ...['a', 'b'].map((card) => ({ what: 'destroy', who: 'foe', card }))];
  const [pays, vortex] = told(asked, beats, done, { kind: 'pick', targets: ['h'] });
  expect([pays.what, pays.board.you.grave]).toEqual(['discard', ['h']]);
  expect(castOf(vortex.board, { ...table, coming: step(done, beats, { kind: 'pick', targets: ['h'] }), beat: vortex, beats: [pays, vortex] })).toMatchObject({ id: 'v', on: ['a', 'b'], held: false });
});

/** A step in which `m` comes to stand on `side`: what each moment holds up or lays down, and who stands there after it. */
const comes = (by: string, side: 'you' | 'foe', source: string | null, beats: Told[], chain: unknown[] = []) =>
  told(duel({}, {}, {}, { active: by, chain }), beats, duel({ m: blade }, side === 'you' ? { monsters: ['m'] } : {}, side === 'foe' ? { monsters: ['m'] } : {}, { active: by }), { by, kind: 'pick', source }).map((b) => [b.what, b.shows ?? null, !!b.down, b.board[side].monsters[0]]);
const special = (who: string, from: string | null) => [{ what: 'comes', who, card: 'm', from }, { what: 'land', who, card: 'm', stands: 'atk', how: 'special' }];
const land = { what: 'land', who: 'you', card: 'm', stands: 'atk', how: 'summon' }, gives = { what: 'heal', who: 'you', n: 500 };

// 23: Black Luster Soldier stood there from one picture to the next; another came down while it was still held up beside itself: one card, seen twice.
it('whoever of theirs comes by a choice is held up, and that very card is laid down', () => {
  expect(comes('foe', 'foe', null, special('foe', 'hand'))).toEqual([['comes', 'm', false, null], ['land', null, true, 'm']]);
  expect(comes('foe', 'foe', 'm', special('foe', 'hand'))).toEqual([['land', null, true, 'm']]); // played itself: it is up already
  expect(comes('foe', 'foe', 's', special('foe', null))).toEqual([['land', null, false, 'm']]); // a card makes it, and stays up
});

// 23: after each of your own summons and sets the court was closed for two thirds of a second, half of it without anything moving.
it('you go on at once after your own card is laid, unless something else is still at work', () => {
  const whats = (...of: Parameters<typeof comes>) => comes(...of).map(([what]) => what);
  expect([whats('you', 'you', 'm', [land]), whats('you', 'you', null, special('you', 'deck'))]).toEqual([[], []]);
  expect([whats('you', 'you', 'm', [land, gives]), whats('you', 'you', null, [land], [link('s', 'you')])]).toEqual([['land', 'heal'], ['land']]);
  const none = duel({}), then = duel({ m: {} }), after = (own: Told, next: Told) => leaves(step(then, [own]), none, step(then, next.by === 'foe' && next.kind === 'pass' ? [] : [gives], next))! > 0;
  expect([after(land, { by: 'foe', kind: 'summon' }), after(land, { by: 'foe', kind: 'pass' }), after(land, { by: 'you' })]).toEqual([true, false, false]);
});

// 24: Thestalos burned a card of the hand, and it was gone before the fire.
it('a card of your hand that fire takes lies there until it has burned', () => {
  const cards = { t: { ...blade, name: 'Thestalos', attribute: 'FIRE', atk: 2400, tributes: 1 }, h: { name: 'Frog' } }, board = duel(cards, { hand: ['h'], hand_size: 1 }, { hand_size: 2, monsters: ['t'] }, { active: 'foe' });
  const burnt = (who: string) => told(board, [{ what: 'land', who: 'foe', card: 't', stands: 'atk' }, { what: 'discard', who, card: 'h' }], board, { by: 'foe', kind: 'summon', source: 't' })[1];
  expect([burnt('you'), burnt('foe')].map((b) => [(b as { burns?: boolean }).burns, b.board.you.hand, b.board.foe.hand_size])).toEqual([[true, ['h'], 2], [true, ['h'], 1]]);
});

// 24: what a card takes itself had no blow: the life went down and nothing had been seen to come.
it('what a card takes flies before the life goes down, and out of one ring both lives are hit at once', () => {
  const board = duel({ r: { name: 'Ring' } }), lives = (...beats: Told[]) => told(board, beats, board, { source: 'r' }).map((b) => [b.board.you.life, b.board.foe.life]);
  const burn = { what: 'burn', card: 'r', who: 'foe', n: 1900 }, hurt = (who: string) => ({ what: 'hurt', card: 'r', who, n: 1900 });
  expect(lives(burn, hurt('foe'))).toEqual([[8000, 8000], [8000, 6100]]);
  expect(lives({ ...burn, both: true }, hurt('foe'), hurt('you'))).toEqual([[8000, 8000], [6100, 6100]]);
});

// 24: the Vortex that took four monsters and decided the match was not among what the last page tells.
it('a spell that takes monsters counts among the greatest blows, by what they could strike with', () => {
  const cards = { v: { name: 'Lightning Vortex' }, a: { atk: 1900 }, b: { atk: 3000 } }, at = (life: number, monsters: string[], turn: number) => duel(cards, { life, monsters }, {}, { active: 'foe', turn, own_turn: turn });
  const hurt = (n: number) => ({ what: 'hurt', who: 'you', n, card: 'x' }), vortex = [{ what: 'works', who: 'foe', card: 'v' }, ...['a', 'b'].map((card) => ({ what: 'destroy', who: 'you', card }))];
  const steps = ([[8000, ['a', 'b'], []], [7200, ['a', 'b'], [hurt(800)]], [6300, ['a', 'b'], [hurt(900)]], [5300, ['a', 'b'], [hurt(1000)]], [5300, [], vortex], [0, [], [hurt(5300)]]] as const).map(([life, monsters, beats], n) => step(at(life, [...monsters], n + 1), [...beats], { n, by: 'foe' }));
  expect(greatest(historyOf(steps).blows, 'you').map((b) => b.at.n)).toEqual([3, 4, 5]);
});

// 29 December 2026: Lava Golem, put on their side by the player, was held up to be read, with a second one still in the hand.
it('what you put on their side yourself is not held up to you, and has left your hand', () => {
  const before = duel({ m: blade }, { hand: ['m'], hand_size: 1 }), after = duel({ m: blade }, {}, { monsters: ['m'] });
  const seen = told(before, [...special('foe', 'hand'), gives], after, { kind: 'pick', targets: ['t'] });
  expect(seen.map((b) => [b.what, b.shows ?? null, b.board.you.hand])).toEqual([['land', null, []], ['heal', null, []]]);
});

// 29 December 2026: the player's typhoon broke Snatch Steal in its row, a second one hung unharmed over the table, and then it said "Nothing happens".
it('a card of theirs that has been answered lies where it is struck, and is seen to break once', () => {
  const steal = { name: 'Snatch Steal', kind: 'spell', yours: false, up: true }, board = duel({ s: steal, t: { name: 'Typhoon', kind: 'spell', yours: true, up: true } }, { backs: ['t'] }, { backs: ['s'] }, { active: 'foe', chain: [{ ...link('s'), targets: ['x'] }] });
  const seen = told(board, [{ what: 'answer', who: 'you', card: 't', targets: ['s'] }, { what: 'works', who: 'you', card: 't' }, { what: 'destroy', who: 'foe', card: 's' }, { what: 'nothing', who: 'foe', card: 's' }], duel(board.cards, {}, { grave: ['s'] }), { kind: 'answer', source: 't' });
  expect(isUp(board, board.chain[0])).toBe(true);
  expect(seen.map((b) => [b.what, isUp(b.board, b.board.chain[0])])).toEqual([['answer', false], ['works', false], ['destroy', false]]);
  const stopped = told(board, [{ what: 'nothing', who: 'foe', card: 's' }])[0]; // stopped, and not destroyed: struck out, without a word
  expect([stopped.words, stopped.board.chain[0].undone]).toEqual([undefined, true]);
});

// 29 December 2026: Lava Golem took 1000 as their turn began, and the last page put it into the player's turn, whose end had begun theirs.
it('what falls as a turn begins belongs to that turn on the last page', () => {
  const at = (life: number, active: string) => duel({ g: blade }, {}, { life }, { active, turn: active === 'you' ? 2 : 3 }), hurt = (n: number) => ({ what: 'hurt', who: 'foe', n, card: 'g' });
  const steps = [step(at(8000, 'you'), [], { n: 0 }), step(at(6500, 'foe'), [hurt(500), { what: 'turn_begins', who: 'foe', turn: 3 }, hurt(1000)], { n: 1, kind: 'end' })];
  expect(historyOf(steps).blows.map((b) => [b.much, b.at.turn])).toEqual([[500, 'Your turn 1'], [1000, 'Their turn 1']]);
});

// 29 December 2026: a wrong guess at Just Desserts cost 1500, and the last page laid that to the card, which had taken 1000 much later.
it('what a wrong guess costs is laid to no card on the last page', () => {
  const at = (life: number) => duel({ j: { ...trap, name: 'Just Desserts' } }, { life }), lost = [{ what: 'guess', who: 'you', card: 'j', said: 'attack', right: false }, { what: 'burn', who: 'you', card: 'j', n: 1500 }, { what: 'hurt', who: 'you', card: 'j', n: 1500 }];
  const burns = [{ what: 'works', who: 'foe', card: 'j' }, { what: 'burn', who: 'you', card: 'j', n: 1000 }, { what: 'hurt', who: 'you', card: 'j', n: 1000 }];
  expect(historyOf([step(at(8000), [], { n: 0 }), step(at(6500), lost, { n: 1 }), step(at(5500), burns, { n: 2 })]).blows.map((b) => [b.much, b.card])).toEqual([[1500, null], [1000, 'j']]);
});

// 29 December 2026: where they lay face-down cards an attack hung in the dark for 1.2 to 1.5 s and then hit all the same; with nothing to ask it took 0.4 s.
it('an attack that they let go on lands as soon as one that nobody could answer, and for as long', () => {
  const at = (more: object = {}, foe: object = {}) => duel({ a: blade, t: { ...blade, name: 'Wall' } }, { monsters: ['a'] }, { monsters: ['t'], ...foe }, more), after = at({}, { monsters: [null], grave: ['t'], life: 7400 });
  const goes = { what: 'attack', who: 'you', card: 'a', target: 't' }, blow = [{ what: 'clash', card: 'a', target: 't', attack: 1600, against: 1000, to_attacker: 0, to_target: 600 }, { what: 'destroy', who: 'foe', card: 't' }, { what: 'hurt', who: 'foe', n: 600, card: 'a' }];
  const deed = { by: 'you', kind: 'attack', source: 'a', targets: ['t'] }, asked = at({ moment: { asked: 'foe', kind: 'attack', by: 'you', cards: ['a'], target: 't' } } as object);
  const time = (steps: Step<DuelBoard>[]) => steps.slice(1).map((_, i) => tellingOf(steps, i + 1, game, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 })).map((t) => ({ all: [t.before, t.stands, ...t.beats], still: t.still }));
  const first = step(at(), [], { n: 0, by: null });
  const [alone] = time([first, step(after, [goes, ...blow], { ...deed, n: 1 })]), [tries, lets] = time([first, step(asked, [goes], { ...deed, n: 1 }), step(after, blow, { n: 2, by: 'foe', kind: 'pass', source: null, targets: [] })]);
  const ms = (parts: number[]) => parts.filter((p) => p > 0).map((p) => Math.round(p * 1300));
  expect(ms([...tries.all, ...lets.all])).toEqual(ms(alone.all));
  expect(ms(alone.all)[0]).toBeLessThan(150);
});

// 29 December 2026: their attackers flew in without a sound, a card that Raiza sent back whirled away in silence, and the first one heard of either was too late.
it('whoever of theirs sets out to strike is heard, and so is a card that is swept off the court', () => {
  const before = duel({ a: blade, t: blade }, { monsters: ['t'] }, { monsters: ['a'] }), hears = (beat: Told, by = 'foe') => sound.hears!({ is: 'beat', step: step(before, [beat], { by, kind: 'attack', source: 'a' }), beat, before, after: before, theirs: by === 'foe', usual: [] } as unknown as Parameters<NonNullable<typeof sound.hears>>[0]);
  expect(hears({ what: 'attack', who: 'foe', card: 'a', target: 't' })?.map((cue) => cue.voice)).toEqual(['setsout']);
  expect(hears({ what: 'attack', who: 'you', card: 't', target: 'a' }, 'you') ?? []).toEqual([]); // yours you have let go of yourself
  expect(hears({ what: 'bounce', who: 'you', card: 't', to: 'deck' })?.map((cue) => cue.voice)).toEqual(['whisked']);
});
