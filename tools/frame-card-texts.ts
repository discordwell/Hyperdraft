// Every card's words, plain and upgraded, longest first.
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const rows: string[] = []; const ids = Object.keys(game.content.cards).filter((c) => c.startsWith("moth_"));
let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
st.run.deck = Object.fromEntries(ids.flatMap((card, i) => [0, 1].map((tier) => [i * 2 + tier + 1, { uid: i * 2 + tier + 1, card, tier, lifetime: "run", origin: String(i * 2 + tier + 1) }])));
const o = core.observe(game, st); for (const c of o.run.deck) rows.push(`${String(c.text.length).padStart(4)} ${c.card.slice(5)}${c.tierMark.plus > 0 ? "+" : ""} [${c.cost}] ${c.name}: ${c.text}`);
console.log(rows.sort().reverse().join("\n"));
