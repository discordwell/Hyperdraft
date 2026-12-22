// A card's words. Each side of a card is a sentence with places in it, and each place is filled from the card's own
// data, so a number is written once. In the hand a place says what it comes to now.
//
//   $0      what the first thing the card does comes to: "4 damage, 3 more for each energy left"
//   #0      its number alone; @0 when a line comes: "Next turn", "Each of your next 2 turns"
//   $1.0    the first thing inside the second (a condition, a line, a repeat); $1!0 the first of its other branch
//   $t0.0   the first thing its first trigger does
//   ~it ~a  "it" or "a foe" in place of "the foe"; ~bare without whom it reaches; ~once without how often it lands

import type { Amount, CardDef, CardFace, CardNow, Count, DelayedEffect, Effect, EffectCtx, EncSim, Game, Op } from "../../../packages/core/src/index.ts";
import { computeHit, evalAmount, hitFactors, hitOn, mechHitBonus, partsInHand, statusTableOf, statusesOf } from "../../../packages/core/src/index.ts";
import type { CardData, CountOf } from "./kinds.ts";
import { MOULT } from "./kinds.ts";

type Slot = { readonly how: "$" | "#" | "@"; readonly of: "" | "t"; readonly path: readonly string[]; readonly as: string | null };
/** The fight as a place's words begin, and what is played there; `known` false where a number can no longer be told. */
type Now = { readonly es: EncSim; readonly ctx: EffectCtx; readonly known: boolean; /** What each hit of the card lands for, where one foe takes them all. */ readonly hits: readonly number[] };

