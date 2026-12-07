// The skin (SPEC §9): the one source of every colour, face, size, line and
// motion the client draws. React reads it as CSS custom properties (css.ts);
// Pixi imports `skin`. Each skin's values live in one file (skin-a.ts, skin-b.ts),
// so a palette is reset there and in no component. A lint
// (test/shared/theme.test.ts) fails any colour literal in src/ outside this
// folder, and any custom property a component reads that no skin defines.
//
// Which skin draws is one binding, `skin`, chosen at start-up: `?skin=A` or
// `?skin=B` on the page, else the saved setting, else B.

import type { ActNo } from "@yard/core";
import { SETTINGS_KEY } from "../session/save.ts";
import { skinA } from "./skin-a.ts";
import { skinB } from "./skin-b.ts";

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

/** A fill and the text that stands on it. */
export type Fill = { readonly fill: string; readonly text: string };

/** A chip's fill, its number's colour, its rim, and its glyph's colour. */
export type SymbolChip = Fill & { readonly rim: string; readonly glyph: string };

/** How a part of the interface is built: skin A's ink-and-paper shapes, or skin B's painted pulp parts. */
export type Parts = {
  /** END TURN: A's ruled box, or B's slanted pennant with a painted texture. */
  readonly endTurn: "box" | "pennant";
  /** The energy counter: A's ringed disc, or B's outlined numerals in a textured starburst. */
  readonly energy: "ring" | "burst";
  /** A card's frame: A says the type by its outline's shape; B by a coloured name bar on cream paper. */
  readonly cardFrame: "shape" | "bar";
  /**
   * A run screen's picture: A's act plate drawn in code and cropped to the pane, or B's district plate shown whole by
   * the stage's rule (the maintainer's ruling, 2026-12-03), raining only where the art's manifest says.
   */
  readonly backdrop: "drawn" | "whole";
  /**
   * The plates under the figures (ui-v2 D6 to D8): A's paper panel, or B's bare plate, the numbers and the bar on the
   * picture with no box, as ui-v2's mocks draw them.
   */
  readonly plates: "panel" | "bare";
};

