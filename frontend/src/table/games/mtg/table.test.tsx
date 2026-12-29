/** Magic's own table: what kept somebody from playing at it, or told them something that is not so. */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import { spent, type Card, type Combat, type MagicBoard } from '../../magic';
import { hangsOnBlocks } from '../../magic/says';
import { loadGame } from '../../module';
import { PACES } from '../../memory';
import { PACE_MS, tellingOf } from '../../pace';
import type { Deck, Move, Step } from '../../types';
import { Ask, askedAt } from './Board';
import { ground, type GroundPlan } from './cloth/ground';
import { standsIn } from './comings';
import { manaOf } from './cut';
import { Door } from './Doorway';
import { Chosen, Plate } from './Figure';
import { PULL } from './flights';
import { layout } from './layout';
import { overFinger } from './Needle';
import { TurnSign } from './TurnSign';
import { rolledOut } from './unrolls';

vi.mock('./Face', () => ({ Face: () => null, Reads: () => null }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const side = (more: object = {}) => ({ id: 'p', life: 20, hand: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], ...more });
const CARDS = { elf: { name: 'Llanowar Elves' }, monk: { name: 'Monk', token: true }, rev: { name: 'Jeskai Revelation' }, shock: { name: 'Shock' }, bat: { name: 'Deep-Cavern Bat' }, hoof: { name: 'Craterhoof Behemoth', power: 5, value: 8, types: ['Creature'] } };
const board = (you: object = {}, foe: object = {}, more: object = {}) => ({ turn: 4, active: 'foe', step: 'main1', you: side(you), foe: side(foe), stack: [], combat: null, ask: null, cards: CARDS, ...more }) as unknown as MagicBoard;

// 2026-12-22: the introduction's pictures asked for an edge of no width; the drawing never ended, and a new player's page froze.
it.each([null, 0, 11])('a ground with an edge of %s is drawn to its end', (border) => {
  let n = 0;
  const pen: unknown = new Proxy({}, { get: () => () => { if (++n > 400_000) throw new Error('the drawing does not end'); return pen; }, set: () => true });
  vi.stubGlobal('Path2D', class { constructor() { return pen as object; } });
  vi.stubGlobal('OffscreenCanvas', class { constructor(public width: number, public height: number) {} getContext() { return pen; } });
  ground({ w: 640, h: 340, k: 1.5, scale: 0.9, theirs: { y: 78, hang: 10, ripple: [2, 40] }, mine: { y: 244, hang: -10, ripple: [2, 33] }, dyes: { foe: ['B'], you: ['G'] }, border, beasts: [] } as GroundPlan);
  expect(n).toBeGreaterThan(1000);
});

// The promise of the cloth that unrolls over the door (2026-12-24): whatever becomes of the match, nobody is left behind it.
it('the cloth over the door goes when the table stands, when the match does not open, and by itself', () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  const hangs = () => document.querySelector('.ty-fore')?.hasAttribute('data-gone') === false;
  const of = (going: boolean, failed = false) => <div className="t-door">{failed && <p role="alert">The match did not open. Try again.</p>}<Door you="mono_red_netdeck" foe="azorius_simulacrum_netdeck" going={going} /></div>, page = render(of(false));
  const goes = () => { page.rerender(of(true)); act(() => { vi.advanceTimersByTime(20_000); }); expect(hangs()).toBe(true); };
  goes();
  rolledOut();
  expect(hangs()).toBe(false);
  page.rerender(of(false));
  goes();
  page.rerender(of(false, true));
  expect(hangs()).toBe(false);
  page.rerender(of(false));
  goes();
  page.rerender(of(false));
  act(() => { vi.advanceTimersByTime(7000); });
  expect(document.querySelector('.ty-fore')).toBeNull();
  page.unmount();
});

