// The shelf of the wiki as her train (skin-wiki.tsx `Pic`): eight vehicles on one rail, each loaded with what its section
// holds. The rail and the couplings run off both edges of the shelf and in again one row lower, as a line of writing does,
// so the eight are one train: her engine in front, the caboose last, and one of them in a tunnel, where nobody sees it.
// The one that is open stands before the pink night a fight is lit by; the rest wait in the dark.
//
// They are the paintings the fight, the title and the pages have, set in a box of 81 by 62 and cut where only a part of one
// can be known at that size. Drawn in code is what no painting says: the letters, a card's frame, the map of a run, the hill.

import type { CSSProperties, ReactNode } from "react";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { FLAT_BOX, art, figureSheet, figureUrl, pagePicture } from "./art.tsx";
import { MENU_CAR } from "./front.ts";
import { mix } from "./sheet/draw.tsx";
import { ART } from "./shape.tsx";
import { SIZES } from "./sizes.tsx";
import { INK, STOCK } from "./skin.tsx";

/** The box a picture is told in, whatever its size on the page; the row its wheels stand on, and the row of the couplings. */
const BOX = { w: 81, h: 62 } as const;
const RAIL = 57;
const COUPLED = 49.8;
/** As far as anything is drawn past the box: the tab cuts it at the shelf's edges. */
const FAR = { from: -80, to: 161 } as const;

const pc = (share: number): string => `${Math.round(share * 1e4) / 100}%`;

// ---- what is painted ---------------------------------------------------------------------------------------------------

/**
 * A painting in the box: the left edge of its painted part, how wide that part is, and the row it stands on. `top`, `front`:
 * how much of it is shown, from its top and from its left. `turned`: left for right.
 */
export type Put = { readonly of: string; readonly x: number; readonly w: number; readonly foot?: number; readonly top?: number; readonly front?: number; readonly turned?: true };

/** A painting's address and where on its sheet it is; null in a build without it. */
export function paintingOf(of: string): { readonly url: string; readonly w: number; readonly h: number; readonly box: readonly [number, number, number, number] } | null {
  const whole = (s: { readonly w: number; readonly h: number }) => ({ w: s.w, h: s.h, box: [0, 0, s.w, s.h] as const });
  const sheet = of === ART.flat ? whole(FLAT_BOX) : of === ART.menu ? whole(MENU_CAR) : of.startsWith("relic/") ? (SIZES[of.replace("/", ".")] ?? null) : figureSheet(of, "idle");
  const url = of === ART.menu ? (pagePicture("menu_car") ?? null) : of.startsWith("relic/") ? art.picture(of) : figureUrl(of, "idle");
  return sheet === null || url === null ? null : { url, w: sheet.w, h: sheet.h, box: sheet.box };
}

function Painted({ of, x, w, foot = RAIL, top = 1, front = 1, turned }: Put) {
  const p = paintingOf(of);
  if (p === null) return null;
  const [l, t, r, b] = p.box, wide = (r - l) * front, high = (b - t) * top, k = w / (r - l);
  const place: CSSProperties = { left: pc(x / BOX.w), top: pc((foot - high * k) / BOX.h), width: pc((wide * k) / BOX.w), height: pc((high * k) / BOX.h) };
  return (
    <span className="lt-put" style={{ ...place, ...(turned === undefined ? {} : { transform: "scaleX(-1)" }) }}>
      <Picture url={p.url} style={{ position: "absolute", maxWidth: "none", left: pc(-l / wide), top: pc(-t / high), width: pc(p.w / wide), height: pc(p.h / high) }} />
    </span>
  );
}

// ---- what is drawn -----------------------------------------------------------------------------------------------------

const Drawn = (props: { readonly children: ReactNode; readonly className?: string }) => (
  <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} className={props.className}>
    {props.children}
  </svg>
);

