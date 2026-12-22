// A card's words. Each side of a card is its printed sentence with places in it, each filled from the card's own data, so
// a number is written once. On a page a place says what is printed; in the hand it says what playing the card now comes to.
//
//   #0       what the first thing the card does comes to, as it lands: "Deal 6 damage" is "Deal 9 damage" at 3 Might
//   =0       the same without what it counts: the 5 of "5 damage, and 3 more for each"
//   %0       what it comes to with what it counts, in brackets and in the hand alone: "equal to your Shell (18)"
//   *0       how often it lands, in brackets and in the hand alone: " (3 hits)"
//   %cast    one of the rule's own counts (kinds.ts `CountOf`) as the card is played, in brackets and in the hand alone
//   #1.0     the first thing inside the second (a condition, a line, a repeat); #1!0 the first of its other branch
//   #t0.0    the first thing its first trigger does
//   {a|b}    b in the hand once she has Might (nothing, where b is not there), since the number then has it in it; else a

import type { Amount, CardDef, CardFace, CardNow, DelayedEffect, Effect, EffectCtx, EncSim, EnemyUid, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { computeHit, defOf, evalAmount, evalCount, hitFactors, hitOn, legalActions, mechHitBonus, observe, partsInHand, statusTableOf, statusesOf, step, touchable } from "../../../packages/core/src/index.ts";
import type { CardData, CountOf } from "./kinds.ts";
import { MOULT } from "./kinds.ts";
import { asPaid, nextAttack, shellPrice, worse } from "./moult.ts";

/** The fight as a place's words begin, and what is played there. */
type Now = { readonly es: EncSim; readonly ctx: EffectCtx; /** What came before in the card waits for its foe to be chosen. */ readonly unknown: boolean };

const PLACE = /([#=%*])(t?)(\d+(?:[.!]\d+)*)|%([a-z]\w*)/gi;

export function cardWords(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  if (card.type === "junk") return null;
  const side = tier > 0 ? 1 : 0;
  const data = card.mech?.[MOULT] as unknown as CardData | undefined;
  if (data === undefined) return null;
  const printed = side === 1 ? card.upgraded : card.base;
  const face = game.rules.mechanics.defining.face?.({ relics: held ?? now?.run.relics ?? [] } as never, card.id, printed) ?? printed;
  // What it would say one better is a page's words.
  const fight = now?.fight != null && now.inHand !== null && now.fight.run.deck[now.inHand]?.tier === tier ? asPaid(now.fight, now.inHand) : null;
  const parts = fight === null ? null : partsInHand(fight, now!.inHand!);
  const at = (k: number): Now | null => {
    const c = parts === null || face.effect.length === 0 ? null : parts(Math.min(k, face.effect.length - 1)).combat;
    return c == null ? null : { es: c.es, ctx: c.ctx, unknown: c.countsUnknown === true };
  };
  const said = data.says[side].replace(/\{([^|}]*)(?:\|([^}]*))?\}/g, (_all, page: string, hand: string | undefined) => (fight === null || fight.enc.player.statuses.grit === 0 ? page : (hand ?? "")));
  const words = said.replace(PLACE, (_all, how: string | undefined, of: string, path: string, count: string | undefined) => {
    if (count !== undefined) {
      const start = at(0);
      return start === null ? "" : ` (${evalCount(start.es, { count: "mech", id: MOULT, of: count satisfies string as CountOf }, start.ctx)})`;
    }
    const steps = path.split(/(?=[.!])/);
    const op = opAt(of === "t" ? "triggers" : face.effect, steps, card, side);
    return fill(how as "#" | "=" | "%" | "*", op, of === "" ? at(Number(steps[0])) : null);
  });
  const shell = fight === null ? 0 : shellPrice(now!.fight!, now!.inHand!);
  return [has(face, "unplayable") ? "Can't be played." : "", has(face, "pocket") ? "Stays." : "", words, shell > 0 ? `Costs ${shell} Shell.` : "", fight !== null && card.type === "attack" ? twice(fight) : "", has(face, "exhaust") ? "Gone once played." : ""].filter((w) => w !== "").join(" ");
}
const has = (face: CardFace, word: CardFace["keywords"][number]): boolean => face.keywords.includes(word);

const OFTEN: Readonly<Record<number, string>> = { 1: "once", 2: "twice" };
const often = (n: number): string => OFTEN[n] ?? `${n} times`;
/** What something else has coming for the next attack. */
function twice(es: EncSim): string {
  const { happens, hits } = nextAttack(es);
  return [happens > 1 ? `Happens ${often(happens)}.` : "", hits > 1 ? `Hits ${often(hits)}.` : ""].filter((w) => w !== "").join(" ");
}

function opAt(from: Effect | "triggers", steps: readonly string[], card: CardDef, side: 0 | 1): Op {
  let effect: Effect = from === "triggers" ? [] : from;
  let op: Op | undefined;
  let rest = steps;
  if (from === "triggers") {
    if (card.type !== "habit") throw new Error(`${card.name} does not last`);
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

const amountOf = (op: Op): Amount => (op.op === "damage" || op.op === "block" ? op.amount : op.op === "applyStatus" ? op.stacks : "n" in op ? (op.n as Amount) : 0);
/** Her Might counts more than once in it: the number on the card is all of it. */
const byMight = (a: Amount): boolean => typeof a !== "number" && a.of.count === "mech" && a.of.of === ("might" satisfies CountOf);

function fill(how: "#" | "=" | "%" | "*", op: Op, now: Now | null): string {
  if (now?.unknown === true && (how === "*" || how === "%")) return "";
  if (how === "*") {
    const n = now === null || op.op !== "damage" ? null : same(op, now, (foe) => evalAmount(now.es, op.times, { ...now.ctx, target: foe }));
    return n === null ? "" : ` (${n} ${n === 1 ? "hit" : "hits"})`;
  }
  const a = amountOf(op);
  const base = typeof a === "number" ? a : a.base;
  if (now === null) return how === "%" ? "" : String(base);
  const plain = land(op, now, () => base)!;
  if (how === "=") return String(plain);
  const scaled = (foe: EffectCtx["target"]): number => evalAmount(now.es, a, { ...now.ctx, target: foe });
  const all = land(op, now, scaled);
  if (how === "#") return String(all ?? plain);
  // It comes to another number on each foe: every number there is.
  if (all === null && op.op === "damage") return ` (${[...new Set(foesOf(now).map((foe) => hits(now, scaled(foe), foe)))].join(" or ")})`;
  return all === null || (typeof a !== "number" && base > 0 && all === plain && !byMight(a)) ? "" : ` (${all})`;
}

const foesOf = (now: Now): EnemyUid[] => touchable(now.es).map((e) => e.uid);

/** What is said of every foe the thing may go to, where it is the same for all of them. */
function same(op: Op, now: Now, of: (foe: EffectCtx["target"]) => number): number | null {
  const aimed = now.ctx.target !== null && op.op === "damage" && op.target.sel === "chosen";
  const all = new Set((aimed ? [now.ctx.target] : foesOf(now)).map(of));
  return all.size === 1 ? [...all][0]! : all.size === 0 ? of(null) : null;
}

/** `n` of it as it lands now: a blow with her Might and the marks on both; Shell as far as there is room for it. */
function land(op: Op, now: Now, n: (foe: EffectCtx["target"]) => number): number | null {
  const ev = op.op === "mech" ? op.ev : null;
  if (op.op === "damage" || ev === "pierce" || ev === "pierceAll" || ev === "topple") {
    const amount = (foe: EffectCtx["target"]): number => (ev === "topple" ? n(foe) * count(now, "standing") : n(foe));
    // A foe with marks of its own takes another number than the rest: the card says what it does to one with none.
    return same(op, now, (foe) => hits(now, amount(foe), foe)) ?? same(op, now, (foe) => hits(now, amount(foe), null));
  }
  if (ev === "wear" || ev === "wearKeep") return Math.min(count(now, "cast"), count(now, "room"));
  const all = same(op, now, n);
  return all === null || op.op !== "block" ? all : Math.min(all, count(now, "room"));
}
const count = (now: Now, of: CountOf): number => evalCount(now.es, { count: "mech", id: MOULT, of }, now.ctx);

function hits(now: Now, n: number, foe: EffectCtx["target"]): number {
  const { es, ctx } = now;
  const on = foe === null ? {} : statusesOf(es, { unit: "enemy", uid: foe });
  const more = foe === null ? 0 : mechHitBonus(es, foe, ctx.source);
  const hit = computeHit(n + more, es.enc.player.statuses, on, ctx.source.src === "card" && ctx.source.attack, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  return foe === null ? hit : worse(es, foe, hitOn(es, { unit: "player" }, { unit: "enemy", uid: foe }, hit));
}

/** A line of the Next turn list: when it comes, and what it does. */
export function lineWords(es: EncSim, line: DelayedEffect): string {
  const left = line.turns ?? 1;
  const card = line.source.src === "card" ? defOf(es.game, es.run, line.source.card).name : "it";
  return `${left > 1 ? `Each of your next ${left} turns` : "Next turn"}, ${and(line.effect.map((op) => clause(op, card)))}.`;
}
function clause(op: Op, card: string): string {
  const a = amountOf(op), n = typeof a === "number" ? a : a.base;
  if (op.op === "block") return `gain ${n} Shell`;
  if (op.op === "draw") return n === 1 ? "draw a card" : `draw ${n} cards`;
  if (op.op === "gainEnergy") return `gain ${n} energy`;
  if (op.op === "gainGrit") return `gain ${n} Might`;
  if (op.op === "applyStatus") return `you are ${op.status === "shaken" ? "Numb" : op.status === "exposed" ? "Cracked" : "Leaking"} ${n}`;
  if (op.op === "mech" && op.ev === "buckram") return `gain ${n} Shell, or 9 if you are Soft`;
  if (op.op === "mech" && op.ev === "strip") return `lose ${n} Shell`;
  if (op.op === "mech" && op.ev === "fetch") return `${card} comes back to your hand`;
  return op.op === "mech" ? op.ev : op.op;
}
const and = (parts: readonly string[]): string => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)!}`);

// ---- what changes in a sentence, for the page to colour -------------------------------------------------------------

/** A piece of a card's sentence; a number that is not what it was says which way it went. */
export type Said = { readonly text: string; readonly is: "more" | "less" | null };

/** The sentence `now` in pieces, its numbers against those of `was`: the card as printed, or as it stands. */
export function said(was: string, now: string): readonly Said[] {
  const cut = (x: string): string[] => x.split(/(\d+)/);
  const words = (x: string): string[] => x.split(/(\d+|[^\w\s]|\s+)/).filter((w) => w.trim() !== "");
  const from = words(was), to = words(now), number = (w: string): boolean => /^\d+$/.test(w);
  const same = (a: string, b: string): boolean => a === b || (number(a) && number(b));
  // The longest run of words both sentences have, any number standing for any other.
  const long = Array.from({ length: from.length + 1 }, () => new Array<number>(to.length + 1).fill(0));
  for (let i = from.length - 1; i >= 0; i--) for (let j = to.length - 1; j >= 0; j--) long[i]![j] = same(from[i]!, to[j]!) ? long[i + 1]![j + 1]! + 1 : Math.max(long[i + 1]![j]!, long[i]![j + 1]!);
  const went: Said["is"][] = [];
  for (let i = 0, j = 0; j < to.length; ) {
    const pair = i < from.length && same(from[i]!, to[j]!);
    if (!pair && i < from.length && long[i + 1]![j]! >= long[i]![j + 1]!) { i++; continue; }
    if (number(to[j]!)) went.push(!pair || Number(to[j]) === Number(from[i]) ? null : Number(to[j]) > Number(from[i]) ? "more" : "less");
    if (pair) i++;
    j++;
  }
  return cut(now).filter((x) => x !== "").map((text) => ({ text, is: number(text) ? went.shift()! : null }));
}

/** A card of the hand after a moult: its sentence then, the pieces of it against what it says now, and its cost. */
export type AfterMoult = { readonly text: string; readonly said: readonly Said[]; readonly cost: number | null };
/**
 * The hand as it would be if she moulted now, by card: the rules make the moult on a copy, relics and cards in play and
 * Crab's Eyes included, and `state` is not touched. Null where she cannot. Only cards she holds now: one that the moult
 * would draw or bring back is not hers to see yet.
 */
export function handAfterMoult(game: Game, state: GameState): Readonly<Record<number, AfterMoult>> | null {
  if (state.screen.screen !== "encounter") return null;
  const act = legalActions(game, state).find(({ action }) => action.t === "mech" && action.id === MOULT && action.payload === "moult");
  const done = act === undefined ? null : step(game, state, act.action);
  if (done === null || !done.ok) return null;
  const now = observe(game, state).screen, then = observe(game, done.state).screen;
  if (now.view !== "encounter" || then.view !== "encounter") return null;
  return Object.fromEntries(now.hand.flatMap((was) => {
    const card = then.hand.find((c) => c.uid === was.uid);
    return card === undefined ? [] : [[was.uid, { text: card.text, said: said(was.text, card.text), cost: card.cost }] as const];
  }));
}
