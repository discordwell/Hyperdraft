// The first morning's offers (2026-12-22, the maintainer: an offer should make a player think "Okay I might be able to
// try and draft this kind of deck", docs/yard/BRIEF.md 5.95): a road's big card and the card that feeds it, on one slab,
// taken with one press (core `RewardOffer.partner`). The big card stands in front; the other stands beside it, a step
// back, and under them one line says what the two do together. Each card is its own control for the same take, so each
// keeps its words, its raised face and its page by the pointer, the keys and a finger; either one lights the slab, and a
// press anywhere on the slab takes the pair.
//
// The desk's box is `deskPair`, the phone's phone/pages.tsx's; both hold to the longest words the pool's cards say.

import type { CSSProperties, FocusEvent, PointerEvent } from "react";
import { useState } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey, CardFace, Rect, Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { changes } from "./found.tsx";
import { RUN } from "./skin.tsx";
import type { Reads } from "./reads.ts";
import { firstAt, readsAt } from "./reads.ts";
import type { Grown } from "./reckon.ts";
import { grown, largerBy } from "./reckon.ts";
import { faceOf } from "./table.tsx";
import { CARD_BUTTON, OfferedCard } from "./views.tsx";

/** A card offered with its partner, as the reward's page draws it (views.tsx `rewardParts`). */
export type Paired = { readonly face: CardFaceView; readonly uid: number; readonly key: ActionKey | null; readonly partner: { readonly face: CardFaceView; readonly uid: number }; readonly says: string };

/** Where a pair's parts stand on its slab, from the slab's corner. */
export type PairBox = { readonly size: Size; readonly front: Rect; readonly behind: Rect; readonly says: Rect; readonly px: number };

/** A card's height for its width (views.tsx `CARD`). */
const ASPECT = 212 / 152;
/** The slab's room round its cards, and how far the partner tucks under the big card: its frame, and none of its words. */
const PAD = 10;
const TUCK = 3;
/** The line under the cards: two lines at its size. */
const SAYS_PX = 16;
const SAYS_H = 2 * 21;

/** The desk's pair in a box `w` wide: three stand side by side from the desk's narrowest, 1024, to its widest, 1440. `more`: the player has the line under them larger by that share. */
export function deskPair(w: number, more = 0): PairBox {
  const wide = Math.max(0, Math.min(1, (w - 1024) / (1440 - 1024)));
  const card = (least: number, most: number): Size => {
    const cw = Math.round(least + (most - least) * wide);
    return { w: cw, h: Math.round(cw * ASPECT) };
  };
  const front = card(160, 208);
  const behind = card(138, 172), saysH = Math.round(SAYS_H * (1 + more));
  const size = { w: 2 * PAD + front.w + behind.w - TUCK, h: 2 * PAD + front.h + 8 + saysH };
  return {
    size,
    front: { x: PAD, y: PAD, ...front },
    behind: { x: PAD + front.w - TUCK, y: PAD + front.h - behind.h, ...behind },
    says: { x: PAD, y: PAD + front.h + 8, w: size.w - 2 * PAD, h: saysH },
    px: SAYS_PX * (1 + more),
  };
}

/**
 * What a phone's pair has the words of both its cards at, by its big card: the largest at which all but a few keep their
 * picture there. Regression (the first morning filmed at 667 by 331, 2026-12-24): each card had them at what a card of its
 * size alone has, the small one's larger than the big one's, and five of the six cards on the page stood without a picture.
 */
export function pairReads({ w, h }: Size): Pick<Reads, "words" | "first"> {
  const words = h < 180 ? 13 : h < 195 ? 14 : h < 205 ? 15 : readsAt(w, h).words;
  return { words, first: firstAt(words) };
}

/** The faces of the pairs a page offers. */
export const pairFaces = (cards: readonly (Pick<Paired, "face" | "uid"> & { readonly partner: Paired["partner"] | null })[], o: Observation): readonly (readonly [front: CardFace, behind: CardFace])[] =>
  cards.flatMap(({ partner, ...c }) => (partner === null ? [] : [[faceOf(c.face, c.uid, o).face, faceOf(partner.face, partner.uid, o).face] as const]));
