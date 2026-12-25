// rooms.ts ROW BOARDS OUT K/OF SECS WHAT : plays fights from boards of real runs and writes one row a fight with everything each turn did, so that "when does the room do its thing" is asked of the rows afterwards (read.py).
// WHAT = own (each board's own case, as that run met it; own:hard,boss only those kinds; own:2,3 only those acts) or CASE,CASE:N (each case on N boards of its own kind and act).
// Run it in yard/ (its code is the code played). It goes on where it stopped: rows already in OUT.K are left out.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
const Y = process.cwd();
const C: any = await import(Y + "/packages/core/src/index.ts");
const { noir }: any = await import(Y + "/packages/content-noir/src/index.ts");
const { parseFlags }: any = await import(Y + "/packages/sim/src/cli.ts");
const { publicModel }: any = await import(Y + "/packages/sim/src/model.ts");
const { makeBot }: any = await import(Y + "/packages/sim/src/task.ts");
const STRONGEST = "--bot p4 --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000".split(" ");
const ROWS: any = { quick: "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" "), careful: STRONGEST };
const HOUSE = "the_ashworth_house"; const PIECES = ["bell", "candle", "chant", "chalk"];
const hash = (id: string): number => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 1);
export const kindOf = (id: string): string => {
  const { acts, leads } = noir.content; const c = C.caseDef(noir.content, id);
  if (c.tier === "boss") return "boss"; if (c.tier === "elite") return "hard";
  const act = acts.find((a: any) => a.act === c.act)!;
  if (act.lateCase === id || act.others?.lateCases?.some((x: any) => x === id) === true) return "late";
  const kind = (Object.values(leads) as any[]).filter((l) => l.target.kind === "case" && l.target.case === id).map((l) => l.kind);
  if (act.coldOpens.includes(id) || act.opensOn?.some((x: any) => leads[x]?.target.kind === "case" && leads[x].target.case === id) === true) return "opening";
  return kind.includes("midpoint") ? "midpoint" : "ordinary";
};
export const houseOf = (b: any): string => { const held = PIECES.filter((k) => (b.run.kit ?? []).some((p: any) => p.kind === k)); for (const k of PIECES) if (held.length < 2 && !held.includes(k)) held.push(k); return `${HOUSE}_${PIECES.filter((k) => held.includes(k)).join("_")}`; };
export function begun(b: any, id0: string, deal = 0): any {
  const id = id0 === HOUSE ? houseOf(b) : id0;
  const run = structuredClone(b.run); run.seed = C.seed((b.s * 7919 + b.day * 131 + hash(id) + deal * 104729) >>> 0); run.lastEncounter = null; run.difficulty = "hard";
  const state = { schema: C.SCHEMA, contentHash: C.contentHash(noir.content), run, screen: { screen: "board" } };
  const sim = { game: noir, state, log: C.createLog(false) }; const def = C.caseDef(noir.content, id);
  C.startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: run.act, day: run.day } : null }); C.finishEndedEncounters(sim); return state;
}
const flat = (xs: any[], o: any[] = []): any[] => { for (const x of xs) if (x.children !== undefined) flat(x.children, o); else o.push(x); return o; };
const roomLeft = (enc: any): number => C.progressSteps(enc.progress).filter((s: any) => !s.filled).reduce((n: number, s: any) => n + Math.max(0, (C.stepSize(s.def) ?? 0) - s.placed), 0);
const sizes = (enc: any): any => Object.fromEntries(C.progressSteps(enc.progress).map((s: any) => [s.key, C.stepSize(s.def)]));

