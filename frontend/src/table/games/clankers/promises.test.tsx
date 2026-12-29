/** What the page of Clankers promises. Above each test: what a player met, and when (December 2026). */
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { turnTo } from '../../../turning';
import { Here, type Play } from '../../here';
import type { Preview } from '../../kit';
import { causeOf } from '../../Log';
import { aboutOf } from '../../module';
import { tellingOf } from '../../pace';
import { type Beat, type Deck, type Move, type Page, type Step } from '../../types';
import { beat, type Blow } from './beat';
import { Begin, begins } from './Begin';
import { Item } from './Bench';
import { fades } from './fades';
import { MachineAt, RobotAt } from './Floor';
import { foresee } from './foresee';
import { DoorRobot } from './Hall';
import clankers from './index';
import { inOrder } from './strike';
import { coreAt, hallFor, homesOf, placesOf, sizeOf, type Homes } from './layout';
import type { Card, Clankers, Lane } from './types';

vi.mock('../../audio', () => ({ say: vi.fn() }));
vi.mock('../../../anew', async (had) => ({ ...(await had<object>()), newer: () => Promise.resolve(false) }));
afterEach(() => { cleanup(); Reflect.deleteProperty(HTMLElement.prototype, 'animate'); });

const robot = (more: object = {}) => ({ name: 'Tinkerling', called: 'Tinkerling', kind: 'chassis', side: 'you', text: '', art: '/x/tinkerling.png', cost: 1, power: 1, body: 1, parts: [], mounts: 1, free_mounts: 1, ready: true, sent: false, ...more });
const side = (robots: string[], more: object = {}) => ({ core: 'b', robots, machines: [], workshop: 9, programs_run: [], ...more });
const boardOf = (cards: object, you: string[], foe: string[], more: object = {}) => ({ phase: 'building', active: 'you', cards, yard: [], attack: null, you: side(you, { core: 'a', compute: 0 }), foe: side(foe), ...more }) as unknown as Clankers;
const zone = (board: Clankers) => (who: 'you' | 'foe') => board[who].robots;

// --- The hall ----------------------------------------------------------------------------------------------------------------------------

const WINDOWS = [[1728, 894], [390, 800], [360, 596]] as const, BODIES = ['tinkerling', 'tungsten_walker', 'embankment', 'foundryman', 'counterweight_walker', 'scout_drone', 'heavy_assembly', 'loop_engine'];
/** So many robots of either side, of whom `by` has sent so many and so many of those are blocked. `hits`: with what each hits, which is not its power of 1. */
function hall(foe: number, you: number, by: 'you' | 'foe', sent: number, blocked = 0, hits?: number): Clankers {
  const ids = { foe: Array.from({ length: foe }, (_, i) => `foe${i}`), you: Array.from({ length: you }, (_, i) => `you${i}`) }, other = by === 'you' ? 'foe' : 'you';
  const cards = Object.fromEntries(Object.values(ids).flatMap((all) => all.map((id, i) => [id, robot({ art: `/x/${BODIES[(i * 3 + all.length) % 8]}.png`, mounts: i % 4 })])));
  const lanes = ids[by].slice(0, sent).map((attacker, i) => ({ attacker, blocker: i < blocked ? ids[other][i] : null, ...(i < blocked && { attacker_hits_for: hits, blocker_hits_for: hits }) }) as Lane);
  return boardOf(cards, ids.you, ids.foe, { yard: ['p'], attack: lanes.length ? { by, lanes } : null });
}

// One blocker laid them all out anew: the next was pulled to where an attacker had just stood, and hit nothing (29).
it.each(WINDOWS)('while blockers are set nobody else moves: %i by %i', (w, h) => {
  const at = hallFor(w, h);
  for (const sent of [1, 2, 3, 5, 8, 12]) {
    const places = [0, 1, 2, 4].filter((n) => n <= sent).map((blocked) => { const board = { ...hall(12, 6, 'foe', sent, blocked), phase: 'blocks' } as Clankers; return { blocked, spots: placesOf(at, board, zone(board)) }; });
    for (const { blocked, spots } of places) for (const id of places[0].spots.keys()) if ((sent > 1 && id.startsWith('foe')) || (sent > (at.phone ? 1 : 2) && Number(id.slice(3)) >= blocked)) expect([sent, blocked, id, spots.get(id)!.x, spots.get(id)!.y]).toEqual([sent, blocked, id, places[0].spots.get(id)!.x, places[0].spots.get(id)!.y]);
  }
});

