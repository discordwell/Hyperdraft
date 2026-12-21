// Every card renders (WHY.md ask 8; the second game's fight page went blank whenever its starter's scaler was in hand,
// after an engine operation was renamed, and the client that drew it reached the trunk with 44 red tests). Each card
// kind of the pack, in every place it names, is drawn in hand, laid or played, and offered, at the narrow and the wide
// end of the window's sizes (harness/checks/page/sweep.tsx). A page that throws, draws nothing, or leaves the card in
// hand or on offer out, fails, with the line of the game's own code that threw.
//
// The stage's end holds the other half of the ask: a stage whose merge changes a game's rules runs that game's client
// typecheck and suite (run/client-suite.ts).

import type { Check, Fault, Verdict } from "../types.ts";
import { pagesOf, reachLine } from "./pages.ts";

const ROW = "B5.29-renders";

const check: Check = {
  id: "page.every-card-renders",
  rows: [ROW],
  // A game's own row of the same fault (the second game's LN106, LN107) binds to it by `yard note --bind`.
  gameRows: true,
  level: "engine",
  cls: "gate",
  side: { is: "unplayable", codes: { "page.threw": "crash", "page.blank": "crash" }, why: "a page that throws or draws nothing with a card on it" },
  stages: ["T7", "A1", "A3", "G2", "G4", "J1", "F1", "F6"],
  plants: ["page.card-throws"],
  needs: "a client whose state wraps the pack's gives engine.pack.enter, so every card kind's pages are reached from the pack",
  async run(game, ctx): Promise<Verdict> {
    const p = await pagesOf(game, ctx);
    if ("state" in p) return { check: check.id, state: p.state, examined: 0, stamp: ctx.stamp, evidence: p.why };
    const o = p.out;
    const faults: Fault[] = [];
    if (o.blind !== null) faults.push({ code: "page.not-reached", path: p.client, message: o.blind, row: ROW, fix: "give the engine's pack bridge `enter`, which holds a state of the pack's as this engine holds it" });
    // One fault for each kind, way and fault, with how many pages it was met on: a kind that throws everywhere is one line.
    const groups = new Map<string, { first: (typeof o.renders)[number]; n: number }>();
    for (const f of o.renders) {
      const k = `${f.kind}|${f.how}|${f.fault}|${f.message}`;
      const g = groups.get(k);
      if (g === undefined) groups.set(k, { first: f, n: 1 });
      else g.n++;
    }
    for (const { first: f, n } of groups.values())
      faults.push({ code: `page.${f.fault === "threw" ? "threw" : f.fault === "blank" ? "blank" : "card-undrawn"}`, path: `${f.kind} ${f.how}`, message: `${f.message}, on ${n} page${n === 1 ? "" : "s"} (the first: ${f.place} at ${f.size}${f.step === null ? "" : `, after ${f.step}`})`, row: ROW, fix: "draw every card the engine can deal: give the page a line for each operation and kind the engine has, and read them from the engine's own words" });
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: o.pages,
      stamp: ctx.stamp,
      faults: faults.slice(0, 150),
      evidence: `${reachLine(o)}; ${o.renders.length} pages failed${groups.size > 0 ? ` (${groups.size} kinds of fault)` : ""}`,
    };
  },
};

export default check;
