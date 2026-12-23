// The parts the phone's pages share (the YARD kit, beast stage 2, 2026-12-19): the run bar a finger's height, a card's
// sheet (its face, its words, the card made better beside it), the list a tap on a figure's column opens, and the phone's
// own rules of the page's CSS. Every press here is a finger's size (rect.tsx `TAP`); no words under 11 px, and a card's
// rules at 12 or more.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { Card } from "../pictured.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CardPage } from "../../../../packages/shell/src/ui/card/page.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { useSaid } from "./words.tsx";
import { raisedOf } from "../raised.tsx";
import { faceOf } from "../table.tsx";
import { SHEET_RULES_PX, SHEET_TITLE_PX, phoneCardSheet, sheetHolds } from "./fight.tsx";
import { groundPress } from "./press.ts";
import { TAP, TEXT_LEAST } from "./rect.tsx";

/** An element's place as an absolute box. */
export const box = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/**
 * The phone's own rules of the page (a style element the phone's pages draw): the run bar's items a few px apart, as
 * phone/bar.tsx lays them (the shell's bar sets 14), and each of the dress's counts in it a finger wide, as it is a
 * finger tall (Regression, the beast-phone verifier r1: the Likes count was 37 by 44 with one digit). Only under the
 * phone form: the desk's pages are as they were.
 */
export const PHONE_CSS = `[data-form="phone"] [data-region="run-bar"], [data-form="phone"] [data-region="run-bar"] > div { gap: 4px !important; }
[data-form="phone"] [data-region="run-bar"] [data-dress="item"] { min-width: ${TAP}px; justify-content: center; box-sizing: border-box; }
[data-form="phone"] [data-region="run-bar"] { padding: 0 !important; }
[data-form="phone"] [data-region="run-bar"] > div { padding: 0 12px !important; }
[data-form="phone"] [data-way] > button { flex: 1; min-height: 44px; font-size: 15px; padding: 0 8px; white-space: nowrap; }`;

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
        <li key={`${x.title}-${i}`} data-listed-row={x.title} style={{ fontSize: 13, lineHeight: 1.3 }}>
          <b className="display">{x.title}</b>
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

/**
 * The words of every part drawn in `r` (page px of the app's box, `host` its element) under the page's own root, each
 * part as its tooltip says it (`data-tip`, `data-tip-line`), top to bottom, once each: a figure's intent, its line or
 * plate and its chips, the counts over his head. Read when a finger presses the column, so it is the page as drawn.
 */
export function wordsIn(host: Element | null, r: Rect, skip: Element | null): Listed[] {
  if (host === null) return [];
  const app = host.closest('[data-region="app"]') ?? host;
  const b = app.getBoundingClientRect();
  const k = (app as HTMLElement).offsetWidth > 0 ? b.width / (app as HTMLElement).offsetWidth : 1;
  const seen = new Set<string>();
  const found: { readonly y: number; readonly x: number; readonly row: Listed }[] = [];
  for (const el of host.querySelectorAll<HTMLElement>("[data-tip]")) {
    // The folded signs' own mark says how many: the column lists the signs themselves.
    if (skip?.contains(el) === true || el.matches("[data-more-signs]") || el.closest("[data-column-of]") !== null || el.closest('[data-zone="hand"]') !== null || el.closest('[data-region="run-bar"]') !== null) continue;
    const title = el.getAttribute("data-tip") ?? "";
    if (title === "") continue;
    const q = el.getBoundingClientRect();
    if (q.width < 1 || q.height < 1) continue;
    const cx = (q.left + q.width / 2 - b.left) / k;
    const cy = (q.top + q.height / 2 - b.top) / k;
    if (cx < r.x || cx > r.x + r.w || cy < r.y || cy > r.y + r.h) continue;
    const line = el.getAttribute("data-tip-line") ?? "";
    const key = `${title}\n${line}`;
    if (seen.has(key)) continue;
    seen.add(key);
    found.push({ y: cy, x: cx, row: { title, line } });
  }
  return found.sort((a, c) => a.y - c.y || a.x - c.x).map((f) => f.row);
}

// ---- a card's sheet ---------------------------------------------------------------------------------------------------

/** The close mark's words. */
export const SHEET_CLOSE = { title: "Close", line: "Put the card down." } as const;

