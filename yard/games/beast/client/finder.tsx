// His camera's picture (look.ts: being tried, off for everybody; asked for so, 2026-12-23): what stood in the strip on top
// stands in the four corners of its viewfinder. Top left the red REC light and the stop's name, under them who watches;
// top right the battery, which is his health, with his trophies under it; bottom left the tape's counter with his money
// and the stack of tapes that is his deck; the way through the act runs along the lower edge.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { DressItem, PlateModel, Rect } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { DressMark, OPENS_ONLY, RulesButton, SettingsButton, VariantMark } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { gameAt } from "./acts.ts";
import type { Dress } from "./dress.tsx";
import { placeOf } from "./dress.tsx";
import { Battery } from "./battery.tsx";
import { useMoves } from "./door.tsx";
import { ANGLE, SHADE, corners, phoneCorners } from "./look.ts";
import { ART, CONTROL, VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

/** Words that stand on the picture itself: bright, with the ink line round them, so they read on a lamp and on the dark. */
const ON_PICTURE: CSSProperties = { color: PALETTE.paper, textShadow: `0 0 3px ${PALETTE.ink}, 0 0 3px ${PALETTE.ink}, 0 1px 5px ${PALETTE.ink}` };
/** The same round a drawn sign. */
const OUTLINED = `drop-shadow(0 0 1.5px ${PALETTE.ink}) drop-shadow(0 0 1.5px ${PALETTE.ink})`;

/**
 * What makes the words at the top read on the brightest stage: the place's own dark (`ground`) over the picture from the
 * top edge down, whole behind the words and gone softly under them; thinner over the middle, where no word stands. Never
 * a strip with an edge (asked for so, 2026-12-23: "Every letter and number there needs 4.5 to 1 over the BRIGHTEST stage").
 */
export function Shade(props: { readonly ground: string; readonly w: number; readonly words: number }) {
  const h = props.words * SHADE.melts;
  const down = SHADE.down.map(([at, share]) => `color-mix(in srgb, ${props.ground} ${(100 * SHADE.most * share).toFixed(1)}%, transparent) ${(100 * at) / SHADE.melts}%`).join(", ");
  const across = `linear-gradient(90deg, #000 27%, rgb(0 0 0 / ${SHADE.middle}) 42% 58%, #000 73%)`;
  return <div data-shade="" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.w, height: h, pointerEvents: "none", background: `linear-gradient(${down})`, maskImage: across, WebkitMaskImage: across }} />;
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

/** The red light and its word: on while he fights, an empty ring between fights, and out as he falls. It never blinks. */
export function Rec(props: { readonly on: boolean; readonly size?: number }) {
  const s = props.size ?? 16;
  return (
    <span data-rec={props.on ? "on" : "off"} aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: 7, ...(props.on ? {} : { opacity: 0.75 }) }}>
      <span style={{ width: s, height: s, boxSizing: "border-box", borderRadius: "50%", ...(props.on ? { background: PALETTE.greaseRed, border: `2px solid ${PALETTE.paper}` } : { border: `2.5px solid ${PALETTE.paper}` }) }} />
      <span style={{ fontWeight: 700 }}>REC</span>
    </span>
  );
}

/** What the counter said last, so that a page that comes with more on it rolls from there. */
let counted: number | null = null;
/** How long the drums roll, in ms at Normal. */
const ROLLS = 420;

