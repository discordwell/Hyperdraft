// The fight, behind the run's door (packages/run/src/fight-door.ts): two people hold a piano (beam.ts), a hand of cards, and whoever wants it
// put down shows what he will do when the turn ends. What an end of a turn does is worked out in one place, `turnOver`, and everything the
// board shows beforehand comes from it. The run never looks in here.

import { type CardInDeck, type Dice, type FightAct, type FightDoor, die, loose, newDice, some } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import { type Body, ENDS, type End, type Fight, type Log, START, type Shown, TOP, add, clone, go, health, isThing, leave, onIt, over, people, plan, put, slide, slope, tell, tip, turnOver } from "./beam.ts";
import { CARDS, type Piano } from "./cards.ts";
import { KINDS } from "./foes.ts";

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

/** What a player may see of it. */
const see = (f: Fight): Fight => ({ ...f, dice: newDice(0), draw: [...f.draw].sort() });

function drawCards(f: Fight, n: number): void {
  for (let i = 0; i < n && f.hand.length < 9; i++) {
    if (f.draw.length === 0) f.draw = some(die(f.dice as Dice, "draw"), f.gone.splice(0), Infinity);
    f.hand.push(...f.draw.splice(-1));
  }
}

function begin(f: Fight): void {
  f.turn++;
  f.arms = [f.rules["his"]!, f.rules["hers"]!];
  f.hold = [0, 0];
  f.shut = [false, false];
  for (const w of f.who) w.loose = false;
  drawCards(f, f.rules["cards"]!);
  plan(f);
}

const aimsAt = (f: Fight, uid: string): boolean => words.aims(faceOf(f, uid).does) !== null;
/** Whom a card can be played at: a startled one stands on the piano, a word reaches everybody. */
const targets = (f: Fight, uid: string): Body[] => people(f).filter((w) => w.place >= 0 || faceOf(f, uid).does.every((u) => u.v !== "startle"));

function play(f: Fight, uid: string, aim: Body | undefined, log: Log): void {
  const { id, level } = cardOf(f, uid);
  const cost = costOf(id, level)!;
  for (const e of ENDS) f.arms[e] -= cost[e];
  f.hand.splice(f.hand.indexOf(uid), 1);
  if (CARDS[id]!.stays !== true) f.gone.push(uid);
  const tipped = (to: readonly [number, number]): void => {
    const rock = tip(f, to, log);
    if (rock === 0) return;
    f.arms[0] += rock;
    drawCards(f, rock);
  };
  const hands: Piano = {
    lift: (e, n) => tipped(e === 0 ? [f.h[0] + n, f.h[1]] : [f.h[0], f.h[1] + n]),
    swap: () => tipped([f.h[1], f.h[0]]),
    level: () => ((m) => tipped([m, m]))(Math.max(Math.min(Math.ceil((f.h[0] + f.h[1]) / 2), ...f.reach), f.floor[0] + 1, f.floor[1] + 1)),
    hold: (e, n) => void (f.hold[e] += n),
    arms: (e, n) => void (f.arms[e] += n),
    shove(e, n) {
      const [w] = onIt(f).sort((a, b) => (e === 0 ? a.place - b.place : b.place - a.place));
      if (w === undefined) return;
      const let_ = new Set<string>();
      go(f, w, e === 0 ? 1 : -1, n, let_, log);
      slide(f, log, let_);
      leave(f, log);
    },
    startle() {
      if (aim === undefined) return;
      aim.loose = true;
      slide(f, log);
      leave(f, log);
    },
    shut: (e) => void (f.shut[e] = true),
    crate(e, n) {
      for (let i = 0; i < n; i++) put(f, e, log);
      slide(f, log);
      leave(f, log);
    },
    tell: (n, who) => tell(f, who === "aim" ? (aim === undefined ? [] : [aim]) : who === "on" ? onIt(f) : people(f), n, log),
    slam: (n) => tell(f, onIt(f), n * onIt(f).filter(isThing).length, log),
    play: (n, level) => tell(f, onIt(f), slope(f) === 0 ? level : n, log, true),
    stay: (what, n) => void (f.stay[what] += n),
    draw: (n) => drawCards(f, n),
  };
  words.run(hands as Parameters<typeof words.run>[0], faceOf(f, uid).does);
}

/** An act's key read back: an end to a height, or a card and whom it is played at. */
export const readKey = (key: string): { readonly end: End; readonly to: number } | { readonly uid: string; readonly aim: string | null } | null => {
  const [, e, to] = /^lift:([01])=(\d+)$/.exec(key) ?? [];
  if (e !== undefined) return { end: Number(e) as End, to: Number(to) };
  const [, uid, aim] = /^play:([^@]+)(?:@(\w+))?$/.exec(key) ?? [];
  return uid === undefined ? null : { uid, aim: aim ?? null };
};

