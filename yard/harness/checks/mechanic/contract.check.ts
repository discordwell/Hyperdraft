// The mechanic's contract (DESIGN 6.1; docs/yard/harness/X4-contract.md; ledger L9, L62). The gate of the stage that
// builds the mechanic in text (T4); the mechanic stage's gate (T3) names it, and its session reads the mechanic
// document against the same contract, because the modules this check loads are T4's to write.
//
// It reads the game's plan (`yard/games/<id>/bible/plan.ts`) and the game's rules: the plan names a defining module
// and a risk module; each is the game's, with its role; each fits the contract's types (the members its role needs,
// each a function where given); the risk module's declared writes name nothing of the defining module's; the plan
// names three or more growth systems (L9). Then a short probe plays the game's first turns with the engine's guard on,
// which stops a risk hook that writes the defining module's state (L62). A game with no plan has not reached T4: the
// check is blind and says so.

import type { Check, Fault, Game, Plan, Verdict } from "../types.ts";

type Mod = Game["rules"]["mechanics"]["defining"];

const fault = (code: string, path: string, message: string, row: "L9" | "L62" | null = null): Fault => ({ code, path, message, row, fix: null });

/** Each member the module gives that must be a function, and is not. */
function notFunctions(m: Mod, path: string): Fault[] {
  const out: Fault[] = [];
  const fn = (v: unknown, where: string) => {
    if (v !== undefined && typeof v !== "function") out.push(fault("mechanic.type", `${path}.${where}`, `${where} is given and is not a function`));
  };
  for (const k of ["check", "init", "canPlay", "beforeBlock", "draw", "intentHidden", "observe", "narrate"] as const) fn(m[k], k);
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

/** The faults of the plan's modules against the game's rules and the contract's types. */
export function contractFaults(game: Game, plan: Plan): Fault[] {
  const out: Fault[] = [];
  const named = plan.mechanics;
  if (named === undefined) return [fault("mechanic.plan", plan.source, "the plan names no mechanic: it names its defining module and its risk module (`mechanics`)")];
  const { defining, risk } = game.rules.mechanics;
  if (named.risk === undefined) out.push(fault("mechanic.plan", `${plan.source}.mechanics.risk`, "the plan names no risk module"));
  if (defining?.id !== named.defining) out.push(fault("mechanic.load", "rules.mechanics.defining", `the plan's defining module is ${named.defining}; the game's rules give ${defining?.id ?? "none"}`));
  if (named.risk !== undefined && risk?.id !== named.risk) out.push(fault("mechanic.load", "rules.mechanics.risk", `the plan's risk module is ${named.risk}; the game's rules give ${risk?.id ?? "none"}`));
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
  const growth = plan.growth ?? [];
  if (growth.length < 3) out.push(fault("mechanic.growth", `${plan.source}.growth`, `the plan names ${growth.length} growth systems; three or more multiply (L9)`, "L9"));
  return out;
}

/** The game's first fight, ended turn after turn with the defining module's empty payload, under the engine's L62 guard. */
async function probe(game: Game): Promise<Fault[]> {
  const core = await import("../../../packages/core/src/index.ts");
  let s = core.newRun(game, { seed: core.seed(1), difficulty: "regular" });
  try {
    for (let i = 0; i < 60 && s.screen.screen !== "over"; i++) {
      const legal = core.legalActions(game, s);
      const end = legal.find((l) => l.action.t === "endTurn");
      const pick = end ?? legal.find((l) => l.action.t === "follow") ?? legal[0];
      if (pick === undefined) break;
      const r = core.step(game, s, pick.action);
      if (!r.ok) return [fault("mechanic.probe", "rules.mechanics", `the engine refused ${pick.key} in the probe`)];
      s = r.state;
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
    const { planFile } = await import("../../cmd/check.ts");
    if (ctx.plan.mechanics === undefined && !existsSync(planFile(ctx.root, ctx.gameId))) {
      return { ...base, state: "blind", examined: 0, evidence: `${ctx.gameId} has not reached T4: it has no plan (yard/games/${ctx.gameId}/bible/plan.ts, which T4 writes before its modules), so there is no module to read against the contract` };
    }
    const faults = contractFaults(game, ctx.plan);
    if (faults.length === 0) faults.push(...(await probe(game)));
    const { defining, risk } = game.rules.mechanics;
    const examined = 2 + (ctx.plan.growth?.length ?? 0);
    const evidence = `plan ${ctx.plan.source}: defining ${defining.id}, risk ${risk?.id ?? "none"}, growth ${(ctx.plan.growth ?? []).join(", ") || "none"}; ${faults.length === 0 ? "both fit the contract and the probe ran clean" : `${faults.length} faults`}`;
    return faults.length === 0 ? { ...base, state: "pass", examined, evidence } : { ...base, state: "fail", examined, evidence, faults };
  },
};

export default check;
