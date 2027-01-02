// What the page says an end of the turn costs her, as it stands there now: over each foe what his blows come to, on the way
// on what riding adds, in the place's sign what landing adds. RIDE ON and LAND are read off the same numbers, so they add up
// (bill.ts, and docs/yard/only-skating/frame.md, "What a turn costs her"). Pure: cost.tsx draws it.
//
// Over a foe stands what comes of him if she lands, and beside it what riding makes of that, where it is another number
// (`restOf`): from the two both ends add up. While an end is pointed at each says that end's number, and what the other end
// alone would take lies pale. Nothing over a foe goes for being pointed at, or its words would go with it.
//
// Where every ride makes his blow another (`LineTurn.wholeOnLand`: the Collector at the Deep Pool) the number over him is
// the ride's on every turn, since that end is always there, and says how much Block the way down asks for. LAND then has a
// landing's blow beside its price, with the place's: all it costs her. Regression (2026-12-24, somebody new, four fights):
// it was the ride's while she had no line, a landing's with one, and the ride's again with a landing that ends no turn; and
// two of them looked for a hole in 57 Block behind LAND's 4, which was the place's and stood in the page's far corner.
//
// Where he hits harder for each of theirs standing (`LineTurn.levied`: the Levy) the number over him stays what comes as
// things stand, whichever end is pointed at, and beside it stands one who falls with what that takes off it (`Over.falls`).
// Regression (2026-12-28, played by thumb): a line that would fell one of two Troopers made 9 into 8 with "+1 if you ride"
// beside it, one that would fell both made it 9 again, and what adds the one was read nowhere: it isn't the ride.
//
// Where of two only one hits her a turn (`LineTurn.oneBlow`: the Two Brothers) what comes as things stand is over them until
// she points at LAND, which has on it what that makes of it; and while she points at an end whoever that has not hit her is
// struck out. Regression (2026-12-24, somebody new, five fights): with a line that would fell either of them both wore the 42
// that comes back for the other, and 84 was read; and the 12 of the one she would hit stood on, pale as a blow her Block takes.

import type { Bill, BillPart, PartWhy } from "./bill.ts";
import { GIVES, billNumbers, comesTo, heldByBlock } from "./bill.ts";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import { leavesAt, outOf, upAt } from "./line.tsx";
import { thingGlyph } from "./place-marks.ts";
import type { End, LineTurn, TookBy } from "./shape.tsx";
import type { SpotSign } from "../mechanics/types.ts";
import { DROP, END, readEnd } from "./shape.tsx";
import type { EndNumbers, Would } from "./would.ts";
import { endThen, endWith, landsWith, signsBy, sureOf } from "./would.ts";

/** A number of the bill as it is drawn: `n` null, a move of theirs that is hidden. `pale`: nothing of it is lost by this end. `would`: the card looked at makes it so. */
export type Seen = { readonly n: N | null; readonly pale: boolean; readonly would: boolean };
/** What one of them does to her: if she lands, and by riding where that is another number. 0: that end lets him do nothing to her. `was`: what he does without the card held for him, where that is another number. */
export type Over = Seen & { readonly ride?: Seen; /** What he does once a landing has felled one of them, where that is less: the number itself is what comes with all of them standing. */ readonly falls?: Seen; /** It is the ride's own, and a landing's is on LAND. */ readonly ifRides?: true; readonly was?: N; /** What her Block has him do. `pale`: not by the end she points at. */ readonly sign?: Omit<Seen, "n"> & { readonly is: SpotSign } };
export type SeenPart = Seen & { readonly key: string; readonly part: BillPart; /** By its sign: the number the whole fight is about as this end leaves it, where that is not what it costs her. */ readonly stays?: string };
/** An end's price; `would`: the card looked at makes it so. */
export type Priced = { readonly comes: Comes; readonly would: boolean };
export type Costs = {
  /** Over the foes, by uid: everybody who hits her by any end. */
  readonly blows: ReadonlyMap<number, Over>;
  /** What each end comes to, by its key: with the card looked at, where there is one. */
  readonly prices: ReadonlyMap<string, Priced>;
  /** On the way on: what riding adds; pale while a landing is pointed at. */
  readonly tail: readonly SeenPart[];
  /** In the place's sign: what every landing costs there. Null where landing costs nothing there, or not the same on each. */
  readonly place: Seen | null;
  /** What else a landing costs her, by its key: what stands neither over a foe nor in the place's sign. */
  readonly strips: ReadonlyMap<string, readonly SeenPart[]>;
};

