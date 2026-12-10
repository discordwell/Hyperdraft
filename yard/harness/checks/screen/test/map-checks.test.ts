// The run page of a run travelled on a map (core run/map.ts), read by the screen checks that hold its golden rule and its
// harder way (BRIEF 5.24, 5.27): `screen.harder-way` reads a stop of the next row as a way on, harder when its kind is a
// harder fight, and wants its mark and its pay drawn on it; `screen.map-shows-ahead` counts a stop hidden on purpose
// and fails one hidden where the game hides no kind. Each on the map's fixture game (games/stub-map).

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../types.ts";
import { loadGame } from "../../../cmd/check.ts";
import type { FrameFactsV2 } from "../facts.ts";
import { GRID_NAMES } from "../facts.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import type { MapPage } from "../../../plants/screen/map-base.ts";
import { mapFrame } from "../../../plants/screen/map-base.ts";
import harderWay from "../harder-way.check.ts";
import mapCheck from "../map-shows-ahead.check.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, testRoot } from "./ctx.ts";

type Control = FrameFactsV2["controls"][number];

let t: TestRoot;
let map: Game;
beforeEach(async () => {
  t = testRoot("stub-map");
  map = await loadGame("stub-map");
});
afterEach(() => t.remove());

const PAYS = { fight: { gold: 15, relic: false, card: true, takes: [] }, elite: { gold: 30, relic: false, card: true, takes: [] } } as const;

/**
 * The first row of a map as the shell's RunMap draws it: a plain fight and a harder one, each a button of the page's
 * actions (`travel:<stop>`) whose tooltip says its kind and its pay, unless `drawn` leaves that out.
 */
function mapPage(drawn: { readonly mark: boolean; readonly pay: boolean }): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("between") as Mutable<BaseFrame<FrameFactsV2>>;
  f.id = `plant/map-harder-${drawn.mark ? "marked" : "unmarked"}-${drawn.pay ? "paid" : "unpaid"}`;
  for (const size of GRID_NAMES) {
    const page = f.pages[size] as Mutable<FrameFactsV2>;
    const like = page.controls[0]! as Control;
    const stop = (id: string, kind: "fight" | "elite", i: number): Control => {
      const word = kind === "elite" ? (drawn.mark ? "Elite fight" : "Room") : "Fight";
      const tip = drawn.pay ? `${word}: ${PAYS[kind].gold} gold and a card` : word;
      // A map of a game's own drawing that marks nothing: no kind in its words, nor in its attributes.
      const attrs: Record<string, string> = { tip, "action-key": `travel:${id}`, control: `stop-${id}`, stop: id, ...(drawn.mark ? { "stop-kind": kind } : {}) };
      return { ...like, i: page.controls.length + i, id: `stop-${id}`, text: "", aria: `Go to the ${word}`, attrs, box: { ...like.box, x: like.box.x + 160 * i } };
    };
    page.controls = [...page.controls, stop("1a", "fight", 0), stop("1b", "elite", 1)] as Mutable<FrameFactsV2>["controls"];
    page.page.kind = "run";
    (page as unknown as { legal: string[] }).legal = ["travel:1a", "travel:1b"];
    page.game = {
      ...page.game!,
      map: {
        stops: [
          { id: "1a", kind: "fight", row: 0, col: 0, pays: PAYS.fight },
          { id: "1b", kind: "elite", row: 0, col: 1, pays: PAYS.elite },
          { id: "2a", kind: "last", row: 1, col: 0 },
        ],
        paths: [["1a", "2a"], ["1b", "2a"]],
        kinds: { fight: "Fight", elite: "Elite fight", last: "Last fight" },
        at: null,
        next: ["1a", "1b"],
      },
    };
  }
  return f as BaseFrame<FrameFactsV2>;
}

describe("screen.harder-way on a map", () => {
  it("passes a harder fight's stop that says its kind and its pay before it is chosen", async () => {
    const v = await harderWay.run(map, plantRoot(t.ctx, "map-shown", [mapPage({ mark: true, pay: true })]));
    expect(faultsOf(v)).toEqual([]);
    expect(v.examined).toBe(GRID_NAMES.length);
  });

  it("fails one whose pay is not drawn, and one that does not say it is harder", async () => {
    const unpaid = await harderWay.run(map, plantRoot(t.ctx, "map-unpaid", [mapPage({ mark: true, pay: false })]));
    expect(new Set(faultsOf(unpaid).map((f) => f.split(" ")[0]))).toEqual(new Set(["screen.harder-pay-undrawn"]));
    expect(unpaid.faults![0]!.message).toMatch(/does not draw what it pays beyond a plain way \(30\)/);
    const unmarked = await harderWay.run(map, plantRoot(t.ctx, "map-unmarked", [mapPage({ mark: false, pay: true })]));
    expect(new Set(faultsOf(unmarked).map((f) => f.split(" ")[0]))).toEqual(new Set(["screen.harder-unmarked"]));
  });
});

describe("screen.map-shows-ahead, a stop hidden", () => {
  /** The contract page's map with stop `c` shown as unknown, its word said. */
  const hidden = (): BaseFrame<FrameFactsV2> =>
    mapFrame("plant/map-hidden-c", (p: MapPage) => {
      p.game = { ...p.game!, map: { ...p.game!.map!, stops: p.game!.map!.stops.map((s) => (s.id === "c" ? { ...s, kind: "unknown" } : s)), kinds: { ...p.game!.map!.kinds, unknown: "Unknown" } } };
      p.map = { ...p.map!, stops: p.map!.stops.map((s) => (s.id === "c" ? { ...s, kind: "unknown", words: "Unknown" } : s)) };
    });

  it("counts a stop the game hides on purpose", async () => {
    const shop = map.content.map!.kinds["shop"]!;
    const hides: Game = { ...map, content: { ...map.content, map: { ...map.content.map!, kinds: { ...map.content.map!.kinds, shop: { ...shop, hidden: true } } } } };
    const v = await mapCheck.run(hides, plantRoot(t.ctx, "map-hidden-on-purpose", [hidden()]));
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/, [1-9]\d* of them hidden on purpose \(shown as unknown\)/);
  });

  it("fails a stop shown as unknown where the game hides no kind", async () => {
    const v = await mapCheck.run(map, plantRoot(t.ctx, "map-hidden-unplanned", [hidden()]));
    expect(new Set(faultsOf(v).map((f) => f.split(" ")[0]))).toEqual(new Set(["screen.map-kind-hidden"]));
  });
});
