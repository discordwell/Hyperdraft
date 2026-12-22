// Whether a measure's player is the cause of what it read (ledger LN90; the owner: "when you're playing Cairn, that had
// better fucking be in the very first position because otherwise what are you even doing?"). The reading is the sim's
// (`PlayerCause`, harness unit HS-A): a measure's arm played again by the same player searching wider, turn by turn and
// whole, paired by seed. It is kept at `<runs>/<game>/lab/player-cause.json`.
//
// A census: it lists the reading, and the measure it names when the player is the cause. It fails nothing by itself.
// The dud census, the growth measure and the boss reading read it too: a number read by a player that missed the plain
// play is untrusted there, held and never acted on, until the player is mended. It also lists each fight the strongest
// player stalls in that a player five times as wide ends (the reading of fights that cannot end, which
// `fights.every-fight-ends` gates on the fights neither ends): the player's to mend, never the game's.

import type { Check, Verdict } from "../types.ts";
import { labStamp, readOrMakeTrust } from "./lab-result.ts";

const check: Check = {
  id: "content.player-cause",
  rows: ["LN90"],
  gameRows: true,
  level: "lab",
  cls: "advisory",
  side: { is: "advice", why: "a census" },
  measures: ["player-cause"],
  stages: ["T5", "A2", "A3", "A6", "F3"],
  plants: ["content.player-is-cause"],
  async run(game, ctx): Promise<Verdict> {
    const t = await readOrMakeTrust(ctx, game);
    const { judgeEnds, readEnds } = await import("../fights/every-fight-ends.check.ts");
    const ends = (await readEnds(game, ctx)).ends;
    const stalls = ends === null ? null : judgeEnds(ends);
    return {
      check: check.id,
      state: "pass",
      examined: (t === null ? 0 : 1) + (ends === null ? 0 : 1),
      stamp: labStamp(ctx, null),
      entries: [...(t?.verdict === "player" ? [{ path: t.arm === "" ? t.shown : t.arm }] : []), ...(ends?.long.filter((f) => f.fault === "player").map((f) => ({ path: f.case })) ?? [])],
      evidence: [
        t === null ? "no reading of whether the measuring player is the cause: the census, the growth measure and the boss reading are read as they stand" : t.verdict === "player" ? `the measuring player is the cause on ${t.arm}: ${t.reasons.join("; ")} (${t.shown}); the measures it plays are untrusted until it is mended; ${t.reasons.some((r) => r.startsWith("the run policy")) ? `its run policy takes too few cards: mend what it takes between fights (yard/games/${ctx.gameId}/players/run-policy.json where the game fits one, else the sim's prior, packages/sim/src/policy.ts) until \`pnpm sim:cause\` reads it trusted` : `widen its search: the narrowest beam \`pnpm sim:cause --beam N\` reads trusted goes in yard/games/${ctx.gameId}/players/search.json`}` : t.verdict === "open" ? `whether the measuring player is the cause on ${t.arm} is not settled on the runs read, so faulted nowhere: ${t.reasons.join("; ")} (${t.shown})` : `the measuring player is ${t.verdict === "trusted" ? "trusted" : "not read turn by turn"} on ${t.arm} (${t.shown})${t.reasons.length > 0 && t.verdict === "blind" ? `: ${t.reasons.join("; ")}` : ""}`,
        ...(stalls === null ? [] : stalls.lines.filter((l) => l.startsWith("the player's")).length === 0 ? ["no fight the strongest player stalls in that a wider player ends"] : stalls.lines.filter((l) => l.startsWith("the player's")).map((l) => `a fight the strongest player stalls in: ${l}`)),
      ].join("; "),
    };
  },
};

export default check;