// The power of a robot that attacked stood under another one's body just when a block was asked for (22); a robot farthest out had its elbow off the screen
// (23), and two their numbers cut by a phone's edge (24); the uppermost of three stood before the number of its own workshop (23).
// What the left one of a pair would have lost lay over the ring with what the right one hits with (28).
it.each(WINDOWS)('the two numbers of every robot lie on nobody else’s, clear of its workshop’s and inside the hall: %i by %i', (w, h) => {
  const at = hallFor(w, h), wrong: string[] = [];
  for (const [foe, you] of [[1, 2], [3, 3], [2, 5], [8, 3], [12, 12]]) for (const by of ['you', 'foe'] as const) for (const sent of [0, 1, 3, 12]) for (const blocked of [0, 1, 3]) for (const hits of blocked ? [undefined, 4] : [undefined]) for (const phase of by === 'foe' && sent ? ['attacking', 'blocks'] : ['building']) {
    if (sent > (by === 'you' ? you : foe) || blocked > Math.min(sent, by === 'you' ? foe : you)) continue;
    const board = { ...hall(foe, you, by, sent, blocked, hits), phase } as Clankers, places = placesOf(at, board, zone(board)), what = `${phase}: ${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked${hits ? ', with rings' : ''}:`;
    const signs = [...places].flatMap(([id, s]) => [-1, 1].map((d) => ({ id, x: s.x + d * s.spread * s.r, y: s.y, r: s.r })));
    expect(places.size).toBe(foe + you);
    for (const { attacker, blocker } of hits && phase !== 'blocks' ? board.attack!.lanes : []) { // a ring stands 1.44 beside its number, and is 1.17 wide from its middle
      if (!blocker) continue;
      const [left, right] = [attacker, blocker].map((id) => places.get(id)!).sort((a, b) => a.x - b.x), ring = (s: typeof left, d: number) => s.x + d * (s.spread + 1.44) * s.r;
      if (ring(right, -1) - ring(left, 1) < 1.1 * (left.r + right.r)) wrong.push(`${what} the rings of ${attacker} and ${blocker}`);
    }
    for (const [id, s] of places) {
      const { w: wide, h: tall } = sizeOf(board.cards[id], s), number = coreAt(at, id.slice(0, 3) as 'you' | 'foe');
      if (s.x - wide / 2 < -0.01 || s.x + wide / 2 > at.w + 0.01) wrong.push(`${what} the figure of ${id} outside`);
      if (!sent && at.phone && Math.max(foe, you) < 4 && Math.abs(s.x - number.x) - wide / 2 <= 19 && s.y - tall <= number.y + 19) wrong.push(`${what} ${id} before its workshop's number`);
    }
    signs.forEach((a, i) => {
      if (a.x - a.r < 0 || a.x + a.r > at.w) wrong.push(`${what} ${a.id} outside`);
      for (const b of signs.slice(i + 1)) if (a.id !== b.id && Math.hypot(a.x - b.x, a.y - b.y) < 0.86 * (a.r + b.r)) wrong.push(`${what} ${a.id} on ${b.id}`);
    });
  }
  expect(wrong).toEqual([]);
});

// Yours changed places as their third or fourth set out, the fifth that was built moved all the others, and where one fell in the middle of a fight the page
// threw, for the attack still named him (23).
it('who stands keeps the place: when they come, when one is stopped, when another is built and when one falls', () => {
  for (const [w, h] of WINDOWS) {
    const at = hallFor(w, h), all = hall(7, 5, 'foe', 7, 2), homes = homesOf(at, all, zone(all)), stood = placesOf(at, { ...all, attack: null }, zone(all), homes), fights = placesOf(at, all, zone(all), homes);
    const same = (now: ReturnType<typeof placesOf>, was: typeof now, ids: string[]) => { for (const id of ids) expect(now.get(id)).toMatchObject({ x: was.get(id)!.x, y: was.get(id)!.y }); };
    for (const sent of [1, 3, 5, 7]) same(placesOf(at, hall(7, 5, 'foe', sent), zone(all), homes), stood, all.you.robots);
    const far = (a: string, b: string) => Math.hypot(stood.get(a)!.x - fights.get(b)!.x, stood.get(a)!.y - fights.get(b)!.y);
    for (const [a, b] of [['you2', 'you3'], ['you2', 'you4'], ['you3', 'you4']]) expect(far(a, a) + far(b, b)).toBeLessThan(far(a, b) + far(b, a) + 1.5); // no two walk to each other's side
    for (const fallen of ['foe0', 'foe1', 'you0']) {
      const then = { ...all, foe: { ...all.foe, robots: all.foe.robots.filter((id) => id !== fallen) }, you: { ...all.you, robots: all.you.robots.filter((id) => id !== fallen) } } as Clankers;
      same(placesOf(at, then, zone(then), homesOf(at, then, zone(then), homes)), fights, [...then.foe.robots, ...then.you.robots]);
    }
    const built = (n: number, was?: Homes) => { const board = hall(1, 14, 'you', 0), now = { ...board, you: { ...board.you, robots: board.you.robots.slice(0, n) } } as Clankers, kept = homesOf(at, now, zone(now), was); return { kept, places: placesOf(at, now, zone(now), kept) }; };
    const five = built(5, built(4).kept), six = built(6, five.kept);
    same(six.places, five.places, ['you0', 'you1', 'you2', 'you3', 'you4']);
  }
});

const px = (el: HTMLElement, of: 'left' | 'top' | 'width' | 'fontSize') => parseFloat(el.style[of]);
const playOn = (board: Clankers, more: object = {}, table: object = {}) => ({
  board, preview: null, hold: null, aim: null, pointer: { current: {} }, asked: { spots: new Map() }, gathered: new Set(), card: () => undefined, bind: () => () => {}, el: () => null, standing: () => 'use', open: () => false,
  table: { yours: true, over: null, lookingBack: false, beats: [], coming: null, moves: [], ...table }, ...more,
}) as unknown as Play;
const SEEN = { body: new Map(), power: new Map(), lost: new Set<string>(), shop: {}, attack: null, if: {} } as never;

