// A card read on a phone (the YARD kit, delve stage 2, 2026-12-19): the desk shows a card's words in its tooltip and its
// raised face beside it on a right-click; a phone has no hover and no room beside a card, so a card a finger picks or
// holds opens its sheet: its face, its words beside it at 13 px, its face one tier up, and the close mark at the top
// right, where a right thumb reaches, the way to its wiki page under it. A tap on the raised face reads its words; a tap on the face reads the card's
// again; a tap on the sheet's ground or the close mark shuts it.

import type { CSSProperties } from "react";
import { createContext, useEffect, useRef, useState } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { Tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { Card } from "../card.tsx";
import { CardPage } from "../../../../packages/shell/src/ui/card/page.tsx";
import { tierName } from "../../mechanics/course/words.ts";
import { cardFrame } from "../skin.tsx";
import type { Faced } from "../table.tsx";
import { faceFor, withoutPeek } from "../table.tsx";
import { SHEET_RULES_PX, SHEET_TITLE_PX, noteHolds, phoneCardSheet, sheetHolds } from "./fight.tsx";
import { RULES_LEAST, TAP, TEXT_LEAST } from "./rect.tsx";

/**
 * The room a card's sheet stands in on this page: the fight's `phone.sheet` (over the stage, the course and the hand
 * left live under it); null on every other page, where it takes the whole box.
 */
export const SheetRoom = createContext<Rect | null>(null);

/**
 * The words of the thing held where it is more than its card: a forge's tile says what the raise costs and what the card
 * will read (views.tsx `offerWords`), which on a desk is the tile's tooltip and on a phone stands in the sheet its hold
 * opens (LN496; delve-merge, 2026-12-20: the hold opened the card's sheet and the tile's own words opened nowhere).
 */
export type SheetNote = { readonly title: string; readonly line: string };

/** The close mark's words, and the raised face's. */
export const SHEET_CLOSE = { title: "Close", line: "Put the card down." } as const;
const raisedWords = (name: string, tier: number) => ({ title: `${name}, raised to ${tierName(tier)}`, line: "Tap it to read it raised. Tap the card to read it as it is." });

/** A card as a raise makes it, and the tier that is. */
export type Raised = Faced & { readonly tier: number };

export type SheetProps = {
  readonly room: Rect;
  readonly uid: number;
  /** The card's tier now. */
  readonly tier: number;
  readonly faced: Faced;
  /** The card as a raise makes it (peek.tsx `nextFace`), or null where it has none. */
  readonly raised: Raised | null;
  readonly close: () => void;
  readonly box?: (el: HTMLDivElement | null) => void;
  /** The held thing's own words, under the face where the room holds them, else above the card's in its words. */
  readonly note?: SheetNote;
};

/**
 * The sheet's close shuts the words a hold opened beside it in the same tap (peek.tsx: `takePress` keep): heard on the
 * window's capture, before the shell's pinned words take the tap for themselves (Tip.tsx `tapWhilePinned`), it closes
 * them, and the tap goes on to the close. `isClose`: the press is on this sheet's close. Returns the way to stop hearing.
 * Regression (delve-merge verify-r1): after a hold, the first tap on the sheet's close shut only the words, and the
 * sheet stayed for a second tap, in both browsers.
 */
export function closeShutsWords(win: EventTarget, isClose: (e: Event) => boolean, t: Pick<Tips, "clear"> = tips): () => void {
  const down = (e: Event) => {
    if (isClose(e)) t.clear();
  };
  win.addEventListener("pointerdown", down, { capture: true });
  return () => win.removeEventListener("pointerdown", down, { capture: true });
}

/** A card's sheet in `room` (page coordinates of the app's box). */
export function PhoneSheet(props: SheetProps) {
  const names = useSnap().shell.settings.labels;
  const [up, setUp] = useState(false);
  const closeTip = useTip(SHEET_CLOSE);
  const closeEl = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const b = closeEl.current;
    const win = b?.ownerDocument.defaultView ?? null;
    if (b === null || win === null) return;
    return closeShutsWords(win, (e) => e.target instanceof Node && b.contains(e.target));
  }, []);
  const name = props.faced.said.title;
  const peekTip = useTip(raisedWords(name, props.raised?.tier ?? props.tier));
  const s = phoneCardSheet(props.room);
  const shown = up && props.raised !== null ? props.raised : props.faced;
  const tier = up && props.raised !== null ? props.raised.tier : props.tier;
  const line = withoutPeek(shown.said.line);
  const px = sheetHolds(s.words, name, line) ?? SHEET_RULES_PX - 1;
  const rel = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x - s.box.x, top: r.y - s.box.y, width: r.w, height: r.h });
  return (
    <div
      ref={props.box}
      data-region="sheet"
      data-sheet-of={String(props.uid)}
      role="dialog"
      aria-label={name}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) props.close();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      style={{ position: "absolute", left: s.box.x, top: s.box.y, width: s.box.w, height: s.box.h, zIndex: "calc(var(--z-dialog) + 1)", background: "color-mix(in srgb, var(--ground) 96%, transparent)", touchAction: "manipulation" }}
    >
      {/* The words a hold opens with the sheet stand clear of its face (peek.tsx: `takePress` keep). */}
      <div data-sheet-face="" data-tip-clear="" aria-pressed={!up} onClick={() => setUp(false)} style={{ ...rel(s.face), borderRadius: "var(--radius-card)", ...cardFrame(props.tier), outline: up ? "none" : "var(--stroke) solid var(--focus)", outlineOffset: 2 }}>
        <Card face={faceFor(props.faced.face, names)} w={s.face.w} h={s.face.h} zone="sheet" kindWord={false} />
      </div>
      {props.note !== undefined && s.note !== null && <SheetNoteWords note={props.note} px={noteHolds(s.note, props.note.title, props.note.line) ?? RULES_LEAST} style={rel(s.note)} />}
      <div data-sheet-words="" style={{ ...rel(s.words), overflowY: "auto", color: "var(--paper)" }}>
        {props.note !== undefined && s.note === null && <SheetNoteWords note={props.note} px={SHEET_RULES_PX} />}
        <div className="display" style={{ fontSize: SHEET_TITLE_PX, lineHeight: 1.2 }}>
          {shown.said.title}
        </div>
        <div style={{ fontSize: TEXT_LEAST, opacity: 0.8, margin: "2px 0 4px" }}>{tierName(tier)}</div>
        {/* Its terms marked, as the desk's tooltip marks them (2026-12-21: they were plain, and a finger had no way to one). */}
        <div data-sheet-line="" style={{ fontSize: px, lineHeight: 1.32 }}>
          <Words text={line} />
        </div>
      </div>
      {props.raised !== null && (
        <div {...peekTip} role="button" aria-pressed={up} data-region="peek" data-peek-of={String(props.uid)} data-peek-tier={String(props.raised.tier)} onClick={() => setUp(true)} style={{ ...rel(s.peek), borderRadius: "var(--radius-card)", ...cardFrame(props.raised.tier), outline: up ? "var(--stroke) solid var(--focus)" : "none", outlineOffset: 2 }}>
          <Card face={faceFor(props.raised.face, names)} w={s.peek.w} h={s.peek.h} zone="peek" kindWord={false} />
          <span aria-hidden="true" data-peek-badge="" style={{ position: "absolute", left: "50%", top: -10, width: 22, height: 22, transform: "translateX(-50%)", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--paper)", border: "var(--stroke) solid var(--focus)", pointerEvents: "none" }}>
            <Glyph name="peek" size={14} />
          </span>
        </div>
      )}
      <button ref={closeEl} type="button" {...closeTip} data-control="sheet-close" aria-label={SHEET_CLOSE.title} onClick={props.close} style={{ ...rel(s.close), minWidth: TAP, minHeight: TAP, padding: 0, display: "grid", placeItems: "center", fontSize: 22, lineHeight: 1 }}>
        ×
      </button>
      <CardPage face={props.faced.face} style={rel(s.page)} />
    </div>
  );
}

/** A sheet's note: the held thing's title and its line, the line at `px`. */
function SheetNoteWords(props: { readonly note: SheetNote; readonly px: number; readonly style?: CSSProperties }) {
  return (
    <div data-sheet-note="" style={{ ...props.style, overflowY: "auto", color: "var(--paper)", ...(props.style === undefined ? { marginBottom: 6 } : {}) }}>
      <div className="display" style={{ fontSize: SHEET_TITLE_PX, lineHeight: 1.2 }}>
        {props.note.title}
      </div>
      <div style={{ fontSize: props.px, lineHeight: 1.32 }}><Words text={props.note.line} /></div>
    </div>
  );
}
