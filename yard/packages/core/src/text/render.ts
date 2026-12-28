// Text rendered from data: cards, relics, pattern actions. Each clause comes
// from the operation's own `text` function (rules.ts OpModule), so text cannot
// disagree with behaviour. Unit: operations and text (U2).
//
// Card text order: "Pocket." first, then the effect's sentences, then "Has
// Both." and "Spent: <clauses>." (V18), then Habit passives, then "Exhaust."
// last. Consecutive applyStatus operations
// on one target join into one sentence ("Apply 2 Shaken and 2 Exposed to all
// enemies."). An `if` on `paired` with an else renders "<else>. Paired: <then>
// instead."; without else, "Paired: <then>."; a then-branch repeating the
// previous operation renders "<verb> ... again". The bible's section 6 tables
// are the expected output (content-noir's text test).
//
// Keyword operations (Fill, Drink, Rewrite, Advance) keep their capital
// mid-sentence, as the bible prints "At the start of each encounter, Fill 1."
// Relic and Habit text lists static modifiers first, then triggers, as Gin
// Mill's "Gain 1 more energy each turn. At the start of each encounter, ...".
// Intents speak about the actor ("gains 10 Block", "2 damage to you"); an
// action that is one attack reads "Bite 2", a Scene action that only brings
// enemies reads as the arrival ("1 Sewer Rat arrives", section 7.2), and any
// other "Name: what it does", an enemy's arrival included ("Call the Boys:
// 1 Goon arrives", section 6.4).

import type { ActionDef, CardDef, CardFace, JunkCardDef, RelicDef } from "../content.ts";
import { dealRule } from "../content.ts";
import type { ApplyStatusOp, Condition, Effect, EconomyField, Op, OpKind, Passives, Trigger, StaticMod } from "../ops.ts";
import type { TextCtx } from "../rules.ts";
import type { RunState } from "../state.ts";
import type { EnemyId } from "../ids.ts";
import { countedOnAll, doubles, statusGroupText } from "../ops/applyStatus.ts";
import { attackNow, hitWordsText, shownAttack, sizedByWords } from "../ops/attack.ts";
import { andList, capitalize, comparePhrase, equalPhrase, midSentence, plural, quantity, saysEqual, sentence, shownAmount, gameStatusName, times, voiceOf, withVoice } from "./grammar.ts";
import { hitsNobody } from "../engine/drunk.ts";
import { energySaid } from "../engine/energy.ts";
import type { StatusKey } from "../statuses.ts";
import type { Sym } from "../symbols.ts";
import { SYMBOLS } from "../symbols.ts";
import { symbolsSeen } from "../engine/triggers.ts";
import { hitBonusStatus, statusKit, statusTableOf } from "../statuses.ts";
import type { Words } from "./words.ts";
import { mechCardText, moduleRelicText } from "../mechanic.ts";
import { blockWord, defeatedWord, encounterWord, moneyWord, relicWord, sumSaid, wordsOf } from "./words.ts";
import { papersSaid } from "./things.ts";
import { mulBps } from "../math.ts";
import { healsNoneFrom, restOn } from "../run/economy.ts";
import { dealtBoss } from "../run/flags.ts";
import { kitHolds } from "../run/kit.ts";
import { arriving } from "../engine/forecast.ts";
import { enemyDef } from "../engine/lookup.ts";
import { walkMove } from "../engine/walk.ts";

/** Whether a status lasts the encounter (ticks never). */
function lasts(tc: TextCtx, id: StatusKey): boolean {
  return statusKit(statusTableOf(tc.game)).byId.get(id)?.ticks === "never";
}

/**
 * The text of a card face, as the bible's tables print it ("Scry 3. Draw 1
 * card."). `body` replaces the effect's sentences when they were read part
 * by part (a card in hand, text/hand.ts).
 */
export function cardText(tc: TextCtx, def: CardDef, upgraded: boolean, body?: readonly string[]): string {
  if (def.type === "junk") {
    // The hard setting's junk says why it is in the deck, where the game words it (ask beast T7-junk-words); a junk card
    // the content says the purpose of says it after its rule (JunkCardDef.says).
    const w = wordsOf(tc.game);
    const rule = def.id === tc.game.content.hardJunk && w.hardJunk !== undefined ? w.hardJunk : [w.unplayed, junkText(def.leaves, w, dealRule(tc.game, "thrownIsGone") === true ? w.thrownTakenBy : undefined)].filter((x) => x !== undefined).join(" ");
    const asks = def.lastBossAsks === undefined ? "" : ` While it's in your deck, ${papersSaid(def.lastBossAsks)}.`;
    return `${rule}${asks}${def.says === undefined ? "" : ` ${def.says}`}`;
  }
  const face = upgraded ? def.upgraded : def.base;
  const parts: string[] = [];
  if (face.keywords.includes("pocket")) parts.push("Pocket.");
  if (face.keywords.includes("steady")) parts.push("Never misses.");
  parts.push(body === undefined ? effectText(tc, face.effect, face) : body.join(" "));
  if (face.returns === "stepFilled") parts.push("Whenever a step fills, this comes back to your hand and costs nothing until you use it.");
  if (face.keywords.includes("both")) parts.push("Has Both.");
  // Before what it does when spent, which it may do however often it was played.
  if (face.keywords.includes("onceATurn")) parts.push("Once a turn.");
  if (face.spent !== undefined && face.spent.length > 0) parts.push(`Spent: ${clauses(withVoice(tc, "you"), face.spent)}.`);
  if (face.held !== undefined) parts.push(face.held.length === 0 ? "Gone when your turn ends." : `Still in your hand when your turn ends: ${clauses(withVoice(noAttack(tc), "you"), face.held)}.`);
  if (def.type === "habit") parts.push(passivesText(tc, (upgraded ? def.upgraded : def.base).passives));
  if (face.keywords.includes("exhaust")) parts.push(`${wordsOf(tc.game).exhaust ?? "Exhaust"}.`);
  return parts.filter((p) => p !== "").join(" ");
}

/** What a held card does is no attack (engine/held.ts), so your Grit is not in its number. */
function noAttack(tc: TextCtx): TextCtx {
  const combat = tc.combat;
  if (combat === null || combat.ctx.source.src !== "card") return tc;
  const ctx = { ...combat.ctx, source: { ...combat.ctx.source, attack: false } };
  return { ...tc, combat: { ...combat, ctx } };
}

