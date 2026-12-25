// The door to a fight of PONDEROUS (../fight-door.ts): ships on the grid, and a match against a captain. The game is plain
// JavaScript with rules of its own (games/broadside/play). A position is the fight's own state (`run.fight`, plain JSON), and a
// key is the one its page and its logs have (`card:3.1:2`, `send:s7:c4,5`, `end`).
//
// In a match he orders first, in the open but for one swing that he may seal. `his` stands for those orders: it is the only
// key as a match begins, and after that the end of a turn has them in it.
//
// WHAT THE PAGE HIDES, and `might` deals again: the order of her draw pile and every reshuffle to come; his hand (not who came
// home, who is seen to lie in it), his piles, the swing he may have sealed, the side of hers he may have named; where a small foe
// comes that is not told yet (its turn and its kind the map tells); when a Minelayer has its next mine. And what they do after
// the moves they show: where a small foe goes, and all of his later orders.
// A dealt position has the deal's number on it (`guess`), and from there on its turns end by that number: the same in any two lines.

import type { Doorway, Opened } from "../doors.ts";
import type { Body, FightDoor, Key, Over, Seen } from "../fight-door.ts";

export const GAMES = ["broadside"] as const;

type Cell = readonly [number, number];
type Place = { x: number; y: number; face: number };
type Card = { readonly uid: string; readonly id: string; readonly home?: number; readonly part?: number };
type Helm = { readonly by: number; readonly in: number };
type Foe = Place & { readonly id: number; readonly kind: string; readonly hull?: number; aims: number; count: number; to: (Place & { count: number }) | null };
/** Who is still to come. With `from` nobody has been told where: so far ahead of her, so far to her starboard, that way about. */
type Late = Partial<Place> & { readonly t: number; readonly kind: string; readonly from?: readonly [number, number, number] };
type Ship = { readonly id: number; readonly card: string; readonly hull: number; back: unknown };
/** What each of the two great ships has for itself. */
type Side = Place & {
  readonly lights: number; readonly lightsMax: number; readonly crew: number; orders: number; helm: Helm | null;
  hand: Card[]; deck: string[]; pile: string[]; readonly ships: Ship[]; call: { readonly by: number; readonly right?: boolean } | null;
};
export type Fight = Side & {
  seed: number; readonly turn: number; readonly over: "won" | "lost" | "away" | null; waits?: number;
  readonly foes: Foe[]; late: Late[]; readonly him: Side | null; readonly mass: readonly number[] | null;
  readonly captain?: { readonly name: string; readonly temper: { readonly tells?: readonly string[] } };
  /** The number of the deal, on a position that `might` gave. */
  guess?: number;
};

// What is read of the game's modules. Everything here is the game's own and does what the page does.
type Legal = { readonly key: Key; readonly text: string; readonly undo?: string };
type Grid = Uint8Array;
type Rules = {
  legal(s: Fight): readonly Legal[];
  step(s: Fight, key: Key): { readonly state: Fight };
  see(s: Fight): Shown;
  losses(s: Fight, turns: number): readonly { readonly n: number; readonly sides: readonly { readonly side: string; readonly n: number; readonly by: readonly string[] }[] }[];
  readonly FOES_OF: Readonly<Record<string, readonly (readonly [number, string, number, number, number?])[]>>;
  readonly NAMES: Readonly<Record<string, string>>;
};
type Core = {
  clone(s: Fight): Fight;
  shuffle(s: Fight, ids: string[]): string[];
  end(s: Fight): Fight;
  grid(s: Fight): Grid;
  course(s: Fight): unknown;
  quick(s: Fight, by: number): boolean;
  swings(s: Side, by: number): boolean;
  canWheel(s: Fight, by: number): boolean;
  marksOf(s: Fight, card: string): readonly string[];
  costs(s: Fight, card: Card): number;
  cellsOf(f: Foe): readonly Cell[];
  sizeOf(f: Foe): number;
  readonly W: number;
  readonly H: number;
  readonly CARDS: Readonly<Record<string, { readonly order?: string }>>;
  readonly FOES: Readonly<Record<string, { readonly size: number; readonly every: number; readonly lays?: number; readonly great?: number; readonly wide: number }>>;
};
type Chairs = {
  act(s: Fight, key: Key): boolean;
  helms(s: Fight): readonly Key[];
};
type Match = {
  quick(M: Chairs, s: Fight, keep: number): Fight;
  strikes(M: Chairs, s: Fight): readonly { readonly keys: readonly Key[]; readonly n: number }[];
};
type Duel = { them<T>(s: Fight, fn: (s: Fight) => T): T };
type Words = {
  readonly BAYS: readonly string[];
  readonly WORDS: { readonly kinds: Readonly<Record<string, { readonly name: string; readonly text: string }>>; readonly cards: Readonly<Record<string, { readonly name: string; readonly text: string }>> };
};
/** What the page draws, as far as `seen` tells it. */
type Great = {
  readonly at: Cell; readonly face: number; readonly hull: number; readonly hullMax: number; readonly speed: number;
  readonly armor: Readonly<Record<string, { readonly armor: number; readonly reached: number }>>;
  readonly orders: readonly { readonly text: string; readonly in: number }[];
  readonly bays: readonly { readonly bay: number; readonly id?: string | null; readonly what?: string }[];
};
type Shown = {
  readonly turn: number; readonly crew: readonly [number, number]; readonly left: number | null; readonly me: Great;
  readonly him: (Great & { readonly name: string; readonly cards: number; readonly deck: readonly string[]; readonly sealed: boolean }) | null;
  readonly foes: readonly { readonly id: string; readonly kind: string; readonly at: Cell; readonly size: number; readonly aims: boolean; readonly fires: number; readonly held: number }[];
  readonly comes: readonly { readonly kind: string; readonly in: number; readonly size: number }[];
  readonly ships: readonly { readonly id: string; readonly card: string; readonly mine?: boolean; readonly hull: number; readonly does?: string; readonly fuel?: number | null }[];
  readonly falls: readonly { readonly kind: string; readonly in: number; readonly n: number }[];
};

