// The dark gods' offer on the pages between fights (offer.tsx; LN317, LN321; mechanic synthesis 2.5): wherever the
// observation lists it, each gift shown and Walk on are separate controls, in the game's order of the gifts and never
// the menu's, each gift's price said as the engine's step pays it, the gods' line said over them; the run bar then
// counts the debt. Each page is drawn from a state the pack itself reaches. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/offer.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, HubView, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { godsLine, offerParts } from "../offer.tsx";
import type { SkateObs } from "../shape.tsx";
import { GIFTS, HUB, offerOf, readHub } from "../shape.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays a new run by the greedy player (a `prefer`red act first) to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal) => boolean = () => false): GameState {
  const r = rand(n);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000; i++) {
    if (want(s, observe(game, s))) return s;
    const legal = legalActions(game, s);
    const pick = legal.find(prefer) ?? greedyPolicy(r, legal, s, game);
    const out = step(game, s, pick.action, { events: false });
    if (!out.ok) break;
    s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
  }
  throw new Error("the run never came to the state asked for");
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
/** Each opening tag of the markup that carries every attribute given. */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

const SIZES = [
  [1440, 900],
  [1024, 768],
] as const;

/** The reward after the first fight, the first page the gods offer on. */
const reward = playTo(7, (_, o) => o.screen.view === "reward" && offerOf(o).length > 0, (l) => l.action.t === "mech");
/** The page after the opening stash, with the offer still standing beside the map. */
const board = playTo(7, (_, o) => o.screen.view === "board" && offerOf(o).length > 0 && o.legal.some((l) => l.action.t === "travel"), (l) => l.action.t === "takeRelic" || l.action.t === "skipCard" || l.action.t === "takeCard");

describe("the gods' offer", () => {
  it("draws each gift shown and Walk on as its own control, beside every other act of the page", () => {
    for (const s of [reward, board]) {
      const o = observe(game, s);
      for (const [w, h] of SIZES) {
        const html = renderState(client, s, [w, h]);
        for (const l of o.legal) expect(tagsWith(html, { "data-action-key": l.key as string }), `${o.screen.view} ${w}x${h}: ${l.key as string}`).toHaveLength(1);
        expect(tagsWith(html, { "data-action-key": HUB.walk, "data-control": "walk-on" })).toHaveLength(1);
        for (const h of offerOf(o)) {
          const r = readHub(h.key as string);
          if (r?.t === "take") expect(tagsWith(html, { "data-action-key": h.key as string, "data-gift": r.gift })).toHaveLength(1);
        }
      }
    }
  });

  it("stands the gifts in the game's order of them, never the order the menu lists them in", () => {
    const view = (gift: string): HubView => ({ key: `mech:debt:take:${gift}`, by: "debt", name: gift, price: "a debt", gives: "" }) as unknown as HubView;
    const walk = { key: HUB.walk, by: "debt", name: "Walk on", price: "nothing owed" } as unknown as HubView;
    const parts = offerParts([view("nerve"), walk, view("speed"), view("grip")]);
    expect(parts.gifts.map((g) => g.gift)).toEqual(["speed", "grip", "nerve"]);
    expect(parts.walk).toBe(HUB.walk);
    expect(GIFTS.indexOf("speed")).toBeLessThan(GIFTS.indexOf("nerve"));
  });

  it("says a gift's price, one debt more, as the engine's step pays it", () => {
    const o = observe(game, reward);
    const takes = offerOf(o).filter((h) => readHub(h.key as string)?.t === "take");
    expect(takes.length).toBeGreaterThan(0);
    const html = renderState(client, reward, [1440, 900]);
    for (const h of takes) {
      expect(tagsWith(html, { "data-says": "gains", "data-says-of": "debts", "data-says-n": "1", "data-says-on": encodeURIComponent(h.key as string) })).toHaveLength(1);
      const before = client.engine.observe(reward) as SkateObs;
      const after = step(game, reward, o.legal.find((l) => l.key === h.key)!.action, { events: false });
      if (!after.ok) throw new Error("the take was refused");
      expect((client.engine.observe(after.state) as SkateObs).owed.owed.length - before.owed.owed.length).toBe(1);
    }
  });

  it("says the gods' line for every act, and draws it over the offer", () => {
    for (const a of game.content.acts) expect(godsLine(a.act), `act ${a.act}`).not.toBeNull();
    const html = unescape(renderState(client, reward, [1024, 768]));
    expect(html).toContain(godsLine(1)!);
  });

  it("counts the debt a gift took on the run bar, with the gift she holds", () => {
    const o = observe(game, reward);
    const take = offerOf(o).find((h) => readHub(h.key as string)?.t === "take")!;
    const gift = (readHub(take.key as string) as { readonly gift: string }).gift;
    const out = step(game, reward, o.legal.find((l) => l.key === take.key)!.action, { events: false });
    if (!out.ok) throw new Error("the take was refused");
    const html = renderState(client, out.state, [1024, 768]);
    expect(html).toMatch(/data-value-of="debts"[^>]*>1</);
    expect(tagsWith(html, { "data-gift-held": gift })).toHaveLength(1);
    // The gift taken leaves the offer; Walk on stays while a gift is still shown.
    expect(tagsWith(html, { "data-action-key": take.key as string })).toHaveLength(0);
  });
});
