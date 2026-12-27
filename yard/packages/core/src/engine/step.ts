// The three public functions of bible part 3 section 2, minus observe
// (observe.ts). Unit: engine (U1).
//
// step: reject unless actionKey(action) is a legal key; clone once; route by
// screen and action type; if the encounter's outcome got set, finishEncounter;
// return the new state and the event blocks.
//   encounter: play -> playCard, endTurn -> endTurn, scryPlace -> placeScried (any arrangement of the shown cards)
//   board / reward / fence / study -> run layer (run/days.ts boardAction, run/rewards.ts rewardAction,
//   run/fence.ts fenceAction, run/off-duty.ts studyAction)
//
// Every top-level event block comes from here or from the turn functions:
// `play` for a card or a scry answer, `endTurn` / `enemyTurn` / `turnStart`
// for the end of a turn, `encounterEnd` when the encounter ends, and a block
// named for the screen around a run-layer action.

import type { Action, ActionKey, LegalAction, RejectReason } from "../actions.ts";
import type { BlockKind, EventBlock } from "../events.ts";
import type { EncSim, Game, Sim } from "../rules.ts";
import { asking } from "../rules.ts";
import type { GameState } from "../state.ts";
import type { CardUid } from "../ids.ts";
import { cardUid, enemyUid, stepKey } from "../ids.ts";
import { cloneState } from "./clone.ts";
import { createLog } from "./log.ts";
import { defOf, encSim } from "./lookup.ts";
import { answersTo, earlyAnswersTo, giveAnswer } from "./answer.ts";
import { actInTurn, cannotPlay, canPlayCard, faceNow, finishEncounter, needsTarget, playCard, playsAlone, settle, targetsOf } from "./encounter.ts";
import { endTurn } from "./turn.ts";
import type { HubAt } from "../mechanic.ts";
import { applySetting, hubAtOf, mechActName, mechActProblem, mechActs, mechChoiceFoes, mechChoiceSteps, mechPlayProblem, mechPlayWays, payloadsOf, settingOffers } from "../mechanic.ts";
import { placeScried, scryAnswerProblem, scryMenu } from "./scry.ts";
import { choosable, chooseCard, chooseStep, doneChoosing, handChoiceOptions } from "./choose.ts";
import { boardAction, boardActions } from "../run/days.ts";
import { rewardAction, rewardActions } from "../run/rewards.ts";
import { fenceAction, fenceActions } from "../run/fence.ts";
import { studyAction, studyActions } from "../run/off-duty.ts";
import { dealBeside, passRowScenes, settleEvent } from "../run/map.ts";
import { clearLine } from "./staging.ts";

export type StepOptions = {
  /** Build the event log (default true). The simulator turns it off; the state must be identical either way. */
  readonly events: boolean;
  /**
   * For an end of the turn: run on the fight after the turn's end and before the foes' turn (sim counts.ts takes a
   * count the turn's end raised back off there, to read what it does in the rest of the step; ask beast
   * T4-count-same-step). Absent: the step as it is.
   */
  readonly betweenTurns?: (es: EncSim) => void;
};

export type StepResult =
  | { readonly ok: true; readonly state: GameState; readonly events: readonly EventBlock[] }
  | { readonly ok: false; readonly rejected: RejectReason; readonly legal: readonly LegalAction[] };

function inBlock(sim: Sim, block: BlockKind, label: string, body: () => void): void {
  sim.log.open(block, label);
  body();
  sim.log.close();
}

function encounterAction(es: EncSim, action: Action, between?: (es: EncSim) => void): void {
  // Rule 175: a line shows until your next action.
  clearLine(es.enc);
  switch (action.t) {
    case "play": {
      const name = defOf(es.game, es.run, action.card).name;
      inBlock(es, "play", name, () => playCard(es, action.card, action.target, action.how));
      return;
    }
    case "answer":
      inBlock(es, "play", "answer", () => {
        giveAnswer(es, action.enemy, action.card, action.ahead);
        // A room's rule may send him off for it: with nobody left the room is cleared (rule 180).
        settle(es);
      });
      return;
    case "mech":
      inBlock(es, "play", mechActName(es, action.id, action.payload), () => actInTurn(es, action.id, action.payload));
      return;
    case "scryPlace":
      inBlock(es, "play", "scry", () => placeScried(es, action.window));
      return;
    case "chooseCard":
      inBlock(es, "play", "choose", () => chooseCard(es, action.card, action.on, action.to));
      return;
    case "chooseStep":
      inBlock(es, "play", "choose", () => chooseStep(es, action.step));
      return;
    case "doneChoosing":
      inBlock(es, "play", "choose", () => doneChoosing(es));
      return;
    case "endTurn":
      endTurn(es, action.payload, between, action.hand);
      return;
    default:
      throw new Error(`action ${action.t} is not an encounter action`);
  }
}

