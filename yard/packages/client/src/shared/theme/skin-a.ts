// Skin A, ink and one lamp (SPEC §9, docs/yard/noir/style/packet-A.md): the one
// source of every colour, face, size, line and motion the client draws. React
// reads it as CSS custom properties (css.ts); Pixi imports this object. Another
// style pick replaces this file, glyphs.ts and the catalog's stand-ins, and
// nothing else. A lint (test/shared/no-literal-colours.test.ts) fails any
// colour literal in src/ outside this folder.

import type { ActNo } from "@yard/core";

/** The act whose spot is on screen; "none" is Room 9, which shows no spot (SPEC §7.8). */
export type SpotAct = ActNo | "none";

export type SpotSet = {
  /** The act's one colour: the lamp, today, selection, the red-pencil ring. */
  readonly spot: string;
  /** Text and glyphs on a spot fill. */
  readonly onSpot: string;
  /** Spot-coloured text or thin marks on ink. */
  readonly spotOnInk: string;
};

export type Skin = {
  readonly id: "A";
  /**
   * The art style whose pictures the client shows: scripts/sync-art.ts copies its finals into `public/art/<art>/`.
   * owner 2026-12-03, choosing the art: "I love the vibrancy of B I just wish it weren't so busy" (style B, cleared).
   */
  readonly art: "A" | "B" | "C" | "D";
  readonly title: {
    /** owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals. */
    readonly brand: string;
    readonly name: string;
    readonly place: string;
  };
  /** The wiki, relative to the page, so the static site works from any subpath (SPEC §7.9). */
  readonly wikiHref: string;
  readonly color: {
    readonly ink: string;
    readonly paper: string;
    /** Never drawn: the matte key for sprites. */
    readonly key: string;
    readonly acts: { readonly [A in SpotAct]: SpotSet };
  };
  /**
   * Every colour the stage draws over the picture (the maintainer's ruling, 2026-12-03: the background is shown whole
   * behind the whole encounter screen), so a later step sets the values here and touches no component. owner
   * 2026-12-03: "maybe a bit less orange--for whatever reason all of your designs are primarily orange/black. Go for
   * authentic pupl novel cover"; the palette that answers it is still being matched, so these stay tokens.
   */
  readonly stage: {
    /** Rain streaks and splashes: the scene's light. */
    readonly rain: string;
    /** The shade that rises over the picture's foot behind the hand, and the ground below the picture's bottom edge. */
    readonly shade: string;
    /** The shade's strength where the bottom band starts and below (0 to 1). */
    readonly shadeAlpha: number;
    /** The contact shadow under each figure's feet, and its strength. */
    readonly shadow: string;
    readonly shadowAlpha: number;
    /** The lamp's pool on the floor around the figure it finds, and its strength. */
    readonly pool: string;
    readonly poolAlpha: number;
    /** The backing behind interface text that used to stand on flat ink (CSS colour; may carry alpha). */
    readonly panel: string;
  };
  readonly font: { readonly display: string; readonly body: string; readonly type: string };
  readonly fontSize: {
    readonly "2xs": number;
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
    readonly num: number;
    readonly title: number;
  };
  readonly lineHeight: number;
  readonly trackDisplay: string;
  readonly stroke: { readonly hair: number; readonly base: number; readonly heavy: number };
  readonly cornerCut: number;
  readonly shadowHard: { readonly x: number; readonly y: number };
  readonly edgeRough: number;
  /** Packet A forbids paper texture and grain; another skin may set an image or a filter. */
  readonly textureSurface: string;
  readonly grain: string;
  /** How light falls off in the stand-ins drawn in code: "bands" of flat inks, or "smooth" gradients. Packet A has no gradients. */
  readonly lightFalloff: "bands" | "smooth";
  readonly time: { readonly cut: number; readonly fast: number; readonly base: number; readonly slow: number; readonly beat: number };
  readonly ease: { readonly out: string; readonly in: string; readonly snap: string };
  readonly motion: {
    readonly hitStopBase: number;
    readonly hitStopPerPoint: number;
    readonly hitStopMax: number;
    readonly shake: number;
    readonly knockback: number;
    readonly knockbackEase: number;
    readonly breathScale: number;
    readonly breathPeriod: number;
    readonly enemyTurnCap: number;
    readonly flashesPerSecond: number;
  };
  readonly gutter: number;
  readonly card: { readonly wide: { readonly w: number; readonly h: number }; readonly narrow: { readonly w: number; readonly h: number } };
  readonly tapMin: number;
  readonly layer: {
    readonly stage: number;
    readonly live: number;
    readonly preview: number;
    readonly flight: number;
    readonly inspect: number;
    readonly dialog: number;
    readonly announce: number;
  };
  readonly audio: {
    readonly musicLufs: number;
    readonly ambienceLufs: number;
    readonly truePeak: number;
    readonly effectPeak: number;
    readonly uiPeak: number;
    readonly gain: { readonly master: number; readonly music: number; readonly ambience: number; readonly effects: number; readonly ui: number };
    readonly duckMusic: { readonly db: number; readonly downMs: number; readonly upMs: number };
    readonly musicCrossfade: number;
    readonly voices: { readonly effects: number; readonly ui: number };
  };
};

