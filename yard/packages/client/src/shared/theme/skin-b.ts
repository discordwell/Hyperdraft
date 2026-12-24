// Skin B, the pulp cover cleared out: every value skin B draws with, in this
// one file, so the palette can be reset here without touching a component. The
// type and the binding are in skin.ts.
//
// owner 2026-12-03, on style B: "I love the vibrancy of B I just wish it weren't so busy"; shown the cleared
// screens: "that's fine". Then: "maybe a bit less orange--for whatever reason all of your designs are primarily
// orange/black. Go for authentic pupl novel cover". The colours below are B3's corrected palette
// (art-runs/yard-noir/style/B3/scripts/compose.py NEW: pulp red and lemon yellow as the covers' mastheads use them,
// warm paper, soft black, charcoal and greyed slate for the cool side). A probe is still matching them to real
// 1930s covers; when it lands, its values replace these and nothing else changes.
//
// Flat panels and plates: no hatching, no scribble texture, no paper grain (the busy part of B as first shown). The
// two painted exceptions the owner kept, END TURN's pennant and the energy starburst, take their colours from here.

import type { Skin } from "./skin.ts";
import { skinA } from "./skin-a.ts";
import { LATER } from "./later.ts";

// B3's palette (compose.py NEW), by its own names.
const RED = "#D2312B";
const YELLOW = "#F2D03C";
const CREAM = "#F3ECDA";
const PAPER = "#F6F1E3";
const CHARCOAL = "#26272B";
const INK = "#1D1A19";
const SLATE = "#3E5268";
const SLATE_DARK = "#253140";
const DEEP_RED = "#7E2420";
/** The harm chip's red: RED a shade deeper, for a cream number at 4.5:1 or more. */
const CHIP_RED = "#C62C27";
const GREY = "#8A8D90";
// Two the interface needs that B3 does not name: a third card type's bar, and Act 3's spot (not in the client's Act 1).
const GREEN = "#3D6B45";
// A rarity's inks (card/rarity.tsx): blue and a printed gold, Slay the Spire's uncommon and rare. An uncommon's frame
// is a middle blue, a middle grey in greyscale between the slate frame and the gold (luminance 0.03, 0.18, 0.40), so a
// hand's overlapped left edges part the three without colour: the light steel frame was the gold's grey (0.44 to 0.40)
// and 1.8:1 on the cream face (the tidy look, 2026-12-06). Its corner stays light, a pale blue, so it stands off the
// type's bar under it in greyscale as the gold corner does.
const BLUE = "#3F78B0";
const PALE_BLUE = "#A6C8EA";
// The gold's hue (46 degrees) stays out of the palette check's orange (15 to 45): at 42 it made a hand of rares 2.1%
// orange (tidy, 2026-12-06); its depth, not its hue, parts it from the cost disc's lemon.
const GOLD = "#C9A52C";
const LIME = "#8FC43A";
/** B3's case band rule: cream at 150 of 255 (compose.py case_track). */
const LINE = `${CREAM}96`;

