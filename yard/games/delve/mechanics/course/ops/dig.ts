// Family `dig` (A3 r1; part P-lode): the seam's face and its dig (2.9), and the lode road's new ops (synthesis 12.2 S25
// to S31). The contract seat moved the dig here from work.ts (2026-12-12) with its behaviour unchanged; P-lode widened it
// (2026-12-12): S25 a card after Follow the Vein digs as if on the face (`WorkScratch.faceAt`), S26 Strip the Seam digs
// the seam out, S27 Digging Cairn adds ore to the seam, S28 Ore Cart and S29 Mother Lode change what a dig puts in the pack and
// counts, S30 a `deep` digger digs a seam of any metal, S31 a digger's `onFace` ops fire as it digs (the Work fires them:
// `faceOps`). Muffle, Struck Lode's loose ore and its ore hits stay in work.ts (P-roads).
//
// The ore's books (LN167 R5: the lode's count is ore beyond the seam's own, so the starter's Picks on the face feed none
// of it; synthesis 10.1 names what does: Digging Cairn, Mother Lode's second count, Strip the Seam, loose ore). Every dig goes
// through `take`, so each is kept one way:
//   - `dug`: the seam's ore dug this fight, Digging Cairn's with it, since it lies in the seam; paid as the fight is won, and
//     what `progress` reads;
//   - `loose`: ore shaken loose (Struck Lode, Shake Loose; work.ts); paid;
//   - `beyond` (the count `oreBeyond`): the loose ore; all the ore Strip the Seam digs, and all a digger digs along Follow
//     the Vein (P-lode, 2026-12-12: Follow's retune, below); the seam's ore any other dig takes past
//     what the seam held as the fight opened (Digging Cairn's, once the seam's own is out); and one count more for every seam
//     ore dug for each Mother Lode standing;
//   - `extra`: Ore Cart's ore, paid as the fight closes and read by no count.
// The count `oreDug` is the seam's ore dug and the loose (`oreDugOf`); `oreBeyond` is `beyond` (`oreBeyondOf`), and while a
// Work runs `WorkScratch.ore`: `beyond` from before it, and each ore dug in it once, the seam's own too, with Mother
// Lode's counts (2026-12-22: a digger on the face fires last, so Burst the Vein counts after the Work, and what that dig
// took counts for it in this Work; the next one counts only what was beyond).
// Follow the Vein, as first built, made a dig off the face worth what one on it is, and the strong player laid it in 1 to 4
// of 30 of the meadow's first fights in every deck tried (a block and a card for a second dig a Work, which a four-ore
// seam rarely needs). The ore it follows is beyond the seam's own, so it feeds the lode's count as the road's partners
// list has it (content/pool/skeleton.ts ROAD_POOL); with the lode's term at the leaf (`lodeTerm`) the same player lays it
// beside a Burst of the Vein in 19 of 30.

import type { RelicId } from "../../../../../packages/core/src/index.ts";
import type { About, CourseCardData, CourseOp, CourseState, CourseTuning, Tier, WorkRules } from "../../types.ts";
import { placeIndex } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { leftInHand, timesWord, works } from "./counts.ts";
import type { Family, FireCtx, WorkCtx } from "./family.ts";
import { is } from "./family.ts";
import { atPoint, keepsakeId } from "../keepsakes.ts";
import { digAt, reachesSeam, sizeAt, standingTier, stepsAt } from "../tiers.ts";

// ---- the ore's books, as the counts read them ---------------------------------------------------------------------

/** The count `oreBeyond` (LN167 R5): the ore dug this fight beyond the seam's own (the books above). */
export const oreBeyondOf = (c: CourseState): number => c.beyond ?? 0;

/** The ore dug this fight, the seam's and the loose: what a foe that asks for her digging reads, and what goes up in a blast. */
export const oreDugOf = (c: CourseState): number => c.dug + c.loose;

/**
 * The count `oreDug`, as her cards read it (Dirt Heap's): the ore dug this fight, each ore a Mother Lode stood over as often
 * as it says. Regression (2026-12-24, a player's question played through the rules): it said "your cards count each ore you
 * dig twice", and the Dirt Heap counted it once.
 */
export const oreCountedOf = (c: CourseState): number => oreDugOf(c) + (c.again ?? 0);

/** The ore this fight has won so far, paid as it is won: the seam's, the loose, and what a card put beside it. */
export const oreWonOf = (c: OreBooks & { readonly extra?: number }): number => oreKeptOf(c) + (c.extra ?? 0);

