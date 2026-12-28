// A card's words. Each side of a card is its printed sentence with places in it, each filled from the card's own data, so
// a number is written once. On a page a place says what is printed; in the hand it says what playing the card now comes to.
//
//   #0       what the first thing the card does comes to, as it lands: "Deal 6 damage" is "Deal 9 damage" at 3 Might
//   =0       the same without what it counts: the 5 of "5 damage, 3 more for each". In the hand it is all of it, and the
//            sentence says so: "14 damage, counting 3 for each"; but for what is counted on the foe, which is not known yet
//   %0       what it comes to with what it counts, in brackets and in the hand alone: "equal to your Shell (18)"
//   *0       how often it lands, in brackets and in the hand alone: " (3 hits)"
//   @2       twice, or as often as it is then with what makes attacks land more often: "4 times"
//   ^1       how much more it is each time (Hold of a Leg)
//   %cast    one of the rule's own counts (kinds.ts `CountOf`) as the card is played, in brackets and in the hand alone
//   #1.0     the first thing inside the second (a condition, a line, a repeat); #1!0 the first of its other branch
//   #t0.0    the first thing its first trigger does
//   {a|b}    b in the hand once she has Might (nothing, where b is not there), since the number then has it in it; else a
//
// A number in the hand is what she deals with the card now: her Might, her relics, Numb, all that is on her side. Whoever
// stands there, and however many, the card reads the same; what a foe does to it is said over that foe while the card is
// held (the rule of 2026-12-23: with a Corpse-carrier about, every attack read "Deal 0 damage"). Only where all who stand
// there would take the same other number is it that one: "Deal 6 damage" before two Cracked foes was 9 on either.
//
// One number and one count: what a foe with no Shell and no rule of its own loses is the number on the card times the times
// it says. How often comes straight behind the number ("Deal 9 damage twice", "(24, twice)", "(3 hits)"), whatever makes it
// so: relics, what is in play, a jar. Where all of the card happens again, what else it does is said with it (", the rest
// too"). `blowSaid` reads the two back, for a face too small for the words and for the test that plays every attack
// (test/cards.test.ts). Once she has Might and it counts more than once, " (Might ×3)" says how often it is in the number.

import type { Amount, CardDef, CardFace, CardNow, CardUid, DelayedEffect, Effect, EffectCtx, EncSim, EnemyUid, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, defOf, encSim, enemyByUid, evalAmount, evalCount, legalActions, mechHitBonus, observe, partsNow, step, touchable } from "../../../packages/core/src/index.ts";
import { fed } from "./beasts.ts";
import type { S } from "./beasts/own.ts";
import type { CardData, CountOf, Does } from "./kinds.ts";
import { MOULT } from "./kinds.ts";
import { NOBODY, asHeld, asPaid, fightOf, keepsOver, shellPrice, strikes } from "./moult.ts";

/** The fight as a place's words begin, and what is played there. */
type Now = { readonly es: EncSim; readonly ctx: EffectCtx; /** Whom its blow can be for: where it lands alike on all of them, the number is what lands. */ readonly on: readonly EnemyUid[] };

