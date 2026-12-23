// The `trade` operation (Harrow's Funhouse; fights.md 74). Unit: operations and text (U2).
// Execute: his health becomes yours, never past your full health, and yours his. If he lies beaten you get what he would
// stand up with, and he stands up with yours. Nobody of that kind left: nothing.
// Text, for example: changes places with you: your health for his

import type { EncSim, OpModule } from "../rules.ts";
import type { GameEvent } from "../events.ts";
import type { EnemyId, EnemyUid } from "../ids.ts";
import { emitMech } from "../mechanic.ts";
import { lying, stand, standingHealth } from "../engine/down.ts";

/** The health you would have after changing places with him now, or null with nobody there to change with. */
export function tradedHealth(es: EncSim, who: EnemyId): number | null {
  const e = es.enc.enemies.find((x) => x.enemy === who);
  const d = lying(es).find((x) => x.enemy.enemy === who);
  const his = e?.hp ?? (d === undefined ? null : standingHealth(es, d.enemy));
  return his === null ? null : Math.min(es.run.maxHp, his);
}

/** What a change of places was, out of its event as `trade` below emits it: with whom, the health you had by then, which is his now, and what you got; null for any other. */
export function tradeOf(e: Pick<Extract<GameEvent, { readonly e: "mech" }>, "ev" | "n" | "about">): { readonly foe: EnemyUid; readonly had: number; readonly gets: number } | null {
  return e.ev !== "trade" || e.about?.foe === undefined ? null : { foe: e.about.foe, had: (e.about.own as { readonly had: number }).had, gets: e.n };
}

export const trade: OpModule<"trade"> = {
  execute(op, _ctx, es) {
    const yours = tradedHealth(es, op.with);
    if (yours === null) return;
    const his = es.run.hp;
    const e = es.enc.enemies.find((x) => x.enemy === op.with);
    const foe = (e ?? lying(es).find((x) => x.enemy.enemy === op.with)!.enemy).uid;
    emitMech(es, "case", "trade", yours, () => `You change places: your ${his} health for ${yours}.`, { foe, own: { had: his } });
    if (e !== undefined) {
      es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: his - e.hp, after: his, cause: his < e.hp ? "damage" : "heal" });
      e.hp = his;
      e.maxHp = Math.max(e.maxHp, his);
    } else {
      const d = lying(es).find((x) => x.enemy.enemy === op.with)!;
      d.enemy.maxHp = Math.max(d.enemy.maxHp, his);
      stand(es, d, his);
    }
    es.run.hp = yours;
    es.log.emit({ e: "hp", unit: { unit: "player" }, delta: yours - his, after: yours, cause: yours < his ? "damage" : "heal" });
  },
  text() {
    return "you change places: your health for his";
  },
};
