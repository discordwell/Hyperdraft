// The fight, behind the run's door (packages/run/src/fight-door.ts): two people hold a piano (beam.ts), a hand of cards, and whoever wants it
// put down shows what he will do when the turn ends. What an end of a turn does is worked out in one place, `turnOver`, and everything the
// board shows beforehand comes from it. The run never looks in here.

import { type CardInDeck, type Dice, type FightAct, type FightDoor, die, loose, newDice, some } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import { type Body, type Count, ENDS, type End, type Fight, type Just, type Log, MID, PLACES, PLAYS, START, type Shown, type Stay, TOP, across, add, asleep, back, canNow, clone, comeOver, crack, crateAt, doNow, dropIn, freshArms, furtherNow, go, health, heavierBy, heldBy, inIt, isThing, leave, levels, lit, loadOf, lowest, milder, mirror, mount, onIt, onward, over, people, plan, playsIn, prop, pull, put, rest, rewind, ridesFrom, signOf, sing, slips, slope, strengthOf, strike, tell, timesTo, turnOver, wantIn } from "./beam.ts";
import { CARDS, PLAYED, type Per, type Piano, type Which } from "./cards.ts";
import { when } from "./times.ts";
import { AFTER, CAGE, CORNER, KINDS, MILD_TILL, NAPS, NOON, STEEPER, TRIPS, WET, behind, tiredOn, upper } from "./foes.ts";

export type { Fight, Shown } from "./beam.ts";

const END: FightAct = { key: "end", kind: "end", moves: false, text: "End your turn" };

export const cardOf = (f: Fight, uid: string): CardInDeck => f.cards.find((c) => c.uid === uid)!;
const faceOf = (f: Fight, uid: string) => words.face(cardOf(f, uid).id, cardOf(f, uid).level);
/** The fight as a throw leaves it, before what goes on from there by itself (WHO'S NEXT?): a hand that holds an end sees it so. */
export const asThrown = ({ state, events }: { readonly state: Fight; readonly events: readonly unknown[] }): Fight => (events as readonly Shown[]).find((m) => m.ev?.t === "next")?.fight ?? state;
/** What a card costs him, and what it costs her; null for one that is never played. */
export function costOf(id: string, level: number): readonly [number, number] | null {
  const { cost } = words.face(id, level);
  const { by } = CARDS[id]!;
  return cost === null ? null : by === "his" ? [cost, 0] : by === "hers" ? [0, cost] : [cost / 2, cost / 2];
}

/** What it costs now: a key that came back into the hand in the turn it was played in costs whoever pays it 1 more for each time it was. */
export function costNow(f: Fight, uid: string): readonly [number, number] | null {
  const { id, level } = cardOf(f, uid);
  const cost = costOf(id, level), again = f.times[uid] ?? 0, { by } = CARDS[id]!;
  return cost === null ? null : [cost[0] + (by === "hers" ? 0 : again), cost[1] + (by === "his" ? 0 : again)];
}

/** What a player may see of it. */
const see = (f: Fight): Fight => ({ ...f, dice: newDice(0), draw: [...f.draw].sort() });

function drawCards(f: Fight, n: number): void {
  for (let i = 0; i < n && f.hand.length < 9; i++) {
    if (f.draw.length === 0) f.draw = some(die(f.dice as Dice, "draw"), f.gone.splice(0), Infinity);
    f.hand.push(...f.draw.splice(-1));
  }
}

