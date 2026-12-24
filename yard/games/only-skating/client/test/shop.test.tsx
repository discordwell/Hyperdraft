// Wheels's cart, the Shop (shop.tsx; views.tsx `Shop`): what it sells, what each thing costs, a card of the deck taken
// out behind a click with a way back, and that only leaving ends the visit. Every price the cart draws is what the
// engine's step takes, and every act of the page is a control on it or behind one. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/shop.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { gestures } from "../gestures.tsx";
import { CLOSER } from "../closer-names.ts";
import { shopCard } from "../views.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays a new run (on Hard, on a board, where `tuning` names one) by the greedy player (a `prefer`red act first) to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal, o: Observation) => boolean = () => false, tuning: string | null = null): GameState {
  const r = rand(n);
  let s = newRun(game, { seed: seed(n), difficulty: tuning === null ? "regular" : "hard", ...(tuning === null ? {} : { tuning }) });
  const played = gameForRun(game, s.run);
  for (let i = 0; i < 3000; i++) {
    const o = observe(played, s);
    if (want(s, o)) return s;
    const legal = legalActions(played, s);
    const pick = legal.find((l) => prefer(l, o)) ?? greedyPolicy(r, legal, s, played);
    const out = step(played, s, pick.action, { events: false });
    if (!out.ok) break;
    s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
  }
  throw new Error("the run never came to the state asked for");
}

const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

/** Goes on toward a Shop: travel to one where it is open; walks past the gods' offer. */
const toShop = (l: Legal, o: Observation): boolean => (l.action.t === "mech" && l.action.payload === "walk") || (l.action.t === "travel" && o.run.map?.stops.find((s) => s.id === (l.action as { readonly stop: string }).stop)?.kind === "shop");

/** The first Shop the run comes to, as it opens. */
const fence = playTo(7, (_, o) => o.screen.view === "fence", toShop);
const withGold = (gold: number): GameState => ({ ...fence, run: { ...fence.run, gold } });

describe("taking a card out", () => {
  // The owner, 2026-12-19: "card removal (should only show your deck when you click and should allow you to back out)".
  it("draws none of the deck until its tile is pressed, and the way to each card is written in the gestures", () => {
    const rich = withGold(2000);
    const o = observe(game, rich);
    const html = renderState(client, rich, [1440, 900]);
    expect(tagsWith(html, { "data-control": TAKE_OUT.open })).toHaveLength(1);
    expect(html).not.toContain("pick-out:");
    for (const l of o.legal.filter((x) => x.action.t === "removeCard")) {
      const uid = l.action.t === "removeCard" ? (l.action.card as number) : 0;
      expect(html).not.toContain(`data-action-key="${l.key as string}"`);
      expect(gestures(l as never, null as never)).toMatchObject({ kind: "click", via: [`[data-control="${TAKE_OUT.open}"]`, `[data-control="${TAKE_OUT.pick(uid)}"]`] });
    }
  });

  it("stays open once nothing is left she can pay for: only leaving ends the visit", () => {
    const o = observe(game, fence);
    if (o.screen.view !== "fence") throw new Error("the state is no shop");
    const broke = withGold(o.screen.removalPrice);
    const take = observe(game, broke).legal.find((l) => l.action.t === "removeCard")!;
    const out = step(game, broke, take.action, { events: false });
    if (!out.ok) throw new Error("the removal was refused");
    const after = observe(game, out.state);
    expect(after.screen.view).toBe("fence");
    expect(after.legal.map((l) => l.action.t)).toEqual(["leaveFence"]);
  });
});

