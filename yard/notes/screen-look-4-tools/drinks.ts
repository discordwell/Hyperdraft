// A save that starts a case that pours (Two Drunks Swinging, the Jungle) with drink cards added to the starter
// deck, so a drinking line can reach the refusal at ten inside the case: as firstTurnSession builds the run (seed 1,
// full HP, day 2), plus the named cards, then the case's encounter starts as the engine starts any case.
// Usage: node drinks.ts <case> <out.json> <card,card,...>
import { writeFileSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const core = await import(`${C}/core/src/index.ts`);
const { noir } = await import(`${C}/content-noir/src/index.ts`);
const prof = await import(`${C}/client/src/shared/session/profile.ts`);
const [caseId, out, list] = process.argv.slice(2);
const game = noir;
const run: any = core.initialRun(game, { seed: core.seed(1), difficulty: "regular", forced: {}, hp: game.content.economy.maxHp, gold: 99, relics: [], flags: [] });
run.closed = ["night_court"];
for (const card of (list ?? "").split(",").filter(Boolean)) {
  const uid = run.nextCardUid++;
  run.deck[String(uid)] = { uid, card, upgraded: false, lifetime: "run", origin: String(uid) };
}
const st: any = { schema: core.SCHEMA, contentHash: core.contentHash(game.content), run, screen: { screen: "board" } };
const sim = { game, state: st, log: core.createLog(false) };
core.startEncounter(sim, { caseId, soured: false, street: (core.caseDef(game.content, caseId) as any).street ? { act: run.act, day: 2 } : null });
core.finishEndedEncounters(sim);
writeFileSync(out, JSON.stringify({ v: 1, schema: core.SCHEMA, contentHash: core.contentHash(game.content), state: st, journal: [], profile: prof.NEW_CLIENT_PROFILE, receipt: null }));
const o = core.observe(game, st);
console.log(JSON.stringify({ case: caseId, view: o.screen.view, deck: Object.keys(run.deck).length, hand: o.screen.hand?.map((h: any) => h.name) }));
