// Head counts (tune-summons, 2026-12-06; the owner, BRIEF 5.13: "there was one guy who was calling two dudes and that's
// kind of crazy. It just feels like the numbers are getting out of hand"): whole runs on a tree's own sim, and for each
// fight the people standing as each of your turns starts (all of them, and those a summon brought), the most at once,
// and how many a summon, a wave and the case's opening brought. Reads only; writes JSON to --out.
//   node headcount.ts --tree <yard dir> --out file.json [--from 0 --runs 38 --pool dev] [any sim:runs flag: --skill expert --hard --run elite=1000 --content ...]
import { writeFileSync } from "node:fs";

const argv = process.argv.slice(2);
const own = new Set(["--tree", "--out", "--from", "--runs", "--pool"]);
const arg = (k: string, d: string | null = null): string | null => {
  const i = argv.indexOf(k);
  return i < 0 ? d : argv[i + 1]!;
};
const passed: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (own.has(argv[i]!)) i++;
  else passed.push(argv[i]!);
}
const tree = arg("--tree")!;
const sim = await import(`${tree}/packages/sim/src/index.ts`);
const f = sim.parseFlags(passed.length > 0 ? passed : ["--skill", "expert"]);
const seeds: number[] = sim.seedsOf(arg("--pool", "dev"), Number(arg("--runs", "10")), Number(arg("--from", "0")));
const game = sim.applyOverrides(await sim.loadGame(sim.NOIR), f.overrides);
const bot = sim.makeBot(game, f.spec);

/** An arrival's kind by its origin (core engine/encounter.ts, waves.ts): `s<i>` the opening, `w<i>...` a wave, `t<n><p|e>/<enemy>#<k>` a summon. */
const kind = (origin: string): "summon" | "wave" | "opening" => (origin.includes("/") ? "summon" : origin.startsWith("w") ? "wave" : "opening");

type Fight = {
  seed: number; act: number; day: number; case: string; tier: string; result: string | null; turns: number; hpIn: number; hpOut: number;
  /** At the start of each of your turns, from turn 1: everyone standing, and those a summon brought. */
  standing: number[]; summonedStanding: number[];
  peak: number; peakSummoned: number;
  /** Arrivals by kind, and summons by the enemy type brought. */
  opening: number; waves: number; summons: number; summoned: Record<string, number>;
  /** The most of each enemy type standing at once (a summon's cap counts its type, the room's own included). */
  peakByType: Record<string, number>;
};
const out: Fight[] = [];
for (const s of seeds) {
  let cur: Fight | null = null;
  let key = "";
  let enc0: any = null;
  // Your HP as the fight's last state left it (run.hp is your HP in a fight), before a case's heal.
  let hpLast = 0;
  const close = (st: any): void => {
    if (cur === null) return;
    const arrived: string[] = enc0.arrived;
    for (const o of arrived) {
      const k = kind(o);
      if (k === "summon") {
        cur.summons++;
        const e = o.slice(o.indexOf("/") + 1, o.lastIndexOf("#"));
        cur.summoned[e] = (cur.summoned[e] ?? 0) + 1;
      } else if (k === "wave") cur.waves++;
      else cur.opening++;
    }
    cur.hpOut = st.screen.screen === "over" ? Math.min(hpLast, st.run.hp) : hpLast;
    cur.result = enc0.outcome ?? (cur.hpOut <= 0 ? "loss" : "victory");
    out.push(cur);
    cur = null;
  };
  const look = (st: any, hpBefore: number): void => {
    if (st.screen.screen !== "encounter") {
      close(st);
      return;
    }
    const enc = st.screen.enc;
    if (cur === null || enc.key !== key) {
      close(st);
      key = enc.key;
      const k = game.content.cases[enc.caseId];
      cur = { seed: s, act: st.run.act, day: st.run.day, case: enc.caseId, tier: k?.tier ?? "?", result: null, turns: 0, hpIn: hpBefore, hpOut: 0, standing: [], summonedStanding: [], peak: 0, peakSummoned: 0, opening: 0, waves: 0, summons: 0, summoned: {}, peakByType: {} };
    }
    enc0 = enc;
    hpLast = st.run.hp;
    const n = enc.enemies.length;
    const ns = enc.enemies.filter((e: any) => kind(e.origin) === "summon").length;
    cur.peak = Math.max(cur.peak, n);
    cur.peakSummoned = Math.max(cur.peakSummoned, ns);
    const byType: Record<string, number> = {};
    for (const e of enc.enemies) byType[e.enemy] = (byType[e.enemy] ?? 0) + 1;
    for (const [t, c] of Object.entries(byType)) cur.peakByType[t] = Math.max(cur.peakByType[t] ?? 0, c);
    if (enc.phase === "player" && enc.turn >= 1 && cur.standing.length < enc.turn) {
      while (cur.standing.length < enc.turn - 1) {
        cur.standing.push(cur.standing.at(-1) ?? n);
        cur.summonedStanding.push(cur.summonedStanding.at(-1) ?? ns);
      }
      cur.standing.push(n);
      cur.summonedStanding.push(ns);
      cur.turns = enc.turn;
    }
  };
  let last: any = null;
  const onStep = (seen: { before: any; after: any }): void => {
    if (cur === null) look(seen.before, seen.before.run.hp);
    look(seen.after, seen.before.run.hp);
    last = seen.after;
  };
  const stats = sim.newStats();
  sim.playMeasuredRun(game, s, bot, stats, { difficulty: f.difficulty, cap: 40_000, tier0: "off", onStep, relics: f.overrides?.relics ?? [], cards: f.overrides?.cards ?? [] });
  if (last !== null) close(last);
  process.stderr.write(".");
}
writeFileSync(arg("--out")!, JSON.stringify(out));