export const door: FightDoor<Fight> = {
  start({ seed, foes, deck, health: left, healthMax, rules, own }) {
    const dice = newDice(seed);
    // What strength is left they share, he the odd one.
    const reach: [number, number] = [Math.min(TOP, Math.ceil(left / 2)), Math.min(TOP, Math.floor(left / 2))];
    const f: Fight = {
      dice, rules, cards: deck, healthMax, turn: 0, h: [Math.min(START, reach[0]), Math.min(START, reach[1])], reach, floor: [0, 0], arms: [0, 0], hold: [0, 0], shut: [false, false],
      lean: 0, stay: { far: rules["far"]!, rock: 0, straps: rules["straps"]!, round: 0, tune: 0 }, played: 0, who: [], next: 1, down: null,
      draw: some(die(dice, "draw"), deck.map((c) => c.uid), Infinity), hand: [], gone: [],
    };
    const first = die(dice, "sides")() < 0.5 ? 1 : 0;
    foes.forEach((id, i) => add(f, id, id === "lift" ? 1 : (((first + i) % 2) as End), Math.round(KINDS[id]!.want * rules.foeHits)));
    // After noon everybody is home: one more of them on every floor.
    if ((own as { readonly late?: boolean } | undefined)?.late === true) add(f, some(die(dice, "late"), ["boy", "aunt", "sitter"], 1)[0]!, first === 0 ? 1 : 0, Math.round(16 * rules.foeHits));
    // They come round the turn, and one of them sits on it already: there is something to do in the first turn.
    const sits = people(f).find((w) => !["put", "tug", "lift"].includes(KINDS[w.id]!.way));
    if (sits !== undefined) sits.place = sits.side === 0 ? 2 : 6;
    begin(f);
    return f;
  },
  legal(f) {
    const lifts = ENDS.flatMap((e) => {
      const acts: FightAct[] = [];
      for (let to = f.floor[e] + 1; to <= Math.min(f.reach[e], f.h[e] + f.arms[e]); to++)
        if (to !== f.h[e]) acts.push({ key: `lift:${e}=${to}`, kind: "lift", moves: true, text: `${e === 0 ? "His" : "Her"} end to ${to}` });
      return acts;
    });
    const plays = f.hand.flatMap((uid): FightAct[] => {
      const { id, level } = cardOf(f, uid);
      const cost = costOf(id, level);
      if (cost === null || ENDS.some((e) => cost[e] > f.arms[e])) return [];
      const a = (key: string): FightAct => ({ key, kind: "play", moves: true, text: words.name(id) });
      return aimsAt(f, uid) ? targets(f, uid).map((w) => a(`play:${uid}@${w.uid}`)) : [a(`play:${uid}`)];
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
      f.arms[does.end] -= Math.max(0, does.to - f.h[does.end]);
      const rock = tip(f, does.end === 0 ? [does.to, f.h[1]] : [f.h[0], does.to], log);
      f.arms[0] += rock;
      drawCards(f, rock);
    } else play(f, does.uid, f.who.find((w) => w.uid === does.aim), log);
    if (log.length === 0) log.push({ fight: clone(f), ev: { t: "stay" }, ms: 160 });
    return { state: f, events: log.map((m) => ({ ...m, fight: see(m.fight) })), reveals: f.hand.length >= was.hand.length && "uid" in does };
  },
  forecast(f) {
    const then = clone(f);
    turnOver(then, null);
    return then;
  },
  over,
  health: (f) => ({ you: health(f), youMax: f.healthMax, foes: people(f).reduce((n, w) => n + w.want, 0), foesMax: people(f).reduce((n, w) => n + w.max, 0) }),
  value(f) {
    if (f.down !== null) return -1000;
    // Where the ends would hang a turn later if nobody lifted a finger is how near the floor they really are.
    const later = clone(f);
    later.arms = [f.rules["his"]!, f.rules["hers"]!];
    later.hold = [0, 0];
    for (const w of later.who) if (w.plan === null || w.place >= 0) w.plan = null;
    turnOver(later, null);
    const lies = (g: Fight): number => Math.min(g.h[0] - g.floor[0], g.h[1] - g.floor[1]);
    let v = 5 * health(f) + 1.6 * lies(f) + 0.8 * (f.h[0] + f.h[1]) + (later.down !== null ? -14 : 3 * lies(later) + 2 * health(later));
    v -= 2.5 * Math.abs(slope(f)) + 5 * (f.floor[0] + f.floor[1]);
    // Whoever hangs from the low end or stands under it is out of reach: nothing slides him anywhere.
    const low = slope(f) > 0 ? 0 : 1;
    for (const w of f.who) v -= isThing(w) ? 0.4 : 4 + w.want * 0.7 + (w.place < 0 && w.side === low && Math.abs(slope(f)) >= KINDS[w.id]!.grip ? 5 : 0);
    return v + 6 * (f.stay.far / 2 + f.stay.rock + f.stay.straps + f.stay.round + f.stay.tune / 2);
  },
  guess: (f, seed) => ({ ...clone(f), dice: newDice(seed), draw: some(loose(seed), f.draw, Infinity) }),
  see,
  result: (f) => ({ health: health(f), turns: f.turn }),
};
