// The dare's fixture game (T4 unit dare): the scaffold's pack with beast's risk module, `dare`, beside a stand-in
// defining module with the pen's id whose end-turn payload names what it emits, as the X4 fixture's cairn stacks what
// its payload names (packages/sim/test/contract/fixture.ts). So the dare is shown on what it hears, with no press
// under it. It does not import the pack: its cards are `KINDS`' dare cards and Duck, and its relics the dare's three
// trophies under their ids.
//
// The stand-in's payload is "hold", or "shut:n": the door shuts on n things (those behind the door first, then the
// board's first), caged as one batch, its `shut` event's number the head count, as the pen's press emits it. Its state
// holds bars, the things behind its door and the cells it shut, and its run state the cells, so a planted dare that
// takes a bar writes something the L62 guard reads.

import type { CardUid, CaseDef, EncSim, EnemyUid, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic, RelicDef } from "../../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, caseId, cloneState, createLog, defeatEnemies, emitMech, encSim, indexById, legalAction, legalActions, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { dare } from "../../mechanics/dare/index.ts";
import type { DareFight } from "../../mechanics/dare/index.ts";
import { DARE_TUNING } from "../../mechanics/dare/tuning.ts";
import type { KindKey } from "../../mechanics/pen/cards.ts";
import { cardDefOf, kindId } from "../../mechanics/pen/cards.ts";
import type { BeastTuning, DareRun, DareTuning, TrophyKey } from "../../mechanics/types.ts";
import { DARE, PEN } from "../../mechanics/types.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;

// ---- the stand-in for the pen --------------------------------------------------------------------------------------

/** The stand-in's state: the pen's bars, the things behind its door (its public `inside`), the cells it shut. */
export type StubPen = { bars: number; inside: number[]; cells: number };
export type StubPenRun = { cells: number };

/** The head count a payload shuts the door on, 0 for "hold", or null when the text is not one. */
export function shutOf(payload: string): number | null {
  if (payload === "hold") return 0;
  const m = /^shut:([1-9])$/.exec(payload);
  return m === null ? null : Number(m[1]);
}

const MENU = ["hold", "shut:1", "shut:2", "shut:3"];
const penOf = (s: Json): StubPen => s as unknown as StubPen;

export const stubPen: Mechanic = {
  id: PEN,
  role: "defining",
  secondWay: false,
  writes: [PEN, "defeated"],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ bars: 0, inside: [], cells: 0 }) satisfies StubPen,
  run: {
    init: () => ({ cells: 0 }) satisfies StubPenRun,
    close: (_es, s, r) => ({ cells: (r as unknown as StubPenRun).cells + (s === null ? 0 : penOf(s).cells) }) satisfies StubPenRun,
  },
  hooks: {
    turnEnd: (es, s, end) => {
      const n = shutOf(end.payload) ?? 0;
      if (n === 0) return;
      const p = penOf(s);
      const order = [...p.inside, ...es.enc.enemies.map((e) => e.uid as number).filter((u) => !p.inside.includes(u))];
      const cell = order.filter((u) => es.enc.enemies.some((e) => e.uid === u)).slice(0, n);
      if (cell.length === 0) return;
      emitMech(es, PEN, "shut", cell.length);
      p.inside = p.inside.filter((u) => !cell.includes(u));
      p.bars = 0;
      p.cells += 1;
      defeatEnemies(es, cell as EnemyUid[], "caged");
    },
  },
  cardOp: {
    apply: (_es, s, ev, n) => {
      if (ev === "bars") penOf(s).bars += n;
    },
    text: (ev, n) => (ev === "bars" ? `put up ${String(n)} bars` : ev === "loud" ? `Loud ${String(n)}` : ev),
  },
  endTurn: {
    none: () => "hold",
    menu: () => MENU,
    problem: (_es, payload) => (shutOf(payload) === null ? `"${payload}" is not "hold" or "shut:n"` : null),
    name: (payload) => (payload === "hold" ? "hold the door" : `shut the door on ${payload.slice(5)}`),
    cards: () => [],
    search: { seeds: () => MENU },
  },
};

// ---- the game ------------------------------------------------------------------------------------------------------

const base = scaffold.content;

export const BET_I_CAN = kindId("bet_i_can");
export const LAST_TO_LEAVE = kindId("last_to_leave");
export const DUCK = kindId("duck");
const KINDS_HERE: readonly KindKey[] = ["bet_i_can", "last_to_leave", "duck"];

/** The dare's three trophies (5), by the ids the dare reads; no passives, as the pack's. */
const TROPHIES: Readonly<Partial<Record<TrophyKey, string>>> = { stunt_mat: "Stunt Mat", double: "Double or Nothing", pleaser: "Crowd Pleaser" };
const RELICS: RelicDef[] = Object.entries(TROPHIES).map(([k, name]) => ({ id: trophyId(k as TrophyKey), name: name!, rarity: "common", passives: { triggers: [], statics: [] } }));
export const STUNT_MAT = trophyId("stunt_mat");
export const DOUBLE = trophyId("double");
export const PLEASER_RELIC = trophyId("pleaser");

/** Each case is won by clearing the room (it has no step): "first" holds one dummy, "pair" two, "last" three. */
const cleared = (c: CaseDef): CaseDef => ({ ...c, beats: [] });

