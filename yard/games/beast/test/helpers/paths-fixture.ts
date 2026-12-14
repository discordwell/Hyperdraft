// The core paths the cage leans on, proved first on core alone (T4 unit paths; synthesis 13.4 and 20.1 item 1): the
// scaffold's pack with a throwaway pair of modules written only against the mechanic contract (core mechanic.ts), in
// the shape of the harness's herd fixture (packages/sim/test/contract/herd.ts). It imports neither the cage nor the pack,
// so a path that fails here fails in core, before any rule of the cage is built on it.
//
// `box`, the defining module. A thing whose health runs out stays on the board at 0 (`atZero: "stays"`). Its card words:
// `scare` takes health from the thing the card is aimed at (core `loseHp`, the card as its source); `slam` shuts every
// thing at 0 in at once, in the middle of the turn, appending its mark before core `defeatEnemies`; `draw` draws cards
// through core and counts them; `loud` only notes that it ran; `prize` makes the aimed thing hesitate (core
// `hesitate`) and notes it, and at the next turn's start the box adds hit-bonus stacks to it for the move it lost. Its
// enemy words: `call` brings a moth in (core `addEnemy`), `tick` counts a move made. Its turn's end is "press" (every
// thing at 0 shut in, with a mark) or "hold" (a price in health through core `loseHp`, which Block does not meet, with
// what the box saw of health and Block before and after).
//
// `bet`, the risk module. Its card word takes a bet, noting how many of the box's marks stand. Its say as a cleared room
// would end (`cleared`) records the box's marks from that place on, as it read them. It counts its turn ends. Each
// module's run close carries what its fight state held into the run, so a test reads both after the fight is over.

import type { CardDef, CaseDef, EncSim, EnemyDef, EnemyUid, Game, Json, Mechanic, Op, Words } from "../../../../packages/core/src/index.ts";
import {
  actionId,
  addEnemy,
  arrivalOrigin,
  cardId,
  caseId,
  changeStacks,
  defeatEnemies,
  drawCards,
  enemyId,
  hesitate,
  hitBonusStatus,
  indexById,
  loseHp,
  statusTableOf,
} from "../../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;

export const BOX = "box";
export const BET = "bet";

/** The health a held door costs (a number of this fixture's own). */
export const HOLD_PRICE = 3;
/** The hit-bonus stacks a prize adds at the next turn's start, for the move it took (a number of this fixture's own). */
export const PRIZE_STACKS = 3;

/** A door's mark, appended before anyone is caged: how many it shut in, and whether it shut in the middle of a turn. */
export type BoxMark = { readonly heads: number; readonly mid: boolean };
/** One card word the box heard, in order: the word, its number, the card and the thing it was aimed at. */
export type BoxHeard = { readonly ev: string; readonly n: number; readonly card: number; readonly target: number | null };
/** What a held door saw: the player's health and Block before and after its price. */
export type BoxHeld = { readonly hpBefore: number; readonly hpAfter: number; readonly blockBefore: number; readonly blockAfter: number };
export type BoxState = {
  marks: BoxMark[];
  heard: BoxHeard[];
  drawn: number;
  held: BoxHeld[];
  /** Things a prize made hesitate this turn, owed their stacks at the next turn's start. */
  lost: number[];
  /** Moves a thing made (its `tick`): a hesitating thing's whole move is skipped, this with it. */
  ticks: number;
  arrived: number[];
  turnStarts: number;
  turnEnds: number;
};
export type BoxRun = { readonly closes: number; readonly last: BoxState | null };

/** What the bet's say read of the box's marks, from the place its bet was taken, and what it heard of a turn end. */
export type BetSaid = { readonly marks: readonly BoxMark[]; readonly heard: number };
export type BetState = { from: number | null; said: BetSaid[]; turnEnds: number };
/** The bet's run state: how many closes ran, and what the last close was given (the say's records among it). */
export type BetRun = { readonly closes: number; readonly last: BetState | null };

const boxOf = (s: Json): BoxState => s as unknown as BoxState;
const betOf = (s: Json): BetState => s as unknown as BetState;
const atZero = (es: EncSim): EnemyUid[] => es.enc.enemies.filter((e) => e.hp <= 0).map((e) => e.uid);
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * Every thing at 0 shut in as one batch, its mark appended first; nothing shut, no mark. `late` appends the mark after
 * the cage instead: the planted order path 2 shows a say cannot read, as the say runs inside `defeatEnemies`.
 */
function shut(es: EncSim, b: BoxState, mid: boolean, late = false): void {
  const caught = atZero(es);
  if (caught.length === 0) return;
  if (!late) b.marks.push({ heads: caught.length, mid });
  defeatEnemies(es, caught, "caged");
  if (late) b.marks.push({ heads: caught.length, mid });
}

export const MOTH = enemyId(id("moth"));
export const CALLER = enemyId(id("caller"));

