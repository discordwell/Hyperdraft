// The Devil's chart on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19): chart.tsx draws it from
// these measures when the box is a phone's. The chart keeps its picture (the line, the stations, the days ahead, the
// boss, the engine, today's sidings) on the left; today's ways are pressed in a column at the right, each a row a tap
// tall with its sign and its words, the way shut washed out under them, and a Berth's cards over them; the column
// scrolls down by finger. Today's sidings run close on the chart, lit for a way open and washed out with the Devil's
// disc for one shut. Each station, the engine and the boss is a tap's size and says what it is on a tap; the key folds
// into one chip that opens it.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { Point, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { ActionButton, TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { BerthItem, ChartMeasures } from "../chart.tsx";
import { BerthCard, BerthHead, fittingOf, overlap } from "../chart.tsx";
import type { BerthSet, GlyphName, StopKind } from "../shape.tsx";
import { faceOf } from "../shape.tsx";
import { BAR_H, GAP, PHONE_GRID, SIDE, TAP, lineH } from "./rect.tsx";
import { PHONE_FACE } from "./pages.tsx";

/** The key's chip: its word and a tap's height. */
export const KEY_CHIP = { w: 76, h: TAP } as const;
export const KEY_WORD = "KEY";


export const PHONE_CHART: ChartMeasures = {
  form: "phone",
  pad: 8,
  station: 32,
  hit: TAP,
  // Today's sidings carry no sign on a phone (each way is pressed in the column): they run close, as tracks do, each
  // kept on the paper by the room of a Devil's disc at its middle.
  disc: 14,
  labelW: 0,
  dayW: 150,
  labelH: 22,
  labelDy: -26,
  dayAt: "right",
  gap: 0,
  keyRow: 24,
  keyW: 172,
  keyChip: KEY_CHIP,
  engine: { w: 104, h: TAP },
  // The act's name at 14 px beside the brand: its box holds the longest act's name in its slip (phone-layout.test).
  title: { w: 232, h: TAP, brand: { x: 30, y: 36 }, name: { x: 64, y: 9 }, at: "by the key", px: 14 },
  // The boss's name in two lines at 13 px, its mark beside it: THE HANGMAN / EXPRESS (phone-layout.test).
  bossName: { px: 13, w: 150, h: 2 * lineH(13) + 2 },
  spacings: [16, 14, 12, 18, 20],
  a: { x: 0.94, y: 0.87 },
  b: { x: 0.3, y: 0.2 },
  ways: "column",
  boxes: PHONE_GRID,
};

/** The column of today's ways at the chart's right: its width, a way's sign and its words beside it. */
export const WAYS_W = 180;

/** The room the chart keeps at its paper's right for the column of ways. */
export function phoneChartRight(): number {
  return WAYS_W + SIDE + GAP - PHONE_CHART.pad;
}

const around = (c: Point, w: number, h: number): Rect => ({ x: c.x - w / 2, y: c.y - h / 2, w, h });
const add = (a: Point, b: Point, k = 1): Point => ({ x: a.x + b.x * k, y: a.y + b.y * k });

/**
 * Each day's name on a phone: up and to the right of its station (over the line, which climbs to the left), else under
 * and to its left, else over to its left or under to its right; the first inside the paper and clear of every station,
 * the names before it and `taken`.
 */
export function dayNamesOf(paper: Rect, stations: readonly Point[], days: readonly number[], M: ChartMeasures, taken: readonly Rect[]): { readonly day: number; readonly box: Rect }[] {
  const hits = stations.map((s) => around(s, M.hit, M.hit));
  const out: { day: number; box: Rect }[] = [];
  const off = M.station / 2 + 8;
  for (const d of days) {
    const s = stations[d - 1]!;
    const right = s.x + off;
    const left = s.x - off - M.dayW;
    const above = s.y + M.labelDy;
    const below = s.y + 4;
    const places: Rect[] = [{ x: right, y: above, w: M.dayW, h: M.labelH }, { x: left, y: below, w: M.dayW, h: M.labelH }, { x: left, y: above, w: M.dayW, h: M.labelH }, { x: right, y: below, w: M.dayW, h: M.labelH }];
    const clear = (r: Rect): boolean => r.x >= paper.x + 4 && r.y >= paper.y + 4 && r.x + r.w <= paper.x + paper.w - 4 && r.y + r.h <= paper.y + paper.h - 4 && [...hits, ...out.map((o) => o.box), ...taken].every((t) => overlap(r, t) === 0);
    out.push({ day: d, box: places.find(clear) ?? places[0]! });
  }
  return out;
}

