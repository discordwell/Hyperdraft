// Appeal, asked for so on 2026-12-23: ships of this run come back. The three that took most blood from her, the worst one last.

import { expect, it, vi } from "vitest";
import { Niches } from "../client/fight/niches.ts";
import type { Fight as Seen } from "../client/fight/seam.ts";
import { book } from "../content/index.ts";
import { Fight, start } from "../fight/engine.ts";
import { fullHull, type State } from "../fight/types.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { comesBack, meetingOf } from "../rules/reckon.ts";
import type { RunState } from "../rules/types.ts";
import { begin } from "./quick.ts";
import { end, K } from "./board.ts";

vi.mock("../look/art.ts", () => ({ picture: () => Promise.resolve({ naturalWidth: 2480, naturalHeight: 660 }) }));

const group = book.groups["appeal"]!;
/** The fight against it, for whom these ships cost so much. Her hands are strong enough for anything, and hold nothing yet. */
const meet = (cost: Record<string, number>, story: RunState["story"] = [], hard: { readonly hard?: true } = {}): State => {
  const s = start(K, { ...meetingOf(book, { ...begin(3), act: 3, cost, story }, "boss", "appeal"), blood: 20, lights: 0, places: ["plain", "plain", "plain", "plain", "plain"], deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], hits: 0, hulls: 1, carry: {}, ...hard } as unknown as Parameters<typeof start>[1]);
  return { ...s, max: 999 };
};
const holds = (s: State, ...on: readonly string[]): State => ({ ...s, arms: s.arms.map((a, i) => (on[i] === undefined ? a : { ...a, on: on[i]!, grip: 500 })) });
const kinds = (s: State): string[] => s.foes.map((f) => f.kind), named = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;

// "The implementation just feels off" (the owner, 2026-12-26): all of them stood there by the third turn.
it("the three that took most are heard one at a time, the worst last: the next comes when one breaks, or when its turns are up; each has armour and strikes harder while Appeal is loose; broken it gives half of what it took back", () => {
  const { turns, armour } = KINDS["appeal"]!.n as { turns: number; armour: number }, harder = KINDS["appeal"]!.pull;
  let s = meet({ greaser: 3, seenAndNotHeard: 34, picket: 14, cutter: 21 });
  expect([kinds(s), s.comes?.map((x) => [x.kind, x.in, x.blood])]).toEqual([["appeal", "picket"], [["cutter", turns, 21], ["seenAndNotHeard", 2 * turns, 34]]]);
  expect([named(s, "appeal").hull, named(s, "picket").hull]).toEqual([3, fullHull(KINDS["picket"]!, 1) + 14 + armour]);
  // Nobody breaks: the next comes all the same.
  const long = { ...s, blood: 900 }, slow = end(long, turns); expect([kinds(end(long, turns - 1)), kinds(slow)]).toEqual([["appeal", "picket"], ["appeal", "picket", "cutter"]]);
  const plain = { ...slow, foes: slow.foes.map((f) => (f.kind === "cutter" ? { ...f, memo: { blood: 21 } } : f)) };
  const most = (x: State): number => Math.max(...named(end(end(x)), "cutter").acts.map((a) => (a.t === "shot" ? (a.n ?? 0) : 0))); expect(most(slow) - most(plain)).toBe(harder);
  // Whoever is out can be caught only while Appeal is.
  const p = named(s, "picket").id, its = (x: State) => new Fight(K, x).caught(x.foes.find((f) => f.id === p)!);
  expect([its(holds(s, p)), its(holds(s, p, "f1"))]).toEqual([false, true]);
  // One breaks: the next is there the turn after.
  s = end(holds(s, p)); expect([s.blood, kinds(s), named(s, "appeal").hull]).toEqual([20 + 7, ["appeal", "cutter"], 2]);
  s = end(holds(s, named(s, "cutter").id)); expect([kinds(s), named(s, "appeal").hull]).toEqual([["appeal", "seenAndNotHeard"], 1]);
  s = end(holds(s, named(s, "seenAndNotHeard").id)); expect([s.over, s.blood]).toEqual(["won", 20 + 7 + 11 + 17]);
});

