// The ash's fixture game (T4 unit ash): the scaffold's chassis with last-train's risk module, `ash`, beside a stub
// defining module with the train's id, as the X4 fixture's cairn stands beside its echo. The stub keeps a Heat of its
// own that its turn start and its whistle move, so the engine's L62 comparison has the train's state to guard. At the
// whistle it does the train's part toward the ash: it burns each Cinder held and says so ("burned" each, then "held"),
// then emits what its payload names: "hb:3" (a highball that ran 3 cars), "throw:1" (1 Cinder an act threw), "fell"
// (every foe felled, so the whistle wins the fight), joined by commas; "" is the plain end. So the ash is shown on the
// events it hears, with no car, flatcar or Drag under it.
//
// Its content is the scaffold's, the Cinder, and the ash's two fittings as relics with no passives under their ids.
// Each case is won by clearing the room. Daisy has `HP` health, so ten turns of Cinders burning do not end a fight.

import type { CardUid, CaseDef, EncSim, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic, RelicDef, Tuning } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, dealHit, emitMech, encSim, indexById, legalAction, legalActions, startEncounter, step, toExhausted } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { FittingKey } from "../../content/keys.ts";
import { CINDER, fitting } from "../../content/keys.ts";
import { ash } from "../../mechanics/ash/index.ts";
import { ASH_TUNING, ashTuning } from "../../mechanics/ash/tuning.ts";
import { CINDER_DEF } from "../../mechanics/train/cards.ts";
import type { AshState, AshTuning } from "../../mechanics/types.ts";
import { ASH, TRAIN } from "../../mechanics/types.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;

// ---- the stub train -------------------------------------------------------------------------------------------------

/** The stub train's fight state: its Heat, the whistles blown and the highballs run. */
export type StubTrain = { heat: number; whistles: number; highballs: number };

/** What the stub's turn start adds to its Heat, as a Coal Shovel running would. */
export const STUB_HEAT = 2;

/** One part of the stub's payload. */
export type StubPart = { readonly kind: "hb" | "throw"; readonly n: number } | { readonly kind: "fell" };

/** The parts a payload names, or null when the text is not one. */
export function partsOf(payload: string): StubPart[] | null {
  if (payload === "") return [];
  const out: StubPart[] = [];
  for (const p of payload.split(",")) {
    if (p === "fell") {
      out.push({ kind: "fell" });
      continue;
    }
    const m = /^(hb|throw):(0|[1-9][0-9]{0,2})$/.exec(p);
    if (m === null) return null;
    out.push({ kind: m[1] as "hb" | "throw", n: Number(m[2]) });
  }
  return out;
}

const stubOf = (s: Json): StubTrain => s as unknown as StubTrain;

/** What the stub lists and seeds: the plain end, a highball that ran three cars, a Cinder an act threw. */
const MENU = ["", "hb:3", "throw:1"] as const;

export const stubTrain: Mechanic = {
  id: TRAIN,
  role: "defining",
  secondWay: false,
  writes: [TRAIN, "piles", "health"],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ heat: 0, whistles: 0, highballs: 0 }) satisfies StubTrain,
  hooks: {
    turnStart: (_es, s) => {
      stubOf(s).heat += STUB_HEAT;
    },
    // The whistle: the held Cinders burned, then what the payload names, each said as the train says it.
    turnEnd: (es, s, end) => {
      const t = stubOf(s);
      t.whistles += 1;
      const held = ashTuning(es.game).cinders === "burn" ? es.enc.piles.hand.map((h) => h.uid).filter((uid) => es.run.deck[uid]!.card === CINDER) : [];
      for (const card of held) {
        toExhausted(es, card);
        emitMech(es, TRAIN, "burned", 1, undefined, { card });
      }
      if (held.length > 0) emitMech(es, TRAIN, "held", held.length);
      for (const p of partsOf(end.payload) ?? []) {
        if (p.kind === "hb") {
          t.highballs += 1;
          emitMech(es, TRAIN, "highball", p.n);
        } else if (p.kind === "throw") emitMech(es, TRAIN, "throw", p.n);
        else for (const e of [...es.enc.enemies]) dealHit(es, { src: "scene" }, null, { unit: "enemy", uid: e.uid }, 999, false);
      }
    },
  },
  endTurn: {
    none: () => "",
    menu: () => MENU,
    problem: (_es, payload) => (partsOf(payload) === null ? `"${payload}" is not the stub's payload: "hb:N", "throw:N" or "fell", joined by commas` : null),
    name: (payload) => (payload === "" ? "end turn" : `end turn: ${payload}`),
    cards: () => [],
    search: { seeds: () => MENU },
  },
};

// ---- the game -------------------------------------------------------------------------------------------------------

/** Daisy's health in the fixture. */
export const HP = 200;

const base = scaffold.content;

const FITTINGS: readonly (readonly [FittingKey, string])[] = [
  ["spark_arrestor", "Spark Arrestor"],
  ["asbestos_gloves", "Asbestos Gloves"],
];
const RELICS: RelicDef[] = FITTINGS.map(([k, name]) => ({ id: fitting(k), name, rarity: "common", passives: { triggers: [], statics: [] } }));
export const SPARK_ARRESTOR = fitting("spark_arrestor");
export const GLOVES = fitting("asbestos_gloves");

/** Each case is won by clearing the room (it has no step). */
const cleared = (c: CaseDef): CaseDef => ({ ...c, beats: [] });

