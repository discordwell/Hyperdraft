// His camera's picture (asked for so, 2026-12-23: "The screen is his camera's picture, and everything on it belongs to the
// camera or hangs on his cage. 1. NO STRIP ON TOP. The four corners of a viewfinder"): what stood in the strip on top
// stands in the picture's four corners. Top left the red REC light and the stop's name, under them who watches;
// top right the battery, which is his health, and his trophies under the signs beside it; bottom left the tape's counter with his money
// and the stack of tapes that is his deck; the way through the act runs along the lower edge.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DressItem, PlateModel, Rect } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { DressMark, OPENS_ONLY, VariantMark } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { gameAt } from "./acts.ts";
import { Battery } from "./battery.tsx";
import { Ghost } from "./cage.tsx";
import { useMoves } from "./door.tsx";
import type { Dress } from "./dress.tsx";
import { CAMERA_TIPS, CHAPTER_NARROW, placeOf } from "./dress.tsx";
import { KEY_FACE } from "./keys.ts";
import { ANGLE, HEAD, NOT_SAVING, ROW, SHADE, UNSAVED_PX, corners, countsEnd, headOf, lineRoom } from "./corners.ts";
import { BAR_GAP, BAR_ITEM, rightCorner } from "./phone/bar.tsx";
import type { phoneBar } from "./phone/bar.tsx";
import { CONTROL, VALUE } from "./shape.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import { VideoItem } from "./video-corner.tsx";

/** Words that stand on the picture itself: bright, with the ink line round them, so they read on a lamp and on the dark. */
const ON_PICTURE: CSSProperties = { color: PALETTE.paper, textShadow: `0 0 3px ${PALETTE.ink}, 0 0 3px ${PALETTE.ink}, 0 1px 5px ${PALETTE.ink}` };

/**
 * What makes the words at the top read on the brightest stage: the place's own dark (`ground`) over the picture from the
 * top edge down, whole behind the words and gone softly under them; thinner over the middle of a desk's, where no word stands (`gap`). Never
 * a strip with an edge (asked for so, 2026-12-23: "Every letter and number there needs 4.5 to 1 over the BRIGHTEST stage").
 */
export function Shade(props: { readonly ground: string; readonly w: number; readonly words: number; readonly gap: boolean }) {
  const h = props.words * SHADE.melts;
  const down = SHADE.down.map(([at, share]) => `color-mix(in srgb, ${props.ground} ${(100 * SHADE.most * share).toFixed(1)}%, transparent) ${(100 * at) / SHADE.melts}%`).join(", ");
  const across = !props.gap ? undefined : `linear-gradient(90deg, #000 27%, rgb(0 0 0 / ${SHADE.middle}) 42% 58%, #000 73%)`;
  return <div data-head-shade="" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.w, height: h, pointerEvents: "none", background: `linear-gradient(${down})`, maskImage: across, WebkitMaskImage: across }} />;
}

/** The four bright angles at the picture's corners. */
export function Angles(props: { readonly w: number; readonly h: number; readonly inset?: number; readonly arm?: number }) {
  const { w, h } = props;
  const i = props.inset ?? ANGLE.inset;
  const a = props.arm ?? ANGLE.arm;
  const corner = (x: number, y: number, dx: 1 | -1, dy: 1 | -1) => `M${x + dx * a} ${y}H${x}V${y + dy * a}`;
  const d = [corner(i, i, 1, 1), corner(w - i, i, -1, 1), corner(i, h - i, 1, -1), corner(w - i, h - i, -1, -1)].join("");
  return (
    <svg {...{ [ATTR.dress]: "item" }} aria-hidden="true" width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <path d={d} fill="none" style={{ stroke: PALETTE.ink }} strokeOpacity={0.6} strokeWidth={ANGLE.w + 2.5} />
      <path d={d} fill="none" style={{ stroke: PALETTE.paper }} strokeWidth={ANGLE.w} />
    </svg>
  );
}

