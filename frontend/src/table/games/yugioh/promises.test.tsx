/** What the page of a duel shows and says: each test names what was seen wrongly, and when (December 2026). What a step shows stands in beat.test.ts, what a card does where it is let go in drags.test.tsx. */
import { act, fireEvent, render } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { patched } from '../../kit/compare';
import { insideOf } from '../../Log';
import { tellingOf } from '../../pace';
import recorded from '../../recorded/yugioh-scenes.json';
import type { Move, Page, Step } from '../../types';
import type { Table } from '../../useTable';
import { Tray } from './Asked';
import { beat } from './beat';
import { HandCard, isDull } from './Board';
import { useLoss, Warned } from './Fight';
import { isNews, Says, useFirstHand } from './FirstHand';
import { Life } from './Sides';
import yugioh from './index';
import { courtOf, spanOf, type Court } from './layout';
import { EMPTY, duel, pick, step } from './scene.fixture';
import { Piles } from './Sides';
import { Place3 } from './Slab';
import { thrown } from './thrown';
import type { DuelBoard } from './types';
import { stirOf, waitOf } from './wait';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };

const HERO = { name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 };
/** What lies on a court, as `Here` gives it to whatever is drawn there. */
const inside = (court: Court, what: React.ReactNode, more: object) => <Here.Provider value={{
  hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => HERO, bind: () => () => {}, el: () => null, rest: () => {}, zone: () => [], things: () => ({}), open: () => false, fires: null, game: {},
  pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, ...more,
} as unknown as Play}><Place3.Provider value={court}>{what}</Place3.Provider></Here.Provider>;
const on = (court: Court, what: React.ReactNode, more: object) => render(inside(court, what, more));
/** What card `s` holds out to be picked, and from where to where that lies on the page. */
function asked(what: string, moves: Move[], board: DuelBoard, court = courtOf(1728, 894), more: object = {}) {
  const spots = new Map(moves.filter((m) => m.targets.length && !(m.targets[0] in board.cards)).map((m) => [`thing:${m.targets[0]}`, [m]]));
  const { container } = on(court, <Tray />, { board: { ...board, asks: { asked: 'you', card: 's', what } }, table: { moves, ask: 'choice', yours: true, steps: [], step: null, busy: false }, aim: null, asked: { spots, whole: [] }, ...more });
  const tray = container.querySelector<HTMLElement>('.yg-tray'), top = parseFloat(tray?.style.getPropertyValue('--yg-from') ?? ''), foot = top + parseFloat(tray?.style.getPropertyValue('--yg-room') ?? '');
  return { container, tray, top, foot, clear: ([from, to]: readonly [number, number] | number[]) => foot <= from || top >= to };
}
const row = (...ids: (string | null)[]) => [...ids, null, null, null, null, null].slice(0, 5);

// 22: Stratos takes a HERO out of the deck or destroys a face-down card, and the HEROes lay over those cards. 24: they lay over who stood there, with the other half empty.
it.each([['at a desk', 1728, 894], ['on a phone', 390, 800]])('cards held out of a deck lie over none on the table that may be picked too, nor over who stands there, %s', (_, w, h) => {
  const court = courtOf(w, h), moves = ['mine', 'theirs', 'hero'].map((id) => pick(id)), s = { name: 'Stratos' };
  const over = asked('hero', moves, duel({ s, mine: {}, theirs: {} }, { backs: row('mine') }, { backs: row('theirs') }), court);
  expect([over.clear(spanOf(court, court.back('you', 0, row('mine'), true))), over.clear(spanOf(court, court.back('foe', 0, row('theirs'), true)))]).toEqual([true, true]);
  expect(over.foot - over.top).toBeGreaterThan(h / 5);
  const captain = row(null, null, 'captain'), stands = asked('hero', [pick('hero')], duel({ s, captain: { atk: 1200 } }, { monsters: captain }), court);
  expect(stands.clear(spanOf(court, court.monster('you', 2, captain, 'atk', 1200)))).toBe(true);
});

