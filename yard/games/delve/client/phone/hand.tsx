// The fight's hand, piles and figures on a phone (the YARD kit, delve stage 2, 2026-12-19). A card in the hand is a
// tab as wide as the blocks it takes, with its name, its main sign and number, and its tier as its frame's ink: a tap picks it up and opens its sheet (its face
// and words, phone/sheet.tsx), a tap on a block then lays it; a drag from the tab lays it too, the stage in sight. The
// three piles are one control whose tap lists them, the draw and discard piles each a way into its drawer. A tap on a
// figure's column (its move, its figure, its plate) lists who it is and every chip on it, by name, with its words.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { CardOf } from "../../../../packages/shell/src/ui/card/page.tsx";
import { arrivedStyle, useArrived } from "../../../../packages/shell/src/ui/presence.ts";
import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import { glyphs as glyphTable } from "../glyphs.tsx";
import { CONTROL, VALUE, ZONE } from "../shape.tsx";
import { MORE_COMES } from "../found.tsx";
import { Card, useStillsAhead } from "../card.tsx";
import { useDragged } from "../course.tsx";
import { useMoves } from "../refused.tsx";
import { cardFrame } from "../skin.tsx";
import type { LeftChip } from "../left.tsx";
import { LeftChips, LitRing, litDelay } from "../left.tsx";
import type { Faced } from "../table.tsx";
import { faceFor } from "../table.tsx";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import type { PhoneFightLayout } from "./fight.tsx";
import { TAB_PAD_Y, phoneHandSlots, tabTrack } from "./fight.tsx";
import { TAP, lineH } from "./rect.tsx";
import { HAND_SAYS, useSaid } from "./words.tsx";

/** A hand card as the fight draws it. */
export type HandItem = { readonly uid: number; readonly tier: number; readonly width: number; readonly faced: Faced; readonly chips: readonly LeftChip[]; readonly order: number | null; readonly firing: boolean; readonly more?: boolean };

/** The ghost a tab's drag carries: a small card, standing over the finger so the finger hides none of it. */
export const TAB_GHOST = { w: 88, h: 123 } as const;

/** A card's main sign: the first on its face with a number, else its first but for the one that says it stands; its width is the tab's own. Null for a face with none. */
export function mainSign(line: string): { readonly glyph: string; readonly n: string } | null {
  const all = [...line.matchAll(/\{glyph:([\w-]+)\}([+×\d]*)/g)].map((m) => ({ glyph: m[1]!, n: m[2]! })).filter((x) => x.glyph !== "width");
  return all.find((x) => /\d/.test(x.n)) ?? all.find((x) => x.glyph !== "stands") ?? all[0] ?? null;
}

/** How large the first thing a card does stands on a tab with `room` px across and `high` left under its name: its number is 1.3 times its letters. */
function firstPx(first: string, room: number, high: number): number {
  const wide = [...first].reduce((n, c) => n + (/[+×\d]/.test(c) ? 0.72 : /[ filrtI]/.test(c) ? 0.33 : 0.6), 0);
  return Math.min(high * 0.98, room / wide);
}