// Of a drone on the robot nearest the workshop the body lay under the workshop's own number (24); the 5 of a baffle lay under a drone's sign (25).
it('what the parts of a robot are worth lies clear of the workshop’s number and of the signs of the machines behind', () => {
  const wrong: string[] = [];
  let beside = 0, signs = 0;
  for (const [wide, high] of [[1728, 894], [390, 800]]) for (const body of ['tungsten_walker', 'foundryman']) for (const n of [1, 3]) for (const who of ['you', 'foe'] as const) {
    const at = hallFor(wide, high), ids = Array.from({ length: n }, (_, i) => `r${i}`), machines = ['m0', 'm1', 'm2'], cards: Record<string, object> = {}, says = `${wide} ${who} ${body} ${n}:`;
    for (const id of ids) {
      ['scout_drone', 'tickle_saw', 'scout_drone'].forEach((part, i) => { cards[`${id}p${i}`] = { name: 'Scout Drone', kind: 'gadget', side: who, text: '', art: `/x/${part}.png`, cost: 1, power: 1, body: 1 }; });
      cards[id] = robot({ side: who, art: `/x/${body}.png`, parts: [0, 1, 2].map((i) => `${id}p${i}`), free_mounts: 0, mounts: 3 });
    }
    for (const id of machines) cards[id] = { name: 'Containment Baffle', kind: 'machine', side: who, text: '', art: '/x/containment_baffle.png', cost: 2 };
    const board = boardOf(cards, who === 'you' ? ids : [], who === 'foe' ? ids : [], { active: who, yard: ['y'] }), spots = placesOf(at, board, zone(board));
    const { container } = render(<Here.Provider value={playOn(board)}>
      {ids.map((id) => <RobotAt key={id} id={id} board={board} spot={spots.get(id)!} hall={at} seen={SEEN} who={who} struck={null} />)}
      {machines.map((id, i) => <MachineAt key={id} id={id} i={i} board={board} hall={at} who={who} />)}
    </Here.Provider>);
    const tags = [...container.querySelectorAll<HTMLElement>('.clk-robot')].flatMap((one) => [...one.querySelectorAll<HTMLElement>('.clk-tags > .clk-duo')].map((tag) => ({ size: px(tag, 'fontSize'), x: px(one, 'left') + px(tag, 'left'), y: px(one, 'top') + px(tag, 'top') })));
    const core = coreAt(at, who), r = at.phone ? 19 : 43;
    for (const { x, y, size } of tags) {
      if (Math.abs(y - core.y * at.s) >= r * at.s + size) continue;
      beside++;
      if (Math.abs(x - core.x * at.s) < r * at.s + 2.4 * size) wrong.push(`${says} a part on the workshop's number`);
    }
    for (const machine of container.querySelectorAll<HTMLElement>('.clk-machine')) {
      const marks = machine.querySelector<HTMLElement>('.clk-marks')!, em = px(marks, 'fontSize'), sign = { x: px(machine, 'left') + px(marks, 'left') + px(machine, 'width') / 2, y: px(machine, 'top') + px(marks, 'top') };
      signs++;
      for (const { x, y, size } of tags) if (Math.abs(y - sign.y) < 1.15 * (em + size) && Math.abs(x - sign.x) < 1.9 * em + 2.4 * size) wrong.push(`${says} a part on the sign of ${machine.dataset.thing}`);
    }
    cleanup();
  }
  expect([beside > 0, signs]).toEqual([true, 48]);
  expect(wrong).toEqual([]);
});

// While they attacked nothing told who of one's own could be put in the way. A Bastion Frame can although it is exhausted, and so grey (24).
it('while they attack, each of yours that can stand in the way leans to it', () => {
  const block = (source: string, why_not: string | null) => ({ kind: 'block', source, targets: ['theirs'], why_not });
  const board = boardOf({ tired: robot({ ready: false }), held: robot(), theirs: robot({ side: 'foe', sent: true }) }, ['tired', 'held'], ['theirs'], { phase: 'blocks', active: 'foe' }), at = hallFor(1728, 894);
  const spot = { x: 400, y: 600, h: 200, wide: 200, r: 22, spread: 2 };
  const { container } = render(<Here.Provider value={playOn(board, {}, { moves: [block('tired', null), block('held', 'It is held')] })}>{(['tired', 'held', 'theirs'] as const).map((id) => <RobotAt key={id} id={id} board={board} spot={spot} hall={at} seen={SEEN} who={id === 'theirs' ? 'foe' : 'you'} struck={null} />)}</Here.Provider>);
  expect([...container.querySelectorAll<HTMLElement>('.clk-robot')].map((e) => e.dataset.canHelp)).toEqual(['', undefined, undefined]);
});

// Compute 0, a card lifted, and 5, 2, 3 stood there as bright as what can be paid (23); grey was what cannot be paid and also what does not go now (24).
it('what cannot be paid stays grey while a card is held, and its price is another colour than one that does not go now', () => {
  const card = (name: string, cost: number) => ({ name, kind: 'chassis', text: '', art: '/x/it.png', printed_cost: cost, cost, power: 1, body: 1 }) as unknown as Card;
  const shown = (hold: object | null, moves: object[], standing: (id: string) => string | null) => {
    const { container } = render(<Here.Provider value={{ standing, hold, preview: null, board: { you: { compute: 2 } }, table: { yours: true, moves } } as unknown as Play}>{[3, 2].map((cost) => <Item key={cost} id={`c${cost}`} card={card(`c${cost}`, cost)} i={0} box={{ w: 90, h: 90 }} />)}</Here.Provider>);
    const said = { grey: [...container.querySelectorAll('.clk-item')].map((e) => e.hasAttribute('data-off')), glass: [...container.querySelectorAll('.clk-price svg circle:nth-of-type(2)')].map((e) => e.getAttribute('fill')) };
    cleanup();
    return said;
  };
  const moves = [{ kind: 'send', source: 'r', targets: [], why_not: null }, { kind: 'build', source: 'c3', targets: [], why_not: 'It costs 3, you have 2' }, { kind: 'build', source: 'c2', targets: [], why_not: null }];
  expect(shown({ source: 'r', picked: [] }, moves, () => null).grey).toEqual([true, false]);
  const [poor, later] = shown(null, [3, 2].map((cost) => ({ source: `c${cost}`, why_not: 'Not now' })), () => 'no').glass;
  expect(poor).not.toBe(later);
});

// --- What is told ------------------------------------------------------------------------------------------------------------------------