/** The red light and its word: on while he fights, an empty ring between fights, and out as he falls. It never blinks but for this one (2026-12-24, asked for so): off and on again, once, as SCP-1471 falls (`off`; filming.tsx). */
export function Rec(props: { readonly on: boolean; readonly off?: boolean; readonly size?: number; /** False where the row has no room for the word. */ readonly word?: boolean }) {
  const s = props.size ?? 16;
  const words = props.on ? CAMERA_TIPS.on : CAMERA_TIPS.off, lit = props.on && props.off !== true;
  const tip = useTip(words, { focusable: false });
  return (
    <span {...tip} data-rec={lit ? "on" : "off"} role="img" aria-label={words.title} style={{ pointerEvents: "auto", height: "100%", display: "inline-flex", alignItems: "center", gap: 7, ...(props.on ? {} : { opacity: 0.75 }) }}>
      <span style={{ width: s, height: s, boxSizing: "border-box", borderRadius: "50%", ...(lit ? { background: PALETTE.greaseRed, border: `2px solid ${PALETTE.paper}` } : { border: `2.5px solid ${PALETTE.paper}` }) }} />
      {props.word !== false && <span style={{ fontWeight: 700, ...(props.off === true ? { opacity: 0.42 } : {}) }}>REC</span>}
    </span>
  );
}

/** What the counter said last, so that a page that comes with more on it rolls from there. */
let counted: number | null = null;
/** How long the drums roll, in ms at Normal. */
const ROLLS = 420;

/** How wide a digit stands, of its size. */
const DIGIT = 0.64;

