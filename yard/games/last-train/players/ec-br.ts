// One Wide open against the turn as our player plays it, from the same full train, played on to the fight's end. node ec-br.ts <set> <from> <n> <secs>
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { makeBot, publicModel, mix, mixString } from "../../../packages/sim/src/index.ts";
import { SETS } from "./builds.ts";
import { fightStart, trainOf, dealtIn } from "./record.ts";
import { EAR_TAG } from "../content/words.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { loadPack } from "./forks.ts";
const [setName, from, runs, secs] = (isMainThread ? process.argv.slice(2) : (workerData as string[])) as [string, string, string, string];
if (isMainThread) {
  let at = Number(from); const end = at + Number(runs); const stop = Date.now() + Number(secs) * 1000;
  await Promise.all(Array.from({ length: 5 }, () => new Promise<void>((ok) => { const w = new Worker(new URL(import.meta.url), { workerData: process.argv.slice(2) }); w.on("message", (r) => { if (r !== "ready") console.log(JSON.stringify(r)); w.postMessage(at < end && Date.now() < stop ? at++ : null); }); w.on("exit", () => ok()); })));
} else {
  const game = await loadPack();
  const bot = makeBot(game, { bot: "greedy" });
  const enc = (s: GameState) => (s.screen as never as { enc: { turn: number; player: { energy: number }; enemies: { hp: number }[] } }).enc;
  const foes = (s: GameState) => enc(s).enemies.reduce((a, e) => a + Math.max(0, e.hp), 0);
  // Plays on without another Wide open; the score: health left, or less 40 for the foes' health still standing.
  const on = (s0: GameState, f0: number, first: string | null): { left: number; won: boolean; turns: number } => {
    let s = s0; bot.reset(); let key: string | null = first;
    for (let i = 0; i < 1500; i++) {
      if (s.screen.screen !== "encounter") { const won = s.screen.screen !== "over"; return { left: won ? Number((s.run as never as { lastEncounter?: { hpAfter?: number } }).lastEncounter?.hpAfter ?? s.run.hp) : 0, won, turns: 0 }; }
      if (enc(s).turn > 30) return { left: 0, won: false, turns: 30 };
      let k = key ?? bot.decide(observe(game, s), publicModel(game, s)).key; key = null;
      if (i > 0 || first === null) if (k.endsWith(":wo")) k = legalAction(game, s, k.replace(/:wo$/, ":hb")) ? k.replace(/:wo$/, ":hb") : k.replace(/:wo$/, "");
      const l = legalAction(game, s, k)!; const before = foes(s); const r = step(game, s, l.action); if (!r.ok) throw new Error(k);
      if (r.state.screen.screen === "over") return { left: -40 * Math.max(0, before - dealtIn(r.events as never)) / f0, won: false, turns: 0 };
      s = r.state;
    }
    return { left: 0, won: false, turns: 99 };
  };
  parentPort!.on("message", (n: number | null) => {
    if (n === null) return parentPort!.close();
    const set = SETS[setName]!; const ks = Object.keys(set.builds); const kind = ks[n % ks.length]!; const fi = Math.floor(n / ks.length); const fk = set.fights[fi % set.fights.length]!; const nth = Math.floor(fi / set.fights.length);
    const made = set.builds[kind]!; const b = typeof made === "function" ? made(nth) : made;
    let s = fightStart(game, { caseId: fight(fk), deck: [...b.deck.map((k) => ({ card: card(k.replace("+", "") as never), tier: k.endsWith("+") ? 1 : 0 })), { card: EAR_TAG.id, tier: 0 }], hp: set.hp, maxHp: 80, flatcars: b.flatcars, relics: (b.fittings ?? []).map((x) => fitting(x)), seed: mix(mixString(fk), nth) >>> 0, difficulty: "hard" });
    const f0 = foes(s); const out: object[] = []; let last = -1; bot.reset(); process.env["EC_RULE"] = "0";
    for (let i = 0; i < 1500 && s.screen.screen === "encounter" && enc(s).turn < 20; i++) {
      const e = enc(s), t = trainOf(s) as never as { cars: Record<string, number>; alight: Record<string, number> };
      if (e.turn !== last && e.turn >= 3 && out.length < 3 && Object.keys(t.cars).length >= 4 && Object.keys(t.alight).length === 0 && legalAction(game, s, "endTurn::wo")) {
        const own = on(s, f0, null); process.env["EC_RULE"] = "0"; const w0 = on(s, f0, "endTurn::wo"); process.env["EC_RULE"] = "1"; const w1 = on(s, f0, "endTurn::wo"); process.env["EC_RULE"] = "0";
        out.push({ turn: e.turn, cars: Object.keys(t.cars).length, foes: foes(s) / f0, own, w0, w1 }); bot.reset();
      }
      last = e.turn;
      let k = bot.decide(observe(game, s), publicModel(game, s)).key; if (k.endsWith(":wo")) k = legalAction(game, s, k.replace(/:wo$/, ":hb")) ? k.replace(/:wo$/, ":hb") : k.replace(/:wo$/, "");
      const r = step(game, s, legalAction(game, s, k)!.action); if (!r.ok) throw new Error(k); s = r.state;
    }
    parentPort!.postMessage({ set: setName, kind, n, fight: fk, at: out });
  });
  parentPort!.postMessage("ready");
}