export function play(state: any, bot: any, max = 6000): any {
  const id = state.screen.enc.caseId; const hp0 = state.run.hp; const T: any[] = []; let cur: any = null; const start = { sizes: sizes(state.screen.enc), asks: roomLeft(state.screen.enc), foes: state.screen.enc.enemies.map((e: any) => [e.enemy, e.hp]) };
  const simOf = (s: any) => C.encSim({ game: noir, state: s, log: C.createLog(false) }); const nameOf = new Map<number, string>(); let end: any = null;
  for (let n = 0; n < max; n++) {
    if (state.screen.screen !== "encounter" || state.screen.enc.caseId !== id) break;
    const enc = state.screen.enc; const es = simOf(state); for (const e of enc.enemies) nameOf.set(e.uid, e.enemy);
    if (cur === null || cur.t !== enc.turn) {
      const syms = enc.piles.hand.map((h: any) => C.effectiveSymbols(es, h.uid).length).sort((a: number, b: number) => b - a);
      cur = { t: enc.turn, hp: state.run.hp, e: enc.player.energy, h: enc.piles.hand.length, limit: C.spendLimit(es), left: roomLeft(enc), handSyms: syms.reduce((a: number, b: number) => a + b, 0), topSyms: syms.slice(0, Math.max(0, C.spendLimit(es))).reduce((a: number, b: number) => a + b, 0), shown: enc.enemies.map((e: any) => [e.enemy, e.hp, e.intent?.action ?? null, C.aboutToAttack(es, e) ? 1 : 0]), plays: [], placed: 0, byCard: 0, filled: [], hits: 0, down: [], ev: [] };
      T.push(cur);
    }
    const legal = C.legalAction(noir, state, bot.decide(C.observe(noir, state), publicModel(noir, state)).key); if (legal === null) throw new Error("not legal");
    const a = legal.action; let ready: any[] = [];
    const r = C.step(noir, state, a, { events: true, betweenTurns: (x: any) => void (ready = x.enc.enemies.map((e: any) => [e.enemy, e.intent?.action ?? null, e.intent?.hesitate ? 1 : 0, e.justIn ? 1 : 0, C.aboutToAttack(x, e) ? 1 : 0])) });
    if (!r.ok) throw new Error("rejected"); const goesOn = r.state.screen.screen === "encounter" && r.state.screen.enc.caseId === id; const ends = a.t === "endTurn";
    if (a.t === "play") cur.plays.push(state.run.deck[a.card]?.card ?? "?");
    if (ends) { const laid = a.payload.replace(":opt", "").split(",").filter(Boolean).map((x: string) => Number(x.split("@")[0])); cur.laid = laid.map((u: number) => state.run.deck[u]?.card ?? "?"); cur.laidSyms = laid.reduce((k: number, u: number) => k + C.effectiveSymbols(es, u).length, 0); cur.eLeft = enc.player.energy; cur.hLeft = enc.piles.hand.length - laid.length; cur.canPlay = enc.piles.hand.filter((h: any) => !laid.includes(h.uid) && C.canPlayCard(es, h.uid)).length; cur.lim = C.spendLimit(es); cur.ready = ready; }
    if (a.t === "answer") { const foe = enc.enemies.find((e: any) => e.uid === a.enemy); cur.ev.push(["answer", foe?.enemy, foe?.intent?.action]); }
    if (a.t !== "endTurn" && a.t !== "play" && a.t !== "answer") cur.ev.push(["act", legal.key.slice(0, 60)]);
    // Everything that was seen, in order: whose act it lies in, and what.
    const walk = (xs: any[], who: string, block: string): void => { for (const x of xs) {
      if (x.children !== undefined) { const foe = x.block === "enemyAct" || x.block === "sceneAct"; if (foe) cur.ev.push([x.block === "sceneAct" ? "scene" : "foe", x.label, flat(x.children).length]); walk(x.children, foe ? x.label ?? who : who, x.block); continue; }
      const e = x; if (e.e === "arrived") nameOf.set(e.enemy, e.def);
      switch (e.e) {
        case "placed": cur.placed += e.n; if (!ends) cur.byCard += e.n; break;
        case "stepFilled": cur.filled.push([e.step, ends ? "end" : "play", e.optional ? 1 : 0, e.lost ? 1 : 0]); cur.ev.push(["filled", e.step]); break;
        case "symbolsLost": cur.lost = (cur.lost ?? 0) + e.n; break;
        case "hit": if (e.target.unit === "player") cur.ev.push(["hit", who || "you", e.amount]); else { cur.hits += e.amount; } break;
        case "hp": if (e.unit.unit === "player" && e.delta < 0) cur.ev.push(["hurt", who || "you", -e.delta]); else if (e.unit.unit === "enemy" && e.delta > 0) cur.ev.push(["mend", nameOf.get(e.unit.uid), e.delta]); break;
        case "block": if (e.delta > 0 && e.unit.unit === "enemy") cur.ev.push(["foeBlock", nameOf.get(e.unit.uid), e.delta]); break;
        case "defeated": cur.down.push([nameOf.get(e.enemy), e.how, ends ? "end" : "play", e.up ?? 0]); cur.ev.push(["down", nameOf.get(e.enemy), e.how, e.up ?? 0]); break;
        case "arrived": cur.ev.push(["came", e.def]); break; case "stoodUp": cur.ev.push(["stood", nameOf.get(e.enemy)]); break;
        case "mech": cur.ev.push(["mech", e.ev, e.n, (e.told ?? "").slice(0, 60)]); break;
        case "cardGained": cur.ev.push(["gave", e.def, who || "you"]); break; case "cardMoved": if (e.by !== undefined) cur.ev.push(["took", e.from, e.to, nameOf.get(e.by)]); break;
        case "rewritten": cur.ev.push(["asks", e.step, who || "you", e.placed]); break; case "unplaced": cur.ev.push(["off", e.step, e.n, who || "you"]); break;
        case "status": if (e.unit.unit === "player" ? e.delta > 0 : e.delta > 0 && who) cur.ev.push(["status", e.unit.unit === "player" ? "you" : nameOf.get(e.unit.uid), e.status, e.delta]); break;
        case "meter": case "meterFull": cur.ev.push([e.e, e.delta ?? 0, e.after ?? null]); break;
        case "gold": cur.ev.push(["gold", e.delta]); break; case "drunk": if (e.delta > 0 && who) cur.ev.push(["drunk", e.delta]); break; case "spendLimit": cur.ev.push(["limit", e.delta]); break;
        case "encounterEnded": end = { result: e.result, way: e.way, turn: e.turn }; cur.ev.push(["END"]); break;
        default: break;
      }
    } };
    walk(r.events, "", "");
    if (!goesOn) { const by = ends ? "end" : a.t; if (!ends) { let left = enc.player.energy; for (const e of flat(r.events)) { if (e.e === "encounterEnded") break; if (e.e === "energy") left += e.delta; } cur.eLeft = left; cur.hLeft = enc.piles.hand.length - 1; cur.canPlay = enc.piles.hand.filter((h: any) => !(a.t === "play" && h.uid === a.card) && C.canPlayCard(es, h.uid)).length; cur.lim = C.spendLimit(es); cur.closedBy = "play"; } else cur.closedBy = "end";
      const steps = C.progressSteps(enc.progress).filter((s: any) => !s.filled).map((s: any) => s.key); cur.openBefore = steps; }
    state = r.state;
  }
  const lost = state.screen.screen === "over" && state.run.hp <= 0;
  return { row: { ...start, turns: cur?.t ?? 0, hp0, hp1: lost ? 0 : state.run.hp, max: state.run.maxHp, lost, way: lost ? "lost" : end?.way ?? state.run.lastEncounter?.way ?? "?", T }, state };
}
if (process.argv[1]?.endsWith("rooms.ts")) {
  const [row, file, out, part = "0/1", secs = "240", what = "own"] = process.argv.slice(2) as string[];
  const [k, of] = part!.split("/").map(Number) as [number, number]; const mine = `${out}.${k}`; const T0 = Date.now(); const bot = makeBot(noir, parseFlags(ROWS[row!]).spec);
  const done = new Set((existsSync(mine) ? readFileSync(mine, "utf8").trim().split("\n") : []).filter(Boolean).map((l) => { const r = JSON.parse(l); return r.u; }));
  const all = readFileSync(file!, "utf8").trim().split("\n").map((l) => JSON.parse(l)); const units: any[] = [];
  if (what!.startsWith("own")) { const f = what!.split(":")[1]?.split(",") ?? []; for (let j = 0; j < all.length; j++) { const i = (j * 233) % all.length; const b = all[i]; if (b.act === 1 && b.day < 7 && b.kind !== "hard") continue; if (f.length && !f.includes(String(b.act)) && !f.includes(b.kind)) continue; units.push({ u: `${i}`, b, i, c: b.c, deal: 0 }); } }
  else { const [cs, n] = what!.split(":"); for (const c of cs!.split(",")) { const id = c === HOUSE ? HOUSE + "_bell_candle" : c; const act = C.caseDef(noir.content, id).act, kind = kindOf(id); const own = all.map((b: any, i: number) => ({ b, i })).filter((x: any) => x.b.act === act && x.b.kind === kind).sort((x: any, y: any) => x.b.day - y.b.day || x.b.s - y.b.s); const N = Math.min(own.length, Number(n)); for (let j = 0; j < N; j++) { const x = own[Math.floor(((j + 0.5) * own.length) / N)]; units.push({ u: `${c}/${x.i}`, b: x.b, i: x.i, c, deal: 0 }); } }
    units.sort((x, y) => Number(hash(x.u)) - Number(hash(y.u))); }
  let ran = false;
  for (const [j, x] of units.entries()) {
    if (j % of !== k || done.has(x.u)) continue; if ((Date.now() - T0) / 1000 > Number(secs)) { ran = true; break; }
    const t1 = Date.now(); bot.reset(); let s: any; try { s = begun(x.b, x.c, x.deal); } catch (e) { appendFileSync(mine, JSON.stringify({ u: x.u, broke: String(e).slice(0, 100) }) + "\n"); continue; }
    let o: any; try { o = play(s, bot).row; } catch (e) { appendFileSync(mine, JSON.stringify({ u: x.u, c: x.c, broke: String(e).slice(0, 100) }) + "\n"); continue; }
    appendFileSync(mine, JSON.stringify({ u: x.u, i: x.i, s: x.b.s, c: s.screen?.enc?.caseId ?? x.c, act: x.b.act, day: x.b.day, kind: x.b.kind, asMet: x.b.c === x.c, deck: Object.values(x.b.run.deck).length, relics: x.b.run.relics.length, ms: Date.now() - t1, ...o }) + "\n");
  }
  if (!ran) appendFileSync(`${mine}.done`, "done\n"); console.log(k, "of", of, ran ? "goes on" : "done", readFileSync(mine, "utf8").trim().split("\n").length);
}
