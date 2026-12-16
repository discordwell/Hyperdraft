// More than one way to break the game (BRIEF 5.24; targets.ts `routes.count`): the separate arranged routes that clear
// the growth line, two that need the same partners or where one feeds the other counted once (packages/discover/src/
// routes.ts `routesOf`). Self-starting routes do not count: a way that asks nothing of the player is the fault
// `bold.spike-proved` names. The reference game's own count (`routes.count-reference`) is printed beside it. Where the
// measure was also read at the tier a run reaches (`routes-tier.json`), a route found only there counts too, said as
// found at that tier (asks delve T3-routes-tier, A3-scaler-as-run-plays: Temper counts raised edges and read dead in
// the starter as dealt).

import type { Check, Fault, Verdict } from "../types.ts";
import { TARGETS } from "../../targets.ts";
import { existsSync } from "node:fs";
import { readRoutes, routesStamp, routesTierPath } from "./routes-result.ts";

// Every game's row (BRIEF 5.24); L122 is the first game's reading of the same ask.
const ROW = "B5.24-routes";

const check: Check = {
  id: "bold.routes",
  rows: [ROW, "L122", "L124"],
  gameRows: true,
  level: "lab",
  cls: "band",
  holds: { stage: false, why: "a measure of routes; tuning takes it" },
  stages: ["A3", "A6"],
  on: { player: "lab", difficulty: "hard", acts: [1, 3] },
  target: "routes.count",
  plants: ["bold.two-routes-one"],
  // The stage makes both readings; the brief tells it (asks delve T3-routes-tier, A3-scaler-as-run-plays: the reading at
  // a run's tier was built and nothing made it, so a scaler of raised cards still read dead at every gate).
  needs: "The scaling measure's result (`pnpm discover:routes --game <game>`), and its reading at the tier a run reaches (`pnpm discover:routes --game <game> --tier reached --out runs/<game>/lab/routes-tier.json`): a route found only there counts, said as found at that tier.",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const r = await readRoutes(game, ctx, ROW, true);
    const faults: Fault[] = [...r.faults];
    const j = r.judged;
    const want = TARGETS["routes.count"].value;
    const arranged = j?.routes.filter((x) => x.kind === "arranged") ?? [];
    // The reading at the tier a run reaches, where it stands and reads cleanly: its arranged routes no scaler of the
    // starter's reading already makes.
    const tierFile = routesTierPath(ctx);
    const t = existsSync(tierFile) ? await readRoutes(game, ctx, ROW, false, tierFile) : null;
    const seen = new Set(arranged.flatMap((x) => x.scalers));
    const atTier = t?.judged === null || t?.judged === undefined ? [] : t.judged.routes.filter((x) => x.kind === "arranged" && !x.scalers.some((s) => seen.has(s)));
    const tierSaid = t === null ? null : t.judged === null ? `the reading at a run's tier ${tierFile} was not read: ${t.faults.map((f) => f.message).join("; ")}` : `at tier ${t.measured?.tier?.tier ?? "?"} (${t.measured?.tier?.from ?? "?"}), routes found there alone: ${atTier.map((x) => `${x.id} with ${x.partners.join(", ") || "no partner"}`).join("; ") || "none"}`;
    const separate = (j?.separate ?? 0) + atTier.length;
    if (j !== null && separate < want)
      faults.push({
        code: "bold.few-routes",
        path: r.file,
        message: `${separate} separate arranged routes clear the line ${j.line} (${[...arranged, ...atTier].map((x) => `${x.id} with ${x.partners.join(", ") || "no partner"}`).join("; ") || "none"}); the owner asks for more than one way`,
        row: ROW,
        fix: "raise a scaler the measure calls dead or riding to a route of its own, with partners no other route needs (A3.md); never by capping the route that wins",
      });
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      value: separate,
      examined: j?.scalers.length ?? 0,
      stamp: routesStamp(ctx, r.measured, "the lab's pilot"),
      faults,
      evidence: [
        r.measured === null ? `no result at ${r.file}` : `the scaling measure ${r.file}`,
        j === null ? "not judged" : `routes: ${j.routes.map((x) => `${x.id} (${x.kind}; partners ${x.partners.join(", ") || "none"})`).join("; ") || "none"}`,
        `the reference game carries about ${TARGETS["routes.count-reference"].value} a character (routes.count-reference)`,
        ...(tierSaid === null ? [] : [tierSaid]),
      ].join("; "),
    };
  },
};

export default check;
