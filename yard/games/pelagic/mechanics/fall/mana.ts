// Mana. Each unrested source gives one as the turn starts, and each stone; what is not spent is gone as the turn ends. A
// cost's coloured part is paid by that colour or by mana of any colour, its generic part by whatever is left.
//
// A source of two colours keeps its mana until a cost spends it (`Source.rested`), so the cost chooses which of the two it
// was, for the whole cost at once: it never goes where another part of the same cost needed it more.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { relicId } from "../../../../packages/core/src/index.ts";
import type { Cause, Colour, FallState, ManaCost, Source } from "../types.ts";
import { COLOUR_WORD, COLOURS, FALL_EV } from "../types.ts";
import { cardByUid, faceAt, idOf, wholeCost, wordsOf } from "./data.ts";
import { floorSum, keepsakeOf, keepsakeStatic, keptStatic } from "./floor.ts";
import { lampsNow } from "./own.ts";
import type { CardRef } from "./lines.ts";
import { Ctx } from "./lines.ts";
import { tell } from "./queue.ts";
import { fallTuning } from "./tuning.ts";
import { DRY, DRY_NOW, SHUT, WAITS, blindTo, gives } from "./verbs/ground.ts";
import { MORE_MANA, NEXT_FREE } from "./verbs/index.ts";

/** How many sources she may lay on her first turn and on each after it: what she holds and who is with her adds to both. */
export function laysEach(es: EncSim, s: FallState): { readonly first: number; readonly later: number } {
  const { first, later } = fallTuning(es.game).lays;
  const more = keepsakeStatic(es, s, "lays") + floorSum(es, s, "lays");
  return { first: first + more, later: later + more };
}
/** How many she may lay now: none from the end of a turn of hers until the next has begun. */
export const laysNow = (s: FallState): number => (s.flags[SHUT] === 1 ? 0 : s.lays);

/** The turn's start: every source stands ready, the pool is what they and the stones give, with what waited for it, and she may lay again. */
export function refillMana(es: EncSim, s: FallState): void {
  s.mana = { glow: 0, drift: 0, heat: 0, any: (s.flags[WAITS] ?? 0) + (s.flags[MORE_MANA] ?? 0) };
  delete s.flags[WAITS];
  delete s.flags[SHUT];
  if ((s.flags[DRY] ?? 0) > 0) dries(s);
  for (const x of s.sources) {
    x.rested = false;
    gives(es, s, x);
  }
  if (s.flags[DRY_NOW] !== 1) for (const c of s.stones.colours ?? []) if (!blindTo(es, s, c)) s.mana[c] += 1;
  const each = laysEach(es, s);
  // What a keepsake gave as the fight opened is for the first turn.
  s.lays = es.enc.turn <= 1 ? each.first + s.lays : each.later;
}

/** One of the turns her sources skip has come. */
function dries(s: FallState): void {
  if (s.flags[DRY]! > 1) s.flags[DRY]! -= 1;
  else delete s.flags[DRY];
  s.flags[DRY_NOW] = 1;
}

/** How much of the mana she has now is there next turn, were this one to end. */
const holds = (es: EncSim, s: FallState): number => Math.min(manaNow(s), floorSum(es, s, "hold") + keepsakeStatic(es, s, "hold"));
/** Whether her sources skip this turn, and, where they skip the next, all the mana she starts it with as things stand; null where they do not. */
export const dryness = (es: EncSim, s: FallState): { readonly now: boolean; readonly next: number | null } => ({ now: s.flags[DRY_NOW] === 1, next: (s.flags[DRY] ?? 0) > 0 ? holds(es, s) : null });

/** Unspent mana is gone, but for what her followers and a keepsake hold for her. */
export function loseMana(es: EncSim, s: FallState): void {
  const held = holds(es, s);
  if (held > 0) s.flags[WAITS] = held;
  s.flags[SHUT] = 1;
  s.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
  for (const x of s.sources) if (x.colours.length === 2) x.rested = true;
}

/** The sources of two colours whose mana is still there. */
const open = (s: FallState): readonly Source[] => s.sources.filter((x) => !x.rested && x.colours.length === 2);
/** All the mana she has now. Food that can pay is none, nor is what is left of one (`change`). */
export const manaNow = (s: FallState): number => s.mana.glow + s.mana.drift + s.mana.heat + s.mana.any + open(s).length;