// 23: twelve warriors held out of the deck lay over both sides, and over the strength of whom they would have to beat.
// 24: ten lay in two rows in a strip high enough for one, and the second was cut through the middle.
it('many cards held out of a deck leave the whole field to be seen, and are all seen', () => {
  const full = (s: string) => ({ monsters: row(`${s}a`, `${s}b`, `${s}c`), backs: row(`${s}d`, `${s}e`, `${s}f`), hand: ['held'] }), s = { name: 'Reinforcement of the Army' }, warriors = (n: number) => Array.from({ length: n }, (_, i) => pick(`w${i}`));
  const cards = { s, ...Object.fromEntries(['y', 'f'].flatMap((side) => ['a', 'b', 'c'].map((n) => [side + n, { atk: 1900, stands: 'atk' }]))) }, phone = courtOf(390, 800);
  expect(asked('take', warriors(12), duel(cards, full('y'), full('f'))).tray!.dataset.beside).toBe(''); // at the edge, over the piles
  const under = asked('take', warriors(12), duel(cards, full('y'), full('f')), phone);
  expect([under.top >= phone.controls.top + phone.controls.height, under.foot <= 800]).toEqual([true, true]); // under the button that takes the one you touch
  const knight = duel({ s, knight: { atk: 1900, stands: 'atk' } }, { monsters: row('knight'), backs: row('s'), hand: ['held'] });
  expect([[10, 1728], [14, 1728], [10, 900]].map(([n, w]) => Object.keys(asked('take', warriors(n), knight, courtOf(w, 894)).tray!.dataset).filter((of) => /clear|beside/.test(of)))).toEqual([['clear'], ['beside'], ['beside']]);
});

// 23, on a phone: with three cards that could answer, "Let it happen" stood outside the window.
it('the row of what can answer is no wider than a phone', () => {
  const sheet = document.createElement('style'), page = document.createElement('div');
  sheet.textContent = process.getBuiltinModule('fs').readFileSync('src/table/games/yugioh/yugioh.css', 'utf8');
  page.innerHTML = '<div class="yg" data-phone><div class="yg-question"></div></div>';
  document.body.append(sheet, page);
  expect(getComputedStyle(page.querySelector('.yg-question')!).gridTemplateColumns).toBe('minmax(0, 1fr)'); // as wide as the window, and the cards in it give way
  sheet.remove();
  page.remove();
});

// 22: the button "None" took a card of their hand for Don Zaloog. 24: "Banish them both?" had one button, "Neither".
it('an answer that no card stands for has a button that names it', () => {
  const both = pick('foe', 'Banish both'), none = (label: string) => pick('', label, []), ask = (what: string, ...moves: Move[]) => {
    const { container } = asked(what, moves, duel({ s: { name: 'Don Zaloog' }, foe: {}, other: {} })), said = [...container.querySelectorAll('button')].map((b) => b.textContent);
    return said;
  };
  expect(ask('steal', { ...none('A random card of their hand'), modes: [2] }, { ...none('The top 2 of their deck'), id: 'pick:deck', modes: [3] })).toEqual(['A random card of their hand', 'The top 2 of their deck']);
  expect(ask('banish both', both, none('Banish neither'))).toEqual(['Both', 'Neither']);
  expect(ask('summon', { ...both, label: 'Summon Giant Germ' }, none('Summon none'))).toEqual(['Summon it', 'None']);
  expect(ask('summon', both, pick('other'), none('Summon none'))).toEqual(['None']); // which of them is said by a touch
});

// 29: the choice of a card out of the deck showed names and numbers, and not what one takes it for.
it.each([[3, 3], [9, 0]])('of %i cards held out of a deck %i say in words what they do', (many, say) => {
  const ids = Array.from({ length: many }, (_, i) => `c${i}`), cards = Object.fromEntries(ids.map((id) => [id, { name: id, kind: 'monster', level: 4, answers: [], text: `What ${id} does.` }]));
  const said = [...asked('hero', ids.map((id) => pick(id)), duel({ s: { name: 'Stratos' } }), undefined, { card: (id: string) => (cards as Record<string, object>)[id] ?? HERO, game: yugioh }).container.querySelectorAll('.yg-pick .yg-says-it')];
  expect(said.map((one) => one.textContent!.includes(' does.'))).toEqual(Array(say).fill(true));
});