/** A number of 32 bits out of these, the same for the same ones (murmur's finish over the parts). */
function mixed(...of: readonly number[]): number {
  let h = 0x811c9dc5;
  for (const p of of) {
    h = Math.imul(h ^ (p >>> 0), 0x01000193);
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
/** Dice for one purpose of one turn of one deal. */
type Dice = { of(n: number): number; one<T>(list: readonly T[]): T };
function dice(...by: readonly number[]): Dice {
  let i = 0;
  const of = (n: number): number => mixed(...by, i++) % n;
  return { of, one: (list) => list[of(list.length)]! };
}
const FOR = { deal: 1, end: 2, foes: 3, his: 4 } as const;

const PLAY = new URL("../../../../games/broadside/play/", import.meta.url);

export type Ponderous = { readonly door: FightDoor<Fight>; readonly rules: Rules };

/** The door, over the game that lies there: another build of it has the same door. */
export async function ponderous(lies: URL = PLAY): Promise<Ponderous> {
  const at = async <T>(file: string): Promise<T> => (await import(new URL(`grid/${file}`, lies).href)) as T;
  const rules = await at<Rules>("shadow/rules.mjs");
  const C = await at<Core>("shadow/core.mjs");
  const { them } = await at<Duel>("shadow/duel.mjs");
  const { onward } = await at<{ onward(s: Fight): void }>("shadow/ships.mjs");
  const { moves } = await at<{ moves(s: Fight, f: Foe, g: Grid, to: unknown, me: number): void }>("shadow/foes.mjs");
  const { M } = await at<{ M: Chairs }>("players/chairs.mjs");
  const { quick, strikes } = await at<Match>("players/match.mjs");
  const { WORDS, BAYS } = await at<Words>("shadow/words.mjs");

  /** Every place where a foe of this kind comes up in some fight of the game, on either side of her. */
  const places = new Map<string, (readonly [number, number, number])[]>();
  for (const foes of Object.values(rules.FOES_OF)) {
    for (const [t, kind, ahead, off, face = 2] of foes) if (t > 0) places.set(kind, [...(places.get(kind) ?? []), [ahead, off, face], [ahead, 1 - off - C.FOES[kind]!.wide, face % 2 ? 4 - face : face]]);
  }

  // -------------------------------------------------------------------------
  // The deal.

  function might(from: Fight, n: number): Fight {
    const s = C.clone(from);
    if (s.over !== null) return s;
    s.guess = mixed(n);
    const die = dice(s.guess, s.turn, FOR.deal);
    s.seed = mixed(s.guess, s.turn, FOR.deal, 0xd1ce);
    s.deck = C.shuffle(s, s.deck.sort());
    s.pile.sort();
    comeAnew(s, die);
    for (const f of s.foes) {
      const K = C.FOES[f.kind]!;
      if (!K.lays || f.aims || f.to === null) continue;
      // Not to be seen whether it has a mine and found no place for it, or has none yet.
      f.count = die.of(K.every);
      f.to = { ...f.to, count: f.count === 1 ? 1 : (f.count + 1) % K.every };
    }
    if (s.him !== null) hide(s, s.him, die);
    return s;
  }

  function comeAnew(s: Fight, die: Dice): void {
    if (!s.late.some((q) => q.from)) return;
    const untold = s.late.filter((q) => q.from).sort((a, b) => a.t - b.t || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));
    s.late = [...s.late.filter((q) => !q.from), ...untold.map(({ t, kind }) => ({ t, kind, from: die.one(places.get(kind)!) }))];
  }

  /** So often he has sealed a swing, of the turns in which he may: once in so many. The captains of 296 fights did in one of five. */
  const SEALS = 4;
  /** What the page does not show of him. */
  function hide(s: Fight, h: Side, die: Dice): void {
    const seen = h.hand.filter((c) => c.home || c.part || c.uid.includes(".h"));
    const held = h.hand.length - seen.length;
    const spent = h.pile.length;
    const cards = C.shuffle(s, [...h.deck, ...h.pile, ...h.hand.filter((c) => !seen.includes(c)).map((c) => c.id)].sort());
    h.hand = [...cards.splice(0, held).map((id, i) => ({ uid: `${s.turn}.${i}`, id })), ...seen];
    h.pile = cards.splice(0, spent).sort();
    h.deck = cards;
    if (h.call !== null && h.call.right === undefined) h.call = { ...h.call, by: die.of(2) ? 1 : -1 };
    if (s.waits) return;
    if (h.helm !== null && h.helm.in >= 2) {
      h.helm = null;
      h.orders++;
    }
    const ways = them(s, (his) => [-1, 1].filter((by) => C.canWheel(his, by) && !C.quick(his, by)));
    if (ways.length > 0 && die.of(SEALS) === 0) them(s, (his) => M.act(his, `wheel:${die.one(ways)}`));
  }

  // -------------------------------------------------------------------------
  // The turns of a dealt position.

  /** The end of a turn by the rules, with the deal's own dice for the piles, and then what they do next: any of what they can. */
  function endDealt(s: Fight, guess: number): void {
    s.seed = mixed(guess, s.turn, FOR.end);
    s.pile.sort();
    s.him?.pile.sort();
    C.end(s);
    if (s.over !== null) return;
    stray(s, dice(guess, s.turn, FOR.foes));
    if (s.waits) orders(s, dice(guess, s.turn, FOR.his));
  }

  /**
   * Where each small foe goes after this turn. The rules have one best place for it. Here that one is taken now and then, and it
   * goes to the best of those that are left: a place its box names just as well, for that is how it looks for one.
   */
  function stray(s: Fight, die: Dice): void {
    for (const f of s.foes) {
      const how = die.of(4);
      const { to } = f;
      if (how < 2 || to === null || C.FOES[f.kind]!.great || (to.x === f.x && to.y === f.y)) continue;
      const g = C.grid({ ...s, foes: s.foes.map((q) => (q === f || q.to === null ? q : { ...q, ...q.to })) });
      for (const [x, y] of C.cellsOf({ ...f, ...to })) g[y * C.W + x] ||= 5;
      const other = { ...f };
      moves(s, other, g, C.course(s), 10 + s.foes.indexOf(f));
      f.to = { ...to, x: other.x, y: other.y, face: other.face };
    }
  }

  /** His orders of one turn, as rules.mjs lets him give them, by the quick hand with which the game's own captains think of the turns to come; dice for all that it never does. */
  function orders(s: Fight, die: Dice): void {
    them(s, (his) => {
      onward(his);
      hand(his, die);
    });
    s.waits = 0;
    for (const p of s.him!.ships) p.back = null;
    onward(s);
  }
  function hand(his: Fight, die: Dice): void {
    const card = die.of(4) === 0 ? his.hand.filter((c) => C.CARDS[c.id]!.order !== undefined && his.orders >= C.costs(his, c)) : [];
    if (card.length > 0) {
      const c = die.one(card), marks = C.marksOf(his, c.id);
      if (marks.length > 0) M.act(his, `card:${c.uid}:${die.one(marks)}`);
    }
    const helm = die.of(SEALS) === 0 ? M.helms(his).filter((k) => k !== "") : [];
    if (helm.length > 0) M.act(his, die.one(helm));
    if (die.of(3) === 0) for (const k of strikes(M, his)[1]?.keys ?? []) M.act(his, k);
    quick(M, his, 0);
  }

  // -------------------------------------------------------------------------
  // What a player asks.

  const legal = (s: Fight): readonly Key[] => (s.over !== null ? [] : rules.legal(s).map((l) => l.key));

  function play(from: Fight, key: Key): Fight {
    if (from.over !== null) throw new Error(`cannot ${key}: the fight is over`);
    const { guess } = from;
    if (key === "his") {
      if (guess === undefined) return rules.step(from, key).state;
      if (!from.waits) throw new Error(`cannot ${key}`);
      const s = C.clone(from);
      orders(s, dice(guess, s.turn, FOR.his));
      return s;
    }
    if (from.waits) throw new Error(`cannot ${key}: he has yet to give his orders`);
    const s = C.clone(from);
    if (key !== "end") {
      if (!M.act(s, key)) throw new Error(`cannot ${key}`);
      return s;
    }
    if (guess !== undefined) {
      endDealt(s, guess);
      return s;
    }
    C.end(s);
    return s.waits && s.over === null ? rules.step(s, "his").state : s;
  }

  const over = (s: Fight): Over => (s.over === "away" ? "won" : s.over);
  const strength = (f: Foe): number => f.hull ?? C.sizeOf(f);
  const count = (ids: readonly string[]): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const id of [...ids].sort()) out[rules.NAMES[id] ?? id] = (out[rules.NAMES[id] ?? id] ?? 0) + 1;
    return out;
  };

  /** What nobody at the page knows, taken out: what is left is the same for two positions that look alike. */
  function shown(s: Fight): unknown {
    const { seed: _, him, late, foes, deck, pile, ...rest } = s;
    const kept = him === null ? null : (({ hand, deck: d, pile: p, helm, orders: left, call, ...h }) => ({
      ...h, helm: helm !== null && helm.in >= 2 ? null : helm, orders: helm !== null && helm.in >= 2 ? left + 1 : left, called: call !== null,
      home: hand.filter((c) => c.home || c.part || c.uid.includes(".h")), held: hand.length, spent: p.length, cards: [...d, ...p, ...hand.map((c) => c.id)].sort(),
    }))(him);
    return {
      ...rest, him: kept, deck: [...deck].sort(), pile: [...pile].sort(),
      late: late.map((q) => (q.from ? { t: q.t, kind: q.kind } : q)).sort((a, b) => a.t - b.t || (a.kind < b.kind ? -1 : 1)),
      foes: foes.map((f) => (C.FOES[f.kind]!.lays && !f.aims ? { ...f, count: 0, to: f.to && { ...f.to, count: 0 } } : f)),
    };
  }
  const alike = (s: Fight): string => {
    if (s.over !== null) return `${s.over}|${s.lights}`;
    if (s.guess === undefined) return JSON.stringify(shown(s));
    const { seed: _, ...rest } = s;
    return JSON.stringify({ ...rest, pile: [...s.pile].sort(), ...(s.him && { him: { ...s.him, pile: [...s.him.pile].sort() } }) });
  };

  const says = (s: Fight, key: Key): string => {
    const l = rules.legal(s).find((q) => q.key === key);
    if (l === undefined) throw new Error(`cannot ${key}`);
    return l.undo ?? l.text;
  };

  // -------------------------------------------------------------------------
  // The page in words.

  const nameOf = (kind: string): string => WORDS.kinds[kind]?.name ?? WORDS.cards[kind]?.name ?? kind;
  function seen(s: Fight): Seen {
    const v = rules.see(s), him = v.him;
    const falls = s.over !== null || s.waits ? [] : (rules.losses(s, 1)[0]?.sides ?? []);
    const of = (kind: string): number => falls.filter((q) => q.by.includes(kind)).reduce((n, q) => n + q.n, 0);
    const turns = (n: number): string => (n === 1 ? "this turn" : `in ${n} turns`);
    const armor = (q: Great): string => Object.entries(q.armor).map(([side, a]) => `${side} ${a.armor}`).join(", ");
    const lies = ([x, y]: Cell, face: number): string => `at ${x},${y}, bow to ${["the right", "below", "the left", "above"][face]}`;
    const bays = (q: Great): string => q.bays.map((b) => `${BAYS[b.bay]}: ${b.id ? nameOf(b.id) : (b.what ?? "empty")}`).join(", ");
    const great = (id: string, name: string, q: Great): Body => ({ id, name, health: q.hull, most: q.hullMax, guard: 0 });
    return {
      turn: v.turn,
      you: great("me", "She", v.me),
      foes: [
        ...(him === null ? [] : [{
          ...great("him", him.name, him),
          does: [...him.orders.map((o) => `${o.text} ${turns(o.in)}`), ...(him.sealed ? ["may have sealed a swing"] : [])].join("; "),
          hits: falls.reduce((n, q) => n + q.n, 0),
          moves: [...(s.captain?.temper.tells ?? []), ...Object.entries(count(him.deck)).map(([name, n]) => `${name}${n > 1 ? ` x${n}` : ""}`)],
        }]),
        ...v.foes.map((f) => ({
          id: f.id, name: nameOf(f.kind), health: f.size, most: C.FOES[f.kind]!.size, guard: 0,
          does: [`at ${f.at[0]},${f.at[1]}`, f.held ? "is held" : f.aims ? "fires as this turn ends" : f.fires > 1 ? `fires in ${f.fires}` : "goes on"].join(", "),
          hits: of(f.kind), moves: [WORDS.kinds[f.kind]?.text ?? ""],
        })),
      ],
      acts: { left: v.crew[0], of: v.crew[1] },
      hand: s.hand.map((c) => nameOf(c.id)),
      pile: count(s.deck),
      spent: count(s.pile),
      more: [
        `She lies ${lies(v.me.at, v.me.face)}, ${v.me.speed} ahead a turn; armor ${armor(v.me)}`,
        `Her bays: ${bays(v.me)}`,
        ...v.me.orders.map((o) => `She: ${o.text} ${turns(o.in)}`),
        ...(him === null ? [] : [`He lies ${lies(him.at, him.face)}, ${him.speed} ahead a turn; armor ${armor(him)}; ${him.cards} cards in his hand`, `His bays: ${bays(him)}`]),
        ...v.ships.map((p) => `${p.mine === false ? "His" : "Her"} ${nameOf(p.card)} (${p.id}), hull ${p.hull}${p.fuel == null ? "" : `, fuel ${p.fuel}`}${p.does ? `: ${p.does}` : ""}`),
        ...falls.map((q) => `This turn takes ${q.n} of her hull, ${q.side}: ${q.by.map(nameOf).join(", ")}`),
        ...v.falls.map((q) => `A shot of the ${nameOf(q.kind)} comes down ${turns(q.in)}, for ${q.n}`),
        ...v.comes.map((q) => `The ${nameOf(q.kind)} comes ${turns(q.in)}`),
        ...(v.left === null ? [] : [`Turns until they leave: ${v.left}`]),
      ],
    };
  }

  return {
    rules,
    door: {
      game: "broadside", might, legal, play, over, alike, says, seen,
      ends: (key) => key === "end",
      health: (s) => ({ you: Math.max(0, s.lights), foes: Math.max(0, s.him?.lights ?? 0) + s.foes.reduce((n, f) => n + strength(f), 0) + s.late.reduce((n, q) => n + C.FOES[q.kind]!.size, 0) }),
    },
  };
}

