// scratch: mini.ts FIGHTS DECKS N [beam nodes]: a small bot plays each hunt N times with each deck, on two workers' worth of time.
const { game } = await import(`../../content/index.ts`);
const { deckNamed, DECK_GROUPS } = await import(`../decks.ts`);
const { playFight } = await import(`../record.ts`);
const { flagsOf, searcher } = await import(`../search.ts`);
const [fights, decks, n, beam = "4", nodes = "250", from = "900"] = process.argv.slice(2);
const { SKILLS, makeBot, parseFlags, splitFlags } = await import("../../../../packages/sim/src/index.ts");
const who = process.env["BOT"] ?? "mini";
const bot = who === "looks" ? makeBot(game, parseFlags(splitFlags(`--game pelagic ${SKILLS.greedy.flags}`)).spec) : who === "bold" ? makeBot(game, parseFlags(splitFlags("--game pelagic --bot t2 --habits bold")).spec) : searcher(game, flagsOf(["--beam", beam!, "--nodes", nodes!, "--steps", "1200"]));
const m = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)).toFixed(1);
for (const fight of fights!.split(",")) {
  const all: any[] = [];
  const line = (name: string, rows: any[]) => {
    const by: string[] = []; for (let t = 0; t < 10; t++) { const xs = rows.filter((r) => r.lost.length > t).map((r) => r.lost[t]); if (xs.length > rows.length / 4) by.push(`T${t + 2} ${m(xs)}`); }
    const hh: string[] = []; for (let t = 1; t < 9; t++) hh.push(m(rows.map((r) => r.hunter[t] ?? 0)));
    const costs = rows.map((r) => r.hpStart - r.hpEnd);
    console.log(`${who.padEnd(5)} ${name.padEnd(12)} cost ${m(costs).padStart(5)} (${Math.min(...costs)}-${Math.max(...costs)}) turns ${m(rows.map((r) => r.turns))} won ${rows.filter((r) => r.won).length}/${rows.length} | broke ${rows.map((r) => r.broke || "-").join("")} | ${by.join(", ")} | its health ${hh.join(" ")}`);
  };
  for (const d of decks!.split(",").flatMap((x) => DECK_GROUPS[x] ?? [x])) {
    const rows: any[] = [];
    for (let i = 0; i < Number(n); i++) { try { let broke = 0; const r = playFight(game, bot, { fight, deck: deckNamed(d)!, seed: Number(from) + i, difficulty: process.env["REGULAR"] ? "regular" : "hard" }, (w: any) => { const f = (w.next.screen?.enc ?? w.state.screen?.enc)?.mech?.fall?.flags?.["own.turned"]; if (f !== undefined) broke = f; }); rows.push({ ...r, broke }); } catch (e) { console.log(fight, d, i, String(e).slice(0, 200)); } }
    line(d, rows); all.push(...rows);
  }
  line(`ALL ${fight}`, all);
}
export {};
