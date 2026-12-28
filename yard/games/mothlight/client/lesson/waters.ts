// The first lesson: three small waters before a player's first fight, each one position of a real fight that asks for one
// move, with eight words at most over it (as in the battleship's lesson, 2026-12-23). The shell leads through them
// (packages/shell/src/lesson) and the run waits under them; page.tsx brings them and the dark between them.
//
// A run has its chart before its first fight, and none of these has one: that is how a water is told from a fight of the
// run (`at`), over which the shell would lay the lesson by itself once its foes had come in.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, createLog, encounterKey, newRun, rngKeys, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { Lesson } from "../../../../packages/shell/src/lesson/play.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { END } from "../../../../packages/shell/src/lesson/lead.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { WICK_TUNING, flameOf } from "../../mechanics/wick.ts";
import type { MothObs, Shape } from "../engine.tsx";

/** What the lesson reads of a water. */
export type Water = { readonly turn: number; /** Its foe is down. */ readonly won: boolean; /** The lantern stayed lit past that. */ readonly lit: boolean; readonly flame: number; readonly hand: number; /** The fight itself, where a water begins. */ readonly fight?: GameState };

/** Pip's turn, with the three energy a turn has, these of the ten starting cards laid out in this order, and one of a room's foes. */
function water(room: string, foe: number, health: number, ...hand: readonly string[]): Water {
  const id = caseId(`moth_1_${room}`), state = newRun(game, { seed: seed(1), difficulty: "regular" }), ten = Object.values(state.run.deck);
  const cards = hand.map((key) => ten.splice(ten.findIndex((c) => c.card === cardKey(key)), 1)[0]!);
  state.run.deck = Object.fromEntries(cards.map((c) => [c.uid, c]));
  Object.assign(state.run, { forced: { [rngKeys.shuffle(encounterKey(id, null), 1)]: { forced: "order", uids: cards.map((c) => c.uid) } } });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("the lesson has no fight");
  const { enc } = state.screen;
  enc.enemies = [Object.assign(enc.enemies[foe]!, { hp: health, maxHp: Math.max(health, enc.enemies[foe]!.maxHp) })];
  return { turn: enc.turn, won: false, lit: false, flame: 0, hand: hand.length, fight: state };
}

const byFinger = (): boolean => globalThis.document?.querySelector?.('[data-region="app"][data-form="phone"]') != null;

/** What a water asks, and what it says from the first wrong move on, until it is done. */
function asks(first: () => string, then: string): Pick<Step<Water>, "asks" | "wrong"> {
  let missed = false;
  return { asks: () => (missed ? then : first()), wrong: () => ((missed = true), then) };
}

const steps = (): readonly Step<Water>[] => [
  {
    over: "",
    // Done right it ends with 1 energy left, so Pip stands there with his lantern lit.
    state: water("nets", 0, 15, "wake", "beam"),
    ...asks(() => (byFinger() ? "Tap a card, then the fish. Order matters." : "Drag both cards onto the fish. Order matters."), "Afterglow hits harder after another card."),
    moves: /^play:/,
    given: (now) => now.won || now.hand === 0,
    then: [],
    good: (now) => now.won,
    answer: "The card before it made Afterglow stronger.",
  },
  {
    over: "",
    // A foe that only strikes, now and in the turn after.
    state: water("pier", 0, 40, "beam", "fold", "fold"),
    ...asks(() => "End your turn with exactly 1 energy.", "Play two cards, then end your turn."),
    moves: /^(play:|end$)/,
    // The end of the turn is all it asks for.
    given: () => false,
    then: [],
    good: (now) => now.flame > 0,
    answer: `You gained ${WICK_TUNING.spark} Flame: every hit does ${WICK_TUNING.spark} more.`,
  },
  {
    over: "",
    state: water("buoys", 2, 6, "beam", "fold"),
    ...asks(() => "Fell the fish with exactly 1 energy left.", "Play Cocoon first, then fell the fish."),
    moves: /^play:/,
    given: (now) => now.won || now.hand === 0,
    then: [],
    good: (now) => now.won && now.lit,
    // Two strangers looked for this light in their run's first fight (2026-12-23).
    answer: "In a run, your lantern then stays lit.",
  },
];

export const lesson: Lesson<Shape, Water> = {
  steps,
  run: ({ fight }) => fight!,
  at: ({ run, screen, lantern }: MothObs) => {
    if (run.map !== undefined) return null;
    if (screen.view === "encounter") return { turn: screen.turn, won: false, lit: false, flame: screen.statuses["grit"] ?? 0, hand: screen.hand.length };
    return screen.view === "reward" ? { turn: 1, won: true, lit: lantern.lit > 0, flame: 0, hand: 0 } : null;
  },
  order: (key) => (key.startsWith("play:") ? key : key.startsWith("endTurn:") ? END : null),
};
