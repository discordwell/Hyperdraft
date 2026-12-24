// Only Skating's one skin, `vigil` (docs/yard/only-skating/style/packet-vigil.md; T7 r5, the look unit, 2026-12-20; it
// replaces the retired zine ink of T7 r1, LN518, LN527). Every colour of the client's own parts lives here (the colour
// lint, packages/shell/test/theme.test.ts): the shell's tokens, the game's own as `--game-<name>`, `PALETTE`, the inks of
// the page's parts, and `FIGURE_INKS`, the inks the stand-ins are drawn in (standins.tsx). The look's 3D code and its
// composed overlay keep theirs in `client/skin/` (`palette.ts`, `ui.ts`); the page's inks are those of the overlay
// (`ui.ts`), value for value, so a page drawn here and a composed screen print the same inks.
//
// The rules the inks keep (packet section 1, "Colour by role"; L58, L61):
// - The interface is dark iron and slate, its letters bone, its trim dull brass; panels are flat.
// - Rose is the war's light alone: a hit, a landing's ring, the rim on a figure. Nobody wears it.
// - Scuff's is verdigris (her plate, her health, what she is about to touch, her pen on the map).
// - The gods' is violet on black, theirs alone (a debt, a blessing, a Bailiff's Dues, each god's mark).
// - Each kind of trick has one pale ink, the same wherever the kind is shown (LN617): flip pale blue, spin pale gold,
//   grind amber, Hands pale olive. No kind wears the gods' violet or Scuff's verdigris.
// - No ink is red, and the warm inks are small: the grind's amber, the Grip plate, the dull brass trim and the bone of
//   the letters (look.test.tsx holds both).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { TEXT_ATTR, TEXT_MORE, type TextSize } from "../../../packages/shell/src/theme/text.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import type { Kind } from "./shape.tsx";
import rule from "./fonts/barlow-semi-condensed-500.woff2";
import courier from "./fonts/courier-prime-400.woff2";
import gothic from "./fonts/league-gothic-400.woff2";
import { SHEET } from "./sheet.ts";
import { CardSigns } from "./signs.tsx";
import { DISPLAY, PALETTE, RULE } from "./skin/inks.ts";
import { THEIRS } from "./skin/palette.ts";
import { unit, unitOf } from "./unit.ts";

export { PALETTE };

export type InkName = keyof typeof PALETTE;

/** Each kind's one ink (LN617). */
export const KIND_INK: Readonly<Record<Kind, string>> = { flip: PALETTE.flip, spin: PALETTE.spin, grind: PALETTE.grind, hands: PALETTE.hands };

/** The inks a stand-in is drawn in (standins.tsx), by the names its drawings use: the places' dark stone, iron and sky, and `key`, the near-black line round every shape. */
export const FIGURE_INKS = {
  paper: "#9a9587",
  paper2: "#7c7a72",
  // the line round every shape, and the deeper shade
  key: "#0e1016",
  keyDeep: "#080a0e",
  pencil: "#3e4250",
  // bone-white chalk: the only lettering in a picture (DON'T over a blot)
  chalk: "#dcd5b6",
  // the gods'
  uv: "#b476ff",
  // stone, iron and sky
  cobalt: "#2b3448",
  haze: "#55607a",
  azure: "#384452",
  verdigris: "#376760",
  lemon: "#c4a564",
  cyan: "#2e5754",
  plum: "#3a3448",
  slate: "#434d61",
  concrete: "#606379",
  concrete2: "#474c5a",
} as const;

/** The page's typefaces (fonts/, its licence beside them). League Gothic is narrow: it is drawn a quarter larger than a size says, so one size fits a line of any of them. */
const FACES: readonly ({ readonly family: string; readonly url: string; readonly sizeAdjust?: string } & FontFaceDescriptors)[] = [
  { family: "League Gothic", url: gothic, weight: "400", sizeAdjust: "125%" },
  { family: "Courier Prime", url: courier, weight: "400" },
  // Its middle weight is the one weight there is: light on dark, the thin one runs away at a card's size.
  { family: "Barlow Semi Condensed", url: rule, weight: "400" },
];

/** How much larger than drawn the page's words are: the shell does not tell a skin's slip. */
const textNow = (): number => 1 + TEXT_MORE[((typeof document === "undefined" ? null : document.documentElement.getAttribute(TEXT_ATTR)) ?? "normal") as TextSize];

