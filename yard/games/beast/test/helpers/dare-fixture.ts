// The dare's fixture game (T4 unit dare, round 2): the scaffold's pack with beast's risk module, `dare`, beside a stub
// defining module with the cage's id that keeps this turn's doors as the cage does (types.ts `TurnMark`: a door's mark is
// appended before anyone is caged) and shuts doors in the middle of a turn: its own Slam the Door and A Hundred Days. So
// the dare is shown on the marks it reads, with no Fright, nerve or noise under it. It does not import the pack: its
// cards are `KINDS`' dare cards, Slam the Door, A Hundred Days, Put Up Bars and Duck, and its relics the trophies the dare
// reads (types.ts `DARE_TROPHIES`) under their ids.
//
// The stub cage: a test puts things into it (`herd`, at 0 as the cage keeps them under `atZero: "stays"`); each pushes
// `PUSH`. Its end-turn payload is "press" (the door shuts on everything in the cage if the bars cover the push and takes
// every bar, else the cage bursts: the bars are gone and everything in it is out at half its health) or "hold" (listed
// only when the bars are short: the door is held and shuts). Slam the Door shuts the door now if the bars hold, and does
// nothing on an empty cage or short bars (LN249); A Hundred Days shuts the first thing in the cage in a cell of its own
// and leaves the bars standing. Its state holds the bars, the cage, the marks, the dares counted and the cells, and its
// run state the cells, so a planted dare that takes a bar writes something the L62 guard reads.

import type { CardUid, CaseDef, EncSim, EnemyUid, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic, RelicDef } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, defeatEnemies, emitMech, encSim, indexById, legalAction, legalActions, mechState, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { dare } from "../../mechanics/dare/index.ts";
import { DARE_TUNING } from "../../mechanics/dare/tuning.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { cardDefOf, kindId } from "../../mechanics/cage/cards.ts";
import type { DareNumbers } from "../../mechanics/dare/tuning.ts";
import type { BeastTuning, DareRun, DareState, TrophyKey, TurnMark } from "../../mechanics/types.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;

// ---- the stub cage -------------------------------------------------------------------------------------------------

/** What each thing in the stub cage pushes: two are held by 8 bars, three are not by 10. */
export const PUSH = 4;

/** The stub cage's fight state: the bars, who is in the cage, this turn's marks, the dares told by `dared`, the cells' heads. */
export type StubCage = { bars: number; inCage: number[]; marks: TurnMark[]; dares: number; cells: number[] };
export type StubCageRun = { cells: number[] };

const cageOf = (s: Json): StubCage => s as unknown as StubCage;
const short = (c: StubCage): boolean => c.inCage.length > 0 && c.bars < PUSH * c.inCage.length;

/** A door: its mark first, then the things caged as one batch, so a door that clears the room is in the list as the fight closes (G3). */
function door(es: EncSim, c: StubCage, uids: readonly number[], held: boolean, mid: boolean): void {
  c.marks.push({ kind: "door", heads: uids.length, held, mid });
  c.cells.push(uids.length);
  c.inCage = c.inCage.filter((u) => !uids.includes(u));
  emitMech(es, CAGE, "shut", uids.length);
  defeatEnemies(es, uids as EnemyUid[], "caged");
}

const menu = (es: EncSim): string[] => (short(cageOf(mechState(es, stubCage))) ? ["press", "hold"] : ["press"]);

export const stubCage: Mechanic = {
  id: CAGE,
  role: "defining",
  secondWay: false,
  atZero: "stays",
  writes: [CAGE, "defeated"],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ bars: 0, inCage: [], marks: [], dares: 0, cells: [] }) satisfies StubCage,
  run: {
    init: () => ({ cells: [] }) satisfies StubCageRun,
    close: (_es, s, r) => ({ cells: [...(r as unknown as StubCageRun).cells, ...(s === null ? [] : cageOf(s).cells)] }) satisfies StubCageRun,
  },
  hooks: {
    turnStart: (_es, s) => {
      cageOf(s).marks = [];
    },
    turnEnd: (es, s, end) => {
      const c = cageOf(s);
      const inside = [...c.inCage];
      if (inside.length === 0) return;
      if (end.payload === "hold" || !short(c)) {
        c.bars = 0;
        door(es, c, inside, end.payload === "hold", false);
        return;
      }
      c.marks.push({ kind: "burst", out: inside.length });
      c.bars = 0;
      c.inCage = [];
      for (const e of es.enc.enemies) if (inside.includes(e.uid)) e.hp = Math.ceil(e.maxHp / 2);
      emitMech(es, CAGE, "burst", inside.length);
    },
  },
  cardOp: {
    apply: (es, s, ev, n) => {
      const c = cageOf(s);
      if (ev === "bars") c.bars += n;
      else if (ev === "dared") c.dares += 1;
      else if (ev === "shutNow") {
        if (c.inCage.length === 0 || short(c)) return;
        c.bars = 0;
        door(es, c, [...c.inCage], false, true);
      } else if (ev === "lockOne") {
        const first = c.inCage[0];
        if (first !== undefined) door(es, c, [first], false, true);
      }
    },
    text: (ev, n) => `${ev} ${JSON.stringify(n)}`,
  },
  endTurn: {
    none: () => "press",
    menu,
    problem: (es, payload) => (payload === "press" ? null : payload === "hold" ? (menu(es).includes("hold") ? null : "the bars are not short") : `"${payload}" is not press or hold`),
    name: (payload) => (payload === "hold" ? "End turn: hold the door" : "End turn"),
    cards: () => [],
    search: { seeds: menu },
  },
};