const SLOT = /([$#@])(t?)(\d+(?:[.!]\d+)*)(?:~(\w+))?/g;

export function cardWords(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  if (card.type === "junk") return null;
  const side = tier > 0 ? 1 : 0;
  const data = card.mech?.[MOULT] as unknown as CardData | undefined;
  if (data === undefined) return null;
  const printed = side === 1 ? card.upgraded : card.base;
  const face = game.rules.mechanics.defining.face?.({ relics: held ?? now?.run.relics ?? [] } as never, card.id, printed) ?? printed;
  const parts = now?.fight != null && now.inHand !== null ? partsInHand(now.fight, now.inHand) : null;
  const at = (k: number): Now | null => {
    const c = parts?.(k).combat;
    return c == null ? null : { es: c.es, ctx: c.ctx, known: c.countsUnknown !== true, hits: c.es.enc.enemies.length === 1 ? (c.landed ?? []).map((h) => h.amount) : [] };
  };
  const words = data.says[side].replace(SLOT, (_all, how: Slot["how"], of: Slot["of"], path: string, as: string | undefined) => {
    const steps = path.split(/(?=[.!])/);
    const op = opAt(of === "t" ? "triggers" : face.effect, steps, card, side);
    return fill({ how, of, path: steps, as: as ?? null }, op, of === "" ? at(Number(steps[0])) : null);
  });
  return [has(face, "pocket") ? "Stays." : "", words, has(face, "exhaust") ? "Gone once played." : "", has(face, "fleeting") ? "Gone when your turn ends." : ""].filter((w) => w !== "").join(" ");
}
const has = (face: CardFace, word: CardFace["keywords"][number]): boolean => face.keywords.includes(word);

function opAt(from: Effect | "triggers", steps: readonly string[], card: CardDef, side: 0 | 1): Op {
  let effect: Effect = from === "triggers" ? [] : from;
  let op: Op | undefined;
  let rest = steps;
  if (from === "triggers") {
    if (card.type !== "habit") throw new Error(`${card.name} is no Power`);
    effect = (side === 1 ? card.upgraded : card.base).passives.triggers[Number(steps[0])]?.effect ?? [];
    rest = steps.slice(1);
  }
  for (const step of rest) {
    if (op !== undefined) effect = step.startsWith("!") ? (op.op === "if" ? op.else : []) : op.op === "if" ? op.then : op.op === "delay" || op.op === "repeat" ? op.effect : [];
    op = effect[Number(step.replace(/[.!]/, ""))];
    if (op === undefined) throw new Error(`${card.name} says ${steps.join("")}, and does no such thing`);
  }
  return op!;
}

/** What each count is called: "for each <each>", "equal to <equal>". */
const EACH: Partial<Record<CountOf, string>> = {
  might: "Might", limbsLost: "limb you have lost", limbsLeft: "limb you have", moults: "moult this fight", moultsNow: "moult this turn", grips: "limb holding on", slips: "hit that will miss",
};
const EQUAL: Partial<Record<CountOf, string>> = {
  might: "your Might", holds: "what your shell holds", room: "what your shell could still take", shedNow: "the Shell you shed this turn", shedLast: "the Shell you last shed", shedMost: "the most Shell you shed at once this fight",
  dropped: "the Shell you lost", cast: "the Shell in your cast", standing: "the Shell in your standing cast", came: "as much",
};
function each(of: Count): string {
  if (of.count === "mech") return EACH[of.of as CountOf] ?? of.of;
  if (of.count === "energy") return "energy left";
  if (of.count === "playedThisTurn") return "card you played this turn";
  if (of.count === "exhausted") return "card gone this fight";
  if (of.count === "inHand") return "other card in your hand";
  if (of.count === "enemies") return "foe";
  if (of.count === "statusStacks") return `${of.status === "bleeding" ? "Leaking" : of.status === "exposed" ? "Cracked" : of.status === "shaken" ? "Numb" : "Might"} on the foe`;
  return of.count;
}
function equal(of: Count): string | null {
  if (of.count === "block") return "your Shell";
  if (of.count === "blow") return "the damage the foe is showing";
  if (of.count === "blows") return "the damage every foe is showing";
  if (of.count === "statusStacks" && of.status === "bleeding") return of.target.sel === "subject" ? "its Leaking" : "the foe's Leaking";
  return of.count === "mech" ? (EQUAL[of.of as CountOf] ?? null) : null;
}

const number = (n: number, noun: Noun): string => noun(n);
type Noun = (n: number) => string;
const plain = (word: string): Noun => (n) => `${n} ${word}`;
const COUNTS: Readonly<Record<number, string>> = { 2: "twice", 3: "three times", 4: "four times", 5: "five times", 6: "six times" };
const cards: Noun = (n) => (n === 1 ? "a card" : `${n} cards`);

/** An amount in words: a number, or the rule it follows. `whom` stands between the number and the rest; `again` names what comes more of. */
function amount(a: Amount, noun: Noun, whom = "", again = ""): string {
  if (typeof a === "number") return `${number(a, noun)}${whom}`;
  const { base, per, of } = a;
  const word = noun(2).replace(/^2 /, "");
  // Might is in every blow once by itself, so a card that adds it twice more says three times.
  if (of.count === "mech" && of.of === "might" && noun(2).endsWith("damage")) return `${number(base, noun)}${whom}. Might counts ${COUNTS[per + 1] ?? `${per + 1} times`}`;
  const same = per === 1 ? equal(of) : null;
  if (same !== null) return base === 0 ? `${word} equal to ${same}${whom}` : `${number(base, noun)}${whom} plus ${same}`;
  return base === 0 ? `${number(per, noun)}${whom} for each ${each(of)}` : `${number(base, noun)}${whom}, ${per} more${again} for each ${each(of)}`;
}
/** How often a blow lands: " twice", ", once for each card you played this turn". */
function times(a: Amount, now: Now | null): string {
  const n = typeof a === "number" ? a : (now === null ? null : read(a, now));
  if (n !== null && (n > 0 || typeof a === "number")) return n === 1 ? "" : n === 2 ? " twice" : ` ${n} times`;
  const { base, of } = a as Exclude<Amount, number>;
  return base === 0 ? `, once for each ${each(of)}` : `, and again for each ${each(of)}`;
}

/** Whether an amount is the same whichever foe the card goes to. */
const aimless = (a: Amount): boolean => typeof a === "number" || !("target" in a.of) || (a.of.target.sel as string) !== "chosen";
/** What an amount comes to now: for a card not aimed yet, only where every foe gives the same. */
function read(a: Amount, now: Now, on: (n: number, foe: Now["ctx"]["target"]) => number = (n) => n, whole = false): number | null {
  if (!now.known) return null;
  const foes = whole || !aimless(a) ? now.es.enc.enemies.map((e) => e.uid) : [null];
  const all = new Set(foes.map((target) => on(evalAmount(now.es, a, { ...now.ctx, target }), target)));
  return all.size === 1 ? [...all][0]! : null;
}
/** A hit of `n` from this card as it would land on a foe, or on one with no marks. */
function lands(now: Now, n: number, foe: Now["ctx"]["target"]): number {
  const { es } = now;
  const on = foe === null ? {} : statusesOf(es, { unit: "enemy", uid: foe });
  const more = foe === null ? 0 : mechHitBonus(es, foe, now.ctx.source);
  const hit = computeHit(n + more, es.enc.player.statuses, on, now.ctx.source.src === "card" && now.ctx.source.attack, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  return foe === null ? hit : hitOn(es, { unit: "player" }, { unit: "enemy", uid: foe }, hit);
}

function damage(op: Extract<Op, { op: "damage" }>, now: Now | null): string {
  const whom = op.target.sel === "allEnemies" ? " to every foe" : op.target.sel === "subject" && aimless(op.amount) && typeof op.amount === "number" ? " to it" : "";
  const word = plain("damage");
  if (now === null) return amount(op.amount, word, whom) + times(op.times, null);
  // A shell that gives way between two hits: each number as it lands.
  if (new Set(now.hits).size > 1) return `${now.hits.slice(0, -1).join(", ")} and ${now.hits.at(-1)!} damage${whom}`;
  // Every foe gives the same number, or the card says what it does to one with no marks.
  const n = read(op.amount, now, (x, foe) => lands(now, x, foe), true) ?? (aimless(op.amount) ? read(op.amount, now, (x) => lands(now, x, null)) : null);
  const a = op.amount;
  if (n !== null && (n > 0 || typeof a === "number")) return `${n} damage${whom}${times(op.times, now)}`;
  return amount(typeof a === "number" ? lands(now, a, null) : a.base === 0 ? a : { ...a, base: lands(now, a.base, null) }, word, whom) + times(op.times, now);
}

const NOUNS: Partial<Record<Op["op"], Noun>> = { block: plain("Shell"), draw: cards, gainEnergy: plain("energy"), gainGrit: plain("Might") };
const MARK = { bleeding: "Leaking", exposed: "Cracked", shaken: "Numb", grit: "Might" } as const;

function fill({ how, as }: Slot, op: Op, now: Now | null): string {
  if (how === "@") return op.op === "delay" && (op.turns ?? 1) > 1 ? `Each of your next ${op.turns} turns` : "Next turn";
  const said = phrase(as === "once" && op.op === "damage" ? { ...op, times: 1 } : op, now, how === "#");
  if (as === "it") return said.replace("the foe's", "its").replace("the foe", "it");
  if (as === "a") return said.replace("the foe", "a foe");
  return as === "bare" ? said.replace(" to every foe", "") : said;
}

function phrase(op: Op, now: Now | null, bare: boolean): string {
  if (op.op === "damage") return bare ? String(op.amount) : damage(op, now);
  const a: Amount = op.op === "block" ? op.amount : op.op === "applyStatus" ? op.stacks : "n" in op ? op.n : 0;
  const noun = op.op === "applyStatus" ? plain(MARK[op.status as keyof typeof MARK]) : (NOUNS[op.op] ?? String);
  const whom = op.op === "applyStatus" && op.target.sel === "allEnemies" ? " to every foe" : "";
  const n = typeof a === "number" ? a : now === null ? null : read(a, now);
  if (bare) return String(n ?? a);
  // Where a count comes to nothing yet, the card says what it counts.
  return n === null || (n === 0 && typeof a !== "number") ? amount(a, noun, whom, op.op === "applyStatus" ? noun(2).slice(1) : "") : `${number(n, noun)}${whom}`;
}

/** A line of the Next turn list: when it comes, and what it does. */
export function lineWords(es: EncSim, line: DelayedEffect): string {
  const now: Now = { es, ctx: { source: line.source, target: null, subject: null, paired: false }, known: line.open !== true, hits: [] };
  const does = and(line.effect.map((op) => clause(op, now)));
  const left = line.turns ?? 1;
  const when = left > 1 ? `Each of your next ${left} turns` : "Next turn";
  return `${when}, ${does}.`;
}

const VERB: Partial<Record<Op["op"], string>> = { damage: "deal", block: "gain", draw: "draw", gainEnergy: "gain", gainGrit: "gain", applyStatus: "apply" };
function clause(op: Op, now: Now): string {
  if (op.op !== "repeat") return `${VERB[op.op] ?? op.op} ${phrase(op, now, false)}`;
  const what = and(op.effect.map((x) => clause(x, now)));
  return op.times === 1 ? what : `${what}, ${op.times} times`;
}
const and = (parts: readonly string[]): string => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)!}`);