/** `taker`: what takes a card thrown away out of the deck for good, in a deal that has it. */
function junkText(leaves: JunkCardDef["leaves"], w: Words, taker?: string): string {
  switch (leaves) {
    case "encounter":
      return `Leaves your deck when the ${encounterWord(w)} ends.`;
    case "act":
      return `Leaves your deck when ${w.bossBeaten}.`;
    case "never":
      return taker === undefined ? "Can never be removed." : `Stays in your deck until ${taker} takes it out.`;
    case "shop":
      return `Stays in your deck until the ${w.dayOffAction.fence}${taker === undefined ? "" : ` or ${taker}`} takes it out.`;
  }
}

/**
 * A card's text at a tier: the words of the module that fires it (mechanic.ts Mechanic.cardText, X4b), or else the
 * chassis's from its face, the upgraded face from tier 1. Every screen that prints a card reads it here.
 */
export function cardTextAt(tc: TextCtx, def: CardDef, tier: number, body?: readonly string[]): string {
  const es = tc.combat?.es;
  const own = tc.combat?.ctx.source;
  const now = tc.now ?? (es === undefined ? undefined : { run: es.run, fight: es, inHand: null, ...(own?.src === "card" ? { card: own.card } : {}) });
  return mechCardText(tc.game, def, tier, tc.relics ?? es?.run.relics, now) ?? cardText(tc, def, tier > 0, body);
}

/**
 * An upgraded face as the bible prints it: cardText of the upgrade, prefixed
 * with "Costs N." when the cost differs from the base ("Costs 0. Draw 2 cards.").
 */
export function upgradeText(tc: TextCtx, def: CardDef): string {
  const text = cardText(tc, def, true);
  if (def.type === "junk" || def.upgraded.cost === def.base.cost) return text;
  return `Costs ${def.upgraded.cost}. ${text}`;
}

/** The sentences of an effect, joined with spaces. */
export function effectText(tc: TextCtx, effect: Effect, _face: CardFace | null): string {
  return effectSentences(() => tc, effect).join(" ");
}

/** The TextCtx each top-level part of an effect is read with, by the part's index. */
export type PartCtx = (part: number) => TextCtx;

/**
 * The sentences of an effect, one for each operation or run of statuses on
 * one target, each part read with its own TextCtx: a card in hand reads each
 * part from the state that part starts in (rule 68).
 */
export function effectSentences(at: PartCtx, effect: Effect): string[] {
  const out: string[] = [];
  let prev: Op | null = null;
  const parts = effect.length > 0 && nobody(at(0)) ? missedParts(effect) : effect.map((op, part) => ({ op, part }));
  const tcOf = (i: number): TextCtx => at(parts[i]!.part);
  for (const item of groups(parts.map((p) => p.op))) {
    if (item.kind === "statuses") {
      out.push(sentence(statusGroupText(tcOf(item.at), item.ops, (k) => tcOf(item.at + k))));
      prev = item.ops[item.ops.length - 1]!;
      continue;
    }
    const op = item.op;
    const tc = tcOf(item.at);
    out.push(op.op === "if" ? ifSentence(tc, op, prev) : sentence(opText(tc, op)));
    prev = op;
  }
  return out;
}

const nobody = (tc: TextCtx): boolean => tc.combat !== null && hitsNobody(tc.combat.ctx);

/** For each of those sentences, whether a number in it is counted off something (ops.ts `Amount`), and so moves as you play. */
export const countedSentences = (effect: Effect): boolean[] => groups(effect).map((g) => /"per":/.test(JSON.stringify(g.kind === "statuses" ? g.ops : g.op)));

/**
 * What is left of an attack that will miss (rule 167), each operation with its part: "miss" once, where its first damage
 * stands, and the rest of what it does. A hit after that one, and what waits for a hit to defeat somebody, say nothing.
 */
function missedParts(effect: Effect): { readonly op: Op; readonly part: number }[] {
  const out: { op: Op; part: number }[] = [];
  let said = false;
  effect.forEach((op, part) => {
    const hit = damageIn(op);
    if (hit !== null && !said) {
      said = true;
      out.push({ op: hit, part });
    }
    out.push(...unhit([op]).map((left) => ({ op: left, part })));
  });
  return out;
}

/** The first damage an operation deals at once: itself, or a part of either way of it. */
function damageIn(op: Op): Op | null {
  const within: Effect = op.op === "if" ? [...op.then, ...op.else] : op.op === "repeat" ? op.effect : [];
  return op.op === "damage" ? op : within.reduce<Op | null>((found, o) => found ?? damageIn(o), null);
}

/** The effect without its damage, and without what waits for that damage to defeat the target. */
function unhit(effect: Effect): Op[] {
  return effect.flatMap((op): Op[] => {
    if (op.op === "damage" || (op.op === "if" && op.cond.cond === "targetDefeated")) return [];
    if (damageIn(op) === null) return [op];
    if (op.op === "repeat") return [{ ...op, effect: unhit(op.effect) }].filter((o) => o.effect.length > 0);
    return op.op === "if" ? [{ ...op, then: unhit(op.then), else: unhit(op.else) }].filter((o) => o.then.length + o.else.length > 0) : [op];
  });
}

/** A foe's move in a fight: each part read from the state the parts before it leave (rule 68). Any other effect: as `tc` is. */
function movePartCtx(tc: TextCtx, effect: Effect): PartCtx {
  const combat = tc.combat;
  if (combat === null || combat.countsUnknown === true) return () => tc;
  const walk = walkMove(combat.es, combat.ctx, effect);
  return (part) => ({ ...tc, combat: { ...combat, es: walk(part) } });
}

/**
 * An effect as lower-case clauses in one sentence, joined with "and" ("gain 1
 * energy and draw 1 card"). With `orders`, they join as separate orders, with
 * a comma before "and", as section 6.5 prints a rival's result: "Rewrite step
 * 3 to 3 of book, and set *letter_burned*". In an intent the parts are what
 * the actor does: "gains 10 Block and 1 Grit", "2 damage and 2 Exposed on you".
 */
