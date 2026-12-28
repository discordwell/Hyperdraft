// node count/lull.mjs <hills> <hard|regular> <name>, in the hill's folder. In the wet hills: how often the water is let down on the den, after how many swings and noises, and what that is worth.
import { pathToFileURL } from "node:url";
const at = (f) => pathToFileURL(`${process.cwd()}/${f}`), { start, step, lulled, FINDS, NUM } = await import(at("rules.mjs")), { PLAYERS, play } = await import(at("players.mjs"));
const [many = "60", which = "hard", name = "sneak"] = process.argv.slice(2), hard = which !== "regular", all = [];
for (let n = 0, seed = 4; n < Number(many); n++, seed += 3) {
  const met = seed % 2 === 0 ? Object.fromEntries(FINDS.map((f, i) => [f, (i * seed) % 7])) : {};
  let s = start({ seed, hard, met });
  const { state, keys } = play(PLAYERS[name], s);
  let when = null;
  for (const k of keys) { s = step(s, k).state; if (when === null && lulled(s)) when = { swings: s.swings, noises: NUM[which].breath - s.breath }; }
  all.push({ won: state.end === "won" && !state.bear.up && !state.bear.hers, when, health: state.health });
}
const mean = (l, f) => (l.reduce((a, x) => a + f(x), 0) / Math.max(1, l.length)).toFixed(1), yes = all.filter((x) => x.when !== null), no = all.filter((x) => x.when === null);
console.log(`${name}, ${which}, ${all.length} wet hills: water on the den in ${yes.length}, after ${mean(yes, (x) => x.when.swings)} swings and ${mean(yes, (x) => x.when.noises)} noises (${Math.min(...yes.map((x) => x.when.noises))} to ${Math.max(...yes.map((x) => x.when.noises))}); won past it ${yes.filter((x) => x.won).length} of ${yes.length} with it, ${no.filter((x) => x.won).length} of ${no.length} without`);