/**
 * A card read whole on a phone (`phoneCardSheet`): its face at the left, its words beside it at 13 px (12 where 13 does
 * not hold them), the card made better beside them where it has one, the close mark at the top right where a right thumb
 * reaches, the way to its wiki page under it, and the page's action on it (`act`: TAKE, BUY, MAKE BETTER) under its words. A tap on the made-better face puts
 * its words beside the face; a tap on the face puts back the card's own; a tap on the sheet's ground or the close mark
 * shuts it. Its words and both faces mark the game's keywords, a tap on one opens what it means (rule 1). Regression
 * (the beast-phone verifier, r1): the sheet drew its words plain and its face without its keywords' words, so no
 * keyword's meaning (Frighten, Loud, bar, door...) could be read on a phone at all.
 */
export function PhoneSheet(props: { readonly room: Rect; readonly card: CardFaceView; readonly uid: number; readonly o: Pick<Observation, "run"> | null; readonly close: () => void; readonly act?: ReactNode; readonly zIndex?: number | string }) {
  const [up, setUp] = useState(false);
  const ground = useRef(groundPress()).current;
  const closeTip = useTip(SHEET_CLOSE);
  const s = phoneCardSheet(props.room, props.act !== undefined);
  const face = faceOf(props.card, props.uid, props.o);
  const raised = raisedOf(props.card, props.uid, props.o);
  const peekTip = useSaid(raised === null ? { title: "", line: "" } : { title: raised.said.title, line: "Click it to read it made better. Click the card to read it as it is." });
  const shown = up && raised !== null ? { title: raised.said.title, text: raised.face.text, was: raised.face.was?.text } : { title: face.title, text: face.text };
  const px = sheetHolds(s.words, shown.title, shown.text) ?? SHEET_RULES_PX - 1;
  const rel = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x - s.box.x, top: r.y - s.box.y, width: r.w, height: r.h });
  return (
    <div
      data-region="sheet"
      data-sheet-of={String(props.uid)}
      role="dialog"
      aria-label={face.title}
      onClick={(e) => {
        e.stopPropagation();
        if (ground.click(e.target === e.currentTarget)) props.close();
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        ground.down(e.target === e.currentTarget);
      }}
      onContextMenu={(e) => e.preventDefault()}
      style={{ ...box(s.box), zIndex: props.zIndex ?? "calc(var(--z-dialog) + 1)", background: "color-mix(in srgb, var(--ground) 94%, transparent)", color: "var(--paper)", touchAction: "manipulation" }}
    >
      <div data-sheet-face="" aria-pressed={!up} onClick={() => setUp(false)} style={{ ...rel(s.face), borderRadius: "var(--radius-card)", outline: up ? "none" : "var(--stroke) solid var(--focus)", outlineOffset: 2 }}>
        <Card face={face} w={s.face.w} h={s.face.h} zone="sheet" kindWord={false} tips />
      </div>
      <div data-sheet-words="" style={{ ...rel(s.words), overflowY: "auto" }}>
        <div className="display" style={{ fontSize: SHEET_TITLE_PX, lineHeight: 1.2 }}>
          {shown.title}
        </div>
        <div style={{ fontSize: TEXT_LEAST, opacity: 0.8, margin: "2px 0 4px" }}>{up ? "Made better" : "As it is now"}</div>
        <div data-sheet-line="" style={{ fontSize: Math.max(12, px), lineHeight: 1.32 }}>
          <RulesText text={shown.text} size={Math.max(12, px)} tips was={shown.was} />
        </div>
      </div>
      {raised !== null && (
        <div {...peekTip} role="button" aria-pressed={up} data-region="peek" data-peek-of={String(props.uid)} onClick={() => setUp(true)} style={{ ...rel(s.peek), borderRadius: "var(--radius-card)", outline: up ? "var(--stroke) solid var(--focus)" : "none", outlineOffset: 2 }}>
          <Card face={raised.face} w={s.peek.w} h={s.peek.h} zone="peek" kindWord={false} tips />
          <span aria-hidden="true" data-peek-badge="" style={{ position: "absolute", left: "50%", top: -12, width: 24, height: 24, transform: "translateX(-50%)", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--chip)", border: "var(--stroke) solid var(--focus)", pointerEvents: "none" }}>
            <Glyph name="raised" size={16} />
          </span>
        </div>
      )}
      {s.act !== null && props.act !== undefined && (
        <div data-sheet-act="" style={{ ...rel(s.act), display: "flex", alignItems: "stretch" }}>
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
