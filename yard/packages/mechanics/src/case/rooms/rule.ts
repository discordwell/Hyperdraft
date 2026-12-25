// Room rules (docs/yard/four-dollars/fights.md, section 11, part 1): what one fight does its own way. One file a rule, in
// the folder of the act whose fight has it (act1/, act2/, act3/); each folder's index.ts lists its own.

import type { CardDef, CardSymbol, CaseId, Content, Difficulty, EffectCtx, EncSim, EnemyState, EnemyUid, Json, Mechanic, StepKey } from "@yard/core";
import { HESITATE, caseDef, enemyByUid, enemyDef, foundOutLater, hesitate, nextOf, showEnemyIntent } from "@yard/core";
import type { Pool } from "../place.ts";

/**
 * A fight's odd rule: `line`, said large as the fight begins, `short`, the same in a few words, or "" where the table shows
 * it all along, and the `sign` it folds into with his first press. The numbers in them are the data's own, written in from it.
 * `more`: what else there is to know of it, two sentences at the most, said after the line wherever the sign is explained
 * (`wholeRule`) and never on the slip. `ahead`: it asks for another way to play your cards, so the card of the lead that goes
 * there says so in these words, and a road can be chosen for it.
 */
export type Says = { readonly line: string; readonly more?: string; readonly short: string; readonly ahead?: string; readonly sign: RuleSign; /** What the number on the sign counts, said with it, where it is how many are left (`Left`). */ readonly count?: string; /** `short` is what there is to say just now, and no longer the rule's own few words. */ readonly news?: true };

/** The odd rule's line and what else there is to know of it, as its sign, the text game and the wiki say it. */
export const wholeRule = (says: Pick<Says, "line" | "more">): string => (says.more === undefined ? says.line : `${says.line} ${says.more}`);

/**
 * The small sign an odd rule folds into: `pic`, a thing of the place by the name of its drawing (the client's symbols,
 * traits and rule-things.ts), and what counts of it as things stand: a number, whom the thing is over or with (and `then`,
 * whom next), or the name of the card it is about; `relic`, one that lies there, its own picture in place of the thing's; `off` once the rule has nothing more to say, `done` where you have done
 * what it asks. The case gives the picture and what never changes (`Says`); the rule says the rest as it goes (`now.sign`).
 */
export type RuleSign = { readonly pic: string; readonly n?: number | string; readonly who?: EnemyUid | "you"; readonly then?: EnemyUid | "you"; readonly word?: string; readonly relic?: string; readonly off?: true; readonly done?: true };

/**
 * How many are left of what the sign counts, and that number said out: nobody pointing at it should have to guess what it
 * counts. Regression (2026-12-24): the Night Exchange's sign showed the turns left, and its words spoke only of 8 for each
 * line left ringing, so the 5 read as five lines.
 */
export type Left = { readonly n: number; readonly of: number; readonly says: string };

/** The same for the text game, where a rule has no more to tell. */
export const saysLeft = (now: Json): readonly string[] => {
  const left = (now as { readonly left?: Left } | null)?.left;
  return left === undefined ? [] : [`${left.says}.`];
};

/** Money is a symbol here (../buy.ts): this much gold is 1 on a step, on these steps, or with none named on every step that asks for symbols. */
export type GoldForSymbols = { readonly price: number; readonly steps?: readonly StepKey[]; /** One a turn, and no more. */ readonly onceATurn?: true; /** One for every enemy you've met this fight, and no more. */ readonly onceEach?: true };

/** Your own health is a symbol here (../buy.ts): this much for the first, and `rises` more for each after it, on any open step that asks for symbols, `most` times in the fight. */
export type HealthForSymbols = { readonly price: number; readonly rises: number; readonly most: number };

/** Your energy is a symbol here (../buy.ts): this much of it for each, on any open step that asks for symbols. */
export type EnergyForSymbols = { readonly price: number };

/**
 * What a case's data tells this module (content `CaseDef.mech.case`): its Says, money, health or energy as a symbol, and
 * the room rule it is played by, with the rule's own numbers beside its name. `hard`: what of it is otherwise on Hard,
 * so that a rule whose line gives its numbers gives Hard's own there.
 */
export type CaseRoom = CaseRules & { readonly hard?: CaseRules };
export type CaseRules = { readonly says?: Says; readonly gold?: GoldForSymbols; readonly health?: HealthForSymbols; readonly energy?: EnergyForSymbols; readonly rule?: { readonly id: string } & { readonly [number: string]: Json } };

/**
 * A rule one fight has. `id` is the name its case gives it. What it hears and what it may say are the module contract's
 * own (core mechanic.ts, where each is described), handed on by ../module.ts for the fight that names it: one more of the
 * contract's is one more line there. What it has to remember through the fight it keeps with `keep` and reads as `s`, null
 * until then. `observe` is what the screens need to show of it (the observation's `mech.case.now`; a `left` (`Left`)
 * in it is the number on the rule's sign, a `dead` list of symbols stands there struck out, a `short` stands in place of
 * the short rule, a `line` in place of the whole one and a `more` in place of what is said after it, and what a `sign` in it says (RuleSign) in place of the sign's own; `leaves` is the health he goes out with if the case closes now, before any last blow; with `wild` a step that takes any symbol shows a wild, as every card does; with `near`, 0 to 1, their
 * whole row stands that much closer to you), and `narrate` says that in the text game.
 */
