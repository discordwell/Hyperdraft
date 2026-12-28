// The fight's hand and figures on a phone (the YARD kit, delve stage 2, 2026-12-19). A card in the hand is a
// tab as wide as the blocks it takes, with its name, its main sign and number, and its tier as its frame's ink: a tap picks it up and its words stand
// over Wren (phone/small.tsx), the stage in sight, and a tap on a block then lays it; a drag from the tab lays it too; a
// hold opens its sheet (its face, its words and the card a level higher, phone/sheet.tsx). A tap on a
// figure's column (its move, its figure, its plate) lists who it is and every chip on it, by name, with its words.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { PAN_X } from "../../../../packages/shell/src/theme/touch.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { TipExtra, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_PRESS_MS, TIP_SLOP, tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useFlying } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { titleOf } from "../../../../packages/shell/src/ui/card/name.ts";
import { CardOf } from "../../../../packages/shell/src/ui/card/page.tsx";
import { arrivedStyle, useArrived } from "../../../../packages/shell/src/ui/presence.ts";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import { cancelDrags, designRect, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { holdPress } from "../../../../packages/shell/src/ui/hold.ts";
import { glyphs as glyphTable } from "../glyphs.tsx";
import { ZONE } from "../shape.tsx";
import { MORE_COMES } from "../found.tsx";
import { Pluses, useStillsAhead } from "../card.tsx";
import { useDragged } from "../course.tsx";
import { useMoves } from "../refused.tsx";
import { LIP } from "../frame/room.ts";
import { INK, cardFrame } from "../skin.tsx";
import { HANGS, firstEms } from "../type.ts";
import type { LeftChip } from "../left.tsx";
import { LeftChips, LitRing, litDelay } from "../left.tsx";
import { MossTag } from "../lifts.tsx";
import type { Faced } from "../table.tsx";
import type { PhoneFightLayout } from "./fight.tsx";
import type { HandLies } from "../pocket.tsx";
import { Pocket } from "../pocket.tsx";
import { TAB_PAD_Y, phoneHandPlaces, readFace } from "./fight.tsx";
import { TAP, lineH } from "./rect.tsx";
import { useTextFactor } from "../../../../packages/shell/src/ui/text-px.ts";
import { PICKED_TOP, SMALL, SmallCard, pickedAt } from "./small.tsx";
import { useSaid } from "./words.tsx";

/** A hand card as the fight draws it. */
export type HandItem = { readonly uid: number; readonly tier: number; readonly width: number; readonly faced: Faced; readonly chips: readonly LeftChip[]; /** How many levels more a free place would have it at (hand-lifts.tsx). */ readonly raised?: number | undefined; readonly order: number | null; readonly firing: boolean; readonly more?: boolean; /** Whether it is of use as the row stands (table.tsx `playsNow`); else it lies pale. */ readonly can: boolean; /** Where in the hand it lies with none held (../hand.tsx `HandItem`). */ readonly rests: number };

/** What a tab's drag carries: the small card, standing over the finger so the finger hides none of it. */
const TAB_GHOST = { w: SMALL.held, h: 80 } as const;

const FIRST_NUMBER = 1.3;
/** The green under a number the row would raise, as on a card's own face. */
const RAISED_FIRST: CSSProperties = { background: INK.moss, borderRadius: 3, boxShadow: `0 0 0 1px ${INK.moss}` };
/** How far over the inside of a tab's edge its lowest letter ends: the stone it stands in (hand.tsx `HandFeet`) covers 2.5 px of that on most phones. */
const OVER_STONE = 4;
/**
 * How large the first thing a card does stands on a tab with `room` px across and `high` left under its name, and how far
 * over the tab's edge its line ends: clear of the stone before it. Its number is 1.3 times its letters, and so is the room its line has under them: a word
 * alone stands as much higher. Regression (2026-12-24): the foot of the g of a Lampstone's "Light" lay on the edge, and
 * then, over it, on the stone.
 */
function firstStands(first: string, room: number, high: number): { readonly px: number; readonly foot: number } {
  const px = Math.min(high * 0.9, room / firstEms(first, FIRST_NUMBER)), held = HANGS.held * (/\d/.test(first) ? FIRST_NUMBER : 1);
  return { px, foot: OVER_STONE + (HANGS.most - held) * px };
}

/**
 * A hand card's tab: a tap picks it up, a drag lays it, and a finger held on it opens its sheet, whole face and all, before
 * it lifts (as asked, 2026-12-23: "A held card must show its whole face while the finger is still down").
 */
function Tab(props: { /** It lies in the pocket, whose front comes up over its foot. */ readonly kept: boolean; readonly held: boolean; readonly onPress: (e: PointerEvent<HTMLDivElement>) => void; readonly onHold: () => void; readonly item: HandItem; readonly r: Rect; readonly px: number; readonly lh: number; readonly first: number; readonly pad: number; readonly aimed: boolean; readonly says: Says | null; readonly pan: boolean; readonly onDown: ((e: PointerEvent<HTMLDivElement>, ghost: Rect) => void) | undefined; readonly onPick: () => void }) {
  const tip = useSaid(props.item.faced.said, { acts: true });
  const unheld = useRef(() => {});
  useEffect(() => () => unheld.current(), []);
  const { item, r } = props;
  const moves = useMoves(), flying = useFlying(item.uid);
  // One that works from the hand is lit, though no block takes it.
  const pale = !item.can && item.order === null;
  // What it does first, under its name.
  const first = item.faced.face.first ?? "", stands = firstStands(first, r.w - 2 * props.pad - 4, props.first);
  const style: CSSProperties = {
    ...at(r),
    boxSizing: "border-box",
    padding: `${TAB_PAD_Y}px ${props.pad}px`,
    borderRadius: 6,
    border: "2px solid var(--card-frame)",
    background: props.aimed ? "var(--focus)" : "var(--card)",
    color: props.aimed ? "var(--on-focus, var(--on-card))" : "var(--on-card)",
    opacity: pale ? 0.62 : 1,
    zIndex: 1,
    transform: ((up) => (up === 0 ? undefined : `translateY(${-up}px)`))((props.kept ? TAB_KEPT : 0) + (props.aimed ? 6 : item.order === null ? 0 : 3)),
    // The place of the one in the air is where it will lie at once, so that it flies there.
    transition: props.held ? "none" : `left var(--t-fast) ease-out, transform var(--t-fast) ${litDelay(item.order ?? 0)}`,
    // A card a finger can drag takes no pan of the browser's, in a row that scrolls too: its drag slides the row (the
    // shell's ui/drag.ts `handRow`).
    touchAction: props.pan && props.onDown === undefined ? PAN_X : "none",
    display: "flex",
    alignItems: first === "" ? "center" : "flex-start",
    pointerEvents: "auto",
    ...cardFrame(item.tier),
    ...(item.more === true && moves ? { animation: MORE_COMES } : {}),
    // Its place is empty till it has flown there.
    ...(flying ? { visibility: "hidden" } : {}),
  };
  return (
    <div
      {...tip}
      {...(props.says === null ? {} : saysAttrs(props.says))}
      role="button"
      aria-label={titleOf(item.faced.face)}
      aria-pressed={props.aimed}
      data-hand-card={item.uid}
      data-card-uid={item.uid}
      data-card-zone={ZONE.hand}
      data-tab=""
      data-flying={flying ? "" : undefined}
      data-pale={pale ? "" : undefined}
      data-tier={item.faced.face.tier}
      // With words open, a press on it closes them and is its own press too. Regression (a fight by finger, 2026-12-23): once
      // a card had been read, eight drags of another did nothing.
      data-tip-through=""
      {...(item.more === true ? { "data-hand-more": "" } : {})}
      onPointerDown={(e) => {
        unheld.current();
        if (e.pointerType === "mouse") tip.onPointerDown?.(e);
        else {
          props.onPress(e);
          unheld.current = holdPress(window, e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, () => {
            // A finger that stands reads: a card its shake had lifted is down again, and its release picks nothing up.
            if (drags.get() !== null) cancelDrags();
            swallowReleaseClick();
            tips.clear();
            props.onHold();
          });
        }
        if (props.onDown === undefined) return;
        const t = designRect(e.currentTarget);
        props.onDown(e, { x: t.x + t.w / 2 - TAB_GHOST.w / 2, y: t.y - TAB_GHOST.h - 8, w: TAB_GHOST.w, h: TAB_GHOST.h });
      }}
      onClick={props.onPick}
      style={style}
    >
      <span className="display" data-tab-name="" style={{ fontSize: props.px, lineHeight: `${props.lh}px`, whiteSpace: "nowrap" }}>
        {item.faced.face.title}
        <Pluses of={item.faced.face} />
      </span>
      {first !== "" && (
        <span data-tab-first="" aria-hidden="true" style={{ position: "absolute", left: props.pad, bottom: stands.foot, fontFamily: "var(--font-display)", letterSpacing: "-0.01em", fontSize: stands.px, lineHeight: 1, whiteSpace: "nowrap" }}>
          {first.split(/([+×]?\d+)/).map((part, i) => (i % 2 === 0 ? part : <span key={i} style={{ fontSize: `${FIRST_NUMBER}em`, letterSpacing: "-0.03em", ...(item.raised === undefined || item.faced.face.was?.first === first ? {} : RAISED_FIRST) }}>{part}</span>))}
        </span>
      )}
      {(item.chips.length > 0 || item.raised !== undefined) && (
        // Over its top edge at the right, clear of its name and its words, and a press on them is one on the card, whose sheet has their words.
        // Regression (a player on a phone, 2026-12-28): a press on the green sign of a Ring Wall went through it, and the sheet of the sleeper behind it opened.
        <span data-tab-signs="" style={{ position: "absolute", right: 0, bottom: `calc(100% - ${CHIPS_OVER - 11}px)`, display: "flex", gap: 2, pointerEvents: "auto" }}>
          {item.raised !== undefined && <MossTag says={`+${item.raised}`} phone attrs={{ "data-would-gain": item.raised }} />}
          <LeftChips chips={item.chips} u={0.6} />
        </span>
      )}
      <CardOf face={item.faced.face} />
      {item.order !== null && <LitRing order={item.order} radius={6} inside />}
    </div>
  );
}

/** Over the first fight's guide, whose ring round the first block was drawn across the words of the card held there (the shell's wiki/Tutorial.tsx `Ring`, at flight and 5; 2026-12-23). */
const OVER_GUIDE = "calc(var(--z-flight) + 6)";

/**
 * The card picked up, or the one a finger is on, as it stands over Wren (small.tsx `pickedAt`). It takes no press: what
 * is under it does what the rest of the stage does. Its foot is held, so it grows upward.
 */
function PickedCard(props: { readonly l: PhoneFightLayout; readonly item: HandItem; readonly foes: number }) {
  const { face } = props.item.faced, r = pickedAt(props.l, face, props.foes, useTextFactor());
  return (
    <div data-picked-card={props.item.uid} style={{ position: "absolute", left: r.x, top: PICKED_TOP, width: r.w, height: r.y + r.h - PICKED_TOP, display: "flex", flexDirection: "column", justifyContent: "safe end", zIndex: OVER_GUIDE, pointerEvents: "none" }}>
      <SmallCard face={face} w={r.w} low={r.low} by={r.by} style={cardFrame(props.item.tier)} />
    </div>
  );
}

/** How far a tab stands out of the pocket: all that its front covers of it. */
const TAB_KEPT = 6;
/** The room over the hand's tabs that what rides on their top edge takes. */
const CHIPS_OVER = 14;

/** How many cards of a hand that scrolls are not whole in sight past its left end and past its right, `x` px along it. */
export const beyond = (slots: readonly Pick<Rect, "x" | "w">[], x: number, w: number): { readonly left: number; readonly right: number } => ({ left: slots.filter((r) => r.x < x - 2).length, right: slots.filter((r) => r.x + r.w > x + w + 2).length });

/** How tall the sign at an end of the hand is: it lies on the stone the cards stand in, over no word of theirs. */
const END_H = 15;
/**
 * At an end of a hand too long for its row, how many cards lie past it. Regression (a player on a phone, 2026-12-28): of twelve cards the last was
 * cut off at the edge, once the row had moved the first as well, and nothing said that there was more of the hand there.
 */
function HandEnd(props: { readonly l: PhoneFightLayout; readonly n: number; readonly side: "left" | "right" }) {
  const { x, y, w, h } = props.l.hand, right = props.side === "right";
  if (props.n === 0) return null;
  const way = <svg width={8} height={10} viewBox="0 0 8 10" aria-hidden="true" style={{ flex: "none" }}><path d={right ? "M2 1l4 4-4 4" : "M6 1l-4 4 4 4"} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.4 }} /></svg>;
  return (
    <span data-hand-beyond={props.side} className="display" role="img" aria-label={`${props.n} more ${props.n === 1 ? "card" : "cards"} to the ${props.side}`} style={{ position: "absolute", top: y + h + LIP.phone - END_H, ...(right ? { left: x + w, transform: "translateX(-100%)" } : { left: x }), height: END_H, boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: 3, padding: "0 5px", background: INK.text, color: INK.paper, border: `1.5px solid ${INK.coal}`, borderRadius: 3, fontSize: 13, lineHeight: 1, zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
      {right ? <>{props.n}{way}</> : <>{way}{props.n}</>}
    </span>
  );
}

/**
 * The hand's row of tabs in `l.hand`; a row too long for its room scrolls along. `reads`: a card's sheet is open. `foes`:
 * how far left the foes reach. `onHold`: a finger held on a card. `onLift`: a card of the hand or the course is in the air.
 */
export function PhoneHand(props: { readonly l: PhoneFightLayout; readonly hand: readonly HandItem[]; /** How many of them lie in the pocket, and how many it holds. */ readonly lies: Pick<HandLies, "kept" | "holds">; readonly aim: number | null; readonly reads: boolean; readonly foes: number; readonly says: (uid: number) => Says | null; readonly onDown: ((uid: number) => (e: PointerEvent<HTMLDivElement>, ghost: Rect) => void) | undefined; readonly onPick: (uid: number) => void; readonly onHold: (uid: number) => void; readonly onLift: () => void }) {
  const { kept, holds } = props.lies, tabs = phoneHandPlaces(props.l, props.hand.map((h) => titleOf(h.faced.face)), props.hand.map((h) => h.width), holds === 0 ? null : kept, useTextFactor());
  // How far along the row has gone, for what lies past its ends.
  const row = useRef<HTMLDivElement>(null), [along, setAlong] = useState(0);
  useEffect(() => {
    const el = row.current;
    if (el === null) return;
    const on = () => setAlong(el.scrollLeft);
    on();
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, [tabs.scrolls, tabs.span]);
  const past = tabs.scrolls ? beyond(tabs.slots, along, props.l.hand.w) : { left: 0, right: 0 };
  // The card a finger is on says its words from the press on, where they stand once it is picked up, until it lifts or goes on.
  const [pressed, setPressed] = useState<{ readonly uid: number; readonly x: number; readonly y: number } | null>(null);
  const sheet = readFace(props.l.phone.sheet), dragged = useDragged();
  useStillsAhead(props.hand.map((h) => h.faced.face.id ?? "").filter((id) => id !== ""), sheet.w - 10, Math.round(sheet.h * 0.42));
  useEffect(() => {
    if (pressed === null) return;
    const up = () => setPressed(null), done = { capture: true } as const;
    const move = (e: globalThis.PointerEvent) => Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > TIP_SLOP && up();
    window.addEventListener("pointermove", move, done);
    for (const over of ["pointerup", "pointercancel"] as const) window.addEventListener(over, up, done);
    return () => {
      window.removeEventListener("pointermove", move, done);
      for (const over of ["pointerup", "pointercancel"] as const) window.removeEventListener(over, up, done);
    };
  }, [pressed]);
  const lift = useRef(props.onLift);
  lift.current = props.onLift;
  useEffect(() => void (dragged !== null && lift.current()), [dragged]);
  const up = props.reads || dragged !== null ? undefined : props.hand.find((h) => h.uid === (pressed?.uid ?? props.aim));
  return (
    <>
    {up !== undefined && <PickedCard l={props.l} item={up} foes={props.foes} />}
    {/* Each tab stands in the hand itself, with nothing round them all: the shell takes the outermost box that holds one card
        alone for that card's place (ui/hand/moves.ts `placesOf`). Regression (the way into Act 2 filmed on a phone,
        2026-12-24): with one card in the hand that was the whole row, and it came up three times its size as the next was dealt. */}
    <div ref={row} data-zone={ZONE.hand} style={{ ...at({ ...props.l.hand, y: props.l.hand.y - CHIPS_OVER, h: props.l.hand.h + CHIPS_OVER + LIP.phone }), pointerEvents: "none", ...(tabs.scrolls ? { overflowX: "auto", overflowY: "hidden" } : {}), zIndex: "var(--z-live)" }}>
      {tabs.pocket !== null && <Pocket r={{ ...tabs.pocket, y: tabs.pocket.y + CHIPS_OVER }} lies={props.lies} phone foot={LIP.phone} z={{ behind: 0, front: 2 }} />}
      {props.hand.map((h, i) => ({ h, i })).sort((a, b) => a.h.rests - b.h.rests).map(({ h, i }) => {
        const r = tabs.slots[i]!;
        return <Tab key={h.uid} kept={i < kept} held={dragged === h.uid} onPress={(e) => setPressed({ uid: h.uid, x: e.clientX, y: e.clientY })} onHold={() => props.onHold(h.uid)} item={h} r={{ ...r, y: r.y + CHIPS_OVER }} px={tabs.px} lh={tabs.lh} first={tabs.first} pad={tabs.pad} aimed={props.aim === h.uid || h.firing} says={props.says(h.uid)} pan={tabs.scrolls} onDown={props.onDown?.(h.uid)} onPick={() => props.onPick(h.uid)} />;
      })}
    </div>
    <HandEnd l={props.l} n={past.left} side="left" />
    <HandEnd l={props.l} n={past.right} side="right" />
    </>
  );
}

/**
 * A row of a popout's list: a glyph (or `lead`, a mark drawn as words, as a forecast's arrow; or `pic`, the thing's own
 * picture as it stands on the page), a title and its words.
 */
export type Listed = { readonly glyph: string; readonly lead?: string; readonly pic?: ReactNode; readonly title: string; readonly line: string; readonly n?: number | null; /** What stands under its words: the moves of one on his way. */ readonly under?: TipExtra | undefined; readonly go?: { readonly control: string; readonly label: string; readonly run: () => void } };

/** What a list's rows say, as one key: an open popout redraws its list when it changes. */
export const listedKey = (rows: readonly Listed[]): string => rows.map((x) => `${x.glyph}${x.lead ?? ""}:${x.title}:${x.n ?? ""}:${x.line}${x.under?.key ?? ""}`).join("|");

/**
 * A tap target's words with its list under them (a figure's column, a block, the things beside the course, the rim):
 * the words as they are where nothing is listed. What the words have under them already (a foe's row of moves) stays over it.
 */
export function listedWords(words: TipWords, rows: readonly Listed[]): TipWords {
  if (rows.length === 0) return words;
  const over = words.extra, list = <ListedRows rows={rows} />;
  return { ...words, extra: over === undefined ? { key: listedKey(rows), node: list } : { ...over, key: `${over.key}|${listedKey(rows)}`, node: <div style={{ display: "grid", gap: 8 }}>{over.node}{list}</div> } };
}

/** The titles a target lists, on the target, for the harness and the tests: what a tap there names. */
export const listsAttrs = (rows: readonly Listed[]): Readonly<Record<string, string>> => (rows.length === 0 ? {} : { "data-lists": rows.map((x) => x.title).join(" | ") });

/** A row's name with its number, said once: a mark's own title may have it ("Snaps back 6"; a player by hand, 2026-12-27: "4 bluesilver ore 4"). */
const rowName = (x: Listed): string => (x.n === undefined || x.n === null || x.title.split(/\D+/).includes(`${x.n}`) ? x.title : `${x.title} ${x.n}`);

/**
 * The rows a popout lists, each a glyph, its name and its words with their terms marked; a row that opens something
 * holds its button. Regression (2026-12-21): the words were plain text, so a held foe, block or pile named Guard, a
 * cairn or the front foe with no way on to what they are (the owner's ask for keywords: every one opens its words).
 */
export function ListedRows(props: { readonly rows: readonly Listed[] }): ReactNode {
  return (
    <ul data-listed="" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {props.rows.map((x, i) => (
        <li key={`${x.glyph}-${i}`} style={{ display: "grid", gridTemplateColumns: `${x.pic === undefined ? 22 : 28}px 1fr`, gap: 6, alignItems: "start", fontSize: "calc(var(--fs-sm) * 13 / 14)", lineHeight: 1.3 }}>
          {x.pic !== undefined ? (
            <span aria-hidden="true" style={{ display: "grid", justifyContent: "center" }}>{x.pic}</span>
          ) : x.lead === undefined ? (
            <Glyph name={x.glyph} size={20} />
          ) : (
            <span aria-hidden="true" className="display" style={{ fontSize: 16, lineHeight: "20px", textAlign: "center" }}>
              {x.lead}
            </span>
          )}
          <span>
            <b>{rowName(x)}</b>
            {x.line === "" ? null : <> <Words text={x.line} /></>}
            {x.under !== undefined && <span style={{ display: "block", marginTop: 4 }}>{x.under.node}</span>}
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
export function chipsListed(intent: { readonly chips: readonly { readonly glyph: string; readonly n: number | null; readonly times: number; readonly tip: string }[] } | null, statuses: readonly { readonly glyph: string; readonly title?: string; readonly n: number; readonly tip: string }[], marks: readonly { readonly glyph: string; readonly n: number | null; readonly tip: { readonly title: string; readonly line: string } }[] = [], after: Listed | null = null): Listed[] {
  return [
    ...(intent?.chips ?? []).map((c): Listed => ({ glyph: c.glyph, title: glyphTitle(c.glyph), n: c.n === null ? null : c.times > 1 ? null : c.n, line: c.tip })),
    ...statuses.map((c): Listed => ({ glyph: c.glyph, title: c.title ?? glyphTitle(c.glyph), n: c.n, line: c.tip })),
    ...marks.map((m): Listed => ({ glyph: m.glyph, title: m.tip.title, n: m.n, line: m.tip.line })),
    ...(after === null ? [] : [after]),
  ];
}
