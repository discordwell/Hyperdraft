// The parts the phone's pages share (the YARD kit, beast stage 2, 2026-12-19): the run bar a finger's height, a card's
// sheet (the card and the card made better beside it), the list a tap on a figure's column opens, and the phone's
// own rules of the page's CSS. Every press here is a finger's size (rect.tsx `TAP`); no words under 11 px, and a card's
// rules at 12 or more.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Card } from "../pictured.tsx";
import { CardPage } from "../../../../packages/shell/src/ui/card/page.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { titleOf } from "../../../../packages/shell/src/ui/card/name.ts";
import { struck } from "../../../../packages/shell/src/ui/struck-out.tsx";
import { raisedOf } from "../raised.tsx";
import { offeredFace } from "../in-deck.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { faceOf } from "../table.tsx";
import { SHEET_BETWEEN, SHEET_OVER, phoneCardSheet, sheetNote, sheetRoom } from "./fight.tsx";
import { groundPress } from "./press.ts";
import { TAP } from "./rect.tsx";

/** An element's place as an absolute box. */
export const box = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/**
 * The phone's own rules of the page (a style element the phone's pages draw): the run bar's items a few px apart, as
 * phone/bar.tsx lays them (the shell's bar sets 14), and each of the dress's counts in it a finger wide, as it is a
 * finger tall (Regression, the beast-phone verifier r1: the Likes count was 37 by 44 with one digit). Only under the
 * phone form: the desk's pages are as they were.
 */
const PHONE_CSS = `[data-form="phone"] [data-region="run-bar"], [data-form="phone"] [data-region="run-bar"] > div { gap: 4px !important; }
[data-form="phone"] [data-region="run-bar"] [data-dress="item"] { min-width: ${TAP}px; justify-content: center; box-sizing: border-box; }
[data-form="phone"] [data-region="run-bar"] { padding: 0 !important; }
[data-form="phone"] [data-region^="drawer-"]:not([data-spread]) > .row > [data-control="drawer-close"] { position: absolute; right: 12px; top: 0; }
[data-form="phone"] [data-region="run-bar"] > div { padding: 0 12px !important; }
[data-form="phone"] [data-way] > button { flex: 1; min-height: 44px; font-size: 20px; padding: 0 8px; white-space: nowrap; }`;

export function PhoneStyle() {
  return <style>{PHONE_CSS}</style>;
}

// ---- a list in a popout ----------------------------------------------------------------------------------------------

/** A row of a popout's list: a title and its words. */
export type Listed = { readonly title: string; readonly line: string };

/** The rows a popout lists, each a title and its words, at the phone's rules' size. */
export function ListedRows(props: { readonly rows: readonly Listed[] }): ReactNode {
  return (
    <ul data-listed="" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {props.rows.map((x, i) => (
        <li key={`${x.title}-${i}`} data-listed-row={x.title} style={{ fontSize: asText(13), lineHeight: 1.3 }}>
          <b className="display">{struck(x.title)}</b>
          {x.line === "" ? null : <> <Words text={x.line} /></>}
        </li>
      ))}
    </ul>
  );
}

/** Words with a list under them: the list in the popout's own room. */
export function listedWords(words: Pick<TipWords, "title" | "line">, rows: readonly Listed[], key: string): TipWords {
  return rows.length === 0 ? words : { ...words, extra: { key: `${key}:${rows.map((r) => r.title).join("|")}`, node: <ListedRows rows={rows} /> } };
}

/** A part drawn with words of its own: what they say, and where it stands (page px of the app's box). */
export type Drawn = { readonly row: Listed; readonly at: Rect };

/** Where a part stands: its own box, or one round its children where it is only the point they hang from (the cage's fan of cards). */
function drawnAt(el: HTMLElement): Rect {
  const own = designRect(el);
  if (own.w >= 1 && own.h >= 1) return own;
  const all = [...el.children].map(designRect), x = Math.min(...all.map((r) => r.x)), y = Math.min(...all.map((r) => r.y));
  return all.length === 0 ? own : { x, y, w: Math.max(...all.map((r) => r.x + r.w)) - x, h: Math.max(...all.map((r) => r.y + r.h)) - y };
}

/**
 * Every part drawn in `r` (page px of the app's box, `host` the page's own root) that has words (`data-tip`,
 * `data-tip-line`): a figure's intent, its line or plate and its chips, the counts over his head. Read when a finger
 * presses the column, so it is the page as drawn.
 */
export function drawnIn(host: Element | null, r: Rect, skip: Element | null): readonly Drawn[] {
  if (host === null) return [];
  const found: Drawn[] = [];
  for (const el of host.querySelectorAll<HTMLElement>("[data-tip]")) {
    // The folded signs' own mark is a press of its own.
    if (skip?.contains(el) === true || el.matches("[data-more-signs]") || el.closest("[data-column-of]") !== null || el.closest('[data-zone="hand"]') !== null || el.closest('[data-region="run-bar"]') !== null) continue;
    const title = el.getAttribute("data-tip") ?? "";
    const at = drawnAt(el);
    if (title === "" || at.w < 1 || at.h < 1) continue;
    const cx = at.x + at.w / 2, cy = at.y + at.h / 2;
    if (cx < r.x || cx > r.x + r.w || cy < r.y || cy > r.y + r.h) continue;
    found.push({ row: { title, line: el.getAttribute("data-tip-line") ?? "" }, at });
  }
  return found;
}

