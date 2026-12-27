// node table.mjs [hills] [regular]: how often each player wins the same hills, and with what.
import { FINDS } from "./ground.mjs";
import { PLAYERS, play } from "./players.mjs";
import { start } from "./rules.mjs";

const many = Number(process.argv[2] ?? 200), hard = process.argv[3] !== "regular", names = Object.keys(PLAYERS), won = {};
const mean = (list) => (list.reduce((a, b) => a + b, 0) / Math.max(1, list.length)).toFixed(1);
for (const name of names) {
  const t = Date.now(), ends = [];
  for (let seed = 1; seed <= many; seed++) {
    // Every second hill as somebody has it who has met everything already.
    const met = seed % 2 === 0 ? Object.fromEntries(FINDS.map((f, i) => [f, (i * seed) % 7])) : {};
    ends.push(play(PLAYERS[name], start({ seed, hard, met })));
  }
  won[name] = ends.map((e) => e.state.end === "won");
  const blasts = ends.map((e) => Math.max(0, ...e.events.filter((x) => x.e === "bang").map((_, i, a) => a.length)));
  const died = {};
  for (const e of ends) if (e.state.end === "lost") { const at = e.events.at(-1).where === "hall" ? "hall" : `room ${e.state.rooms.reduce((b, r) => (r.done ? Math.max(b, r.band + 1) : b), 0)}`; died[at] = (died[at] ?? 0) + 1; }
  console.log(`${name.padEnd(6)} wins ${String(Math.round((100 * won[name].filter(Boolean).length) / many)).padStart(3)}%  health ${mean(ends.map((e) => e.state.health))}  level ${mean(ends.map((e) => e.state.level))}  swings ${mean(ends.map((e) => e.state.swings))}  over ${mean(ends.map((e) => e.state.over))}  bangs ${mean(blasts)}  lost at ${JSON.stringify(died)}  ${((Date.now() - t) / many).toFixed(0)} ms a hill`);
}
for (const name of names.slice(0, 3)) {
  const both = won.ahead.map((w, i) => w && !won[name][i]).filter(Boolean).length, all = won.ahead.filter(Boolean).length;
  console.log(`${name} loses ${Math.round((100 * both) / Math.max(1, all))}% of the hills that ahead wins`);
}