export function clauses(tc: TextCtx, effect: Effect, opts: { readonly orders?: boolean } = {}): string {
  const held = heldNow(tc, effect);
  if (held !== null) return held;
  const at = movePartCtx(tc, effect);
  const items = groups(effect), said = items.filter((item) => !comesToNobody(tc, item));
  // A foe's word to a module that comes to nothing as things stand is worded empty (Mechanic.enemyOp), and left out.
  const parts = (said.length > 0 ? said : items).flatMap((item) => (item.kind === "statuses" ? [statusGroupText(tc, item.ops, (k) => at(item.at + k))] : (otherMoves(tc, effect, item.at) ?? [opText(at(item.at), item.op)]))).filter((x) => x !== "");
  if (voiceOf(tc) === "you") {
    // An order after a clause that names its own subject says who does it (the doubled pool's review, 2026-12-20:
    // "Spent: your Drunk drops by 2 and gain 6 Block" reads "and you gain 6 Block").
    for (let i = 1; i < parts.length; i++) {
      if (parts[i - 1]!.startsWith(YOUR) && !parts[i]!.startsWith(YOUR)) parts[i] = `you ${parts[i]!}`;
    }
  }
  if (voiceOf(tc) === "you" && opts.orders === true && parts.length > 1) return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]!}`;
  if (voiceOf(tc) === "you") return andList(parts);
  // "gains 10 Block" and "gains 1 Grit" read "gains 10 Block and 1 Grit".
  for (let i = 1; i < parts.length; i++) {
    if (parts[i]!.startsWith(GAINS) && parts[i - 1]!.startsWith(GAINS)) parts[i] = parts[i]!.slice(GAINS.length);
  }
  return andList(parts);
}

/** A call nobody answers now, all of them being there: beside something else he does, it is not worth a word. */
const comesToNobody = (tc: TextCtx, item: Group): boolean =>
  item.kind === "op" && item.op.op === "summon" && tc.combat !== null && tc.combat.countsUnknown !== true && arriving(tc.combat.es, item.op) === 0;

/**
 * An enemy who changes two of his moves or more at once fights another way: the moves' names tell nobody anything who has
 * not seen them, and his pattern shows them. Said at the first of the changes, as one of them says it where one does,
 * nothing at the rest; null: any other part.
 */
function otherMoves(tc: TextCtx, effect: Effect, at: number): string[] | null {
  const changes = (op: Op): EnemyId | null => (op.op === "swapAction" && op.actor.actor === "enemy" ? op.actor.enemy : null);
  const who = changes(effect[at]!);
  const all = effect.filter((op) => changes(op) === who);
  if (who === null || all.length < 2) return null;
  const says = all.flatMap((op) => (op.op === "swapAction" && op.says !== undefined ? [op.says] : []))[0];
  return effect[at] === all[0] ? [says ?? `${midSentence(enemyDef(tc.game.content, who).name)} fights another way`] : [];
}

const GAINS = "gains ";
const YOUR = "your ";

/**
 * An actor's effect whose `if` on a run condition (a flag, a kit piece) stops a part now, read off the fight's state, as
 * a game whose words say so tells it (Words.heldParts "stopped"; ask delve T5-unless-held): what lands, then the reason
 * and what it stops ("gains 35 Guard and 4 Rise. The kit holds the bucket, which stops “mends 12”."). Only where the
 * condition holds and so stops a part: a condition that does not hold is said as before. Null where none is stopped.
 */
function heldNow(tc: TextCtx, effect: Effect): string | null {
  const es = tc.combat?.es;
  if (es === undefined || tc.combat?.countsUnknown === true || voiceOf(tc) !== "it" || wordsOf(tc.game).heldParts !== "stopped") return null;
  const at = effect.findIndex((op) => op.op === "if" && runConditionHolds(es, op.cond) !== null);
  if (at < 0) return null;
  const op = effect[at] as Extract<Op, { op: "if" }>;
  const holds = runConditionHolds(es, op.cond)!;
  // "unless C" holding C stops its `then`; "if C" holding C stops its `else`. The reason is C, said as a statement.
  const said = conditionText(tc, op.cond);
  const unless = said.startsWith("unless ");
  if (!(unless ? !holds : holds)) return null;
  const stopped = unless ? op.then : op.else;
  if (stopped.length === 0) return null;
  const taken = [...effect.slice(0, at), ...(unless ? op.else : op.then), ...effect.slice(at + 1)];
  const why = capitalize(said.slice(unless ? "unless ".length : said.startsWith("if ") ? "if ".length : 0));
  const lands = taken.length === 0 ? "nothing" : clauses(tc, taken), stops = clauses(tc, stopped);
  // What it stops may be a hit that lands no times now, which has no words.
  return stops === "" ? lands : `${lands}. ${why}, which stops “${stops}”`;
}

/** Whether a run condition holds now in the fight's state (a flag set or not, a kit piece held or not); null for any other. */
function runConditionHolds(es: NonNullable<TextCtx["combat"]>["es"], cond: Condition): boolean | null {
  if (cond.cond === "flag") return es.run.flags.includes(cond.flag) === cond.set;
  if (cond.cond === "piece") return kitHolds(es.run.kit, cond.kind) === cond.held;
  if (cond.cond === "boss") return dealtBoss(es.game, es.run, cond.case) === cond.is;
  return null;
}

/** How a condition opens a clause: "if it is turn 2", "unless the letter burned", "Paired:". */
export function conditionText(tc: TextCtx, cond: Condition): string {
  switch (cond.cond) {
    case "paired":
      return "Paired:";
    case "turnIs":
      return `if it is turn ${cond.turn}`;
    case "flag": {
      const meaning = tc.game.content.flags[cond.flag]?.meaning;
      return `${cond.set ? "if" : "unless"} ${meaning === undefined ? `${cond.flag} is set` : asClause(meaning)}`;
    }
    case "statusesOnEnemies": {
      const names = cond.statuses.map((x) => gameStatusName(tc.game, x));
      return names.length === 1 ? `if ${names[0]} is on at least one enemy` : `if ${andList(names)} are each on at least one enemy`;
    }
    case "hasMeter":
      return "if the rival's meter is not full";
    case "compare":
      if ("exactly" in cond) {
        if (cond.of.count === "energy") return `if you have exactly ${cond.exactly} energy`;
        if (cond.of.count === "playedThisTurn" && !cond.of.only && cond.exactly === 0) return "if you played no cards this turn";
        return `if ${equalPhrase(tc, cond.of)} is exactly ${cond.exactly}`;
      }
      if ("atMost" in cond && cond.atMost === 0 && cond.of.count === "playedThisTurn" && !cond.of.only) return "if this is the first card you play this turn";
      return "atLeast" in cond ? comparePhrase(tc, cond.of, cond.atLeast, true) : comparePhrase(tc, cond.of, cond.atMost, false);
    case "targetDefeated":
      return "if this defeats the target";
    case "targetAtMost":
      return `if the target has ${quantity(tc, cond.health, () => "health", { after: "or less" }).replaceAll("on the target", "on it")}`;
    case "targetHurt":
      return "if the target has half its health or less";
    case "targetAboutToAttack":
      return `if the target is ${cond.is ? "" : "not "}about to attack`;
    case "subjectHas":
      return `if it is ${subjectCard(cond.has)}`;
    case "stepDone":
      return "if that is how it closed";
    case "busy":
      return "if you played more cards this turn than there are enemies";
    case "passed":
      return "if the case was passed by fighting";
    case "piece":
      return `${cond.held ? "if" : "unless"} the kit holds the ${cond.kind}`;
    case "boss":
      return `${cond.is ? "if" : "unless"} ${tc.game.content.cases[cond.case]?.name ?? cond.case} is this run's`;
  }
}