export const box: Mechanic = {
  id: BOX,
  role: "defining",
  secondWay: false,
  writes: [BOX, "enemies", "statuses", "intents", "defeated", "hand", "arrivals"],
  tuning: {},
  rules: [
    { id: "zero", text: "A thing whose health runs out stays where it is until a door shuts on it." },
    { id: "door", text: "As your turn ends you press or hold the door." },
  ],
  check: () => [],
  atZero: "stays",
  init: () => ({ marks: [], heard: [], drawn: 0, held: [], lost: [], ticks: 0, arrived: [], turnStarts: 0, turnEnds: 0 }) satisfies BoxState,
  run: {
    init: () => ({ closes: 0, last: null }) satisfies BoxRun,
    close: (_es, s, r) => ({ closes: (r === null ? 0 : (r as unknown as BoxRun).closes) + 1, last: s === null ? null : copy(boxOf(s)) }) as unknown as Json,
  },
  hooks: {
    turnStart: (es, s) => {
      const b = boxOf(s);
      b.turnStarts += 1;
      const bonus = hitBonusStatus(statusTableOf(es.game));
      for (const uid of b.lost) if (es.enc.enemies.some((e) => e.uid === uid)) changeStacks(es, { unit: "enemy", uid: uid as EnemyUid }, bonus, PRIZE_STACKS);
      b.lost = [];
    },
    turnEnd: (es, s, end) => {
      const b = boxOf(s);
      b.turnEnds += 1;
      if (end.payload === "press") return shut(es, b, false);
      const hpBefore = es.run.hp;
      const blockBefore = es.enc.player.block;
      loseHp(es, { unit: "player" }, HOLD_PRICE);
      b.held.push({ hpBefore, hpAfter: es.run.hp, blockBefore, blockAfter: es.enc.player.block });
    },
  },
  cardOp: {
    apply: (es, s, ev, n, at) => {
      const b = boxOf(s);
      b.heard.push({ ev, n, card: at.card, target: at.target });
      if (ev === "scare" && at.target !== null) loseHp(es, { unit: "enemy", uid: at.target }, n, { src: "card", card: at.card, attack: false });
      else if (ev === "slam") shut(es, b, true);
      else if (ev === "draw") b.drawn += drawCards(es, n);
      else if (ev === "prize" && at.target !== null && hesitate(es, at.target)) b.lost.push(at.target);
    },
    text: (ev, _n, said) => (ev === "scare" ? `scare it by ${said((k) => String(k))}` : ev === "draw" ? `draw ${said((k) => (k === 1 ? "card" : "cards"))}` : ev),
  },
  enemyOp: {
    apply: (es, s, ev, n) => {
      const b = boxOf(s);
      if (ev === "tick") b.ticks += n;
      if (ev === "call") for (let i = 0; i < n; i++) b.arrived.push(addEnemy(es, MOTH, { origin: arrivalOrigin(es, MOTH), cast: null, ownStep: null, from: null }));
    },
    text: (ev) => (ev === "call" ? "calls a moth in" : "flutters"),
  },
  endTurn: {
    none: () => "press",
    menu: () => ["press", "hold"],
    problem: (_es, p) => (p === "press" || p === "hold" ? null : `the box takes "press" or "hold", not "${p}"`),
    name: (p) => (p === "hold" ? "Hold the door" : "Press the door"),
    cards: () => [],
    read: (typed) => (/^hold/i.test(typed.trim()) ? "hold" : /^press/i.test(typed.trim()) ? "press" : null),
    search: { seeds: () => ["press", "hold"] },
  },
};

export const bet: Mechanic = {
  id: BET,
  role: "risk",
  secondWay: false,
  writes: [BET],
  tuning: {},
  rules: [{ id: "bet", text: "A bet is judged by the first door after it." }],
  check: () => [],
  init: () => ({ from: null, said: [], turnEnds: 0 }) satisfies BetState,
  run: {
    init: () => ({ closes: 0, last: null }) satisfies BetRun,
    close: (_es, s, r) => ({ closes: (r === null ? 0 : (r as unknown as BetRun).closes) + 1, last: s === null ? null : copy(betOf(s)) }) as unknown as Json,
  },
  hooks: {
    turnEnd: (_es, s) => void (betOf(s).turnEnds += 1),
  },
  cardOp: {
    // It reads the box's marks and writes only its own state.
    apply: (es, s) => void (betOf(s).from = marksOf(es).length),
    text: () => "take a bet",
  },
  cleared: {
    most: 1,
    say: (es, s, heard) => {
      const b = betOf(s);
      b.said.push({ marks: copy(marksOf(es).slice(b.from ?? 0)), heard: heard.length });
    },
  },
};

/** The box's marks as the bet reads them: from the fight's state, never written. */
function marksOf(es: EncSim): readonly BoxMark[] {
  const s = es.enc.mech?.[BOX] as unknown as BoxState | undefined;
  return s?.marks ?? [];
}

