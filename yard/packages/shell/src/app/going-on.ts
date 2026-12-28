// What a title's button on the saved run says, and whether it comes before NEW RUN. A run that goes on is gone back to,
// first of all. One that is won has only its ending left, and is kept for its pictures and its numbers (ask G2-won-reload),
// so a new run comes first there and the button says what it opens. Regression (2026-12-22, from play):
// after a win CONTINUE stood first, and all it did was play the ending again. A run lost in a fight the game can look back
// at has its ending kept too, for there he asks why he lost (lookback/WhyLost.tsx). It is called his last run:
// SEE THE ENDING promised a story's end, and what opened was "Killed by ..." (a player by hand, 2026-12-28).

import type { ShellState } from "../game.ts";
import type { TipWords } from "../ui/Tip.tsx";

export type GoingOn = {
  readonly label: string;
  readonly words: TipWords;
  /** Before NEW RUN, as the page's first button. */
  readonly first: boolean;
  /** Where the run stands (stands.ts), for a line of its own under the label (GoesOn.tsx); null for one that is over, and with none to say. */
  readonly at: string | null;
};

const CONTINUE: Omit<GoingOn, "at"> = { label: "CONTINUE", words: { title: "Continue", line: "Go back to your saved run, where you left it." }, first: true };
const ENDING: GoingOn = { at: null, label: "SEE THE ENDING", words: { title: "See the ending", line: "Open the ending of your last run once more." }, first: false };

const LOST: GoingOn = { at: null, label: "YOUR LAST RUN", words: { title: "Your last run", line: "Open the last page of the run you lost once more." }, first: false };

/** The button on the run the slot holds, or null where it holds none to go on with. */
export const goingOn = (save: ShellState["save"]): GoingOn | null => (save.kind !== "ok" ? null : save.won === true ? ENDING : save.lost === true ? LOST : { ...CONTINUE, at: save.at ?? null });