/** What he and she can spend on keys in a turn. */
export const BREATH = [2, 2] as const;
const NO_STAY: Readonly<Record<Stay, number>> = { far: 0, fro: 0, straps: 0, round: 0, tune: 0, hit: 0, slick: 0, seat: 0, across: 0, racket: 0, third: 0, half: 0, heavy: 0, next: 0 };
const NO_JUST: Readonly<Record<Just, number>> = { soft: 0, quiet: 0, one: 0, again: 0, soap: 0, door: 0, down: 0, crash: 0, full0: 0, full1: 0, back: 0, useful: 0, sweat: 0, floor: 0, halves: 0 };
/** Of these the stronger one holds, and a second that is no stronger lies grey. */
const STRONGER: readonly Just[] = ["floor", "halves"];
/** Everybody who has come so far, off the piano. Without those who have gone home a saved fight was no longer of the form of a new one, and the next build began it again (packages/run carry.ts `fits`). */
const nowhere = (f: Fight): Record<string, number> => Object.fromEntries(Array.from({ length: f.next - 1 }, (_, i) => [`w${i + 1}`, -1]));
/** A fight that was saved before one of these was there: it goes on where it stood (../client/engine.ts `migrateSave`). */
export const upToDate = (f: Fight): Fight => ({ ...f, rules: { cushion: 0, chair: 0, stand: 0, ...f.rules }, stay: { ...NO_STAY, ...f.stay }, just: { ...NO_JUST, ...f.just }, stood: { ...nowhere(f), ...f.stood } });
/** The strength of a new turn, and nothing left over from the last one. */
function fresh(f: Fight): void {
  f.arms = [freshArms(f, 0, f.owe[0]), freshArms(f, 1, f.owe[1])];
  f.owe = [0, 0];
  f.hold = [0, 0];
  f.shut = [false, false];
  f.just = { ...NO_JUST };
  f.tips = 1;
  f.thrown = false;
  f.slid = false;
  delete f.nexts;
  f.breath = [Math.max(0, BREATH[0] - f.winded), Math.max(0, BREATH[1] - f.winded)];
  f.winded = 0;
}
function begin(f: Fight): void {
  f.turn++;
  fresh(f);
  f.times = {};
  for (const w of f.who) Object.assign(w, { loose: false, slick: 0 });
  f.stood = { ...nowhere(f), ...Object.fromEntries(f.who.map((w) => [w.uid, w.place])) };
  // What holds for the whole fight lies in the first hand, besides those that are drawn.
  if (f.turn === 1) for (const uid of f.draw.filter((u) => CARDS[cardOf(f, u).id]!.stays === true).sort()) f.draw.splice(f.draw.indexOf(uid), 1), f.hand.push(uid);
  drawCards(f, f.rules["cards"]!);
  plan(f);
}

/** What a card asks to be pointed at: one of them, an end, or nothing. */
const aimsAt = (f: Fight, uid: string): "foe" | "place" | null => words.aims(faceOf(f, uid).does);
/** Away from the end he is nearer to: the way a push sends him. */
const inward = (w: Body): -1 | 1 => (w.place > MID ? -1 : 1);
/**
 * Whom a push at him sends: him, or where somebody sits right before him that one, for he hands it on. Null where a crate is in the way of it.
 * It was refused before, and somebody who let the key go on the man at the end saw the aunt before him picked twice, and no word why (a stranger, 12-24).
 */
const pushed = (f: Fight, w: Body): Body | null => {
  const dir = inward(w);
  for (let one = w; ; ) {
    const next = f.who.find((x) => x.place === one.place + dir);
    if (next === undefined) return one;
    if (isThing(next)) return null;
    one = next;
  }
};
/** Whom a card can be played at: whoever is on it, for a push whoever it would send somewhere, and for one that lets them do now what they mean to whoever would do anything. */
const targets = (f: Fight, uid: string): Body[] => {
  if (faceOf(f, uid).does.some((u) => u.v === "now")) return people(f).filter((w) => canNow(f, w));
  const push = faceOf(f, uid).does.some((u) => u.v === "push");
  return people(f).filter((w) => w.place >= 0 && (!push || pushed(f, w) !== null));
};

/** Any number of them, and at least one: AFTER YOU, tuned. */
const manyOf = (f: Fight, uid: string): boolean => (faceOf(f, uid).does as readonly { readonly many?: boolean }[]).some((u) => u.many === true);
/** The ends a key can be played at: her end hangs over the cage, where it is under it, and is never taken up; and what holds at an end already is not played there again. */
const endsFor = (f: Fight, uid: string): readonly End[] => (faceOf(f, uid).does.some((u) => u.v === "prop") ? ENDS.filter((e) => crateAt(f, e) !== undefined) : faceOf(f, uid).does.some((u) => u.v === "full") ? ENDS.filter((e) => (e === 0 ? f.just.full0 : f.just.full1) === 0 && (e === 0 || f.cage === undefined)) : ENDS);
/** Every choice of any number of these, and of one at least. */
const choices = (uids: readonly string[]): string[] => uids.reduce<string[]>((all, uid) => [...all, uid, ...all.map((c) => `${c}+${uid}`)], []);

/** What a key brings about, by its words: a second throw, a crate, music, a broken rung. */
export const makes = (id: string, level: number): readonly Count[] => {
  const does = words.face(id, level).does as readonly { readonly v: string; readonly per?: Per }[];
  const by: Readonly<Record<Count, (u: (typeof does)[number]) => boolean>> = { swing: (u) => u.v === "more" || u.v === "next", crate: (u) => u.v === "crate" || u.v === "prop", music: (u) => u.v === "tune" || u.v === "racket" || (u.v === "chorus" && PLAYED.includes(u.per!)), rung: (u) => u.v === "crack" };
  return (Object.keys(by) as Count[]).filter((c) => does.some(by[c]));
};
/** How many keys of a deck do that: what holds for a whole fight and pays for a way goes by it, so that the deck is what one builds. */
const keysWith = (deck: readonly { readonly id: string; readonly level: number }[], what: Count): number => deck.filter((c) => makes(c.id, c.level).includes(what)).length;