/** F2's card: "a boot card", a card that shows a boot (a wild counts, rule 2), or "a Drink card". */
function subjectCard(has: Sym | "drink"): string {
  return has === "drink" ? "a Drink card" : `a ${has} card`;
}

/**
 * A flag's meaning is a sentence ("The butler burned the papers."); inside a condition it is a clause: no final period,
 * and a leading article, "Nobody" or "You" in lower case (Her Mark's words table, 2026-12-09, words its meanings to you:
 * "if you took a cufflink", never "if You took"). A calendar flag's meaning says what happened, then what it changes
 * ("The Ragman's men have Dot. One of them joins every case."): the clause is what happened, its first sentence (4d,
 * story's ask: "if the Ragman's men have Dot. One of them joins every case" read two sentences as one clause).
 */
/** Words that make a sentence of a flag's meaning: forms of be and have, and the common verbs a meaning says. */
const VERBS: ReadonlySet<string> = new Set(
  "is are was were be been has have had will can could would must know knows join joins show shows take takes took put puts taught lit shut shuts gave give gives saw see sees found find finds hold holds held keep keeps kept owe owes left leaves went goes came comes made makes said says told tells want wants wait waits lies lay stand stands stood run runs ran".split(" "),
);

/**
 * Whether a flag's meaning can stand as a clause after "if" or "unless" (`conditionText`): a sentence with a verb, "You
 * have Mr. Ashworth's letter.", where a name of a thing, "Mr. Ashworth's letter", read "If Mr. Ashworth's letter when the
 * fight starts" on the first game's wiki (Her Mark 4c's notes). A heuristic of words: a form of be or have, a common
 * verb, or a past in -ed. A meaning it refuses is given a verb, and the thing's name goes in the flag's `name`.
 */
export function standsAsClause(meaning: string): boolean {
  const letters = (w: string): string => [...w].filter((c) => (c >= "a" && c <= "z") || c === "'").join("");
  const words = meaning.toLowerCase().split(" ").map(letters);
  return words.some((w) => VERBS.has(w) || (w.length > 3 && w.endsWith("ed")));
}

/** A sentence as a clause inside another: its first sentence, no full stop, and a leading "The", "You" and the like in lower case. */
export function asClause(sentence: string): string {
  const first = firstSentence(sentence);
  const bare = first.endsWith(".") ? first.slice(0, -1) : first;
  return ["The ", "A ", "An ", "Nobody ", "Somebody ", "You ", "Word "].some((w) => bare.startsWith(w)) ? bare[0]!.toLowerCase() + bare.slice(1) : bare;
}

/** Titles and initials that end in a stop inside a sentence ("Mr. Ashworth's letter", "C. Ashworth's signature"). */
const NOT_AN_END = ["Mr", "Mrs", "Dr", "St"];

/** `text` up to the end of its first sentence: a stop and a space before a capital, after no title or initial. */
function firstSentence(text: string): string {
  for (let at = text.indexOf(". "); at !== -1; at = text.indexOf(". ", at + 1)) {
    const next = text.charAt(at + 2);
    if (next === "" || next !== next.toUpperCase() || next === next.toLowerCase()) continue;
    const word = text.slice(text.lastIndexOf(" ", at - 1) + 1, at);
    if (NOT_AN_END.includes(word) || (word.length === 1 && word === word.toUpperCase())) continue;
    return text.slice(0, at + 1);
  }
  return text;
}

/** `at`: the index in the effect of the group's first operation. */
type Group = { readonly kind: "op"; readonly op: Op; readonly at: number } | { readonly kind: "statuses"; readonly ops: readonly ApplyStatusOp[]; readonly at: number };

/** Splits an effect into single operations and runs of applyStatus on one target. */
function groups(effect: Effect): Group[] {
  const out: Group[] = [];
  effect.forEach((op, at) => {
    const last = out[out.length - 1];
    if (op.op === "applyStatus") {
      const apart = (o: ApplyStatusOp) => doubles(o) || countedOnAll(o) || typeof o.stacks !== "number";
      if (last?.kind === "statuses" && sameJson(last.ops[0]!.target, op.target) && ((!apart(op) && !apart(last.ops[0]!)) || (!doubles(op) && !doubles(last.ops[0]!) && sameJson(last.ops[0]!.stacks, op.stacks)))) {
        out[out.length - 1] = { ...last, ops: [...last.ops, op] };
      } else {
        out.push({ kind: "statuses", ops: [op], at });
      }
      return;
    }
    out.push({ kind: "op", op, at });
  });
  return out;
}

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function ifSentence(tc: TextCtx, op: Extract<Op, { op: "if" }>, prev: Op | null): string {
  const then = clauses(tc, op.then);
  // Both ways come to the same as it stands: it is said once, with no condition.
  if (op.else.length > 0 && clauses(tc, op.else) === then) return `${capitalize(then)}.`;
  // Only its other way does anything: "Unless the target has half its health or less, apply 6 Bleeding."
  if (op.then.length === 0) {
    const cond = conditionText(tc, op.cond);
    return `${cond.startsWith("unless ") ? cond.replace("unless ", "If ") : cond.replace("if ", "Unless ")}, ${clauses(tc, op.else)}.`;
  }
  if (op.cond.cond === "paired") {
    if (op.else.length === 0) {
      return `Paired: ${more(tc, op.then, prev) ?? then}.`;
    }
    return `${effectText(tc, op.else, null)} Paired: ${then} instead.`;
  }
  const cond = conditionText(tc, op.cond);
  const extra = more(tc, op.then, prev);
  // After a condition on the target, the clause calls it "it" (the doubled pool's review, 2026-12-20: "If the target
  // has 3 or more Shaken, make an enemy Hesitate" named one enemy two ways).
  const does = cond.includes(THE_TARGET) ? then.replace(MAKE_AN_ENEMY, "make it") : cond.includes(THE_METER) ? then.replace(THE_METER, "it") : then;
  const lead = `${capitalize(cond)}, ${extra ?? does}.`;
  return op.else.length === 0 ? lead : `${lead} Otherwise, ${clauses(tc, op.else)}.`;
}

const THE_TARGET = "the target";
const THE_METER = "the rival's meter";
/** changeIntent's clause on the chosen enemy (ops/changeIntent.ts). */
const MAKE_AN_ENEMY = "make an enemy";

