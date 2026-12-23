// A card's words. Each side of a card is a sentence with places in it, and each place is filled from the card's own
// data, so a number is written once. In the hand a place says what it comes to now, and what that hangs on: "10 damage, 3
// less for each energy you spend first". Regression (a stranger, 2026-12-23): it said the number alone, "Order is the whole
// puzzle, and why the number moves stands only in the box I get by pointing."
//
//   $0      what the first thing the card does comes to: "4 damage, 3 more for each energy left"
//   #0      its number alone; @0 when a line comes: "Next turn", "Each of your next 2 turns"
//   $1.0    the first thing inside the second (a condition, a line, a repeat); $1!0 the first of its other branch
//   $t0.0   the first thing its first trigger does; $b0 the first thing it does when it burns
//   {kept}  of a Power in play: " (12 now)", the Block the foes would leave you
//   ~it ~a  "it" or "a foe" in place of "the foe"; ~bare without whom it reaches; ~once without how often it lands;
//   ~again  only how often it lands once more: "hit 3 more times"

import type { Amount, CardDef, CardFace, CardNow, Count, DelayedEffect, Effect, EffectCtx, EncSim, Game, Op } from "../../../packages/core/src/index.ts";
import { computeHit, evalAmount, hitFactors, hitOn, mechHitBonus, partsInHand, statusTableOf, statusesOf } from "../../../packages/core/src/index.ts";
import type { CardData, CountOf } from "./kinds.ts";
import { WICK } from "./kinds.ts";
import { outOfReach } from "./foes.ts";

type Slot = { readonly how: "$" | "#" | "@"; readonly of: "" | "b" | "t"; readonly path: readonly string[]; readonly as: string | null };
/** The fight as a place's words begin, and what is played there; `known` false where a number can no longer be told. */
type Now = { readonly es: EncSim; readonly ctx: EffectCtx; readonly known: boolean; /** What each hit of the card lands for, where one foe takes them all. */ readonly hits: readonly number[]; /** It happens on a later turn. */ readonly later?: true };