/** The order parts are read in: as they come. */
const ORDER: readonly PartWhy[] = ["blow", "hits", "bares", "block", "place", "mark", "strikes", "enters", "asks", "closes", "falls", "learns", "grip", "hangs", "line", "tows", "mends", "energy"];
const inOrder = (a: SeenPart, b: SeenPart): number => ORDER.indexOf(a.part.why) - ORDER.indexOf(b.part.why);

const NO_BILL: Bill = { blows: [], parts: [] };
type Billed = { readonly blows: ReadonlyMap<number, Omit<Seen, "pale">>; readonly parts: ReadonlyMap<string, Omit<SeenPart, "pale">>; readonly held: boolean };

/** One end's bill, with the card looked at played where there is one: its numbers then, and which of them it changes. */
function billOf(e: Pick<End, "bill" | "after">, then: EndNumbers | null | undefined, block: { readonly now: number; readonly then: N | undefined }): Billed {
  const now = billNumbers(e.bill), will = then == null || then.bill === UNSURE ? undefined : then.bill;
  const blows = new Map<number, Omit<Seen, "pale">>(), parts = new Map<string, Omit<SeenPart, "pale">>();
  for (const uid of new Set([...Object.keys(now.blows), ...Object.keys(will?.blows ?? {})])) {
    const n = will === undefined ? now.blows[uid] : will.blows[uid];
    if (n !== undefined) blows.set(Number(uid), { n, would: will !== undefined && n !== now.blows[uid] });
  }
  for (const key of new Set([...Object.keys(now.parts), ...Object.keys(will?.parts ?? {})])) {
    const was = now.parts[key], is = will === undefined ? was : will.parts[key];
    if (is === undefined) continue;
    const part = is === UNSURE ? was : is.n === UNSURE ? { ...is, n: was?.n ?? 0 } : (is as BillPart);
    if (part !== undefined) parts.set(key, { key, part, n: is === UNSURE ? UNSURE : is.n, would: will !== undefined && (is === UNSURE || is.n !== was?.n) });
  }
  // What Bail Money gets her up with is the price itself, and no part of it.
  const after = then == null ? e.after : then.after;
  if (after !== null && after !== UNSURE && after.bail !== undefined) for (const [key, p] of parts) if (p.part.why === "mends") parts.delete(key);
  const sure = then === undefined ? e.bill : sureOf(will);
  const has = then === undefined ? block.now : block.then === UNSURE ? undefined : (block.then ?? block.now);
  return { blows, parts, held: sure !== null && has !== undefined && heldByBlock(sure, has) };
}

/** An end as what stands over them is read off it: who is out of the fight by the end of it (one may hit her first and go home), and whether their turn comes after it. */
type Way = { readonly bill: Billed; readonly out: (uid: number) => boolean; readonly theirs: boolean };
type Blows = { readonly n: N | null; readonly held: boolean };
const blowsBy = (w: Way, uid: number): Blows => ({ n: w.bill.blows.has(uid) ? w.bill.blows.get(uid)!.n : 0, held: w.bill.held });
/**
 * What stands over each while she points at no end: what he does to her if she lands and he is still there, the most of it
 * where that hangs on whom she lands on, and what riding makes of it. One number where riding is no other than a landing, and
 * the ride's where no landing leaves him his turn to have (he falls by it, or she has nothing to land), and where he hits
 * her after a landing on one of them and not after one on another: LAND on each says that. `one`: only one of them hits her a turn.
 * `levied`: he hits less for each of them that a landing fells, so the ride's stands and what that makes of it beside it.
 */
