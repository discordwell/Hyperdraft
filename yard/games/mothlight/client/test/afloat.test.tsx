// The hand on the water (2026-12-23): what the energy pays for rides high in Pip's light, the rest has sunk into the dark.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fight, page, withEnergy } from "../../test/table.ts";
import { turns } from "../afloat.tsx";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { installHandCss } from "../skin/hand.ts";

const DESK = { w: 1728, h: 934 }, PHONE = { w: 844, h: 390 };
const drawn = (s: GameState, at: { readonly w: number; readonly h: number }, aim: number | null = null): string => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  const b = boxFor(at, at === PHONE ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
};
const tags = (m: string, cls: string): string[] => [...m.matchAll(/<[a-z]+ [^>]*>/g)].map((x) => x[0]).filter((t) => new RegExp(`class="[^"]*\\b${cls}(?![-\\w])`).test(t));
const HAND = ["beam", "still", "buoy", "swell", "wake"];

describe.each([["a desk", DESK], ["a phone", PHONE]] as const)("the hand on %s", (_, at) => {
  it("has in the dark just the cards the rules will not let be played, whatever the energy", () => {
    for (const energy of [0, 1, 2, 3]) {
      const s = withEnergy(fight(HAND), energy), hand = page(s).hand;
      const water = tags(drawn(s, at), "card-light");
      expect(water.map((t) => [Number(t.match(/data-float="(\d+)"/)![1]), t.includes("data-dark")])).toEqual(hand.map((h) => [h.uid, !h.playable]));
    }
  });

  it("says its energy in flames, in a number and aloud, and burns another when the last one lights the wick", () => {
    for (const energy of [0, 1, 2, 5]) {
      const m = drawn(withEnergy(fight(HAND), energy), at);
      expect(tags(m, "dish-flame")).toHaveLength(energy);
      expect(m.match(/data-value-of="energy"[^>]*>(\d+)</)?.[1]).toBe(String(energy));
      expect(tags(m, "dish")[0]).toContain(`aria-label="Energy ${energy}"`);
      expect(tags(m, "dish")[0]!.includes("data-last"), `${energy} energy`).toBe(energy === 1);
    }
  });

  it("shows the flames a card would take while it is held", () => {
    const s = withEnergy(fight(["still", "beam", "beam", "beam", "beam"]), 5), cost = page(s).hand[0]!.cost;
    expect(cost).toBeGreaterThan(1);
    const asked = (aim: number | null): number => tags(drawn(s, at, aim), "dish-flame").filter((t) => t.includes("data-asked")).length;
    expect([asked(null), asked(1), asked(2)]).toEqual([0, cost, 1]);
  });
});

// Regression (2026-12-23): a card that could no longer be paid for stood in the dark at once. The shell draws another button
// for such a card, and the button had the moves; what the shell keeps is the card's place.
it("sinks a card by its place in the hand, not by the button the shell draws anew", () => {
  const el = { id: "", textContent: "" };
  installHandCss({ createElement: () => el, head: { appendChild: () => el } } as unknown as Document);
  const rules = [...el.textContent.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, on, does]) => ({ on: on!.trim(), does: does! }));
  const moves = rules.filter((r) => /transition:[^;]*--sink/.test(r.does));
  expect(moves.length).toBeGreaterThan(0);
  for (const r of moves) expect(r.on).not.toMatch(/> :is\(button|\.card/);
  expect(rules.filter((r) => /> :is\(button|> \.ph-slot/.test(r.on) && /transition:[^;]*translate/.test(r.does)).map((r) => r.on)).toEqual([]);
});

describe("the order the cards go in", () => {
  const all = (lit: boolean) => [1, 2, 3, 4].map((uid) => ({ uid, lit }));
  const was = (lit: boolean) => new Map(all(lit).map((c) => [c.uid, c.lit]));

  it("is one after another: into the dark from the far end, back into the light from the lantern's", () => {
    const down = turns(was(true), all(false)), up = turns(was(false), all(true));
    expect([...down].sort((a, b) => a[1] - b[1]).map(([uid]) => uid)).toEqual([4, 3, 2, 1]);
    expect([...up].sort((a, b) => a[1] - b[1]).map(([uid]) => uid)).toEqual([1, 2, 3, 4]);
    expect(new Set(down.values()).size).toBe(4);
  });

  it("leaves alone a card that stays as it was and one that has just come", () => {
    expect([...turns(new Map([[1, true], [2, false], [3, true]]), [{ uid: 1, lit: true }, { uid: 2, lit: false }, { uid: 3, lit: false }, { uid: 9, lit: false }]).keys()]).toEqual([3]);
  });
});
