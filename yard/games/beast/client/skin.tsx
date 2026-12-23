// Beast's one skin, the gloss (the T7 unit "look", 2026-12-11; round 10 on the cage, 2026-12-15;
// docs/yard/beast/style/packet-gloss.md): flat gloss
// colour under tube light, one even ink line of deep bottle green, and no black (the darkest tone is a deep green). The
// Site is bright, cold and washable: pool-tile cyan, institutional green, cream, slate blue, night blue; hazard yellow
// kept small. His hot magenta pink is his alone: his chalk, his tallies, his route, the marks on both discs, the tag on a cage.
//
// Every colour of the client lives here (the colour lint, packages/shell/test/theme.test.ts): the shell's tokens, the
// game's own as `--game-<name>`, the inks the drawings made in code take theirs from (art.tsx, glyphs.tsx: `PALETTE`),
// and the card's two marks (the Loud number and the punched tag), which draw in them.

import type { HTMLAttributes, Ref } from "react";
import type { CardFace, CardSlots, Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { RARITY_WORDS } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useCardPart } from "../../../packages/shell/src/ui/Words.tsx";
import { NamedUnder } from "./named.tsx";
import type { BeastFace } from "./table.tsx";

/**
 * The packet's inks (its style kit, `art-runs/yard-beast/style/gloss/compose/kit.py` and `frame.py`, by the names they
 * have there), for every drawn part. Several carry a second name a reader of the packet would look for (`chalk` is his
 * pink, `slate` the cell doors' steel, `hazard` the lemon).
 */
export const PALETTE = {
  /** The one ink line round every shape: deep bottle green. */
  ink: "#164234",
  /** The Deep Cells' dark, never black. */
  deep: "#184032",
  /** His colour: hot magenta pink, a cool bluish pink. Nothing but his things wears it. */
  pink: "#E23AAE",
  chalk: "#E23AAE",
  /** The light inside a stroke of his chalk. */
  chalkLight: "#F8AADE",
  /** His chalk a step lighter: the focus ring, which reads on the deep green and on paper alike. */
  chalkBright: "#EC52BA",
  paper: "#FAFAF2",
  cream: "#F4EABE",
  creamLight: "#F8F2D6",
  /** Institutional green gloss paint. */
  wall: "#96CDAA",
  wallDark: "#78B892",
  green: "#3CA06E",
  /** Pool-tile cyan. */
  tile: "#7ED0CE",
  tileLight: "#A0DED8",
  pool: "#96D6DC",
  /** Blue-grey concrete. */
  floor: "#88A0C8",
  floorLight: "#9EB4D6",
  concrete: "#546EA0",
  carpet: "#7E96C4",
  /** Slate-blue steel: the cell doors, both discs, the guards' uniforms. */
  door: "#566AB6",
  slate: "#566AB6",
  doorDark: "#3A4C96",
  /** The slate steel a step lighter: the ring of rivets round both discs. */
  doorLight: "#8795C8",
  ceiling: "#468068",
  sage: "#88BA96",
  hedge: "#2C7052",
  teal: "#1E786E",
  night: "#222870",
  nightLight: "#3A4AA0",
  dusk: "#684CB0",
  /** The Site's hazard yellow: stripes, caution marks, the highlighter on the plan; never large. */
  lemon: "#F4E25A",
  hazard: "#F4E25A",
  highlight: "#F6EC78",
  steel: "#B8C4C0",
  steelDark: "#7E8E8A",
  lilac: "#C8B4E2",
  lilacDark: "#9680BE",
  /** His fur. */
  plum: "#7A4A80",
  plumLight: "#AA80B0",
  /** The guards' grease pencil: a deep slate. */
  grease: "#283E5C",
  /** The guards' red pencil: the ring round a Hard room's cross on the plan, (packet section 4), and since 2026-12-22 the Clerk's stamp (signs.tsx), the coordinator's word. */
  greaseRed: "#CE3440",
  /** The plan's print: slate-blue lines on pale paper. */
  print: "#4660AA",
  printLight: "#BECAE6",
  sheet: "#F7F6EC",
  /** A room on the plan he can no longer reach: washed grey. */
  grey: "#CED2D0",
  /** The captions' box: the ink's own green. */
  caption: "#103A2E",
  /** The emergency strip along a wall's foot. */
  strip: "#E2FCEE",
  /** A white tube light; a dead one. */
  tube: "#F0FFF6",
  tubeDead: "#82A896",
} as const;