type Rest = Blows & { readonly ride?: Blows; readonly falls?: Blows };
type Who = { readonly own: ReadonlySet<number>; readonly one: ReadonlySet<number>; readonly levied: ReadonlySet<number> };
function restOf(ride: Way | undefined, lands: readonly Way[], { own, one, levied }: Who): ReadonlyMap<number, Rest> {
  const much = (x: Blows): number => (typeof x.n === "number" ? x.n : Infinity);
  return new Map([...new Set([...(ride === undefined ? [] : [ride]), ...lands].flatMap((w) => [...w.bill.blows.keys()]))].map((uid) => {
    const rides = ride === undefined ? undefined : blowsBy(ride, uid), there = lands.filter((w) => w.theirs && (w.bill.blows.has(uid) || !w.out(uid))).map((w) => blowsBy(w, uid));
    if (rides !== undefined && (own.has(uid) || one.has(uid) || there.length === 0 || there.some((x) => x.n === rides.n || (x.n === 0 && there.some((y) => y.n !== 0))))) return [uid, rides];
    const most = there.reduce<Blows>((a, b) => (much(b) > much(a) ? b : a), there[0] ?? { n: 0, held: false });
    return [uid, rides === undefined ? most : levied.has(uid) && much(most) < much(rides) ? { ...rides, falls: most } : { ...most, ride: rides }];
  }));
}

