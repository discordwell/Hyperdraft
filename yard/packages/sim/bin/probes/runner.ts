// Probe runner (player-agents U0, 2026-12-21), ported from hd-scratch/player-agents/probes/pelagic/scripts/runner.ts:
// whole runs with the bot the sim flags build, optionally wrapped by the route-priced hard-fight rule, one JSON line a
// run with every action between fights and every fight. Resumable: seeds already in OUT are skipped.
//
//   node runner.ts OUT FROM N [--x key=val ...] -- <sim flags>
//
// --x route=seek   the route-priced rule (route-price.ts): travel toward the nearest hard stop that passes at its
//                  door, else keep to a way with no hard stop; after a hard fight, the fewest fights to a rest. Each
//                  travel to a hard stop logs the rule's verdict at the door (`door`), a forced one included.
// --x floor=20 --x q90=A1,A2,A3 --x plain=A1,A2,A3   the rule's numbers, by act.
// --x restway=0    the door's price alone: no steering to a rest after a hard fight.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { Action, CaseId, GameState, Observation } from "@yard/core";
import { actionKey } from "@yard/core";
import type { Bot, Decision, PublicModel, StepSeen } from "../../src/index.ts";
import { applyOverrides, botOptions, loadGame, makeBot, newStats, parseFlags, playMeasuredRun, runChoice, seedsOf } from "../../src/index.ts";
import type { Prices } from "./route-price.ts";
import { Route, recovering } from "./route-price.ts";

const argv = process.argv.slice(2);
const [out, fromS, nS] = argv as [string, string, string];
const dash = argv.indexOf("--");
const X = Object.fromEntries(argv.slice(3, dash).filter((a) => a !== "--x").map((a) => a.split("=") as [string, string]));
const flags = parseFlags(argv.slice(dash + 1));
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const opts = botOptions(flags.spec);
const seeds = seedsOf(flags.pool, Number(nS), Number(fromS));

if (X["route"] !== undefined && X["route"] !== "seek") throw new Error(`route=${X["route"]}`);
const routing = X["route"] === "seek";
const restWay = X["restway"] !== "0";
const byAct = (k: string): number[] => (X[k] ?? "").split(",").map(Number);
const prices: Prices = { floor: Number(X["floor"] ?? 20), q90: byAct("q90"), plain: byAct("plain") };
if (routing && (prices.q90.length !== 3 || prices.plain.length !== 3 || [...prices.q90, ...prices.plain].some((v) => !Number.isFinite(v)))) throw new Error("route needs q90=A1,A2,A3 and plain=A1,A2,A3");

type Steered = Decision & { readonly steered?: string; readonly door?: "pass" | "fail" };

/** The stop the route rule sends the run to instead of the bot's, with why; null to keep the bot's. */
function routed(obs: Observation, d: Decision, route: Route): { stop: string; why: string } | null {
  const run = obs.run;
  const map = run.map!;
  const ids = obs.legal.flatMap((l) => (l.action.t === "travel" ? [l.action.stop] : []));
  if (ids.length < 2) return null;
  const own = d.key.startsWith("travel:") ? d.key.slice("travel:".length) : null;
  const ranked = runChoice(game, obs, opts.run, opts.variant).flatMap((s) => (s.legal.action.t === "travel" ? [s.legal.action.stop] : []));
  const pick = (ok: (id: string) => boolean): string | null => (own !== null && ok(own) ? own : (ranked.find(ok) ?? null));
  const go = (stop: string | null, why: string) => (stop === null || stop === own ? null : { stop, why });
  if (restWay && recovering(route, map)) {
    const cost = (id: string) => (route.role(id) === "hard" ? Infinity : route.fightsFrom(id));
    const best = Math.min(...ids.map(cost));
    if (Number.isFinite(best)) return go(pick((id) => cost(id) === best), "rest-way");
  }
  const heal = Math.floor((run.maxHp * game.content.economy.restHeal) / 10000);
  const dist = new Map(ids.map((id) => [id, route.nearestAffordable(id, run.hp, run.maxHp, heal, run.act, prices)]));
  const near = Math.min(...ids.flatMap((id) => (dist.get(id) === null ? [] : [dist.get(id)!])));
  if (Number.isFinite(near)) return go(pick((id) => dist.get(id) === near), "seek");
  return go(pick((id) => route.hardFree(id)) ?? pick((id) => route.role(id) !== "hard"), "avoid");
}

