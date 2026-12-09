// The mechanic's contract (DESIGN 6.1; docs/yard/harness/X4-contract.md; ledger L9, L62). The gate of the stage that
// builds the mechanic in text (T4); the mechanic stage's gate (T3) names it, and its session reads the mechanic
// document against the same contract, because the modules this check loads are T4's to write.
//
// It reads the game's plan (`yard/games/<id>/bible/plan.ts`) and the game's rules: the plan names a defining module
// and a risk module; each is the game's, with its role; each fits the contract's types (the members its role needs,
// each a function where given); the risk module's declared writes name nothing of the defining module's; the plan
// names three or more distinct growth systems (L9); neither module is one the chassis lends every new game (the first
// game's, which the scaffold's pack carries), so the game's own modules are the ones loaded. Then a probe plays three
// runs' first turns with the engine's guard on, each turn ending on a payload the module lists or grows, chosen at
// random, so the risk module hears real turn ends and bills: the guard stops a risk hook that writes the defining
// module's state (L62), the modules' state must stay plain JSON, and the defining module's progress, where it states
// one, never falls inside a fight. A game with no plan has not reached T4: the check is blind and says so.

import type { Check, Fault, Game, Plan, Verdict } from "../types.ts";
import type { GameState } from "../../../packages/core/src/index.ts";

type Mod = Game["rules"]["mechanics"]["defining"];

const fault = (code: string, path: string, message: string, row: "L9" | "L62" | null = null): Fault => ({ code, path, message, row, fix: null });

/** Each member the module gives that must be a function, and is not. */
function notFunctions(m: Mod, path: string): Fault[] {
  const out: Fault[] = [];
  const fn = (v: unknown, where: string) => {
    if (v !== undefined && typeof v !== "function") out.push(fault("mechanic.type", `${path}.${where}`, `${where} is given and is not a function`));
  };
  for (const k of ["check", "init", "canPlay", "beforeBlock", "draw", "intentHidden", "progress", "observe", "narrate"] as const) fn(m[k], k);
  for (const k of ["turnStart", "turnEnd"] as const) fn(m.hooks?.[k], `hooks.${k}`);
  if (m.run !== undefined) for (const k of ["init", "close"] as const) fn(m.run[k], `run.${k}`);
  if (m.endTurn !== undefined) {
    for (const k of ["none", "menu", "problem", "name", "cards"] as const) fn(m.endTurn[k], `endTurn.${k}`);
    fn(m.endTurn.search?.seeds, "endTurn.search.seeds");
    fn(m.endTurn.search?.grow, "endTurn.search.grow");
  }
  if (!Array.isArray(m.writes) || !m.writes.every((w) => typeof w === "string")) out.push(fault("mechanic.type", `${path}.writes`, "writes is not a list of names"));
  if (typeof m.secondWay !== "boolean") out.push(fault("mechanic.type", `${path}.secondWay`, "secondWay is not true or false"));
  return out;
}

/**
 * The faults of the plan's modules against the game's rules and the contract's types. `lent` are the modules the
 * chassis lends a game that has not written its own (the first game's, in the scaffold's pack): none for the first game.
 */
