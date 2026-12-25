// Scratch of stay:skate (not for the main line): plays one fight on the real rules for a chosen aim.
import { cloneState, encSim, createLog, legalActions, step, seed, newRun, enemyMaxHp } from "../packages/core/src/index.ts";
import type { Action, GameState } from "../packages/core/src/index.ts";
import { publicModel, mix } from "../packages/sim/src/index.ts";
import { game as base } from "../games/only-skating/content/index.ts";
import { FIGHTS } from "../games/only-skating/content/keys.ts";
import { lineOf, debtOf, lineRunOf, debtRunOf } from "../games/only-skating/mechanics/state.ts";
import { startOn } from "../games/only-skating/players/spots.ts";
import { decksOf } from "../games/only-skating/players/proof.ts";
import { barSize } from "../games/only-skating/mechanics/types.ts";
import { writeFileSync } from "node:fs";
export const game = base;
export type Told = { name: string; act?: number; cards: string[]; parts?: string[]; gifts?: any[]; hp?: number; maxHp?: number; coin?: number; worm?: any };
export function deck(t: Told): GameState["run"] {
  const f = `/tmp/stay-skate-${process.pid}.jsonl`;
  writeFileSync(f, JSON.stringify(t) + "\n");
  return decksOf(f)[0]!.run;
}
export const open = (run: GameState["run"], key: string, shuffle: number, g = game): GameState =>
  startOn(g, key, { ...structuredClone(run), act: FIGHTS[key]!.act as any, seed: seed(mix(run.seed as number, 91 + shuffle) >>> 0) });
export const simOf = (s: GameState, g = game) => encSim({ game: g, state: s, log: createLog(false) });
export const inFight = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.outcome === null;
export const lineS = (s: GameState) => (s.screen.screen === "encounter" ? (s.screen.enc.mech?.["line"] as any) : null);
export const turnOf = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.turn : 0);
export const alive = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e: any) => e.hp > 0) : []);
export const toCome = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.waves.filter((w: any) => w.came === 0).length : 0);
export const lost = (s: GameState): boolean => s.screen.screen === "over";
export const barOfS = (s: GameState): any => lineS(s)?.bar ?? { spin: 0, grind: 0, hands: 0, flip: 0 };
export const notch = (s: GameState): number => {
  const n = s.screen.screen === "encounter" ? lineS(s)?.notches : (s.run.mech?.["line"] as any)?.notches;
  return Object.values(n ?? {}).reduce((a: number, b: any) => a + b, 0) as number;
};
export { barSize };

