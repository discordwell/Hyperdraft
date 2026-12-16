// The page keeps no copy of an engine rule (WHY.md ask 7; the second game's page said a light laid on the seam's face
// would leave it open, by a rule the page kept of its own, and the engine kept the light there for the fight). Every
// claim a game's page draws of what an action will do (page.ts `Says`: a cost mark, a forecast's words, a word on what
// stays or leaves) is held to what the engine's own step does when that action is taken, on every card kind in every
// place, in hand and laid (harness/checks/page/sweep.tsx).
//
// It fails a claim the step does not bear out, a claim that does not read, a claim the facts cannot read (no `where` for
// what stays or leaves, a field `truth` does not give), and a page that declares no claim at all: a page whose
// forecasts say nothing the sweep can read is not held to anything, and is not passed. A client whose state is its own
// gives the way in from the pack's (`PackBridge.enter`), or it is not reached and fails.
//
// What a game's client exposes for it: the claim's attributes on the element that shows it (the shell's `Card` takes a
// `says` for its cost mark; the client template draws one on every hand card), `FactsTable.where` for the things its
// claims name, `FactsTable.truth` for the numbers, and `PackBridge.enter` when its state wraps the pack's.

import type { Check, Fault, Verdict } from "../types.ts";
import { pagesOf, reachLine } from "./pages.ts";

const ROW = "B5.29-page-says";

const FIX = "draw what the engine's own step does: read the number or the place from the observation or from the forecast's own step, never from a rule the page keeps of its own";

const check: Check = {
  id: "page.says-true",
  rows: [ROW],
  // A game's own row of the same fault (the second game's LN106, LN107) binds to it by `yard note --bind`.
  gameRows: true,
  level: "engine",
  cls: "gate",
  holds: { stage: false, why: "a page's claim against the engine; the game plays" },
  stages: ["T7", "A1", "A3", "G2", "G4", "J1", "F1", "F6"],
  plants: ["page.says-own-rule"],
  needs: "the client draws each claim of what an action will do with page.ts's says attributes (the template's hand cards do), and its facts give where for the things its claims name; a client whose state wraps the pack's gives engine.pack.enter",
  async run(game, ctx): Promise<Verdict> {
    const p = await pagesOf(game, ctx);
    if ("state" in p) return { check: check.id, state: p.state, examined: 0, stamp: ctx.stamp, evidence: p.why };
    const o = p.out;
    const faults: Fault[] = [];
    if (o.blind !== null) faults.push({ code: "page.not-reached", path: p.client, message: o.blind, row: ROW, fix: "give the engine's pack bridge `enter`, which holds a state of the pack's as this engine holds it" });
    for (const f of o.says) faults.push({ code: "page.says-wrong", path: `${f.place}, ${f.kind} ${f.how}${f.step === null ? "" : ` (${f.step})`}`, message: f.message, row: ROW, fix: FIX });
    if (o.blind === null && o.claims.read === 0) faults.push({ code: "page.says-nothing", path: p.client, message: "the page declares no claim of what an action will do (page.ts `Says`): its cost marks and forecasts are held to nothing", row: ROW, fix: "draw each claim with page.ts's says attributes on the element that shows it (the shell's Card takes `says` for its cost mark)" });
    for (const why of o.claims.unreadWhy) faults.push({ code: "page.says-unread", path: p.client, message: why, row: ROW, fix: "give the facts' `where` the things the claims name, and `truth` the fields" });
    // A control whose action changes what the facts give, which no claim on its page names (ask A1-says-unclaimed).
    for (const u of o.unclaimed) faults.push({ code: "page.says-unclaimed", path: `scripted frame ${u.frame}`, message: `${u.name} changes ${u.changes.slice(0, 3).join(", ")}${u.changes.length > 3 ? ` and ${u.changes.length - 3} more` : ""}, and no claim on the page says so`, row: ROW, fix: "draw on the control what its action does, with page.ts's says attributes (a cost, what stays or leaves), read from the engine's own step" });
    const seen = new Set<string>();
    const listed = faults.filter((f) => {
      const k = `${f.code}|${f.message}`;
      return seen.has(k) ? false : (seen.add(k), true);
    });
    return {
      check: check.id,
      state: listed.length === 0 ? "pass" : "fail",
      examined: o.claims.read,
      stamp: ctx.stamp,
      faults: listed.slice(0, 150),
      evidence: `${reachLine(o)}; ${o.claims.read} claims read, ${o.claims.held} held to the engine's step, ${o.says.length} not, ${o.claims.unread} unread`,
    };
  },
};

export default check;