/**
 * What an `if` adds to the operation right before it, said as more of the same: the same hit "again" or "twice more",
 * and "gain 2 more energy" after "Gain 2 energy". "Deal 8 damage. If ..., deal 8 damage" left it open whether the
 * second took the first's place. Null when the two are not one thing.
 */
function more(tc: TextCtx, then: Effect, prev: Op | null): string | null {
  const op = then[0];
  if (op === undefined || prev === null || op.op !== prev.op) return null;
  const rest = then.length === 1 ? "" : ` and ${clauses(tc, then.slice(1))}`;
  if (op.op === "damage" && prev.op === "damage") {
    if (prev.times !== 1 || !sameJson({ ...op, times: 1 }, prev) || typeof op.times !== "number") return null;
    // Hits that land otherwise than they read (Soldier Dace feels one a turn) are said as they land, not as the same again.
    if (tc.combat?.landed !== undefined) {
      const { landed: _landed, landedBy: _by, ...combat } = tc.combat;
      if (opText(tc, op) !== opText({ ...tc, combat }, op)) return null;
    }
    // Where the card misses and a miss hits the whole room twice, so do these: "deal 6 damage to all enemies 4 times more".
    const sweeps = tc.combat?.ctx.sweeps ?? 1, n = op.times * sweeps;
    const one = sweeps === 1 ? tc : { ...tc, combat: { ...tc.combat!, ctx: { ...tc.combat!.ctx, sweeps: 1 as const } } };
    return `${opText(one, { ...op, times: 1 })} ${n === 1 ? "again" : `${times(n)} more`}${rest}`;
  }
  const n = op.op === "block" ? op.amount : op.op === "draw" || op.op === "gainEnergy" || op.op === "gainGrit" ? op.n : null;
  return typeof n === "number" ? `${opText(tc, op).replace(` ${n} `, ` ${n} more `)}${rest}` : null;
}

/** Operations named by a bolded keyword of the rules; their clause keeps its capital. */
const KEYWORD_OPS: readonly OpKind[] = ["fill", "drink", "rewriteStep", "advance", "exhaustFromHand"];

/** One operation's clause, from its own module. */
function opText(tc: TextCtx, op: Op): string {
  const mod = tc.game.rules.ops[op.op] as { readonly text: (op: Op, tc: TextCtx) => string };
  const text = mod.text(op, tc);
  // Where a Rewrite is said as a person says it (Words.rewriteBy "name"), no keyword of the rules is in it.
  const keyword = KEYWORD_OPS.includes(op.op) && !(op.op === "rewriteStep" && wordsOf(tc.game).rewriteBy === "name");
  return keyword ? capitalize(text) : text;
}

/** Why an operation does less now than is printed, from its own module (`OpModule.less`). */
export const opLess = (tc: TextCtx, op: Op): string | null => (tc.game.rules.ops[op.op] as { readonly less?: (op: Op, tc: TextCtx) => string | null }).less?.(op, tc) ?? null;

/** The reasons of all its parts, each once, or null with none. */
export const allLess = (each: readonly (string | null)[]): string | null => [...new Set(each.filter((s) => s !== null))].join(" ") || null;

/** "Start each encounter with 1 Grit." / "Whenever you scry, scry 1 more." */
export function passivesText(tc: TextCtx, passives: Passives, run?: RunState): string {
  // Rule 29: at a limit of 1 one card is enough, so what lowers the limit and waits for that says so.
  const oneIsEnough = passives.statics.some((m) => m.mod === "spendLimitAlways" && m.delta < 0);
  return [...passives.statics.map((m) => staticText(tc, m, run)).filter((s) => s !== ""), ...passives.triggers.map((t) => triggerText(oneIsEnough ? { ...tc, oneIsEnough } : tc, t))].join(" ");
}

/** The turn's next card, said as a turn starts. */
const NEXT_PLAY = "the next card you play this turn";
const FIRST_PLAY = "the first card you play";

/** A trigger in words. What it does only on a condition is a sentence of its own: "..., gain 3 Block for each enemy about to attack. If no enemy is about to attack, draw 1 card." */
export function triggerText(now: TextCtx, trigger: Trigger): string {
  // It counts the hand and the room of a turn to come, never the ones you are looking at.
  const tc: TextCtx = trigger.on === "turnStart" && now.combat !== null ? { ...now, combat: { ...now.combat, countsUnknown: true } } : now;
  const at = trigger.effect.findIndex((op, i) => i > 0 && op.op === "if");
  if (at === -1) return triggerSentence(tc, trigger);
  const enemy = trigger.on === "anyStepFilled" || trigger.on === "meterFull";
  const rest = effectSentences(() => withVoice(tc, enemy ? "it" : "you"), trigger.effect.slice(at));
  // The first sentence has said the hand is drawn, and nothing is played before it.
  const said = trigger.on !== "turnStart" ? rest : rest.map((t) => t.replace("If your hand shows", "If it shows").replace(NEXT_PLAY, FIRST_PLAY));
  return [triggerSentence(tc, { ...trigger, effect: trigger.effect.slice(0, at) }), ...said].join(" ");
}

