// The door to a fight of Ponderous (src/doors/broadside.ts), for players that think. 2026-12-25: whoever thinks ahead there may
// know what the page shows and nothing else, and a line of keys tried behind the door can be played on the page.

import { afterAll, beforeAll, expect, it } from "vitest";
import { lookAhead } from "../src/ahead.ts";
import type { Fight, Ponderous } from "../src/doors/broadside.ts";
import { ponderous } from "../src/doors/broadside.ts";
import { twin } from "./broadside-twin.ts";

const PLAY = new URL("../../../games/broadside/play/grid/", import.meta.url);
type Rules = Ponderous["rules"] & { start(seed: number, id: string, hard: string): Fight; minds: { captain: (s: Fight) => string[] } };
let door: Ponderous["door"], rules: Rules, thinks: Rules["minds"]["captain"];
beforeAll(async () => {
  ({ door } = await ponderous());
  rules = (await import(new URL("shadow/rules.mjs", PLAY).href)) as Rules;
  // He thinks for a tenth of a second a turn, and here it is all the same what he comes to: any of what he may do.
  thinks = rules.minds.captain;
  rules.minds.captain = (s) => {
    let at = s;
    return Array.from({ length: 4 }, (_, i) => {
      const keys = rules.legal(at).filter((l) => l.key !== "end" && rules.step(at, l.key).state.over === null);
      const key = keys[(s.turn * 31 + i * 17 + s.x + s.y) % Math.max(1, keys.length)]?.key;
      if (key !== undefined) at = rules.step(at, key).state;
      return key;
    }).filter((k) => k !== undefined);
  };
});
afterAll(() => {
  rules.minds.captain = thinks;
});

/** A number below `n`, by the ones before it. */
const roller = (seed: number) => {
  let h = seed;
  return (n: number): number => (h = (Math.imul(h, 48271) >>> 0) % 0x7fffffff) % n;
};
const FIGHTS = ["road.minefield", "road.gap", "road.crossfire", "match.headlong", "match.ambush", "match.halves"];
/** Positions of a fight as its turns begin, she playing what comes to hand. */
function turnsOf(id: string, seed: number, most = 5): Fight[] {
  const roll = roller(seed), out: Fight[] = [];
  let s = rules.start(seed, id, "hard");
  if (s.waits) s = rules.step(s, "his").state;
  while (out.length < most && s.over === null) {
    out.push(s);
    for (let i = 0; i < 3; i++) {
      const keys = rules.legal(s).filter((l) => l.key !== "end");
      if (keys.length > 0) s = rules.step(s, keys[roll(keys.length)]!.key).state;
    }
    s = rules.step(s, "end").state;
    if (s.waits && s.over === null) s = rules.step(s, "his").state;
  }
  return out;
}

/** The page of a position, her spent cards in no order. */
function page(s: Fight): unknown {
  const v = structuredClone(JSON.parse(JSON.stringify(rules.see(s)))) as { piles: { of: { spent: string[] } } };
  v.piles.of.spent.sort();
  return v;
}

it("two positions that look alike and differ in all that the page hides are dealt the same, and go on the same", () => {
  let other = 0;
  for (const id of FIGHTS) for (const s of turnsOf(id, 5)) {
    const t = twin(s);
    expect(page(t), id).toEqual(page(s));
    expect(door.alike(t), id).toBe(door.alike(s));
    expect(door.quick!(t, 1), id).toEqual(door.quick!(s, 1));
    expect(door.turns!(t, 1, 6), id).toEqual(door.turns!(s, 1, 6));
    for (let n = 0; n < 3; n++) {
      let [a, b] = [door.might(s, n), door.might(t, n)];
      expect(b, `${id}, turn ${s.turn}, deal ${n}`).toEqual(a);
      for (let i = 0; i < 2 && door.over(a) === null; i++) [a, b] = [door.play(a, "end"), door.play(b, "end")];
      expect(b, `${id}, turn ${s.turn}, deal ${n}, two turns on`).toEqual(a);
    }
    other += JSON.stringify(t) === JSON.stringify(s) ? 0 : 1;
  }
  expect(other).toBeGreaterThan(FIGHTS.length);
});