export function contractFaults(game: Game, plan: Plan, lent: readonly Mod[] = []): Fault[] {
  const out: Fault[] = [];
  const named = plan.mechanics;
  if (named === undefined) return [fault("mechanic.plan", plan.source, "the plan names no mechanic: it names its defining module and its risk module (`mechanics`)")];
  const { defining, risk } = game.rules.mechanics;
  if (named.risk === undefined) out.push(fault("mechanic.plan", `${plan.source}.mechanics.risk`, "the plan names no risk module"));
  if (defining?.id !== named.defining) out.push(fault("mechanic.load", "rules.mechanics.defining", `the plan's defining module is ${named.defining}; the game's rules give ${defining?.id ?? "none"}`));
  if (named.risk !== undefined && risk?.id !== named.risk) out.push(fault("mechanic.load", "rules.mechanics.risk", `the plan's risk module is ${named.risk}; the game's rules give ${risk?.id ?? "none"}`));
  for (const [role, m] of [["defining", defining], ["risk", risk]] as const)
    if (m !== undefined && lent.includes(m)) out.push(fault("mechanic.load", `rules.mechanics.${role}`, `the game's ${role} module is the first game's ${m.id}, which the scaffold's pack carries: the game's own module is not loaded (content/index.ts, rules.mechanics)`));
  if (defining !== undefined) {
    if (defining.role !== "defining") out.push(fault("mechanic.type", "rules.mechanics.defining.role", `the defining module's role is ${defining.role}`));
    if (defining.endTurn === undefined) out.push(fault("mechanic.type", "rules.mechanics.defining.endTurn", "the defining module offers no end-turn payload, so no turn could end"));
    out.push(...notFunctions(defining, "rules.mechanics.defining"));
    for (const f of defining.check?.(game) ?? []) out.push(fault(`mechanic.${defining.id}.${f.code}`, f.path, f.message));
  }
  if (risk !== undefined) {
    if (risk.role !== "risk") out.push(fault("mechanic.type", "rules.mechanics.risk.role", `the risk module's role is ${risk.role}`));
    if (risk.endTurn !== undefined) out.push(fault("mechanic.type", "rules.mechanics.risk.endTurn", "a risk module offers no end-turn payload: it has no action"));
    out.push(...notFunctions(risk, "rules.mechanics.risk"));
    for (const f of risk.check?.(game) ?? []) out.push(fault(`mechanic.${risk.id}.${f.code}`, f.path, f.message));
    if (defining !== undefined && (risk.writes ?? []).some((w) => w === defining.id || w.startsWith(`${defining.id}.`)))
      out.push(fault("mechanic.risk-writes", "rules.mechanics.risk.writes", `the risk module ${risk.id} declares a write of the defining module ${defining.id}'s state`, "L62"));
  }
  // Distinct names: a system written twice, or a blank name, is not another system.
  const growth = new Set((plan.growth ?? []).map((g) => g.trim().toLowerCase()).filter((g) => g !== ""));
  if (growth.size < 3) out.push(fault("mechanic.growth", `${plan.source}.growth`, `the plan names ${growth.size} distinct growth systems; three or more multiply (L9)`, "L9"));
  return out;
}

/** Whether a value is plain JSON: what a save keeps and the engine's clone copies as it is. */
function plainJson(v: unknown): boolean {
  if (v === null || typeof v === "boolean" || typeof v === "string") return true;
  if (typeof v === "number") return Number.isFinite(v);
  if (Array.isArray(v)) return v.every(plainJson);
  if (typeof v !== "object") return false;
  const proto = Object.getPrototypeOf(v) as unknown;
  return (proto === Object.prototype || proto === null) && Object.values(v).every(plainJson);
}