type OreBooks = { readonly dug: number; readonly loose: number; readonly burnt?: number; readonly putBack?: number };
/** Of the ore dug and shaken loose this fight, what is still hers: less what went up in a blast, and what she put back in the seam. */
export const oreKeptOf = (c: OreBooks): number => c.dug + c.loose - (c.burnt ?? 0) - (c.putBack ?? 0);

/**
 * Half the ore dug and shaken loose in a Work with Burst the Vein, rounded up, goes up in its blast. A second blast of the
 * Work counts the same ore, and takes no more; what earlier Works won stays hers, and counts again. Its price (2026-12-22):
 * with none, a fresh player won an act by it alone, every fight over by the second turn, and kept all the ore for the
 * forge; with all of it gone, a deck built round it won 6 of 44 Hard runs where it had won 18.
 */
export function burnOre(x: FireCtx): void {
  const { c } = x, { ore, burnt, again, againGone } = x.w.before, won = oreDugOf(c) - ore;
  // Ore that lies in the seam again (Put It Back) burns no more, though the blast counts it.
  const n = Math.min(oreKeptOf(c), Math.ceil(won / 2) - ((c.burnt ?? 0) - burnt));
  if (n <= 0) return;
  c.burnt = (c.burnt ?? 0) + n;
  // What a Mother Lode had this Work's ore count goes with it, in the same part.
  const gone = againGone + Math.round((((c.again ?? 0) - again) * (c.burnt - burnt)) / won);
  if (gone > (c.againGone ?? 0)) c.againGone = gone;
  x.port.emit("burnt", n, x.b < 0 ? { card: x.s.uid } : { card: x.s.uid, block: x.b });
}

/** Whether an event of the course is a card's dig (`take`). Ore shaken loose is no dig, nor is what an Ore Cart brings. */
export const isDig = (ev: string): boolean => ev === "dug" || ev === "quiet";

/** What an event of the course adds to it as the Work plays (`take`, `shakeLoose`, `packOre`). */
export const oreWonBy = (ev: string, n: number): number => (isDig(ev) || ev === "loosed" || ev === "packed" ? n : ev === "burnt" || ev === "putBack" ? -n : 0);

// ---- who digs, and where -------------------------------------------------------------------------------------------

/**
 * The keepsakes the run holds, as the Work's rules carry them (keepsakes.ts `KeepsakeCtx.held`: the Work reads the fight
 * only through its port). The contract's `WorkRules` names no such field yet; until the rules carry it, none.
 */
export const heldBy = (r: WorkRules): readonly string[] => ("held" in r && Array.isArray(r.held) ? (r.held as readonly string[]) : []);

/** A card's digs as the keepsakes held leave them (keepsakes.ts point `digs`: Keld's Stamp's Picks dig no more). */
export function digsOf(card: string, data: CourseCardData, held: readonly string[]): number {
  return atPoint("digs", { c: null, n: data.digs ?? 0, card, data, held });
}

/**
 * Whether a card that digs `digs` times D, at `tier`, digs a seam of `metal`: a `deep` digger any metal (S30), any other
 * by the tuning's reach (2.9). The row's view and the text game read it as the Work does.
 */
export function canDig(data: CourseCardData, tier: Tier, t: CourseTuning, metal: Tier, digs: number = data.digs ?? 0): boolean {
  return digs > 0 && (data.deep === true || reachesSeam(t, tier, metal));
}

/**
 * Whether the firing card digs in place of its ops (2.9): it digs, its last block is the face (or Follow the Vein to its
 * left has it dig as if there, S25, while the seam holds ore, whatever covers the face; or every block is the face, as the
 * Geode has it), and it reaches the seam's metal.
 */
export function digsHere(x: Pick<FireCtx, "s" | "b" | "end" | "tier" | "face" | "w" | "c" | "r">): boolean {
  const there = x.end === x.face() || (x.b >= 0 && x.c.seam.ore > 0 && (x.w.faceAt[x.b] === true || x.c.seam.all === true));
  return there && canDig(x.s.data, x.tier, x.r.t, x.c.seam.metal, digsOf(x.s.card, x.s.data, heldBy(x.r)));
}

/** Whether an op is a dig of its own, face or no face (Strip the Seam, Digging Cairn): with the face's dig, all a card does under a foe's shield. */
export const digsAnywhere = (op: CourseOp): boolean => op.op === "digAll" || op.op === "digSeam";

