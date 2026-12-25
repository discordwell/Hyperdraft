// The door to a fight of PUT IT DOWN (src/doors/put-it-down.ts), for players that think. 2026-12-25: whoever thinks ahead there may know
// what the page shows and nothing else, and what comes of a key behind the door is what comes of it on the page.
// The game's folder lies on its lead's branch: where it is not there, there is nothing to try.

import { existsSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { findLines } from "../src/ahead.ts";
import type { FightDoor } from "../src/fight-door.ts";
import { type Fight, type Rules, openRules, pidDoor } from "../src/doors/put-it-down.ts";

const GAME = new URL("../../../games/put-it-down/", import.meta.url);
let rules: Rules, door: FightDoor<Fight>, start: (group: string, o?: { readonly deck?: readonly string[]; readonly floor?: number; readonly seed?: number }) => Fight;

/** A number below `n`, by the ones before it. */
const roller = (seed: number) => {
  let h = seed;
  return (n: number): number => (h = (Math.imul(h, 48271) >>> 0) % 0x7fffffff) % n;
};
/** Stronger than anybody has to be, so that a fight goes on whatever is played. */
const strong = (f: Fight): Fight => ({ ...f, rules: { ...f.rules, his: 60, hers: 60 }, arms: [60, 60] });
/** Positions of a fight in which what comes to hand is played. */
function positions(f: Fight, seed: number, most = 24): Fight[] {
  const roll = roller(seed), out: Fight[] = [];
  for (; out.length < most && door.over(f) === null; ) {
    out.push(f);
    const keys = door.legal(f);
    f = door.play(f, roll(4) === 0 ? "end" : keys[roll(keys.length)]!);
  }
  return out;
}
/** The same page over another truth: all that it hides is another way about. */
function twin(f: Fight): Fight {
  const [first, ...rest] = f.waits, told = f.stay["third"]! + f.stay["half"]! > 0;
  return {
    ...f, dice: { seed: f.dice.seed + 12345, rolled: { draw: 3 } }, draw: [...f.draw].reverse(), gone: [...f.gone].reverse(),
    waits: first === undefined || told ? f.waits : [first, ...rest.map((w) => ({ ...w, want: w.want + 31, side: (1 - w.side) as 0 | 1 }))],
    who: f.who.map((w) => ({ ...w, n: w.plan?.do === "run" || w.plan?.do === "jump" ? w.n : w.n + 1 })),
  };
}
/** Asked while other people are in the lift and in the cage than the game has written down, but for the one whom the page names. */
function amongOthers<T>(f: Fight, ask: () => T): T {
  const { TRIPS, CAGE } = rules.foes, trips = [...TRIPS], { then } = CAGE, named = f.cage === undefined ? -1 : f.cage.out % then.length;
  try {
    trips.forEach((_, i) => (TRIPS[i] = { lets: { hard: ["night", "night", "sailor"], regular: ["night", "sailor"] }, then: ["night"] }));
    CAGE.then = then.map((id, i) => (i === named ? id : "night"));
    return ask();
  } finally {
    trips.forEach((trip, i) => (TRIPS[i] = trip));
    CAGE.then = then;
  }
}

describe.skipIf(!existsSync(new URL("fight/door.ts", GAME)))("the door to a fight of PUT IT DOWN", () => {
  beforeAll(async () => {
    const at = (file: string): Promise<any> => import(new URL(file, GAME).href);
    const [{ book }, { GROUPS }, its] = await Promise.all([at("content/index.ts"), at("fight/foes.ts"), openRules()]);
    rules = its;
    door = pidDoor(its, null, { wide: 3, long: 4, rest: { wide: 2, long: 3 } });
    const { health, foeHits } = book.numbers, of = book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits: foeHits.hard }, []);
    start = (group, { deck = book.starter, floor = 6, seed = 7 } = {}) => (its.door as any).start({ seed, act: 1, rank: GROUPS[group].rank, group, foes: GROUPS[group].foes, deck: (deck as readonly string[]).map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: [], health, healthMax: health, own: { late: false, floor }, rules: of });
  });

  it("deals the same from two positions that look alike, whatever lies under them", () => {
    let boys = 0, doors = 0;
    for (const group of ["running", "meeting", "lift", "step"]) for (const f of positions(strong(start(group)), 5)) {
      const t = twin(f), other = <T>(ask: () => T): T => amongOthers(f, ask);
      boys += f.who.filter((w) => w.id === "boy" && w.plan?.do !== "run" && w.plan?.do !== "jump").length;
      doors += Number(f.waits.length > 1);
      expect(other(() => door.seen(t))).toEqual(door.seen(f));
      expect(other(() => [door.health(t), door.foes(t)])).toEqual([door.health(f), door.foes(f)]);
      for (const n of [1, 2]) {
        const dealt = door.might(f, n);
        expect(other(() => door.might(t, n))).toEqual(dealt);
        expect(other(() => door.quick!(t, n))).toEqual(door.quick!(f, n));
        expect(other(() => door.play(dealt, "end"))).toEqual(door.play(dealt, "end"));
      }
    }
    expect(boys).toBeGreaterThan(0);
    expect(doors).toBeGreaterThan(0);
  });

  it("has whoever the page names come out next in every deal, and after him now one and now another", () => {
    const comes = (f: Fight, had: readonly string[]): string[] => f.who.filter((w) => !had.includes(w.uid) && w.id !== "crate").map((w) => w.id);
    const f = strong(start("step")), had = f.who.map((w) => w.uid), named = door.seen(f).more.find((l) => l.startsWith("The cage:"))!, after = new Set<string>();
    for (let n = 0; n < 24; n++) {
      const one = door.play(door.might(f, n), "end"), [who] = comes(one, had);
      expect(named).toContain(rules.foes.KINDS[who!]!.name);
      for (const id of comes(door.play(one, "end"), one.who.map((w) => w.uid))) after.add(id);
    }
    expect(after.size).toBeGreaterThan(3);
  });

  it("brings nobody up of whom a player has not heard, where he goes by what he has met", () => {
    const f = strong(start("lift")), heard = ["widow"], came = new Set<string>(), his = pidDoor(rules, new Set(heard), { wide: 3, long: 4, rest: null });
    for (let n = 0; n < 12; n++) for (let at = his.might(f, n), turn = 0; turn < 4; turn++) for (const w of (at = his.play(at, "end")).who) if (rules.foes.KINDS[w.id]!.thing !== true) came.add(w.id);
    expect([...came].sort()).toEqual([...new Set([...heard, ...f.who.map((w) => w.id).filter((id) => rules.foes.KINDS[id]!.thing !== true)])].sort());
  });

  it("does with a key what the game does, and leaves the position and the game's own lists as they were", () => {
    const lists = JSON.stringify([rules.foes.TRIPS, rules.foes.CAGE]);
    for (const group of ["party", "lift", "step"]) for (const [i, f] of positions(strong(start(group)), 11).entries()) {
      const was = JSON.stringify(f), keys = rules.door.legal(f), deal = door.might(f, i), dealt = JSON.stringify(deal);
      expect(door.legal(f)).toEqual(keys.map((a) => a.key));
      for (const act of [keys.at(-1)!, keys[i % keys.length]!]) expect(door.play(f, act.key)).toEqual(rules.door.step(f, act).state);
      for (const key of ["end", ...door.legal(deal).slice(0, 3)]) door.play(deal, key);
      expect([JSON.stringify(f), JSON.stringify(deal), JSON.stringify([rules.foes.TRIPS, rules.foes.CAGE])]).toEqual([was, dealt, lists]);
    }
  });

  // A second reader, 2026-12-25: a model player drew a key and then did what he had meant to do before. A look began that turn with the draw alone and left the rest to the quick player, and the three it told were worse.
  it("begins with a key that draws both to see what comes and as a whole turn, which can be played whatever is drawn", () => {
    const f = start("running", { deck: ["hum", "toolbox", "shove", "brace", "wax", "shove", "grip", "middle", "wax", "shove"] }), uids = f.cards.map((c) => c.uid), from: Fight = { ...f, hand: uids.slice(0, 5), draw: uids.slice(5) };
    const begun = door.turns!(from, 1, 24).filter((line) => line[0] === `play:${uids[0]}`), whole = begun.filter((line) => line.length > 2 && line.at(-1) === "end");
    expect(begun).toContainEqual([`play:${uids[0]}`]);
    expect(whole.length).toBeGreaterThan(0);
    for (const line of whole) for (const n of [1, 2, 3, 4]) line.reduce((s, key) => { expect(door.legal(s)).toContain(key); return door.play(s, key); }, door.might(from, n));
  });

  it("finds the turn that wins now, and the one by which they do not go down now", () => {
    // The last of them, whom one throw sends home; and nobody behind the doors.
    const f = start("shore"), sailor = f.who.find((w) => w.id === "sailor")!, last: Fight = { ...f, waits: [], who: [{ ...sailor, want: 6 }] };
    const [won] = findLines(door, last);
    expect(won!.end).toMatchObject({ won: won!.deals, lost: 0 });
    expect(won!.end.turns).toMatchObject({ low: 1, high: 1 });
    // One rung is left, and the turn as it stands breaks more than that.
    const low: Fight = { ...start("running", { floor: 0 }), reach: [1, 0] }, wayOut = findLines(door, low)[0]!, still = (f: Fight, n: number): boolean => door.over(door.play(door.might(f, n), "end")) === "lost";
    expect([1, 2, 3].every((n) => still(low, n))).toBe(true);
    expect(wayOut.turns[0]!.lost).toBe(0);
  }, 60_000);
});
