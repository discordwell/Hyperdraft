// mini.ts FIGHTS DECKS N [beam nodes]: a small bot plays each hunt N times with each deck; health lost, turns, wins. For a rough first number only.
const Y = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { game } = await import(`${Y}/games/pelagic/content/index.ts`);
const { deckNamed, DECK_GROUPS } = await import(`${Y}/games/pelagic/players/decks.ts`);
const { playFight } = await import(`${Y}/games/pelagic/players/record.ts`);
const { flagsOf, searcher } = await import(`${Y}/games/pelagic/players/search.ts`);
const [fights, decks, n, beam = "4", nodes = "250", from = "900"] = process.argv.slice(2);
const bot = searcher(game, flagsOf(["--beam", beam!, "--nodes", nodes!, "--steps", "1200"]));
for (const fight of fights!.split(",")) {
  const rows: any[] = [];
  const per: string[] = []; for (const d of decks!.split(",").flatMap((x) => DECK_GROUPS[x] ?? [x])) for (let i = 0; i < Number(n); i++) { try { const r = playFight(game, bot, { fight, deck: deckNamed(d)!, seed: Number(from) + i, difficulty: process.env["DIFF"] ?? "hard" }); rows.push(r); per.push(`${d}:${r.won ? "" : "L"}${r.hpStart - r.hpEnd}/${r.turns}`); } catch (e) { console.log(fight, d, i, String(e).slice(0, 200)); } }
  const m = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)).toFixed(1);
  const by: string[] = []; for (let t = 0; t < 9; t++) { const xs = rows.filter((r) => r.lost.length > t).map((r) => r.lost[t]); if (xs.length > rows.length / 4) by.push(`T${t + 2} ${m(xs)}`); }
  const hh: string[] = []; for (let t = 1; t < 8; t++) hh.push(m(rows.map((r) => r.hunter[t] ?? 0)));
  console.log(`${fight.padEnd(20)} cost ${m(rows.map((r) => r.hpStart - r.hpEnd)).padStart(5)}  turns ${m(rows.map((r) => r.turns))}  won ${rows.filter((r) => r.won).length}/${rows.length}  | ${by.join(", ")} | its health after T2.. ${hh.join(" ")}`);
  console.log("   " + per.join("  "));
}