// 24: "Take a HERO, or destroy which?", with nothing on the field to destroy.
it.each([[['deck'], 'Take a HERO'], [['deck', 'set'], 'Take a HERO, or destroy which?'], [['set'], 'Destroy which?']])('Stratos asks for only what there is: %s', (ids, question) => {
  const { container } = asked('hero', ids.map((id) => pick(id)), duel({ s: { name: 'Stratos' }, set: { hidden: true } }, {}, { backs: row('set') }));
  expect(container.querySelector(':is(.yg-tray-head, .yg-asks) > span')!.textContent).toContain(question);
  expect(container.textContent!.includes('or destroy')).toBe(question.includes('or destroy'));
});

// 23, 24: a card you had put down yourself flew to the top right, was held up there, and flew back; a back of theirs was held up for two seconds.
it('no card you put down yourself is held up, nor a back of theirs', () => {
  const held = (by: 'you' | 'foe', kind: string, hidden = false, watch = false) => !isDull({ shows: { id: 'a', fresh: true }, page: { watch }, coming: { by, kind, source: 'a', board: { active: by, cards: { a: { hidden } } } } } as unknown as Table<DuelBoard>);
  expect([held('you', 'summon'), held('you', 'set'), held('you', 'play'), held('you', 'use'), held('foe', 'set', true)]).toEqual([false, false, false, false, false]);
  expect([held('foe', 'play'), held('foe', 'summon'), held('you', 'summon', false, true)]).toEqual([true, true, true]); // a match you only watch shows both sides alike
});

// 23: on a phone a spell you let go covered the whole screen for a quarter of a second: where it was to lie had no width yet.
it('a card you play is thrown only to a place that is seen', () => {
  const held = { left: 100, top: 300, width: 92, height: 60 };
  expect([thrown(held, { left: 0, top: 0, width: 0, height: 0 }), !!thrown(held, { left: 264, top: 200, width: 116, height: 170 })]).toEqual([null, true]);
});

// 23: a card of theirs that you hold yourself was held up to be read. (One you had read in an earlier match has the time of its words once in each match: decided by the coordinator, 29 December 2026.)
it('a card of theirs is held up to be read only when you do not hold it yourself', () => {
  const storm = { name: 'Heavy Storm', kind: 'spell', sub: '', text: 'Destroy every spell and trap on the field, yours and theirs alike, and nothing else.', answers: [] };
  const stands = (after: DuelBoard, { kind = 'play', before = duel({}) } = {}) =>
    tellingOf([step(before, [], { n: 0 }), step(after, [], { by: 'foe', kind, source: 'x' })] as Step[], 1, yugioh, { others: (s) => s?.by === 'foe', waited: 0 }).stands;
  const fresh = stands(duel({ x: storm }, {}, { grave: ['x'] })), mine = { y: { ...storm, yours: true } };
  expect(stands(duel({ x: storm, ...mine }, { hand: ['y'] }, { grave: ['x'] }), { before: duel(mine, { hand: ['y'] }) })).toBeLessThan(fresh / 2);
  expect(stands(duel({ x: { ...storm, name: 'A card', hidden: true, kind: 'back', text: '' } }, {}, { backs: ['x'] }), { kind: 'set' })).toBeLessThan(fresh / 2);
});

// 27: a spell played between two attacks ended them, which was said only while it was pulled over the table: whoever pulled it in one go never saw that.
it('a card in your hand that would end your attacks says so before it is taken up', () => {
  const board = duel({ hit: { ...HERO, kind: 'spell', printed: undefined, text: 'Destroy it.' }, book: { ...HERO, kind: 'spell', printed: undefined, text: 'Turn it down.' } }, { hand: ['hit', 'book'] }, {});
  const now = { ...board, phase: 'battle', ends_battle: ['play:hit:x', 'set:hit:', 'set:book:'] } as DuelBoard, moves = ['play:hit:x', 'set:hit:', 'play:book:x', 'set:book:'].map((id) => ({ ...pick('x'), id, kind: id.split(':')[0], source: id.split(':')[1] }));
  const signed = (id: string) => !!on(courtOf(1728, 894), <HandCard id={id} />, { board: now, card: (of: string) => now.cards[of], table: { yours: true, moves } }).container.querySelector('.yg-ends');
  const words = (id: string) => yugioh.about!(now.cards[id], id, now).text!;
  expect([signed('hit'), signed('book')]).toEqual([true, false]); // a Quick one can be played in the battle
  expect([words('hit'), words('book')].map((said) => said.includes('ends your attacks'))).toEqual([true, false]);
});