// ---- food that pays (Paid in Fish) ---------------------------------------------------------------------------------------------

/** How much of a cost each food can pay now; 0 where none can. */
export const foodPays = (es: EncSim, s: FallState): number => (s.kept.length > 0 ? keptStatic(es, s, "foodpays") : 0);
const CHANGE = "turn.change";
/** What is left of a food that was worth more than was still to pay: it pays as food does, until the turn ends. */
export const change = (s: FallState): number => s.flags[CHANGE] ?? 0;

// ---- a hunter that blinds her to a colour (rules 9: The Flasher) --------------------------------------------------------------

/** The flags of how much mana she has spent this turn on cards of each colour, against such a hunter alone. */
const SPENT = "turn.spent.";
/**
 * How much mana she has spent this turn on cards of each colour: all that a card cost her counts for its colour, and for both
 * of a card of two. A card of none counts for none. What the mana was that paid for it is no matter: the generic part of a
 * cost is paid by the game's own choice, and what goes dark is to be hers.
 */
export const spentOn = (s: FallState): Readonly<Record<Colour, number>> => ({ glow: s.flags[`${SPENT}glow`] ?? 0, drift: s.flags[`${SPENT}drift`] ?? 0, heat: s.flags[`${SPENT}heat`] ?? 0 });
/** The colours she is blinded to through her next turn, were this one to end now: as many as the hunter has lamps open, and none of two she has spent as much on where only one of them could be. */
export function blindNext(es: EncSim, s: FallState): readonly Colour[] {
  const [spent, lamps] = [spentOn(s), lampsNow(es, s)];
  return COLOURS.filter((c) => spent[c] > 0 && COLOURS.filter((k) => spent[k] >= spent[c]).length <= lamps);
}
/** How many of her sources and stones give nothing while she is blind to these. */
export const lostTo = (s: FallState, blind: readonly Colour[]): number =>
  s.sources.filter((x) => x.colours.length < 3 && x.colours.every((c) => blind.includes(c))).length + (s.stones.colours ?? []).filter((c) => blind.includes(c)).length;

// ---- what a card costs now --------------------------------------------------------------------------------------------------

/** The flags of a fight that a follower and a trick have been cast: the first of each may cost less. */
export const CAST = { follower: "cast a follower", trick: "cast a trick" } as const;

const CAST_OF = "turn.cast.";
/** The colours she has cast no card of yet this turn. */
export const uncast = (s: FallState): readonly Colour[] => COLOURS.filter((c) => s.flags[`${CAST_OF}${c}`] === undefined);
/** She has cast this card, for a keepsake that counts the first of each colour in a turn. */
export function castColours(es: EncSim, s: FallState, colours: readonly Colour[]): void {
  if (keepsakeStatic(es, s, "colour_less") > 0) for (const c of colours) s.flags[`${CAST_OF}${c}`] = 1;
}

/** How much less a card costs for each time it rose: the word's own, and what The Night Rise adds to it. */
export const eachRise = (es: EncSim, s: FallState): number => fallTuning(es.game).rise + (s.kept.length > 0 ? keptStatic(es, s, "risesoff") : 0);
/** What was taken off this card for a time, as far as it holds this turn, and for each time it rose. */
export function offNow(es: EncSim, s: FallState, uid: number): number {
  const { turn } = es.enc;
  const memo = s.memo[String(uid)];
  if (memo === undefined) return 0;
  const rose = memo.rose === undefined ? 0 : memo.rose * eachRise(es, s);
  return (memo.off ?? []).reduce((n, x) => (x.from <= turn && (x.until === null || x.until >= turn) ? n + x.n : n), rose);
}
/** Which trick alone costs nothing: the next she plays (`any`), or the next that costs mana (`paid`); null for none. */
export type NextFree = "any" | "paid" | null;
export const nextFree = (es: EncSim, s: FallState): NextFree =>
  s.flags[CAST.trick] === undefined && keepsakeStatic(es, s, "firsttrick_free") > 0 ? "any" : s.flags[NEXT_FREE] !== undefined ? "paid" : null;
