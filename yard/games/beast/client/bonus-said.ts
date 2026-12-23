// The room's bonus, said as a caption over the stage in every fight that has one (as asked, 2026-12-23): what it asks and what
// it pays as the fight starts, and that it is done once it is, which for most is as the fight is won. Each stands until his
// next card. It is a fact of the fight and no lesson, so no browser remembers it. The captions' room is the one place on the
// page where it covers neither the cage's door, a number nor a peg. A bonus that is taken for the prize money says nothing
// here: nothing in the fight is its business, and the prize page has it with a button of its own. Its words by its name are
// with what the cage pays (pay.tsx `payTip`).

import { useRef } from "react";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { stepSays } from "../mechanics/cage/words.ts";
import type { CageView } from "./shape.tsx";

type BonusLine = { readonly key: "asks" | "done"; readonly text: string };

/** What there is to say of the bonus now, or null: none, one missed, or one for the prize page. `paid`: the win has paid it. */
export function bonusLine(step: CageView["step"], paid: boolean): BonusLine | null {
  if (step === undefined || step.instead) return null;
  if (paid) return { key: "done", text: `Bonus: ${stepSays({ ...step, now: "met" })}` };
  if (step.now === "lost") return null;
  return { key: step.now === "open" ? "asks" : "done", text: `Bonus: ${stepSays(step)}` };
}

/** Its line while it stands: from when there is one until his next card (`cards`: met-lines.tsx `cardsNow`), once each in a fight (`fight`), not again where a card is taken back. */
export function useBonusSaid(fight: string, step: CageView["step"], paid: boolean, cards: string | null): readonly Said[] {
  // The cards each came with; null for one that is gone.
  const came = useRef<{ readonly fight: string; readonly by: Map<string, string | null> }>({ fight: "", by: new Map() });
  if (cards === null) return [];
  if (came.current.fight !== fight) came.current = { fight, by: new Map() };
  const by = came.current.by;
  for (const [key, was] of by) if (was !== cards) by.set(key, null);
  const line = bonusLine(step, paid);
  if (line === null) return [];
  if (!by.has(line.key)) by.set(line.key, cards);
  return by.get(line.key) === cards ? [{ by: null, text: line.text }] : [];
}
