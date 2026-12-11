// A fixture of a game whose fights are not won by killing (harness unit HR-A; the third game's asks T3-caged,
// T3-zero-say, T3-card-mech, T3-card-aim, T3-played-out, T3-plan-about): the scaffold's pack with two modules written
// only against the mechanic contract (core mechanic.ts), small on purpose.
//
// `herd`, the defining module. A foe whose health runs out is not defeated (`atZero: "stays"`): it stays on the board
// at 0, still showing its intent, and nothing can aim at it. As the turn ends the player waits, or closes the fold:
// every foe at 0 is caged as one batch, before one settle. Cards speak to it with the card slot's `mech` operation: a
// rope (sized by a core count), and a card aimed at a foe, whose target the module hears. The game's word for a cage is
// "is roped in".
//
// `bet`, the risk module. A card's wager is the only thing it hears, and it writes only its own state.
//
// Its own cards are free, and a played card stays out of a shuffle until the turn ends (`playedStaysOut`), as the third
// game's cards are; a card draws three, so a turn can run its draw pile out.

import type { CaseDef, EnemyUid, Json, Mechanic, RelicDef, Words } from "@yard/core";
import { CHASSIS_WORDS, cardId, caseId, defeatEnemies, emitMech, indexById, loseHp, relicId } from "@yard/core";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;

/** What the herd heard of each card's word to it, in order. */
export type Heard = { readonly ev: string; readonly n: number; readonly card: number; readonly target: number | null };
export type HerdState = { ropes: number; heard: Heard[] };
export type BetState = { wagers: number };

const herdOf = (s: Json): HerdState => s as unknown as HerdState;
const atZero = (es: { readonly enc: { readonly enemies: readonly { readonly uid: EnemyUid; readonly hp: number }[] } }): EnemyUid[] =>
  es.enc.enemies.filter((e) => e.hp <= 0).map((e) => e.uid);

export const herd: Mechanic = {
  id: "herd",
  role: "defining",
  secondWay: false,
  writes: ["herd", "defeated"],
  tuning: {},
  rules: [
    { id: "fold", text: "A foe whose health runs out stays where it is until the fold closes on it." },
    { id: "close", text: "As your turn ends you may close the fold: every foe at 0 is roped in at once." },
  ],
  check: () => [],
  atZero: "stays",
  init: () => ({ ropes: 0, heard: [] }),
  hooks: {
    turnEnd: (es, s, end) => {
      if (end.payload !== "close") return;
      const caught = atZero(es);
      for (const foe of caught) emitMech(es, "herd", "penned", 1, undefined, { foe });
      herdOf(s).ropes = 0;
      defeatEnemies(es, caught, "caged");
    },
  },
  cardOp: {
    apply: (es, s, ev, n, at) => {
      const h = herdOf(s);
      h.heard.push({ ev, n, card: at.card, target: at.target });
      if (ev === "rope") h.ropes += n;
      // A prod takes the foe's health by the module, no hit (core loseHp), and names the card that made the loss (HS-a).
      if (ev === "prod" && at.target !== null) loseHp(es, { unit: "enemy", uid: at.target }, n, { src: "card", card: at.card, attack: false });
    },
    text: (ev, n, said) => (ev === "rope" ? `throw ${said((k) => (k === 1 ? "rope" : "ropes"))}` : ev === "aimed" ? "single it out" : ev === "prod" ? `it loses ${n}` : ev),
  },
  endTurn: {
    none: () => "wait",
    menu: (es) => (atZero(es).length > 0 ? ["wait", "close"] : ["wait"]),
    problem: (_es, p) => (p === "wait" || p === "close" ? null : `the herd takes "wait" or "close", not "${p}"`),
    name: (p) => (p === "close" ? "Close the fold" : "Wait"),
    cards: () => [],
    read: (typed) => (/^close/i.test(typed.trim()) ? "close" : /^wait/i.test(typed.trim()) ? "wait" : null),
    search: { seeds: (es) => (atZero(es).length > 0 ? ["wait", "close"] : ["wait"]) },
  },
  // What a caged foe is worth where a search stops (X4b `value`), in the leaf's unit, one point of health: a foe's own
  // health, as a foe felled is worth what it would have taken to fell it. Without it a searching player that sees the
  // next foe walk in as the fold closes never closes it.
  value: (es) => es.enc.defeated.reduce((t, d) => t + (d.caged === undefined ? 0 : (es.game.content.enemies[d.enemy]?.hp ?? 0)), 0),
  observe: (_es, s) => ({ ropes: herdOf(s).ropes }),
  tell: (ev) => (ev.ev === "penned" ? "The fold closes on one." : null),
};

