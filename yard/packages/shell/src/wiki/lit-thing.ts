// A thing on the page that has an entry in the wiki, as the frame is told of it: what it is called, where it leads, where it
// stands. The shell reads its own pages for them (lit.ts).
//
// It takes nothing from anywhere: the wiki's frame hangs on it, in clients that are not the shell's too (frame/draw.ts).

export type LitKind = "card" | "foe" | "thing" | "sign";

export type LitThing = {
  /** Its page. */
  readonly to: string;
  /** It is one of that page's ways, a step of the case it tells of: the page tells it first (entries.ts `wayAt`). */
  readonly way?: string;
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
  /** The card as it is there now. `tier`: as the game counts it where the page is read, and in the frame 0 is as found. */
  readonly face?: { readonly upgraded: boolean; readonly tier?: number };
  /** Where that card lies (page.ts `data-card-zone`): "hand", "reward", … */
  readonly zone?: string;
  /** Whose it is in the fight, a figure's id: "e2". */
  readonly who?: string;
  /** It is a stop of the run's map: all of it is its sign, so no name is written over it, not its own either. */
  readonly stop?: true;
  /** The head it stands under where the page is read as a list: "Yours", "Theirs". Absent: with the hand, with what is laid or with the rest, by what it is. */
  readonly under?: string;
  /** It is a sign of what that figure means to do, which the game says by itself (frame/state.ts `LitPage.over`). */
  readonly meant?: true;
};

/** What lies on the page and is not drawn there, a card under another: a pile by its name, or more of what stands under a head (`LitThing.under`). In the order it is to be read in, which gives away no draw. */
export type Pile = { readonly name: string; readonly things: readonly { readonly to: string; readonly tier?: number }[] };

/** Why something cannot be done on the page now: under the question that asks it (`ask`, its id) this stands before the rule. */
export type Reason = { readonly ask: string; readonly says: string };

/** A box: from its left and its top, how wide and how high. */
type Flat = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A part of a box, each of the four as a share of the whole. */
export type Part = Flat;

/**
 * Where a thing stands, in the page's own px. `seam`: where the plate under a figure begins, which is a place for its name;
 * `signs`: its smaller parts, its plate and the signs on it, which no name may cover; `main`: the largest of its parts, where
 * it has more than one.
 */
export type Stands = Flat & { readonly seam?: number; readonly signs?: readonly Flat[]; readonly main?: Flat };