// ---- the pack ------------------------------------------------------------------------------------------------------

const chosen = { sel: "chosen" } as const;
const word = (m: string, ev: string, n: number, aimed = false): Op => ({ op: "mech", id: m, ev, n, ...(aimed ? { target: chosen } : {}) });
const card = (key: string, name: string, effect: readonly Op[]): CardDef => {
  const face = { cost: 0, keywords: [], effect } as never;
  return { id: cardId(id(key)), name, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face } as CardDef;
};

export const SCARE = id("scare");
export const SLAM = id("slam");
export const BET_CARD = id("bet");
export const READ = id("read");
export const PRIZE = id("prize");
/** The scaffold's own Block card (1 energy, 5 Block). */
export const GUARD = id("guard");

/** A thing's health in this fixture's fights; Scare takes all of it. */
export const MOTH_HP = 10;
/** A moth's hit. */
export const MOTH_HIT = 4;

const CARDS: readonly CardDef[] = [
  card("scare", "Scare", [word(BOX, "scare", MOTH_HP, true)]),
  card("slam", "Slam", [word(BOX, "slam", 0)]),
  card("bet", "Bet", [word(BET, "bet", 1)]),
  // Path 5: the box's draw, core's put-back (a hand choice), then a trailing box word.
  card("read", "Read", [word(BOX, "draw", 2), { op: "topdeck", n: 1 }, word(BOX, "loud", 1)]),
  card("prize", "Prize", [word(BOX, "prize", 0, true)]),
];

const pattern = (moves: readonly { readonly key: string; readonly name: string; readonly effect: readonly Op[] }[]): EnemyDef["pattern"] => ({
  actions: moves.map((m) => ({ id: actionId(m.key), name: m.name, effect: [...m.effect], how: "fist" })) as never,
  opener: [],
  then: { kind: "cycle", order: moves.map((m) => actionId(m.key)) as never },
  swaps: [],
});

/** A moth: one move, a hit and a box word in it, so a hesitation that skips the move skips both. */
const MOTH_DEF: EnemyDef = {
  id: MOTH,
  name: "Moth",
  acts: [1],
  role: "regular",
  hp: MOTH_HP,
  pattern: pattern([{ key: "flutter", name: "Flutter", effect: [{ op: "attack", amount: MOTH_HIT, times: 1 }, word(BOX, "tick", 1)] }]),
  triggers: [],
};

/** A caller: its one move brings a moth in through the box. */
const CALLER_DEF: EnemyDef = {
  id: CALLER,
  name: "Caller",
  acts: [1],
  role: "regular",
  hp: 30,
  pattern: pattern([{ key: "call", name: "Call", effect: [word(BOX, "call", 1)] }]),
  triggers: [],
};

const base = scaffold.content;
const first = base.cases[caseId(id("first"))]!;
/** A plain fight with these things and no step: it is won by clearing the room (secondWay false). */
const room = (key: string, things: readonly string[]): CaseDef => ({
  ...first,
  id: caseId(id(key)),
  name: `Fixture ${key}`,
  tier: "normal",
  enemies: things.map((t) => ({ enemy: t as never, cast: null, ownStep: null })),
  waves: [],
  beats: [],
});

/** Two moths (path 1), one moth (paths 2, 4, 5, 6), one caller (path 3). */
export const TWO = room("two", [MOTH, MOTH]);
export const ONE = room("one", [MOTH]);
export const CALLS = room("calls", [CALLER]);

const words: Partial<Words> = { ...scaffold.words, caged: "is shut in" };

/** The fixture game: the scaffold's pack, the box's cards, things and rooms, energy to spare, and the two modules. */
export const pathsGame: Game = {
  ...scaffold,
  words,
  content: {
    ...base,
    name: "paths-fixture",
    economy: { ...base.economy, energy: 10 },
    tuning: { ...base.tuning, spendLimit: 0, playedStaysOut: true },
    cards: { ...base.cards, ...indexById(CARDS as never) },
    enemies: { ...base.enemies, ...indexById([MOTH_DEF, CALLER_DEF]) },
    cases: { ...indexById(Object.values(base.cases).map((c) => ({ ...c, beats: [] }))), ...indexById([TWO, ONE, CALLS]) },
  },
  rules: { ...scaffold.rules, mechanics: { defining: box, risk: bet } },
};

/** The box with its door's mark appended after the cage, in the middle of a turn: a plant. */
export const lateBox: Mechanic = {
  ...box,
  cardOp: {
    ...box.cardOp!,
    apply: (es, s, ev, n, at) => (ev === "slam" ? shut(es, boxOf(s), true, true) : box.cardOp!.apply(es, s, ev, n, at)),
  },
};

/** The fixture game with the late-marking box. */
export const lateGame: Game = { ...pathsGame, rules: { ...pathsGame.rules, mechanics: { defining: lateBox, risk: bet } } };
