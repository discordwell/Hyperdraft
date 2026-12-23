// What each relic and each jar is worth, in health a fight. Fights are taken out of runs by the players of run.ts, one
// deck of each way to win, and each is played again with the thing added and nothing else changed: same deck, same
// hand, same foes, health full. Worth is the health kept with it over the health kept without; a fight lost costs 25 more.
//
//   node games/moult/players/thingbench.ts play [--things moss,jar_lime] [--seeds 1-6] [--pilots long,short] > a.jsonl
//   node games/moult/players/thingbench.ts read a.jsonl
//   node games/moult/players/thingbench.ts keep a.jsonl      the worths alone, as the RELICS of measured.ts
//
// It does not see what a thing is worth on the road: gold, upgrades, the rest given up for the Broken Bolt.

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { actionKey, caseDef, cloneState, favorId, indexById, legalAction, newRun, observe, relicId, seed, step } from "../../../packages/core/src/index.ts";
import type { Action, Game, GameState, Json, RelicDef } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { energy, just, own, turnStart } from "../content/cards/kit.ts";
import { game as real } from "../content/index.ts";
import { relic } from "../content/relics.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { thing } from "../mechanics/things.ts";
import { WAYS } from "./measured.ts";
import type { Pilot } from "./run.ts";
import { PILOTS } from "./run.ts";
import { KNOWS, QUICK, think } from "./think.ts";

/** Relics that are only thought of, to be weighed before they are put in: `--things try_a,try_b`. */
const TRIES: RelicDef[] = [
  relic("try_trap", "", "boss", "", [turnStart([energy(just(own("limbsLost"), 2))]), thing("trap")]),
];
const game: Game = { ...real, content: { ...real.content, relics: { ...real.content.relics, ...indexById(TRIES) } } };

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };

type Before = { readonly state: GameState; readonly go: Action; readonly pilot: string; readonly id: string; readonly tier: string };
type Out = { readonly hp: number; readonly turns: number; readonly gold: number; readonly mech: Json | null };
type Row = { readonly thing: string; readonly pilot: string; readonly seed: number; readonly id: string; readonly tier: string; readonly act: number; readonly d: number; readonly turns: number; readonly gold: number; readonly same: boolean; readonly died: number };

const still = (n: number): number => 0 % n;
/** The road and the cards of one way, the fights by a player that thinks one turn ahead (`knows`: two, and eight times as slow). */
const pilotOf = (name: string): Pilot => {
  const mind = flag("mind", "quick") === "knows" ? KNOWS : QUICK;
  let line: Action[] = [];
  return {
    road: PILOTS[name]!().road,
    fight: (g, s, o) => {
      const pending = s.screen.screen === "encounter" && s.screen.enc.pending !== null;
      const next = pending ? undefined : line.shift();
      if (next !== undefined && o.legal.some((l) => l.key === actionKey(next))) return next;
      const [first, ...rest] = think(g, publicModel(g, s), mind);
      if (!pending) line = rest;
      return first!;
    },
  };
};
function next(pilot: Pilot, state: GameState): { readonly key: string; readonly fight: boolean } {
  const obs = observe(game, state);
  const fight = obs.screen.view === "encounter";
  const move = fight ? pilot.fight(game, state, obs, still) : pilot.road(game, state, obs, still);
  return { key: typeof move === "string" ? move : actionKey(move), fight };
}

/** Every fight a run comes to, as it stands on the road before it, hurt or not. */
function fights(name: string, n: number): Before[] {
  const pilot = pilotOf(name);
  const out: Before[] = [];
  let state = newRun(game, { seed: seed(n), difficulty: "hard" });
  for (let k = 0; k < 4000 && state.screen.screen !== "over"; k++) {
    if (state.screen.screen !== "encounter") state.run.hp = state.run.maxHp;
    const { action } = legalAction(game, state, next(pilot, state).key as never)!;
    const done = step(game, state, action);
    if (!done.ok) break;
    if (state.screen.screen !== "encounter" && done.state.screen.screen === "encounter") {
      const id = done.state.screen.enc.caseId;
      out.push({ state, go: action, pilot: name, id, tier: caseDef(game.content, id).tier });
    }
    state = done.state;
  }
  return out;
}

/** The fight is dealt again (`deal`): the run went on past the hands it was won on, and those would flatter the deck without the thing. */
function play(b: Before, deal: number, thing: string | null, carried: Readonly<Record<string, Json>> = {}): Out {
  const pilot = pilotOf(b.pilot);
  let state = cloneState({ ...b.state, run: { ...b.state.run, seed: seed(deal) } });
  const { run } = state;
  if (thing === "wedge") run.relics = run.relics.filter((r) => r !== "wedge");
  else if (thing?.startsWith("jar_") === true) run.favors = [favorId(thing.slice(4))];
  else if (thing === "a jar") run.favors = [favorId("lime")];
  else if (thing !== null) run.relics = [...run.relics, relicId(thing)];
  // The funnel does nothing without something to pour: it is weighed against the same jar without it.
  if (thing === "funnel") run.favors = [favorId("lime")];
  run.mech = { ...run.mech, [MOULT]: { ...(run.mech?.[MOULT] as object), ...carried } };
  const gold = run.gold, max = run.maxHp;
  let turns = 0;
  const done = step(game, state, b.go);
  if (!done.ok) throw new Error("the fight does not begin");
  state = done.state;
  while (state.screen.screen === "encounter" && turns < 60) {
    turns = state.screen.enc.turn;
    const went = step(game, state, legalAction(game, state, next(pilot, state).key as never)!.action);
    if (!went.ok) throw new Error("refused");
    state = went.state;
  }
  const lost = turns >= 60 || (state.screen.screen === "over" && (state.screen as { result: string }).result === "lost");
  return { hp: lost ? -25 : Math.min(state.run.hp, max), turns, gold: state.run.gold - gold, mech: state.run.mech?.[MOULT] ?? null };
}

