// The rest of a run from the start of an act: the runs' own decks as they stood there, and in their place decks somebody thought out, under the same roads and deals.
//
//   node games/moult/players/acts.ts save --seeds 1-40 --pilot knows > starts.jsonl        or --seeds 203,207,219: these alone
//   node games/moult/players/acts.ts play --from starts.jsonl --who "own=knows;shut=never:rivet,plate+,...|gauge,sinkers" --act 2 > ends.jsonl

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionKey, createCard, createLog, giveRelic, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { Taste } from "./choose.ts";
import { PLAIN, knows } from "./choose.ts";
import { dial } from "./dial.ts";
import type { Pilot } from "./run.ts";
import { PILOTS } from "./run.ts";
import { KNOWS, think } from "./think.ts";

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };
const [part, of] = flag("part", "-1/1").split("/").map(Number) as [number, number];
const still = (): number => 0;
type Start = { readonly seed: number; readonly act: number; readonly state: GameState };

const go = (p: Pilot, state: GameState): GameState | null => {
  const o = observe(game, state);
  if (o.legal.length === 0) return null;
  const m = o.screen.view === "encounter" ? p.fight(game, state, o, still) : p.road(game, state, o, still);
  const went = step(game, state, legalAction(game, state, (typeof m === "string" ? m : actionKey(m)) as never)!.action);
  return went.ok ? went.state : null;
};
/** What is no use to one who never moults: every card and relic that speaks of a moult or a cast. */
const shuns = new Set(Object.values(game.content.cards).filter((c) => !["rivet", "bigger", "pay", "shoulder"].includes(c.id) && /moult|\bcast\b|shed/i.test(JSON.stringify((c as unknown as { mech?: { moult?: { says?: unknown } } }).mech?.moult?.says ?? ""))).map((c) => c.id as string));
const idle = (l: { readonly action: unknown }): boolean => { const id = (l.action as { relic?: string }).relic; return id !== undefined && /moult|\bcast\b|shed|split/i.test(String(game.content.relics[id as never]?.says)) && !["grease", "trap", "bud"].includes(id); };
/** Never climbs out of a shell, and takes on the way only what its plan has a use for: `wants` first, never what `shuns` names. */
const plain = (t: Taste, wants: readonly string[]): Pilot => {
  let line: ReturnType<typeof think>[number][] = [];
  return {
    fight: (g, s, o) => {
      const pending = s.screen.screen === "encounter" && s.screen.enc.pending !== null, next = pending ? undefined : line.shift();
      if (next !== undefined && o.legal.some((l) => l.key === actionKey(next))) return next;
      const all = [...think(g, publicModel(g, s), { ...KNOWS, moults: false, stays: true })];
      if (pending) return all[0]!;
      line = all;
      return line.shift()!;
    },
    road: (g, s, o) => {
      const held = Object.values(s.run.deck);
      // Its own cards first at the fire, in the order the plan names them; on the way what the plan has room for, two of each at most.
      const up = wants.flatMap((w) => o.legal.filter((l) => l.action.t === "upgrade" && s.run.deck[(l.action as unknown as { card: never }).card]!.card === (w as never)))[0];
      if (up !== undefined) return up.key;
      const some = o.legal.filter((l) => !idle(l));
      const legal = some.length > 0 ? some : o.legal;
      return knows(g, s, { ...o, legal } as typeof o, { ...t, always: new Set(wants.filter((w) => held.filter((c) => c.card === (w as never)).length < 2 && !(g.content.cards[w as never]?.type === "habit" && held.some((c) => c.card === (w as never))))) });
    },
  };
};

if (part < 0) {
  const n = Number(flag("workers", "7"));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), mode!, ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
} else if (mode === "save") {
  const seeds = flag("seeds", "1-40"), [from, to] = seeds.split("-").map(Number) as [number, number];
  for (const [i, n] of (seeds.includes(",") ? seeds.split(",").map(Number) : Array.from({ length: to - from + 1 }, (_, k) => from + k)).entries()) {
    if (i % of !== part) continue;
    const p = PILOTS[flag("pilot", "knows")]!();
    let state = newRun(game, { seed: seed(n), difficulty: "hard" }), act = 1;
    for (let guard = 0; guard < 6000 && state.screen.screen !== "over"; guard++) {
      if (state.run.act > act && state.screen.screen !== "encounter") { act = state.run.act; process.stdout.write(`${JSON.stringify({ seed: n, act, state } satisfies Start)}\n`); if (act === 3) break; }
      const next = go(p, state);
      if (next === null) break;
      state = next;
    }
  }
} else {
  dial(game, flag("dial", ""));
  const starts = readFileSync(flag("from", ""), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Start);
  const until = performance.now() + Number(flag("minutes", "8")) * 60_000;
  let i = 0;
  for (const b of starts) for (const who of flag("who", "own=knows").split(";")) {
    if (String(b.act) !== flag("act", "2") || i++ % of !== part || performance.now() > until) continue;
    const [name, how] = who.split("=") as [string, string];
    const [pilot, planted] = how.split(":") as [string, string | undefined];
    let state = structuredClone(b.state) as GameState;
    // `--health 2`: so much more of it, and room for it.
    state.run.maxHp += Number(flag("health", "0"));
    state.run.hp += Number(flag("health", "0"));
    let p = PILOTS[pilot.replace(/\W.*/, "")]!();
    if (planted !== undefined) {
      const [cards, relics, way, wants] = planted.split("|") as [string, string?, string?, string?];
      for (const uid of Object.keys(state.run.deck)) delete (state.run.deck as Record<string, unknown>)[uid];
      const had = state.run.relics.length;
      state.run.relics.length = 0;
      const sim = { game, state, log: createLog(false) };
      for (const x of cards.split(",")) createCard(state.run, x.replace("+", "") as never, x.endsWith("+") ? 1 : 0, "run" as never, "start");
      // As many as the run had there, the first of the list first; the one she starts with among them.
      for (const r of (relics ?? "").split(",").filter(Boolean).slice(0, had)) giveRelic(sim, r as never);
      if (pilot === "never") p = plain({ ...PLAIN, way: (way || null) as never, never: shuns }, (wants ?? "").split(",").filter(Boolean));
    }
    const hp: number[] = [], fights: [string, number, number, number][] = [];
    let from = 0, turn = 0, id = "", inside = false;
    for (let guard = 0; guard < 6000 && state.screen.screen !== "over"; guard++) {
      const next = go(p, state);
      if (next === null) break;
      if (!inside && next.screen.screen === "encounter") { inside = true; from = state.run.hp; id = next.screen.enc.caseId; turn = 1; }
      else if (inside && next.screen.screen !== "encounter") { inside = false; fights.push([id, from, next.screen.screen === "over" && (next.screen as { result?: string }).result === "lost" ? 0 : next.run.hp, turn]); }
      if (next.screen.screen === "encounter") turn = next.screen.enc.turn;
      if (next.run.act > state.run.act) hp.push(next.run.hp);
      state = next;
      // `--to 2`: the end of Act 2 is far enough.
      if (turn > 80 || state.run.act > Number(flag("to", "3"))) break;
    }
    const won = state.screen.screen === "over" && (state.screen as { result?: string }).result === "won";
    process.stdout.write(`${JSON.stringify({ who: name, seed: b.seed, start: b.act, won, act: state.run.act, by: won ? null : id, hp, fights, deck: Object.values(state.run.deck).map((c) => `${c.card}${c.tier > 0 ? "+" : ""}`), relics: state.run.relics })}\n`);
  }
}