// 24: a guess was right, and while the card turned over "-1500" stood in red beside the life of who had guessed.
it('nothing beside your life says what a guess would cost if it were wrong', () => {
  const Shown = () => <>{useLoss('you')?.by ?? 'nothing'}</>;
  const loss = (kind: string) => on(courtOf(1728, 894), <Shown />, { board: duel({}), table: { beats: [], coming: null }, aimed: null, preview: { move: { kind }, sure: false, change: () => ({ by: -1500 }) } }).container.textContent;
  expect([loss('guess'), loss('play')]).toEqual(['nothing', '-1500']);
});

// 29: a first hand can be read before the match begins (decided by the coordinator, 29 December 2026).
describe('the first hand', () => {
  const board = duel({ m: { name: 'Mirror Force', kind: 'trap', text: 'When they attack: destroy all their monsters that stand in attack.', yours: true, answers: [] } }, { hand: ['m'] }, {}, { turn: 1, active: 'foe' });
  const Begun = () => { const { up, told } = useFirstHand(); useEffect(told, [told]); return <div className="yg-hand"><div className="t-hand-card" data-thing="m"><span className="yg-held"><i className="yg-face" />{up && <Says id="m" />}</span></div></div>; };
  const sits = (more: object = {}) => inside(courtOf(1728, 894), <Begun />, { game: yugioh, board, card: (id: string) => board.cards[id], table: { step: { n: 0 }, coming: null, page: { id: 'm1' } }, ...more });
  const says = () => document.querySelector('.yg-says-it')?.textContent ?? null, later = (ms = 900) => act(() => new Promise<void>((done) => { setTimeout(done, ms); }));

  it('says in words what each card of it does once the coin lies there, and goes with a press beside it or with a card taken up', async () => {
    document.body.animate = (() => ({})) as unknown as typeof document.body.animate; // where nothing can move there is no coin either
    const { unmount } = render(sits());
    expect(says()).toBeNull();
    await later();
    expect(says()).toMatch(/^Mirror Force.*When they attack: destroy all/);
    fireEvent.pointerDown(document.querySelector('.t-hand-card')!); // to read it with a finger, or to take it
    expect(says()).not.toBeNull();
    fireEvent.pointerDown(document.body);
    expect(says()).toBeNull();
    unmount();
    const other = render(sits());
    await later();
    expect(says()).not.toBeNull();
    other.rerender(sits({ hold: { source: 'm', picked: [] } }));
    expect(says()).toBeNull();
    Reflect.deleteProperty(document.body, 'animate');
  });

  it('is waited for where they begin and a card of it is new to you, and only there', () => {
    localStorage.clear();
    const page = { id: 'm1', watch: false } as never;
    expect([isNews(board, page), isNews({ ...board, active: 'you' }, page), isNews({ ...board, turn: 2 }, page), isNews(board, { id: 'm1', watch: true } as never)]).toEqual([true, false, false, false]);
    localStorage.setItem('hyperdraft:yugioh:hands', '["Mirror Force"]');
    expect(isNews(board, page)).toBe(false);
  });
});

// 29, "Your turn 2 cost you the most": pressed, a green +3400 came down on the life, with the bell of a healing, and -1500 on the way back.
it('a life that is another one because the page goes to another turn has neither healed nor been hurt', () => {
  const at = (life: number, n: number) => inside(courtOf(1728, 894), <Life side="you" />, { board: duel({}, { life }), table: { step: { n }, steps: [], beats: [], beat: null, coming: null }, preview: null, aimed: null, notes: null, keys: () => [], loss: null });
  const { container, rerender } = render(at(0, 60)), says = () => container.querySelector('.yg-taken')?.textContent ?? null;
  rerender(at(3400, 22));
  expect(says()).toBeNull();
  rerender(at(1900, 23));
  expect(says()).toBe('-1500');
});

