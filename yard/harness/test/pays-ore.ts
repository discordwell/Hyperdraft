// A game whose defining module pays ore for every harder fight and says so as data (core `Mechanic.pays`; ask
// T7-pay-module): the fixture of the tests of a module's own pay (fight-pay-own.test.ts; checks/screen/test
// harder-way-own-pay.test.ts).

import type { Game, Mechanic } from "../../packages/core/src/index.ts";

export function paysOre(game: Game, n: number): Game {
  const pays: Mechanic["pays"] = (g, caseId) => (g.content.cases[caseId as keyof Game["content"]["cases"]]?.tier === "elite" ? [{ what: "ore", n, words: `${n} stub ore` }] : []);
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...game.rules.mechanics.defining, pays } } } };
}
