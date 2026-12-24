// A thing on the page that has an entry in the wiki, as the frame is told of it: what it is called, where it leads, where it
// stands. The shell reads its own pages for them (lit.ts).
//
// It takes nothing from anywhere: the wiki's frame hangs on it, in clients that are not the shell's too (frame/draw.ts).

export type LitKind = "card" | "foe" | "thing" | "sign";

export type LitThing = {
  /** Its page. */
  readonly to: string;
  readonly kind: LitKind;
  /** What is drawn of it, part beside part (a figure and the plate at its feet). Of each the first that is still drawn counts: a card held up, and then the same card in its row. */
  readonly parts: readonly (readonly Element[])[];
  /** What pointing at it says as it stands there now: the title, and what is under it. */
  readonly title: string;
  readonly says: string;
  /** The words it wears itself, by which it may need no name. */
  readonly wears: string;
  /** Where those words and numbers stand on it, in shares of its own box, so that no name is written over them. */
  readonly reads?: readonly Part[];
  /** The card as it is there now. */
  readonly face?: { readonly upgraded: boolean; readonly tier?: number };
  /** Where that card lies (page.ts `data-card-zone`): "hand", "reward", … */
  readonly zone?: string;
  /** Whose it is in the fight, by the plate at its feet (page.ts `data-plate-of`): "e2". */
  readonly who?: string;
};

/** A part of a box: from its left and its top, how wide and how high, each as a share of the whole. */
export type Part = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Where a thing stands, in the page's own px, and `seam`: where the plate under a figure begins, which is a place for its name. */
export type Stands = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly seam?: number };