/** Whether a card digs where it is laid to: on the seam's face, or where Follow the Vein has it. */
const digsOnFace = (card: string, data: CourseCardData, r: WorkRules): boolean => digsOf(card, data, heldBy(r)) > 0;

/**
 * Whether a card is one that digs, wherever it lies and whatever the seam: what breaks a foe's stone and still fires.
 * Regression (2026-12-24): Strip the Seam and Digging Cairn, which dig from any block, were spent on the stone.
 */
export const isDigger = (card: string, data: CourseCardData, r: WorkRules): boolean => digsOnFace(card, data, r) || data.ops.some(digsAnywhere);

/** The ops a digger fires as it digs (S31: Rock Drill's), after its dig; the Work fires them as a card's ops. */
export const faceOps = (data: CourseCardData): readonly CourseOp[] => data.onFace ?? [];

/** The cards left in the hand by which a card that digs does what it does on any other block too, one entry for each time (`digHits`, Elbow Grease). */
export const hitsWithDig = (x: Pick<WorkCtx, "port" | "w" | "r">): readonly number[] =>
  leftInHand(x).flatMap((h) => (h.junk ? [] : x.r.data(h.card).ops.flatMap((op) => (op.op === "digHits" ? new Array<number>(stepsAt(op.n, h.tier)).fill(h.uid) : []))));

/** Whether a Muffle to its left quiets the firing card's digs this Work (`muffle`, work.ts). */
const quietHere = (x: FireCtx): boolean => x.b >= 0 && x.w.quiet[x.b] === true;

/** Ore goes in the pack beside what was dug (Ore Cart, Lucky Find): paid as the fight is won, and said as it lands. */
export function packOre(x: FireCtx, n: number, about: About): void {
  if (n <= 0) return;
  x.c.extra = (x.c.extra ?? 0) + n;
  x.port.emit("packed", n, about);
}

/**
 * Takes `got` ore from the seam for the card firing (a dig on the face or along Follow the Vein, Strip the Seam), and
 * keeps the books: the seam's dug; the ore beyond it (all of it with `along`, else what passes the seam's own; Mother
 * Lode's counts); Ore Cart's ore; heard, or quiet under a Muffle; and while a thing with `oreHits` stands, each ore hits,
 * as often as a Mother Lode has it count.
 * Then the Guard the card before it owes for the dig (Brace), and the ore a keepsake shakes loose beside it (keepsakes.ts
 * point `dig`: Pick Strap).
 */
function take(x: FireCtx, got: number, along: boolean): void {
  const { c, port } = x;
  if (got <= 0) return;
  if (x.b >= 0) port.foesAsk?.swings({ card: x.s.uid, block: x.b, width: x.s.width });
  const past = (dug: number): number => Math.max(0, dug - c.seam.start);
  const before = c.dug;
  c.seam.ore -= got;
  c.dug += got;
  let again = 0;
  const standing = c.built.filter(works);
  for (const thing of standing) for (const op of x.r.data(thing.card).ops) if (op.op === "oreAgain") again += stepsAt(op.n, standingTier(thing));
  c.beyond = oreBeyondOf(c) + (along ? got : past(c.dug) - past(before)) + again * got;
  if (again > 0) c.again = (c.again ?? 0) + again * got;
  x.w.ore += got + again * got;
  port.emit(quietHere(x) ? "quiet" : "dug", got, { card: x.s.uid, block: x.b });
  port.foesAsk?.dug({ card: x.s.uid, block: x.b, width: x.s.width }, got);
  for (const cart of standing) for (const op of x.r.data(cart.card).ops) if (op.op === "oreExtra") packOre(x, stepsAt(op.n, standingTier(cart)) * got, cart.at < 0 ? { card: cart.uid } : { card: cart.uid, block: cart.at });
  for (const lode of standing)
    for (const op of x.r.data(lode.card).ops) if (op.op === "oreHits") x.strike(lode.uid, x.foes(op.who, lode), () => op.per * (1 + again) * got, { block: lode.at });
  for (const owed of x.b < 0 ? [] : x.w.digGuard[x.b]!) {
    if (owed.paid) continue;
    owed.paid = true;
    port.guard(owed.n, owed.by);
  }
  shakeLoose(x, atPoint("dig", { c, n: got, card: x.s.card, data: x.s.data, block: x.b, held: heldBy(x.r) }), keepsakeId("strap") as RelicId);
}

