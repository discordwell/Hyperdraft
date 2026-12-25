// fork.ts ACT LABEL parts=.. cards=.. fights=.. decks=N i=0 [deal=] K=1,2,3 : the quick player (never stalls) plays till the landing that wins; from there the fight is won at once,
// and again after K turns longer, played for all that a won fight can still give (coin 1, health 10, a point for good 4, a symbol kept 8, a Fix 50, a debt 100, a free copy 40).
import { readFileSync, appendFileSync } from "node:fs";
import { step, observe, legalAction } from "../packages/core/src/index.ts";
import { publicModel } from "../packages/sim/src/index.ts";
import { playerNamed } from "../games/only-skating/players/proof.ts";
import { lineView } from "../games/only-skating/players/record.ts";
import { open, play, inFight, lost, turnOf, notch, barSize, foesLeft, value, lineS, deck, game as base } from "./lib.ts";
import { runWith } from "./with.ts";
const [, , act, label, ...rest] = process.argv; const o: any = Object.fromEntries(rest.map((x) => [x.split("=")[0], x.slice(x.indexOf("=") + 1)])), L = (k: string) => (o[k] ? o[k].split(",") : []);
const { gameOnDeal } = await import("./deal.ts"); const G: any = o.deal ? gameOnDeal(o.deal) : base; const bot: any = playerNamed("free");
const START = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const doors = Number(act) === 1 ? [0, 1].map((n) => ({ name: "start" + n, run: deck({ name: "s", act: 1, hp: 62, maxHp: 70, coin: 90, cards: [...START, ...(n ? ["kickflip", "three_sixty", "rail_ride"] : [])] }) })) : readFileSync("stay/doors.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((d) => d.act === Number(act));
const cards = (s: any) => Object.values(s.run.deck).filter((c: any) => c.lifetime === "run") as any[];
const debt = (s: any) => (s.screen.screen === "encounter" ? s.screen.enc.mech?.debt?.letGo?.length : s.run.mech?.debt?.letGo?.length) ?? 0;
const co = (s: any) => (s.screen.screen === "encounter" ? lineS(s)?.company : s.run.mech?.line?.company);
const lasting = (o.lasting ?? "long_ride_home,notched_deck,hat_on_the_ground,stamp_of_approval,finders_keepers").split(",");
const has = (s: any) => ({ hp: s.run.hp, coin: s.run.gold, points: notch(s), bar: s.screen.screen === "encounter" ? 0 : barSize(s.run.mech?.line?.bar ?? { spin: 0, grind: 0, hands: 0, flip: 0 }), fixed: cards(s).filter((c) => c.tier > 0).length, deck: cards(s).length, debts: debt(s), free: co(s)?.stamped?.length ?? 0 });
const worth = (s: any) => { const h = has(s); return h.coin + 10 * h.hp + 4 * h.points + 8 * h.bar + 50 * h.fixed + 100 * h.debts + 40 * h.free; };
for (const d of doors.slice(Number(o.from ?? 0), Number(o.from ?? 0) + Number(o.decks ?? 2))) for (const key of L("fights")) {
  let s: any = open(runWith(d.run, L("parts"), L("cards"), lasting.filter((p: string) => !L("parts").includes(p))), key, Number(o.i ?? 0), G); bot.reset(); let S: any = null, F: any = null;
  for (let n = 0; n < 2000 && inFight(s); n++) { const obs = observe(G, s), a: any = legalAction(G, s, bot.decide(obs, publicModel(G, s)).key)!.action, r: any = step(G, s, a, { events: false }); if (!inFight(r.state) && !lost(r.state)) { S = s; F = r.state; } s = r.state; }
  if (S === null) { console.log(label, d.name, key, "lost"); continue; }
  const t0 = turnOf(S), w = has(F); const out: string[] = [`now T${t0} hp ${w.hp} coin ${w.coin} pts ${w.points} bar ${w.bar} fixed ${w.fixed} free ${w.free} debts ${w.debts}`]; const row: any = { label, d: d.name, key, t0, now: w };
  for (const K of (o.K ?? "1,2").split(",").map(Number)) {
    const ev = (x: any, f: any): number => { if (lost(x)) return -5000; const late = turnOf(f) >= t0 + K, g = worth(x) - worth(f); if (!late) return !inFight(x) ? -3000 : g - 0.4 * foesLeft(x) + 0.05 * Math.min(200, value(x)); return g + (inFight(x) ? -400 - foesLeft(x) + 0.1 * Math.min(200, value(x)) : 0); };
    const r = play(S, ev, { m: 12, k: 5, ends: 4, g: G }), h = has(r.state);
    row["k" + K] = { ...h, lost: lost(r.state), turns: r.said.length, said: r.said };
    out.push(lost(r.state) ? `+${K}: LOST` : `+${K}: hp ${h.hp - w.hp} coin ${h.coin - w.coin} pts ${h.points - w.points} bar ${h.bar - w.bar} fixed ${h.fixed - w.fixed} deck ${h.deck - w.deck} free ${h.free - w.free} debts ${h.debts - w.debts}`);
  }
  console.log(`${label} | ${d.name} ${key} | ${out.join(" | ")}`); appendFileSync("/tmp/try-stay/fork.jsonl", JSON.stringify(row) + "\n");
}