/** A hand card's tab: a tap picks it up, a drag lays it; its ghost is a small card over the finger. */
function Tab(props: { /** Its name with the places a word may break at. */ readonly name: string; readonly onHeld: () => void; readonly item: HandItem; readonly r: Rect; readonly px: number; readonly lines: number; readonly lh: number; readonly sign: number; readonly pad: number; readonly aimed: boolean; readonly can: boolean; readonly says: Says | null; readonly pan: boolean; readonly onDown: ((e: PointerEvent<HTMLDivElement>, ghost: Rect) => void) | undefined; readonly onPick: () => void }) {
  const tip = useSaid(props.item.faced.said, { acts: true }, HAND_SAYS);
  const { item, r } = props;
  const moves = useMoves();
  const { first } = item.faced.face;
  const sign = props.sign === 0 || first !== undefined ? null : mainSign(item.faced.face.text);
  const style: CSSProperties = {
    ...at(r),
    boxSizing: "border-box",
    padding: `${TAB_PAD_Y}px ${props.pad}px`,
    borderRadius: 6,
    border: "2px solid var(--card-frame)",
    background: props.aimed ? "var(--focus)" : "var(--card)",
    color: props.aimed ? "var(--on-focus, var(--on-card))" : "var(--on-card)",
    opacity: props.can ? 1 : 0.62,
    transform: props.aimed ? "translateY(-6px)" : item.order === null ? undefined : "translateY(-3px)",
    transition: `transform var(--t-fast) ${litDelay(item.order ?? 0)}`,
    // A card a finger can drag takes no pan of the browser's, in a row that scrolls too: its drag slides the row (the
    // shell's ui/drag.ts `handRow`).
    touchAction: props.pan && props.onDown === undefined ? "pan-x" : "none",
    display: "flex",
    alignItems: sign === null && (first ?? "") === "" ? "center" : "flex-start",
    pointerEvents: "auto",
    ...cardFrame(item.tier),
    ...(item.more === true && moves ? { animation: MORE_COMES } : {}),
  };
  return (
    <div
      {...tip}
      {...(props.says === null ? {} : saysAttrs(props.says))}
      role="button"
      aria-label={item.faced.face.title}
      aria-pressed={props.aimed}
      data-hand-card={item.uid}
      data-card-uid={item.uid}
      data-card-zone={ZONE.hand}
      data-tab=""
      // With words open, a press on it closes them and is its own press too. Regression (a fight by finger, 2026-12-23): once
      // a card had been read, eight drags of another did nothing.
      data-tip-through=""
      {...(item.more === true ? { "data-hand-more": "" } : {})}
      onPointerDown={(e) => {
        tip.onPointerDown?.(e);
        if (e.pointerType !== "mouse") props.onHeld();
        if (props.onDown === undefined) return;
        const t = designRect(e.currentTarget);
        props.onDown(e, { x: t.x + t.w / 2 - TAB_GHOST.w / 2, y: t.y - TAB_GHOST.h - 8, w: TAB_GHOST.w, h: TAB_GHOST.h });
      }}
      onClick={props.onPick}
      style={style}
    >
      <span className="display" style={{ fontSize: props.px, letterSpacing: tabTrack(props.px), lineHeight: `${props.lh}px`, display: "-webkit-box", WebkitLineClamp: props.lines, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "normal", wordBreak: "normal", hyphens: "manual", width: "100%" }}>
        {props.name}
      </span>
      {first !== undefined && first !== "" && (
        <span data-tab-first="" aria-hidden="true" style={{ position: "absolute", left: props.pad, bottom: TAB_PAD_Y - 1, fontFamily: "var(--font-body)", fontWeight: 700, fontSize: firstPx(first, r.w - 2 * props.pad - 4, props.sign), lineHeight: 1, whiteSpace: "nowrap" }}>
          {first.split(/([+×]?\d+)/).map((part, i) => (i % 2 === 0 ? part : <span key={i} style={{ fontSize: "1.3em", letterSpacing: "-0.03em" }}>{part}</span>))}
        </span>
      )}
      {sign !== null && (
        <span data-tab-sign={sign.glyph} aria-hidden="true" className="display" style={{ position: "absolute", left: props.pad, bottom: TAB_PAD_Y - 1, height: props.sign, display: "flex", alignItems: "center", gap: 2, fontSize: props.sign, lineHeight: 1, pointerEvents: "none" }}>
          <Glyph name={sign.glyph} size={props.sign} />
          {sign.n}
        </span>
      )}
      {item.chips.length > 0 && (
        // Over its top edge at the right, clear of its name and its sign.
        <span style={{ position: "absolute", right: 0, bottom: `calc(100% - ${CHIPS_OVER - 11}px)`, display: "flex", gap: 2, pointerEvents: "none" }}>
          <LeftChips chips={item.chips} u={0.6} />
        </span>
      )}
      <CardOf face={item.faced.face} />
      {item.order !== null && <LitRing order={item.order} radius={6} inside />}
    </div>
  );
}

/** How large a held card's face stands. */
const HELD = { w: 164, h: 232, window: { w: 150, h: 104 } } as const;

