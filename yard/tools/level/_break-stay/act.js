const keys = "KEYS".split(" ").filter((x) => x !== "");
const said = [];
for (const k of keys) {
  const r = await page.evaluate(async (key) => { const y = window.__yard; if (key.startsWith("stage:")) { y.stage(key.slice(6).split(",").map(Number)); return "staged"; } const x = await y.act(key); await y.settle(); return x.ok ? "ok" : x.reason; }, k);
  said.push(k + " " + r);
}
await page.waitForTimeout(900);
const now = await page.evaluate(() => { const o = window.__yard.observation(); const s = o.screen; return s.view !== "encounter" ? { view: s.view, hp: o.run.hp, gold: o.run.gold } : { turn: s.turn, hp: o.run.hp, block: s.block, energy: s.energy, now: s.mech && s.mech.case && s.mech.case.now, pays: s.paying && s.paying.now && s.paying.now.text, foes: s.enemies.map((e) => e.uid + " " + e.name + " " + e.hp + " " + (e.intent ? e.intent.text : "-")), steps: s.beats.flatMap((b) => b.steps.map((x) => x.name + " " + x.placed + "/" + x.size)), hand: s.hand.map((c) => c.uid + " " + c.name + "(" + c.cost + ") " + c.symbols.join("/") + " " + c.text) }; });
return said.join("; ") + "\n" + JSON.stringify(now, null, 1) + "\n" + (await shot("SHOT")) + " " + JSON.stringify(errs.slice(-4));