/** The sign a finger at `p` is on: the nearest that a finger's width round its middle, or its own box, holds; of two, the smaller. Null for none. Pure. */
export function signAt(drawn: readonly Drawn[], p: { readonly x: number; readonly y: number }): Listed | null {
  const off = (at: Rect): readonly [x: number, y: number] => [Math.max(at.x - p.x, p.x - at.x - at.w, 0), Math.max(at.y - p.y, p.y - at.y - at.h, 0)];
  const near = drawn.filter(({ at }) => off(at)[0] <= Math.max(0, TAP - at.w) / 2 && off(at)[1] <= Math.max(0, TAP - at.h) / 2);
  return near.sort((a, c) => Math.hypot(...off(a.at)) - Math.hypot(...off(c.at)) || a.at.w * a.at.h - c.at.w * c.at.h)[0]?.row ?? null;
}

// ---- a card's sheet ---------------------------------------------------------------------------------------------------

/** The close mark's words. */
export const SHEET_CLOSE = { title: "Close", line: "Put the card down." } as const;

/**
 * A card read whole on a phone (`phoneCardSheet`): the card, and beside it the card made better where it has one, what is
 * new on it marked; the close mark at the top right where a right thumb reaches, the way to its wiki page under it, and
 * the page's action on it (`act`: TAKE, BUY, MAKE BETTER); in a fight, what it does now or why it can't be played (`note`). A tap on the sheet's ground or the close mark shuts it. Both
 * cards mark the game's keywords, and a tap on one opens what it means (rule 1). Regression (the beast-phone verifier,
 * r1): the sheet drew its face without its keywords' words, so no keyword's meaning (Frighten, Loud, bar, door...) could
 * be read on a phone at all.
 */
export function PhoneSheet(props: { /** The page's. */ readonly size: Size; /** What it lies over. */ readonly over?: keyof typeof SHEET_OVER; readonly card: CardFaceView; readonly uid: number; readonly o: Pick<Observation, "run"> | null; /** It is offered: it says what of the deck gives what it counts. */ readonly offered?: boolean; /** The page does not make it better, so it stands there without the card it could become. */ readonly asItIs?: boolean; readonly close: () => void; readonly act?: ReactNode; readonly note?: string | null }) {
  const ground = useRef(groundPress()).current;
  const closeTip = useTip(SHEET_CLOSE);
  const face = (props.offered === true ? offeredFace : faceOf)(props.card, props.uid, props.o);
  const raised = props.asItIs === true ? null : raisedOf(props.card, props.uid, props.o);
  const s = phoneCardSheet(sheetRoom(props.size), props.act !== undefined, raised !== null, typeof props.note === "string");
  const both = raised !== null && s.peek !== null ? [face, raised.face] : [face];
  const rel = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x - s.box.x, top: r.y - s.box.y, width: r.w, height: r.h });
  return (
    <div
      data-region="sheet"
      data-sheet-of={String(props.uid)}
      role="dialog"
      aria-label={titleOf(face)}
      onClick={(e) => {
        e.stopPropagation();
        if (ground.click(e.target === e.currentTarget)) props.close();
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        ground.down(e.target === e.currentTarget);
      }}
      onContextMenu={(e) => e.preventDefault()}
      style={{ ...box(s.box), zIndex: SHEET_OVER[props.over ?? "page"], background: "color-mix(in srgb, var(--ground) 94%, transparent)", color: "var(--paper)", touchAction: "manipulation" }}
    >
      <div data-sheet-face="" style={rel(s.face)}>
        <Card face={face} among={both} w={s.face.w} h={s.face.h} zone="sheet" tips />
      </div>
      {raised !== null && s.peek !== null && (
        <>
          <span aria-hidden="true" style={{ ...rel({ x: s.face.x + s.face.w, y: s.face.y, w: SHEET_BETWEEN, h: s.face.h }), display: "grid", placeItems: "center", pointerEvents: "none" }}>
            <Glyph name="raised" size={SHEET_BETWEEN - 10} style={{ transform: "rotate(90deg)" }} />
          </span>
          <div data-region="peek" data-peek-of={String(props.uid)} style={rel(s.peek)}>
            <Card face={raised.face} among={both} w={s.peek.w} h={s.peek.h} zone="peek" tips />
          </div>
        </>
      )}
      {props.note != null && (
        <div data-sheet-note="" style={{ ...rel(sheetNote(s)), fontSize: 13, lineHeight: 1.3 }}>
          <Words text={props.note} />
        </div>
      )}
      {s.act !== null && props.act !== undefined && (
        // On a ground of its own: a dim button let the page's button under it be read through it (a player, 2026-12-28).
        <div data-sheet-act="" style={{ ...rel(s.act), display: "flex", alignItems: "stretch", background: "var(--ground)" }}>
          {props.act}
        </div>
      )}
      <button
        type="button"
        {...closeTip}
        data-control="sheet-close"
        aria-label={SHEET_CLOSE.title}
        onClick={() => {
          tips.clear();
          props.close();
        }}
        style={{ ...rel(s.close), minWidth: TAP, minHeight: TAP, padding: 0, display: "grid", placeItems: "center", fontSize: 22, lineHeight: 1 }}
      >
        ×
      </button>
      <CardPage face={face} style={rel(s.page)} />
    </div>
  );
}
