// His camera's picture (look.ts: being tried, off for everybody; asked for so, 2026-12-23): what stood in the strip on top
// stands in the four corners of its viewfinder. Top left the red REC light and the stop's name, under them who watches;
// top right the battery, which is his health, with his trophies under it; bottom left the tape's counter with his money
// and the stack of tapes that is his deck; the way through the act runs along the lower edge. And the rail his hand hangs on.

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { DressItem, PlateModel, Rect } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { DressMark, RulesButton, SettingsButton, VariantMark } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { gameAt } from "./acts.ts";
import type { Dress } from "./dress.tsx";
import { placeOf } from "./dress.tsx";
import { ANGLE, corners, phoneCorners } from "./look.ts";
import { lowPlate } from "./low-health.tsx";
import { ART, CONTROL, VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

/** Words that stand on the picture itself: bright, with the ink line round them, so they read on a lamp and on the dark. */
const ON_PICTURE: CSSProperties = { color: PALETTE.paper, textShadow: `0 0 3px ${PALETTE.ink}, 0 0 3px ${PALETTE.ink}, 0 1px 5px ${PALETTE.ink}` };
/** The same round a drawn sign. */
const OUTLINED = `drop-shadow(0 0 1.5px ${PALETTE.ink}) drop-shadow(0 0 1.5px ${PALETTE.ink})`;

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

/** The red light and its word: on while he fights, an empty ring between fights. */
export function Rec(props: { readonly on: boolean; readonly size?: number }) {
  const s = props.size ?? 16;
  return (
    <span data-rec={props.on ? "on" : "off"} aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: 7, ...(props.on ? {} : { opacity: 0.75 }) }}>
      <span style={{ width: s, height: s, boxSizing: "border-box", borderRadius: "50%", ...(props.on ? { background: PALETTE.greaseRed, border: `2px solid ${PALETTE.paper}` } : { border: `2.5px solid ${PALETTE.paper}` }) }} />
      <span style={{ fontWeight: 700 }}>REC</span>
    </span>
  );
}

/** His health in the shape of the battery: the shell's own plate, so its numbers, its Block and what a blow takes are the same. */
export function Battery(props: { readonly plate: PlateModel; readonly rect: Rect; readonly u?: number; readonly emptyRow?: boolean }) {
  const { rect, plate } = props;
  const u = props.u ?? 1.12;
  return (
    <>
      <span aria-hidden="true" style={{ position: "absolute", left: rect.x + rect.w - 2, top: rect.y + rect.h / 2 - 10, width: 11, height: 20, borderRadius: "0 5px 5px 0", background: PALETTE.paper, border: `2px solid ${PALETTE.ink}`, borderLeft: "none", boxSizing: "border-box", zIndex: "var(--z-live)" }} />
      <Plate
        plate={{ ...plate, part: 10 }}
        name="You"
        rect={rect}
        u={u}
        emptyRow={props.emptyRow ?? false}
        style={{ ...lowPlate(plate.hp, plate.maxHp), boxSizing: "border-box", borderRadius: 8, alignItems: "center", padding: `2px 9px 2px ${Math.round(34 * (u / 1.12))}px` }}
      />
      <span aria-hidden="true" style={{ position: "absolute", left: rect.x + 9, top: rect.y + rect.h / 2 - 11 * (u / 1.12), color: PALETTE.green, zIndex: "var(--z-live)", pointerEvents: "none", lineHeight: 0 }}>
        <Glyph name="health" size={Math.round(22 * (u / 1.12))} />
      </span>
    </>
  );
}