export const fixture: Game = {
  ...scaffold,
  words: { ...CHASSIS_WORDS, caged: "is shut in", beat: "cage" },
  content: {
    ...base,
    name: "dare-fixture",
    tuning: { ...base.tuning, spendLimit: 0, mech: { dare: DARE_TUNING } } as unknown as BeastTuning,
    cards: { ...base.cards, ...indexById(KINDS_HERE.map(cardDefOf) as never) },
    relics: { ...base.relics, ...indexById(RELICS) },
    cases: indexById(Object.values(base.cases).map(cleared)),
  },
  rules: { ...scaffold.rules, mechanics: { defining: stubPen, risk: dare } },
};

/** The fixture with `risk` as its risk module (the dare, or a planted copy). */
export function withRisk(risk: Mechanic, game: Game = fixture): Game {
  return { ...game, rules: { ...game.rules, mechanics: { defining: stubPen, risk } } };
}

/** The fixture with the dare's tuning changed. */
export function withDareTuning(game: Game, change: Partial<DareTuning>): Game {
  const tuning = game.content.tuning as BeastTuning;
  const mech = { ...tuning.mech, dare: { ...DARE_TUNING, ...tuning.mech.dare, ...change } };
  return { ...game, content: { ...game.content, tuning: { ...tuning, mech } as BeastTuning } };
}

// ---- fights and steps ----------------------------------------------------------------------------------------------

/** Two I Bet I Can, two Last to Leave and six Duck: every turn's hand can hold both dare cards. */
export const DECK = [BET_I_CAN, BET_I_CAN, LAST_TO_LEAVE, LAST_TO_LEAVE, DUCK, DUCK, DUCK, DUCK, DUCK, DUCK];

/** A fight of the fixture at its first turn: the scaffold's case `key`, the deck, these trophies, 60 health. */
export function fight(key: "first" | "pair" | "last", opts: { readonly relics?: readonly string[]; readonly game?: Game; readonly seed?: number } = {}): GameState {
  const game = opts.game ?? fixture;
  const deck = DECK.map((card) => ({ card, upgraded: false }));
  return encounterState(game, { caseId: caseId(id(key)), difficulty: "regular", soured: false, deck, relics: (opts.relics ?? []) as never, flags: [], hp: 60 }, opts.seed ?? 7);
}

/** The state's encounter as a sim (the log off). */
export const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** A copy of `s` changed by `change`. */
export function edit(s: GameState, change: (es: EncSim) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  change(read(c, game));
  return c;
}

/** Takes the action `key` ("play:3", "endTurn:shut:2"), with the events. */
export function act(s: GameState, key: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal: ${legalActions(game, s).map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  return { state: r.state, events: r.events };
}

/** The uid of a card of this kind in the hand. */
export function inHand(s: GameState, card: string, game: Game = fixture): CardUid {
  const uid = read(s, game).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === card)?.uid;
  if (uid === undefined) throw new Error(`no ${card} in the hand`);
  return uid;
}

/** Plays a card of this kind from the hand, then ends the turn on `payload`; both with their events. */
export function turn(s: GameState, plays: readonly string[], payload: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  let state = s;
  const events: EventBlock[] = [];
  for (const card of plays) {
    const r = act(state, `play:${inHand(state, card, game)}`, game);
    state = r.state;
    events.push(...r.events);
  }
  const r = act(state, `endTurn:${payload}`, game);
  return { state: r.state, events: [...events, ...r.events] };
}

/** The hand set to these cards of the deck, in order, the rest in the draw pile. */
export function withHand(s: GameState, cards: readonly string[], game: Game = fixture): GameState {
  return edit(s, (es) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const picked: CardUid[] = [];
    for (const c of cards) picked.push(all.find((u) => es.run.deck[u]!.card === c && !picked.includes(u))!);
    es.enc.piles.hand = picked.map((uid) => ({ uid, paired: false }));
    es.enc.piles.unseen = all.filter((u) => !picked.includes(u));
    es.enc.piles.discard = [];
  }, game);
}

export function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** The modules' events, as `by.ev:n`. */
export const mechEvents = (events: readonly LogEntry[]): string[] => flat(events).flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}:${e.n}`] : []));

/** The events inside each block of `kind`, by the block's label ("Turn 2", "End of turn 1"). */
export function byBlock(entries: readonly LogEntry[], kind: string, out: Record<string, GameEvent[]> = {}): Record<string, GameEvent[]> {
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === kind) (out[x.label] ??= []).push(...flat(x.children));
    else byBlock(x.children, kind, out);
  }
  return out;
}

/** The dare's fight state. */
export const dareIn = (s: GameState, game: Game = fixture): DareFight => read(s, game).enc.mech![DARE] as unknown as DareFight;
/** The dare's run state. */
export const owedIn = (s: GameState): DareRun => s.run.mech![DARE] as unknown as DareRun;
/** The stand-in pen's state, as JSON text with its run state: what L62 compares. */
export const penJson = (s: GameState): string => JSON.stringify([s.screen.screen === "encounter" ? s.screen.enc.mech?.[PEN] : null, s.run.mech?.[PEN] ?? null]);

/** The next fight of a run whose fight `won` is won: the case `key` opened from it, with the events of its start. */
export function nextFight(won: GameState, key: "first" | "pair" | "last", game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
  const log = createLog(true);
  startEncounter({ game, state: s, log }, { caseId: caseId(id(key)), soured: false, street: null });
  return { state: s, events: log.take() as EventBlock[] };
}
