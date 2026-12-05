// A save at the first board of a regular run (seed 1, sim's greedy bot), with the named relics added to the run, to
// see what the board and Study draw when a relic changes the economy (Forged Library Card: Study upgrades +1).
// Usage: node relicboard.ts <out.json> <relic,...> [view]
import { writeFileSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const core = await import(`${C}/core/src/index.ts`);
const { noir } = await import(`${C}/content-noir/src/index.ts`);
const pol = await import(`${C}/client/e2e/policy.ts`);
const prof = await import(`${C}/client/src/shared/session/profile.ts`);
const [out, relics, view] = process.argv.slice(2);
const game = noir;
let state: any = core.newRun(game, { seed: core.seed(1), difficulty: "regular", coldOpen: "somebodys_been_in_her_room" });
const player = new pol.Player(game, pol.GREEDY);
for (let n = 0; n < 400; n++) {
  const o = core.observe(game, state);
  if (o.screen.view === (view ?? "board")) break;
  const d = player.next(state, o);
  const r = core.step(game, state, d.action, { events: false });
  state = r.state;
}
state.run.relics = [...state.run.relics, ...relics.split(",").map((r: string) => r)];
const o = core.observe(game, state);
console.log(o.screen.view, "relics", JSON.stringify(state.run.relics), "legal", o.legal.map((l: any) => l.key).join(" "));
writeFileSync(out, JSON.stringify({ v: 1, schema: core.SCHEMA, contentHash: core.contentHash(game.content), state, journal: [], profile: prof.NEW_CLIENT_PROFILE, receipt: null }));
