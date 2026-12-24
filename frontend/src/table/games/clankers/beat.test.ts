import { expect, it } from 'vitest';
import { tellingOf } from '../../pace';
import type { Beat, Step } from '../../types';
import { beat, clockOf, setsOut, timesOf, volleyOf, weighs, type Blow } from './beat';
import type { Clankers } from './types';

const board = { cards: {}, you: { core: 'a', robots: [], workshop: 9 }, foe: { core: 'b', robots: [], workshop: 9 }, yard: [] } as unknown as Clankers;
const says = (cause: string) => beat({ what: 'workshop', side: 'foe', amount: 2, cause }, board, { board } as Step<Clankers>)?.says;

it('what a card takes off a workshop is told as that card, not as overtime', () => {
  expect(says('Riot Mortar')).toMatch(/Riot Mortar/);
  expect(says('overtime')).toMatch(/Overtime/);
  expect(says('Riot Mortar')).toMatch(/their workshop/);
});

it('a robot that loses a part and breaks under one hit is told to break, and what is left to go on', () => {
  const lance = { name: 'Lance', power: 3, body: 1 }, engine = { name: 'Engine', called: 'Engine', power: 6, body: 3, parts: ['p'] }, frame = { name: 'Frame', called: 'Frame', power: 13, body: 9, parts: [] };
  const was = { cards: { p: lance, r: engine, f: frame }, you: { core: 'a', robots: ['r'], workshop: 36 }, foe: { core: 'b', robots: ['f'], workshop: 9 }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: { p: lance, f: frame }, you: { ...was.you, robots: [], workshop: 26 }, yard: ['p'] } as unknown as Clankers;
  const off = beat({ what: 'off', robot: 'r', part: 'p', off: ['p'] }, was, { board: then } as Step<Clankers>)!;
  const without = off.set!.r as { parts: string[]; body: number; power: number };
  expect(without).toMatchObject({ parts: [], body: 2, power: 3 });
  const hit = beat({ what: 'hit', robot: 'r', amount: 13, by: 'f' }, { ...was, cards: { ...was.cards, r: without } } as unknown as Clankers, { board: then } as Step<Clankers>)!;
  expect(hit.says).toMatch(/breaks/);
  expect(hit.source).toBe('f');
  expect(beat({ what: 'workshop', side: 'you', amount: 10, by: 'f', cause: 'Frame', goes_on: true }, was, { board: then } as Step<Clankers>)!.says).toMatch(/10 goes on into your workshop/);
});

it('a part that is unbolted and goes to another robot is no blow', () => { // it was heard and seen as a hit on whoever gave it away (2026-12-23)
  const gun = { name: 'Gun', power: 3, body: 1 }, from = { name: 'A', power: 5, body: 4, parts: ['p'] }, to = { name: 'B', power: 2, body: 3, parts: [] };
  const was = { cards: { p: gun, r: from, q: to }, you: { core: 'a', robots: ['r', 'q'], workshop: 9 }, foe: { core: 'b', robots: [], workshop: 9 }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: { p: gun, r: { ...from, parts: [], power: 2, body: 3 }, q: { ...to, parts: ['p'], power: 5, body: 4 } } } as unknown as Clankers;
  const event = { what: 'off', robot: 'r', part: 'p', off: ['p'] };
  expect(beat(event, was, { board: then } as Step<Clankers>)).toBeNull();
  expect(beat(event, was, { board: { ...then, yard: ['p'] } } as Step<Clankers>)?.kind).toBe('off');
});

it('a hit that takes a part off is one moment, thrown by the AI whose program it is', () => {
  const gun = { name: 'Gun', power: 3, body: 1 }, mortar = { name: 'Riot Mortar', power: 3, body: 4 }, walker = { name: 'Walker', power: 5, body: 9, parts: ['p'] };
  const was = { cards: { p: gun, m: mortar, r: walker, q: { ...walker, parts: ['m'] } }, you: { core: 'a', robots: ['q'], workshop: 9 }, foe: { core: 'b', robots: ['r'], workshop: 9 }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: { ...was.cards, r: { ...walker, parts: [], power: 2, body: 4 } }, yard: ['p'] } as unknown as Clankers;
  const beats = [{ what: 'off', robot: 'r', part: 'p', off: ['p'] }, { what: 'hit', robot: 'r', amount: 5 }], step = { board: then, beats, source: 'program', by: 'you' } as unknown as Step<Clankers>;
  expect(beat(beats[0], was, step)).toBeNull();
  expect(beat(beats[1], was, step)).toMatchObject({ hit: 5, off: ['p'], thrown: 'a', set: { yard: ['p'], r: { parts: [], body: 4 } } });
  expect(beat({ what: 'workshop', side: 'foe', amount: 2, cause: 'Riot Mortar' }, was, step)).toMatchObject({ thrown: 'q', through: 2 });
  expect(beat({ what: 'workshop', side: 'foe', amount: 2, cause: 'overtime' }, was, step)!.thrown).toBeUndefined();
});

