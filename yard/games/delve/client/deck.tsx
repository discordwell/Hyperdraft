// The deck's drawer and the two piles', a list of cards (listed.tsx): each kind of card once with how many there are, all it
// says beside its picture, and on a desk the one pointed at large on the page beside the drawer, in one place whatever it is.

import type { CSSProperties, FocusEvent, PointerEvent } from "react";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { CardFaceView, CardView, Observation } from "../../../packages/core/src/index.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { listArrows } from "../../../packages/shell/src/ui/CardList.tsx";
import { RunDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { BOARD } from "./blocks.ts";
import { PaneFace, paneFace } from "./bunk.tsx";
import { overBelt } from "./frame/room.ts";
import { STRIP, Strip, eachOnce, useListed } from "./listed.tsx";
import type { Each } from "./listed.tsx";
import { hers } from "./named.tsx";
import { Peekable } from "./peek.tsx";
import type { Shape } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { faceOf } from "./table.tsx";
import { CARD } from "./views.tsx";
import { largeOf } from "./wide.ts";
import { widthOf } from "./plays.ts";

/** A kind of card in a drawer. A press on it opens its page, where its next levels stand; its next level is its peek too. */
function Kind(props: { readonly each: Each; readonly o: Observation }) {
  const { card: c, uids } = props.each, f = faceOf(c, c.uid, props.o);
  const tip = useListed(f.said, cardPage(f.face));
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o} w={STRIP.wide} h={STRIP.least} grows face={CARD}>
      <span {...tip} data-list-card="" data-card-uid={c.uid} data-card-zone={ZONE.deck} style={{ display: "block", height: "100%" }}>
        <Strip card={c} o={props.o} alike={uids.length} />
      </span>
    </Peekable>
  );
}

/** The board on which a thing stands large beside where it is. */
export const PANE_PAD = 14;
export const PANE: CSSProperties = { position: "absolute", zIndex: 5, pointerEvents: "none", ...BOARD, padding: PANE_PAD, gap: 10, alignItems: "center" };
/** The card pointed at in a list, large, in the place the list has for it; `uid`: what it is drawn by, where it is none of the deck's; `line`: what its page says of it. */
export function CardPane(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation; readonly line?: string; readonly style: CSSProperties }) {
  const { card: c, uid } = props, box = useDesignBox(), room = overBelt(box?.size ?? { w: 1024, h: 768 }, "desk"), size = largeOf(paneFace(room), widthOf(c.card), room.w * 0.3);
  return (
    <div data-card-pane={uid} aria-hidden="true" className="col" style={{ ...PANE, ...props.style }}>
      <PaneFace faced={faceOf(c, uid, props.o)} tier={c.tier} size={size} />
      {props.line !== undefined && <span data-words="rules" style={{ maxWidth: size.w, fontSize: "var(--fs-md)", lineHeight: 1.3, textAlign: "center", textWrap: "balance" }}>{props.line}</span>}
    </div>
  );
}

/**
 * A drawer's cards; a line when it holds none. They scroll in the drawer's own box, whose strip says more is below (the
 * shell's ScrollMore). Regression (2026-12-21; chromium at 932 by 430, Names on, the deck opened in a fight): in a box of
 * their own inside the drawer's, the drawer's box never overflowed while a card's words crossed its foot, and ScrollMore's
 * room at the foot flipped every render (React's error 185): the page went blank. On a desk that box of their own cut a
 * card across its middle over an empty band, with nothing to say the list went on (a fresh player at 1728 by 934, 2026-12-22).
 */
function Kinds(props: { readonly cards: readonly CardView[]; readonly o: Observation; readonly none?: string }) {
  const { cards, o } = props, phone = useForm() === "phone";
  // The card pointed at, and the drawer it stands beside.
  const [over, setOver] = useState<{ readonly card: CardView; readonly by: Element } | null>(null);
  if (cards.length === 0 && props.none !== undefined)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {props.none}
      </p>
    );
  const point = (card: CardView) => (e: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    const by = e.currentTarget.closest('[role="dialog"]');
    if (!phone && by !== null) setOver({ card, by });
  };
  return (
    <>
      <div data-zone={ZONE.deck} onKeyDown={listArrows} onPointerLeave={() => setOver(null)} onBlur={() => setOver(null)} style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${STRIP.wide}px, 1fr))`, gridAutoRows: "max-content", gap: 6, padding: "8px 2px 4px" }}>
        {eachOnce(cards, o).map((each) => (
          <div key={each.card.uid} onPointerEnter={point(each.card)} onFocus={point(each.card)} style={{ minWidth: 0 }}>
            <Kind each={each} o={o} />
          </div>
        ))}
      </div>
      {over !== null &&
        createPortal(<CardPane card={over.card} uid={over.card.uid as unknown as number} o={o} style={{ right: "calc(100% + 24px)", top: "50%", transform: "translateY(-50%)" }} />, over.by)}
    </>
  );
}

/** The deck's drawer: every card the run holds. */
export function Deck(props: ViewProps<Shape>) {
  const o = props.model.obs;
  return o === null ? null : (
    <>
      <RunDeal />
      <Kinds cards={hers(o.inner.run.deck)} o={o.inner} />
    </>
  );
}

/** The order a pile's cards are shown in: by name, then tier, so the draw pile's order is never read from it. */
const byName = (a: CardView, b: CardView): number => a.name.localeCompare(b.name) || a.tier - b.tier;

/**
 * The cards in the draw pile, by name: the deck less the hand, the discard pile and what is out of the fight (the pack
 * shows the draw pile as a count; T7 r6 fixer, 2026-12-09, looker-first-timer F10). Empty off a fight.
 */
export function drawPileOf(o: Observation): readonly CardView[] {
  const e = o.screen.view === "encounter" ? o.screen : null;
  if (e === null) return [];
  const away = new Set<unknown>([...e.hand.map((h) => h.uid), ...e.discard.map((c) => c.uid), ...e.exhausted.map((c) => c.uid)]);
  return o.run.deck.filter((c) => !away.has(c.uid)).sort(byName);
}

/** The discard pile's cards, by name; empty off a fight. */
function discardOf(o: Observation): readonly CardView[] {
  return o.screen.view === "encounter" ? [...o.screen.discard].sort(byName) : [];
}

/** The draw pile's drawer: its cards, in no order a draw could be read from. */
export function DrawPile(props: ViewProps<Shape>) {
  const o = props.model.obs;
  return o === null ? null : <Kinds cards={drawPileOf(o.inner)} o={o.inner} none="No cards are left to draw." />;
}

/** The discard pile's drawer. */
export function DiscardPile(props: ViewProps<Shape>) {
  const o = props.model.obs;
  return o === null ? null : <Kinds cards={discardOf(o.inner)} o={o.inner} none="No cards are in the discard pile." />;
}
