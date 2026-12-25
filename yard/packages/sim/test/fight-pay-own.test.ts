// A module's own pay for a fight, read as pay: a harder fight that paid ore in its module's close read as paying nothing
// beyond a plain way, because ore was no data to the reading. A module says it in `Mechanic.pays`.

import { beforeAll, describe, expect, it } from "vitest";
import type { Game, Mechanic } from "../../core/src/index.ts";
import { fightPays, payGap, payWords, seen } from "../src/index.ts";
import { loadGame } from "../../../harness/run/load-game.ts";

/** Every elite pays as a plain fight by the content: what is left is what the module pays. */
function elitePaysPlain(game: Game): Game {
  const c = game.content;
  const e = c.economy;
  const cases = Object.fromEntries(Object.entries(c.cases).map(([id, k]) => [id, k.tier === "elite" ? { ...k, onClose: [] } : k])) as Game["content"]["cases"];
  return { ...game, content: { ...c, economy: { ...e, gold: { ...e.gold, elite: e.gold.normal }, eliteRelicOffer: 0, offerOdds: { ...e.offerOdds, elite: e.offerOdds.normal } }, cases } };
}

/** The game whose defining module pays `n` ore for every harder fight, and says so. */
function paysOre(game: Game, n: number): Game {
  const pays: Mechanic["pays"] = (g, caseId) => (g.content.cases[caseId as keyof Game["content"]["cases"]]?.tier === "elite" ? [{ what: "ore", n, words: `${n} stub ore` }] : []);
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...game.rules.mechanics.defining, pays } } } };
}

let plain: Game;
beforeAll(async () => {
  plain = elitePaysPlain(await loadGame("stub"));
});

describe("a module's own pay for a fight", () => {
  it("is not read where the module does not say it", () => {
    const elite = fightPays(plain).find((p) => p.tier === "elite")!;
    expect(elite.pay.own).toBeUndefined();
    expect(Object.keys(seen(elite.pay))).not.toContain("ore");
  });

  // Stays: Delve!: ore paid by a module was not told, 22 December 2026.
  it("is seen, out-pays a plain fight, and has words a page can draw", () => {
    const game = paysOre(plain, 3);
    const pays = fightPays(game);
    const elite = pays.find((p) => p.tier === "elite")!;
    const normal = pays.find((p) => p.tier === "normal" && p.act === elite.act)!;
    expect(seen(elite.pay)["ore"]).toBe(3);
    expect(normal.pay.own).toBeUndefined();
    expect(payGap(elite.pay, normal)).toEqual({ plain: normal.case, more: ["ore"], less: [] });
    // A plain fight set against the harder one pays less ore, though its own reading has no such part.
    expect(payGap(normal.pay, elite).less).toEqual(["ore"]);
    expect(payWords(game, elite.pay)).toContain("3 stub ore");
    expect(payWords(game, normal.pay)).not.toContain("3 stub ore");
  });

  it("counts none for a module that says it pays 0", () => {
    const elite = fightPays(paysOre(plain, 0)).find((p) => p.tier === "elite")!;
    expect(elite.pay.own).toBeUndefined();
  });
});