// 29: an attack that loses the match was held back under a small grey "Once more", and nothing on the table said what for.
it('an attack held back because it loses the match shows whose it is and what it costs', () => {
  const Shown = () => <><b>{useLoss('you')?.by ?? 'nothing'}</b><Warned /></>;
  const court = courtOf(1728, 894), mine = 'a', board = duel({ a: { atk: 1100 }, t: { atk: 2300 } }, { life: 600, monsters: [mine, null, null, null, null] }, { monsters: ['t', null, null, null, null] }, { clashes: { a: { t: { to_attacker: 1200 } } } });
  const held = (words: string) => {
    const at = (more: object) => inside(court, <Shown />, { board, table: { beats: [], coming: null }, aimed: null, preview: null, notes: null, ...more });
    const { container, rerender, unmount } = render(at({ aimed: { source: mine, kind: 'attack', targets: ['t'] } }));
    rerender(at({ notes: { n: 1, words, at: `thing:${mine}` } })); // let go, and held back
    const said = [container.querySelector('b')!.textContent, !!container.querySelector('.yg-warned')];
    unmount();
    return said;
  };
  expect([held('Once more'), held('Not yet')]).toEqual([['-600', true], ['nothing', false]]);
});

// 24: on a phone the number of the banished cards lay over the Frog who could come out of the graveyard, and a finger on him opened those.
it('the number of the banished cards stands beside whoever can come out of the pile', () => {
  const court = courtOf(390, 800), { board, moves } = recorded.frog, { left, top, height } = court.grave.you;
  const { container } = on(court, <Piles side="you" />, { board: { ...board, you: { ...board.you, banished: ['Sangan'] } }, table: { moves, yours: true, steps: [] }, asked: { spots: new Map(), whole: [] }, card: (id: string) => board.cards[id as keyof typeof board.cards] });
  const { style } = container.querySelector<HTMLElement>('.yg-heads')!; // it hangs to the left of where it is put
  expect([!!container.querySelector('.yg-rises'), parseFloat(style.left), parseFloat(style.top)]).toEqual([true, left, top + height]);
});

// 25: on the very first visit five empty boards were dealt.
it('a card of the hand shows its back until its painting is here, and then its face', async () => {
  let here = () => {};
  Object.assign(HTMLImageElement.prototype, { decode: () => new Promise<void>((come) => { here = come; }) });
  const { container } = on(courtOf(1728, 894), <HandCard id="golem" />, { card: () => ({ ...HERO, art: 'ygo/102380.jpg', atk: 3000 }), table: { yours: false, moves: [] } }), seen = () => [!!container.querySelector('.yg-spiral'), !!container.querySelector('img'), container.textContent];
  expect(seen()).toEqual([true, false, '']);
  await act(async () => here());
  expect(seen()).toEqual([false, true, `3000${HERO.name}`]);
  delete (HTMLImageElement.prototype as Partial<HTMLImageElement>).decode;
});

// The owner's rule, 24: a painting of a card, and whatever is made out of one, is fetched or made by the browser (src/server/pictures.py), and never lies here.
it('holds no picture that is made out of a painting', () => {
  const ours = [
    './court.webp', './court-phone.webp', './grain.webp', // drawn by scripts/yugioh/court.mjs
    './nib.woff2', // the letters: scripts/yugioh/nib.py
    ...['burn', 'dragon', 'goat', 'monarch', 'warrior'].map((deck) => `./reliefs/figure-${deck}.webp`), // an outline: one colour, and how much of him is there
  ];
  expect(Object.keys(import.meta.glob(['./**/*', '!./**/*.{ts,tsx,css,json}'])).sort()).toEqual(ours.sort());
});