function triggerSentence(tc: TextCtx, trigger: Trigger): string {
  const enemy = trigger.on === "anyStepFilled" || trigger.on === "meterFull";
  const vtc = withVoice(tc, enemy ? "it" : "you");
  const body = clauses(vtc, trigger.effect);
  // "Whenever you spend a Paired card" and (F2) "Whenever you spend a boot card" carry their condition in the lead.
  const spent = trigger.on !== "cardSpent" ? null : trigger.when?.cond === "paired" ? "a Paired card" : trigger.when?.cond === "subjectHas" ? subjectCard(trigger.when.has) : null;
  const cond = trigger.when === null || spent !== null ? "" : `${conditionText(vtc, trigger.when)}, `;
  const only = trigger.effect.length === 1 ? trigger.effect[0] : undefined;
  const words = wordsOf(tc.game);
  switch (trigger.on) {
    case "encounterStart":
      // Grit lasts the encounter (rule 73), so gaining it at the start is starting with it.
      if (cond === "" && only?.op === "gainGrit") {
        const grit = hitBonusStatus(statusTableOf(tc.game));
        if (lasts(tc, grit)) return `Start each ${encounterWord(words)} with ${quantity(vtc, only.n, () => gameStatusName(tc.game, grit))}.`;
      }
      return `At the start of each ${encounterWord(words)}, ${cond}${body}.`;
    case "turnStart":
      if (trigger.when?.cond === "turnIs" && trigger.when.turn === 1 && only?.op === "giveBoth") return "On turn 1, the first card you play has Both.";
      if (words.encounter !== undefined && trigger.when?.cond === "turnIs") return `At the start of ${trigger.when.turn === 1 ? `each ${words.encounter}` : `turn ${trigger.when.turn}`}, ${body}.`;
      // It gives the turn's first card Both, and nothing is played before it.
      if (cond === "" && only?.op === "giveBoth") return "The first card you play each turn has Both.";
      // Turn-start effects run once the hand is drawn (rule 13), and one that reads the hand says so.
      const does = body.replace(NEXT_PLAY, FIRST_PLAY);
      if (readsHand(trigger)) return `Each turn, after you draw your hand, ${`${cond}${does}`.replaceAll("in your hand", "in it").replaceAll("your hand", "it")}.`;
      return `At the start of your turn, ${cond}${does}.`;
    case "cardDrawn":
      if (cond === "" && only?.op === "setPaired") return sentence(body);
      return `Whenever you draw a card, ${cond}${body}.`;
    case "cardDrawnPaired":
      // The card you draw and the one it pairs with both become Paired, and the hook is for the first alone (engine/pairs.ts).
      return `Whenever a card in your hand becomes Paired, ${cond}${body}. A pair you draw counts once.`;
    case "statusApplied": {
      const status = trigger.status === undefined ? "a status" : gameStatusName(tc.game, trigger.status);
      if (trigger.by === "enemy") return `Whenever an enemy applies ${status} to ${trigger.to === "enemy" ? "an enemy" : "you"}, ${cond}${body}.`;
      // Form F4 of the doubled pool: every card says it gains Grit, so the trigger on your Grit says so too.
      if (trigger.to === "player" && trigger.status !== undefined && trigger.status === hitBonusStatus(statusTableOf(tc.game))) return `Each time you gain any ${status}, ${cond}${body}.`;
      return trigger.to === "enemy"
        ? `Each time you apply ${trigger.status === undefined ? status : `any ${status}`} to an enemy, ${cond}${body}.`
        : `Whenever ${status} is applied to you, ${cond}${body}.`;
    }
    case "anyStepFilled":
      return `When any step fills, ${cond}${body}.`;
    case "meterFull":
      return `When the meter fills, ${cond}${body}.`;
    case "cardSpent":
      return `Whenever you spend ${spent ?? "a card"}, ${cond}${body}.`;
    case "symbolSpent":
      return `The first time you spend each symbol, ${cond}${body}${stillToCome(tc)}.`;
    case "turnEnd":
      return `At the end of your turn, ${cond}${body}.`;
    case "hunch":
      return `Whenever you get a Hunch, ${cond}${body}.`;
    case "floor":
      return `Whenever you spend ${(tc.game.content.tuning.floor ?? FLOOR).minSpent} or more cards${tc.oneIsEnough === true ? " (1 at a limit of 1)" : ""} and none fits, ${cond}${body}.`;
    case "symbolLost":
      return `Whenever a symbol you spend fits nothing, ${cond}${body}.`;
    case "drinkPlayed":
      if (trigger.when?.cond === "compare" && trigger.when.of.count === "drinksThisEncounter" && "exactly" in trigger.when && trigger.when.exactly === 1) return `The first time you play a Drink card in each ${encounterWord(words)}, ${body}.`;
      return `Whenever you play a Drink card, ${cond}${body}.`;
    case "pairedPlayed":
      return `Whenever you play a Paired card, ${cond}${body}.`;
    case "cardMissed":
      return `Whenever an Attack card misses, ${cond}${body}.`;
    case "scried":
      return `Whenever you scry, ${cond}${body}.`;
    case "enemyDefeated":
      return `Whenever an enemy ${defeatedWord(wordsOf(tc.game))} on your turn, ${cond}${body}.`;
    case "enemyArrived":
      return `Whenever an enemy arrives, ${cond}${body}.`;
    case "enemyAttacked":
      return `Whenever an enemy attacks you, ${cond}${body}.`;
    case "firstHit":
      return `The first time you are hit in a ${encounterWord(words)}, ${cond}${body} first.`;
    case "playerStepFilled":
      return `Whenever ${trigger.optional ? "the optional step" : "a step"} fills, ${cond}${body}.`;
    case "caseClosed":
      return `When you ${wordsOf(tc.game).winFight}, ${cond}${body}.`;
    case "mech":
      return `When ${trigger.ev}, ${cond}${body}.`;
  }
}

/** What a Habit in play still waits for a first of (the `symbolSpent` hook), in brackets; nothing for a card anywhere else. */
function stillToCome(tc: TextCtx): string {
  const es = tc.combat?.es;
  const source = tc.combat?.ctx.source;
  if (es === undefined || source?.src !== "card" || !es.enc.piles.habits.includes(source.card)) return "";
  const seen = symbolsSeen(es, { src: "habit", card: source.card });
  const left = SYMBOLS.filter((s) => !seen.includes(s));
  return left.length === 0 ? " (you have spent them all)" : ` (${andList(left)} still to come)`;
}

/** Rule 29's numbers where the content gives none. */
const FLOOR = { minSpent: 2, wilds: 1 };

/** Whether a trigger counts the cards in your hand, in its condition or its amounts. */
function readsHand(trigger: Trigger): boolean {
  const said = JSON.stringify([trigger.when, trigger.effect]);
  return said.includes('"count":"pairedInHand"') || said.includes('"in":"hand"');
}

