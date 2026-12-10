// The shell's map of branching paths (ui/RunMap.tsx; BRIEF 5.27, the owner's golden rule: the paths and the kind of every
// stop are seen ahead). It draws every stop with the page contract's attributes and its kind's word as its label and
// tooltip, every path, and the stops the player may take now as buttons with their actions; it lays the rows out from
// the act's first stops to its last.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { ActionKey } from "../src/engine.ts";
import type { MapFacts } from "../src/page.ts";
import { RunMap, mapLayout } from "../src/ui/RunMap.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const MAP: MapFacts = {
  stops: [
    { id: "a", kind: "fight" },
    { id: "b", kind: "fight" },
    { id: "c", kind: "elite" },
    { id: "d", kind: "shop" },
    { id: "boss", kind: "boss" },
  ],
  paths: [["a", "c"], ["a", "d"], ["b", "d"], ["c", "boss"], ["d", "boss"]],
  kinds: { fight: "Fight", elite: "Elite fight", shop: "Shop", boss: "Boss" },
  at: null,
};

describe("the map of branching paths", () => {
  it("draws every stop with its kind's word, every path, and the stops open now as buttons", () => {
    const { store } = testStore();
    const open = { a: "go:a" as ActionKey, b: "go:b" as ActionKey };
    const html = render(store, createElement(RunMap, { map: MAP, open, take: () => {}, w: 800, h: 600 }));
    for (const s of MAP.stops) expect(tagsWith(html, { "data-stop": s.id, "data-stop-kind": s.kind, "aria-label": MAP.kinds[s.kind]!, "data-tip": MAP.kinds[s.kind]! }), s.id).toHaveLength(1);
    // The markup escapes the path's ">"; the page's attribute reads "a>c".
    for (const [a, b] of MAP.paths) expect(tagsWith(html, { "data-path": `${a}&gt;${b}` })).toHaveLength(1);
    expect(tagsWith(html, { "data-action-key": "go:a" })[0]).toMatch(/^<button/);
    expect(tagsWith(html, { "data-stop": "c" })[0]).toMatch(/^<div/);
  });

  it("lays the act out from its first stops at the foot to its last at the head", () => {
    const at = mapLayout(MAP);
    expect(["a", "b", "c", "d", "boss"].map((id) => at.get(id)!.row)).toEqual([0, 0, 1, 1, 2]);
    expect(at.get("a")!.y).toBe(1);
    expect(at.get("boss")!.y).toBe(0);
    expect(at.get("a")!.x).toBeLessThan(at.get("b")!.x);
  });
});
