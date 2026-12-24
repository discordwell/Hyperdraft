// The page's inks and the faces its letters are set in: the skin's (../skin.tsx), in a file that takes nothing else, so that
// the wiki's build (wiki/look.ts) reads them in Node.

/** The page's inks, by role (the composed overlay's, client/skin/ui.ts). */
export const PALETTE = {
  // ---- the interface: dark iron and slate ----
  /** The page's dark, behind everything (ui.ts `ink`). */
  ink: "#171b25",
  /** A deeper dark: a shadow, the stage's shade. */
  night: "#090b10",
  /** Slate: a card's face, a chip, the line's read-out. */
  slate: "#262f3a",
  slateDeep: "#1e2630",
  /** A plate's trough, the bar under a figure's health. */
  trough: "#292d3c",
  /** An iron plate: a control (the kicktail, Continue, the map). */
  iron: "#334051",
  /** The iron's worn edge. */
  ironEdge: "#8797a6",
  /** A card frame's edge, and the line between parts. */
  rule: "#83878a",
  line: "#67646a",
  // ---- the letters ----
  /** Bone: the letters (ui.ts `paper`). */
  bone: "#f1ebd8",
  boneDim: "#e6dbc3",
  /** Pearl: a quieter letter, a pile's word, a mark of no one's. */
  pearl: "#b9c5d3",
  /** Dull brass: the act, the trim, a rare card, a coin. */
  brass: "#d6c58b",
  brassDeep: "#ad8b4f",
  // ---- the light ----
  /** The war's rose, light alone: a hit, a landing's ring, a figure's rim (packet 1: never a cloth). */
  rose: "#ff8fbe",
  /** The landing ring's well. */
  roseDeep: "#451c34",
  /** The war light's shade, on paper: what a fight had left, and where she fell. */
  roseShade: "#581c3f",
  // ---- Scuff's ----
  /** Weathered verdigris (ui.ts `sea`): her plate, her health's ink, the focus, her pen. */
  verdigris: "#7cdcbc",
  verdigrisDeep: "#0f5949",
  /** Her can: her name on the title. */
  spray: "#7fd8b8",
  // ---- the gods' ----
  /** Their violet (ui.ts `violet`): a crack's lip, a debt's count, a blessing's frame. */
  violet: "#ceacff",
  /** Black at the heart of a crack. */
  pitch: "#090611",
  /** A blessing's plate: black edged violet. */
  godsGround: "#302940",
  // ---- the kinds of trick (ui.ts `kindInk`; LN617) ----
  flip: "#9bc8ea",
  spin: "#f2da85",
  grind: "#e3b16e",
  hands: "#c3d28d",
  // ---- Grip, her own count (LN600): a fist on a brass plate ----
  gripPlate: "#563e28",
  gripEdge: "#987849",
  gripFist: "#efd983",
  // ---- what is stuck on: tape and stickers, dark letters on cream (docs/yard/only-skating/frame.md) ----
  tape: "#e9dfc6",
  tapeInk: "#20242c",
  /** The hairline and the dotted line under a word on it. */
  tapeLine: "#6b6350",
  /** Her board's bare wood. */
  maple: "#c79d63",
} as const;

/** What a sticker is drawn with beside the page's inks: the cost as one of her wheels, bone round a dark bearing's rim, and each kind's sign dark enough for cream. */
export const STICKER = {
  wheel: `radial-gradient(circle closest-side, ${PALETTE.bone} 0 62%, ${PALETTE.ironEdge} 64% 72%, #e2c689 74% 100%)`,
  wheelOff: `radial-gradient(circle closest-side, #a9a493 0 62%, ${PALETTE.line} 64% 72%, #7c7259 74% 100%)`,
  ink: { flip: "#2c628c", spin: "#83640f", grind: "#8d541b", hands: "#566a26" },
} as const;

/** The letters of the names, the numbers and the buttons; where its file has not come, a condensed sans stands for it. */
export const DISPLAY = '"League Gothic", "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
/** A card's rule, the letters most read: narrow, open and strong enough at 14 px. */
export const RULE = '"Barlow Semi Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
