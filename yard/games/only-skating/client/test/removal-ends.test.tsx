// Wheels's cart, the Shop (views.tsx `Shop`). Ask beast T5-shop-remove-ends: taking a card out at the shop ended the
// visit with no word, where it left nothing to pay for (core run/fence.ts `leaveIfOneWay`); the removal says "Ends your
// visit" exactly where it would. Every price the cart draws is what the engine's step takes, and every act of the page
// is a control on it, its parts for sale among them. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/removal-ends.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { removalEnds, shopRow } from "../views.tsx";

/** A card for sale's width (views.tsx `SHOP_CARD`). */
const SHOP_CARD_W = 120;

type Legal = ReturnType<typeof legalActions>[number];

/** Plays a new run by the greedy player (a `prefer`red act first) to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal, o: Observation) => boolean = () => false): GameState {
  const r = rand(n);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000; i++) {
    const o = observe(game, s);
    if (want(s, o)) return s;
    const legal = legalActions(game, s);
    const pick = legal.find((l) => prefer(l, o)) ?? greedyPolicy(r, legal, s, game);
    const out = step(game, s, pick.action, { events: false });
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

describe("a removal that ends the shop's visit", () => {
  it("says so where nothing would be left to pay for, and only there", () => {
    const o = observe(game, fence);
    if (o.screen.view !== "fence") throw new Error("the state is no shop");
    const cheapest = Math.min(...o.screen.cards.map((c) => c.price), ...o.screen.relics.map((r) => r.price));
    const price = o.screen.removalPrice;
    // Coin for the removal alone: it ends the visit.
    expect(removalEnds(o.screen, price)).toBe(true);
    expect(renderState(client, withGold(price), [1440, 900])).toContain('data-removal-ends="true"');
    // Coin for the removal and the cheapest thing after it: the visit stays open.
    expect(removalEnds(o.screen, price + cheapest)).toBe(false);
    expect(renderState(client, withGold(price + cheapest), [1440, 900])).not.toContain("data-removal-ends");
  });
});

describe("the Shop", () => {
  // Coin enough for everything, so every card, every part and the removal are on sale at once.
  const rich = withGold(2000);
  const o = observe(game, rich);

  it("draws every act of the page as a control, the parts for sale among them, at the narrow and the wide size", () => {
    expect(o.legal.some((l) => l.action.t === "buyRelic")).toBe(true);
    for (const size of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const html = renderState(client, rich, size);
      for (const l of o.legal) expect(tagsWith(html, { "data-action-key": l.key as string }), `${size.join("x")}: ${l.key as string}`).toHaveLength(1);
    }
  });

  // T7 r5 (unit pages; L140, LN538): the cart sells seven cards since T4 r4, and its one row of cards with the parts in a
  // column beside it ran 1108 wide on a page 992 wide at 1024 by 768. Its cards now stand in rows of the page's width,
  // the parts in a row of their own under them.
  it("lays every card for sale in rows inside the page, the parts in a row of their own", () => {
    const f = o.screen;
    if (f.view !== "fence") throw new Error("the state is no shop");
    expect(f.cards.length).toBeGreaterThanOrEqual(7);
    for (const [w, h] of [
      [1024, 768],
      [1440, 900],
    ] as const) {
      const html = renderState(client, rich, [w, h]);
      const zone = tagsWith(html, { "data-zone": "shop" });
      expect(zone, `${w}x${h}`).toHaveLength(1);
      const width = Number(/width:(\d+)px/.exec(zone[0]!)![1]);
      expect(width, `${w}x${h}`).toBeLessThanOrEqual(w - 32);
      expect(shopRow(w - 32) * (SHOP_CARD_W + 12) - 12, `${w}x${h}`).toBeLessThanOrEqual(width);
      expect(tagsWith(html, { "data-region": "parts-for-sale" }), `${w}x${h}`).toHaveLength(1);
      const at = html.indexOf(zone[0]!);
      expect(html.slice(at, html.indexOf('data-region="parts-for-sale"'))).not.toContain("data-part=");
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