/** Those that are paid for: every one after the first. */
export const furtherWith = (deck: Parameters<typeof keysWith>[0], what: Count): number => Math.max(0, keysWith(deck, what) - 1);

/** What a key that counts the deck comes to with these keys in it, itself among them; null for any other. `offered`: it is not in the deck yet, whatever else of its name is. */
export function comesTo(id: string, level: number, deck: readonly { readonly id: string; readonly level: number }[], offered = false): number | null {
  const all = !offered && deck.some((c) => c.id === id) ? deck : [...deck, { id, level }];
  for (const u of words.face(id, level).does as readonly { readonly v: string; readonly n: number; readonly each?: number; readonly more?: number }[]) {
    const of = ({ fro: "swing", hit: "crate", tune: "music", worn: "rung" } as const)[u.v];
    if (of !== undefined) return u.n + (u.each ?? u.more ?? 0) * furtherWith(all, of);
  }
  return null;
}

/** For how many places a push of `n` counts at most: from where the one stands who goes, with the skateboard where it takes him. One who is asleep loses nothing by it. */
const mostPlaces = (f: Fight, uid: string, n: number): number => {
  const all = targets(f, uid).map((w) => { const one = pushed(f, w)!; return asleep(f, one) ? 0 : (n + furtherNow(f) + one.slick + (ridesFrom(f, one.place, inward(w)) ? f.rules["skate"]! : 0)) * timesTo(f, one.place, inward(w)); });
  return all.length === 0 ? n + furtherNow(f) : Math.max(...all);
};
/** What a key of the hand comes to now: its sign and its number, for the key itself, and the same in words for whoever points at it. */
export type Now = { readonly glyph: string; readonly n: number; readonly says: string };
/**
 * Null for a key whose number stands in its words. SHOVE said 3 places of 4, and took 76 with TO AND FRO: the number was seen only while the key was held over
 * somebody (a stranger, 12-24). What it says is the most it can take, if nobody is in the way.
 */
export function nowOf(f: Fight, uid: string): Now | null {
  const { id, level } = cardOf(f, uid), paid = comesTo(id, level, f.cards);
  if (paid !== null) return { glyph: PAID[id] ?? "far", n: paid, says: `That is ${paid} now.` };
  for (const u of faceOf(f, uid).does as readonly { readonly v: string; readonly n: number; readonly push?: number; readonly per?: Per; readonly each?: number }[]) {
    if (u.v === "push") return ((n) => ({ glyph: "hitBy", n, says: `That is up to ${n} now.` }))(Math.max(u.push!, Math.abs(slope(f))) * mostPlaces(f, uid, u.n));
    if (u.v === "heft") return ((n) => ({ glyph: "far", n, says: `That is ${n} places now.` }))(u.n * strengthOf(f, 0));
    if (u.v === "racket") return ((n) => ({ glyph: "note", n, says: `The next crate that falls off takes ${n}.` }))((f.stay.racket + u.n) * (f.made.music + 1 + f.rules["beat"]!));
    if (u.v === "heavy") return ((n) => ({ glyph: "heavy", n, says: `A hit by the heaviest of them counts ${n} times.` }))(Math.max(0, ...people(f).filter((w) => w.inside === undefined).map((w) => w.weight + u.n - 1)));
    if (u.v === "again") return f.slid === true ? { glyph: "far", n: u.n, says: "Something has slid this turn: every slide from now on counts more." } : { glyph: "far", n: 0, says: "Nothing has slid yet this turn." };
    if (u.v === "chorus" && u.per !== "one") return ((n) => ({ glyph: PLAYED.includes(u.per!) ? "note" : "word", n, says: `That is ${n} now.` }))(u.per === "sits" ? u.n * onIt(f).filter((w) => !isThing(w)).length : u.n + u.each! * f.made[u.per as Count]);
  }
  return null;
}
/** The signs of those that stay for the whole fight and count the deck. */
const PAID: Readonly<Record<string, string>> = { rock: "far", longway: "crate", tune: "note", worn: "arms" };