/** Where it stands: over its tab, and beside the words of a hold where those would lie on it. */
export function heldX(tab: { readonly x: number; readonly w: number }, words: { readonly x: number; readonly w: number } | null, wide: number): number {
  const mid = tab.x + tab.w / 2, x = mid - HELD.w / 2;
  const beside = words === null ? x : words.x + words.w / 2 > mid ? Math.min(x, words.x - 6 - HELD.w) : Math.max(x, words.x + words.w + 6);
  return Math.max(6, Math.min(wide - HELD.w - 6, beside));
}
/**
 * The card a finger is on, whole, over the hand and clear of the finger (2026-12-23, as asked: "A held card must show its whole face
 * while the finger is still down"): from the press on, and gone as it lifts or takes the card along, whose ghost is it then.
 * It gives way to the side of the words a hold opens.
 */
function UnderFinger(props: { readonly item: HandItem; readonly hand: Rect; readonly tab: Rect; readonly wide: number }) {
  const { item, hand, tab } = props, names = useSnap().shell.settings.labels;
  const dragged = useDragged();
  const [words, setWords] = useState<Rect | null>(null);
  useEffect(() => {
    let frame = 0;
    // The words are placed in the render after they open, so they are measured a frame later.
    const stop = tips.subscribe(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = document.querySelector("[data-tip-open]");
        setWords(el === null ? null : designRect(el));
      });
    });
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, []);
  if (dragged === item.uid) return null;
  const x = heldX({ x: hand.x + tab.x, w: tab.w }, words, props.wide);
  return (
    <div data-under-finger={item.uid} aria-hidden="true" style={{ position: "absolute", left: x, top: Math.max(4, hand.y - HELD.h - 8), width: HELD.w, height: HELD.h, zIndex: "var(--z-live)", pointerEvents: "none", borderRadius: "var(--radius-card)", boxShadow: "0 4px 0 var(--ink)", ...cardFrame(item.tier) }}>
      <Card face={faceFor(item.faced.face, names)} w={HELD.w} h={HELD.h} zone="held" kindWord={false} />
    </div>
  );
}

/** The room over the hand's tabs that what rides on their top edge takes. */
const CHIPS_OVER = 14;

/** The hand's row of tabs in `l.hand`; a row too long for its room scrolls along. */
export function PhoneHand(props: { readonly l: PhoneFightLayout; readonly hand: readonly HandItem[]; readonly aim: number | null; readonly can: (uid: number) => boolean; readonly says: (uid: number) => Says | null; readonly onDown: ((uid: number) => (e: PointerEvent<HTMLDivElement>, ghost: Rect) => void) | undefined; readonly onPick: (uid: number) => void }) {
  const tabs = phoneHandSlots(props.l, props.hand.map((h) => h.faced.face.title), props.hand.map((h) => h.width));
  const [held, setHeld] = useState<number | null>(null);
  useStillsAhead(props.hand.map((h) => h.faced.face.id ?? "").filter((id) => id !== ""), HELD.window.w, HELD.window.h);
  useEffect(() => {
    if (held === null) return;
    const up = () => setHeld(null), done = { capture: true } as const;
    for (const over of ["pointerup", "pointercancel"] as const) window.addEventListener(over, up, done);
    return () => ["pointerup", "pointercancel"].forEach((over) => window.removeEventListener(over, up, done));
  }, [held]);
  const under = props.hand.findIndex((h) => h.uid === held);
  return (
    <>
    {under >= 0 && <UnderFinger item={props.hand[under]!} hand={props.l.hand} tab={tabs.slots[under]!} wide={props.l.size.w} />}
    <div data-zone={ZONE.hand} style={{ ...at({ ...props.l.hand, y: props.l.hand.y - CHIPS_OVER, h: props.l.hand.h + CHIPS_OVER }), paddingTop: CHIPS_OVER, boxSizing: "border-box", pointerEvents: "none", ...(tabs.scrolls ? { overflowX: "auto", overflowY: "hidden" } : {}), zIndex: "var(--z-live)" }}>
      <div style={{ position: "relative", width: tabs.scrolls ? tabs.span : "100%", height: "100%" }}>
        {props.hand.map((h, i) => (
          <Tab key={h.uid} name={tabs.names[i]!} onHeld={() => setHeld(h.uid)} item={h} r={tabs.slots[i]!} px={tabs.px} lines={tabs.lines} lh={tabs.lh} sign={tabs.sign} pad={tabs.pad} aimed={props.aim === h.uid || h.firing} can={props.can(h.uid)} says={props.says(h.uid)} pan={tabs.scrolls} onDown={props.onDown?.(h.uid)} onPick={() => props.onPick(h.uid)} />
        ))}
      </div>
    </div>
    </>
  );
}