const PLACE = /([#=%*@^])(t?)(\d+(?:[.!]\d+)*)|%([a-z]\w*)/gi;

/** `foe`: whom the card is held over. With one foe alone there nobody else can be meant: Cut said 14 and did 21 (player 10, 2026-12-24). */
export type Aimed = CardNow & { readonly foe?: EnemyUid };
/** What a card in her hand says while it is held over this foe. */
export function wordsOver(es: EncSim, uid: CardUid, foe: EnemyUid): string | null {
  const now: Aimed = { run: es.run, fight: es, inHand: uid, card: uid, foe };
  return cardWords(es.game, defOf(es.game, es.run, uid), es.run.deck[uid]?.tier ?? 0, es.run.relics, now);
}
export function cardWords(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: Aimed): string | null {
  if (card.type === "junk") return null;
  const side = tier > 0 ? 1 : 0;
  const data = card.mech?.[MOULT] as unknown as CardData | undefined;
  if (data === undefined) return null;
  const printed = side === 1 ? card.upgraded : card.base;
  const face = game.rules.mechanics.defining.face?.({ relics: held ?? now?.run.relics ?? [] } as never, card.id, printed, now?.inHand ?? (0 as CardUid)) ?? printed;
  // What it would say one better is a page's words.
  const fight = now?.fight != null && now.inHand !== null && now.fight.run.deck[now.inHand]?.tier === tier ? asPaid(now.fight, now.inHand) : null;
  const parts = fight === null || face.effect.length === 0 ? null : partsNow(fight, now!.inHand!);
  const on = now?.foe !== undefined ? [now.foe] : fight === null ? [] : touchable(fight).map((e) => e.uid);
  const ctx: EffectCtx | null = parts === null ? null : { source: { src: "card", card: now!.inHand!, attack: card.type === "attack" }, target: null, subject: null, paired: false };
  // What stays in play says the number that holds now.
  const inPlay = now?.fight != null && now.card !== undefined && now.fight.enc.piles.habits.includes(now.card) ? fightOf(now.fight) : null;
  const at = (k: number): Now | null => (parts === null ? null : { es: parts(Math.min(k, face.effect.length - 1)), ctx: ctx!, on });
  // What lasts and a jar's own turn deal from no card: her Might is in them, and nothing that asks for an attack played.
  const lasting: Now | null = fight === null ? null : { es: fight, ctx: { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false }, on: [] };
  const blow = face.effect.findIndex(isBlow), often = fight === null || face.effect.length === 0 ? ONCE : lands(face.effect, blow, fight, now!.inHand!);
  const said = data.says[side].replace(/\{([^|}]*)(?:\|([^}]*))?\}/g, (_all, page: string, hand: string | undefined) => (fight === null || fight.enc.player.statuses.grit === 0 ? page : (hand ?? "")));
  const whole = new Set<string>();
  const filled = said.replace(PLACE, (_all, how: string | undefined, of: string, path: string, count: string | undefined) => {
    if (count !== undefined) {
      const start = at(0);
      return start === null ? "" : ` (${evalCount(start.es, { count: "mech", id: MOULT, of: count satisfies string as CountOf }, start.ctx)})`;
    }
    if (how === "@") return times(Number(path) * often.happens * often.hits);
    const steps = path.split(/(?=[.!])/), k = Number(steps[0]);
    const op = opAt(of === "t" ? "triggers" : face.effect, steps, card, side);
    if (inPlay?.most != null && op.op === "mech" && op.ev === "most") return String(inPlay.most.n);
    const here = of === "t" ? lasting : at(k), before = of === "" ? Array.from({ length: often.happens }, () => face.effect.slice(0, k)).flat() : [];
    if (how === "=" && here !== null && counted(op, here)) whole.add(path);
    if (how === "%" && whole.has(path)) return "";
    if (how === "^") return String((op.op === "mech" ? (op.n as number) : 0) * often.happens);
    if (how === "#" && of === "" && adds(face.effect, blow, k)) return String(Number(fill("#", op, here, before, 1)) * often.happens);
    return fill(how === "=" && whole.has(path) ? "#" : (how as "#" | "=" | "%" | "*"), op, here, before, often.happens * often.hits);
  });
  const words = whole.size === 0 ? filled : filled.replace(/, (?:and )?(\d+) (more|less) for/, (_all, n: string, way: string) => `, counting ${n}${way === "less" ? " less" : ""} for`);
  const shell = fight === null ? 0 : shellPrice(now!.fight!, now!.inHand!);
  const live = fight === null || face.effect.length === 0 ? words : behind(words, face.effect, blow, often, at);
  return [has(face, "unplayable") ? "Can't be played." : "", has(face, "pocket") ? "Stays." : "", live, shell > 0 ? `Costs ${shell} Shell.` : "", has(face, "exhaust") ? "Gone once played." : ""].filter((w) => w !== "").join(" ");
}
const has = (face: CardFace, word: CardFace["keywords"][number]): boolean => face.keywords.includes(word);

