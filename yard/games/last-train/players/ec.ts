// The count for the engines (not for a commit). node ec.ts --arm name [--bot greedy|t2] [--runs n] [--from n] [--secs s] [--threads k]
//   [--openings dir --act 2] [--rooms a,b] [--give x,y+] [--take headbutt,..] [--with path=json]... [--till 3] [--keep dir] --out file
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { caseDef, deckCards, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import * as REW from "../../../packages/core/src/run/rewards.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { CARDS, CARD_KEYS, buildOf } from "../content/cards/index.ts";
import { LEAN, leansTo } from "../content/lean.ts";
import { applySets, loadPack } from "./forks.ts";
import { dealtIn, given, metIn, blockIn, trainOf, trainRunOf } from "./record.ts";
import { flat, mix, mixString } from "../../../packages/sim/src/index.ts";
import { SETS } from "./builds.ts";
import { fightOfRun, fightStart } from "./record.ts";
import { FIGHTS, FIGHT_KEYS } from "../content/keys.ts";
import { EAR_TAG } from "../content/words.ts";
import { card, fight, fitting } from "../content/keys.ts";

const { values: o } = parseArgs({ args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv, options: {
  arm: { type: "string", default: "today" }, bot: { type: "string", default: "greedy" }, runs: { type: "string", default: "40" }, from: { type: "string", default: "0" }, secs: { type: "string", default: "500" }, threads: { type: "string", default: "5" },
  openings: { type: "string" }, act: { type: "string", default: "2" }, rooms: { type: "string", default: "" }, give: { type: "string", default: "" }, take: { type: "string", default: "" }, with: { type: "string", multiple: true, default: [] }, till: { type: "string", default: "9" }, keep: { type: "string" }, set: { type: "string" }, seat: { type: "string" }, pull: { type: "string" }, wide: { type: "boolean", default: false }, out: { type: "string", default: "-" }, regular: { type: "boolean", default: false } } });

const plain = (k: string): string => k.replace("+", "");
export const MAKERS = new Set(["coal_shovel", "bellows", "hot_box", "handful_of_coal", "branding_iron", "friction", "hot_lunch", "shake_the_grate", "pressure_cooker", "condenser", "well_done", "slow_roast", "stokers_pride", "meltdown", "clinkers_rake", "cow_chips", "kindling", "blast_pipe"]);
export const NEED: Record<string, [string, number]> = { steam_hammer: ["heat", 1], scalding_jet: ["heat", 2], well_done: ["heat", 8], firebox_blast: ["heat", 1], pressure_valve: ["heat", 2], steam_whistle: ["heat", 3], meltdown: ["heat", 1], runaway_boiler: ["heat", 1], steam_curtain: ["spent", 1], condenser: ["spent", 1], slow_roast: ["made", 1], stokers_pride: ["made", 1] };

type T = Record<string, unknown>;
const held = (s: GameState): string[] => deckCards(s.run).map((c) => `${c.card as string}${c.tier > 0 ? "+" : ""}`);

const OPEN = (): number[] => readdirSync(o.openings!).filter((f) => f.startsWith(`${o.act}-`)).map((f) => Number(f.slice(2, -5))).sort((a, b) => a - b);
/** Chance that one place of a normal offer is a maker or a user, as the game deals it, without the lean, and without core's `ofUse`. */
function chances(game: Game, s: GameState): Record<string, number[]> {
  const cards = (REW as never as { rewardCards(g: Game): { id: string; rarity: string; onlyMakes?: string }[] }).rewardCards(game);
  const odds = game.content.economy.offerOdds.normal as unknown as Record<string, number>;
  const lean = new Set(leansTo(s.run)); if (process.env["EC_NOCH"]) return {};
  const one = (useful: boolean, leans: boolean): number[] => {
    const may = useful ? REW.ofUse(game, deckCards(s.run) as never, [], cards as never) as never as typeof cards : cards;
    let [m, u] = [0, 0];
    for (const r of ["common", "uncommon", "rare"]) {
      const of = may.filter((c) => c.rarity === r); const w = (c: { id: string }) => (leans && lean.has(buildOf(c.id as never)) ? LEAN.weight : LEAN.other);
      const all = of.reduce((n, c) => n + w(c), 0);
      for (const c of of) { const p = (odds[r]! / 10000) * w(c) / all; if (MAKERS.has(c.id)) m += p; if (NEED[c.id] !== undefined && c.id !== "condenser") u += p; }
    }
    return [m, u].map((x) => Math.round(x * 1e4) / 1e4);
  };
  return { now: one(true, true), noLean: one(true, false), noUse: one(false, true), neither: one(false, false) };
}

function playNth(game: Game, n: number): T {
  const bot = makeBot(game, { bot: o.bot as "t2" });
  let s: GameState = o.openings === undefined ? newRun(game, { seed: seed(seedsOf("dev", 1, n)[0]!), difficulty: o.regular ? "regular" : "hard" }) : JSON.parse(readFileSync(`${o.openings}/${o.act}-${o.seat === undefined ? n : OPEN()[n % OPEN().length]}.json`, "utf8")) as GameState;
  if (o.openings !== undefined) { const h = (newRun(game, { seed: seed(1), difficulty: "hard" })).contentHash; s = { ...s, contentHash: h }; }
  let kind0: string | null = null;
  if (o.set !== undefined) {
    const set = SETS[o.set]!; const ks = Object.keys(set.builds); kind0 = ks[n % ks.length]!; const fi = Math.floor(n / ks.length); const fk = set.fights[fi % set.fights.length]!; const nth = Math.floor(fi / set.fights.length);
    const made = set.builds[kind0]!; const b = typeof made === "function" ? made(nth) : made;
    s = fightStart(game, { caseId: fight(fk), deck: [...b.deck.map((k) => ({ card: card(k.replace("+", "") as never), tier: k.endsWith("+") ? 1 : 0 })), { card: EAR_TAG.id, tier: 0 }], hp: set.hp, maxHp: 80, flatcars: b.flatcars, relics: (b.fittings ?? []).map((x) => fitting(x)), seed: mix(mixString(fk), nth) >>> 0, difficulty: "hard" });
  }
  if (o.seat !== undefined) {
    const its = FIGHT_KEYS.filter((k) => FIGHTS[k].act === Number(o.act)); const fk = its[(n * 5 + Math.floor(n / its.length)) % its.length]!; kind0 = "seat"; const coupled = o.seat.split(",").filter((x) => x !== "");
    s = given(game, s, coupled); const m = trainRunOf(s.run)!; if (o.act === "1") void m;
    s = fightOfRun(game, s, { fight: fight(fk), hp: Math.max(s.run.hp, 60), seed: mix(mixString(fk), n) >>> 0, coupled });
  }
  const room = o.rooms.split(",").filter((x) => x !== "");
  const outs = o.take.split(",").filter((x) => x !== "");
  if (outs.length > 0) { s = structuredClone(s); for (const k of outs) { const c = Object.values(s.run.deck).find((x) => (x.card as string) === k); if (c !== undefined) delete (s.run.deck as never as Record<string, unknown>)[String(c.uid)]; } }
  s = given(game, s, o.give.split(",").filter((k) => k !== ""));
  if (room.length > 0) {
    const map = s.run.map!; const f = room[n % room.length]!;
    s = { ...s, run: { ...s.run, map: { ...map, stops: map.stops.map((x) => (x.id.replace(/[a-z]$/, "") === String(s.run.day) ? { ...x, kind: "fight", case: f } : x)) } } } as GameState;
  }
  bot.reset();
  const fights: T[] = [], offers: T[] = [];
  let f: T | null = null, t: T | null = null; let kept = -1;
  const t0 = Date.now(); let shop = "";
  for (let i = 0; i < 20000 && s.screen.screen !== "over"; i++) {
    if (Date.now() - t0 > Number(o.secs) * 1000) break;
    const inFight = s.screen.screen === "encounter";
    if (!inFight && s.run.act >= Number(o.till)) break;
    if (o.keep !== undefined && !inFight && s.run.act !== kept && (s.run.act > 1 || s.run.day >= 5)) { kept = s.run.act; writeFileSync(`${o.keep}/${kept}-${n}.json`, JSON.stringify(s)); }
    const obs = observe(game, s);
    let { key } = bot.decide(obs, publicModel(game, s));
    let { action } = legalAction(game, s, key)!;
    if (s.screen.screen === "encounter") {
      const enc = s.screen.enc as never as { turn: number; caseId: string; energy: number; pending: unknown; outcome: unknown; enemies: { hp: number }[]; player?: { hp: number; block: number }; piles: { hand: { uid: number }[] }; mech: { ash?: { pan: number } } };
      if (f === null) { const d = caseDef(game.content, enc.caseId as never); f = { fight: enc.caseId, act: d.act, tier: d.tier, hpStart: s.run.hp, deck: held(s), relics: [...s.run.relics], turns: [] }; bot.reset(); ({ key } = bot.decide(obs, publicModel(game, s))); ({ action } = legalAction(game, s, key)!); }
      const tr = trainOf(s) as never as { heat: number; cars: Record<string, number>; flatcars: number; alight: Record<string, number>; turn: { count: Record<string, number>; heat: number; spent: number }; fight: { count: Record<string, number> } };
      if (enc.turn > 40) { f.capped = true; fights.push(f); f = null; break; }
      const kind = (uid: number): string => (s.run.deck[uid as never] as { card: string } | undefined)?.card as string ?? "?";
      const hand = enc.piles.hand.map((h) => kind(h.uid));
      if (t === null || t.turn !== enc.turn) {
        t = { turn: enc.turn, hp: s.run.hp, foes: enc.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0), hand0: hand.length, most: hand.length, heat0: tr.heat, cars: Object.keys(tr.cars).length, flatcars: tr.flatcars, plays: 0, laid: 0, cinP: 0, dealt: 0, seen: {} as Record<string, number>, played: [] as unknown[] };
        (f.turns as T[]).push(t);
      }
      t.most = Math.max(t.most as number, hand.length);
      // Every card that wants Heat, once a turn by its uid: whether what it wants was there while it was in the hand.
      const seen = t.seen as Record<string, unknown>;
      for (const h of enc.piles.hand) { const k = kind(h.uid); const want = NEED[k]; if (want === undefined) continue; const has = want[0] === "heat" ? tr.heat : want[0] === "spent" ? tr.turn.spent : tr.turn.heat; seen[`${h.uid}:${k}`] = Math.max(Number(seen[`${h.uid}:${k}`] ?? 0), has >= want[1] ? 1 : 0); }
      const a = { ...action } as { t: string; card?: number; payload?: string };
      if (o.wide && enc.turn >= 3 && Object.keys(tr.cars).length >= 4 && Object.keys(tr.alight).length === 0) {
        const en = (enc.player as never as { energy: number }).energy; const own = a.t === "endTurn" ? legalAction(game, s, `${key.replace(/:(hb|wo)$/, "")}:wo`) : null; const w = own ?? (en <= 3 || a.t === "endTurn" ? legalAction(game, s, "endTurn::wo") : null);
        if (w) { key = w.key; action = w.action; Object.assign(a, { t: "endTurn", payload: (action as { payload: string }).payload }); a.t = "endTurn"; }
      }
      if (a.t === "endTurn" && o.pull !== undefined && !(a.payload ?? "").endsWith("wo")) {
        const bk = key.replace(/:(hb|wo)$/, ""); const l = legalAction(game, s, `${bk}:hb`); const e = legalAction(game, s, bk); const r01 = (mix(mixString("pull"), n * 1000 + enc.turn) >>> 0) / 4294967296;
        const want = l && r01 < Number(o.pull) ? l : e; if (want) { key = want.key; action = want.action; a.payload = (action as { payload: string }).payload; }
      }
      if (a.t === "endTurn") {
        const p = a.payload ?? ""; const base = p.replace(/:?(:hb|:wo)$/, (m) => (m.startsWith("::") ? ":" : ""));
        const bare = key.replace(/:(hb|wo)$/, "");
        const at = (lever: string) => { for (const k of [`${bare}:${lever}`, `${bare}::${lever}`]) { const l = legalAction(game, s, k); if (l) return l; } return null; };
        const end = legalAction(game, s, bare) ?? legalAction(game, s, bare.replace(/:$/, ""));
        const read = (l: { action: never } | null) => { if (l === null) return null; const r = step(game, s, l.action); if (!r.ok) return null; const ev = flat(r.events); const met = metIn(ev);
          const lost = ev.reduce((x, e) => x + (e.e === "hp" && (e as never as { unit: { unit: string } }).unit.unit === "player" && (e as never as { delta: number }).delta < 0 ? -(e as never as { delta: number }).delta : 0), 0);
          const won = r.state.screen.screen !== "encounter"; const after = trainOf(r.state) as never as typeof tr | null;
          const dropped = ev.reduce((x, e) => x + (e.e === "mech" && (e as never as { ev: string }).ev === "dropped" ? (e as never as { n: number }).n : 0), 0);
          return { d: dealtIn(ev), b: blockIn(ev), l: lost, st: met.blocked, w: won ? 1 : 0, c: dropped, ca: after === null ? 0 : Object.keys(after.cars).length, h: after === null ? 0 : after.heat, hd: r.state.screen.screen === "encounter" ? (r.state.screen.enc as never as typeof enc).piles.hand.length : 0 }; };
        t.pl = (p.match(/@/g) ?? []).length; t.lever = p.endsWith("hb") ? "hb" : p.endsWith("wo") ? "wo" : "end";
        t.end = read(end as never); t.hb = read(at("hb") as never); t.wo = read(at("wo") as never);
        t.energy = (enc.player as never as { energy: number }).energy; t.pan = enc.mech.ash?.pan ?? 0; t.cinHand = hand.filter((k) => k === "cinder").length;
        t.drawn = tr.turn.count["drawn"] ?? 0; t.past = tr.turn.count["drawnPast"] ?? 0; t.cinDrawn = tr.turn.count["cinderDrawn"] ?? 0; t.burned = tr.turn.count["burned"] ?? 0; t.made = tr.turn.heat; t.spent = tr.turn.spent;
        t.train = Object.entries(tr.cars).sort((x, y) => Number(x[0]) - Number(y[0])).map(([, u]) => kind(u));
        // Coupled wants: what stood on the train, and whether any Heat was there this turn.
        t.hot = (t.heat0 as number) + tr.turn.heat;
      } else {
        const m = /^play/.test(a.t) ? a.card : undefined;
        if (m !== undefined) { const k = kind(m); t.plays = (t.plays as number) + 1; const want = NEED[k]; (t.played as unknown[]).push(want === undefined ? k : [k, want[0] === "heat" ? tr.heat : want[0] === "spent" ? tr.turn.spent : tr.turn.heat]); }
        else if (/lay:/.test(key)) t.laid = (t.laid as number) + 1;
        else if (/cinder/.test(key)) t.cinP = (t.cinP as number) + 1;
      }
    } else {
      const got = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [l.action.card as string] : []));
      const buy = obs.legal.flatMap((l) => (l.action.t === "buyCard" || l.action.t === "buy" ? [JSON.stringify(l.action)] : []));
      if (got.length > 0) offers.push({ at: "fight", act: s.run.act, offered: got, taken: action.t === "takeCard" ? (action.card as string) : null, deck: held(s).map(plain), lean: leansTo(s.run), p: chances(game, s) });
      else if (s.screen.screen === "fence" || buy.length > 0) { const id = `${s.run.act}/${s.run.day}`; const shelf = (s.screen as never as { stock?: unknown; fence?: unknown }); if (id !== shop) { shop = id; offers.push({ at: "shop", act: s.run.act, offered: [...new Set([...JSON.stringify(shelf).matchAll(/"card":"([a-z_]+)"/g)].map((x) => x[1]!))].filter((k) => k in CARDS), taken: null, deck: held(s).map(plain) }); } }
    }
    const r = step(game, s, action);
    if (!r.ok) throw new Error(`${n}: ${key} was refused`);
    if (inFight && t !== null) t.dealt = (t.dealt as number) + dealtIn(flat(r.events));
    const was = s; s = r.state;
    if (inFight && s.screen.screen !== "encounter") {
      const won = !(s.screen.screen === "over" && (s.screen as never as { result: string }).result !== "won");
      f!.won = won; f!.hpEnd = won ? Number((s.run as never as { lastEncounter?: { hpAfter?: number } }).lastEncounter?.hpAfter ?? s.run.hp) : 0; fights.push(f!); f = null; t = null; void was;
      if (room.length > 0 || kind0 !== null) break;
    }
  }
  const over = s.screen.screen === "over";
  return { set: o.set, kind: kind0, arm: o.arm, bot: o.bot, n, done: over, won: over && (s.screen as never as { result: string }).result === "won", act: s.run.act, day: s.run.day, secs: Math.round((Date.now() - t0) / 1000), offers, fights, relics: s.run.relics, cars: trainRunOf(s.run)?.flatcars ?? 0 };
}

