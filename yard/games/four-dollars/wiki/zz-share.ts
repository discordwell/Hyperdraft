import { SCHEMA, contentHash, createLog, doorOpens, initialRun, legalActions, observe, seed, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
const C: any = noir.content, N = 1000, extra = ["con_artist", "sweet_talk", "a_little_pressure"];
const at = (n: number, act: number, id: string) => { const run: any = initialRun(noir, { seed: seed(n), difficulty: "hard", forced: {}, flags: [], deal: { places: { [act]: { callers: [id] } }, last: [] } } as never);
  Object.assign(run, { act, day: 3, hp: 20, gold: 500, relics: ["mouthguard"], leads: [], called: C.callers.list.filter((x: any) => x.id !== id && x.on).map((x: any) => ({ id: x.id, way: "", act, day: 1 })) });
  extra.forEach((card, i) => (run.deck[900 + i] = { uid: 900 + i, card, tier: 0, lifetime: "run", bonus: [], origin: `x${i}` }));
  return { schema: SCHEMA, contentHash: contentHash(C), run, screen: { screen: "board" } } as any; };
const share = (o: any) => Object.entries(o).sort((a: any, b: any) => b[1] - a[1]).map(([k, v]: any) => `${k} ${(v / 10).toFixed(1)}%`).join(", ");
const inc = (o: any, k: string, n = 1) => { o[k] = (o[k] ?? 0) + n; };
for (const [id, way, act] of [["friday_money", "give", 1], ["after_the_ragman", "files", 2], ["miss_toole_trades", "cut", 2]] as const) { const o: any = {};
  for (let n = 1; n <= N; n++) { const s = at(n, act, id); if (id === "after_the_ragman") { s.run.day = 1; s.run.called = s.run.called.filter((c: any) => c.id !== id); }
    const l = legalActions(noir, s).find((x) => x.key.endsWith(`:${way}`))!; const r: any = step(noir, s, l.action); 
    if (way === "cut") { const before = Object.values(s.run.deck) as any[], left = new Set(Object.keys(r.state.run.deck)); const gone = before.find((c) => !left.has(String(c.uid))); inc(o, C.starterDeck.includes(gone.card) ? "a starting card" : "a card picked"); }
    else inc(o, (r.state.run.favors ?? []).join()); }
  console.log(id, way, share(o)); }
for (const [id, way, act] of [["the_sealed_letter", "open", 1], ["the_wrong_coat", "hang", 2], ["miss_toole_trades", "cut", 2], ["felds_shelf", "pair", 1], ["the_wrong_coat", "left", 2], ["miss_toole_trades", "give", 2]] as const) { const o: any = {}; let k = 0;
  for (let n = 1; n <= N; n++) { const s = at(n, act, id); const r: any = step(noir, s, legalActions(noir, s).find((x) => x.key.endsWith(`:${way}`))!.action); 
    for (const l of legalActions(noir, r.state) as any[]) { if (l.action.t === "takeCard") { k++; inc(o, C.cards[l.key.split(":")[1]]?.rarity); } if (l.action.t === "takeRelic") { k++; inc(o, C.relics[l.action.relic].rarity); } } }
  for (const x in o) o[x] = (o[x] / k) * 1000; console.log(id, way, "each laid out:", share(o)); }
for (const d of ["sid", "stevedore"]) for (const act of [1, 2, 3]) { const o: any = {}, w: any = {}; for (let n = 1; n <= N; n++) { const s = at(n, act, "nobody"); s.run.day = 5; s.run.door = { act, came: C.door.list.filter((x: any) => x.id !== d).map((x: any) => x.id) }; s.run.called = C.callers.list.map((c: any) => ({ id: c.id, way: "", act, day: 1 })); doorOpens({ game: noir, state: s, log: createLog(false) } as never); const v = (observe(noir, s).screen as any).door; inc(o, `$${v.price}`); } console.log(d, act, share(o)); }
{ // the doctor's line, a point at a time
  for (const maxHp of [70, 80, 63]) { let top = 0; for (let hp = 1; hp <= maxHp; hp++) { const s = at(1, 2, "nobody"); s.run.hp = hp; s.run.maxHp = maxHp; s.run.day = 5; s.run.called = C.callers.list.map((c: any) => ({ id: c.id, way: "", act: 2, day: 1 })); s.run.door = { act: 2, came: C.door.list.filter((x: any) => x.id !== "doc").map((x: any) => x.id) }; doorOpens({ game: noir, state: s, log: createLog(false) } as never); if ((observe(noir, s).screen as any).door) top = hp; } console.log(`Doc Hennessy comes up to ${top} of ${maxHp}`); } }
{ // what raises the Super's price
  const price = (s: any) => { s.run.door = { act: 1, came: C.door.list.filter((x: any) => x.id !== "super").map((x: any) => x.id) }; s.run.day = 5; doorOpens({ game: noir, state: s, log: createLog(false) } as never); return (observe(noir, s).screen as any).door.price; };
  const s = at(1, 1, "the_barber_on_ninth"); const p0 = price(structuredClone(s)); let t: any = (step(noir, s, legalActions(noir, s).find((x) => x.key.endsWith(":trim"))!.action) as any).state; t = (step(noir, t, legalActions(noir, t)[0]!.action) as any).state; const p1 = price(t);
  let u: any = (step(noir, t, legalActions(noir, t).find((x) => x.key.includes("door:super"))!.action) as any).state; u = (step(noir, u, legalActions(noir, u)[0]!.action) as any).state; u.run.door = undefined; const p2 = price(u); u.run.removals = 1; const p3 = price(u);
  console.log("Super: fresh", p0, "after the barber", p1, "after the Super himself", p2, "after one bought at the shop", p3, "deck", Object.keys(u.run.deck).length); }