/** The seats from which a slide counts more often (`Stay.seat`): with 2 the middle one and those right beside it. */
const seatsWith = (n: number): readonly number[] => Array.from({ length: PLACES }, (_, p) => p).filter((p) => Math.abs(p - MID) < n);
/** The seats that count for as long as something holds, or lies in the hand: the best ones in the house, and the one under which the lid can open. */
export const seatsHeld = (f: Fight): readonly number[] => [...new Set([...seatsWith(f.stay.seat), ...(inHand(f, "inside") ? [MID] : [])])];
/**
 * Which of the nine seats a key speaks of while it is held; null for one that asks for no seat and moves nobody. `then`: the fight with it played where it is held, or null
 * while it is held nowhere: whom it moves sits there then.
 */
export function seatsOf(f: Fight, uid: string, then: Fight | null): readonly number[] | null {
  const does = faceOf(f, uid).does as readonly { readonly v: string; readonly n: number }[], best = does.find((u) => u.v === "seat");
  if (best !== undefined) return seatsWith(best.n);
  if (does.some((u) => u.v === "inside" || u.v === "sing")) return [MID];
  if (!does.some((u) => ["push", "back", "mirror", "mount", "rewind"].includes(u.v))) return null;
  return then === null ? [] : people(then).filter((w) => w.place >= 0 && f.who.find((o) => o.uid === w.uid)?.place !== w.place).map((w) => w.place);
}

/** Whether a key does this, and whether one in the hand does. */
export const faceDoes = (f: Fight, uid: string, ...verbs: readonly string[]): boolean => faceOf(f, uid).does.some((u) => verbs.includes(u.v));
export const inHand = (f: Fight, ...verbs: readonly string[]): boolean => f.hand.some((uid) => faceDoes(f, uid, ...verbs));
/** Why a card would do nothing now; null where it does something. */
export function idle(f: Fight, uid: string): string | null {
  const does = faceOf(f, uid).does as readonly { readonly v: string; readonly n: number }[];
  const nobody = (): string | null => (onIt(f).some((w) => !isThing(w)) ? null : "Nobody is on it.");
  if (does.some((u) => u.v === "now") && targets(f, uid).length === 0) return people(f).some((w) => w.plan?.do === "on" && w.hung !== true) && slope(f) !== 0 ? "Nobody gets on while it slopes, and nobody else has anything to do." : "Nobody would do anything.";
  if (does.some((u) => u.v === "full") && endsFor(f, uid).length === 0) return "It holds already.";
  // One more tip, a crate or a key drawn is worth something by itself.
  if (does.some((u) => ["more", "crate", "draw"].includes(u.v))) return null;
  for (const u of does) {
    const whys: Readonly<Record<string, () => string | null>> = {
      push: () => nobody() ?? (targets(f, uid).length > 0 ? null : "A crate is in the way of every one of them."),
      boo: nobody, shake: nobody, sing: () => (does.length > 1 ? null : nobody()), back: nobody, chorus: nobody,
      mirror: () => (onIt(f).length > 0 ? null : "Nobody is on it."),
      crack: () => (health(f) > 1 ? null : "It is the last rung."),
      inside: () => (people(f).some((w) => w.place === MID) ? null : "Nobody has the middle seat."),
      seat: () => (f.stay.seat < u.n ? null : "It holds already."),
      heavy: () => (f.stay.heavy < u.n ? null : "It holds already."), next: () => (f.stay.next < u.n ? null : "It holds already."), prop: () => (ENDS.some((e) => crateAt(f, e) !== undefined) ? null : "No crate stands on the piano."), stand: () => (f.just.floor >= u.n ? "It holds already." : f.tips < 1 ? "No throw is left this turn." : null), halves: () => (f.just.halves >= u.n ? "It holds already." : f.tips < 1 ? "No throw is left this turn." : null), slick: () => (f.stay.slick === 0 ? null : "It holds already."), across: () => (f.stay.across < u.n ? null : "It holds already."),
      useful: () => (f.just.useful === 0 || f.just.sweat < u.n ? null : "It holds already."),
    };
    const why = whys[u.v]?.() ?? null;
    if (why !== null) return why;
  }
  return null;
}
/** Why a card can't be played now, for the page to say; null where it can. */
export function whyNot(f: Fight, uid: string): string | null {
  const cost = costNow(f, uid);
  if (cost === null) return "It can't be played.";
  const again = (f.times[uid] ?? 0) > 0 ? " It was played this turn already." : "";
  if (cost[0] > f.breath[0]) return `It costs him ${cost[0]}, and he can spend ${f.breath[0]} more this turn.${again}`;
  if (cost[1] > f.breath[1]) return `It costs her ${cost[1]}, and she can spend ${f.breath[1]} more this turn.${again}`;
  return idle(f, uid);
}