/** His money on the tape's counter, whose digits roll as it changes: with the first coin, where coins are on their way to it. It is read and never pressed, so it has no frame. */
export function TapeCounter(props: { readonly gold: number; readonly tip: TipWords; readonly waits?: boolean; /** What a card held would leave him. */ readonly then?: number | undefined; readonly rect: Rect }) {
  const tip = useTip(props.tip);
  const { gold, rect, then } = props;
  const waits = props.waits === true;
  const moves = useMoves();
  const pace = speedFactor[useSnap().shell.settings.speed];
  const [shown, show] = useState(counted === null || !moves ? gold : counted);
  useEffect(() => {
    if (waits) return;
    counted = gold;
    show(gold);
  }, [gold, waits]);
  const digits = String(moves || waits ? shown : gold);
  // On a phone the coin gives its place to what the card would leave.
  const coin = then === undefined || rect.w > 100, wide = digits.length + (then === undefined ? 0 : String(then).length + 1.5);
  const h = rect.h - 8, px = Math.min(26, h, (rect.w - (coin ? 40 : 14)) / (wide * DIGIT)), em = px * DIGIT;
  return (
    <span {...tip} {...(waits ? { [ATTR.valueWaits]: "" } : {})} role="img" aria-label={`Prize money ${gold}`} className="display" style={{ ...at(rect), boxSizing: "border-box", display: "flex", alignItems: "center", gap: 7, padding: "0 4px", color: PALETTE.paper, filter: `drop-shadow(0 0 2px ${PALETTE.glass}) drop-shadow(0 0 3px ${PALETTE.glass})`, zIndex: "var(--z-live)" }}>
      {coin && <Glyph name="prize" size={24} />}
      <span style={{ position: "relative", width: digits.length * em, height: h, overflow: "hidden", fontSize: px, lineHeight: `${h}px`, fontWeight: 700, letterSpacing: 0 }}>
        {/* One number, its digits close together: with a line between them "20" was read as a 2 and a 0 (a first look, 2026-12-23). */}
        <span aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center" }}>
          {[...digits].map((d, i) => (
            <span key={digits.length - i} style={{ width: em, height: h, overflow: "hidden", textAlign: "center" }}>
              <span style={{ display: "block", transform: `translateY(${-h * Number(d)}px)`, transition: moves ? `transform ${ROLLS * pace}ms cubic-bezier(.3,0,.3,1)` : "none" }}>
                {[..."0123456789"].map((n) => (
                  <span key={n} style={{ display: "block", height: h }}>
                    {n}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
        {/* The number itself, for what reads the page and what flies to it. */}
        <span data-value-of={VALUE.prize} style={{ position: "absolute", inset: 0, textAlign: "center", color: "transparent" }}>
          {gold}
        </span>
      </span>
      {then !== undefined && (
        <span data-gold-then={String(then)} data-preview="" style={{ display: "inline-flex", marginLeft: -3 }}>
          <Ghost n={then} style={{ fontSize: Math.max(13, px * 0.7), lineHeight: 1.2 }} />
        </span>
      )}
    </span>
  );
}

/** Marks the deck's count, whatever it says now: what he gets flies to it (stop-moves.ts `deckCounted`). */
export const DECK_COUNT = "data-deck-count";
/** What his deck comes to with what is pointed at. */
type DeckThen = { readonly from: number; readonly to: string };

/** His deck: a stack of tapes, how many written on the label of the one on top. A press opens it. */
function Tapes(props: { /** The deck's sign on a phone; on a desk the corner has one (run-corner.tsx). */ readonly control: typeof CONTROL.deck | typeof CONTROL.tapes; /** The size of its count. */ readonly px?: number; /** How far over and under it a finger may press it too. */ readonly reach?: number; readonly count: string; /** While a card is pointed at: what is in it now, and what the count comes to with it (bag.tsx `useDeckSays`). */ readonly then?: DeckThen | undefined; readonly label: string; readonly tip: TipWords; readonly open: () => void; readonly rect: Rect }) {
  const tip = useTip(props.tip);
  const { rect } = props;
  const reach = props.reach ?? 0;
  const spine = (y: number, dx: number, ink: string) => (
    <g transform={`translate(${dx} ${y})`}>
      <rect x="1" y="1" width={rect.w - 10} height="13" style={{ fill: PALETTE.glass, stroke: PALETTE.paper }} strokeWidth="1.5" />
      <rect x="9" y="4" width={rect.w - 44} height="7" style={{ fill: ink }} />
    </g>
  );
  return (
    <button type="button" {...tip} {...OPENS_ONLY} data-control={props.control} aria-label={props.label} onClick={props.open} className="display" style={{ ...at({ ...rect, y: rect.y - reach, h: rect.h + 2 * reach }), padding: 0, minHeight: 0, minWidth: 0, border: "none", background: "transparent", color: PALETTE.paper, zIndex: "var(--z-live)" }}>
      {/* The front one is a key as every other (keys.ts): with a paper label it was not taken for a button (a first look, 2026-12-23). */}
      <svg aria-hidden="true" width={rect.w} height={rect.h} style={{ position: "absolute", left: 0, top: reach, overflow: "visible" }}>
        {spine(-6, 7, PALETTE.chalk)}
        {spine(-1, 2, PALETTE.door)}
        <rect x="1" y="6" width={rect.w - 2} height={rect.h - 7} style={{ fill: PALETTE.glass, stroke: PALETTE.paper }} strokeWidth="2" />
      </svg>
      <span {...{ [DECK_COUNT]: "" }} style={{ position: "absolute", left: 3, right: 3, top: reach + 10, height: rect.h - 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: props.px ?? 19, lineHeight: 1, letterSpacing: 0, fontWeight: 700 }}>
        {props.then === undefined ? (
          <>
            <Glyph name="deck" size={(props.px ?? 19) - 1} />
            <span data-value-of={VALUE.deck}>{props.count}</span>
          </>
        ) : (
          <span data-deck-then={props.then.to} style={{ whiteSpace: "nowrap" }}>
            {props.then.from} → {props.then.to}
          </span>
        )}
      </span>
    </button>
  );
}

/** The way through the act: the tape's running line along the picture's lower edge, from corner to corner. */
export function RouteLine(props: { readonly word: string; readonly parts: readonly number[]; readonly rect: Rect }) {
  const share = (x: number): number => Math.min(1, Math.max(0, x));
  // Of a run that is won every part is full, and he stands at the end of the last.
  const on = props.parts.findIndex((x) => x < 1), now = on < 0 ? props.parts.length - 1 : on;
  const tip = useTip(CAMERA_TIPS.route, { focusable: false });
  // The line is thin: a pointer finds it a little over it and under it too.
  const { y, h, ...across } = props.rect;
  return (
    <span {...tip} {...{ [ATTR.dress]: "progress" }} role="img" aria-label={props.word} style={{ ...at({ ...across, y: y - 5, h: h + 10 }), boxSizing: "border-box", padding: "5px 0", display: "flex", gap: 6, zIndex: "var(--z-live)", pointerEvents: "auto" }}>
      {props.parts.map((p, i) => (
        <span key={i} style={{ position: "relative", flex: 1, borderRadius: 3, background: `${PALETTE.paper}66` }}>
          <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${share(p) * 100}%`, borderRadius: 3, background: PALETTE.chalk }} />
          {i === now && <span style={{ position: "absolute", left: `calc(${share(p) * 100}% - 6px)`, top: -4, width: 13, height: 13, borderRadius: "50%", background: PALETTE.chalk, border: `2px solid ${PALETTE.paper}`, boxSizing: "border-box" }} />}
        </span>
      ))}
    </span>
  );
}

/** A key of the camera (keys.ts): a square one, as large as a finger. */
export const KEY: CSSProperties = { ...KEY_FACE, width: 44, height: 40, minHeight: 0, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700 };

/**
 * The lesson's sentence keeps clear of his health, which stands in the corner in a lesson too (asked for so, 2026-12-23:
 * "THE LESSON: his health stands there too"). The shell lays it across the picture's top; its last one has the picture alone.
 * On a phone it stands under the row: in the row it lay over his money, his deck, UNDO and the map.
 */
const inLesson = (left: number, right: number, down = 0): string =>
  `[data-region="guide"]:not([data-lesson-step="end"]) { box-sizing: border-box; padding: ${down}px ${right}px 0 ${left}px; }`;
const deskLesson = (w: number): string => {
  const room = lineRoom(w);
  return inLesson(room.left, room.right, room.under ? HEAD - 14 : 0);
};

/** Things side by side in the second row, which stand as wide as they are. */
const WHOLE: CSSProperties = { flex: "none", display: "flex", alignItems: "center", pointerEvents: "auto" };

/** How far down the bar reaches for the shell, which reads its foot. */
const BAR_ROOM = 64;

/** The run's deal by name, or its tuning's in a build that is being tuned; null for a plain run. */
function useDealName(tuning: string | null): string | null {
  const store = useStore();
  const plain = store.game.engine.variants.find((v) => v.name === tuning);
  return store.deal()?.name ?? (plain === undefined || plain.isDefault ? null : plain.title);
}

/** The corners of a page of the run, on a desk. */
export function Finder(props: {
  readonly o: Observation;
  readonly dress: Dress | null;
  readonly act: number | undefined;
  readonly size: { readonly w: number; readonly h: number };
  /** The red light: on while he fights. */
  readonly live: boolean;
  /** A film plays down to the picture's foot: his money, his deck and the way through the act are not under it. */
  readonly film?: boolean;
  /** His camera is off for a moment (filming.tsx): the light is out and the angles are gone. */
  readonly off?: boolean;
  readonly plate: PlateModel;
  readonly money: { readonly gold: number; readonly tip: TipWords; readonly waits?: boolean; readonly then?: number | undefined };
  readonly deck: { readonly count: string; readonly then?: DeckThen; readonly label: string; readonly tip: TipWords; readonly open: () => void };
  readonly held: ReactNode;
  readonly counts: ReactNode;
  /** Whether a list lies over the page down to his deck's sign: his money then stands beside that sign, and not over it on the list's last row (a player, 2026-12-28). */
  readonly listed?: boolean;
}) {
  const { o, size } = props;
  const act = props.act ?? o.run.act;
  const unsaved = useSnap().shell.saveError !== null;
  const place = corners(size), textPx = useTextPx();
  const bar = props.dress?.bar(o);
  const where = placeOf(act, gameAt(o));
  const variant = o.run.tuning?.name ?? null;
  const head = headOf(size.w, { chapter: size.w > CHAPTER_NARROW ? `Act ${act}: ${where}` : where, items: bar?.items ?? [], video: "video" in o, deal: useDealName(variant), unsaved }, props.live ? 5 : 6, textPx);
  return (
    <div data-region="run-bar" style={{ position: "absolute", left: 0, top: 0, width: size.w, height: BAR_ROOM, pointerEvents: "none" }}>
      <style>{deskLesson(size.w)}</style>
      {props.off !== true && <Angles w={size.w} h={size.h} />}
      <div className="display" style={{ position: "absolute", left: 24, top: 18, display: "flex", alignItems: "center", gap: 14, fontSize: "var(--fs-lg)", lineHeight: "30px", zIndex: "var(--z-live)", ...ON_PICTURE }}>
        <Rec on={props.live} off={props.off === true} />
        {props.dress?.middle?.(o, act)}
        <span style={{ display: "contents", pointerEvents: "auto" }}>
          <VariantMark name={variant} named={head.dealNamed} />
        </span>
      </div>
      <span data-battery="" style={{ pointerEvents: "auto" }}>
        <Battery plate={props.plate} rect={place.battery} />
      </span>
      {/* One row, in which nothing lies over another: the trophies take what the rest leaves, each as wide as it stands (fight.tsx
          `trophyRoom`). Regression (2026-12-25): the counts had no box of their own there, and with fifty trophies the cells' sign lay on the bell's number. */}
      <div className="display" style={{ position: "absolute", left: ROW.edge, right: countsEnd(size, head.to, textPx), top: 57, height: 24, display: "flex", alignItems: "center", gap: ROW.gap, fontSize: "var(--fs-md)", zIndex: "var(--z-live)", ...ON_PICTURE }}>
        <div style={{ ...WHOLE, position: "relative", top: -1, gap: 16 }}>
          <VideoItem o={o} />
          {(bar?.items ?? []).map((it, i) => (
            <DressMark key={i} item={it} />
          ))}
          {unsaved && <span style={{ ...HOLDS, fontSize: UNSAVED_PX, whiteSpace: "nowrap" }}>{NOT_SAVING}</span>}
        </div>
        <span aria-hidden="true" style={{ flex: "1 1 0" }} />
        <div style={{ ...WHOLE, gap: ROW.gap }}>{props.counts}</div>
        {props.held}
      </div>
      {props.film !== true && (
        <span style={{ pointerEvents: "auto" }}>
          <TapeCounter {...props.money} rect={props.listed === true ? { ...place.money, x: place.deck.x + place.deck.w + 8, y: place.deck.y + (place.deck.h - place.money.h) / 2 } : place.money} />
          <Tapes {...props.deck} control={CONTROL.tapes} rect={place.deck} />
        </span>
      )}
      {props.film !== true && bar?.progress !== undefined && <RouteLine word={bar.progress.word} parts={bar.progress.parts} rect={place.route} />}
    </div>
  );
}

/**
 * The corners on a phone held sideways, where a page fills the glass to its foot: all of it along the top edge, with no
 * strip behind it, so the money and the deck stand at one place on every page here too. phone/bar.tsx `phoneBar` says
 * where each stands and what gives way.
 */
export function PhoneFinder(props: {
  readonly size: { readonly w: number; readonly h: number };
  readonly bar: ReturnType<typeof phoneBar>;
  readonly live: boolean;
  /** As on a desk. */
  readonly off?: boolean;
  /** Who watches, and the likes and the subscribed where they have room. */
  readonly channel: readonly DressItem[];
  readonly plate: PlateModel;
  readonly money: { readonly gold: number; readonly tip: TipWords; readonly waits?: boolean; readonly then?: number | undefined };
  readonly deck: { readonly count: string; readonly then?: DeckThen; readonly label: string; readonly tip: TipWords; readonly open: () => void };
  /** What the run holds now, after the deck. */
  readonly held: ReactNode;
  /** The run's deal or tuning by name, or null for a plain run. */
  readonly variant: string | null;
  /** UNDO in a fight; between fights, and on a page a card opens, the corner has it (run-corner.tsx). */
  readonly undo?: ReactNode;
  /** His cells, between fights. */
  readonly cells?: ReactNode;
}) {
  const { size } = props;
  const folds = new Set(props.bar.folds);
  const rect = (name: string): Rect => props.bar.parts.find((p) => p.name === name)!.r;
  /** A drawn thing `h` high in the middle of its place, which is a finger high. */
  const drawn = (r: Rect, h: number): Rect => ({ ...r, y: (r.h - h) / 2, h });
  const right = rightCorner(size.w);
  const deck = rect("deck"), cells = props.bar.parts.find((p) => p.name === "cells");
  const unsaved = useSnap().shell.saveError !== null && !folds.has("unsaved");
  const spot = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: 0, width: r.w, height: r.h, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "auto", color: PALETTE.paper });
  return (
    <div data-region="run-bar" className="display" style={{ position: "absolute", left: 0, top: 0, width: size.w, height: PHONE.bar, pointerEvents: "none", fontSize: 14, zIndex: "var(--z-live)" }}>
      {/* The phone's own rules of the bar are for a row right under it (phone/parts.tsx `PHONE_CSS`). */}
      <span style={{ display: "contents" }}>
        <style>{inLesson(6, 6, PHONE.bar)}</style>
        {props.off !== true && <Angles w={size.w} h={size.h} inset={3} arm={10} />}
        <div style={{ ...spot(rect("rec")), justifyContent: "flex-start", pointerEvents: "none", ...ON_PICTURE }}>
          <Rec on={props.live} off={props.off === true} size={12} word={!folds.has("rec")} />
        </div>
        <span style={{ pointerEvents: "auto" }}>
          <TapeCounter {...props.money} rect={drawn(rect("prize"), 34)} />
          <Tapes {...props.deck} control={CONTROL.deck} rect={drawn(deck, 34)} reach={7} px={16} />
        </span>
        <div style={{ position: "absolute", left: deck.x + deck.w + BAR_GAP, top: 0, height: PHONE.bar, display: "flex", alignItems: "center", gap: BAR_GAP, pointerEvents: "auto", ...ON_PICTURE }}>
          {props.held}
          {props.channel.map((x, i) => (
            <DressMark key={i} item={x} />
          ))}
          {!folds.has("variant") && <VariantMark name={props.variant} named={false} />}
          {unsaved && <span style={{ width: BAR_ITEM.unsaved, ...HOLDS, fontSize: 11, lineHeight: "13px" }}>{NOT_SAVING}</span>}
        </div>
        {props.undo !== undefined && <div style={{ ...spot(right.undo), justifyContent: "flex-end" }}>{props.undo}</div>}
        {cells !== undefined && <div style={{ ...spot(cells.r), justifyContent: "flex-end" }}>{props.cells}</div>}
        <span data-battery="" style={{ pointerEvents: "auto" }}>
          <Battery plate={props.plate} rect={drawn(right.health, 44)} u={PHONE.u} />
        </span>
      </span>
    </div>
  );
}
