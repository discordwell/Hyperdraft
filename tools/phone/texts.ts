// every card's name, type, cost and words, base and upgraded, from a run's own view
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const st = core.newRun(game, { seed: core.seed(7), difficulty: "regular" });
const ids = Object.keys(game.content.cards);
for (const tier of [0, 1]) { const run = structuredClone((st as any).run); run.deck = {}; ids.forEach((id, i) => (run.deck[i + 1] = { uid: i + 1, card: id, tier, lifetime: "run", origin: String(i + 1) })); run.nextCardUid = ids.length + 1;
  const o = core.observe(game, { ...st, run }); for (const c of o.run.deck) console.log(`${core.cardLabel(c)} | ${c.type} | ${c.cost} | ${c.text}`); }
