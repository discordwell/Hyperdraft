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

// Regression (asks beast T7-harder-near and T7-harder-pay-words, 2026-12-11): the next row's rooms stand right over the
// rooms open now, each saying its kind, so a plain way under a Hard room ahead read as marked harder; and a Hard room
// that pays a trophy where a plain room pays none read as paying nothing a word could draw.
describe("screen.harder-way on a map's stops, by their own words", () => {
  /** The page of `mapPage`, with the next row's elite stop drawn right over the plain stop open now, saying its kind. */
  const underAhead = (): BaseFrame<FrameFactsV2> => {
    const f = mapPage({ mark: true, pay: true }) as Mutable<BaseFrame<FrameFactsV2>>;
    for (const size of GRID_NAMES) {
      const page = f.pages[size] as Mutable<FrameFactsV2>;
      const plain = page.controls.find((c) => c.attrs["stop"] === "1a")! as Control;
      const ahead: Control = { ...plain, i: page.controls.length, id: "stop-2b", aria: "Elite fight", attrs: { tip: "Elite fight: 30 gold and a card", control: "stop-2b", stop: "2b", "stop-kind": "elite" }, box: { ...plain.box, y: plain.box.y - plain.box.h - 4 } };
      page.controls = [...page.controls, ahead] as Mutable<FrameFactsV2>["controls"];
    }
    return f as BaseFrame<FrameFactsV2>;
  };

  it("reads a stop's own words and marks, not a stop ahead drawn over it", async () => {
    const v = await harderWay.run(map, plantRoot(t.ctx, "map-under-ahead", [underAhead()]));
    expect(faultsOf(v)).toEqual([]);
  });

  /** A map whose harder room pays a relic and a card, its plain room a card, the game's word for a relic "trophy". */
  const trophies = (said: boolean): BaseFrame<FrameFactsV2> => {
    const f = mapPage({ mark: true, pay: true }) as Mutable<BaseFrame<FrameFactsV2>>;
    for (const size of GRID_NAMES) {
      const page = f.pages[size] as Mutable<FrameFactsV2>;
      const fight = { gold: 0, relic: false, card: true, takes: [] };
      page.game = { ...page.game!, map: { ...page.game!.map!, stops: page.game!.map!.stops.map((x) => (x.id === "1a" ? { ...x, pays: fight } : x.id === "1b" ? { ...x, pays: { ...fight, relic: true } } : x)) } };
      page.controls = page.controls.map((c) => (c.attrs["stop"] === "1b" ? { ...c, attrs: { ...c.attrs, tip: said ? "Elite fight: win a trophy and a card" : "Elite fight: win a card" } } : c.attrs["stop"] === "1a" ? { ...c, attrs: { ...c.attrs, tip: "Fight: win a card" } } : c)) as Mutable<FrameFactsV2>["controls"];
    }
    return f as BaseFrame<FrameFactsV2>;
  };

  it("reads a relic in a harder room's pay by the game's word for one", async () => {
    const trophyGame: Game = { ...map, words: { ...map.words!, relic: "trophy" } };
    expect(faultsOf(await harderWay.run(trophyGame, plantRoot(t.ctx, "map-trophy", [trophies(true)])))).toEqual([]);
    const undrawn = await harderWay.run(trophyGame, plantRoot(t.ctx, "map-trophy-unsaid", [trophies(false)]));
    expect(undrawn.faults![0]!.message).toMatch(/does not draw what it pays beyond a plain way \(trophy\)/);
  });
});

