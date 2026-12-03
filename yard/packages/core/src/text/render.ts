// Text rendered from data: cards, relics, pattern actions. Each clause comes
// from the operation's own `text` function (rules.ts OpModule), so text cannot
// disagree with behaviour. Unit: operations and text (U2).
//
// Card text order: "Both." and "Pocket." first, then the effect's sentences,
// then Habit passives, then "Exhaust." last. Consecutive applyStatus operations
// on one target join into one sentence ("Apply 2 Shaken and 2 Exposed to all
// enemies."). An `if` on `paired` with an else renders "<else>. Paired: <then>
// instead."; without else, "Paired: <then>."; a then-branch repeating the
// previous operation renders "<verb> ... again". The bible's section 6 tables
// are the expected output (content-noir's text test).

import type { ActionDef, CardDef, CardFace, RelicDef } from "../content.ts";
import type { Effect, Passives, Trigger, StaticMod } from "../ops.ts";
import type { TextCtx } from "../rules.ts";
import { notImplemented } from "../todo.ts";

/** The text of a card face, as the bible's tables print it ("Scry 3. Draw 1 card."). */
export function cardText(tc: TextCtx, def: CardDef, upgraded: boolean): string {
  return notImplemented("cardText");
}

/**
 * An upgraded face as the bible prints it: cardText of the upgrade, prefixed
 * with "Costs N." when the cost differs from the base ("Costs 0. Draw 2 cards.").
 */
export function upgradeText(tc: TextCtx, def: CardDef): string {
  return notImplemented("upgradeText");
}

/** The sentences of an effect, joined with spaces. */
export function effectText(tc: TextCtx, effect: Effect, face: CardFace | null): string {
  return notImplemented("effectText");
}

/** "Start each encounter with 1 Grit." / "Whenever you scry, scry 1 more." */
export function passivesText(tc: TextCtx, passives: Passives): string {
  return notImplemented("passivesText");
}

export function triggerText(tc: TextCtx, trigger: Trigger): string {
  return notImplemented("triggerText");
}

export function staticText(tc: TextCtx, mod: StaticMod): string {
  return notImplemented("staticText");
}

export function relicText(tc: TextCtx, def: RelicDef): string {
  return notImplemented("relicText");
}

/** An intent as shown: "Bite 2", "Size Up: gains 1 Grit", "1 Sewer Rat arrives". With tc.combat, numbers include statuses (rule 47). */
export function actionText(tc: TextCtx, action: ActionDef): string {
  return notImplemented("actionText");
}
