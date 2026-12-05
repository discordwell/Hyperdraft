// A save that starts an Act 1 elite or boss with the deck a real run brings to it: sim's greedy bot (the e2e player)
// plays a whole regular run in Node from `seed` and its run state is taken as the run's boss encounter starts (for a
// boss) or after its `afterCases`-th closed case (for an elite). Then the asked case's encounter starts from that run,
// as the engine starts any case. Written as the page's save envelope, so the page resumes it through CONTINUE.
// Usage: node grown.ts <case> <seed> <afterCases|boss> <out.json>
import { writeFileSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const core = await import(`${C}/core/src/index.ts`);
const { noir } = await import(`${C}/content-noir/src/index.ts`);
const pol = await import(`${C}/client/e2e/policy.ts`);
const prof = await import(`${C}/client/src/shared/session/profile.ts`);

const [caseId, seedArg, when, out] = process.argv.slice(2);
const game = noir;
let state: any = core.newRun(game, { seed: core.seed(Number(seedArg)), difficulty: "regular", coldOpen: "somebodys_been_in_her_room" });
const player = new pol.Player(game, pol.GREEDY);
let closed = 0;
let taken: any = null;
for (let n = 0; n < 4000 && taken === null; n++) {
  const o = core.observe(game, state);
  if (o.screen.view === "over") break;
  if (o.screen.view === "encounter" && when === "boss" && (core.caseDef(game.content, o.screen.case.id ?? o.screen.case) as any).tier === "boss") { taken = structuredClone(state.run); break; }
  const d = player.next(state, o);
  const r = core.step(game, state, d.action, { events: false });
  if (!r.ok) throw new Error("refused");
  const wasEnc = o.screen.view === "encounter";
  state = r.state;
  const now = core.observe(game, state);
  if (wasEnc && now.screen.view !== "encounter" && now.screen.view !== "over") {
    closed++;
    if (when !== "boss" && closed >= Number(when)) taken = structuredClone(state.run);
  }
}
if (taken === null) throw new Error("no run state taken (the run ended first)");
const st: any = { schema: core.SCHEMA, contentHash: core.contentHash(game.content), run: taken, screen: { screen: "board" } };
const sim = { game, state: st, log: core.createLog(false) };
core.startEncounter(sim, { caseId, soured: false, street: (core.caseDef(game.content, caseId) as any).street ? { act: taken.act, day: taken.day } : null });
core.finishEndedEncounters(sim);
const env = { v: 1, schema: core.SCHEMA, contentHash: core.contentHash(game.content), state: st, journal: [], profile: prof.NEW_CLIENT_PROFILE, receipt: null };
writeFileSync(out, JSON.stringify(env));
const o = core.observe(game, st);
console.log(JSON.stringify({ case: caseId, view: o.screen.view, hp: o.run.hp, maxHp: o.run.maxHp, deck: (taken.deck ?? taken.cards ?? []).length, keys: Object.keys(taken).join(",").slice(0, 300), relics: taken.relics?.length, day: taken.day, closedCases: closed }));