/** Where the engine stands on a phone: the first of its places by today's station inside the paper and clear of `taken`. */
export function engineOf(paper: Rect, from: Point, u: Point, v: Point, M: ChartMeasures, taken: readonly Rect[]): Rect | null {
  const { w, h } = M.engine;
  const back = -(w / 2 + M.hit / 2 + 6);
  const places = [add(add(from, u, back), v, h / 2 + 14), add(add(from, u, back), v, -(h / 2 + 14)), add(from, { x: 0, y: 1 }, M.hit / 2 + 4 + h / 2), add(from, { x: 0, y: -1 }, M.hit / 2 + 4 + h / 2), add(from, { x: -1, y: 0 }, M.hit / 2 + 4 + w / 2)];
  for (const c of places) {
    const r = around(c, w, h);
    const inPaper = r.x >= paper.x && r.y >= paper.y && r.x + r.w <= paper.x + paper.w && r.y + r.h <= paper.y + paper.h;
    if (inPaper && taken.every((t) => overlap(r, t) === 0)) return r;
  }
  return null;
}

/** The water tower's note under the bar on a phone: its height. */
export const PHONE_NOTE_H = 52;

const INK = "var(--game-chart-ink, var(--on-paper))";
const PAPER = "var(--game-chart-paper, var(--paper))";
const LAMP = "var(--game-lamp, var(--focus))";
const SHUT = "var(--game-shut, var(--line))";

/**
 * The chart's key on a phone: one chip, a tap tall, at the paper's bottom left; a tap opens the key over the chart above
 * it and another shuts it (a tap on the open key shuts it too). Each sign on the chart also says what it is on a tap or
 * a hold of its own.
 */
export function PhoneKey(props: { readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly rows: number; readonly rowH: number; readonly children: ReactNode; readonly style: CSSProperties }) {
  const [open, setOpen] = useState(false);
  const h = props.rows * props.rowH + 12;
  return (
    <>
      <TipButton words={{ title: "The chart's key", line: "What each sign on the chart means." }} data-control="chart-key" aria-expanded={open} onClick={() => setOpen(!open)} style={{ position: "absolute", ...at(props.r), minWidth: 0, minHeight: 0, padding: 0, fontSize: 14 }}>
        {KEY_WORD}
      </TipButton>
      {open && (
        <button type="button" data-region="chart-key" aria-label="Shut the key" onClick={() => setOpen(false)} style={{ ...props.style, position: "absolute", left: props.r.x, top: props.r.y - GAP - h, height: h, textAlign: "left", cursor: "pointer" }}>
          {props.children}
        </button>
      )}
    </>
  );
}

/** A way open today as the column draws it. */
export type PhoneWay = { readonly key: string; readonly tip: TipWords; readonly glyph: GlyphName; readonly kind: StopKind; readonly label: ReactNode; readonly name?: string };

