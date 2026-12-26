// The combat screen's symbols and the small parts built from them (ui-v2
// section 4, D1, D6, D7, D9, D11), drawn from theme/symbols.ts in the skin's
// colours: a symbol, a chip of a family, a status chip, the heart tag, a pip
// and the fist. Every part carries its accessible name; its tooltip words come
// from the same table (`words`), so what the eye reads and what a screen
// reader or a long-press reads cannot drift apart.

import type { CSSProperties, ReactNode } from "react";
import type { SymbolName } from "../theme/symbols.ts";
import { SYMBOLS } from "../theme/symbols.ts";
import { skin } from "../theme/skin.ts";
import type { TipProps } from "./Tip.tsx";
import { useTapPad } from "./TapPad.tsx";
import { PHONE, useForm } from "../layout/phone.ts";

/** What a part may carry beyond its look: a tooltip's handlers (Tip.tsx `useTip`) and data attributes for the tests. */
export type PartAttrs = Partial<TipProps> & { readonly [data: `data-${string}`]: string | number | undefined };

/** Whether a part's attributes make it a tip's anchor: tapped for its words, so pressed as a tap on a phone (TapPad.tsx). */
const anchored = (attrs: PartAttrs | undefined): boolean => attrs?.["data-tip"] !== undefined;

/** The pulp offset of each symbol's copy (ui-v2 section 4: 1.2 by 1.4 at 24), in the symbol's own units. */
const OFFSET = { x: 1.2, y: 1.4 } as const;

/**
 * One symbol at `size` pixels in the current colour, its cut lines in `--cut` (set by what it sits on). With `label` it
 * is an image with that accessible name; without, decoration whose meaning the part around it carries.
 */
export function Sym(props: { readonly name: SymbolName; readonly size: number; readonly label?: string; readonly style?: CSSProperties }) {
  const svg = SYMBOLS[props.name].svg;
  return (
    <svg
      data-sym={props.name}
      width={props.size}
      height={props.size}
      viewBox="0 0 24 24"
      role={props.label === undefined ? "presentation" : "img"}
      aria-label={props.label}
      aria-hidden={props.label === undefined ? true : undefined}
      style={{ flex: "none", overflow: "visible", ...props.style }}
    >
      {skin.color.symbol.offset !== null && <g transform={`translate(${OFFSET.x} ${OFFSET.y})`} style={{ color: "var(--sym-offset)" }} fill="currentColor" dangerouslySetInnerHTML={{ __html: svg }} />}
      <g fill="currentColor" dangerouslySetInnerHTML={{ __html: svg }} />
    </svg>
  );
}

/** A drawing that is in no table of the page's own symbols (a trait's, a thing a case's rule folds into), in the current colour. */
export function Drawing(props: { readonly svg: string; readonly size: number; readonly name: string }) {
  return (
    <svg data-drawing={props.name} width={props.size} height={props.size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", overflow: "visible" }}>
      <g fill="currentColor" dangerouslySetInnerHTML={{ __html: props.svg }} />
    </svg>
  );
}

/** A chip's family (skin.ts `symbol`): whom it touches, read by colour before the glyph is (ui-v2 D1). */
export type ChipFamily = "harm" | "self" | "board" | "case" | "none";

/** Each family's colours, every one a skin token (skin.ts `symbol`); `--cut` is the fill, so a cut reads as a gap. */
const FAMILY: { readonly [K in ChipFamily | "hurt" | "help"]: CSSProperties } = {
  harm: { background: "var(--chip-harm)", color: "var(--on-chip-harm)", border: "2px solid var(--chip-harm-rim)", ...({ "--cut": "var(--chip-harm)", "--glyph": "var(--chip-harm-glyph)" } as CSSProperties) },
  self: { background: "var(--chip-self)", color: "var(--on-chip-self)", border: "2px solid var(--chip-self-rim)", ...({ "--cut": "var(--chip-self)", "--glyph": "var(--chip-self-glyph)" } as CSSProperties) },
  board: { background: "var(--chip-board)", color: "var(--on-chip-board)", border: "2px solid var(--chip-board-rim)", ...({ "--cut": "var(--chip-board)", "--glyph": "var(--chip-board-glyph)" } as CSSProperties) },
  case: { background: "var(--chip-case)", color: "var(--on-chip-case)", border: "2px solid var(--chip-case-rim)", ...({ "--cut": "var(--chip-case)", "--glyph": "var(--chip-case-glyph)" } as CSSProperties) },
  none: { background: "var(--chip-none)", color: "var(--on-chip-none)", border: "2px dashed var(--chip-none-rim)", ...({ "--cut": "var(--ink)", "--glyph": "var(--chip-none-glyph)" } as CSSProperties) },
  hurt: { background: "var(--chip-hurt)", color: "var(--on-chip-hurt)", border: "2px solid var(--chip-hurt-rim)", ...({ "--cut": "var(--chip-hurt)", "--glyph": "var(--chip-hurt-glyph)" } as CSSProperties) },
  help: { background: "var(--chip-help)", color: "var(--on-chip-help)", border: "2px solid var(--chip-help-rim)", ...({ "--cut": "var(--chip-help)", "--glyph": "var(--chip-help-glyph)" } as CSSProperties) },
};

/** A family's fill, text, rim, glyph and cut colours, for a part drawn outside this file (the symbol sheet). */
export const chipColours = (k: ChipFamily | "hurt" | "help"): CSSProperties => FAMILY[k];

/** The dark ring every chip wears outside its rim (skin `symbol.ring`; screen look 1, defect 12), and its pulp offset. */
const RING = "0 0 0 1.5px var(--chip-ring)";
const family = (k: ChipFamily | "hurt" | "help"): CSSProperties => ({ ...FAMILY[k], boxShadow: k === "none" ? RING : `${RING}, var(--shadow-hard)` });

const NUMBER: CSSProperties = { fontFamily: "var(--font-display)", lineHeight: 1 };

/**
 * A chip's small print (its hits' count, its by-then mark's number) at `px`; on a phone never under PHONE.text on the
 * glass, in a row drawn smaller by a transform (`tapScale`'s --tap-k). Regression (unit hermark-phone, mend r1): five
 * foes at 844 by 390 drew a by-then mark's "4" at 9 px.
 */
const smallPrint = (px: number, phone: boolean): number | string => (phone ? `max(${px}px, calc(${PHONE.text}px / var(--tap-k, 1)))` : px);

/**
 * A chip: its symbol, faces (who comes in), a hit count ("2×", small, ui-v2 D3), its number (big) with the by-then
 * mark high after it as its small print (ui-v2 D5), and riders after that. `scale` is the screen's `u` (1 at 1440 by 900). Its accessible
 * name is `label`, the engine's words for what it shows.
 */
export function SymChip(props: {
  readonly family: ChipFamily;
  readonly sym: SymbolName;
  readonly n?: number | string | null;
  readonly times?: number | null;
  readonly label: string;
  readonly scale?: number;
  /** Drawn between the symbol and the number: the faces of who comes in. */
  readonly faces?: ReactNode;
  /**
   * A status, not as the screen shows it now, that the number counts: its glyph and its count by then, high after the
   * number in a dashed rim, struck out when it will be gone (ui-v2 D5; screen look 1, defect 10; screen look 2, defect 6).
   */
  readonly mark?: { readonly sym: SymbolName; readonly n: number } | null;
  /** Rule 155: the action would do nothing now; its glyph and faces are struck out. */
  readonly struck?: boolean;
  /**
   * Rule 54: a move for the turn after the coming one (one just in). Drawn grey and flat, its colours' lightness kept so
   * its number reads as well as any chip's, beside the just-in mark that says why.
   */
  readonly later?: boolean;
  readonly attrs?: PartAttrs;
  readonly children?: ReactNode;
}) {
  const u = props.scale ?? 1;
  const later = props.later === true ? { filter: "grayscale(0.9)", boxShadow: RING } : {};
  const pad = useTapPad(anchored(props.attrs));
  const phone = useForm() === "phone";
  return (
    <span data-chip={props.family} role="img" aria-label={props.label} {...props.attrs} style={{ ...family(props.family), ...later, display: "inline-flex", alignItems: "center", gap: 3 * u, height: 42 * u, padding: `0 ${8 * u}px 0 ${6 * u}px`, borderRadius: 6 * u, whiteSpace: "nowrap", ...pad.style }}>
      {props.struck === true ? (
        <span data-struck="true" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 3 * u }}>
          <Sym name={props.sym} size={28 * u} style={{ color: "var(--glyph)" }} />
          {props.faces}
          <Strike />
        </span>
      ) : (
        <>
          <Sym name={props.sym} size={28 * u} style={{ color: "var(--glyph)" }} />
          {props.faces}
        </>
      )}
      {props.times != null && props.times > 1 && <span style={{ ...NUMBER, fontSize: smallPrint(20 * u, phone) }}>{props.times}×</span>}
      {props.n != null && (
        <span data-chip-number="true" style={{ ...NUMBER, fontSize: 34 * u }}>
          {props.n}
        </span>
      )}
      {props.n != null && props.mark != null && (
        // 2026-12-04 (screen look 2, defect 6): the by-then mark stands in the chip, high after its number, as the number's
        // own small print: the status it counts and its count by then, in the chip's own colours inside a dashed rim. It sat
        // on the number's corner as a status chip, over the rider, the very chip it looked like ("Exposed 2" beside "Exposed 2").
        <span data-by-then={props.mark.sym} data-by-then-n={props.mark.n} style={{ alignSelf: "flex-start", marginTop: 3 * u, marginLeft: -1 * u, height: Math.max(21, 22 * u), padding: `0 ${3 * u}px 0 ${2 * u}px`, borderRadius: 4 * u, border: `${Math.max(1, 1.5 * u)}px dashed currentColor`, display: "inline-flex", alignItems: "center", gap: 1 * u, whiteSpace: "nowrap" }}>
          <span style={{ position: "relative", display: "inline-flex" }}>
            <Sym name={props.mark.sym} size={Math.max(14, 16 * u)} style={{ color: "currentColor" }} />
            {props.mark.n === 0 && <Strike />}
          </span>
          {props.mark.n > 0 && <span style={{ ...NUMBER, fontSize: smallPrint(Math.max(15, 17 * u), phone) }}>{props.mark.n}</span>}
        </span>
      )}
      {props.children}
      {pad.node}
    </span>
  );
}