// "Can't be caught" stood over the Eclipse, and a Ship Hook caught it (found by a player, 2026-12-28): whoever catches by itself, a part in any of its ways or somebody aboard, is held to that word too.
it("while Appeal is loose nothing catches what it calls back, not even what catches by itself", () => {
  const s = meet({ picket: 40, cutter: 21 }), ship = s.foes.find((f) => f.kind !== "appeal")!;
  const all = Object.values(PARTS).flatMap((p) => ([[null, p.on], ["own", p.own?.on], ["metal", p.metal?.on]] as const).filter(([way, on]) => on?.catches !== undefined || (way !== null && on !== undefined && p.on?.catches !== undefined)).map(([way]) => ({ card: p.id, way })));
  expect(all.length).toBeGreaterThan(2);
  const caughtBy = (at: State, on: readonly string[], one: (typeof all)[number]): boolean => { const x = holds(at, ...on), v = { ...x, arms: x.arms.map((a, i) => (i === 0 ? { ...a, ...one, grip: 1 } : a)) } as State; return new Fight(K, v).caught(v.foes.find((f) => f.id === ship.id)!); };
  for (const one of all) expect(caughtBy(s, [ship.id], one), `${one.card} ${one.way}`).toBe(false);
  // Nor does she who lifts the first ship of a fight.
  const lifted = { ...s, people: [{ id: "bernadette", counts: {} }], foes: s.foes.map((f) => (f.id === ship.id ? { ...f, memo: { ...f.memo, lifted: s.arms[0]!.id } } : f)) } as State, plain = { card: "palm", way: null };
  expect([caughtBy(lifted, [ship.id], plain), caughtBy(lifted, [ship.id, named(s, "appeal").id], plain)]).toEqual([false, true]);
  // With Appeal in our hands the same hook does it.
  expect(caughtBy(s, [ship.id, named(s, "appeal").id], { card: "coatHooks", way: null })).toBe(true);
});

// Asked for so, 2026-12-26: under each of them stands what it did the last time.
it("a ship that comes back knows what it did: the blood it took in the run, and the turns of the last fight it stood in", () => {
  const s = { ...begin(3), act: 3, cost: { cutter: 21, picket: 14 }, lasted: { cutter: 4 } };
  expect(comesBack(book, s, group)).toEqual([{ kind: "monitor", blood: 0 }, { kind: "picket", blood: 14 }, { kind: "cutter", blood: 21, turns: 4 }]);
});

// It let nobody out while it was caught (found 2026-12-24): held by a hand that never tires, with the ship that was out broken, the fight stood still for good.
it("held by a Chain Stopper, the ship that was out broken, the next one comes all the same", () => {
  let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }); const picket = named(s, "picket").id;
  s = holds(s, "f1", picket); s = end({ ...s, arms: s.arms.map((a) => (a.on === "f1" ? { ...a, card: "coldHands" } : a)) });
  expect([kinds(s), new Fight(K, s).caught(named(s, "appeal"))]).toEqual([["appeal", "cutter"], true]);
});

// Whoever met it for the first time never took hold of it, and saw no reason to (asked for so, 2026-12-25).
it("on Hard the blood they took is not on their hull, and what it adds to their blows is off them while it is caught, and on them again once it is let go", () => {
  const s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }, [], { hard: true }), blow = (x: State): number => Math.max(...named(x, "picket").acts.map((a) => a.n ?? 0));
  const looks = (x: State): State => { const f = new Fight(K, structuredClone(x)); f.look(); return f.s; }, held = looks(holds(s, "f1"));
  const { armour } = KINDS["appeal"]!.hard!.n as { armour: number }, harder = KINDS["appeal"]!.hard!.pull!; expect(named(s, "picket").hull).toBe(fullHull(KINDS["picket"]!, 1) + armour);
  expect([blow(s) - blow(held), blow(looks({ ...held, arms: s.arms }))]).toEqual([harder, blow(s)]);
  // Whoever has not the grip for it had nothing of a hand there, and five decks of five that lost had laid none (2026-12-27).
  const some = looks({ ...s, arms: s.arms.map((a, i) => (i < 2 ? { ...a, on: "f1", grip: 4 } : a)) }); expect([blow(s) - blow(some), blow(looks({ ...some, arms: s.arms }))]).toEqual([8, blow(s)]);
});

// Under a Flaying Edge it broke with the first of the three, nobody let the others out, and the fight had no end (found in played runs, 2026-12-24).
it("whichever hand is on it, it breaks with the last of the three and not before", () => {
  const wrong: string[] = [];
  for (const id of Object.keys(PARTS)) {
    let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 });
    for (let turn = 0; turn < 12 && s.over === null; turn++) {
      const it = s.foes.find((f) => f.kind === "appeal"), ship = s.foes.find((f) => f.kind !== "appeal"), left = s.foes.filter((f) => f.memo["blood"] !== undefined).length + (s.comes ?? []).length;
      // A Submission Hold puts a ship out of the fight that was caught for two turns, and this one as well: then the others come by themselves.
      if (it !== undefined && it.hull !== left) { wrong.push(`${id}: ${it.hull}, ${left} left`); break; }
      s = holds({ ...s, blood: 20 }, it?.id ?? ship!.id, ship?.id ?? it!.id);
      s = end({ ...s, arms: s.arms.map((x, i) => (i === 0 ? { ...x, card: id, way: "own" } : x)) });
    }
    if (s.over !== "won" && !wrong.at(-1)?.startsWith(id)) wrong.push(`${id}: ${String(s.over)}`);
  }
  expect(wrong).toEqual([]);
});

