// What an action would do, before it is done (rules 12, "What the screen must show"): a card let go, an Act, an ink, a
// source, END TURN with its orders. The engine's own play, act and turn's end run on a copy whose hidden parts are masked
// (the deck's order, the rolls, a dark hunter's move), so a number shown is the number that happens, and nothing is
// worked out twice.
//
// The copy is never closed: where the action wins the fight, `after` is the fight as it was won (`outcome`), not the
// reward screen the engine's step would go on to. After END TURN it is the fight as the hunt's turn has ended, before
// the next draw. The cards the copy drew are stand-ins for cards nobody has seen: `unknown.draws` of them, and what is
// told from `unknown.from` on may come out otherwise.

import type { Action, EncSim, EnemyUid, EventLog, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cannotPlay, cloneState, createLog, drive, encSim, endTurnThroughEnemyTurn, mechAct, mechHidesIntent, placeScried, playCard, redrawPiles, scryAnswerProblem, settle } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../state.ts";
import type { Ahead, FallEv, FallState, Told, ToldOf } from "../types.ts";
import { FALL } from "../types.ts";
import { fallEndTurn } from "./payload.ts";
import { fallActs, fallPlays } from "./play.ts";

/** `blind`: the foes whose move is hidden, so that nothing of theirs is told and what they do comes on top of it. */
export type AheadSeen = Ahead<GameState> & { readonly blind: readonly number[] };

/** Why the action is not legal in her turn, or null; undefined for an action that is no fight's. */
function problemOf(es: EncSim, s: FallState, a: Action): string | null | undefined {
  const { enc } = es;
  if (enc.outcome !== null) return "the fight is over";
  if (a.t === "scryPlace") return scryAnswerProblem(enc, a.window);
  if (enc.phase !== "player") return "it is the hunt's turn";
  if (enc.pending !== null) return "a choice is open: answer it first";
  if (a.t === "play") return cannotPlay(es, a.card) ?? fallPlays.problem(es, s, a.card, { target: a.target, how: a.how ?? "" });
  if (a.t === "mech") return a.id === FALL ? fallActs.problem(es, s, a.payload) : undefined;
  if (a.t === "endTurn") return fallEndTurn.problem(es, a.payload);
  return undefined;
}

/** Runs the action on the copy, short of the fight's close and of the next turn's start. */
function run(es: EncSim, a: Action): void {
  switch (a.t) {
    case "play":
      playCard(es, a.card, a.target, a.how);
      return;
    case "mech":
      mechAct(es, a.id, a.payload);
      settle(es);
      drive(es);
      return;
    case "scryPlace":
      placeScried(es, a.window);
      return;
    case "endTurn":
      endTurnThroughEnemyTurn(es, a.payload);
      return;
    default:
      throw new Error(`${a.t} is no action of a fight`);
  }
}

/** Null where the action is not legal. For END TURN, `after` is the state as the hunt's turn has ended and before the next draw. */
export function ahead(game: Game, state: GameState, action: Action): AheadSeen | null {
  if (state.screen.screen !== "encounter") return null;
  const now = encSim({ game, state, log: createLog(false) });
  const s = fallOf(now);
  if (s === null || problemOf(now, s, action) !== null) return null;

  const blind = now.enc.enemies.filter((e) => mechHidesIntent(now, e.uid)).map((e) => e.uid);
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  const told: Told[] = [];
  let draws = 0;
  let from: number | null = null;
  const log: EventLog = {
    enabled: true,
    emit(e) {
      if (e.e === "cardMoved" && e.from === "unseen") {
        draws += 1;
        from ??= told.length;
      }
      if (e.e !== "mech" || e.by !== FALL) return;
      const own = e.about?.own as unknown as ToldOf | undefined;
      told.push({ ...(own ?? { cause: { by: "rule", key: e.ev } }), ev: e.ev as FallEv, n: e.n });
    },
    open() {},
    close() {},
    take: () => [],
  };
  const es = encSim({ game, state: copy, log });
  if (action.t === "endTurn") for (const e of es.enc.enemies) if (blind.includes(e.uid as EnemyUid)) e.intent = null;
  run(es, action);
  return { told, after: copy, unknown: { draws, from }, blind: action.t === "endTurn" ? blind.map(Number) : [] };
}