/** One of her cards, as the hand holds it: what it costs, its painting over the stub, and the two wheels of the carriage it becomes. */
function Ticket(props: { readonly x: number; readonly y: number; readonly w: number; readonly turn: number; readonly stock: string; readonly night: string; readonly card?: string }) {
  const { x, y, w } = props, url = props.card === undefined ? null : art.picture(`card/${props.card}`);
  return (
    <span className="lt-ticket" style={{ left: pc(x / BOX.w), top: pc(y / BOX.h), width: pc(w / BOX.w), height: pc((w * 1.4) / BOX.h), transform: `rotate(${props.turn}deg)`, background: props.stock }}>
      <span style={{ background: props.night }}>{url !== null && <Picture url={url} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />}</span>
      <svg viewBox="0 0 30 42" fill="none" stroke={INK.plum}>
        <path d="M0 26H30" strokeWidth="1.2" strokeDasharray="2 1.2" />
        <path d="M5.2 36.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M20.2 36.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0" strokeWidth="1.4" />
        <circle cx="7.5" cy="7.5" r="4.6" fill={INK.lemon} strokeWidth="1.3" />
        <rect x=".6" y=".6" width="28.8" height="40.8" rx="2.4" stroke={INK.bone} strokeWidth="2.2" />
      </svg>
    </span>
  );
}

/** The hill of an unknown stop, as the chart has it (sheet/pictures.tsx), in the facets of the rocks beside the line. */
const HILL = {
  round: "M-24 58L-15 38L-3 23L11 11L27 1L42 -4L59 0L73 9L85 22L95 38L104 58Z",
  faces: [
    ["M11 11L27 1L42 -4L59 0L51 7L31 11Z", mix(INK.plumLight, INK.bone, 0.52)],
    ["M-15 38L-3 23L11 11L31 11L19 29L5 43Z", mix(INK.plumLight, INK.bone, 0.38)],
    ["M59 0L73 9L85 22L63 21L51 7Z", mix(INK.plumLight, INK.bone, 0.38)],
    ["M31 11L51 7L63 21L57 44L26 46L19 29Z", mix(INK.plumLight, INK.wash, 0.24)],
    ["M22 58L26 46L57 44L60 58Z", mix(INK.plum, INK.plumLight, 0.3)],
  ],
  /** The middle of each of its two mouths. */
  mouths: [-8.5, 89.5],
} as const;
const ASKS = "M30.5 17Q30.5 6.5 41 6.5Q52 6.5 52 16Q52 22.5 45.5 26Q41 28.5 41 35.5";

const Hill = (
  <Drawn>
    <g strokeLinejoin="round">
      <path d={HILL.round} fill={INK.plumLight} stroke={INK.plum} strokeWidth="2.4" />
      {HILL.faces.map(([d, ink]) => (
        <path key={d} d={d} fill={ink} />
      ))}
    </g>
    {HILL.mouths.map((x) => (
      <g key={x} transform={`translate(${x} 0)`} stroke={INK.plum}>
        <path d="M-11.5 58.5V44Q-11.5 30.5 0 30.5Q11.5 30.5 11.5 44V58.5Z" fill={INK.steel} strokeWidth="1.6" />
        <path d="M-9 34.5L-5.5 38M0 30.5V35M9 34.5L5.5 38M-11.5 46H-7.5M11.5 46H7.5" />
        <path d="M-7.3 58.5V44.5Q-7.3 35 0 35Q7.3 35 7.3 44.5V58.5Z" className="lt-dark" />
      </g>
    ))}
    <path d={`M${FAR.from} ${COUPLED}H-9M90 ${COUPLED}H${FAR.to}`} className="lt-bar" />
    <path d={`M${FAR.from} ${RAIL + 0.9}H-6M87 ${RAIL + 0.9}H${FAR.to}`} className="lt-steel" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={ASKS} stroke={INK.plum} strokeWidth="12" />
      <circle cx="41" cy="47" r="6.4" fill={INK.plum} />
      <path d={ASKS} stroke={INK.bone} strokeWidth="7" />
      <circle cx="41" cy="47" r="4.1" fill={INK.bone} />
    </g>
  </Drawn>
);

