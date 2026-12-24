// The `playsYours` operation (Harrow's Other Mr. Sloane, who fights with your deck). Unit: operations and text (U2).
// Execute: the next cards of your draw pile that lie face up, played at you by the actor: every hit of theirs is his
// attack on you as the card is printed, without your Grit, their Block is his, and one with neither he throws at you.
// Text, for example: plays your next 2 cards at you: Haymaker (20 damage), Duck (5 Block)

import type { CardUid } from "../ids.ts";
import type { Effect, PlaysYoursOp } from "../ops.ts";
import type { EncSim, OpModule } from "../rules.ts";
import type { EffectCtx } from "../state.ts";
import { addBlock, computeHit, dealHit, hitFactors } from "../engine/damage.ts";
import { evalAmount, evalCondition } from "../engine/interpreter.ts";
import { cardSaid } from "../engine/label.ts";
import { enemyByUid, defOf, faceOf } from "../engine/lookup.ts";
import { toDiscard } from "../engine/zones.ts";
import { statusTableOf } from "../statuses.ts";
import { shownAttack } from "./attack.ts";

/** One thing a card of yours does in his hands. */
export type Turned = { readonly does: "hit"; readonly amount: number; readonly times: number } | { readonly does: "block"; readonly amount: number };

/** The cards he would play, the next first. */
export const hisCards = (es: EncSim, n: number): readonly CardUid[] => es.enc.piles.window.slice(0, n);

/**
 * What a card of yours does in his hands, before his statuses and your Block; one that neither hits nor covers is a hit of
 * `throws`. `lands`: what a hit of his of this size deals, for a card that reads the damage it has dealt itself. `grit`:
 * what goes into each hit of an Attack as your Grit does in your hands, none unless it is you who plays it (the mirror).
 * Regression (seen on the page, 2026-12-24): Gumshoe+ in his hands covered him for the damage your own last card had dealt.
 */
export function turned(es: EncSim, card: CardUid, throws: number, lands: (amount: number) => number = (n) => n, grit = 0): readonly Turned[] {
  const def = defOf(es.game, es.run, card);
  let ctx: EffectCtx = { source: { src: "card", card, attack: def.type === "attack" }, target: null, subject: null, paired: false, his: { dealt: 0, grit } };
  const each = def.type === "attack" ? grit : 0;
  const read = (effect: Effect): Turned[] =>
    effect.flatMap((op): Turned[] => {
      if (op.op === "if") return read(evalCondition(es, op.cond, ctx) ? op.then : op.else);
      if (op.op === "damage") {
        const [amount, times] = [evalAmount(es, op.amount, ctx) + each, evalAmount(es, op.times, ctx)];
        ctx = { ...ctx, his: { dealt: (ctx.his?.dealt ?? 0) + lands(amount) * times, grit } };
        return [{ does: "hit", amount, times }];
      }
      if (op.op === "block") return [{ does: "block", amount: evalAmount(es, op.amount, ctx) }];
      return [];
    });
  const does = read(faceOf(es.game, es.run, card)?.effect ?? []).filter((t) => t.amount > 0 && (t.does === "block" || t.times > 0));
  return does.length > 0 || throws === 0 ? does : [{ does: "hit", amount: throws, times: 1 }];
}

/** The hits in the cards he would play, before anybody's statuses: what a card of yours that counts blows to come counts of him. */
export const hisHits = (es: EncSim, op: PlaysYoursOp): readonly { readonly amount: number; readonly times: number }[] =>
  hisCards(es, op.n).flatMap((card) => turned(es, card, op.throws).flatMap((t) => (t.does === "hit" ? [{ amount: t.amount, times: t.times }] : [])));

export const playsYours: OpModule<"playsYours"> = {
  execute(op, ctx, es) {
    if (ctx.source.src !== "enemy") return;
    const him = { unit: "enemy", uid: ctx.source.enemy } as const;
    const lands = (n: number): number => computeHit(n, enemyByUid(es, him.uid)?.statuses ?? null, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
    // All of them are read before the first is played, as his intent shows them: some count the cards that lie about.
    for (const { card, does } of hisCards(es, op.n).map((uid) => ({ card: uid, does: turned(es, uid, op.throws, lands) }))) {
      toDiscard(es, card);
      for (const t of does) {
        if (t.does === "block") addBlock(es, him, t.amount);
        else for (let i = 0; i < t.times && es.enc.outcome === null && enemyByUid(es, him.uid) !== null; i++) dealHit(es, ctx.source, him, { unit: "player" }, t.amount, true);
      }
      if (es.enc.outcome !== null) return;
    }
  },
  text(op, tc) {
    const c = tc.combat;
    const plays = `plays your next ${op.n === 1 ? "card" : `${op.n} cards`} at you`;
    if (c === null) return plays;
    const each = hisCards(c.es, op.n).map((uid) => {
      const says = turned(c.es, uid, op.throws, (n) => shownAttack(tc, n)).map((t) => (t.does === "block" ? `${t.amount} Block` : `${shownAttack(tc, t.amount)} damage${t.times > 1 ? ` ${t.times} times` : ""}`));
      return `${cardSaid(c.es.game, c.es.run, uid)} (${says.length === 0 ? "nothing" : says.join(", ")})`;
    });
    return each.length === 0 ? plays : `${plays}: ${each.join(", ")}`;
  },
};
