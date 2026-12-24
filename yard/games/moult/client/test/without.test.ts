// A card pointed at in a fight says which of her relics change it, and what it would say without them. A stranger with
// fourteen relics read "10 hits" and "Gain 0 Shell" and could not tell whose doing it was (2026-12-24).

import { expect, it } from "vitest";
import type { CardId, GameState, Observation, RelicId } from "../../../../packages/core/src/index.ts";
import { caseId, createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { MOULT_KEY } from "../stage/keys.ts";
import { withoutThem } from "../without.ts";

const RELICS = ["bed", "trap", "sledge", "stone", "token", "gauge"];
function fight(cards: string): GameState {
  const s = newRun(game, { seed: seed(3), difficulty: "hard", relics: RELICS as unknown as RelicId[], deck: cards.split(" ").map((card) => ({ card: card as CardId, upgraded: false })) });
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId("a1_watchman"), soured: false, street: null });
  return s;
}
const look = (s: GameState): Observation => engine.observe(s) as Observation;
async function said(o: Observation): Promise<Record<string, string>> {
  const all = await withoutThem(o, async () => {});
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return Object.fromEntries(o.screen.hand.map((c) => { const w = all!.get(c.uid as number); return [c.card, w === undefined ? "" : `${w.by.join(", ")}: ${w.says}`.replaceAll("\u00a0", " ")]; }));
}

it("names the relics that change a card, and what it would say", async () => {
  const s = fight("four crusher plate cut brace"), before = await said(look(s));
  expect(before["four"]).toBe("Gin Trap: Hit for 1 damage with each limb you have (4 hits).");
  expect(before["crusher"]).toBe("Gin Trap, Sledgehammer: Deal 14 damage. Might counts three times. Costs 2.");
  expect(before["plate"]).toBe("");
  const r = engine.step(s, MOULT_KEY);
  if (!r.ok) throw new Error("she did not moult");
  const after = await said(look(r.state));
  expect(after["plate"]).toBe("Camp Bed: Gain 7 Shell.");
  expect(after["four"]).toBe("");
});
