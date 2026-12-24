// What the drink did to a card of the hand as this turn's draw was rolled (rules 167, 168, 81), for the marks on its face
// (Card.tsx) and on a phone's small card (PhoneHand.tsx), and for the words said of it to a reader of the screen.

import type { CardMarks } from "../shared/ui/card/Card.tsx";
import type { EncounterModel } from "./model.ts";

type Face = NonNullable<ReturnType<EncounterModel["faceOf"]>>;

export function drinkMarks(m: EncounterModel, raw: Face): CardMarks | undefined {
  if (!m.live || !("playable" in raw) || (raw.miss === null && raw.deadSymbols.length === 0 && !raw.refused)) return undefined;
  const { missPaid, deadSpendsWild } = m.enc.drinking.relief;
  return { miss: raw.miss, missPaid, dead: raw.deadSymbols, deadSpendsWild, refused: raw.refused };
}

/** The same in words, after the card's own. */
export function drinkSaid(marks: CardMarks | undefined): string {
  if (marks === undefined) return "";
  const miss = marks.miss === "misses" ? " Drunk: played now, it misses." : marks.miss === "sweeps" ? " Drunk: played now, it hits every enemy." : "";
  const lost = marks.dead.length === 0 ? "" : marks.deadSpendsWild ? " Drunk: it has no symbols this turn, and spending it gives 1 wild." : " Drunk: it has no symbols this turn, so it can't be spent.";
  return miss + lost;
}