function wrap(inner: Bot): Bot {
  return {
    name: "routed",
    reset: () => inner.reset(),
    decide(obs: Observation, model: PublicModel): Steered {
      const d = inner.decide(obs, model);
      const map = obs.run.map;
      if (map === undefined || !obs.legal.some((l) => l.action.t === "travel")) return d;
      const route = new Route(game, map);
      const r = routed(obs, d, route);
      const stop = r === null ? d.key.slice("travel:".length) : r.stop;
      const door = route.role(stop) === "hard" ? { door: route.affordable(stop, obs.run.hp, obs.run.act, prices) ? ("pass" as const) : ("fail" as const) } : {};
      return { ...d, ...(r === null ? {} : { key: actionKey({ t: "travel", stop: r.stop }), steered: r.why }), ...door };
    },
  };
}

const inner = makeBot(game, flags.spec);
const bot = routing ? wrap(inner) : inner;
const done = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => (JSON.parse(l) as { seed: number }).seed) : []);
const tierOf = (id: CaseId): string => game.content.cases[id]?.tier ?? "?";

type Fight = { fight: string; tier: string; act: number; day: number; hp0: number; hp1: number; lost: boolean };
for (const seed of seeds) {
  if (done.has(seed)) continue;
  const ev: Record<string, unknown>[] = [];
  let enc: { case: string; tier: string; act: number; day: number; hp0: number } | null = null;
  let last: GameState | null = null;
  const onStep = (st: StepSeen) => {
    const b = st.before;
    const a = st.after;
    const key = st.decision.key;
    last = a;
    const inB = b.screen.screen === "encounter";
    const inA = a.screen.screen === "encounter";
    if (!inB) {
      const e: Record<string, unknown> = { k: key, act: b.run.act, day: b.run.day, hp: b.run.hp, max: b.run.maxHp, gold: b.run.gold };
      const { steered, door } = st.decision as Steered;
      if (steered !== undefined) e["steered"] = steered;
      if (door !== undefined) e["door"] = door;
      if (key.startsWith("travel:")) e["stop"] = b.run.map?.stops.find((s) => s.id === key.slice("travel:".length))?.kind;
      const act: Action = st.action;
      if (act.t === "upgrade" || act.t === "removeCard") e["card"] = b.run.deck[act.card]?.card;
      ev.push(e);
    }
    if (!inB && inA && a.screen.screen === "encounter") enc = { case: a.screen.enc.caseId, tier: tierOf(a.screen.enc.caseId), act: a.run.act, day: a.run.day, hp0: a.run.hp };
    if (inB && !inA && enc !== null) {
      const lost = a.screen.screen === "over" && a.screen.result === "lost";
      const f: Fight = { fight: enc.case, tier: enc.tier, act: enc.act, day: enc.day, hp0: enc.hp0, hp1: lost ? 0 : a.run.hp, lost };
      ev.push(f);
      enc = null;
    }
  };
  let row: ReturnType<typeof playMeasuredRun> | null = null;
  let err: string | null = null;
  try {
    row = playMeasuredRun(game, seed, bot, newStats(), { difficulty: flags.difficulty, cap: 20_000, tier0: "off", relics: flags.overrides.relics ?? [], cards: flags.overrides.cards ?? [], onStep });
  } catch (x) {
    err = String(x);
  }
  const end = last as GameState | null;
  const fights = ev.filter((e): e is Fight => "fight" in e);
  const deathF = fights.find((f) => f.lost) ?? null;
  const line = {
    seed,
    result: row?.result ?? "error",
    act: row?.act,
    day: row?.day,
    encounters: row?.encounters,
    bossHp: row?.bossHp,
    seconds: row?.seconds,
    growth: row?.growth,
    err,
    deck: end === null ? [] : Object.values(end.run.deck).map((c) => c.card).sort(),
    relics: end === null ? [] : [...end.run.relics],
    death: deathF === null ? null : { case: deathF.fight, tier: deathF.tier, act: deathF.act, day: deathF.day, hp0: deathF.hp0 },
    ev,
  };
  appendFileSync(out, JSON.stringify(line) + "\n");
}