// 2026-12-24: a question lay on the hand it asked about, and a search jumped to the edge of the table as it was answered.
it('a question never lies on what it asks about, and stays where it is until it goes', () => {
  const l = layout(1728, 894), none = () => undefined;
  const ask = (...cards: string[]) => ({ ask: { kind: 'choice', prompt: 'Which', source: null, picked: [], options: cards.map((card) => ({ card })) } }), at = (more: object) => askedAt(board({ hand: ['shock'], creatures: ['monk'], lands: ['swamp'] }, { creatures: ['elf'] }, more), false);
  expect([at(ask()), at(ask('shock')), at(ask('swamp')), at({ ...ask('shock'), stack: [{ id: 's', card: null }] })]).toEqual(['between', 'between', 'aside', 'above']);
  const move = { id: 'choose:hoof', kind: 'choose', label: 'Take it', source: null, targets: ['hoof'], placement: null, x: null, why_not: null } as unknown as Move;
  const play = (b: MagicBoard, table: object) => ({ game: {}, table: { moves: [move], yours: true, busy: false, ...table }, board: b, card: (id: string) => b.cards[id], el: none, rest: none, make: none, bind: () => none, pointer: { current: {} }, pressedAt: { current: {} }, aimed: null, hold: null }) as unknown as Play;
  const shown = (p: Play, stands: ReturnType<typeof askedAt>) => <Here.Provider value={p}><div className="ty"><Ask l={l} at={stands} free={1200} /></div></Here.Provider>;
  const page = render(shown(play(board({}, {}, ask('hoof')), {}), 'middle')), stands = () => page.container.querySelector<HTMLElement>('.ty-ask')?.dataset.stands;
  page.rerender(shown(play(board({}, {}, { stack: [{ id: 's', card: null }] }), { yours: false, busy: true }), 'aside'));
  expect(stands()).toBe('middle');
  page.rerender(shown(play(board(), { yours: false }), 'aside'));
  expect(stands()).toBeUndefined();
});

// 2026-12-24: over a finger the needle stood on their Elves, and Shock went to the creature under the finger.
it('the needle over a finger points at whom the spell would go to, and at nobody else', () => {
  const mine = { left: 100, right: 200, top: 400, bottom: 520 }, inside = ([x, y]: readonly number[]) => x > 100 && x < 200 && y > 400 && y < 520;
  expect([overFinger(150, 420, mine), overFinger(150, 500, mine), overFinger(96, 430, mine)].map(inside)).toEqual([true, true, true]);
  expect(overFinger(150, 420, null)[1]).toBeLessThan(400);
});

// 2026-12-24: Escape Tunnel wore the sign of colourless mana, was laid to pay with, and gives none.
it('a land wears the mana it gives, and one that gives none wears none', () => {
  const land = (text: string, line = 'Land') => manaOf({ name: '', text, line } as Card);
  expect(land('{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.')).toEqual([]);
  expect(land('{T}: Add {C}.\n{1}, {T}, Sacrifice this land: Search your library for a basic land card.')).toEqual(['C']);
  expect(land('({T}: Add {U} or {B}.)', 'Land — Island Swamp')).toEqual(['U', 'B']);
  expect(land('As this land enters, choose a basic land type.', 'Land — Swamp')).toEqual(['B']);
});

// 2026-12-28, by hand: the card pressed to go to the bottom looked like the other six, and "This one" did not say which; a creature with a counter
// had taken damage, and nothing on it said so.
it('the card of the hand that is pointed out is marked, and what a creature has taken is red whatever has made it larger', () => {
  const none = () => undefined, claw = { name: 'Hired Claw', types: ['Creature'], power: 2, toughness: 3, base: [1, 2], damage: 1, counters: { '+1/+1': 1 }, keywords: [] };
  const b = board({ hand: ['shock', 'rev'], creatures: ['claw'] }, {}, { ask: { kind: 'choice', picked: [], options: [] }, cards: { ...CARDS, claw } });
  const play = { game: {}, table: { moves: [], yours: true, steps: [], beats: [] }, board: b, card: (id: string) => b.cards[id], marked: { targets: ['shock'] }, bind: () => none, el: none } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><p id="shock"><Chosen id="shock" lies /></p><p id="rev"><Chosen id="rev" lies /></p>
    <Plate id="claw" spot={{ x: 0, y: 0, k: 1, z: 1 }} ghost={false} fall={null} then={null} count={1} mine /></Here.Provider>);
  expect(['shock', 'rev'].map((id) => container.querySelector(`#${id}`)!.childElementCount)).toEqual([1, 0]);
  expect([...container.querySelectorAll('.ty-pt > b')].map((n) => [n.textContent, n.getAttribute('data-way')])).toEqual([['2', 'grown'], ['2', 'hurt']]);
});