// ---------------------------------------------------------------------------
// The fights of a run, for measures and tests (../doors.ts).

type Run = { readonly place: string; readonly end: string | null; readonly act: number; readonly fight: Fight | null };
type Road = { start(seed: number, hard: string, lost?: unknown): Run; stands(from: Run, fight: Fight, done: boolean): Run };

/** A run on Hard, sailed by the game's own sailor. No fight of it is played: each is won as it opens, with a hull less, so that she sees every act. */
export function* fightsOf(R: Road, sails: (s: Run) => Run, door: FightDoor<Fight>, seed: number, lost: unknown): Iterable<Opened<Fight>> {
  let s = R.start(seed, "hard", lost);
  while (s.end === null) {
    if (s.place !== "fight" || s.fight === null) {
      s = sails(s);
      continue;
    }
    const { fight } = s;
    yield { act: s.act + 1, s: fight.waits ? door.play(fight, "his") : fight };
    s = R.stands(s, { ...fight, over: "won", lights: Math.max(1, fight.lights - 1), ...(fight.him && { him: { ...fight.him, lights: 0 } }) }, true);
  }
}

export async function openDoor(_game: string): Promise<Doorway<Fight>> {
  const { door, rules } = await ponderous();
  const at = async <T>(file: string): Promise<T> => (await import(new URL(`run/${file}`, PLAY).href)) as T;
  const { road } = await at<{ road(rules: Rules): Road }>("road.mjs");
  const { sailor } = await at<{ sailor(R: Road, rules: Rules, plan: string): (s: Run) => Run }>("sailor.mjs");
  const { DOORS } = await at<{ DOORS: readonly (readonly { readonly deck: readonly string[]; readonly parts: readonly string[] }[])[] }>("doors.mjs");
  const R = road(rules);
  const ships = DOORS[2]!;
  return { door, fights: (seed) => fightsOf(R, sailor(R, rules, "best"), door, seed, (({ deck, parts }) => ({ deck, parts }))(ships[seed % ships.length]!)) };
}
