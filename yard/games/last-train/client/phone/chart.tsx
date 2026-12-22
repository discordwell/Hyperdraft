// The run page on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19; on the branching map since
// 2026-12-21): the act's chart, the desk's map drawn across (ui/RunMap.tsx `direction: "across"`), whole on screen at
// the shell's smallest phone, so a route can be planned to its end (BRIEF 5.27). Every stop is a tap's size at least; a
// stop open now goes there on a tap, a stop ahead is marked on the way planned, and each says what it is on a hold.
//
// Over the chart one row: the act's name, what the last step set or picked up, and the key, folded into a chip a tap
// opens. What the stop stood on offers (a drink or the engine shed, a Berth's card, any other action)
// stands in a column at the right that scrolls by finger; with nothing offered the chart takes the column's room.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { ActionButton, TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { RunMap, keyKinds, useKindTerm } from "../../../../packages/shell/src/ui/RunMap.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import type { BerthItem, RunParts } from "../chart.tsx";
import { BerthCard, BerthHead, CAB_WALL, CHART_INKS, ChoiceButton, DEVIL, FITTING_LINE, HERO, INK, Mark, Owes, PAPER, chartWords, fittingOf, mapGlyphs, mapOf, marksAhead, pickedWords, runParts, stopWords, troubleOfMark, underOf } from "../chart.tsx";
import { game } from "../../content/index.ts";
import { BILL, trainNow } from "../road.tsx";
import type { Model } from "../shape.tsx";
import { Standing, TrainAlone } from "../staged.tsx";
import { faceOf, pageObs } from "../shape.tsx";
import { PHONE_FACE } from "./pages.tsx";
import { BAR_H, FOOT, GAP, SIDE, TAP } from "./rect.tsx";

/** The key's chip: its word and a tap's height. */
export const KEY_CHIP = { w: 76, h: TAP } as const;
export const KEY_WORD = "KEY";
/** The column at the chart's right: a card's least face and a hair. */
export const COLUMN_W = PHONE_FACE.w + 2;
/** The chart's sheet keeps less room at the box's left than `SIDE`: its first stops stand a stop's half inside it. */
const SHEET_SIDE = 4;
/** The act's name in the row, at its longest, and the least width a train is drawn in. */
const ACT_NAME = 150;
const TRAIN_LEAST = 200;
/** The open key's row, and the most columns it stands in. */
const KEY_ROW = 24;

/** The run page's parts on a phone: the row over the chart, its key's chip, the chart's sheet, and the offers' column. */
export function phoneRunLayout(size: Size, column: boolean): { readonly head: Rect; readonly chip: Rect; readonly sheet: Rect; readonly column: Rect | null } {
  const y = BAR_H + 2;
  const chip: Rect = { x: size.w - SIDE - KEY_CHIP.w, y, ...KEY_CHIP };
  const head: Rect = { x: SIDE, y, w: chip.x - GAP - SIDE, h: TAP };
  const top = y + TAP + 2;
  const h = size.h - FOOT - top;
  const col: Rect | null = column ? { x: size.w - SIDE - COLUMN_W, y: top, w: COLUMN_W, h } : null;
  return { head, chip, sheet: { x: SHEET_SIDE, y: top, w: (col === null ? size.w - SHEET_SIDE : col.x - GAP) - SHEET_SIDE, h }, column: col };
}

/** Whether the stop stood on offers anything but a way on, so the column stands. */
export const offersOf = (p: RunParts): boolean => p.choice.length + p.berth.length + p.plain.length > 0;

/** The run page's body on a phone; `note` stands in the row over the chart in place of the act's name (a drink just taken). */
export function PhoneRunBody(props: { readonly model: Model; readonly size: Size; readonly note?: ReactNode }) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined) return null;
  const map = mapOf(o);
  const parts = runParts(m);
  const L = phoneRunLayout(props.size, offersOf(parts));
  const owes = map?.owes ?? [];
  const plain = props.note === undefined && m.picked === undefined && (m.berthed === undefined || parts.berth.length > 0);
  const room = L.head.w - ACT_NAME - 16 - (owes.length > 0 ? OWES_CHIP.w + GAP : 0);
  return (
    <>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0, background: CAB_WALL }} />
      <div data-region="chart-head" style={{ ...at(L.head), display: "flex", alignItems: "center", gap: 16, overflow: "hidden" }}>
        {props.note ?? (
          <>
            <span className="display" style={{ fontSize: 16, whiteSpace: "nowrap", flex: "none" }}>
              {game.content.acts[o.run.act - 1]?.name ?? ""}
            </span>
            {/* The run's own train, where nothing else is said in the row. */}
            {plain && room >= TRAIN_LEAST && <TrainAlone train={trainNow(pageObs(m))} w={Math.min(room, 460)} h={TAP - 4} />}
            {m.picked !== undefined && (
              <span data-region="picked" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, minWidth: 0 }}>
                <Glyph name="flatcar" size={24} />
                <span>
                  <Words text={pickedWords(m.picked).title} />
                </span>
              </span>
            )}
            {m.berthed !== undefined && parts.berth.length === 0 && (
              <span data-region="berth-set" style={{ fontSize: 14, minWidth: 0 }}>
                <Words text={`${m.berthed.name} rides on carriage ${m.berthed.flatcar}`} />
              </span>
            )}
          </>
        )}
      </div>
      {map !== null && (
        <div data-region="chart" style={{ ...at(L.sheet), borderRadius: 6, background: PAPER, color: INK, boxShadow: `inset 0 0 0 1px ${INK}, 0 0 0 2px ${DEVIL}` }}>
          <RunMap map={chartWords(map, o.run.act)} open={parts.stops} w={L.sheet.w} h={L.sheet.h} glyphs={mapGlyphs()} inks={CHART_INKS} here={HERO} under={underOf(map)} legend={false} direction="across" />
        </div>
      )}
      {L.column !== null && <StopColumn r={L.column} parts={parts} o={o} />}
      {map !== null && <PhoneKey chip={L.chip} map={map} />}
      {owes.length > 0 && <PhoneOwes chip={{ ...L.chip, x: L.chip.x - GAP - OWES_CHIP.w, w: OWES_CHIP.w }} owes={owes} />}
    </>
  );
}

