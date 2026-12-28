// A card in your hand as the screen shows it (rules 16 and 68). Unit:
// operations and text (U2).
//
// Each number is what playing the card now would do. The play runs on a copy,
// part by part, and each part is read from the state it starts in: the card
// has left the hand, its cost is paid, and the parts before it have happened.
// A part after one that waits for a choice (a scry, a card to Exhaust), meets
// cards the player has not seen (a draw from the unseen pile), or ends the
// encounter cannot be known now, so its counts print as their rule, and a
// scry there leaves out a bonus whose condition is read as it begins (Shiner's
// Paired cards in hand, which Crime Scene's own Put may take). A damage
// part also keeps the attacks the copy landed, so a hit that something between
// two hits changed (Lead Pipe's Grit on a kill) or that moved on to another
// enemy (rule 70's re-aim) shows as it lands (damage.ts); so does the one
// damage operation of the branch an "If" or "Paired:" part ran. A hit that
// lands after the copy met unseen cards between two hits (Back Alley Rules'
// draw on a kill) is not known either: the cards the copy drew are a guess,
// and a number that reads the hand would be the guess's. Such a part prints
// as its rule (the doubled pool's merge, 2026-12-20: Public Record beside Back
// Alley Rules listed five hits where three landed other). Where a part's hits
// are not listed and one of them moved on to another enemy, the target's own
// statuses are not what those hits meet, so the part reads with no target (the
// doubled pool's review, 2026-12-20: Sucker Punch beside Back Alley Rules read
// 4 three times and landed 4, 4 and 3).
//
// A card that targets is played on a copy for each enemy you could choose; a
// sentence every target agrees on is shown as it lands. Where they do not
// agree it is read with no target: a count of the target's as its rule in words
// ("plus 3 for each Bleeding on the target"), which is as true of each. Where
// that would say one bare number of them all, it says theirs from the least to
// the most (`leastToMost`). What it
// reads aimed at each of them goes beside it (`against`), for the card while it
// is aimed. A Habit's passive text and a Spent: text happen later, so their
// counts print as their rule too.

import type { Action } from "../actions.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import type { Effect, Op } from "../ops.ts";
import type { EffectCtx, GameState } from "../state.ts";
import type { EncSim, EventLog, Game, LandedHit, TextCtx } from "../rules.ts";
import { cloneState } from "../engine/clone.ts";
import { createLog } from "../engine/log.ts";
import { defOf, encSim } from "../engine/lookup.ts";
import { faceNow, namesChosen, needsTarget, playedEffect, startCardPlay, targetsOf } from "../engine/encounter.ts";
import { evalCondition, runEffect } from "../engine/interpreter.ts";
import { SCREEN_SEED, redrawPiles } from "../engine/public-sample.ts";
import { activeTriggers } from "../engine/triggers.ts";
import type { PartCtx } from "./render.ts";
import { allLess, cardText, countedSentences, effectSentences, opLess } from "./render.ts";
import { mechCardText } from "../mechanic.ts";

const quiet = createLog(false);

/** What a card reads aimed at one enemy, where that is not its text. */
export type TextAgainst = { readonly target: EnemyUid; readonly text: string };

/** A card in your hand in words. */
export type HandText = {
  /** Its numbers as playing it now would give them. */
  readonly text: string;
  /** What it reads aimed at each enemy it does otherwise to. */
  readonly against: readonly TextAgainst[];
  /**
   * The sentences of it whose number is counted off something, as printed ("Deal 15 damage, plus 3 for each Grit you have."),
   * for a screen to say where one asks: the number on the face is all that Grit and the rest make of it. Null when it has none.
   */
  readonly rule: string | null;
  /** Why it does less now than is printed on it: every part of it that does, for a screen to say beside the raised card. Null where none does. */
  readonly less: string | null;
};

const unnumbered = (text: string): string => text.replace(/\d+/g, "#");

/**
 * One sentence for what is said of several foes: each number that is another for one of them from the least to the most, "Deal 8 to 12
 * damage." Null where they say other words. Regression (a newcomer to a game, 2026-12-27): with two foes there a card said 8, the number
 * of neither's marks, and dealt 12.
 */
export function leastToMost(texts: readonly string[]): string | null {
  if (new Set(texts.map(unnumbered)).size !== 1) return null;
  const numbers = texts.map((t) => (t.match(/\d+/g) ?? []).map(Number));
  let k = 0;
  return texts[0]!.replace(/\d+/g, () => {
    const each = numbers.map((ns) => ns[k]!), least = Math.min(...each), most = Math.max(...each);
    k++;
    return least === most ? `${least}` : `${least} to ${most}`;
  });
}

