// The door to a fight of PUT IT DOWN (../fight-door.ts). The fight has rules of its own (games/put-it-down/fight), which lie with the
// game on its lead's branch: so nothing of it is imported here, and what this door takes of it is named below. A position is the game's
// own `Fight`, and a key is the one its page and its logs have, without the run's `f:` before it.
//
// What the page hides: the order of the pile and of every shuffle; which of his two moves a boy has next, while his sign shows neither;
// of those behind the doors all but the names, save for the first; who comes up with the lift, who gets out of it, and who gets out of
// the cage after the next one. The last three are in no state: the game has them written down, the same for every fight (foes.ts `TRIPS`,
// `CAGE.then`). So a dealt position carries its seed (`deal`), and while a key is played on it others stand in their place (`among`).

import type { Doorway, Opened } from "../doors.ts";
import type { FightDoor, Key, Over, Seen } from "../fight-door.ts";

export const GAMES = ["put-it-down"] as const;

// ---------------------------------------------------------------------------
// What is taken of the game.

type End = 0 | 1;
type Two = readonly [number, number];
type Plan = { readonly do: string; readonly end?: End };
export type Body = { readonly uid: string; readonly id: string; readonly place: number; readonly side: End; readonly weight: number; readonly want: number; readonly max: number; readonly plan: Plan | null; readonly n: number };
type Waits = { readonly id: string; readonly want: number; readonly side: End };
type Card = { readonly uid: string; readonly id: string; readonly level: number };
/** What a dealt position is dealt by. `was`: who was there as it was dealt; the others have come since. `next`: whom the cage's sign named then, the how manieth he is. */
type Deal = { readonly n: number; readonly was: readonly string[]; readonly doors: boolean; readonly next: { readonly at: number; readonly id: string } | null };
/** The game's `Fight`, as far as this door looks into it. `deal`: this is no true position. */
export type Fight = {
  readonly dice: { readonly seed: number; readonly rolled: Readonly<Record<string, number>> };
  readonly rules: Readonly<Record<string, number>>; readonly cards: readonly Card[]; readonly healthMax: number;
  readonly turn: number; readonly tips: number; readonly breath: Two; readonly h: Two; readonly reach: Two; readonly arms: Two; readonly stay: Readonly<Record<string, number>>; readonly times: Readonly<Record<string, number>>;
  readonly who: readonly Body[]; readonly waits: readonly Waits[]; readonly lid: readonly string[];
  readonly lift: { readonly gone: number; readonly here: boolean; readonly since: number } | null; readonly cage?: { readonly lit: number; readonly n: number; readonly out: number };
  readonly draw: readonly string[]; readonly hand: readonly string[]; readonly gone: readonly string[];
  readonly deal?: Deal;
};
type Act = { readonly key: string; readonly kind: "play" | "lift" | "end"; readonly moves: boolean; readonly text: string };
type Trip = { readonly lets: Readonly<Record<"hard" | "regular", readonly string[]>>; readonly then: readonly string[] };
type Named = { readonly name: string; readonly want: number; readonly weight: number; readonly way: string; readonly thing?: true };
export type Rules = {
  /** fight/door.ts */
  readonly door: {
    legal(f: Fight): readonly Act[]; step(f: Fight, act: Act): { readonly state: Fight; readonly reveals: boolean }; over(f: Fight): Over; value(f: Fight): number; forecast(f: Fight): Fight;
    health(f: Fight): { readonly you: number; readonly youMax: number; readonly foes: number; readonly foesMax: number }; result(f: Fight): { readonly health: number };
  };
  /** fight/foes.ts. The two lists of names are not frozen, and are put back as they were. */
  readonly foes: { readonly KINDS: Readonly<Record<string, Named>>; readonly TRIPS: Trip[]; readonly CAGE: { then: readonly string[]; readonly squares: number }; readonly TAKES: Readonly<Record<"hard" | "regular", number>> };
  /** fight/beam.ts, means.ts, counts.ts, behind.ts */
  readonly page: { milder(f: Fight): "hard" | "regular"; willOf(f: Fight, uid: string): string; countedIn(f: Fight): readonly { readonly title: string; readonly line: string }[]; heldIn(f: Fight): readonly { readonly title: string; readonly line: string }[]; saysOf(f: Fight): { readonly title: string; readonly line: string } };
  /** players/fights.ts: the whole turns worth most, the best first. */
  turns(f: Fight, wide: number, long: number): readonly { readonly keys: readonly { readonly key: Key }[]; readonly worth: number }[];
  cardName(c: Card): string;
};

