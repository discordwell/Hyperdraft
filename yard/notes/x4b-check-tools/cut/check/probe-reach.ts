// Scratch: how far the gate's probe gets on the cut (its loop, copied): fights won, boards reached, ore at each board.
import * as core from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
function seeded(n: number): () => number {
  let a = n >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const payloads = core.payloadsOf(game);
for (const runSeed of [1, 2, 3]) {
  const next = seeded(runSeed);
  const pickOf = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
  let s = core.newRun(game, { seed: core.seed(runSeed), difficulty: "regular" });
  const seen: string[] = [];
  let i = 0;
  for (; i < 80 && s.screen.screen !== "over"; i++) {
    const legal = core.legalActions(game, s);
    const ends = legal.filter((l) => l.action.t === "endTurn");
    const plays = legal.filter((l) => l.action.t === "play");
    const hub = legal.filter((l) => l.action.t === "mech");
    let action = (legal.find((l) => l.action.t === "follow") ?? legal[0])?.action;
    if (s.screen.screen === "board") seen.push(`board(ore ${(s.run.mech?.["course"] as { ore: number } | undefined)?.ore}, hub ${hub.length})`);
    if (hub.length > 0 && next() < 0.5) action = pickOf(hub).action;
    else if (plays.length > 0 && next() < 0.5) action = pickOf(plays).action;
    else if (ends.length > 0) {
      const es = core.encSim({ game, state: s, log: core.createLog(false) });
      let payload = (pickOf(ends).action as { readonly payload: string }).payload;
      for (let g = 0; g < 8 && payloads.search.grow !== undefined && next() < 0.7; g++) {
        const more = payloads.search.grow(es, payload).filter((p) => payloads.problem(es, p) === null);
        if (more.length === 0) break;
        payload = pickOf(more);
      }
      action = { t: "endTurn", payload };
    }
    if (action === undefined) break;
    const r = core.step(game, s, action);
    if (!r.ok) throw new Error("refused");
    if (s.screen.screen === "encounter" && r.state.screen.screen !== "encounter") seen.push(`fight ended ${r.state.run.lastEncounter?.result}`);
    s = r.state;
  }
  console.log(`run ${runSeed}: ${i} steps, ends on ${s.screen.screen}: ${seen.join("; ")}`);
}