/** A line struck through what it covers, in the current colour on a rim of the part's own fill (`--cut`): gone, or nothing now. */
export function Strike() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" preserveAspectRatio="none" style={{ position: "absolute", inset: "-6%", width: "112%", height: "112%", overflow: "visible", pointerEvents: "none" }}>
      <path d="M2 22 22 2" stroke="var(--cut)" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d="M2 22 22 2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A status chip under a body (ui-v2 D6): `hurt` for one bad for its owner, `help` for one good for it. */
// The chip stands 30u high, so its number's box (League Gothic's, 1.19 em of its 21u) sits inside the rims. Regression
// (the harness's contrast check, yard/notes/harness-HF-check.md, 2026-12-09): at 27u the number's box overlapped the
// top and bottom rims, so the grit chip's yellow rim stood behind its cream number, and the number read 2.37:1 and
// 2.43:1 against what is behind it at 1024 by 768, under the floor of 2.5.
export const STATUS_CHIP_H = 30;

export function StatusChip(props: { readonly sym: SymbolName; readonly n: number | string; readonly kind: "hurt" | "help" | "board"; readonly label: string; readonly scale?: number; readonly ghost?: boolean; readonly attrs?: PartAttrs; readonly children?: ReactNode }) {
  const u = props.scale ?? 1;
  const pad = useTapPad(anchored(props.attrs));
  return (
    <span data-status-chip={props.sym} role="img" aria-label={props.label} {...props.attrs} style={{ ...family(props.kind), display: "inline-flex", alignItems: "center", gap: 2 * u, height: STATUS_CHIP_H * u, padding: `0 ${5 * u}px 0 ${3 * u}px`, borderRadius: 5 * u, whiteSpace: "nowrap", ...(props.ghost === true ? { borderStyle: "dashed", boxShadow: RING, opacity: 0.9 } : {}), ...pad.style }}>
      <Sym name={props.sym} size={19 * u} style={{ color: "var(--glyph)" }} />
      <span style={{ ...NUMBER, fontSize: 21 * u }}>{props.n}</span>
      {props.children}
      {pad.node}
    </span>
  );
}

/** A bottle tipped into a glass: whoever sees to it that you drink every turn. */
const POURED =
  '<g transform="rotate(-126 15.4 7.4)"><path d="M13.5-1.6h3.8v4c2.2.9 3 2.3 3 4.2v9h-9.8V6.6c0-1.9.8-3.3 3-4.2Z"/></g><path d="M7.4 9.8v4" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/><path fill-rule="evenodd" d="M1.4 12.6h12l-1.2 10.2H2.6Zm2.5 2.2.3 2.8h6.4l.3-2.8Z"/>';

/**
 * Rule 188's traits drawn in code (Her Mark 4b, K5): a swimmer for Amphibious, a diving dress's brass helmet for
 * Diving Dress, an arrow up off the floor for one who gets up again, each in the 24-unit box a symbol uses; an unknown trait is a ring. No count: a trait never changes.
 * Harrow's: a hand struck out for one not yours to hit, an open hand before a fist for one who takes something off every blow at you, two cards for one who puts some in your hand, a man half behind another for one who hides behind somebody, and
 * a heart in a ring for one to keep alive.
 */