// ---------------------------------------------------------------------------
// Luck: always asked for by what it is for, so that two lines played from one deal have the same.

/** 32 bits by three numbers. */
function bits(a: number, b: number, c: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13) ^ b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16) ^ c, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return (h ^ (h >>> 13)) >>> 0;
}
/** A card's or a person's id as a number. */
const numbered = (uid: string): number => { let h = 0x811c9dc5; for (let i = 0; i < uid.length; i++) h = Math.imul(h ^ uid.charCodeAt(i), 0x01000193); return h >>> 0; };
/** What a roll is for. */
const FOR = { pile: 1000, dice: 2000, boy: 3000, side: 4000, trip: 5000, gets: 6000, cage: 7000, noon: 8000 } as const;
/** Cards in an order that hangs on the deal and on each card's own number: whatever lay where before, the same cards come out alike. */
const shuffled = (uids: readonly string[], deal: number, turn: number): string[] => {
  const at = new Map(uids.map((uid) => [uid, bits(deal, FOR.pile + turn, numbered(uid))]));
  return [...uids].sort((a, b) => at.get(a)! - at.get(b)! || (a < b ? -1 : 1));
};

/** The kinds of people there are. */
const peopleIn = (KINDS: Rules["foes"]["KINDS"]): string[] => Object.keys(KINDS).filter((id) => KINDS[id]!.thing !== true && KINDS[id]!.way !== "lift").sort();
/** Who is the one more of them in a fight after noon. That there is one the page tells, and not that only some kinds of them come. */
export const comesAtNoon = ({ foes: { KINDS } }: Rules, met: ReadonlySet<string> | null, n: number): string => ((of) => of[bits(n, FOR.noon, 0) % of.length]!)(peopleIn(KINDS).filter((id) => met === null || met.has(id)));

// ---------------------------------------------------------------------------
// The door.

/** How a turn is thought out: so many ways at once in one's head, and so many keys. `rest`: the same for what is left of it once a throw is got ready (`readied`); null: none is. */
type Few = { readonly wide: number; readonly long: number };
export type Wide = Few & { readonly rest: Few | null };
/** The quick player. On 139 fights of 30 runs on Hard he won 122, and 115 with twice as many ways and no throw got ready, in as much time (2026-12-25). */
export const QUICK: Wide = { wide: 6, long: 6, rest: { wide: 4, long: 5 } };
/** For the turns a look begins with, and for the rest of one of which two keys are given. */
const BEST: Wide = { ...QUICK, wide: 12, long: 7 };
const REST: Wide = { wide: 4, long: 5, rest: null };
/** So many ways to get a throw ready are begun with in a look: with one, five turns of model players were not come upon that were better by the tool's own reckoning (2026-12-25). */
const READY = 4;
/** `v`: what the best throw from there comes to. */
type Readied = { readonly keys: readonly Key[]; readonly s: Fight; readonly v: number };
/** As one number each is 5 points of the game's own reckoning (fight/door.ts `value`). */
const RUNG = 5;
/** A fight that is won is above every other position, and one that is lost under them all. */
const WON = 1000;

/** `among`: does this while those come with the lift, or out of the cage, who come in this dealt position. For whoever plays the game's own step on one. */
export type PidDoor = FightDoor<Fight> & { among<T>(f: Fight, think: () => T): T };
/**
 * `met`: the kinds of people somebody at the page has heard of, by ids; null for all of them. Who comes up with the lift is dealt from those and from who is there.
 */
