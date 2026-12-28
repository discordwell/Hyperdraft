// A card's words. Each side of a card is a sentence with places in it, and each place is filled from the card's own
// data, so a number is written once. In the hand the sentence is the same, and what it comes to now stands before it: "10
// damage: 4, 3 more for each energy left". Two strangers, 2026-12-23: with the number alone, "why the number moves stands
// only in the box I get by pointing"; with a reason that was worded by how the count stood ("1 less for each energy you
// spend first", then "3 more for each energy left") "I thought the lit wick had made it another card, and read it three times."
//
//   $0      what the first thing the card does comes to: "4 damage, 3 more for each energy left"
//   #0      its number alone; @0 when a line comes: "Next turn", "Each of your next 2 turns"
//   $1.0    the first thing inside the second (a condition, a line, a repeat); $1!0 the first of its other branch
//   $t0.0   the first thing its first trigger does; $b0 the first thing it does when it burns
//   {each}  the Flame each energy left is worth to the next fight, for one that is held as a fight is won
//   {kept}  of a Power in play: " (12 now)", the Block the foes would leave you
//   ~it ~a  "it" or "a foe" in place of "the foe"; ~bare without whom it reaches; ~once without how often it lands;
//   ~again  only how often it lands once more: "hit 3 more times"

import type { Amount, CardDef, CardFace, CardNow, CardUid, Count, DelayedEffect, Effect, EffectCtx, EncSim, Game, Op } from "../../../packages/core/src/index.ts";
import { cloneState, computeHit, createLog, encSim, evalAmount, evalCondition, hitFactors, hitOn, mechHitBonus, partsInHand, runEffect, statusTableOf, statusesOf } from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does } from "./kinds.ts";
import { WICK } from "./kinds.ts";
import { beamed, holds, wouldBeam } from "./beam.ts";
import { outOfReach, playOver } from "./foes.ts";

type Slot = { readonly how: "$" | "#" | "@"; readonly of: "" | "b" | "t"; readonly path: readonly string[]; readonly as: string | null };
/** The fight as a place's words begin, and what is played there; `known` false where a number can no longer be told. */
type Now = { readonly es: EncSim; readonly ctx: EffectCtx; readonly known: boolean; /** What each hit of the card lands for, where one foe takes them all. */ readonly hits: readonly number[]; /** It happens on a later turn. */ readonly later?: true; /** Its number waits for the end of this turn. */ readonly open?: true };