/** What stands there. `asked`: the end she points at. `says`: what landing costs by the place's own sign, before there is a landing; `tags`: that sign has its prices by the kind, and what one landing comes to stands on LAND alone. */
export function costsOf(turn: LineTurn | null, would: Would | null, asked: string | null, her: { readonly hp: number; readonly block: number }, says: number | "tags" | null): Costs {
  const has = { now: her.block, then: would?.then.block }, hpThen = typeof would?.then.hp === "number" ? would.then.hp : her.hp;
  type Ends = Way & { readonly key: string; readonly end: End | null; readonly signs: EndNumbers["signs"] };
  const asIs = (e: End, then?: null): Way => ({ bill: billOf(e, then, has), out: (uid) => e.took.some((t) => t.uid === uid && outOf(t)), theirs: !e.wins && e.goesOn !== true });
  const willBe = (then: EndNumbers, bill: Billed): Way => ({ bill, out: (uid) => then.out[uid] !== undefined, theirs: then.wins !== true && then.goesOn !== true });
  const bills = new Map((turn?.ends ?? []).map((e): [string, Ends] => {
    const then = endThen(would, e.key)?.then;
    return [e.key, { key: e.key, end: e, signs: then == null ? signsBy(e) : then.signs, ...(then == null ? asIs(e, then) : willBe(then, billOf(e, then, has))) }];
  }));
  // A card that leaves her a line where she had none: what landing it costs stands on the page with it.
  for (const f of turn === null ? [] : Object.keys(would?.then.ends ?? {}).filter((key) => !bills.has(key))) {
    const then = landsWith(would, f);
    if (then !== null) bills.set(f, { key: f, end: null, signs: then.signs, ...willBe(then, billOf({ bill: NO_BILL, after: null }, then, has)) });
  }
  const isLand = (key: string): boolean => readEnd(key)?.t === "land" || key === END.thing;
  const whole = turn?.wholeOnLand, own = new Map((whole ?? []).map((x) => [x.uid, x.name]));
  const ride = bills.get(END.ride), lands = [...bills.values()].filter((x) => isLand(x.key)), at = (asked === null ? undefined : bills.get(asked)) ?? ride;
  const pointed = at !== undefined && at.key === asked, landing = pointed && at !== ride;

  // What stands over them now, to say what of it the card looked at makes so.
  const open = turn?.ends ?? [], one = new Set(turn?.oneBlow ?? []), who: Who = { own: new Set(own.keys()), one, levied: new Set(turn?.levied ?? []) };
  const rest = restOf(ride, lands, who), was = would === null ? rest : restOf(open.filter((e) => e.key === END.ride).map((e) => asIs(e))[0], open.filter((e) => isLand(e.key)).map((e) => asIs(e)), who);
  const overOf = (uid: number, r: Rest): Over => {
    const before = was.get(uid), seen = (x: Blows, old: Blows | undefined): Seen => ({ n: x.n, pale: x.held && x.n !== 0, would: would !== null && x.n !== old?.n });
    const ifRides = own.has(uid) && ride !== undefined, by = pointed && !(ifRides && landing) ? at.bill.blows.get(uid) : undefined;
    const his: Seen = by !== undefined ? { ...by, pale: at!.bill.held } : pointed && one.size > 0 ? { n: 0, pale: false, would: false } : pointed ? { ...seen(r, before), pale: true } : seen(r, before);
    // What one who falls takes off it is lost by that landing alone; the number stands, whatever she points at.
    if (r.falls !== undefined) return { ...seen(r, before), pale: (pointed ? by === undefined || at!.bill.held : r.held) && r.n !== 0, falls: { ...seen(r.falls, before?.falls), pale: pointed ? !(landing && by !== undefined && by.n !== r.n) || at!.bill.held : r.falls.held } };
    // With RIDE ON pointed at his number is the ride's own, and there is nothing to say beside it.
    if (r.ride === undefined || (pointed && !landing && by !== undefined)) return ifRides ? { ...his, ifRides } : his;
    const rides = seen(r.ride, before?.ride ?? before);
    return { ...his, ride: landing ? { ...rides, pale: true } : rides };
  };
  // What her Block has him do stands there as riding on would have it, or a landing where she can't ride. With an end pointed at that hasn't him do it, it goes pale.
  const signIn = (from: Pick<Ends, "signs"> | undefined, uid: number): SpotSign | null => ((s) => (s === undefined || s === UNSURE ? null : s))(from?.signs[uid]);
  const signOver = (uid: number): Pick<Over, "sign"> => {
    const now = pointed ? signIn(at, uid) : null, from = now !== null ? at : (ride ?? lands.find((x) => signIn(x, uid) !== null)), is = signIn(from, uid);
    return is === null ? {} : { sign: { is, pale: pointed && now === null, would: would !== null && signIn({ signs: signsBy(from?.end) }, uid) === null } };
  };
  // Where she can't ride, what each of the two means to do is what comes as things stand.
  const blows = new Map([...rest].filter(([uid]) => pointed || ride !== undefined || !one.has(uid)).map(([uid, r]): [number, Over] => [uid, { ...overOf(uid, r), ...signOver(uid) }]));

  // What the place takes of her for landing stands in its sign where it is one number whoever she lands on.
  const taken = lands.map((x) => [...x.bill.parts.values()].find((p) => p.part.why === "place")), first = taken[0];
  const same = first !== undefined && taken.every((p) => p !== undefined && p.n === first.n);
  const none = taken.every((p) => p === undefined);
  const place: Seen | null = whole !== undefined || says === "tags" ? null : same ? { n: first.n, would: first.would, pale: pointed && !landing } : says !== null && none ? { n: says, would: false, pale: lands.length > 0 || (pointed && !landing) } : null;

  const hitsOf = (b: Billed): readonly Omit<SeenPart, "pale">[] => [...own].flatMap(([uid, name]) => ((x) => (x === undefined || x.n === 0 ? [] : [{ ...x, key: `hits:${uid}`, part: { why: "hits" as const, n: typeof x.n === "number" ? x.n : 0, name } }]))(b.blows.get(uid)));
  const strips = new Map(lands.map((x): [string, readonly SeenPart[]] => [x.key, [...hitsOf(x.bill), ...x.bill.parts.values()].filter((p) => !(place !== null && same && p.part.why === "place")).map((p) => ({ ...p, pale: p.part.why !== "place" && p.part.through !== true && x.bill.held })).sort(inOrder)]));

  // The tail has the ride's own parts and no landing's: a strip has its own (2026-12-24: with LAND pointed at, a blessing's price for landing stood on RIDE ON).
  // LAND has the hour the Gatehouse Clock's hand drops to in a sign of its own; here it is the hour it stays at, half of which she loses on Regular.
  const about = ride?.end?.trick?.mark, will = endThen(would, END.ride)?.then?.mark ?? about?.n, stays = about?.most === true && typeof will === "string" && will !== UNSURE ? will : undefined;
  // Whose blow every LAND has as a number of its own has it here too, whole and never pale. Regression (2026-12-25, eight
  // pictures of the Two Brothers and the Giant read by somebody new): RIDE ON said 0 beside LAND's 42, 30 Block took a blow of
  // 12, and it was read that nobody hits her if she rides.
  const blow = (turn?.hitsBack ?? []).flatMap(({ uid, name }): SeenPart[] => ((x) => (x === undefined || x.n === 0 ? [] : [{ ...x, key: `blow:${uid}`, pale: landing, part: { why: "blow", n: typeof x.n === "number" ? x.n : 0, name } }]))(ride?.bill.blows.get(uid)));
  const tail = [...blow, ...[...(ride?.bill.parts.values() ?? [])].map((p): SeenPart => ({ ...p, ...(p.part.why === "place" && stays !== undefined && stays !== String(p.n) ? { stays } : {}), pale: landing || (p.part.through !== true && ride!.bill.held && !GIVES.has(p.part.why) && p.part.why !== "learns") }))].sort(inOrder);
  const prices = new Map([...new Set([...bills.keys(), ...Object.keys(would?.then.ends ?? {})])].flatMap((key): [string, Priced][] => {
    const e = bills.get(key)?.end ?? undefined, w = endThen(would, key), then = w === undefined ? landsWith(would, key) : w.then;
    const now = e === undefined ? null : comesOf({ ...e, gains: e.gains ?? 0 }, e.bill, her.hp, her.block);
    const is = then === null || then === undefined ? now : comesOf(then, sureOf(then.bill), hpThen, has.then ?? her.block);
    return is === null ? [] : [[key, { comes: is, would: JSON.stringify(is) !== JSON.stringify(now) }]];
  }));
  return { blows, prices, tail, place, strips };
}

