import { expect, it } from "vitest";
import { encSim, createLog, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { FIGHT_KEYS, card, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { fightStart } from "../players/record.ts";
import { encOf } from "./helpers/ahead.ts";
import { edit } from "./helpers/train-fixture.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { legalAction } from "../../../packages/core/src/index.ts";
it("real fights, a card laid at the back, the foes about to fall", () => {
  const bad: string[] = []; let n = 0;
  for (const key of FIGHT_KEYS) for (const flat of [2, 3]) {
    let s = fightStart(game, { caseId: fight(key), deck: Array.from({ length: 12 }, () => ({ card: card("headbutt"), tier: 0 })), relics: [], hp: 80, maxHp: 80, flatcars: 5, seed: 5 } as never);
    for (let t = 0; t < 6 && encOf(s) !== null; t++) {
      const hand = encOf(s)!.piles.hand.map((h) => h.uid as number);
      try {
        const low = edit(s, (es) => { for (const e of es.enc.enemies) e.hp = Math.min(e.hp, 1); es.enc.player.energy = 5; }, game);
        const on = [flat, 4, 5].find((f) => legalAction(game, low, `mech:train:lay:${hand[0]}@${f}`) !== null);
        if (on !== undefined) {
          const r = step(game, low, legalAction(game, low, `mech:train:lay:${hand[0]}@${on}`)!.action);
          if (r.ok) { n++; try { observe(game, r.state); turnAhead(game, r.state, ""); } catch (x) { bad.push(`${key} turn ${t + 1}: ${String(x).slice(0, 90)}`); } }
        }
      } catch (x) { bad.push(`${key} t${t} setup ${String(x).slice(0, 80)}`); }
      const pay = t === 0 ? `endTurn:${hand[0]}@1` : "endTurn:";
      const a = legalAction(game, s, pay); if (a === null) break;
      const r = step(game, s, a.action); if (!r.ok) break; s = r.state;
      s = encOf(s) === null ? s : edit(s, (es) => { es.run.hp = 80; }, game);
    }
  }
  expect({ n, bad: [...new Set(bad)] }).toEqual({ n: -1, bad: [] });
});
