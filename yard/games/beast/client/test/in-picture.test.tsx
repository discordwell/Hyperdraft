// SCP-1471 in his camera's picture before he meets it (in-picture.tsx; as asked, 2026-12-24): which pages it stands behind,
// and where in their picture. That it covers nothing in the browser is looked at there: a page measures itself.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/in-picture.test.tsx

import { describe, expect, it } from "vitest";
import { LAST_STOP, cloneState } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { ACT_TWO_DECKS, GATE_DECKS } from "../../content/gate-decks.ts";
import { counted } from "../engine.tsx";
import { AWAY, SKULL } from "../from-far.ts";
import { beforeGate } from "../gate.ts";
import { farEndOf, sightingOf, standsAt } from "../in-picture.tsx";
import type { Sighting } from "../in-picture.tsx";
import type { BeastObs } from "../shape.tsx";

const RUNS = [1, 2, 3, 4, 5, 6, 7, 8];
const last = (n: number): GameState => beforeGate(n, ACT_TWO_DECKS.boss_1471[0]!, "boss_1471");
type Stop = { readonly id: string; readonly row: number; kind: string };
/** The way he took to the act's last fight, every stop of the kind `kinds` says for its row. */
function walked(state: GameState, kinds: (row: number) => string): { readonly state: GameState; readonly way: readonly Stop[] } {
  const s = cloneState(state), map = s.run.map!;
  const way = map.taken.map((id) => map.stops.find((x) => x.id === id) as unknown as Stop).sort((a, b) => a.row - b.row);
  for (const x of map.stops as unknown as Stop[]) if (x.kind !== LAST_STOP) x.kind = kinds(x.row);
  return { state: s, way };
}
/** The page `screen` at the `i`th stop of a way, nothing past it taken yet. */
function pageAt(run: ReturnType<typeof walked>, i: number, screen: object): BeastObs {
  const s = cloneState(run.state), map = s.run.map!;
  map.at = run.way[i]!.id as never;
  map.taken = run.way.slice(0, i + 1).map((x) => x.id) as never;
  return { ...counted(s as never), screen: screen as BeastObs["screen"] };
}
const pays = (choice: string) => ({ view: "reward", choice: { choice, options: [] } });
const CARDS = pays("card"), LOCKERS = pays("prizeRelic");
const seenOn = (run: ReturnType<typeof walked>, screen: object = CARDS): (Sighting | null)[] => run.way.map((_, i) => sightingOf(pageAt(run, i, screen)));

describe("the pages it stands behind", () => {
  const times = (at: readonly (Sighting | null)[]): number[] => at.flatMap((x) => (x === null ? [] : [x.n]));

  it("are some of those between Act 2's fights, once in two stops, and never the act's first", () => {
    const seen = new Set<string>();
    for (const n of RUNS) {
      const at = seenOn(walked(last(n), (row) => (row === 10 ? "rest" : "fight")));
      expect(at[0]).toBeNull();
      expect(times(at)).toEqual([0, 1, 2, 3, 4]);
      seen.add(at.map((x) => (x === null ? "-" : "x")).join(""));
    }
    expect(seen.size, "not the same stops in every run").toBeGreaterThan(3);
  });

  it("are the cards a fight pays and the lockers alone, so it is seen once at a stop, and never in a fight", () => {
    for (const n of RUNS) {
      const run = walked(last(n), () => "hard");
      for (const screen of [pays("relic"), { view: "encounter" }, { view: "board" }, { view: "fence" }, { view: "study" }]) expect(times(seenOn(run, screen))).toEqual([]);
      for (const kind of ["rest", "shop", LAST_STOP]) for (const screen of [CARDS, LOCKERS]) expect(times(seenOn(walked(last(n), () => kind), screen)), kind).toEqual([]);
      expect(times(seenOn(walked(last(n), () => "stores"), LOCKERS)).length).toBeGreaterThan(3);
    }
  });

  it("has it at the one of two stops that has a page for it, where the other has none", () => {
    for (const n of RUNS) for (const odd of [0, 1]) expect(times(seenOn(walked(last(n), (row) => (row % 2 === odd ? "rest" : "fight"))))).toEqual([0, 1, 2, 3, 4]);
  });

  it("are in no run whose Act 2 ends on another, and in no other act", () => {
    expect(seenOn(walked(beforeGate(1, ACT_TWO_DECKS.boss_3199[0]!, "boss_3199"), () => "fight")).every((x) => x === null)).toBe(true);
    expect(seenOn(walked(beforeGate(1, GATE_DECKS[0]!), () => "fight")).every((x) => x === null)).toBe(true);
  });
});

describe("where it stands", () => {
  const him = { feet: { y: 550 }, height: 370 }, end = farEndOf(him), W = 1728;
  const over = (at: { readonly x: number; readonly foot: number; readonly tall: number }, r: Rect): boolean =>
    at.x + SKULL.right * at.tall > r.x && at.x - SKULL.left * at.tall < r.x + r.w && at.foot > r.y && at.foot - at.tall < r.y + r.h;

  it("is behind nothing on the page, and nowhere where there is no such place", () => {
    for (let k = 0; k < 400; k++) {
      const some = (i: number): number => ((k * 7919 + i * 104729) % 1000) / 1000;
      const taken = [0, 1, 2, 3, 4].map((i): Rect => ({ x: some(i) * 1500, y: some(i + 9) * 600, w: 40 + some(i + 20) * 500, h: 40 + some(i + 30) * 400 }));
      const at = standsAt({ n: k % 5, by: some(50) }, end, W, taken);
      if (at !== null) expect(taken.some((r) => over(at, r)), JSON.stringify([taken, at])).toBe(false);
    }
    expect(standsAt({ n: 0, by: 0.5 }, end, W, [{ x: 0, y: 300, w: W, h: 60 }])).toBeNull();
  });

  it("is free all round where there is such a place, and else in the gap that it just fits", () => {
    const cage = { x: 400, y: 380, w: 316, h: 200 }, cells = { x: 780, y: 220, w: 300, h: 130 }, cards = { x: 780, y: 353, w: 920, h: 420 };
    const shut = { x: 0, y: 200, w: 410, h: 380 }, open = { x: 1100, y: 353, w: 600, h: 420 };
    for (let k = 0; k <= 10; k++) {
      const by = k / 10.001, gap = standsAt({ n: 2, by }, end, W, [shut, cage, cells, cards])!, free = standsAt({ n: 2, by }, end, W, [shut, cage, open])!;
      expect([gap.x > 716, gap.x < 780]).toEqual([true, true]);
      expect(Math.min(free.x - SKULL.left * free.tall - 716, 1100 - free.x - SKULL.right * free.tall)).toBeGreaterThan(0.4 * free.tall);
    }
  });

  it("is nearer each time by less than is missed, and never nearer than its fight begins", () => {
    const tall = [0, 1, 2, 3, 4].map((n) => standsAt({ n, by: 0 }, end, W, [])!.tall);
    for (const [i, t] of tall.entries()) if (i > 0) expect([t > tall[i - 1]!, t / tall[i - 1]! < 1.08]).toEqual([true, true]);
    expect(tall.at(-1)).toBeCloseTo(AWAY.tall * him.height);
  });
});
