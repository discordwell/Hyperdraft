// The cards of her deck as they are when she takes one up, drawn while she looks at the slope and where nobody sees it.
// A browser makes a small program for each way it has to draw something, the first time it does. A card in the hand leans;
// one that is pointed at or carried stands straight in a layer of its own, and the round corners of its picture are cut
// another way there. The first card of a visit was seen to freeze for 0.2 to 0.55 s as it was played on a busy Mac, and
// from the slope on 35 such programs were made while it was in her hand (2026-12-23). The cards are laid here one at a
// time (ready.ts), so that no frame has two to make.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { faceOf } from "./cards.tsx";
import type { Thing } from "./ready.ts";
import type { CardFaceView } from "./shape.tsx";
import { HAND_WORDS, formOf, sizesOf } from "./table.tsx";

/** The cards that have been drawn so in this visit. */
const seen = new Set<string>();
/** One of each card of a deck that has not. */
export const unseen = (deck: readonly CardFaceView[]): readonly CardFaceView[] => deck.filter((c, i) => !seen.has(c.card) && deck.findIndex((x) => x.card === c.card) === i);

const AT = "data-rehearsed";
/** How long they stay once the last of their pictures is here: some frames, on a slow machine too. */
const STAY = 300;
/** What ends it: asked again and again, it is true once these cards have been drawn. */
function drawnOnce(cards: readonly CardFaceView[]): () => boolean {
  let whole: number | null = null;
  return () => {
    const pictures = [...document.querySelectorAll<HTMLImageElement>(`[${AT}] img`)];
    if (!pictures.every((p) => p.complete && p.dataset["artComing"] === undefined)) return false;
    whole ??= performance.now();
    if (performance.now() - whole < STAY) return false;
    for (const c of cards) seen.add(c.card);
    return true;
  };
}

/** `each` lays out one card of these that has not been drawn yet; `away` takes them all away once they are drawn. */
export function laysOut(cards: readonly CardFaceView[], lay: (to: (now: readonly CardFaceView[]) => readonly CardFaceView[]) => void): { readonly each: readonly Thing[]; readonly away: Thing } {
  const fresh = unseen(cards), drawn = drawnOnce(fresh);
  return { each: fresh.map((c) => () => lay((now) => [...now, c])), away: () => (fresh.length === 0 ? undefined : drawn() ? lay(() => []) : false) };
}

/**
 * These cards, each straight and leaning, at the size of a hand's: a program is made for a size too. They lie under the
 * page and are almost clear, for a page that goes may let what is under it be seen. Regression (the count of
 * 2026-12-23): at 0.01 the browser drew nothing of them, and as a speck of a fiftieth other programs than a hand's.
 */
export function Rehearsed(props: { readonly cards: readonly CardFaceView[]; readonly box: DesignBox }) {
  const { w, h } = sizesOf(props.box).card;
  const phone = formOf(props.box) === "phone";
  return (
    <div {...{ [AT]: "" }} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, opacity: 0.04, pointerEvents: "none" }}>
      {props.cards.map((c) =>
        [0, 2].map((lean) => (
          <div key={`${c.card} ${lean}`} style={{ position: "absolute", left: lean === 0 ? 0 : w + 15, top: 10, willChange: "transform" }}>
            <div style={{ rotate: `${lean}deg` }}>
              <Card face={faceOf(c, -1)} w={w} h={h} playable kindWord={false} tips={false} {...(phone ? { brief: true } : { textLeast: HAND_WORDS, nameLeast: HAND_WORDS, wordsFirst: true })} />
            </div>
          </div>
        )),
      )}
    </div>
  );
}
