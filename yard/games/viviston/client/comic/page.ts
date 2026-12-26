// A page of the comic as data. One unit is a twelve-hundredth of its width; a page is 1200 by 1600, and everything on it is
// said in those units, whatever screen it is read on. The intro's pages are written by hand (`story/comic/pages/`), the
// chapters' are put together (`chapter/`), and one drawer draws both (`draw.ts`).

export const PAGE = { w: 1200, h: 1600 } as const;

export type Point = readonly [x: number, y: number];
export type Box = readonly [x: number, y: number, w: number, h: number];

/** `say` an ordinary balloon, by radio too where the radio is seen; `radio` its edge crackles, for a voice nobody is seen with; `shout` a balloon with points; `calm` one with air round it, for one word that weighs; `tell` the narrator's box; `print` no balloon, words that stand on a thing in the picture; `court` a square balloon, the Court's; `scrawl` a ragged one `wide` across with nothing in it but black lines; `broad` one `wide` across, whatever little is said in it: several mouths with one voice. */
export type Kind = "say" | "radio" | "shout" | "calm" | "tell" | "print" | "court" | "scrawl" | "broad";

export type Balloon = {
  readonly who: string;
  /** What is in it. `*so*` is stressed (sloped), `**so**` louder (heavy). */
  readonly text: string;
  readonly kind?: Kind;
  /** Its middle. */
  readonly at: Point;
  /** How long a line may get. Left out: what makes a balloon of a good shape. */
  readonly wide?: number;
  /** Where its tails end, near the mouths. None: a balloon whose speaker is not to be found. */
  readonly to?: readonly Point[];
  /** Tails that part in two: each comes down between two who say it together, and points to both. */
  readonly forks?: readonly (readonly [Point, Point])[];
  /** How far a tail bends, in shares of its length; less than 0, the other way. */
  readonly bend?: number;
  /** It hangs on the one before it by a neck: the same speaker goes on. */
  readonly joins?: true;
  /** The size of its letters, as a share of the page's usual. */
  readonly size?: number;
  /** How printed words lie on their thing, in degrees. */
  readonly turn?: number;
  /** It is there to be seen and not to be read: it is too small, and stands again somewhere larger. */
  readonly faint?: true;
};

/** A sound that is drawn, not said. */
export type Sound = { readonly text: string; readonly at: Point; readonly size: number; readonly turn?: number; readonly fill?: string };

/** Something set into a picture: another picture by its name, its middle and its width in shares of the one it lies in. */
export type Lay = {
  readonly put: string;
  readonly at?: Point;
  readonly w?: number;
  /** No taller than this, in shares of the picture's height, however wide it was meant to be: some ships stand on end. */
  readonly tall?: number;
  readonly turn?: number;
  readonly flip?: true;
  /** One half of it, torn along a jagged line. */
  readonly half?: "left" | "right";
  /** It lies flat on something that is seen from the side: so much of its height is seen. */
  readonly lies?: number;
  /** Only its dark shape. */
  readonly dark?: true;
};
export type Picture = {
  /** The painting's name; the stand-in of that name is shown until there is one. */
  readonly of: string;
  /** The part of it that this panel shows, in shares of its width and height. Left out: all of it. Several panels may share one. */
  readonly shows?: Box;
  /** What lies on it, from the back to the front. Without a place it is as large as the picture: a layer of it. */
  readonly lays?: readonly Lay[];
};

export type Panel = {
  readonly id: string;
  readonly box: Box;
  /** Its own corners, one after another from the upper left, where its edges are not level: `box` is the room they take, and what a small screen goes to. */
  readonly corners?: readonly Point[];
  /** `bare`: no line round it, as for a picture that goes to the page's edge. */
  readonly line?: "ruled" | "bare";
  /** It lies on another panel, with a white edge of so much. */
  readonly inset?: number;
  readonly picture: Picture;
  /** For a picture that is as large as the page: where a small screen goes closer after it was seen whole. */
  readonly near?: readonly Box[];
  /** What is seen in it, in a sentence: for whoever has it read out. */
  readonly sees: string;
  readonly says?: readonly Balloon[];
  readonly sounds?: readonly Sound[];
};

/** How a page comes: `settles` it comes to rest; `nears` one goes closer; `cuts` it is there, hard; `deals` panel after panel; `turns` from the right, as a leaf. */
export type Comes = "settles" | "nears" | "cuts" | "deals" | "turns";

export type Page = {
  readonly id: string;
  readonly comes: Comes;
  /** In the order they are read. One that lies on another is drawn over it all the same. */
  readonly panels: readonly Panel[];
  /** What a small screen that goes over the page shows together, by the panels' ids, where one after the other is not right: a strip that is walked along. */
  readonly strips?: readonly (readonly string[])[];
};

/** What a balloon says, without the marks of stress: for a reader of the screen, and for a count of its letters. */
export const plain = (text: string): string => text.replaceAll("*", "");