/** A small seeded generator, so the probe plays the same turns each time. */
function seeded(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Three runs' first turns under the engine's L62 guard. On a fight's turn it plays a listed card half the time, and
 * otherwise ends the turn on a payload the module lists, grown at random while the module grows it, so the defining
 * module emits what it emits in play and the risk module hears it and bills. After each step the modules' state must be
 * plain JSON.
 */
async function probe(game: Game): Promise<Fault[]> {
  const core = await import("../../../packages/core/src/index.ts");
  const payloads = core.payloadsOf(game);
  const { defining } = game.rules.mechanics;
  /** The defining module's progress in the fight on screen, or null outside a fight or for a module that states none. */
  const progressOf = (s: GameState): number | null => {
    const progress = defining.progress;
    if (progress === undefined || s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) return null;
    return progress(core.encSim({ game, state: s, log: core.createLog(false) }), core.mechState(core.encSim({ game, state: s, log: core.createLog(false) }), defining));
  };
  try {
    for (const runSeed of [1, 2, 3]) {
      const next = seeded(runSeed);
      const pickOf = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
      let s = core.newRun(game, { seed: core.seed(runSeed), difficulty: "regular" });
      for (let i = 0; i < 80 && s.screen.screen !== "over"; i++) {
        const legal = core.legalActions(game, s);
        const ends = legal.filter((l) => l.action.t === "endTurn");
        const plays = legal.filter((l) => l.action.t === "play");
        let action = (legal.find((l) => l.action.t === "follow") ?? legal[0])?.action;
        const before = progressOf(s);
        if (plays.length > 0 && next() < 0.5) action = pickOf(plays).action;
        else if (ends.length > 0) {
          const es = core.encSim({ game, state: s, log: core.createLog(false) });
          let payload = (pickOf(ends).action as { readonly payload: string }).payload;
          for (let g = 0; g < 8 && payloads.search.grow !== undefined && next() < 0.7; g++) {
            const more = payloads.search.grow(es, payload).filter((p) => payloads.problem(es, p) === null);
            if (more.length === 0) break;
            payload = pickOf(more);
          }
          action = { t: "endTurn", payload };
        }
        if (action === undefined) break;
        const r = core.step(game, s, action);
        if (!r.ok) return [fault("mechanic.probe", "rules.mechanics", `the engine refused ${core.actionKey(action)} in the probe`)];
        s = r.state;
        const after = progressOf(s);
        if (after !== null && (after < 0 || after > 1)) return [fault("mechanic.progress", "rules.mechanics.defining.progress", `the defining module's progress is ${after}, outside 0 to 1`)];
        if (before !== null && after !== null && after < before - 1e-9)
          return [fault("mechanic.progress", "rules.mechanics.defining.progress", `the defining module's progress fell from ${before} to ${after} inside a fight, after ${core.actionKey(action)}: nothing a foe or the risk module does lowers it`)];
        const mech = { run: s.run.mech, fight: s.screen.screen === "encounter" ? s.screen.enc.mech : undefined };
        if (!plainJson(mech.run ?? null) || !plainJson(mech.fight ?? null))
          return [fault("mechanic.json", "rules.mechanics", "a module's state is not plain JSON (a save keeps only that, and the engine's clone copies only that)")];
      }
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return [fault(message.startsWith("L62") ? "mechanic.risk-wrote" : "mechanic.probe", "rules.mechanics", message, message.startsWith("L62") ? "L62" : null)];
  }
  return [];
}

const check: Check = {
  id: "mechanic.contract",
  rows: ["L9", "L62"],
  level: "engine",
  cls: "gate",
  stages: ["T4"],
  plants: ["mechanic.risk-writes-defining"],
  async run(game, ctx): Promise<Verdict> {
    const base = { check: check.id, stamp: ctx.stamp };
    const { existsSync } = await import("node:fs");
    const { planPath } = await import("../../cmd/check.ts");
    if (ctx.plan.mechanics === undefined && !existsSync(planPath(ctx.gameId, ctx.root))) {
      return { ...base, state: "blind", examined: 0, evidence: `${ctx.gameId} has not reached T4: it has no plan (yard/games/${ctx.gameId}/bible/plan.ts, which T4 writes before its modules), so there is no module to read against the contract` };
    }
    const { DEFAULT_GAME } = await import("../../../packages/core/src/index.ts");
    const { caseModule, drinkModule } = await import("../../../packages/mechanics/src/index.ts");
    const faults = contractFaults(game, ctx.plan, ctx.gameId === DEFAULT_GAME ? [] : [caseModule, drinkModule]);
    if (faults.length === 0) faults.push(...(await probe(game)));
    const { defining, risk } = game.rules.mechanics;
    const examined = 2 + (ctx.plan.growth?.length ?? 0);
    const evidence = `plan ${ctx.plan.source}: defining ${defining.id}, risk ${risk?.id ?? "none"}, growth ${(ctx.plan.growth ?? []).join(", ") || "none"}; ${faults.length === 0 ? "both fit the contract and the probe ran clean" : `${faults.length} faults`}`;
    return faults.length === 0 ? { ...base, state: "pass", examined, evidence } : { ...base, state: "fail", examined, evidence, faults };
  },
};

export default check;
