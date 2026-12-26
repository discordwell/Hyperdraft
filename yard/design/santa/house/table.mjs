import { start, DECKS, FIGHTS } from "./rules.mjs";
import { play, LAZY } from "./players.mjs";
const N = +(process.argv[2] ?? 12), fights = (process.argv[3] ?? "small!,wet!,full!").split(","), decks = (process.argv[4] ?? "plain").split(",");
const who = (process.argv[5] ?? [...Object.keys(LAZY), "this turn only", "looks ahead"].join(";")).split(";");
for (const d of decks) for (const w of who) {
  let line = `${d.padEnd(9)}${w.padEnd(26)}`;
  for (const f of fights) {
    let won = 0, hp = 0, t = 0, dawn = 0;
    for (let i = 1; i <= N; i++) { const e = play(start({ seed: i, fight: f, deck: d }), w); if (e.over === "won") { won++; hp += e.hp; t += e.turn; } else if (e.hp) dawn++; }
    line += `${f}: ${String(Math.round((100 * won) / N)).padStart(3)}% ${won ? `hp${Math.round(hp / won)} t${(t / won).toFixed(1)}` : "        "} dawn${dawn}   `;
  }
  console.log(line);
}