/** Applies one action. Never mutates `state`. Throws only on a bug, never on an illegal action. */
export function step(game: Game, state: GameState, action: Action, opts?: StepOptions): StepResult {
  if (state.screen.screen === "over") return { ok: false, rejected: { reason: "over" }, legal: [] };
  const key = actionKey(action);
  // What a module or a choice answers for is asked first: the list of all that is legal costs more than the answer.
  if (!scryAnswerLegal(state, action) && !chosenOnLegal(game, state, action) && !moduleLegal(game, state, action) && !settingLegal(game, state, action)) {
    const legal = legalActions(game, state);
    if (!legal.some((l) => l.key === key)) {
      const why = moduleProblem(game, state, action);
      return { ok: false, rejected: { reason: "illegal", key, ...(why === null ? {} : { why }) }, legal };
    }
  }

  const sim: Sim = { game, state: cloneState(state, game), log: createLog(opts?.events ?? true) };
  // A scene of a map's row shows until the player's next action (run/map.ts): this one.
  passRowScenes(sim.state);
  const screen = sim.state.screen.screen;
  // A module's setting (ask T3-settings) is taken on the screen it is listed on, which stays; but at an event stop whose
  // ways the setting took away, the stop's day ends as its last way's would (run/map.ts settleEvent), so no board is
  // left with nothing to do.
  if (action.t === "setting") {
    inBlock(sim, SETTING_BLOCK[screen as keyof typeof SETTING_BLOCK], action.t, () => {
      applySetting(sim, action.id, action.payload);
      settleEvent(sim);
    });
    dealBeside(game, sim.state.run);
    return { ok: true, state: sim.state, events: sim.log.take() };
  }
  switch (screen) {
    case "encounter":
      encounterAction(encSim(sim), action, opts?.betweenTurns);
      break;
    case "board":
      inBlock(sim, "day", action.t, () => boardAction(sim, action));
      break;
    case "reward":
      inBlock(sim, "reward", action.t, () => rewardAction(sim, action));
      break;
    case "fence":
      inBlock(sim, "fence", action.t, () => fenceAction(sim, action));
      break;
    case "study":
      inBlock(sim, "study", action.t, () => studyAction(sim, action));
      break;
  }
  finishEndedEncounters(sim);
  dealBeside(game, sim.state.run);
  return { ok: true, state: sim.state, events: sim.log.take() };
}

/**
 * Rule 39 at the edge of an action: an encounter can end during any action,
 * including the one that started it (Press Card filling the last step), and
 * closing it can lead to the next. Anything that starts an encounter outside
 * `step` (an example's starting state) calls this too, or a case closed at
 * its start is left on a screen with no legal action.
 */
export function finishEndedEncounters(sim: Sim): void {
  for (;;) {
    const s = sim.state.screen;
    if (s.screen !== "encounter" || s.enc.outcome === null) break;
    finishEncounter(encSim(sim));
  }
}

/** The encounter screen's actions: the answers to a pending choice, else plays then spends. */
/** The plays a player-phase encounter allows (rules 15, 71), in hand order, then the rack's favors, each in target order, then the answers to the enemies' intents (answer.ts) and the acts a module counts as plays: encounterActions without the spends, for a search that expands plays only. */
export const playActionsOf = (es: EncSim): Action[] => asking(es, playsOf);

function playsOf(es: EncSim): Action[] {
  const out: Action[] = [];
  const plays = (uid: CardUid): void => {
    if (!canPlayCard(es, uid)) return;
    const ways = mechPlayWays(es, uid);
    if (ways !== null) {
      for (const w of ways) out.push({ t: "play", card: uid, target: w.target, ...(w.how === "" ? {} : { how: w.how }) });
      return;
    }
    const face = faceNow(es, uid);
    if (face !== null && needsTarget(face) && !playsAlone(es, uid, face)) {
      for (const target of targetsOf(es, uid, face)) out.push({ t: "play", card: uid, target });
    } else {
      out.push({ t: "play", card: uid, target: null });
    }
  };
  for (const h of es.enc.piles.hand) plays(h.uid);
  if (es.enc.rack !== undefined) for (const r of es.enc.rack) plays(r.card);
  for (const e of es.enc.enemies) out.push(...answersTo(es, e), ...earlyAnswersTo(es, e));
  out.push(...mechActs(es, "plays"));
  return out;
}

