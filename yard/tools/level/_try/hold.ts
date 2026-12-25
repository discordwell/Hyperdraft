// hold.ts CASE BOARDS N K [FROM] : N boards; the bot plays till it could close the case, then the case is held open K turns by a
// planner that looks to the end of each turn (health, and what the case pays for), then the bot closes. DEAL=<witness>, JOB=<kind>, WHEN=<js of enc,run>, W=<js of run,enc -> number>
import { appendFileSync, readFileSync } from "node:fs";
import * as core from "../../../packages/core/src/index.ts";
import { noir as pack } from "../../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../../packages/sim/src/cli.ts";
import { publicModel } from "../../../packages/sim/src/model.ts";
import { makeBot } from "../../../packages/sim/src/task.ts";
type Any = any;
const { SCHEMA, contentHash, createLog, legalAction, legalActions, observe, seed, startEncounter, finishEndedEncounters, step, withNamedTuning, caseDef }: Any = core;
const E = process.env;
const noir: Any = E.DEAL ? withNamedTuning(pack as Any, `deal-${E.DEAL}`) : pack;
const [id, file, N, K, FROM = "0"] = process.argv.slice(2) as string[];
const QUICK = "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" ");
const bot: Any = makeBot(noir, parseFlags(QUICK as Any).spec);
const hash = (s: string): number => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 1);
const CP: Any = E.CP ? new Function("was", "run", "screen", `return ${E.CP}`) : null;
const all: Any[] = readFileSync(file!, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const OWN = id === "own"; const defOf = (c: string): Any => caseDef(noir.content, c);
const def = OWN ? null : defOf(id!);
const own = (OWN ? all.filter((b) => !["hard", "boss"].includes(b.kind)) : all.filter((b) => b.act === def.act && (E.ANY ? true : def.tier === "boss" ? b.kind === "boss" : def.tier === "elite" ? b.kind === "hard" : !["hard", "boss"].includes(b.kind)))).sort((a, b) => a.day - b.day || a.s - b.s);
const when: Any = E.WHEN ? new Function("enc", "run", `return ${E.WHEN}`) : null;
const STARTERS = new Set(["jab", "duck", "rough_up", "snoop", "sweet_talk", "shot_of_rye", "case_file", "gumshoe", "hangover"]);
/** The first field of that name anywhere in what the case keeps. */
const kept = (o: Any, k: string): Any => { if (o === null || typeof o !== "object") return undefined; if (k in o) return o[k]; for (const v of Object.values(o)) { const x = kept(v, k); if (x !== undefined) return x; } return undefined; };
const cnt = (run: Any): number => (Object.values(run.deck) as Any[]).filter((c) => c.lifetime === "run").length;
const st = (run: Any): number => (Object.values(run.deck) as Any[]).filter((c) => c.lifetime === "run" && STARTERS.has(c.card)).length;
const Wf: Any = E.W ? new Function("run", "enc", "n", "k", "cnt", "st", `return ${E.W}`) : () => 0;
const W = (run: Any, enc: Any, n: number): number => Wf(run, enc, n, (key: string) => kept(enc.mech, key) ?? 0, cnt, st);
const here = (s: Any): Any => (s.screen.screen === "encounter" && s.screen.enc.outcome === null ? s.screen.enc : null);
const on = (s: Any, a: Any): Any => { const r = step(noir, s, a, { events: false }); if (!r.ok) throw new Error("rejected"); return r.state; };
const botPick = (s: Any): Any => legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key).action;
function begun(b: Any): Any { const id = OWN ? b.c : process.argv[2]; const def = defOf(id);
  const run = structuredClone(b.run); run.seed = seed((b.s * 7919 + b.day * 131 + hash(id!)) >>> 0); run.lastEncounter = null; run.difficulty = "hard"; if (run.day > 9) run.day = 9;
  if (E.HP) run.hp = Math.min(run.maxHp, Math.ceil(run.maxHp * Number(E.HP)));
  const state = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }; const sim: Any = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: id, soured: false, street: def.street ? { act: run.act, day: run.day } : null, ...(E.JOB ? { job: { id: E.JOB, since: run.day } } : {}) }); finishEndedEncounters(sim); return state;
}
const cardOf = (run: Any, uid: Any): string => { const c = run.deck[uid]; return c ? c.card + (c.tier > 0 ? "+" : "") : "?"; };
const deckOf = (run: Any): string[] => Object.values(run.deck).filter((c: Any) => c.lifetime === "run").map((c: Any) => c.card + (c.tier > 0 ? "+" : ""));
const gone = (a: string[], b: string[]): string[] => { const x = [...a]; for (const c of b) { const i = x.indexOf(c); if (i >= 0) x.splice(i, 1); } return x; };
const lost = (s: Any): boolean => s.run.hp <= 0 || s.screen.screen === "over";
/** The best whole turn that leaves the case open; value read once the next turn has begun. */
function plan(s0: Any): { acts: Any[]; v: number; closes: Map<string, Any[]>; pays: Any } {
  const turn = here(s0).turn; const n0 = deckOf(s0.run).length; const closes = new Map<string, Any[]>();
  let pays: Any = null; const worth = (s: Any): number => s.run.hp + 0.2 * s.run.gold + 2 * s.run.maxHp + 5 * (s.run.favors ?? []).length + 10 * JSON.stringify(s.screen).split("elic").length;
  const val = (s: Any): number => { if (lost(s)) return -1e6; const e = here(s); if (e === null) return -1e7; return s.run.hp + 0.0 + W(s.run, e, n0) - 0.004 * e.enemies.reduce((t: number, x: Any) => t + x.hp, 0) - 0.5 * (e.player.statuses?.length ?? 0); };
  let best = { acts: [] as Any[], v: -Infinity }; let beam: { s: Any; acts: Any[]; v: number }[] = [{ s: s0, acts: [], v: 0 }]; const seen = new Set<string>();
  for (let d = 0; d < 14 && beam.length > 0; d++) {
    const next: { s: Any; acts: Any[]; v: number }[] = [];
    for (const node of beam) {
      let top = -Infinity;
      for (const l of legalActions(noir, node.s)) {
        let s: Any; try { s = on(node.s, l.action); } catch { continue; }
        const acts = [...node.acts, l.action]; const e = here(s);
        if (e === null && !lost(s)) { const was = s0.run.deck; for (const c of Object.values(s.run.deck) as Any[]) if (was[c.uid] !== undefined && c.tier > was[c.uid].tier) closes.set(cardOf(s0.run, c.uid), acts); if (!closes.has("any")) closes.set("any", acts); const w = worth(s); if (pays === null || w > pays.w) pays = { w: Math.round(w), hp: s.run.hp, max: s.run.maxHp, gold: s.run.gold, favors: (s.run.favors ?? []).length, relics: s.run.relics.length, ...(E.PAY ? { screen: s.screen } : {}) }; continue; }
        if (l.action.t === "endTurn" || (e !== null && e.turn !== turn) || lost(s)) { const v = val(s); if (v > top) top = v; if (v > best.v) best = { acts, v }; continue; }
        const key = JSON.stringify([e.piles.hand.map((h: Any) => h.uid).sort(), e.player, e.enemies.map((x: Any) => [x.hp, x.block]), s.run.gold, s.screen.enc.progress, e.piles.resolving, e.pending ?? null]);
        if (seen.has(key)) continue; seen.add(key); next.push({ s, acts, v: 0 });
      }
      node.v = top;
    }
    // What a node is worth is read by ending the turn from it with nothing spent.
    for (const n of next) { const end = legalActions(noir, n.s).find((l: Any) => l.action.t === "endTurn"); let v = -500; if (end) { try { v = val(on(n.s, end.action)); } catch { /* no */ } } n.v = v + 0.01 * Object.keys(n.s.screen.enc.piles.hand).length; }
    beam = next.sort((a, b) => b.v - a.v).slice(0, Number(E.BEAM ?? 6));
  }
  return { ...best, closes, pays };
}
const room = (s: Any): string => { const e = here(s); if (e === null) return ""; const o: Any = observe(noir, s).screen; const find = (x: Any): Any => { if (x === null || typeof x !== "object") return null; if (typeof x.short === "string") return x.short; for (const v of Object.values(x)) { const y = find(v); if (y !== null) return y; } return null; }; return JSON.stringify(find(o.mech ?? o.enc?.mech ?? {}) ?? "") + " ex" + e.piles.exhausted.length + " " + e.progress.beats.flatMap((b: Any) => b.steps).map((x: Any) => (x.filled ? "full" : x.placed)).join("/"); };
const pay = (s: Any): Any => s.screen;
const finish = (s0: Any): Any => { let s = s0; let t = 0; for (let g = 0; g < 1500 && here(s) !== null; g++) { t = here(s).turn; s = on(s, botPick(s)); } return { s, t }; };
for (let j = Number(FROM); j < Math.min(own.length, Number(FROM) + Number(N)); j++) {
  const b = own[Math.floor(((j + 0.5) * own.length) / (Number(E.OF ?? 0) || Math.max(Number(FROM) + Number(N), 8)))] ?? own[j]; if (!b) continue;
  bot.reset(); let s = begun(b); const s00 = s; let open: Any = null;
  for (let g = 0; g < 1500 && here(s) !== null; g++) { const a = botPick(s); if (when ? when(here(s), s.run) : false) { open = s; break; } const n = on(s, a); if (here(n) === null) { if (!lost(n) && !when) open = s; if (open === null) s = n; break; } s = n; }
  const say = (o: Any): void => console.log(JSON.stringify(o));
  if (open === null) { say({ c: OWN ? b.c : id, act: b.act, board: j, s: b.s, day: b.day, no: lost(s) ? "lost" : "over", hp0: s00.run.hp, hp: s.run.hp }); continue; }
  const now = finish(open); const d0 = deckOf(s00.run);
  const sum = (x: Any, t: number): Any => ({ turn: t, hp: x.run.hp, max: x.run.maxHp, gold: x.run.gold, deck: deckOf(x.run).length, out: gone(d0, deckOf(x.run)), in: gone(deckOf(x.run), d0), favors: (x.run.favors ?? []).length, relics: x.run.relics.length, way: x.run.lastEncounter?.way, page: JSON.stringify(x.screen).slice(0, 900) });
  say({ c: OWN ? b.c : id, act: b.act, board: j, s: b.s, day: b.day, start: { hp: s00.run.hp, max: s00.run.maxHp, gold: s00.run.gold, deck: d0.length }, canCloseOn: here(open).turn, closedNow: lost(now.s) ? "lost" : sum(now.s, now.t), ...(E.PAY ? { pay: pay(now.s) } : {}) });
  let h = open; const t00 = Date.now(); const rows: Any[] = []; const closers: Any[] = [];
  for (let k = 0; k <= Number(K) && here(h) !== null; k++) {
    const t = here(h).turn; const p = plan(h); closers.push([t, [...p.closes.keys()]]); if (k === Number(K) || p.v <= -1e6) break;
    const names = p.acts.map((a: Any) => (a.t === "play" ? cardOf(h.run, a.card) : a.t === "endTurn" ? `end(${(a.payload.match(/[0-9]+/g) ?? []).map((u: string) => cardOf(h.run, u)).join("+")})` : a.t));
    for (const a of p.acts) h = on(h, a);
    if (E.CLONE) h = structuredClone(h);
    rows.push({ t, ifClosed: p.pays, starters: st(h.run), hp: h.run.hp, gold: h.run.gold, max: h.run.maxHp, deck: deckOf(h.run).length, foes: here(h)?.enemies.map((e: Any) => `${e.enemy} ${e.hp}`).join(", "), room: room(h), did: names.join(" ") });
  }
  for (const r of rows) say(r);
  if (E.CLOSERS) say({ closers });
  if (E.MECH && here(h)) say({ mech: here(h).mech });
  if (E.SAVE) appendFileSync(E.SAVE, JSON.stringify({ c: id, board: j, now: open, held: h }) + "\n");
  bot.reset(); const then = finish(h); say({ secs: Math.round((Date.now() - t00) / 1000), held: rows.length, closedThen: lost(then.s) ? "lost" : sum(then.s, then.t) });
}
