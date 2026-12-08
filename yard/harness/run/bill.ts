// Agent-hours and model runs against the plan (DESIGN 2.5). No stage has a token budget (L3) and cost alone never
// ends a run: at twice a stage's plan the stage's next round is a premise attack, and at twice the game's plan the
// owner gets one message with the bill and what is still moving.
//
// The plan is run.json's. Until the acceptance run and the rehearsal measure it, it is LIMITS' 250† agent-hours a
// game, split evenly over the stages that run agents unless run.json names a stage's share.

import { STAGES, type StageId } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import type { JournalRow } from "./journal.ts";

export type Plan = {
  readonly agentHours: number;
  /** Model runs (Codex) for the game, or null when the plan does not count them. */
  readonly modelRuns: number | null;
  /** A stage's own share, where the plan names one. */
  readonly stages: Readonly<Record<StageId, number>>;
};

export const DEFAULT_PLAN: Plan = { agentHours: LIMITS["plan.agent-hours"].value, modelRuns: null, stages: {} };

/** The stages whose work runs agents: every shape, not a job, the session or the page. */
export const AGENT_STAGES: readonly StageId[] = STAGES.filter((s) => s.work.some((w) => w !== "job" && w !== "session" && w !== "page")).map((s) => s.id);

export const stagePlan = (plan: Plan, id: StageId): number => plan.stages[id] ?? plan.agentHours / AGENT_STAGES.length;

export type StageBill = { readonly hours: number; readonly modelRuns: number; readonly plan: number };
export type Bill = {
  readonly stages: Readonly<Record<StageId, StageBill>>;
  readonly hours: number;
  readonly modelRuns: number;
  readonly plan: Plan;
};

/** The bill so far, from the journal's `agent-hours` and `model-runs` rows. */
export function billOf(journal: readonly JournalRow[], plan: Plan): Bill {
  const hours = new Map<StageId, number>();
  const runs = new Map<StageId, number>();
  for (const r of journal) {
    if (r.stage === undefined) continue;
    if (r.event === "agent-hours" && typeof r["hours"] === "number") hours.set(r.stage, (hours.get(r.stage) ?? 0) + r["hours"]);
    if (r.event === "model-runs" && typeof r["runs"] === "number") runs.set(r.stage, (runs.get(r.stage) ?? 0) + r["runs"]);
  }
  const ids = [...new Set([...hours.keys(), ...runs.keys()])].sort();
  const stages = Object.fromEntries(ids.map((id) => [id, { hours: hours.get(id) ?? 0, modelRuns: runs.get(id) ?? 0, plan: stagePlan(plan, id) }]));
  const sum = (m: Map<StageId, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  return { stages, hours: sum(hours), modelRuns: sum(runs), plan };
}

const OVER = LIMITS["plan.premise-attack"].value;

/** Stages at twice their plan or more. */
export const stagesOverPlan = (bill: Bill): readonly StageId[] => Object.entries(bill.stages).filter(([, b]) => b.hours >= OVER * b.plan).map(([id]) => id);

/** Whether the game is at twice its plan, in agent-hours or in model runs. */
export const gameOverPlan = (bill: Bill): boolean =>
  bill.hours >= OVER * bill.plan.agentHours || (bill.plan.modelRuns !== null && bill.modelRuns >= OVER * bill.plan.modelRuns);

const h = (x: number) => `${Math.round(x * 10) / 10}`;

/** The bill in lines, for STATUS.md and the owner's message. */
export function billLines(bill: Bill): readonly string[] {
  const runs = bill.plan.modelRuns === null ? `${bill.modelRuns} model runs (not planned)` : `${bill.modelRuns} of ${bill.plan.modelRuns} model runs planned`;
  const top = Object.entries(bill.stages)
    .sort((a, b) => b[1].hours - a[1].hours)
    .slice(0, 5)
    .map(([id, b]) => `${id} ${h(b.hours)} of ${h(b.plan)}`);
  return [`${h(bill.hours)} of ${h(bill.plan.agentHours)} agent-hours planned; ${runs}`, ...(top.length ? [`most: ${top.join(", ")}`] : [])];
}