/** His money on the drums of the tape's counter. */
export function TapeCounter(props: { readonly gold: number; readonly tip: TipWords; readonly waits?: boolean; readonly rect: Rect }) {
  const tip = useTip(props.tip);
  const digits = String(props.gold);
  const { rect } = props;
  const drums = Math.max(3, digits.length);
  const w = Math.min(24, (rect.w - 44) / drums);
  return (
    <span {...tip} {...(props.waits === true ? { [ATTR.valueWaits]: "" } : {})} role="img" aria-label={`Prize money ${props.gold}`} className="display" style={{ ...at(rect), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 5px 0 8px", borderRadius: 8, background: PALETTE.ink, color: PALETTE.lemon, border: `2px solid ${PALETTE.paper}`, zIndex: "var(--z-live)" }}>
      <Glyph name="prize" size={24} />
      <span style={{ position: "relative", width: drums * w, height: rect.h - 12, borderRadius: 3, background: `linear-gradient(${PALETTE.steel}, ${PALETTE.paper} 28%, ${PALETTE.paper} 72%, ${PALETTE.steel})` }}>
        {/* One number, its digits close together: with a line between them "20" was read as a 2 and a 0 (a first look, 2026-12-23). */}
        <span data-value-of={VALUE.prize} style={{ position: "absolute", inset: 0, textAlign: "center", color: PALETTE.ink, fontSize: Math.min(24, w * 1.15), lineHeight: `${rect.h - 12}px`, fontWeight: 700, letterSpacing: "0.04em" }}>
          {digits}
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
    <button type="button" {...tip} data-control={CONTROL.deck} aria-label={props.label} onClick={props.open} className="display" style={{ ...at(rect), padding: 0, minHeight: 0, minWidth: 0, border: "none", background: "transparent", color: PALETTE.paper, zIndex: "var(--z-live)" }}>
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
      <Angles w={size.w} h={size.h} />
      {/* How rare a card is waits until it is pointed at: white tags beside grey ones were read as cards that can be played and cards that cannot (a first look, 2026-12-23). */}
      <style>{"[data-hangs] [data-rarity-mark] { visibility: hidden; }"}</style>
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
        {unsaved && <span className="small">Not saving: this browser blocked storage.</span>}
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
        <span style={{ pointerEvents: "auto" }}>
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
    <button type="button" {...tip} data-control={CONTROL.map} aria-label="Map" {...(props.here ? { "aria-pressed": true } : { onClick: props.open })} style={{ ...KEY, ...props.style, ...(props.here ? { background: PALETTE.paper, color: PALETTE.ink } : {}) }}>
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
  const key: CSSProperties = { ...KEY, width: PHONE.tap, height: 38, minHeight: 0, fontSize: 18, flex: "none" };
  return (
    <div data-region="run-bar" className="display" style={{ position: "absolute", inset: 0, pointerEvents: "none", fontSize: 14, zIndex: "var(--z-live)" }}>
     {/* The phone's own rules of the bar are for a row right under it (phone/parts.tsx `PHONE_CSS`). */}
     <span style={{ display: "contents" }}>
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
      </div>
      <div style={{ position: "absolute", right: props.plate === null ? 12 : size.w - place.battery.x + 6, top: 0, height: PHONE.bar, display: "flex", alignItems: "center", gap: 5, pointerEvents: "auto", color: PALETTE.paper }}>
        {props.more}
        {props.map !== null && <MapKey {...props.map} style={key} />}
        <RulesButton style={key} />
        <SettingsButton style={key} />
      </div>
      {props.plate !== null && (
        <span style={{ pointerEvents: "auto" }}>
          <Battery plate={props.plate} rect={place.battery} u={PHONE.u} />
        </span>
      )}
     </span>
    </div>
  );
}

// ---- the rail and what hangs on it ----------------------------------------------------------------------------------------

/** The lowest rail of his cage across the picture, `h` high, with what the video has played of the room in its groove. */
export function Rail(props: { readonly w: number; readonly h: number; readonly children?: ReactNode }) {
  const { w, h } = props;
  return (
    <span {...{ [ATTR.dress]: "item" }} aria-hidden="true" style={{ position: "absolute", left: 0, top: -h / 2, width: w, height: h, pointerEvents: "none", boxSizing: "border-box", borderTop: `2px solid ${PALETTE.ink}`, borderBottom: `2px solid ${PALETTE.ink}`, background: `linear-gradient(${PALETTE.paper}, ${PALETTE.steel} 30%, ${PALETTE.steelDark} 85%, ${PALETTE.concrete})`, boxShadow: `0 4px 6px ${PALETTE.ink}` }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 2, height: 0, transform: "scaleY(0.6)" }}>{props.children}</span>
    </span>
  );
}

/**
 * The peg a snapshot hangs by, as on a line: over the rail and on the snapshot's edge, `bite` of it over the card. In his
 * pink where the card can be played, in bare steel where it cannot.
 */
export function Peg(props: { readonly plays: boolean; readonly w: number; readonly drop: number; readonly bite: number; readonly wide?: number }) {
  const h = props.drop + props.bite;
  const wide = props.wide ?? 15;
  return (
    <svg aria-hidden="true" width={wide} height={h} viewBox={`0 0 ${wide} ${h}`} style={{ position: "absolute", left: props.w / 2 - wide / 2, top: -props.drop, pointerEvents: "none", overflow: "visible" }}>
      <rect x="1" y="1" width={wide - 2} height={h - 2} rx="3" style={{ fill: props.plays ? PALETTE.chalk : PALETTE.steelDark, stroke: PALETTE.ink }} strokeWidth="2" />
      <path d={`M${wide / 2} 3V${h - 3}`} style={{ stroke: PALETTE.ink }} strokeWidth="1.5" />
      <path d={`M1 ${h * 0.42}H${wide - 1}`} style={{ stroke: props.plays ? PALETTE.paper : PALETTE.steel }} strokeWidth="3" />
    </svg>
  );
}

/** What makes a card of the hand a snapshot: white to its edge, a small round at its corners, its shadow on what is behind it. */
export const SNAPSHOT = { "--radius-card": "4px", filter: `drop-shadow(0 3px 4px ${PALETTE.ink})` } as CSSProperties;
