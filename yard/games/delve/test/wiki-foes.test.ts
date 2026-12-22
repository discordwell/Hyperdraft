// What the wiki tells a player of the foes and of a fight's page of cards before he plans a run (wiki/foes.ts,
// wiki/plan.ts), held against the pack and against the pages core deals.

import { describe, expect, it } from "vitest";
import type { RngKey } from "../../../packages/core/src/index.ts";
import { enemyMaxHp, newRun, rewardCards, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fightsOf } from "../wiki/foes.ts";
import { NAMES, names, own, pageNames } from "../wiki/plan.ts";
import { terms } from "../wiki/terms.ts";

const LAST = game.content.acts.at(-1)!.act;
const CASES = Object.values(game.content.cases);
const ENEMIES = Object.values(game.content.enemies);
/** The foes a player first meets in the last act, by name. */
const LATE = [...new Set(ENEMIES.filter((e) => Math.min(...e.acts) === LAST).map((e) => e.name))].filter((n) => !ENEMIES.some((e) => e.name === n && Math.min(...e.acts) < LAST));

describe("what the plan says of an act", () => {
  it.each(game.content.acts.map((a) => a.act))("Act %i: every fight with each of its foes and its health on Regular and on Hard", (act) => {
    const cases = CASES.filter((c) => c.act === act), told = fightsOf(act);
    expect(told).toHaveLength(cases.length);
    for (const c of cases) {
      const text = told.find((f) => f.name.replace(/ \((?:hard fight|boss)\)$/, "") === c.name)!.lines.join(" ");
      for (const { enemy } of [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]) {
        const foe = game.content.enemies[enemy]!;
        expect(text).toContain(foe.name);
        for (const difficulty of ["regular", "hard"] as const) expect(text).toMatch(new RegExp(`\\b${enemyMaxHp(game, { difficulty, day: 1 }, foe, c)}\\b`));
      }
    }
  });

  it("names nothing of the last act on the press itself, nor in an earlier act", () => {
    const early = Object.entries(own.hidden!).filter(([act]) => Number(act) !== LAST);
    const open = JSON.stringify([Object.values(own.hidden!).flatMap((hs) => hs!.map((h) => h.title)), early]);
    expect(LATE.length).toBeGreaterThan(5);
    for (const name of LATE) expect(open).not.toContain(name);
  });

  it("names no foe of the last act in the glossary's lists of foes", () => {
    const lists = JSON.stringify(terms).match(/Foes whose own rule names [^"]*/g)!;
    expect(lists.length).toBeGreaterThanOrEqual(4);
    for (const name of LATE) expect(lists.join(" ")).not.toContain(name);
  });
});

describe("what a fight's page of cards names", () => {
  const naming = NAMES.map((n) => [n, new Set(rewardCards(game).filter((c) => names(c.id, n)).map((c) => c.id))] as const);
  it.each(["normal", "elite"] as const)("%s: as often as in 10,000 pages core deals", (tier) => {
    const RUNS = 10_000, fresh = newRun(game, { seed: seed(1222), difficulty: "regular" }).run;
    const met = new Map(NAMES.map((n) => [n, 0]));
    for (let i = 0; i < RUNS; i++) {
      const page = rollCardOffer(game, { ...fresh, rarePity: game.content.economy.rarePity.start }, `offer/named-${tier}-${i}` as RngKey, tier);
      for (const [n, cards] of naming) if (page.some((o) => cards.has(o.card))) met.set(n, met.get(n)! + 1);
    }
    for (const n of NAMES) expect(Math.abs(met.get(n)! / RUNS - pageNames(tier, n, game.content.economy.offerSize!)), n).toBeLessThan(0.02);
  }, 120_000);
});
