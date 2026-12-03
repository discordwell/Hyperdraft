// Text rendered from data: cards, relics, pattern actions. Each clause comes
// from the operation's own `text` function (rules.ts OpModule), so text cannot
// disagree with behaviour. Unit: operations and text (U2).
//
// Card text order: "Both." and "Pocket." first, then the effect's sentences,
// then Habit passives, then "Exhaust." last. Consecutive applyStatus operations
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

import type { ActionDef, CardDef, CardFace, RelicDef } from "../content.ts";
import type { ApplyStatusOp, Condition, Effect, Op, OpKind, Passives, Trigger, StaticMod } from "../ops.ts";
import type { TextCtx } from "../rules.ts";
import { statusGroupText } from "../ops/applyStatus.ts";
import { shownAttack } from "../ops/attack.ts";
import { andList, capitalize, plural, quantity, sentence, shownAmount, statusName, voiceOf, withVoice } from "./grammar.ts";

/** The text of a card face, as the bible's tables print it ("Scry 3. Draw 1 card."). */
export function cardText(tc: TextCtx, def: CardDef, upgraded: boolean): string {
  if (def.type === "junk") return junkText(def.leaves);
  const face = upgraded ? def.upgraded : def.base;
  const parts: string[] = [];
  if (face.keywords.includes("both")) parts.push("Both.");
  if (face.keywords.includes("pocket")) parts.push("Pocket.");
  parts.push(effectText(tc, face.effect, face));
  if (def.type === "habit") parts.push(passivesText(tc, (upgraded ? def.upgraded : def.base).passives));
  if (face.keywords.includes("exhaust")) parts.push("Exhaust.");
  return parts.filter((p) => p !== "").join(" ");
}

function junkText(leaves: "encounter" | "act" | "never"): string {
  switch (leaves) {
    case "encounter":
      return "Leaves your deck when the encounter ends.";
    case "act":
      return "Leaves your deck when the act's boss case closes.";
    case "never":
      return "Can never be removed.";
  }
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
  const out: string[] = [];
  let prev: Op | null = null;
  for (const item of groups(effect)) {
    if (item.kind === "statuses") {
      out.push(sentence(statusGroupText(tc, item.ops)));
      prev = item.ops[item.ops.length - 1]!;
      continue;
    }
    const op = item.op;
    out.push(op.op === "if" ? ifSentence(tc, op, prev) : sentence(opText(tc, op)));
    prev = op;
  }
  return out.join(" ");
}

/**
 * An effect as lower-case clauses in one sentence. Orders join as separate
 * clauses, with a comma before "and", as section 6.5 prints a rival's result:
 * "Rewrite step 3 to 3 of book, and set *letter_burned*". In an intent the
 * parts are what the actor does: "gains 10 Block and 1 Grit", "2 damage and
 * 2 Exposed on you".
 */
export function clauses(tc: TextCtx, effect: Effect): string {
  const parts = groups(effect).map((item) => (item.kind === "statuses" ? statusGroupText(tc, item.ops) : opText(tc, item.op)));
  if (voiceOf(tc) === "you") return parts.length <= 1 ? (parts[0] ?? "") : `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]!}`;
  // "gains 10 Block" and "gains 1 Grit" read "gains 10 Block and 1 Grit".
  for (let i = 1; i < parts.length; i++) {
    if (parts[i]!.startsWith(GAINS) && parts[i - 1]!.startsWith(GAINS)) parts[i] = parts[i]!.slice(GAINS.length);
  }
  return andList(parts);
}

const GAINS = "gains ";

/** How a condition opens a clause: "if it is turn 2", "unless the letter burned", "Paired:". */
export function conditionText(tc: TextCtx, cond: Condition): string {
  switch (cond.cond) {
    case "paired":
      return "Paired:";
    case "turnIs":
      return `if it is turn ${cond.turn}`;
    case "flag": {
      const meaning = tc.game.content.flags[cond.flag]?.meaning ?? `${cond.flag} is set`;
      return `${cond.set ? "if" : "unless"} ${meaning}`;
    }
    case "statusesOnEnemies": {
      const names = cond.statuses.map(statusName);
      return names.length === 1 ? `if ${names[0]} is on at least one enemy` : `if ${andList(names)} are each on at least one enemy`;
    }
    case "hasMeter":
      return "if the rival's meter is not full";
  }
}

type Group = { readonly kind: "op"; readonly op: Op } | { readonly kind: "statuses"; readonly ops: readonly ApplyStatusOp[] };

/** Splits an effect into single operations and runs of applyStatus on one target. */
function groups(effect: Effect): Group[] {
  const out: Group[] = [];
  for (const op of effect) {
    const last = out[out.length - 1];
    if (op.op === "applyStatus") {
      if (last?.kind === "statuses" && sameJson(last.ops[0]!.target, op.target)) {
        out[out.length - 1] = { kind: "statuses", ops: [...last.ops, op] };
      } else {
        out.push({ kind: "statuses", ops: [op] });
      }
      continue;
    }
    out.push({ kind: "op", op });
  }
  return out;
}

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function ifSentence(tc: TextCtx, op: Extract<Op, { op: "if" }>, prev: Op | null): string {
  const then = clauses(tc, op.then);
  if (op.cond.cond === "paired") {
    if (op.else.length === 0) {
      const repeats = op.then.length === 1 && prev !== null && sameJson(op.then[0], prev);
      return repeats ? `Paired: ${then} again.` : `Paired: ${then}.`;
    }
    return `${effectText(tc, op.else, null)} Paired: ${then} instead.`;
  }
  const lead = `${capitalize(conditionText(tc, op.cond))}, ${then}.`;
  return op.else.length === 0 ? lead : `${lead} Otherwise, ${clauses(tc, op.else)}.`;
}

