// The plan as data (bible/plan.ts) against the pack it plans (T4 unit pack, round 2): what the plan promises a check
// counts is what the probe pack holds. The pack's cards (the junk card aside), things, encounters and trophies; the two
// modules by id; the routes; the scalers the cage's `scales` names; the growth systems, the promises and the forks.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cardId, relicId } from "../../../packages/core/src/index.ts";
import { PROMISES, WAITING, plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { PREFIX } from "../mechanics/cage/cards.ts";
import { ROUTES } from "../mechanics/types.ts";

const forks = (JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as { readonly forks: readonly unknown[] }).forks;

// A3 r1 (2026-12-17; the run's results/A3/r1/p0/synthesis.md): the plan states the pool A3's synthesis decided, and the
// stage's authors wrote it into the pack. The pool is in (A3 r1's integrator): the pack and the plan are equal, as T4
// held them. `POOL_IN` false holds the pack within the plan instead, for a round that rewrites the pool.
const POOL_IN = true;

/** The keys of `WAITING` the content holds, as card or relic ids. */
function waitingIn(content: typeof game.content): string[] {
  const ids = [...Object.keys(WAITING.cards), ...Object.keys(WAITING.trophies)].map((k) => `${PREFIX}${k}`);
  return ids.filter((id) => id in content.cards || id in content.relics);
}

describe("the plan against the pack", () => {
  const c = game.content;
  const cards = Object.values(c.cards).filter((d) => d.type !== "junk");

  it("counts the pack's things and encounters, and its cards and trophies against the decided pool", () => {
    expect({ enemies: plan.counts["enemies"], encounters: plan.counts["encounters"] }).toEqual({ enemies: Object.keys(c.enemies).length, encounters: Object.keys(c.cases).length });
    const pack = { cards: cards.length, relics: Object.keys(c.relics).length };
    const planned = { cards: plan.counts["cards"], relics: plan.counts["relics"] };
    if (POOL_IN) expect(pack).toEqual(planned);
    else for (const k of ["cards", "relics"] as const) expect(pack[k]).toBeLessThanOrEqual(planned[k] ?? 0);
  });

  it("names the pack's two modules, its routes, and every card the cage's scales gives a count", () => {
    const { defining, risk } = game.rules.mechanics;
    expect(plan.mechanics).toEqual({ defining: defining.id, risk: risk?.id });
    expect(plan.counts["archetypes"]).toBe(plan.archetypes?.length);
    const scalers = cards.filter((d) => (defining.scales?.(game, d) ?? []).length > 0);
    if (POOL_IN) {
      expect(plan.archetypes).toEqual(ROUTES);
      expect(plan.counts["scalers"]).toBe(scalers.length);
    } else {
      expect(ROUTES.every((r) => plan.archetypes?.includes(r))).toBe(true);
      expect(scalers.length).toBeLessThanOrEqual(plan.counts["scalers"] ?? 0);
    }
  });

  // A3 r1 fixer (2026-12-17; the referee's F6): a thing that waits on an ask has no operation, so it is counted out of
  // the plan and kept out of the pack; a stub of it would be words the engine does not do (L52).
  it("counts out what waits on an ask, and the pack holds none of it", () => {
    // A3 r2: Feedback Loop (judge-bold B19) is a trophy more, and Thumbnail Face reads a count, a scaler more; its
    // referee's G2 adds Everything Must Go, a trophy more. A5 (2026-12-19, LN538): the Shop's own 4 cards.
    // 2026-12-21 (LN743): the four found calms that paid nothing pay by the panic they take off, four scalers more.
    // 2026-12-22: Selfie's better face reads Starstruck and Take Cover's his Block, a scaler more each; the cards round's parts 2a, 2c, 2d and 2e, four, five,
    // five and four more, and its 2b three (Put Up Bars, Duck and Under the Bed) less Bump in the Night (bible/plan.ts `DECIDED`).
    // 2026-12-23: Nightmare Fuel doubles Creeped Out, a scaler more, and so does Look Behind You, one more.
    // 2026-12-24: five fewer, whose shorter faces read no count (bible/plan.ts `DECIDED`). The same day ten cards more, of which Tug of War, Foot in the Door's better face, Stampede, Hold It In and Just a Rehearsal read a count, and Brace Yourself does. Stage Dive, Reaction Shot, Free Samples, Lost Episodes, You Won a House! and Group Photo read none now. And an eleventh, FREE PIZZA!, whose better face reads one.
    expect([plan.counts["cards"], plan.counts["relics"], plan.counts["scalers"]]).toEqual([140 - 3, 62 - 4, 81 - 1]);
    expect(waitingIn(c)).toEqual([]);
  });

  it("break: a stub of Instant Replay or Tea Cosy in the pack, caught by the waiting list", () => {
    const stub = { ...c.cards[cardId(`${PREFIX}surprise`)]!, id: cardId(`${PREFIX}instant_replay`) };
    const card = { ...c, cards: { ...c.cards, [stub.id]: stub } };
    expect(waitingIn(card)).toEqual([`${PREFIX}instant_replay`]);
    const cosy = { ...c.relics[relicId(`${PREFIX}biscuit`)]!, id: relicId(`${PREFIX}tea_cosy`) };
    expect(waitingIn({ ...c, relics: { ...c.relics, [cosy.id]: cosy } })).toEqual([`${PREFIX}tea_cosy`]);
  });

  it("counts its own growth systems, promises and forks", () => {
    expect([plan.counts["growth"], plan.counts["promises"], plan.counts["forks"]]).toEqual([plan.growth?.length, PROMISES.length, forks.length]);
    expect(plan.growth?.length).toBeGreaterThanOrEqual(3);
    expect(plan.promises).toEqual([...PROMISES]);
  });
});
