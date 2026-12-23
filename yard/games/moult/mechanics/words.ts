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
//
// A number in the hand is what she deals with the card now: her Might, her relics, Numb, all that is on her side. Whoever
// stands there, and however many, the card reads the same; what a foe does to it is said over that foe while the card is
// held (the rule of 2026-12-23: with a Corpse-carrier about, every attack read "Deal 0 damage").
//
// Two things are said behind the sentence with the number, both asked of the rules, so relics are in them: how often it
// lands (", twice") and, once she has Might and it counts more than once, how often it counts (" (Might ×3)").

import type { Amount, CardDef, CardFace, CardNow, CardUid, DelayedEffect, Effect, EffectCtx, EncSim, EnemyUid, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { cloneState, computeHit, createLog, defOf, encSim, evalAmount, evalCount, hitFactors, legalActions, mechHitBonus, observe, partsNow, statusTableOf, step } from "../../../packages/core/src/index.ts";
import type { CardData, CountOf } from "./kinds.ts";
import { MOULT } from "./kinds.ts";
import { asPaid, fightOf, shellPrice } from "./moult.ts";

/** The fight as a place's words begin, and what is played there. */
type Now = { readonly es: EncSim; readonly ctx: EffectCtx };

const PLACE = /([#=%*])(t?)(\d+(?:[.!]\d+)*)|%([a-z]\w*)/gi;

export function cardWords(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  if (card.type === "junk") return null;
  const side = tier > 0 ? 1 : 0;
  const data = card.mech?.[MOULT] as unknown as CardData | undefined;
  if (data === undefined) return null;
  const printed = side === 1 ? card.upgraded : card.base;
  const face = game.rules.mechanics.defining.face?.({ relics: held ?? now?.run.relics ?? [] } as never, card.id, printed, now?.inHand ?? (0 as CardUid)) ?? printed;
  // What it would say one better is a page's words.
  const fight = now?.fight != null && now.inHand !== null && now.fight.run.deck[now.inHand]?.tier === tier ? asPaid(now.fight, now.inHand) : null;
  const parts = fight === null || face.effect.length === 0 ? null : partsNow(fight, now!.inHand!);
  const ctx: EffectCtx | null = parts === null ? null : { source: { src: "card", card: now!.inHand!, attack: card.type === "attack" }, target: null, subject: null, paired: false };
  const at = (k: number): Now | null => (parts === null ? null : { es: parts(Math.min(k, face.effect.length - 1)), ctx: ctx! });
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
  const live = fight === null ? words : behind(words, face.effect, fight, now!.inHand!, at);
  return [has(face, "unplayable") ? "Can't be played." : "", has(face, "pocket") ? "Stays." : "", live, shell > 0 ? `Costs ${shell} Shell.` : "", has(face, "exhaust") ? "Gone once played." : ""].filter((w) => w !== "").join(" ");
}
const has = (face: CardFace, word: CardFace["keywords"][number]): boolean => face.keywords.includes(word);

/** A space no line breaks at: what stands in brackets stays together on the card. */
const NB = "\u00a0";
const hitsOf = (n: number): string => `(${n}${NB}${n === 1 ? "hit" : "hits"})`;
const often = (n: number): string => (n === 2 ? "twice" : `${["", "", "", "three", "four", "five", "six", "seven", "eight"][n] ?? n} times`);
const isBlow = (op: Op): boolean => op.op === "damage" || (op.op === "mech" && (op.ev === "pierce" || op.ev === "pierceAll" || op.ev === "topple"));

/** The card's words with what the rules make of its number said behind it. */
function behind(words: string, effect: Effect, es: EncSim, card: CardUid, at: (k: number) => Now | null): string {
  const k = effect.findIndex((op) => isBlow(op) || (op.op === "block" && byMight(op.amount)));
  const now = k < 0 ? null : at(k);
  if (now === null) return words;
  const blow = isBlow(effect[k]!), { happens, hits } = blow ? lands(effect, k, es, card) : { happens: 1, hits: 1 };
  const alone = effect.length === 1, times = alone ? happens * hits : hits, might = mightIn(effect[k]!, now);
  // A sentence that says itself how often it lands: its own count is worked out, or the rest is said at the end.
  let late = "";
  const said = words.replace(blow ? /[^.]*\b(?:damage|hit it for)\b[^.]*\./ : /[^.]*\bShell\b[^.]*\./, (sentence) => {
    let out = sentence;
    if (times > 1 && /\(\d+\shits?\)/.test(out)) out = out.replace(/\((\d+)\shits?\)/, (_all, n: string) => hitsOf(Number(n) * times));
    else if (times > 1 && /\b(?:again|twice|each)\b|,/.test(out)) late = ` Hits ${often(times)}.`;
    else if (times > 1) out = `${out.slice(0, -1)}, ${often(times)}.`;
    return might > 1 ? `${out} (Might${NB}×${might})` : out;
  });
  return `${said}${late}${!alone && happens > 1 ? ` Happens ${often(happens)}.` : ""}`;
}

/** How often the card would happen, and each blow of it land: the rules play it on a copy, and its own steps are counted. */
function lands(effect: Effect, k: number, es: EncSim, card: CardUid): { readonly happens: number; readonly hits: number } {
  const on = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), s = fightOf(on)!;
  // A step that is no blow is there once for each time the card happens.
  const step: Op = { op: "draw", n: 0 }, blow = effect[k]!;
  const played = es.game.rules.mechanics.defining.playing!(on, s as never, card, s.price, [...effect, step]);
  const of = (op: Op): number => played.filter((x) => x === op).length;
  if (blow.op === "mech" && blow.ev === "topple") return { happens: 1, hits: s.swings };
  return { happens: of(step), hits: of(blow) / of(step) };
}

/** How often her Might is in the number: 1 for a blow as such, and what the card and her relics make of it. */
function mightIn(op: Op, { es, ctx }: Now): number {
  const { statuses } = es.enc.player, grit = statuses.grit;
  if (grit <= 0) return 1;
  const got = (): number => evalAmount(es, amountOf(op), ctx) + (isBlow(op) ? mechHitBonus(es, NOBODY, ctx.source) : 0);
  // The fight here is a copy already (partsNow).
  const all = got();
  statuses.grit = 0;
  const none = got();
  statuses.grit = grit;
  return Math.round((all - none) / grit) + (isBlow(op) ? 1 : 0);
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

/** Counts on the foe the card goes to: none is chosen while it is in the hand, so there they are said as the rule alone. */
const AIMED: ReadonlySet<string> = new Set(["aimCracked", "aimCracks", "aimEights", "metNow", "metEver"] satisfies CountOf[]);
const aimed = (a: Amount): boolean => typeof a !== "number" && a.of.count === "mech" && AIMED.has(a.of.of);

function fill(how: "#" | "=" | "%" | "*", op: Op, now: Now | null): string {
  if (how === "*") {
    if (now === null || op.op !== "damage" || aimed(op.times)) return "";
    return ` ${hitsOf(evalAmount(now.es, op.times, now.ctx))}`;
  }
  const a = amountOf(op);
  const base = typeof a === "number" ? a : a.base;
  if (now === null) return how === "%" ? "" : String(base);
  const plain = land(op, now, base);
  if (how === "=") return String(plain);
  const all = land(op, now, evalAmount(now.es, a, now.ctx));
  if (how === "#") return String(all);
  return aimed(a) || (typeof a !== "number" && base > 0 && all === plain && !byMight(a)) ? "" : ` (${all})`;
}

/** `n` of it as it leaves her: a blow with her Might and what her relics add; Shell as far as there is room for it. */
function land(op: Op, now: Now, n: number): number {
  const ev = op.op === "mech" ? op.ev : null;
  if (op.op === "damage" || ev === "pierce" || ev === "pierceAll") return hits(now, n);
  if (ev === "topple") return hits(now, n * count(now, "casts"));
  if (ev === "wear" || ev === "wearKeep") return Math.min(count(now, "cast"), count(now, "room"));
  return op.op === "block" ? Math.min(n, count(now, "room")) : n;
}
const count = (now: Now, of: CountOf): number => evalCount(now.es, { count: "mech", id: MOULT, of }, now.ctx);

/** No foe of any fight: asked about it, the rules answer with her side alone. */
const NOBODY = -1 as EnemyUid;
const hits = ({ es, ctx }: Now, n: number): number => computeHit(n + mechHitBonus(es, NOBODY, ctx.source), es.enc.player.statuses, {}, ctx.source.src === "card" && ctx.source.attack, hitFactors(es.game.content.tuning), statusTableOf(es.game));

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