export const fixture: Game = {
  ...scaffold,
  content: {
    ...base,
    name: "ash-fixture",
    economy: { ...base.economy, maxHp: HP },
    tuning: { ...base.tuning, mech: { ash: ASH_TUNING } } as unknown as Tuning,
    cards: { ...base.cards, ...indexById([CINDER_DEF]) },
    relics: { ...base.relics, ...indexById(RELICS) },
    cases: indexById(Object.values(base.cases).map(cleared)),
  },
  rules: { ...scaffold.rules, mechanics: { defining: stubTrain, risk: ash as unknown as Mechanic } },
};

/** The fixture with `risk` as its risk module (the ash, or a planted copy). */
export function withRisk(risk: Mechanic<AshState> | Mechanic, game: Game = fixture): Game {
  return { ...game, rules: { ...game.rules, mechanics: { defining: stubTrain, risk: risk as unknown as Mechanic } } };
}

/** The fixture with the ash's tuning changed. */
export function withAshTuning(change: Partial<AshTuning>, game: Game = fixture): Game {
  const tuning = game.content.tuning as unknown as { readonly mech: { readonly ash: AshTuning } };
  return { ...game, content: { ...game.content, tuning: { ...tuning, mech: { ...tuning.mech, ash: { ...tuning.mech.ash, ...change } } } as unknown as Tuning } };
}

// ---- fights and steps -----------------------------------------------------------------------------------------------

export type CaseKey = "first" | "second" | "pair";

/** A fight of the fixture at its first turn: the case `key`, the scaffold's starter, these relics, `HP` health. */
export function fight(opts: { readonly key?: CaseKey; readonly relics?: readonly string[]; readonly game?: Game; readonly seed?: number } = {}): GameState {
  const game = opts.game ?? fixture;
  const deck = base.starterDeck.map((card) => ({ card, upgraded: false }));
  return encounterState(game, { caseId: caseId(id(opts.key ?? "first")), difficulty: "regular", soured: false, deck, relics: (opts.relics ?? []) as never, flags: [], hp: HP }, opts.seed ?? 7);
}

/** The state's encounter as a sim (the log off). */
export const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** A copy of `s` changed by `change`. */
export function edit(s: GameState, change: (es: EncSim) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  change(read(c, game));
  return c;
}

/** Takes the action `key` ("play:3", "endTurn:hb:3"), with the events. */
export function act(s: GameState, key: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal: ${legalActions(game, s).map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  return { state: r.state, events: r.events };
}

/** Ends the turn on `payload`, with its events. */
export const whistle = (s: GameState, payload: string, game: Game = fixture) => act(s, `endTurn:${payload}`, game);

/** The next fight of a run whose fight is won: the case `key` opened from it, with the events of its start. */
export function nextFight(won: GameState, key: CaseKey, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
  const log = createLog(true);
  startEncounter({ game, state: s, log }, { caseId: caseId(id(key)), soured: false, street: null });
  return { state: s, events: log.take() as EventBlock[] };
}

// ---- reading a fight ------------------------------------------------------------------------------------------------

/** The Cinders of the fight in a pile ("hand", "draw", "discard", "exhausted"), in its order; "draw" is the window, then the unseen. */
export function cindersIn(s: GameState, pile: "hand" | "draw" | "discard" | "exhausted", game: Game = fixture): CardUid[] {
  const p = read(s, game).enc.piles;
  const uids = pile === "hand" ? p.hand.map((h) => h.uid) : pile === "draw" ? [...p.window, ...p.unseen] : p[pile];
  return uids.filter((uid) => s.run.deck[uid]?.card === CINDER);
}

/** The cards of the hand, as their ids, in order. */
export const handCards = (s: GameState, game: Game = fixture): string[] => read(s, game).enc.piles.hand.map((h) => s.run.deck[h.uid]!.card);

/** The Cinders in the run's deck (the fight's piles and the run's own). */
export const cindersInDeck = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.card === CINDER).length;

export function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** The events inside each block of `kind`, by the block's label ("Turn 2", "End of turn 1"). */
export function byBlock(entries: readonly LogEntry[], kind: string, out: Record<string, GameEvent[]> = {}): Record<string, GameEvent[]> {
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === kind) (out[x.label] ??= []).push(...flat(x.children));
    else byBlock(x.children, kind, out);
  }
  return out;
}

/** The events of the end of turn `n` (core's "endTurn" block), before the foes act. */
export const endOf = (events: readonly LogEntry[], n: number): GameEvent[] => byBlock(events, "endTurn")[`End of turn ${n}`] ?? [];
/** The events of turn `n`'s start (core's "turnStart" block, "Turn n"). */
export const startOf = (events: readonly LogEntry[], n: number): GameEvent[] => byBlock(events, "turnStart")[`Turn ${n}`] ?? [];

/** The ash's fight state. */
export const ashIn = (s: GameState, game: Game = fixture): AshState => read(s, game).enc.mech![ASH] as unknown as AshState;
/** The stub train's fight state. */
export const stubIn = (s: GameState, game: Game = fixture): StubTrain => read(s, game).enc.mech![TRAIN] as unknown as StubTrain;
/** The train's state as JSON text, in the fight and in the run: what L62 compares. */
export const trainJson = (s: GameState): string => JSON.stringify([s.screen.screen === "encounter" ? (s.screen.enc.mech?.[TRAIN] ?? null) : null, s.run.mech?.[TRAIN] ?? null]);
