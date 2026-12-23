// One fight at a time, with the decks and the health that real runs bring to it: whole runs are played once and what
// stands before each fight is kept, then any fight of that act is played from there, under any dial, as often as asked.
// The same decks and deals under two dials: a difference is the dial's.
//
//   node games/moult/players/bouts.ts save --pilots knows,keen --seeds 1-60 --tiers boss,elite > before.jsonl
//   node games/moult/players/bouts.ts play --from before.jsonl --cases a2_nine,a2_robber --dial number_nine.hp=400 > bouts.jsonl
//   node games/moult/players/bouts.ts read bouts.jsonl
//
// `--give ";silk;horn,oil,card.twogrew+"`: the same again with these relics and cards put into every deck, one set after the other. A set that
// begins with `whole:NAME,` is a deck of its own, played in place of the run's, with the run's health.

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionKey, caseDef, createCard, createLog, giveRelic, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { dial } from "./dial.ts";
import { PILOTS } from "./run.ts";

type Before = { readonly pilot: string; readonly seed: number; readonly act: number; readonly tier: string; readonly id: string; readonly state: GameState };
type Bout = { readonly dial: string; readonly give: string; readonly pilot: string; readonly seed: number; readonly id: string; readonly from: number; readonly to: number; readonly turns: number; readonly moults: number };

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };
const [part, of] = flag("part", "-1/1").split("/").map(Number) as [number, number];
const say = (x: Before | Bout): void => void process.stdout.write(`${JSON.stringify(x)}\n`);
const still = (): number => 0;

/** A move of this player's, and where it leads. */
function on(p: ReturnType<(typeof PILOTS)[string]>, state: GameState): { readonly state: GameState; readonly key: string } | null {
  const o = observe(game, state);
  if (o.legal.length === 0) return null;
  const m = o.screen.view === "encounter" ? p.fight(game, state, o, still) : p.road(game, state, o, still);
  const key = typeof m === "string" ? m : actionKey(m);
  const went = step(game, state, legalAction(game, state, key as never)!.action);
  return went.ok ? { state: went.state, key } : null;
}

if (mode !== "read" && part < 0) {
  const n = Number(flag("workers", String(availableParallelism())));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), mode!, ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
} else if (mode === "save") {
  dial(game, flag("dial", ""));
  const [from, to] = flag("seeds", "1-40").split("-").map(Number) as [number, number];
  const tiers = flag("tiers", "boss").split(","), acts = flag("acts", "1,2,3").split(",").map(Number);
  let i = 0;
  for (let n = from; n <= to; n++) for (const pilot of flag("pilots", "knows,keen").split(",")) {
    if (i++ % of !== part) continue;
    const p = PILOTS[pilot]!();
    let state = newRun(game, { seed: seed(n), difficulty: "hard" });
    for (let guard = 0; guard < 6000 && state.screen.screen !== "over"; guard++) {
      const went = on(p, state);
      if (went === null) break;
      if (state.screen.screen !== "encounter" && went.state.screen.screen === "encounter") {
        const id = went.state.screen.enc.caseId, { tier } = caseDef(game.content, id);
        if (tiers.includes(tier) && acts.includes(state.run.act)) say({ pilot, seed: n, act: state.run.act, tier, id, state });
      }
      if (went.state.screen.screen === "encounter" && went.state.screen.enc.turn > 80) break;
      state = went.state;
    }
  }
} else if (mode === "play") {
  const dials = flag("dial", "").split(";"), gives = flag("give", "").split(";"), cases = flag("cases", "own").split(","), deals = Number(flag("deals", "1"));
  const befores = readFileSync(flag("from", ""), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Before);
  const until = performance.now() + Number(flag("minutes", "5")) * 60_000;
  const [d, k] = [Number(flag("only", "-1")), part];
  // One dial to a process: a dial cannot be taken back.
  if (d < 0) for (const one of dials.keys()) await new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--only", String(one)], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()));
  else {
    dial(game, dials[d]!);
    let i = 0;
    for (const b of befores) for (const id of cases[0] === "own" ? [b.id] : cases) for (let deal = 0; deal < deals; deal++) for (const give of gives) {
      const c = game.content.cases[id as never]! as { act: number; tier: string };
      if (c.act !== b.act || c.tier !== b.tier || i++ % of !== k || performance.now() > until) continue;
      // The one that wants everything meets a beast for the first time here, as in most of its runs.
      const p = PILOTS[b.pilot === "keen" ? "hasty" : b.pilot]!();
      const kept = structuredClone(b.state) as GameState;
      let state: GameState = deal === 0 ? kept : { ...kept, run: { ...kept.run, seed: seed(b.seed * 1000 + deal) } };
      const sim = { game, state, log: createLog(false) };
      const things = give.split(",").filter(Boolean);
      if (things[0]?.startsWith("whole:") === true) {
        for (const uid of Object.keys(state.run.deck)) delete (state.run.deck as Record<string, unknown>)[uid];
        state.run.relics.length = 0;
        things.shift();
      }
      for (const x of things) {
        if (x.startsWith("card.")) { const [, card, up] = /^card\.(\w+)(\+?)$/.exec(x)!; createCard(state.run, card as never, up === "+" ? 1 : 0, "run" as never, "start"); }
        else if (!(state.run.relics as readonly string[]).includes(x)) giveRelic(sim, x as never);
      }
      const from = state.run.hp;
      startEncounter(sim, { caseId: id as never, soured: false, street: null });
      let turns = 0, moults = 0;
      while (state.screen.screen === "encounter" && turns <= 80) {
        turns = state.screen.enc.turn;
        const went = on(p, state)!;
        if (went.key.startsWith("mech:moult:moult")) moults++;
        state = went.state;
      }
      const lost = state.screen.screen === "encounter" || (state.screen.screen === "over" && (state.screen as { result: string }).result === "lost");
      say({ dial: dials[d]!, give: /^whole:(\w+)/.exec(give)?.[1] ?? give, pilot: b.pilot, seed: b.seed, id, from, to: lost ? 0 : state.run.hp, turns, moults });
    }
  }
} else {
  const rows = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l) as Bout]; } catch { return []; } }));
  const by = new Map<string, Bout[]>();
  for (const r of rows) { const k = `${r.id}|${[r.dial, r.give].filter(Boolean).join(" + ")}|${r.pilot}`; by.set(k, [...(by.get(k) ?? []), r]); }
  console.log("| fight | with | player | played | lost | health it cost, half of them | nine in ten | turns | moults | 80 turns |\n|---|---|---|---|---|---|---|---|---|---|");
  for (const [k, rs] of [...by].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const cost = rs.map((r) => r.from - r.to).sort((a, b) => a - b), mean = (f: (r: Bout) => number): string => (rs.reduce((n, r) => n + f(r), 0) / rs.length).toFixed(1);
    console.log(`| ${k.replaceAll("|", " | ")} | ${rs.length} | **${Math.round((100 * rs.filter((r) => r.to <= 0).length) / rs.length)}%** | ${cost[Math.floor(rs.length / 2)]} | ${cost[Math.floor(0.9 * rs.length)]} | ${mean((r) => r.turns)} | ${mean((r) => r.moults)} | ${rs.filter((r) => r.turns > 80).length} |`);
  }
}