/** A sentence for all it could be aimed at: `each` as aimed at one of them, `none` with nobody aimed at. */
function ofAll(none: string, each: readonly (string | undefined)[]): string {
  const said = each.filter((t) => t !== undefined);
  if (said.length < each.length || said.length === 0) return none;
  if (new Set(said).size === 1) return said[0]!;
  return unnumbered(none) === unnumbered(said[0]!) ? (leastToMost(said) ?? none) : none;
}

export function handCardText(es: EncSim, uid: CardUid): HandText {
  const def = defOf(es.game, es.run, uid);
  const tier = es.run.deck[uid]?.tier ?? 0;
  // A card a module fires has the module's words (X4b): its face's operations are not what it does.
  const words = mechCardText(es.game, def, tier, es.run.relics, { run: es.run, fight: es, inHand: uid, card: uid });
  if (words !== null) return { text: words, against: [], rule: null, less: null };
  const upgraded = tier > 0;
  const later: TextCtx = { game: es.game, combat: { es, ctx: { source: { src: "card", card: uid, attack: def.type === "attack" }, target: null, subject: null, paired: false }, countsUnknown: true } };
  const face = faceNow(es, uid);
  if (face === null) return { text: cardText(later, def, upgraded), against: [], rule: null, less: null };
  const aimed = needsTarget(face);
  const parts = playParts(es, uid, null);
  const blind = effectSentences(parts, face.effect);
  const targets = aimed ? targetsOf(es, uid, face) : [];
  const each = aimed ? targets.map((target) => effectSentences(playParts(es, uid, target), face.effect)) : [blind];
  const body = blind.map((s, k) => ofAll(s, each.map((t) => t[k])));
  const text = cardText(later, def, upgraded, body);
  const against = targets.map((target, i) => ({ target, text: cardText(later, def, upgraded, each[i]!) })).filter((a) => a.text !== text);
  // One that already reads as printed says it itself; an attack that misses says other sentences, and none of this.
  const counted = countedSentences(face.effect);
  const printed = effectSentences(() => ({ game: es.game, combat: null }), face.effect);
  const rule = body.length !== printed.length ? [] : printed.filter((s, k) => counted[k]! && s !== body[k]);
  // One that does less than is printed on it says why. Regression (a player by thumb, 2026-12-28): of a card that drew
  // fewer and filled nothing only the first was explained.
  const less = allLess(face.effect.map((op, i) => opLess(parts(i), op)));
  const said = less === null ? rule : [...(rule.length > 0 ? rule : printed.filter((s, k) => s !== body[k])), less];
  return { text, against, rule: said.length === 0 ? null : said.join(" "), less };
}

/**
 * The fight as each part of a hand card's effect starts, were it played now on `target`, or with none: what a module reads a
 * count from for the number on its card's face (mechanic.ts `cardText`, `CardNow`), so the number is what the play would read.
 * Past a part that waits for a choice, needs a target where none is named or meets a card not seen, the fight as that part
 * leaves it.
 */
export function partsNow(es: EncSim, uid: CardUid, target: EnemyUid | null = null): (part: number) => EncSim {
  const at = playParts(es, uid, target);
  return (part) => at(part).combat!.es;
}

/**
 * The same as text contexts, for a module that words its cards itself: who plays, whether a number can still be told
 * (`countsUnknown`), and the only enemy there is as the target, where there is one alone. `effect`: what the module would
 * make of the card's own as it is played (mechanic.ts `playing`), where that is another. `at`: aimed at this one, whoever else
 * stands there.
 */
export function partsInHand(es: EncSim, uid: CardUid, effect?: Effect, at?: EnemyUid): PartCtx {
  if (at !== undefined) return playParts(es, uid, at, effect);
  const face = faceNow(es, uid);
  const [only, ...others] = face !== null && needsTarget(face) ? targetsOf(es, uid, face) : [];
  return playParts(es, uid, only !== undefined && others.length === 0 ? only : null, effect);
}

/**
 * Whether what comes of an action that draws turns on the cards it draws: something you have pays for a pair among them
 * (Connections, the Matchbook), or it plays a card with a part that counts something or hangs on an "if" once the play has
 * met some of them (The Whole Story's Fill, after its draw).
 */
export function turnsOnUnseen(game: Game, state: GameState, action: Action): boolean {
  const es = encSim({ game, state, log: quiet });
  if (activeTriggers(es).some((t) => t.trigger.on === "cardDrawnPaired")) return true;
  const face = action.t === "play" ? faceNow(es, action.card) : null;
  if (action.t !== "play" || face === null) return false;
  const at = playParts(es, action.card, action.target);
  const reads = (op: Op): boolean => /"per":|"cond":"(?!paired")/.test(JSON.stringify(op));
  return playedEffect(es, face).some((op, i) => at(i).combat?.countsUnknown === true && reads(op));
}