/**
 * What each would do to her with a card played on him that is held for one of them: over each whom it would change stands
 * that beside what he does now. While it is over one of them (`on`), only there: `costs` has that play in it already.
 *
 * The owner, 2026-12-24: "show highlights of the acceptable positions": where the card can go, and what it would do there
 * before it is let go.
 */
export function blowsOn(costs: Costs, turn: LineTurn | null, each: ReadonlyMap<string, Would>, on: string | null, her: Parameters<typeof costsOf>[3]): Costs["blows"] {
  const plain = on === null ? costs.blows : costsOf(turn, null, null, her, null).blows, out = new Map(costs.blows);
  for (const [uid, now] of plain) {
    const place = DROP.foe(uid), would = each.get(place);
    if (would === undefined || (on !== null && on !== place) || would.then.foes[uid] === undefined) continue;
    const then = (on === null ? costsOf(turn, would, null, her, null).blows : costs.blows).get(uid);
    if (then !== undefined && then.n !== now.n) out.set(uid, { ...then, was: now.n ?? UNSURE });
  }
  return out;
}

/**
 * The parts as a landing's strip has room for them beside its price: what is most of it first, and none of it (pale) last.
 * The hit of whoever steps in goes by its number though her Block takes all of it. Regression (played by hand on Hard,
 * 2026-12-25): a wipe-out's energy and the 1 of Blood In stood there, and the 15 that ate her Block did not.
 */
export const byWeight = (parts: readonly SeenPart[]): readonly SeenPart[] => {
  const weighs = (p: SeenPart): number => (p.pale && p.part.why !== "enters" ? -1 : typeof p.n === "number" ? p.n : 0);
  return [...parts].sort((a, b) => (weighs(a) === weighs(b) ? 0 : weighs(b) - weighs(a)));
};

/** What stands beside a price as a sign and no number: it is all the end takes, and one number stands on a control once. Beside another part, of the `row` it lies in, it has its number: a sign without one among them took nothing, to who read it on a phone (2026-12-24). */
export const isAll = (p: SeenPart, comes: Comes | null, row: readonly SeenPart[]): boolean => row.length === 1 && !p.pale && !["bares", "block", "grip", "mends", "line", "tows", "learns", "energy"].includes(p.part.why) && typeof p.n === "number" && comes !== null && typeof comes === "object" && "n" in comes && comes.n === p.n;

