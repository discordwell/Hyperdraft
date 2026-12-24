// The fight, behind the run's door (packages/run/src/fight-door.ts): two people hold a piano (beam.ts), a hand of cards, and whoever wants it
// put down shows what he will do when the turn ends. What an end of a turn does is worked out in one place, `turnOver`, and everything the
// board shows beforehand comes from it. The run never looks in here.

import { type CardInDeck, type Dice, type FightAct, type FightDoor, die, loose, newDice, some } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import { type Body, ENDS, type End, type Fight, type Just, type Log, MID, PLACES, START, type Shown, type Stay, TOP, add, clone, crack, crateAt, go, health, isLevel, isThing, leave, loadOf, middle, mount, onIt, other, over, people, plan, prop, put, signOf, slide, slope, spare, downBy, tips, still, tell, tip, turnOver, heldBy } from "./beam.ts";
import { levels, sing } from "./beam.ts";
import { CARDS, type Piano, type Which } from "./cards.ts";
import { KINDS, TRIPS } from "./foes.ts";

export type { Fight, Shown } from "./beam.ts";

const END: FightAct = { key: "end", kind: "end", moves: false, text: "End your turn" };

export const cardOf = (f: Fight, uid: string): CardInDeck => f.cards.find((c) => c.uid === uid)!;
const faceOf = (f: Fight, uid: string) => words.face(cardOf(f, uid).id, cardOf(f, uid).level);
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
const NO_STAY: Readonly<Record<Stay, number>> = { far: 0, rock: 0, straps: 0, round: 0, tune: 0, tuneUp: 0, hit: 0, high: 0, near: 0, worn: 0, wornHold: 0 };
const NO_JUST: Readonly<Record<Just, number>> = { soft: 0, quiet: 0, one: 0, again: 0, soap: 0, door: 0, down: 0, crash: 0 };
/** The strength of a new turn, and nothing left over from the last one. */
function fresh(f: Fight): void {
  f.arms = [Math.max(0, f.rules["his"]! - f.owe[0]), Math.max(0, f.rules["hers"]! - f.owe[1])];
  f.owe = [0, 0];
  f.hold = [0, 0];
  f.shut = [false, false];
  f.just = { ...NO_JUST };
  f.tips = 1;
  f.breath = [...BREATH];
}
/** What a turn opens with, by end: weight that all the strength there is can't hold, and whether that alone puts it down. */
export type Opens = { readonly short: readonly [number, number]; readonly down: readonly [boolean, boolean] };
/**
 * The turn after this one as it will open, by what stands on the piano when this one is over (`end`): nobody's plans, which nobody knows yet. Regression
 * (12-23): an end let down for nothing looked clean, and the next turn opened with 6 weight against 4 strength, which cost a stranger the run.
 */
export function opensWith(end: Fight): Opens {
  const f = clone(end);
  f.turn++;
  fresh(f);
  const load = loadOf(f), short = ENDS.map((e) => (f.tied === e ? 0 : Math.max(0, load[e] - heldBy(f, e)))) as [number, number];
  return { short, down: [short[0] > 0 && f.h[0] - short[0] <= f.floor[0], short[1] > 0 && f.h[1] - short[1] <= f.floor[1]] };
}
function begin(f: Fight): void {
  f.turn++;
  fresh(f);
  f.began = [...f.h];
  f.laid = [false, false];
  f.times = {};
  for (const w of f.who) Object.assign(w, { loose: false, slid: 0, plays: 0 });
  drawCards(f, f.rules["cards"]!);
  plan(f);
}

/** What a card asks to be pointed at: one of them, an end, or nothing. */
const aimsAt = (f: Fight, uid: string): "foe" | "place" | null => words.aims(faceOf(f, uid).does);
/** Whom a card can be played at: one who lets go stands on it. */
const targets = (f: Fight, uid: string): Body[] => {
  const does = new Set(faceOf(f, uid).does.map((u) => u.v)), free = (w: Body): boolean => f.who.every((x) => x.place !== w.place + (w.place > MID ? -1 : 1));
  return people(f).filter((w) => (w.place >= 0 || !(does.has("startle") || does.has("push"))) && (!does.has("push") || free(w)));
};