// ---- the key -----------------------------------------------------------------------------------------------------------

/** A line of the open key: a sign and its word. */
function KeyLine(props: { readonly sign: ReactNode; readonly children: ReactNode; readonly wide?: boolean }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 8, minHeight: KEY_ROW, ...(props.wide === true ? { gridColumn: "1 / -1" } : {}) }}>
      <span style={{ display: "inline-flex", width: 20, justifyContent: "center", flex: "none" }}>{props.sign}</span>
      <span>{props.children}</span>
    </span>
  );
}

/**
 * A kind of stop's word in the open key. Its term goes on it where the word itself marks none ("Unknown", "End of the
 * line"), so the key held lists every kind (the desk's key says each as it is pointed at). Regression (the wiki's check,
 * 2026-12-22): held, the key listed Water, Shop and Pick-up, and nothing for a Fight, a Find, an Unknown or the line's end.
 */
function KindWord(props: { readonly word: string }) {
  return (
    <span data-term={useKindTerm(props.word)?.id}>
      <Words text={props.word} />
    </span>
  );
}

/** The open key's lines: every kind of stop on the act's chart, where a fight's trouble comes from, and what a fitting is. */
export function KeyLines(props: { readonly map: MapFacts }) {
  const { map } = props;
  const glyphs = mapGlyphs();
  return (
    <>
      {keyKinds(map).map((k) => (
        <KeyLine key={k} sign={<Glyph name={glyphs[k] ?? k} size={18} />}>
          <KindWord word={map.kinds[k] ?? k} />
        </KeyLine>
      ))}
      {marksAhead(map).filter((w) => troubleOfMark(w) !== null).map((w) => (
        <KeyLine key={w} sign={<Mark mark={w} size={18} />}>
          <Words text={w} />
        </KeyLine>
      ))}
      {map.stops.some((s) => s.been === undefined && s.pays?.relic === true) && (
        <KeyLine wide sign={<Glyph name="relic" size={18} />}>
          <Words text={FITTING_LINE} />
        </KeyLine>
      )}
    </>
  );
}

/** The key's words, shut or open: open and held, it lists each word marked in it, which takes no press inside a control. */
const KEY_SAID = { title: "The chart's key", line: "What each sign on the chart means." } as const;

/**
 * The chart's key on a phone: one chip, a tap tall, at the row's right; a tap opens the key under it, over the chart, and
 * another, or a tap on the open key, shuts it.
 */
function PhoneKey(props: { readonly chip: Rect; readonly map: MapFacts }) {
  const [open, setOpen] = useState(false);
  const { chip, map } = props;
  return (
    <>
      <TipButton words={KEY_SAID} data-control="chart-key" aria-expanded={open} onClick={() => setOpen(!open)} style={{ ...at(chip), minWidth: 0, minHeight: 0, padding: 0, fontSize: 14 }}>
        {KEY_WORD}
      </TipButton>
      {open && (
        <TipButton words={KEY_SAID} data-region="chart-key" aria-label="Shut the key" onClick={() => setOpen(false)} style={{ position: "absolute", right: SIDE, top: chip.y + chip.h + GAP, display: "grid", gridTemplateColumns: "auto auto", columnGap: 20, maxWidth: 400, padding: "6px 12px", textAlign: "left", textTransform: "none", letterSpacing: 0, cursor: "pointer", color: INK, background: PAPER, border: `2px solid ${INK}`, borderRadius: 6, fontFamily: "var(--font-body)", fontSize: 14, lineHeight: 1.25, zIndex: 1 }}>
          <KeyLines map={map} />
        </TipButton>
      )}
    </>
  );
}

