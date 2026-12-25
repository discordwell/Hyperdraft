import { it } from "vitest";
import { lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId, STARTER } from "../../mechanics/cage/cards.ts";
import { rules } from "../lookback.worker.ts";
it("look", async () => {
  const on = lostOnPurpose(rules), deck = [...STARTER, "steel_bars" as const].map((k) => ({ card: kindId(k), upgraded: false, tier: 0 }));
  const out: string[] = [];
  for (const seed of [77, 78, 79, 80]) for (const c of Object.values(game.content.cases).filter((x) => x.act === 1 && x.tier !== "boss")) {
    const s = encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 10 } as never, seed), t0 = performance.now();
    let ok = "no";
    try { const p = on.planted([s], "kept", (card) => /bars/i.test(card)); ok = `turn ${p.turn.n} ${p.card}`; const t1 = performance.now(); await on.told(p.fight); ok += ` told ${Math.round(performance.now() - t1)}`; } catch (e) { ok = String(e).slice(0, 40); }
    out.push(`${seed} ${c.id} ${Math.round(performance.now() - t0)} ms ${ok}`);
  }
  console.log(out.join("\n"));
}, 200000);