/** What the page tells of a step: its blows, what is left of their workshop after each, and how long it takes. */
function telling(was: Clankers, then: Clankers, beats: object[], more: object = {}) {
  const step = (n: number, board: Clankers, of: object) => ({ n, by: null, kind: 'start', source: null, targets: [], beats: [], placement: null, undoes: null, board, ...of });
  const told = tellingOf([step(0, was, {}), step(1, then, { by: 'you', kind: 'fight', beats, ...more })] as unknown as Step<Clankers>[], 1, { beat }, { others: (s) => s?.by === 'foe', waited: 0 });
  return { blows: told.inside.map((one) => one.beat as Beat & Blow), boards: told.inside.map((one) => one.board), left: told.inside.map((one) => one.board.foe.workshop), seconds: told.beats.reduce((sum, b) => sum + b * 1.3, 0) };
}
const crowd = (n: number, more: object = {}) => { const ids = Array.from({ length: n }, (_, i) => `r${i}`); return { ids, cards: Object.fromEntries(ids.map((id) => [id, robot({ body: 5, ...more })])) }; };
const off = (board: Clankers, amount: number, more: object = {}) => ({ ...board, ...more, foe: { ...board.foe, workshop: Math.max(0, board.foe.workshop - amount) } }) as Clankers;

// Fifteen that struck took 7.9 s, nine that broke on a Sprinkler and Joyful Walker's nine answers 6.8 s, the end of Bulwark's turn 4.7 s, Subroutine Cascade
// twice over seven robots 5.5 s (24); and ten that got through struck on when the workshop was down (23).
it('a crowd is told in a few seconds, its numbers come to what the rules say, and nobody strikes a workshop that is down', () => {
  const { ids, cards } = crowd(15), at = (workshop: number, robots = ids, more = {}) => boardOf({ ...cards, ...more }, robots, [], { foe: side([], { workshop, machines: ['w'] }) });
  const strike = ids.map((by) => ({ what: 'workshop', side: 'foe', amount: 1, by, cause: by }));
  for (const [workshop, left] of [[40, 25], [9, 0]]) {
    const all = telling(at(workshop), off(at(workshop), 15), strike), last = all.blows.length - 1;
    expect([all.left[last], all.left.indexOf(0)]).toEqual([left, left ? -1 : last]);
    expect(all.seconds).toBeLessThan(4);
  }
  const nine = ids.slice(0, 9), walker = { j: robot({ name: 'Joyful Walker' }), w: { name: 'Workshop Sprinkler', kind: 'machine', art: '/x/workshop_sprinkler.png' } }, was = at(30, [...nine, 'j'], walker);
  const breaks = [{ what: 'attack', robots: nine }, ...nine.map((r) => ({ what: 'hit', robot: r, amount: 1, machine: 'w' })), ...nine.map((r) => ({ what: 'breaks', robot: r })), ...nine.map((answers) => ({ what: 'workshop', side: 'foe', amount: 1, cause: 'Joyful Walker', fires: 'j', answers }))];
  const parade = telling(was, off(was, 9, { you: { ...was.you, robots: ['j'] } }), breaks);
  expect(parade.left[parade.left.length - 1]).toBe(21);
  expect(parade.blows.flatMap((b) => b.broken ?? [])).toEqual(nine);
  expect(parade.seconds).toBeLessThan(4);
  const wall = telling(at(60), off(at(60), 11), ids.map((id, i) => (i < 4 ? { what: 'repair', robot: id, amount: 2 } : { what: 'workshop', side: 'foe', amount: 1, cause: 'BULWARK-9', fires: id })), { kind: 'end' });
  expect(wall.left[wall.left.length - 1]).toBe(49);
  expect(wall.seconds).toBeLessThan(4);
  const seven = ids.slice(0, 7), hits = seven.map((r) => ({ what: 'hit', robot: r, amount: 1 })), them = boardOf({ ...cards, g: { name: 'Subroutine Cascade', kind: 'program' } }, [], seven);
  const twice = telling(them, { ...them, cards: { ...them.cards, ...crowd(7, { body: 3 }).cards } } as Clankers, [{ what: 'run' }, ...hits, { what: 'again' }, ...hits.map((e) => ({ ...e }))], { kind: 'run', source: 'g' });
  expect(twice.blows.flatMap((b) => b.targets!)).toEqual([...seven, ...seven]);
  expect(twice.seconds).toBeLessThan(4);
});

// A Drudge broke, a fresh Tinkerling stood there after the fight, and neither the hall nor "What happened" said where it came from (2026-12-27).
it('whoever climbs out of a robot that breaks is told with it, and stands where it stood', () => {
  const was = boardOf({ mine: robot({ power: 5, body: 5 }), drudge: robot({ side: 'foe', called: 'Quickforge Drudge' }) }, ['mine'], ['drudge']);
  const then = { ...was, foe: { ...was.foe, robots: ['t'] }, cards: { ...was.cards, t: robot({ side: 'foe', name: 'Tinkerling' }) } } as unknown as Clankers;
  const { blows: [blow], boards: [board] } = telling(was, then, [{ what: 'clash', attacker: 'mine', blocker: 'drudge', hit: 5, back: 1 }, { what: 'breaks', robot: 'drudge', side: 'foe' }, { what: 'build', robot: 't', side: 'foe', out_of: 'drudge' }]);
  expect(blow.says).toMatch(/Quickforge Drudge breaks; a Tinkerling climbs out$/);
  expect(board).toMatchObject({ foe: { robots: ['t'] }, cards: { t: { name: 'Tinkerling', out_of: 'drudge' } } }); // its card too: without it the page went blank
});

// A part unbolted and welded on another robot was heard and seen as a hit on whoever gave it away; a hit that takes a part off as two (23).
it('a part that goes to another robot is no blow, and a hit that takes one off is told once, with what is left of the robot', () => {
  const gun = { name: 'Gun', power: 3, body: 1 }, bare = robot({ power: 2, body: 3 }), armed = robot({ power: 5, body: 4, parts: ['p'] }), was = boardOf({ p: gun, r: armed, q: bare }, ['r', 'q'], []);
  const part = { what: 'off', robot: 'r', part: 'p', off: ['p'] }, step = (cards: object, yard: string[], more: object = {}) => ({ board: { ...was, yard, cards: { ...was.cards, ...cards } }, ...more }) as unknown as Step<Clankers>;
  expect(beat(part, was, step({ r: bare, q: armed }, []))).toBeNull();
  expect(beat(part, was, step({ r: bare }, ['p']))?.kind).toBe('off');
  const hit = { what: 'hit', robot: 'r', amount: 2 }, both = step({ r: { ...bare, body: 2 } }, ['p'], { beats: [part, hit], source: 'program', by: 'foe' });
  expect(beat(part, was, both)).toBeNull();
  expect(beat(hit, was, both)).toMatchObject({ hit: 2, off: ['p'], set: { yard: ['p'], r: { parts: [], body: 2 } } });
});

