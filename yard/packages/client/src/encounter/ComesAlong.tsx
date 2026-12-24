// The last card you play before a case closes comes along to the next one (core Content.lastComesAlong). While the button
// says CLOSE THE CASE it lies face up on the loose pile (Piles.tsx), for nothing; as the case closes it goes to the left
// end of the hand and stays there while all the rest leaves the table; and there it lies as the next case begins. No word
// on the page: what it is stands under the pointer.

import { useSyncExternalStore } from "react";
import type { CardView, EncounterView, HandCardView } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { CAME, cardNow, cardWords, forNothing } from "../shared/ui/card/words.ts";
import { fxOf, lerpRect } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** Said of it while the case can still take another. */
const WILL = "You played it last. It will be in your hand in the next case and cost nothing.";
/** The card on the loose pile: what every card says, and what becomes of this one. */
export function willComeWords(face: CardView): TipWords {
  const words = cardWords(face);
  return { ...words, line: `${words.line} ${WILL}` };
}

/** What is said of a card of the hand, of the one that came along too that it did. */
export function handWords(enc: Pick<EncounterView, "along">, face: CardView | HandCardView, paired: boolean): TipWords {
  const words = cardWords(face, cardNow(face, paired));
  return enc.along === face.uid && "free" in face && face.free === true ? { ...words, line: `${words.line} ${CAME}` } : words;
}

/** The card on its way to the left end of the hand, and there, while the case is closed. It stands in the screen itself, outside what leaves the table (styles.ts `.enc-leaves`). */
export function GoesAlong(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const fx = fxOf(useStore());
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const goes = fx.goesAlong();
  const face = goes === null ? null : m.faceOf(goes.uid);
  if (goes === null || face === null) return null;
  const { card } = m.layout;
  const to = m.layout.along;
  const r = lerpRect(goes.from, to, goes.p);
  return (
    <div data-goes-along={goes.uid} aria-hidden="true" style={at({ x: r.x, y: r.y, w: card.w, h: card.h }, { zIndex: "var(--z-preview)", pointerEvents: "none", transformOrigin: "0 0", transform: `scale(${r.w / card.w}, ${r.h / card.h})` })}>
      <Card face={forNothing(face)} act={m.act} w={card.w} h={card.h} trueSize tip={false} typeWord={false} />
    </div>
  );
}