/** His money on the drums of the tape's counter, which roll as it changes: with the first coin, where coins are on their way to it. */
export function TapeCounter(props: { readonly gold: number; readonly tip: TipWords; readonly waits?: boolean; readonly rect: Rect }) {
  const tip = useTip(props.tip);
  const { gold, rect } = props;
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
  const drums = Math.max(3, digits.length), w = Math.min(24, (rect.w - 44) / drums), h = rect.h - 12;
  const px = Math.min(24, w * 1.15), em = Math.min(w, px * 0.64);
  return (
    <span {...tip} {...(waits ? { [ATTR.valueWaits]: "" } : {})} role="img" aria-label={`Prize money ${gold}`} className="display" style={{ ...at(rect), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 5px 0 9px", borderRadius: 8, background: PALETTE.deep, border: `2px solid ${PALETTE.paper}`, color: PALETTE.highlight, zIndex: "var(--z-live)" }}>
      <Glyph name="prize" size={24} />
      <span style={{ position: "relative", width: drums * w, height: h, overflow: "hidden", borderRadius: 3, background: `linear-gradient(${PALETTE.steel}, ${PALETTE.paper} 28%, ${PALETTE.paper} 72%, ${PALETTE.steel})`, color: PALETTE.ink, fontSize: px, lineHeight: `${h}px`, fontWeight: 700, letterSpacing: 0 }}>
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
    </span>
  );
}

/** His deck: a stack of tapes, how many written on the label of the one on top. A press opens it. */
export function Tapes(props: { /** The size of its count. */ readonly px?: number; readonly count: string; readonly label: string; readonly tip: TipWords; readonly open: () => void; readonly rect: Rect }) {
  const tip = useTip(props.tip);
  const { rect } = props;
  const spine = (y: number, dx: number, ink: string) => (
    <g transform={`translate(${dx} ${y})`}>
      <rect x="1" y="1" width={rect.w - 10} height="13" rx="2.5" style={{ fill: PALETTE.ink, stroke: PALETTE.paper }} strokeWidth="1.5" />
      <rect x="9" y="4" width={rect.w - 44} height="7" rx="1" style={{ fill: ink }} />
    </g>
  );
  return (
    <button type="button" {...tip} {...OPENS_ONLY} data-control={CONTROL.deck} aria-label={props.label} onClick={props.open} className="display" style={{ ...at(rect), padding: 0, minHeight: 0, minWidth: 0, border: "none", background: "transparent", color: PALETTE.paper, zIndex: "var(--z-live)" }}>
      {/* The front one is as teal as every other thing one presses: with a paper label it was not taken for a button (a first look, 2026-12-23). */}
      <svg aria-hidden="true" width={rect.w} height={rect.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {spine(-6, 7, PALETTE.chalk)}
        {spine(-1, 2, PALETTE.door)}
        <rect x="1" y="6" width={rect.w - 2} height={rect.h - 7} rx="4" style={{ fill: PALETTE.teal, stroke: PALETTE.paper }} strokeWidth="2" />
      </svg>
      <span style={{ position: "absolute", left: 8, right: 8, top: 10, height: rect.h - 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: props.px ?? 19, lineHeight: 1, letterSpacing: 0, fontWeight: 700 }}>
        <Glyph name="deck" size={(props.px ?? 19) - 1} />
        <span data-value-of={VALUE.deck}>{props.count}</span>
      </span>
    </button>
  );
}

/** The way through the act: the tape's running line along the picture's lower edge, from corner to corner. */
export function RouteLine(props: { readonly word: string; readonly parts: readonly number[]; readonly rect: Rect }) {
  const share = (x: number): number => Math.min(1, Math.max(0, x));
  const now = Math.max(0, props.parts.findIndex((x) => x < 1));
  return (
    <span {...{ [ATTR.dress]: "progress" }} role="img" aria-label={props.word} style={{ ...at(props.rect), display: "flex", gap: 6, zIndex: "var(--z-live)" }}>
      {props.parts.map((p, i) => (
        <span key={i} style={{ position: "relative", flex: 1, borderRadius: 3, background: `${PALETTE.paper}66` }}>
          <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${share(p) * 100}%`, borderRadius: 3, background: PALETTE.chalk }} />
          {i === now && <span style={{ position: "absolute", left: `calc(${share(p) * 100}% - 6px)`, top: -4, width: 13, height: 13, borderRadius: "50%", background: PALETTE.chalk, border: `2px solid ${PALETTE.paper}`, boxSizing: "border-box" }} />}
        </span>
      ))}
    </span>
  );
}

/** A key of the camera: a square one, as large as a finger. */
const KEY: CSSProperties = { width: 44, height: 40, minHeight: 0, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 9, border: `2px solid ${PALETTE.paper}`, fontSize: 22, fontWeight: 700 };

/**
 * The first lesson's box stands where the shell has a run's bar, and hides the bar. His health stands there too, as it
 * did at his feet (asked for so, 2026-12-23: "THE LESSON: his health stands there too"), and the box keeps clear of it.
 */
const IN_LESSON = `body:has([data-region="lesson"]) [data-battery] { visibility: visible; }
[data-region="lesson"][data-form="desk"] { max-width: calc(100% - 590px); }
[data-region="lesson"][data-form="phone"]:not([data-low][data-waits]) { left: 6px; transform: none; max-width: calc(100% - 206px); }`;

/** The corners of a page of the run, on a desk. */
export function Finder(props: {
  readonly o: Observation;
  readonly dress: Dress | null;
  readonly act: number | undefined;
  readonly size: { readonly w: number; readonly h: number };
  /** The red light: on while he fights. */
  readonly live: boolean;
  /** His health, or null where it stands at his feet. */
  readonly plate: PlateModel | null;
  readonly money: { readonly gold: number; readonly tip: TipWords; readonly waits?: boolean };
  readonly deck: { readonly count: string; readonly label: string; readonly tip: TipWords; readonly open: () => void };
  readonly held: ReactNode;
  readonly counts: ReactNode;
  readonly map: { readonly tip: TipWords; readonly here: boolean; readonly open: () => void } | null;
}) {
  const { o, size } = props;
  const act = props.act ?? o.run.act;
  const unsaved = useSnap().shell.saveError !== null;
  const place = corners(size);
  const bar = props.dress?.bar(o);
  const right = props.plate === null ? size.w - 20 : place.battery.x - 10;
  return (
    <div data-region="run-bar" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <style>{IN_LESSON}</style>
      <Angles w={size.w} h={size.h} />
      <div className="display" style={{ position: "absolute", left: 24, top: 18, display: "flex", alignItems: "center", gap: 14, fontSize: "var(--fs-lg)", lineHeight: "30px", zIndex: "var(--z-live)", ...ON_PICTURE }}>
        <Rec on={props.live} />
        <span>
          Act {act}: {placeOf(act, gameAt(o))}
        </span>
        <span style={{ display: "contents", pointerEvents: "auto" }}>
          <VariantMark name={o.run.tuning?.name ?? null} named />
        </span>
      </div>
      <div className="display" style={{ position: "absolute", left: 24, top: 56, display: "flex", alignItems: "center", gap: 16, height: 24, fontSize: "var(--fs-md)", pointerEvents: "auto", zIndex: "var(--z-live)", ...ON_PICTURE }}>
        {(bar?.items ?? []).map((it, i) => (
          <DressMark key={i} item={it} />
        ))}
        {unsaved && <span style={{ textTransform: "none" }}>Not saving: this browser blocked storage.</span>}
      </div>
      <div style={{ position: "absolute", right: size.w - right, top: place.battery.y, height: place.battery.h, display: "flex", alignItems: "center", gap: 8, pointerEvents: "auto", zIndex: "var(--z-live)" }}>
        {props.map !== null && <MapKey {...props.map} />}
        <RulesButton style={KEY} />
        <SettingsButton style={KEY} />
        {props.plate !== null && (
          <span {...{ [ATTR.dress]: "face" }} aria-hidden="true" style={{ marginLeft: 10, width: 44, height: 44, borderRadius: "50%", overflow: "hidden", border: `2px solid ${PALETTE.paper}`, boxSizing: "border-box", flex: "none" }}>
            <Art artKey={ART.face} w={40} h={40} fit="cover" />
          </span>
        )}
      </div>
      {props.plate !== null && (
        <span data-battery="" style={{ pointerEvents: "auto" }}>
          <Battery plate={props.plate} rect={place.battery} />
        </span>
      )}
      <div className="display" style={{ position: "absolute", left: 480, right: 24, top: 57, height: 24, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 14, fontSize: "var(--fs-md)", zIndex: "var(--z-live)", ...ON_PICTURE }}>
        <span style={{ display: "contents", pointerEvents: "auto" }}>{props.counts}</span>
        {props.held}
      </div>
      <span style={{ pointerEvents: "auto" }}>
        <TapeCounter {...props.money} rect={place.money} />
        <Tapes {...props.deck} rect={place.deck} />
      </span>
      {bar?.progress !== undefined && <RouteLine word={bar.progress.word} parts={bar.progress.parts} rect={place.route} />}
    </div>
  );
}

function MapKey(props: { readonly tip: TipWords; readonly here: boolean; readonly open: () => void; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <button type="button" {...tip} data-control={CONTROL.map} aria-label="Map" {...(props.here ? { "aria-pressed": true } : { ...OPENS_ONLY, onClick: props.open })} style={{ ...KEY, ...props.style, ...(props.here ? { background: PALETTE.paper, color: PALETTE.ink } : {}) }}>
      <Glyph name="map" size={22} />
    </button>
  );
}

/**
 * The corners on a phone held sideways, where a page fills the glass to its foot: all of it along the top edge, with no
 * strip behind it, so the money and the deck stand at one place on every page here too.
 */
export function PhoneFinder(props: {
  readonly size: { readonly w: number; readonly h: number };
  readonly live: boolean;
  /** Who watches, whose words say the likes and the subscribed too. */
  readonly channel: DressItem | null;
  readonly plate: PlateModel | null;
  readonly money: { readonly gold: number; readonly tip: TipWords };
  readonly deck: { readonly count: string; readonly label: string; readonly tip: TipWords; readonly open: () => void };
  readonly held: ReactNode;
  /** The run's deal or tuning by name, or null for a plain run. */
  readonly variant: string | null;
  readonly more: ReactNode;
  readonly map: { readonly tip: TipWords; readonly here: boolean; readonly open: () => void } | null;
}) {
  const { size } = props;
  const place = phoneCorners(size, props.deck.count.length);
  const unsaved = useSnap().shell.saveError !== null;
  const key: CSSProperties = { ...KEY, width: PHONE.tap, height: 38, minHeight: 0, fontSize: 18, flex: "none" };
  return (
    <div data-region="run-bar" className="display" style={{ position: "absolute", inset: 0, pointerEvents: "none", fontSize: 14, zIndex: "var(--z-live)" }}>
     {/* The phone's own rules of the bar are for a row right under it (phone/parts.tsx `PHONE_CSS`). */}
     <span style={{ display: "contents" }}>
      <style>{IN_LESSON}</style>
      <Angles w={size.w} h={size.h} inset={3} arm={18} />
      <div style={{ position: "absolute", left: place.rec.x, top: 0, height: PHONE.bar, display: "flex", alignItems: "center", ...ON_PICTURE }}>
        <Rec on={props.live} size={12} />
      </div>
      <span style={{ pointerEvents: "auto" }}>
        <TapeCounter {...props.money} rect={place.money} />
        <Tapes {...props.deck} rect={place.deck} px={16} />
      </span>
      <div style={{ position: "absolute", left: place.deck.x + place.deck.w + 8, top: 0, height: PHONE.bar, display: "flex", alignItems: "center", gap: 6, pointerEvents: "auto", ...ON_PICTURE }}>
        {props.held}
        {props.channel !== null && <DressMark item={props.channel} />}
        <VariantMark name={props.variant} named={false} />
        {unsaved && <span style={{ width: 100, fontSize: 11, lineHeight: "13px", letterSpacing: 0, textTransform: "none" }}>Not saving: this browser blocked storage.</span>}
      </div>
      <div style={{ position: "absolute", right: props.plate === null ? 12 : size.w - place.battery.x + 6, top: 0, height: PHONE.bar, display: "flex", alignItems: "center", gap: 5, pointerEvents: "auto", color: PALETTE.paper }}>
        {props.more}
        {props.map !== null && <MapKey {...props.map} style={key} />}
        <RulesButton style={key} />
        <SettingsButton style={key} />
      </div>
      {props.plate !== null && (
        <span data-battery="" style={{ pointerEvents: "auto" }}>
          <Battery plate={props.plate} rect={place.battery} u={PHONE.u} />
        </span>
      )}
     </span>
    </div>
  );
}