export type RoomRule<S extends Json = Json> = {
  readonly id: string;
  readonly hooks?: Partial<Pick<Mechanic<S>["hooks"], "turnStart" | "afterDraw" | "cardDrawn" | "scried" | "cardPlayed" | "cardDone" | "statusApplied" | "turnEnd" | "blockComing">>;
  /** The turn's symbols and wilds before they are put on the case and its optional step: what goes on to them is what is returned, `over` on to the optional step alone. `tried`: the cards were used on it, whatever came of it, so they are no bad hand (rule 29). */
  readonly tries?: (es: EncSim, s: S, pool: Pool) => Pool & { readonly over?: Pool; readonly tried?: true };
  /** A card fills this much in your turn, any symbol: how much of it goes on to the case here. Asked for the card's own words too, so it changes nothing. */
  readonly fills?: (es: EncSim, s: S, n: number) => number;
  /** So much of it is going on to the case now. */
  readonly hasFilled?: (es: EncSim, s: S, n: number) => void;
  /** The turn's cards are spent, for these symbols as they counted, and nobody has acted yet. */
  readonly pitched?: (es: EncSim, s: S, symbols: readonly CardSymbol[]) => void;
  /** A step of the case has filled, the optional one too, and what it does as it fills is done; the case may have more to come. */
  readonly stepFilled?: (es: EncSim, s: S, step: StepKey) => void;
  /** A symbol has been bought onto a step (../buy.ts), and stands there; what that fills has not filled yet. */
  readonly bought?: (es: EncSim, s: S, step: StepKey) => void;
  /** This many of the turn's symbols and wilds were lost: no step could take them, and nothing holds them. */
  readonly wasted?: (es: EncSim, s: S, n: number) => void;
  /** What a move of theirs or a step tells the rule, by the `ev` of its `{ op: "mech", id: "case", ev, n }`: what comes of it, its words, a clause, and `now`, the n it comes to as things stand (absent: as written). */
  readonly hears?: Readonly<Record<string, { readonly apply: (es: EncSim, s: S, n: number, by: EnemyUid | null) => void; readonly text: (n: number) => string; readonly now?: (es: EncSim, s: S, n: number) => number }>>;
  /** What a card of the fight's own says as things stand, whole, where it does something else for now than its face says; null for its face's words. */
  readonly cardText?: (es: EncSim, s: S, card: CardDef) => string | null;
  /** What `value` counts goes out of the case with a win: gold, a card gone for good, somebody who owes you. Absent: it is this fight's alone, and a case won is worth the same whatever the room was like. */
  readonly carries?: true;
  /** Every step has filled, and the case is not over yet: somebody has a last word. The rule closes it with `closeNow` (../steps.ts). */
  readonly holds?: (es: EncSim, s: S) => boolean;
} & Partial<Pick<Mechanic<S>, "turnAhead" | "comesTo" | "beforeBlock" | "afterHit" | "afterFoeHit" | "canPlay" | "draw" | "spendLimit" | "keepsEnergy" | "keepsBlock" | "foesKeepBlock" | "keepsHand" | "symbolsOf" | "foes" | "counter" | "value" | "observe" | "narrate">>;

/** What a rule remembers through its fight, as the `s` its hooks are given. */
export function keep(es: EncSim, s: Json): void {
  es.enc.mech = { ...es.enc.mech, case: s };
}

/** A case's room as it is on this difficulty, whether or not you are in it. */
export function roomAt(content: Content, id: CaseId, difficulty: Difficulty): CaseRoom {
  const room = (caseDef(content, id).mech?.["case"] ?? {}) as CaseRoom;
  return difficulty === "hard" && room.hard !== undefined ? { ...room, ...room.hard } : room;
}

export const roomOf = (es: EncSim): CaseRoom => roomAt(es.game.content, es.enc.caseId, es.run.difficulty);

export function saysOf(es: EncSim): Says | null {
  return roomOf(es).says ?? null;
}

/** The people whose moves this room's rule says (`PatternDef.ruled`). Whoever else came along, the man more a kind of lead brings say, has moves of his own. */
export const ruledFoes = (es: EncSim): EnemyState[] => es.enc.enemies.filter((e) => enemyDef(es.game.content, e.enemy).pattern?.ruled === true);
export const isRuled = (es: EncSim, foe: EnemyUid): boolean => ruledFoes(es).some((e) => e.uid === foe);

/**
 * What somebody with moves of his own does while the place has him wait as it has its own people: nothing. Regression
 * (2026-12-24): the man more who comes with Cash Up Front hit from the back of the line on the stairs, where no card
 * reached him.
 */
export const WAITS = HESITATE.id;

/** His wait is over in the middle of a turn: he shows the next of his own moves. One stopped meanwhile stays stopped. */
export function waitsNoMore(es: EncSim, foe: EnemyUid): void {
  const e = enemyByUid(es, foe);
  if (e?.intent?.action !== WAITS) return;
  // Played ahead, as the front men fall at the end of your turn, a pick still to be rolled is nobody's to say.
  if (es.run.ahead === true && nextOf(es, e) === null) return foundOutLater(es, "case");
  const stopped = e.intent.hesitate;
  showEnemyIntent(es, foe, es.enc.turn + (e.justIn ? 1 : 0));
  if (stopped) hesitate(es, foe);
}
