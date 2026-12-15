// The game is not solved by one route (BRIEF 5.24, the owner: "This feels a little bit like it's solved"; targets.ts
// `routes.one-route`): of the strongest player's winning decks over whole runs, as the measure read them, no route rides
// every one. Read on at least `routes.least-decks` decks; under that, or when the player read took no card, it is
// undecided and says why. The reference game's most-held scaling card (`routes.share-reference`) is printed beside it.

import type { Check, Fault, Verdict } from "../types.ts";
import { TARGETS } from "../../targets.ts";
import { readRoutes, routesStamp } from "./routes-result.ts";

// Every game's row (BRIEF 5.24); L122 is the first game's reading of the same ask.
const ROW = "B5.24-routes";

const check: Check = {
  id: "bold.one-route",
  rows: [ROW, "L122", "L124"],
  level: "reference",
  cls: "band",
  holds: { stage: false, why: "a measure of routes; tuning takes it" },
  stages: ["A6", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "routes.one-route",
  plants: ["bold.one-route-wins"],
  async run(game, ctx): Promise<Verdict> {
    const r = await readRoutes(game, ctx, ROW, false);
    const faults: Fault[] = [...r.faults];
    const j = r.judged;
    const every = TARGETS["routes.one-route"].value;
    const top = j?.largest ?? null;
    if (j !== null && top !== null && top.share >= every)
      faults.push({
        code: "bold.one-route",
        path: top.route,
        message: `${top.route} rides every one of the ${r.measured?.runs?.decks.length ?? 0} decks read of ${r.measured?.runs?.player ?? "the strongest player"}`,
        row: ROW,
        fix: "raise a second route to its level (bold.routes), and make this one's count one the player arranges; never cap it",
      });
    const undecided = j !== null && j.unshared !== null && faults.length === 0;
    return {
      check: check.id,
      state: faults.length > 0 ? "fail" : undecided ? "undecided" : "pass",
      ...(top === null ? {} : { value: top.share }),
      examined: r.measured?.runs?.decks.length ?? 0,
      stamp: routesStamp(ctx, r.measured, r.measured?.runs?.player ?? "none"),
      faults,
      evidence: [
        r.measured === null ? `no result at ${r.file}` : `the scaling measure ${r.file}`,
        j === null ? "not judged" : j.unshared !== null ? `no share read: ${j.unshared}` : `shares: ${j.routes.map((x) => `${x.id} ${x.share === null ? "-" : `${Math.round(x.share * 100)}%`}`).join("; ")}`,
        j?.sameness == null ? "" : `two read decks alike in ${Math.round(j.sameness.alike * 100)}% of ${j.sameness.pairs} pairs`,
        `the reference game's most-held scaling card: up to ${Math.round(TARGETS["routes.share-reference"].value * 100)}% of a character's wins (routes.share-reference)`,
      ].filter((x) => x !== "").join("; "),
    };
  },
};

export default check;