// ---- the game ------------------------------------------------------------------------------------------------------

const base = scaffold.content;

export const LAST_TO_LEAVE = kindId("last_to_leave");
export const BET_I_CAN = kindId("bet_i_can");
export const DOUBLE_DARE = kindId("double_dare");
export const SLAM = kindId("slam");
export const HUNDRED = kindId("hundred_days");
/** Put Up Bars at a better face of this fixture's own, 9 bars, in every deck here: the stub cage knows plain bars, and the pack's better face counts what stands in the cage (2026-12-22). */
export const BIG_BARS = kindId("put_up_bars");
export const DUCK = kindId("duck");
const KINDS_HERE: readonly KindKey[] = ["last_to_leave", "bet_i_can", "double_dare", "slam", "hundred_days", "put_up_bars", "duck"];

/** A card whose better face is its plain one with this many bars. */
const withBars = (c: ReturnType<typeof cardDefOf>, n: number): ReturnType<typeof cardDefOf> => ({ ...c, upgraded: { ...c.base, effect: c.base.effect.map((o) => (o.op === "mech" && o.ev === "bars" ? { ...o, n } : o)) } });

/** The trophies the dare reads (6; A3 r1 synthesis 6), by their ids; no passives, as the pack's. */
const TROPHIES: Readonly<Partial<Record<TrophyKey, string>>> = { stunt_mat: "Stunt Mat", double: "Double or Nothing", prize_budget: "Prize Budget" };
const RELICS: RelicDef[] = Object.entries(TROPHIES).map(([k, name]) => ({ id: trophyId(k as TrophyKey), name: name!, rarity: "common", passives: { triggers: [], statics: [] } }));
export const STUNT_MAT = trophyId("stunt_mat");
export const DOUBLE = trophyId("double");
export const PRIZE_BUDGET = trophyId("prize_budget");

/** Each case is won by clearing the room (it has no step): "first" holds one dummy, "pair" two, "last" three, "five" five. */
const cleared = (c: CaseDef): CaseDef => ({ ...c, beats: [] });
const last = base.cases[caseId(id("last"))]!;
const FIVE: CaseDef = cleared({ ...last, id: caseId(id("five")), name: "Scaffold Five", tier: "normal", enemies: [...last.enemies, last.enemies[0]!, last.enemies[0]!] });
export type CaseKey = "first" | "pair" | "last" | "five";

export const fixture: Game = {
  ...scaffold,
  words: { ...scaffold.words, money: "prize money" },
  content: {
    ...base,
    name: "dare-fixture",
    tuning: { ...base.tuning, spendLimit: 0, mech: { dare: DARE_TUNING } } as unknown as BeastTuning,
    cards: { ...base.cards, ...indexById(KINDS_HERE.map(cardDefOf).map((c) => (c.id === BIG_BARS ? withBars(c, 9) : c)) as never) },
    relics: { ...base.relics, ...indexById(RELICS) },
    cases: { ...indexById(Object.values(base.cases).map(cleared)), ...indexById([FIVE]) },
  },
  rules: { ...scaffold.rules, mechanics: { defining: stubCage, risk: dare } },
};

/** The fixture with `risk` as its risk module (the dare, or a planted copy). */
export function withRisk(risk: Mechanic, game: Game = fixture): Game {
  return { ...game, rules: { ...game.rules, mechanics: { defining: stubCage, risk } } };
}