export type Ink = (typeof PALETTE)[keyof typeof PALETTE];

/**
 * His chalk (packet section 1): the pink he marks his things with. The cage's nerve bar runs past its end in it for panic,
 * and he uses it for his tallies and for the joke and arrow pointing at New Run on the cover.
 */
export const CHALK = PALETTE.chalk;

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * The display face: DIN Alternate, the Site's signage. Its capitals rise 0.718 of its size and its line box puts the
 * baseline 0.856 down a box one size high, so a word in a button stands in its middle (0.497) with no override (measured
 * from the face's own tables, 2026-12-11). Words: Avenir Next. Both are the system's.
 */
export const FACES = {
  display: '"DIN Alternate", "DIN Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif',
  body: '"Avenir Next", Avenir, "Helvetica Neue", Arial, sans-serif',
  mono: "Menlo, Consolas, monospace",
} as const;

/**
 * What one has to read, in design px: 16 on the screen in a window 1728 wide, whose page is drawn 1.0378 times its size
 * (asked for, 2026-12-23: "nothing one has to read stands under 16 px at 1728 wide, in the hand too").
 */
export const READ = 15.5;

/** What a part one reads is drawn at in the form the page is drawn in: READ or more on a desk; a phone keeps its own size. */
export function useRead(): (px: number) => number {
  const desk = useForm() === "desk";
  return (px) => (desk ? Math.max(px, READ) : px);
}

export const gloss: Skin = {
  id: "gloss",
  title: "Gloss",
  tokens: {
    ink: PALETTE.ink,
    paper: PALETTE.paper,
    onPaper: PALETTE.ink,
    ground: PALETTE.deep,
    line: PALETTE.steel,
    shadow: PALETTE.ink,
    // His chalk is where he is and what he has picked (the here ring, a lifted card, a hovered control).
    focus: PALETTE.chalkBright,
    // The Site's highlighter: the rooms he can enter next on the plan ("Open now").
    hot: { fill: PALETTE.lemon, text: PALETTE.ink },
    // A button is the Site's teal gloss with paper words, flat (L61: panels stay flat).
    button: { fill: PALETTE.teal, text: PALETTE.paper, frame: PALETTE.ink },
    tip: { fill: PALETTE.paper, text: PALETTE.ink },
    chip: { fill: PALETTE.paper, text: PALETTE.ink, frame: PALETTE.ink },
    // A plate is flat paper with the ink line (packet section 8); his health green, a thing's slate blue, a boss's
    // night blue, and Fright in his chalk where a bar shows it.
    plate: { fill: PALETTE.paper, text: PALETTE.ink, frame: PALETTE.ink, trough: PALETTE.creamLight, back: PALETTE.paper, health: { hero: PALETTE.green, enemy: PALETTE.door, boss: PALETTE.nightLight, villain: PALETTE.dusk, fright: PALETTE.pink }, least: READ },
    // A card is paper with the ink line; its back the Site's steel. A rare card's frame and tag are his pink.
    card: { fill: PALETTE.paper, text: PALETTE.ink, frame: PALETTE.ink, back: { fill: PALETTE.doorDark, text: PALETTE.paper }, rarity: { starter: PALETTE.ink, common: PALETTE.steelDark, uncommon: PALETTE.door, rare: PALETTE.pink, special: PALETTE.ink } },
    // A struck figure flashes toward paper, never red; the light under whoever acts is the floodlight's pale cyan. The
    // pictures carry the packet's one ink line, so the stage draws no keyline of its own round them, and a figure's
    // shadow is the steel's dark grey, not the ink (G1 r2, 2026-12-17): the stage's 1.6 px ink keyline doubled the line
    // and darkened the ground round every figure, and with an ink shadow under the feet the ink met ink, so a figure's
    // edge was lost on its ground (art.outline: 79 of 114 figures; the kept style's own screens draw neither). The grey
    // holds no hue, so it takes none of the screen's hues (art.screens); a blue shadow did.
    stage: { keyline: null, flash: PALETTE.paper, pool: PALETTE.pool, dark: PALETTE.deep, rim: PALETTE.tileLight, shade: PALETTE.steelDark },
    // His video (packet section 2): the site's paper page round the window, the window's thin line in the ink, his
    // pink for the face's ring and the Route bar's fill, plain steel for its trough, captions cream on the ink's green.
    frame: { page: PALETTE.paper, line: PALETTE.ink, mark: PALETTE.pink, trough: PALETTE.steel, caption: { fill: PALETTE.caption, text: PALETTE.paper } },
  },
  fonts: {
    faces: FACES,
    load: (fonts) => loadFaces(fonts, ['700 20px "DIN Alternate"', '400 16px "Avenir Next"', '600 16px "Avenir Next"']),
  },
  game: {
    // The template's grid (grid.tsx), while a page still draws it.
    wall: PALETTE.wall,
    floor: PALETTE.floor,
    sky: PALETTE.night,
    block: PALETTE.wallDark,
    deep: PALETTE.deep,
    hollow: PALETTE.caption,
    lit: PALETTE.tileLight,
    // Under the hand: the room's own floor, no dark panel (packet section 8).
    band: PALETTE.floor,
    // Every ink by name: `--game-ink-pink`, `--game-ink-chalk-light`...
    ...Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [`ink-${kebab(k)}`, v])),
  },
  card: { over: loudOver, reads: readsAt, term: termMark, rarity: (f) => <Tag face={f} />, kind: "none" },
  // A mouse's tip is read across a desk: 16.6 px at 1728 wide, its name in proportion (as asked, 2026-12-23). The box and
  // its small lines go with it (the shell's theme/css.ts `.tip`); a finger's stays at the shell's 14, close to the eye.
  // A rule's word on a card is bold by its outline and as wide as any other word: in the bold face, which is wider, four
  // faces of a hand of eight took a line more of words and had no picture (as asked, 2026-12-23).
  // Bold alone marks it there; the dotted line under it is for running text (as asked, 2026-12-23).
  sheet: "@media (hover: hover) { .tip { --fs-sm: 16px; --fs-lg: 23px; } } .card-text .kw { font-weight: inherit; -webkit-text-stroke: 0.045em currentColor; } .card-text .kw:not(.kw-in) { border-bottom: none; }",
};

