// The lesson's boards (as asked, 2026-12-23): six small fights a new player meets before a first run, each one rule of the
// course. They are states of the game's own fight and
// its own cards, so the engine plays them and nothing here says what comes of a row. The page's words and what ends a step
// are client/lesson.ts's; test/lesson.test.ts plays every row of every board and holds what solves it.

import type { ActionDef, CardUid, EncSim, EnemyOrigin, FlagId, GameState } from "../../../packages/core/src/index.ts";
import { SCHEMA, addEnemy, contentHash, createLog, encSim, enemyDef, initialRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { foesReady } from "../mechanics/course/foes/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { NoiseFight } from "../mechanics/noise/index.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { actOneFoeId } from "./act1/foes.ts";
import { IDS } from "./act1/index.ts";
import { game } from "./index.ts";

/** The lesson's steps, in the order they are played. */
export const LESSON_STEPS = ["lay", "order", "wall", "dig", "noise", "two"] as const;
export type LessonStep = (typeof LESSON_STEPS)[number];

/** The name a step's board opens by (the shell's `Engine.starts`; `?start=lesson-dig` in the page's address). */
export const lessonStart = (step: LessonStep): string => `lesson-${step}`;
/** Which step's board a run stands on, by the flag it carries (`lessonBoard`); null for any run but the lesson's. */
export const lessonOf = (run: { readonly flags: readonly string[] }): LessonStep | null => LESSON_STEPS.find((step) => run.flags.includes(lessonStart(step))) ?? null;
/** The step after `step`, or null after the last. */
export const lessonNext = (step: LessonStep): LessonStep | null => LESSON_STEPS[LESSON_STEPS.indexOf(step) + 1] ?? null;

/** The row that solves each board, shown after two wrong tries: a card, and its block from 0. */
export const LESSON_ROWS: Readonly<Record<LessonStep, readonly (readonly [card: KindKey, at: number])[]>> = {
  lay: [["pick", 0]],
  order: [["swing", 0], ["pick", 1]],
  wall: [["wall", 0]],
  dig: [["pick", 3]],
  noise: [["pick", 3]],
  two: [["swing", 0], ["sledge", 1]],
};

type Board = {
  /** The Diggers, front first: the health each has left, and its move by name. */
  readonly foes: readonly (readonly [health: number, move: string])[];
  readonly hand: readonly KindKey[];
  readonly blocks: number;
  /** The seam's ore. With none the last block is a block like the others. */
  readonly ore: number;
  /** Something sleeps by the seam, as in every fight of a run. */
  readonly sleeps?: true;
};

const BOARDS: Readonly<Record<LessonStep, Board>> = {
  lay: { foes: [[5, "Strike"]], hand: ["pick"], blocks: 3, ore: 0 },
  order: { foes: [[10, "Strike"]], hand: ["pick", "swing"], blocks: 3, ore: 0 },
  wall: { foes: [[23, "Strike"]], hand: ["pick", "wall"], blocks: 3, ore: 0 },
  dig: { foes: [[23, "Stand Firm"]], hand: ["pick"], blocks: 4, ore: 4 },
  noise: { foes: [[23, "Stand Firm"]], hand: ["pick", "mattock"], blocks: 4, ore: 6, sleeps: true },
  two: { foes: [[20, "Strike"], [20, "Strike"]], hand: ["pick", "sledge", "swing"], blocks: 4, ore: 4 },
};

/** Every card the boards deal, in the order he meets them. */
export const LESSON_CARDS: readonly string[] = [...new Set(LESSON_STEPS.flatMap((step) => BOARDS[step].hand.map((k) => kindId(k) as string)))];

/** The board of a step, as Wren's turn has started. */
export function lessonBoard(step: LessonStep, of = 1): GameState {
  const b = BOARDS[step];
  const run = initialRun(game, { seed: seed(of >>> 0), difficulty: "regular", forced: {}, deck: b.hand.map((k) => ({ card: kindId(k), upgraded: true, tier: 1 })), hp: 70, gold: 99, relics: [], flags: [lessonStart(step) as FlagId] });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: IDS.burrow, soured: false, street: null });
  const es = encSim(sim);
  const mech = es.enc.mech as unknown as { readonly [COURSE]: CourseState; readonly [NOISE]: NoiseFight };
  const course = mech[COURSE];
  const piles = es.enc.piles;
  piles.hand = (Object.keys(run.deck).map(Number) as CardUid[]).sort((x, y) => x - y).map((uid) => ({ uid, paired: false }));
  for (const pile of [piles.window, piles.discard, piles.exhausted, piles.unseen]) pile.splice(0);
  course.len = b.blocks;
  // In the light of day, so to say: every foe is read, and the dark adds nothing to a hit.
  Object.assign(course, { litAlways: true, seam: { ...course.seam, ore: b.ore, start: b.ore } });
  // Who slept by the seam has come and gone before the board opens.
  if (b.sleeps === undefined) mech[NOISE].came = [{ uid: 9999, level: 1 }];
  stand(es, course, b);
  return state;
}

function stand(es: EncSim, course: CourseState, b: Board): void {
  es.enc.enemies.splice(0);
  course.foes = {};
  const digger = actOneFoeId("noonman");
  const moves: readonly ActionDef[] = enemyDef(game.content, digger).pattern.actions;
  for (const [i, [health, move]] of b.foes.entries()) {
    const uid = addEnemy(es, digger, { origin: `s${i}` as EnemyOrigin, cast: null, ownStep: null, from: null });
    const e = es.enc.enemies.find((x) => x.uid === uid)!;
    Object.assign(e, { justIn: false, hp: health, maxHp: health, intent: { action: moves.find((m) => m.name === move)!.id, hesitate: false } });
  }
  foesReady(es, course);
}
