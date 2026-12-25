// The door to a fight of the core's engine (../fight-door.ts): Last Train, Delve!, Pelagic, Mothlight, Only Skating, Harrow
// and Everybody Back In. A position is the run's own state (core state.ts `GameState`), and a key is the one its page and its
// logs have (core actions.ts `ActionKey`), so a line played here can be played there.

import type { Action, EncSim, Game, GameState } from "@yard/core";
import { cardUid, clearLine, cloneState, createLog, dealBeside, encSim, endTurn, enemyUid, finishEndedEncounters, legalAction, legalActions, newRun, observe, passRowScenes, payloadsOf, publicSample, seed, settle, step, stepKey, uncompared } from "@yard/core";
import type { Bot } from "../bots.ts";
import type { Doorway, Opened } from "../doors.ts";
import type { FightDoor, Key, Over } from "../fight-door.ts";
import { applyInPlace, nodeKey, publicModel } from "../model.ts";

export const GAMES = ["last-train", "delve", "pelagic", "mothlight", "only-skating", "four-dollars", "beast"] as const;

const quiet = createLog(false);
const END = "endTurn:";

const fightOf = (game: Game, state: GameState): EncSim => encSim({ game, state, log: quiet });

const PLAY = /^play:(\d+)(?::e(\d+))?(?:>(.+))?$/;
/** The action a key of a fight names: core step.ts `actionKey`, read back. */
function actionOf(key: Key): Action {
  const play = PLAY.exec(key);
  if (play !== null) return { t: "play", card: cardUid(Number(play[1])), target: play[2] === undefined ? null : enemyUid(Number(play[2])), ...(play[3] === undefined ? {} : { how: play[3] }) };
  if (key.startsWith(END)) return { t: "endTurn", payload: key.slice(END.length) };
  if (key === "doneChoosing") return { t: "doneChoosing" };
  const [t, ...rest] = key.split(":");
  const said = rest.join(":");
  if (t === "mech") return { t, id: rest[0]!, payload: said.slice(rest[0]!.length + 1) };
  if (t === "scryPlace") return { t, window: said === "" ? [] : said.split(",").map((u) => cardUid(Number(u))) };
  if (t === "chooseStep") return { t, step: stepKey(said) };
  if (t === "chooseCard") {
    const [card, on] = said.split(">");
    return { t, card: cardUid(Number(card)), ...(on === undefined ? {} : on.startsWith("@e") ? { to: enemyUid(Number(on.slice(2))) } : { on: stepKey(on) }) };
  }
  if (t === "answer") return { t, enemy: enemyUid(Number(rest[0]!.slice(1))), card: rest[1] === "gold" ? null : cardUid(Number(rest[1])), ...(rest[2] === "ahead" ? { ahead: true as const } : {}) };
  throw new Error(`${key} is no key of a fight`);
}

/** What core's `step` does with an action of a fight it has found legal, on this very state. */
function make(game: Game, state: GameState, action: Action): void {
  passRowScenes(state);
  const es = fightOf(game, state);
  clearLine(es.enc);
  if (action.t === "endTurn") endTurn(es, action.payload);
  else applyInPlace(es, action);
  if (action.t === "answer") settle(es);
  finishEndedEncounters({ game, state, log: quiet });
  dealBeside(game, state.run);
}

const longer = (game: Game, s: GameState, end: Key): readonly Key[] =>
  s.screen.screen !== "encounter" ? [] : uncompared(() => payloadsOf(game).search.grow!(fightOf(game, s), end.slice(END.length))).map((payload) => END + payload);

export function coreDoor(game: Game, id: string): FightDoor<GameState> {
  const legal = (s: GameState): readonly Key[] => (s.screen.screen !== "encounter" ? [] : uncompared(() => legalActions(game, s)).map((l) => l.key));
  const over = (s: GameState): Over => {
    if (s.screen.screen === "encounter") return null;
    if (s.screen.screen === "over") return s.screen.result;
    return s.run.lastEncounter?.result === "loss" ? "lost" : "won";
  };
  return {
    game: id,
    might: (s, n) => publicSample(game, s, seed(n >>> 0)),
    legal,
    ...(payloadsOf(game).search.grow === undefined ? {} : { longer: (s: GameState, end: Key) => longer(game, s, end) }),
    play: (s, key) => {
      const next = cloneState(s, game);
      uncompared(() => make(game, next, actionOf(key)));
      return next;
    },
    ends: (key) => key.startsWith(END),
    over,
    health: (s) => ({ you: s.run.hp, foes: s.screen.screen !== "encounter" ? 0 : s.screen.enc.enemies.reduce((n, e) => n + Math.max(0, e.hp), 0) }),
    alike: (s) => (s.screen.screen !== "encounter" ? `${over(s)}|${s.run.hp}` : nodeKey(fightOf(game, s))),
    says: (_s, key) => key,
    seen: () => {
      throw new Error("not yet");
    },
  };
}

// ---------------------------------------------------------------------------
// The fights of a run, for measures and tests (../doors.ts).

const MOST = 20_000;

/** A run on Hard, played by the sim's quickest player and healed as each fight opens, so that it sees every act. */
export function* fightsOf(game: Game, bot: Bot, runSeed: number): Iterable<Opened<GameState>> {
  let s = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  let fight: string | null = null;
  for (let i = 0; i < MOST && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "encounter" && s.screen.enc.key !== fight) {
      fight = s.screen.enc.key;
      yield { act: s.run.act, s: { ...s, run: { ...s.run, hp: s.run.maxHp } } };
      // Nobody has to win it to see the next: whoever plays it on here cannot fall.
      s = { ...s, run: { ...s.run, hp: 100 * s.run.maxHp } };
    }
    const legal = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`${legal.key} was refused`);
    s = r.state;
  }
}

export async function openDoor(id: string): Promise<Doorway<GameState>> {
  const [{ gameRefOf, manifestOf }, { loadGame, makeBot }] = await Promise.all([import("../cli.ts"), import("../task.ts")]);
  const game = await loadGame(gameRefOf(manifestOf(id)));
  return { door: coreDoor(game, id), fights: (runSeed) => fightsOf(game, makeBot(game, { bot: "greedy" }), runSeed) };
}