/**
 * Shakes `n` ore loose for the card firing (Struck Lode, Shake Loose, Strip the Seam, Pick Strap): ore dug, not the
 * seam's, and so beyond the seam's own, whose falling is the card's ring. Regression (2026-12-22, LN563): a Muffle quieted
 * it, so Muffle beside Shake Loose dug ore for as long as a slow foe let them. Ore shaken loose is no dig: it is heard.
 */
export function shakeLoose(x: FireCtx, n: number, by?: RelicId): void {
  if (n <= 0) return;
  x.c.loose += n;
  x.c.beyond = oreBeyondOf(x.c) + n;
  x.w.ore += n;
  const about = x.b < 0 ? { card: x.s.uid } : { card: x.s.uid, block: x.b };
  if (x.r.t.lodeHeard) {
    x.port.emit("loosed", n, by === undefined ? about : { ...about, relic: by });
    x.port.emit("rang", 1, about);
  } else x.port.emit("quiet", n, about);
}

/** The ore more every dig takes while a thing with `digMore` stands (Prospector's Lamp), each at the tier it stands at. Copies add. */
const digMore = (x: FireCtx): number =>
  x.c.built.filter(works).reduce((sum, b) => x.r.data(b.card).ops.reduce((n, op) => (op.op === "digMore" ? n + op.d * digAt(x.r.t, standingTier(b)) : n), sum), 0);

/** The card on the face digs (2.9): `digs` x D at its tier, and what a Prospector's Lamp adds, up to the ore left. */
export function dig(x: FireCtx): void {
  const held = heldBy(x.r);
  const got = Math.min(digsOf(x.s.card, x.s.data, held) * digAt(x.r.t, x.tier) + digMore(x), x.c.seam.ore);
  take(x, got, x.b >= 0 && x.w.faceAt[x.b] === true);
}

// ---- the leaf's sizes of the player, not rules --------------------------------------------------------------------

/**
 * The share of Works that dig the seam, which prices a thing that pays by the ore dug (Ore Cart, Mother Lode) at one
 * Work: about every other Work, since the starter holds four diggers in ten cards and the face is one block. A size of
 * the player, like value.ts's own; a test reads the leaf's order with it, never a win rate.
 */