/** Operations named by a bolded keyword of the rules; their clause keeps its capital. */
const KEYWORD_OPS: readonly OpKind[] = ["fill", "drink", "rewriteStep", "advance"];

/** One operation's clause, from its own module. */
function opText(tc: TextCtx, op: Op): string {
  const mod = tc.game.rules.ops[op.op] as { readonly text: (op: Op, tc: TextCtx) => string };
  const text = mod.text(op, tc);
  return KEYWORD_OPS.includes(op.op) ? capitalize(text) : text;
}

/** "Start each encounter with 1 Grit." / "Whenever you scry, scry 1 more." */
export function passivesText(tc: TextCtx, passives: Passives): string {
  return [...passives.statics.map((m) => staticText(tc, m)), ...passives.triggers.map((t) => triggerText(tc, t))].join(" ");
}

export function triggerText(tc: TextCtx, trigger: Trigger): string {
  const enemy = trigger.on === "anyStepFilled" || trigger.on === "meterFull";
  const vtc = withVoice(tc, enemy ? "it" : "you");
  const body = clauses(vtc, trigger.effect);
  const cond = trigger.when === null ? "" : `${conditionText(vtc, trigger.when)}, `;
  const only = trigger.effect.length === 1 ? trigger.effect[0] : undefined;
  switch (trigger.on) {
    case "encounterStart":
      // Grit lasts the encounter (rule 73), so gaining it at the start is starting with it.
      if (cond === "" && only?.op === "gainGrit") return `Start each encounter with ${quantity(vtc, only.n, () => "Grit")}.`;
      return `At the start of each encounter, ${cond}${body}.`;
    case "turnStart":
      return `At the start of your turn, ${cond}${body}.`;
    case "cardDrawn":
      if (cond === "" && only?.op === "setPaired") return sentence(body);
      return `Whenever you draw a card, ${cond}${body}.`;
    case "cardDrawnPaired":
      return `Whenever a card you draw becomes Paired, ${cond}${body}.`;
    case "statusApplied":
      return trigger.to === "enemy"
        ? `Whenever you apply a status to an enemy, ${cond}${body}.`
        : `Whenever a status is applied to you, ${cond}${body}.`;
    case "anyStepFilled":
      return `When any step fills, ${cond}${body}.`;
    case "meterFull":
      return `When the meter fills, ${cond}${body}.`;
  }
}

export function staticText(tc: TextCtx, mod: StaticMod): string {
  switch (mod.mod) {
    case "symbolIsWild":
      return `Your ${mod.symbol} symbols are wild.`;
    case "drunkThreshold":
      return `Drunk lowers your spend limit by your Drunk minus ${mod.threshold}, not minus ${tc.game.content.economy.drunkFree}.`;
    case "scryBonus":
      return `Whenever you scry, scry ${mod.n} more.`;
    case "hunchBonus":
      return `Each Hunch gives you ${mod.n} more ${mod.n === 1 ? "wild" : "wilds"}.`;
    case "drawPerTurn":
      return mod.delta < 0
        ? `Draw ${plural(-mod.delta, "fewer card", "fewer cards")} each turn.`
        : `Draw ${plural(mod.delta, "more card", "more cards")} each turn.`;
    case "energyPerTurn":
      return `Gain ${Math.abs(mod.delta)} ${mod.delta < 0 ? "less" : "more"} energy each turn.`;
    case "spendLimitAlways":
      return `Your spend limit is ${Math.abs(mod.delta)} ${mod.delta < 0 ? "lower" : "higher"}.`;
    case "firstDrinkFree":
      return "The first Drink card you play in each encounter adds no Drunk.";
  }
}

export function relicText(tc: TextCtx, def: RelicDef): string {
  return passivesText(tc, def.passives);
}

/** An intent as shown: "Bite 2", "Size Up: gains 1 Grit", a Scene's "1 Sewer Rat arrives". With tc.combat, numbers include statuses (rule 47). */
export function actionText(tc: TextCtx, action: ActionDef, actor: "enemy" | "scene"): string {
  const vtc = withVoice(tc, "it");
  const effect = action.effect;
  const first = effect[0];
  if (first === undefined) return action.name;
  const fixed = effect.length === 1 && first.op === "attack" ? shownAmount(vtc, first.amount) : null;
  if (first.op === "attack" && fixed !== null) {
    const hits = first.times === 1 ? "" : `x${first.times}`;
    return `${action.name} ${shownAttack(vtc, fixed)}${hits}`;
  }
  if (actor === "scene" && effect.every((op) => op.op === "summon")) return clauses(vtc, effect);
  return `${action.name}: ${clauses(vtc, effect)}`;
}