/** The way of a run: its stops from the first to the Devil's flag, on a sheet that is folded in three. */
const RunSheet = (
  <Drawn>
    <g transform="rotate(-3 38 32)" stroke={INK.plum} strokeLinejoin="round">
      <path d="M13 18H63V43H13Z" fill={INK.bone} strokeWidth="1.6" />
      <path d="M29.7 19V42M46.3 19V42" stroke={INK.boneDim} strokeWidth="1.2" />
      <path d="M18 37L27 27L38 34L48 24L57 28" fill="none" strokeWidth="2" strokeDasharray="3 1.8" />
      <path d="M18 34.3a2.7 2.7 0 1 0 .1 0M27 24.3a2.7 2.7 0 1 0 .1 0M38 31.3a2.7 2.7 0 1 0 .1 0M48 21.3a2.7 2.7 0 1 0 .1 0" fill={INK.plum} stroke="none" />
      <path d="M57 30V20L51.5 22.6L57 25.2" fill={INK.raspberry} stroke={INK.raspberry} strokeWidth="1.4" />
    </g>
  </Drawn>
);

/** The light of the lantern Clinker has up on the coal. */
const Glow = <span className="lt-glow" />;

const Letters = (
  <Drawn>
    <text x="40.5" y="34.2" textAnchor="middle" fill={INK.bone}>
      A–Z
    </text>
  </Drawn>
);

// ---- the train ---------------------------------------------------------------------------------------------------------

type Load = readonly (Put | { readonly id: string; readonly drawn: ReactNode })[];
/** A vehicle: what is laid on it from behind to the front, and from where to where the coupling runs behind it. */
type Vehicle = { readonly load: Load; readonly coupled?: { readonly from?: number; readonly to?: number } };

const FLAT: Put = { of: ART.flat, x: -9, w: 99 };
/** Daisy stands on her engine's footplate where a fight has her (layout.tsx `DECK`), a little larger, or she is a speck. */
const ENGINE: Load = [{ of: ART.engine, x: -18.5, w: 157, front: 0.727 }, { of: ART.hero, x: 69.6, w: 26, foot: 36.7 }];

export const SHELF: Readonly<Record<string, Vehicle>> = {
  how: { load: ENGINE, coupled: { from: 60 } },
  cards: {
    load: [
      FLAT,
      { id: "left", drawn: <Ticket x={14} y={2} w={27} turn={-13} stock={STOCK.jade} night={INK.plum} /> },
      { id: "right", drawn: <Ticket x={40} y={2} w={27} turn={13} stock={STOCK.lemon} night={INK.plum} /> },
      { id: "middle", drawn: <Ticket x={25.5} y={-4} w={30} turn={0} stock={STOCK.azure} night={INK.plum} card="cow_tipping" /> },
    ],
  },
  foes: { load: [{ of: "yard_bull", x: 3, w: 76, foot: 46.5, top: 0.62 }, FLAT] },
  relics: { load: [FLAT, { of: "relic/pressure_gauge", x: -1, w: 28, foot: 42 }, { of: "relic/asbestos_gloves", x: 53, w: 32, foot: 42 }, { of: "relic/brass_bell", x: 19, w: 40, foot: 42 }] },
  events: { load: [{ id: "hill", drawn: Hill }] },
  words: { load: [{ of: ART.menu, x: -12, w: 105 }, { id: "letters", drawn: Letters }] },
  hints: { load: [{ id: "glow", drawn: Glow }, { of: "stoker", x: 12, w: 45, foot: 36, top: 0.62, turned: true }, { of: "relic/cab_lantern", x: 54, w: 18, foot: 35 }, { of: ART.car("coal_shovel"), x: -12, w: 105 }] },
  plan: { load: [{ of: ART.caboose, x: -9, w: 99 }, { id: "sheet", drawn: RunSheet }], coupled: { to: 40 } },
};

