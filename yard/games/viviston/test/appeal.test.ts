// Appeal, asked for so on 2026-12-23: ships of this run come back. The three that took most blood from her, the worst one last; on Hard, since 2026-12-24 (asked for so), every one with a name that she broke.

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
  const s = start(K, { ...meetingOf(book, { ...begin(3), act: 3, cost, story }, "boss", "appeal"), city: 0, blood: 20, places: ["plain", "plain", "plain", "plain", "plain"], deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], hits: 0, hulls: 1, carry: {}, ...hard } as unknown as Parameters<typeof start>[1]);
  return { ...s, max: 999 };
};
const holds = (s: State, ...on: readonly string[]): State => ({ ...s, arms: s.arms.map((a, i) => (on[i] === undefined ? a : { ...a, on: on[i]!, grip: 99 })) });
const kinds = (s: State): string[] => s.foes.map((f) => f.kind), named = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;

it("the three that took most come one after the other, the worst last, each with that blood on its hull and a harder blow; broken they give half of it back, and it breaks with the last", () => {
  let s = meet({ greaser: 3, seenAndNotHeard: 34, picket: 14, cutter: 21 });
  expect([kinds(s), s.comes?.map((x) => [x.kind, x.in, x.blood])]).toEqual([["appeal", "picket"], [["cutter", 1, 21], ["seenAndNotHeard", 2, 34]]]);
  expect([named(s, "appeal").hull, named(s, "picket").hull]).toEqual([3, fullHull(KINDS["picket"]!, 1) + 14]);
  // One comes each turn, and each strikes harder than it once did.
  const two = end(s), first = named(two, "cutter"); expect([kinds(two), two.comes?.map((x) => x.in)]).toEqual([["appeal", "picket", "cutter"], [1]]);
  const plain = { ...two, foes: two.foes.map((f) => (f.id === first.id ? { ...f, memo: { blood: 21 } } : f)) };
  const most = (x: State): number => Math.max(...named(end(end(x)), "cutter").acts.map((a) => (a.t === "shot" ? (a.n ?? 0) : 0))); expect(most(two) - most(plain)).toBe(KINDS["appeal"]!.n["harder"]);
  // Whoever is out can be caught only while Appeal is.
  const p = named(s, "picket").id, its = (x: State) => new Fight(K, x).caught(x.foes.find((f) => f.id === p)!);
  expect([its(holds(s, p)), its(holds(s, p, "f1"))]).toEqual([false, true]);
  s = end(holds(s, p));
  expect([s.blood, kinds(s), named(s, "appeal").hull]).toEqual([20 + 7, ["appeal", "cutter"], 2]);
  s = end(holds(s, named(s, "cutter").id));
  expect([kinds(s), named(s, "appeal").hull]).toEqual([["appeal", "seenAndNotHeard"], 1]);
  s = end(holds(s, named(s, "seenAndNotHeard").id));
  expect([s.over, s.blood]).toEqual(["won", 20 + 7 + 11 + 17]);
});

// It let nobody out while it was caught (found 2026-12-24): held by a hand that never tires, with the ship that was out broken, the fight stood still for good.
it("held by a Chain Stopper, the ship that was out broken, the next one comes all the same", () => {
  let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }); const picket = named(s, "picket").id;
  s = holds(s, "f1", picket); s = end({ ...s, arms: s.arms.map((a) => (a.on === "f1" ? { ...a, card: "coldHands" } : a)) });
  expect([kinds(s), new Fight(K, s).caught(named(s, "appeal"))]).toEqual([["appeal", "cutter"], true]);
});

// A fight ends, and what the sign at a ship says is what happens (asked for so, 2026-12-25).
it("on Hard a ship broken while Appeal is loose comes back once and no more, one broken while it is caught does not, and either way half of what each took is hers once", () => {
  const cost = { seenAndNotHeard: 34, picket: 14, cutter: 21 }, each = Object.keys(cost).sort();
  const met = (caught: boolean) => {
    let s: State = { ...meet(cost), hard: true }; const came = new Map(s.foes.map((f) => [f.id, f.kind]));
    for (let i = 0; i < 20 && s.over === null; i++) { s = end(holds(s, ...s.foes.filter((f) => caught || f.kind !== "appeal").map((f) => f.id))); for (const f of s.foes) came.set(f.id, f.kind); }
    return { over: s.over, blood: s.blood, came: [...came.values()].filter((kind) => kind !== "appeal").sort() };
  };
  expect(met(true)).toEqual({ over: "won", blood: 20 + 7 + 11 + 17, came: each });
  expect(met(false)).toEqual({ over: "won", blood: 20 + 7 + 11 + 17, came: [...each, ...each].sort() });
});