const caius = { name: 'Caius the Shadow Monarch', kind: 'monster', sub: 'effect', text: 'Banish 1 card.', answers: [], stands: 'atk', atk: 2400, def: 1000, printed: [2400, 1000], yours: true };
const back = { name: 'Face-down card', hidden: true, kind: 'back', up: false, down: true, live: true, let_pass: [['attack', 1900], ['end', 0], ['attack', 2400]], ruled_out: ['summon'] };
const about = (id: string, board: DuelBoard) => yugioh.about!(board.cards[id], id, board).text!;

// 23: it also told of the end of a turn, which nobody can guess at, and what a guess costs was said three times.
it('says of a face-down card what a guess can use, and once what a guess costs', () => {
  const said = about('b', duel({ b: back }, {}, { backs: ['b'] }, { guess: { at: ['b'], cost: 1500, done: false } }));
  expect(said).toMatch(/attack of up to 2400[^]*not answer a summon/);
  expect([said.split('1500').length - 1, /end of/.test(said)]).toEqual([1, false]);
});

// 23: a red plate meant "can still attack", and nothing said so; of theirs, nothing said why one could not.
it('says first of a monster on either side whether it can still attack, or why not', () => {
  const first = (more: object, side = 'you') => about('m', duel({ m: { ...caius, ...more } }, side === 'you' ? { monsters: ['m'] } : {}, side === 'foe' ? { monsters: ['m'] } : {}, { active: side })).split('\n')[0];
  expect(first({ ready: true, why_not: null })).toMatch(/can still attack/i);
  expect(first({ ready: false, why_not: 'It has attacked' }, 'foe')).toBe('It has attacked.');
});

const page = { decks: { you: { id: 'a', name: 'Monarchs' }, foe: { id: 'b', name: 'Goat Control' } } } as unknown as Omit<Page, 'steps'>;

// 23: "You guess at a face-down card", and never what was guessed nor whether it was right.
it('the log tells what was guessed, and whether that was right', () => {
  const before = duel({ b: back }, {}, { backs: ['b'] }), told = (said: string, right: boolean) => yugioh.tell!(step(before, [{ what: 'guess', card: 'b', said, right }], { kind: 'guess', source: 'b' }), before);
  expect([told('attack', false), told('neither', true)]).toEqual([expect.stringMatching(/answers an attack: wrong/), expect.stringMatching(/answers neither an attack nor a summon: right/)]);
});

// 23: "You: grave 6 → 5", and "gone: Caius" of one that lay in the graveyard; and the page fell over what a battle had destroyed.
it('the log tells where a card went, in the words of the game', () => {
  const inside = (after: DuelBoard, before: DuelBoard, told: object, more: object) => insideOf(step(after, [told as Record<string, unknown>], more as Record<string, unknown>), before, yugioh as unknown as Parameters<typeof insideOf>[2], page).map((l) => l.says);
  const cards = { m: caius, x: caius, n: { ...caius, name: 'Thestalos' } }, stood = duel(cards, { monsters: ['m'], grave: ['x'] });
  expect(inside(duel(cards, { monsters: ['n'], grave: ['x', 'm'] }), stood, { what: 'tribute', who: 'you', card: 'm' }, { kind: 'summon', source: 'n' })).toEqual(['Caius the Shadow Monarch is given up']);
  expect(inside(duel(cards, { monsters: [null], grave: ['x', 'm'] }), stood, { what: 'destroy', who: 'you', card: 'm', by: 'battle' }, { kind: 'attack', source: 'm' })).toEqual(['Caius the Shadow Monarch is destroyed']);
  expect(inside(duel(cards, { monsters: ['x'] }), duel(cards, { monsters: [null], grave: ['x'] }), { what: 'land', who: 'you', card: 'x', stands: 'atk' }, { by: 'foe', kind: 'pass' })).toEqual(['Caius the Shadow Monarch comes back from your graveyard']);
});

