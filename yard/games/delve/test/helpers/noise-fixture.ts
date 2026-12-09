// The noise's fixture game (T4 unit noise): the scaffold's pack with delve's risk module, `noise`, beside a stand-in
// defining module with the course's id whose end-turn payload names the public events it emits, as the X4 fixture's
// cairn stacks what its payload names (packages/sim/test/contract/fixture.ts). So the noise is shown on what it hears,
// with no Work under it. It does not import the pack.
//
// The stand-in's payload is `ev:n` pairs joined by commas, emitted in order: "dug:3,rang:1" is the course's `dug` 3 and
// `rang` 1. `hit:n` strikes every standing foe for n (the fight can be won); "" does nothing. Its state holds `rime` as
// the course's does, so a planted noise that freezes a block writes something the L62 guard reads.

import type { CaseDef, EncSim, EnemyDef, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic, StatusTable } from "../../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES, actionId, caseId, cloneState, createLog, dealHit, emitMech, encSim, enemyId, indexById, legalAction, stepKey, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { noise } from "../../mechanics/noise/index.ts";
import type { NoiseRun, NoiseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import type { DelveTuning, WithMech } from "../../mechanics/x4b.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;
export const DUMMY = enemyId(id("dummy"));
/** The kind every fixture case's noise sends: 20 health, a bite of 5 every turn. */
export const STIRRER = enemyId(id("stirrer"));
export const BITE = 5;

// ---- the stand-in for the course ---------------------------------------------------------------------------------

/** The stand-in's state: rime as the course keeps it, and the Works it has done. */
export type StubCourse = { rime: { n: number; until: number }; works: number };

/** The events a payload names, in order, or null when the text is not one. */
export function eventsOf(payload: string): { readonly ev: string; readonly n: number }[] | null {
  if (payload === "") return [];
  const out: { ev: string; n: number }[] = [];
  for (const part of payload.split(",")) {
    const m = /^([a-z]+):([0-9]{1,4})$/.exec(part);
    if (m === null) return null;
    out.push({ ev: m[1]!, n: Number(m[2]) });
  }
  return out;
}

const MENU = ["", "dug:1", "dug:3", "rang:1", "dug:2,rang:1", "hit:8"];

export const stubCourse: Mechanic = {
  id: COURSE,
  role: "defining",
  secondWay: false,
  writes: [COURSE],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ rime: { n: 0, until: 0 }, works: 0 }) satisfies StubCourse,
  hooks: {
    turnEnd: (es, s, end) => {
      const c = s as unknown as StubCourse;
      c.works += 1;
      for (const { ev, n } of eventsOf(end.payload) ?? []) {
        if (es.enc.outcome !== null) return;
        if (ev !== "hit") {
          emitMech(es, COURSE, ev, n);
          continue;
        }
        for (const e of es.enc.enemies.filter((x) => x.hp > 0)) dealHit(es, { src: "case" }, null, { unit: "enemy", uid: e.uid }, n, false);
      }
    },
  },
  canPlay: () => "the stand-in course lays no card",
  endTurn: {
    none: () => "",
    menu: () => MENU,
    problem: (_es, payload) => (eventsOf(payload) === null ? `"${payload}" is not a list of ev:n pairs` : null),
    name: (payload) => (payload === "" ? "work nothing" : `work ${payload}`),
    cards: () => [],
    search: { seeds: () => MENU },
  },
};

// ---- the game ----------------------------------------------------------------------------------------------------

const base = scaffold.content;

const STIRRER_DEF: EnemyDef = {
  id: STIRRER,
  name: "Stirrer",
  acts: [1],
  role: "regular",
  hp: 20,
  pattern: {
    actions: [{ id: actionId("bite"), name: "Bite", effect: [{ op: "attack", amount: BITE, times: 1 }], how: "fist" }],
    opener: [],
    then: { kind: "cycle", order: [actionId("bite")] },
    swaps: [],
  },
  triggers: [],
};

/** Each case is won by clearing the room (its one step never fills, as X4's fixture's), and its noise sends the stirrer. */
const noisy = (c: CaseDef): WithMech<CaseDef> => ({
  ...c,
  beats: [{ steps: [{ ...c.beats[0].steps[0], key: stepKey("clear"), name: "Clear the room", goals: [{ goal: "symbols", accepts: ["boot"], count: 99 }] }] }],
  mech: { [NOISE]: { sends: STIRRER } },
});

/** The scaffold's statuses and the pack's `rise`. */
export const STATUSES: StatusTable = [...CLASSIC_STATUSES, { id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" }];

/** The fixture with `risk` as its risk module (the noise, or a planted copy). */
export function withRisk(risk: Mechanic, defining: Mechanic = stubCourse): Game {
  return { ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk } } };
}

/** The fixture with the noise's tuning changed. */
export function withNoiseTuning(game: Game, change: Readonly<Record<string, Json>>): Game {
  const tuning = game.content.tuning as DelveTuning;
  const mech = { ...(tuning.mech ?? {}), [NOISE]: { ...(tuning.mech?.[NOISE] ?? {}), ...change } };
  return { ...game, content: { ...game.content, tuning: { ...tuning, mech } as DelveTuning } };
}

export const fixture: Game = {
  ...scaffold,
  content: {
    ...base,
    name: "noise-fixture",
    enemies: { ...base.enemies, ...indexById([STIRRER_DEF]) },
    cases: indexById(Object.values(base.cases).map(noisy)),
  },
  statuses: STATUSES,
  rules: { ...scaffold.rules, mechanics: { defining: stubCourse, risk: noise } },
};

// ---- fights and steps ------------------------------------------------------------------------------------------------

/** A fight of the fixture: the scaffold's case `key` with the scaffold's starter, 60 health, on a seed. */
export function fight(key: string, runSeed = 7, game: Game = fixture): GameState {
  const deck = base.starterDeck.map((card) => ({ card, upgraded: false }));
  return encounterState(game, { caseId: caseId(id(key)), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 60 }, runSeed);
}

/** The state's encounter as a read-only sim (the log off). */
export const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** A copy of `s` changed by `change`. */
export function edit(s: GameState, change: (es: EncSim) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  change(read(c, game));
  return c;
}

/** Ends the turn on `payload`, with the events. */
export function work(s: GameState, payload: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`endTurn:${payload} was rejected`);
  return { state: r.state, events: r.events };
}

export function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** The modules' events, as `by.ev:n`. */
export const mechEvents = (events: readonly EventBlock[]): string[] => flat(events).flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}:${e.n}`] : []));

/** The noise's state in a fight. */
export const noiseOf = (s: GameState, game: Game = fixture): NoiseState => read(s, game).enc.mech![NOISE] as unknown as NoiseState;
/** The noise's state in the run. */
export const noiseRunOf = (s: GameState): NoiseRun => s.run.mech![NOISE] as unknown as NoiseRun;
/** The stand-in course's state, as JSON text with its run state: what L62 compares. */
export const courseJson = (s: GameState): string => JSON.stringify([s.screen.screen === "encounter" ? s.screen.enc.mech?.[COURSE] : null, s.run.mech?.[COURSE] ?? null]);