/** What a keepsake takes off a card's cost now, for it is the first she casts this turn of these colours, or the first follower or trick of the turn or the fight. */
export type Cheaper = { /** The keepsake's name. */ readonly by: string; readonly n: number; readonly first: readonly Colour[] | "follower" | "trick"; readonly of: "turn" | "fight" };
export function cheaperBy(es: EncSim, s: FallState, uid: number): readonly Cheaper[] {
  const data = cardByUid(es, uid)?.data;
  if (data === undefined || data.kind === "source") return [];
  const by = (name: string, first: Cheaper["first"], of: Cheaper["of"], times = 1): readonly Cheaper[] => {
    const n = times * keepsakeStatic(es, s, name);
    return n === 0 ? [] : [{ by: es.game.content.relics[relicId(idOf(keepsakeOf(es, s, name)!.key))]!.name, n, first, of }];
  };
  const colours = uncast(s).filter((c) => data.colours.includes(c));
  return [
    ...by("colour_less", colours, "turn", colours.length),
    ...(data.kind === "follower" && s.flags[CAST.follower] === undefined ? by("first_less", "follower", "fight") : []),
    ...(data.kind === "trick" && s.ledger.turn.tricks === 0 ? by("trick_less", "trick", "turn") : []),
  ];
}
/** How much less this card costs now, for all that says so. */
function off(es: EncSim, s: FallState, uid: number): number {
  const card = cardByUid(es, uid);
  if (card === null) return 0;
  let n = 0;
  const own = wordsOf(es.game, card.key, card.tier).statics?.["off"];
  if (own !== undefined) {
    const c = new Ctx(es, s, { by: "card", key: card.key, id: uid });
    c.me = { uid } satisfies CardRef;
    n += Math.max(0, Number(own(c)));
  }
  n += offNow(es, s, uid);
  for (const x of cheaperBy(es, s, uid)) n += x.n;
  return card.data.kind === "trick" && nextFree(es, s) !== null ? n + 99 : n;
}
/**
 * A cost with `n` less to pay: the generic part first, then the coloured. Where a cost of two colours loses some of them and
 * not all, no rule says which stays, so what is left is mana of any colour. Regression (by hand, 2026-12-22): a Glass Shrimp
 * that rose asked for the one Drift she had spent, with Glow to spare.
 */
export function less(cost: ManaCost, n: number): ManaCost {
  if (n <= 0) return cost;
  const generic = Math.max(0, cost.generic - n);
  const asked = COLOURS.filter((c) => (cost.pips[c] ?? 0) > 0);
  const pips = asked.reduce((k, c) => k + cost.pips[c]!, 0);
  const left = Math.max(0, pips - (n - (cost.generic - generic)));
  if (left === pips) return { generic, pips: cost.pips };
  if (asked.length > 1) return { generic: left, pips: {} };
  return { generic: 0, pips: left === 0 ? {} : { [asked[0]!]: left } };
}
export const costFree = (c: ManaCost): boolean => c.generic === 0 && COLOURS.every((k) => (c.pips[k] ?? 0) === 0);
/** What the whole card costs now, every "costs less" counted; `young`: what it costs to cast it young. */
export function costNow(es: EncSim, s: FallState, uid: number, young = false): ManaCost {
  const card = cardByUid(es, uid);
  if (card === null) return { generic: 0, pips: {} };
  return less(young ? { generic: fallTuning(es.game).young, pips: {} } : faceAt(card.data, card.tier).cost, off(es, s, uid));
}

// ---- paying -------------------------------------------------------------------------------------------------------------------

/**
 * How a cost is met: what each colour is short, and the two-colour sources its coloured part spends. `fish`: what of the generic
 * part no mana is left for, which food pays: `food` of them, once what was left of one before (`change`) has gone. `generic`:
 * what whatever is left pays; where any mana pays for any colour (Abalone), what a colour is short of is in it.
 */
type Plan = { readonly generic: number; readonly short: Readonly<Record<Colour, number>>; readonly genericShort: number; readonly seams: readonly Source[]; readonly pool: Readonly<Record<Colour, number>>; readonly any: number; readonly fish: number; readonly food: number; readonly change: number };

