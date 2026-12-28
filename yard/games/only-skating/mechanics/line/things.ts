// What the page says on a card of her hand and over a foe, out of the line's view, for a reader of text who has nothing to
// point at (core mechanic.ts `things`): the sentences are the rules' own, and each number is the view's.

import type { EncSim, EnemyState, Json, ThingsNow } from "../../../../packages/core/src/index.ts";
import { actionDef, enemyDef, opsIn } from "../../../../packages/core/src/index.ts";
import type { LineView } from "../types.ts";
import { favourLine } from "./favours.ts";
import { growsSaid, moveOf, readySaid } from "./grows.ts";
import { getsUpTrait, risesSaid } from "./habits.ts";
import { againLine } from "./stale.ts";
import { upSays } from "./wheel.ts";

type Said<T> = Readonly<Record<string, T>>;

/** How often the first hit of the move he shows comes. */
function timesOf(es: EncSim, e: EnemyState): number {
  const at = e.intent === null ? undefined : opsIn(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect).find((o) => o.op === "attack");
  return at?.op === "attack" && typeof at.times === "number" ? at.times : 1;
}

export function lineThings(view: Json, es: EncSim): ThingsNow {
  const v = view as unknown as LineView;
  const cards: Said<NonNullable<ThingsNow["cards"]>[string]> = Object.fromEntries(es.enc.piles.hand.map(({ uid }) => {
    const b = v.brings[String(uid)], share = v.worn[String(uid)], up = v.countsUp[String(uid)], piece = b?.piece;
    // Points of her parts alone are in the number the card says.
    const says = [up === undefined ? "" : upSays(v.wheel, up), share === undefined ? "" : againLine(share, v.wornBefore.includes(String(uid)) ? "line" : "turn"), b?.again ?? "", b === undefined || b.times === 0 || (b.times === 1 && b.adds > 0) ? "" : (b.from ?? ""), v.skipped[String(uid)] ?? ""];
    return [String(uid), { says: says.filter((x) => x !== ""), ...(piece === undefined ? {} : { adds: { to: "multiplier", n: piece.adds, why: piece.why } }) }];
  }));
  const foes: Said<NonNullable<ThingsNow["foes"]>[string]> = Object.fromEntries(es.enc.enemies.map((e) => {
    const uid = e.uid as number, up = v.management.getsUp.find((x) => x.uid === uid), grows = v.grows.find((x) => x.uid === uid), ready = v.readied.find((x) => x.uid === uid);
    const rises = up === undefined ? null : risesSaid(up, v.board?.on === "encore"), trait = enemyDef(es.game.content, e.enemy).traits?.some((t) => t.id === getsUpTrait.id) === true;
    return [String(uid), {
      ...(rises === null ? {} : trait ? { traits: { [getsUpTrait.id]: rises } } : { says: [rises] }),
      ...(grows !== undefined ? { then: { damage: grows.to, times: grows.times ?? timesOf(es, e), says: growsSaid(grows, timesOf(es, e), moveOf(es, e) ?? "") } } : ready !== undefined ? { then: { damage: ready.n, times: ready.times, says: readySaid(ready) } } : {}),
    }];
  }));
  return { here: v.spot.kinds.map((k) => favourLine(es.game, v.spot, k)).filter((x) => x !== ""), cards, foes };
}