function encounterActions(es: EncSim): LegalAction[] {
  const { enc } = es;
  if (enc.outcome !== null) return [];
  if (enc.pending !== null) {
    if (enc.pending.choice.choice === "scryPlace") return scryMenu(enc).map((window) => legal({ t: "scryPlace", window }));
    return handChoiceOptions(es).map(legal);
  }
  const out: LegalAction[] = [...playActionsOf(es), ...mechActs(es, "rest")].map(legal);
  for (const payload of payloadsOf(es.game).menu(es)) out.push(legal({ t: "endTurn", payload }));
  return out;
}

function legal(action: Action): LegalAction {
  return { key: actionKey(action), action };
}

/**
 * Every legal action, in a deterministic order: plays (hand order, then target
 * order), answers (enemy order, then hand order), then endTurn spends (by size, then ascending uids; optionalFirst
 * false before true), or the answers to a pending choice (a scry's menu,
 * scry.ts scryMenu, of the many arrangements `step` takes; hand cards in
 * order, then doneChoosing), or the screen's actions. Empty only on the `over`
 * screen.
 */
export function legalActions(game: Game, state: GameState): LegalAction[] {
  switch (state.screen.screen) {
    case "over":
      return [];
    case "encounter":
      // Read-only: nothing below mutates the state, and the log is off.
      return encounterActions(encSim({ game, state, log: createLog(false) }));
    case "board":
      return boardActions(game, state).map(legal);
    case "reward":
      return rewardActions(game, state).map(legal);
    case "fence":
      return fenceActions(game, state).map(legal);
    case "study":
      return studyActions(game, state).map(legal);
  }
}

/** Whether `action` answers a pending scry with cards it shows (rules 86-87): legal though legalActions lists only a few such answers. */
function scryAnswerLegal(state: GameState, action: Action): boolean {
  return action.t === "scryPlace" && state.screen.screen === "encounter" && state.screen.enc.outcome === null && scryAnswerProblem(state.screen.enc, action.window) === null;
}

/** Whether `action` puts a card the open choice may take on a step that has a use for it, or gives it to an enemy who takes it (mechanic.ts `handChoice` steps, foes): legal though legalActions lists only the card. */
function chosenOnLegal(game: Game, state: GameState, action: Action): boolean {
  if (action.t !== "chooseCard" || (action.on === undefined) === (action.to === undefined) || state.screen.screen !== "encounter") return false;
  const { enc } = state.screen;
  if (enc.outcome !== null || !choosable(enc).includes(action.card)) return false;
  const es = encSim({ game, state, log: createLog(false) });
  return action.to === undefined ? mechChoiceSteps(es, action.card).includes(action.on!) : mechChoiceFoes(es, action.card).includes(action.to);
}

/** The event block a setting is logged in, by the screen it is taken on (`hubAtOf`'s screens; a stop's offers stand on the board). */
const SETTING_BLOCK = { board: "day", stop: "day", reward: "reward", fence: "fence" } as const satisfies Readonly<Record<HubAt["screen"], BlockKind>>;

/**
 * Whether `action` is a module's setting listed on this screen now (mechanic.ts Settings; ask T3-settings): legal though
 * legalActions never lists one.
 */
function settingLegal(game: Game, state: GameState, action: Action): boolean {
  if (action.t !== "setting") return false;
  const at = hubAtOf(state);
  return at !== null && settingOffers(game, state.run, at).some((o) => o.action.id === action.id && o.action.payload === action.payload);
}

/** Whether a module is the one to say if this action of a fight is legal: an end of the turn, an act, a play where it states `plays`. */
function modulesSay(game: Game, action: Action): boolean {
  return action.t === "endTurn" || action.t === "mech" || (action.t === "play" && game.rules.mechanics.defining.plays !== undefined);
}