/** A space no line breaks at: what stands in brackets stays together on the card. */
const NB = "\u00a0";
const hitsOf = (n: number): string => `(${n}${NB}${n === 1 ? "hit" : "hits"})`;
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${n}${NB}times`);
const isBlow = (op: Op): boolean => op.op === "damage" || (op.op === "mech" && (op.ev === "pierce" || op.ev === "pierceAll" || op.ev === "topple"));

/** How often the card happens, played now, and each blow of it lands each time. */
type Often = { readonly happens: number; readonly hits: number };
const ONCE: Often = { happens: 1, hits: 1 };

/** The card's words with how often it all is behind its number, and how often her Might is in that. */
function behind(words: string, effect: Effect, blow: number, { happens, hits }: Often, at: (k: number) => Now | null): string {
  const n = happens * hits;
  let out = words;
  if (blow >= 0 && n > 1) {
    const counts = out.search(HITS) >= 0, all = counts || ITSELF.test(out);
    if (!all) out = out.replace(NUMBER, (_all, first: string | undefined, bracket: string | undefined) => (first !== undefined ? `${first} ${times(n)}` : `${bracket}, ${times(n)})`));
    if (happens > 1 && effect.some((_op, j) => j !== blow && !adds(effect, blow, j))) out = inBlow(out, (sentence) => `${sentence.slice(0, -1)}, and the rest of this card ${hits === 1 && !counts ? "too" : times(happens)}.`);
  }
  const might = blow < 0 ? 1 : mightIn(effect[blow]!, at(blow)!);
  if (might > 1) out = inBlow(out, (sentence) => `${sentence} (Might${NB}×${might})`);
  return blow < 0 && happens > 1 ? `${out} Happens ${times(happens)}.` : out;
}
/** The number of a blow in the hand: "Deal 9 damage", or the one in brackets of "damage equal to your Shell (18)". How often it lands, said by the card itself. */
const NUMBER = /(\b[Dd]eal \d+ damage)|(\bdamage\b[^.(]*\(\d+)\)/, HITS = /\((\d+)\shits?\)/, ITSELF = /\bdamage (?:twice|\d+\stimes)|\bfor \d+, (?:once|twice|\d+\stimes) for each/;
const inBlow = (words: string, say: (sentence: string) => string): string => words.replace(/[^.]*\b(?:damage|hit it for)\b[^.]*\./, say);

/** What a blow of these words comes to on a foe with no Shell and no rule of its own: each hit, and how many. Null where they deal none. */
export function blowSaid(words: string): { readonly n: number; readonly times: number } | null {
  const cracked = /Cracked (\d+)\. Then hit it for (\d+), (once|twice|(\d+)\stimes) for each/.exec(words);
  const often = (word: string | undefined, digits: string | undefined): number => (digits !== undefined ? Number(digits) : word === "twice" ? 2 : 1);
  if (cracked !== null) return { n: Number(cracked[2]), times: Number(cracked[1]) * often(cracked[3], cracked[4]) };
  const found = /\b(?:[Dd]eal|for) (\d+) damage(?: to every foe,)?(?: (twice|(\d+)\stimes))?/.exec(words) ?? /\bdamage\b[^.(]*\((\d+)(?:, (twice|(\d+)\stimes))?\)/.exec(words);
  if (found === null) return null;
  const hits = HITS.exec(words);
  return { n: Number(found[1]), times: hits !== null ? Number(hits[1]) : often(found[2], found[3]) };
}

/** How often it hits is counted by what is on the foe already, and said so. */
export const perCrack = (words: string): boolean => /Cracked on it|already Cracked/.test(words);

/** How often the card would happen, and each blow of it land: the rules play it on a copy, and its own steps are counted. */
function lands(effect: Effect, blow: number, es: EncSim, card: CardUid): Often {
  const on = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), s = fightOf(on)!;
  // With Gin Trap on, every card said "twice" but the first beside the Taster, as if the trap had gone (a player, 2026-12-28).
  fed(on, s as unknown as S, card);
  // A step that is no blow is there once for each time the card happens.
  const step: Op = { op: "draw", n: 0 }, hit: Op = { op: "damage", amount: 0, times: 1, target: { sel: "chosen" } }, op = effect[blow];
  const played = es.game.rules.mechanics.defining.playing!(on, s as never, card, s.price, [...effect, step, hit], false);
  const of = (x: Op): number => played.filter((y) => y === x).length;
  // A cast falls once, on each foe as often as an attack hits.
  if (op?.op === "mech" && op.ev === "topple") return { happens: 1, hits: s.swings };
  // One that comes to nothing as it is played still says what it is.
  if (of(step) === 0) return ONCE;
  return { happens: of(step), hits: op === undefined ? 1 : of(hit) / of(step) };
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

/** What she holds on to and pulls harder at each time begins at twice as much. */
const amountOf = (op: Op): Amount => (op.op === "mech" && op.ev === "holdMore" ? 2 * (op.n as number) : op.op === "damage" || op.op === "block" ? op.amount : op.op === "applyStatus" ? op.stacks : "n" in op ? (op.n as Amount) : 0);
/** Her Might counts more than once in it: the number on the card is all of it. */
const byMight = (a: Amount): boolean => typeof a !== "number" && a.of.count === "mech" && a.of.of === ("might" satisfies CountOf);

/** Counts on the foe the card goes to: none is chosen while it is in the hand, so there they are said as the rule alone. */
const AIMED: ReadonlySet<string> = new Set(["aimCracked", "aimCracks", "aimEights", "aimFell", "aimNext", "metNow", "metEver"] satisfies CountOf[]);
const aimed = (a: Amount): boolean => typeof a !== "number" && a.of.count === "mech" && AIMED.has(a.of.of);

/** Where all of the card happens again, step k is said once and for all of it: what she holds on to, and what is on the foe by the time the card's blow lands once for each of it. */
function adds(effect: Effect, blow: number, k: number): boolean {
  const op = effect[k]!, hit = effect[blow];
  return (op.op === "mech" && HELD.has(op.ev)) || (k < blow && op.op === "applyStatus" && hit?.op === "damage" && aimed(hit.times));
}

/** What is counted is in the number of the hand, and comes to something: none of it hangs on the foe the card goes to. */
const counted = (op: Op, now: Now): boolean => { const a = amountOf(op); return typeof a !== "number" && !aimed(a) && evalAmount(now.es, a, now.ctx) !== a.base; };

/** `before`: what the card has done by then; `often`: how often each of its blows lands. */
function fill(how: "#" | "=" | "%" | "*", op: Op, now: Now | null, before: Effect, often: number): string {
  if (how === "*") {
    if (now === null || op.op !== "damage" || aimed(op.times)) return "";
    return ` ${hitsOf(evalAmount(now.es, op.times, now.ctx) * often)}`;
  }
  const a = amountOf(op);
  const base = typeof a === "number" ? a : a.base;
  if (now === null) return how === "%" ? "" : String(base);
  const plain = land(op, now, base, before);
  if (how === "=") return String(plain);
  const all = land(op, now, evalAmount(now.es, a, now.ctx), before);
  if (how === "#") return String(all);
  return aimed(a) || (typeof a !== "number" && base > 0 && all === plain && !byMight(a)) ? "" : ` (${all})`;
}

/** Blows that no card deals as it is played, with her Might in them all the same; and what she holds on to, which is the card's own blow again. */
const MIGHTY: ReadonlySet<string> = new Set(["jab", "jabAll", "hitBack", "gripMight"] satisfies Does[]), HELD: ReadonlySet<string> = new Set(["hold", "holdMore"] satisfies Does[]);

/** `n` of it as it leaves her: a blow with her Might and what her relics add; Shell as far as there is room for it. */
function land(op: Op, now: Now, n: number, before: Effect): number {
  const ev = op.op === "mech" ? op.ev : null;
  if (op.op === "damage" || ev === "pierce" || ev === "pierceAll") return hits(now, n, before);
  if (ev === "topple") return hits(now, n * count(now, "casts"), before);
  if (ev === "wear" || ev === "wearKeep") return Math.min(count(now, "cast"), count(now, "room"));
  if (ev !== null && MIGHTY.has(ev)) return strikes(now.es, now.ctx.source, n, true);
  if (ev !== null && HELD.has(ev)) return asHeld(now.es, () => strikes(now.es, now.ctx.source, n, true));
  // What she has no room for is worth something with Keep the Scraps: a Plate on a full shell said 0 and put 7 before her.
  return op.op === "block" ? (keepsOver(now.es) ? n : Math.min(n, count(now, "room"))) : n;
}
const count = (now: Now, of: CountOf): number => evalCount(now.es, { count: "mech", id: MOULT, of }, now.ctx);

/** A blow of the card as it is played. Where the card has made the foe Cracked itself by then, whoever is hit is Cracked. */
function hits({ es, ctx, on }: Now, n: number, before: Effect): number {
  const cracks = before.reduce((sum, op) => sum + (op.op === "applyStatus" && op.status === "exposed" && op.target.sel === "chosen" ? evalAmount(es, op.stacks, ctx) : 0), 0);
  const lands = (foe: EnemyUid | undefined): number => {
    const e = foe === undefined ? null : enemyByUid(es, foe);
    return strikes(es, ctx.source, n, ctx.source.src === "card" && ctx.source.attack, cracks + (e?.statuses.exposed ?? 0), e?.uid);
  };
  const [first, ...rest] = on.map(lands);
  return first !== undefined && rest.every((x) => x === first) ? first : lands(undefined);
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
 * Another One Under It included, and `state` is not touched. Null where she cannot. Only cards she holds now: one that the moult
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
