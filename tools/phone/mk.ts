// node mk.ts OUT: the hardest fights to draw on a phone, made from saved ones: three foes with four statuses each, ten cards with the longest words, the largest numbers.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const S = process.env.HOME + "/moth-notes/phone/base/", out = process.argv[2]!; mkdirSync(out, { recursive: true });
const load = (f: string) => JSON.parse(readFileSync(S + f + ".json", "utf8"));
const st = load("a3-3_pier-T1"), e = st.screen.enc, gull = load("a3-3_mast-T1").screen.enc.enemies[0];
const LONG = ["moth_tinder", "moth_breakers", "moth_shavings", "moth_beach_fire", "moth_night_watch", "moth_search", "moth_kiln", "moth_gale", "moth_mirror", "moth_wake"];
const ids = Object.keys((await import(process.env.YARD + "/games/mothlight/content/index.ts")).game.content.cards);
const names = (await import(process.env.YARD + "/games/mothlight/content/index.ts")).game.content.cards as any;
const by = (n: string) => ids.find((i) => names[i].name === n) ?? (console.log("no", n), ids[0]);
const hand = ["Tinderbox", "Breakers", "Lamp Shavings", "Beach Fire", "Night Watch", "Searchlight", "Feeding Frenzy", "Mirror Bay", "Keep the Light", "Lantern Spark"].map(by);
e.enemies = [e.enemies[0], e.enemies[1], { ...gull, uid: 3, origin: "s2" }]; e.arrived = ["s0", "s1", "s2"];
e.enemies.forEach((x: any, i: number) => { x.statuses = { grit: 12 + i, exposed: 3, shaken: 2, bleeding: 24 + i }; x.block = [18, 0, 124][i]; });
e.player = { ...e.player, energy: 10, block: 148, statuses: { grit: 23, exposed: 2, shaken: 3, bleeding: 11 } };
while (e.piles.hand.length < 10) { const u = e.piles.unseen.pop() ?? e.piles.discard.pop(); e.piles.hand.push({ ...e.piles.hand[0], uid: typeof u === "object" ? u.uid : u }); }
e.piles.hand.forEach((h: any, i: number) => (st.run.deck[h.uid].card = hand[i])); st.run.hp = 87; st.run.maxHp = 110; st.run.gold = 1284;
writeFileSync(out + "/ph-worst3.json", JSON.stringify(st));
const one = structuredClone(st); one.screen.enc.player.energy = 1; one.screen.enc.enemies.length = 1; one.screen.enc.arrived = ["s0"]; writeFileSync(out + "/ph-one.json", JSON.stringify(one));
const ch = load("hand10-a2"); ch.run.deck[ch.screen.enc.piles.hand[0].uid].card = by("Lamp Shavings"); ch.run.deck[ch.screen.enc.piles.hand[1].uid].card = by("Soundings"); ch.run.deck[ch.screen.enc.piles.hand[2].uid].card = by("Moult"); writeFileSync(out + "/ph-choice.json", JSON.stringify(ch));
const five = structuredClone(st); five.screen.enc.piles.unseen.push(...five.screen.enc.piles.hand.splice(4).map((h: any) => h.uid)); writeFileSync(out + "/ph-four.json", JSON.stringify(five));
// the endings: a run lost and a run won, played on from a saved fight by the first action that ends it
const core = await import(process.env.YARD + "/packages/core/src/index.ts"); const { game } = await import(process.env.YARD + "/games/mothlight/content/index.ts");
const on = (s: any, pick: (l: any[]) => any) => { for (let i = 0; i < 400 && core.observe(game, s).screen.view !== "over"; i++) { const L = core.legalActions(game, s); const a = pick(L) ?? L[0]; const r = core.step(game, s, a.action ?? a); if (!r.ok) { console.log("stuck", JSON.stringify(r).slice(0, 200)); break; } s = r.state; } return s; };
const lose = load("a1-1_beacon-T3"); lose.run.hp = 1; writeFileSync(out + "/ph-lost.json", JSON.stringify(on(lose, (L) => L.find((l) => (l.action ?? l).t === "endTurn"))));
const win = load("a3-3_beacon-T5"); win.screen.enc.enemies.forEach((e: any) => { e.hp = 1; e.block = 0; }); writeFileSync(out + "/ph-won.json", JSON.stringify(on(win, (L) => L.find((l) => (l.action ?? l).t === "play" && (l.action ?? l).target !== null))));
for (const f of ["ph-lost", "ph-won"]) console.log(f, JSON.stringify(core.observe(game, JSON.parse(readFileSync(out + "/" + f + ".json", "utf8"))).screen).slice(0, 200));
const five5 = load("a2-2_pool-T1"); five5.screen.enc.enemies.forEach((x: any, i: number) => { x.statuses = { grit: 12 + i, exposed: 3, shaken: 2, bleeding: 24 + i }; x.block = [18, 0, 124][i]; }); five5.screen.enc.player.energy = 5; writeFileSync(out + "/ph-marks.json", JSON.stringify(five5));