// A red -2 sprang from each of their six robots as the turn began, and nobody had hit them (23).
it('a bonus that has run out and a part that goes elsewhere are no loss; what was hit or shot off is one', () => {
  const board = (you: Record<string, object>, yard: string[] = []) => boardOf({ gun: { power: 6, body: 3 }, ...Object.fromEntries(Object.entries(you).map(([id, r]) => [id, { parts: [], ...r }])) }, Object.keys(you), [], { yard });
  const hum = { hum: { power: 2, body: 5 } }, was = board({ a: { power: 9, body: 9, parts: ['gun'] }, ...hum }), bare = { power: 3, body: 6 };
  const lost = (now: Clankers) => (['power', 'body'] as const).map((of) => !fades(was, now, 'a', of));
  expect(fades(was, board({ a: { power: 7, body: 9, parts: ['gun'] }, ...hum }), 'a', 'power')).toBe(true);
  expect(lost(board({ a: bare, hum: { power: 8, body: 8, parts: ['gun'] } }))).toEqual([false, false]);
  expect(lost(board({ a: bare, ...hum }, ['gun']))).toEqual([true, true]);
  expect(fades(was, board({ a: { ...bare, body: 5 }, hum: { power: 8, body: 8, parts: ['gun'] } }), 'a', 'body')).toBe(false);
});

// A cracked shield stood over a drone that was only pulled off its robot, and over a gun on its way to another one (2026-12-29).
it('a part that leaves its robot whole is not shown as one that breaks', () => {
  const board = (a: string[], more: Record<string, object>, yard: string[] = []) => boardOf({ part: { power: 2, body: 1, parts: [] }, a: { power: 3, body: 3, parts: a }, ...more }, ['a', ...Object.keys(more)], [], { yard });
  const seen = (then: Clankers) => foresee(board(['part'], { b: { power: 1, body: 1, parts: [] } }), { board: then, move: { kind: 'down' }, fate: () => undefined } as never);
  const alone = board([], { b: { power: 1, body: 1, parts: [] }, part: { power: 2, body: 1, parts: [] } }), moved = board([], { b: { power: 3, body: 2, parts: ['part'] } }), off = board([], { b: { power: 1, body: 1, parts: [] } }, ['part']);
  expect([alone, moved, off].map((then) => [...seen(then).lost])).toEqual([[], [], ['part']]);
});

// "BULWARK-9 brought Their workshop down" where both played one deck; it named whoever struck last (24); and the last page hung over the hall before the
// workshop lay (24). What a card takes off a workshop was told as overtime (22).
it('the last line says whose workshop came down and who did most, and its page waits until the workshop lies', () => {
  const page = { decks: { you: { name: 'Forge' }, foe: { name: 'Forge' } } } as unknown as Page, over = (won: boolean) => ({ won, cause: 'Foundryman' }) as NonNullable<Page['over']>, most = (did_most: object) => ({ board: { did_most } }) as unknown as Step;
  expect([true, false].map((won) => causeOf(clankers, over(won), {} as Step, page))).toEqual(['Foundryman brought their workshop down', 'Foundryman brought your workshop down']);
  expect(causeOf(clankers, over(true), most({ name: 'Subroutine Core', shown: 'r', amount: 38 }), page)).toBe('Subroutine Core did the most damage to their workshop, 38 in all');
  expect(causeOf(clankers, over(false), most({ name: 'Tinkerling', of: 3, shown: 'r', amount: 14 }), page)).toBe('3 Tinkerlings did the most damage to your workshop, 14 in all');
  expect(clankers.ends!([{ n: 0, board: boardOf({}, [], ['x'], { you: side([], { workshop: 0 }) }) }] as unknown as Step<Clankers>[])).toBeGreaterThan(500);
  const says = (cause: string) => beat({ what: 'workshop', side: 'foe', amount: 2, cause }, boardOf({}, [], []), { board: boardOf({}, [], []) } as Step<Clankers>)?.says;
  expect([says('Riot Mortar'), says('overtime')]).toEqual([expect.stringMatching(/Riot Mortar.*their workshop/), expect.stringMatching(/Overtime/)]);
});

// 28: What happened said "takes 3" of a robot whose Logic Buffer had stopped the shot.
it('a hit that a card stops, or makes smaller, is told by what arrives', () => {
  const board = boardOf({ a: robot({ called: 'Mortar Lieutenant', side: 'foe' }), b: robot({ called: 'Maintenance Frame' }) }, ['b'], ['a']);
  const says = (told: Record<string, unknown>) => beat(told, board, { board, kind: 'act', beats: [told] } as unknown as Step<Clankers>)?.says;
  expect(says({ what: 'hit', robot: 'b', by: 'a', amount: 3, arrives: 0, stops: 'Logic Buffer', left: 0 })).toBe('Maintenance Frame takes nothing: its Logic Buffer stops the hit');
  expect(says({ what: 'hit', robot: 'b', by: 'a', amount: 3, arrives: 1, left: 0 })).toBe('Maintenance Frame takes 1');
  const both = (beats: Record<string, unknown>[]) => beat(beats[0], { ...board, you: { ...board.you, robots: ['b', 'a'] } } as Clankers, { board, kind: 'end', beats } as unknown as Step<Clankers>)?.says;
  expect(both([{ what: 'repair', robot: 'a', amount: 1 }, { what: 'repair', robot: 'b', amount: 2 }])).toBe('Mortar Lieutenant is mended by 1, Maintenance Frame is mended by 2');
  const clash = { what: 'clash', attacker: 'a', blocker: 'b', hit: 5, back: 2, off: [], through: 0, side: 'you' };
  expect(says({ ...clash, arrives: 0, stops: 'Logic Buffer', arrives_back: 2 })).toMatch(/^Mortar Lieutenant hits Maintenance Frame, whose Logic Buffer stops it, and takes 2/);
  expect(says({ ...clash, arrives: 5, arrives_back: 0, stops_back: 'Logic Buffer' })).toMatch(/for 5, and its own Logic Buffer stops what comes back/);
});

