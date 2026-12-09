// Plays the given trace items with packages/sim's own traceLine and prints each line, to check trace-both's "now" lines.
const [yard, ...which] = process.argv.slice(2);
const sim = await import(`${yard}/packages/sim/src/index.ts`);
const game = await sim.loadGame(sim.gameRefOf(sim.manifestOf("four-dollars")));
const items = sim.traceItems();
for (const i of which.map(Number)) console.log(sim.traceLine(game, items[i]));
