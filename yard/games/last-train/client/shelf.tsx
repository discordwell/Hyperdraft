// The shelf of the wiki as her train (skin-wiki.tsx `Pic`): eight vehicles on one rail, each loaded with what its section
// holds. The rail and the couplings run off both edges of the shelf and in again one row lower, as a line of writing does,
// so the eight are one train: her engine in front, the caboose last, and one of them in a tunnel, where nobody sees it.
// The one that is open stands before the pink night a fight is lit by; the rest wait in the dark.
//
// They are the paintings the fight, the title and the pages have, set in a box of 81 by 62 and cut where only a part of one
// can be known at that size. Drawn in code is what no painting says: the letters, a card's frame, the map of a run, the hill.

import type { CSSProperties, ReactNode } from "react";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import type { CardKey } from "../content/keys.ts";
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
 * how much of it is shown, from its top and from its left. `turned`: left for right. `light`: how much brighter than painted.
 */
export type Put = { readonly of: string; readonly x: number; readonly w: number; readonly foot?: number; readonly top?: number; readonly front?: number; readonly turned?: true; readonly light?: number };

/** A painting's address and where on its sheet it is; null in a build without it. */
function paintingOf(of: string): { readonly url: string; readonly w: number; readonly h: number; readonly box: readonly [number, number, number, number] } | null {
  const whole = (s: { readonly w: number; readonly h: number }) => ({ w: s.w, h: s.h, box: [0, 0, s.w, s.h] as const });
  const sheet = of === ART.flat ? whole(FLAT_BOX) : of === ART.menu ? whole(MENU_CAR) : of.startsWith("relic/") ? (SIZES[of.replace("/", ".")] ?? null) : figureSheet(of, "idle");
  const url = of === ART.menu ? (pagePicture("menu_car") ?? null) : of.startsWith("relic/") ? art.picture(of) : figureUrl(of, "idle");
  return sheet === null || url === null ? null : { url, w: sheet.w, h: sheet.h, box: sheet.box };
}