// 2026-12-28, by hand: "if nobody blocks" stood under a skull that a Hired Claw brings as it attacks, whoever blocks it.
it('what an attack leaves of them hangs on nobody blocking only where a block could save something', () => {
  const fight = (through: number[], blockers: string[]) => ({ lanes: through.map((n, i) => ({ attacker: `a${i}`, through: n })), could: blockers.flatMap((blocker) => through.map((_, i) => ({ blocker, attacker: `a${i}` }))) }) as unknown as Combat;
  expect(hangsOnBlocks(fight([0], ['wall']), 1)).toBe(false); // they are at 0 before a blow falls
  expect(hangsOnBlocks(fight([3, 3], ['wall']), 3)).toBe(false); // one of the two always comes through
  expect(hangsOnBlocks(fight([3, 3], ['wall', 'gate']), 3)).toBe(true);
  expect(hangsOnBlocks(fight([1], ['wall']), 20)).toBe(true);
  expect(hangsOnBlocks(fight([1], []), 20)).toBe(false);
});

// The promise (2026-12-24): one sees which of one's creatures a card would tap to pay, before it is cast.
it('a creature that a move would tap is marked, and not one that is sent to fight', () => {
  const now = board({ creatures: ['elf'] }), then = board({ creatures: ['elf'] }, {}, { cards: { elf: { ...CARDS.elf, tapped: true } } });
  expect([spent(now, then, 'elf'), spent(now, { ...then, combat: { lanes: [{ attacker: 'elf', blockers: [] }] } } as unknown as MagicBoard, 'elf'), spent(then, then, 'elf')]).toEqual([true, false, false]);
});

// 2026-12-23 and 24: Jeskai Revelation did five things in 0.9 seconds; the bat still had your Shock in its claws when "Your turn" ran over it; Craterhoof Behemoth came in behind a cub.
it('one thing is seen after the other: the parts of a spell, a card they took before your turn begins, a great creature before anything else', async () => {
  const game = (await loadGame('mtg'))!, step = (n: number, by: Step['by'], kind: string, b: MagicBoard) => ({ n, by, kind, label: '', source: null, targets: [], placement: null, undoes: null, board: b, beats: kind === 'part' ? [{ kind }] : [] }) as unknown as Step<MagicBoard>;
  const waits = (...steps: Step<MagicBoard>[]) => {
    let still = 0;
    return steps.slice(1).map(({ n, kind }) => {
      const told = tellingOf(steps, n, game as never, { others: (s) => s?.by === 'foe', waited: 0, still });
      still = told.still;
      return (told.before + (kind === 'turn' ? 0 : told.stands + told.beats.reduce((sum, b) => sum + b, 0))) * PACE_MS;
    });
  };
  const gone = { graveyard: ['rev'] }, parts = waits(step(0, null, 'deal', board({ creatures: ['elf'] }, {}, { stack: [{ id: 'rev', card: 'rev', kind: 'spell', by: 'foe', targets: ['elf'] }] })), step(1, 'foe', 'resolve', board({}, gone)),
    step(2, 'foe', 'part', board({}, { ...gone, creatures: ['monk'] })), step(3, 'foe', 'part', board({}, { ...gone, creatures: ['monk'], hand: ['shock'] })), step(4, 'foe', 'part', board({}, { ...gone, creatures: ['monk'], hand: ['shock'], life: 24 })));
  expect(Math.min(...parts.slice(1))).toBeGreaterThan(200);
  const bat = { creatures: ['bat'] }, yours = { exile: ['shock'] };
  expect(waits(step(0, null, 'deal', board({ hand: ['shock'] }, bat)), step(1, 'foe', 'choose', board(yours, bat)), step(2, 'you', 'turn', board(yours, bat, { active: 'you' })))[1]).toBeGreaterThanOrEqual(PULL.over - 1);
  const leaves = (id: string) => { const now = board({}, { creatures: ['elf', id] }); return game.leaves!(step(1, 'foe', 'resolve', now) as never, board({}, { creatures: ['elf'] }) as never, step(2, 'foe', 'attack', now) as never); };
  expect(leaves('hoof')).toBeGreaterThan(1.5 * leaves('monk'));
  expect(leaves('monk') * PACE_MS).toBeGreaterThan(standsIn(undefined) + 200); // 2026-12-29: a creature's attack was heard before it had landed
  // The same day: the beam of the next turn rolled over a banner that was being struck, and over a creature that was half woven.
  const over = (by: 'you' | 'foe', now: MagicBoard, was: MagicBoard) => game.leaves!(step(1, by, 'resolve', now) as never, was as never, step(2, by === 'you' ? 'foe' : 'you', 'turn', board({}, {}, { active: by === 'you' ? 'foe' : 'you' })) as never) * PACE_MS;
  expect(over('you', board({ life: 18 }), board())).toBeGreaterThan(700);
  expect(over('foe', board({}, { creatures: ['monk'] }), board())).toBeGreaterThan(standsIn(undefined) + 200);
  const vents = board({}, { lands: ['vents'] }, { cards: { ...CARDS, vents: { name: 'Steam Vents' } } });
  expect(game.leaves!({ ...step(1, 'foe', 'choose', vents), label: 'Steam Vents: Tapped' } as never, vents as never, step(2, 'you', 'turn', vents) as never)).toBeGreaterThan(0.4); // the same day: it hung in the air while you drew
});