export const TRAIT_GLYPH: Readonly<Record<string, string>> = {
  // Flat on the floor, and up again. (On one knee he was read as giving up.)
  gets_up:
    '<circle cx="4.4" cy="17.4" r="2.9"/><path d="M10.4 18.6H21" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.4"/><path d="M1.8 22.9h20.4" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/><path d="M14 .8l6 6.6h-3.6v6.4h-4.8V7.4H8Z"/>',
  // He swims: the water that floods the room is nothing to him.
  amphibious:
    '<circle cx="18" cy="10.4" r="3.2"/><path d="M14.4 13.2 9.6 6.4 4 8.4" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.2"/><path d="M1.6 13.8q2.6-2.2 5.2 0t5.2 0M1.6 18q2.6-2.2 5.2 0t5.2 0 5.2 0 5.2 0M1.6 22.2q2.6-2.2 5.2 0t5.2 0 5.2 0 5.2 0" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>',
  // A brass diving helmet: the dome, its barred faceplate and side ports cut through, on the bolted breastplate.
  diving_dress:
    '<path fill-rule="evenodd" d="M12 1.8 C7.4 1.8 4.4 5.2 4.4 9.6 C4.4 12.2 5.5 14.2 7.2 15.4 L4.2 16.6 L4.2 19.6 L19.8 19.6 L19.8 16.6 L16.8 15.4 C18.5 14.2 19.6 12.2 19.6 9.6 C19.6 5.2 16.6 1.8 12 1.8 Z M12 5.6 C9.8 5.6 8.2 7.3 8.2 9.6 C8.2 11.9 9.8 13.6 12 13.6 C14.2 13.6 15.8 11.9 15.8 9.6 C15.8 7.3 14.2 5.6 12 5.6 Z M5.2 9.6 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0 Z M16.6 9.6 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0 Z"/>' +
    '<path d="M8.4 9.2 h7.2 v0.9 h-7.2 Z M11.55 5.8 h0.9 v7.6 h-0.9 Z"/><path d="M3 20.4 h18 v1.8 h-18 Z"/><circle cx="7" cy="18.1" r="0.8" opacity="0.45"/><circle cx="17" cy="18.1" r="0.8" opacity="0.45"/>',
  // Hands off: an open hand struck out.
  not_yours_to_hit:
    '<path d="M7.2 12V6.2M10.8 11V3M14.4 11V3.4M18 12V6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/><path d="M5.9 11h13.4v5c0 4-2.6 6.8-6.6 6.8-3.2 0-5-1.2-6.6-3.8L2 13.6c-1-1.7 1.2-3 2.4-1.6l1.5 1.8Z"/><path d="M2.6 21.4 21.4 2.6" stroke="var(--cut)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.4 21.6 21.6 2.4" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/>',
  // An open hand before a fist.
  stands_between: `<g opacity="0.6" transform="translate(8.4 3.8) scale(.68)">${SYMBOLS.fist.svg}</g><g transform="translate(-1.6 1.2) scale(.76 .9)"><path d="M7.2 12V6.2M10.8 11V3M14.4 11V3.4M18 12V6" stroke="var(--cut)" fill="none" stroke-linecap="round" stroke-width="5.4"/><path d="M5.9 11h13.4v5c0 4-2.6 6.8-6.6 6.8-3.2 0-5-1.2-6.6-3.8L2 13.6c-1-1.7 1.2-3 2.4-1.6l1.5 1.8Z" stroke="var(--cut)" stroke-width="2.8"/><path d="M7.2 12V6.2M10.8 11V3M14.4 11V3.4M18 12V6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/><path d="M5.9 11h13.4v5c0 4-2.6 6.8-6.6 6.8-3.2 0-5-1.2-6.6-3.8L2 13.6c-1-1.7 1.2-3 2.4-1.6l1.5 1.8Z"/></g>`,
  // An eye under a policeman's cap.
  under_his_eye:
    '<path d="M5 4C6.9 2 9.3.8 12 .8S17.1 2 19 4c.5.5.4 1.1-.2 1.5L17.2 6.9H6.8L5.2 5.5C4.6 5.1 4.5 4.5 5 4Z"/><path d="M6.4 8.1h11.2l2.8 3.5c-2.5-1.1-5.3-1.6-8.4-1.6s-5.9.5-8.4 1.6Z"/><path fill-rule="evenodd" d="M12 11.8c5 0 8.7 2.2 10.8 5.5-2.1 3.3-5.8 5.5-10.8 5.5S3.3 20.6 1.2 17.3C3.3 14 7 11.8 12 11.8Zm0 1.7a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/><circle cx="12" cy="17.3" r="1.9"/>',
  behind_his_boys: '<g opacity="0.55"><circle cx="12" cy="5" r="3.2"/><path d="M6.4 14.6 C6.4 11 8.6 9.2 12 9.2 C15.4 9.2 17.6 11 17.6 14.6 Z"/></g><circle cx="6.4" cy="12.6" r="2.6"/><path d="M2 21.6 C2 17.8 3.6 16 6.4 16 C9.2 16 10.8 17.8 10.8 21.6 Z"/><circle cx="17.6" cy="12.6" r="2.6"/><path d="M13.2 21.6 C13.2 17.8 14.8 16 17.6 16 C20.4 16 22 17.8 22 21.6 Z"/>',
  draws_blood: '<path d="M9 2.4 C12.6 7.6 14.8 10.8 14.8 14.2 C14.8 17.6 12.2 19.8 9 19.8 C5.8 19.8 3.2 17.6 3.2 14.2 C3.2 10.8 5.4 7.6 9 2.4 Z"/><path d="M18.4 3.4 L22.4 8.6 H19.9 V14 H16.9 V8.6 H14.4 Z"/>',
  his_sack: '<path d="M8.6 2.4 H15.4 L14 6.2 H10 Z M9.6 7.4 H14.4 C18.8 10.4 21 14 21 17.2 C21 20.2 18.6 21.6 12 21.6 C5.4 21.6 3 20.2 3 17.2 C3 14 5.2 10.4 9.6 7.4 Z"/>',
  // A hand round a glass.
  holds_the_glass:
    '<path d="M3.6 1.8h13.2l-1 7.2H4.6Z"/><path d="M6 4h8.4" stroke="var(--cut)" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 19.6h9.2l-.4 3H6Z"/><path d="M3.8 9.4h13.4c3 0 5.4 2 5.4 5s-2 5-5 5H3.8a1.3 1.3 0 0 1-.6-2.5 1.4 1.4 0 0 1-.6-2.5 1.4 1.4 0 0 1 .4-2.5 1.3 1.3 0 0 1 .8-2.5Z"/><path d="M3.8 12h7M3.2 14.5h7.6M3.8 17h7" stroke="var(--cut)" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  hands_you_the_glass: POURED,
  // A ribbon looped and crossed, as worn for a cause (a bow is the waiter's, and in her fight somebody pours).
  the_temperance_league:
    '<path d="M17.4 21.2 8.4 9.6C6.6 7 8.2 3 12 3" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/><path d="M6.6 21.2 15.6 9.6" stroke="var(--cut)" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.6 21.2 15.6 9.6C17.4 7 15.8 3 12 3" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>',
  // Two hands, clapping.
  loves_a_crowd:
    '<g opacity="0.55"><g transform="translate(15.6 14.2) rotate(-24) scale(-1 1)" ><path d="M-3-6.2C-3-9 3-9 3-6.2V4.6C3 8.2 1.4 9.4-.4 9.4S-4 8.2-4.6 6.4L-7 .6C-7.8-1.4-5.2-2.6-4.2-.8L-3 1.2Z"/></g></g><g transform="translate(8.8 14.2) rotate(24) scale(1 1)" stroke="var(--cut)" stroke-width="1.4"><path d="M-3-6.2C-3-9 3-9 3-6.2V4.6C3 8.2 1.4 9.4-.4 9.4S-4 8.2-4.6 6.4L-7 .6C-7.8-1.4-5.2-2.6-4.2-.8L-3 1.2Z"/></g><path d="M12 .9v3M6.6 1.9 7.9 4.6M17.4 1.9 16.1 4.6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"/>',
  // One man, and those in line behind him.
  at_the_front:
    '<g transform="translate(.4 0)"><g opacity="0.55"><g><circle cx="18.8" cy="3.8" r="2.5"/><path d="M14.05 12.3v-2c0-2.38 1.5-3.25 4.75-3.25s4.75 0.88 4.75 3.25v2Z"/></g><g stroke="var(--cut)" stroke-width="1.4"><circle cx="13.2" cy="7" r="3.1"/><path d="M7.31 17.54v-2.48c0-2.94 1.86-4.03 5.89-4.03s5.89 1.08 5.89 4.03v2.48Z"/></g></g><g stroke="var(--cut)" stroke-width="1.5"><circle cx="7.4" cy="10.6" r="4"/><path d="M-0.2 24.2v-3.2c0-3.8 2.4-5.2 7.6-5.2s7.6 1.4 7.6 5.2v3.2Z"/></g></g>',
  // A steering wheel.
  at_the_wheel: '<path fill-rule="evenodd" d="M12 1.6a10.4 10.4 0 1 0 0 20.8 10.4 10.4 0 0 0 0-20.8Zm0 2.8a7.6 7.6 0 0 1 7.3 5.5L14.4 11a2.6 2.6 0 0 0-4.8 0L4.7 9.9A7.6 7.6 0 0 1 12 4.4ZM4.4 12.6l5 1.1c.3.7.8 1.2 1.4 1.5v4.3a7.6 7.6 0 0 1-6.4-6.9Zm8.8 6.9v-4.3c.6-.3 1.1-.8 1.4-1.5l5-1.1a7.6 7.6 0 0 1-6.4 6.9Z"/>',
  // A card held out in a hand.
  hands_you_cards:
    '<g transform="rotate(-12 9 9)"><rect x="3" y="1" width="12" height="16" rx="1.5"/><path d="M9 4.8l2.8 4.2L9 13.2 6.2 9Z" stroke="var(--cut)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M23 11.4v11.2H12.8c-1.8 0-3-.8-3.9-2.2l-2.5-3.8c-.8-1.3.9-2.6 2.1-1.5l2.5 2.2h1.2V11a1.7 1.7 0 0 1 3.4 0v.4Z" stroke="var(--cut)" stroke-width="1.5"/>',
  behind_her:
    '<g opacity="0.5"><circle cx="15.6" cy="6" r="3.6"/><path d="M9.6 22 V15 C9.6 12 12 10.4 15.6 10.4 C19.2 10.4 21.6 12 21.6 15 V22 Z"/></g>' +
    '<circle cx="8.4" cy="8" r="3.6"/><path d="M2.4 22 V17 C2.4 14 4.8 12.4 8.4 12.4 C12 12.4 14.4 14 14.4 17 V22 Z"/>',
  // A bulb with its rays, and the same bulb out.
  in_the_light:
    '<path d="M12 6 C8.7 6 6.4 8.4 6.4 11.4 C6.4 13.4 7.4 14.8 8.6 16 V18.4 H15.4 V16 C16.6 14.8 17.6 13.4 17.6 11.4 C17.6 8.4 15.3 6 12 6 Z M9 19.6 H15 V21.8 H9 Z"/>' +
    '<path d="M11 1.2 H13 V4.2 H11 Z M3.2 4.6 L4.6 3.2 L6.8 5.4 L5.4 6.8 Z M20.8 4.6 L19.4 3.2 L17.2 5.4 L18.6 6.8 Z M1.2 11 H4.2 V13 H1.2 Z M19.8 11 H22.8 V13 H19.8 Z"/>',
  in_the_dark:
    '<path fill-rule="evenodd" d="M12 3 C7.6 3 4.6 6.2 4.6 10.2 C4.6 12.8 5.9 14.7 7.5 16.3 V18.4 H16.5 V16.3 C18.1 14.7 19.4 12.8 19.4 10.2 C19.4 6.2 16.4 3 12 3 Z M12 5.2 C15.2 5.2 17.2 7.4 17.2 10.2 C17.2 12.2 16 13.7 14.3 15.3 V16.2 H9.7 V15.3 C8 13.7 6.8 12.2 6.8 10.2 C6.8 7.4 8.8 5.2 12 5.2 Z M8 19.6 H16 V21.8 H8 Z"/>',
  // A lamp on its post, its beam to one side, and the arrow that turns it.
  turns_the_lamp:
    '<path opacity="0.5" d="M10.6 6.2 L22.6 1.6 V12.4 L10.6 9.8 Z"/><path d="M4 4.4 H10 V11.6 H4 Z M5.8 12.6 H8.2 V21.8 H5.8 Z"/>' +
    '<path d="M11.4 19.6 A7.4 7.4 0 0 0 19.4 15.4 L21.8 16.4 L20.4 11.4 L15.6 13.6 L17.2 14.4 A5.2 5.2 0 0 1 11.4 17.2 Z"/>',
  // A card running at its foot.
  wet_hands:
    '<path d="M4 1.4h16v11.8a1.5 1.5 0 0 1-3 0v3a1.5 1.5 0 0 1-3 0v-2.4a1 1 0 0 0-2 0v4.6a1.6 1.6 0 0 1-3.2 0v-5a1 1 0 0 0-1.8 0v1.8a1.5 1.5 0 0 1-3 0Z"/><path d="M12 3.8l2.6 3.6L12 11 9.4 7.4Z" stroke="var(--cut)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.6 18.2c1.1 1.7 1.7 2.5 1.7 3.3a1.7 1.7 0 0 1-3.4 0c0-.8.6-1.6 1.7-3.3ZM5.6 17.6c1.1 1.7 1.7 2.5 1.7 3.3a1.7 1.7 0 0 1-3.4 0c0-.8.6-1.6 1.7-3.3Z"/>',
  // An eye struck out.
  cant_see_you:
    '<path fill-rule="evenodd" d="M12 5.4 C17 5.4 20.8 8.6 22.6 12 C20.8 15.4 17 18.6 12 18.6 C7 18.6 3.2 15.4 1.4 12 C3.2 8.6 7 5.4 12 5.4 Z M12 7.8 C8.6 7.8 5.8 9.8 4.2 12 C5.8 14.2 8.6 16.2 12 16.2 C15.4 16.2 18.2 14.2 19.8 12 C18.2 9.8 15.4 7.8 12 7.8 Z M12 9 a3 3 0 1 0 0 6 a3 3 0 1 0 0 -6 Z"/>' +
    '<path d="M3.6 18.8 L18.8 3.6 L20.6 5.4 L5.4 20.6 Z"/>',
  // A pistol.
  hand_in_his_pocket: '<path fill-rule="evenodd" d="M2 5.6 H20.6 V7 H22 V11.4 H12.8 C12.6 13 11.8 13.8 10.2 13.8 H8.8 L7.4 20.4 H2.6 L4.4 11.4 H2 Z M9.2 11.4 L8.9 12.6 H10 C10.8 12.6 11.2 12.2 11.3 11.4 Z"/>',
  // Two figures close, the smaller one in front.
  his_wife_is_there:
    '<g opacity="0.5"><circle cx="8.6" cy="5.6" r="3.4"/><path d="M2.8 21.6 V14.6 C2.8 11.6 5 10 8.6 10 C12.2 10 14.4 11.6 14.4 14.6 V21.6 Z"/></g>' +
    '<circle cx="15.8" cy="9.4" r="3"/><path d="M15.8 13 C18.6 13 19.8 15 20.2 17 L21.6 21.8 H10 L11.4 17 C11.8 15 13 13 15.8 13 Z"/>',
  // A shield with only half of it left solid.
  takes_half:
    '<path fill-rule="evenodd" d="M12 1.6 L20.6 4.6 V11.6 C20.6 16.8 17.2 20.6 12 22.4 C6.8 20.6 3.4 16.8 3.4 11.6 V4.6 Z M12 4.2 L5.8 6.4 V11.6 C5.8 15.4 8.2 18.4 12 19.9 Z"/>',
  // A fist through a shield, which cracks: your Block only half stops him. (The half-filled shield is the man's own.)
  half_block:
    '<path d="M12 .4 22.6 4v7.6c0 5.8-4.3 10.2-10.6 12.2C5.7 21.8 1.4 17.4 1.4 11.6V4Z"/><path d="M12 11 7.4 0M12 11 18.6 0M12 11 14.4 24" stroke="var(--cut)" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(2.60 1.34) scale(0.74)"><g stroke="var(--cut)" stroke-width="4.4" stroke-linejoin="round"><path d="M3.6 10.2a2.3 2.3 0 0 1 4.6-.3V8.6a2.3 2.3 0 0 1 4.6 0v.1a2.3 2.3 0 0 1 4.6.2v.7a2.3 2.3 0 0 1 4.4 1v4.6c0 3.4-2.4 5.8-5.8 5.8H9.7c-3.5 0-6.1-2.6-6.1-6.1Z"/></g><path d="M3.6 10.2a2.3 2.3 0 0 1 4.6-.3V8.6a2.3 2.3 0 0 1 4.6 0v.1a2.3 2.3 0 0 1 4.6.2v.7a2.3 2.3 0 0 1 4.4 1v4.6c0 3.4-2.4 5.8-5.8 5.8H9.7c-3.5 0-6.1-2.6-6.1-6.1Z"/><path d="M8.2 9.9v3.2M12.8 8.7v4.2M17.4 9.6v3.6" stroke="var(--cut)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>',
  // An ear against a safe's dial.
  listens:
    '<path d="M2 9.8C2 5 4.8 2 8.8 2c3.4 0 5.8 2 6 5" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8"/><path d="M2 9.8c0 3 2 4.4 2.6 7 .6 2.8 1.8 5 4.2 5 1.6 0 2.6-.8 3-2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8"/><path d="M6.2 9.2c.2-1.8 1.2-2.9 2.8-2.9" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/><circle cx="16.8" cy="14" r="5.4"/><path d="M16.8 14l2.2-2.8" stroke="var(--cut)" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.8" cy="14" r="1.2" fill="var(--cut)"/>',
  // Lips struck out: nothing said counts.
  contempt_of_court: `${SYMBOLS.lips.svg}<path d="M3 21 21 3" stroke="var(--cut)" stroke-width="5" stroke-linecap="round"/><path d="M3 21 21 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  // One fist, and the figure 1 cut out of it.
  first_blow:
    '<path fill-rule="evenodd" d="M4 8.6 C4 6.6 5.4 5.2 7.4 5.2 H17 C19 5.2 20.4 6.6 20.4 8.6 V14 C20.4 18 17.8 20.6 13.8 20.6 H10.6 C6.6 20.6 4 18 4 14 Z M9.6 9.8 L12.6 7.6 H13.6 V17.6 H11.2 V10.8 L9.6 11.8 Z"/>',
  // The 1 of `first_blow`, struck out: the hit that lands whole is spent. (A bottle is the blow with a bottle.)
  numb:
    '<path fill-rule="evenodd" d="M4 8.6C4 6.6 5.4 5.2 7.4 5.2H17c2 0 3.4 1.4 3.4 3.4V14c0 4-2.6 6.6-6.6 6.6h-3.2C6.6 20.6 4 18 4 14ZM9 9.4v2.6l2-1.3v7h3V7.2h-1.6Z"/><path d="M2 19 22 7.6" stroke="var(--cut)" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 19 22 7.6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/>',
  // A shut eye, its lashes down.
  asleep:
    '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M2.6 9.4 C6 14.6 18 14.6 21.4 9.4 M12 13.4 V18 M6.6 12.2 L4.4 16 M17.4 12.2 L19.6 16"/>',
  // Two shoe prints, one ahead of the other.
  steps_off:
    '<path d="M4 13.4 C3 10.2 4.4 7.6 6.6 7.6 C8.8 7.6 10 10.2 9.2 13.4 Z M4.3 15 H9 C9 17.2 8.4 18.4 6.6 18.4 C4.9 18.4 4.3 17.2 4.3 15 Z"/>' +
    '<path d="M13.6 9.4 C12.6 6.2 14 3.6 16.2 3.6 C18.4 3.6 19.6 6.2 18.8 9.4 Z M13.9 11 H18.6 C18.6 13.2 18 14.4 16.2 14.4 C14.5 14.4 13.9 13.2 13.9 11 Z"/>',
  // An envelope with an arrow bent back over it.
  returned:
    '<path fill-rule="evenodd" d="M2.4 11 H21.6 V22 H2.4 Z M5.4 13 L12 17.4 L18.6 13 Z"/><path fill="none" stroke="currentColor" stroke-width="2.4" d="M19 9.4 V6.6 C19 5 18 4 16.4 4 H8"/><path d="M9.4 0.4 V7.6 L3.8 4 Z"/>',
  pours: POURED,
  // A hand closing on a loaf.
  takes_a_loaf:
    '<path d="M5.4 14.6h13.2a3.9 3.9 0 0 1 2 7.3v.9H3.4v-.9a3.9 3.9 0 0 1 2-7.3Z"/><path d="M7.6.8h8.8v4.4l3.6 3.6v6.4a1.5 1.5 0 0 1-3 0V11h-.6v7a1.5 1.5 0 0 1-3 0v-6.4h-.8V18a1.5 1.5 0 0 1-3 0v-7h-.6v4.2a1.5 1.5 0 0 1-3 0V8.8l3.6-3.6Z" transform="translate(1 0) scale(.92 1)" stroke="var(--cut)" stroke-width="1.3"/>',
  // A crate, its boards and its brace.
  on_the_crate:
    '<path fill-rule="evenodd" d="M2.4 4 H21.6 V21.4 H2.4 Z M5 6.6 V8.9 H19 V6.6 Z M5 11.2 V14 L10.4 11.2 Z M13.6 11.2 L5 16 V18.8 H7.2 L19 12.2 V11.2 Z M19 15 L12.4 18.8 H19 Z"/>',
  // Two men at each other: put enough on him and the two gangs go for each other.
  wont_go_first:
    '<circle cx="4.8" cy="5" r="3.1"/><path d="M5.6 11 4.2 16" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.6"/><path d="M7 10.4 13.4 7" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/><path d="M4.4 16.6 7.4 22M3.8 16.6 1.7 22" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/><circle cx="17.2" cy="5" r="3.1"/><path d="M19 10.8 20.2 16" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.6"/><path d="M17.6 11.4 11.2 13.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/><path d="M20 16.6 17 22M20.4 16.6l2 5.4" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/>',
  // Something said, and not twice.
  says_it_was_you: '<path fill-rule="evenodd" d="M2.4 2.6 H21.6 V15.8 H12.6 L7 21.8 V15.8 H2.4 Z M10.8 5 V10 H13.2 V5 Z M10.8 11.4 V13.6 H13.2 V11.4 Z"/>',
  // A head against a door.
  hard_head:
    '<path d="M15.4 1.6h7v21.2h-7Z"/><circle cx="8.6" cy="13.2" r="5.4"/><path d="M12.4 6 11 2M8 5.6 5.2 2.2M3.8 8 1.2 5.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/><path d="M1.2 22.8c.6-2 2-3 4-3.2l6.6.2c1.2.6 2 1.6 2.2 3Z"/><circle cx="19.9" cy="12.4" r="1.2" fill="var(--cut)"/>',
  // The load that hangs over a man's head, with air under it: it has not fallen yet.
  under_the_hook:
    '<path fill-rule="evenodd" d="M12 0.2a3 3 0 0 1 2.8 4h2.2l1.8 6.8H5.2L7 4.2h2.2A3 3 0 0 1 12 0.2Zm0 1.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z"/><circle cx="12" cy="16.4" r="2.5"/><path d="M5.6 24c0-3 1.6-3.8 3.8-3.8h5.2c2.2 0 3.8.8 3.8 3.8Z"/>',
  // A man in the door of a house.
  nells_man:
    '<path fill-rule="evenodd" d="M12 .8 23 9.6h-2.4V23H3.4V9.6H1ZM7 10.4V23h10V10.4Z"/><circle cx="12" cy="13.6" r="2.2"/><path d="M8.8 23v-2.4c0-2.5 1.2-3.9 3.2-3.9s3.2 1.4 3.2 3.9V23Z"/>',
  // A ballot going into its box.
  votes_the_dead: '<path fill-rule="evenodd" d="M2.4 10.4 H21.6 V21.8 H2.4 Z M6.6 12.8 V15 H17.4 V12.8 Z"/><path d="M8 1.8 H16 V8.8 H8 Z"/>',
  // The coin that is on his bag (encounter/OnHim.tsx): a bag with a round hole in it read as a camera.
  has_the_money:
    '<circle cx="12" cy="12" r="10.6"/><path d="M15 8.9c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6.2 1.7 6.2 4.8 0 1.4-1.3 2.4-3.2 2.4-1.4 0-2.6-.6-3.2-1.6M12 5.2v13.6" fill="none" stroke="var(--cut)" stroke-width="1.7" stroke-linecap="round"/>',
  // A card that goes: he is the one who takes it, so he wears what the rule's sign says of it (encounter/rule-things.ts `taken`).
  on_the_lid:
    '<path d="M3.4 8.2h10v13.4h-10Z"/><path d="M8.4 11.4l2.1 3.5-2.1 3.5-2.1-3.5Z" stroke="var(--cut)" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.4 9.6 19 3M13.8 2.4h5.8v5.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/>',
  // An eye wide open: `asleep` is the shut one.
  alive:
    '<path fill-rule="evenodd" d="M12 7.8c5 0 8.6 2.6 10.6 6-2 3.4-5.6 6-10.6 6s-8.6-2.6-10.6-6c2-3.4 5.6-6 10.6-6Zm0 1.9a4.1 4.1 0 1 0 0 8.2 4.1 4.1 0 0 0 0-8.2Z"/><circle cx="12" cy="13.8" r="2.1"/><path d="M12 5V2M6.2 6.2 4.6 3.6M17.8 6.2l1.6-2.6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/>',
  // A shield, and somebody's heart behind it.
  beside_you:
    '<path fill-rule="evenodd" d="M12 1.6 L20.6 4.6 V11.6 C20.6 16.8 17.2 20.6 12 22.4 C6.8 20.6 3.4 16.8 3.4 11.6 V4.6 Z M12 17 C15 14.7 16.8 12.9 16.8 10.7 C16.8 9 15.6 7.9 14.2 7.9 C13.3 7.9 12.5 8.4 12 9.2 C11.5 8.4 10.7 7.9 9.8 7.9 C8.4 7.9 7.2 9 7.2 10.7 C7.2 12.9 9 14.7 12 17 Z"/>',
  // A hand with a banknote in it.
  your_client:
    '<path d="M1.6 3.4h16.8v9.6H1.6Z"/><circle cx="10" cy="8.2" r="2.5" stroke="var(--cut)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.4 8.2h.1M15.6 8.2h.1" stroke="var(--cut)" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 12.6v9.6H11.6c-1.8 0-2.9-.9-3.7-2.3L5.6 16.2c-.7-1.3.9-2.5 2-1.5l2.2 1.9h1.2V11.2a1.5 1.5 0 0 1 3 0v1.4Z" stroke="var(--cut)" stroke-width="1.3"/>',
  // A microphone on its stand.
  at_the_microphone:
    '<path d="M12 1.4 C14.4 1.4 16 3 16 5.4 V10.6 C16 13 14.4 14.6 12 14.6 C9.6 14.6 8 13 8 10.6 V5.4 C8 3 9.6 1.4 12 1.4 Z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M4.8 10.6 C4.8 15 8 17.6 12 17.6 C16 17.6 19.2 15 19.2 10.6 M12 17.6 V21.4 M7.6 21.6 H16.4"/>',
  keep_her_alive:
    '<path fill-rule="evenodd" d="M12 1.6 A10.4 10.4 0 1 0 12 22.4 A10.4 10.4 0 1 0 12 1.6 Z M12 4 A8 8 0 1 1 12 20 A8 8 0 1 1 12 4 Z"/>' +
    '<path d="M12 17.6 C8.4 14.8 6.6 12.8 6.6 10.6 C6.6 8.8 7.9 7.6 9.4 7.6 C10.5 7.6 11.5 8.2 12 9.2 C12.5 8.2 13.5 7.6 14.6 7.6 C16.1 7.6 17.4 8.8 17.4 10.6 C17.4 12.8 15.6 14.8 12 17.6 Z"/>',
  // A fist round a cup.
  his_coffee:
    '<path d="M1.2 4.6h12.6v9.6a5.2 5.2 0 0 1-5.2 5.2H6.4a5.2 5.2 0 0 1-5.2-5.2Z"/><path d="M2 22h11.6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"/><path d="M12 5.4h7.2c2.2 0 3.7 1.6 3.7 3.8v5.4c0 2.2-1.5 3.8-3.7 3.8H12a1.8 1.8 0 0 1-1.2-3 1.9 1.9 0 0 1 0-3.5 1.9 1.9 0 0 1 0-3.5 1.8 1.8 0 0 1 1.2-3Z" stroke="var(--cut)" stroke-width="1.5"/><path d="M12.2 8.7h5M12.2 12h5M12.2 15.3h5" stroke="var(--cut)" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  // Two rats.
  in_a_pack:
    '<g transform="translate(2.6 .8) scale(1.05)"><path d="M0 6.2 4 3.2C4 .9 7.2.3 7.9 2.5 12 1.5 15.4 3.7 15.6 8.8H4.6L3.8 7.6C2 7.9.2 7.5 0 6.2Z"/><path d="M15 7.8c2.8.8 4.6-.6 4.4-3.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></g><g transform="translate(.6 11.8) scale(1.15)"><path d="M0 6.2 4 3.2C4 .9 7.2.3 7.9 2.5 12 1.5 15.4 3.7 15.6 8.8H4.6L3.8 7.6C2 7.9.2 7.5 0 6.2Z"/><path d="M15 7.8c2.8.8 4.6-.6 4.4-3.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></g>',
  // A coat, an envelope out of its breast.
  in_his_coat:
    '<path d="M8 1.4h8l5.6 2.8c.8.4 1.2 1 1.2 1.9v16.3H1.2V6.1c0-.9.4-1.5 1.2-1.9Z"/><path d="M7.8 1.8 10.6 10.6 16 1.8M10.6 11v11" stroke="var(--cut)" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.6 9.2 22.6 6.6v9.2l-11 1.6Z" stroke="var(--cut)" stroke-width="1.8" stroke-linejoin="round"/><path d="M12.8 10.2l4.8 3 4-5" stroke="var(--cut)" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  // A great deal said, and struck out.
  hates_long_answers:
    '<path d="M2 1.8h20v15.4h-9.4L7 22.4v-5.2H2Z"/><path d="M5 5.2h14M5 8.2h14M5 11.2h14M5 14.2h8" stroke="var(--cut)" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.2 20.8 20.8 1.2" stroke="var(--cut)" stroke-width="5" stroke-linecap="round"/><path d="M3.2 20.8 20.8 1.2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4"/>',
  // A policeman, his cap on.
  a_policeman:
    '<path d="M3 5.4C5.4 3 8.6 1.2 12 1.2s6.6 1.8 9 4.2c.6.7.4 1.5-.3 2L18.6 9H5.4L3.3 7.4c-.7-.5-.9-1.3-.3-2Z"/><path d="M5 10.2h14l.8 1.9c-2 1-4.8 1.5-7.8 1.5s-5.8-.5-7.8-1.5Z"/><path d="M7.4 14.2c1.4.3 3 .4 4.6.4s3.2-.1 4.6-.4c-.2 2.7-2 4.6-4.6 4.6s-4.4-1.9-4.6-4.6Z"/><path d="M2.6 23.2c.3-3.2 2.8-5 6-5.4L12 20.6l3.4-2.8c3.2.4 5.7 2.2 6 5.4Z"/><circle cx="12" cy="5.2" r="1.5" fill="var(--cut)"/>',
  // A telephone, somebody on it.
  on_the_line:
    '<path d="M5.8 1.6 9.4 5.2a1.4 1.4 0 0 1 0 2L7.6 9c1.4 3 4.4 6 7.4 7.4l1.8-1.8a1.4 1.4 0 0 1 2 0l3.6 3.6a1.4 1.4 0 0 1 0 2l-1.6 1.6c-1 1-2.3 1.2-3.7.8C9.6 20.4 3.6 14.4 1.4 6.9 1 5.5 1.2 4.2 2.2 3.2L3.8 1.6a1.4 1.4 0 0 1 2 0Z"/><path d="M13.6 1.8a8.6 8.6 0 0 1 8.6 8.6M13.6 6a4.4 4.4 0 0 1 4.4 4.4" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/>',
};

/**
 * Rule 188: a trait an enemy carries, drawn where statuses sit (Her Mark 4b, K5): its glyph, its number where one
 * fight's rule counts something on him (core FoeTrait `n`), and its name and what it means (`says`, the rules' text) its tooltip and its accessible name.
 */
export function TraitChip(props: { readonly id: string; readonly n?: number; readonly label: string; readonly scale?: number; readonly attrs?: PartAttrs }) {
  const u = props.scale ?? 1;
  const glyph = TRAIT_GLYPH[props.id] ?? '<circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/>';
  const pad = useTapPad(anchored(props.attrs));
  return (
    <span data-trait={props.id} role="img" aria-label={props.label} {...props.attrs} style={{ ...family("board"), display: "inline-flex", alignItems: "center", height: STATUS_CHIP_H * u, padding: `0 ${4 * u}px`, borderRadius: 5 * u, whiteSpace: "nowrap", ...pad.style }}>
      <svg data-trait-glyph={props.id} width={21 * u} height={21 * u} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", color: "var(--glyph)" }}>
        <g fill="currentColor" dangerouslySetInnerHTML={{ __html: glyph }} />
      </svg>
      {props.n !== undefined && <span style={{ ...NUMBER, fontSize: 19 * u, marginLeft: 3 * u }}>{props.n}</span>}
      {pad.node}
    </span>
  );
}

/**
 * The heart tag at the end of Augie's bar (ui-v2 D7): what gets past his Block if he ends now; all blocked is the
 * shield. When part of it cannot be known the number is the known part: a "+" follows it where what is not known only adds
 * to it (`least`), and then each cause (`causes`: the hidden glyph, the draw pile's), never a bare "?"; the tooltip says
 * what is not known and why.
 */
export function HeartTag(props: { readonly loss: number; /** The health you have after it, where you change places with somebody then (`swap`) or the case gives some as it closes (`heart`). */ readonly then?: { readonly n: number; readonly by: "swap" | "heart" } | null; /** Gold that goes in its place. */ readonly gold?: number; readonly causes?: ReactNode; readonly least?: boolean; readonly label: string; readonly scale?: number; readonly attrs?: PartAttrs }) {
  const u = props.scale ?? 1;
  const floor = props.causes !== undefined && props.causes !== null && props.causes !== false;
  const gold = props.gold ?? 0;
  const blocked = props.loss === 0 && gold === 0 && !floor;
  const pad = useTapPad(anchored(props.attrs));
  return (
    <span data-heart-tag={props.loss} data-heart-least={props.least === true ? "true" : undefined} role="img" aria-label={props.label} {...props.attrs} style={{ ...family(blocked ? "self" : "harm"), display: "inline-flex", alignItems: "center", gap: 3 * u, height: 28 * u, padding: `0 ${7 * u}px 0 ${5 * u}px`, borderRadius: 5 * u, flex: "none", ...pad.style }}>
      {(props.loss > 0 || floor || (gold === 0 && props.then == null)) && (
        <>
          <Sym name={blocked ? "shield" : "loss"} size={17 * u} style={{ color: "var(--glyph)" }} />
          <span style={{ ...NUMBER, fontSize: 23 * u }}>{blocked ? <Sym name="tick" size={15 * u} /> : `${props.loss === 0 ? "0" : `−${props.loss}`}${props.least === true ? "+" : ""}`}</span>
        </>
      )}
      {gold > 0 && (
        <>
          <Sym name="coin" size={17 * u} style={{ color: "var(--glyph)" }} />
          <span style={{ ...NUMBER, fontSize: 23 * u }}>{`−${gold}`}</span>
        </>
      )}
      {floor && (
        <span data-heart-causes="true" style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          {props.causes}
        </span>
      )}
      {props.then != null && (
        <span data-heart-then={props.then.n} style={{ display: "inline-flex", alignItems: "center", gap: 3 * u }}>
          <Sym name={props.then.by} size={19 * u} style={{ color: "var(--glyph)" }} />
          <span style={{ ...NUMBER, fontSize: 23 * u }}>{props.then.n}</span>
        </span>
      )}
      {pad.node}
    </span>
  );
}

/**
 * A step's pips (ui-v2 D9): placed, the ghosts the staged spend will place after them, and those still to place. A
 * placed pip is the pip colour in a ring of the pip ring's colour, a ghost the empty ring with a smaller disc in it, one still
 * to place an empty ring in the colour it sits on, so each reads on cream, slate and yellow alike. Each pip carries
 * its index, where the effects layer lands a flying symbol (fx.ts `[data-ring-index]`).
 */
export function Pips(props: { readonly count: number; readonly placed: number; readonly ghost: number; /** Promised, and not there yet: dashed red rings with nothing in them. */ readonly owed?: number; /** So many of the last of them, ghosts too, are empty again once this turn is over: red rings their discs fade out of. */ readonly goes?: number; readonly label: string; readonly scale?: number }) {
  const u = props.scale ?? 1;
  // Every symbol at 12 pixels or more (ui-v2 section 8's floor), 1024 by 768's pips included.
  const px = Math.max(12, 14 * u);
  const stay = props.placed + props.ghost - (props.goes ?? 0);
  return (
    <span data-pips={`${props.placed}/${props.count}`} data-ghost={props.ghost} data-owed={props.owed || undefined} role="img" aria-label={(props.goes ?? 0) > 0 ? `${props.label}, ${props.goes} empty again once this turn is over` : props.label} style={{ display: "inline-flex", gap: 3 * u }}>
      {Array.from({ length: props.count }, (_, i) => {
        const kind = i < props.placed ? "on" : i < props.placed + props.ghost ? "ghost" : i < props.placed + props.ghost + (props.owed ?? 0) ? "owed" : "empty";
        return (
          <svg key={i} data-ring-index={i} data-pip={kind} data-goes={i >= stay && i < props.placed + props.ghost ? "true" : undefined} width={px} height={px} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", overflow: "visible" }}>
            {kind === "on" && <circle cx="12" cy="12" r="9" style={{ fill: "var(--pip-on)", stroke: "var(--pip-ring)", strokeWidth: 3 }} />}
            {kind === "ghost" && (
              // 2026-12-04 (screen look 2, defect 4): the empty pip's ring with the staged disc coming into it; a dashed ring
              // round a disc read as a gear, and a smaller disc alone as a placed pip.
              <>
                <circle cx="12" cy="12" r="8.4" style={{ fill: "none", stroke: "currentColor", strokeWidth: 3 }} />
                <circle cx="12" cy="12" r="4.8" style={{ fill: "var(--pip-ghost)", stroke: "var(--pip-ring)", strokeWidth: 1.6 }} />
              </>
            )}
            {kind === "owed" && <circle cx="12" cy="12" r="8.8" strokeDasharray="5.6 3.6" style={{ fill: "none", stroke: "var(--mark)", strokeWidth: 4 }} />}
            {kind === "empty" && <circle cx="12" cy="12" r="8.4" style={{ fill: "none", stroke: "currentColor", strokeWidth: 3 }} />}
          </svg>
        );
      })}
    </span>
  );
}

/**
 * The fist (ui-v2 D11; the maintainer's decision 5: lit only once the last wave is in): the way through by fighting is
 * open, with a hat for each enemy standing. `barred`: struck out in the dark, while somebody is still to come.
 */
export function Fist(props: { readonly standing: number; readonly barred?: boolean; readonly label: string; readonly scale?: number; readonly attrs?: PartAttrs; readonly sets?: boolean }) {
  const u = props.scale ?? 1;
  const pad = useTapPad(anchored(props.attrs));
  const barred = props.barred === true;
  return (
    <span data-fist={barred ? undefined : props.standing} data-fist-barred={barred ? "true" : undefined} data-fist-sets={props.sets === true ? "true" : undefined} role="img" aria-label={props.label} {...props.attrs} style={{ ...family(barred ? "none" : "case"), position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 * u, minWidth: 54 * u, height: 68 * u, padding: `${4 * u}px ${6 * u}px`, borderRadius: 7 * u }}>
      <span style={{ position: "relative", display: "inline-flex" }}>
        <Sym name="fist" size={28 * u} style={{ color: "var(--glyph)" }} />
        {barred && <span aria-hidden="true" style={{ position: "absolute", left: "-14%", right: "-14%", top: "calc(50% - 1.5px)", height: 3 * u, background: "var(--mark)", transform: "rotate(-38deg)" }} />}
      </span>
      <span style={{ display: "inline-flex", gap: 1 * u }}>
        {Array.from({ length: props.standing }, (_, i) => (
          <Sym key={i} name="hat" size={13 * u} />
        ))}
      </span>
      {/* Passing by fighting sets a flag (IfClearedView.text): the clue on the fist's corner, its words the tooltip's. */}
      {props.sets === true && <Sym name="clue" size={16 * u} style={{ position: "absolute", top: 2 * u, right: 2 * u, color: "var(--glyph)" }} />}
      {pad.node}
    </span>
  );
}
