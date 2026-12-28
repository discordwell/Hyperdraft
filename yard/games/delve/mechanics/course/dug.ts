// Her way through the run, stop by stop, for the run's last page (2026-12-23): where she lost her health, whom she felled
// and what she carried out. The act's map is gone once the next act starts, so the course keeps the way in its own run
// state (`CourseRun.dug`). A fight is written as it closes, any other stop as the next day starts, and nothing here changes
// how the run plays. `digOf` reads it back; what a run begun before it was kept does not hold is read off the cases it
// has won and the map it stands on.

import type { CaseId, EncSim, EncounterState, EnemyState, FallenFoe, Game, Json, MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseAt, caseDef, dealtAct, enemyDef, onDifficulty } from "../../../../packages/core/src/index.ts";
import { CRACKS } from "../../content/statuses.ts";
import type { CourseRun, CourseState, DugRun, DugStop, Tallied } from "../types.ts";
import { COURSE } from "../types.ts";
import { ranOff } from "./foes/foe.ts";

const dugIn = (r: Json | null): DugRun => (r as CourseRun | null)?.dug ?? { stops: [] };
const withDug = (r: Json | null, dug: DugRun): CourseRun => ({ ...((r ?? { ore: {} }) as CourseRun), dug });
const stopsIn = (dug: DugRun): readonly DugStop[] => dug.stops.map((s) => JSON.parse(s) as DugStop);
const sameStop = (a: Pick<DugStop, "act" | "row">, b: Pick<DugStop, "act" | "row">): boolean => a.act === b.act && a.row === b.row;

/** The stop the run stands on, on its act's map; null with no map, or before the act's first row. */
function standsOn(run: RunState): Pick<DugStop, "act" | "row" | "kind"> | null {
  const map = run.map, at = map?.stops.find((s) => s.id === map.at);
  return map === undefined || at === undefined ? null : { act: map.act, row: at.row, kind: at.kind };
}

/** The stop written last, where it is `at`; a new one there otherwise. */
function put(dug: DugRun, at: Pick<DugStop, "act" | "row">, write: (was: DugStop | null) => DugStop): DugRun {
  const last = dug.stops.at(-1), was = last === undefined ? null : (JSON.parse(last) as DugStop);
  const here = was !== null && sameStop(was, at);
  return { ...dug, stops: [...(here ? dug.stops.slice(0, -1) : dug.stops), JSON.stringify(write(here ? was : null))] };
}

// ---- in the fight ----------------------------------------------------------------------------------------------------

/** A foe has left the board: it is among the felled, unless it ran. One the Mender raises and she fells again is one. */
export function foeFelled(es: EncSim, c: CourseState, { was }: FallenFoe): void {
  if (!ranOff(es)) c.felled = { ...c.felled, [was.uid]: was.enemy };
}

/**
 * The Work is done: the health it took from the foes, by its hits, by the Cracks it split, and by what their Cracks take before they move, if none took more.
 * Regression (a player by hand, 2026-12-28): Works of Crack It Open that felled a Lamp-thief of 1347 and a Geode of 818 counted nothing, and the run's biggest was 53.
 */
export function countWork(c: CourseState, tally: readonly Tallied[], cracked: readonly { readonly n: number; readonly now?: true }[], foes: readonly EnemyState[]): void {
  const took = tally.reduce((n, h) => n + h.health, 0) + cracked.reduce((n, x) => n + (x.now === true ? x.n : 0), 0) + foes.reduce((n, e) => n + Math.min(Math.max(0, e.hp), e.statuses[CRACKS] ?? 0), 0);
  if (took > (c.best ?? 0)) c.best = took;
}

/** The foes felled in a fight so far; one that has got up again is none. */
function fallenIn(enc: EncounterState, c: CourseState | null): readonly string[] {
  const up = new Set(enc.enemies.map((e) => String(e.uid)));
  return Object.entries(c?.felled ?? {}).flatMap(([uid, enemy]) => (up.has(uid) ? [] : [enemy]));
}

/** The fight is over, won or lost: its stop is written, and the biggest Work of the run. */
export function fightDug(es: EncSim, c: CourseState | null, r: Json | null): Json | null {
  const at = standsOn(es.run);
  if (at === null) return r;
  const was = dugIn(r), best = Math.max(was.best ?? 0, c?.best ?? 0);
  const felled = fallenIn(es.enc, c);
  const stop: DugStop = {
    ...at,
    ...(was.here === undefined ? {} : { came: was.here.hp }),
    left: Math.max(0, es.run.hp),
    case: es.enc.caseId,
    turns: es.enc.turn,
    ...(felled.length === 0 ? {} : { felled }),
    ...(es.enc.outcome === "victory" ? {} : { stood: es.enc.enemies.map((e) => e.enemy) }),
  };
  return withDug(r, { ...put(was, at, () => stop), ...(best === 0 ? {} : { best }) });
}