const DIG_SHARE = 0.5;

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`: change the two together). */
export const FOE_HP_AT_LEAF = 0.6;

/** The seam ore a Work digs at the leaf: D at the place's own tier, up to the ore left, at `DIG_SHARE`. */
const oreAWork = (c: CourseState, t: CourseTuning): number => DIG_SHARE * Math.min(c.seam.ore, digAt(t, placeIndex(c.place) + 1));

/** What the lode's term reads of the leaf's board: the foes, and what a Burst of the Vein deals each for `n` ore at the place's own tier. */
export type LodeBoard = { readonly foes: number; readonly deals: (n: number) => number };

/**
 * The lode's term at a search's leaf (value.ts `courseValue` adds it, as it adds Drive Home's and Temper's; the
 * integrator joins it, results/A3/r1/p1/author-8-p-lode.md): what the ore beyond counted so far, and each Mother Lode
 * standing's second count on the seam ore the fight's Works will still dig, add to the Bursts of the Vein to come, on
 * every foe, over what each deals for the ore of its own Work alone. `burstShare` is the share of turns the deck draws a card whose `hitPer` reads `oreBeyond`
 * (value.ts `drawShare`), so a deck with no Burst pays nothing for the count, nor for a Mother Lode. Unweighted: value.ts
 * gives it its weight, as `DRIVE_TERM`. Measured on the meadow's first fight, 30 seeds, the strong player (P-lode's
 * report): Mother Lode alone, priced by a worth of its own, was laid in 8 and lost 6 of them; with this term at a quarter
 * weight outside the mend's cap it is never laid alone, a Burst and a Mother Lode are each laid 20 times and Follow the
 * Vein 19 (2 without it), every fight won; at the whole weight 2 to 5 of the 30 are lost.
 */
export function lodeTerm(c: CourseState, t: CourseTuning, data: (card: string) => CourseCardData, b: LodeBoard, burstShare: number, horizon: number): number {
  if (burstShare <= 0 || horizon <= 0) return 0;
  const mothers = c.built.reduce((a, x) => data(x.card).ops.reduce((n, op) => (op.op === "oreAgain" ? n + stepsAt(op.n, standingTier(x)) : n), a), 0);
  const again = mothers * Math.min(c.seam.ore, horizon * oreAWork(c, t));
  const dug = oreAWork(c, t);
  return horizon * burstShare * FOE_HP_AT_LEAF * b.foes * (b.deals(dug + oreBeyondOf(c) + again) - b.deals(dug));
}

// ---- the ops --------------------------------------------------------------------------------------------------------

/** What Put It Back grows with (scales.ts `SCALES.oreDug`, written out as walls.ts writes its own). */
const ORE_DUG_SCALE: ScaleWord = "course:ore dug this fight";

/** Ore as the card says it ("3 ore"). */
const ore = (n: number): string => `${n} ore`;

export const DIG_OPS: Family<"faceAt" | "guardIfDigs" | "digAll" | "digSeam" | "seamAdd" | "digMore" | "oreExtra" | "oreAgain" | "digHits" | "putBack"> = {
  // S25, Follow the Vein: the next card digs as if it were on the face, and that ore is beyond the seam's own (`take`). A
  // card there that does not dig finds nothing.
  faceAt: {
    part: "P-lode",
    fields: { at: is.word("next") },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) {
        x.w.faceAt[b] = true;
        const next = x.slots[b] ?? null;
        if (next !== null && !digsOnFace(next.card, next.data, x.r)) x.port.emit("nothing", 1, { card: x.s.uid, block: x.b });
      }
    },
    words: (op) => (op.at === "next" ? "if the next card digs, it digs where it lies" : "cards to its right that dig, dig where they lie"),
    worth: () => 0,
    scales: () => [],
  },
  // 2026-12-22, Brace: the first deck's order to find. Its Guard comes as the next card's ore comes out of the ground
  // (`take`). Regression (2026-12-22, the owner's fresh player): it was read from the row as laid, so a Mattock that lay off
  // the seam's face, hit and dug nothing gave it all the same.
  guardIfDigs: {
    part: "P-lode",
    fields: { at: is.word("next"), size: is.size },
    fire: (op, x) => {
      const owed = { by: x.s.uid, n: sizeAt(x.r.t, op.size, x.tier), paid: false };
      for (const b of x.reach(op.at, x.end)) x.w.digGuard[b]!.push(owed);
    },
    words: (op, s) => `if ${op.at === "next" ? "the next card" : "a card to the right"} digs, Guard ${s.n(op.size)} more`,
    worth: () => 0,
    scales: () => [],
  },
  // S26, Strip the Seam: the seam's every ore, whatever its metal, beyond the seam's own (synthesis 10.1); each heard as
  // dug ore is (or quiet under a Muffle).
  digAll: {
    part: "P-lode",
    fields: {},
    fire: (_op, x) => take(x, x.c.seam.ore, true),
    words: () => "dig all the ore that is left, from any block",
    worth: () => 0,
    scales: () => [],
  },
  // Digging Cairn (2026-12-22): it digs from wherever it stands, covered face or open, at every Work; heard as any dig is.
  digSeam: {
    part: "P-lode",
    fields: { d: is.count },
    // With what a Prospector's Lamp adds to every dig (2026-12-26, BRIEF 5.180: it added nothing here).
    fire: (op, x) => take(x, Math.min(op.d * digAt(x.r.t, x.tier) + digMore(x), x.c.seam.ore), false),
    words: (op, s) => `dig ${op.d * digAt(s.t, s.tier)}${s.each}, from any block`,
    worth: (op, _n, thing, r) => Math.min(op.d * digAt(r.t, thing.tier), r.c.seam.ore) * r.b.ore,
    scales: () => [],
  },
  // S27: the seam gains `d` times D ore at the card's tier, and the face opens again on a seam dug out. No card of the pool
  // has it since Digging Cairn digs instead (2026-12-22).
  seamAdd: {
    part: "P-lode",
    fields: { d: is.count },
    fire: (op, x) => {
      const n = op.d * digAt(x.r.t, x.tier);
      x.c.seam.ore += n;
      x.port.emit("seamed", n, { card: x.s.uid, block: x.b });
    },
    // A3 r2: one sentence, so Mother Lode's face, which says it beside its own, keeps within the words a card holds.
    words: (op, s) => `the seam gains ${ore(op.d * digAt(s.t, s.tier))}; ore dug past what it held counts as beyond the seam`,
    worth: () => 0,
    scales: () => [],
  },
  // 2026-12-22, Prospector's Lamp: while it stands, every dig takes `d` times D more (`dig`).
  digMore: {
    part: "P-lode",
    fields: { d: is.count },
    fire: () => undefined,
    holds: true,
    // "Every dig finds 10 more" was read as ore out of nothing, and bought for 90 gold beside a seam of less (a reader, 2026-12-25).
    words: (op, s) => `digs can take ${op.d * digAt(s.t, s.tier)} more`,
    worth: (op, _n, thing, r) => DIG_SHARE * Math.min(r.c.seam.ore, op.d * digAt(r.t, standingTier(thing))) * r.b.ore,
    scales: () => [],
  },
  // S28, Ore Cart: while it stands, each seam ore dug puts `n` more in the pack, heard by none and counted by none.
  oreExtra: {
    part: "P-lode",
    fields: { n: is.whole },
    fire: () => undefined,
    holds: true,
    words: (op, s) => `each ore you dig brings ${stepsAt(op.n, s.tier) === 1 ? "one" : stepsAt(op.n, s.tier)} more, silently`,
    worth: (op, _n, thing, r) => stepsAt(op.n, standingTier(thing)) * oreAWork(r.c, r.t) * r.b.ore,
    scales: () => [],
  },
  // S29, Mother Lode: while it stands, each seam ore dug counts `n` times more, as ore beyond the seam's own (`take`). A
  // second Mother Lode adds its own (copies add; the referee's finding 9).
  oreAgain: {
    part: "P-lode",
    fields: { n: is.whole },
    fire: () => undefined,
    holds: true,
    words: (op, s) => `your cards count each ore you dig ${timesWord(1 + stepsAt(op.n, s.tier))}`,
    // Priced by the lode's term, which reads the deck for a Burst of the Vein (`lodeTerm`); alone it is worth nothing.
    worth: () => 0,
    scales: () => [],
  },
  // Elbow Grease (2026-12-24): read from the hand as a card digs (`hitsWithDig`, work.ts `fire`), and never fired.
  digHits: {
    part: "P-lode",
    fields: { n: is.whole },
    fire: () => undefined,
    words: (op, s) => `you can't lay it. While it's in your hand, a card that digs still hits${s.n(op.n) === 1 ? "" : `, and hits ${timesWord(s.n(op.n))}`}`,
    worth: () => 0,
    scales: () => [],
  },
  // Put It Back (2026-12-24): what is still hers of the ore dug this fight lies in the seam again, to be dug once more, and
  // Guard for each, as often as a Mother Lode has her cards count it (2026-12-26, BRIEF 5.180: the wiki lays it beside one,
  // and it counted each once). Ore Cart's ore was never in the seam and stays in the pack.
  putBack: {
    part: "P-lode",
    fields: { size: is.size },
    fire: (op, x) => {
      const n = oreKeptOf(x.c), again = x.c.again ?? 0, counted = n + again - (x.c.againGone ?? 0);
      if (n <= 0) return;
      x.c.seam.ore += n;
      x.c.putBack = (x.c.putBack ?? 0) + n;
      if (again > 0) x.c.againGone = again;
      x.port.emit("putBack", n, x.b < 0 ? { card: x.s.uid } : { card: x.s.uid, block: x.b });
      x.port.guard(counted * sizeAt(x.r.t, op.size, x.tier));
    },
    words: (op, s) => `put the ore you dug or shook loose this fight back in the seam. Guard ${s.n(op.size)} for each`,
    // The Guard it gives and the ore it takes are in the state the leaf reads.
    worth: () => 0,
    scales: () => [ORE_DUG_SCALE],
  },
};

/**
 * A digger's sentence on its card (words.ts `courseText` says it in place of its own): what it digs laid on the face,
 * `condition` the reach the tuning gives (words.ts `digCondition`) unless it is `deep`, then what it does as it digs
 * (`onFace`, each op's words by `opWords`).
 */
export function digWords(data: CourseCardData, n: number, condition: string, opWords: (op: CourseOp) => string): string {
  const where = data.deep === true ? "from a seam of any metal" : condition;
  const also = faceOps(data).map(opWords);
  return `Laid on the last block, it digs ${ore(n)} instead ${where}${also.length === 0 ? "" : `, and ${also.join(", and ")}`}`;
}