/** What an end comes to, as its price is written: so much, nothing, health gained, all she has (`fatal`), Bail Money's, or what nobody can know. */
export type Comes = { readonly n: N; readonly fatal: boolean } | { readonly gains: number } | { readonly stands: number } | "hidden";
/** Where it is all she has the number is still the whole of it, more than she has: so it adds up, and says how much Block she is short of. */
function comesOf(e: Pick<EndNumbers, "after" | "gains">, bill: Bill | null, hp: number, block: N): Comes {
  const { after, gains } = e;
  if (after === UNSURE) return { n: UNSURE, fatal: false };
  if (after === null) return "hidden";
  const takes = after.takes as N, bail = after.bail as N | undefined;
  if (bail !== undefined) return bail === UNSURE ? { n: UNSURE, fatal: true } : { stands: bail };
  if (typeof gains === "number" && gains > 0) return { gains };
  if (takes === UNSURE || hp <= 0 || takes < hp) return { n: takes, fatal: false };
  return { n: bill === null || block === UNSURE ? takes : Math.max(takes, comesTo(bill, block)), fatal: true };
}

/**
 * What it leaves a foe with, on his bar: what it takes is scraped off the red, and the number stands at the end of what is left.
 * `signs`: what takes him out of the fight, or has a hand in what he loses beside her blow (`signOf`). While she
 * points at an end all the bars together say what that one does to them all; at rest each says what landing on him does, and
 * where that takes others with him a sign for each of them stands after his own.
 * Regression (2026-12-24, somebody who added up nineteen turns): of three Pressed Men each was marked as fallen, and nobody
 * could tell which two of them one landing fells; and a line of 32 felled a Crawler of 36 with nothing at him to say why.
 */
export type Left = { readonly hp: number; readonly max: number; readonly leaves: number; /** He is out of the fight with it. */ readonly falls: boolean; /** The health he gets back up with. */ readonly up: number | null; readonly signs: readonly string[]; /** What his landing throws away, short (lost.ts). */ readonly lost?: string; /** The card looked at makes it so. */ readonly would: boolean; /** It is RIDE ON that does it: his bar has no sign for that, and his words say it (bill-words.ts `barLine`). */ readonly rides?: boolean };

/** What does it to him, as a picture: the place's own thing for what its rule does, the debt for one who came for it and is paid, and for her blow that he goes down. */
type Hand = TookBy | "blow" | typeof UNSURE | undefined;
const signOf = (by: Hand, thing: string | null): string => (by === "place" && thing !== null ? thingGlyph(thing) : by === "debt" ? "debt" : "falls");
/** What stands on a bar: what does it to him, and after it, where the bar speaks for one landing among others, a sign for each he takes with him. A landing that wins says so on itself. */
const signsOf = (is: Pick<Left, "falls" | "up">, by: Hand, others: readonly Hand[], thing: string | null): readonly string[] =>
  is.up !== null ? ["gets_up"] : !is.falls ? (by === "place" ? [signOf(by, thing)] : []) : [signOf(by, thing), ...others.map((x) => signOf(x, thing))];

/** What an end does to one of them: null where it does nothing to him. `sure`: she points at it. */
function leftOf(e: End, foe: { readonly uid: number; readonly hp: number; readonly max: number }, sure: boolean, thing: string | null): Left | null {
  const t = e.took.find((x) => x.uid === foe.uid);
  if (t === undefined) return null;
  const his = { foe: foe.uid, took: e.took }, up = t.twice === true ? null : upAt(his), falls = t.goes === true || (t.falls && up === null);
  const others = sure || e.wins || e.foe !== foe.uid ? [] : e.took.filter((x) => x !== t && outOf(x)).map((x) => x.by);
  return { hp: foe.hp, max: foe.max, leaves: leavesAt(his, foe.hp), falls, up, signs: signsOf({ falls, up }, t.by, others, thing), would: false, rides: e.kind === "ride", ...(e.foe === foe.uid && e.lost !== undefined ? { lost: e.lost.short } : {}) };
}