// Regression (ask beast T7-harder-each, 2026-12-11): a row that offers a Hard room (a trophy and a card), a plain
// room (a card) and a prize room with no fight (a trophy) read the Hard room as paying nothing beyond a plain way: the
// prize room's trophy was counted as a plain fight's pay.
describe("screen.harder-way beside a stop with no fight", () => {
  const withPrize = (): BaseFrame<FrameFactsV2> => {
    const f = mapPage({ mark: true, pay: true }) as Mutable<BaseFrame<FrameFactsV2>>;
    for (const size of GRID_NAMES) {
      const page = f.pages[size] as Mutable<FrameFactsV2>;
      const fight = { gold: 0, relic: false, card: true, takes: [] };
      const stops = page.game!.map!.stops.map((x) => (x.id === "1a" ? { ...x, pays: fight } : x.id === "1b" ? { ...x, pays: { ...fight, relic: true } } : x));
      page.game = { ...page.game!, map: { ...page.game!.map!, stops: [...stops, { id: "1c", kind: "shop", pays: { gold: 0, relic: true, card: false, takes: [] } }] } };
      const plain = page.controls.find((c) => c.attrs["stop"] === "1a")! as Control;
      const prize: Control = { ...plain, i: page.controls.length, id: "stop-1c", aria: "Shop", attrs: { ...plain.attrs, tip: "Shop: take a trophy", control: "stop-1c", stop: "1c", "stop-kind": "shop", "action-key": "travel:1c" }, box: { ...plain.box, x: plain.box.x + 3 * plain.box.w } };
      page.controls = [...page.controls.map((c) => (c.attrs["stop"] === "1b" ? { ...c, attrs: { ...c.attrs, tip: "Elite fight: win a trophy and a card" } } : c.attrs["stop"] === "1a" ? { ...c, attrs: { ...c.attrs, tip: "Fight: win a card" } } : c)), prize] as Mutable<FrameFactsV2>["controls"];
    }
    return f as BaseFrame<FrameFactsV2>;
  };

  it("reads the harder room's pay against the plain fights, not against a room with no fight", async () => {
    expect(map.content.map!.kinds["shop"]!.does.does).not.toBe("fight");
    const trophyGame: Game = { ...map, words: { ...map.words!, relic: "trophy" } };
    expect(faultsOf(await harderWay.run(trophyGame, plantRoot(t.ctx, "map-prize-beside", [withPrize()])))).toEqual([]);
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

// Regression (harness unit HZ check, LN379, 2026-12-14: "One way on is fine. Look at the Slay the Spire maps"): a map
// whose stretch has one way on draws that one stop on the map, as the map game the owner named does, and the check read
// the page as a page with one choice. A single way drawn as a choice off a map is still one (harder-way.test.ts).
describe("screen.harder-way on a map with one way on", () => {
  /** The map's first row taken: the one stop of the next row is all that is open. */
  function oneAhead(): BaseFrame<FrameFactsV2> {
    const f = mapPage({ mark: true, pay: true }) as Mutable<BaseFrame<FrameFactsV2>>;
    f.id = "plant/map-one-ahead";
    for (const size of GRID_NAMES) {
      const page = f.pages[size] as Mutable<FrameFactsV2>;
      const one = page.controls.find((c) => c.attrs["action-key"] === "travel:1a")! as Control;
      const last: Control = { ...one, id: "stop-2a", aria: "Go to the Last fight", attrs: { ...one.attrs, tip: "Last fight", "action-key": "travel:2a", control: "stop-2a", stop: "2a", "stop-kind": "last" } };
      page.controls = [...page.controls.filter((c) => !c.attrs["action-key"]?.startsWith("travel:")), last] as Mutable<FrameFactsV2>["controls"];
      (page as unknown as { legal: string[] }).legal = ["travel:2a"];
      const game = page.game as unknown as { map: Record<string, unknown> };
      game.map = { ...game.map, at: "1a", next: ["2a"] };
    }
    return f as BaseFrame<FrameFactsV2>;
  }

  it("passes the map's one stop ahead: one way on is the map's, not a page with one choice", async () => {
    const v = await harderWay.run(map, plantRoot(t.ctx, "map-one-ahead", [oneAhead()]));
    expect(faultsOf(v).filter((x) => x.startsWith("screen.one-way"))).toEqual([]);
  });
});
