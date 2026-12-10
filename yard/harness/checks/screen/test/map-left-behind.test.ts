// screen.map-shows-ahead reads what a route left behind (BRIEF 5.27; HP's "Not built", 2026-12-10: the third game's hard
// room walked past comes back at the gate and its map said nothing). A stop walked past that left something a later
// fight reads is marked, and the fight where it waits shows how many: the plant draws neither and fails; the marks
// drawn pass; a count that is not the one declared fails; and the game's content is read too, so a client that declares
// nothing of what its content leaves behind fails.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import mapCheck, { leftByContent } from "../map-shows-ahead.check.ts";
import leftUnmarked, { leftBehind } from "../../../plants/screen/map-left-unmarked.plant.ts";
import { mapFrame } from "../../../plants/screen/map-base.ts";
import type { MapPage } from "../../../plants/screen/map-base.ts";
import { plantRoot } from "../../../plants/screen/base.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => new Set((v.faults ?? []).map((f) => f.code));

/** The plant's page with its marks drawn as the shell's RunMap draws them: on `b`, and the count on the boss. */
function marked(n = 1) {
  return mapFrame("marked", (page: MapPage) => {
    page.game = { ...page.game!, map: leftBehind(page.game!.map!) };
    page.map = {
      ...page.map!,
      stops: page.map!.stops.map((s) => (s.id === "b" ? { ...s, marks: [{ mark: "left", n: null, seen: true, words: "It waits at the Boss." }] } : s.id === "boss" ? { ...s, marks: [{ mark: "waits", n, seen: true, words: "1 One more waits here." }] } : s)),
    };
  });
}

/** A game whose content leaves a flag when the case named `Hard 1` is walked past, and whose act's boss reads it. */
const content = {
  cases: {
    hard1: { id: "hard1", name: "Hard 1", act: 1, enemies: [], waves: [] },
    gate: { id: "gate", name: "Gate", act: 1, enemies: [{ enemy: "x" }, { enemy: "x", ifFlag: "loose" }], waves: [] },
  },
  acts: [{ act: 1, boss: { variants: [], fallback: "gate" } }],
  map: { passed: { hard1: "loose" } },
};
const GAME = { content } as unknown as Game;

describe("screen.map-shows-ahead: what a route left behind", () => {
  it("fails a stop walked past that left something, drawn with no mark, and a last fight with no count", async () => {
    const v = await onPlant(mapCheck, leftUnmarked, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(new Set(["screen.map-left-unmarked", "screen.map-waits-unshown"]));
  });

  it("passes the marks drawn: the stop walked past, and the count where it waits", async () => {
    const v = await mapCheck.run(NO_GAME, plantRoot(t.ctx, "marked", [marked()]));
    expect(faultsOf(v)).toEqual([]);
  });

  it("fails a count that is not the one declared", async () => {
    const v = await mapCheck.run(NO_GAME, plantRoot(t.ctx, "miscounted", [marked(2)]));
    expect(codes(v)).toEqual(new Set(["screen.map-waits-unshown"]));
  });

  it("reads the game's content: a stop walked past whose case leaves a flag a fight reads is marked, whatever the client says", async () => {
    const page = mapFrame("silent", (p: MapPage) => {
      const map = p.game!.map!;
      // The core names the act's last fight by its own kind (content.ts LAST_STOP).
      p.game = { ...p.game!, map: { ...map, at: "a", stops: map.stops.map((s) => (s.id === "a" ? { ...s, been: "taken" as const } : s.id === "b" ? { ...s, been: "passed" as const, name: "Hard 1" } : s.id === "boss" ? { ...s, kind: LAST_STOP } : s)), kinds: { ...map.kinds, [LAST_STOP]: "Boss" } } };
      p.map = { ...p.map!, stops: p.map!.stops.map((s) => (s.id === "boss" ? { ...s, kind: LAST_STOP } : s)) };
    });
    const v = await mapCheck.run(GAME, plantRoot(t.ctx, "silent", [page]));
    expect(codes(v)).toEqual(new Set(["screen.map-left-unsaid", "screen.map-waits-unsaid"]));
    const declared = { stops: [{ id: "b", kind: "fight", been: "passed" as const, name: "Hard 1" }], paths: [], kinds: {}, at: null };
    expect([...leftByContent(declared, GAME).left]).toEqual(["b"]);
    expect(leftByContent(declared, GAME).atLast).toBe(true);
    // A case whose flag no fight reads leaves nothing behind.
    const unread = { content: { ...content, cases: { ...content.cases, gate: { ...content.cases.gate, enemies: [{ enemy: "x" }] } } } } as unknown as Game;
    expect(leftByContent(declared, unread).left.size).toBe(0);
  });
});
