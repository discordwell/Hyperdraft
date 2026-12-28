// node table.mjs [hills] [regular]: how often each player wins the same hills, and with what.
import { FINDS } from "./ground.mjs";
import { PLAYERS, play } from "./players.mjs";
import { brings, greatAt, start } from "./rules.mjs";

/** What each bang of a played hill brought: a swing's events run up to the next swing's. */
function bangs(events) {
  const swings = [];
  for (const e of events) { if (e.e === "swing") swings.push([]); swings.at(-1).push(e); }
  return swings.filter((ev) => ev.some((e) => e.e === "bang")).map(brings);
}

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
  const all = ends.map((e) => bangs(e.events)), some = (what) => Math.round((100 * all.filter((b) => b.some(what)).length) / many);
  const died = {};
  for (const e of ends) if (e.state.end === "lost") { const at = e.events.at(-1).where === "hall" ? "hall" : `room ${e.state.rooms.reduce((b, r) => (r.done ? Math.max(b, r.band + 1) : b), 0)}`; died[at] = (died[at] ?? 0) + 1; }
  console.log(`${name.padEnd(6)} wins ${String(Math.round((100 * won[name].filter(Boolean).length) / many)).padStart(3)}%  health ${mean(ends.map((e) => e.state.health))}  level ${mean(ends.map((e) => e.state.level))}  swings ${mean(ends.map((e) => e.state.swings))}  over ${mean(ends.map((e) => e.state.over))}  hills with a keg lit ${some(() => true)}%, unheard ${some((b) => b.quiet)}%, a great dig ${some((b) => b.quiet && b.ore >= greatAt)}%  lost at ${JSON.stringify(died)}  ${((Date.now() - t) / many).toFixed(0)} ms a hill`);
}
// Whether the one who looks ahead digs the same way twice: how alike the ways through two hills are, block for block.
{
  const ways = Array.from({ length: Math.min(40, many) }, (_, n) => { const e = play(PLAYERS.ahead, start({ seed: n + 1, hard })); return new Set(e.keys); });
  let alike = 0, pairs = 0;
  for (let a = 0; a < ways.length; a++) for (let b = a + 1; b < ways.length; b++) { const both = [...ways[a]].filter((k) => ways[b].has(k)).length; alike += both / (ways[a].size + ways[b].size - both); pairs++; }
  console.log(`two ways of ahead have ${Math.round((100 * alike) / pairs)}% of their blocks in common`);
}
for (const name of names.slice(0, 3)) {
  const both = won.ahead.map((w, i) => w && !won[name][i]).filter(Boolean).length, all = won.ahead.filter(Boolean).length;
  console.log(`${name} loses ${Math.round((100 * both) / Math.max(1, all))}% of the hills that ahead wins`);
}