/** `run`: the run it is said in, where a number is another one on Hard; absent, both settings are said. */
export function staticText(tc: TextCtx, mod: StaticMod, run?: RunState): string {
  const tuning = tc.game.content.tuning;
  switch (mod.mod) {
    case "symbolIsWild":
      return `Your ${mod.symbol} symbols are wild.`;
    case "scryBonus": {
      const more = `whenever you scry, scry ${mod.n} more`;
      return mod.when === undefined ? sentence(more) : `${capitalize(conditionText(tc, mod.when))}, ${more}.`;
    }
    case "hunchBonus":
      return `Each Hunch gives you ${mod.n} more ${mod.n === 1 ? "wild" : "wilds"}.`;
    case "drawPerTurn":
      return whileText(tc, mod.when, mod.delta < 0 ? `draw ${plural(-mod.delta, "fewer card", "fewer cards")} each turn` : `draw ${plural(mod.delta, "more card", "more cards")} each turn`);
    case "energyPerTurn":
      return whileText(tc, mod.when, `gain ${Math.abs(mod.delta)} ${mod.delta < 0 ? "less" : "more"} energy each turn`);
    case "spendLimitAlways": {
      const change = `your spend limit is ${Math.abs(mod.delta)} ${mod.delta < 0 ? "lower" : "higher"}`;
      return mod.when === undefined ? sentence(change) : `${capitalize(conditionText(tc, mod.when))}, ${change}.`;
    }
    case "firstDrinkFree":
      return `The first Drink card you play in each ${encounterWord(wordsOf(tc.game))} adds no Drunk.`;
    case "hunchThreshold":
      return mod.n > 5 ? "Hunch never happens." : `Hunch needs ${mod.n} different symbols, not ${tuning.hunch.threshold}.`;
    case "floorRule": {
      const parts: string[] = [];
      const floor = tuning.floor ?? FLOOR;
      if (mod.fits === true && mod.minSpent !== undefined) parts.push(`Spend just ${plural(mod.minSpent, "card", "cards")}, and you get ${plural(floor.wilds, "wild", "wilds")} with ${mod.minSpent === 1 ? "it" : "them"}.`);
      else if (mod.minSpent !== undefined) parts.push(`Spend just ${mod.minSpent === 1 ? "1 card that doesn't fit" : `${mod.minSpent} cards and none fits`}, and you get ${plural(floor.wilds, "wild", "wilds")} anyway.`);
      if (mod.wilds !== undefined) parts.push(`When you spend ${floor.minSpent} or more cards and none fits, you get ${plural(mod.wilds, "wild", "wilds")}, not ${floor.wilds}.`);
      return parts.join(" ");
    }
    case "endOfTurnExhaust":
      return `At the end of your turn, ${wordsOf(tc.game).exhaust ?? "Exhaust"} the leftmost card left in your hand.`;
    case "endOfTurnKeep":
      return keepText(mod);
    case "economy":
      return economyText(tc, mod, run);
    case "spendFromWindow":
      return "The front card of your window may be one of the cards you spend.";
    case "blockStays":
      return `Your ${blockWord(wordsOf(tc.game))} stays from turn to turn.`;
    case "enemyStatusesStay":
      return `${andList(statusKit(statusTableOf(tc.game)).sideEnd.map((d) => d.name))} on enemies do not drop.`;
    case "deadSpendWild":
      return "A card that lost its symbols can be spent, and shows 1 wild.";
    case "missPaid":
      return `When Drunk would make an Attack miss, it costs ${mod.extraCost} more energy and hits instead.`;
    case "drunkSweep":
      return `Whenever an Attack card misses, it hits all enemies${mod.times === 1 ? "" : ` ${times(mod.times)}`} instead.`;
    case "bribe":
      return `${capitalize(times(mod.times))} for each enemy, you may spend any card on it to make it Hesitate.`;
    case "roomCarry":
      return "Your unused spend limit carries over to your next turn.";
    case "energyCarry":
      return `Unused energy carries over to your next turn, up to ${mod.cap}.`;
    case "hideIntents":
      return "You cannot see enemy intents.";
    case "drinkScries":
      return `Whenever you play a Drink card, scry ${mod.n}.`;
    case "statusesStay":
      return mod.side === undefined ? "Statuses do not drop." : "Statuses on enemies do not drop.";
    case "arrivals":
      return mod.first === "never" ? "Nobody else comes in but whoever the case is about." : `You get ${mod.first.later === 1 ? "one more turn" : `${mod.first.later} more turns`} before anybody else comes in.`;
    case "staysDown":
      return "Whoever goes down stays down.";
    case "symbolTwice":
      return `Each ${mod.symbol} on your cards counts twice.`;
    case "newestInHand":
      return `You start every ${encounterWord(wordsOf(tc.game))} with your newest card in hand.`;
    case "hurtHitHalf":
      return "Enemies with half their health or less hit half as hard.";
    case "misfitsMatch":
      return "Two symbols that fit nothing make one that does.";
    case "blowsLate":
      return "You feel every blow a turn late.";
    // A module words its own standing rules and triggers (Mechanic.cardText, relicText).
    case "mech":
      return "";
  }
}

const whileText = (tc: TextCtx, when: Condition | undefined, does: string): string => (when === undefined ? sentence(does) : `${capitalize(conditionText(tc, when))}, ${does}.`);

/** V31's four texts. */
function keepText(mod: Extract<StaticMod, { mod: "endOfTurnKeep" }>): string {
  if (mod.which === "all" && mod.to === "hand") return "Your hand is not discarded at the end of your turn.";
  const one = mod.which === "leftmost" || mod.which === "rightmost";
  const cards =
    mod.which === "paired" ? "Paired cards left in your hand" : mod.which === "all" ? "the cards left in your hand" : `the ${mod.which} card left in your hand that is not Junk`;
  const where = mod.to === "hand" ? `${one ? "stays" : "stay"} in your hand` : `${one ? "goes" : "go"} on top of your draw pile instead of to your discard pile`;
  return `At the end of your turn, ${cards} ${where}.`;
}