/** The names the wiki asks for them by (wiki/entries.ts `sections`, `drawn`). */
const NAME = /^section\/(\w+)$/;

/** The vehicle of a section, in a box of `w` by `h`; null for a picture that is none. */
export function OnShelf(props: { readonly pic: string }) {
  const v = SHELF[NAME.exec(props.pic)?.[1] ?? ""];
  if (v === undefined) return null;
  const { from = FAR.from, to = FAR.to } = v.coupled ?? {};
  return (
    <span className="lt-shelf" aria-hidden="true">
      <span className="lt-sky" />
      <Drawn>
        <path d={`M${from} ${COUPLED}H${to}`} stroke={INK.plum} strokeWidth="4.4" />
        <path d={`M${from} ${COUPLED}H${to}`} className="lt-bar" />
        <path d={`M${FAR.from} ${RAIL + 3.4}H${FAR.to}`} className="lt-ties" />
        <path d={`M${FAR.from} ${RAIL + 0.9}H${FAR.to}`} className="lt-steel" />
      </Drawn>
      <span className="lt-load">{v.load.map((l) => ("of" in l ? <Painted key={l.of} {...l} /> : <span key={l.id}>{l.drawn}</span>))}</span>
    </span>
  );
}

/** Whether a picture is one of the shelf's. */
export const isOnShelf = (pic: string): boolean => SHELF[NAME.exec(pic)?.[1] ?? ""] !== undefined;

/**
 * `ink`: the wiki's own, which only a skin names. The frame's filter dims the picture and draws a light round it; the sky and
 * the rail behind have none, so it stands on the load alone.
 */
export const shelfCss = (ink: { readonly ties: string; readonly night: string }): string => `
.wk .wk-tab { overflow-x: clip; }
.wk .wk-tab .wk-pic:has(> .lt-shelf) { filter: none; }
.wk .lt-shelf, .wk .lt-shelf svg, .wk .lt-load { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.wk .lt-load { filter: saturate(.85) brightness(.92) drop-shadow(0 0 1.2px color-mix(in srgb, var(--w-ink) 60%, transparent)); }
.wk .lt-put { position: absolute; overflow: hidden; }
.wk .lt-sky { position: absolute; inset: -9% -100% ${pc(1 - RAIL / BOX.h)}; background: linear-gradient(transparent 12%, ${INK.plumLight}6B); }
.wk .lt-bar { stroke: ${INK.slate}; stroke-width: 2; }
.wk .lt-steel { stroke: ${INK.slate}; stroke-width: 1.8; }
.wk .lt-ties { stroke: ${ink.ties}; stroke-width: 2.6; stroke-dasharray: 6 4.5; }
.wk .lt-dark { fill: var(--w-deep); }
.wk .lt-shelf text { font-family: var(--font-display); font-weight: 900; font-size: 29px; }
.wk .lt-ticket { position: absolute; transform-origin: 50% 100%; border-radius: 9% / 6.5%; box-shadow: 0 0 0 .8px ${INK.plum}; overflow: hidden; }
.wk .lt-ticket > span { position: absolute; inset: 0 0 38%; }
.wk .lt-glow { position: absolute; left: 41%; top: -30%; width: 66%; height: 86%; background: radial-gradient(closest-side, ${INK.lemon}D0, ${INK.lemon}55 40%, transparent); }
.wk .wk-on .lt-sky { background: radial-gradient(38% 100% at 50% 100%, ${ink.night}, color-mix(in srgb, ${ink.night} 45%, ${INK.plumLight}) 50%, transparent); }
.wk .wk-on .lt-load { filter: none; }
.wk .wk-on :is(.lt-bar, .lt-steel) { stroke: ${INK.steel}; }
.wk .wk-on .lt-ties { stroke: ${INK.plumLight}; }
@media (hover: hover) { .wk .wk-tab:hover .lt-load { filter: none; } .wk .wk-tab:hover :is(.lt-bar, .lt-steel) { stroke: ${INK.steel}; } }
`;
