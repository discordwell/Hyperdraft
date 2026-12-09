//   node trace-verify.ts <yard dir> [<tuning>] <item>...
// Plays the given trace items with packages/sim's own traceLine and prints each line, to check trace-both's "now" lines.
const [yard, ...rest] = process.argv.slice(2);
const tuning = rest[0] !== undefined && /^[a-z]/.test(rest[0]) ? rest[0] : undefined;
const which = tuning === undefined ? rest : rest.slice(1);
const sim = await import(`${yard}/packages/sim/src/index.ts`);
const ref = sim.gameRefOf(sim.manifestOf("four-dollars"));
const game = await sim.loadGame(tuning === undefined ? ref : { ...ref, tuning });
const items = sim.traceItems();
for (const i of which.map(Number)) console.log(sim.traceLine(game, items[i]));