/** Whether a module takes `action` on the player's turn with no choice open, its menu listing it or not (mechanic.ts EndTurnPayloads, Plays, Acts). */
function moduleLegal(game: Game, state: GameState, action: Action): boolean {
  if (state.screen.screen !== "encounter" || !modulesSay(game, action)) return false;
  const enc = state.screen.enc;
  return enc.outcome === null && enc.pending === null && enc.phase === "player" && moduleProblem(game, state, action) === null;
}

/**
 * Why the module does not take this action of a fight, in its words, or null: the reason a refused row gives (T5 r1
 * finding F6: a refused row said only "illegal").
 */
function moduleProblem(game: Game, state: GameState, action: Action): string | null {
  if (state.screen.screen !== "encounter" || !modulesSay(game, action)) return null;
  const enc = state.screen.enc;
  if (enc.outcome !== null || enc.phase !== "player") return null;
  if (enc.pending !== null) return "a choice is open: answer it first";
  return turnProblem(encSim({ game, state, log: createLog(false) }), action);
}

/**
 * Why the module that has the say does not take this end of the turn, this act, or this play where it states `plays`, on
 * the player's turn with no choice open; null where it takes it, and for an action no module has the say on.
 */
export function turnProblem(es: EncSim, action: Action): string | null {
  if (action.t === "endTurn") return payloadsOf(es.game).problem(es, action.payload) ?? (action.hand === undefined ? null : handProblem(es, action.payload, action.hand));
  if (action.t === "mech") return mechActProblem(es, action.id, action.payload);
  if (action.t !== "play" || !modulesSay(es.game, action)) return null;
  if (action.how === "") return "a play that names nothing more has no how";
  return cannotPlay(es, action.card) ?? mechPlayProblem(es, action.card, { target: action.target, how: action.how ?? "" });
}

/** Why the turn cannot end with the hand laid so (actions.ts `hand`), or null. */
function handProblem(es: EncSim, payload: string, order: readonly CardUid[]): string | null {
  if (payloadsOf(es.game).readsHand?.(es, payload) !== true) return "nothing goes by the order of your hand now";
  for (const [i, uid] of order.entries()) {
    if (es.enc.piles.hand.every((h) => h.uid !== uid)) return `card ${uid} is not in your hand`;
    if (order.indexOf(uid) !== i) return `${defOf(es.game, es.run, uid).name} is named twice`;
  }
  return null;
}

/**
 * The end of the turn a key names, `endTurn:<payload>`, and past a "~" the hand as the player has laid it, for a module
 * that reads it (`readsHand`); null for any other key.
 */
export function endTurnKeyed(game: Game, key: string): Extract<Action, { readonly t: "endTurn" }> | null {
  if (!key.startsWith("endTurn:")) return null;
  const said = key.slice("endTurn:".length), named = payloadsOf(game).readsHand === undefined ? null : /^(.*)~([1-9][0-9]{0,8}(?:,[1-9][0-9]{0,8})*)$/.exec(said);
  return named === null ? { t: "endTurn", payload: said } : { t: "endTurn", payload: named[1]!, hand: named[2]!.split(",").map((n) => cardUid(Number(n))) };
}

const PLAY_KEY = new RegExp("^play:([1-9][0-9]{0,8})(?::e([1-9][0-9]{0,8}))?(?:>(.+))?$");
const CHOSEN_KEY = new RegExp("^chooseCard:([1-9][0-9]{0,8})>(.+)$");
const TAKER = new RegExp("^@e([1-9][0-9]{0,8})$");
const ACT_KEY = new RegExp("^mech:([^:]+):(.*)$");

/**
 * The legal action with this key, or null: one legalActions lists, a scry
 * answer `step` takes that it does not list (`scryPlace:` and the window's
 * uids, front first, joined by commas), an end of the turn with a payload
 * the defining module takes (`endTurn:` and the payload), a play or an act of
 * a fight a module takes, a chosen card put on a step (`chooseCard:12>step`) or given to an enemy (`chooseCard:12>@e3`), or a module's setting listed on this screen (`setting:<id>:<payload>`, never in
 * legalActions). A replay or a bot's decision is looked up here, not in
 * legalActions.
 */