/**
 * A row of a popout's list: a glyph (or `lead`, a mark drawn as words, as a forecast's arrow), a title and its words.
 */
export type Listed = { readonly glyph: string; readonly lead?: string; readonly title: string; readonly line: string; readonly n?: number | null; readonly go?: { readonly control: string; readonly label: string; readonly run: () => void } };

/** What a list's rows say, as one key: an open popout redraws its list when it changes. */
export const listedKey = (rows: readonly Listed[]): string => rows.map((x) => `${x.glyph}${x.lead ?? ""}:${x.title}:${x.n ?? ""}:${x.line}`).join("|");

/**
 * A tap target's words with its list under them (a figure's column, a block, the things beside the course, the rim):
 * the words as they are where nothing is listed.
 */
export function listedWords(words: TipWords, rows: readonly Listed[]): TipWords {
  return rows.length === 0 ? words : { ...words, extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } };
}

/** The titles a target lists, on the target, for the harness and the tests: what a tap there names. */
export const listsAttrs = (rows: readonly Listed[]): Readonly<Record<string, string>> => (rows.length === 0 ? {} : { "data-lists": rows.map((x) => x.title).join(" | ") });

/** A row's name with its number, said once: a mark's own title may end in it ("Snaps back 6"). */
const rowName = (x: Listed): string => (x.n === undefined || x.n === null || x.title.endsWith(` ${x.n}`) ? x.title : `${x.title} ${x.n}`);

/**
 * The rows a popout lists, each a glyph, its name and its words with their terms marked; a row that opens something
 * holds its button. Regression (2026-12-21): the words were plain text, so a held foe, block or pile named Guard, a
 * cairn or the front foe with no way on to what they are (the owner's ask for keywords: every one opens its words).
 */
