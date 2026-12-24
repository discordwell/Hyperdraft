// The choice check's types (choices.tsx), apart so a test or check that loads the check in a client's module graph
// types against it without importing the page's TSX (as sweep-types.ts is to sweep.tsx).

import type { GameClient, GameShape } from "../src/game.ts";

/** The choices core pauses an effect on (core state.ts `Choice`). `fromList`: a module's own, of cards that lie elsewhere than in the hand (core engine/pick.ts). */
export type ChoiceKind = "scryPlace" | "topdeck" | "exhaustFromHand" | "fromList";

/** What raises a choice: the cards and relics whose words hold an operation that pauses on it. */
export type Raisers = { readonly cards: readonly string[]; readonly relics: readonly string[] };

/** How one way of answering a choice read: it answers, it answers some of the legal answers, or it does not, and why. */
export type Answered = { readonly ok: "answers" | "partly" | "no" | "blind"; readonly why: string };

export type ChoiceFinding = {
  readonly choice: ChoiceKind;
  /** What raised it here: `card <id>`, `relic <id>` (set on the fight), or `none` (set on the fight by `every`: no card or relic of the pack raises it yet). */
  readonly from: string;
  readonly page: Answered;
  readonly text: Answered;
  readonly sim: Answered;
  /**
   * After the answer the choice opens on, the draw pile's count on the page (`[data-value-of="draw"]`) counts every card
   * on the pile, the cards kept or put back on top among them; null for a choice that puts no card on the pile, or a page
   * that shows no count.
   */
  readonly pile: Answered | null;
};

export type ChoicesOut = {
  /** Why nothing could be read, or null. */
  readonly blind: string | null;
  /** Each choice the pack can raise that no fight here reached, with why. */
  readonly unreached: readonly { readonly choice: ChoiceKind; readonly why: string }[];
  readonly findings: readonly ChoiceFinding[];
};

/** choices.tsx `choiceScreens`, as a loaded module hands it over. */
export type ChoicesFn = (client: GameClient<GameShape>, game: unknown, opts?: { readonly every?: boolean }) => ChoicesOut;