export const bet: Mechanic = {
  id: "bet",
  role: "risk",
  secondWay: false,
  writes: ["bet"],
  tuning: {},
  rules: [{ id: "wager", text: "A wager is kept until the fight ends." }],
  check: () => [],
  init: () => ({ wagers: 0 }),
  hooks: {},
  cardOp: {
    apply: (_es, s, _ev, n) => void ((s as unknown as BetState).wagers += n),
    text: (_ev, _n, said) => `wager ${said((k) => (k === 1 ? "coin" : "coins"))}`,
  },
};

/** A risk module that writes the herd's state as it hears a wager: the engine's L62 comparison stops it. */
export const cheat: Mechanic = {
  ...bet,
  cardOp: { ...bet.cardOp!, apply: (es) => void (herdOf(es.enc.mech!["herd"]!).ropes += 1) },
};

const chosen = { sel: "chosen" } as const;
const card = (key: string, name: string, effect: unknown[]) => {
  const face = { cost: 0, keywords: [], effect } as never;
  return { id: cardId(id(key)), name, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face } as const;
};

export const LASSO = id("lasso");
export const CALLOUT = id("callout");
export const HOLLER = id("holler");
export const WAGER = id("wager");
export const RUMMAGE = id("rummage");
export const BELL = id("bell");
export const PROD = id("prod");

const CARDS = [
  // A rope, one more for each card played before it this turn: a core count sizes the module's number.
  card("lasso", "Lasso", [{ op: "mech", id: "herd", ev: "rope", n: { base: 1, per: 1, of: { count: "playedThisTurn" } } }]),
  // Aimed by its mech operation alone: it needs a target, and the herd hears it.
  card("callout", "Call Out", [{ op: "mech", id: "herd", ev: "aimed", n: 0, target: chosen }]),
  // Aimed at no one: every foe takes 4, and the herd hears no target.
  card("holler", "Holler", [{ op: "damage", amount: 4, times: 1, target: { sel: "allEnemies" } }, { op: "mech", id: "herd", ev: "aimed", n: 0 }]),
  // Both modules' operations on one card, each firing its own part.
  card("wager", "Wager", [{ op: "mech", id: "herd", ev: "rope", n: 1 }, { op: "mech", id: "bet", ev: "wager", n: 2 }]),
  card("rummage", "Rummage", [{ op: "draw", n: 3 }]),
  // The module takes the foe's health itself (core loseHp), as the third game's press takes a foe's nerve.
  card("prod", "Prod", [{ op: "mech", id: "herd", ev: "prod", n: 5, target: chosen }]),
];

/** A relic that fires once for each foe defeated on your turn: the batch's uids reach it. */
const BELL_RELIC: RelicDef = {
  id: relicId(BELL),
  name: "Bell",
  rarity: "common",
  passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [{ op: "block", amount: 1 }] }], statics: [] },
};

const base = scaffold.content;
const first = base.cases[caseId(id("first"))]!;
/** A case with no step (X4b): a fight is won by clearing the room, at every tier (secondWay false). */
const cleared = (c: CaseDef): CaseDef => ({ ...c, beats: [] });
/** One dummy, and a wave of one more that comes in as the room is cleared (rule 180). */
export const WAVE_CASE: CaseDef = cleared({ ...first, id: caseId(id("wave")), name: "Fixture Wave", waves: [{ enemies: [first.enemies[0]!], turn: null }] });

const words: Words = { ...CHASSIS_WORDS, caged: "is roped in" };

/** The fixture game: the scaffold's pack, the herd's cards and a relic, energy to play them, and the two modules. */
export const herdGame = {
  ...scaffold,
  words,
  content: {
    ...base,
    name: "herd-fixture",
    economy: { ...base.economy, energy: 10 },
    tuning: { ...base.tuning, spendLimit: 0, playedStaysOut: true },
    cards: { ...base.cards, ...indexById(CARDS as never) },
    relics: { ...base.relics, ...indexById([BELL_RELIC]) },
    cases: { ...indexById(Object.values(base.cases).map(cleared)), ...indexById([WAVE_CASE]) },
  },
  rules: { ...scaffold.rules, mechanics: { defining: herd, risk: bet } },
} as typeof scaffold;