export function pidDoor({ door, foes: { KINDS, TRIPS, CAGE, TAKES }, page, turns, cardName }: Rules, met: ReadonlySet<string> | null = null, quick: Wide = QUICK): PidDoor {
  const all = peopleIn(KINDS);
  const people = (f: Fight): Body[] => f.who.filter((w) => KINDS[w.id]!.thing !== true);
  const known = (f: Fight): readonly string[] => (met === null ? all : all.filter((id) => met.has(id) || f.who.some((w) => w.id === id) || f.waits.some((w) => w.id === id)));
  /** Who gets out as the `at`th. */
  const some = (f: Fight, what: number, at: number): string => ((of) => of[bits(f.deal!.n, what, at) % of.length]!)(known(f));

  /** Who comes up with the lift on that trip: nobody knows but that they are more than it takes. */
  function comers(f: Fight, trip: number): string[] {
    const of = known(f), at = (id: string): number => bits(f.deal!.n, FOR.trip + trip, numbered(id)), row = [...of].sort((a, b) => at(a) - at(b)), came: string[] = [];
    for (let weight = 0; weight <= TAKES[page.milder(f)]; weight += KINDS[came.at(-1)!]!.weight) came.push(row[came.length % row.length]!);
    return came;
  }
  const nextOut = (f: Fight, at: number): string => (f.deal === undefined ? CAGE.then[at % CAGE.then.length]! : f.deal.next?.at === at ? f.deal.next.id : some(f, FOR.cage, at));
  /** `think` with those in the lift or the cage who are in it in this deal. */
  function among<T>(f: Fight, think: () => T): T {
    if (f.deal === undefined || (f.lift === null && f.cage === undefined)) return think();
    const trips = [...TRIPS], { then } = CAGE;
    try {
      if (f.lift !== null) trips.forEach((_, i) => { const lets = comers(f, i); TRIPS[i] = { lets: { hard: lets, regular: lets }, then: [some(f, FOR.gets + i, f.turn)] }; });
      if (f.cage !== undefined) { const { out } = f.cage, n = then.length, row = [...then]; for (let i = out; i < out + n; i++) row[i % n] = nextOut(f, i); CAGE.then = row; }
      return think();
    } finally {
      trips.forEach((trip, i) => (TRIPS[i] = trip));
      CAGE.then = then;
    }
  }

  /** Once somebody who goes home takes others along, the page tells of all behind the doors what they want. */
  const told = (f: Fight): boolean => f.stay["third"]! + f.stay["half"]! > 0;
  function behind(f: Fight, n: number): readonly Waits[] {
    const [first, ...rest] = f.waits;
    if (first === undefined || told(f)) return f.waits;
    const heard = known(f), each = heard.includes(first.id) ? first.want / KINDS[first.id]!.want : null;
    // They want it by the floor, as many times what is written on their kind as the first one does.
    return [first, ...rest.map(({ id }, i): Waits => ({ id, want: each === null || !heard.includes(id) ? first.want : Math.round(KINDS[id]!.want * each), side: (bits(n, FOR.side, f.waits.length - i) & 1) as End }))];
  }
  /** He runs in one turn and jumps in the next, and counts them where nobody sees it. */
  const counts = (w: Body, n: number): number => (KINDS[w.id]!.way !== "jump" ? 0 : w.plan?.do === "run" ? 1 : w.plan?.do === "jump" ? 2 : 2 + (bits(n, FOR.boy, numbered(w.uid)) & 1));

  function might(s: Fight, at: number): Fight {
    const n = at >>> 0, { deal } = s;
    return {
      ...s, dice: { seed: bits(n, FOR.dice, s.turn), rolled: {} }, draw: shuffled(s.draw, n, s.turn), gone: [...s.gone].sort(), waits: behind(s, n), who: s.who.map((w) => ({ ...w, n: counts(w, n) })),
      deal: { n, was: deal?.was ?? s.who.map((w) => w.uid), doors: deal?.doors ?? s.waits.length > 0, next: s.cage === undefined ? null : { at: s.cage.out, id: nextOut(s, s.cage.out) } },
    };
  }

  const actOf = (key: Key): Act => ({ key, kind: key === "end" ? "end" : key.startsWith("lift:") ? "lift" : "play", moves: true, text: "" });
  /** The turn's end on a deal: where the pile will not do for the next hand, what is spent lies under it already, by the deal and not by the way it was spent. */
  const laid = (s: Fight): Fight => (s.draw.length >= s.rules["cards"]! ? s : { ...s, hand: [], gone: [], draw: [...shuffled([...s.gone, ...s.hand], s.deal!.n, s.turn + 1), ...s.draw] });
  function step(s: Fight, key: Key): { readonly state: Fight; readonly reveals: boolean } {
    if (s.deal === undefined) {
      if (!door.legal(s).some((a) => a.key === key)) throw new Error(`cannot ${key}`);
      return door.step(s, actOf(key));
    }
    return among(s, () => door.step(key === "end" ? laid(s) : { ...s, gone: [...s.gone].sort() }, actOf(key)));
  }
  /** These up to the first that shows something new, and else with the turn's end behind them. */
  function upToNews(s: Fight, keys: readonly Key[]): Key[] {
    let at = s;
    for (const [i, key] of keys.entries()) {
      const { state, reveals } = step(at, key);
      if (reveals || door.over(state) !== null) return keys.slice(0, i + 1);
      at = state;
    }
    return [...keys, "end"];
  }
  const thought = (s: Fight, { wide, long }: Few): ReturnType<Rules["turns"]> => among(s, () => turns(s, wide, long));
  const ended = (s: Fight): Fight => (door.over(s) === null ? door.forecast(s) : s);

  /**
   * The keys that make the next throw better, one after the other, each time the `wide` ways that make it best; all of them, the last ones last. A search that asks after every key what the turn would come to
   * drops them: a seat, a wax and a third key do nothing until somebody pulls (the turns of two model players it did not come upon, and thought better than all it had; 2026-12-25).
   */
  function readied(s: Fight, wide: number): Readied[] {
    const worth = (f: Fight): number => (door.over(f) === "won" ? WON + door.health(f).you : door.value(f)), pulls = (f: Fight): Act[] => door.legal(f).filter((a) => a.kind === "lift"), all: Readied[] = [];
    /** The best of a deep pull and a middling one at each end. */
    const comesTo = (f: Fight): number => Math.max(...[0, 1].flatMap((e) => { const its = pulls(f).filter((a) => a.key.startsWith(`lift:${e}`)); return its.length === 0 ? [] : [its.at(-1)!, its[its.length >> 1]!]; }).map((a) => worth(ended(door.step(f, a).state))), -Infinity);
    for (let at: readonly Readied[] = [{ keys: [], s, v: comesTo(s) }]; ; ) {
      const next: Readied[] = [], known = new Set<string>();
      for (const { keys, s: from, v: had } of at) for (const key of likely(from)) {
        const now = [...keys, key], id = [...now].sort().join();
        if (!key.startsWith("play:") || known.has(id)) continue;
        known.add(id);
        const { state, reveals } = door.step(from, actOf(key));
        if (reveals || door.over(state) !== null) continue;
        const v = comesTo(state);
        if (v > had) next.push({ keys: now, s: state, v });
      }
      if (next.length === 0) return all;
      at = next.sort((a, b) => b.v - a.v).slice(0, wide);
      all.push(...[...at].reverse());
    }
  }
  /** The turns he thinks best, the best first. */
  function thinks(s: Fight, how: Wide): { readonly keys: readonly Key[]; readonly worth: number }[] {
    const its = thought(s, how).map((line) => ({ keys: keysOf(line), worth: line.worth })), { rest } = how;
    // By the lift it goes by a sum of weights and not by how hard one throws: with it he won 70 of 117 such fights and without 68, in two thirds of the time (2026-12-25).
    if (rest === null || s.lift !== null) return its;
    const ready = among(s, () => readied(s, 1)).at(-1);
    if (ready === undefined) return its;
    return [...its, ...thought(ready.s, rest).map((line) => ({ keys: [...ready.keys, ...keysOf(line)], worth: line.worth }))].sort((a, b) => b.worth - a.worth);
  }
  const keysOf = (line: ReturnType<Rules["turns"]>[number]): Key[] => line.keys.map((a) => a.key);

  /** What has been drawn since `had` laid aside: what is done from there can be done whatever is drawn. */
  const unseen = (s: Fight, had: Fight): Fight => ({ ...s, hand: s.hand.filter((uid) => had.hand.includes(uid)), gone: [...s.gone, ...s.hand.filter((uid) => !had.hand.includes(uid))] });

  /** Of keys that are the same in all, one. */
  function likely(s: Fight): Key[] {
    const had = new Set<string>();
    return door.legal(s).map((a) => a.key).filter((key) => {
      const [, uid = "", at = ""] = /^play:([^@]+)(.*)$/.exec(key) ?? [], c = s.cards.find((x) => x.uid === uid), is = c === undefined ? key : `${c.id} ${c.level} ${s.times[uid] ?? 0}${at}`;
      return !had.has(is) && had.add(is) !== undefined;
    });
  }

  const nameOf = (id: string): string => KINDS[id]!.name;
  const counted = (f: Fight, uids: readonly string[]): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const name of uids.map((uid) => cardName(f.cards.find((c) => c.uid === uid)!)).sort()) out[name] = (out[name] ?? 0) + 1;
    return out;
  };
  /** All that anything can hang on, but for the order of what is spent. */
  function alike(s: Fight): string {
    const { cards: _c, rules: _r, dice, deal, gone, times, ...rest } = s;
    return JSON.stringify([rest, [...gone].sort(), Object.entries(times).sort(), deal === undefined ? dice : deal.n]);
  }
  function foes(s: Fight): { id: string; name: string; health: number }[] {
    if (door.over(s) !== null) return [];
    const doors = s.deal?.doors ?? s.waits.length > 0, was = s.deal?.was, since = (w: Body): boolean => was !== undefined && !was.includes(w.uid);
    return [
      ...people(s).filter((w) => !since(w)).map((w) => ({ id: w.uid, name: `${nameOf(w.id)} ${w.uid}`, health: w.want })),
      // On one deal it is this one who has come and on another that one, or nobody yet: one by one they would be told as gone home where they never came.
      ...(doors || s.lift !== null || s.cage !== undefined ? [{ id: "since", name: "whoever has come in since, together:", health: people(s).filter(since).reduce((n, w) => n + w.want, 0) }] : []),
      ...(doors ? [{ id: "doors", name: "still behind the doors:", health: s.waits.length }] : []),
      ...(s.lift === null ? [] : [{ id: "trips", name: "trips of the lift still to go:", health: TRIPS.length - s.lift.gone }]),
      ...(s.cage === undefined ? [] : [{ id: "squares", name: "squares of the lift's sign still dark:", health: CAGE.squares - s.cage.lit }]),
    ];
  }

  return {
    game: "put-it-down", might, alike, foes, among,
    legal: (s) => door.legal(s).map((a) => a.key),
    likely,
    // Every luck is dealt anew before anybody thinks: on a deal that a look plays he would else see the cards he draws.
    quick(s, n) { const g = might(s, n); return upToNews(g, thinks(g, quick)[0]!.keys); },
    turns(s, n, few) {
      const g = might(s, n), best: Key[][] = [], known = new Set<number>();
      // The same turn in another order is worth the same.
      const add = (begun: readonly Key[], from: Fight, its: ReturnType<typeof thinks>, most: number): void => {
        for (const line of its) {
          if (most === 0) return;
          if (known.has(line.worth)) continue;
          known.add(line.worth);
          best.push([...begun, ...upToNews(from, line.keys)]);
          most--;
        }
      };
      add([], g, thinks(g, BEST), Math.ceil(few / 3));
      for (const ready of among(g, () => readied(g, READY))) add(ready.keys, ready.s, thinks(ready.s, REST), 2);
      // A key that draws is a turn's beginning by itself, and a whole turn with what was in the hand before: the quick player goes by what he drew, and in a model player's turn
      // that came to 4 rungs less than to pay no heed to it, so that the look never came upon that turn (2026-12-25).
      const beyond = (begun: readonly Key[], now: Fight, had: Fight, how: Wide, most: number): void => {
        best.push([...begun]);
        if (door.over(now) === null) add(begun, unseen(now, had), thinks(unseen(now, had), how), most);
      };
      // And what he drops too soon: every two keys are begun with once.
      const cards = (f: Fight): Key[] => likely(f).filter((key) => key.startsWith("play:"));
      for (const a of cards(g)) {
        const one = step(g, a);
        if (one.reveals || door.over(one.state) !== null) { beyond([a], one.state, g, quick, 3); continue; }
        for (const b of cards(one.state)) {
          const two = step(one.state, b);
          if (two.reveals || door.over(two.state) !== null) beyond([a, b], two.state, one.state, REST, 1);
          else add([a, b], two.state, thinks(two.state, REST), 1);
        }
      }
      // He likes to pull once more than is good for the rungs: each is begun without its last keys too, down to the first throw.
      const all = new Map(best.map((line) => [line.join(), line] as const));
      for (const line of best) for (let n = line.length - 2; n > line.findIndex((key) => key.startsWith("lift:")) && n > 0 && line.at(-1) === "end"; n--) { const less = [...line.slice(0, n), "end"]; if (!all.has(less.join())) all.set(less.join(), less); }
      return [...all.values()];
    },
    worth: (s) => ((over) => (over === "won" ? WON + door.result(s).health : over === "lost" ? -WON : door.value(s) / RUNG))(door.over(s)),
    play: (s, key) => step(s, key).state,
    ends: (key) => key === "end",
    over: (s) => door.over(s),
    // What those behind the doors want is in the game's own sum, and the page does not tell it: as a deal has it. A ladder mends what the keys broke as the fight is won.
    health: (s) => ((its) => (door.over(s) === "won" ? { ...its, you: door.result(s).health } : its))(door.health(s.deal === undefined ? might(s, 0) : s)),
    last: (s) => s.lift !== null || s.cage !== undefined,
    leaves: (s) => (s.lid.includes("cake") ? "the cake, still on the lid" : ""),
    says: (s, key) => {
      const act = door.legal(s).find((a) => a.key === key);
      if (act === undefined) throw new Error(`cannot ${key}`);
      const at = /@(.+)$/.exec(key)?.[1];
      return at === undefined ? act.text : `${act.text} at ${at === "e0" ? "his end" : at === "e1" ? "her end" : at.split("+").map((uid) => `${nameOf(s.who.find((w) => w.uid === uid)!.id)} ${uid}`).join(" and ")}`;
    },
    seen(s): Seen {
      const { you, youMax } = door.health(s);
      return {
        turn: s.turn,
        you: { id: "you", name: "you", health: you, most: youMax, guard: 0 },
        foes: people(s).map((w) => ({ id: w.uid, name: `${nameOf(w.id)} ${w.uid}`, health: w.want, most: w.max, guard: 0, does: page.willOf(s, w.uid), hits: 0, moves: [] })),
        acts: { left: s.breath[0] + s.breath[1], of: 4 },
        hand: s.hand.map((uid) => cardName(s.cards.find((c) => c.uid === uid)!)),
        pile: counted(s, s.draw),
        spent: counted(s, s.gone),
        more: [
          `His end hangs at rung ${s.h[0]}, hers at ${s.h[1]}; whole rungs ${s.reach[0]} and ${s.reach[1]}; pulls left ${s.tips}`,
          ...s.who.map((w) => `${nameOf(w.id)} ${w.uid}: ${w.place < 0 ? `on the floor at ${w.side === 0 ? "his" : "her"} end` : `seat ${w.place + 1}`}, weighs ${w.weight}`),
          ...(s.waits.length === 0 ? [] : [`Behind the doors: ${s.waits[0]!.want}. ${page.saysOf(s).line}`, ...(told(s) ? s.waits.map((w) => `${nameOf(w.id)}: ${w.want}`) : [])]),
          ...[...page.countedIn(s), ...page.heldIn(s)].map((x) => `${x.title}: ${x.line}`),
          ...(s.lift === null ? [] : [`The lift ${s.lift.here ? "stands at her end" : "is away"}, ${TRIPS.length - s.lift.gone} trips to go`]),
          ...(s.cage === undefined ? [] : [`The cage: ${s.cage.lit} of ${CAGE.squares} squares lit; the next to get out: ${nameOf(nextOut(s, s.cage.out))}`]),
          ...s.lid.map((id) => `On the lid: ${id}`),
        ],
      };
    },
  };
}