// ---- between fights --------------------------------------------------------------------------------------------------

/** A night spent at the forge or on the fire; one spent on neither was slept. */
export function nightDug(r: Json | null, did: "sit" | "burn"): Json | null {
  const dug = dugIn(r);
  return dug.here === undefined ? r : withDug(r, { ...dug, here: { ...dug.here, did } });
}

/** A day starts: the stop she comes from is written, with the keepsakes got there, and how she stands now. */
export function dayDug(run: RunState, r: Json): Json {
  const dug = dugIn(r), at = standsOn(run), here = { hp: run.hp, had: run.relics.join() };
  if (at === null) return withDug(r, { ...dug, here });
  const had = new Set(dug.here?.had.split(","));
  const got = dug.here === undefined ? [] : run.relics.filter((id) => !had.has(id));
  const event = (r as CourseRun).met?.find((m) => m.act === at.act && rowOf(m.stop) === at.row)?.event;
  const then = put(dug, at, (was) => ({
    ...(was ?? {
      ...at,
      ...(dug.here === undefined ? {} : { came: dug.here.hp, left: run.hp }),
      ...(dug.here?.did === undefined ? {} : { did: dug.here.did }),
      ...(event === undefined ? {} : { event }),
    }),
    ...(got.length === 0 ? {} : { got: [...(was?.got ?? []), ...got] }),
  }));
  return withDug(r, { ...then, here });
}

// ---- the last page's reading -----------------------------------------------------------------------------------------

/** What waited in a hall she did not reach: a fight's foes, or the stop's kind alone. */
export type Ahead = Pick<DugStop, "act" | "row" | "kind"> & { readonly foes: readonly string[] };
/** The run's dig: every stop known, in order; the halls ahead of the last; and the biggest Work, null where none was kept. */
export type Dig = { readonly stops: readonly DugStop[]; readonly ahead: readonly Ahead[]; readonly best: number | null };

/** A stop's row from its id on the map ("2b"), from 0. */
const rowOf = (stop: string): number => parseInt(stop, 10) - 1;
/** The rows of an act's map (content/map.ts): its cold open, its middle fight and the night before its boss. */
const OPEN = 0, MIDDLE = 3, NIGHT = 5;

/** Every foe of a case as it is written for the run's setting, its waves' after its first. */
function foesOf(game: Game, run: RunState, id: CaseId | null): readonly string[] {
  const def = id === null ? undefined : game.content.cases[id];
  return def === undefined ? [] : [...def.enemies, ...onDifficulty(def, run.difficulty).waves.flatMap((w) => w.enemies)].map((e) => e.enemy);
}

/** The stops of the act the run stands in, off its map. */
function onMap(game: Game, run: RunState): readonly DugStop[] {
  const map = run.map, last = run.lastEncounter;
  if (map === undefined) return [];
  return map.taken.flatMap((id): DugStop[] => {
    const s = map.stops.find((x) => x.id === id);
    if (s === undefined) return [];
    const kase = s.kind === LAST_STOP ? bossCase(game, run) : caseAt(map, s), at = { act: map.act, row: s.row, kind: s.kind };
    if (kase === null) return [at];
    if (id === map.at && last?.result === "loss") return [{ ...at, case: kase, turns: last.turns, left: 0, stood: foesOf(game, run, kase) }];
    if (id === map.at && !run.closed.includes(kase)) return [{ ...at, case: kase }];
    return [{ ...at, case: kase, felled: foesOf(game, run, kase) }];
  });
}

/** The stops of an act whose map is gone that `kept` has not: the cases won there, each on a row of its kind, and the night before the boss. */
function before(game: Game, run: RunState, act: number, kept: readonly DugStop[]): readonly DugStop[] {
  const won = run.closed.filter((id) => game.content.cases[id]?.act === act && !kept.some((s) => s.case === id));
  if (won.length === 0) return [];
  const free = [1, 2, 4].filter((row) => !kept.some((s) => sameStop(s, { act, row })));
  const fixed = new Map<string, number>([...casesOf(game, "open").map((id) => [id, OPEN] as const), ...casesOf(game, "middle").map((id) => [id, MIDDLE] as const)]);
  const fights = won.flatMap((id): DugStop[] => {
    const tier = caseDef(game.content, id).tier, felled = foesOf(game, run, id);
    if (tier === "boss") return [{ act, row: game.content.map?.rows ?? 6, kind: LAST_STOP, case: id, felled }];
    const row = fixed.get(id) ?? free.shift();
    return row === undefined ? [] : [{ act, row, kind: tier === "elite" ? "vein" : "hollow", case: id, felled }];
  });
  return [...fights, { act, row: NIGHT, kind: "bunk" }];
}