/** `aim`: the one it is played at or several of them, or the end. */
function play(f: Fight, uid: string, aim: string | null, log: Log): void {
  const { id } = cardOf(f, uid);
  const cost = costNow(f, uid)!;
  for (const e of ENDS) f.breath[e] -= cost[e];
  f.times[uid] = (f.times[uid] ?? 0) + 1;
  f.hand.splice(f.hand.indexOf(uid), 1);
  if (CARDS[id]!.stays !== true) f.gone.push(uid);
  const one = f.who.find((w) => w.uid === aim), sat = inIt(f).map((w) => w.uid);
  const at = (e: Which): End => (e === "chosen" ? (aim === "e1" ? 1 : 0) : e);
  const hands: Piano = {
    carry: (e, n) => void (f.hold[e] += n),
    spend: (e, n) => void (f.breath[e] += n),
    winded: (n) => void (f.winded += n),
    crack(n) {
      for (let i = 0; i < n; i++) crack(f, log);
    },
    crate(w, n) {
      for (let i = 0; i < n; i++) put(f, at(w), log, true);
    },
    prop: (w, n) => prop(f, at(w), n, log),
    push(n, by) {
      if (one !== undefined) go(f, pushed(f, one) ?? one, inward(one), n, new Set(), log, by);
      leave(f, log);
    },
    boo: (n) => void (one !== undefined && Object.assign(one, { loose: true, slick: one.slick + n })),
    shake(n) {
      for (const w of onIt(f)) w.loose = true;
      tell(f, onIt(f), n, log);
    },
    shut: (e) => void (f.shut[e] = true),
    mount: () => (levels(f, log), void mount(f, log)),
    inside: (each) => dropIn(f, each, log),
    sing: () => sing(f, log),
    back: (w) => back(f, at(w), log),
    mirror: () => mirror(f, log),
    rewind: () => rewind(f, log),
    chorus: (n, per, each) => ((sit) => tell(f, sit, per === "one" ? n : per === "sits" ? n * sit.length : n + each * f.made[per], log, PLAYED.includes(per)))(onIt(f).filter((w) => !isThing(w))),
    stay: (what, n, per = 0, of) => void (f.stay[what] = what === "seat" || what === "heavy" || what === "next" ? Math.max(f.stay[what], n) : f.stay[what] + n + (of === undefined ? 0 : per * furtherWith(f.cards, of))),
    just: (what, n) => void (f.just[what] = STRONGER.includes(what) ? Math.max(f.just[what], n) : f.just[what] + n),
    draw: (n) => drawCards(f, n),
    tips: (n) => (levels(f, log), void (f.tips += n)),
    full: (e) => void (f.just[at(e) === 0 ? "full0" : "full1"] += 1),
    now: () => doNow(f, aim?.split("+") ?? [], log),
    useful: (n) => void ((f.just.useful = 1), (f.just.sweat = Math.max(f.just.sweat, n))),
    across: (n) => across(f, n, log),
  };
  // With the last square lit, or the last one gone, the rest of the key is not played any more.
  for (const [what, does] of Object.entries(hands) as [keyof Piano, (...x: never[]) => void][]) Object.assign(hands, { [what]: (...x: never[]) => (over(f) === null ? does(...x) : undefined) });
  words.run(hands as Parameters<typeof words.run>[0], faceOf(f, uid).does);
  // Its hammer strikes whoever sat in the piano before it was played.
  if (over(f) === null) strike(f, sat, log);
  if (over(f) === null) comeOver(f, log);
}

/** An act's key read back: an end to a height, or a card and whom it is played at (`c1`, or several of them, `c1+c3`), or at which end (`e0`, `e1`). */
export const readKey = (key: string): { readonly end: End; readonly to: number } | { readonly uid: string; readonly aim: string | null } | null => {
  const [, e, to] = /^lift:([01])=(\d+)$/.exec(key) ?? [];
  if (e !== undefined) return { end: Number(e) as End, to: Number(to) };
  const [, uid, aim] = /^play:([^@]+)(?:@([\w+]+))?$/.exec(key) ?? [];
  return uid === undefined ? null : { uid, aim: aim ?? null };
};