/**
 * What a key says when it moves an end by fewer rungs than are printed on it: the ladder is broken off above it, the end is tied fast, or it hangs too
 * low to go further down. Null: it does what is printed. Counted for what a key begins with, since that moves the end before what comes later. A key
 * that asks which end is counted at both, and goes on saying what is printed where they are not alike: which one is meant nobody knows yet.
 * Regression (12-23): a HOIST that said 4 gave 2, and nothing told the stranger why. `printed`: the same sentence with what is printed on it, so that
 * the page shows which number is less.
 */
export function saysNow(f: Fight, uid: string): { readonly now: string; readonly printed: string } | null {
  const { does } = faceOf(f, uid);
  let cut = false;
  const printed: (typeof does)[number][] = [];
  const room = (e: End): number => (f.tied === e ? 0 : Math.max(0, f.reach[e] - f.h[e]));
  const now = does.flatMap((u, i): typeof does => {
    printed.push(u);
    // Nothing but these came before it.
    if (!does.slice(0, i + 1).every((x) => ["choose", "up", "both", "trade"].includes(x.v)) || u.v === "choose") return [u];
    const n = u["n"] as number;
    if (u.v === "up") {
      const goes = Math.min(n, room(u["e"] as End));
      cut ||= goes < n;
      return [{ ...u, n: goes }];
    }
    if (u.v === "both") {
      const goes = ENDS.map((e) => Math.min(n, room(e))) as [number, number];
      cut ||= goes[0] < n || goes[1] < n;
      if (goes[0] === goes[1]) return [{ ...u, n: goes[0] }];
      printed.splice(-1, 1, ...ENDS.map((e) => ({ v: "up", e, n })));
      return ENDS.map((e) => ({ v: "up", e, n: goes[e] }));
    }
    const [one, two] = (u["e"] === "chosen" ? ENDS : [u["e"] as End]).map((e) => ((down) => ({ down, ups: Math.min(down, room(other(e))) }))(f.tied === null ? Math.min(n, Math.max(0, f.h[e] - f.floor[e] - 1)) : n));
    if (two !== undefined && (one!.down !== two.down || one!.ups !== two.ups)) return [u];
    cut ||= one!.down < n || one!.ups < n;
    return [{ ...u, n: one!.down, ...(one!.ups < one!.down ? { ups: one!.ups } : {}) }];
  });
  return cut ? { now: words.words(now), printed: words.words(printed) } : null;
}
/** Whether a key in the hand does this. */
export const inHand = (f: Fight, ...verbs: readonly string[]): boolean => f.hand.some((uid) => faceOf(f, uid).does.some((u) => verbs.includes(u.v)));
/** Why a card would do nothing now, at an end where it asks for one; null where it does something. */
export function idle(f: Fight, uid: string, chosen: End | null = null): string | null {
  const end = (e: unknown): End => (e === "chosen" ? chosen! : (e as End));
  const lowest = (e: End): boolean => f.h[e] <= f.floor[e] + 1;
  const tied = (e: End): string | null => (f.tied === e ? "That end is tied." : null), either = f.tied === null ? null : "An end is tied.";
  for (const u of faceOf(f, uid).does as readonly { readonly v: string; readonly e?: unknown }[]) {
    const e = end(u.e);
    const whys: Readonly<Record<string, () => string | null>> = {
      startle: () => (onIt(f).some((w) => !isThing(w)) ? null : "Nobody is on it."),
      shove: () => {
        const [w] = onIt(f).sort((a, b) => (e === 0 ? a.place - b.place : b.place - a.place)), next = w === undefined ? undefined : f.who.find((x) => x.place === w.place + (e === 0 ? 1 : -1));
        return w === undefined ? "Nobody is on it." : next === undefined ? null : `The ${isThing(next) ? "crate" : "next one"} right against ${isThing(w) ? "it" : "him"} holds ${isThing(w) ? "it" : "him"}.`;
      },
      shake: () => (slope(f) === 0 ? "It is level: nobody slides." : onIt(f).length === 0 ? "Nobody is on it." : null),
      play: () => (!isLevel(f) ? "It is not level." : onIt(f).every(isThing) ? "Nobody is on it." : null),
      middle: () => (f.who.some((w) => w.place === MID) ? "The middle is taken." : null),
      push: () => (!onIt(f).some((w) => !isThing(w)) ? "Nobody is on it." : targets(f, uid).length > 0 ? null : "There is no room beside any of them."),
      mount: () => (u.v === "mount" && faceOf(f, uid).does.length > 1 ? null : people(f).some((w) => w.place < 0) ? null : "Nobody stands on the floor."),
      still: () => (people(f).some((w) => w.place < 0) ? null : "Nobody stands on the floor."),
      up: () => tied(e) ?? (faceOf(f, uid).does.every((x) => x.v === "up" && f.h[x["e"] as End] >= f.reach[x["e"] as End]) ? "That end is as high as it goes." : null),
      both: () => (ENDS.every((x) => f.tied === x || f.h[x] >= f.reach[x]) ? "Both ends are as high as they go." : null),
      swap: () => either,
      counter: () => tied(e),
      drop: () => tied(e) ?? (lowest(e) ? "That end is as low as it goes." : null),
      trade: () => either ?? (lowest(e) ? "That end is as low as it goes." : null),
      prop: () => (crateAt(f, e) === undefined ? "There is no crate on it." : f.prop[e] > 0 ? "A crate is under that end already." : null),
      crack: () => (f.h[e] >= f.reach[e] ? tied(e) : null) ?? (f.reach[e] <= f.floor[e] + 1 ? "It is the last rung." : null),
      lay: () => tied(e) ?? (f.arms[e] < 1 ? "No strength is left to lift it again." : null),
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
  const at = aimsAt(f, uid);
  if (at !== "place") return idle(f, uid);
  const whys = ENDS.map((e) => idle(f, uid, e));
  return whys.some((w) => w === null) ? null : whys[0]!;
}

/** `aim`: the one it is played at, or the end. */
function play(f: Fight, uid: string, aim: string | null, log: Log): void {
  const { id } = cardOf(f, uid);
  const cost = costNow(f, uid)!;
  for (const e of ENDS) f.breath[e] -= cost[e];
  f.times[uid] = (f.times[uid] ?? 0) + 1;
  f.hand.splice(f.hand.indexOf(uid), 1);
  if (CARDS[id]!.stays !== true) f.gone.push(uid);
  const one = f.who.find((w) => w.uid === aim);
  const at = (e: Which): End => (e === "chosen" ? (aim === "e1" ? 1 : 0) : e);
  const tipped = (to: readonly [number, number]): boolean => {
    const t = tip(f, to, log);
    drawCards(f, t.draws);
    return t.over;
  };
  /** That end to a height, the other where it is. */
  const sent = (e: End, to: number, more = f.h[other(e)]): boolean => tipped(e === 0 ? [to, more] : [more, to]);
  const settles = (loose?: Set<string>): void => {
    void loose;
    leave(f, log);
  };
  const hands: Piano = {
    lift(e, n, back) {
      if (sent(e, f.h[e] + n)) f.arms[e] += back;
    },
    both: (n) => void tipped([f.h[0] + n, f.h[1] + n]),
    trade(w, n) {
      const e = at(w), by = Math.min(n, Math.max(0, f.h[e] - f.floor[e] - 1));
      sent(e, f.h[e] - by, f.h[other(e)] + by);
    },
    swap: () => void tipped([f.h[1], f.h[0]]),
    back: () => void tipped(f.began),
    drop(w) {
      const e = at(w);
      f.arms[e] += Math.max(0, f.h[e] - f.floor[e] - 1);
      sent(e, f.floor[e] + 1);
    },
    lay(e) {
      f.laid[e] = true;
      sent(e, f.floor[e]);
    },
    counter: (w) => ((e) => void sent(e, f.h[e] + loadOf(f)[other(e)]))(at(w)),
    hold: (e, n) => void (f.hold[e] += n),
    arms: (e, n) => void (f.breath[e] += n),
    owe: (n) => ENDS.forEach((e) => void (f.owe[e] += n)),
    lend(w) {
      const e = at(w);
      f.arms[e] += f.arms[other(e)];
      f.arms[other(e)] = 0;
    },
    crack(e) {
      crack(f, e, log);
      if (f.h[e] > f.reach[e]) sent(e, f.reach[e]);
    },
    prop: (w, n) => prop(f, at(w), n, log),
    crate(w, n) {
      for (let i = 0; i < n; i++) put(f, at(w), log);
      settles();
    },
    shove(e, n, push) {
      const [w] = onIt(f).sort((a, b) => (e === 0 ? a.place - b.place : b.place - a.place));
      if (w === undefined) return;
      const loose = new Set<string>();
      go(f, w, e === 0 ? 1 : -1, n < PLACES - 1 ? n : Infinity, loose, log, push);
      settles(loose);
    },
    startle(level) {
      if (one === undefined) return;
      one.loose = true;
      if (level && slope(f) === 0) go(f, one, one.place > MID ? 1 : -1, Infinity, new Set(), log);
      settles();
    },
    shake(push, turn) {
      const dir = slope(f) > 0 ? -1 : 1, loose = new Set(onIt(f).map((w) => w.uid));
      if (turn) for (const w of onIt(f)) w.loose = true;
      for (const w of onIt(f).sort((a, b) => (b.place - a.place) * dir)) if (w.place >= 0 && f.who.includes(w)) go(f, w, dir, Infinity, loose, log, push);
      settles(loose);
    },
    shut: (e) => void (f.shut[e] = true),
    mount: (n) => ((who) => drawCards(f, n * who))(mount(f, log)),
    middle: (plays) => void (one !== undefined && middle(f, one, plays, log)),
    still: (walk) => still(f, walk, log),
    play: (n) => tell(f, onIt(f), n * (TOP - Math.max(...f.h)), log, true),
    stay: (what, n) => void (f.stay[what] = what === "near" ? Math.max(f.stay.near, n) : f.stay[what] + n),
    just: (what, n) => void (f.just[what] = ["again", "soap", "door", "down", "crash"].includes(what) ? f.just[what] + n : Math.max(f.just[what], n)),
    draw: (n) => drawCards(f, n),
    tips: (n) => void (f.tips += n),
    sing: () => sing(f, log),
    chorus: (n) => tell(f, onIt(f).filter((w) => !isThing(w)), n * onIt(f).filter((w) => !isThing(w)).length, log, true),
    push(n, by) {
      if (one !== undefined) go(f, one, one.place > MID ? -1 : 1, n, new Set(), log, by);
      leave(f, log);
    },
    slam: (e, n) => {
      const [w] = people(f).filter((x) => x.place >= 0).sort((a, b) => (e === 0 ? a.place - b.place : b.place - a.place));
      if (w !== undefined) tell(f, [w], n, log);
    },
  };
  words.run(hands as Parameters<typeof words.run>[0], faceOf(f, uid).does);
}

/** An act's key read back: an end to a height, or a card and whom it is played at, or at which end (`e0`, `e1`). */
export const readKey = (key: string): { readonly end: End; readonly to: number } | { readonly uid: string; readonly aim: string | null } | null => {
  const [, e, to] = /^lift:([01])=(\d+)$/.exec(key) ?? [];
  if (e !== undefined) return { end: Number(e) as End, to: Number(to) };
  const [, uid, aim] = /^play:([^@]+)(?:@(\w+))?$/.exec(key) ?? [];
  return uid === undefined ? null : { uid, aim: aim ?? null };
};

/** What the cake is worth to the test players as long as it stands: two rungs. */
const CAKE = 14;
/** What one of each that holds for the whole fight is worth to the test players, in points of health. */
const EACH: Readonly<Record<Stay, number>> = { far: 2, rock: 4, straps: 4, round: 4, tune: 1.2, tuneUp: 1, hit: 2, high: 5, near: 1.2, worn: 2.5, wornHold: 2 };
/** What next turn could take off them all by hand: one end let right down, the other two rungs up, and whoever is on it or about to get on rides that way. */
function ride(f: Fight): number {
  const by = (e: End): number => {
    const o = other(e), steep = (f.tied === o ? f.h[o] : Math.min(f.reach[o], f.h[o] + 2)) - (f.tied === e ? f.h[e] : f.floor[e] + 1);
    return people(f).reduce((n, w) => ((at) => n + Math.max(0, Math.min(w.want, steep * (e === 0 ? at + 1 : PLACES - at))))(w.place >= 0 ? w.place : w.side === 0 ? 0 : PLACES - 1), 0);
  };
  return Math.max(by(0), by(1));
}

/** How near the lift is to its last trip: what could stand in it together, weight for weight, and that nobody who is wanted there goes home before. */
function fills(f: Fight): number {
  const lift = f.lift!;
  if (over(f) === "won") return 200;
  let v = 70 * lift.gone;
  if (!lift.here) return v + 8;
  const could = f.who.reduce((n, w) => n + (w.place >= 0 || w.side === 1 ? w.weight : 0.5 * w.weight), 0);
  v += 7 * Math.min(signOf(f), could);
  for (const w of people(f)) v += Math.min(4, w.want * 0.06);
  return v;
}

/**
 * How many times what is written on them they want it on this floor: twice as much on the twelfth as on the first. The lift's people are their own measure.
 * Set so that on Hard a player who thinks each turn through climbs all of it with the first ten in 1 of 6 runs, and with a key of one way to win from every floor in 2 of 5 (12-24).
 */
export const wants = (floor: number): number => 1.1 * (1 + Math.min(11, floor) / 11);
export const door: FightDoor<Fight> = {
  start({ seed, foes, deck, artifacts, health: left, healthMax, rules, own }) {
    const dice = newDice(seed);
    // What strength is left they share, he the odd one.
    const reach: [number, number] = [Math.min(TOP, Math.ceil(left / 2)), Math.min(TOP, Math.floor(left / 2))];
    const f: Fight = {
      dice, rules, cards: deck, healthMax, turn: 0, tips: 1, breath: [0, 0], h: [Math.min(START, reach[0]), Math.min(START, reach[1])], reach, floor: [0, 0], arms: [0, 0], hold: [0, 0], shut: [false, false],
      lean: 0, stay: { ...NO_STAY, far: rules["far"]!, straps: rules["straps"]! }, just: { ...NO_JUST }, played: 0, began: [0, 0], owe: [0, 0], prop: [0, 0], laid: [false, false], times: {}, who: [], lift: foes.includes("lift") ? { gone: 0, here: true, since: 0 } : null, lid: artifacts.map((a) => a.id), skate: rules["skate"]! > 0 ? 1 : null, next: 1, tied: null, down: null,
      draw: some(die(dice, "draw"), deck.map((c) => c.uid), Infinity), hand: [], gone: [],
    };
    const first = die(dice, "sides")() < 0.5 ? 1 : 0, mine = own as { readonly late?: boolean; readonly floor?: number } | undefined, more = rules.foeHits * wants(mine?.floor ?? 0);
    foes.filter((id) => id !== "lift").forEach((id, i) => add(f, id, ((first + i) % 2) as End, Math.round(KINDS[id]!.want * (foes.includes("lift") ? 1 : more))));
    // After noon everybody is home: one more of them on every floor.
    if (mine?.late === true) add(f, some(die(dice, "late"), ["boy", "aunt", "sitter"], 1)[0]!, first === 0 ? 1 : 0, Math.round(40 * more));
    // Everybody is on it already, each at his own end: there is something to do in the first turn.
    for (const w of people(f)) for (let i = 1; w.place < 0 && i < PLACES; i++) {
      const p = w.side === 0 ? i : PLACES - 1 - i;
      if (f.who.every((x) => x.place !== p)) w.place = p;
    }
    begin(f);
    return f;
  },
  legal(f) {
    // It is tipped by either end: one pulled down lets the other come up as far as it can, one taken up so far lets the other down. The number is how high the end hangs then that is moved.
    const g = f.tips < 1 ? null : clone(f);
    if (g !== null) levels(g, null);
    const lifts = g === null ? [] : ENDS.flatMap((e): FightAct[] => {
      const up = spare(g, e), name = e === 0 ? "His" : "Her";
      return [
        ...(g.tied === e ? [] : Array.from({ length: Math.min(g.h[e] - 1, downBy(g)) }, (_, i): FightAct => ({ key: `lift:${e}=${g.h[e] - 1 - i}`, kind: "lift", moves: true, text: `${name} end down ${i + 1}` }))),
        ...(g.tied === e ? [] : Array.from({ length: up }, (_, i): FightAct => ({ key: `lift:${e}=${g.h[e] + 1 + i}`, kind: "lift", moves: true, text: `${name} end up ${i + 1}` }))),
      ];
    });
    const plays = f.hand.flatMap((uid): FightAct[] => {
      if (whyNot(f, uid) !== null) return [];
      const a = (key: string): FightAct => ({ key, kind: "play", moves: true, text: words.name(cardOf(f, uid).id) });
      const at = aimsAt(f, uid);
      return at === "foe" ? targets(f, uid).map((w) => a(`play:${uid}@${w.uid}`)) : at === "place" ? ENDS.filter((e) => idle(f, uid, e) === null).map((e) => a(`play:${uid}@e${e}`)) : [a(`play:${uid}`)];
    });
    return [...plays, ...lifts, END];
  },
  read: (f, key) => door.legal(f).find((a) => a.key === key) ?? null,
  step(was, act) {
    const f = clone({ ...was, dice: structuredClone(was.dice) });
    const log: Shown[] = [];
    if (act.kind === "end") {
      f.gone.push(...f.hand.splice(0));
      turnOver(f, log);
      if (over(f) === null) begin(f);
      return { state: f, events: log.map((m) => ({ ...m, fight: see(m.fight) })), reveals: true };
    }
    const does = readKey(act.key)!;
    if ("end" in does) {
      f.tips--;
      if (f.stay.rock > 0) drawCards(f, f.stay.rock);
      levels(f, log);
      const by = does.to - f.h[does.end], o = other(does.end);
      if (by < 0) tips(f, does.end, -by, f.tied === o ? 0 : spare(f, o), log);
      else tips(f, o, f.tied === o ? 0 : Math.min(f.h[o] - 1, downBy(f)), by, log);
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
  health: (f) => ({ you: health(f), youMax: f.healthMax, ...(f.lift === null ? { foes: people(f).reduce((n, w) => n + w.want, 0), foesMax: people(f).reduce((n, w) => n + w.max, 0) } : { foes: TRIPS.length - f.lift.gone, foesMax: TRIPS.length }) }),
  value(f) {
    if (f.down !== null) return -1000;
    let v = 5 * health(f);
    // What the next turn opens with: strength that is not needed to carry them is what a throw is made of, and what keys are paid with.
    const next = clone(f);
    next.turn++;
    fresh(next);
    for (const e of ENDS) v += 0.8 * (heldBy(next, e) - loadOf(next)[e]);
    const away = (_: Body): boolean => false;
    if (f.lift !== null) v += fills(f);
    else {
      for (const w of f.who) v -= isThing(w) ? 0.5 : 5 + w.want * 0.32 + (away(w) ? 5.5 : 0);
    }
    if (f.lid.includes("cake")) v += CAKE;
    for (const e of ENDS) v += (f.prop[e] > 0 ? 3 : 0) - 1.5 * f.owe[e];
    return v + (Object.keys(EACH) as Stay[]).reduce((n, what) => n + EACH[what] * f.stay[what], 0);
  },
  guess: (f, seed) => ({ ...clone(f), dice: newDice(seed), draw: some(loose(seed), f.draw, Infinity) }),
  see,
  result: (f) => ({ health: health(f), turns: f.turn, own: { lid: f.lid } }),
};