/** V32's texts: the number as it now reads, against the content's. */
function economyText(tc: TextCtx, mod: Extract<StaticMod, { mod: "economy" }>, run?: RunState): string {
  const eco = tc.game.content.economy;
  const w = wordsOf(tc.game);
  const delta = mod.delta ?? 0;
  const base: Pick<Record<EconomyField, number>, "offerSize" | "studyUpgrades" | "offDutyPerAct" | "healAfterCase"> = {
    offerSize: eco.offerSize,
    studyUpgrades: eco.studyUpgrades,
    offDutyPerAct: eco.offDutyPerAct,
    healAfterCase: eco.healAfterCase.regular,
  };
  switch (mod.field) {
    case "offerSize":
      // Rule 100 (the one tuning, 2026-12-08): an elite's card choice is its take's two and offerSize more, so a change
      // of the size is said as the change ("1 fewer card"); "2 cards, not 3" was false for an elite's 4, not 5.
      if (mod.set !== undefined) return `Card rewards offer ${plural(mod.set, "card", "cards")} at their own odds.`;
      return `Card rewards offer ${plural(Math.abs(delta), `${delta < 0 ? "fewer" : "more"} card`, `${delta < 0 ? "fewer" : "more"} cards`)}.`;
    case "studyUpgrades": {
      const value = mod.set ?? base.studyUpgrades + delta;
      return `${w.dayOffName.study} upgrades ${plural(value, "card", "cards")}, not ${base.studyUpgrades}.`;
    }
    case "wholeOffer":
      return "You take every card of a reward, or none.";
    case "anyOffered":
      return "Of the cards of a reward you take as many as you like.";
    case "fixCopies":
      return "A card made better takes every copy of it along.";
    case "passRemoves":
      return "When you pass a card reward, take a card out of your deck.";
    case "passCosts":
      return `Each card you take out that way costs ${sumSaid(w, mod.set ?? delta)}.`;
    case "noRest":
      return "You cannot rest.";
    case "noFightGold":
      return `Fights pay no ${moneyWord(w)}.`;
    case "anyStop":
      return "On the map, you can go to any stop on the next row.";
    case "fenceRelics":
      return `${w.dayOffName.fence} has ${plural(Math.abs(delta), `more ${relicWord(w)}`, `more ${relicWord(w)}s`)} for sale.`;
    case "fenceLess":
      return `Everything at ${w.dayOffName.fence} costs ${delta}% less.`;
    case "fenceFirst":
      return `The first thing you buy on each visit to ${w.dayOffName.fence} costs ${delta}% less.`;
    case "restAndStudy":
      return `When you ${w.dayOffName.rest.toLowerCase()}, you also ${w.dayOffName.study.toLowerCase()}.`;
    case "goldTimes":
      return `Fights pay ${(mod.set ?? 1 + delta) * 2 === 1 ? "half" : `${mod.set ?? 1 + delta} times`} the ${moneyWord(w)}.`;
    case "leadLifespan":
      return `Leads stay open ${plural(Math.abs(delta), "day", "days")} ${delta < 0 ? "shorter" : "longer"}.`;
    case "offDutyPerAct": {
      // Regression (Harrow, six fights on Hard, 2026-12-25): Late Hours is offered before the page that says a closed case heals
      // nothing from Act 2 on, so nobody knew what a day off is worth there.
      // Offered once a closed case heals nothing already, that read as one more price of it (a newcomer, 2026-12-28).
      const none = run === undefined ? undefined : healsNoneFrom(tc.game.content, run.difficulty);
      const worth = run === undefined || none === undefined || run.act >= none ? "" : ` From Act ${none} on you heal no HP when you ${w.winFight}, only when you ${w.dayOffName.rest}.`;
      if (mod.set !== undefined) return `You may take ${plural(mod.set, w.dayOff, w.daysOff)} in each act.${worth}`;
      return `You may take ${plural(Math.abs(delta), `${delta < 0 ? "fewer" : "more"} ${w.dayOff}`, `${delta < 0 ? "fewer" : "more"} ${w.daysOff}`)} in each act.${worth}`;
    }
    case "healAfterCase":
      if (mod.set === 0) {
        // Regression (Harrow, a new player, 2026-12-28): Head Start was left lying for this price as Act 1 ended, and the page
        // after it said that nobody heals there any more.
        const none = run === undefined ? undefined : healsNoneFrom(tc.game.content, run.difficulty);
        return `You heal no HP when you ${w.winFight}${none === undefined ? "" : `, as always from Act ${none} on`}.`;
      }
      if (mod.set !== undefined) return `You heal ${mod.set} HP when you ${w.winFight}.`;
      return `You heal ${Math.abs(delta)} ${delta < 0 ? "less" : "more"} HP when you ${w.winFight}.`;
    case "restHeal": {
      // Nothing where it leaves the setting's own Rest as it is, and once where both settings have the same.
      const on = (difficulty: RunState["difficulty"]): string => {
        const own = restOn(eco, difficulty);
        const now = mod.set ?? own + delta;
        return now === own ? "" : `${w.dayOffName.rest} heals ${mulBps(100, now)}% of your HP, not ${mulBps(100, own)}%.`;
      };
      const [regular, hard] = run !== undefined ? [on(run.difficulty), on(run.difficulty)] : [on("regular"), on("hard")];
      return (regular === hard ? [["A", regular]] : [["On Regular a", regular], ["On Hard a", hard]]).flatMap(([begins, says]) => (says === "" ? [] : [`${begins} ${says}`])).join(" ");
    }
  }
}

/** `{next}` of a relic's words: the fights it is still good for, by the game's word for one. */
export const nextFights = (left: number, fight: string): string => (left === 1 ? `your next ${fight}` : `your next ${left} ${fight}s`);

/**
 * A relic's words: the pack's own, else its module's from its data (Mechanic.relicText), else its passives'. In the pack's
 * own words `{next}` is the fights it is still good for (`RelicDef.fights`): "your next case", "your next 2 boss cases";
 * `{energy 2}` is that much energy, or the money it is where cards are paid for in money, and `{drunk 2}` is being set to that
 * much Drunk, or to the least there is in a deal that knows one (`DealRules.drunkAtLeast`).
 * `run`: the run that holds it or is offered it (Mechanic.relicText).
 */
export function relicText(tc: TextCtx, def: RelicDef, left = def.fights ?? 1, run?: RunState): string {
  const w = wordsOf(tc.game);
  const sort = def.against === undefined ? undefined : w.sorts?.[def.against];
  const fight = `${sort === undefined ? "" : `${sort} `}${encounterWord(w)}`;
  return def.says?.replace("{next}", nextFights(left, fight)).replace(/\{energy (\d+)\}/, (_, n: string) => energySaid(tc.game, Number(n))).replace(/\{drunk (\d+)\}/, (_, n: string) => `${Math.max(Number(n), dealRule(tc.game, "drunkAtLeast") ?? 0)} Drunk`) ?? moduleRelicText(tc.game, def, run) ?? [passivesText(tc, def.passives, run), maxHpText(def.maxHp)].filter((s) => s !== "").join(" ");
}

/** The max HP a relic gives as it is taken (RelicDef.maxHp). */
const maxHpText = (n: number | undefined): string => (n === undefined ? "" : `Your max HP is ${Math.abs(n)} ${n < 0 ? "lower" : "higher"}.`);

/** An intent as shown: "Bite 2", "Size Up: gains 1 Grit", a Scene's "1 Sewer Rat arrives". With tc.combat, numbers include statuses (rule 47). */
export function actionText(tc: TextCtx, action: ActionDef, actor: "enemy" | "scene"): string {
  const vtc = withVoice(tc, "it");
  const effect = action.effect;
  const said = effect[0];
  if (said === undefined) return action.name;
  const first = said.op === "attack" && tc.combat !== null ? attackNow(tc.combat.es, said, tc.combat.ctx) : said;
  const fixed = effect.length === 1 && first.op === "attack" ? shownAmount(vtc, first.amount) : null;
  const hits = first.op === "attack" ? shownAmount(vtc, first.times) : null;
  if (first.op === "attack" && fixed !== null && hits !== null && !sizedByWords(vtc, first)) {
    return `${action.name} ${shownAttack(vtc, fixed, first.landed)}${hits === 1 && first.counting !== true ? "" : `x${hits}`}${hitWordsText(vtc, first)}`;
  }
  // A label of its own, so it opens with a capital: "1 Sewer Rat arrives", "The Peacoat arrives".
  if (actor === "scene" && effect.every((op) => op.op === "summon")) return capitalize(clauses(vtc, effect));
  const does = clauses(vtc, effect);
  return does === "" ? action.name : `${action.name}: ${does}`;
}