/**
 * Plays the card on a copy aimed at `target` and returns, for each part of
 * its effect, the TextCtx of the state that part starts in, and for a damage
 * part the attacks it landed. The copy's hidden parts are drawn again from
 * public information, so nothing it reads is hidden.
 */
function playParts(es: EncSim, uid: CardUid, target: EnemyUid | null, made?: Effect): PartCtx {
  const state = cloneState(es.state, es.game);
  redrawPiles(state, SCREEN_SEED);
  // During the play only the card's own hits are attacks (rule 64): a relic's or a Habit's damage is not.
  let landed: LandedHit[] | null = null;
  // The hidden piles as the part being run started, and whether one of its hits landed after they moved.
  let before = { unseen: 0, shuffles: 0 };
  let hitUnseen = false;
  const log: EventLog = {
    enabled: true,
    emit(e) {
      if (landed === null || e.e !== "hit" || !e.attack || e.target.unit !== "enemy") return;
      if (sim.enc.piles.unseen.length < before.unseen || sim.enc.shuffles !== before.shuffles) hitUnseen = true;
      const hit = e.target.uid;
      // A hit is emitted before the HP it takes, so its target is still on the board.
      landed.push({ target: hit, amount: e.amount, on: { ...sim.enc.enemies.find((x) => x.uid === hit)!.statuses } });
    },
    open() {},
    close() {},
    take: () => [],
  };
  const sim = encSim({ game: es.game, state, log });
  // A choice pending for another card: the copy plays this one as if that one were done.
  sim.enc.pending = null;
  sim.enc.piles.resolving = null;
  const { face, ctx } = startCardPlay(sim, uid, target);
  // The effect the play runs (a relic's scry after a Drink card's, form F6): its printed parts come first, so each is read
  // as the play reads it.
  const effect = made ?? playedEffect(sim, face);
  const at: TextCtx[] = [];
  // A module's step of the play may have ended the fight before the card's own words.
  let unknown = sim.enc.outcome !== null;
  effect.forEach((op, i) => {
    // After the play stopped being known nothing more runs, so each later part reads the copy as it stands.
    if (unknown) {
      at.push({ game: es.game, combat: { es: sim, ctx, countsUnknown: true } });
      return;
    }
    // The last part runs only for the hits a damage part lands: nothing after it reads it.
    const hitsIn = op.op === "damage" || op.op === "if" || op.op === "repeat";
    if (i === effect.length - 1 && !hitsIn) {
      at.push({ game: es.game, combat: { es: sim, ctx } });
      return;
    }
    const here = encSim({ game: es.game, state: cloneState(sim.state, es.game), log: quiet });
    before = { unseen: sim.enc.piles.unseen.length, shuffles: sim.enc.shuffles };
    hitUnseen = false;
    // The damage operation whose hits this part lands, read before it runs as the `if` reads its condition.
    const by = landedBy(sim, op, ctx);
    landed = hitsIn ? [] : null;
    runEffect(sim, [op], ctx, null);
    const hits: readonly LandedHit[] = landed ?? [];
    landed = null;
    // With no target, a part on the target did nothing here, so neither it nor what comes after it is known.
    const blind = target === null && namesChosen(op);
    // A hit landed after unseen cards were met: the part's counts are not known, and its hits are not listed.
    const listed = !hitUnseen && !blind && by !== null;
    // A hit not listed that moved on to another enemy did not meet the target's statuses: the part reads with no target.
    const moved = !listed && target !== null && hits.some((h) => h.target !== target);
    const partCtx = moved ? { ...ctx, target: null } : ctx;
    at.push({ game: es.game, combat: listed ? { es: here, ctx, landed: hits, landedBy: by } : { es: here, ctx: partCtx, ...(hitUnseen ? { countsUnknown: true } : {}) } });
    const enc = sim.enc;
    unknown = blind || enc.pending !== null || enc.outcome !== null || enc.piles.unseen.length < before.unseen || enc.shuffles !== before.shuffles;
  });
  return (i) => ({ ...at[i]!, inHand: true });
}

/**
 * The damage operation a part's hits come from: the part, or the one damage operation of the branch an `if` part runs
 * now (By the Book's second 8, Blackjack's Paired three) or of what a `repeat` part does again and again (Sucker Punch,
 * upgraded). Null for any other part, and for a branch with more than one damage operation, or an `if` of its own, whose
 * hits the list could not tell apart.
 */
function landedBy(es: EncSim, op: Op, ctx: EffectCtx): Op | null {
  if (op.op === "damage") return op;
  if (op.op !== "if" && op.op !== "repeat") return null;
  const branch = op.op === "repeat" ? op.effect : evalCondition(es, op.cond, ctx) ? op.then : op.else;
  const damage = branch.filter((o) => o.op === "damage");
  return damage.length === 1 && !branch.some((o) => o.op === "if") ? damage[0]! : null;
}