/** The template's drawing inks, by its names, in the gloss's: what a file of the client that draws in code may read. */
export const DRAW = { ground: PALETTE.floor, wall: PALETTE.wall, line: PALETTE.ink, paper: PALETTE.paper, ink: PALETTE.ink, hero: PALETTE.plum, enemy: PALETTE.door, boss: PALETTE.nightLight, light: PALETTE.lemon } as const;

export const skins: SkinSet = { skins: [gloss], pick: () => gloss };

// ---- the card's slots -------------------------------------------------------------------------------------------------

/**
 * A speaker with as many sound waves as the card is loud (none for a quiet card): 0, 1 for 1 or 2, 2 for 3 or 4, 3 for
 * more. In a 24-unit box, its cone in the current colour.
 */
export function speakerSvg(loud: number): string {
  const waves = loud <= 0 ? 0 : loud <= 2 ? 1 : loud <= 4 ? 2 : 3;
  const cone = `<path d="M3 9.2h3.6L12 4.6v14.8L6.6 14.8H3Z" fill="currentColor"/>`;
  const arcs = [
    "M15.2 9.4a3.6 3.6 0 0 1 0 5.2",
    "M17.6 7a7 7 0 0 1 0 10",
    "M20 4.6a10.4 10.4 0 0 1 0 14.8",
  ]
    .slice(0, waves)
    .map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`)
    .join("");
  return cone + arcs;
}

/** The speaker crossed out: Quiet, on a card and wherever the game draws it (glyphs.tsx). */
export const QUIET_SVG = `${speakerSvg(0)}<path d="M15.4 9.2l5.4 5.6M20.8 9.2l-5.4 5.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;

/** A face's Loud number, or null for a card with none (Hard's junk) and a face the shell or a test makes. */
export const loudOf = (f: CardFace): number | null => (f as Partial<BeastFace>).loud ?? null;

/** Whether a face's own words say it is quiet. */
export const quietOf = (f: CardFace): boolean => (f as Partial<BeastFace>).quiet === true;

/** The same face without either, for a page that draws its Loud among marks of its own (fight.tsx `NarrowCard`, `FaceNumbers`). */
export const withoutLoud = (f: CardFace): CardFace & Pick<BeastFace, "loud" | "quiet"> => ({ ...f, loud: null, quiet: false });

/**
 * The Loud mark: a speaker and the number in the ink, on paper; a quiet card's (0) is the speaker crossed out, alone. It is
 * what a card in the hand says of its noise, and the tips of the words "Loud" and "Quiet" show it (`termMark`).
 * `edged`: over a picture, an edge of paper round it. `fresh`: new on a card made better, ringed as the shell rings a new cost.
 */
function LoudMark(props: { readonly n: number; readonly small?: boolean | undefined; readonly edged?: boolean | undefined; readonly fresh?: boolean | undefined; readonly ref?: Ref<HTMLSpanElement> } & HTMLAttributes<HTMLSpanElement>) {
  const { n, small = false, edged = false, fresh = false, ...rest } = props;
  const quiet = n <= 0, px = small ? 14 : 18, edge = edged ? 1.5 : 0;
  const rings = [...(edged ? [`0 0 0 ${edge}px ${PALETTE.paper}`] : []), ...(fresh ? [`0 0 0 ${edge + 3}px var(--focus)`] : [])];
  return (
    <span {...rest} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 1, flex: "none", height: small ? 20 : 24, padding: quiet ? "0 3px" : small ? "0 4px 0 2px" : "0 6px 0 3px", borderRadius: 12, ...(rings.length === 0 ? {} : { boxShadow: rings.join(", ") }), background: PALETTE.ink, color: PALETTE.paper, fontSize: small ? READ : 18, lineHeight: 1 }}>
      <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: quiet ? QUIET_SVG : speakerSvg(n) }} />
      {!quiet && <span>{n}</span>}
    </span>
  );
}