function planOf(es: EncSim, s: FallState, cost: ManaCost): Plan {
  const pool = { glow: 0, drift: 0, heat: 0 };
  const need = { glow: 0, drift: 0, heat: 0 };
  let whole = cost.generic;
  for (const c of COLOURS) {
    const n = cost.pips[c] ?? 0;
    whole += n;
    pool[c] = Math.min(s.mana[c], n);
    need[c] = n - pool[c];
  }
  const seams = need.glow + need.drift + need.heat === 0 ? [] : seamsFor(open(s), need);
  let any = 0;
  const short = { glow: 0, drift: 0, heat: 0 };
  let generic = cost.generic;
  if (keepsakeStatic(es, s, "any_pays") > 0) generic += need.glow + need.drift + need.heat;
  else
    for (const c of COLOURS) {
      const by = Math.min(s.mana.any - any, need[c]);
      any += by;
      short[c] = need[c] - by;
    }
  const missing = short.glow + short.drift + short.heat;
  const unpaid = Math.max(0, whole - missing - manaNow(s));
  // Food is no mana, and pays no colour whatever mana does.
  const forFood = Math.min(unpaid, cost.generic);
  const each = foodPays(es, s);
  const old = Math.min(change(s), forFood);
  const food = each === 0 ? 0 : Math.min(s.fall, Math.ceil((forFood - old) / each));
  const worth = old + food * each;
  const fish = Math.min(forFood, worth);
  return { generic, short, genericShort: unpaid - fish, seams, pool, any, fish, food, change: change(s) - old + worth - fish };
}

/** Spends as many two-colour sources on these colours as can go there, and takes what they pay off `need`. */
function seamsFor(all: readonly Source[], need: Record<Colour, number>): readonly Source[] {
  const of = (a: Colour, b: Colour): Source[] => all.filter((x) => x.colours.includes(a) && x.colours.includes(b));
  const [gd, dh, gh] = [of("glow", "drift"), of("drift", "heat"), of("glow", "heat")];
  let best: { readonly paid: number; readonly take: readonly (readonly [Source[], number, Colour])[] } = { paid: -1, take: [] };
  // How many of the first kind go to Glow settles the rest: each other source goes where it is still needed.
  for (let i = 0; i <= Math.min(gd.length, need.glow); i++) {
    const left = { ...need, glow: need.glow - i };
    const take: [Source[], number, Colour][] = [[gd, i, "glow"]];
    const give = (xs: Source[], used: number, c: Colour): number => {
      const n = Math.min(xs.length - used, left[c]);
      left[c] -= n;
      take.push([xs, n, c]);
      return used + n;
    };
    give(gd, i, "drift");
    give(dh, give(dh, 0, "drift"), "heat");
    give(gh, give(gh, 0, "glow"), "heat");
    const paid = take.reduce((n, [, k]) => n + k, 0);
    if (paid > best.paid) best = { paid, take };
  }
  const used: Source[] = [];
  const at = new Map<Source[], number>();
  for (const [xs, n, c] of best.take) {
    const from = at.get(xs) ?? 0;
    used.push(...xs.slice(from, from + n));
    at.set(xs, from + n);
    need[c] -= n;
  }
  return used;
}

/** How many food this cost would take now, once her mana is gone. */
export const foodFor = (es: EncSim, s: FallState, cost: ManaCost): number => planOf(es, s, cost).food;

/** Why what she has now cannot pay the cost, or null: all that is short, and the colours among it ("1 Heat short", "6 mana short, 1 of it Drift"). */
export function payProblem(es: EncSim, s: FallState, cost: ManaCost): string | null {
  const p = planOf(es, s, cost);
  const colours = COLOURS.filter((c) => p.short[c] > 0);
  const said = colours.map((c) => `${p.short[c]} ${COLOUR_WORD[c]}`).join(" and ");
  if (p.genericShort === 0) return said === "" ? null : `${said} short`;
  const all = colours.reduce((n, c) => n + p.short[c], p.genericShort);
  return said === "" ? `${all} mana short` : `${all} mana short, ${said.replace(/^\d+/, "$& of it")}`;
}

type Pool = Readonly<Record<Colour, number>>;

