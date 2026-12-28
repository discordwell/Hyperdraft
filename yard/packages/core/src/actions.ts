// What a player can do. Actions name things by stable id (card uid, enemy uid,
// content id), never by hand position, so a recorded action stays valid when
// the hand is re-ordered and a fast-check command can be an index into
// legalActions without going stale.

import type { PieceKind } from "./content.ts";
import type { Brand, CardId, CardUid, EnemyUid, FavorId, LeadId, RelicId, StepKey } from "./ids.ts";

export type Action =
  // Encounter (rules 15, 21, 86)
  /**
   * `target` is required exactly when the card targets an enemy (rule 71) and one is there. `how`: whatever else the play names, in the
   * defining module's own text (mechanic.ts Plays), never empty: absent, the play names nothing more.
   */
  | { readonly t: "play"; readonly card: CardUid; readonly target: EnemyUid | null; readonly how?: string }
  /**
   * Gives an enemy what his shown intent asks (content ActionDef.answer), so that he Hesitates: a card of the hand
   * pitched at him, or with `card` null, the gold. `ahead`: a card for the move he shows a turn before he makes it
   * (ActionDef.ahead), which he will then Hesitate over.
   */
  | { readonly t: "answer"; readonly enemy: EnemyUid; readonly card: CardUid | null; readonly ahead?: true }
  /**
   * The end of the turn, with the defining module's payload (mechanic.ts EndTurnPayloads): its own text, so the
   * key `endTurn:<payload>` names no game's fields. The first game's is its spend: "4,9", "4,9:opt", "".
   *
   * `hand` (BRIEF 5.182, 2026-12-26): the cards of the hand as the player has laid them, from the left, for a module whose
   * turn's end goes along the hand (mechanic.ts `readsHand`): the first card stays, the first tools activate. A card it
   * does not name comes after those, as it came. To lay a hand is no step of its own: it is said with the end of the
   * turn, and the key is then `endTurn:<payload>~12,15`. Absent: the hand as it came.
   */
  | { readonly t: "endTurn"; readonly payload: string; readonly hand?: readonly CardUid[] }
  /**
   * Rules 86-87, the one answer to a scry: the window as it is to be, front first, made of the cards the scry shows
   * (the window and the cards it revealed); each of those left out goes to the discard pile. Any order of any of
   * them is legal; legalActions lists a few (scry.ts scryMenu) and `step` takes the rest too.
   */
  | { readonly t: "scryPlace"; readonly window: readonly CardUid[] }
  /** V12, V13: the card of your hand a pending topdeck or exhaustFromHand takes next; `on`: the step you put it on, where the choice spends it, or `to`: the enemy you give it to, whom it stops. */
  | { readonly t: "chooseCard"; readonly card: CardUid; readonly on?: StepKey; readonly to?: EnemyUid }
  /** One symbol off this step, where the open choice takes them off the case. */
  | { readonly t: "chooseStep"; readonly step: StepKey }
  /** V13: Exhaust no more cards ("up to N"). */
  | { readonly t: "doneChoosing" }
  // Board (rules 108-111, 119)
  /** `route` is 0 or 1 for a split lead (rule 147), null otherwise. */
  | { readonly t: "follow"; readonly lead: LeadId; readonly route: 0 | 1 | null }
  | { readonly t: "offDuty"; readonly what: "rest" | "study" | "fence" }
  /** Rule 111: only when no lead is open and no off-duty action is left. */
  | { readonly t: "walkBeat" }
  // The map (run/map.ts), in place of the board's for a game whose run is travelled on one
  /** Goes on along a path to a stop of the next row (the first row, before any), and does what is there. */
  | { readonly t: "travel"; readonly stop: string }
  // Rewards (rules 96, 101)
  | { readonly t: "takeCard"; readonly card: CardId }
  | { readonly t: "skipCard" }
  | { readonly t: "takeRelic"; readonly relic: RelicId }
  /** A choice of relics or of a stop's things left, none taken. */
  | { readonly t: "leaveRelic" }
  /** A full kit and a new piece (rule 190): the one of this kind stays behind, the new one too if it is that. */
  | { readonly t: "leavePiece"; readonly kind: PieceKind }
  /** The `at`-th of the things a prize stop holds, one of which is taken (content `StopDoes` prize `oneOf`). */
  | { readonly t: "takeThing"; readonly at: number }
  // The Fence (rules 126-127)
  | { readonly t: "buyCard"; readonly card: CardId }
  | { readonly t: "buyRelic"; readonly relic: RelicId }
  | { readonly t: "removeCard"; readonly card: CardUid }
  /** A card of the deck given for one on a trade shelf (content `FenceDef.trade`). */
  | { readonly t: "tradeCard"; readonly give: CardUid; readonly card: CardId }
  | { readonly t: "leaveFence" }
  // Study (rule 110)
  | { readonly t: "upgrade"; readonly card: CardUid }
  /** Work a case paid (`RewardGrant` deck): one more of a card you hold. */
  | { readonly t: "copyCard"; readonly card: CardUid }
  /** The rack is full: this one no longer owes you. */
  | { readonly t: "letGo"; readonly favor: FavorId }
  | { readonly t: "finishStudy" }
  /**
   * A module's act, with the module's own payload, so the key `mech:<id>:<payload>` names no game's fields. Between
   * fights it is on the board (mechanic.ts HubActs, X4b) and does not end the day; in a fight it is one of the player's
   * own turn (mechanic.ts Acts).
   */
  | { readonly t: "mech"; readonly id: string; readonly payload: string }
  /**
   * A module's setting between fights (mechanic.ts Settings; ask T3-settings): key `setting:<id>:<payload>`. Never in
   * `legalActions`: the observation lists it, and `legalAction(key)` and `step` take it on the screens it is listed on.
   * The screen stays.
   */
  | { readonly t: "setting"; readonly id: string; readonly payload: string };

export type ActionType = Action["t"];

/**
 * A canonical string for an action, equal for equal actions, such as
 * `play:12:e3`, `play:12>young`, `endTurn:4,9:opt` or `scryPlace:7,6,9`. `step` accepts an
 * action exactly when its key is among the legal actions' keys, or it answers a
 * pending scry with cards the scry shows (step.ts legalAction).
 */
export type ActionKey = Brand<string, "ActionKey">;

export type LegalAction = { readonly key: ActionKey; readonly action: Action };

export type RejectReason =
  /**
   * The action is not legal in this state; `legal` lists what is. `why`: the module's words for an end of the turn, a
   * play or an act it does not take (mechanic.ts EndTurnPayloads, Plays, Acts: "card #9 is not in your hand"), absent
   * otherwise.
   */
  | { readonly reason: "illegal"; readonly key: ActionKey; readonly why?: string }
  /** The run is over. */
  | { readonly reason: "over" };
