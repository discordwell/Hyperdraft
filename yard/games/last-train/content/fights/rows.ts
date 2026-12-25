// How a fight is written: its row. The rows stand in act1.ts, act2.ts and act3.ts; content/keys.ts gathers them and
// content/fights.ts makes the game's cases of them. A fight's name and lines are the story's, by its scene (bible/story.ts).

import type { NonEmpty } from "../../../../packages/core/src/index.ts";
import type { Trouble } from "../../mechanics/types.ts";
import type { FoeKey } from "../keys.ts";

/**
 * A fight's part in its act. `open`: the act starts on one of these. `plain`: dealt on the chart's Fight stops, none
 * twice. `hard`: on its Hard fight stops. `boss`: the end of the line,
 * and of several in an act a run is dealt one, never the one of the run before it (core run/deal.ts); the first is the act's own. `alone`: on no chart, opened by itself
 * (content/starts.ts).
 */
export type FightKind = "open" | "plain" | "hard" | "boss" | "alone";

export type FightRow = {
  readonly kind: FightKind;
  /** Where its trouble comes from, as the chart marks it. */
  readonly trouble: Trouble;
  /** The story's scene it plays, whose row is the lowest the fight stands on. */
  readonly scene: string;
  /** Its foes, in board order. `skip`: how many moves into its order one starts, where its kind's own start (foes/rows.ts `apart`, `waits`) is not the one. */
  readonly room: NonEmpty<FoeKey | { readonly foe: FoeKey; readonly skip: number }>;
  /**
   * On Hard, who else stands there from the start, after the room: a foe of an act before, with more health than there. A
   * train that has come together walks through a room of its own act (2026-12-25: 16 runs of 20 won on Hard).
   */
  readonly onHard?: NonEmpty<{ readonly foe: FoeKey; readonly hp: number }>;
  /** Beaten, it brings the back car home. */
  readonly bringsBackCar?: true;
};
export type FightRows = Readonly<Record<string, FightRow>>;