/** What a quiet card's mark says, as the word's own tip does (wiki/terms.ts `quiet`; tips.test holds them the same). */
export const QUIET_LINE = "A quiet card makes no noise: it frightens nothing but what its words say.";

/**
 * A card's Loud mark with its tip, which says what the number does, as the cage's rule says it (mechanics/cage/words.ts
 * `cage.loud`: "When a card has done its act, everything not shut in takes its Loud number as Fright, in the cage or
 * out"). A part of the card (`useCardPart`): the pointer resting on it opens its tip, and a finger's press is the card's.
 */
export function Loud(props: { readonly n: number; readonly was?: CardFace["was"] | undefined; readonly small?: boolean; readonly edged?: boolean }) {
  const { n, was } = props;
  const quiet = n <= 0;
  const tip = useCardPart(quiet ? { title: "Quiet", line: QUIET_LINE } : { title: `Loud ${n}`, line: `Once it has done its job, everything not shut in takes ${n} Fright, in the cage or out.` });
  // On a card made better, a mark that is not what it was is marked as the shell marks a new word.
  const fresh = was !== undefined && (was.cost ?? 0) !== n;
  return <LoudMark {...tip} n={n} small={props.small} edged={props.edged} fresh={fresh} data-loud={n} data-new={fresh ? "" : undefined} role="img" aria-label={quiet ? "Quiet" : `Loud ${n}`} />;
}

/** The mark a card wears for a word of the game's, in that word's own tip: who has only seen the mark knows it there. */
function termMark(id: string) {
  return id === "loud" || id === "quiet" ? <LoudMark n={id === "loud" ? 3 : 0} aria-hidden="true" data-term-mark={id} /> : null;
}

/** The Loud chip's height, with a hair's room over it and under; and its name's under it, with NAMES on. */
const LOUD_ROOM = 26;
const LOUD_NAMED_ROOM = 38;

/**
 * Where a card wears its Loud number: over its picture's lower right corner, on every whole face, in the hand and off it
 * (asked for, 2026-12-23: beside the title on one card and over the picture on the next, it had to be looked for). A
 * quiet card wears its own there too (asked for the same day). A picture its words left too low for the mark wears none,
 * and the words say it. On a spine it stands at the top, and a quiet card's spine has none.
 */
function loudOver(f: CardFace, room: number | null) {
  const n = loudOf(f) ?? (room !== null && quietOf(f) ? 0 : null);
  if (n === null || (room !== null && room < LOUD_ROOM)) return null;
  const chip = <Loud n={n} was={f.was} edged={room !== null} />;
  return room === null || room < LOUD_NAMED_ROOM ? chip : <NamedUnder glyph={n === 0 ? "quiet" : "loud"}>{chip}</NamedUnder>;
}