// --- The number at a workshop, and the signs ---------------------------------------------------------------------------------------------

const lane = { attacker: 'a', blocker: null, through: 2, attacker_hits_for: 2, blocker_hits_for: null, attacker_loses: [], attacker_body_after: 1, blocker_loses: [], blocker_body_after: null };
const attacked = (by: 'you' | 'foe', phase: string, { you = {}, foe = {}, attack = {} } = {}) => boardOf({ a: robot({ power: 5, body: 2 }) }, [], [], {
  phase, you: side(by === 'you' ? ['a'] : [], { core: 'mine', workshop_if_they_all_strike_back: null, ...you }), foe: side(by === 'foe' ? ['a'] : [], { core: 'theirs', workshop_if_they_all_strike_back: null, ...foe }),
  attack: { by, lanes: [lane], workshop_after: 7, workshop_at_the_end_of_the_turn: 4, ends_the_match: false, ...attack },
});
const now = (board: Clankers, id: string) => aboutOf(clankers, { name: 'FORGE', kind: 'core', text: '', art: '/x/forge_delta.png' } as unknown as Card, id, board).now;

// On what the number in the ring hangs was a sentence on the page (the owner, 23): it is a sign, and told where one points at it. "By how much one is lost"
// was only a broken sign, and no block was seen to bring it nearer (24).
it('the number beside a workshop is what the fight, or their whole turn, leaves of it, and one’s own is not told what they may do next', () => {
  const theirs = attacked('foe', 'blocks'), mine = attacked('you', 'attacking', { you: { workshop_if_they_all_strike_back: 5 }, attack: { workshop_if_they_block: 8 } });
  expect(foresee(theirs, null)).toMatchObject({ shop: { you: 4 }, if: { you: 'end' } });
  expect(foresee(attacked('you', 'blocks'), null).shop.foe).toBe(7);
  expect([now(theirs, 'mine'), now(mine, 'mine'), now(mine, 'theirs')]).toEqual([expect.stringMatching(/^At the end .* 4 or less/), undefined, expect.stringMatching(/down to 7\. .* 8 are left/)]);
  const lost = (left: number) => attacked('foe', 'blocks', { attack: { workshop_at_the_end_of_the_turn: left } });
  expect([-3, -1].map((n) => foresee(lost(n), null).shop.you)).toEqual([-3, -1]);
  expect(now(lost(-3), 'mine')).toMatch(/3 below 0/);
  // Parts came off, and nothing had said whether the Sergeant beside them takes anything off the workshop of who attacked (28).
  const answered = attacked('foe', 'blocks', { attack: { own_workshop_after: 8 } });
  expect([foresee(answered, null).shop, now(answered, 'theirs')]).toEqual([{ you: 4, foe: 8 }, expect.stringMatching(/down to 8\.$/)]);
  expect(aboutOf(clankers, robot({ called: 'Tinkerling 2' }) as unknown as Card, 'a', answered).name).toBe('Tinkerling 2');
  const run = { ...theirs, attack: null, foe: { ...theirs.foe, workshop: 0, workshop_below: -3 } } as Clankers;
  expect(foresee({ ...theirs, attack: null } as Clankers, { board: run, move: { kind: 'run' }, fate: () => null } as unknown as Preview).shop.foe).toBe(-3);
});

// He pressed its shoulder to send it, as the turn before, and held the drone that rode there (a new player on a phone, 2026-12-29); two before him had pulled there and got the part (28).
it('whoever touches a robot anywhere has the robot, and a part it carries is taken by its sign', () => {
  const at = hallFor(844, 350), part = { name: 'Joybuzzer', kind: 'gadget', side: 'you', text: '', art: '/x/joybuzzer.png', cost: 1, power: 2, body: 1, drone: true };
  for (const n of [1, 9]) {
    const ids = Array.from({ length: n }, (_, i) => `r${i}`), board = boardOf({ ...Object.fromEntries(ids.map((id) => [id, robot({ parts: [`${id}p`], free_mounts: 0 })])), ...Object.fromEntries(ids.map((id) => [`${id}p`, part])) }, ids, []), spots = placesOf(at, board, zone(board));
    const { container } = render(<Here.Provider value={playOn(board)}>{ids.map((id) => <RobotAt key={id} id={id} board={board} spot={spots.get(id)!} hall={at} seen={SEEN} who="you" struck={null} />)}</Here.Provider>);
    const has = (el: Element | null) => el?.closest('[data-thing]')?.getAttribute('data-thing');
    expect([...container.querySelectorAll('.clk-part')].map(has)).toEqual(ids);
    expect([...container.querySelectorAll('.clk-used')].map(has)).toEqual(ids.map((id) => `${id}p`));
    cleanup();
  }
});