// A Graft Bed grown to Early Graft made a hand of it, for its number is less than its pull, and the two that waited never came: the fight had no end (2026-12-24).
it("gone on the first turn, the two that wait come by themselves when their turns are up, and the fight can be won", () => {
  let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }); s = { ...s, blood: 900, foes: s.foes.filter((f) => f.kind !== "appeal") }; const { turns } = KINDS["appeal"]!.n as { turns: number };
  s = end(s, turns); expect(kinds(s)).toEqual(["picket", "cutter"]); s = end(s, turns); expect(kinds(s)).toEqual(["picket", "cutter", "seenAndNotHeard"]);
  for (let i = 0; i < 9 && s.over === null; i++) s = end(holds({ ...s, blood: 900 }, ...s.foes.map((f) => f.id)));
  expect(s.over).toBe("won");
});
it("swallowed by a Gullet, whose number is no hull either, it leaves a fight that can be won (asked for so, 2026-12-24)", () => {
  let s = holds(meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }), "f1"); s = { ...s, blood: 900, things: [], arms: s.arms.map((a, i) => (i === 0 ? { ...a, card: "gullet" } : a)), foes: s.foes.map((f) => (f.id === "f1" ? { ...f, rib: 2 } : f)) };
  s = end(s); expect(kinds(s)).toContain("appeal"); s = end({ ...s, blood: 900 }); expect(kinds(s)).not.toContain("appeal");
  for (let i = 0; i < 9 && s.over === null; i++) s = end(holds({ ...s, blood: 900 }, ...s.foes.map((f) => f.id)));
  expect(s.over).toBe("won");
});

// The Orchard and the Capstan came back in one fight of three (2026-12-24): who comes back was kept as a list, and they were newer than it.
it("no ship from the end of an act comes back, nor one that stands beside it", () => {
  const ends = Object.values(book.groups).flatMap((g) => (g.rank === "boss" ? g.foes : []));
  expect(ends.filter((id) => book.foes[id]?.back !== undefined)).toEqual([]);
  expect(comesBack(book, { ...begin(3), cost: { ...Object.fromEntries(ends.map((id) => [id, 90])), cutter: 4 } }, group).map((x) => x.kind)).toContain("cutter");
});

// The page of this fight stood still from its first picture on, for the wall asked for a third left of its first one (2026-12-24).
it("its wall is drawn in every picture, from whole to the last slab, whichever ship breaks", async () => {
  const drawn: string[] = [], g: CanvasRenderingContext2D = new Proxy({} as CanvasRenderingContext2D, { set: () => true, get: (_, k) => (k === "canvas" ? { width: 1728, height: 934 } : k === "getTransform" ? () => ({ a: 1 }) : k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop: () => undefined }) : () => { drawn.push(String(k)); }) });
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => g }) });
  for (const order of [["picket", "cutter", "seenAndNotHeard"], ["seenAndNotHeard", "picket", "cutter"]]) {
    const wall = new Niches(); await Promise.resolve();
    let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }), now = 0; const shakes: number[] = [];
    const draws = (): void => { for (let i = 0; i < 70; i++) { now += 0.1; shakes.push(wall.draw(g, s as unknown as Seen, { w: 1728, bar: 55, k: 1 }, now, 0.1, false, !s.foes.some((f) => f.kind === "appeal"))); } };
    draws();
    for (const kind of order) { s = { ...s, comes: (s.comes ?? []).filter((x) => x.kind !== kind), foes: s.foes.filter((f) => f.kind !== kind && ((s.comes ?? []).some((x) => x.kind !== kind) || s.foes.some((q) => q.kind !== kind && q.kind !== "appeal") || f.kind !== "appeal")) }; draws(); }
    // Each of the first two shakes the page as its third leans out, and the last as all of it comes down.
    expect(shakes.filter((x) => x > 0)).toEqual([0.45, 0.45, 1]);
  }
  expect(drawn).toContain("drawImage");
  vi.unstubAllGlobals();
});
