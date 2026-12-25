// The game's inks by themselves, so that what paints with them beside the page (compose-worker.ts) brings nothing of the page along.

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
  /** What his camera lays under its keys (keys.ts). */
  glass: "#04080E",
  /** The Site's white enamel (enamel.tsx), from its lit edge to its foot. */
  enamelLight: "#FFFFFA",
  enamel: "#F3F2E4",
  enamelDark: "#E6E6D6",
  /** His health in the battery, on that dark. */
  greenLight: "#57C98C",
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
  /** His hoodie. His fur itself is in no ink of the page: a caramel is an orange, and no ink here is one (test/look.test.tsx), so his thumb and his palm on the small signs are cream. */
  hoodie: "#159F9C",
  /** The purple of before he was furry: a deck's cover, a hair colour, what is velvet. */
  plum: "#7A4A80",
  /** The guards' grease pencil: a deep slate. */
  grease: "#283E5C",
  /** The guards' red pencil: the ring round a Hard room's cross on the plan, (packet section 4), and since 2026-12-22 Law's Left Hand's stamp (signs.tsx), the coordinator's word. */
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