describe("the Shop", () => {
  // Coin enough for everything, so every card, every part and the removal are on sale at once.
  const rich = withGold(2000);
  const o = observe(game, rich);

  // Regression (2026-12-22): a press on a thing for sale bought it, and at a rest a press on a card fixed it and ended the
  // rest, unseen and with no way back. A press lifts it: the page holds no control that pays.
  it("draws every act of the page as a control that takes nothing by itself, the parts for sale among them, at the narrow and the wide size", () => {
    expect(o.legal.some((l) => l.action.t === "buyRelic")).toBe(true);
    for (const size of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const html = renderState(client, rich, size);
      for (const l of o.legal.filter((x) => x.action.t !== "removeCard")) {
        const paid = l.action.t === "buyCard" || l.action.t === "buyRelic";
        expect(tagsWith(html, { "data-action-key": l.key as string }), `${size.join("x")}: ${l.key as string}`).toHaveLength(paid ? 0 : 1);
        if (paid) expect(tagsWith(html, { "data-control": CLOSER.at(l.key as string) }), `${size.join("x")}: ${l.key as string}`).toHaveLength(1);
      }
    }
  });

  // A price her coin does not reach said "You don't have the coin for it yet, or it's gone." (the owner's sheet, 2026-12-24).
  it("says of what she cannot pay that it is too dear, and nothing of its being gone", () => {
    for (const size of [[1440, 900], [1024, 768]] as const) {
      const prices = tagsWith(renderState(client, withGold(0), size), { "aria-disabled": "true" }).filter((t) => t.includes("data-tip-line"));
      expect(prices.length, size.join("x")).toBeGreaterThan(3);
      for (const t of prices) expect(t).toContain('data-tip-line="Too dear for now.');
    }
  });

  it("has no empty shelf on The Same Ten, which is sold parts alone", () => {
    const ten = playTo(7, (_, x) => x.screen.view === "fence", toShop, "deal-the-same-ten");
    for (const size of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const html = renderState(client, ten, size);
      expect(tagsWith(html, { "data-region": "parts-for-sale" }), size.join("x")).toHaveLength(1);
      expect(['data-shelf="fixed"', 'data-shelf="only"', TAKE_OUT.open].filter((w) => html.includes(w))).toEqual([]);
      expect(tagsWith(html, { "data-sold": "" })).toEqual([]);
    }
  });

  it("sells more cards than a fight offers, on shelves inside the page at every size, some of them fixed and some sold only here", () => {
    const f = o.screen;
    if (f.view !== "fence") throw new Error("the state is no shop");
    expect(f.cards.length).toBeGreaterThanOrEqual(10);
    for (const [w, h] of [
      [1024, 768],
      [1440, 900],
    ] as const) {
      const card = shopCard({ w: w - 32, h: h - 72 });
      expect(7 * (card.w + 12), `${w}x${h}`).toBeLessThanOrEqual(w - 32);
      const html = renderState(client, rich, [w, h]);
      expect(html).toContain('data-shelf="fixed"');
      expect(html).toContain('data-shelf="only"');
      expect(tagsWith(html, { "data-zone": "shop" }), `${w}x${h}`).toHaveLength(3);
      expect(tagsWith(html, { "data-region": "parts-for-sale" }), `${w}x${h}`).toHaveLength(1);
    }
  });

  it("says what each thing costs as the engine's step takes it", () => {
    const html = renderState(client, rich, [1024, 768]);
    for (const l of o.legal.filter((x) => x.action.t === "buyCard" || x.action.t === "buyRelic" || x.action.t === "removeCard")) {
      const said = tagsWith(html, { "data-says": "costs", "data-says-of": "gold" }).filter((t) => (/data-says-on="([^"]*)"/.exec(t)?.[1] ?? "").split(" ").includes(encodeURIComponent(l.key as string)));
      expect(said, l.key as string).toHaveLength(1);
      const n = Number(/data-says-n="(\d+)"/.exec(said[0]!)![1]);
      const out = step(game, rich, l.action, { events: false });
      if (!out.ok) throw new Error(`${l.key as string} was refused`);
      expect(rich.run.gold - out.state.run.gold, l.key as string).toBe(n);
    }
  });
});