/** Somebody on the lid costs them so much besides what he wants, and so much while he does nothing there. */
const ASLEEP = 1;
/** What a bit of the corner is worth to the test players. */
const BIT = 45;
/** What the cake is worth to the test players as long as it stands: two rungs. */
const CAKE = 14;
/** What one of each that holds for the whole fight is worth to the test players, in points of health; of what counts, for each it counts and the next two. */
const EACH: Readonly<Record<Stay, number>> = { far: 2, fro: 1.6, straps: 5, round: 5, tune: 0.9, hit: 0.3, slick: 4, seat: 6, across: 4, racket: 0.8, third: 5, half: 8, heavy: 6, next: 7 };
/** What a key that stays in the hand is worth to the test players. */
const KEPT_KEY = 0.8;
/** How many keys more he reckons with, for whoever sits among the strings when a turn begins. */
const KEYS_MORE = 4;
/** What somebody still wants, as the test players see it: less what the keys of a turn will take off him in the piano. */
const leftOf = (w: Body): number => (w.inside === undefined || w.inside.turns < 1 ? w.want : Math.max(0, w.want - Array.from({ length: KEYS_MORE }, (_, i) => w.inside!.each * (w.inside!.struck + 1 + i)).reduce((a, b) => a + b, 0)));
/** What each of these made now is worth to them for every key of the deck that counts it and is still to be played. */
const AHEAD = 1.2;
/** How many keys of the deck count each of these: those that hold for the whole fight are out of it once they are played. */
function readers(f: Fight): Readonly<Record<Count, number>> {
  const n: Record<Count, number> = { swing: 0, crate: 0, music: 0, rung: 0 };
  for (const uid of [...f.draw, ...f.hand, ...f.gone]) for (const c of countsOf(f, uid)) n[c]++;
  return n;
}
/** What a key counts of this fight. */
export const countsOf = (f: Fight, uid: string): readonly Count[] => {
  const all = (faceOf(f, uid).does as readonly { readonly v: string; readonly per?: Per }[]).map((u) => (u.v === "chorus" ? u.per : u.v === "racket" ? "music" : undefined));
  return (["swing", "crate", "music", "rung"] as const).filter((c) => all.includes(c));
};

/** What it is worth to the test players that one pull fills the lift: more than any rung it costs, and less than the trip. */
const FILLS = 20;
/** How near the lift is to its last trip: that there is weight enough for it, and what the rungs of her end say as the next turn begins, `next`: whether one pull of it, and no key, makes the sum, or how far it is from it. */
function fills(next: Fight): number {
  const lift = next.lift!, of = signOf(next);
  if (over(next) === "won") return 200;
  const could = people(next).reduce((n, w) => n + (w.inside === undefined && (w.place >= 0 || w.side === 1) ? w.weight : 0.5 * w.weight), 0);
  const nears = Array.from({ length: START - lowest(next, 1) }, (_, i) => START - 1 - i).map((to) => {
    const g = clone(next);
    pull(g, 1, to, null);
    return g.lift!.gone > lift.gone ? 1 : Math.max(0, 0.5 - Math.abs(of - lit(g)) / 8);
  });
  return 70 * lift.gone + 2 * Math.min(of, could) + FILLS * Math.max(...nears);
}

/**
 * How near the cage's sign is to its last square, less what every ride there costs in all the turns to come: a stop of 1 or 2 is not worth it, one of 3 is. Whoever wants it less is the
 * sooner gone and leaves her end light, and that is little beside it: a player who shrank from everybody on the lid won fewer.
 */
const climbed = (f: Fight): number => (over(f) === "won" ? 200 : 12 * f.cage!.lit - 13 * heavierBy(f) * f.cage!.n - people(f).reduce((n, w) => n + w.want * 0.01, 0));

/**
 * How many times what is written on them they want it on this floor: seven times as much on the twelfth as on the first, and most of that
 * from the seventh on (a stranger with a deck of one kind lost nothing any more from the ninth). The lift's people are their own measure.
 * Set so that on Hard a player who thinks each turn through wins 79 of 100 whole runs with the keys he picks and 30 with keys taken by chance (100 each, 12-24); three strangers with one way to win lost next to nothing from the ninth floor on.
 */