export function ListedRows(props: { readonly rows: readonly Listed[] }): ReactNode {
  return (
    <ul data-listed="" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {props.rows.map((x, i) => (
        <li key={`${x.glyph}-${i}`} style={{ display: "grid", gridTemplateColumns: "22px 1fr", gap: 6, alignItems: "start", fontSize: "calc(var(--fs-sm) * 13 / 14)", lineHeight: 1.3 }}>
          {x.lead === undefined ? (
            <Glyph name={x.glyph} size={20} />
          ) : (
            <span aria-hidden="true" className="display" style={{ fontSize: 16, lineHeight: "20px", textAlign: "center" }}>
              {x.lead}
            </span>
          )}
          <span>
            <b>{rowName(x)}</b>
            {x.line === "" ? null : <> <Words text={x.line} /></>}
            {x.go !== undefined && (
              <button
                type="button"
                data-control={x.go.control}
                onClick={() => {
                  tips.clear();
                  x.go!.run();
                }}
                style={{ display: "block", marginTop: 4, minHeight: TAP, minWidth: TAP * 2, fontSize: 14 }}
              >
                {x.go.label}
              </button>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The three piles' one control: the draw pile's count and the discard pile's on it; a tap lists all three. */
export function PhonePiles(props: { readonly r: Rect; readonly draw: number | null; readonly discard: number | null; readonly exhausted: number | null; readonly openDraw: () => void; readonly openDiscard: () => void }) {
  const kind = useInputKind();
  const rows: Listed[] = [
    { glyph: "draw", title: "Draw pile", n: props.draw, line: "Cards still to draw. When it runs out, the discard pile is shuffled in.", ...(props.draw !== null && props.draw > 0 ? { go: { control: CONTROL.draw, label: "See them", run: props.openDraw } } : {}) },
    { glyph: "discard", title: "Discard pile", n: props.discard, line: "Cards the Work fired, and the rest of the hand at the end of the turn.", ...(props.discard !== null && props.discard > 0 ? { go: { control: CONTROL.discard, label: "See them", run: props.openDiscard } } : {}) },
    { glyph: "exhausted", title: "Out of the fight", n: props.exhausted, line: "Cards that stand on the course, and cards used up, until the fight ends." },
  ];
  const words: TipWords = { title: "Your piles", line: "", extra: { key: `piles-${props.draw}-${props.discard}-${props.exhausted}`, node: <ListedRows rows={rows} /> } };
  const tip = useTip(words, { acts: false });
  const n = (v: number | null) => (v === null ? "" : String(v));
  return (
    <div
      {...tip}
      data-piles=""
      role="img"
      aria-label={`Draw pile ${n(props.draw)}, discard pile ${n(props.discard)}, out of the fight ${n(props.exhausted)}`}
      // A mouse on a phone's box opens the draw pile, as the desk's pile does; a finger's tap lists the three.
      onClick={() => {
        if (kind !== "touch" && props.draw !== null && props.draw > 0) props.openDraw();
      }}
      className="display"
      style={{ ...at(props.r), display: "grid", gridTemplateRows: "1fr 1fr", alignItems: "center", justifyItems: "start", fontSize: 13, lineHeight: 1, borderRadius: 6, background: "color-mix(in srgb, var(--plate) 70%, transparent)", color: "var(--on-plate)", padding: "2px 4px", boxSizing: "border-box", zIndex: "var(--z-live)" }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
        <Glyph name="draw" size={16} />
        <span data-value-of={VALUE.draw}>{n(props.draw)}</span>
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
        <Glyph name="discard" size={16} />
        <span data-value-of={VALUE.discard}>{n(props.discard)}</span>
      </span>
    </div>
  );
}

/** A glyph's name as the game's glyph table names it. */
export const glyphTitle = (g: string): string => (glyphTable as Readonly<Record<string, { readonly title: string }>>)[g]?.title ?? g;

/**
 * A figure's column: a tap opens its words and every chip's on it, its forecast too (rule 1: nothing only by hover).
 * `rim`: the rim of the light's column, whose figures wait past it, has no figure of its own to arrive.
 */
export function PhoneColumn(props: { readonly figure: FigureId; readonly r: Rect; readonly words: TipWords; readonly rows: readonly Listed[]; readonly rim?: boolean; readonly page?: string | null }) {
  // A foe's column opens its page in the wiki from its words (things.tsx `foePage`).
  const tip = useTip(listedWords(props.words, props.rows), { acts: false, focusable: false, page: props.page ?? null });
  const arrived = useArrived(props.figure) || props.rim === true;
  if (!arrived) return null;
  return <span {...tip} {...listsAttrs(props.rows)} data-figure-tip={props.figure} data-column-of={props.figure} role="img" aria-label={props.words.title} style={{ ...at(props.r), zIndex: 1, ...arrivedStyle(arrived) }} />;
}

/**
 * Every chip on a figure as a column's list reads it: its move's chips, its statuses, the course's marks on it, and
 * last what the course as laid leaves of it (its after tag, whose own chip takes no press on a phone: verify-r1, a
 * foe's forecast was read by hover alone).
 */
export function chipsListed(intent: { readonly chips: readonly { readonly glyph: string; readonly n: number | null; readonly times: number; readonly tip: string }[] } | null, statuses: readonly { readonly glyph: string; readonly n: number; readonly tip: string }[], marks: readonly { readonly glyph: string; readonly n: number | null; readonly tip: { readonly title: string; readonly line: string } }[] = [], after: Listed | null = null): Listed[] {
  return [
    ...(intent?.chips ?? []).map((c): Listed => ({ glyph: c.glyph, title: glyphTitle(c.glyph), n: c.n === null ? null : c.times > 1 ? null : c.n, line: c.tip })),
    ...statuses.map((c): Listed => ({ glyph: c.glyph, title: glyphTitle(c.glyph), n: c.n, line: c.tip })),
    ...marks.map((m): Listed => ({ glyph: m.glyph, title: m.tip.title, n: m.n, line: m.tip.line })),
    ...(after === null ? [] : [after]),
  ];
}
