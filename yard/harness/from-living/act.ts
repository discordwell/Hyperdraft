// node act.ts <yard> <seed> <act> <out.json>: the test player TWO plays Hard by the rules to the first chart of that act; the state goes to out.json.
import { writeFileSync } from "node:fs";
const [yard, seed, act, out] = process.argv.slice(2);
const { run } = await import(`${yard}/games/viviston/content/index.ts`);
const { pilot } = await import(`${yard}/games/viviston/players/run.ts`);
const { HABITS } = await import(`${yard}/games/viviston/players/captain.ts`);
let s = run.newRun({ seed: +seed!, difficulty: "hard" }); const p = pilot(HABITS, "TWO", +seed!);
for (let i = 0; i < 20000 && run.ended(s) === null && !(s.asks.length === 0 && (act!.startsWith("f") ? s.place.at === "fight" && s.act === +(act!.slice(1) || 1) : s.place.at === "chart" && s.act === +act!)); i++) { const r = run.step(s, p(s)); if (!r.ok) throw new Error(r.why); s = r.state; }
console.log(run.ended(s) ?? "on its way", "act", s.act, "day", s.day, "lights", s.lights, "blood", s.blood, "containers", s.containers, "deck", s.deck.length, s.deck.map((c: any) => c.id + (c.way ? "/" + c.way : "")).join(" "), "| people", s.people.map((x: any) => x.id).join(" "));
if (run.ended(s) === null) writeFileSync(out!, JSON.stringify(s));
