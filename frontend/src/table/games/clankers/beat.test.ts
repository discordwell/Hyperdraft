import { expect, it } from 'vitest';
import { tellingOf } from '../../pace';
import type { Beat, Step } from '../../types';
import { beat, clockOf, lossOf, setsOut, strikesAs, styleOf, timesOf, volleyOf, weighs, type Blow } from './beat';
import { isShot } from './strike';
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
  expect(beat({ what: 'workshop', side: 'foe', amount: 2, cause: 'Riot Mortar', fires: 'q' }, was, step)).toMatchObject({ thrown: 'q', through: 2 });
  expect(beat({ what: 'workshop', side: 'foe', amount: 2, cause: 'overtime' }, was, step)!.thrown).toBeUndefined();
});

it('what hits those who set out comes from the sprinkler of who is attacked, which goes once it is empty', () => {
  const was = { cards: { r: { name: 'Walker', power: 5, body: 9, parts: [] }, w: { name: 'Workshop Sprinkler', art: 'card/workshop_sprinkler.png', water: 1 } }, you: { core: 'a', robots: ['r'], machines: [], workshop: 9 }, foe: { core: 'b', robots: [], machines: ['w'], workshop: 9 }, yard: [] } as unknown as Clankers;
  const beats = [{ what: 'attack', robots: ['r'] }, { what: 'hit', robot: 'r', amount: 1, machine: 'w' }, { what: 'dry', side: 'foe', machine: 'w' }], step = { board: was, beats, source: null, by: 'you' } as unknown as Step<Clankers>;
  expect(beat(beats[1], was, step)).toMatchObject({ hit: 1, thrown: 'w', set: { 'w.water': 0 } });
  expect(beat(beats[2], was, step)).toMatchObject({ dry: 'w', set: { 'foe.machines': [] }, says: 'Workshop Sprinkler is empty' });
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
  expect(told.map((b) => b?.volley)).toEqual([0, 1, 2, 3, 4].map((nth) => ({ nth, of: 5, run: nth, next: ids.slice(nth + 1, 5).map((id) => [id]), heavy: 4, kills: true, many: undefined })).concat(undefined as never));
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
        const nth = told.inside.findIndex((other) => other.beat.source === id || (other.beat as Blow).pack?.includes(id));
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

// An attack of fifteen took 7.9 s: the little ones struck one by one (the critic, 2026-12-24).
it('of a long row the small ones strike together, more of them each time, and the hardest and the last blow stay one robot’s own', () => {
  const told = (n: number, workshop: number, hard = -1) => {
    const ids = Array.from({ length: n }, (_, i) => `r${i}`), cards = Object.fromEntries(ids.map((id) => [id, { name: id, power: 1, body: 1, parts: [] }]));
    let now = { cards, you: { core: 'a', robots: ids, workshop: 9 }, foe: { core: 'b', robots: [], workshop }, yard: [] } as unknown as Clankers;
    const step = { board: now, beats: ids.map((by, i) => ({ what: 'workshop', side: 'foe', amount: i === hard ? 6 : 1, by, cause: by })), source: null, by: 'you' } as unknown as Step<Clankers>, all: (Beat & Blow)[] = [];
    for (const raw of step.beats as unknown as Record<string, unknown>[]) {
      const b = beat(raw, now, step);
      if (!b) continue;
      all.push(b);
      now = { ...now, foe: { ...now.foe, workshop: b.set!['foe.workshop'] as number } };
    }
    return { blows: all.map((b) => 1 + (b.pack?.length ?? 0)), takes: all.reduce((ms, b) => ms + volleyOf(b.volley!), 0), left: now.foe.workshop, all };
  };
  const fifteen = told(15, 40, 14);
  expect(fifteen).toMatchObject({ blows: [1, 3, 4, 6, 1], left: 40 - 20 });
  expect(fifteen.takes).toBeLessThan(3000);
  expect(fifteen.all.map((b) => weighs(b.volley!))).toEqual([false, false, false, false, true]);
  expect(told(6, 40).blows).toEqual([1, 1, 1, 1, 1, 1]); // a small crowd is seen one by one, as it was
  expect(told(15, 9)).toMatchObject({ blows: [1, 1, 3, 3, 1], left: 0 }); // nobody strikes a workshop that is down
});

// Nine broke on the sprinkler in 2.9 s, and only then Joyful Walker struck nine times by itself, until 6.8 s (the critic, 2026-12-24).
const parade = (workshop: number, more: Record<string, unknown>[] = []) => {
  const ids = Array.from({ length: 9 }, (_, i) => `r${i}`), cards = Object.fromEntries([...ids.map((id) => [id, { name: 'Tinkerling', art: '/x/tinkerling.png', power: 1, body: 1, parts: [] }]), ['j', { name: 'Joyful Walker', power: 3, body: 4, parts: [] }], ['w', { name: 'Workshop Sprinkler', art: 'card/workshop_sprinkler.png' }], ['x', { name: 'Buzzer', power: 2, body: 2, parts: [] }]]);
  const was = { cards, you: { core: 'a', robots: [...ids, 'j', 'x'], machines: [], workshop: 9 }, foe: { core: 'b', robots: [], machines: ['w'], workshop }, yard: [] } as unknown as Clankers;
  const then = { ...was, you: { ...was.you, robots: ['j', 'x'] }, foe: { ...was.foe, workshop: Math.max(0, workshop - 9) } } as unknown as Clankers;
  const beats = [{ what: 'attack', robots: ids }, ...ids.map((robot) => ({ what: 'hit', robot, amount: 1, machine: 'w' })), ...more, ...ids.map((robot) => ({ what: 'breaks', robot })), ...ids.map((id) => ({ what: 'workshop', side: 'foe', amount: 1, cause: 'Joyful Walker', fires: 'j', answers: id }))];
  const steps = [{ n: 0, by: null, kind: 'start', source: null, targets: [], beats: [], placement: null, undoes: null, board: was }, { n: 1, by: 'you', kind: 'fight', source: null, targets: [], beats, placement: null, undoes: null, board: then }] as unknown as Step<Clankers>[];
  const told = tellingOf(steps, 1, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
  return { told, blows: told.inside.map(({ beat: b }) => b as Beat & Blow), left: told.inside.map(({ board: b }) => b.foe.workshop), ms: told.beats.map((b) => b * 1300) };
};
it('what answers each of many that break comes with those it answers, faster and faster, and the last has the weight', () => {
  const { blows, left, ms } = parade(30);
  expect(blows.map((b) => b.broken!.length)).toEqual([1, 1, 3, 4]);
  expect(blows.flatMap((b) => b.broken)).toEqual(Array.from({ length: 9 }, (_, i) => `r${i}`));
  expect(blows.map((b) => b.answers)).toEqual([[1, 0], [1, 1], [3, 2], [4, 5]].map(([amount, nth]) => [{ side: 'foe', amount, by: ['j'], nth, of: 9, kills: undefined }]));
  expect(left).toEqual([29, 28, 25, 21]);
  expect(blows[0].says).toMatch(/breaks; Joyful Walker takes 1 off their workshop/);
  for (let i = 1; i < 3; i++) expect(ms[i]).toBeLessThan(ms[i - 1]);
  expect(Math.min(...ms)).toBeGreaterThan(180);
  expect(ms[3]).toBeGreaterThan(ms[2] * 1.4);
  expect(ms.reduce((sum, x) => sum + x)).toBeLessThan(2000);
  const clock = timesOf(blows[2], { you: { robots: [] }, foe: { robots: [] } } as unknown as Clankers, ms[2]);
  expect(lossOf(blows[2], 'foe', clock)).toEqual({ amount: 3, at: clock.arrives });
  expect(clock.arrives).toBeLessThan(ms[2]);
});
it('of them the one that brings the workshop down is the last; and one that struck before it by the rules has its blow', () => {
  const some = parade(4).blows;
  expect(some.map((b) => b.answers?.[0])).toMatchObject([[1, 0], [1, 1]].map(([amount, nth]) => ({ side: 'foe', amount, nth, of: 4 })).concat({ side: 'foe', amount: 2, nth: 2, of: 4, kills: true } as never, undefined as never));
  const { blows, left } = parade(2, [{ what: 'workshop', side: 'foe', amount: 2, by: 'x', cause: 'Buzzer' }]); // it was down before anybody answered
  expect(blows.filter((b) => b.answers?.length)).toEqual([]);
  expect(blows[4]).toMatchObject({ source: 'x', through: 2 });
  expect(left[4]).toBe(0);
});

// The end of Bulwark's turn told each repair and each 1 by itself, 4.7 s of them with a wall of ten, and won with a small one (the critic, 2026-12-24).
const guard = (hurt: number, whole: number, workshop: number, mortars = 0) => {
  const ids = Array.from({ length: hurt + whole }, (_, i) => `r${i}`), cards = Object.fromEntries(ids.map((id) => [id, { name: id, power: 1, body: 5, parts: [] }]));
  const was = { cards, you: { core: 'a', robots: ids, machines: [], workshop: 30 }, foe: { core: 'b', robots: [], machines: [], workshop }, yard: [] } as unknown as Clankers;
  const total = whole + 2 * mortars, then = { ...was, cards: Object.fromEntries(ids.map((id, i) => [id, { ...cards[id], body: i % 2 && (i - 1) / 2 < hurt ? 7 : 5 }])), foe: { ...was.foe, workshop: Math.max(0, workshop - total) } } as unknown as Clankers;
  // As the rules go along the wall: first the mortars, then who is damaged and who is not, one beside the other.
  const beats: Record<string, unknown>[] = ids.slice(0, mortars).map((fires) => ({ what: 'workshop', side: 'foe', amount: 2, cause: 'Riot Mortar', fires }));
  const left = { hurt, whole };
  ids.forEach((id, i) => {
    const mends = left.hurt > 0 && (i % 2 === 1 || !left.whole);
    left[mends ? 'hurt' : 'whole']--;
    beats.push(mends ? { what: 'repair', robot: id, amount: 2 } : { what: 'workshop', side: 'foe', amount: 1, cause: 'BULWARK-9', fires: id });
  });
  const steps = [{ n: 0, by: null, kind: 'start', source: null, targets: [], beats: [], placement: null, undoes: null, board: was }, { n: 1, by: 'you', kind: 'end', source: null, targets: [], beats, placement: null, undoes: null, board: then }] as unknown as Step<Clankers>[];
  const told = tellingOf(steps, 1, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
  return { was, blows: told.inside.map(({ beat: b }) => b as Beat & Blow), left: told.inside.map(({ board: b }) => b.foe.workshop), ms: told.beats.map((b) => b * 1300) };
};
it.each([[1, 1, 0], [0, 2, 0], [2, 3, 0], [4, 6, 2], [0, 10, 0], [0, 10, 3], [7, 6, 3], [2, 18, 3]])('as the turn ends %i are mended together, and then %i fire with %i mortars, faster and faster, in no more than two seconds', (hurt, whole, mortars) => {
  const { blows, left, ms } = guard(hurt, whole, 60, mortars), shots = blows.filter((b) => b.kind === 'blow'), rows = ms.slice(hurt ? 1 : 0);
  expect(blows.map((b) => b.kind)).toEqual([...(hurt ? ['repair'] : []), ...shots.map(() => 'blow')]);
  if (hurt) expect(blows[0].targets).toHaveLength(hurt);
  expect(shots.flatMap((b) => b.fires!)).toHaveLength(whole + mortars);
  expect(left[left.length - 1]).toBe(60 - whole - 2 * mortars);
  for (let i = 1; i < shots.length; i++) expect(shots[i].through).toBeGreaterThanOrEqual(shots[i - 1].through!);
  for (let i = 1; i < shots.length - 1; i++) expect(rows[i]).toBeLessThan(rows[i - 1]);
  expect(shots.map((b) => !!b.wave?.full)).toEqual(shots.map((b, i) => i > 0 && i === shots.length - 1 && b.through! >= 3 && b.through! > shots[i - 1].through!)); // two walls of 1 each shook the hall as an attack does (2026-12-24)
  expect(ms.reduce((sum, x) => sum + x)).toBeLessThan(2000);
});
it.each([[1, 4, 4], [4, 6, 6], [0, 10, 3], [0, 1, 1]])('the shot that brings the workshop down (%i mended, %i fire at %i) winds up, is held, and is the last', (hurt, whole, workshop) => {
  const { was, blows, left, ms } = guard(hurt, whole, workshop), last = blows.length - 1, clock = timesOf(blows[last], was, ms[last]);
  expect(left[last]).toBe(0);
  expect(blows[last].wave?.full).toBe(true);
  expect(clock.winds).toBeGreaterThan(200);
  expect(clock.gives - clock.hits).toBeGreaterThan(100);
  expect(clock.gives).toBeLessThan(ms[last]);
  for (const b of blows.slice(0, last)) expect(b.wave?.full).toBeFalsy();
  expect(ms.reduce((sum, x) => sum + x)).toBeLessThan(2050);
});
it('a program that hits everybody twice strikes in waves, and is told in no more time than two attacks', () => { // Subroutine Cascade out of a Recursive Sentinel hit seven robots twice: 5.5 s (2026-12-24)
  const ids = Array.from({ length: 7 }, (_, i) => `r${i}`), cards = Object.fromEntries([...ids.map((id) => [id, { name: id, power: 1, body: 5, parts: [] }]), ['g', { name: 'Subroutine Cascade', kind: 'program' }]]);
  const was = { cards, you: { core: 'a', robots: [], workshop: 9 }, foe: { core: 'b', robots: ids, workshop: 9 }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: Object.fromEntries(Object.entries(cards).map(([id, c]) => [id, { ...(c as object), body: 3 }])) } as unknown as Clankers;
  const hits = ids.map((robot) => ({ what: 'hit', robot, amount: 1 })), beats = [{ what: 'run' }, ...hits, { what: 'again' }, ...hits.map((e) => ({ ...e }))];
  const steps = [{ n: 0, by: null, kind: 'start', source: null, targets: [], beats: [], placement: null, undoes: null, board: was }, { n: 1, by: 'you', kind: 'run', source: 'g', targets: [], beats, placement: null, undoes: null, board: then }] as unknown as Step<Clankers>[];
  const told = tellingOf(steps, 1, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 }), blows = told.inside.map(({ beat: b }) => b as Beat & Blow);
  expect(blows.map((b) => b.targets!.length)).toEqual([1, 2, 4, 1, 2, 4]);
  expect(blows.map((b) => b.wave!.full)).toEqual([false, false, true, false, false, true]);
  expect(blows[2]).toMatchObject({ hits: [1, 1, 1, 1], thrown: 'a' });
  expect(told.beats.reduce((sum, b) => sum + b * 1300, 0)).toBeLessThan(2500);
});
it('a part that comes off is answered as it falls; one that only goes elsewhere, by itself', () => {
  const gun = { name: 'Gun', power: 3, body: 1 }, sergeant = { name: 'Containment Sergeant', power: 2, body: 5, parts: [] }, frame = { name: 'Frame', power: 8, body: 6, parts: ['p', 'q'] };
  const was = { cards: { p: gun, q: gun, r: frame, s: sergeant }, you: { core: 'a', robots: ['s'], workshop: 9 }, foe: { core: 'b', robots: ['r'], workshop: 9 }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: { ...was.cards, r: { ...frame, parts: [], power: 2, body: 4 } }, yard: ['p', 'q'] } as unknown as Clankers;
  const off = { what: 'off', robot: 'r', part: 'q', off: ['q', 'p'] }, pays = ['q', 'p'].map((answers) => ({ what: 'workshop', side: 'foe', amount: 1, cause: 'Containment Sergeant', fires: 's', answers }));
  const step = { board: then, beats: [off, ...pays], source: 'g', by: 'you' } as unknown as Step<Clankers>, told = beat(off, was, step)!;
  expect(told).toMatchObject({ kind: 'off', answers: [{ side: 'foe', amount: 2, by: ['s'], nth: 0, of: 2 }], set: { 'foe.workshop': 7 } });
  const now = { ...was, cards: { ...was.cards, r: told.set!.r }, foe: { ...was.foe, workshop: 7 } } as unknown as Clankers;
  expect(pays.map((raw) => beat(raw, now, step))).toEqual([null, null]);
  expect(beat(off, was, { ...step, board: { ...then, yard: [] } } as Step<Clankers>)).toBeNull(); // it goes into a hand
  expect(beat(pays[0], was, { ...step, board: { ...then, yard: [] } } as Step<Clankers>)).toMatchObject({ through: 1, thrown: 's' });
});

// It drove up to 70 px at its target before it fired from home (the critic, 2026-12-24).
it.each([[[]], [['saw']], [['saw', 'drone']], [['lance']]])('one that fires from home stays there with %j on it, and one that a program sends goes', (parts) => {
  const cards = { m: { name: 'Mortar Lieutenant', art: '/x/mortar_lieutenant.png', power: 3, body: 5, parts, mounts: 3 }, saw: { name: 'Tickle-Saw', kind: 'gadget', art: '/x/tickle_saw.png', power: 2, body: 1 }, drone: { name: 'Scout Drone', kind: 'gadget', art: '/x/scout_drone.png', power: 0, body: 2 }, lance: { name: 'Logic Lance', kind: 'weapon', art: '/x/logic_lance.png', power: 4, body: 1 }, t: { name: 'Skitterswarm', art: '/x/skitterswarm.png', power: 1, body: 9, parts: [], mounts: 1 } };
  for (const [mine, theirs] of [['you', 'foe'], ['foe', 'you']] as const) {
    const side = (robots: string[], core: string) => ({ core, robots, machines: [], workshop: 30 }), was = { cards, [mine]: side(['m'], 'a'), [theirs]: side(['t'], 'b'), yard: [] } as unknown as Clankers;
    const then = { ...was, cards: { ...cards, t: { ...cards.t, body: 6 } } } as unknown as Clankers, hit = { what: 'hit', robot: 't', amount: 3, by: 'm' };
    const fired = beat(hit, was, { kind: 'act', by: mine, source: 'm', targets: ['t'], board: then, beats: [hit] } as unknown as Step<Clankers>)!;
    expect(fired).toMatchObject({ source: 'm', home: true });
    expect(isShot(strikesAs(fired, was))).toBe(true);
    const sent = beat(hit, was, { kind: 'run', by: mine, source: 'g', targets: ['m'], board: then, beats: [hit] } as unknown as Step<Clankers>)!;
    expect(strikesAs(sent, was)).toBe(styleOf(was, 'm'));
  }
});

it('an old program that a robot runs once more strikes by itself', () => { // Loop Engine ran at everybody Subroutine Cascade hits, one after another (2026-12-23)
  const engine = { name: 'Loop Engine', power: 3, body: 8, parts: [] }, walker = { name: 'Walker', power: 5, body: 9, parts: [] }, cascade = { name: 'Subroutine Cascade', kind: 'program' };
  const was = { cards: { e: engine, r: walker, g: cascade }, you: { core: 'a', robots: ['r'], workshop: 9 }, foe: { core: 'b', robots: ['e'], workshop: 9, programs_run: ['g'] }, yard: [] } as unknown as Clankers;
  const then = { ...was, cards: { ...was.cards, r: { ...walker, body: 8 } } } as unknown as Clankers;
  const hit = beat({ what: 'hit', robot: 'r', amount: 1 }, was, { kind: 'act', by: 'foe', source: 'e', targets: ['g'], board: then } as unknown as Step<Clankers>)!;
  expect(hit).toMatchObject({ source: 'g', thrown: 'b' });
});