function casesOf(game: Game, kind: string): readonly CaseId[] {
  const does = game.content.map?.kinds[kind]?.does;
  return does?.does === "fight" ? (does.cases ?? []) : [];
}

/** The halls below the last stop: by the map's way on where the run stands in the act, by the act's own foes where it had no map yet. */
function aheadOf(game: Game, run: RunState, last: DugStop | undefined): readonly Ahead[] {
  const out: Ahead[] = [], map = run.map;
  if (map !== undefined) {
    let at: MapStop | undefined = map.stops.find((s) => s.id === map.at);
    while (at !== undefined && at.to.length > 0) {
      const next: string = at.to[at.to.length >> 1]!;
      at = map.stops.find((s) => s.id === next);
      if (at !== undefined) out.push({ act: map.act, row: at.row, kind: at.kind, foes: foesOf(game, run, at.kind === LAST_STOP ? bossCase(game, run) : caseAt(map, at)) });
    }
  }
  const from = map?.act ?? last?.act ?? 0;
  for (const def of game.content.acts) {
    if (def.act <= from) continue;
    const plain = Object.values(game.content.cases).filter((c) => c.act === def.act && c.tier !== "boss");
    const start = (run.seed as number) + def.act;
    const rows = game.content.map?.rows ?? 6;
    for (let row = 0; row < rows; row++) out.push(row === NIGHT ? { act: def.act, row, kind: "bunk", foes: [] } : { act: def.act, row, kind: "hollow", foes: foesOf(game, run, plain[(start + row * 3) % plain.length]?.id ?? null) });
    out.push({ act: def.act, row: rows, kind: LAST_STOP, foes: foesOf(game, run, dealtAct(def, run).boss.fallback) });
  }
  // A boss's hall shows its boss first.
  return out.map((x) => (x.kind === LAST_STOP ? { ...x, foes: [...x.foes].sort((a, b) => Number(isBoss(game, b)) - Number(isBoss(game, a))) } : x));
}
const isBoss = (game: Game, id: string): boolean => enemyDef(game.content, id as never).role === "boss";

/** Every stop of the run that is known, in order. */
function wayOf(game: Game, run: RunState): readonly DugStop[] {
  const r = (run.mech?.[COURSE] ?? null) as CourseRun | null, dug = dugIn(r);
  const kept = stopsIn(dug), now = run.map?.act ?? run.act;
  const met = (r?.met ?? []).map((m): DugStop => ({ act: m.act, row: rowOf(m.stop), kind: "bench", event: m.event }));
  const read = [...game.content.acts.filter((a) => a.act < now).flatMap((a) => before(game, run, a.act, [...kept, ...met])), ...met, ...onMap(game, run)];
  const stops: DugStop[] = [...kept];
  for (const s of read) {
    const at = stops.findIndex((x) => sameStop(x, s));
    if (at === -1) stops.push(s);
    else if (!kept.some((x) => sameStop(x, s))) stops[at] = { ...stops[at]!, ...s };
  }
  return stops.sort((a, b) => a.act - b.act || a.row - b.row);
}

/** The run's dig as its last page draws it. */
export function digOf(game: Game, run: RunState): Dig {
  const stops = wayOf(game, run);
  return { stops, ahead: aheadOf(game, run, stops.at(-1)), best: dugIn(run.mech?.[COURSE] ?? null).best ?? null };
}

/**
 * The stops of the act she is in, as its map draws them: what a night she has just spent was spent on is known before the
 * next day writes it, and in a fight (`enc`) who stands there still, and whom she has felled. Regression (played by mouse,
 * 2026-12-24): a map opened in a fight showed all its foes felled from the first turn on.
 */
export function dugHere(game: Game, run: RunState, enc: EncounterState | null = null): readonly DugStop[] {
  const at = standsOn(run), did = dugIn(run.mech?.[COURSE] ?? null).here?.did;
  if (at === null) return [];
  const felled = enc === null ? [] : fallenIn(enc, (enc.mech?.[COURSE] ?? null) as CourseState | null);
  const now = { ...(did === undefined ? {} : { did }), ...(enc === null ? {} : { stood: enc.enemies.map((e) => e.enemy) }), ...(felled.length === 0 ? {} : { felled }) };
  return wayOf(game, run).filter((s) => s.act === at.act).map((s) => (sameStop(s, at) ? { ...s, ...now } : s));
}
