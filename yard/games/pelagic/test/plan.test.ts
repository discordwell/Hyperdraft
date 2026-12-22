// The plan as data (bible/plan.ts) against the pack it plans (T4 unit pack, round 1, 2026-12-19): what the plan says a
// check counts is what the probe pack holds (synthesis 14.5). The cards a deck can hold, the keepsakes, the foes, the
// fights and bosses, the statuses, the acts and colours; the two modules by id; the archetypes and routes; the counts
// on a fight's screen; the growth systems, the promises and the forks.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef } from "../../../packages/core/src/index.ts";
import { PROMISES, plan } from "../bible/plan.ts";
import { DECK_CARDS, game } from "../content/index.ts";
import { KIT, STATUSES_SHOWN } from "../content/keys.ts";
import { SHOWN, STATUSES } from "../content/statuses.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { COLOURS } from "../mechanics/types.ts";

const forks = (JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as { readonly forks: readonly unknown[] }).forks;

const c = game.content;
const KIT_IDS: ReadonlySet<string> = new Set(KIT.map(idOf));
/** The cards a deck can hold: every card but Hard's junk and the kit's pieces, which no deck holds. */
const deckCards = (cards: Readonly<Record<string, CardDef>>): CardDef[] => Object.values(cards).filter((d) => d.type !== "junk" && !KIT_IDS.has(d.id));

describe("the plan against the pack", () => {
  it("counts the pack's cards, keepsakes, foes, fights and bosses", () => {
    const pack = {
      cards: deckCards(c.cards).length,
      relics: Object.keys(c.relics).length,
      enemies: Object.keys(c.enemies).length,
      encounters: Object.keys(c.cases).length,
      bosses: Object.values(c.cases).filter((x) => x.tier === "boss").length,
      acts: c.acts.length,
    };
    const planned = Object.fromEntries(Object.keys(pack).map((k) => [k, plan.counts[k]]));
    expect(pack).toEqual(planned);
    expect(Object.keys(DECK_CARDS)).toHaveLength(plan.counts["cards"]!);
  });

  it("counts the colours the cards are paid in, and the nine statuses a fight shows", () => {
    const pips = new Set(deckCards(c.cards).flatMap((d) => (cardOf(game, d.id)?.faces ?? []).flatMap((f) => Object.keys(f.cost.pips))));
    expect([...pips].sort()).toEqual([...COLOURS].sort());
    expect(plan.counts["colours"]).toBe(COLOURS.length);
    expect(Object.keys(SHOWN).sort()).toEqual([...STATUSES_SHOWN].sort());
    expect(Object.entries(SHOWN).filter(([, on]) => on === "chassis").map(([id]) => id).sort()).toEqual(STATUSES.map((s) => s.id).sort());
    expect(plan.counts["statuses"]).toBe(STATUSES_SHOWN.length);
  });

  it("names the pack's two modules, its archetypes and routes, and the counts its fights show", () => {
    const { defining, risk } = game.rules.mechanics;
    expect(plan.mechanics).toEqual({ defining: defining.id, risk: risk?.id });
    expect(plan.counts["archetypes"]).toBe(plan.archetypes?.length);
    // Ink is listed as the fourth line and is not yet a route (8.1, 17 item 2).
    expect(plan.counts["routes"]).toBe((plan.archetypes ?? []).filter((a) => a !== "ink").length);
    expect(plan.counts["counts"]).toBe((defining.counts?.length ?? 0) + (risk?.counts?.length ?? 0));
  });

  it("counts its own growth systems, promises and forks", () => {
    expect([plan.counts["growth"], plan.counts["promises"], plan.counts["forks"]]).toEqual([plan.growth?.length, PROMISES.length, forks.length]);
    expect(plan.growth?.length).toBeGreaterThanOrEqual(3);
    expect(plan.promises).toEqual([...PROMISES]);
  });

  it("break: a card more in the pack than the plan counts, caught by the count above", () => {
    const extra = { ...Object.values(c.cards).find((d) => d.type !== "junk")!, id: "an_extra_card" } as CardDef;
    expect(deckCards({ ...c.cards, [extra.id]: extra }).length).not.toBe(plan.counts["cards"]);
  });
});