const SLOT = /([$#@])([bt]?)(\d+(?:[.!]\d+)*)(?:~(\w+))?/g;

export function cardWords(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  if (card.type === "junk") return null;
  const side = tier > 0 ? 1 : 0;
  const data = card.mech?.[WICK] as unknown as CardData | undefined;
  if (data === undefined) return null;
  const printed = side === 1 ? card.upgraded : card.base;
  const face = game.rules.mechanics.defining.face?.({ relics: held ?? now?.run.relics ?? [] } as never, card.id, printed, now?.inHand as never) ?? printed;
  // In the hand, a card that would go to every foe says so.
  const wide = now?.fight != null && now.inHand !== null && wouldBeam(now.fight, now.inHand);
  const effect = wide ? beamed(face.effect) : face.effect;
  const parts = now?.fight != null && now.inHand !== null ? partsInHand(now.fight, now.inHand, effect) : null;
  const at = (k: number): Now | null => {
    const c = parts?.(k).combat;
    return c == null ? null : { es: c.es, ctx: c.ctx, known: c.countsUnknown !== true, hits: c.es.enc.enemies.length === 1 ? (c.landed ?? []).map((h) => h.amount) : [] };
  };
  const last = parts?.(effect.length - 1).combat, whenBurns = data.sides[side].whenBurns ?? [];
  const itself = last != null && burnsPlayed(last.es, last.ctx, face, effect);
  const burning = now?.fight == null || now.inHand === null || whenBurns.length === 0 ? null : burnParts(itself ? last.es : now.fight, now.inHand, whenBurns, itself);
  const words = (wide ? WIDE.reduce((said, [one, every]) => said.replace(one, every), data.says[side]) : data.says[side]).replace(SLOT, (_all, how: Slot["how"], of: Slot["of"], path: string, as: string | undefined) => {
    const steps = path.split(/(?=[.!])/);
    const op = opAt(of === "b" ? whenBurns : of === "t" ? "triggers" : effect, steps, card, side);
    const waits = of === "" && steps.length > 1 && effect[Number(steps[0])]?.op === "delay";
    const now = of === "" ? at(Number(steps[0])) : of === "b" ? (burning?.[Number(steps[0])] ?? null) : null;
    return fill({ how, of, path: steps, as: as ?? null }, op, now !== null && waits ? { ...now, later: true } : now);
  });
  // The last card in hand has none to burn. Feed the Wick gave nothing then, and its words said 4 Flame (a new player, 2026-12-27).
  const alone = now?.fight != null && now.inHand !== null && now.fight.enc.piles.hand.length === 1, burnsOnly = effect.slice(1).every((op) => op.op === "repeat");
  const said = alone ? words.replace(burnsOnly ? /^Burn (a|up to \d+) cards?\..*$/ : /^Burn (a|up to \d+) cards?\./, burnsOnly ? "No other card to burn: it does nothing." : "No other card to burn.") : words;
  return [has(face, "pocket") ? "Stays." : "", (wide ? said.replace(/ to every foe(?= and [^.,]* to every foe)/g, "") : said).replace("{kept}", () => keptNow(card, now)), has(face, "exhaust") ? "Burns." : "", has(face, "fleeting") ? "Gone when your turn ends." : ""].filter((w) => w !== "").join(" ");
}
/** What a card's sentence says of one foe beside its numbers, and of every foe. "If it fells the foe" still asks about the one aimed at. */
const WIDE: readonly (readonly [string, string])[] = [
  ["The foe bleeds", "They bleed"], ["it bleeds", "they bleed"], ["Give a foe", "Give"], ["a foe has", "every foe has"], ["Eat all of a foe's Block.", "Eat the Block of every foe."], ["If it has none, apply 1 Exposed.", "Each foe with none gets 1 Exposed."],
  ["A foe loses its", "Every foe loses its"], ["double its Bleeding", "double the Bleeding of each"], ["triple its Bleeding", "triple the Bleeding of each"],
];
/** Of a Power in play, the Block the foes would leave you. It plays the turn's end on in a copy, so no other card may ask. */
function keptNow(card: CardDef, now: CardNow | undefined): string {
  const fight = now?.fight;
  if (fight == null || now?.inHand !== null || fight.enc.phase !== "player" || !fight.enc.piles.habits.some((uid) => fight.run.deck[uid]!.card === card.id)) return "";
  return ` (${evalAmount(fight, { base: 0, per: 1, of: { count: "mech", id: WICK, of: "kept" satisfies CountOf } }, { source: { src: "case" }, target: null, subject: null, paired: false })} now)`;
}
/**
 * What a card does when it burns, each part by the fight as it then begins. Another card burns it while that one is played,
 * and a shut clam halves this too: Driftwood said 10 for its burning and 5 landed. One that burns `itself` does so when its
 * play is over: in fog St. Elmo's Fire said 14, and 7 landed, for it had spent the light by then (2026-12-25).
 */
function burnParts(from: EncSim, card: CardUid, does: Effect, itself: boolean): readonly Now[] {
  const es = encSim({ game: from.game, state: cloneState(from.state), log: createLog(false) }), ctx: EffectCtx = { source: { src: "card", card, attack: true }, target: null, subject: null, paired: false };
  es.enc.piles.resolving = itself ? null : card;
  if (itself) playOver(es);
  return does.map((op) => {
    const here = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
    // What a draw brings is not yours to read here.
    if (op.op !== "draw") runEffect(es, [op], ctx, null);
    return { es: here, ctx, known: true, hits: [] };
  });
}
/** Whether this card burns as it is played: its last part burns it, or everything does. `es`: the fight as that part begins. */
function burnsPlayed(es: EncSim, ctx: EffectCtx, face: CardFace, effect: Effect): boolean {
  const last = effect.at(-1);
  return has(face, "exhaust") || holds(es, "boats") || (last?.op === "if" && last.then.some((op) => op.op === "mech" && op.ev === ("burnThis" satisfies Does)) && evalCondition(es, last.cond, ctx));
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
  caught: "time you came to 1 energy this turn", spent: "energy spent", lights: "light in your lantern", stayed: "turn it stayed", lines: "thing set for next turn",
  hand: "card in your hand", pile: "card in your draw pile", came: "Flame gained", out: "light put out", burnt: "card burned", dropped: "Block lost", ashes: "card burned this turn",
};
function each(of: Count): string {
  if (of.count === "mech") return EACH[of.of as CountOf] ?? of.of;
  if (of.count === "energy") return "energy left";
  if (of.count === "playedThisTurn") return "card you play first";
  if (of.count === "exhausted") return "card in your burned pile";
  if (of.count === "differentStatusesOn") return "kind of mark on the foe";
  if (of.count === "statusStacks") return of.status === "grit" ? "Flame you have" : "Bleeding on the foe";
  return of.count;
}
/**
 * What a moving amount follows, after what it comes to now: ": 4, 3 more for each energy left". The words and numbers of the
 * printed card, whatever else is on it. `count`: what it comes to before marks and shells. Regression (2026-12-24): 4 and 3
 * more, halved by a clam, said "Deal 4 damage (halved), 3 more for each energy left", as if the 3 were still to come.
 */
function from(a: Amount, n: number, again = "", count = n): string {
  if (typeof a === "number" || (a.of.count === "mech" && a.of.of === "brighter")) return "";
  const { base, per, of } = a, same = per === 1 ? equal(of) : null;
  if (same !== null) return base === 0 ? `: ${same}` : `: ${base} plus ${same}`;
  if (base === 0 && n === per && count === per && of.count !== "mech") return ` for each ${each(of)}`;
  if (base === 0) return `: ${of.count === "mech" && of.of === "doubled" ? `${per}${more(a, again)}` : `${per} for each ${each(of)}`}`;
  return n === base && count === base ? more(a, again) : `: ${base}${more(a, again)}`;
}
/** What it grows by, after what it starts from: ", 3 more for each energy left". */
function more({ per, of }: Exclude<Amount, number>, again: string): string {
  if (of.count === "mech" && of.of === "doubled") return ", doubled for each turn it stayed";
  if (of.count === "mech" && of.of === "sips") return `, ${per} more each time you drink this turn`;
  if (of.count === "mech" && of.of === "keeper") return ", 4 more for each light in your lantern and 1 for each Flame";
  return `, ${per} more${again} for each ${each(of)}`;
}

function equal(of: Count): string | null {
  if (of.count === "block") return "your Block";
  if (of.count === "statusStacks" && of.status === "bleeding") return of.target.sel === "subject" ? "its Bleeding" : "the foe's Bleeding";
  return of.count !== "mech" ? null : of.of === "allBleeding" ? "the Bleeding on every foe" : of.of === "halfBlock" ? "half your Block" : null;
}

const number = (n: number, noun: Noun): string => noun(n);
type Noun = (n: number) => string;
const plain = (word: string): Noun => (n) => `${n} ${word}`;
const cards: Noun = (n) => (n === 1 ? "a card" : `${n} cards`);
const fireflies: Noun = (n) => (n === 1 ? "a Firefly" : `${n} Fireflies`);

/** An amount in words: a number, or the rule it follows. `whom` stands between the number and the rest; `again` names what comes more of. */
function amount(a: Amount, noun: Noun, whom = "", again = ""): string {
  if (typeof a === "number") return `${number(a, noun)}${whom}`;
  const { base, per, of } = a;
  const word = noun(2).replace(/^2 /, "");
  if (of.count === "mech" && of.of === "brighter") return `${number(base, noun)}${whom}`;
  if (of.count === "mech" && of.of === "doubled") return `${number(per, noun)}${whom}${more(a, again)}`;
  const same = per === 1 ? equal(of) : null;
  if (same !== null) return base === 0 ? `${word} equal to ${same}${whom}` : `${number(base, noun)}${whom} plus ${same}`;
  return base === 0 ? `${number(per, noun)}${whom} for each ${each(of)}` : `${number(base, noun)}${whom}${more(a, again)}`;
}
/** How often a blow lands: " twice", ", once for each card you play first"; in the hand " 3 times: once for each card you play first". */
function times(a: Amount, now: Now | null): string {
  const n = typeof a === "number" ? a : now === null ? null : read(a, now), often = n === 1 ? "" : n === 2 ? " twice" : ` ${n} times`;
  if (typeof a === "number") return often;
  const why = a.base === 0 ? `once for each ${each(a.of)}` : `and again for each ${each(a.of)}`;
  if (n === null || n <= 1) return `, ${why}`;
  return now!.later === true ? often : `${often}: ${a.base === 0 ? why : `once, ${why}`}`;
}

/** Whether an amount is the same whichever foe the card goes to. */
const aimless = (a: Amount): boolean => typeof a === "number" || !("target" in a.of) || (a.of.target.sel as string) !== "chosen";
/**
 * An amount that counts the burned pile, while a card is still to be chosen or drawn for burning: what lies there counts by
 * now, and what has to be burned counts too. Regression (a reader's run, 2026-12-25): Sootfall said 51 and did 69.
 */
function soFar(a: Amount, { es }: Now): Exclude<Amount, number> | null {
  if (typeof a === "number" || a.of.count !== "exhausted") return null;
  const open = es.enc.pending?.choice, owed = open?.choice === "exhaustFromHand" && open.must === true ? open.remaining : 0;
  return { ...a, base: a.base + a.per * owed };
}
/** What an amount comes to now: for a card not aimed yet, only where every foe gives the same. */
function read(a: Amount, now: Now, on: (n: number, foe: Now["ctx"]["target"]) => number = (n) => n, whole = false): number | null {
  const is = now.known ? a : soFar(a, now);
  if (is === null) return null;
  const foes = whole || !aimless(a) ? now.es.enc.enemies.map((e) => e.uid) : [null];
  const all = new Set(foes.map((target) => on(evalAmount(now.es, is, { ...now.ctx, target }), target)));
  return all.size === 1 ? [...all][0]! : null;
}
/** A hit of `n` from this card as it would land on a foe, or on one with no marks. `whole`: before the foe's own rule takes from it. */
function lands(now: Now, n: number, on: Now["ctx"]["target"], whole = false): number {
  const { es } = now;
  // Who has just come is out of reach this turn only: a line for later promised "0 damage" (a guest, 2026-12-22).
  const foe = on !== null && now.later === true && outOfReach(es, on) ? null : on;
  const marks = foe === null ? {} : statusesOf(es, { unit: "enemy", uid: foe });
  const more = foe === null ? 0 : mechHitBonus(es, foe, now.ctx.source);
  // A blow set for later has the Flame of its own turn, which nobody knows yet (a new player, 2026-12-27: Ripples said 17 and struck for 19).
  const own = now.later === true ? { ...es.enc.player.statuses, grit: 0 } : es.enc.player.statuses;
  const hit = computeHit(n + more, own, marks, now.ctx.source.src === "card" && now.ctx.source.attack, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  return foe === null || whole ? hit : hitOn(es, { unit: "player" }, { unit: "enemy", uid: foe }, hit, now.later === true ? null : now.ctx.source);
}

/**
 * " (halved)" where the foe's own rule takes half of a hit. Regression (a stranger, 2026-12-23): First Light said 8 against a
 * shut clam. "I could not make 8 out of 10 + 2 halved. The card face never says that the number is already halved."
 * A hide that takes 4 off a hit of 8 leaves half of it by chance: a hit of another size tells the two apart (a new player, 2026-12-28).
 */
function halved(now: Now, a: Amount, foe: Now["ctx"]["target"]): string {
  // What the card does first may have felled it.
  if (foe === null || now.later === true || now.es.enc.enemies.every((e) => e.uid !== foe)) return "";
  const n = evalAmount(now.es, a, { ...now.ctx, target: foe }), whole = lands(now, n, foe, true);
  const half = (x: number): boolean => lands(now, x, foe) === Math.ceil(lands(now, x, foe, true) / 2);
  return whole > 1 && half(n) && half(n + 6) ? " (halved)" : "";
}

const FLAME_THEN = " plus your Flame then";
const damage = (op: Extract<Op, { op: "damage" }>, now: Now | null): string => `${dealt(op, now)}${now?.later === true ? FLAME_THEN : ""}`;
function dealt(op: Extract<Op, { op: "damage" }>, now: Now | null): string {
  const whom = op.target.sel === "allEnemies" ? " to every foe" : op.target.sel === "subject" && aimless(op.amount) && typeof op.amount === "number" ? " to it" : "";
  const word = plain("damage");
  if (now === null) return amount(op.amount, word, whom) + times(op.times, null);
  // A shell that gives way between two hits: each number as it lands.
  if (new Set(now.hits).size > 1) return `${now.hits.slice(0, -1).join(", ")} and ${now.hits.at(-1)!} damage${whom}`;
  // Every foe gives the same number, or the card says what it does to one with no marks.
  const n = read(op.amount, now, (x, foe) => lands(now, x, foe), true) ?? (aimless(op.amount) ? read(op.amount, now, (x) => lands(now, x, null)) : null);
  const a = op.amount;
  // One that reaches every foe is never aimed, so nothing later says what a shell or a mark makes of it: Sootfall said 21 and took 11 (a guest, 2026-12-23).
  // Where a card still to be chosen will raise it, this is what it starts from: Daybreak said 12 before a shut clam (2026-12-25).
  const told = now.known || typeof a === "number" ? a : (soFar(a, now) ?? (a.base > 0 ? a.base : null));
  const each = told === null ? [] : [...new Set(now.es.enc.enemies.filter((e) => !outOfReach(now.es, e.uid)).map((e) => lands(now, evalAmount(now.es, told, { ...now.ctx, target: e.uid }), e.uid)))];
  // One that is aimed says what each of them would take, the least first: beside a shut clam First Light said 12 and took 6 off it (every card held against its play over whole runs, 2026-12-27).
  const unlike = op.target.sel === "chosen" && now.ctx.target === null && now.later !== true && each.length > 1, apiece = op.target.sel === "allEnemies" ? each : unlike ? each.sort((x, y) => x - y) : [];
  const lots = times(op.times, now);
  const whys = (n: number): string => {
    const why = now.later === true && now.open !== true ? "" : from(a, n, "", read(told ?? a, { ...now, known: true }) ?? n);
    // "5 damage: its Bleeding, twice: once for each kind of mark on it"
    return typeof op.times === "number" || why === "" ? `${lots}${why}` : `${why}${lots.replace(/^ /, ", ")}`;
  };
  const alone = now.es.enc.enemies.length === 1 ? now.es.enc.enemies[0]!.uid : null;
  if (apiece.length === 1 && (apiece[0]! > 0 || typeof a === "number")) return `${apiece[0]!} damage${halved(now, told!, alone)}${whom}${whys(apiece[0]!)}`;
  if (apiece.length > 1) return `${apiece.slice(0, -1).join(", ")} or ${apiece.at(-1)!} damage${whom}${whys(apiece.at(-1)!)}`;
  // What it counts is said where that is nothing yet, and not where nothing hurts the foe: Afterglow said 39 on one that rises (a new player, 2026-12-28).
  if (n === 0 && typeof a !== "number" && (read(a, now) ?? 0) > 0) return `0 damage${whom}`;
  if (n !== null && (n > 0 || typeof a === "number")) return `${n} damage${halved(now, a, now.ctx.target ?? alone)}${whom}${whys(n)}`;
  return amount(typeof a === "number" ? lands(now, a, null) : a.base === 0 ? a : { ...a, base: lands(now, a.base, null) }, word, whom) + times(op.times, now);
}

const NOUNS: Partial<Record<Op["op"], Noun>> = { block: plain("Block"), draw: cards, gainEnergy: plain("energy"), gainGrit: plain("Flame") };
const MARK = { bleeding: "Bleeding", exposed: "Exposed", shaken: "Shaken", grit: "Flame" } as const;

function fill({ how, as }: Slot, op: Op, now: Now | null): string {
  if (how === "@") return op.op === "delay" && (op.turns ?? 1) > 1 ? `Each of your next ${op.turns} turns` : "Next turn";
  const said = phrase(as === "once" && op.op === "damage" ? { ...op, times: 1 } : op, now, how === "#");
  // "hit again for each other card you played this turn", and in the hand how often that is (a guest, 2026-12-23).
  if (as === "again" && op.op === "damage") {
    const n = typeof op.times === "number" ? op.times : now === null ? null : read(op.times, now), of = typeof op.times === "number" ? null : each(op.times.of);
    return of === null ? "hit again" : n !== null && n > 1 ? `hit ${n} more times, once for each ${of}` : `hit again for each ${of}`;
  }
  if (as === "it") return said.replace("the foe's", "its").replace("the foe", "it");
  if (as === "a") return said.replace("the foe", "a foe");
  return as === "bare" ? said.replace(" to every foe", "") : said;
}

function phrase(op: Op, now: Now | null, bare: boolean): string {
  if (op.op === "damage") return bare ? String(op.amount) : damage(op, now);
  const a: Amount = op.op === "block" ? op.amount : op.op === "applyStatus" ? op.stacks : "n" in op ? op.n : 0;
  const noun = op.op === "applyStatus" ? plain(MARK[op.status as keyof typeof MARK]) : op.op === "mech" && op.ev === "firefly" ? fireflies : op.op === "mech" && op.ev === "lose" ? plain("Flame") : (NOUNS[op.op] ?? String);
  const whom = op.op === "applyStatus" && op.target.sel === "allEnemies" ? " to every foe" : "";
  const n = typeof a === "number" ? a : now === null ? null : read(a, now);
  if (bare) return String(n ?? a);
  // Where a count comes to nothing yet, the card says what it counts.
  const again = op.op === "applyStatus" ? noun(2).slice(1) : "";
  return n === null || (n === 0 && typeof a !== "number") ? amount(a, noun, whom, again) : `${number(n, noun)}${whom}${now === null || now.later === true ? "" : from(a, n, again)}`;
}

/** A line of the Next turn list: when it comes, and what it does. */
export function lineWords(es: EncSim, line: DelayedEffect): string {
  // What is still to come counts the whole turn, the cards after it too, and says what it comes to by now: Comet Tail said 7, and 9 landed with 2 Flame (2026-12-25).
  const now: Now = { es, ctx: { source: line.source, target: null, subject: null, paired: false }, known: true, hits: [], later: true, ...(line.open === true ? { open: true } : {}) };
  const does = and(line.effect.map((op) => clause(op, now))).replace("card you play first", "card you play this turn");
  const left = line.turns ?? 1;
  const when = left > 1 ? `Each of your next ${left} turns` : "Next turn";
  return `${when}, ${does}.`;
}

const sourceName = ({ es, ctx: { source } }: Now): string => (source.src === "card" ? es.game.content.cards[es.run.deck[source.card]!.card]!.name : "It");
const VERB: Partial<Record<Op["op"], string>> = { damage: "deal", block: "gain", draw: "draw", gainEnergy: "gain", gainGrit: "gain", applyStatus: "apply" };
function clause(op: Op, now: Now): string {
  if (op.op === "mech" && op.ev === "bleedAll") return "every foe bleeds at once";
  if (op.op === "mech" && op.ev === "debt") return "you go down to 1 energy";
  if (op.op === "mech" && op.ev === "unburn") return `${sourceName(now)} comes back to your hand`;
  if (op.op !== "repeat") return `${VERB[op.op] ?? op.op} ${phrase(op, now, false)}`;
  const what = and(op.effect.map((x) => clause(x, now)));
  return op.times === 1 ? what : `${what}, ${op.times} times`;
}
const and = (parts: readonly string[]): string => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)!}`);
