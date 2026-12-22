// A card in your hand as the screen shows it (rules 16 and 68). Unit:
// operations and text (U2).
//
// Each number is what playing the card now would do. The play runs on a copy,
// part by part, and each part is read from the state it starts in: the card
// has left the hand, its cost is paid, and the parts before it have happened.
// A part after one that waits for a choice (a scry, a card to Exhaust), meets
// cards the player has not seen (a draw from the unseen pile), or ends the
// encounter cannot be known now, so its counts print as their rule. A damage
// part also keeps the attacks the copy landed, so a hit that something between
// two hits changed (Lead Pipe's Grit on a kill) shows as it lands (damage.ts).
//
// A card that targets is played on a copy for each enemy you could choose; a
// sentence every target agrees on is shown as it lands. Where they differ, it
// is read with no target: a hit before the target's own statuses, and the
// counts after a part on the target as their rule. A Habit's passive text and
// a Spent: text happen later, so their counts print as their rule too.

import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim, EventLog, LandedHit, TextCtx } from "../rules.ts";
import { cloneState } from "../engine/clone.ts";
import { createLog } from "../engine/log.ts";
import { defOf, encSim, faceOf } from "../engine/lookup.ts";
import { namesChosen, needsTarget, startCardPlay } from "../engine/encounter.ts";
import { runEffect } from "../engine/interpreter.ts";
import { SCREEN_SEED, redrawPiles } from "../engine/public-sample.ts";
import type { PartCtx } from "./render.ts";
import { cardText, effectSentences } from "./render.ts";
import { mechCardText } from "../mechanic.ts";

const quiet = createLog(false);

/** The card's text, its numbers as playing it now would give them. */
export function handCardText(es: EncSim, uid: CardUid): string {
  const def = defOf(es.game, es.run, uid);
  const tier = es.run.deck[uid]?.tier ?? 0;
  // A card a module fires has the module's words (X4b): its face's operations are not what it does.
  const words = mechCardText(es.game, def, tier, es.run.relics, { run: es.run, fight: es, inHand: uid });
  if (words !== null) return words;
  const upgraded = tier > 0;
  const later: TextCtx = { game: es.game, combat: { es, ctx: { source: { src: "card", card: uid, attack: def.type === "attack" }, target: null, subject: null, paired: false }, countsUnknown: true } };
  const face = faceOf(es.game, es.run, uid);
  if (face === null) return cardText(later, def, upgraded);
  const aimed = needsTarget(face);
  const blind = effectSentences(playParts(es, uid, null), face.effect);
  const each = aimed ? es.enc.enemies.map((e) => effectSentences(playParts(es, uid, e.uid), face.effect)) : [blind];
  const body = blind.map((s, k) => (each.length > 0 && each.every((t) => t[k] === each[0]![k]) ? each[0]![k]! : s));
  return cardText(later, def, upgraded, body);
}

/**
 * The fight as each part of a hand card's effect starts, were it played now with no target: what a module reads a count
 * from for the number on its card's face (mechanic.ts `cardText`, `CardNow`), so the number is what the play would read.
 * Past a part that waits for a choice, needs its target or meets a card not seen, the fight as that part leaves it.
 */
export function partsNow(es: EncSim, uid: CardUid): (part: number) => EncSim {
  const at = playParts(es, uid, null);
  return (part) => at(part).combat!.es;
}

/**
 * Plays the card on a copy aimed at `target` and returns, for each part of
 * its effect, the TextCtx of the state that part starts in, and for a damage
 * part the attacks it landed. The copy's hidden parts are drawn again from
 * public information, so nothing it reads is hidden.
 */
function playParts(es: EncSim, uid: CardUid, target: EnemyUid | null): PartCtx {
  const state = cloneState(es.state);
  redrawPiles(state, SCREEN_SEED);
  // During the play only the card's own hits are attacks (rule 64): a relic's or a Habit's damage is not.
  let landed: LandedHit[] | null = null;
  const log: EventLog = {
    enabled: true,
    emit(e) {
      if (landed === null || e.e !== "hit" || !e.attack || e.target.unit !== "enemy") return;
      const hit = e.target.uid;
      // A hit is emitted before the HP it takes, so its target is still on the board.
      landed.push({ target: hit, amount: e.amount, on: { ...sim.enc.enemies.find((x) => x.uid === hit)!.statuses } });
    },
    open() {},
    close() {},
    take: () => [],
  };
  const sim = encSim({ game: es.game, state, log });
  // A choice pending for another card: the copy plays this one as if that one were done.
  sim.enc.pending = null;
  sim.enc.piles.resolving = null;
  const { face, ctx } = startCardPlay(sim, uid, target);
  const at: TextCtx[] = [];
  let unknown = false;
  face.effect.forEach((op, i) => {
    // After the play stopped being known nothing more runs, so each later part reads the copy as it stands.
    if (unknown) {
      at.push({ game: es.game, combat: { es: sim, ctx, countsUnknown: true } });
      return;
    }
    // The last part runs only for the hits a damage part lands: nothing after it reads it.
    if (i === face.effect.length - 1 && op.op !== "damage") {
      at.push({ game: es.game, combat: { es: sim, ctx } });
      return;
    }
    const here = encSim({ game: es.game, state: cloneState(sim.state), log: quiet });
    const before = { unseen: sim.enc.piles.unseen.length, shuffles: sim.enc.shuffles };
    landed = op.op === "damage" ? [] : null;
    runEffect(sim, [op], ctx, null);
    // With no target, a part on the target did nothing here, so neither it nor what comes after it is known.
    const blind = target === null && namesChosen(op);
    at.push({ game: es.game, combat: landed === null || blind ? { es: here, ctx } : { es: here, ctx, landed } });
    landed = null;
    const enc = sim.enc;
    unknown = blind || enc.pending !== null || enc.outcome !== null || enc.piles.unseen.length < before.unseen || enc.shuffles !== before.shuffles;
  });
  return (i) => at[i]!;
}
