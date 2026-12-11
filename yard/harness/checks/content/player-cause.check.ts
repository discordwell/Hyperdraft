// Whether a measure's player is the cause of what it read (ledger LN90; the owner: "when you're playing Cairn, that had
// better fucking be in the very first position because otherwise what are you even doing?"). The reading is the sim's
// (`PlayerCause`, harness unit HS-A): a measure's arm played again by the same player searching wider, turn by turn and
// whole, paired by seed. It is kept at `<runs>/<game>/lab/player-cause.json`.
//
// A census: it lists the reading, and the measure it names when the player is the cause. It fails nothing by itself.
// The dud census, the growth measure and the boss reading read it too: a number read by a player that missed the plain
// play is untrusted there, held and never acted on, until the player is mended.

import type { Check, Verdict } from "../types.ts";
import { labStamp, readOrMakeTrust } from "./lab-result.ts";

const check: Check = {
  id: "content.player-cause",
  rows: ["LN90"],
  level: "lab",
  cls: "advisory",
  stages: ["T5", "A2", "A3", "A6", "F3"],
  plants: ["content.player-is-cause"],
  async run(game, ctx): Promise<Verdict> {
    const t = await readOrMakeTrust(ctx, game);
    return {
      check: check.id,
      state: "pass",
      examined: t === null ? 0 : 1,
      stamp: labStamp(ctx, null),
      entries: t?.verdict === "player" ? [{ path: t.arm === "" ? t.shown : t.arm }] : [],
      evidence: t === null ? "no reading of whether the measuring player is the cause: the census, the growth measure and the boss reading are read as they stand" : t.verdict === "player" ? `the measuring player is the cause on ${t.arm}: ${t.reasons.join("; ")} (${t.shown}); the measures it plays are untrusted until it is mended` : `the measuring player is ${t.verdict === "trusted" ? "trusted" : "not read turn by turn"} on ${t.arm} (${t.shown})${t.reasons.length > 0 && t.verdict === "blind" ? `: ${t.reasons.join("; ")}` : ""}`,
    };
  },
};

export default check;