/** camelCase to a custom property's lower-case name: `roseDeep` is `--game-rose-deep`, `paper2` is `--game-paper-2`. */
const kebab = (s: string): string => s.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`);

export const vigil: Skin = {
  id: "vigil",
  title: "Vigil",
  sheet: SHEET,
  // The kinds of trick a card lays on the line, by their signs, and the points it adds.
  card: { pinned: (pinned, h) => <CardSigns pinned={pinned} h={h} /> },
  // The owner's sheet, 2026-12-24: "It never lies on what it explains. No line about right-click."
  // "All explanations: the paper slip", 268 wide, never over what it explains (sheet.ts, `SLIP`). In larger words it is as
  // much wider, or it reaches down over what stands under it: her health, under a stop of the map.
  tips: {
    sayHold: false,
    cardWord: "beside",
    slip: (page, picture) => {
      const k = Math.max(unitOf(page), page.form === "phone" ? 14 / 15 : 14 / 18), paper = picture("thing/paper");
      return { wide: Math.round(268 * k * textNow()), ...(page.form === "phone" ? { card: Math.round(390 * k) } : {}), style: { ...unit(k), ["--paper-of" as string]: paper === null ? "none" : `url("${paper}")` } };
    },
  },
  tokens: {
    ink: PALETTE.ink,
    // The words on the page are bone on its dark; a light thing's words are its dark.
    paper: PALETTE.bone,
    onPaper: PALETTE.ink,
    ground: PALETTE.ink,
    line: PALETTE.line,
    shadow: PALETTE.night,
    // What she is about to touch: hers, so verdigris.
    focus: PALETTE.verdigris,
    hot: { fill: PALETTE.verdigris, text: PALETTE.ink },
    // A control is an iron plate with bone letters and a worn edge (packet 6; L61: panels stay flat).
    button: { fill: PALETTE.iron, text: PALETTE.bone, frame: PALETTE.ironEdge },
    tip: { fill: PALETTE.slate, text: PALETTE.bone },
    chip: { fill: PALETTE.slate, text: PALETTE.bone, frame: PALETTE.line },
    // A plate under a figure: its name in bone, health over a trough, Scuff's verdigris and a foe's red, which reads on
    // the stone from an arm's length (2026-12-23, the owner's nits: a dark red bar on dark stone was hard to see).
    plate: {
      fill: PALETTE.ink,
      text: PALETTE.boneDim,
      frame: PALETTE.line,
      trough: PALETTE.trough,
      back: PALETTE.ink,
      health: { hero: PALETTE.verdigrisDeep, enemy: THEIRS, boss: THEIRS },
    },
    // A card is slate in a worn frame; its rarity is a shape set in the frame and its ink (pearl, verdigris, brass).
    card: {
      fill: PALETTE.slate,
      text: PALETTE.bone,
      frame: PALETTE.rule,
      back: { fill: PALETTE.ink, text: PALETTE.brass },
      rarity: { starter: PALETTE.pearl, common: PALETTE.pearl, uncommon: PALETTE.brassDeep, rare: PALETTE.brass, special: PALETTE.violet },
    },
    // The 2D stage (the fallback): the finals carry their own rose rim, so no keyline; a hit flashes bone; the light
    // under whoever acts is the war's rose; a figure past the light is the page's dark with a rose rim.
    stage: { keyline: null, flash: PALETTE.bone, pool: PALETTE.rose, dark: PALETTE.ink, rim: PALETTE.rose, shade: PALETTE.night },
  },
  fonts: {
    // One family for the whole page (2026-12-23, the owner's nits: the place's sentence stood in a serif beside the
    // poster's letters): names, numbers and buttons are League Gothic, and whatever is a sentence has the face a card's
    // rule has, for League Gothic cannot be read at 16. Courier is where a typewriter wrote.
    faces: { display: DISPLAY, card: RULE, body: RULE, mono: '"Courier Prime", "Courier New", Courier, monospace' },
    load(fonts) {
      for (const { family, url, ...how } of FACES) fonts.add(new FontFace(family, `url("${url}")`, how));
      return loadFaces(fonts, FACES.map((f) => `${f.style ?? "normal"} ${f.weight} 16px "${f.family}"`));
    },
  },
  game: {
    // Every ink by its name (`--game-bone`, `--game-iron-edge`, `--game-spin`), for a page that draws with the look's inks.
    ...Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [kebab(k), v])),
    // The kinds by their role's name too (`--game-kind-spin`).
    ...Object.fromEntries(Object.entries(KIND_INK).map(([k, v]) => [`kind-${k}`, v])),
    // Roles the pages read by name: Scuff's (`--game-hero`), the gods' (`--game-gods`, `--game-uv`, `--game-gods-ground`).
    hero: PALETTE.verdigris,
    gods: PALETTE.violet,
    uv: PALETTE.violet,
    // The gods' words (offer.tsx `GODS_SAY_INK`): their violet, which reads on the page's dark (look.test.tsx).
    "gods-say": PALETTE.violet,
    pencil: PALETTE.pearl,
    // The client template's run layer reads these (grid.tsx): the page, its rows, the open stop.
    wall: PALETTE.line,
    floor: PALETTE.ink,
    sky: PALETTE.slate,
    block: PALETTE.line,
    deep: PALETTE.night,
    hollow: PALETTE.night,
    lit: PALETTE.pearl,
  },
};

/** A card of the line in somebody's picture frame: the frame, in gilt. */
export const FRAMED_EDGE = "3px ridge #c9a24b";

export const skins: SkinSet = { skins: [vigil], pick: () => vigil };
