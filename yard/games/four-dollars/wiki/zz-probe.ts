// Each of the 35 brought to the door, each choice taken, against what the file says.
import { writeFileSync } from "node:fs";
import { SCHEMA, actionKey, atDoor, contentHash, createLog, doorOpens, initialRun, legalActions, observe, relicDef, seed, step, cardDef } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { events } from "./events.ts";

const C: any = noir.content;
const list: any[] = C.callers.list;
const LEAD: any = { 1: "a1_the_ice_house", 2: "a2_44_bread_over_the_wall", 3: "a3_65_the_client_wants_to_go" };
const commons = Object.values(C.relics).filter((r: any) => r.rarity === "common" && r.maxHp === undefined && r.place === undefined).map((r: any) => r.id) as string[];
const starter: string[] = C.starterDeck;
const cardsOf = (rar: string) => Object.values(C.cards).filter((c: any) => c.rarity === rar && c.type !== "junk").map((c: any) => c.id) as string[];
type P = { name: string; gold: number; hp: number; relics: string[]; favors: string[]; left: any; kit: any[]; extra: string[] };
const profs: P[] = [
  { name: "poor whole", gold: 0, hp: 70, relics: [], favors: [], left: undefined, kit: [], extra: [] },
  { name: "rich whole", gold: 500, hp: 70, relics: commons.slice(0, 2), favors: ["kid_donnelly"], left: { cards: cardsOf("rare").slice(0, 2).concat(cardsOf("common").slice(0, 3)), relics: commons.slice(5, 9) }, kit: [], extra: [cardsOf("rare")[4]!, cardsOf("uncommon")[3]!] },
  { name: "rich hurt", gold: 500, hp: 20, relics: commons.slice(0, 2), favors: ["kid_donnelly"], left: { cards: cardsOf("rare").slice(0, 2), relics: commons.slice(5, 6) }, kit: [], extra: [cardsOf("uncommon")[3]!, cardsOf("uncommon")[7]!] },
  { name: "rich hurt, last relic a caller's, rack full", gold: 500, hp: 34, relics: [...commons.slice(0, 2), "black_cloth"], favors: ["kid_donnelly", "mr_plumb", "sparrow_quinn", "mrs_sabo"], left: undefined, kit: ["bell", "candle", "chant", "chalk", "book"].map((k) => ({ kind: k, name: k, tier: "normal" })), extra: [] },
  { name: "nearly dead", gold: 10, hp: 5, relics: [], favors: [], left: undefined, kit: [], extra: [] },
];
function morning(c: any, p: P, n: number, difficulty: string) {
  const day = c.on?.day ?? (n % 2 ? 3 : 8);
  const run: any = initialRun(noir, { seed: seed(n), difficulty, forced: {}, flags: [], deal: { places: { [c.act]: { callers: [c.id] } }, last: [] } } as never);
  Object.assign(run, { act: c.act, day, hp: p.hp, gold: p.gold, relics: [...p.relics], leads: [{ lead: LEAD[c.act], lastDay: 9, soured: false }], called: list.filter((x) => x.id !== c.id && x.on !== undefined).map((x) => ({ id: x.id, way: "", act: x.act, day: 1 })) });
  if (p.favors.length) run.favors = [...p.favors];
  if (p.left) run.leftBehind = p.left;
  run.kit = structuredClone(p.kit);
  let uid = 900; for (const card of p.extra) { run.deck[uid] = { uid, card, tier: 0, lifetime: "run", bonus: [], origin: `x${uid}` }; uid++; }
  if (c.on?.answered) { run.called = run.called.filter((m: any) => m.id !== c.on.answered.caller); run.called.push({ id: c.on.answered.caller, way: c.on.answered.way, act: 1, day: 3 }); if (c.needs?.card) run.deck[950] = { uid: 950, card: c.needs.card, tier: 0, lifetime: "run", bonus: [], origin: "x950" }; }
  return { schema: SCHEMA, contentHash: contentHash(C), run, screen: { screen: "board" } } as any;
}
const go = (s: any, key: string) => { const l = legalActions(noir, s).find((x) => x.key === key)!; const r: any = step(noir, s, l.action); if (!r.ok) throw new Error(r.rejected.reason); return r; };
const names = (run: any) => Object.values(run.deck).map((c: any) => `${cardDef(C, c.card).name}${c.tier ? "+" : ""}`).sort();
const minus = (a: string[], b: string[]) => { const r = [...b]; return a.filter((x) => { const i = r.indexOf(x); if (i < 0) return true; r.splice(i, 1); return false; }); };
function diff(a: any, b: any) {
  const d: any = {};
  for (const k of ["gold", "hp", "maxHp", "day", "offDutyLeft", "removals"]) if (a[k] !== b[k]) d[k] = b[k] - a[k];
  const lose = minus(names(a), names(b)), gain = minus(names(b), names(a));
  if (lose.length) d.cardsLost = lose; if (gain.length) d.cardsGained = gain;
  const rl = minus(a.relics, b.relics), rg = minus(b.relics, a.relics); if (rl.length) d.relicsLost = rl; if (rg.length) d.relicsGained = rg;
  const fl = minus(a.favors ?? [], b.favors ?? []), fg = minus(b.favors ?? [], a.favors ?? []); if (fl.length) d.favLost = fl; if (fg.length) d.favGained = fg;
  const f = minus(b.flags, a.flags); if (f.length) d.flags = f;
  const kits = (r: any) => (r.kit ?? []).map((x: any) => x.name); const kg = minus(kits(b), kits(a)); if (kg.length) d.kit = kg; const kl = minus(kits(a), kits(b)); if (kl.length) d.kitLost = kl;
  if (JSON.stringify(a.sent) !== JSON.stringify(b.sent)) d.sent = b.sent;
  const la = a.leads.map((l: any) => `${l.lead}:${l.lastDay}`).join(), lb = b.leads.map((l: any) => `${l.lead}:${l.lastDay}`).join(); if (la !== lb) d.leads = `${la} -> ${lb}`;
  return d;
}
/** What the page shows next, and the first thing taken each time. */
function through(r: any) {
  let s = r.state; const pages: any[] = [];
  for (let i = 0; i < 12 && s.screen.screen !== "board" && s.screen.screen !== "encounter"; i++) {
    const ls = legalActions(noir, s);
    const o: any = observe(noir, s).screen; 
    pages.push(`${o.view}${o.does ? ":" + o.does : ""} ${ls.map((l) => l.key).slice(0, 5).join(" ")} (${ls.length})`);
    const pick = ls.find((l) => /takeCard|takeRelic|upgrade|removeCard|copyCard|takeFavor/.test(l.key)) ?? ls[0]!;
    s = go(s, pick.key).state;
  }
  return { s, pages, end: s.screen.screen };
}
const out: any = {};
for (const e of events) {
  const rows: any[] = [];
  if (e.kind === "caller") {
    const c = list.find((x) => x.id === e.id);
    for (const cc of [c, ...list.filter((x) => x.on?.answered?.caller === c.id)])
    for (const p of profs) for (const difficulty of ["regular", "hard"]) for (const n of [1, 2, 3, 4]) {
      const s = morning(cc, p, n, difficulty);
      const caller = (observe(noir, s).screen as any).caller;
      if (caller?.name !== cc.name) { rows.push({ id: cc.id, prof: p.name, difficulty, n, page: "NOT THERE" }); continue; }
      caller.ways.forEach((w: any, i: number) => {
        const row: any = { id: cc.id, way: cc.ways[i].id, prof: p.name, difficulty, n, label: w.label, pays: w.pays, gets: w.gets, later: w.later, shut: w.key === null };
        if (w.key !== null) { const t = through(go(s, w.key)); row.did = diff(s.run, t.s.run); row.pages = t.pages; row.end = t.end; }
        rows.push(row);
      });
    }
  } else {
    const d = C.door.list.find((x: any) => `door_${x.id}` === e.id);
    for (const act of [1, 2, 3]) for (const p of profs) for (const difficulty of ["regular", "hard"]) for (const n of [1, 2, 3, 4]) {
      const s = morning({ act, id: "nobody" }, p, n, difficulty); s.run.day = 5; s.run.leads[0].lastDay = 6; s.run.removals = n - 1;
      s.run.door = { act, came: C.door.list.filter((x: any) => x.id !== d.id).map((x: any) => x.id) };
      doorOpens({ game: noir, state: s, log: createLog(false) } as never);
      const v = (observe(noir, s).screen as any).door;
      if (v === undefined) { rows.push({ id: d.id, act, prof: p.name, difficulty, n, page: "NOT THERE" }); continue; }
      const row: any = { id: d.id, act, prof: p.name, difficulty, n, gets: v.gets, price: v.price, shut: v.key === null, card: v.card?.name, relic: v.relic?.name, removals: n - 1 };
      if (v.key !== null) { const t = through(go(s, v.key)); row.did = diff(s.run, t.s.run); row.pages = t.pages; row.end = t.end; }
      rows.push(row);
    }
  }
  out[e.id] = rows;
}
writeFileSync("/tmp/events-harrow/probe.json", JSON.stringify(out));
