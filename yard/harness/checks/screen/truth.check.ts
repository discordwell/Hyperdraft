// Screen truth (truth.ts): on every recorded frame at every size, what the page draws is what the state holds: each
// figure's statuses and intent on a fight at rest, and every enabled control's action on every page. Read from frame
// facts of either version; the facts step reads the state beside the page (loops/held.ts). A frame held at a step's
// moment (packages/shell/src/page.ts MOMENT_TAG) draws the numbers the replay has folded by then, and its facts hold the
// step's last: its truth is read on the frame of the step's end, as the frames pass reads it (gfx/run.ts frameProblems).

import type { Check, Fault } from "../types.ts";
import { MOMENT_TAG } from "../../../packages/shell/src/page.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { heldOf, truthProblems } from "./truth.ts";

const check: Check = {
  id: "screen.truth",
  rows: ["L74", "L140"],
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.truth-status-dropped", "screen.truth-intent-off", "screen.truth-dead-control", "screen.v2-truth-status-dropped", "screen.v2-truth-intent-off", "screen.v2-truth-dead-control"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let pages = 0;
    let figures = 0;
    let controls = 0;
    let blind = 0;
    let moments = 0;
    for (const page of got.set.pages()) {
      pages++;
      if (page.frame.tags.some((t) => t.startsWith(`${MOMENT_TAG}:`))) {
        moments++;
        continue;
      }
      const held = heldOf(page.facts);
      if (held.legal === null && held.figures === null) blind++;
      figures += held.figures?.length ?? 0;
      controls += held.legal === null ? 0 : page.facts.controls.filter((c) => "action-key" in c.attrs).length;
      for (const p of truthProblems(page.facts)) faults.push(pageFault("screen.truth", page, p, p.startsWith("the control") ? "L140" : "L74", "draw what the state holds; a control takes only a legal action"));
    }
    return gateVerdict(check.id, ctx, got.set, faults, [`${pages} pages: ${figures} figures and ${controls} controls with an action held to the state; ${blind} pages whose facts say nothing of the state; ${moments} pages held at a step's moment, read at the step's end`]);
  },
};

export default check;