/** The least face its words are read on; a smaller one is known by its picture and its signs, and is held to be read. */
const READ_FACE = { w: 128, h: 170 } as const;
/** The least face without its words whose name is read on it: a hand of ten or more, and the deck's drawer. */
const READ_NAMED = 96;
/** The sentence a card's words end on, which its mark says too; not one that counts ("Loud 2 for each"). */
const SAYS_LOUD = /\s*\b(?:Loud \d+(?: \((?:\d+|quiet) now\))?|Quiet(?: \(Loud \d+ now\))?)\.$/;

/**
 * What a card keeps before its picture: its name and its words at a size that is read, and the words without the sentence
 * its mark says (asked for, 2026-12-23: a line of words less is a picture more in a hand of eight; and the noise is told
 * once on a large card too). A card with no other words keeps it. A name breaks between its words and never inside one
 * (asked for the same day): one that is too long gets smaller letters.
 */
export function readsAt(f: CardFace, w: number, h: number): { readonly name: number; readonly words: number; readonly text: string; readonly whole: true } | null {
  if (f.text === "") return w < READ_NAMED ? null : { name: READ, words: READ, text: "", whole: true };
  if (w < READ_FACE.w || h < READ_FACE.h) return null;
  const rest = loudOf(f) === null && !quietOf(f) ? "" : f.text.replace(SAYS_LOUD, "");
  return { name: READ, words: READ, text: rest === "" ? f.text : rest, whole: true };
}

/** Holes punched in a card's tag by rarity: none for a starter or a card given. */
export const TAG_HOLES: Readonly<Record<CardFace["rarity"], number>> = { starter: 0, special: 0, common: 1, uncommon: 2, rare: 3 };

const TAG_WORDS: Readonly<Record<CardFace["rarity"], { readonly title: string; readonly line: string }>> = {
  starter: { title: "Starter", line: "Every run starts with it. It is never offered." },
  special: { title: "Never offered", line: "The run puts it in your deck." },
  common: { title: "Common", line: "Offered most often of all cards." },
  uncommon: RARITY_WORDS.uncommon,
  rare: RARITY_WORDS.rare,
};

/**
 * The tag's ink by rarity: steel, the doors' slate blue, his pink; a starter's the card's own paper, a card never
 * offered the dark steel. Regression (G2 r2 p0, the first-timer 9, 2026-12-17): Put Up Bars, Duck, Surprise! and
 * Hello, Everybody! hung no tag, where every card won hung one, and the brief asks every face for its rarity mark.
 */
export const TAG_INK: Readonly<Record<CardFace["rarity"], string>> = { starter: PALETTE.paper, special: PALETTE.steelDark, common: PALETTE.steel, uncommon: PALETTE.door, rare: PALETTE.pink };

/** How far the punched tag stands above its card's top edge: whatever lies above a card keeps this much clear. */
export const TAG_ABOVE = 14;

/**
 * How far it reaches down over the card: its border and no further. Regression (the fresh player, 2026-12-22): it reached
 * 12 px in, over the last letters of the names (THUMBNAIL, OVER YOUR) of a card made better or taken out.
 */
export const TAG_OVER = 4;
const TAG_H = TAG_ABOVE + TAG_OVER;

/**
 * The punched tag (packet section 3): a paper tag hung on its string from the card's top edge near its right corner,
 * with one, two or three holes, a starter's and a card's never offered with none. It ends over the card's border, so it
 * covers no letter of its name.
 */
function Tag(props: { readonly face: CardFace }) {
  const r = props.face.rarity;
  const holes = TAG_HOLES[r];
  const words = TAG_WORDS[r];
  const tip = useTip(words, { focusable: false });
  const ink = TAG_INK[r];
  const hole = (i: number) => <circle key={i} cx={7} cy={5 + i * 4.4} r={1.5} fill={PALETTE.ink} />;
  return (
    <span {...tip} data-rarity-mark={r} role="img" aria-label={words.title} style={{ position: "absolute", right: 12, top: -TAG_ABOVE, width: 14, height: TAG_H, zIndex: 1 }}>
      <svg width={14} height={TAG_H} viewBox={`0 0 14 ${TAG_H}`} style={{ display: "block", overflow: "visible" }} aria-hidden="true">
        <path d={`M1 3.5L7 0.6L13 3.5V${TAG_H - 3.4}L7 ${TAG_H - 0.6}L1 ${TAG_H - 3.4}Z`} fill={ink} stroke={PALETTE.ink} strokeWidth={1.2} strokeLinejoin="round" />
        {Array.from({ length: holes }, (_, i) => hole(i))}
      </svg>
    </span>
  );
}