// Garbage Collector ran twice, and two parts were gone with no word of it (a new player, 2026-12-29).
it('a part that a card takes off a robot into a hand is told, and by its name', () => {
  const part = (name: string) => ({ name, kind: 'armour', side: 'you', text: '', art: '/x/containment_lining.png', cost: 1, body: 4 });
  const was = boardOf({ r: robot({ called: 'Bastion Frame 2', parts: ['p', 'q'] }), p: part('Logic Lance'), q: part('Containment Lining') }, ['r'], []), then = boardOf({ r: robot({ called: 'Bastion Frame 2' }) }, ['r'], []);
  const log = [{ what: 'off', robot: 'r', part: 'q', off: ['q'] }, { what: 'to hand', card: 'q', side: 'foe' }, { what: 'off', robot: 'r', part: 'p', off: ['p'] }, { what: 'to hand', card: 'p', side: 'foe' }];
  const step = { kind: 'run', by: 'foe', source: 'g', targets: ['r'], board: then, beats: log } as never;
  expect(log.flatMap((e) => beat(e, was, step)?.says ?? [])).toEqual(['Containment Lining goes from Bastion Frame 2 into their hand', 'Logic Lance goes from Bastion Frame 2 into their hand']);
});

// "Joybuzzer 2, which the AI BULWARK-9 lets fire,, Joybuzzer 3, which the AI BULWARK-9 lets fire, and ..." (a new player, 2026-12-29).
it('several that an AI lets fire at once are one clean sentence, and it is named once', () => {
  const cards = { ...Object.fromEntries(['r', 's', 'u'].map((id, i) => [id, robot({ called: `Tinkerling ${i + 1}` })])), a: { name: 'BULWARK-9', kind: 'core', text: '', art: '/x/bulwark_9.png' } }, was = boardOf(cards, ['r', 's', 'u'], []);
  const log = ['r', 's', 'u'].map((fires) => ({ what: 'workshop', side: 'foe', amount: 1, cause: 'BULWARK-9', fires })), step = { kind: 'end', by: 'you', source: null, targets: [], board: { ...was, foe: { ...was.foe, workshop: 6 } }, beats: log } as never;
  const says = log.flatMap((e) => beat(e, was, step)?.says ?? []).join(' ');
  expect(says).toContain('which the AI BULWARK-9 lets fire, ');
  expect(says).not.toMatch(/,,|, and .*, which .*, which/);
});

// He kept a compute back for the gun he would shoot off, and it lay nowhere (a new player, 2026-12-29). Another pulled a drone out of the yard over the empty floor.
it('where a part went that came off is told, and what cannot be done with a drone that lies in the yard', () => {
  const gun = { name: 'Modular Railgun', kind: 'weapon', side: 'foe', text: '', art: '/x/modular_railgun.png', cost: 2, power: 3, body: 2 }, foreman = robot({ name: 'Foundryman', called: 'Foundryman', side: 'foe', parts: ['g'], body: 9 });
  const was = boardOf({ f: foreman, g: gun, a: robot() }, ['a'], ['f']), log = [{ what: 'off', robot: 'f', part: 'g', off: ['g'] }, { what: 'hit', robot: 'f', amount: 2, arrives: 2, left: 0, by: 'a' }];
  const says = (yard: string[], by: 'you' | 'foe') => log.flatMap((e) => beat(e, was, { kind: 'fight', by, source: 'a', targets: [], beats: log, board: boardOf({ f: robot({ ...foreman, parts: [] }), a: robot(), ...(yard.length && { g: gun }) }, ['a'], ['f'], { yard }) } as never)?.says ?? []).join(' ');
  expect([says(['g'], 'you'), says([], 'foe'), says([], 'you')]).toEqual([expect.not.stringMatching(/melted|gone/), expect.stringMatching(/Modular Railgun comes off and is melted by Foundryman/), expect.stringMatching(/Modular Railgun comes off and is gone/)]);
  const drone = { name: 'Joybuzzer', kind: 'weapon', text: '', art: '/x/joybuzzer.png', cost: 1, power: 2, body: 1, drone: true }, yard = boardOf({ d: drone, g: gun }, [], [], { yard: ['d', 'g'], yard_price: 1 });
  const lies = (id: string) => String(aboutOf(clankers, yard.cards[id] as Card, id, yard).now);
  expect([lies('d'), lies('g')]).toEqual([expect.stringMatching(/not built alone/), expect.not.stringMatching(/built alone/)]);
});

// Subroutine Cascade was to hit it for 2, it had 2, and it showed nothing: it broke (a new player on a phone, 2026-12-29). A drone that stood alone falls into the yard and is a card still.
it('a drone that stands alone is foretold to break as any other robot is', () => {
  const drone = robot({ name: 'Scout Drone', called: 'Scout Drone', side: 'foe', art: '/x/scout_drone.png', body: 2, parts: [] }), part = { name: 'Scout Drone', kind: 'gadget', side: 'foe', text: '', art: '/x/scout_drone.png', power: 1, body: 2 };
  const stands = boardOf({ d: drone, r: robot({ side: 'foe' }) }, [], ['d', 'r']), falls = boardOf({ d: part, r: robot({ side: 'foe' }) }, [], ['r'], { yard: ['d'] });
  const climbs = boardOf({ d: part, r: robot({ side: 'foe', parts: ['d'] }) }, [], ['r']), by = (then: Clankers) => foresee(stands, { board: then, move: { kind: 'run' }, fate: () => ({ kind: 'moves' }) } as unknown as Preview).body.get('d');
  expect([by(falls), by(climbs)]).toEqual([0, undefined]);
});

// Two Tinkerlings stood there with 4 and 5 and hit for 2 each: the Sprinkler takes the part off first (23).
it('in an attack a robot shows what it will hit with, and a machine what the attack leaves in it', () => {
  const { power, water } = foresee(attacked('you', 'attacking', { attack: { water_after: { w: 0 } } }), null);
  expect([power.get('a'), water.get('w')]).toEqual([2, 0]);
});

// A workshop that a card brought down at the end of the turn, with no blow and so no breath before it: the page threw as the match ended (29).
it('the light of a workshop that goes up is in order, also where nobody held his breath', () => {
  for (const holds of [0, 24, 70, 300, 560]) {
    const at = inOrder([[0, 0], [60, 0.34], [holds * 0.6, 0.26]], [[0, 0.5], [40, 1], [1870, 0]], holds, holds + 1870).map(([offset]) => offset);
    expect([[...at].sort((a, b) => a - b), at.at(-1)]).toEqual([at, 1]);
  }
});