/** What a thing has by the middle of a run, that a fight alone does not give it. */
const CARRIED: Readonly<Record<string, (first: Out) => Readonly<Record<string, Json>>>> = {
  cord: () => ({ trophies: 2 }),
  cover: (first) => ({ wore: (first.mech as { wore?: number } | null)?.wore ?? 0 }),
};

if (mode === "play" && flag("part", "") === "") {
  const n = Number(flag("workers", String(availableParallelism())));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
} else if (mode === "play") {
  const [part, of] = flag("part", "0/1").split("/").map(Number) as [number, number];
  const [from, to] = flag("seeds", "1-4").split("-").map(Number) as [number, number];
  const pilots = flag("pilots", Object.keys(WAYS).join(",")).split(",");
  const all = [...Object.keys(real.content.relics), ...Object.keys(game.content.favors ?? {}).map((f) => `jar_${f}`)];
  const things = flag("things", all.join(",")).split(",");
  let i = 0;
  for (let n = from; n <= to; n++) for (const name of pilots) {
    if (i++ % of !== part) continue;
    // The first two are easy ones, and nothing is known there yet.
    for (const [k, b] of fights(name, n).entries()) {
      if (k < 2) continue;
      const deal = 1000 * n + k;
      const plain = play(b, deal, null);
      for (const thing of things) {
        if (thing !== "wedge" && b.state.run.relics.includes(relicId(thing))) continue;
        try {
          const has = play(b, deal, thing, CARRIED[thing]?.(plain));
          const bare = thing === "funnel" ? play(b, deal, "a jar") : plain;
          // Everybody has the Wedge: it is measured by taking it away.
          const by = thing === "wedge" ? -1 : 1;
          const row: Row = { thing, pilot: name, seed: n, id: b.id, tier: b.tier, act: b.state.run.act, d: by * (has.hp - bare.hp), turns: by * (has.turns - bare.turns), gold: by * (has.gold - bare.gold), same: has.hp === bare.hp && has.turns === bare.turns && has.gold === bare.gold, died: by * ((has.hp < 0 ? 1 : 0) - (bare.hp < 0 ? 1 : 0)) };
          process.stdout.write(`${JSON.stringify(row)}\n`);
        } catch (e) { process.stdout.write(`${JSON.stringify({ thing, broke: String((e as Error).stack).slice(0, 500) })}\n`); }
      }
    }
  }
} else {
  const lines = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row & { broke?: string }));
  const rows = lines.filter((l) => l.broke === undefined);
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const off = (xs: readonly number[]): number => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)) / Math.max(1, xs.length)); };
  const f = (n: number): string => (n >= 0 ? "+" : "") + n.toFixed(1);
  const ways = [...new Set(rows.map((r) => r.pilot))];
  if (mode === "keep") {
    const worth = (t: string): string => mean(rows.filter((r) => r.thing === t).map((r) => r.d)).toFixed(1);
    console.log([...new Set(rows.map((r) => r.thing))].filter((t) => !t.startsWith("jar_") && t !== "wedge").map((t) => `${t}: ${worth(t)}`).join(", "));
    process.exit(0);
  }
  console.log(`${"thing".padEnd(16)}${"how".padEnd(10)}  worth  (+-)   did something  normal  hard   boss   turns  gold  deaths  | ${ways.map((w) => w.padStart(6)).join(" ")}`);
  const things = [...new Set(rows.map((r) => r.thing))].map((t) => ({ t, rs: rows.filter((r) => r.thing === t) })).sort((a, b) => mean(b.rs.map((r) => r.d)) - mean(a.rs.map((r) => r.d)));
  for (const { t, rs } of things) {
    const how = game.content.relics[relicId(t)]?.rarity ?? "jar";
    const by = (keep: (r: Row) => boolean): string => f(mean(rs.filter(keep).map((r) => r.d)));
    console.log(`${t.padEnd(16)}${how.padEnd(10)}  ${by(() => true).padStart(5)}  ${off(rs.map((r) => r.d)).toFixed(1).padStart(4)}   ${`${Math.round(100 * mean(rs.map((r) => (r.same ? 0 : 1))))}%`.padStart(8)}       ${by((r) => r.tier === "normal").padStart(5)}  ${by((r) => r.tier === "elite").padStart(5)}  ${by((r) => r.tier === "boss").padStart(5)}  ${f(mean(rs.map((r) => r.turns))).padStart(5)}  ${f(mean(rs.map((r) => r.gold))).padStart(5)}  ${f(100 * mean(rs.map((r) => r.died))).padStart(5)}%  | ${ways.map((w) => by((r) => r.pilot === w).padStart(6)).join(" ")}`);
  }
  console.log(`${rows.length} fights`);
  for (const b of lines.filter((l) => l.broke !== undefined).slice(0, 5)) console.log(b.thing, b.broke);
}
