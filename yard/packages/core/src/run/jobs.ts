// The kinds of lead (docs/yard/four-dollars/fights.md 7; content `Jobs`): the stamp a lead is dealt as it comes, which says
// what it pays, risks and changes in place of the case's own pay. The board never holds two of a kind while a lead has
// another it could be. Unit: run layer (U5).

import type { CaseDef, JobDef, PayWay } from "../content.ts";
import type { EnemyId, JobId, LeadId } from "../ids.ts";
import type { EncSim, Game, Sim } from "../rules.ts";
import type { DealtJob, RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { rollFrom, rollIndex } from "../rng.ts";
import { caseDef, leadDef } from "../engine/lookup.ts";
import { idiv } from "../math.ts";
import { caseMet } from "../mechanic.ts";
import { onDifficulty } from "./difficulty.ts";
import { goldBounds } from "./economy.ts";
import { article, capitalize } from "../text/grammar.ts";

export function jobDef(game: Game, id: JobId): JobDef {
  const def = game.content.jobs?.kinds[id];
  if (def === undefined) throw new Error(`no kind of lead ${id}`);
  return def;
}

/** A kind's one line, with the act's own man in it where one of his men is meant. */
export function jobSays(game: Game, id: JobId, act: number): string {
  const def = jobDef(game, id);
  const man = def.sends?.[act - 1];
  return man === undefined ? def.says : def.says.replace("{A man}", capitalize(article(game.content.enemies[man]!.name)));
}

const listed = (game: Game, lead: LeadId): readonly JobId[] => {
  const t = leadDef(game.content, lead).target;
  return t.kind === "case" ? (game.content.jobs?.of[t.case] ?? []) : [];
};

/** Which of a kind's things in kind it may still promise: an exhibit you hold is not found again. */
const promises = (run: RunState, def: JobDef): readonly number[] => (def.inKind ?? []).flatMap((k, i) => (k.grant === "exhibit" && run.flags.includes(k.flag) ? [] : [i]));

/** The kinds this lead could come as today: those its case lists, less the ones on the board and a once-an-act kind already taken. */
function open(game: Game, run: RunState, lead: LeadId): readonly JobId[] {
  const on = run.leads.flatMap((l) => (l.job === undefined ? [] : [l.job.id]));
  return listed(game, lead).filter((id) => !on.includes(id) && canBe(run, jobDef(game, id)));
}

/** Whether the run can be offered this kind at all today: an errand is once an act, and evidence only while there is some left. */
const canBe = (run: RunState, def: JobDef): boolean => !(def.sends !== undefined && run.sent?.act === run.act) && (def.inKind === undefined || promises(run, def).length > 0);

/** Whether a lead can come today as a kind the board has not got; true for one that comes as none. */
export const hasOwnKind = (game: Game, run: RunState, lead: LeadId): boolean => listed(game, lead).length === 0 || open(game, run, lead).length > 0;

/** The kind a lead comes as today, or undefined where its case lists none. With every one of its kinds on the board, it is one of them again. */
export function dealJob(game: Game, run: RunState, lead: LeadId, since = run.day): DealtJob | undefined {
  const own = open(game, run, lead);
  const key = rngKeys.job(run.act, lead);
  const id = rollFrom(run, key, own.length > 0 ? own : listed(game, lead).filter((j) => canBe(run, jobDef(game, j))), (j) => j);
  if (id === undefined) return undefined;
  const inKind = rollFrom(run, rngKeys.jobInKind(run.act, lead), promises(run, jobDef(game, id)), (i) => String(i));
  return { id, since, ...(inKind === undefined ? {} : { inKind }) };
}

const waited = (run: RunState, job: DealtJob): number => Math.max(0, run.day - job.since);

/** How many more of them there are for the kind it is, today. */
export function morePeople(game: Game, run: RunState, job: DealtJob | undefined): number {
  if (job === undefined) return 0;
  const def = jobDef(game, job.id);
  return (def.more ?? 0) + (def.waits === undefined ? 0 : idiv(waited(run, job), def.waits.people));
}

/** The case with the people its kind of lead brings, in its last arrival, or beside its first where nobody comes later. */
export function withMore(game: Game, run: RunState, def: CaseDef, job: DealtJob | undefined): CaseDef {
  const n = morePeople(game, run, job);
  const man = game.content.jobs?.man[run.act - 1];
  if (n === 0 || man === undefined) return def;
  const slots = Array.from({ length: n }, () => ({ enemy: man, cast: null, ownStep: null }));
  const last = def.waves.at(-1);
  if (last === undefined) return { ...def, enemies: [...def.enemies, ...slots] };
  return { ...def, waves: [...def.waves.slice(0, -1), { ...last, enemies: [last.enemies[0], ...last.enemies.slice(1), ...slots] }] };
}

/** The case being played, with the people its kind of lead brings: what every reader of who comes in asks. */
export const caseHere = (es: EncSim): CaseDef => withMore(es.game, es.run, onDifficulty(caseMet(es.game, es.run, caseDef(es.game.content, es.enc.caseId)), es.run.difficulty), es.enc.job);

/** The ways a case pays under its kind of lead, today: the kind's own for this act, with what a wait has added; else the case's. */
export function waysOf(game: Game, run: RunState, kase: Pick<CaseDef, "pays">, job: DealtJob | undefined): readonly PayWay[] | undefined {
  if (job === undefined) return kase.pays;
  const def = jobDef(game, job.id);
  const ways = def.pays?.[run.act - 1];
  if (ways === undefined) return kase.pays;
  const more = def.waits === undefined ? 0 : def.waits.gold * waited(run, job);
  const kind = job.inKind === undefined ? undefined : def.inKind?.[job.inKind];
  return ways.map((w): PayWay => {
    const { min, max } = goldBounds(w.gold);
    return { ...w, gold: { min: min + more, max: max + more }, ...(kind === undefined ? {} : { gives: [...(w.gives ?? []), kind] }) };
  });
}

/** What a followed lead's kind does at once: the money on the desk, and whose man will be waiting at the act's boss. */
export function takeJob(sim: Sim, lead: LeadId, job: DealtJob, pay: (gold: number) => void): void {
  const { game, state } = sim;
  const run = state.run;
  const def = jobDef(game, job.id);
  const now = def.pays?.[run.act - 1]?.find((w) => w.upFront === true);
  if (now !== undefined) {
    const { min, max } = goldBounds(now.gold);
    pay(min + rollIndex(run, rngKeys.jobGold(run.act, lead), max - min + 1));
  }
  const man = def.sends?.[run.act - 1];
  if (man !== undefined) run.sent = { act: run.act, enemy: man };
}

/** Whose man stands in this act's boss fight because of an errand run in it, or null. */
export const sentTo = (run: RunState, def: Pick<CaseDef, "tier">): EnemyId | null => (def.tier === "boss" && run.sent?.act === run.act ? run.sent.enemy : null);

/** Whether a case can be met as this kind (the wiki). */
export const comesAs = (game: Game, c: CaseDef["id"]): readonly JobDef[] => (game.content.jobs?.of[caseDef(game.content, c).id] ?? []).map((id) => jobDef(game, id));