export const skinB: Skin = {
  ...skinA,
  id: "B",
  art: "B",
  title: { ...skinA.title, cover: "#1D091AF0" },
  // owner 2026-12-03: "I like the more stylised End Turn banner and 3/3": B's pennant and starburst as first shown.
  parts: { endTurn: "pennant", energy: "burst", cardFrame: "bar", backdrop: "whole", plates: "bare" },
  color: {
    ink: SLATE_DARK,
    paper: CREAM,
    onPaper: INK,
    ground: CHARCOAL,
    line: LINE,
    shadow: `${CHARCOAL}B3`,
    mark: RED,
    hot: { fill: RED, text: CREAM },
    key: "#0000FF",
    acts: {
      1: { spot: YELLOW, onSpot: SLATE_DARK, spotOnInk: YELLOW },
      // Act 2 is not in the client yet; cream on pulp red is 4.2, so its spot is the deep red.
      2: { spot: DEEP_RED, onSpot: CREAM, spotOnInk: CREAM },
      3: { spot: LIME, onSpot: INK, spotOnInk: LIME },
      4: { spot: LIME, onSpot: INK, spotOnInk: LIME },
      none: { spot: CREAM, onSpot: INK, spotOnInk: CREAM },
    },
    // B3's health bar (compose.py bar): a slate trough in a cream rule, red fill, cream numerals.
    plate: { fill: SLATE_DARK, text: CREAM, frame: LINE, hp: RED, trough: CHARCOAL, back: `${SLATE_DARK}D9` },
    button: { fill: SLATE_DARK, text: CREAM, frame: LINE },
    // B3's card (compose.py card): slate frame, cream face, red title band, cost disc yellow in a slate ring, a type
    // tag red for an Attack and slate for a Skill.
    card: {
      fill: CREAM,
      text: INK,
      frame: SLATE_DARK,
      cost: { fill: YELLOW, text: SLATE_DARK, ring: SLATE_DARK },
      band: { fill: SLATE_DARK, text: CREAM },
      // B3's card back (compose.py card_back): deep red, a yellow diamond.
      back: { fill: DEEP_RED, text: YELLOW },
      bar: { attack: { fill: RED, text: CREAM }, skill: { fill: SLATE, text: CREAM }, habit: { fill: GREEN, text: CREAM }, junk: { fill: GREY, text: INK } },
      // A marked rarity's corner and frame (card/rarity.tsx; tidy, 2026-12-06): an uncommon's corner pale blue with its
      // diamond in slate, its frame a middle blue; a rare's both a printed gold, a shade deeper than the cost disc's
      // lemon so the two never read as one, its star in ink.
      rarity: { uncommon: { fill: PALE_BLUE, text: SLATE_DARK, frame: BLUE }, rare: { fill: GOLD, text: INK, frame: GOLD } },
    },
    // B3's case track (compose.py case_track) as ui-v2's band draws it (final/tools/screen.css #band): solved yellow,
    // open cream in a red ring with a yellow halo, locked slate, on a slate panel; a tray's rim and the joins cream, a
    // chevron yellow once the beat before it is done.
    step: {
      done: { fill: YELLOW, text: SLATE_DARK },
      now: { fill: CREAM, text: INK, ring: RED, halo: YELLOW },
      wait: { fill: SLATE, text: CREAM },
      band: `${SLATE_DARK}F0`,
      tray: LINE,
      join: CREAM,
      joinDone: YELLOW,
      mark: RED,
    },
    // B's 3/3 as first shown (B/scripts/paint.py burst, B3 energy()): a yellow star in a red ring on a dark offset,
    // red numerals outlined in paper with a dark offset.
    burst: { fill: YELLOW, ring: RED, shadow: CHARCOAL, numeral: RED, outline: PAPER, numeralShadow: CHARCOAL, light: PAPER, shade: CHARCOAL },
    // B's END TURN as first shown (paint.py ribbon, B3 piles()): a red pennant, yellow letters on a dark offset. Armed
    // to kill, it turns yellow with deep red letters; disabled, slate.
    pennant: { fill: RED, text: YELLOW, shadow: CHARCOAL, light: PAPER, shade: CHARCOAL, hot: YELLOW, onHot: DEEP_RED, off: SLATE, onOff: CREAM },
    // ui-v2's chips (final/tools/screen.css): red costs you, slate hardens the enemy, paper moves people, yellow is the
    // case, a dashed rim does nothing now; a status that hurts its owner is paper in a red rim, one that helps slate in
    // a yellow rim. Every symbol has a charcoal copy under it, offset, for the pulp-cover look.
    symbol: {
      offset: CHARCOAL,
      // A shade deeper than the pulp red, so its cream number reads 4.7:1 (on RED it was 4.2; screen look 1, defect 12).
      harm: { fill: CHIP_RED, text: CREAM, rim: CREAM, glyph: CREAM },
      self: { fill: SLATE, text: CREAM, rim: CREAM, glyph: CREAM },
      board: { fill: PAPER, text: INK, rim: INK, glyph: INK },
      case: { fill: YELLOW, text: SLATE_DARK, rim: SLATE_DARK, glyph: SLATE_DARK },
      // Nearly opaque: over the cellar's cream wall the half-clear fill left its cream rim and number at 2.1:1.
      none: { fill: `${SLATE_DARK}E0`, text: CREAM, rim: CREAM, glyph: CREAM },
      hurt: { fill: PAPER, text: INK, rim: RED, glyph: RED },
      help: { fill: SLATE, text: CREAM, rim: YELLOW, glyph: CREAM },
      pip: { on: YELLOW, ghost: YELLOW, ring: SLATE_DARK },
      // Mock a1-aim-next (notes/design-v2/additions): a red ring under the target with a cream halo, a red dashed line
      // to its chest, the tag yellow-rimmed.
      aim: { ring: RED, line: RED, tag: YELLOW, halo: CREAM },
      ring: CHARCOAL,
    },
  },
  stage: {
    // B3's rain (compose.py RAIN_RGB): the new light's warm white.
    rain: "#ECE8DC",
    shade: CHARCOAL,
    shadeAlpha: 0.6,
    shadow: INK,
    shadowAlpha: 0.55,
    pool: PAPER,
    poolAlpha: 0.14,
    panel: `${SLATE_DARK}E6`,
    // A hit lights the painted figure toward the paper; it stays a painting, not a cut-out.
    flash: 0.5,
    bystander: 0.86,
    waiting: 0.2,
    // ui-v2 D12: "a thin yellow rim"; the cut dips to the band's slate (ui-v2 section 9: "Dip to SLATE_DARK").
    rim: YELLOW,
    dip: SLATE_DARK,
    later: LATER,
  },
  radius: 6,
  cardRadius: 9,
};