it("over many deals each of them does each of its things, and what the page shows stays in every deal", () => {
  const DEALS = 60, all = Array.from({ length: DEALS }, (_, n) => n);
  const kinds = new Map<string, number>();
  let hands = 0;
  for (const id of FIGHTS) for (const s of turnsOf(id, 9, 3)) {
    const deals = all.map((n) => door.might(s, n));
    for (const d of deals) expect(door.alike({ ...d, guess: undefined } as unknown as Fight), id).toBe(door.alike(s));
    if (s.deck.length > 3) expect(new Set(deals.map((d) => d.deck.join())).size, `${id}: her pile`).toBeGreaterThan(1);
    if (s.him !== null) {
      // A swing that he may have sealed is one to each side he can swing to, or none.
      const ways = new Set(deals.map((d) => d.him!.helm?.by ?? 0));
      if (s.him.helm === null && s.him.orders > 0) expect([...ways].sort(), id).toEqual([-1, 0, 1]);
      hands = Math.max(hands, new Set(deals.map((d) => d.him!.hand.map((c) => c.id).join())).size);
    }
    // The move that is shown is done; where they go after it is not one place.
    const next = deals.map((d) => door.play(d, "end")).filter((d) => door.over(d) === null);
    for (const f of s.foes) {
      const after = next.flatMap((d) => d.foes.filter((q) => q.id === f.id && q.to !== null).map((q) => `${q.to!.x - q.x},${q.to!.y - q.y}`));
      if (after.length > DEALS / 2) kinds.set(f.kind, Math.max(kinds.get(f.kind) ?? 0, new Set(after).size));
    }
  }
  // With nobody left the next one comes at once, and the page draws it where it will lie.
  const alone = { ...rules.start(5, "road.column", "hard"), foes: [] };
  const comes = (d: Fight) => d.foes.map((f) => [f.kind, f.x + d.ox, f.y + d.oy]);
  for (const n of all) expect(comes(door.play(door.might(alone, n), "end")), `deal ${n}`).toEqual(comes(rules.step(alone, "end").state));
  expect(hands).toBeGreaterThan(1);
  kinds.delete("half"); // it runs straight on, as its box says
  expect(kinds.size).toBeGreaterThan(3);
  for (const [kind, ways] of kinds) expect(ways, kind).toBeGreaterThan(1);
});

it("whole fights by any keys through the door are the page's own, and a position given to it stays as it was", () => {
  for (const [i, id] of FIGHTS.entries()) {
    const roll = roller(71 + i);
    let s = rules.start(3 + i, id, "hard"), mine = s;
    for (let n = 0; n < 60 && s.over === null; n++) {
      const keys = door.legal(mine), was = JSON.stringify(mine);
      expect(keys, `${id}, key ${n}`).toEqual(rules.legal(s).map((l) => l.key));
      const few = door.likely!(mine);
      expect(few, `${id}, key ${n}`).toEqual(keys.filter((k) => few.includes(k) || !k.startsWith("send:")));
      const key = n % 6 === 5 && keys.includes("end") ? "end" : keys[roll(keys.length)]!;
      const d = door.might(mine, n), dealt = JSON.stringify(d);
      const next = door.play(mine, key);
      door.play(d, key);
      door.seen(d);
      door.alike(d);
      expect([JSON.stringify(mine), JSON.stringify(d)], `${id}, ${key}`).toEqual([was, dealt]);
      s = rules.step(s, key).state;
      if (door.ends(key) && s.waits && s.over === null) s = rules.step(s, "his").state;
      expect(next, `${id}, ${key}`).toEqual(s);
      mine = next;
    }
    expect(door.over(mine) === null ? door.legal(mine).length > 0 : door.legal(mine).length === 0).toBe(true);
  }
});

// 2026-12-25: whoever comes later has the number of its turn to come, so one number was a Flight on one deal and a Gunship on the next, and the look
// told a Flight with the health of a Gunship.
it("a look over many deals tells whoever comes in later by what it is, and with its own health", () => {
  const s = rules.start(5, "road.gunline", "hard"), kinds = new Map<string, Set<string>>(), healths = new Map<string, Set<number>>();
  const add = <T>(to: Map<string, Set<T>>, key: string, value: T): unknown => to.set(key, new Set([...(to.get(key) ?? []), value]));
  for (let n = 1000; n < 1008; n++) for (let i = 0, d = door.might(s, n); i < 3 && door.over(d) === null; i++) {
    d = door.play(d, "end");
    for (const f of door.foes(d)) if (!s.foes.some((q) => `${q.id}` === f.id)) { add(kinds, f.id, f.kind!); add(healths, f.kind!, f.health); }
  }
  // Else nothing here could be mixed up.
  expect(Math.max(...[...kinds.values()].map((x) => x.size))).toBeGreaterThan(1);
  const [look] = lookAhead(door, s, [["end"]], { deals: 8, more: 8, long: 3 }), came = look!.turns.flatMap((t) => t.foes.filter((f) => f.came));
  expect(new Set(came.map((f) => f.name)).size).toBeGreaterThan(1);
  for (const { name, health } of came) {
    const kind = [...healths.keys()].find((k) => name.includes(k));
    expect(kind, name).toBeDefined();
    for (const n of [health.low, health.high]) expect([...healths.get(kind!)!], name).toContain(n);
  }
});
