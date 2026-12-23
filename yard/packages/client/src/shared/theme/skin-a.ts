// Skin A, ink and one lamp (SPEC §9, docs/yard/noir/style/packet-A.md): every
// value skin A draws with. The type and the binding are in skin.ts.

import type { Skin } from "./skin.ts";
import { LATER } from "./later.ts";

const INK = "#0F0D0C";
const PAPER = "#EFE4CB";
const AMBER = "#E8931C";
const RED = "#A3161A";
const GREEN = "#8FC43A";
/** The act's spot, wherever it is on screen (css.ts redefines --spot per act). */
const SPOT = "var(--spot)";
const NONE = "transparent";

export const skinA: Skin = {
  id: "A",
  // owner 2026-12-03: "I love the vibrancy of B I just wish it weren't so busy". The pictures are style B's.
  art: "B",
  parts: { endTurn: "box", energy: "ring", cardFrame: "shape", backdrop: "drawn", plates: "panel" },
  // owner 2026-12-02, brand.md: HYPERDRAFT in capitals.
  // The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark").
  // HARROW, 1931 is 4.07 em in League Gothic at 0.02 em of tracking, rounded up.
  title: { brand: "HYPERDRAFT YARD", name: "Harrow, 1931", nameEm: 4.1, cover: INK },
  wikiHref: "wiki/index.html",
  color: {
    ink: INK,
    paper: PAPER,
    onPaper: INK,
    ground: INK,
    line: PAPER,
    shadow: INK,
    mark: INK,
    hot: { fill: PAPER, text: INK },
    key: "#0000FF",
    // Contrast (SPEC §9.1): paper on red 6.19, ink on red 2.48, so Act 2's marks on ink are paper.
    acts: {
      1: { spot: AMBER, onSpot: INK, spotOnInk: AMBER },
      2: { spot: RED, onSpot: PAPER, spotOnInk: PAPER },
      3: { spot: GREEN, onSpot: INK, spotOnInk: GREEN },
      4: { spot: GREEN, onSpot: INK, spotOnInk: GREEN },
      none: { spot: PAPER, onSpot: INK, spotOnInk: PAPER },
    },
    plate: { fill: PAPER, text: INK, frame: INK, hp: INK, trough: NONE, back: "transparent" },
    button: { fill: INK, text: PAPER, frame: PAPER },
    card: {
      fill: PAPER,
      text: INK,
      frame: INK,
      cost: { fill: INK, text: PAPER, ring: INK },
      band: { fill: INK, text: PAPER },
      back: { fill: INK, text: PAPER },
      // Skin A says a card's type by its frame's shape; the bars are not drawn.
      bar: { attack: { fill: PAPER, text: INK }, skill: { fill: PAPER, text: INK }, habit: { fill: PAPER, text: INK }, junk: { fill: PAPER, text: INK } },
      // A marked rarity's frame and corner (card/rarity.tsx): steel for an uncommon, the act's spot for a rare, so the
      // interface stays one hue (the amber in Acts 2 and 3 made it two; tidy, 2026-12-06).
      rarity: { uncommon: { fill: "#8E9AA6", text: INK, frame: "#8E9AA6" }, rare: { fill: "var(--spot)", text: "var(--on-spot)", frame: "var(--spot)" } },
    },
    step: {
      done: { fill: PAPER, text: INK },
      now: { fill: PAPER, text: INK, ring: PAPER, halo: SPOT },
      wait: { fill: INK, text: PAPER },
      band: `${INK}E6`,
      tray: PAPER,
      join: PAPER,
      joinDone: SPOT,
      // Ink and paper: the burst takes the tile's own text colour, ink on a paper tile and paper on an ink one.
      mark: "currentColor",
    },
    // Skin A draws neither B's starburst nor its pennant; these keep the type whole.
    burst: { fill: AMBER, ring: PAPER, shadow: INK, numeral: INK, outline: PAPER, numeralShadow: INK, light: PAPER, shade: INK },
    pennant: { fill: INK, text: PAPER, shadow: INK, light: PAPER, shade: INK, hot: PAPER, onHot: INK, off: INK, onOff: PAPER },
    // Ink and paper, the act's spot on what changes the case and on a status that helps; no offset copy.
    symbol: {
      offset: null,
      harm: { fill: PAPER, text: INK, rim: INK, glyph: INK },
      self: { fill: INK, text: PAPER, rim: PAPER, glyph: PAPER },
      board: { fill: PAPER, text: INK, rim: INK, glyph: INK },
      case: { fill: SPOT, text: INK, rim: INK, glyph: INK },
      none: { fill: NONE, text: PAPER, rim: PAPER, glyph: PAPER },
      hurt: { fill: PAPER, text: INK, rim: INK, glyph: INK },
      help: { fill: INK, text: PAPER, rim: SPOT, glyph: PAPER },
      pip: { on: SPOT, ghost: SPOT, ring: INK },
      aim: { ring: SPOT, line: SPOT, tag: SPOT, halo: PAPER },
      ring: INK,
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
    flash: 1,
    bystander: 0.86,
    waiting: 0.2,
    // A's one spot colour stands where B's yellow does; the cut dips to A's ink.
    rim: AMBER,
    dip: INK,
    later: LATER,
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
  radius: 0,
  cardRadius: 0,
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
  layer: { stage: 0, live: 10, preview: 20, flight: 30, inspect: 40, dialog: 50, tip: 55, announce: 60 },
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