function Painted({ of, x, w, foot = RAIL, top = 1, front = 1, turned, light }: Put) {
  const p = paintingOf(of);
  if (p === null) return null;
  const [l, t, r, b] = p.box, wide = (r - l) * front, high = (b - t) * top, k = w / (r - l);
  const place: CSSProperties = { left: pc(x / BOX.w), top: pc((foot - high * k) / BOX.h), width: pc((wide * k) / BOX.w), height: pc((high * k) / BOX.h) };
  return (
    <span className="lt-put" style={{ ...place, ...(turned === undefined ? {} : { transform: "scaleX(-1)" }), ...(light === undefined ? {} : { filter: `brightness(${light})` }) }}>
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

/**
 * One of her cards, as the hand holds it: what it costs, its painting over the stub, and the two wheels of the carriage it
 * becomes. `at`: which part of the painting its window shows, as shares from its left and its top, and `near`: how many
 * times as large as the whole would be there.
 * `cost`: the disc with its number, the disc alone where a number would be a speck, or neither where another card lies on it.
 */
type Cut = { readonly card: CardKey; readonly at: readonly [x: number, y: number]; readonly near: number };
function Ticket(props: Cut & { readonly x: number; readonly y: number; readonly w: number; readonly turn: number; readonly stock: string; readonly cost: number | "disc" | "hidden" }) {
  const { x, y, w, cost, near, at } = props, url = art.picture(`card/${props.card}`);
  const shown: CSSProperties = { position: "absolute", maxWidth: "none", width: pc(near), height: pc(near), left: pc((1 - near) * at[0]), top: pc((1 - near) * at[1]), objectFit: "cover", objectPosition: `${pc(at[0])} ${pc(at[1])}` };
  return (
    <span className="lt-ticket" style={{ left: pc(x / BOX.w), top: pc(y / BOX.h), width: pc(w / BOX.w), height: pc((w * 1.4) / BOX.h), transform: `rotate(${props.turn}deg)`, background: props.stock }}>
      <span style={{ background: INK.plum }}>{url !== null && <Picture url={url} style={shown} />}</span>
      <svg viewBox="0 0 30 42" fill="none" stroke={INK.plum}>
        <path d="M0 26H30" strokeWidth="1.2" strokeDasharray="2 1.2" />
        <path d="M5.2 36.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M20.2 36.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0" strokeWidth="1.4" />
        {cost !== "hidden" && <circle cx="7.7" cy="7.7" r="5" fill={INK.lemon} strokeWidth="1.2" />}
        {typeof cost === "number" && (
          <text x="7.4" y="10.7" fontSize="8.6" textAnchor="middle" fill={INK.plum} stroke="none">
            {cost}
          </text>
        )}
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
const RunSheet = (props: { readonly at: string }) => (
  <Drawn>
    <g transform={`${props.at} rotate(-3 38 32)`} stroke={INK.plum} strokeLinejoin="round">
      <path d="M13 18H63V43H13Z" fill={INK.bone} strokeWidth="1.6" />
      <path d="M29.7 19V42M46.3 19V42" stroke={INK.boneDim} strokeWidth="1.2" />
      <path d="M18 37L27 27L38 34L48 24L57 28" fill="none" strokeWidth="2" strokeDasharray="3 1.8" />
      <path d="M18 34.3a2.7 2.7 0 1 0 .1 0M27 24.3a2.7 2.7 0 1 0 .1 0M38 31.3a2.7 2.7 0 1 0 .1 0M48 21.3a2.7 2.7 0 1 0 .1 0" fill={INK.plum} stroke="none" />
      <path d="M57 30V20L51.5 22.6L57 25.2" fill={INK.raspberry} stroke={INK.raspberry} strokeWidth="1.4" />
    </g>
  </Drawn>
);

/** The light of what Clinker has to say, behind him: low while its section is not the one that is open. */
const Glow = <span className="lt-glow" />;

/** What somebody on the train says, its corner drawn out toward a mouth at its left: a plate `w` by `h`, for a painting to stand in. */
const Says = (props: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => {
  const { x, y, w, h } = props;
  return (
    <Drawn>
      <path d={`M${x + 3} ${y}h${w - 6}q3 0 3 3v${h - 6}q0 3 -3 3h${6 - w}q-3 0 -3 -3V${y + 17}l-8 -4.5l8 -2.5V${y + 3}q0 -3 3 -3Z`} fill={INK.bone} stroke={INK.plum} strokeWidth="1.6" strokeLinejoin="round" />
    </Drawn>
  );
};

/** What every word of the game stands between, as the title's cars are lettered. */
const Letters = (props: { readonly size: number }) => (
  <Drawn>
    <text x="40.5" y={24.2 + 0.345 * props.size} fontSize={props.size} textAnchor="middle" fill={INK.bone}>
      A–Z
    </text>
  </Drawn>
);

// ---- the train ---------------------------------------------------------------------------------------------------------

type Load = readonly (Put | { readonly id: string; readonly drawn: ReactNode })[];
/**
 * A vehicle: what is laid on it from behind to the front, and from where to where the coupling runs behind it. `small`: what
 * it carries under `SMALL` px of height, on a phone: fewer things, each larger.
 */
type Vehicle = { readonly load: Load; readonly small?: Load; readonly coupled?: { readonly from?: number; readonly to?: number } };
const SMALL = 40;

const FLAT: Put = { of: ART.flat, x: -9, w: 99 };
/**
 * The locomotive to the end of its cab's roof, without the tender. Daisy stands on its footplate where a fight has her
 * (layout.tsx `DECK`), a little larger, or she is a speck. The black iron is lit, for the shelf is as dark as it is.
 */
const ENGINE: Load = [{ of: ART.engine, x: -18, w: 155, front: 0.752, light: 1.3 }, { of: ART.hero, x: 68.2, w: 28, foot: 37.1 }];
const GOODS: Put = { of: ART.menu, x: -12, w: 105 };
const CABOOSE: Put = { of: ART.caboose, x: -9, w: 99 };
/** Two are cards every deck begins with, whose paintings a fight has already: Daisy's head as it strikes, and the crate she holds against a blow. */
const COW: Cut = { card: "headbutt", at: [0.45, 0.21], near: 1.75 };
const CRATE: Cut = { card: "brace", at: [0.24, 0.3], near: 1.9 };
const FIREBOX: Cut = { card: "bellows", at: [0.96, 0.4], near: 1.3 };
const BELL = "relic/brass_bell", MAGNET = "relic/cow_magnet", CLOCK = "relic/company_time", LANTERN = "relic/cab_lantern", CLINKER = "stoker";

const SHELF: Readonly<Record<string, Vehicle>> = {
  how: { load: ENGINE, coupled: { from: 60 } },
  cards: {
    load: [
      FLAT,
      { id: "left", drawn: <Ticket {...CRATE} x={14} y={2} w={27} turn={-13} stock={STOCK.bone} cost="disc" /> },
      { id: "right", drawn: <Ticket {...FIREBOX} x={40} y={2} w={27} turn={13} stock={STOCK.lemon} cost="hidden" /> },
      { id: "middle", drawn: <Ticket {...COW} x={25.5} y={-4} w={30} turn={0} stock={STOCK.azure} cost={1} /> },
    ],
    // A phone's hand shows no paintings, so one is fetched for all three.
    small: [
      FLAT,
      { id: "left", drawn: <Ticket {...COW} at={[0.2, 0.2]} x={13} y={5} w={27} turn={-13} stock={STOCK.azure} cost="disc" /> },
      { id: "right", drawn: <Ticket {...COW} at={[0.62, 0.05]} x={41} y={5} w={27} turn={13} stock={STOCK.azure} cost="hidden" /> },
      { id: "middle", drawn: <Ticket {...COW} x={25.5} y={1} w={30} turn={0} stock={STOCK.azure} cost="disc" /> },
    ],
  },
  foes: { load: [{ of: "yard_bull", x: -4, w: 84, foot: 46.5, top: 0.56 }, FLAT] },
  relics: {
    load: [FLAT, { of: MAGNET, x: -6, w: 33, foot: 42 }, { of: CLOCK, x: 61, w: 21, foot: 42 }, { of: BELL, x: 22, w: 40, foot: 42 }],
    small: [FLAT, { of: MAGNET, x: -6, w: 37, foot: 43 }, { of: BELL, x: 37, w: 39, foot: 43 }],
  },
  events: { load: [{ id: "hill", drawn: Hill }] },
  words: { load: [GOODS, { id: "letters", drawn: <Letters size={29} /> }], small: [GOODS, { id: "letters", drawn: <Letters size={38} /> }] },
  // What he tells is a light: his lantern stands in his words.
  hints: {
    load: [{ id: "glow", drawn: Glow }, FLAT, { of: CLINKER, x: 1, w: 33, foot: 38, top: 0.6 }, { id: "says", drawn: <Says x={39} y={-5} w={34} h={32} /> }, { of: LANTERN, x: 49.4, w: 13.2, foot: 24.6 }],
    small: [{ id: "glow", drawn: Glow }, FLAT, { of: CLINKER, x: -5, w: 38, foot: 39, top: 0.56 }, { id: "says", drawn: <Says x={37} y={-4} w={41} h={36} /> }, { of: LANTERN, x: 49.6, w: 15.8, foot: 30.2 }],
  },
  plan: { load: [CABOOSE, { id: "sheet", drawn: <RunSheet at="translate(0 0)" /> }], small: [CABOOSE, { id: "sheet", drawn: <RunSheet at="translate(-7.6 -6.1) scale(1.2)" /> }], coupled: { to: 0 } },
};

/** The names the wiki asks for them by (wiki/entries.ts `sections`, `drawn`). */
const NAME = /^section\/(\w+)$/;

/** The vehicle of a section, in a box `h` px high; null for a picture that is none. */
export function OnShelf(props: { readonly pic: string; readonly h: number }) {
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
      <span className="lt-load">{((props.h < SMALL ? v.small : undefined) ?? v.load).map((l) => ("of" in l ? <Painted key={l.of} {...l} /> : <span key={l.id}>{l.drawn}</span>))}</span>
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
.wk .lt-load { filter: saturate(.72) brightness(.9) drop-shadow(0 0 1.2px color-mix(in srgb, var(--w-ink) 60%, transparent)); }
.wk .lt-put { position: absolute; overflow: hidden; }
.wk .lt-sky { position: absolute; inset: -9% -100% ${pc(1 - RAIL / BOX.h)}; background: linear-gradient(transparent 12%, ${INK.plumLight}6B); }
.wk .lt-bar { stroke: ${INK.slate}; stroke-width: 2; }
.wk .lt-steel { stroke: ${INK.slate}; stroke-width: 1.8; }
.wk .lt-ties { stroke: ${ink.ties}; stroke-width: 2.6; stroke-dasharray: 6 4.5; }
.wk .lt-dark { fill: var(--w-deep); }
.wk .lt-shelf text { font-family: var(--font-display); font-weight: 900; }
.wk .lt-ticket { position: absolute; transform-origin: 50% 100%; border-radius: 9% / 6.5%; box-shadow: 0 0 0 .8px ${INK.plum}; overflow: hidden; }
.wk .lt-ticket > span { position: absolute; inset: 0 0 38%; overflow: hidden; }
.wk .lt-glow { position: absolute; left: 12%; top: -22%; width: 90%; height: 92%; background: radial-gradient(closest-side, ${INK.lemon}B8, ${INK.lemon}66 40%, transparent); opacity: .8; }
.wk .wk-on .lt-glow { opacity: 1; }
.wk .wk-on .lt-sky { background: radial-gradient(38% 100% at 50% 100%, ${ink.night}, color-mix(in srgb, ${ink.night} 45%, ${INK.plumLight}) 50%, transparent); }
.wk .wk-on .lt-load { filter: none; }
.wk .wk-on :is(.lt-bar, .lt-steel) { stroke: ${INK.steel}; }
.wk .wk-on .lt-ties { stroke: ${INK.plumLight}; }
@media (hover: hover) { .wk .wk-tab:hover .lt-load { filter: none; } .wk .wk-tab:hover :is(.lt-bar, .lt-steel) { stroke: ${INK.steel}; } }
`;
