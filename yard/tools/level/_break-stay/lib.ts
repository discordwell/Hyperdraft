import { readFileSync } from "node:fs";
import type { Action, CaseId, GameEvent, GameState, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, actionKey, caseDef, contentHash, createLog, finishEndedEncounters, legalAction, legalActions, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
export { noir, step, legalActions, legalAction, observe, actionKey, caseDef };
export type { Action, CaseId, GameEvent, GameState, RunState };
const T = new URL("../_stayers/", import.meta.url);
export type Board = { s: number; day: number; act: number; name?: string; run: RunState };
export const board = (ref: string): Board => {
  const [f, k] = ref.split(":") as [string, string];
  return JSON.parse(readFileSync(new URL(`${f}.boards`, T), "utf8").trim().split("\n")[Number(k)]!) as Board;
};
const hash = (id: string): number => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 1);
export function begin(ref: string, id: string, o: { hp?: number; difficulty?: string; deal?: number; day?: number; job?: string; relic?: string } = {}): GameState {
  const b = board(ref);
  const run = structuredClone(b.run) as { -readonly [K in keyof RunState]: RunState[K] };
  run.seed = seed((b.s * 7919 + b.day * 131 + hash(id) + (o.deal ?? 0) * 104729) >>> 0);
  run.lastEncounter = null; run.difficulty = (o.difficulty ?? "hard") as RunState["difficulty"];
  if (o.hp !== undefined) run.hp = o.hp;
  if (o.day !== undefined) run.day = o.day;
  if (o.relic !== undefined) run.relics = [...run.relics, o.relic as never];
  const state = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } } as unknown as GameState;
  const sim = { game: noir, state, log: createLog(false) } as Parameters<typeof startEncounter>[0];
  const def = caseDef(noir.content, id as CaseId);
  startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: run.act, day: run.day } : null, ...(o.job === undefined ? {} : { job: { id: o.job, since: run.day } }) } as never);
  finishEndedEncounters(sim as never);
  return state;
}
export const go = (s: GameState, a: Action): GameState => { const r = step(noir, s, a, { events: false }); if (!r.ok) throw new Error("rejected " + actionKey(a)); return r.state; };
export const goKey = (s: GameState, k: string): GameState => { const l = legalAction(noir, s, k); if (l === null) throw new Error("not legal: " + k); return go(s, l.action); };
