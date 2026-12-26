// The door to a fight of PONDEROUS (../fight-door.ts): ships on the grid, and a match against a captain. The game is plain
// JavaScript with rules of its own (games/broadside/play). A position is the fight's own state (`run.fight`, plain JSON), and a
// key is the one its page and its logs have (`card:3.1:2`, `send:s7:c4,5`, `end`).
//
// In a match he orders first, in the open but for one swing that he may seal. `his` stands for those orders: it is the only
// key as a match begins, and after that the end of a turn has them in it.
//
// WHAT THE PAGE HIDES, and `might` deals again: the order of her draw pile and every reshuffle to come; his hand (not who came
// home, who is seen to lie in it), his piles, the swing he may have sealed; when and where a small foe comes that is not told yet
// (the map tells only its kind); when a Minelayer has its next mine. And what they do after the moves they show: where a small
// foe goes, and all of his later orders.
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
type Ship = { readonly id: number; readonly card: string; readonly hull: number; readonly x: number; readonly y: number; readonly held?: number; readonly gone?: boolean; readonly gun?: string; readonly load: number; readonly sent: number; readonly rests: number; back: unknown };
type Torp = { readonly id: number; readonly kind: string; readonly mine: number; readonly x: number; readonly y: number };
/** What each of the two great ships has for itself. */
type Side = Place & {
  readonly lights: number; readonly lightsMax: number; readonly crew: number; orders: number; helm: Helm | null;
  hand: Card[]; deck: string[]; pile: string[]; readonly ships: Ship[];
};
export type Fight = Side & {
  seed: number; readonly turn: number; readonly over: "won" | "lost" | "away" | null; waits?: number;
  readonly foes: Foe[]; readonly torps: readonly Torp[]; late: Late[]; readonly him: Side | null; readonly mass: readonly number[] | null;
  /** Where the window with everybody in it lies on the board: a place in a key is one on the board. */
  readonly ox: number; readonly oy: number;
  readonly captain?: { readonly name: string; readonly who: string; readonly form: number };
  /** The number of the deal, on a position that `might` gave. hasty: one for the quickest hand, and his captain is as quick (`swift`). */
  guess?: number; hasty?: true;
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
  /** asks: what his box says of him. */
  readonly CAPTAIN_OF: Readonly<Record<string, { readonly asks?: string }>>;
  /** A fight of its own, by its own seed: who waits there, and her as she is. */
  start(seed: number, id: string, hard: string, has: Her): Fight;
  /** The fight from the other chair. */
  turned(s: Fight): Fight;
};
/** What she brings into a fight: `lights` the hull she has of `of`; `left` and `lost` are what The Other One gets of it. */
export type Her = { readonly deck: readonly string[]; readonly parts: readonly string[]; readonly sits: readonly (string | null)[]; readonly lights: number; readonly of: number; readonly left: readonly string[]; readonly lost?: unknown };
type Core = {
  clone(s: Fight): Fight;
  shuffle(s: Fight, ids: string[]): string[];
  /** told: so many turns before it comes the page shows who comes and where. */
  readonly RULES: { readonly told: number };
  end(s: Fight): Fight;
  grid(s: Fight): Grid;
  /** Her way this turn. swept: the cells she comes over. */
  course(s: Fight): { readonly swept: Grid };
  quick(s: Fight, by: number): boolean;
  swings(s: Side, by: number): boolean;
  canWheel(s: Fight, by: number): boolean;
  canPull(s: Fight, by: number): boolean;
  canRing(s: Fight, by: number): boolean;
  canFire(s: Fight): boolean;
  canLoad(s: Fight, at: number | string): boolean;
  canTwice(s: Fight, p: Ship): boolean;
  berth(s: Fight, bay: number, far: number): Cell;
  marksOf(s: Fight, card: string): readonly string[];
  costs(s: Fight, card: Card): number;
  cellsOf(f: Foe): readonly Cell[];
  sizeOf(f: Foe): number;
  readonly W: number;
  readonly H: number;
  /** The four ways, as [x, y]. */
  readonly D: readonly Cell[];
  readonly CARDS: Readonly<Record<string, { readonly order?: string; readonly mine?: number; readonly far?: number; readonly pulls?: number; readonly clears?: number }>>;
  readonly FOES: Readonly<Record<string, { readonly size: number; readonly every: number; readonly lays?: number; readonly great?: number; readonly tough?: number; readonly wide: number }>>;
};
/** Where a ship can lie: the number of the cell, and how far it is. */
type Reach = ReadonlyMap<number, number>;
type Good = (x: number, y: number) => boolean;
type Ships = {
  onward(s: Fight): void;
  fits(s: Fight, card: string, bay: number): boolean;
  inTube(s: Fight, card: string): boolean;
  hauled(s: Fight, p: Ship): unknown;
  recalled(s: Fight, p: Ship): Fight;
  ways(s: Fight, p: Ship, g?: Grid): Reach;
  serves(s: Fight, p: Ship, f: unknown): boolean;
  yields(s: Fight, p: Ship, q: { readonly f: unknown; readonly good: Good }): unknown;
  himAt(s: Fight, at: number | string): { readonly f: unknown; readonly good: Good };
  partOf(h: Side, x: number, y: number): number | string | null;
  reaches(p: Ship, q: Foe | Ship): Good;
  wards(s: Fight, p: Ship): readonly Ship[];
  homes(s: Fight, p: Ship, to: Reach): readonly number[];
  things(s: Fight, p: Ship): readonly { readonly id: string; readonly why: string | null }[];
  tracks(s: Fight, p: Ship, t: unknown): Reach;
  readonly PARTS_OF: readonly (number | string)[];
};
type Chairs = {
  act(s: Fight, key: Key): boolean;
  helms(s: Fight): readonly Key[];
  isOrder(card: string): boolean;
  /** Every way a card of the hand can be played, each in its keys. */
  lays(s: Fight, card: Card): readonly (readonly Key[])[];
  /** Both piles dealt anew, by a number out of the position. */
  blind(s: Fight): Fight;
  /** short: without what is only there for the page. */
  end(s: Fight, short?: boolean): Fight;
  /** What a ship does: works on whom it lies with, once with one load, takes a prize, shoves. */
  shipOf(card: string): { readonly works: number; readonly once: number; readonly takes: number; readonly shoves: number };
  /** Where a great ship lies after this turn. */
  next(b: Side, s: Fight): Place;
};
type Match = {
  quick(M: Chairs, s: Fight, keep: number): Fight;
  strikes(M: Chairs, s: Fight): readonly { readonly keys: readonly Key[]; readonly n: number }[];
  worth(M: Chairs, s: Fight, temper: Temper): number;
  /** How wide a captain searches on Hard and on Regular. */
  readonly HARD: Readonly<Record<string, number>>;
  readonly REGULAR: Readonly<Record<string, number>>;
};
type Sends = {
  look(G: Chairs, s: Fight): unknown;
  sendings(G: Chairs, s: Fight, p: Ship, look: unknown): readonly { readonly key: Key }[];
};
type Duel = { them<T>(s: Fight, fn: (s: Fight) => T): T; /** The fight without what she does not know of him. */ veiled(s: Fight): Fight };
/** The game's own players: `turn` and `worth` where ships come at her, `answer` and the chair's `worth` against a captain. */
type Looks = {
  turn(G: Chairs, s: Fight, how: { readonly far: number; readonly width: Readonly<Record<string, number>>; readonly care?: number }): { readonly keys: readonly Key[] };
  worth(G: Chairs, s: Fight, care: number): number;
};
type Temper = { readonly care: number };
type Captain = Readonly<Record<"answer" | "captain", (s: Fight, temper: Temper, how: Readonly<Record<string, number>>) => readonly Key[]>>;
/** What one of her hull is worth to `Looks.worth`. */
const CARE = 12;
/** How wide the players' own search is at its quickest (looks.mjs WIDTH, match.mjs REGULAR). */
const NARROW = { ships: 6, sets: 2, cards: 3, first: 8, second: 0, third: 0, again: 0 }, BRIEF = { ships: 3, sets: 1, cards: 2, plans: 3, last: 0, far: 1 };
/** And a captain's in a dealt fight. */
const HIS = { ...BRIEF, far: 2 };
/** In `playOut`: a quarter of a second a fight in place of a half, and hardly more of them lost. */
const SLIGHT = { ...NARROW, ships: 4, sets: 1, cards: 2, first: 4 };
/** And where a whole turn is to be found: `turns` has the time for it, a tenth of a second for each. */
const WIDER = { ships: 12, sets: 4, cards: 5, first: 24, second: 6, third: 0, again: 1 };
/** What one of her hull is worth to somebody bold and to somebody careful. */
const BOLD = 5, CAREFUL = 30;
type Words = {
  readonly BAYS: readonly string[];
  readonly WORDS: { readonly kinds: Readonly<Record<string, { readonly name: string; readonly text: string }>>; readonly cards: Readonly<Record<string, { readonly name: string; readonly text: string }>> };
};
/** What the page draws, as far as `seen` tells it. */
type Great = {
  readonly at: Cell; readonly face: number; readonly hull: number; readonly hullMax: number; readonly speed: number;
  readonly armor: Readonly<Record<string, { readonly armor: number }>> | null;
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

export type Ponderous = {
  readonly door: FightDoor<Fight>; readonly rules: Rules;
  /**
   * A whole fight, or `long` turns of it, by the same plain player in both chairs, who thinks no further than the turn. For a fight begun by a seed
   * of its own and never for one of a run: it goes on by the dice that lie in it. `quick` thinks ten times as long and loses fewer, but which of two
   * decks is better so many fights of this one tell sooner than so few of that one: over six changes to a deck both said the same (2026-12-25).
   */
  playOut(s: Fight, long: number): Fight;
};

/** The door, over the game that lies there: another build of it has the same door. */
export async function ponderous(lies: URL = PLAY): Promise<Ponderous> {
  const at = async <T>(file: string): Promise<T> => (await import(new URL(`grid/${file}`, lies).href)) as T;
  const rules = await at<Rules>("shadow/rules.mjs");
  const C = await at<Core>("shadow/core.mjs");
  const { them, veiled } = await at<Duel>("shadow/duel.mjs");
  const S = await at<Ships>("shadow/ships.mjs");
  const { moves } = await at<{ moves(s: Fight, f: Foe, g: Grid, to: unknown, me: number): void }>("shadow/foes.mjs");
  const { M } = await at<{ M: Chairs }>("players/chairs.mjs");
  const { G: alone } = await at<{ G: Chairs }>("players/game.mjs");
  const { quick, strikes, worth: standing, HARD, REGULAR } = await at<Match>("players/match.mjs");
  const { turn, worth } = await at<Looks>("players/looks.mjs");
  const { answer, captain } = await at<Captain>("players/captain.mjs");
  const { PLAIN, TEMPERS } = await at<{ PLAIN: Temper; TEMPERS: Readonly<Record<string, Temper>> }>("players/tempers.mjs");
  const { look, sendings } = await at<Sends>("players/sends.mjs");
  const { WORDS, BAYS } = await at<Words>("shadow/words.mjs");

  const { W, H, D, CARDS } = C;

  /** Every place where a foe of this kind comes up in some fight of the game, on either side of her, and every turn. */
  const places = new Map<string, (readonly [number, number, number])[]>(), turns = new Map<string, number[]>();
  for (const foes of Object.values(rules.FOES_OF)) {
    for (const [t, kind, ahead, off, face = 2] of foes) if (t > 0) {
      places.set(kind, [...(places.get(kind) ?? []), [ahead, off, face], [ahead, 1 - off - C.FOES[kind]!.wide, face % 2 ? 4 - face : face]]);
      turns.set(kind, [...(turns.get(kind) ?? []), t]);
    }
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

  /**
   * Those who are not told yet: `drawn` the page has all the same, and `hidden`. With nobody left on the board the next one comes
   * at once, and the page plays two turns on as things stand and draws who comes in them, and where.
   */
  function untold(s: Fight): { readonly drawn: readonly Late[]; readonly hidden: readonly string[] } {
    const all = s.late.filter((q) => q.from);
    let n = 0;
    if (all.length > 0 && s.him === null) for (let i = 0, a = s; i < 2 && a.over === null; i++) {
      const b = after(a);
      if (b.over === null) n += Math.max(0, a.late.length - b.late.length - a.late.filter((q) => q.t <= a.turn).length);
      a = b;
    }
    return { drawn: all.slice(0, n), hidden: all.slice(n).map((q) => q.kind).sort() };
  }
  function comeAnew(s: Fight, die: Dice): void {
    if (!s.late.some((q) => q.from)) return;
    const { drawn, hidden } = untold(s), soonest = s.turn + C.RULES.told; // whoever came sooner would have been told by now
    const when = (kind: string): number => {
      const then = turns.get(kind)!.filter((t) => t >= soonest);
      return then.length > 0 ? die.one(then) : soonest;
    };
    s.late = [
      ...s.late.filter((q) => !q.from), ...drawn.map((q) => ({ ...q, t: when(q.kind) })),
      ...hidden.map((kind) => ({ t: when(kind), kind, from: die.one(places.get(kind)!) })),
    ];
  }

  /** So often he gives the order to swing, of the turns in which he may: once in so many. The captains of 296 fights did in one of five. */
  const SEALS = 4;
  /** And so often it is a sealed swing when, his orders given, one of them is seen nowhere: once in so many. */
  const UNSEEN = 2;
  /** What the page does not show of him. */
  function hide(s: Fight, h: Side, die: Dice): void {
    const seen = h.hand.filter((c) => c.home || c.part || c.uid.includes(".h"));
    const held = h.hand.length - seen.length;
    const spent = h.pile.length;
    const cards = C.shuffle(s, [...h.deck, ...h.pile, ...h.hand.filter((c) => !seen.includes(c)).map((c) => c.id)].sort());
    h.hand = [...cards.splice(0, held).map((id, i) => ({ uid: `${s.turn}.${i}`, id })), ...seen];
    h.pile = cards.splice(0, spent).sort();
    h.deck = cards;
    if (s.waits) return;
    if (h.helm !== null && h.helm.in >= 2) {
      h.helm = null;
      h.orders++;
    }
    const ways = them(s, (his) => [-1, 1].filter((by) => C.canWheel(his, by) && !C.quick(his, by)));
    if (ways.length > 0 && die.of(UNSEEN) === 0) them(s, (his) => M.act(his, `wheel:${die.one(ways)}`));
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
    stray(s, guess);
    if (s.waits) answers(s, dice(guess, s.turn, FOR.his));
  }

  /**
   * Where each small foe goes after this turn. The rules have one best place for it. Here that one is taken now and then, and it
   * goes to the best of those that are left: a place its box names just as well, for that is how it looks for one. When the
   * others all lie under her it goes where it would have: nobody who can get out of her way stays in it.
   */
  function stray(s: Fight, guess: number): void {
    const way = C.course(s);
    for (const f of s.foes) {
      const { to } = f;
      if (dice(guess, s.turn, FOR.foes, f.id).of(2) === 0 || to === null || C.FOES[f.kind]!.great || (to.x === f.x && to.y === f.y)) continue;
      const g = C.grid({ ...s, foes: s.foes.map((q) => (q === f || q.to === null ? q : { ...q, ...q.to })) });
      for (const [x, y] of C.cellsOf({ ...f, ...to })) g[y * W + x] ||= 5;
      const other = { ...f };
      moves(s, other, g, way, 10 + s.foes.indexOf(f));
      if (!C.FOES[f.kind]!.tough && C.cellsOf(other).some(([x, y]) => way.swept[y * W + x])) continue;
      f.to = { ...to, x: other.x, y: other.y, face: other.face };
    }
  }

  /**
   * He thinks as the game's captains do, in one of their ways for the whole deal, for which is his no page says. How well he does it is what the look
   * hangs on. While he thought on half of his turns only, and gave orders by the quick hand on the others, 115 lines at 24 recorded turns ended with 2.7
   * hull more than the game's own heads left her, and as here with 0.7; and of 22 turns with her close to death she lost 11 fights of 100, here 20, and
   * against those heads 20 (2026-12-26). To deal him the way that his sentences on the page tell made neither better. `hasty`: by that quick hand
   * alone, with dice for what it never does.
   */
  const WAYS = [PLAIN, ...Object.values(TEMPERS)];
  /** His orders of one turn, as rules.mjs lets him give them. */
  function answers(s: Fight, die: Dice): void {
    them(s, (his) => {
      S.onward(his);
      if (s.hasty) hand(his, die);
      else for (const key of captain(veiled(his), dice(s.guess!, FOR.his).one(WAYS), HIS)) if (!M.act(his, key)) break;
    });
    s.waits = 0;
    for (const p of s.him!.ships) p.back = null;
    S.onward(s);
  }
  function hand(his: Fight, die: Dice): void {
    const card = die.of(4) === 0 ? his.hand.filter((c) => CARDS[c.id]!.order !== undefined && his.orders >= C.costs(his, c)) : [];
    if (card.length > 0) {
      const c = die.one(card), marks = C.marksOf(his, c.id);
      if (marks.length > 0) M.act(his, `card:${c.uid}:${die.one(marks)}`);
    }
    const helm = die.of(SEALS) === 0 ? M.helms(his).filter((k) => k !== "") : [];
    if (helm.length > 0) M.act(his, die.one(helm));
    if (die.of(3) === 0) for (const k of strikes(M, his)[1]?.keys ?? []) M.act(his, k);
    quick(M, his, 0);
    for (const p of his.ships) if (!p.sent && !p.rests && die.of(4) > 0) closer(his, p);
  }
  /** What the quick hand leaves where it is, for it reaches nobody yet, his captains send on toward her. */
  function closer(his: Fight, p: Ship): void {
    const K = M.shipOf(p.card), her = his.him!;
    if (!(K.works || (p.load > 0 && K.once) || K.takes || K.shoves) || S.partOf(her, p.x, p.y) !== null) return;
    const then = M.next(her, his), off = (x: number, y: number): number => Math.abs(x - then.x) + Math.abs(y - then.y);
    const s = S.recalled(his, p);
    let best = -1, far = off(p.x, p.y);
    for (const n of S.ways(s, s.ships.find((q) => q.id === p.id)!).keys()) {
      const d = off(n % W, Math.floor(n / W));
      if (d < far) [best, far] = [n, d];
    }
    if (best >= 0) M.act(his, `send:s${p.id}:c${(best % W) + his.ox},${Math.floor(best / W) + his.oy}`);
  }

  // -------------------------------------------------------------------------
  // What a player asks.

  /** Can ship p come to a place that is good, beside one of these cells or where it is? `to` is what `ways` gives for it. */
  const comes = (p: Ship, cells: readonly Cell[], good: Good, to: Reach): boolean => {
    if (p.held) return false;
    if (!p.gone && good(p.x, p.y)) return true;
    for (const [a, b] of cells) for (const [dx, dy] of D) if (a + dx >= 0 && a + dx < W && to.has((b + dy) * W + a + dx) && good(a + dx, b + dy)) return true;
    return false;
  };
  /** The turn as it will have gone, she taken to come through it: where a mine will lie is told from there. */
  function after(s: Fight): Fight {
    const c = C.end(C.clone(s));
    return c.over === "lost" ? C.end(C.clone({ ...s, lights: 99, lightsMax: 199 })) : c;
  }

  /**
   * The keys of rules.mjs `legal`, in its order and by the same rules. That one tells of each key what it says and which spaces
   * light up for it, which is most of its work and nothing to somebody who only thinks ahead.
   */
  function legal(s: Fight): readonly Key[] {
    if (s.over !== null) return [];
    if (s.waits) return ["his"];
    const keys: Key[] = ["end"];
    for (const by of [-1, 1]) if (C.canWheel(s, by)) keys.push(`wheel:${by}`);
    for (const by of [-1, 1]) if (C.canPull(s, by)) keys.push(`tugs:${by}`);
    for (const by of [1, -1]) if (C.canRing(s, by)) keys.push(`ring:${by}`);
    if (C.canFire(s)) keys.push("fire");
    for (let b = 0; b < 6; b++) if (C.canLoad(s, b)) keys.push(`load:${b}`);
    for (const p of s.ships) if (p.gun && C.canLoad(s, `s${p.id}`)) keys.push(`load:s${p.id}`);
    for (const p of s.ships) if (C.canTwice(s, p)) keys.push(`twice:s${p.id}`);
    let then: { readonly f: Fight; readonly g: Grid } | null = null;
    for (const c of s.hand) {
      if (s.orders < C.costs(s, c)) continue;
      const K = CARDS[c.id]!, card = `card:${c.uid}:`;
      for (const at of C.marksOf(s, c.id)) keys.push(card + at);
      if (!K.order) for (let b = 0; b < 6; b++) if (S.fits(s, c.id, b)) {
        keys.push(card + b);
        if (!K.mine) continue;
        then ??= ((f) => ({ f, g: C.grid(f) }))(after(s));
        for (let far = 1; far <= K.far!; far++) {
          const [x, y] = C.berth(then.f, b, far);
          if (x >= 0 && y >= 0 && x < W && y < H && !then.g[y * W + x]) keys.push(`${card}${b}:${far}`);
        }
      }
      if (!K.mine && S.inTube(s, c.id)) keys.push(`${card}bow`);
    }
    const g = C.grid(s);
    for (const p of s.ships) if (!S.hauled(s, p)) sends(s, p, g, keys);
    return keys;
  }
  /** The same without the ships that go somewhere for nothing: the game's own players have a reason for each place (players/sends.mjs). */
  function likely(s: Fight): readonly Key[] {
    const keys = legal(s);
    if (s.over !== null || s.waits) return keys;
    const G = s.him === null ? alone : M, seen = look(G, s), why = new Set(s.ships.flatMap((p) => sendings(G, s, p, seen).map((q) => q.key)));
    return keys.filter((k) => !k.startsWith("send:") || why.has(k));
  }
  /** Everywhere that this ship can be sent, reckoned from where it was as the turn began. */
  function sends(now: Fight, sent: Ship, g: Grid, keys: Key[]): void {
    const s = S.recalled(now, sent), p = s === now ? sent : s.ships.find((r) => r.id === sent.id)!, K = CARDS[p.card]!, key = `send:s${p.id}:`;
    const to = S.ways(s, p, s === now ? g : undefined);
    const canCome = (f: unknown, cells: readonly Cell[], good: Good): boolean => S.serves(s, p, f) && (comes(p, cells, good, to) || !!S.yields(s, p, { f, good }));
    for (const f of s.foes) if (canCome(f, C.cellsOf(f), S.reaches(p, f))) {
      keys.push(`${key}f${f.id}`);
      if (K.pulls) keys.push(`${key}f${f.id}:pull`);
    }
    if (s.him !== null) {
      const parts = new Set<number | string | null>(p.held || p.gone ? [] : [S.partOf(s.him, p.x, p.y)]);
      if (!p.held) for (const n of to.keys()) parts.add(S.partOf(s.him, n % W, Math.floor(n / W)));
      for (const at of S.PARTS_OF) {
        const q = S.himAt(s, at);
        if (S.serves(s, p, q.f) && (parts.has(at) || S.yields(s, p, q))) keys.push(`${key}him:${at}`);
      }
      for (const q of s.him.ships) if (canCome(q, [[q.x, q.y]], S.reaches(p, q))) keys.push(`${key}s${q.id}`);
    }
    if (K.clears) for (const q of s.torps) if (!q.mine && q.kind === "torpedo" && (to.has(q.y * W + q.x) || comes({ ...p, held: 0, gone: true }, [[q.x, q.y]], () => true, to))) keys.push(`${key}s${q.id}`);
    for (const q of S.wards(s, p)) if (comes(p, [[q.x, q.y]], S.reaches(p, q), to)) keys.push(`${key}s${q.id}`);
    for (const b of S.homes(s, p, to)) keys.push(`${key}b${b}`);
    const place = (n: number): string => `c${(n % W) + s.ox},${Math.floor(n / W) + s.oy}`;
    for (const t of S.things(s, p)) if (!t.why) for (const n of S.tracks(s, p, t).keys()) keys.push(`${key}${t.id}:${place(n)}`);
    for (const n of to.keys()) keys.push(key + place(n));
  }

  function play(from: Fight, key: Key): Fight {
    if (from.over !== null) throw new Error(`cannot ${key}: the fight is over`);
    const { guess } = from;
    if (key === "his") {
      if (guess === undefined) return rules.step(from, key).state;
      if (!from.waits) throw new Error(`cannot ${key}`);
      const s = C.clone(from);
      answers(s, dice(guess, s.turn, FOR.his));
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

  /** These orders of one turn and its end, up to a card that draws others: a ship that comes home shows nothing new. */
  function given(from: Fight, orders: readonly Key[]): readonly Key[] {
    const s = C.clone(from), keys: Key[] = [];
    for (const key of orders) {
      const piled = s.deck.length;
      if (!M.act(s, key)) break;
      keys.push(key);
      if (s.over !== null || s.deck.length !== piled) return keys;
    }
    return [...keys, "end"];
  }
  /** A turn of the game's own players at their quickest. */
  const quickTurn = (s: Fight): readonly Key[] => given(s, s.him === null ? turn(alone, s, { far: 1, width: NARROW }).keys : answer(veiled(s), PLAIN, BRIEF));
  /**
   * The same players with time to think, and wanting other things: the ways the game's captains fight by (players/tempers.mjs) make six turns
   * that are six plans, where one search gives the same plan with another gun laid.
   */
  function turnsOf(from: Fight, n: number, few: number): readonly (readonly Key[])[] {
    const s = might(from, n);
    if (s.over !== null || s.waits) return [];
    const ways = s.him === null
      ? [{ far: 2, width: WIDER }, { far: 1, width: NARROW, care: CAREFUL }, { far: 1, width: NARROW, care: BOLD }].map((how) => () => turn(alone, s, how).keys)
      : [() => answer(veiled(s), PLAIN, HARD), ...Object.values(TEMPERS).map((temper) => () => answer(veiled(s), temper, REGULAR))];
    return ways.slice(0, few).map((orders) => given(s, orders()));
  }

  /**
   * A turn of a match by the quick hand with which the game's captains think of the turns to come: each order to the wheel with the best
   * strike or the second, and on top of the best of those each order card, for that hand plays none; the best by how both stand as the turn ends.
   */
  function handTurn(s: Fight): readonly Key[] {
    const root = M.blind(veiled(s));
    let best: readonly Key[] = [], high = -Infinity;
    const tried = (orders: (at: Fight, by: Chairs) => void): boolean => {
      const at = C.clone(root), keys: Key[] = [];
      orders(at, { ...M, act: (q, key) => { const did = M.act(q, key); if (did && q === at) keys.push(key); return did; } });
      const v = standing(M, M.end(at, true), PLAIN);
      if (v <= high) return false;
      [best, high] = [keys, v];
      return true;
    };
    let first: readonly Key[] = [];
    for (const helm of M.helms(root)) for (const second of [false, true]) {
      const before = helm === "" ? [] : [helm];
      if (tried((at, by) => { for (const key of before) by.act(at, key); if (second) for (const key of strikes(by, at)[1]?.keys ?? []) by.act(at, key); quick(by, at, 0); })) first = before;
    }
    for (const c of root.hand) if (M.isOrder(c.id)) for (const lay of M.lays(root, c)) {
      const press = (at: Fight, by: Chairs, keys: readonly Key[]): void => { for (const key of keys) by.act(at, key); };
      tried((at, by) => { press(at, by, first); press(at, by, lay); quick(by, at, 0); });
      tried((at, by) => { press(at, by, first); quick(by, at, C.costs(at, c)); press(at, by, lay); });
    }
    return best;
  }
  function playOut(from: Fight, long: number): Fight {
    const his = (s: Fight): Fight => (s.waits && s.over === null ? rules.step(s, `his:${handTurn(rules.turned(s)).join(";")}`).state : s);
    let s = his(from), turns = 0;
    while (s.over === null && turns < long) for (const key of given(s, s.him === null ? turn(alone, s, { far: 1, width: SLIGHT }).keys : handTurn(s))) {
      if (key === "end") {
        s = his(C.end(C.clone(s)));
        turns++;
      } else s = play(s, key);
      if (s.over !== null) break;
    }
    return s;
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
    const kept = him === null ? null : (({ hand, deck: d, pile: p, helm, orders: left, ...h }) => ({
      ...h, helm: helm !== null && helm.in >= 2 ? null : helm, orders: helm !== null && helm.in >= 2 ? left + 1 : left,
      home: hand.filter((c) => c.home || c.part || c.uid.includes(".h")), held: hand.length, spent: p.length, cards: [...d, ...p, ...hand.map((c) => c.id)].sort(),
    }))(him);
    return {
      ...rest, him: kept, deck: [...deck].sort(), pile: [...pile].sort(),
      late: late.filter((q) => !q.from), ...(late.some((q) => q.from) && (({ drawn, hidden }) => ({ drawn: drawn.map(({ kind, from }) => [kind, from]), hidden }))(untold(s))),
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
  /** The sentence in a captain's box. What his weights are (`temper`), and when they change, no page says. */
  const boxOf = ({ who, form }: NonNullable<Fight["captain"]>): string[] => [rules.CAPTAIN_OF[`match.${who}${form > 1 ? form : ""}`]?.asks ?? []].flat();
  function seen(s: Fight): Seen {
    const v = rules.see(s), him = v.him;
    const falls = s.over !== null || s.waits ? [] : (rules.losses(s, 1)[0]?.sides ?? []);
    const of = (kind: string): number => falls.filter((q) => q.by.includes(kind)).reduce((n, q) => n + q.n, 0);
    const turns = (n: number): string => (n === 1 ? "this turn" : `in ${n} turns`);
    const armor = (q: Great): string => (q.armor === null ? "" : `; armor ${Object.entries(q.armor).map(([side, a]) => `${side} ${a.armor}`).join(", ")}`);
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
          moves: [...(s.captain ? boxOf(s.captain) : []), ...Object.entries(count(him.deck)).map(([name, n]) => `${name}${n > 1 ? ` x${n}` : ""}`)],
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
        `She lies ${lies(v.me.at, v.me.face)}, ${v.me.speed} ahead a turn${armor(v.me)}`,
        `Her bays: ${bays(v.me)}`,
        ...v.me.orders.map((o) => `She: ${o.text} ${turns(o.in)}`),
        ...(him === null ? [] : [`He lies ${lies(him.at, him.face)}, ${him.speed} ahead a turn${armor(him)}; ${him.cards} cards in his hand`, `His bays: ${bays(him)}`]),
        ...v.ships.map((p) => `${p.mine === false ? "His" : "Her"} ${nameOf(p.card)} (${p.id}), hull ${p.hull}${p.fuel == null ? "" : `, fuel ${p.fuel}`}${p.does ? `: ${p.does}` : ""}`),
        ...falls.map((q) => `This turn takes ${q.n} of her hull, ${q.side}: ${q.by.map(nameOf).join(", ")}`),
        ...v.falls.map((q) => `A shot of the ${nameOf(q.kind)} comes down ${turns(q.in)}, for ${q.n}`),
        ...v.comes.map((q) => `The ${nameOf(q.kind)} comes ${turns(q.in)}`),
        ...(v.left === null ? [] : [`Turns until they leave: ${v.left}`]),
      ],
    };
  }

  return {
    rules, playOut,
    door: {
      game: "broadside", might, legal, likely, play, over, alike, says, seen,
      quick: quickTurn, turns: turnsOf,
      // Against small foes nobody is quick enough.
      swift: (from) => (from.him === null ? null : { might: (s, n) => ({ ...might(s, n), hasty: true }), quick: (s) => given(s, handTurn(s)) }),
      worth: (s) => (s.him === null ? worth(alone, s, CARE) / CARE : standing(M, s, PLAIN) / PLAIN.care),
      ends: (key) => key === "end",
      health: (s) => {
        const late = s.late.reduce((n, q) => n + C.FOES[q.kind]!.size, 0);
        return { you: Math.max(0, s.lights), youMax: s.lightsMax, foes: Math.max(0, s.him?.lights ?? 0) + s.foes.reduce((n, f) => n + strength(f), late), foesMax: (s.him?.lightsMax ?? 0) + s.foes.reduce((n, f) => n + C.FOES[f.kind]!.size, late) };
      },
      foes: (s) => (s.over !== null ? [] : [...(s.him === null ? [] : [{ id: "him", name: s.captain?.name ?? "He", health: Math.max(0, s.him.lights) }]), ...s.foes.map((f) => ({ id: `${f.id}`, name: `${nameOf(f.kind)} ${f.id}`, kind: nameOf(f.kind), health: strength(f) }))]),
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