it('what hits those who set out comes from the sprinkler of who is attacked', () => {
  const was = { cards: { r: { name: 'Walker', power: 5, body: 9, parts: [] }, w: { name: 'Workshop Sprinkler', art: 'card/workshop_sprinkler.png' } }, you: { core: 'a', robots: ['r'], machines: [], workshop: 9 }, foe: { core: 'b', robots: [], machines: ['w'], workshop: 9 }, yard: [] } as unknown as Clankers;
  const beats = [{ what: 'attack', robots: ['r'] }, { what: 'hit', robot: 'r', amount: 1 }], step = { board: was, beats, source: null, by: 'you' } as unknown as Step<Clankers>;
  expect(beat(beats[1], was, step)).toMatchObject({ hit: 1, thrown: 'w' });
});

// Ten that got through struck ten times alike, half a second apart, and went on when the workshop was down (the critic, 2026-12-23).
it('blow after blow of a crowd comes faster, the one that brings the workshop down is held, and nobody strikes after it', () => {
  const ids = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], cards = Object.fromEntries(ids.map((id) => [id, { name: id, power: 2, body: 1, parts: [] }]));
  const was = { cards, you: { core: 'a', robots: ids, workshop: 9 }, foe: { core: 'b', robots: [], workshop: 9 }, yard: [] } as unknown as Clankers;
  const beats = ids.map((by) => ({ what: 'workshop', side: 'foe', amount: 2, by, cause: by })), step = { board: was, beats, source: null, by: 'you' } as unknown as Step<Clankers>;
  let now = was;
  const told = beats.map((raw) => {
    const b = beat(raw, now, step);
    if (b) now = { ...now, foe: { ...now.foe, workshop: b.set!['foe.workshop'] as number } };
    return b;
  });
  expect(told.map((b) => b?.volley)).toEqual([0, 1, 2, 3, 4].map((nth) => ({ nth, of: 5, run: nth, next: ids.slice(nth + 1, 5), heavy: 4, kills: true })).concat(undefined as never));
  const takes = told.slice(0, 5).map((b, i) => b!.lasts! * Math.max(0.5, 0.82 ** i));
  expect(takes[3]).toBeLessThan(takes[0] * 0.6);
  expect(takes[4]).toBeGreaterThan(takes[0] * 1.4);
  expect(volleyOf({ nth: 0, of: 9, heavy: 8 })).toBeGreaterThan(volleyOf({ nth: 5, of: 9, heavy: 8 }));
});

// They came with 7, 1, 1, and the last 1 had the held picture, the white hall and the heaviest sound (the critic, 2026-12-23).
it.each([[[7, 1, 1], 60, [0]], [[11, 5, 2, 2], 60, [0]], [[2, 9, 1], 60, [1]], [[2, 2, 2, 2], 60, [3]], [[1, 3, 3, 1], 60, [2]], [[7, 1, 1], 9, [0, 2]], [[2, 9, 1], 11, [1]]])('of a row of %j on %i the heaviest is held, and whichever ends the match', (hits, workshop, full) => {
  const ids = hits.map((_, i) => `r${i}`), cards = Object.fromEntries(ids.map((id) => [id, { name: id, art: '/x/tinkerling.png', power: 2, body: 1, parts: [] }]));
  let now = { cards, you: { core: 'a', robots: [], workshop }, foe: { core: 'b', robots: ids, workshop: 9 }, yard: [] } as unknown as Clankers;
  const step = { board: now, beats: ids.map((by, i) => ({ what: 'workshop', side: 'you', amount: hits[i], by, cause: by })), source: null, by: 'foe' } as unknown as Step<Clankers>;
  const holds: number[] = [], plain = clockOf(1000);
  (step.beats as unknown as Record<string, unknown>[]).forEach((raw, i) => {
    const b = beat(raw, now, step);
    if (!b) return;
    const { gives, hits: at } = timesOf(b, now, 1000);
    if (gives - at > plain.gives - plain.hits + 1) holds.push(i);
    expect(weighs(b.volley!)).toBe(holds.includes(i));
    now = { ...now, you: { ...now.you, workshop: b.set!['you.workshop'] as number } };
  });
  expect(holds).toEqual(full);
});