/** The chip of what the run owes, left of the key's: a tap opens it, and another shuts it. */
const OWES_CHIP = { w: 76 } as const;
const OWES_SAID = { title: "What you owe", line: "What waits for you up the line." } as const;

function PhoneOwes(props: { readonly chip: Rect; readonly owes: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const { chip, owes } = props;
  const bill = owes.some((x) => x.includes("bill of sale"));
  return (
    <>
      <TipButton words={OWES_SAID} data-control="chart-owes" aria-expanded={open} onClick={() => setOpen(!open)} style={{ ...at(chip), minWidth: 0, minHeight: 0, padding: 0, fontSize: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        {bill && <Standing art={BILL} h={20} style={{ flex: "none" }} />}
        OWED
      </TipButton>
      {open && (
        <TipButton words={OWES_SAID} data-region="owes" aria-label="Shut what you owe" onClick={() => setOpen(false)} style={{ position: "absolute", right: SIDE, top: chip.y + chip.h + GAP, display: "flex", flexDirection: "column", gap: 6, maxWidth: 460, padding: "8px 12px", textAlign: "left", textTransform: "none", letterSpacing: 0, cursor: "pointer", color: INK, background: PAPER, border: `2px solid ${INK}`, borderRadius: 6, fontFamily: "var(--font-body)", zIndex: 1 }}>
          {owes.map((x) => (
            <Owes key={x} said={x} />
          ))}
        </TipButton>
      )}
    </>
  );
}

// ---- what the stop stood on offers ---------------------------------------------------------------------------------------

/** A control of the column: a tap tall, the column wide. */
const COLUMN_BUTTON: CSSProperties = { width: "100%", boxSizing: "border-box", minWidth: 0, minHeight: TAP + 4, padding: "4px 8px", justifyContent: "center", fontSize: 14, lineHeight: 1.2, flex: "none" };
const COLUMN_HEAD: CSSProperties = { fontSize: 14, lineHeight: 1.25 };

/** What the stop stood on offers, down a column that scrolls by finger; a way on over the chart leaves it all where it is. */
function StopColumn(props: { readonly r: Rect; readonly parts: RunParts; readonly o: Observation }) {
  const { parts, o } = props;
  const store = useStore();
  const { word } = stopWords(o);
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  return (
    <div data-region="stop-offers" style={{ ...at(props.r), display: "flex", flexDirection: "column", alignItems: "stretch", gap: GAP, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", touchAction: "pan-y" }}>
      {parts.choice.length > 0 && (
        <div data-region="stop-choice" style={{ display: "flex", flexDirection: "column", gap: GAP, flex: "none" }}>
          <span className="display" style={COLUMN_HEAD}>
            <Words text={word} />
          </span>
          {parts.choice.map((c) => (
            <ChoiceButton key={c.key} item={c} heal={heal} style={COLUMN_BUTTON} />
          ))}
        </div>
      )}
      {parts.berth.length > 0 && <BerthPick berth={parts.berth} first={parts.berth[0]!} o={o} />}
      {parts.plain.length > 0 && (
        <div data-region="run-plain" style={{ display: "flex", flexDirection: "column", gap: GAP, flex: "none" }}>
          {parts.plain.map((k) => (
            <ActionButton key={k} actionKey={k} style={COLUMN_BUTTON}>
              {store.nameOf(k)}
            </ActionButton>
          ))}
        </div>
      )}
    </div>
  );
}

/** A Berth's choice in the column: its heading, and each card of the deck it can take, whole, one a row. */
function BerthPick(props: { readonly berth: readonly BerthItem[]; readonly first: BerthItem; readonly o: Observation }) {
  const f = fittingOf(props.o, props.first.fitting);
  return (
    <div data-region="berth" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, flex: "none" }}>
      <BerthHead fitting={props.first.fitting} title={f.name} line={f.text} style={{ height: "auto", minHeight: TAP, minWidth: TAP }}>
        <span style={{ fontSize: 13, whiteSpace: "normal", lineHeight: 1.2 }}>
          <Words text={`Pick a card for carriage ${props.first.flatcar}`} />
        </span>
      </BerthHead>
      <div data-zone="berth" style={{ display: "flex", flexDirection: "column", gap: GAP }}>
        {props.berth.map((b) => {
          const c = props.o.run.deck.find((x) => (x.uid as unknown as number) === b.card);
          const name = c?.name ?? "this card";
          return (
            <BerthCard key={b.key} actionKey={b.key} tip={{ title: `Put ${name} on carriage ${b.flatcar}`, line: "It rides there in every fight from now on, coupled free from the first turn." }}>
              {c !== undefined && <Card face={faceOf(c)} w={PHONE_FACE.w} h={PHONE_FACE.h} zone="berth" kindWord={false} />}
            </BerthCard>
          );
        })}
      </div>
    </div>
  );
}
