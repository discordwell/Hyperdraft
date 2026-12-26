// The antimemetic field's words (A4 r3, the integrator, 2026-12-21; LN698, LN701; cage/field.ts holds the rule): read by
// the content's traits and the door of SCP-3125's room before a fight, so this file imports nothing.

/** The line the field's discard tells, naming the card. */
export const fieldLine = (card: string): string => `The antimemetic field discards ${card} from your hand.`;

/** The field's name, as a thing's trait shows it. */
export const FIELD_NAME = "Antimemetic field";

/**
 * What a field of strength k does, as a thing's trait says it (`he` or `it`: who is shut in to end it). Read before a
 * fight starts too (the door of SCP-3125's room says it, LN698: the cost is read before going in). `block`: what each card
 * it takes is worth to him (2026-12-22; types.ts `ThingData.fieldBlock`).
 */
export function fieldSays(k: number, who: "he" | "it", block = 0): string {
  const which = k <= 1 ? "Each card you play" : `Every ${k === 2 ? "second" : k === 3 ? "third" : `${k}th`} card you play in a turn`;
  return `${which} discards a random card from your hand${block > 0 ? ` and gives you ${block} Block for it` : ""}, until ${who} is shut in.`;
}

/**
 * What the next card he plays costs him under a field, or the card he holds (`held`): `n` cards of his hand, and whether as many are drawn in their
 * place (`anew`). Asked for so (2026-12-24), in both states and with "The next card you play costs you a card from your hand."
 */
export function fieldCosts(n: number, anew: boolean, held: boolean): string {
  const drawn = anew && n > 0 ? `, and you draw ${n === 1 ? "one" : n} in ${n === 1 ? "its" : "their"} place` : "";
  return `${held ? "This card" : "The next card you play"} costs you ${n === 0 ? "no other card" : `${n === 1 ? "a card" : `${n} cards`} from your hand`}${drawn}.`;
}

/** What it costs him besides where it brings him cards, `more` at the most past the `n` it costs as it is (field.ts `FieldAhead.drawn`). */
export const fieldDraws = (more: number, n: number): string => `If it brings you ${more === 1 ? "a card" : "cards"}, it costs you ${more === 1 ? "one" : `up to ${more}`}${n > 0 ? " more" : ""}.`;

/** What the `n` cards it takes then are worth to him, in Block. */
export const fieldGives = (n: number, block: number): string => `${n === 1 ? "The card it takes gives" : "The cards it takes give"} you ${block} Block.`;

/** What the field does where it is the room's (SCP-3125's second fight): the cards it takes for each he plays, and the Block each is worth. */
export const roomsFieldSays = (takes: number, block: number): string => `Each card you play discards ${takes === 1 ? "a random card" : `${takes} random cards`} from your hand and gives you ${block} Block for each.`;
