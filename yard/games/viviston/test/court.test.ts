// The ships of the Court (look/court.ts): what a row says has to fit together, for nothing on the page says so when it does not.
import { expect, test } from "vitest";
import { onBlock } from "../client/fight/grasp.ts";
import type { Fight } from "../client/fight/seam.ts";
import { has, nestOf, shows } from "../client/fight/shows.ts";
import type { State } from "../fight/types.ts";
import { COURT } from "../look/court.ts";
import { lasts, onWay, placeOf, type Stone } from "../look/stone.ts";
import { allowed, board, end, events, press } from "./board.ts";

const all = Object.entries(COURT).map(([kind, s]) => [kind, s.made as Stone] as const);

test.each(all)("%s: every piece has a light, or none, for each of its places, and comes to them", (_kind, { pieces, lights }) => {
  for (const it of pieces) {
    expect(it.puts).toHaveLength(it.goes.length);
    for (const j of it.puts) if (j !== null) expect(lights[j]).toBeDefined();
    if (it.into !== undefined) for (const [i, [x]] of it.into.entries()) if (i > 0) expect(x).toBeGreaterThan(it.into[i - 1]![0]);
    for (const [k] of it.goes.entries()) {
      const way = { from: placeOf(it, 0), to: placeOf(it, k + 1), t: 5 };
      expect(onWay(way, 5).map((v) => v + 0)).toEqual([0, 0]);
      expect(onWay(way, 5.01 + lasts(way))).toEqual(it.goes[k]);
    }
  }
});

test.each(all)("%s: a piece that shuts a light covers all of it, and one that goes into a hollow is out of sight where the light is", (_kind, { pieces, lights }) => {
  for (const { cut: [x, y, w, h], goes, puts, into, wipes } of pieces) for (const [k, j] of puts.entries()) {
    if (j === null || wipes === true) continue; const [a, b, c, d] = lights[j]!, [dx, dy] = goes[k]!;
    if (into !== undefined) { expect(y + h + dy).toBeGreaterThan(b + d); continue; }
    expect([x + dx <= a + 4, y + dy <= b + 4, x + w + dx >= a + c - 4, y + h + dy >= b + d - 4]).toEqual([true, true, true, true]);
  }
});

// Where a piece stands is said by the rules, and has to say the same as they do.
const seen = (s: State): Fight => s as unknown as Fight, down = (s: State, i = 0): number | undefined => shows(seen(s).foes[i]!, seen(s)).down?.[0];

test("Clearance: its slab has set out in the turn in which every hand lets go, and in no other", () => {
  let s = board({ hand: ["palm:9"], deck: Array.from({ length: 9 }, () => "palm:9"), foes: [{ kind: "wipeYourFeet", hull: 900 }], blood: 900 });
  for (let turn = 1; turn <= 5; turn++) { const goes = events(s, "end").some((e) => (e as { act?: string }).act === "tidy"); expect([turn, (down(s) ?? 0) > 0]).toEqual([turn, goes]); s = end(s); }
});

test("the Champion: its bar is before its channel exactly when no other hand may come near it", () => {
  const s = board({ hand: ["palm", "palm"], foes: ["duellist", "monitor"] }), met = press(s, "grab:a0:f1");
  expect([down(s), allowed(s, "grab:a1:f1")]).toEqual([0, true]);
  expect([down(met), allowed(met, "grab:a1:f1")]).toEqual([1, false]);
  expect([down(end(met)), allowed(end(met), "grab:a1:f1")]).toEqual([0, true]);
});

test("the Conclave: its halves lie on one another exactly when nothing hurts it, held or not", () => {
  for (const held of [false, true]) {
    let s = board({ hand: ["palm:4", "palm:4"], deck: Array.from({ length: 9 }, () => "palm:4"), foes: [{ kind: "oyster", hull: 900 }], blood: 900, ...(held ? { on: { a0: "f1" } } : {}) }); const was: unknown[] = [];
    for (let turn = 1; turn <= 5; turn++) { const free = s.arms.find((a) => a.on === null)!, before = s.foes[0]!.hull, hurt = end(press(s, `grab:${free.id}:f1`)).foes[0]!.hull < before; expect([held, turn, down(s) === 0]).toEqual([held, turn, hurt]); was.push(hurt); s = end(s); }
    expect(new Set(was).size, held ? "held it is seen open" : "it opens and shuts").toBeGreaterThan(held ? 0 : 1);
  }
});

test("the Successor: its hollow is empty while it waits, and has the wreck of the ship whose work it does, but not while a hand of hers holds that; its light is on only while it waits", () => {
  const at = (caught: boolean): State => board({ hand: ["palm:20", "palm:20"], deck: ["palm:20", "palm:20"], foes: [{ kind: "relief", hull: 900, ...(caught ? { caught } : {}) }, { kind: "picket", hull: 5 }, { hull: 900 }], on: { a0: "f2", ...(caught ? { a1: "f1" } : {}) }, turn: 2 }), of = (s: State): unknown => has(seen(s).foes.find((f) => f.kind === "relief")!, seen(s))?.of;
  const works = (s: State): unknown => shows(seen(s).foes.find((f) => f.kind === "relief")!, seen(s)).how;
  for (const caught of [false, true]) {
    const s = at(caught), after = end(s), theirs = after.things.find((q) => q.kind === "wreck" && q.of === "picket"), held = theirs !== undefined && after.arms.some((a) => a.on === theirs.id);
    expect([caught, of(s)]).toEqual([caught, undefined]); expect(after.foes.find((f) => f.kind === "relief")!.memo["job"]).toBe("picket"); expect([works(s), works(after)]).toEqual([0, 1]);
    expect([caught, held, of(after)]).toEqual([caught, caught, held ? undefined : "picket"]);
    if (held) {
      // Let go it goes into the hollow, that one and no second, and can be taken out again; when it would have drifted off, the hollow still has it.
      const hand = after.arms.find((a) => a.on === theirs!.id)!; let s = press(after, `drop:${hand.id}`); const lies = (): unknown => has(seen(s).foes.find((f) => f.kind === "relief")!, seen(s)), wreck = s.things.find((q) => q.id === theirs!.id)!;
      expect(lies()).toBe(wreck); expect(nestOf(wreck as unknown as Parameters<typeof nestOf>[0], seen(s))?.kind).toBe("relief"); const again = s.arms.find((a) => allowed(s, `grab:${a.id}:${wreck.id}`)); expect(again).toBeDefined(); expect(of(press(s, `grab:${again!.id}:${wreck.id}`))).toBeUndefined();
      for (let i = 0; i < 4; i++) s = end(s); expect(s.things.some((q) => q.id === wreck.id)).toBe(false); expect(of(s)).toBe("picket");
    }
  }
});

test("four hands on a stone as short as on a phone lie beside one another, from its left end to its right, and never on one spot", () => {
  const stone = { left: -37, right: 37, y: 20, thick: 12, hollows: [] }, size = 14, at = [0, 1, 2, 3].map((i) => onBlock(i, 4, stone, size, 11)?.at.x);
  expect(at.every((x) => x !== undefined && x > stone.left && x < stone.right)).toBe(true); for (let i = 1; i < 4; i++) expect(at[i]! - at[i - 1]!).toBeGreaterThanOrEqual(size);
});