export function legalAction(game: Game, state: GameState, key: string): LegalAction | null {
  const listed = legalActions(game, state).find((l) => l.key === key);
  if (listed !== undefined) return listed;
  const ends = endTurnKeyed(game, key);
  if (ends !== null) return moduleLegal(game, state, ends) ? legal(ends) : null;
  // A play or an act a module takes though its menu does not list it: `play:12:e3>how`, `mech:<id>:<payload>`.
  const played = PLAY_KEY.exec(key);
  if (played !== null) {
    const action: Action = { t: "play", card: cardUid(Number(played[1])), target: played[2] === undefined ? null : enemyUid(Number(played[2])), ...(played[3] === undefined ? {} : { how: played[3] }) };
    return moduleLegal(game, state, action) ? legal(action) : null;
  }
  const act = ACT_KEY.exec(key);
  if (act !== null) {
    const action: Action = { t: "mech", id: act[1]!, payload: act[2]! };
    return moduleLegal(game, state, action) ? legal(action) : null;
  }
  // A module's setting, `setting:<id>:<payload>` (a module's id holds no colon; its payload may).
  if (key.startsWith("setting:")) {
    const rest = key.slice("setting:".length);
    const colon = rest.indexOf(":");
    if (colon < 1) return null;
    const action: Action = { t: "setting", id: rest.slice(0, colon), payload: rest.slice(colon + 1) };
    return settingLegal(game, state, action) ? legal(action) : null;
  }
  const chosen = CHOSEN_KEY.exec(key);
  if (chosen !== null) {
    const to = TAKER.exec(chosen[2]!);
    const action: Action = { t: "chooseCard", card: cardUid(Number(chosen[1])), ...(to === null ? { on: stepKey(chosen[2]!) } : { to: enemyUid(Number(to[1])) }) };
    return chosenOnLegal(game, state, action) ? legal(action) : null;
  }
  const prefix = "scryPlace:";
  if (!key.startsWith(prefix)) return null;
  const parts = key.length === prefix.length ? [] : key.slice(prefix.length).split(",");
  const isUid = (p: string) => p.length > 0 && p.length <= 9 && p[0] !== "0" && [...p].every((c) => c >= "0" && c <= "9");
  if (!parts.every(isUid)) return null;
  const action: Action = { t: "scryPlace", window: parts.map((u) => cardUid(Number(u))) };
  return scryAnswerLegal(state, action) ? legal(action) : null;
}

/** The canonical key of an action (actions.ts ActionKey). An end-turn payload is the module's own text; a scry's window keeps its order. */
export function actionKey(action: Action): ActionKey {
  return keyText(action) as ActionKey;
}

function keyText(a: Action): string {
  switch (a.t) {
    case "play":
      return `play:${a.card}${a.target === null ? "" : `:e${a.target}`}${a.how === undefined ? "" : `>${a.how}`}`;
    case "answer":
      return `answer:e${a.enemy}:${a.card ?? "gold"}${a.ahead === true ? ":ahead" : ""}`;
    case "endTurn":
      return `endTurn:${a.payload}${a.hand === undefined ? "" : `~${a.hand.join(",")}`}`;
    case "scryPlace":
      return `scryPlace:${a.window.join(",")}`;
    case "chooseCard":
      return `chooseCard:${a.card}${a.on !== undefined ? `>${a.on}` : a.to !== undefined ? `>@e${a.to}` : ""}`;
    case "chooseStep":
      return `chooseStep:${a.step}`;
    case "follow":
      return a.route === null ? `follow:${a.lead}` : `follow:${a.lead}:${a.route}`;
    case "offDuty":
      return `offDuty:${a.what}`;
    case "doneChoosing":
    case "walkBeat":
    case "skipCard":
    case "leaveRelic":
    case "leaveFence":
    case "finishStudy":
      return a.t;
    case "takeCard":
    case "buyCard":
      return `${a.t}:${a.card}`;
    case "tradeCard":
      return `tradeCard:${a.give}:${a.card}`;
    case "takeRelic":
    case "buyRelic":
      return `${a.t}:${a.relic}`;
    case "takeThing":
      return `takeThing:${a.at}`;
    case "letGo":
      return `letGo:${a.favor}`;
    case "leavePiece":
      return `leavePiece:${a.kind}`;
    case "removeCard":
    case "copyCard":
    case "upgrade":
      return `${a.t}:${a.card}`;
    case "mech":
      return `mech:${a.id}:${a.payload}`;
    case "setting":
      return `setting:${a.id}:${a.payload}`;
    case "travel":
      return `travel:${a.stop}`;
  }
}
