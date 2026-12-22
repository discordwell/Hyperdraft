// The plan as data (bible/plan.ts) against the pack it plans (T4 unit pack, round 4): what the plan promises a check
// counts is what the probe pack holds. The pack's cards a run can deal, its parts, foes and fights; its acts, the fourth
// being the Last Park's case until core has a fourth act (ask T2-fourth-act); the two modules by id; the scalers the
// line's `scales` names; the growth systems, the promises and the forks. And the break the reading catches: a pack one
// card past its plan.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import type { Plan } from "../../../harness/checks/types.ts";
import { PROMISES, plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { CARD_DEFS } from "../mechanics/line/cards.ts";

const forks = (JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as { readonly forks: readonly unknown[] }).forks;

/** The cards a run can deal: not junk, and not a card a foe hands her for one fight (rarity "special"). */
const dealt = (g: Game) => Object.values(g.content.cards).filter((d) => d.type !== "junk" && d.rarity !== "special");

/**
 * The acts a pack holds: its acts, and the fourth while it is built as the Last Park's case alone, in the content and
 * dealt by no act (core's acts are three until ask T2-fourth-act; synthesis 11.7).
 */
function actsOf(g: Game): number {
  const park = fight("a4-park");
  const dealt = g.content.acts.some((a) => a.boss.fallback === park || a.coldOpens.includes(park));
  return g.content.acts.length + (g.content.cases[park] !== undefined && !dealt ? 1 : 0);
}

/** Where the plan's counts and the pack differ, one line each; empty when they agree. */
export function planGaps(p: Pick<Plan, "counts" | "mechanics">, g: Game): string[] {
  const c = g.content;
  const { defining, risk } = g.rules.mechanics;
  const scalers = dealt(g).filter((d) => (defining.scales?.(g, d) ?? []).length > 0).length;
  const pack: Readonly<Record<string, number>> = {
    cards: dealt(g).length,
    relics: Object.keys(c.relics).length,
    enemies: Object.keys(c.enemies).length,
    encounters: Object.keys(c.cases).length,
    acts: actsOf(g),
    scalers,
  };
  const out = Object.entries(pack).flatMap(([k, n]) => (p.counts[k] === n ? [] : [`${k}: the plan counts ${String(p.counts[k])}, the pack holds ${n}`]));
  const m = p.mechanics;
  if (m?.defining !== defining.id || m?.risk !== risk?.id) out.push(`mechanics: the plan names ${String(m?.defining)} and ${String(m?.risk)}, the pack plays ${defining.id} and ${String(risk?.id)}`);
  return out;
}

/** The cards a run can be offered: the near copies of `OUT` are in the pack for the pages that draw them, and no offer deals them. */
const OFFERED = CARD_DEFS.filter((d) => d.rarity !== "special").length;

describe("the plan against the probe pack", () => {
  it("counts the pack's cards, parts, foes, fights, acts and scalers, and names its two modules", () => {
    expect(planGaps(plan, game)).toEqual([]);
    expect(plan.counts["cards"]).toBe(OFFERED);
  });

  it("counts its own growth systems, archetypes, promises and forks", () => {
    expect([plan.counts["growth"], plan.counts["archetypes"], plan.counts["promises"], plan.counts["forks"]]).toEqual([plan.growth?.length, plan.archetypes?.length, PROMISES.length, forks.length]);
    expect(plan.growth?.length).toBeGreaterThanOrEqual(3);
    expect(plan.promises).toEqual([...PROMISES]);
  });

  it("break: a pack one card past its plan, caught by the plan's reading", () => {
    const extra = { ...CARD_DEFS[1]!, id: "brace_again" } as (typeof CARD_DEFS)[number];
    const more: Game = { ...game, content: { ...game.content, cards: { ...game.content.cards, [extra.id]: extra } } };
    expect(planGaps(plan, more)).toEqual([`cards: the plan counts ${OFFERED}, the pack holds ${OFFERED + 1}`]);
  });
});
