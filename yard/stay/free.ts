// What a player who wins as soon as she can has of a part or card, by the game's own player (proof.ts `free` or `strongest`).
// node stay/free.ts ACT FROM TO [parts=a,b] [cards=c+,d] [fights=..] [chain=yes] [player=free] [decks=N] [only=name]
import { step, observe, legalAction, legalActions } from "../packages/core/src/index.ts";
import { publicModel } from "../packages/sim/src/index.ts";
import { playerNamed } from "../games/only-skating/players/proof.ts";
import { lineView } from "../games/only-skating/players/record.ts";
import { open, lineS, alive, inFight, lost, barSize, notch, turnOf, nameOf, game as base } from "./lib.ts";
import { ACT1, ACT2, ACT3, boards3, runOf, FIGHTS_OF } from "./decks.ts";
import { readFileSync, existsSync, appendFileSync } from "node:fs";
const [, , act = "2", from = "0", to = "1", ...rest] = process.argv;
const o: Record<string, string> = Object.fromEntries(rest.map((x) => [x.split("=")[0]!, x.slice(x.indexOf("=") + 1)]));
const list = (k: string) => (o[k] === undefined || o[k] === "" ? [] : o[k]!.split(","));
const A = Number(act);
const doors = o["doors"] && existsSync(o["doors"]) ? readFileSync(o["doors"], "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((d) => d.act === A) : [];
const T: any[] = (doors.length > 0 ? doors : A === 1 ? ACT1 : A === 2 ? ACT2 : [...boards3(), ...ACT3]).filter((t: any) => o["only"] === undefined || t.name.includes(o["only"])).slice(Number(o["skip"] ?? 0), Number(o["skip"] ?? 0) + Number(o["decks"] ?? 4));
const LASTING = ["notched_deck", "hat_on_the_ground", "long_ride_home", "stamp_of_approval", "finders_keepers"];
const { gameOnDeal } = await import("./deal.ts");
const G = o["deal"] ? gameOnDeal(o["deal"]) : base;
const bot: any = playerNamed(o["player"] ?? "free");
const rows: any[] = [];
function fight(run: any, key: string, i: number, name: string): any {
  let s: any = open(run, key, i, G); bot.reset();
  const c: any = { d: name, key, i, turns: 1, hp0: run.hp, gold0: s.run.gold, bar0: barSize(lineS(s)?.bar ?? {}), lands: 0, fellLands: 0, fells: 0, plays: 0, seven: 0, coins: 0, first: null, w: null, rises: 0, rodeWinning: 0, energyLeft: 0 };
  const n0 = notch(s); let last = 0; const t0 = Date.now(); const said: string[] = []; let line: string[] = [];
  for (let g = 0; g < 3000 && inFight(s); g++) {
    c.turns = turnOf(s);
    const obs = observe(G, s), legal = legalAction(G, s, bot.decide(obs, publicModel(G, s)).key);
    if (legal === null) throw new Error("not legal");
    let a: any = legal.action; const lv: any = lineView(obs);
    // stay=N: N times she rides on with a line that would win, as she would have landed it.
    if (Number(o["stay"] ?? 0) > (c.stayed ?? 0) && a.t === "endTurn" && a.payload.startsWith("land") && lv.lands.find((x: any) => `land:${x.foe}` === a.payload)?.landing.endsFight) { const ride = legalActions(G, s).map((l: any) => l.action).find((x: any) => x.t === "endTurn" && x.payload === "ride"); if (ride !== undefined) { a = ride; c.stayed = (c.stayed ?? 0) + 1; } }
    line.push(nameOf(s, a));
    const r = step(G, s, a, { events: false }); if (!r.ok) throw new Error("rejected"); const n: any = r.state;
    if (a.t === "play" && inFight(n) && (lineS(n)?.cards.length ?? 0) > (lineS(s)?.cards.length ?? 0)) c.plays++;
    if (a.t === "endTurn" && a.payload === "ride" && (lv?.lands ?? []).some((l: any) => l.landing.endsFight)) c.rodeWinning++;
    if (a.t === "endTurn" && a.payload.startsWith("land")) {
      const l = lv.lands.find((x: any) => `land:${x.foe}` === a.payload), lb = lineS(s);
      const gone = alive(s).filter((e: any) => !inFight(n) || !alive(n).some((x: any) => x.uid === e.uid)).length;
      c.lands++; if (gone > 0) c.fellLands++; c.fells += gone; if (lb.bar.spin >= 4) c.seven++;
      if ((l?.landing.deals ?? 0) > last) c.rises++; last = l?.landing.deals ?? 0;
      if (c.first === null) c.first = { turn: turnOf(s), bar: barSize(lb.bar), deals: last };
      if (!inFight(n)) c.w = { bar: barSize(lb.bar), kinds: Object.values(lb.bar).filter((x: any) => x > 0).length, spin: lb.bar.spin, tricks: lb.cards.length, deals: last };
    }
    if (a.t === "endTurn" || !inFight(n)) { said.push(`T${turnOf(s)} ${line.join(" ")} | hp ${s.run.hp}>${n.run.hp} coin ${s.run.gold}>${n.run.gold} foes ${alive(s).map((e: any) => e.hp).join("/")}>${inFight(n) ? alive(n).map((e: any) => e.hp).join("/") : "-"}`); line = []; }
    s = n;
  }
  c.lost = lost(s) || inFight(s); c.took = run.hp - s.run.hp; c.coin = s.run.gold - c.gold0; c.over = s.run.mech?.line?.over ?? 0; c.points = notch(s) - n0; c.cards = Object.values(s.run.deck).filter((x: any) => x.lifetime === "run").length; c.stamped = s.run.mech?.line?.company?.stamped?.length ?? 0; c.waits = s.run.mech?.line?.company?.waits?.turns ?? 0; c.keptBar = barSize(s.run.mech?.line?.bar ?? {}); c.secs = (Date.now() - t0) / 1000;
  if (process.env["SAY"]) console.log(said.join("\n"));
  return { c, s };
}
for (let i = Number(from); i < Number(to); i++) for (const t of T) {
  let run: any = t.run ? structuredClone(t.run) : runOf(t, { parts: list("parts"), cards: list("cards"), drop: LASTING.filter((p) => !list("parts").includes(p)) });
  if (t.run) { const { runWith } = await import("./with.ts"); run = runWith(run, list("parts"), list("cards"), LASTING.filter((p) => !list("parts").includes(p))); }
  const from0 = run;
  for (const key of (list("fights").length > 0 ? list("fights") : FIGHTS_OF[A]!)) {
    let f; try { f = fight(run, key, i, t.name); } catch (e) { console.log("ERR", t.name, key, String(e).slice(0, 200)); continue; }
    rows.push(f.c); if (o["rows"]) appendFileSync(o["rows"]!, JSON.stringify({ label: o["label"] ?? "", ...f.c }) + "\n"); if (!o["quiet"]) console.log(JSON.stringify(f.c));
    if (o["chain"] === "yes") { if (f.c.lost) break; run = structuredClone(f.s.run); run.hp = Math.min(run.maxHp, Math.max(run.hp, from0.hp)); }
  }
}
const ok = rows.filter((r) => !r.lost), mean = (f: (r: any) => number) => (ok.reduce((x, r) => x + (f(r) ?? 0), 0) / Math.max(1, ok.length)).toFixed(2);
console.log(`${o["label"] ?? ""} act ${A} ${rest.filter((x) => !/^(rows|label|quiet)=/.test(x)).join(" ")} MEND=${process.env["MEND"] ?? ""}: ${ok.length} of ${rows.length} won | on T1 ${ok.filter((r) => r.turns === 1).length} | turns ${mean((r) => r.turns)} took ${mean((r) => r.took)} coin ${mean((r) => r.coin)} over ${mean((r) => r.over)} | landings ${mean((r) => r.lands)}, that fell ${mean((r) => r.fellLands)}, bigger than the last ${mean((r) => r.rises)}, foes ${mean((r) => r.fells)}, plays ${mean((r) => r.plays)}, 720s ${mean((r) => r.seven)} | at the win: bar ${mean((r) => r.w?.bar)} kinds ${mean((r) => r.w?.kinds)} spins ${mean((r) => r.w?.spin)} | first landing: turn ${mean((r) => r.first?.turn)} bar ${mean((r) => r.first?.bar)} | points for good ${mean((r) => r.points)} stamped ${mean((r) => r.stamped)} waits ${mean((r) => r.waits)} kept bar ${mean((r) => r.keptBar)} | rode with a line that wins ${mean((r) => r.rodeWinning)}, won lines held back ${mean((r) => r.stayed ?? 0)} | ${(rows.reduce((x, r) => x + r.secs, 0) / rows.length).toFixed(1)} s a fight`);