if (isMainThread) {
  if (o.keep !== undefined) mkdirSync(o.keep, { recursive: true });
  const done = new Set(o.out !== "-" && existsSync(o.out) ? readFileSync(o.out, "utf8").split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l) as { n: number; arm: string; bot: string }; return `${r.arm}/${r.bot}/${r.n}`; }) : []);
  const ns = Array.from({ length: Number(o.runs) }, (_, i) => Number(o.from) + i).filter((n) => !done.has(`${o.arm}/${o.bot}/${n}`) && (o.openings === undefined || o.seat !== undefined || existsSync(`${o.openings}/${o.act}-${n}.json`)));
  let at = 0; const stop = Date.now() + Number(o.secs) * 1000;
  await Promise.all(Array.from({ length: Math.min(ns.length, Number(o.threads)) }, () => new Promise<void>((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
    w.on("message", (r: T | "ready") => { if (r !== "ready") { const l = JSON.stringify(r); if (o.out === "-") console.log(l); else appendFileSync(o.out, `${l}\n`); } w.postMessage(Date.now() < stop ? ns[at++] ?? null : null); });
    w.on("error", no); w.on("exit", () => ok());
  })));
} else {
  const sets = Object.fromEntries(o.with.map((w): [string, Json] => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1)) as Json]));
  const game = applySets(await loadPack(), sets, "--with");
  parentPort!.on("message", (n: number | null) => { if (n === null) parentPort!.close(); else { try { parentPort!.postMessage(playNth(game, n)); } catch (e) { console.error(n, String((e as Error).stack).slice(0, 600)); parentPort!.postMessage("ready"); } } });
  parentPort!.postMessage("ready");
}
void CARD_KEYS;