const INK = "#0F0D0C";
const PAPER = "#EFE4CB";
const AMBER = "#E8931C";
const RED = "#A3161A";
const GREEN = "#8FC43A";

export const skinA: Skin = {
  id: "A",
  // owner 2026-12-03: "I love the vibrancy of B I just wish it weren't so busy". The pictures are style B's.
  art: "B",
  // owner 2026-12-02, brand.md: HYPERDRAFT in capitals. Working title from the story bible (SPEC §1 #10).
  title: { brand: "HYPERDRAFT YARD", name: "Four Dollars", place: "Harrow, 1931" },
  wikiHref: "wiki/index.html",
  color: {
    ink: INK,
    paper: PAPER,
    key: "#0000FF",
    // Contrast (SPEC §9.1): paper on red 6.19, ink on red 2.48, so Act 2's marks on ink are paper.
    acts: {
      1: { spot: AMBER, onSpot: INK, spotOnInk: AMBER },
      2: { spot: RED, onSpot: PAPER, spotOnInk: PAPER },
      3: { spot: GREEN, onSpot: INK, spotOnInk: GREEN },
      none: { spot: PAPER, onSpot: INK, spotOnInk: PAPER },
    },
  },
  stage: {
    // B3's rain (art-runs/yard-noir/style/B3/scripts/compose.py RAIN_RGB): the new light's warm white.
    rain: "#ECE8DC",
    shade: INK,
    shadeAlpha: 0.6,
    shadow: INK,
    shadowAlpha: 0.55,
    pool: PAPER,
    poolAlpha: 0.14,
    panel: `${INK}E6`,
  },
  font: {
    display: `"League Gothic", "Arial Narrow", system-ui, sans-serif`,
    body: `"Source Serif 4", Georgia, serif`,
    type: `"Courier Prime", ui-monospace, monospace`,
  },
  fontSize: { "2xs": 11, xs: 12, sm: 13, md: 14, lg: 18, xl: 24, num: 40, title: 64 },
  lineHeight: 1.25,
  trackDisplay: "0.02em",
  stroke: { hair: 1.5, base: 3, heavy: 5 },
  cornerCut: 6,
  shadowHard: { x: 4, y: 5 },
  edgeRough: 1.2,
  textureSurface: "none",
  grain: "none",
  lightFalloff: "bands",
  time: { cut: 0, fast: 120, base: 200, slow: 350, beat: 600 },
  ease: {
    out: "cubic-bezier(0.16, 1, 0.3, 1)",
    in: "cubic-bezier(0.7, 0, 0.84, 0)",
    snap: "cubic-bezier(0.2, 1.4, 0.4, 1)",
  },
  motion: {
    hitStopBase: 40,
    hitStopPerPoint: 6,
    hitStopMax: 100,
    shake: 4,
    knockback: 20,
    knockbackEase: 300,
    breathScale: 0.012,
    breathPeriod: 3200,
    enemyTurnCap: 3000,
    flashesPerSecond: 3,
  },
  gutter: 16,
  card: { wide: { w: 152, h: 212 }, narrow: { w: 120, h: 180 } },
  tapMin: 44,
  layer: { stage: 0, live: 10, preview: 20, flight: 30, inspect: 40, dialog: 50, announce: 60 },
  audio: {
    musicLufs: -18,
    ambienceLufs: -18,
    truePeak: -1,
    effectPeak: -10,
    uiPeak: -16,
    gain: { master: -3, music: -6, ambience: -15, effects: 0, ui: -4 },
    duckMusic: { db: -7, downMs: 30, upMs: 300 },
    musicCrossfade: 700,
    voices: { effects: 3, ui: 1 },
  },
};

/** The skin the client draws with. A re-skin changes this binding. */
export const skin: Skin = skinA;

/** SPEC §9.6 motion.hitStop: 40 ms plus 6 ms per point, at most 100 ms. */
export function hitStop(amount: number): number {
  const m = skin.motion;
  return Math.min(m.hitStopMax, m.hitStopBase + m.hitStopPerPoint * Math.max(0, amount));
}

/** A #RRGGBB colour with an alpha from 0 to 1, as #RRGGBBAA. */
export function withAlpha(hex: string, a: number): string {
  const n = Math.round(Math.max(0, Math.min(1, a)) * 255);
  return `${hex.slice(0, 7)}${n.toString(16).padStart(2, "0").toUpperCase()}`;
}

/** A colour as a Pixi number (0xRRGGBB). */
export function pixiColor(hex: string): number {
  return Number.parseInt(hex.slice(1), 16);
}