// ---------------------------------------------------------------------------
// The game's own files, and the fights of a run for measures and tests (../doors.ts).

type Run = { readonly act: number; readonly path: readonly string[]; readonly health: number; readonly healthMax: number; readonly asks: readonly unknown[]; readonly place: { readonly at: string; readonly fight?: Fight } };
type Runs = { newRun(o: { readonly seed: number; readonly difficulty: string }): Run; ended(s: Run): string | null; step(s: Run, key: string): { readonly ok: boolean; readonly why?: string; readonly state: Run } };

const MOST = 20_000;
/** A run on Hard, played by the game's own quick player, who has all his rungs again after every fight and carries more than anybody can put on: so that every floor is seen. */
function* fightsOf(run: Runs, pilot: (s: Run) => string, seed: number): Iterable<Opened<Fight>> {
  let s = run.newRun({ seed, difficulty: "hard" }), was = false;
  for (let i = 0; i < MOST && run.ended(s) === null; i++) {
    const f = s.asks.length === 0 && s.place.at === "fight" ? s.place.fight! : null;
    if (f !== null && !was) {
      yield { act: s.act, s: f };
      s = { ...s, place: { ...s.place, fight: { ...f, rules: { ...f.rules, his: 99, hers: 99 }, arms: [99, 99] } } };
    }
    was = f !== null;
    const r = run.step(s, pilot(s));
    if (!r.ok) throw new Error(r.why);
    s = { ...r.state, health: r.state.healthMax };
  }
}

/** The game's own files. */
export async function openRules(): Promise<Rules> {
  const at = (file: string): Promise<any> => import(new URL(`../../../../games/put-it-down/${file}`, import.meta.url).href);
  const [{ door }, foes, beam, means, counts, behind, { turns }, { words }] = await Promise.all(["fight/door.ts", "fight/foes.ts", "fight/beam.ts", "fight/means.ts", "fight/counts.ts", "fight/behind.ts", "players/fights.ts", "content/words.ts"].map(at));
  return { door, foes, turns, page: { milder: beam.milder, willOf: means.willOf, countedIn: counts.countedIn, heldIn: counts.heldIn, saysOf: behind.saysOf }, cardName: (c) => `${words.name(c.id)}${"+".repeat(c.level)}` };
}
export async function openDoor(): Promise<Doorway<Fight>> {
  const at = (file: string): Promise<any> => import(new URL(`../../../../games/put-it-down/${file}`, import.meta.url).href);
  const [rules, { game }, { crew }] = await Promise.all([openRules(), at("content/index.ts"), at("players/run.ts")]);
  return { door: pidDoor(rules), fights: (seed) => fightsOf(game.rules, crew.looks(seed), seed) };
}