let rs = 12345;
const rnd = (): number => ((rs = (Math.imul(rs, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
export type Eval = (s: GameState, from: GameState) => number;
export type Opts = { m?: number; k?: number; stop?: number; g?: typeof base; ends?: number; may?: (s: GameState, a: Action) => boolean };
const kindOf = (s: GameState, a: Action): string => (a.t === "play" ? `p|${(s.run.deck as any)[a.card].card}|${(s.run.deck as any)[a.card].tier}|${lineS(s)?.notches?.[a.card] ?? 0}|${a.target}|${(a as any).how ?? ""}` : JSON.stringify(a));
const uniq = (s: GameState, as: Action[]): Action[] => {
  const seen = new Set<string>();
  return as.filter((a) => { const k = kindOf(s, a); if (seen.has(k)) return false; seen.add(k); return true; });
};
const go = (g: typeof base, s: GameState, a: Action): GameState | null => { const r = step(g, s, a, { events: false }); return r.ok ? r.state : null; };
/** One random way on from here to the end of the turn, ended the best of a few ways. */
function rollout(g: typeof base, s: GameState, ev: Eval, from: GameState, stop: number, ends: number, may: ((s: GameState, a: Action) => boolean) | undefined): number {
  const turn = turnOf(from);
  for (let i = 0; i < 40; i++) {
    if (!inFight(s) || turnOf(s) !== turn) return ev(s, from);
    const legal = legalActions(g, s).map((l) => l.action);
    const plays = legal.filter((a) => a.t !== "endTurn" && (may === undefined || may(s, a)));
    const end = legal.filter((a) => a.t === "endTurn");
    if (end.length > 0 && (plays.length === 0 || rnd() < stop)) {
      let best = -Infinity;
      const pick = end.length <= ends ? end : [...end].sort(() => rnd() - 0.5).slice(0, ends);
      for (const a of pick) { const n = go(g, s, a); if (n !== null) best = Math.max(best, ev(n, from)); }
      return best;
    }
    const n = go(g, s, plays[Math.floor(rnd() * plays.length)]!);
    if (n === null) return ev(s, from);
    s = n;
  }
  return ev(s, from);
}
export type Said = { state: GameState; said: string[]; steps: number };
export const nameOf = (s: GameState, a: Action): string => (a.t === "play" ? `${(s.run.deck as any)[a.card].card}${(s.run.deck as any)[a.card].tier ? "+" : ""}${a.target ? ">" + a.target : ""}` : a.t === "endTurn" ? `[${a.payload}]` : a.t);
/** Plays the fight by aim until it is over or `until` says so. */
export function play(s: GameState, ev: Eval, o: Opts = {}, watch?: (before: GameState, a: Action, after: GameState) => void): Said {
  const g = o.g ?? base, said: string[] = [];
  let steps = 0, line: string[] = [], turn = turnOf(s);
  while (inFight(s) && steps < 600) {
    const model = publicModel(g, s);
    const samples = Array.from({ length: o.k ?? 6 }, (_, i) => model.sample(i));
    const legal = uniq(s, legalActions(g, s).map((l) => l.action)).filter((a) => o.may === undefined || a.t === "endTurn" || o.may(s, a));
    let best: { a: Action; v: number } | null = null;
    if (legal.length === 1) best = { a: legal[0]!, v: 0 };
    else for (const a of legal) {
      const vs: number[] = [];
      const m = a.t === "endTurn" ? samples.length : (o.m ?? 24);
      for (let i = 0; i < m; i++) {
        const n = go(g, samples[i % samples.length]!, a);
        if (n === null) continue;
        vs.push(a.t === "endTurn" ? ev(n, s) : rollout(g, n, ev, s, o.stop ?? 0.15, o.ends ?? 4, o.may));
      }
      if (vs.length === 0) continue;
      vs.sort((x, y) => y - x);
      // Each sample is another draw: a player sees what came and picks, so the best third of each is what counts.
      const top = a.t === "endTurn" ? vs : vs.slice(0, Math.max(1, Math.ceil(vs.length / 4)));
      const v = top.reduce((x, y) => x + y, 0) / top.length + (a.t === "endTurn" ? 0.01 : 0);
      if (best === null || v > best.v) best = { a, v };
    }
    if (best === null) break;
    line.push(nameOf(s, best.a));
    const n = go(g, s, best.a);
    if (n === null) throw new Error("not taken: " + JSON.stringify(best.a));
    watch?.(s, best.a, n);
    if (best.a.t === "endTurn" || !inFight(n)) {
      said.push(`T${turn} ${line.join(" ")} | hp ${s.run.hp}>${n.run.hp} coin ${s.run.gold}>${n.run.gold} foes ${alive(s).map((e: any) => e.hp).join("/")}>${alive(n).map((e: any) => e.hp).join("/")}+${toCome(n)}`);
      line = [];
      turn = turnOf(n);
    }
    s = n;
    steps++;
  }
  return { state: s, said, steps };
}
/** What is left of the room, in health. */
export const foesLeft = (s: GameState): number => alive(s).reduce((n: number, e: any) => n + e.hp + (e.block ?? 0), 0) + 60 * toCome(s) + alive(s).length * 6;
/** Wins as soon as it can, and loses as little as it can. */
export const toWin: Eval = (s, from) => (lost(s) ? -1000 : 3 * (s.run.hp - from.run.hp) + (inFight(s) ? -60 - 0.6 * Math.min(400, foesLeft(s)) - 4 * turnOf(s) + 0.12 * Math.min(120, value(s)) : 100));
/** What her line would come to, roughly. */
export const value = (s: GameState): number => { const l = lineS(s); if (l === null) return 0; const n = barSize(l.bar); const spin = l.bar.spin >= 4 ? 4 + (l.bar.spin - 4) * 0.5 : l.bar.spin * 0.25 + 1; return l.trickPoints * (spin + 0.25 * n) + l.plainPoints + 1.5 * l.grip; };