export type Skin = {
  readonly id: SkinId;
  /**
   * The art style whose pictures the client shows: scripts/sync-art.ts copies its finals into `public/art/<art>/`.
   * owner 2026-12-03, choosing the art: "I love the vibrancy of B I just wish it weren't so busy" (style B, cleared).
   */
  readonly art: "A" | "B" | "C" | "D";
  readonly parts: Parts;
  readonly title: {
    /** owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals. */
    readonly brand: string;
    readonly name: string;
    readonly place: string;
  };
  /** The wiki, relative to the page, so the static site works from any subpath (SPEC §7.9). */
  readonly wikiHref: string;
  readonly color: {
    /** The interface's dark: a panel's and a button's fill, frames and rules on paper. */
    readonly ink: string;
    /** The interface's light: paper, and text and rules on the dark. */
    readonly paper: string;
    /** Text on paper. */
    readonly onPaper: string;
    /** The floor of a screen with no picture behind it. */
    readonly ground: string;
    /** A panel's rule on the dark (may carry alpha). */
    readonly line: string;
    /** The hard shadow under a raised panel, a tip or a card (may carry alpha). */
    readonly shadow: string;
    /** An enemy's attack mark on its intent bubble (A: the bubble's ink; B: pulp red, as B3's dagger is). */
    readonly mark: string;
    /** The hot colour: danger, the armed END TURN, a hit. */
    readonly hot: Fill;
    /** Never drawn: the matte key for sprites. */
    readonly key: string;
    readonly acts: { readonly [A in SpotAct]: SpotSet };
    /** A plate under a figure (name, HP, Block, statuses), its frame, and the HP bar's fill and trough. */
    /**
     * A plate: its fill and text, frame, the HP bar's fill and trough, and `back`, what a bare plate's HP numbers stand
     * on so they read on any picture (screen look 1, defect 12: bare numbers fell to 2.3:1 over a light floor).
     */
    readonly plate: Fill & { readonly frame: string; readonly hp: string; readonly trough: string; readonly back: string };
    /** A plain button: fill, text and frame. */
    readonly button: Fill & { readonly frame: string };
    /** A card: its paper and text, the frame round it, the cost disc, the spend band and the back. */
    readonly card: Fill & {
      readonly frame: string;
      readonly cost: Fill & { readonly ring: string };
      readonly band: Fill;
      readonly back: Fill;
      /** The name bar of each card type (B), and the text on it. */
      readonly bar: { readonly attack: Fill; readonly skill: Fill; readonly habit: Fill; readonly junk: Fill };
      /**
       * A marked rarity's inks (card/rarity.tsx): its corner (`fill`), the corner's glyph (`text`) and its frame. A
       * common or a starter keeps the card's own frame. The owner, 2026-12-06 (BRIEF 5.14): "card rarity should have a
       * visual indication".
       */
      readonly rarity: { readonly uncommon: Fill & { readonly frame: string }; readonly rare: Fill & { readonly frame: string } };
    };
    /**
     * The case band (ui-v2 D9): a tile done, open (cream in its ring with the halo) or waiting; the panel the tiles
     * stand on, a tray's rim, and the chevron and "+" that join them (`joinDone`: a chevron after a beat that is done);
     * `mark` is a Defeat's burst and the two-way step's heavy "or" (ui-v2-additions section 2).
     */
    readonly step: {
      readonly done: Fill;
      readonly now: Fill & { readonly ring: string; readonly halo: string };
      readonly wait: Fill;
      readonly band: string;
      readonly tray: string;
      readonly join: string;
      readonly joinDone: string;
      readonly mark: string;
    };
    /** B's energy starburst: the star, its ring, its offset shadow, the numerals, their outline and offset. */
    readonly burst: { readonly fill: string; readonly ring: string; readonly shadow: string; readonly numeral: string; readonly outline: string; readonly numeralShadow: string; readonly light: string; readonly shade: string };
    /** B's END TURN pennant: the cloth, its letters, its offset shadow, and the light and shade its paint takes. */
    readonly pennant: { readonly fill: string; readonly text: string; readonly shadow: string; readonly light: string; readonly shade: string; readonly hot: string; readonly onHot: string; readonly off: string; readonly onOff: string };
    /**
     * The combat screen's symbols and chips (ui-v2 D1, D6, D7, section 4; theme/symbols.ts draws the shapes). A chip's
     * fill says whom it touches: `harm` costs you HP, a card or a drink; `self` makes the enemy harder; `board` brings
     * someone in or sends someone out; `case` changes the case; `none` does nothing now (rule 155), its rim dashed. A
     * status chip is `hurt` (Exposed, Shaken, Bleeding: bad for its owner) or `help` (Grit). `offset` is the colour of
     * the pulp copy drawn under each symbol, or null for none.
     */
    readonly symbol: {
      readonly offset: string | null;
      readonly harm: SymbolChip;
      readonly self: SymbolChip;
      readonly board: SymbolChip;
      readonly case: SymbolChip;
      readonly none: SymbolChip;
      readonly hurt: SymbolChip;
      readonly help: SymbolChip;
      /** A step's pips: a placed one's fill, a ghost's (the staged spend's), and the ring of one still to place. */
      readonly pip: { readonly on: string; readonly ghost: string; readonly ring: string };
      /**
       * The aim (ui-v2-additions section 1; screen look 1, defect 6): the ring at the feet of each enemy a card can reach
       * and the line from the aimed card to its target, and the rim of the tag that says what a killing blow brings, in
       * a colour no tell wears, so it never reads as one more tell.
       */
      readonly aim: { readonly ring: string; readonly line: string; readonly tag: string; readonly halo: string };
      /**
       * The thin dark ring round every chip, outside its rim. With the chip's light tone it keeps the chip's edge 3:1
       * or more against any picture, dark, light or between (screen look 1, defect 12): a light and a dark tone whose
       * luminance ratio is 9 or more leave every background at least 3:1 from one of them.
       */
      readonly ring: string;
    };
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
    /**
     * How far a hit's flash turns a figure to paper, 0 to 1: A's flat paper silhouette at 1; below 1 the painting
     * shows through, lit (VERIFY-client-b: A's full flash made a painted figure a flat cream cut-out).
     */
    readonly flash: number;
    /**
     * Who is in the picture but not in the fight (rule 184; encounter v2 2.6; ui-v2 D12, D15): a bystander's value
     * against the fighters' (D15: "14% darker"), a waiting figure's (D12: "darkened to a fifth of their value"), the
     * thin rim a waiting figure's outline lights in when its wave's tell shows, and the colour a cut dips to when a beat
     * moves the picture (ui-v2 section 9).
     */
    readonly bystander: number;
    readonly waiting: number;
    readonly rim: string;
    readonly dip: string;
    /**
     * Acts 2 and 3 drawn in code (stage/look-layer.ts; run-whole R12): Hale's Shadow's flat plum-black, the flood's
     * water and its edge, the pour's concrete and its edge, and a lit lamp's glow.
     */
    readonly later: { readonly shadow: string; readonly water: string; readonly waterEdge: string; readonly concrete: string; readonly concreteEdge: string; readonly lamp: string };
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
  /** A panel's and a button's corner radius (A: square), and a card's. */
  readonly radius: number;
  readonly cardRadius: number;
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
    /**
     * The open tooltip, over every surface a tooltip's anchor can stand on: a dialog and a card's peek above it.
     * Regression (scry look, defect 2, 2026-12-06): at `inspect` the scry panel's own tooltips drew under the panel.
     */
    readonly tip: number;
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

export const SKINS = { A: skinA, B: skinB } as const satisfies Record<string, Skin>;
export type SkinId = "A" | "B";
/** The skin a page draws with when neither the URL nor the settings name one. */
export const DEFAULT_SKIN: SkinId = "B";

function isSkinId(v: unknown): v is SkinId {
  return v === "A" || v === "B";
}

/** The skin a page starts with: `?skin=` on the page, else the saved setting's `skin`, else B. */
export function chooseSkin(search: string | null, savedSettings: string | null): SkinId {
  const fromUrl = search === null ? null : new URLSearchParams(search).get("skin");
  if (isSkinId(fromUrl)) return fromUrl;
  try {
    const saved = savedSettings === null ? null : (JSON.parse(savedSettings) as { skin?: unknown }).skin;
    if (isSkinId(saved)) return saved;
  } catch {
    // A broken settings record names no skin.
  }
  return DEFAULT_SKIN;
}

function startSkin(): SkinId {
  // Node (the tests, the art and sound scripts) has no page: it draws the default.
  if (typeof window === "undefined") return DEFAULT_SKIN;
  const search = typeof location === "undefined" ? null : location.search;
  let saved: string | null = null;
  try {
    saved = globalThis.localStorage?.getItem(SETTINGS_KEY) ?? null;
  } catch {
    // A blocked store names no skin.
  }
  return chooseSkin(search, saved);
}

/** The skin the client draws with: the one binding every component and the stage read. */
export const skin: Skin = SKINS[startSkin()];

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
