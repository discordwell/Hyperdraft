/** What is said of a card, and of what has happened. */
import { expect, it } from 'vitest';
import { insideOf } from '../../Log';
import type { Page, Step } from '../../types';
import yugioh from './index';
import type { DuelBoard } from './types';

const side = { hand: [], hand_size: 0, monsters: [], backs: [], grave: [], banished: [], extra: [], life: 8000 };
const boardOf = (cards: object, you: object = {}, foe: object = {}, more: object = {}) =>
  ({ turn: 5, own_turn: 3, active: 'you', phase: 'main', chain: [], clashes: {}, moment: null, unseen: [], guess: { at: [], cost: 1500, done: false }, cards, you: { ...side, ...you }, foe: { ...side, ...foe }, ...more }) as unknown as DuelBoard;
const about = (id: string, board: DuelBoard) => yugioh.about!(board.cards[id], id, board).text!.split('\n');
const back = { name: 'Face-down card', hidden: true, kind: 'back', up: false, down: true, live: true, let_pass: [['attack', 1900], ['end', 0], ['attack', 2400]], ruled_out: ['summon'] };
const caius = { name: 'Caius the Shadow Monarch', kind: 'monster', sub: 'effect', text: 'Banish 1 card.', answers: [], stands: 'atk', atk: 2400, def: 1000, printed: [2400, 1000], yours: true };

/** 2026-12-23: it also told of the end of a turn, which nobody can guess at, and what a guess costs was said three times. */
it('says of a face-down card what a guess can use, and once what a guess is', () => {
  expect(about('b', boardOf({ b: back }, {}, { backs: ['b'] }, { guess: { at: ['b'], cost: 1500, done: false } }))).toEqual([
    'Let an attack of up to 2400 pass.', 'Does not answer a summon.', 'Guess what it answers: right, it is destroyed; wrong, you lose 1500.',
  ]);
  expect(yugioh.plain).toContain('Guess');
});

/** 2026-12-23: a red plate meant "can still attack", and nothing said so; of theirs, nothing said why one could not. */
it('says first of a monster on either side whether it can still attack, or why not', () => {
  const on = (more: object, active = 'you', where = 'you') => about('m', boardOf({ m: { ...caius, ...more } }, {}, {}, { active, [where]: { ...side, monsters: ['m'] } }))[0];
  expect(on({ ready: true, why_not: null })).toBe('Can still attack this turn.');
  expect(on({ ready: false, why_not: 'It has attacked' }, 'foe', 'foe')).toBe('It has attacked.');
  expect(on({ ready: false, why_not: 'Gravity Bind holds it back', idle: true })).toBe(caius.text); // it can do nothing at all: that is told as the reason of its refused move
  expect(on({ frozen: true }, 'you', 'foe')).toBe('Frozen until the end of its next turn.');
});

const page = { decks: { you: { id: 'a', name: 'Monarchs' }, foe: { id: 'b', name: 'Goat Control' } } } as unknown as Omit<Page, 'steps'>;
const step = (more: object, board: DuelBoard) => ({ n: 1, by: 'you', label: '', source: null, targets: [], placement: null, undoes: null, beats: [], ...more, board }) as unknown as Step<DuelBoard>;
const inside = (s: Step<DuelBoard>, before: DuelBoard) => insideOf(s, before, yugioh as unknown as Parameters<typeof insideOf>[2], page).map((l) => l.says);

/** 2026-12-23: "You guess at a face-down card", and never what was guessed nor whether it was right. */
it('logs what was guessed, and whether that was right', () => {
  const before = boardOf({ b: back }, {}, { backs: ['b'] }), told = (said: string, right: boolean) => yugioh.tell!(step({ kind: 'guess', source: 'b', beats: [{ what: 'guess', card: 'b', said, right }] }, before), before);
  expect(told('attack', false)).toBe('guesses that a face-down card answers an attack: wrong');
  expect(told('neither', true)).toBe('guesses that a face-down card answers neither an attack nor a summon: right');
});

/** 2026-12-23: "You: grave 6 → 5", and "gone: Caius the Shadow Monarch" of one that lay in the graveyard. */
it('logs where a card went, in the words of the game', () => {
  const stood = boardOf({ m: caius, x: caius }, { monsters: ['m', null], grave: ['x'] }), given = boardOf({ m: caius, x: caius, n: { ...caius, name: 'Thestalos' } }, { monsters: ['n', null], grave: ['x', 'm'] });
  expect(inside(step({ kind: 'summon', source: 'n', beats: [{ what: 'tribute', who: 'you', card: 'm' }] }, given), stood)).toEqual(['Caius the Shadow Monarch is given up']);
  const fell = boardOf(stood.cards, { grave: ['x', 'm'], monsters: [null, null] });
  expect(inside(step({ kind: 'attack', source: 'm', beats: [{ what: 'destroy', who: 'you', card: 'm', by: 'battle' }] }, fell), stood)).toEqual(['Caius the Shadow Monarch is destroyed']); // the page fell over `by`
  const lay = boardOf({ x: caius, s: { name: 'Monster Reborn', kind: 'spell', sub: 'normal', text: '', answers: [] } }, { monsters: [null], backs: ['s'], grave: ['x'] });
  const rose = boardOf(lay.cards, { monsters: ['x'], backs: [null], grave: ['s'] });
  expect(inside(step({ by: 'foe', kind: 'pass', beats: [{ what: 'land', who: 'you', card: 'x', stands: 'atk' }] }, rose), lay)).toEqual(['Caius the Shadow Monarch comes back from your graveyard']);
});

/** 2026-12-24: "Goat Control chooses Sinister Serpent", of a card thrown away, and "You choose D.D. Warrior Lady", of one summoned. */
it.each([
  ['discard', 's', '', 'throws away Sinister Serpent'], ['limit', 's', '', 'throws away Sinister Serpent'], ['summon', 's', '', 'summons Sinister Serpent'], ['take', 's', '', 'takes Sinister Serpent'],
  ['tribute', 'm', '', 'gives up Caius the Shadow Monarch'], ['hero', 'm', '', 'destroys Caius the Shadow Monarch'], ['hero', 's', '', 'takes Sinister Serpent'], ['turn down', 'm', '', 'turns Caius the Shadow Monarch face-down'],
  ['banish both', 's', '', 'banishes Caius the Shadow Monarch and Sinister Serpent'], ['summon', '', 'Summon none', 'chooses none'],
  ['pay 100', '', 'Pay 100 for Messenger of Peace', 'pays 100 for Messenger of Peace'], ['take back', '', 'Leave Sinister Serpent in the graveyard', 'leaves Sinister Serpent in the graveyard'], ['steal', '', 'The top 2 of their deck', 'takes the top 2 of their deck'],
])('logs what became of a card picked to %s', (what, id, label, said) => {
  const before = boardOf({ m: caius, s: { ...caius, name: 'Sinister Serpent' } }, { monsters: ['m', null] }, {}, { asks: { asked: 'you', card: 'm', what } });
  expect(yugioh.tell!(step({ kind: 'pick', targets: id ? [id] : [], label }, before), before)).toBe(said);
});

/** 2026-12-24: "Once it has let an attack or a summon pass, you may guess what it answers." had to be read twice. */
it('says of a card that may not be guessed at yet when it may, and what that costs', () => {
  expect(about('b', boardOf({ b: { ...back, let_pass: [], ruled_out: [] } }, {}, { backs: ['b'] }))).toEqual(['You may guess this card once you have attacked or summoned and it stayed down. Right: it is destroyed. Wrong: you lose 1500.']);
});