/** The fixture with the dare's tuning changed. */
export function withDareTuning(game: Game, change: Partial<DareNumbers>): Game {
  const tuning = game.content.tuning as BeastTuning;
  const mech = { ...tuning.mech, dare: { ...DARE_TUNING, ...tuning.mech.dare, ...change } };
  return { ...game, content: { ...game.content, tuning: { ...tuning, mech } as BeastTuning } };
}

// ---- fights and steps ----------------------------------------------------------------------------------------------

/** Two of each dare card but one Double Dare, two Slam the Door, A Hundred Days, three Put Up Bars and four Duck. */
export const DECK = [LAST_TO_LEAVE, LAST_TO_LEAVE, BET_I_CAN, BET_I_CAN, DOUBLE_DARE, SLAM, SLAM, HUNDRED, BIG_BARS, BIG_BARS, BIG_BARS, DUCK, DUCK, DUCK, DUCK];

/** A fight of the fixture at its first turn: the case `key`, the deck, these trophies, 60 health. */
export function fight(key: CaseKey, opts: { readonly relics?: readonly string[]; readonly game?: Game; readonly deck?: readonly string[]; readonly seed?: number } = {}): GameState {
  const game = opts.game ?? fixture;
  const deck = (opts.deck ?? DECK).map((card) => ({ card: card as never, upgraded: card === BIG_BARS }));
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

/** Takes the action `key` ("play:3", "endTurn:press"), with the events. */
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

/** Plays a card of this kind from the hand, with its events. */
export const play = (s: GameState, card: string, game: Game = fixture) => act(s, `play:${inHand(s, card, game)}`, game);

/** Plays a card of each kind from the hand in order, then ends the turn on `payload`; all with their events. */
export function turn(s: GameState, plays: readonly string[], payload: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  let state = s;
  const events: EventBlock[] = [];
  for (const card of plays) {
    const r = play(state, card, game);
    state = r.state;
    events.push(...r.events);
  }
  const r = act(state, `endTurn:${payload}`, game);
  return { state: r.state, events: [...events, ...r.events] };
}

/** The hand set to these cards of the deck, in order, the rest of the cards not used up in the draw pile. */
export function withHand(s: GameState, cards: readonly string[], game: Game = fixture): GameState {
  return edit(s, (es) => {
    const gone = new Set<number>(es.enc.piles.exhausted);
    const all = Object.values(es.run.deck).map((c) => c.uid).filter((u) => !gone.has(u));
    const picked: CardUid[] = [];
    for (const c of cards) {
      const uid = all.find((u) => es.run.deck[u]!.card === c && !picked.includes(u));
      if (uid === undefined) throw new Error(`no ${c} left in the deck`);
      picked.push(uid);
    }
    es.enc.piles.hand = picked.map((uid) => ({ uid, paired: false }));
    es.enc.piles.unseen = all.filter((u) => !picked.includes(u));
    es.enc.piles.discard = [];
  }, game);
}

/** The first `k` loose things run into the stub cage, at 0 as the cage keeps them. */
export function herd(s: GameState, k: number, game: Game = fixture): GameState {
  return edit(s, (es) => {
    const c = es.enc.mech![CAGE] as unknown as StubCage;
    const loose = es.enc.enemies.filter((e) => !c.inCage.includes(e.uid));
    if (loose.length < k) throw new Error(`only ${loose.length} loose things to herd, not ${k}`);
    for (const e of loose.slice(0, k)) {
      c.inCage.push(e.uid);
      e.hp = 0;
    }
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
export const dareIn = (s: GameState, game: Game = fixture): DareState => read(s, game).enc.mech![DARE] as unknown as DareState;
/** The dare's run state. */
export const owedIn = (s: GameState): DareRun => s.run.mech![DARE] as unknown as DareRun;
/** The stub cage's fight state. */
export const cageIn = (s: GameState, game: Game = fixture): StubCage => read(s, game).enc.mech![CAGE] as unknown as StubCage;
/** The stub cage's state as JSON text with its run state: what L62 compares. */
export const cageJson = (s: GameState): string => JSON.stringify([s.screen.screen === "encounter" ? s.screen.enc.mech?.[CAGE] : null, s.run.mech?.[CAGE] ?? null]);

/** The next fight of a run whose fight `won` is won: the case `key` opened from it, with the events of its start. */
export function nextFight(won: GameState, key: CaseKey, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
  const log = createLog(true);
  startEncounter({ game, state: s, log }, { caseId: caseId(id(key)), soured: false, street: null });
  return { state: s, events: log.take() as EventBlock[] };
}