// 2026-12-25: on a full machine the door opened on a dark ground, for nine pictures of the first match were drawn before its own.
it('the door draws its own ground and its two creatures before anything for later', async () => {
  const asked: { art: string; paint: () => void }[] = [], drawn: string[] = [];
  vi.stubGlobal('Worker', class { onmessage?: (e: unknown) => void; postMessage({ n, job }: { n: number; job: { what: string; art?: string } }) { asked.push({ art: job.art ?? job.what, paint: () => this.onmessage?.({ data: { n, out: { on: { width: 0, height: 0 } } } }) }); } });
  vi.stubGlobal('OffscreenCanvas', class {});
  vi.resetModules(); // whether there is a Worker is asked once
  const { Door, DeckStands } = await import('./Doorway'), [you, foe] = ['mono_red_netdeck', 'azorius_simulacrum_netdeck'], deck = (id: string) => ({ id, name: id }) as Deck;
  const { container } = render(<main className="t-door"><Door you={you} foe={foe} /><DeckStands deck={deck(you)} shown={null} yours /><DeckStands deck={deck(foe)} shown={null} yours={false} /></main>);
  while (container.querySelector('[data-arriving=unseen]') && asked.length) {
    const next = asked.shift()!;
    drawn.push(next.art);
    await act(async () => next.paint());
  }
  expect(container.querySelector('[data-arriving=unseen]')).toBeNull();
  expect([drawn[0], new Set(drawn).size]).toEqual(['ground', 3]);
});

// 2026-12-29: at the quick pace the sign of a turn one knows lasts 260 ms, its beats came out of order, and the browser threw in the middle of the match.
it.each(Object.values(PACES).flatMap((pace) => [[Math.min(520, 0.4 * pace), true], [Math.min(900, 0.68 * pace), false]] as const))('a turn\'s sign of %i ms has its beats in order', (ms, brief) => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  let last: number[] = [];
  HTMLElement.prototype.animate = function (frames) { last = (frames as Keyframe[]).flatMap((f) => (typeof f.offset === 'number' ? [f.offset] : [])); return {} as Animation; };
  try { render(<TurnSign to="you" words="Your turn" brief={brief} ms={ms} />); } finally { Reflect.deleteProperty(HTMLElement.prototype, 'animate'); }
  expect(last.length).toBeGreaterThan(2);
  expect([0, ...last, 1]).toEqual([0, ...last, 1].sort((a, b) => a - b));
});