const SLOT = /([$#@])([bt]?)(\d+(?:[.!]\d+)*)(?:~(\w+))?/g;

export function cardWords(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  if (card.type === "junk") return null;
  const side = tier > 0 ? 1 : 0;
  const data = card.mech?.[WICK] as unknown as CardData | undefined;
  if (data === undefined) return null;
  const printed = side === 1 ? card.upgraded : card.base;
  const face = game.rules.mechanics.defining.face?.({ relics: held ?? now?.run.relics ?? [] } as never, card.id, printed, now?.inHand as never) ?? printed;
  const parts = now?.fight != null && now.inHand !== null ? partsInHand(now.fight, now.inHand) : null;
  const at = (k: number): Now | null => {
    const c = parts?.(k).combat;
    return c == null ? null : { es: c.es, ctx: c.ctx, known: c.countsUnknown !== true, hits: c.es.enc.enemies.length === 1 ? (c.landed ?? []).map((h) => h.amount) : [] };
  };
  // What a card does when it burns is told by the fight as it stands.
  const burning: Now | null = now?.fight != null && now.inHand !== null
    ? { es: now.fight, ctx: { source: { src: "card", card: now.inHand, attack: true }, target: null, subject: null, paired: false }, known: true, hits: [] } : null;
  const words = data.says[side].replace(SLOT, (_all, how: Slot["how"], of: Slot["of"], path: string, as: string | undefined) => {
    const steps = path.split(/(?=[.!])/);
    const op = opAt(of === "b" ? (data.sides[side].whenBurns ?? []) : of === "t" ? "triggers" : face.effect, steps, card, side);
    const waits = of === "" && steps.length > 1 && face.effect[Number(steps[0])]?.op === "delay";
    const now = of === "" ? at(Number(steps[0])) : of === "b" ? burning : null;
    return fill({ how, of, path: steps, as: as ?? null }, op, now !== null && waits ? { ...now, later: true } : now);
  });
  return [has(face, "pocket") ? "Stays." : "", words.replace("{kept}", () => keptNow(card, now)), has(face, "exhaust") ? "Burns." : "", has(face, "fleeting") ? "Gone when your turn ends." : ""].filter((w) => w !== "").join(" ");
}
/** Of a Power in play, the Block the foes would leave you. It plays the turn's end on in a copy, so no other card may ask. */
function keptNow(card: CardDef, now: CardNow | undefined): string {
  const fight = now?.fight;
  if (fight == null || now?.inHand !== null || fight.enc.phase !== "player" || !fight.enc.piles.habits.some((uid) => fight.run.deck[uid]!.card === card.id)) return "";
  return ` (${evalAmount(fight, { base: 0, per: 1, of: { count: "mech", id: WICK, of: "kept" satisfies CountOf } }, { source: { src: "case" }, target: null, subject: null, paired: false })} now)`;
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
  if (of.count === "exhausted") return "card burned this fight";
  if (of.count === "differentStatusesOn") return "kind of mark on the foe";
  if (of.count === "statusStacks") return of.status === "grit" ? "Flame you have" : "Bleeding on the foe";
  return of.count;
}
/** What moves a count from where it stands in the hand: up for each of these, or `down`. The others say what they are made of. */
const MOVES: Readonly<Record<string, { readonly each: string; readonly down?: true }>> = {
  energy: { each: "energy you spend first", down: true }, spent: { each: "energy you spend first", down: true },
  hand: { each: "card you play first", down: true }, pile: { each: "card you draw", down: true },
  playedThisTurn: { each: "card you play first" }, exhausted: { each: "card you burn" }, ashes: { each: "card you burn" },
  caught: { each: "time you come to 1 energy" }, lines: { each: "thing you set for next turn" }, stayed: { each: "turn it stays" },
  dropped: { each: "Block you gain first" }, bleeding: { each: "Bleeding you apply first" }, grit: { each: "Flame you gain first" },
};
const moves = (of: Count) => MOVES[of.count === "mech" ? of.of : of.count === "statusStacks" ? of.status : of.count];

/** Why an amount in the hand is `n`, after it: ", 4 more for each card you play first", ": 11 plus your Block". `at`: what another amount would come to. */
function because(a: Amount, n: number, at: (a: Amount) => number | null): string {
  if (typeof a === "number") return "";
  const { base, per, of } = a, bare = at(base) ?? base;
  if (of.count === "mech" && of.of === "brighter") return "";
  if (of.count === "mech" && of.of === "doubled") return ", doubled for each turn it stays";
  const same = per === 1 ? equal(of) : null;
  if (same !== null) return bare === 0 ? `: ${same}` : base === 0 ? `: ${same} plus ${bare}` : `: ${bare} plus ${same}`;
  if (of.count === "mech" && of.of === "keeper") return `: ${bare}, 4 for each light in your lantern and 1 for each Flame`;
  const way = moves(of);
  if (way === undefined) return base === 0 ? `${n === per ? "" : `, ${per}`} for each ${each(of)}` : `: ${bare}, and ${per} for each ${each(of)}`;
  if (way.down === true && n <= bare) return `, ${per} more for each ${each(of)}`;
  const next = at({ ...a, base: base + (way.down === true ? -per : per) }), step = next === null ? 0 : Math.abs(next - n);
  return `, ${step || per} ${way.down === true ? "less" : "more"} for each ${way.each}`;
}
/** Why it lands as often as it does: ", once more for each card you play first". */
const often = (a: Amount): string => (typeof a === "number" ? "" : moves(a.of) === undefined ? `, once for each ${each(a.of)}` : `, once ${moves(a.of)!.down === true ? "less" : "more"} for each ${moves(a.of)!.each}`);

function equal(of: Count): string | null {
  if (of.count === "block") return "your Block";
  if (of.count === "statusStacks" && of.status === "bleeding") return of.target.sel === "subject" ? "its Bleeding" : "the foe's Bleeding";
  return of.count === "mech" && of.of === "allBleeding" ? "the Bleeding on every foe" : null;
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
  if (of.count === "mech") {
    if (of.of === "doubled") return `${number(per, noun)}${whom}, doubled for each turn it stayed`;
    if (of.of === "keeper") return `${number(base, noun)}, 4 more for each light in your lantern and 1 for each Flame`;
    if (of.of === "brighter") return `${number(base, noun)}${whom}`;
  }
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
/** A hit of `n` from this card as it would land on a foe, or on one with no marks. `whole`: before the foe's own rule takes from it. */
function lands(now: Now, n: number, on: Now["ctx"]["target"], whole = false): number {
  const { es } = now;
  // Who has just come is out of reach this turn only: a line for later promised "0 damage" (a guest, 2026-12-22).
  const foe = on !== null && now.later === true && outOfReach(es, on) ? null : on;
  const marks = foe === null ? {} : statusesOf(es, { unit: "enemy", uid: foe });
  const more = foe === null ? 0 : mechHitBonus(es, foe, now.ctx.source);
  const hit = computeHit(n + more, es.enc.player.statuses, marks, now.ctx.source.src === "card" && now.ctx.source.attack, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  return foe === null || whole ? hit : hitOn(es, { unit: "player" }, { unit: "enemy", uid: foe }, hit, now.later === true ? null : now.ctx.source);
}

/**
 * " (halved)" where the foe's own rule takes half of a hit. Regression (a stranger, 2026-12-23): First Light said 8 against a
 * shut clam. "I could not make 8 out of 10 + 2 halved. The card face never says that the number is already halved."
 */
function halved(now: Now, a: Amount, foe: Now["ctx"]["target"]): string {
  // What the card does first may have felled it.
  if (foe === null || now.later === true || now.es.enc.enemies.every((e) => e.uid !== foe)) return "";
  const n = evalAmount(now.es, a, { ...now.ctx, target: foe }), whole = lands(now, n, foe, true);
  return whole > 1 && lands(now, n, foe) === Math.ceil(whole / 2) ? " (halved)" : "";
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
  // One that reaches every foe is never aimed, so nothing later says what a shell or a mark makes of it: Sootfall said 21 and took 11 (a guest, 2026-12-23).
  const apiece = op.target.sel === "allEnemies" && now.known ? [...new Set(now.es.enc.enemies.filter((e) => !outOfReach(now.es, e.uid)).map((e) => lands(now, evalAmount(now.es, a, { ...now.ctx, target: e.uid }), e.uid)))] : [];
  const lots = read(op.times, now), whys = (n: number, foe: Now["ctx"]["target"]) =>
    `${times(op.times, now)}${now.later === true ? "" : `${because(a, n, (x) => read(x, now, (y) => lands(now, y, foe), true))}${lots === null || lots === 0 ? "" : often(op.times)}`}`;
  const alone = now.es.enc.enemies.length === 1 ? now.es.enc.enemies[0]!.uid : null;
  if (apiece.length === 1 && (apiece[0]! > 0 || typeof a === "number")) return `${apiece[0]!} damage${halved(now, a, alone)}${whom}${whys(apiece[0]!, alone)}`;
  if (apiece.length > 1) return `${apiece.slice(0, -1).join(", ")} or ${apiece.at(-1)!} damage${whom}${whys(apiece.at(-1)!, null)}`;
  if (n !== null && (n > 0 || typeof a === "number")) return `${n} damage${halved(now, a, now.ctx.target ?? alone)}${whom}${whys(n, now.ctx.target ?? alone)}`;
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
  const noun = op.op === "applyStatus" ? plain(MARK[op.status as keyof typeof MARK]) : op.op === "mech" && op.ev === "firefly" ? fireflies : (NOUNS[op.op] ?? String);
  const whom = op.op === "applyStatus" && op.target.sel === "allEnemies" ? " to every foe" : "";
  const n = typeof a === "number" ? a : now === null ? null : read(a, now);
  if (bare) return String(n ?? a);
  // Where a count comes to nothing yet, the card says what it counts.
  return n === null || (n === 0 && typeof a !== "number") ? amount(a, noun, whom, op.op === "applyStatus" ? noun(2).slice(1) : "") : `${number(n, noun)}${whom}${now === null || now.later === true ? "" : because(a, n, (x) => read(x, now))}`;
}

/** A line of the Next turn list: when it comes, and what it does. */
export function lineWords(es: EncSim, line: DelayedEffect): string {
  const now: Now = { es, ctx: { source: line.source, target: null, subject: null, paired: false }, known: line.open !== true, hits: [], later: true };
  // What is still to come counts the whole turn, the cards after it too.
  const does = and(line.effect.map((op) => clause(op, now))).replace("card you play first", "card you play this turn");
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