export const wants = (floor: number, hard: boolean): number => ((f) => (1 + 0.26 * f + 0.1 * Math.max(0, f - 5) ** 2) * (hard ? 1 : 1 + STEEPER * Math.max(0, f - MILD_TILL)))(Math.min(11, floor)) * (floor < NOON ? 1 : AFTER.from + AFTER.each * (floor - NOON));
export const door: FightDoor<Fight> = {
  start({ seed, rank, group, foes, deck, artifacts, health: left, healthMax, rules, own }) {
    const dice = newDice(seed);
    // What rungs are left they share, he the odd one.
    const reach: [number, number] = [Math.min(TOP, Math.ceil(left / 2)), Math.min(TOP, Math.floor(left / 2))];
    const f: Fight = {
      dice, rules, cards: deck, healthMax, turn: 0, tips: 1, breath: [0, 0], h: [START, START], reach, arms: [0, 0], hold: [0, 0], shut: [false, false],
      lean: 0, made: { swing: 0, crate: 0, music: 0, rung: 0 }, stay: { ...NO_STAY, far: rules["far"]!, straps: rules["straps"]! }, just: { ...NO_JUST }, stood: {}, owe: [0, 0], winded: 0, prop: [0, 0], times: {}, who: [], waits: [], crowd: 0, lift: foes.includes("lift") ? { gone: 0, here: true, since: 0 } : null, ...(foes.includes("cage") && { cage: { lit: 0, n: 0, out: 0 } }), lid: artifacts.map((a) => a.id), skate: rules["skate"]! > 0 ? 1 : null, next: 1, down: null,
      draw: some(die(dice, "draw"), deck.map((c) => c.uid), Infinity), hand: [], gone: [],
    };
    const first = die(dice, "sides")() < 0.5 ? 1 : 0, mine = own as { readonly late?: boolean; readonly floor?: number } | undefined, more = f.cage !== undefined || f.lift !== null ? wantIn(f) : rules.foeHits * wants(mine?.floor ?? 0, milder(f) === "hard") * (group === "corner" ? CORNER.want : 1);
    foes.filter((id) => KINDS[id]!.way !== "lift").forEach((id, i) => add(f, id, ((first + i) % 2) as End, Math.round(KINDS[id]!.want * more)));
    // After noon everybody is home: one more of them on every floor.
    if (mine?.late === true) add(f, some(die(dice, "late"), ["boy", "aunt", "sitter"], 1)[0]!, first === 0 ? 1 : 0, Math.round(40 * more));
    // Everybody is on it already, each at his own end: there is something to do in the first turn.
    for (const w of people(f)) for (let i = 1; w.place < 0 && i < PLACES; i++) {
      const p = w.side === 0 ? i : PLACES - 1 - i;
      if (f.who.every((x) => x.place !== p)) w.place = p;
    }
    for (const e of ENDS) for (let i = 0; i < rules["brings"]!; i++) put(f, e, null);
    const floor = mine?.floor ?? 0, hard = milder(f) === "hard", high = upper(floor);
    if (floor >= NOON && floor < WET) for (const i of NAPS[group] ?? []) f.who[i]!.nap = "lies";
    if (group === "corner") Object.assign(f, { corner: { n: 0, high: 1, been: [false, false] }, h: [START - CORNER.awry, START] }), slips(f, null);
    begin(Object.assign(f, { ...(floor >= NOON && { loud: Math.round(PLAYS * more) }), ...(floor >= WET && rank !== "boss" && { wet: 1 }), crowd: people(f).length + (high && rank === "hard" ? 1 : 0), ...(high && { tired: tiredOn(floor, hard, group === "corner") }), waits: behind(group, floor, hard).map((id, i) => ({ id, want: Math.round(KINDS[id]!.want * more), side: ((first + foes.length + i) % 2) as End })) }));
    return f;
  },
  legal(f) {
    // Either end is pulled down as far as one likes, and back up while nobody has moved. The number is how high it hangs then.
    const lifts = f.tips < 1 ? [] : ENDS.flatMap((e) => Array.from({ length: rest(f)[e] - lowest(f, e) + 1 }, (_, i) => rest(f)[e] - i).filter((h) => h !== f.h[e]).map((h): FightAct => ({ key: `lift:${e}=${h}`, kind: "lift", moves: true, text: `${e === 0 ? "His" : "Her"} end to ${h}` })));
    const plays = f.hand.flatMap((uid): FightAct[] => {
      if (whyNot(f, uid) !== null) return [];
      const a = (key: string): FightAct => ({ key, kind: "play", moves: true, text: `${words.name(cardOf(f, uid).id)}${"+".repeat(cardOf(f, uid).level)}` });
      const at = aimsAt(f, uid);
      const whom = at === "foe" ? targets(f, uid).map((w) => w.uid) : [];
      return at === "foe" ? (manyOf(f, uid) ? choices(whom) : whom).map((w) => a(`play:${uid}@${w}`)) : at === "place" ? endsFor(f, uid).map((e) => a(`play:${uid}@e${e}`)) : [a(`play:${uid}`)];
    });
    return [...plays, ...lifts, END];
  },
  read: (f, key) => door.legal(f).find((a) => a.key === key) ?? null,
  step(was, act) {
    const f = clone({ ...was, dice: structuredClone(was.dice) });
    const log: Shown[] = [];
    if (act.kind === "end") {
      if (f.rules["stand"] === 0) f.gone.push(...f.hand.splice(0));
      turnOver(f, log);
      if (over(f) === null && f.hand.length > 0) log.push({ fight: clone(f), ev: { t: "thing", id: "stand" }, ms: when({ t: "thing", id: "stand" }).ms, nth: log.length });
      if (over(f) === null) begin(f);
      return { state: f, events: log.map((m) => ({ ...m, fight: see(m.fight) })), reveals: true };
    }
    const does = readKey(act.key)!;
    if ("end" in does) {
      // One that moves nobody is not counted: he pulls on.
      if (pull(f, does.end, does.to, log)) f.tips--, onward(f, was.who, log);
    } else play(f, does.uid, does.aim, log);
    if (log.length === 0) log.push({ fight: clone(f), ev: { t: "stay" }, ms: 160 });
    return { state: f, events: log.map((m) => ({ ...m, fight: see(m.fight) })), reveals: f.hand.length > was.hand.length - ("uid" in does ? 1 : 0) };
  },
  forecast(f) {
    const then = clone(f);
    turnOver(then, null);
    return then;
  },
  over,
  health: (f) => ({ you: health(f), youMax: f.healthMax, ...(f.cage !== undefined ? { foes: CAGE.squares - f.cage.lit, foesMax: CAGE.squares } : f.lift === null ? { foes: [...people(f), ...f.waits].reduce((n, w) => n + w.want, 0), foesMax: [...people(f).map((w) => w.max), ...f.waits.map((w) => w.want)].reduce((n, w) => n + w, 0) } : { foes: TRIPS.length - f.lift.gone, foesMax: TRIPS.length }) }),
  value(f) {
    // Worse than any fight that goes on: with 1000 taken off, the test players let the piano fall on purpose where many want it much (12-28).
    if (f.down !== null) return -1e6;
    // What somebody wants counts by what everybody wants on such a floor: of the second act a hundredth is a hundredth too, and a rung a rung.
    const each = (0.32 * PLAYS) / playsIn(f);
    let v = 5 * health(f);
    // What the next turn opens with: strength that is not needed to carry them is what a throw is made of, and what keys are paid with.
    const next = clone(f);
    next.turn++;
    fresh(next);
    for (const e of ENDS) v += 0.8 * (heldBy(next, e) - loadOf(next)[e]);
    if (f.lift !== null) v += fills(next);
    else if (f.cage !== undefined) v += climbed(f);
    else {
      for (const w of f.who) v -= isThing(w) ? 0.5 : (w.nap !== undefined ? ASLEEP : 5) + leftOf(w) * each;
      for (const w of f.waits) v -= 5 + w.want * each;
    }
    // Each bit of the corner is as good as somebody gone home, and a mark is a third of one.
    if (f.corner !== undefined) v += BIT * (f.corner.n + (f.corner.been[0] !== f.corner.been[1] ? 0.35 : 0));
    if (f.lid.includes("cake")) v += CAKE;
    for (const e of ENDS) v += 4 * Math.min(3, f.prop[e]) - 1.5 * f.owe[e];
    v -= 5 * f.winded;
    if (f.rules["stand"]! > 0) v += KEPT_KEY * f.hand.reduce((n, uid) => n + (cardOf(f, uid).id === "stuck" ? -1 : 1), 0);
    const reads = readers(f);
    for (const c of Object.keys(reads) as Count[]) v += AHEAD * reads[c] * f.made[c];
    // What pays by the numbers over heads is worth as much as there is left of them, and nothing by the lift, where only weight counts.
    const left = f.lift !== null ? 0 : f.cage !== undefined ? 0.6 : Math.min(1, [...f.who, ...f.waits].reduce((n, w) => n + w.want, 0) * each / 70.4);
    return v + (Object.keys(EACH) as Stay[]).reduce((n, what) => n + EACH[what] * f.stay[what] * (what === "straps" || what === "round" ? 1 : left), 0);
  },
  guess: (f, seed) => ({ ...clone(f), dice: newDice(seed), draw: some(loose(seed), f.draw, Infinity) }),
  see,
  // The rungs that keys broke, as many as there are to spare for them.
  result: (f) => ({ health: health(f) + Math.min(f.rules["spare"]!, f.made.rung), turns: f.turn, own: { lid: f.lid } }),
};