// Whoever met it for the first time never took hold of it, and saw no reason to (asked for so, 2026-12-25).
it("on Hard its ships have no more hull than their kind, and what it adds to their blows is off them while it is caught, and on them again once it is let go", () => {
  const s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }, [], { hard: true }), blow = (x: State): number => Math.max(...named(x, "picket").acts.map((a) => a.n ?? 0));
  const looks = (x: State): State => { const f = new Fight(K, structuredClone(x)); f.look(); return f.s; }, held = looks(holds(s, "f1"));
  expect(named(s, "picket").hull).toBe(fullHull(KINDS["picket"]!, 1));
  expect([blow(s) - blow(held), blow(looks({ ...held, arms: s.arms }))]).toEqual([KINDS["appeal"]!.n["harder"], blow(s)]);
});

// Under a Flaying Edge it broke with the first of the three, nobody let the others out, and the fight had no end (found in played runs, 2026-12-24).
it("whichever hand is on it, it breaks with the last of the three and not before", () => {
  const wrong: string[] = [];
  for (const id of Object.keys(PARTS)) {
    let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 });
    for (let turn = 0; turn < 9 && s.over === null; turn++) {
      const it = s.foes.find((f) => f.kind === "appeal"), ship = s.foes.find((f) => f.kind !== "appeal"), left = s.foes.filter((f) => f.memo["blood"] !== undefined).length + (s.comes ?? []).length;
      if (!it || it.hull !== left) { wrong.push(`${id}: ${it?.hull ?? "broken"}, ${left} left`); break; }
      s = holds({ ...s, blood: 20 }, it.id, ship?.id ?? it.id);
      s = end({ ...s, arms: s.arms.map((x, i) => (i === 0 ? { ...x, card: id, way: "own" } : x)) });
    }
    if (s.over !== "won" && !wrong.at(-1)?.startsWith(id)) wrong.push(`${id}: ${String(s.over)}`);
  }
  expect(wrong).toEqual([]);
});

// A Graft Bed grown to Early Graft made a hand of it, for its number is less than its pull, and the two that waited never came: the fight had no end (2026-12-24).
it("gone on the first turn, the two that wait come by themselves, one a turn, and the fight can be won", () => {
  let s = meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }); s = { ...s, foes: s.foes.filter((f) => f.kind !== "appeal") };
  s = end(s); expect(kinds(s)).toEqual(["picket", "cutter"]); s = end(s); expect(kinds(s)).toEqual(["picket", "cutter", "seenAndNotHeard"]);
  for (let i = 0; i < 9 && s.over === null; i++) s = end(holds({ ...s, blood: 20 }, ...s.foes.map((f) => f.id)));
  expect(s.over).toBe("won");
});
it("swallowed by a Gullet, whose number is no hull either, it leaves a fight that can be won (asked for so, 2026-12-24)", () => {
  let s = holds(meet({ seenAndNotHeard: 34, picket: 14, cutter: 21 }), "f1"); s = { ...s, things: [], arms: s.arms.map((a, i) => (i === 0 ? { ...a, card: "gullet" } : a)), foes: s.foes.map((f) => (f.id === "f1" ? { ...f, rib: 2 } : f)) };
  s = end(s); expect(kinds(s)).toContain("appeal"); s = end({ ...s, blood: 20 }); expect(kinds(s)).not.toContain("appeal");
  for (let i = 0; i < 9 && s.over === null; i++) s = end(holds({ ...s, blood: 20 }, ...s.foes.map((f) => f.id)));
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

/** She has won these fights, in this order. */
const won = (...groups: readonly string[]): RunState["story"] => groups.map((id) => ({ act: 1, day: 1, what: "won", id, rank: book.groups[id]!.rank }) as const);
it("on Hard every ship with a name that she broke in this run comes back, in the order in which she broke them; where they are fewer than three, before them those that took most", () => {
  const back = (cost: Record<string, number>, ...groups: readonly string[]): string[] => comesBack(book, { ...begin(3), cost, story: won(...groups) }, group).map((x) => x.kind);
  const cost = { picket: 14, cutter: 21, greaser: 3, leastSaid: 9 };
  expect(back(cost, "lanesTurnAbout", "leastSaid", "usualChannels")).toEqual(["picket", "cutter", "leastSaid"]);
  expect(comesBack(book, { ...begin(3, "regular"), cost, story: won("leastSaid") }, group).map((x) => x.kind)).toEqual(["leastSaid", "picket", "cutter"]);
  expect(back(cost, "wipeYourFeet", "handsToYourself", "leastSaid")).toEqual(["wipeYourFeet", "handsToYourself", "leastSaid"]);
  // One that cost her nothing comes all the same, one that never comes back does not, and there is room for five.
  const all = ["seenAndNotHeard", "ifEveryoneDidThat", "handsToYourself", "knowYourStation", "leastSaid", "wipeYourFeet", "lightsOutAtNine"];
  expect(back({}, ...all)).toEqual(["ifEveryoneDidThat", "handsToYourself", "leastSaid", "wipeYourFeet", "lightsOutAtNine"]);
  const s = meet({}, won(...all)); expect([named(s, "appeal").hull, named(s, "appeal").max, kinds(s).length - 1 + (s.comes?.length ?? 0)]).toEqual([5, 5, 5]);
});
