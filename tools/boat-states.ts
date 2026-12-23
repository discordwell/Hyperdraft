// boat-states.ts: saves at the trading boat, one an act, and one on the stop before it. YARD=<yard> node boat-states.ts
import { writeFileSync } from "node:fs"; import { homedir } from "node:os";
const Y = process.env.YARD!; const core = await import(`${Y}/packages/core/src/index.ts`); const { game } = await import(`${Y}/games/mothlight/content/index.ts`); const { lanternOf } = await import(`${Y}/games/mothlight/mechanics/wick.ts`); const { roadOf } = await import(`${Y}/games/mothlight/mechanics/road.ts`);
const { newRun, makeMap, seed, legalAction, step, observe, cardId } = core;
const act = (s: any, k: string) => { const e = legalAction(game, s, k); if (!e) throw new Error(`no ${k}: ${observe(game, s).legal.map((l: any) => l.key).join(" ")}`); const r = step(game, s, e.action); if (!r.ok) throw new Error(r.rejected.reason); return r.state; };
const wayTo = (stops: any[], stop: any): string[] => { const b = stops.find(s => s.to.includes(stop.id)); return b === undefined ? [stop.id] : [...wayTo(stops, b), stop.id]; };
const cards = Object.values(game.content.cards).filter((c: any) => ["common", "uncommon", "rare"].includes(c.rarity)) as any[];
const relics = Object.values(game.content.relics).filter((r: any) => ["common", "uncommon"].includes(r.rarity)) as any[];
const save = (name: string, s: any) => { writeFileSync(`${homedir()}/moth-tools/states/${name}.json`, JSON.stringify(s)); const o = observe(game, s); console.log(name, s.screen.screen, s.run.gold, JSON.stringify(s.screen.stock?.cards.map((c: any) => [c.offer.card, c.price])), JSON.stringify(s.screen.stock?.relics.map((c: any) => [c.relic, c.price])), o.legal.map((l: any) => l.key).filter((k: string) => !/removeCard/.test(k)).join(" ")); };
for (const [on, n0, lit, gold, sold] of [[1, 3, 2, 11, 0], [2, 11, 6, 17, 3], [3, 21, 1, 9, 1]] as const) for (let n = n0; n < n0 + 40; n++) {
  let s = act(newRun(game, { seed: seed(n), difficulty: "hard", relics: relics.slice(on * 2, on * 2 + on + 1).map(r => r.id) }), "leaveRelic");
  s = structuredClone(s); s.run.act = on; s.run.map = makeMap(game, s.run, on); const { stops } = s.run.map, shop = stops.find((x: any) => x.kind === "shop"), before = stops.find((x: any) => shop && x.to.includes(shop.id)); if (!shop || !before) continue;
  s.run.map = { ...s.run.map, at: before.id, taken: wayTo(stops, before), done: true }; s.run.gold = gold; s.run.hp = 41;
  for (let i = 0; i < on * 4; i++) { const uid = s.run.nextCardUid++; s.run.deck[uid] = { uid, card: cards[(n * 7 + i * 5) % cards.length].id, tier: i % 3 === 0 ? 1 : 0, lifetime: "run", origin: `x${i}` }; }
  const w = { ...lanternOf(s.run), lit, last: "lit" }; s.run.mech = { ...s.run.mech, wick: { ...w, road: { ...roadOf({ mech: { wick: w } }), ...(sold > 0 ? { sold } : {}) } } };
  if (!observe(game, s).legal.some((l: any) => l.key === `travel:${shop.id}`)) continue;
  if (on === 1) save("boat-before", s);
  save(`boat-a${on}`, act(s, `travel:${shop.id}`)); break;
}