/** What the cards of all `pairs` a page offers are read at, where a face of their size does not say it: a phone's, and those of a player who has the text `larger`: the big cards at one size and the others at one, or on a phone all of them. */
export function pairsRead(box: { readonly front: Size; readonly behind: Size }, pairs: readonly (readonly [front: CardFace, behind: CardFace])[], larger: number, phone: boolean): { readonly front: Partial<Reads> | undefined; readonly behind: Partial<Reads> | undefined } {
  const own = phone ? pairReads(box.front) : undefined;
  if (larger <= 1) return { front: own, behind: own };
  const normal = ({ w, h }: Size): Reads => ({ ...readsAt(w, h), ...own }), reads = { front: normal(box.front), behind: normal(box.behind) };
  const of = (at: "front" | "behind") => pairs.map((p) => ({ on: { face: p[at === "front" ? 0 : 1], w: box[at].w, h: box[at].h }, reads: reads[at] }));
  const [front, behind] = phone ? Array<Grown>(2).fill(grown([...of("front"), ...of("behind")], larger, true)) : [grown(of("front"), larger), grown(of("behind"), larger)];
  return { front: largerBy(reads.front, front!), behind: largerBy(reads.behind, behind!) };
}

/**
 * The slab under a pair's cards is a button for the same take, with the plus and the line in it (2026-12-22, a first
 * player: only the two cards took the click). The keys go to the cards, so it is no tab stop.
 */
const SLAB: CSSProperties = { position: "absolute", inset: 0, width: "100%", fontFamily: "var(--font-body)", letterSpacing: "normal", color: "inherit" };

/** One pair on its slab; `reads`: what its cards are read at (`pairsRead`). */
export function OfferedPair(props: { readonly reads: ReturnType<typeof pairsRead>; readonly pair: Paired; readonly o: Observation; readonly box: PairBox }) {
  const { pair, o, box, reads } = props;
  const [lit, setLit] = useState(false);
  const takes = [pair.face.card, pair.partner.face.card];
  // A finger's touch lights nothing: its press takes the pair, and a light would stay after it.
  const onPointer = (on: boolean) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setLit(on);
  };
  const onFocus = (e: FocusEvent) => setLit((e.target as Element).matches(":focus-visible"));
  // On a phone the line lies on the slab and not in its button, and only its marked words take a finger (phone/css.ts
  // `WORD_CSS`): a tap on one says what it means. Regression (the first act by finger, 2026-12-23): in the button, a tap on
  // "Work" took the pair and the first fight began, with no way back. Beside the words the slab still takes the pair.
  const byFinger = useForm() === "phone";
  const line = (
    <span data-pair-says={byFinger ? "finger" : ""} data-words="rules" style={{ ...at(box.says), display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: box.px, lineHeight: 1.25, ...(byFinger ? { pointerEvents: "none", zIndex: 2 } : {}) }}>
      <span style={{ textWrap: "balance" }}>
        <Words text={pair.says} />
      </span>
    </span>
  );
  return (
    <div
      data-pair={pair.uid}
      {...changes({ adds: takes })}
      role="group"
      aria-label={`${pair.face.name} and ${pair.partner.face.name}. ${pair.says}`}
      onPointerEnter={onPointer(true)}
      onPointerLeave={onPointer(false)}
      onFocus={onFocus}
      onBlur={() => setLit(false)}
      style={{ position: "relative", flex: "none", width: box.size.w, height: box.size.h, background: RUN.shut[lit ? 1 : 2], boxShadow: lit ? "inset 0 0 0 3px var(--focus)" : "inset 0 0 0 2px var(--ink)", color: "var(--paper)" }}
    >
      <ActionButton actionKey={pair.key} attrs={{ tabIndex: "-1" }} style={{ ...CARD_BUTTON, ...SLAB }}>
        <span aria-hidden="true" className="display" style={{ position: "absolute", left: box.front.x + box.front.w, right: 0, top: box.front.y, height: box.behind.y - box.front.y, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, lineHeight: 1 }}>
          +
        </span>
        {!byFinger && line}
      </ActionButton>
      <div style={at(box.front, { zIndex: 1 })}>
        <OfferedCard takes={takes} face={pair.face} uid={pair.uid} k={pair.key} o={o} size={box.front} reads={reads.front} />
      </div>
      <div style={at(box.behind)}>
        <OfferedCard takes={takes} face={pair.partner.face} uid={pair.partner.uid} k={pair.key} o={o} size={box.behind} reads={reads.behind} />
      </div>
      {byFinger && line}
    </div>
  );
}