/** A row of the column: a way's sign and its words, a tap tall at least. */
const ROW: CSSProperties = { display: "flex", alignItems: "center", gap: 8, minHeight: TAP + 4, width: "100%", padding: "2px 4px", boxSizing: "border-box", textAlign: "left", textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-body)", fontSize: 13, lineHeight: 1.2 };
const SIGN: CSSProperties = { flex: "none", width: TAP, height: TAP, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" };

function WayRow(props: { readonly way: PhoneWay }) {
  const w = props.way;
  const tip = useTip(w.tip);
  return (
    <ActionButton actionKey={w.key} tip={tip} moveOn={w.kind === "fight" || w.kind === "hard" ? "fight" : w.kind} attrs={{ "data-way": w.kind }} style={{ ...ROW, color: INK, background: PAPER, border: `1px solid ${INK}`, borderRadius: TAP / 2 + 4 }}>
      <span style={{ ...SIGN, background: LAMP, color: INK, boxShadow: `0 0 0 2px ${INK}` }}>
        <Glyph name={w.glyph} size={26} />
      </span>
      <span style={{ minWidth: 0 }}>{w.label ?? w.name ?? w.tip.title}</span>
    </ActionButton>
  );
}

function ShutRow(props: { readonly shut: { readonly glyphs: readonly GlyphName[]; readonly tip: TipWords; readonly name: string | null } }) {
  const s = props.shut;
  const tip = useTip(s.tip);
  return (
    <span {...tip} role="img" aria-label={s.tip.title} data-way="shut" style={{ ...ROW, color: SHUT }}>
      <span style={{ ...SIGN, gap: 2, background: PAPER, border: `2px dashed ${SHUT}`, boxSizing: "border-box", width: s.glyphs.length > 1 ? undefined : TAP, padding: s.glyphs.length > 1 ? "0 6px" : 0, borderRadius: TAP / 2 }}>
        {s.glyphs.map((g) => (
          <Glyph key={g} name={g} size={s.glyphs.length > 1 ? 16 : 22} />
        ))}
      </span>
      {/* On the page's own ground, where the ways open have a paper of their own (2026-12-21: ink on it was unread). */}
      <span style={{ minWidth: 0, color: PAPER, opacity: 0.75 }}>{s.name ?? s.tip.title}</span>
    </span>
  );
}

/**
 * Today's ways on a phone, down a column at the chart's right that scrolls by finger: a Berth's cards first (its
 * heading and each card of the deck it can take, whole), then each way open, then each way shut.
 */
export function PhoneWays(props: {
  readonly size: Size;
  readonly top: number;
  readonly open: readonly PhoneWay[];
  readonly shut: readonly { readonly glyphs: readonly GlyphName[]; readonly tip: TipWords; readonly name: string | null }[];
  readonly berth: readonly BerthItem[];
  readonly berthed: BerthSet | undefined;
  readonly o: Observation;
}) {
  const { w, h } = props.size;
  const r = { x: w - SIDE - WAYS_W, y: Math.max(BAR_H, props.top) + GAP, w: WAYS_W, h: h - Math.max(BAR_H, props.top) - GAP - 4 };
  const first = props.berth[0];
  return (
    <div data-region="ways" style={{ position: "absolute", ...at(r), display: "flex", flexDirection: "column", gap: GAP, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", touchAction: "pan-y" }}>
      {first !== undefined && <BerthPick berth={props.berth} first={first} o={props.o} />}
      {first === undefined && props.berthed !== undefined && (
        <p data-region="berth-set" style={{ margin: 0, fontSize: 13 }}>
          {props.berthed.name} rides on flatcar {props.berthed.flatcar}
        </p>
      )}
      {props.open.map((x) => (
        <WayRow key={x.key} way={x} />
      ))}
      {props.shut.map((x, i) => (
        <ShutRow key={i} shut={x} />
      ))}
    </div>
  );
}

/** A Berth's choice in the column: its heading, and each card of the deck it can take, whole, one a row. */
function BerthPick(props: { readonly berth: readonly BerthItem[]; readonly first: BerthItem; readonly o: Observation }) {
  const f = fittingOf(props.o, props.first.fitting);
  return (
    <div data-region="berth" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP }}>
      <BerthHead fitting={props.first.fitting} title={f.name} line={f.text} style={{ height: "auto", minHeight: TAP, minWidth: TAP }}>
        <span style={{ fontSize: 13, whiteSpace: "normal", lineHeight: 1.2 }}>Pick a card for flatcar {props.first.flatcar}</span>
      </BerthHead>
      <div data-zone="berth" style={{ display: "flex", flexDirection: "column", gap: GAP }}>
        {props.berth.map((b) => {
          const c = props.o.run.deck.find((x) => (x.uid as unknown as number) === b.card);
          const name = c?.name ?? "this card";
          return (
            <BerthCard key={b.key} actionKey={b.key} tip={{ title: `Put ${name} on flatcar ${b.flatcar}`, line: "It rides there in every fight from now on, coupled free from the first turn." }}>
              {c !== undefined && <Card face={faceOf(c)} w={PHONE_FACE.w} h={PHONE_FACE.h} zone="berth" kindWord={false} />}
            </BerthCard>
          );
        })}
      </div>
    </div>
  );
}