// They were two or three pictures on their way, and nobody saw who struck (the critic, 2026-12-23).
it.each([[false, 2], [true, 2], [false, 9], [true, 9]])('each of a crowd is seen to come before it strikes, by the time the page tells its blow; a fight between them: %s; the seventh hits for %i', (fight, most) => {
  const ids = Array.from({ length: 10 }, (_, i) => `r${i}`), cards = Object.fromEntries([...ids, 'x', 'y'].map((id) => [id, { name: id, art: '/x/tinkerling.png', power: 2, body: 9, parts: [] }]));
  const was = { cards, you: { core: 'a', robots: ['y'], workshop: 40 }, foe: { core: 'b', robots: [...ids, 'x'], workshop: 9 }, yard: [], phase: 'attacked' } as unknown as Clankers;
  const beats: Record<string, unknown>[] = ids.map((by, i) => ({ what: 'workshop', side: 'you', amount: i === 6 ? most : 2, by, cause: by }));
  if (fight) beats.splice(4, 0, { what: 'clash', attacker: 'x', blocker: 'y', hit: 1, back: 1 }); // two fight in the middle of it
  const steps = [{ n: 0, by: null, kind: 'start', source: null, targets: [], beats: [], placement: null, undoes: null, board: was }, { n: 1, by: 'foe', kind: 'fight', source: null, targets: [], beats, placement: null, undoes: null, board: { ...was, you: { ...was.you, workshop: 20 } } }] as unknown as Step<Clankers>[];
  const told = tellingOf(steps, 1, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
  for (const pace of [1300, 780]) {
    const ms = told.beats.map((b) => b * pace), begins = ms.map((_, i) => ms.slice(0, i).reduce((sum, x) => sum + x, 0));
    const out = new Map<string, number>(); // when each sets out, from the beginning of the first blow
    told.inside.forEach(({ beat: b }, i) => {
      for (const [id, sets] of setsOut(b as Beat & Blow, ms[i], pace / 1300)) {
        const nth = told.inside.findIndex((other) => other.beat.source === id);
        expect(begins[i] + sets.wait + sets.lead).toBeCloseTo(begins[nth], 0); // it is there as its own beat begins, whichever beat reckons it
        expect(sets.takes).toBeCloseTo(ms[nth], 0);
        out.set(id, Math.min(out.get(id) ?? Infinity, begins[i] + sets.wait));
      }
    });
    told.inside.forEach(({ beat: b }, i) => {
      const { hits } = timesOf(b, was, ms[i]);
      expect(begins[i] - (out.get(b.source!) ?? begins[i]) + hits).toBeGreaterThan((out.has(b.source!) ? 380 : 100) * pace / 1300);
    });
    expect(out.size).toBe(fight ? 7 : 8); // all but the first, the first after the fight, and the heaviest: of ten alike the last
  }
  expect(clockOf(1000).hits).toBeLessThan(400);
});

it('an old program that a robot runs once more strikes by itself', () => { // Loop Engine ran at everybody Subroutine Cascade hits, one after another (2026-12-23)
  const engine = { name: 'Loop Engine', power: 3, body: 8, parts: [] }, walker = { name: 'Walker', power: 5, body: 9, parts: [] }, cascade = { name: 'Subroutine Cascade', kind: 'program' };
  const was = { cards: { e: engine, r: walker, g: cascade }, you: { core: 'a', robots: ['r'], workshop: 9 }, foe: { core: 'b', robots: ['e'], workshop: 9, programs_run: ['g'] }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: { ...was.cards, r: { ...walker, body: 8 } } } as unknown as Clankers;
  const hit = beat({ what: 'hit', robot: 'r', amount: 1 }, was, { kind: 'act', by: 'foe', source: 'e', targets: ['g'], board: then } as unknown as Step<Clankers>)!;
  expect(hit).toMatchObject({ source: 'g', thrown: 'b' });
});