// 22 came at a workshop of 23, one of it was stopped, and the match was lost: that a gun doubles what gets through stood on the gun alone (29).
it('an attacker whose hit counts double says so, because of what, and how much arrives', () => {
  const board = attacked('foe', 'blocks', { attack: { lanes: [{ ...lane, blocker: 'b', through: 42, doubled_by: 'Apex Coilgun' }] } });
  expect(aboutOf(clankers, { name: 'Tinkerling', kind: 'chassis', text: '', art: '/x/tinkerling.png', parts: [], power: 5, body: 2 } as unknown as Card, 'a', board).now).toMatch(/counts double, because of Apex Coilgun: 42 /);
});

// What a part does was nowhere to be seen but in its words, and what all drones do stood before what this one does (the owner and the critic, 23). Four
// photographs to choose from had neither a price nor what they do, and took four presses (24).
it('the words of a card stand behind its sign, a drone that comes says what only it does, and a program on the wall what it costs again', () => {
  const DRONE = 'Drone: a part that can be built alone for 1 more and then attack at once, and climb on and off a robot once a turn.', about = (card: object, run: string[] = []) => aboutOf(clankers, card as Card, 'it', boardOf({ it: card }, [], [], { you: side([], { programs_run: run }) }));
  const saw = about({ name: 'Tickle-Saw', kind: 'weapon', drone: true, art: '/x/tickle_saw.png', text: `Before its robot fights another, it cuts the outermost part off it. ${DRONE}` });
  expect(saw.text).toBe(`[cuts] Before its robot fights another, it cuts the outermost part off it.\n[rotor] ${DRONE}`);
  expect(saw.announced).toBe('[cuts] Before its robot fights another, it cuts the outermost part off it.');
  const { container } = render(<p>{clankers.signs!(saw.text!)}</p>);
  expect([container.querySelectorAll('[data-does]').length, container.textContent!.includes('[')]).toEqual([2, false]);
  expect(about({ name: 'Subroutine Cascade', kind: 'program', art: '/x/it.png', text: 'Hit every robot of theirs.', cost_again: 1, number_now: 3 }, ['it']).now).toMatch(/\[dial 1\].*\[hit 3\]/);
  expect([false, true].map((finger) => clankers.atOnce!({ kind: 'pick' } as Move, {} as Clankers, finger))).toEqual([true, false]); // a click on what it is to hit is the answer; a finger has seen nothing yet
});

// --- The door ----------------------------------------------------------------------------------------------------------------------------

// The page waited for the crane, and the crane for the page: the door stood frozen for 1.8 s after every press (25). The two that were just picked faded out,
// and two machines faded in (24).
it('a match takes up the two that stood at its door, begins as soon as it can be seen, and a press ends that', async () => {
  const played: { play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> }[] = [];
  HTMLElement.prototype.animate = vi.fn(() => {
    const one = { playState: 'paused', onfinish: null as (() => void) | null, pause: vi.fn(), play: vi.fn(), cancel: vi.fn(), finish: () => { one.playState = 'finished'; one.onfinish?.(); } };
    played.push(one);
    return one as unknown as Animation;
  });
  const board = boardOf({ a: { name: 'FORGE-1', art: '/x/a.png' }, b: { name: 'ETHOS-1', art: '/x/b.png' } }, [], [], { phase: 'mulligan' }), deck = (id: string, name: string): Deck => ({ id, name, art: `/x/${id}.png` });
  const stand = (el: Element) => { el.getBoundingClientRect = () => new DOMRect(40, 60, 200, 300); return el as HTMLElement; };
  const door = render(<><DoorRobot deck={deck('forge', 'Forge')} shown={null} yours /><DoorRobot deck={deck('mirth', 'Mirth')} shown={null} yours={false} /></>);
  door.container.querySelectorAll('.clk-stood').forEach(stand);
  door.unmount();
  const things = new Map(['a', 'b'].map((id) => [`thing:${id}`, stand(document.createElement('div'))])), play = { el: (key: string) => things.get(key) ?? null } as unknown as Play, done = vi.fn(), turned = vi.fn();
  const doc = document as unknown as { startViewTransition?: unknown };
  doc.startViewTransition = (update: () => Promise<void>) => { const ready = update(); return { ready, finished: ready, skipTransition: turned }; };
  await act(async () => {
    const goes = turnTo('/play/one', () => void render(<Here.Provider value={play}><Begin board={board} hall={hallFor(1440, 860)} onDone={done} /></Here.Provider>));
    await vi.waitFor(() => expect(played.length).toBeGreaterThan(0));
    expect(played.some((one) => one.play.mock.calls.length)).toBe(false);
    await Promise.race([goes, new Promise((then) => setTimeout(then, 900))]);
  });
  delete doc.startViewTransition;
  expect(turned).toHaveBeenCalled();
  expect(played.filter((one) => one.pause.mock.calls.length).every((one) => one.play.mock.calls.length === 1)).toBe(true);
  expect([...document.querySelectorAll<HTMLElement>('.clk-met')].map((e) => [e.dataset.side, e.style.width])).toEqual([['you', '200px']]); // of the two that stood there the one that plays
  act(() => void fireEvent.keyDown(window, { key: ' ' }));
  expect(document.querySelector('[data-begins]')).toBeNull();
  expect(done).toHaveBeenCalled();
  const table = (n: number, lookingBack = false) => ({ step: { n }, lookingBack }) as unknown as Parameters<typeof begins>[1];
  expect([begins(board, table(0)), begins(board, table(3)), begins(board, table(0, true))]).toEqual([true, false, false]); // not one that is opened again or looked back at
});