// 24: "Goat Control chooses Sinister Serpent", of a card thrown away, and "You choose D.D. Warrior Lady", of one summoned.
it.each([['discard', 's', '', 'throws away Sinister Serpent'], ['hero', 'm', '', 'destroys Caius the Shadow Monarch'], ['hero', 's', '', 'takes Sinister Serpent'], ['summon', '', 'Summon none', 'chooses none']])('the log tells what became of a card picked to %s', (what, id, label, said) => {
  const before = duel({ m: caius, s: { ...caius, name: 'Sinister Serpent' } }, { monsters: ['m', null] }, {}, { asks: { asked: 'you', card: 'm', what } });
  expect(yugioh.tell!(step(before, [], { kind: 'pick', targets: id ? [id] : [], label }), before)).toBe(said);
});

// 24: "Use Cannon Soldier on Cannon Soldier" stood on the slip beside it, over an attack that could not be made.
it('the slip beside a card says what a use of it takes, never its name twice, and nothing of what cannot be done', () => {
  const slip = (kind: string, text: string, more = {}, move = {}) => {
    const board = duel({ s: { name: 'It', kind: 'monster', yours: true, answers: [], text, ...more } }, { monsters: ['s'] }), it = yugioh.modeName!({ ...pick('s', 'Use It on It'), kind, source: 's', ...move }, board);
    return typeof it === 'string' || it === null ? it : render(<>{it}</>).container.querySelector('[role=img]')?.textContent;
  };
  expect(slip('use', 'Give up 1 of your monsters: they take 500. As often as you like.')).toMatch(/−500$/);
  expect(slip('use', 'It charges. Give it up: they take 1000 for each charge.', { charge: 3 }, { targets: [] })).toMatch(/−3000$/);
  expect(slip('no', '', {}, { why_not: 'It has attacked' })).toBeNull();
});

// 23: after letting go of an attack nothing moved until the blow. What fills that time may not give away whether an answer lies there (promised 23).
it('while they may answer every card that could stirs, and they are told apart only once one of them does', () => {
  const live = (is: boolean) => ({ kind: 'back', hidden: true, answers: [], live: is });
  const before = duel({ a: { name: 'Blade' }, t: { name: 'Wall' }, p: live(true), q: live(true), new: live(false) }, { ...EMPTY, monsters: ['a'] }, { monsters: ['t'], backs: ['p', 'q', 'new'] }), raw = { what: 'attack', who: 'you', card: 'a', target: 't' };
  const strikes = (asks: 'foe' | null) => step({ ...before, moment: asks && { asked: asks, kind: 'attack', by: 'you', cards: ['a'], target: 't' } } as DuelBoard, [raw], { kind: 'attack', source: 'a', targets: ['t'] });
  const own = beat(raw, before, strikes('foe'))!, board = patched(before, own.set), table = { beats: [own], lookingBack: false, over: null, page: null };
  const seen = (coming: Partial<Step<DuelBoard>> | null, beats: unknown[] = [], now = strikes('foe').board) => ['p', 'q', 'new'].map((id) => stirOf(board, waitOf(now, { ...table, coming: coming as Step<DuelBoard> | null, beats: beats as [] }), id));
  expect([seen(strikes('foe'), [own], board), seen(null)]).toEqual([['stirs', 'stirs', undefined], ['stirs', 'stirs', undefined]]);
  expect([seen({ by: 'foe', kind: 'pass', source: null }), seen({ by: 'foe', kind: 'answer', source: 'q' })]).toEqual([['lies', 'lies', undefined], ['lies', 'springs', undefined]]);
  expect(waitOf(strikes(null).board, { ...table, coming: null, beats: [] })).toBeNull();
});

// 28: "Goat Control plays a face-down card on Call of the Haunted", while Raigeki Break lay open in the middle.
it('the line at the top names the card that was turned up to be played, and not one it goes for that stays unseen', () => {
  const down = { name: '', kind: 'trap', hidden: true, down: true }, before = duel({ trap: down, mine: down });
  const said = step(duel({ trap: { ...down, name: 'Raigeki Break', hidden: false }, mine: { ...down, name: 'Sakuretsu Armor', hidden: false } }), [], { by: 'foe', kind: 'play', source: 'trap', targets: ['mine'] });
  expect(yugioh.tell!(said, before)).toBe('plays Raigeki Break on a face-down card');
});
