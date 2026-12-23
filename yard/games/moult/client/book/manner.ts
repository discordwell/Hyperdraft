// Which hand the window is made in: its inks, pigments, metals, letters and materials, one row each in one table.
// `?manner=book` asks for the bestiary's; without it the page is the one of today. Every other file reads it here.

export type Inks = {
  /** The ground of every page. */ readonly chalk: string;
  /** The painter's paper, where a picture runs out into the page (tools/plates.mjs VELLUM). */ readonly vellum: string;
  /** Paper: cards, plates, buttons. */ readonly flake: string;
  /** Words. */ readonly iron: string;
  /** What a thing's shadow falls as, and an empty trough. */ readonly cast: string;
  /** The same shadow where it may fall on a picture. */ readonly fall: string;
  readonly hollow: string;
  /** Exact lines. */ readonly line: string;
  /** What she is, what she may do, and Shell. */ readonly lobster: string;
  readonly sky: string;
  /** What stays, what heals. */ readonly verdigris: string;
  /** What can be pressed now: horn yellow, or gold. */ readonly horn: string;
  /** A blow, in words and lines. */ readonly hornDark: string;
  /** Beasts bleed green. */ readonly chafer: string;
  readonly umber: string;
};

/** What a page made as a leaf of the book has besides. */
export type Book = {
  /** A field or a sheet, and the size it is laid at, px. */
  readonly vellum: Laid; readonly gold: Laid; readonly blue: Laid; readonly dark: Laid;
  /** The sheets the gold was laid in, over it. */
  readonly sheets: Laid;
  /** The gold's tooling alone, as it catches the light. */
  readonly gleam: Laid;
  /** A card's initial, by its kind, as scribes alternated theirs; and the plain colour behind a common card's miniature. */
  readonly initial: ByKind; readonly behind: ByKind;
  /** The gold of a line too thin to be tooled: where it is lit, and where it is not. */
  readonly fillet: { readonly lit: string; readonly gold: string; readonly low: string };
  /** The families of skin.tsx. */
  readonly display: string; readonly body: string;
};
export type Laid = { readonly url: string; readonly px: number };
export type ByKind = { readonly attack: string; readonly skill: string; readonly habit: string; readonly junk: string };
export type Manner = { readonly id: "none" | "book"; readonly ink: Inks; readonly book: Book | null };

const TODAY: Inks = {
  chalk: "#e8ebe6", vellum: "#ece9e2", flake: "#fbfcf9", iron: "#17222b", cast: "#b4c0c2", fall: "rgb(23 34 43 / .27)", hollow: "#d2dad8", line: "#7f93a0",
  lobster: "#1f4672", sky: "#2f78a8", verdigris: "#2c7566", horn: "#e2b64a", hornDark: "#8a6414", chafer: "#75912a", umber: "#5a4a36",
};
const SKIN = "#ecdfc4", NONE = "transparent", RED = "#94281a", BLUE = "#213a70", GREEN = "#2b573f", BROWN = "#443022", GOLD = "#d6a94d";
const LEAF: Inks = {
  chalk: SKIN, vellum: SKIN, flake: SKIN, iron: "#2a1c13", cast: NONE, fall: NONE, hollow: "#d9c9a6", line: "#8a6f50",
  lobster: BLUE, sky: "#2d5796", verdigris: GREEN, horn: GOLD, hornDark: RED, chafer: "#5d7a2b", umber: BROWN,
};

export const MANNERS = {
  none: { id: "none", ink: TODAY, book: null },
  book: {
    id: "book",
    ink: LEAF,
    book: {
      vellum: { url: new URL("./vellum.webp", import.meta.url).href, px: 1024 },
      gold: { url: new URL("./gold.webp", import.meta.url).href, px: 252 },
      sheets: { url: new URL("./sheets.webp", import.meta.url).href, px: 1204 },
      gleam: { url: new URL("./gleam.webp", import.meta.url).href, px: 252 },
      blue: { url: new URL("./blue.webp", import.meta.url).href, px: 336 },
      dark: { url: new URL("./dark.webp", import.meta.url).href, px: 336 },
      initial: { attack: RED, skill: BLUE, habit: GREEN, junk: BROWN },
      behind: { attack: "#b9c2bb", skill: "#c6c79a", habit: "#d8b98a", junk: "#c2ae8a" },
      fillet: { lit: "#f3d684", gold: GOLD, low: "#a8762a" },
      display: "Moult Pen", body: "Moult Book",
    },
  },
} as const satisfies Readonly<Record<string, Manner>>;

const asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("manner");
export const MANNER: Manner = asked === "book" ? MANNERS.book : MANNERS.none;