/** What a card itself does to one of them, as it is played (Stomp lands the line there and then); null where it does nothing to him, or nobody can know. */
export function struckBy(would: Would, foe: { readonly uid: number; readonly hp: number; readonly max: number }): Left | null {
  const then = would.then.foes[foe.uid], hp = then === undefined ? 0 : then === UNSURE ? UNSURE : then.hp;
  return hp === UNSURE || hp >= foe.hp ? null : { hp: foe.hp, max: foe.max, leaves: hp, falls: then === undefined, up: null, signs: then === undefined ? ["falls"] : [], would: true };
}

/**
 * What each one's bar says: what landing on him leaves him with, or riding on where she has nothing to land. While an end is
 * pointed at each says what that one does to him, whoever it is landed on. With a card looked at it is what that does to him
 * itself, or else what the landing on him would then do, and nothing where that can't be known. One she can't land on is out of
 * the fight all the same where every landing takes him away (the Ditch's flood). `each`: what a card held for one of them
 * does on each (would.ts `useOnEach`), while it is over none.
 */
export function leftsOf(turn: LineTurn | null, would: Would | null, asked: string | null, foes: readonly { readonly uid: number; readonly hp: number; readonly max: number }[], each: ReadonlyMap<string, Would> = new Map(), thing: string | null = null): ReadonlyMap<number, Left> {
  const ends = turn?.ends ?? [], pointed = would === null ? ends.find((e) => e.key === asked) : undefined;
  const lands = ends.filter((e) => e.kind === "land" || e.kind === "thing"), ride = ends.find((e) => e.kind === "ride");
  const landsThen = Object.entries(would?.then.ends ?? {}).filter(([key]) => readEnd(key)?.t === "land" || key === END.thing).map(([, x]) => x);
  return new Map(foes.flatMap((f): [number, Left][] => {
    const card = each.get(DROP.foe(f.uid)) ?? would, struck = card === null ? null : struckBy(card, f);
    if (struck !== null) return [[f.uid, struck]];
    const e = pointed ?? (lands.length === 0 ? ride : (lands.find((x) => x.foe === f.uid) ?? (lands.every((x) => x.took.some((t) => t.uid === f.uid && outOf(t))) ? lands[0] : undefined)));
    const now = e === undefined ? null : leftOf(e, f, pointed !== undefined, thing);
    if (would === null) return now === null ? [] : [[f.uid, now]];
    // With no line up, nor by the card, it is the ride that does something to him.
    const rides = landsThen.length > 0 ? null : endWith(would, END.ride), left = rides?.left[f.uid];
    if (rides !== null && typeof left === "number") return ((falls, by) => [[f.uid, { hp: f.hp, max: f.max, leaves: left, falls, up: null, signs: signsOf({ falls, up: null }, by, [], thing), would: now?.leaves !== left, rides: true }]])(rides.out[f.uid] === true, rides.by[f.uid]);
    const then = endWith(would, `endTurn:land:${f.uid}`);
    if (then === null && landsThen.length > 0 && landsThen.every((x) => x !== UNSURE && x.out[f.uid] === true)) return [[f.uid, { hp: f.hp, max: f.max, leaves: 0, falls: true, up: null, signs: [signOf(landsThen.map((x) => (x === UNSURE ? x : x.by[f.uid]))[0], thing)], would: now?.falls !== true }]];
    if (then === null || then.leaves === UNSURE || then.down === UNSURE || then.up === UNSURE || then.goes === UNSURE) return [];
    const falls = then.down === true, up = falls ? null : (then.up as number | null), others = then.wins === true ? [] : Object.keys(then.out).filter((uid) => Number(uid) !== f.uid && then.out[uid] === true).map((uid) => then.by[uid]);
    const is: Left = { hp: f.hp, max: f.max, leaves: then.leaves as number, falls, up, signs: signsOf({ falls, up }, then.by[f.uid], others, thing), would: false };
    return [[f.uid, { ...is, would: now === null || now.leaves !== is.leaves || now.up !== is.up || String(now.signs) !== String(is.signs) }]];
  }));
}