/** What the other cards of her hand cost once this one is played, those that ask for a colour: a follower has joined by then. */
function othersAsk(es: EncSim, s: FallState, but: number): readonly ManaCost[] {
  const { turn } = s.ledger;
  const then: FallState = cardByUid(es, but)?.data.kind === "follower" ? { ...s, ledger: { ...s.ledger, turn: { ...turn, joined: (turn.joined ?? 0) + 1 } } } : s;
  return es.enc.piles.hand
    .filter(({ uid }) => (uid as number) !== but)
    .map(({ uid }) => costNow(es, then, uid as number))
    .filter((c) => COLOURS.some((k) => (c.pips[k] ?? 0) > 0));
}

/** The colour her hand asks for least pays first. */
function sparest(mana: Pool, asks: readonly ManaCost[], generic: number): Pool {
  const wants = (c: Colour): number => asks.reduce((n, x) => n + (x.pips[c] ?? 0), 0);
  const left = { glow: mana.glow, drift: mana.drift, heat: mana.heat };
  const spare = (c: Colour): number => (left[c] > 0 ? left[c] - wants(c) : Number.NEGATIVE_INFINITY);
  for (let n = generic; n > 0; n--) left[COLOURS.reduce((a, b) => (spare(b) > spare(a) ? b : a))] -= 1;
  return left;
}

/**
 * What is left of each colour once they have paid this much of a generic cost: whatever keeps the most other cards of her
 * hand within reach, among those the most colours, and then what her hand asks for most. Regressions: a young Wreckfish took
 * her one Drift, which the Barrel Shrimp beside it needed, with two Heat to spare (by hand, 2026-12-22); a Moray took all
 * three Glow and left two Drift, with a second Moray about to rise (a stranger, 2026-12-23); and a young Wreckfish took the
 * one Glow of a Spawning Run that its own joining had made cheap enough (a player, 2026-12-27).
 */
function kept(es: EncSim, s: FallState, uid: number, generic: number): Pool {
  const { mana } = s;
  const had = COLOURS.filter((c) => mana[c] > 0);
  const asks = had.length > 1 ? othersAsk(es, s, uid) : [];
  const reach = (left: Pool): number => asks.filter((c) => payProblem(es, { ...s, mana: { ...left, any: mana.any } }, c) === null).length;
  /** Cards in reach first, then colours left: there are never more than three of those. */
  const worth = (left: Pool): number => reach(left) * (COLOURS.length + 1) + COLOURS.filter((c) => left[c] > 0).length;
  let best = sparest(mana, asks, generic);
  if (had.length < 2) return best;
  let most = worth(best);
  for (let g = 0; g <= Math.min(mana.glow, generic); g++)
    for (let d = 0; d <= Math.min(mana.drift, generic - g); d++) {
      const heat = mana.heat - (generic - g - d);
      if (heat < 0) continue;
      const left = { glow: mana.glow - g, drift: mana.drift - d, heat };
      const n = worth(left);
      if (n > most) [best, most] = [left, n];
    }
  return best;
}

/** Pays this card's cost; the caller has asked `payProblem` first. */
export function pay(es: EncSim, s: FallState, uid: number, cost: ManaCost, cause: Cause): void {
  const p = planOf(es, s, cost);
  const problem = payProblem(es, s, cost);
  if (problem !== null) throw new Error(`the fall cannot pay this cost: ${problem}`);
  if (lampsNow(es, s) > 0) for (const c of cardByUid(es, uid)?.data.colours ?? []) s.flags[`${SPENT}${c}`] = (s.flags[`${SPENT}${c}`] ?? 0) + wholeCost(cost);
  for (const c of COLOURS) s.mana[c] -= p.pool[c];
  s.mana.any -= p.any;
  for (const x of p.seams) x.rested = true;
  // The generic part: mana of a colour first, then a source of two, then mana of any colour, which is the best to keep.
  const generic = p.generic - p.fish;
  const coloured = Math.min(generic, COLOURS.reduce((n, c) => n + s.mana[c], 0));
  if (coloured > 0) s.mana = { ...kept(es, s, uid, coloured), any: s.mana.any };
  for (let n = generic - coloured; n > 0; n--) {
    const [seam] = open(s);
    if (seam !== undefined) seam.rested = true;
    else s.mana.any -= 1;
  }
  if (p.fish === 0) return;
  if (p.change > 0) s.flags[CHANGE] = p.change;
  else delete s.flags[CHANGE];
  if (p.food === 0) return;
  s.fall -= p.food;
  tell(es, s, FALL_EV.paid, p.food, { who: { c: uid }, cause });
}
