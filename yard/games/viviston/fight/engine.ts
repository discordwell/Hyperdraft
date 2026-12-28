// The fight: what she can do, what each act does, and the end of a turn. It knows no part, no person and no foe: it asks
// their hooks, in the order HOOKS.md gives, and hands them the verbs below. A state goes in, a new one comes out.
//
// Values inside a hand, a thing or a foe (`also`, `acts`, `memo`, ...) and cards that lie are replaced, never changed, so
// that a copy of the state is one level deep.

import { STACKING, TURNS, bayAt } from "../rules/cubicles.ts";
import { type Field, HER, STORMS, WHOLE, fallen, growsAt, harderAt, lightsAfter, putsOutAt, spread, stormOf, stormedAt, swarmersAt } from "../rules/siege.ts";
import type { Arrives, ComesBack, Json, Use, Way } from "../rules/types.ts";
import type { Habit } from "../rules/fight-door.ts";
import { habitOf } from "./habit.ts";
import { GUARDED, NEVER, evened, hullHere, leastHull, mendable, onHard, piecesOf } from "./types.ts";
import type { Act, Arm, Broken, C, Card, Coming, Did, Face, Foe, FoeHooks, FoeKind, Hand, Hit, Hooks, Let, Memo, Now, Numbers, Part, Put, Rule, SeenFoe, SeenThing, State, Stir, Thing, ThingKind, Throw, Why, Wound } from "./types.ts";

export const RULES = {
  ribs: 5,
  /** Ends of turns that what nobody holds goes on drifting. */
  drift: 2,
  /** After this turn every shot is `grows` larger each turn. 0: a long fight costs lights and nothing else (the lead, 2026-12-22). */
  calm: 4,
  grows: 0 as number,
  /** From this turn on, each turn puts out a light, but in the battle over the city. */
  dark: 9,
  crate: 7,
  /** Places that no foe can take. */
  least: 2,
  /** Hands at once that hold no ship, nor a hand that does, those that have come back among them: no new one comes beyond that. More could not be told apart on a phone (2026-12-26). Those on a ship lie along it and not in her row:
   * counted with the others they stopped new ones from coming for whoever holds on, and a limit made for the page decided battles (asked for so by the lead, 2026-12-26). */
  hands: 10,
  /** Foes at once. */
  foes: 6,
  /** So many of those that wait behind the row can be there at once; their places are counted from here on (asked for so, 2026-12-24). */
  row: 8,
  /** Hooks that one act may set off. */
  fuse: 600,
  /** What was done at the last stop: shots on the first turn, and places. */
  seen: 1.5,
  begins: 1,
  /** The wound that is already open, and its rib. */
  wounded: 6,
  middle: 2,
  /** What a hand has less of once it has stowed something. It stays in its place through the turn after, with 1 at the least: one with none would slip, and a fresh hand come for nothing (asked for so, 2026-12-23). */
  stowing: 2,
  /** So many times over counts the first hand on a boss that we know to be thin. */
  thin: 2,
} as const;
/** Her cubicles that hold cargo, four to a bay: in a fight that an older build saved, all of those in the bays it had left. */
export const cubiclesIn = (s: Pick<State, "cubicles" | "bays">): readonly number[] => s.cubicles ?? TURNS.filter((n) => bayAt(n) < Math.max(1, s.bays ?? STACKING.length));
/** The cubicle of everything that stands in her. What an older build saved, and what there was none for, gets one that is empty in its bay; none: there is none. */
export function racksIn(s: Pick<State, "cubicles" | "bays"> & { readonly things: readonly Thing[] }): ReadonlyMap<string, number> {
  const mine = s.things.filter((x) => x.home !== null), has = new Map(mine.flatMap((x) => (x.rack === undefined ? [] : [[x.id, x.rack] as const]))), had = new Set(has.values());
  for (const x of mine) if (!has.has(x.id)) { const n = cubiclesIn(s).find((q) => bayAt(q) === x.home && !had.has(q)); if (n !== undefined) { has.set(x.id, n); had.add(n); } }
  return has;
}

type Any = Hooks<any, any, any>;
export type Def = { readonly id: string; readonly n: Numbers; readonly on: Any; readonly grip: number; readonly places: number; readonly brief: boolean; readonly now: Part["now"]; readonly seat: Part["seat"]; readonly alone: readonly Def[] };
/** What somebody aboard, or a kind of place, does. */
type RuleDef = Def & { readonly text: string; readonly asks: { readonly text: string; readonly d: Def } | null };
type Kit = { readonly base: Def; readonly own: Def; readonly metal: Def; readonly both: Def };
/** Whoever is aboard, or, after them, what they ask for it. */
type Mate = { readonly id: string; readonly d: Def; readonly asks: boolean };
export type Kind = FoeKind & { readonly hooks: FoeHooks<any> };

export type FightBook = {
  readonly parts: Readonly<Record<string, Part>>;
  /** What each person, and each kind of place, does in a fight. */
  readonly people: Readonly<Record<string, Rule<any> | undefined>>;
  readonly places: Readonly<Record<string, Rule<any> | undefined>>;
  readonly foes: Readonly<Record<string, FoeKind>>;
  /** What a ship is on Hard that comes back for the blood it took in this run. Left out: as it is on Regular. */
  readonly again?: (k: FoeKind) => FoeKind;
  readonly name: (id: string) => string;
};
export type Known = {
  readonly book: FightBook;
  readonly parts: ReadonlyMap<string, Kit>;
  readonly people: ReadonlyMap<string, RuleDef>;
  readonly places: ReadonlyMap<string, RuleDef>;
  readonly foes: ReadonlyMap<string, Kind>;
  /** The same ships on Hard. */
  readonly hard: ReadonlyMap<string, Kind>;
  /** And as they come back there. */
  readonly again: ReadonlyMap<string, Kind>;
};
/** What a ship plans, where the blow that takes turns to come has had them (`Coming.ready`). */
export const due = (plan: readonly Act[]): readonly Act[] => plan.map((a) => (a.t !== "load" && (a.in ?? 0) > 0 ? { ...a, in: 0 } : a));
/** An act that takes turns to come, and those of them that are left a turn later. */
const waits = (x: Act): boolean => x.t !== "load" && (x.in ?? 0) > 0;
const later = (acts: readonly Act[]): readonly Act[] => acts.filter(waits).map((x) => ({ ...x, in: (x.in ?? 1) - 1 }));
/** The dice a ship has for the turn it tells of: so many, each good for any number up to ten. */
const TOLD = { many: 12, of: 2520 } as const;
const thrown = (dice: readonly number[]): ((n: number) => number) => { let i = 0; return (n) => dice[i++ % dice.length]! % n; };
/** A kind of ship as it is in this fight. One that comes back, for the blood it took in this run, is on Hard as on Regular: what it does besides, it does where it is met first (asked for so, 2026-12-24). Only its hull comes in pieces there (`FightBook.again`). */
export const kindIn = (k: Known, s: Pick<State, "hard">, id: string, blood?: unknown): Kind | undefined => (s.hard !== true ? k.foes : blood === undefined ? k.hard : k.again).get(id);

/** Questions whose fourth argument is what the answer before was. */
const CARRIED: readonly string[] = ["counts", "power", "lend", "pull", "hurts", "aimed", "bleeds", "closes", "wounds", "tire", "tireOther", "places", "placesOther", "room"];
/** A part that has grown both ways: what each changes, and where both change the same hook, both, its own first. */
const joined = (base: Any, own: Any, metal: Any): Any => {
  const out: Record<string, unknown> = { ...base, ...own, ...metal };
  for (const h of Object.keys(own)) {
    type Hook = (...args: readonly unknown[]) => unknown;
    const [p, q] = [own[h as keyof Any] as Hook, metal[h as keyof Any] as Hook | undefined];
    if (!q) continue;
    out[h] = CARRIED.includes(h) ? (c: unknown, a: unknown, n: unknown, x: unknown, ...rest: unknown[]) => q(c, a, n, p(c, a, n, x, ...rest), ...rest) : (...args: readonly unknown[]) => { const [x, y] = [p(...args), q(...args)]; return x === undefined ? y : y === undefined ? x : x || y; };
  }
  return out as Any;
};
/** Every hook that any of these has, with nothing under it. A record laid over that is of one shape with all the others, and an engine that asks many of them for the same hook finds it at once, or finds that it is not there. */
const blank = (all: readonly (object | undefined)[]): object => Object.fromEntries(all.flatMap((on) => Object.keys(on ?? {})).map((h) => [h, undefined]));
/** The book, made ready once. */
export function know(book: FightBook): Known {
  const rows = [...Object.values(book.people), ...Object.values(book.places)];
  const none = blank([...Object.values(book.parts).flatMap((p) => [p.on, p.own?.on, p.metal?.on, p.trait?.on]), ...rows.flatMap((r) => [r?.on, r?.asks?.on])]);
  const still = blank(Object.values(book.foes).flatMap((f) => [f.on, onHard(f).on]));
  const def = (id: string, d: Omit<Def, "alone" | "id">): Def => {
    const out = { id, ...d, on: { ...none, ...d.on } as Any, alone: [] as Def[] };
    out.alone.push(out);
    return out;
  };
  const kit = (p: Part): Kit => {
    // What the word of its people does is asked right after its own words.
    const word = p.trait === undefined ? undefined : def(p.id, { n: {}, on: p.trait.on as Any, grip: 0, places: 0, brief: false, now: undefined, seat: undefined }), named = (d: Def): Def => { if (word !== undefined) (d.alone as Def[]).push(word); return d; };
    const face = (way: Way | null): Def => {
      const w = way === null ? undefined : p[way];
      return named(def(p.id, {
        n: { ...p.n, ...w?.n } as Numbers, on: { ...p.on, ...w?.on } as Any, grip: w?.grip ?? p.grip, places: w?.places ?? p.places, brief: p.brief ?? false, now: w?.now ?? p.now, seat: w?.seat ?? p.seat,
      }));
    };
    const [o, m] = [p.own, p.metal];
    const both = named(def(p.id, {
      n: { ...p.n, ...o?.n, ...m?.n } as Numbers, on: joined((p.on ?? {}) as Any, (o?.on ?? {}) as Any, (m?.on ?? {}) as Any), grip: Math.max(o?.grip ?? p.grip, m?.grip ?? p.grip), places: Math.min(o?.places ?? p.places, m?.places ?? p.places), brief: p.brief ?? false,
      now: o?.now ?? m?.now ?? p.now, seat: o?.seat ?? m?.seat ?? p.seat,
    }));
    return { base: face(null), own: face("own"), metal: face("metal"), both };
  };
  const rules = (of: FightBook["people"]): Map<string, RuleDef> =>
    new Map(Object.entries(of).flatMap(([id, r]) => {
      if (!r) return [];
      const d = (on: unknown): Def => def(id, { n: r.n, on: on as Any, grip: 0, places: 0, brief: false, now: undefined, seat: undefined });
      return [[id, { ...d(r.on), text: r.text, asks: r.asks ? { text: r.asks.text, d: d(r.asks.on) } : null }]];
    }));
  const ships = (as: (f: FoeKind) => FoeKind): Map<string, Kind> => new Map(Object.entries(book.foes).map(([id, f]) => { const kind = as(f); return [id, { ...kind, hooks: { ...still, ...kind.on } as FoeHooks<any> }]; }));
  return {
    book, parts: new Map(Object.values(book.parts).map((p) => [p.id, kit(p)])), people: rules(book.people), places: rules(book.places),
    foes: ships((f) => f), hard: ships(onHard), again: ships(book.again ?? ((f) => f)),
  };
}

const NONE: readonly never[] = [];
const NOBODY: ReadonlyMap<string, number> = new Map();
const NOTHING: Memo = {};
const LETTER: Readonly<Record<ThingKind, string>> = { crate: "c", wreck: "k", shell: "s", plate: "p", gun: "g", scrap: "h", fruit: "b" };
const quiet = (): Now => ({ let: 0, threw: 0, slip: 0, broke: 0, closed: 0, wounded: 0, bled: 0 });
const ribOf = (id: string): number => id.charCodeAt(1) - 48;
/** What hands give to one squeeze, each in its turn: whose, and how much; null: no hand's. */
type Given = readonly (readonly [string | null, number])[];
/** A hand of grip `g` that gives `x`: what it gives beyond its grip comes after it, by itself. */
const gives = (arm: string, g: number, x: number): Given => (x <= 0 ? [] : x > g && g > 0 ? [[arm, g], [arm, x - g]] : [[arm, x]]);
export const holds = (a: Hand, id: string): boolean => a.on === id || (a.also.length > 0 && a.also.includes(id));
export const heldBy = (a: Hand): readonly string[] => (a.on === null ? NONE : a.also.length === 0 ? [a.on] : [a.on, ...a.also]);
const cardOf = (a: Arm): Card => ({ id: a.id, uid: a.uid, card: a.card, way: a.way, plus: a.plus, learned: a.learned, ever: a.ever });

export const copy = (s: State): State => ({
  ...s, arms: s.arms.map((a) => ({ ...a })), deck: s.deck.slice(), gone: s.gone.slice(), foes: s.foes.map((f) => ({ ...f })), things: s.things.map((x) => ({ ...x })), wounds: s.wounds.map((w) => ({ ...w })), now: { ...s.now },
});

/** A foe as it comes. */
export const newFoe = (id: string, kind: string, k: FoeKind, slot: number, hull: number): Foe => ({
  id, kind, hull, max: hull, pull: k.pull, slot, rib: null, tame: false, acts: NONE, bleeds: 0, still: 0, kept: 0, turns: 0, lost: 0, whole: 0, has: NONE, weak: 0, most: 0, next: null, thin: null, memo: NOTHING,
});

/** Lists a key (`Fight.keys`), and what it would be to a ship that forbids things. */
type Add = (key: string, verb: Did["verb"], hand: string, on: string, at?: string | null) => void;
/** Whose words a hand is asked of what it takes hold of (`Fight.takes`). */
type Takes = { readonly also: readonly Def[]; readonly grab: readonly Def[] };

/** People and places are looked up once for as long as their list stands. */
const crews = new WeakMap<object, { of: Known; mates: readonly Mate[] }>();
const odds = new WeakMap<object, { of: Known; rules: readonly (Def | undefined)[] | null }>();

/** The containers in a thing, each by itself as it was before it was tied to others: one that is not tied is itself, and in a wreck there is none but those it was tied to. */
const containersIn = (x: Thing): readonly Thing[] => {
  const { lay } = x.memo;
  if (typeof lay !== "string") return x.kind === "crate" ? [{ ...x }] : NONE;
  return lay.split(" ").map((one) => one.split(",")).filter(([id]) => id?.charCodeAt(0) === 99).map(([id = "", n, rack]) => {
    const { rack: _, ...rest } = x;
    return { ...rest, id, kind: "crate", of: null, n: Number(n), bag: NONE, memo: NOTHING, ...(rack === undefined || rack === "" ? {} : { rack: Number(rack) }) };
  });
};
/** Takes events and keeps none, for players that try thousands of acts. */
class Deaf extends Array<Json> {
  override push(): number {
    return 0;
  }
}
const DEAF = new Deaf();

export class Fight implements C {
  readonly s: State;
  readonly ev: Json[];
  /** The end of a turn is only being looked at: what nobody can know yet stays unknown. */
  peek = false;
  /** `forecast`, for whoever looks: her death is no end of it. */
  past = false;
  /** Her blood has run out in such a look ahead, and whatever is told since then comes too late for her. */
  dead = false;
  /** Something hidden has been shown: a card of the deck, or a die. */
  showed = false;
  /** A turn is ending: hands that come now are there for the next. */
  private ending = false;
  /** The hands that have a wreck in them since this turn's end began. */
  private readonly broke = new Set<string>();
  /** The wrecks of ships that broke in this turn's end with no hand on them. */
  private readonly fell: string[] = [];
  /** The foes that were caught before hands tired. */
  private were: ReadonlySet<string> | null = null;
  /** The foes that were caught as the turn's end began. */
  private locked: ReadonlySet<string> | null = null;
  /** Where her Swarmers are, once the turn's end has begun: what is squeezed or closed then sends none of them elsewhere. */
  private sent: ReadonlyMap<string, number> | null = null;
  /** Where they go is being asked: a ship that another one guards asks whether that one is caught. */
  private sending = false;
  /** The ships that were loose as the turn's end began, and put out lights when it is over. */
  private loosened: readonly string[] = NONE;
  /** Foes whose `caught` is being asked, so that two hands that ask of each other end. */
  private asking: string[] = [];
  /** Each hurt of a ship, in order: by what, and which ship. A fight whose events nobody hears counts by this too. */
  private readonly hurts: (readonly [by: string, ship: string])[] = [];
  /** What is on its way out of a hand for good, so that it does not drift meanwhile. */
  private going: string | null = null;
  squeezing = false;
  /** The kind of ship whose doing this is just now: the blood it takes is what that one costs her. */
  private doer: string | null = null;
  private readonly k: Known;
  private aboard: readonly Mate[];
  private readonly odd: readonly (Def | undefined)[] | null;
  private fuse: number = RULES.fuse;

  /** `s` becomes this fight's own: give it a copy. `mute`: nobody will read its events. */
  constructor(k: Known, s: State, mute = false) {
    this.k = k;
    this.s = s;
    this.ev = mute ? DEAF : [];
    this.aboard = this.mates();
    let o = odds.get(s.places);
    if (o?.of !== k) {
      const rules = s.places.map((p) => k.places.get(p));
      o = { of: k, rules: rules.some((r) => r !== undefined) ? rules : null };
      odds.set(s.places, o);
    }
    this.odd = o.rules;
  }
  private mates(): readonly Mate[] {
    const had = crews.get(this.s.people);
    if (had?.of === this.k) return had.mates;
    const mates = this.s.people.flatMap((p) => { const d = this.k.people.get(p.id); return d ? [{ id: p.id, d, asks: false }, ...(d.asks ? [{ id: p.id, d: d.asks.d, asks: true }] : [])] : []; });
    crews.set(this.s.people, { of: this.k, mates });
    return mates;
  }

  /** The people whose words count now: all, but for what somebody is excused from. */
  private get crew(): readonly Mate[] {
    const all = this.aboard;
    if (all.length === 0) return all;
    // It is asked for with every number: nearly always nobody is held, and then nothing is made for the answer.
    let lapped = false;
    for (const a of this.s.arms) if (a.on !== null && (a.on.charCodeAt(0) === 113 || a.also.length > 0)) lapped = true;
    if (!lapped) return all;
    const lap = this.s.arms.filter((a) => a.on !== null && heldBy(a).some((id) => id.charCodeAt(0) === 113));
    if (lap.length === 0) return all;
    return all.filter((m) => !m.asks || !lap.some((a) => holds(a, `q${m.id}`) && this.defs(a).some((d) => d.on.excuses?.(this, a, d.n, m.id))));
  }

  // -------------------------------------------------------------------------
  // Asking and telling.

  def(a: Pick<Card, "card" | "way">): Def {
    const kit = this.k.parts.get(a.card);
    if (kit === undefined) throw new Error(`no part "${a.card}"`);
    return a.way === null ? kit.base : kit[a.way];
  }
  kind(f: SeenFoe): Kind {
    return kindIn(this.k, this.s, f.kind, f.memo["blood"]) as Kind;
  }
  /** The records whose words a hand has: its part's, what it has learned, its place's. */
  /** Whether something comes of it that this hand takes over what another has: by its own words, or by somebody's aboard. */
  relieves(a: Hand): boolean { return this.defs(a).some((d) => d.on.passed !== undefined) || this.crew.some((m) => m.d.on.passed !== undefined); }
  private defs(a: Hand): readonly Def[] {
    const d = this.def(a);
    const place = this.odd === null || a.at < 0 ? undefined : this.odd[a.at];
    if (a.learned.length === 0 && place === undefined) return d.alone;
    return [...d.alone, ...a.learned.flatMap((l) => this.def(l).alone), ...(place ? [place] : [])];
  }
  /** How often a person does what they do: once more for each hand that holds them. */
  private times(m: Mate): number {
    let n = 1;
    if (m.asks) return n;
    for (const a of this.s.arms) if (a.on !== null && (a.on.charCodeAt(0) === 113 || a.also.length > 0) && holds(a, `q${m.id}`)) n++;
    return n;
  }
  /** Calls one hook. What it changes stands in the events after whose words did it. */
  private call(d: Def, h: keyof Any, a: Hand | Card | null, who: string | null, x?: unknown, y?: unknown, z?: unknown): unknown {
    const hook = d.on[h] as ((...args: readonly unknown[]) => unknown) | undefined;
    if (hook === undefined) return undefined;
    if (!this.lit()) return undefined;
    const from = this.ev.length;
    const out = hook(this, a, d.n, x, y, z);
    if (this.ev.length > from) this.ev.splice(from, 0, who === null ? { t: "part", arm: (a as Hand).id, card: d.id } : { t: "person", id: who, /* so much of what follows is their doing */ many: this.ev.length - from });
    return out;
  }
  private lit(): boolean {
    if (--this.fuse >= 0) return true;
    if (this.fuse === -1) this.ev.push({ t: "fuse" });
    return false;
  }
  private foeCall(f: Foe, h: keyof FoeHooks, x?: unknown, y?: unknown, z?: unknown): unknown {
    const k = this.kind(f);
    const hook = k.hooks[h] as ((...args: readonly unknown[]) => unknown) | undefined;
    if (hook === undefined || !this.lit()) return undefined;
    const from = this.ev.length, doer = this.doer;
    this.doer = f.kind;
    const out = hook(this, f, k.n, x, y, z);
    this.doer = doer;
    if (this.ev.length > from) this.ev.splice(from, 0, { t: "foe", id: f.id });
    return out;
  }
  private crewCall(h: keyof Any, a: Hand | null, x?: unknown, y?: unknown, z?: unknown): unknown {
    let out: unknown;
    for (const m of this.crew) if (m.d.on[h] !== undefined) for (let i = this.times(m); i > 0; i--) out = this.call(m.d, h, a, m.id, x, y, z) || out;
    return out;
  }
  /** A moment of one hand's: itself, her other hands (`other`), the people. */
  private moment(h: keyof Any, a: Hand, x?: unknown, y?: unknown, other?: keyof Any, z?: unknown): unknown {
    let out: unknown;
    for (const d of this.defs(a)) out = this.call(d, h, a, null, x, y, z) || out;
    if (other !== undefined) for (const b of this.s.arms.slice()) if (b !== a && this.s.arms.includes(b)) for (const d of this.defs(b)) this.call(d, other, b, null, a, x);
    return this.crewCall(h, a, x, y, z) || out;
  }
  /** A moment that is nobody's: every hand, then the people. True when anybody answered so. */
  private all(h: keyof Any, x?: unknown, y?: unknown, z?: unknown): unknown {
    let out: unknown;
    for (const a of this.s.arms.slice()) if (this.s.arms.includes(a)) for (const d of this.defs(a)) out = this.call(d, h, a, null, x, y, z) || out;
    return this.crewCall(h, null, x, y, z) || out;
  }
  private foesAll(h: keyof FoeHooks, x?: unknown): void {
    for (const f of this.s.foes.slice()) if (this.s.foes.includes(f)) this.foeCall(f, h, x);
  }
  /** Asks the cards that lie, until one has answered. */
  private stir(m: Stir): void {
    for (const where of ["gone", "deck"] as const) {
      for (const card of this.s[where].slice()) {
        const d = this.def(card);
        if (d.on.lying !== undefined && this.s[where].includes(card) && this.call(d, "lying", card, null, m, where) === true) return;
      }
    }
  }

  // -------------------------------------------------------------------------
  // Looking.

  foe(id: string | null): Foe | undefined {
    if (id !== null) for (const f of this.s.foes) if (f.id === id) return f;
    return undefined;
  }
  thing(id: string | null): Thing | undefined {
    if (id !== null) for (const x of this.s.things) if (x.id === id) return x;
    return undefined;
  }
  hand(id: string | null): Arm | undefined {
    if (id !== null) for (const a of this.s.arms) if (a.id === id) return a;
    return undefined;
  }
  hers(): (Arm | Card)[] {
    const { arms, deck, gone, later, things } = this.s;
    return [...arms, ...deck, ...gone, ...later, ...things.flatMap((x) => x.card ?? [])];
  }
  holders(id: string): Arm[] {
    return this.s.arms.filter((a) => holds(a, id));
  }
  private isHeld(id: string): boolean {
    for (const a of this.s.arms) if (holds(a, id)) return true;
    return false;
  }
  held(a: Hand): readonly string[] {
    return heldBy(a);
  }
  power(a: Hand, on: string | null = a.on): number {
    let g = a.grip;
    for (const b of this.s.arms) for (const d of this.defs(b)) if (d.on.counts !== undefined) g = d.on.counts(this, b, d.n, g, a);
    for (const d of this.defs(a)) if (d.on.power !== undefined) g = d.on.power(this, a, d.n, g, on);
    for (const b of this.s.arms) if (b !== a) for (const d of this.defs(b)) if (d.on.lend !== undefined) g = d.on.lend(this, b, d.n, g, a, on);
    for (const m of this.crew) if (m.d.on.power !== undefined) for (let i = this.times(m); i > 0; i--) g = m.d.on.power(this, a, m.d.n, g, on);
    // Asked of a hand that is not there yet: as if it were the first.
    const thin = on === null || on[0] !== "f" ? null : (this.foe(on)?.thin ?? null);
    if (thin === "" || thin === a.id) g *= RULES.thin;
    return Math.max(0, Math.floor(g));
  }
  gripOn(id: string): number {
    let g = 0;
    for (const a of this.s.arms) if (this.grips(a, id)) g += this.power(a, id);
    return g + this.moored(id);
  }
  /** Where her Swarmers go, and how many: by a ship's id, `w0` to `w4`, or `her` for those that only give blood. */
  swarm(): ReadonlyMap<string, number> {
    const { s } = this;
    if (this.sent !== null) return this.sent;
    const n = s.battle === undefined || this.sending ? 0 : swarmersAt(s.lights);
    if (n <= 0) return NOBODY;
    this.sending = true;
    const aim = this.aimsAt(), field: Field = {
      // Only of the one they are sent to is it asked what holds it.
      ships: s.foes.map((f) => { const pull = f.id === aim ? this.pullOf(f) : 0; return { id: f.id, holds: pull >= NEVER ? null : pull }; }),
      wounds: s.wounds.flatMap((w, r) => (w.n > 0 ? [{ id: `w${r}`, n: w.n }] : [])), lacks: Math.max(0, s.max - s.blood),
    };
    this.sending = false;
    return spread(n, aim, field);
  }
  swarmOn(id: string): number { return this.s.battle === undefined ? 0 : (this.swarm().get(id) ?? 0); }
  /** Where they are sent: what she said, as long as it is there, then she herself for a wound that has closed, and the first ship for one that is gone. */
  aimsAt(): string {
    const { s } = this, aim = s.battle?.aim ?? "";
    if (aim === HER || this.foe(aim) || (aim.charCodeAt(0) === 119 && (s.wounds[ribOf(aim)]?.n ?? 0) > 0)) return aim;
    return aim.charCodeAt(0) === 119 ? HER : (s.foes[0]?.id ?? HER);
  }
  /** What holds a foe without a hand. */
  private moored(id: string): number {
    const f = this.foe(id);
    let g = f ? this.swarmOn(id) : 0;
    if (f) for (const m of this.crew) g += m.d.on.moors?.(this, null, m.d.n, f) ?? 0;
    return g;
  }
  pullOf(f: SeenFoe): number {
    let p = f.pull;
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.pull !== undefined) p = d.on.pull(this, a, d.n, p, f);
    for (const m of this.crew) if (m.d.on.pull !== undefined) for (let i = this.times(m); i > 0; i--) p = m.d.on.pull(this, null, m.d.n, p, f);
    if (p < NEVER) for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.pullMost !== undefined) p = Math.min(p, d.on.pullMost(this, a, d.n, f));
    const k = this.kind(f);
    if (this.guarded(f)) return Math.max(p, GUARDED);
    return Math.max(0, k.hooks.pull === undefined ? p : k.hooks.pull(this, f, k.n, p));
  }
  /** Another ship says that nothing catches it. */
  private guarded(f: SeenFoe): boolean { return this.s.foes.some((g) => g.id !== f.id && this.kind(g).hooks.guards?.(this, g, this.kind(g).n, f) === true); }
  caught(f: SeenFoe, without: readonly string[] = NONE): boolean {
    const barred = this.guarded(f); let yes = f.kept > 0 && !barred;
    if (this.asking.includes(f.id)) return yes;
    this.asking.push(f.id);
    if (!yes) {
      let g = this.moored(f.id);
      let held = g > 0;
      for (const a of this.s.arms) {
        if (!this.grips(a, f.id) || without.includes(a.id)) continue;
        held = true;
        // Nor does a part that catches by itself: a Ship Hook caught what "can't be caught" stood over (found by a player, 2026-12-28).
        if (!barred) {
          for (const d of this.defs(a)) if (d.on.catches?.(this, a, d.n, f)) yes = true;
          for (const m of this.crew) if (m.d.on.catches?.(this, a, m.d.n, f)) yes = true;
        }
        if (yes) break;
        g += this.power(a, f.id);
      }
      yes ||= held && g >= this.pullOf(f);
    }
    this.asking.pop();
    const k = this.kind(f);
    return k.hooks.caught === undefined ? yes : k.hooks.caught(this, f, k.n, yes);
  }
  stayed(f: SeenFoe): boolean {
    return this.locked?.has(f.id) !== false && this.caught(f);
  }
  /** Caught as the turn ended, whatever has let go or caught it since. */
  private wasCaught(f: Foe): boolean {
    return this.locked?.has(f.id) === true;
  }
  /** Whether a foe can stand in front of this rib now, or of the one it has. */
  private standing(f: Foe, rib = f.rib, caught = this.caught(f)): boolean {
    if (caught) return true;
    if (rib !== null) for (const a of this.s.arms) if (holds(a, f.id)) for (const d of this.defs(a)) if (d.on.stands?.(this, a, d.n, f.id, rib)) return true;
    return false;
  }
  /** What stands at a rib itself. */
  private at(rib: number): Thing | Foe | undefined {
    for (const x of this.s.things) if (x.rib === rib && (x.stands || this.isHeld(x.id))) return x;
    for (const f of this.s.foes) if (f.rib === rib && this.standing(f)) return f;
    return undefined;
  }
  /** What a shot at a rib meets: what stands there, or what covers it from beside. */
  front(rib: number): Thing | Foe | undefined {
    const x = this.at(rib);
    if (x) return x;
    for (const a of this.s.arms) if (a.on !== null) for (const d of this.defs(a)) if (d.on.covers !== undefined) for (const id of heldBy(a)) if (d.on.covers(this, a, d.n, id, rib)) return this.thing(id) ?? this.foe(id);
    return undefined;
  }
  private mayStand(id: string, rib: number): boolean {
    return this.keepsOff(id, rib) === null;
  }
  /** What is known to come down on a rib as this turn ends: the missiles that land there, the blows that go there, and a ship that goes off there. A container goes to a missile and to a Fuse as it does to a blow (asked for so, 2026-12-24). */
  private comesAt(rib: number): number {
    const { s } = this;
    let n = 0;
    for (const x of s.things) if (x.land === rib && x.air <= 0) n += x.n;
    for (const f of s.foes) {
      if (f.still > 0) continue;
      const caught = this.caught(f);
      for (const a of f.acts) {
        if ((a.t !== "shot" && a.t !== "blast") || (a.in ?? 0) > 0 || (caught && a.always !== true)) continue;
        const other = this.foe(a.if ?? null);
        if (a.if !== undefined && (other === undefined || this.caught(other))) continue;
        const at = a.t === "blast" ? (f.rib ?? a.rib) : typeof a.rib === "number" ? this.aimedAt(a.rib, f) : this.drawnTo(f);
        if (at === rib) n += a.n ?? 0;
      }
    }
    return n;
  }
  /** Where a container stands that is taken from her back: before the rib it lay at, unless nothing comes there and another is hit with nothing before it: no second drag is needed for that (asked for so by a tester, 2026-12-22). */
  private shield(id: string, home: number): number | null {
    const own = this.at(home) === undefined ? home : null;
    if (own !== null && this.comesAt(own) > 0) return own;
    let worst = own, most = 0;
    for (let r = 0; r < this.s.wounds.length; r++) {
      const n = this.comesAt(r);
      if (n > most && this.front(r) === undefined && this.mayStand(id, r)) { most = n; worst = r; }
    }
    return worst;
  }
  /** Where no hand that holds this may ever throw it: one of those hands, and whoever aboard says so, or null where the hand's own words do. */
  neverThrown(id: string): { readonly hand: Arm; readonly who: string | null } | null {
    let first: { readonly hand: Arm; readonly who: string | null } | null = null;
    for (const a of this.holders(id)) {
      const own = this.defs(a).some((d) => d.on.throws?.(this, a, d.n, id) === false), who = this.crew.find((m) => m.d.on.throws?.(this, a, m.d.n, id) === false)?.id ?? null;
      if (!own && who === null) return null;
      first ??= { hand: a, who: own ? null : who };
    }
    return first;
  }
  /** Whoever aboard lets this hand take no hold of this; null: nobody. */
  keepsFrom(a: Arm, id: string): string | null { return this.crew.find((m) => m.d.on.canGrab?.(this, a, m.d.n, id) === false)?.id ?? null; }
  /** Whose words keep this from standing before that rib: a hand's (its id; what it holds) or somebody's aboard. Null: nobody's. */
  keepsOff(id: string, rib: number): string | null {
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.canStand?.(this, a, d.n, id, rib) === false) return a.id;
    return this.crew.find((m) => m.d.on.canStand?.(this, null, m.d.n, id, rib) === false)?.id ?? null;
  }
  openWounds(): readonly number[] {
    const out: number[] = [];
    this.s.wounds.forEach((w, r) => { if (w.n > 0 && !this.isHeld(`w${r}`)) out.push(r); });
    return out;
  }
  bareRib(): number | null {
    let bare: number | null = null;
    for (const r of [2, 1, 3, 0, 4]) {
      if ((this.s.wounds[r] as Wound).n > 0) continue;
      if (this.front(r) === undefined) return r;
      bare ??= r;
    }
    return bare;
  }
  adrift(): readonly Thing[] {
    return this.s.things.filter((x) => x.left !== null && !x.stands && x.card === null && !this.isHeld(x.id));
  }
  back(): readonly Thing[] {
    return this.s.things.filter((x) => x.home !== null && x.kind === "crate");
  }
  /** What the wound at a rib would bleed now. */
  bleedOf(r: number): number {
    let b = (this.s.wounds[r] as Wound).n;
    if (b <= 0) return 0;
    for (const a of this.s.arms) if (holds(a, `w${r}`)) for (const d of this.defs(a)) if (d.on.bleeds !== undefined) b = d.on.bleeds(this, a, d.n, b, r);
    for (const m of this.crew) if (m.d.on.bleeds !== undefined) for (let i = this.times(m); i > 0; i--) b = m.d.on.bleeds(this, null, m.d.n, b, r);
    const x = this.front(r);
    if (x && "stands" in x && x.stands && x.memo["dry"] === 1) b = 0;
    return Math.max(0, Math.floor(b));
  }
  bleeding(): number {
    return this.s.wounds.reduce((n, _, r) => n + this.bleedOf(r), 0);
  }
  /** The last that was put into its bay. */
  private top(x: Thing): boolean {
    let last = x;
    for (const y of this.s.things) if (y.home === x.home) last = y;
    return last === x;
  }
  hulled(f: SeenFoe): boolean { return this.kind(f).counted !== true; }
  /** The hull that stands at it: of a ship in pieces, what is left of the one this turn can break. Four of five who had not played this game took that for all of it, and did not see why another ship was struck (found 2026-12-26). With that piece gone nothing hurts it this turn, and it comes last. */
  private shown(f: Foe): number { const it = piecesOf(this.kind(f), f); return it === null ? f.hull : it.left > 0 ? it.left : 1e6 + f.hull; }
  weakest(not?: string): Foe | undefined {
    return this.s.foes.filter((f) => this.hulled(f)).reduce<Foe | undefined>((p, q) => { if (q.id === not) return p; const [a, b] = [p === undefined ? Infinity : this.shown(p), this.shown(q)]; return p !== undefined && (b > a || (b === a && q.slot > p.slot)) ? p : q; }, undefined);
  }
  nextFoe(id: string, among: (f: SeenFoe) => boolean = () => true): Foe | undefined {
    const at = this.foe(id)?.slot ?? -1;
    const rest = this.s.foes.filter((f) => f.id !== id && among(f)).sort((a, b) => a.slot - b.slot);
    return rest.find((f) => f.slot > at) ?? rest[0];
  }
  emptyHands(): readonly Arm[] {
    return this.s.arms.filter((a) => a.on === null);
  }
  placesOf(a: Hand): number {
    if (a.memo["free"] === 1 && a.on !== null) return 0;
    let p = this.def(a).places;
    for (const d of this.defs(a)) if (d.on.places !== undefined) p = d.on.places(this, a, d.n, p);
    for (const b of this.s.arms) if (b !== a) for (const d of this.defs(b)) if (d.on.placesOther !== undefined) p = d.on.placesOther(this, b, d.n, p, a);
    for (const m of this.crew) if (m.d.on.places !== undefined) p = m.d.on.places(this, a, m.d.n, p);
    return Math.max(0, p);
  }
  taken(): number {
    let n = 0;
    for (const a of this.s.arms) n += this.placesOf(a);
    for (const x of this.s.things) if (x.card !== null && !(x.memo["free"] === 1 && this.isHeld(x.id))) n++;
    return n;
  }
  part(id: string): Part {
    const p = this.k.book.parts[id];
    if (p === undefined) throw new Error(`no part "${id}"`);
    return p;
  }
  own(x: SeenThing): number {
    const one = (what: string): number => (what === "crate" ? RULES.crate : (this.k.foes.get(what)?.wreck ?? 0));
    if (x.bag.length > 0) return x.bag.reduce((n, what) => n + one(what), 0);
    return x.kind === "crate" ? RULES.crate : x.kind === "wreck" && x.of !== null ? one(x.of) : x.n;
  }
  largest(): { readonly of: string; readonly wreck: number } | undefined {
    return (this.s.beaten ?? NONE).flatMap((of) => { const { wreck = 0, hull = 0 } = this.k.foes.get(of) ?? {}; return wreck > 0 ? [{ of, wreck, hull }] : []; }).sort((p, q) => q.wreck - p.wreck || q.hull - p.hull)[0];
  }
  roll(k: number): number {
    const { s } = this;
    this.showed = true;
    s.dice = (s.dice + 0x6d2b79f5) >>> 0;
    let t = s.dice;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % k;
  }
  private shuffle(a: Card[]): Card[] {
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.roll(i + 1);
      [a[i], a[j]] = [a[j] as Card, a[i] as Card];
    }
    return a;
  }
  private inPlay(a: Hand): boolean {
    return this.s.arms.includes(a as Arm);
  }

  // -------------------------------------------------------------------------
  // Hands opening and closing.

  /** A hand takes hold, with no act and nothing said. */
  private attach(a: Arm, id: string): void {
    if (a.memo["stowed"] !== undefined) { const { stowed: _, ...memo } = a.memo; a.memo = memo; }
    if (a.on === null) {
      a.on = id;
      a.turns = 0;
    } else a.also = [...a.also, id];
    const f = this.foe(id);
    if (f?.thin === "") f.thin = a.id;
    const x = this.thing(id);
    if (!x) return;
    x.left = null;
    x.land = null;
    x.stands = false;
    if (x.home !== null) {
      const { home } = x, rack = racksIn(this.s).get(id);
      x.home = null;
      if (rack !== undefined) x.rack = rack;
      x.rib = this.shield(id, home);
    }
    if (x.rib !== null && !this.mayStand(id, x.rib)) x.rib = null;
  }
  swap(a: Hand, from: string, to: string): void {
    if (!this.inPlay(a) || !holds(a, from) || !this.there(to) || !this.lets(to, a)) return;
    this.trade(a as Arm, from, to);
    this.settle(from);
    this.ev.push({ t: "give", arm: a.id, to });
  }
  private detach(a: Arm, id: string): void {
    if (a.on === id) {
      a.on = a.also[0] ?? null;
      a.also = a.also.length > 1 ? a.also.slice(1) : NONE;
    } else a.also = a.also.filter((x) => x !== id);
    const f = this.foe(id);
    if (f?.thin === a.id) f.thin = null;
  }
  /** What a hand held is something else now. */
  private trade(a: Arm, from: string, to: string): void {
    const at = a.on === from ? 0 : a.also.indexOf(from) + 1;
    this.detach(a, from);
    const rest = heldBy(a);
    a.on = null;
    a.also = NONE;
    this.attach(a, to);
    if (rest.length > 0) [a.on, ...a.also] = [...rest.slice(0, at), to, ...rest.slice(at)] as [string, ...string[]];
    a.turns = 0;
  }
  /** A hand lets go of some of what it holds. Of all of it, and it is limp. */
  private release(a: Arm, ids: readonly string[], why: Why): void {
    const { s } = this;
    const lets = ids.filter((id) => holds(a, id)).map((id) => this.letting(a, id, why));
    if (lets.length === 0) return;
    for (const l of lets) this.detach(a, l.id);
    if (a.on === null) {
      a.turns = 0;
      a.limp = true;
      // What it was to throw as the next turn begins has gone out of it.
      if (a.waits !== null) this.ev.push({ t: "toolate", arm: a.id, key: a.waits });
      a.waits = null;
    }
    for (const l of lets) this.ev.push({ t: "letgo", arm: a.id, from: l.id, why });
    if (a.on === null) for (const b of s.arms.slice()) if (holds(b, a.id)) this.release(b, [a.id], "gone");
    for (const l of lets) l.last = this.settle(l.id, why === "drop" ? a : undefined);
    if (a.on === null) this.letOnce(a);
    for (const l of lets) {
      this.moment("letGo", a, l, undefined, "otherLetGo");
      const f = this.foe(l.id);
      if (f) this.foeCall(f, "letGo", a, l);
      this.stir({ t: "letGo", hand: a, l });
    }
  }
  /** What a hand lets go of, as it is before it does. */
  private letting(a: Arm, id: string, why: Why): { -readonly [P in keyof Let]: Let[P] } {
    const f = this.foe(id);
    const rib = f?.rib ?? this.thing(id)?.rib ?? (id.charCodeAt(0) === 119 ? ribOf(id) : null);
    return { id, why, grip: why === "slip" ? 0 : this.power(a, id), rib, caught: f !== undefined && (this.were?.has(f.id) === true || this.caught(f)), tame: f?.tame ?? false, last: false };
  }
  /** One more hand that has let go, or thrown: each is one in a turn. */
  private letOnce(a: Arm): void {
    const { s } = this;
    if (s.letBy.includes(a.id)) return;
    s.letBy = [...s.letBy, a.id];
    s.now.let++;
    s.lets = (s.lets ?? 0) + 1;
  }
  /** A hand that has thrown and has let go of nothing, for what it threw is back in it, or was a hand that nobody held. To all the others it is a throw like any (asked for so, 2026-12-24). */
  private threwOnly(a: Arm, id: string): void {
    a.acted = a.threw = true;
    this.letOnce(a);
    const l = this.letting(a, id, "throw");
    for (const b of this.s.arms.slice()) if (b !== a && this.s.arms.includes(b)) for (const d of this.defs(b)) this.call(d, "otherLetGo", b, null, a, l);
    this.stir({ t: "letGo", hand: a, l });
  }
  private adrifts(x: Thing, opened?: Arm): void {
    if (x.id === this.going || x.left === null || x.stands || this.isHeld(x.id)) return;
    this.all("drifts", x, opened);
  }
  /** What nobody holds any more drifts, or is loose. Answers whether that is so. */
  private settle(id: string, opened?: Arm): boolean {
    if (this.isHeld(id)) return false;
    const x = this.thing(id);
    if (x && !x.stands && x.home === null && x.land === null) {
      x.rib = null;
      x.left = RULES.drift;
      x.held = 0;
      this.adrifts(x, opened);
    }
    const f = this.foe(id);
    // Swarmers hold it where a hand has set it down (asked for so by the owner, 2026-12-26).
    if (f && !this.swarmed(f)) {
      f.rib = null;
      f.tame = false;
    }
    return true;
  }
  /** Whether her Swarmers have a part in holding it, and it is held. */
  private swarmed(f: Foe): boolean {
    return this.swarmOn(f.id) > 0 && this.caught(f);
  }
  give(a: Hand, id: string): void {
    if (this.lets(id, a)) this.puts(a, id);
  }
  /** The same, for whoever lays out a board: nobody is asked. */
  puts(a: Hand, id: string): void {
    if (!this.inPlay(a) || holds(a, id) || a.id === id || !this.there(id)) return;
    this.attach(a as Arm, id);
    this.ev.push({ t: "give", arm: a.id, to: id });
  }
  /** Where a ship says that no hand gets hold of it, or of another, no part's words bring one there either: its line has no exception (a player met one, 2026-12-24). */
  lets(id: string, a: Hand): boolean {
    const f = this.foe(id);
    return f === undefined || !this.s.foes.some((g) => { const k = this.kind(g); return k.hooks.canGrab?.(this, g, k.n, f, a) === false; });
  }
  /** Whether an id is something a hand could be on. */
  private there(id: string): boolean {
    switch (id[0]) {
      case "f": return this.foe(id) !== undefined;
      case "a": return this.hand(id) !== undefined || this.s.gone.some((c) => c.id === id);
      case "w": return (this.s.wounds[ribOf(id)]?.n ?? 0) > 0;
      case "r": return this.s.wounds[ribOf(id)] !== undefined;
      case "x": return this.shot(id) !== undefined;
      case "o": return this.s.gone.length > 0;
      case "d": return this.s.deck.length > 0;
      case "q": return this.aboard.some((m) => m.id === id.slice(1));
      default: return this.thing(id) !== undefined;
    }
  }
  /** The shot an id like xf2.0 means. One that has been lowered to nothing is none: a hand held a missile of 0 (2026-12-24). */
  private shot(id: string): { f: Foe; i: number; act: Act } | undefined {
    const dot = id.indexOf(".");
    const f = this.foe(id.slice(1, dot));
    const i = Number(id.slice(dot + 1));
    const act = f?.acts[i];
    return f && act?.t === "shot" && (act.n ?? 0) > 0 ? { f, i, act } : undefined;
  }
  letGo(a: Hand, why: Why = "made", id?: string): void {
    if (!this.inPlay(a) || (why === "made" && !this.opens(a))) return;
    this.release(a as Arm, id === undefined ? heldBy(a) : [id], why);
  }
  private opens(a: Hand): boolean {
    return this.defs(a).every((d) => d.on.canDrop?.(this, a, d.n) ?? true) && this.crew.every((m) => m.d.on.canDrop?.(this, a, m.d.n) ?? true);
  }

  // -------------------------------------------------------------------------
  // Foes.

  hurt(g: SeenFoe, x: number, by: Hand | string, whole = x, squeeze = by === "hands"): number {
    const f = g as Foe;
    const { s } = this;
    if (!s.foes.includes(f)) return 0;
    const who = typeof by === "string" ? by : by.id;
    let y = x;
    for (const a of s.arms) if (holds(a, f.id)) for (const d of this.defs(a)) if (d.on.hurts !== undefined) y = d.on.hurts(this, a, d.n, y, f, who);
    for (const m of this.crew) if (m.d.on.hurts !== undefined) for (let i = this.times(m); i > 0; i--) y = m.d.on.hurts(this, null, m.d.n, y, f, who);
    const k = this.kind(f);
    if (k.hooks.felt !== undefined) this.foeCall(f, "felt", y, squeeze ? "hands" : who);
    if (k.hooks.hurts !== undefined) y = k.hooks.hurts(this, f, k.n, y, who, Math.max(y, whole));
    y = Math.max(0, Math.floor(y));
    if (k.pieces !== undefined) y = Math.min(y, f.hull - leastHull(k, f));
    f.hull -= y;
    f.lost += y;
    if (y > 0) f.hurt = true;
    // Two of them come a long way, and are seen before they land: the city's fire, and she herself.
    if (who === "city" || who === "ram") this.ev.push({ t: who, to: f.id, n: y });
    this.hurts.push([who, f.id]);
    this.ev.push({ t: "hurt", id: f.id, n: y, by: who, left: Math.max(0, f.hull) });
    const was = this.squeezing;
    this.squeezing = squeeze;
    if (y > 0) {
      for (const a of s.arms.slice()) if (holds(a, f.id) && this.inPlay(a)) {
        for (const d of this.defs(a)) this.call(d, "hurtHeld", a, null, f, y, who);
        this.crewCall("hurtHeld", a, f, y, who);
      }
      this.all("anyHurt", f, y, who);
      if (s.foes.includes(f)) this.foeCall(f, "hurt", y, who);
    }
    this.squeezing = was;
    if (f.hull <= 0) this.breaks(f, who);
    return y;
  }
  /** A foe breaks. Held, its wreck stays in the strongest hand; otherwise it drifts. */
  private breaks(f: Foe, by: string): void {
    const { s } = this;
    if (!s.foes.includes(f)) return;
    const turns = Number(this.foeCall(f, "rises") ?? 0);
    if (turns > 0) return this.fallsBack(f, turns);
    const hs = this.holders(f.id).map((a) => ({ a, g: this.power(a, f.id) })).sort((p, q) => q.g - p.g).map((h) => h.a);
    const worth = this.kind(f).wreck;
    this.spill(f, true);
    s.foes.splice(s.foes.indexOf(f), 1);
    for (const a of s.arms) if (a.stuck === f.id) a.stuck = null;
    const w = worth > 0 ? this.make("wreck", worth, f.kind) : null;
    if (w) w.plan = f.acts;
    const [first, ...rest] = hs;
    this.ev.push({ t: "break", id: f.id, wreck: w?.id ?? null, n: worth, ...(first && w ? { arm: first.id } : {}) });
    if (this.ending && w && first === undefined) this.fell.push(w.id);
    if (first) {
      if (w) w.rib = f.rib;
      for (const a of rest) this.release(a, [f.id], "gone");
      if (w && this.ending) this.broke.add(first.id);
      if (w) this.trade(first, f.id, w.id);
      else this.release(first, [f.id], "gone");
    } else if (w) this.adrifts(w);
    const what: Broken = { id: f.id, kind: "foe", of: f.kind, n: worth, rib: f.rib, by, wreck: w?.id ?? null, pull: f.pull, most: f.most, hands: hs.length, slot: f.slot };
    this.broken(hs, what);
    this.foeCall(f, "broke", what);
    if (this.kind(f).storms !== undefined) this.flees(f.id);
  }
  /** The flagship is gone: whoever is left turns and runs, and nobody comes any more. One broke it, did not know whether that wins, and bled to death before the two that were left (a player, 2026-12-27). */
  private flees(by: string): void {
    const { s } = this;
    if (s.battle === undefined) return;
    const all = s.foes.map((f) => f.id);
    s.comes = [];
    this.ev.push({ t: "flees", id: by, to: all, why: "broken" });
    for (const id of all) { const f = this.foe(id) as Foe | undefined; if (f) { this.spill(f, true); this.leave(f); } }
  }
  /** It breaks, and will be back whole: its place is kept, and nobody has anything of it. */
  private fallsBack(f: Foe, turns: number): void {
    const { s } = this;
    this.spill(f, true);
    s.foes.splice(s.foes.indexOf(f), 1);
    for (const a of s.arms) if (a.stuck === f.id) a.stuck = null;
    this.ev.push({ t: "break", id: f.id, wreck: null, n: 0, back: turns });
    for (const a of this.holders(f.id)) this.release(a, [f.id], "gone");
    s.comes = [...(s.comes ?? NONE), { kind: f.kind, in: turns, slot: f.slot, again: f.id }].sort((a, b) => a.slot - b.slot);
  }
  staysBroken(slot: number): void {
    const { s } = this, x = (s.comes ?? NONE).find((y) => y.again !== undefined && y.slot === slot), k = x && kindIn(this.k, s, x.kind);
    if (x?.again === undefined || k === undefined) return;
    s.comes = (s.comes ?? NONE).filter((y) => y !== x);
    const w = k.wreck > 0 ? this.make("wreck", k.wreck, x.kind) : null;
    if (w) this.adrifts(w);
    this.broken([], { id: x.again, kind: "foe", of: x.kind, n: k.wreck, rib: null, by: "", wreck: w?.id ?? null, pull: k.pull, most: 0, hands: 0 });
  }
  breakFoe(f: SeenFoe, by: Hand | string): void {
    this.breaks(f as Foe, typeof by === "string" ? by : by.id);
  }
  private broken(hs: readonly Arm[], what: Broken): void {
    this.s.now.broke++;
    for (const a of hs) if (this.inPlay(a)) this.moment("broke", a, what);
    this.all("anyBroke", what);
    this.foesAll("anyBroke", what);
    this.stir({ t: "broke", what });
  }
  mendFoe(f: SeenFoe, x: number): void {
    const y = Math.min(x, mendable(this.kind(f as Foe), f));
    if (y < x && y <= 0) return;
    (f as Foe).hull += y;
    this.ev.push({ t: "mend", id: f.id, n: y });
  }
  pull(f: SeenFoe, by: number): void {
    (f as Foe).pull = Math.max(0, f.pull + by);
    this.ev.push({ t: "pull", id: f.id, n: by, now: f.pull });
  }
  bleedFoe(f: SeenFoe, x: number): void {
    (f as Foe).bleeds = Math.max(0, f.bleeds + x);
    this.ev.push({ t: "bleeds", id: f.id, n: x, now: f.bleeds });
  }
  still(f: SeenFoe, turns: number): void {
    (f as Foe).still = Math.max(f.still, turns);
    this.ev.push({ t: "still", id: f.id, n: turns });
  }
  keep(f: SeenFoe, turns: number): void {
    (f as Foe).kept = Math.max(f.kept, turns);
    this.ev.push({ t: "keep", id: f.id, n: turns });
  }
  catches(f: SeenFoe): void {
    this.keep(f, 1);
    if (this.locked !== null && this.caught(f)) this.locked = new Set([...this.locked, f.id]);
  }
  weaken(g: SeenFoe, x: number): void {
    const f = g as Foe;
    f.weak += x;
    f.acts = f.acts.map((act) => ((act.rib !== undefined || act.t === "load") && act.n !== undefined ? { ...act, n: Math.max(0, act.n - x) } : act));
    this.ev.push({ t: "weaken", id: f.id, n: x });
  }
  loose(f: SeenFoe): void {
    for (const a of this.holders(f.id)) this.letGo(a, "made", f.id);
  }
  setActs(f: SeenFoe, acts: readonly Act[]): void {
    (f as Foe).acts = this.unseen() ? NONE : acts;
  }
  firesAt(f: SeenFoe | SeenThing, at?: SeenFoe): void {
    for (const act of "hull" in f ? f.acts : f.plan) {
      if ((act.t !== "shot" && act.t !== "lob" && act.t !== "blast") || !act.n || (act.in ?? 0) > 0) continue;
      const g = at === undefined ? this.weakest() : this.foe(at.id);
      if (!g) return;
      this.ev.push({ t: "gun", id: f.id, to: g.id, n: act.n });
      this.hurt(g, act.n, f.id);
    }
  }
  cross(rib: number, blows: readonly { readonly by: string; readonly at: string; readonly n: number }[]): void {
    for (const { by, at, n } of blows) this.ev.push({ t: "gun", id: by, to: at, n, rib });
    for (const { by, at, n } of blows) { const g = this.foe(at); if (g) this.hurt(g, n, by); }
  }
  enter(kind: string, /** The place that was kept for it. */ kept?: number, /** As it was to come: one that comes back for the blood it took says so. */ x?: Coming): Foe | undefined {
    const { s } = this;
    const blood = x?.blood, k = kindIn(this.k, this.s, kind, blood);
    if (!k) throw new Error(`no foe "${kind}"`);
    // Whoever waits behind the row has no place kept in it.
    const comes = (s.comes ?? NONE).filter((x) => x.slot < RULES.row), behind = kept !== undefined && kept >= RULES.row;
    if (s.foes.length + comes.length >= (behind ? RULES.row : RULES.foes)) return undefined;
    let slot = kept === undefined || behind ? 0 : kept;
    while (s.foes.some((f) => f.slot === slot) || comes.some((x) => x.slot === slot)) slot++;
    const f = newFoe(`f${s.next++}`, kind, k, slot, hullHere(k, s, x));
    if (s.turn > 1) f.since = s.turn;
    if (x !== undefined && blood !== undefined) f.memo = { blood, ...(x.harder === undefined ? {} : { harder: x.harder }), ...(x.armour === undefined ? {} : { armour: x.armour }), ...(x.turns === undefined ? {} : { turns: x.turns }) };
    s.foes.push(f);
    this.ev.push({ t: "enter", id: f.id, kind, ...(kept === undefined || kept === slot ? {} : { behind: kept }) });
    this.foeCall(f, "enter");
    return f;
  }
  comesIn(slot: number, turns: number, more: { readonly harder?: number; readonly armour?: number } = {}): void {
    this.s.comes = (this.s.comes ?? NONE).map((x) => (x.slot === slot ? { ...x, in: Math.max(0, turns), ...more } : x));
  }
  leave(g: SeenFoe): void {
    const f = g as Foe;
    const { s } = this;
    if (!s.foes.includes(f)) return;
    s.foes.splice(s.foes.indexOf(f), 1);
    for (const a of s.arms) if (a.stuck === f.id) a.stuck = null;
    this.ev.push({ t: "leave", id: f.id });
    for (const a of this.holders(f.id)) this.release(a, [f.id], "gone");
    // Swallowed whole, or made a hand of: it is gone all the same. Appeal only breaks with the last of its ships.
    if (this.kind(f).storms === "itself") this.flees(f.id);
  }
  swallow(a: Hand, g: SeenFoe): void {
    this.ev.push({ t: "swallow", id: g.id, arm: a.id, rib: g.rib });
    this.drops(g);
    this.leave(g);
  }
  seize(g: SeenFoe, y: SeenThing): void {
    const f = g as Foe;
    const x = y as Thing;
    if (!this.s.things.includes(x) || !this.s.foes.includes(f)) return;
    if (this.s.arms.some((a) => holds(a, x.id) && this.defs(a).some((d) => d.on.safe?.(this, a, d.n, x.id)))) return;
    const going = this.going;
    this.going = x.id;
    for (const a of this.holders(x.id)) this.release(a, [x.id], "gone");
    this.going = going;
    if (!this.s.things.includes(x)) return;
    this.s.things.splice(this.s.things.indexOf(x), 1);
    f.has = [...f.has, { ...x, rib: null, home: null, left: null, land: null, stands: false }];
    this.ev.push({ t: "seize", by: f.id, id: x.id });
  }
  drops(g: SeenFoe): void {
    this.spill(g as Foe, true);
  }
  /** What a foe has taken drifts; what it was given only when it breaks. */
  private spill(f: Foe, all: boolean): void {
    const out = f.has.filter((x) => all || x.memo["gift"] !== 1);
    if (out.length === 0) return;
    f.has = f.has.filter((x) => !out.includes(x));
    for (const x of out) {
      const y = { ...x, left: RULES.drift, held: 0 };
      this.s.things.push(y);
      this.ev.push({ t: "drops", by: f.id, id: x.id });
      this.adrifts(y);
    }
  }
  stick(a: Hand, f: SeenFoe | null): void {
    (a as Arm).stuck = f?.id ?? null;
    this.ev.push({ t: "stick", arm: a.id, by: f?.id ?? null });
  }
  out(a: Hand, turns: number): void {
    (a as Arm).out = Math.max(a.out, turns);
    this.ev.push({ t: "out", arm: a.id, n: turns });
  }

  // -------------------------------------------------------------------------
  // Her blood and her wounds.

  heal(x: number): number {
    const y = Math.max(0, Math.min(Math.floor(x), this.s.max - this.s.blood));
    if (y > 0) {
      this.s.blood += y;
      this.ev.push({ t: "drink", n: y });
    }
    return y;
  }
  lose(n: number): void {
    const x = Math.round(n);
    if (x <= 0) return;
    this.s.blood -= x;
    this.s.now.bled += x;
    this.costs(this.doer, x);
    this.ev.push({ t: "bleed", rib: null, n: x });
    this.all("bled", x);
  }
  private costs(kind: string | null | undefined, x: number): void {
    if (kind) this.s.cost = { ...this.s.cost, [kind]: (this.s.cost?.[kind] ?? 0) + x };
  }
  /** `of`: a blunt blow so large that a hand made this of. */
  wound(rib: number, x: number, by = "self", of: { readonly soft: string; readonly whole: number } | null = null): void {
    let y = x;
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.wounds !== undefined) y = d.on.wounds(this, a, d.n, y, rib, by);
    for (const m of this.crew) if (m.d.on.wounds !== undefined) for (let i = this.times(m); i > 0; i--) y = m.d.on.wounds(this, null, m.d.n, y, rib, by);
    y = Math.floor(y);
    const w = this.s.wounds[rib];
    if (y <= 0 || w === undefined) return;
    w.was = w.n === 0 ? y : Math.max(w.was, w.n + y);
    w.n += y;
    w.by = by;
    if (this.doer !== null) w.of = this.doer;
    this.s.now.wounded++;
    this.ev.push({ t: "wound", by, rib, n: y, now: w.n, ...of });
    this.all("wounded", rib, y, by);
  }
  close(rib: number, x: number): void {
    this.knit(rib, x, "part");
  }
  private knit(rib: number, x: number, by: "hands" | "part"): void {
    const w = this.s.wounds[rib];
    if (w === undefined || w.n <= 0) return;
    let y = x;
    for (const a of this.s.arms) if (holds(a, `w${rib}`)) for (const d of this.defs(a)) if (d.on.closes !== undefined) y = d.on.closes(this, a, d.n, y, rib, by);
    for (const m of this.crew) if (m.d.on.closes !== undefined) for (let i = this.times(m); i > 0; i--) y = m.d.on.closes(this, null, m.d.n, y, rib, by);
    y = Math.floor(y);
    if (y <= 0) return;
    this.s.now.knit = (this.s.now.knit ?? 0) + Math.min(w.n, y);
    w.n = Math.max(0, w.n - y);
    this.ev.push({ t: "knit", rib, n: y, left: w.n });
    if (w.n === 0) this.shut(rib);
  }
  /** A wound is closed: its hands let go, but for those whose part makes something of it. */
  private shut(rib: number): void {
    const w = this.s.wounds[rib] as Wound;
    const id = `w${rib}`;
    const was = w.was;
    const hs = this.holders(id);
    const makes = (a: Arm): boolean => this.defs(a).some((d) => d.on.closed !== undefined);
    this.s.now.closed++;
    for (const a of hs) if (!makes(a)) this.release(a, [id], "gone");
    for (const a of hs) {
      if (!makes(a) || !holds(a, id)) continue;
      const before = heldBy(a).length;
      this.detach(a, id);
      for (const d of this.defs(a)) this.call(d, "closed", a, null, rib, was);
      if (this.inPlay(a) && heldBy(a).length < before) {
        this.attach(a, id);
        this.release(a, [id], "gone");
      }
    }
    w.was = 0;
    delete w.of;
    for (const a of hs) if (this.inPlay(a)) this.crewCall("closed", a, rib, was);
    this.all("anyClosed", rib, was, hs.length > 0);
  }
  /** Whether a blow takes the blood at once, or opens a wound. */
  blunt(f: Foe, act: Act): boolean {
    return act.blunt ?? this.kind(f).blunt ?? false;
  }
  hit(rib: number, whole: number, by: string, blunt = false): void {
    const { s } = this;
    if (this.all("blanks", rib, whole, by) === true) return void this.ev.push({ t: "blank", by, rib, n: whole });
    const n = this.softer(rib, whole, by);
    if (n < whole) this.all("softened", whole - n, rib, by);
    if (n <= 0) return void this.ev.push({ t: "blank", by, rib, n: whole });
    const x = this.front(rib);
    let through = n;
    if (x) {
      const f = "hull" in x ? x : null;
      const loss = Math.min(f ? f.hull : (x as Thing).n, n);
      const h: Hit = { id: x.id, by, rib, n, loss, through: n - loss, met: new Set() };
      const hs = this.holders(x.id);
      for (const a of hs) for (const d of this.defs(a)) this.call(d, "stop", a, null, h);
      for (const a of s.arms.slice()) if (!hs.includes(a) && this.inPlay(a)) for (const d of this.defs(a)) this.call(d, "stopOther", a, null, h);
      this.crewCall("stop", null, h);
      through = Math.max(0, Math.floor(h.through));
      this.ev.push({ t: "block", by, rib, id: x.id, n: h.loss });
      if (f) {
        if (h.loss > 0) this.hurt(f, h.loss, by);
        else if (h.loss < 0) this.mendFoe(f, -h.loss);
      } else if (s.things.includes(x as Thing)) {
        (x as Thing).n -= h.loss;
        if ((x as Thing).n <= 0) this.smash(x as Thing, by);
      }
      for (const a of hs) if (this.inPlay(a)) this.moment("hitOnHeld", a, h);
      for (const a of s.arms.slice()) if (!hs.includes(a) && this.inPlay(a)) for (const d of this.defs(a)) this.call(d, "hitOnOther", a, null, h);
    }
    if (through <= 0) return;
    if (!blunt) return this.wound(rib, through, by);
    const soft = this.bruises(rib, through, by);
    if (soft !== null) {
      this.wound(rib, soft.n, by, { soft: soft.hand.id, whole: through });
      for (const d of this.defs(soft.hand)) this.call(d, "bruised", soft.hand, null, soft.n, rib, by);
      return;
    }
    this.ev.push({ t: "batter", by, rib, n: through });
    this.lose(through);
  }
  /** How large a blow of `x` still is as it lands there. */
  softer(rib: number, x: number, by: string): number {
    let y = x;
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.softens !== undefined) y = d.on.softens(this, a, d.n, y, rib, by);
    for (const m of this.crew) if (m.d.on.softens !== undefined) y = m.d.on.softens(this, null, m.d.n, y, rib, by);
    return Math.max(0, Math.floor(y));
  }
  /** The hand that makes a wound of a blunt blow of `x` there, and how large a one. Null: the blow takes the blood. */
  bruises(rib: number, x: number, by: string): { readonly hand: Arm; readonly n: number } | null {
    for (const hand of this.s.arms) for (const d of this.defs(hand)) {
      const n = Math.floor(d.on.bruises?.(this, hand, d.n, x, rib, by) ?? 0);
      if (n > 0) return { hand, n };
    }
    return null;
  }

  // -------------------------------------------------------------------------
  // Hands: coming, going, changing.

  /** Whether it is on a ship, or in a chain of hands that ends on one: there the whole chain is drawn out in the sky, and not in her row. */
  private outThere(a: Arm, deep = 0): boolean { return deep < 40 && heldBy(a).some((id) => { const b = this.hand(id); return b === undefined ? this.foe(id) !== undefined : this.outThere(b, deep + 1); }); }
  /** Fills her places from the deck. */
  private fill(upto: number): void {
    while (this.taken() < upto && this.s.arms.filter((a) => !this.outThere(a)).length < RULES.hands) if (!this.next()) return;
  }
  /** One new hand: from the deck, or as the place it goes to has it. */
  private next(): Arm | undefined {
    const { s } = this;
    const rule = this.odd?.[this.freePlace(1)];
    const c = rule?.on.fills?.(this, null, rule.n);
    if (c && s.gone.includes(c)) {
      s.gone.splice(s.gone.indexOf(c), 1);
      return this.play(c);
    }
    if (s.deck.length === 0) {
      if (s.gone.length === 0) return undefined;
      s.deck = this.shuffle(s.gone);
      s.gone = [];
      this.ev.push({ t: "shuffle" });
    }
    this.showed = true;
    return this.play(s.deck.pop() as Card);
  }
  /** The first place that is free; one that suits such a hand before the others. -1: none. */
  private freePlace(places: number): number {
    const { s } = this;
    let first = -1;
    for (let i = 0; i < s.places.length; i++) {
      if (s.arms.some((a) => a.at === i)) continue;
      const rule = this.odd?.[i];
      if (rule?.on.suits?.(this, null, rule.n, places)) return i;
      if (first < 0) first = i;
    }
    return first;
  }
  private play(c: Card, on?: string): Arm {
    const { s } = this;
    const d = this.def(c);
    const a: Arm = {
      id: c.id, uid: c.uid, card: c.card, way: c.way, plus: c.plus, learned: c.learned, ever: c.ever, grip: d.grip + c.plus, on: null, also: NONE, at: this.freePlace(d.places), turns: 0,
      acted: false, threw: false, limp: false, stuck: null, out: 0, waits: null, fresh: this.ending, memo: NOTHING,
    };
    s.arms.push(a);
    this.ev.push({ t: "draw", arm: a.id });
    if (on !== undefined) this.give(a, on);
    this.moment("drawn", a);
    return a;
  }
  draw(hands: number): readonly Arm[] {
    const out: Arm[] = [];
    for (let i = 0; i < hands; i++) {
      const a = this.next();
      if (!a) break;
      out.push(a);
    }
    return out;
  }
  asThing(h: Hand, x: number): Thing | undefined {
    const a = h as Arm;
    if (!this.inPlay(a)) return undefined;
    if (a.on !== null) this.release(a, heldBy(a), "made");
    this.s.arms.splice(this.s.arms.indexOf(a), 1);
    const y = this.made("scrap", x, null);
    y.card = cardOf(a);
    return y;
  }
  more(places: number, by: string): void {
    this.s.more += places;
    this.s.moreBy = by;
    this.ev.push({ t: "more", n: places, by });
  }
  born(card: string, how: { readonly grip?: number; readonly on?: string; readonly way?: Face; readonly lies?: "deck" | "gone" } = {}): Arm | undefined {
    const { s } = this;
    const c: Card = { id: `a${100 + s.next++}`, uid: null, card, way: how.way ?? null, plus: 0, learned: NONE, ever: NOTHING };
    this.ev.push({ t: "born", arm: c.id, card });
    if (how.lies === "deck") s.deck.splice(this.roll(s.deck.length + 1), 0, c);
    else if (how.lies === "gone") s.gone.push(c);
    if (how.lies !== undefined) return undefined;
    const a = this.play(how.grip === undefined ? c : { ...c, plus: how.grip - this.def(c).grip }, how.on);
    return a;
  }
  fetch(card: Card, on?: string): Arm | undefined {
    for (const where of [this.s.gone, this.s.deck]) {
      const i = where.indexOf(card);
      if (i < 0) continue;
      where.splice(i, 1);
      // Of two of a kind in the deck, which one it is hangs on the order nobody knows.
      if (where === this.s.deck && where.some((x) => x.card === card.card)) this.showed = true;
      return this.play(card, on);
    }
    return undefined;
  }
  away(h: Hand, to: "gone" | "out"): void {
    const a = h as Arm;
    const { s } = this;
    if (!this.inPlay(a)) return;
    if (a.on !== null) this.release(a, heldBy(a), "made");
    for (const b of this.holders(a.id)) this.release(b, [a.id], "gone");
    if (!this.inPlay(a)) return;
    s.arms.splice(s.arms.indexOf(a), 1);
    const lies = to === "gone" && !this.def(a).brief;
    this.ev.push({ t: lies ? "spent" : "out", arm: a.id });
    this.moment("spent", a);
    if (lies && this.ending) s.gone.push(cardOf(a));
    else if (lies) s.later = [...s.later, cardOf(a)];
    else if (!this.def(a).brief) s.flown = [...(s.flown ?? NONE), cardOf(a)];
  }
  grip(h: Hand, by: number): void {
    const a = h as Arm;
    if (by === 0 || !this.inPlay(a)) return;
    const were = this.were;
    if (a.grip + by <= 0) this.were ??= this.caughtNow();
    a.grip = Math.max(0, a.grip + by);
    this.ev.push({ t: "grip", arm: a.id, n: by, now: a.grip });
    if (a.grip === 0 && a.on !== null && (this.dragged === null || !holds(a, this.dragged))) this.slip(a);
    this.were = were;
  }
  /** Hands that are made to let go together: a ship they had caught between them is caught for each of them, whoever goes first. */
  together(letGo: () => void): void {
    const { were } = this;
    this.were ??= this.caughtNow();
    letGo();
    this.were = were;
  }
  private caughtNow(): ReadonlySet<string> {
    return new Set(this.s.foes.filter((f) => this.caught(f)).map((f) => f.id));
  }
  refresh(h: Hand): void {
    const a = h as Arm;
    const by = this.def(a).grip + a.plus - a.grip;
    if (by === 0 || !this.inPlay(a)) return;
    a.grip += by;
    this.ev.push({ t: "grip", arm: a.id, n: by, now: a.grip });
  }
  plus(h: Hand, by: number): void {
    (h as Arm).plus += by;
    this.grip(h, by);
  }
  tire(a: Hand, x: number): void {
    this.grip(a, -x);
  }
  private slip(a: Arm): void {
    const id = a.on as string;
    this.s.now.slip++;
    this.ev.push({ t: "slip", arm: a.id });
    if (this.moment("slip", a, id) === true) {
      if (a.grip <= 0) a.grip = 1;
      return;
    }
    if (this.inPlay(a) && a.on !== null) {
      this.stir({ t: "slip", hand: a, id });
      this.release(a, heldBy(a), "slip");
    }
  }
  rest(): void {
    this.s.rest = true;
    this.ev.push({ t: "rest" });
  }
  again(h: Hand): void {
    const a = h as Arm;
    a.acted = a.threw = a.limp = false;
    this.ev.push({ t: "again", arm: a.id });
  }
  squeeze(a: Hand, more = 0): void {
    for (const id of [...heldBy(a), ...this.tugged(a)]) if (this.inPlay(a) && this.grips(a, id)) { const g = this.power(a, id) + more, x = this.work(a as Arm, id, g); this.press1(id, x, gives(a.id, g, x)); }
  }
  become(h: Hand, card: string, way: Face): void {
    const a = h as Arm;
    a.card = card;
    a.way = way;
    a.grip = this.def(a).grip + a.plus;
    this.ev.push({ t: "become", arm: a.id, card, way });
  }
  learn(h: Hand, card: string, way: Face): void {
    const a = h as Arm;
    if (a.learned.some((l) => l.card === card) || a.card === card) return;
    a.learned = [...a.learned, { card, way }];
    this.ev.push({ t: "learn", arm: a.id, card });
  }
  memo(of: Hand | SeenThing | SeenFoe, key: string, value: number | string): void {
    (of as { memo: Memo }).memo = { ...of.memo, [key]: value };
  }
  ever(a: Hand | Card, key: string, value: number | string): void {
    (a as Arm).ever = { ...a.ever, [key]: value };
  }

  /** The hand that would drag this ship along her now, and what each bay takes off the grips; undefined: it would only be set down. */
  private hauler(f: Foe): { readonly id: string; readonly less: number } | undefined {
    if (f.rib !== null) for (const a of this.holders(f.id)) for (const d of this.defs(a)) { const less = d.on.hauls?.(this, a, d.n, f.id) ?? null; if (less !== null) return { id: a.id, less }; }
    return undefined;
  }
  /** The ship that is on its way past her bays: nobody slips off it before the end of that. */
  private dragged: string | null = null;
  /**
   * A ship is dragged along her: at every bay on the way the hands on it squeeze as at the end of a turn, and then lose so much grip. One with nothing left
   * still lies on it and does no more; at the end of the way it slips, and the ship comes loose if the others can't hold it (asked for so, 2026-12-24).
   * It passes over what stands before those bays, and only where it stays does that make room.
   */
  private haul(f: Foe, to: number, by: string, less: number): void {
    const from = f.rib as number, there = (): boolean => this.s.foes.includes(f), other = this.at(to), all = this.holders(f.id);
    this.dragged = f.id;
    for (let nth = 0; there() && f.rib !== null && f.rib !== to; nth++) {
      f.rib += Math.sign(to - f.rib);
      const on = this.holders(f.id).filter((a) => a.stuck === null && a.out <= 0 && a.grip > 0), given = on.map((a) => { const g = this.power(a, f.id); return { a, g, x: this.work(a, f.id, g, true) }; });
      this.ev.push({ t: "haul", id: f.id, rib: f.rib, n: nth + 1 });
      this.press1(f.id, given.reduce((n, h) => n + h.x, 0), given.flatMap((h) => gives(h.a.id, h.g, h.x)));
      for (const a of on) if (there() && holds(a, f.id)) this.moment("hauled", a, f, by, undefined, nth);
      for (const a of on) if (there() && holds(a, f.id)) this.grip(a, -less);
    }
    this.dragged = null;
    this.together(() => { for (const a of all) if (a.grip === 0 && a.on !== null && this.inPlay(a)) this.slip(a); });
    if (!there()) return;
    if (!this.standing(f)) f.rib = null;
    if (other !== undefined && f.rib === to) other.rib = from;
  }

  /** What one hand gives to the squeeze of one thing it holds. */
  private work(a: Arm, id: string, g: number, ends = false): number {
    let x = g;
    for (const d of this.defs(a)) {
      const r = this.call(d, "work", a, null, id, x, ends);
      if (typeof r === "number") x = r;
    }
    for (const m of this.crew) if (m.d.on.work !== undefined) for (let i = this.times(m); i > 0; i--) {
      const r = this.call(m.d, "work", a, m.id, id, x);
      if (typeof r === "number") x = r;
    }
    const f = this.foe(id);
    return f ? this.squeezeOn(a, f, x) : x;
  }
  squeezeOn(a: Hand, f: SeenFoe, x: number): number {
    if (this.s.foes.some((g) => { const h = this.kind(g); return h.hooks.unhurt?.(this, g, h.n, f) === true; })) return 0;
    const k = this.kind(f as Foe);
    return k.hooks.squeezed !== undefined ? k.hooks.squeezed(this, f, k.n, x, a) : x;
  }
  squeezes(a: Hand, f: SeenFoe, x: number): number {
    const y = this.squeezeOn(a, f, x);
    return y > 0 ? this.hurt(f, y, a, y, true) : 0;
  }
  /** Whether it has a grip on this: it holds it, or its chain does and somebody's words have every hand in it pull there. */
  grips(a: Hand, id: string): boolean { return holds(a, id) || ((a.on?.charCodeAt(0) === 97 || a.also.length > 0) && this.atFoot(a).includes(id) && this.pullsAlong(a)); }
  /** What it grips though it holds a hand: whatever its chain holds in the end, where somebody's words have it so (`tugs`). */
  private tugged(a: Hand): readonly string[] { const all = this.atFoot(a); return all.length > 0 && this.pullsAlong(a) ? all : NONE; }
  /** What is no hand and is held by the hands below this one: found first, for it is asked of every hand and every ship many times a picture. */
  private atFoot(a: Hand): readonly string[] {
    if (a.on === null || (a.on.charCodeAt(0) !== 97 && a.also.length === 0)) return NONE;
    const on: Arm[] = [], out: string[] = [], more = (ids: readonly string[], own: boolean): void => { for (const id of ids) if (id.charCodeAt(0) === 97) { const b = this.hand(id); if (b && !on.includes(b)) on.push(b); } else if (!own && !out.includes(id)) out.push(id); };
    more(heldBy(a), true); for (let i = 0; i < on.length && i < 60; i++) more(heldBy(on[i] as Arm), false);
    return out;
  }
  private pullsAlong(a: Hand): boolean { return this.s.arms.some((b) => this.defs(b).some((d) => d.on.tugs?.(this, b, d.n, a) === true)); }
  /** Whose hands they are, as the page tells it: those of a chain that pulls as one from the hand on the ship up. */
  private fromFoot(id: string, hands: Given): { readonly hands: Given; readonly chained?: true } {
    const far = (a: Arm | undefined, deep = 0): number => (a === undefined || deep > 60 || holds(a, id) ? deep : far(this.hand(heldBy(a).find((q) => q.charCodeAt(0) === 97) ?? null), deep + 1));
    const row = hands.map((h) => [h, h[0] === null ? 99 : far(this.hand(h[0]))] as const);
    return row.some(([, n]) => n > 0 && n < 99) ? { hands: row.toSorted((p, q) => p[1] - q[1]).map(([h]) => h), chained: true } : { hands };
  }
  /** What a squeeze of `x` does to it. `hands`: what each of them gives to it, one after the other. */
  private press1(id: string, x: number, hands: Given): void {
    const f = this.foe(id);
    if (f && x > 0) {
      this.ev.push({ t: "squeeze", id, n: x, ...this.fromFoot(id, hands) });
      this.hurt(f, x, "hands");
    } else if (id.charCodeAt(0) === 119 && x > 0) this.knit(ribOf(id), x, "hands");
    else if (this.thing(id)?.kind === "gun") this.fire(this.thing(id) as Thing);
  }

  weighs(id: string, hs: readonly Arm[] = this.holders(id)): number {
    const live = this.foe(id), k = live && this.kind(live), own = this.thing(id)?.n ?? live?.hull ?? this.hand(id)?.grip ?? (id.charCodeAt(0) === 119 ? (this.s.wounds[ribOf(id)]?.n ?? 0) : 0);
    const all = (on: "multiplies" | "adds", other: "multipliesOther" | "addsOther"): readonly number[] => this.s.arms.flatMap((a) => this.defs(a).flatMap((d) => d.on[hs.includes(a) ? on : other]?.(this, a, d.n, id) ?? []));
    // Whoever is aboard, too, for any throw of hers, held or not.
    const crew = (on: "multiplies" | "adds"): readonly number[] => this.crew.flatMap((m) => (m.d.on[on] === undefined ? [] : Array.from({ length: this.times(m) }, () => m.d.on[on]?.(this, null, m.d.n, id) as number)));
    const n = [...all("multiplies", "multipliesOther"), ...crew("multiplies")].reduce((p, x) => p * x, live && k?.hooks.weight !== undefined ? k.hooks.weight(this, live, k.n, own) : own);
    return Math.max(0, Math.floor([...all("adds", "addsOther"), ...crew("adds")].reduce((p, x) => p + x, n)));
  }
  hurl(id: string, to: string, times = 1): void {
    this.toss(id, to, times, null);
  }
  /** `via`: the hand whose words or act throw it, when she does. `by`: the hand that does it, where the words are another's. */
  private toss(id: string, to: string, times: number, via: Arm | null, by = via): void {
    const { s } = this;
    const x = this.thing(id);
    const live = this.foe(id);
    const hand = this.hand(id);
    const wound = id.charCodeAt(0) === 119 ? s.wounds[ribOf(id)] : undefined;
    if ((!x && !live && !hand && !wound) || !this.there(to)) return;
    const act = via !== null;
    const held = this.holders(id);
    const hs = held.length > 0 || via === null ? held : [via];
    const n = this.weighs(id, hs);
    s.now.threw++;
    s.now.flung = (s.now.flung ?? 0) + n;
    const kind = x ? x.kind : live ? "foe" : hand ? "hand" : "wound";
    const was = x ? { ...x } : null, were = this.wrecks(), since = this.hurts.length;
    if (was && was.card === null && this.foe(to) && s.now.flew?.some((f) => f.was.id === id) !== true && containersIn(was).length > 0) s.now.flew = [...(s.now.flew ?? NONE), { was, at: to, by: hs.map((a) => a.id) }];
    const { going } = this;
    this.going = id;
    const done = (t: Omit<Throw, "act" | "id" | "n" | "kind" | "was">): void => {
      this.going = going;
      if (x) this.goesHome(x, were, since, by);
      if (x && s.things.includes(x) && !this.isHeld(id) && x.left !== null) this.adrifts(x);
      this.thrown(hs, { act, id, n, kind, was, ...t });
    };
    // A hand on it, or the thing itself, may have its own way of being thrown.
    let own = false;
    for (const a of hs) for (const d of this.defs(a)) own ||= this.call(d, "hurls", a, null, id, to, n) === true;
    if (!own && x?.words) {
      const d = this.def(x.words);
      if (d.on.flung !== undefined) {
        this.ev.push({ t: "throw", id, to, n });
        for (const a of hs) this.release(a, [id], "throw");
        own = this.call(d, "flung", x as unknown as Hand, null, to) === true;
        if (own) this.vanish(x);
      }
    }
    if (own) return done({ to, did: 0, left: 0, hit: [] });
    let at = to;
    if (this.foe(to)) for (const g of s.foes.slice()) {
      if (g === live) continue;
      const r = this.foeCall(g, "thrownAt", { id, to, n });
      if (r === "mine") at = g.id;
      if (r === "keeps" && x) {
        this.ev.push({ t: "throw", id, to: g.id, n: 0 });
        for (const a of hs) this.release(a, [id], "throw");
        this.seize(g, x);
        return done({ to: g.id, did: 0, left: n, hit: [] });
      }
    }
    // The way it flies, from one to the next for as long as something is left of it.
    const ask = <T>(h: "fliesOn" | "comesBack", ...rest: readonly unknown[]): { a: Arm; r: T }[] => {
      const out: { a: Arm; r: T }[] = [];
      const say = (d: Def, a: Arm): void => {
        const r = (d.on[h] as ((...args: readonly unknown[]) => T | null | undefined) | undefined)?.(this, a, d.n, id, ...rest);
        if (r !== undefined && r !== null) out.push({ a, r });
      };
      for (const a of hs) for (const d of this.defs(a)) say(d, a);
      if (hs[0]) for (const m of this.crew) say(m.d, hs[0]);
      return out;
    };
    const way: { to: string; m: number; /** What came at it. */ whole: number; took: boolean; /** What was thrown is so much harder than at the ship before. */ up: number }[] = [], pierces = hs.some((a) => this.defs(a).some((d) => d.on.pierces?.(this, a, d.n, id) === true));
    let left = n, gathered = 0, up = 0;
    let did = 0;
    let next: string | null = at;
    while (next !== null && way.length < 12) {
      const here: string = next;
      const f = this.foe(here);
      const has = (f?.hull ?? s.wounds[ribOf(here)]?.n ?? 0) - way.reduce((sum, w) => sum + (w.to === here ? w.m : 0), 0);
      const m = Math.max(0, Math.min(left, has));
      const takes = f !== undefined && m >= has && m > 0 ? Math.max(0, ...hs.flatMap((a) => this.defs(a).map((d) => d.on.gathers?.(this, a, d.n, id, f) ?? 0))) : 0, took = takes > 0;
      way.push({ to: here, m, whole: left, took, up });
      did += m;
      const more = took ? takes * this.kind(f as Foe).wreck : 0, rest = left - m + more, on = rest > 0 || pierces ? ask<string>("fliesOn", way.map((w) => w.to))[0]?.r : undefined;
      next = on !== undefined && this.foe(on) !== undefined ? on : null;
      up = pierces && next !== null ? more : 0;
      left = pierces && next !== null ? left + up : rest;
      gathered += more;
    }
    let back: Arm | null = null;
    let whole = false;
    let there = false;
    for (const { a, r } of ask<"hand" | "whole" | "there">("comesBack", left)) {
      if (r === "there") there = true;
      else if (r === "whole" || left > 0 || hand || wound) {
        back ??= a;
        whole ||= r === "whole";
      }
    }
    /** It loses nothing by being thrown (`spares`). */
    const spared = live !== undefined && hs[0] !== undefined && this.crew.some((m) => m.d.on.spares?.(this, hs[0] as Arm, m.d.n, id) === true);
    if (live && live.hull <= did && !spared) back = null;
    /** The hands stay on this ship while it flies, and the one that threw it has had its act (asked for so, 2026-12-24). */
    const swung = live !== undefined && (s.arms.some((a) => this.defs(a).some((d) => d.on.keepsHold?.(this, a, d.n, id) === true)) || (hs[0] !== undefined && this.crew.some((m) => m.d.on.keepsHold?.(this, hs[0] as Arm, m.d.n, id) === true)));
    /** What it was thrown at, when nothing is left of it: it has broken on that. */
    let spentAt: string | null = null;
    this.ev.push({ t: "throw", id, to: at, n: way[0]?.m ?? 0 });
    // A wound that stays has not moved, and neither has what is on it: only the hand that threw lets go.
    const stays = wound !== undefined && there && via !== null;
    if (!swung) for (const a of hs) if (a !== back && (!stays || a === via)) this.release(a, [id], "throw");
    // Last, so that whoever let go of it with this hand holds nothing by now.
    const again = held.length === 0 || swung ? by : back;
    if (again) this.threwOnly(again, id);
    if (live) { if (!spared) this.hurt(live, did, at); }
    else if (x) {
      if (back || (there && left > 0)) {
        x.n = whole ? x.n + gathered : Math.min(way.some((w) => w.took) ? left : x.n, left);
      } else if (s.things.includes(x)) {
        this.vanish(x);
        spentAt = left === 0 ? (way.at(-1)?.to ?? at) : null;
      }
    } else if (hand) {
      if (!back) this.away(hand, there ? "gone" : "out");
    } else if (wound && !there && !back) {
      wound.n = Math.max(0, wound.n - Math.max(did, 0));
      this.ev.push({ t: "knit", rib: ribOf(id), n: did, left: wound.n });
      if (wound.n === 0) this.shut(ribOf(id));
    }
    way.forEach((w, i) => {
      if (w.up > 0) this.ev.push({ t: "grow", id, n: w.up });
      const f = this.foe(w.to);
      if (i > 0 && (f || w.to.charCodeAt(0) === 119)) this.ev.push({ t: "throw", id, to: w.to, n: w.m });
      if (!f) return w.to.charCodeAt(0) === 119 ? this.close(ribOf(w.to), w.m) : undefined;
      const old = s.things.length;
      const wide = this.wide(f) * times;
      this.hurt(f, w.m * wide, id, w.whole * wide);
      if (w.took && !s.foes.includes(f)) {
        const y = s.things.slice(old).find((t) => t.kind === "wreck" && t.of === f.kind);
        if (y) this.vanish(y);
      }
    });
    if (swung && s.foes.includes(live)) this.ev.push({ t: "back", id, arm: by?.id ?? null, n: 1, held: true });
    if (back && x) this.ev.push({ t: "back", id, arm: back.id, /* so many ships it flies over once more */ n: new Set(way.map((w) => w.to)).size < way.length ? 1 : way.length });
    if (was && spentAt !== null) this.broken(hs, { id, kind: was.kind, of: was.of, n: 0, rib: was.rib, by: spentAt, wreck: null, pull: 0, most: 0, hands: hs.length });
    if (was && x && !s.things.includes(x) && was.memo["lay"] !== undefined) this.unties(was, way.at(-1)?.to ?? at, hs.map((a) => a.id));
    done({ to: at, did, left, hit: way.map((w) => w.to) });
  }
  /** Of containers that were tied together and thrown one breaks, the smallest, or the wreck they were tied to; the others come back (asked for so, 2026-12-25). `at`: the ship that it struck last. */
  private unties(was: Thing, at: string, by: readonly string[]): void {
    const { s } = this, all = containersIn(was), broke = was.kind === "wreck" ? undefined : all.reduce((p, q) => (q.n < p.n || (q.n === p.n && q.id === was.id) ? q : p));
    s.now.flew = (s.now.flew ?? NONE).flatMap((f) => (f.was.id !== was.id ? [f] : broke === undefined ? [] : [{ ...f, was: broke }]));
    const fetch = this.fetchers();
    // With no cubicle free it drifts beside her.
    for (const one of all) if (one !== broke && !this.comesHome(one, was.id, at, this.rackFor(one) === undefined ? undefined : fetch(by))) this.adrifts(one);
  }
  /** How many times over the next throw at a foe hurts it. That throw uses it up. */
  private wide(f: Foe): number {
    const x = f.memo["thrown"];
    if (typeof x !== "number" || x <= 1) return 1;
    this.memo(f, "thrown", 0);
    return x;
  }
  /** A hand that is a thing was thrown, and is no more on the board: she sees with what number it comes back. `were`: the ships before it hit, and the wreck of each; `since`: the first hurt of that throw. */
  private goesHome(x: Thing, were: ReadonlyMap<string, number>, since: number, by: Arm | null = null): void {
    const { card: old } = x, d = old && this.def(old), back = this.s.things.includes(x) && this.isHeld(x.id) ? x : null;
    if (!old || d?.on.goesHome === undefined || (back === null && !this.s.later.includes(old))) return;
    // Its own from here on: a copy of the board that looks ahead has the same card.
    const card = (x.card = { ...old });
    this.s.later = this.s.later.map((q) => (q === old ? card : q));
    const hit = new Set(this.hurts.slice(since).flatMap(([by, ship]) => (by === x.id ? [ship] : []))).size, broke = [...were].reduce((sum, [id, wreck]) => sum + (this.foe(id) ? 0 : wreck), 0);
    const n = d.on.goesHome(this, card, d.n, { hit, broke, by }, back);
    if (back === null) this.ev.push({ t: "home", id: x.id, n });
  }
  /** The ships there are, and the number of the wreck that each would leave. */
  private wrecks(): ReadonlyMap<string, number> { return new Map(this.s.foes.map((f) => [f.id, this.kind(f).wreck])); }
  private thrown(hs: readonly Arm[], t: Throw): void {
    for (const a of hs) if (this.inPlay(a)) for (const d of this.defs(a)) this.call(d, "threw", a, null, t);
    for (const b of this.s.arms.slice()) if (!hs.includes(b) && this.inPlay(b)) for (const d of this.defs(b)) this.call(d, "otherThrew", b, null, t);
    if (hs[0]) this.crewCall("threw", hs[0], t);
    for (const x of this.s.things.slice()) if (x.words && x.land !== null && x.id !== t.id) this.call(this.def(x.words), "alsoThrown", x as unknown as Hand, null, t);
    for (const f of this.s.foes.slice()) if (f.id === t.id || t.hit.includes(f.id)) this.foeCall(f, "threw", t);
  }

  // -------------------------------------------------------------------------
  // Things.

  private make(kind: ThingKind, n: number, of: string | null, how: Put = {}): Thing {
    const { s } = this;
    const x: Thing = {
      id: `${LETTER[kind]}${kind === "crate" ? 100 + s.next++ : s.next++}`, kind, n, of, rib: how.rib ?? null, home: null, left: how.stands || how.land !== undefined ? null : RULES.drift, land: how.land ?? null, stands: how.stands ?? false,
      held: 0, aim: null, bag: NONE, by: null, air: 0, words: null, card: null, plan: NONE, memo: NOTHING,
    };
    s.things.push(x);
    if (how.in && this.inPlay(how.in)) this.attach(how.in as Arm, x.id);
    if (x.rib !== null && !this.mayStand(x.id, x.rib)) {
      x.rib = null;
      if (x.stands) x.left = RULES.drift;
      x.stands = false;
    }
    return x;
  }
  private made(kind: ThingKind, n: number, of: string | null, how?: Put): Thing {
    const x = this.make(kind, Math.max(1, Math.floor(n)), of, how);
    if (how?.for !== undefined) this.memo(x, "for", how.for);
    this.ev.push({ t: "make", id: x.id, kind, n: x.n, /* a piece of whom: it may be gone again before the page looks for it */ ...(of !== null ? { of } : {}), in: how?.in?.id ?? null, rib: x.rib });
    this.adrifts(x);
    return x;
  }
  wreck(of: string, x: number, how?: Put): Thing { return this.made("wreck", x, of, how); }
  halve(y: SeenThing, by: Hand): Thing | undefined {
    const x = y as Thing;
    if (x.kind !== "wreck" || x.of === null || x.memo["sawn"] !== undefined || !this.s.things.includes(x)) return undefined;
    /* with the hand itself: where that ship was the last, the page has no board on which it is there */ this.ev.push({ t: "saw", arm: by.id, id: x.id, hand: { ...by } });
    const half = this.make("wreck", Math.max(1, Math.floor(x.n / 2)), x.of);
    this.ev.push({ t: "make", id: half.id, kind: half.kind, n: half.n, of: x.of, in: null, rib: null, by: by.id, off: x.id });
    if (x.n > 1) this.grow(x, -half.n);
    this.adrifts(half);
    if (x.memo["pays"] !== undefined) this.memo(half, "pays", x.memo["pays"]);
    this.memo(x, "sawn", 1);
    this.memo(half, "sawn", 2);
    return half;
  }
  shell(x: number, how?: Put): Thing { return this.made("shell", x, null, how); }
  guard(rib: number | null, x: number, how?: Put): Thing { return this.made("plate", x, null, { ...(how?.in ? {} : { stands: rib !== null }), ...how, rib }); }
  gun(x: number, of: string | null, how?: Put): Thing { return this.made("gun", x, of, how); }
  scrap(x: number, how?: Put): Thing { return this.made("scrap", x, null, how); }
  crate(how?: Put): Thing { return this.made("crate", RULES.crate, null, how); }
  hang(on: SeenFoe, of: string, n: number): Thing {
    const x = this.make("fruit", n, of);
    x.left = null;
    x.by = on.id;
    this.ev.push({ t: "hangs", id: x.id, by: on.id, of, n });
    return x;
  }
  like(x: SeenThing, n: number, how?: Put): Thing { return this.made(x.kind, n, x.of, how); }
  grow(y: SeenThing, by: number, who = "self"): void {
    const x = y as Thing;
    if (by === 0 || !this.s.things.includes(x)) return;
    x.n += Math.floor(by);
    this.ev.push({ t: "grow", id: x.id, n: by, now: x.n });
    if (x.n <= 0) this.smash(x, who);
  }
  change(y: SeenThing, kind: ThingKind, n: number): void {
    const x = y as Thing;
    x.kind = kind;
    x.n = Math.max(1, Math.floor(n));
    this.ev.push({ t: "change", id: x.id, kind, n: x.n });
  }
  smash(y: SeenThing, by: string): void {
    const x = y as Thing;
    if (!this.s.things.includes(x)) return;
    const hs = this.holders(x.id);
    const { rib, kind, of } = x;
    this.vanish(x);
    this.broken(hs, { id: x.id, kind, of, n: Math.max(0, x.n), rib, by, wreck: null, pull: 0, most: 0, hands: hs.length });
  }
  remove(x: SeenThing): void {
    if (this.s.things.includes(x as Thing)) this.vanish(x as Thing);
  }
  /** It is no more. */
  private vanish(x: Thing): void {
    const { going } = this;
    this.going = x.id;
    for (const a of this.holders(x.id)) this.release(a, [x.id], "gone");
    this.going = going;
    const i = this.s.things.indexOf(x);
    if (i < 0) return;
    this.s.things.splice(i, 1);
    for (const a of this.holders(x.id)) this.release(a, [x.id], "gone");
    this.ev.push({ t: "gone", id: x.id });
    if (x.card !== null) this.s.later = [...this.s.later, x.card];
  }
  stand(y: SeenThing, rib: number | null, ends?: number): void {
    const x = y as Thing;
    if (!this.s.things.includes(x)) return;
    x.stands = rib !== null && this.mayStand(x.id, rib);
    x.rib = x.stands ? rib : null;
    x.home = x.land = null;
    x.left = x.stands || this.isHeld(x.id) ? null : RULES.drift;
    x.memo = { ...x.memo, stands: ends ?? 0 };
    this.ev.push({ t: "put", id: x.id, rib: x.rib });
  }
  /** The cubicles in which nothing stands: one thing to each. */
  private empties(): readonly number[] {
    const full = new Set(racksIn(this.s).values());
    return cubiclesIn(this.s).filter((n) => !full.has(n));
  }
  emptyBays(): readonly number[] {
    const full = new Set(this.s.things.map((x) => x.home));
    return [...new Set(cubiclesIn(this.s).map(bayAt))].filter((rib) => !full.has(rib));
  }
  fills(rib: number): void {
    for (const n of this.empties().filter((q) => bayAt(q) === rib)) this.stow(this.crate({ rib }), n);
  }
  /** The cubicle a thing goes to when nobody says which: its own; else one that is nobody's, at the bay it stood before or where the fewest stand; else one whose own is away. */
  rackFor(x: Thing): number | undefined {
    const { s } = this;
    const tall = (r: number): number => s.things.reduce((n, t) => n + (t.home === r ? 1 : 0), 0), theirs = new Set(s.things.flatMap((t) => (t !== x && t.home === null && t.rack !== undefined ? [t.rack] : [])));
    const empty = this.empties(), open = empty.some((n) => !theirs.has(n)) ? empty.filter((n) => !theirs.has(n)) : empty, least = (ns: readonly number[]): number | undefined => ns.reduce<number | undefined>((p, n) => (p !== undefined && tall(bayAt(p)) <= tall(bayAt(n)) ? p : n), undefined);
    return x.rack !== undefined && empty.includes(x.rack) ? x.rack : (open.find((n) => bayAt(n) === x.rib) ?? least(open));
  }
  /** `to`: the cubicle a hand brings it to. One thing to a cubicle, whoever's words bring it in (asked for so, 2026-12-23): with none free it stays where it is. */
  stow(y: SeenThing, to?: number, by?: Hand): boolean {
    const x = y as Thing;
    const { s } = this;
    if (!s.things.includes(x)) return false;
    const rack = to ?? this.rackFor(x);
    if (rack === undefined) return false;
    const { going } = this;
    this.going = x.id;
    for (const a of this.holders(x.id)) this.release(a, [x.id], "made");
    this.going = going;
    if (!s.things.includes(x)) return false;
    const home = bayAt(rack);
    s.things.splice(s.things.indexOf(x), 1);
    s.things.push(x);
    x.home = home;
    x.rack = rack;
    x.rib = x.left = x.land = null;
    x.stands = false;
    this.ev.push({ t: "stow", id: x.id, rib: home, rack, ...(by === undefined ? {} : { arm: by.id }) });
    return true;
  }
  loft(y: SeenThing, on: number | string, later = 0): void {
    const x = y as Thing;
    x.land = on;
    x.air = later;
    for (const a of this.holders(x.id)) this.release(a, [x.id], "throw");
    x.left = x.rib = x.home = null;
    x.stands = false;
    x.held = 0;
    this.ev.push({ t: "loft", id: x.id, on, in: later });
  }
  words(x: SeenThing, a: Hand): void {
    (x as Thing).words = { card: a.card, way: a.way };
  }
  bundle(ys: readonly SeenThing[]): Thing | undefined {
    const { s } = this;
    const xs = ys.filter((x) => s.things.includes(x as Thing)) as Thing[];
    const base = xs.find((x) => this.isHeld(x.id)) ?? xs[0];
    if (!base) return undefined;
    const what = (x: Thing): readonly string[] => (x.bag.length > 0 ? x.bag : x.kind === "crate" ? ["crate"] : x.kind === "wreck" && x.of !== null ? [x.of] : NONE);
    const wreck = xs.filter((x) => x.kind === "wreck").sort((p, q) => q.n - p.n)[0];
    const bag = xs.flatMap(what);
    for (const x of xs) {
      if (x === base) continue;
      base.n += x.n;
      for (const a of this.holders(x.id)) {
        if (holds(a, base.id)) this.detach(a, x.id);
        else if (a.on === x.id) a.on = base.id;
        else a.also = a.also.map((id) => (id === x.id ? base.id : id));
      }
      s.things.splice(s.things.indexOf(x), 1);
      if (x.card !== null) s.later = [...s.later, x.card];
      this.ev.push({ t: "into", id: x.id, to: base.id });
    }
    if (xs.length > 1) base.bag = bag;
    if (wreck) {
      base.kind = "wreck";
      base.of = wreck.of;
      base.plan = wreck.plan;
    } else if (bag.includes("crate")) base.kind = "crate";
    if (base.home !== null) base.home = null;
    this.ev.push({ t: "bundle", id: base.id, n: base.n });
    return base;
  }
  fire(x: SeenThing): void {
    const f = this.foe(x.aim) ?? this.weakest();
    if (!f) return;
    this.ev.push({ t: "gun", id: x.id, to: f.id, n: x.n });
    this.hurt(f, x.n, x.id);
  }
  point(x: SeenThing, at: string): void {
    (x as Thing).aim = at;
    this.ev.push({ t: "point", id: x.id, at });
  }
  pays(x: SeenThing, times: number, whose?: string): void {
    this.memo(x, "pays", times);
    if (whose !== undefined) this.memo(x, "whose", whose);
    this.ev.push({ t: "pays", id: x.id, n: times });
  }

  // -------------------------------------------------------------------------
  // The fight and the run.

  tally(person: string, key: string, by: number): number {
    const { s } = this;
    s.people = s.people.map((p) => (p.id === person ? { id: p.id, counts: { ...p.counts, [key]: (p.counts[key] ?? 0) + by } } : p));
    this.aboard = this.mates();
    return this.count(person, key);
  }
  count(person: string, key: string): number {
    return this.s.people.find((p) => p.id === person)?.counts[key] ?? 0;
  }
  note(person: string, key: string, value: number | string): void {
    this.s.notes = { ...this.s.notes, [`${person}.${key}`]: value };
  }
  noted(person: string, key: string): number | string | undefined {
    return this.s.notes[`${person}.${key}`];
  }
  earn(use: Use): void {
    this.s.earned = [...this.s.earned, use];
    this.ev.push({ t: "earn", v: use.v });
  }
  linked(a: Hand, n: number): void { this.ev.push({ t: "linked", arm: a.id, n }); }
  runs(a: Hand, to: string, hands: readonly (readonly [string, number])[]): void { this.ev.push({ t: "crack", who: a.id, to, n: hands.reduce((n, [, x]) => n + x, 0), hands: hands.map(([id, n]) => [id, n]) }); }
  lure(rib: number | null): void {
    this.s.lure = rib;
    this.ev.push({ t: "lure", rib });
  }
  darken(n: number, by?: string): void {
    const { s } = this;
    const k = Math.min(n, s.lights);
    if (k <= 0) return;
    s.lights -= k;
    s.dark += k;
    this.counts(-k);
    this.ev.push({ t: "dark", n: k, left: s.lights, ...(by === undefined ? {} : { by }) });
  }
  /** What the city's lights have changed by in this whole fight: one use of the run's, however many turns it took. */
  private counts(n: number): void {
    const { s } = this, was = s.earned.reduce((sum, u) => sum + (u.v === "lights" ? Number(u["n"]) : 0), 0);
    s.earned = [...s.earned.filter((u) => u.v !== "lights"), ...(was + n === 0 ? [] : [{ v: "lights", n: was + n }])];
  }
  carry(key: string, value: Json): void {
    this.s.carry = { ...this.s.carry, [key]: value };
  }
  win(): void {
    if (this.owed() || this.dead) return;
    const caught = this.caughtNow();
    for (const f of this.s.foes.slice()) if (this.s.foes.includes(f) && caught.has(f.id)) this.breaks(f, "win");
    this.s.foes = [];
    this.won();
  }
  /**
   * What she threw at a ship in the turn in which the last ship breaks comes back to her, with what it was worth before, whether it
   * broke that ship or not (asked for so, 2026-12-24): or whoever threw it would have taken one turn more to win without it.
   */
  private getsBack(): void {
    const { s } = this, flew = s.now.flew ?? NONE;
    if (flew.length === 0 || (s.comes ?? NONE).length > 0 || s.foes.some((f) => !this.kind(f).meek)) return;
    s.now.flew = NONE;
    const first = (x: Thing): boolean => !flew.some((f) => f.was.id === x.memo["for"]);
    // What she was given in place of one of them is that one again.
    for (const x of s.things.slice()) if (!first(x)) { for (const a of this.holders(x.id)) this.release(a, [x.id], "made"); s.things.splice(s.things.indexOf(x), 1); this.ev.push({ t: "into", id: x.id, to: String(x.memo["for"]) }); }
    const fetch = this.fetchers();
    for (const { was, at, by } of flew) {
      if (!first(was)) continue;
      // A ship that kept it has it no longer.
      for (const f of s.foes) if (f.has.some((y) => y.id === was.id)) f.has = f.has.filter((y) => y.id !== was.id);
      const there = this.thing(was.id);
      if (there) there.n = Math.max(there.n, was.n);
      for (const x of there ? [there] : containersIn(was)) {
        const hand = there && (there.home !== null || this.isHeld(there.id)) ? undefined : fetch(by);
        if (this.comesHome(x, was.id, at, hand)) continue;
        // With no cubicle free the hand that has it keeps it, and with no hand free it is hers all the same.
        if (hand) this.attach(hand, x.id);
        else if (x.memo["pays"] === undefined) this.memo(x, "pays", 1);
      }
    }
  }
  /** Which free hand brings in what comes back, one after the other: one that threw it, or one that has not brought any yet. */
  private fetchers(): (by: readonly string[]) => Arm | undefined {
    const free = this.s.arms.filter((a) => a.on === null && !a.stuck), had = new Map(free.map((a) => [a.id, 0]));
    return (by) => {
      const least = Math.min(...had.values()), rested = free.filter((a) => had.get(a.id) === least), hand = rested.find((a) => by.includes(a.id)) ?? rested[0];
      if (hand) had.set(hand.id, least + 1);
      return hand;
    };
  }
  /** It comes off the ship it was thrown at, and that hand brings it into a cubicle. `off`: what it was thrown with, or itself. False: it has none, and is only here again. */
  private comesHome(x: Thing, off: string, at: string, hand: Arm | undefined): boolean {
    if (!this.s.things.includes(x)) { Object.assign(x, { home: null, rib: null, left: null, land: null, stands: false }); this.s.things.push(x); }
    this.ev.push({ t: "returns", id: x.id, n: x.n, from: at, ...(off === x.id ? {} : { off }), ...(hand ? { arm: hand.id } : {}) });
    return x.home !== null || this.isHeld(x.id) || this.stow(x, undefined, hand);
  }
  /**
   * It is won as this turn ends. But two who broke The Winch by its chain saw a wreck of 16 float beside them, and the fight was over before a hand could
   * reach it (2026-12-26): then it lies there for one turn more, with new hands, and that one ends the fight and does nothing else.
   */
  private wins(): void {
    if (this.dead) return;
    const { s } = this, lies = s.follows === undefined && s.battle === undefined && !(s.act === 3 && s.rank === "boss") && this.fell.some((id) => { const x = this.thing(id); return x !== undefined && x.home === null && !this.isHeld(id) && x.memo["pays"] !== 0; });
    if (!lies) return this.won();
    this.getsBack();
    s.remains = true;
  }
  private won(): void {
    if (this.s.over !== null || this.dead) return;
    this.getsBack();
    this.all("fightEnd");
    for (const card of [...this.hers(), ...(this.s.flown ?? NONE)]) { const d = this.def(card); if (d.on.won !== undefined) this.call(d, "won", card, null); }
    this.s.over = "won";
    this.ev.push({ t: "won", n: this.s.things.filter((x) => x.home !== null).length, ...(this.s.follows === undefined ? {} : { next: true }) });
  }

  // -------------------------------------------------------------------------
  // What she can do. One answer for the list, the page's keys and the doing.

  private ready(a: Arm): boolean {
    return !a.acted && !a.limp && a.stuck === null && a.out <= 0 && a.waits === null;
  }
  private forbidden(act: Did): boolean {
    for (const f of this.s.foes) {
      const k = this.kind(f);
      if (k.hooks.forbids?.(this, f, k.n, act)) return true;
    }
    return false;
  }
  /** Whether a hand hangs, through what it holds, on this one. */
  private hangs(b: Arm, on: Arm, deep = 0): boolean {
    if (b === on) return true;
    if (deep > 40) return true;
    for (const id of heldBy(b)) {
      const next = id.charCodeAt(0) === 97 ? this.hand(id) : undefined;
      if (next && this.hangs(next, on, deep + 1)) return true;
    }
    return false;
  }
  /** Whose words speak of what a hand may take hold of (`grab`), and of what it may hold beside something else (`also`). */
  private takes(a: Arm): Takes {
    const also: Def[] = [], grab: Def[] = [];
    for (const d of this.defs(a)) { if (d.on.canAlso !== undefined) also.push(d); if (d.on.canGrab !== undefined) grab.push(d); }
    for (const { d } of this.crew) { if (d.on.canAlso !== undefined) also.push(d); if (d.on.canGrab !== undefined) grab.push(d); }
    return { also, grab };
  }
  private canHold(a: Arm, id: string, takes = this.takes(a)): boolean {
    if ((a.on !== null && takes.also.length === 0) || holds(a, id) || a.id === id || !this.there(id)) return false;
    if (a.on !== null && !takes.also.some((d) => d.on.canAlso?.(this, a, d.n, id))) return false;
    const f = this.foe(id);
    const x = f ? undefined : this.thing(id);
    const b = id.charCodeAt(0) === 97 ? this.hand(id) : undefined;
    if (b && this.hangs(b, a)) return false;
    let ok = f !== undefined || x !== undefined || id.charCodeAt(0) === 119 || (b !== undefined && b.on !== null);
    for (const d of takes.grab) {
      const r = d.on.canGrab?.(this, a, d.n, id);
      if (r === false) return false;
      if (r === true) ok = true;
    }
    return ok && (f === undefined || this.lets(id, a));
  }
  inReach(f: SeenFoe): boolean {
    for (const g of this.s.foes) {
      const k = this.kind(g);
      if (k.hooks.canHit?.(this, g, k.n, f) === false) return false;
    }
    return true;
  }
  /** The hand whose act a throw would be. A wound is lifted by the hand whose words say so, whoever else is on it. `one`: only this one may do it. */
  thrower(id: string, one = ""): Arm | undefined {
    const lifts = (a: Arm): boolean => id.charCodeAt(0) !== 119 || this.defs(a).some((d) => d.on.flies?.(this, a, d.n, id) === true);
    const hs = this.holders(id).filter((a) => (one === "" || a.id === one) && lifts(a) && this.defs(a).every((d) => d.on.throws?.(this, a, d.n, id) !== false) && this.crew.every((m) => m.d.on.throws?.(this, a, m.d.n, id) !== false));
    if (hs.length === 0) return this.tosser(id, one)?.by;
    return hs.find((a) => this.ready(a)) ?? hs.find((a) => !a.threw && !a.limp && a.stuck === null && a.out <= 0 && a.waits === null && (this.thing(id)?.memo["swift"] === 1 || this.defs(a).some((d) => d.on.again?.(this, a, d.n, id)) || this.crew.some((m) => m.d.on.again?.(this, a, m.d.n, id))));
  }
  /** A hand that nobody holds may still be thrown, if a part says so: whose words, and whose act it is. */
  private tosser(id: string, one = ""): { via: Arm; by: Arm } | undefined {
    const b = id.charCodeAt(0) === 97 ? this.hand(id) : undefined;
    if (!b || this.isHeld(id)) return undefined;
    for (const a of this.s.arms) if (a !== b) for (const d of this.defs(a)) {
      const by = d.on.tosses?.(this, a, d.n, b) as Arm | undefined;
      if (by && by !== b && (one === "" || by.id === one) && this.ready(by)) return { via: a, by };
    }
    return undefined;
  }
  private canFly(id: string): boolean {
    if (this.tosser(id)) return true;
    const f = this.foe(id);
    let ok = f ? (f.tame || this.kind(f).light === true) && this.caught(f) : this.thing(id) !== undefined;
    for (const a of this.s.arms) if (holds(a, id)) {
      for (const d of this.defs(a)) {
        const r = d.on.flies?.(this, a, d.n, id);
        if (r === false) return false;
        if (r === true) ok = true;
      }
      for (const m of this.crew) if (m.d.on.flies?.(this, a, m.d.n, id)) ok = true;
    }
    return ok;
  }
  /** The hand that would stow a thing: of those that hold it the one with the least grip to lose, first of those that still have their act. It may be what it took only now, but once a turn, and not what it took out of a cubicle only now: that would pay whoever counts stowings, for nothing (asked for so, 2026-12-27: whoever could not stow a wreck did not see that it was this). One container or wreck goes into a cubicle, and no bundle. `one`: only this one may do it. */
  stower(id: string, one = ""): Arm | undefined {
    const x = this.thing(id);
    if (x === undefined || (x.kind !== "crate" && x.kind !== "wreck") || x.card !== null || x.land !== null || x.bag.length > 1) return undefined;
    const hs = this.holders(id).filter((a) => one === "" || a.id === one), weakest = (of: readonly Arm[]): Arm | undefined => of.reduce<Arm | undefined>((p, a) => (p === undefined || a.grip < p.grip ? a : p), undefined);
    return weakest(hs.filter((a) => this.ready(a))) ?? weakest(hs.filter((a) => a.memo["stays"] !== 1 && a.memo["unpacked"] !== 1 && !a.threw && !a.limp && a.stuck === null && a.out <= 0 && a.waits === null));
  }
  /**
   * The cubicles into which this hand can bring that: the empty ones. With none, those in which a container stands, for a wreck: that goes in, and the hand comes out
   * with the container and holds it (asked for so, 2026-12-27). `id` may be something it has not taken yet.
   */
  bringsInto(a: Hand, id: string): readonly number[] {
    const empty = this.empties();
    if (empty.length > 0 || this.thing(id)?.kind !== "wreck" || heldBy(a).some((x) => x !== id)) return empty;
    const bare = { ...a, on: null, also: NONE } as Arm, takes = this.takes(bare);
    return [...racksIn(this.s)].flatMap(([out, n]) => { const x = this.thing(out); return x?.kind === "crate" && x.card === null && this.canHold(bare, out, takes) && !this.forbidden({ verb: "grab", hand: a.id, on: out, at: null }) ? [n] : []; });
  }
  /** Those of them that are worth telling apart: the one it goes to when nobody says which, or one at each bay, for before that the container comes out. */
  bringsTo(a: Hand, x: Thing): readonly number[] {
    const own = this.rackFor(x);
    return own !== undefined ? [own] : this.bringsInto(a, x.id).filter((n, i, all) => all.findIndex((q) => bayAt(q) === bayAt(n)) === i);
  }
  private canThrowAt(id: string, to: string): boolean {
    if (id === to || !this.there(to)) return false;
    const f = this.foe(to);
    if (f) return this.inReach(f);
    return to.charCodeAt(0) === 119 && this.s.arms.some((a) => holds(a, id) && (this.defs(a).some((d) => d.on.aims?.(this, a, d.n, id, to)) || this.crew.some((m) => m.d.on.aims?.(this, a, m.d.n, id, to))));
  }
  private canDrop(a: Arm): boolean {
    return a.on !== null && a.stuck === null && a.waits === null && this.opens(a);
  }
  /** The same fight with this hand open: what it can go over to is what it can take hold of then. A Tagalong is out of reach again once the hand is off the ship it hides behind. */
  private opened(a: Arm): Fight {
    const f = new Fight(this.k, copy(this.s), true);
    f.release(f.hand(a.id) as Arm, heldBy(a), "drop");
    return f;
  }
  /** Whether a hand can let go of all it holds and take hold of this, as its one act. What it can hold beside the rest it takes as well. Whatever it holds it can leave, also for a ship it could throw that at: the page tells the two apart by what is pulled, the hand or the thing (a ship: reported 2026-12-24; a container, a wreck and a missile: 2026-12-26, a newcomer wanted a hand on another ship, and five times it threw). */
  private canMove(a: Arm, id: string): boolean {
    if (!this.ready(a) || !this.canDrop(a) || this.canHold(a, id)) return false;
    const f = this.opened(a), b = f.hand(a.id);
    return b !== undefined && f.s.over === null && this.goesOver(a, id, f, b);
  }
  /** That, of a hand that can let go and can't take hold of this as it is. `then`: the fight with it open, and `b` the hand in it. */
  private goesOver(a: Arm, id: string, then: Fight, b: Arm, takes?: Takes): boolean {
    return !holds(a, id) && !this.trades(a, id) && then.canHold(b, id, takes);
  }
  /** Whether it brings its wreck in where this container stands and comes out with that: then it does not let the wreck go to have it. */
  private trades(a: Arm, id: string): boolean {
    const x = this.thing(a.on ?? ""), rack = x?.kind !== "wreck" || this.thing(id)?.home == null ? undefined : racksIn(this.s).get(id);
    return x !== undefined && rack !== undefined && this.stower(x.id, a.id) !== undefined && this.bringsInto(a, x.id).includes(rack);
  }
  private usesOf(who: string): readonly string[] {
    if (who[0] === "q") {
      const m = this.crew.find((x) => x.id === who.slice(1));
      return m && !this.s.used.includes(m.id) ? (m.d.on.uses?.(this, null, m.d.n) ?? NONE) : NONE;
    }
    const a = this.hand(who);
    if (!a) return NONE;
    const free = this.ready(a), did = !free && a.acted && !a.threw && !a.limp && a.stuck === null && a.out <= 0 && a.waits === null;
    return free || did ? this.defs(a).flatMap((d) => (free || d.on.usesNow?.(this, a, d.n) === true ? d.on.uses?.(this, a, d.n) ?? NONE : NONE)) : NONE;
  }
  private canPut(x: Thing | Foe | undefined, rib: number): boolean {
    return x !== undefined && this.isHeld(x.id) && (!("hull" in x) || (this.kind(x).rooted !== true && this.standing(x, rib)));
  }
  /** Every rib that something held may be put before now. `barred`: whether anybody's words keep things from a rib. */
  private putsOf(id: string, barred: boolean): readonly number[] {
    const x = this.thing(id) ?? this.foe(id);
    if (x === undefined || ("hull" in x && this.kind(x).rooted === true)) return NONE;
    const ship = "hull" in x ? x : null, caught = ship !== null && this.caught(ship), out: number[] = [];
    for (let r = 0; r < RULES.ribs; r++) if (x.rib !== r && (ship === null || this.standing(ship, r, caught)) && !(barred && !this.mayStand(id, r))) out.push(r);
    return out;
  }
  /** What her hands give for this standing where it stands now, by their parts' `seat`. */
  private gains(id: string): readonly Gain[] {
    return this.s.arms.flatMap((a) => this.defs(a).flatMap((d): readonly Gain[] => {
      const n = d.seat?.n(this, a, d.n, id) ?? null;
      if (d.seat === undefined || n === null) return NONE;
      const then = d.seat.lasts === undefined ? null : this.after(id, (f) => { const b = f.hand(a.id); return b !== undefined && d.seat?.n(f, b, d.n, id) != null; });
      return [{ arm: a.id, text: then?.ends === true ? (d.seat.lasts as string) : d.seat.text, ends: then?.ends === true, n: { ...d.n, ...n, ...(then === null ? {} : { free: then.free }) } }];
    }));
  }
  /** Once the turn has ended: whether a hand's words give nothing for this any more, though it is a ship that is still there or a container that is not; and how many places are free for new hands. */
  private after(id: string, gives: (f: Fight) => boolean): { readonly ends: boolean; readonly free: number } {
    const f = new Fight(this.k, copy(this.s), true);
    f.peek = true;
    f.night();
    const ends = f.s.over === null && (this.foe(id) === undefined || f.foe(id) !== undefined) && !gives(f);
    return { ends, free: f.s.over === null ? Math.max(0, f.room() - f.taken()) : 0 };
  }
  /** The bays that the words of a hand speak of now. */
  baysOf(a: Hand): readonly number[] {
    return [...new Set(this.defs(a).flatMap((d) => d.seat?.bays(this, a, d.n) ?? NONE))];
  }
  seats(id: string): readonly Seated[] {
    const f = this.foe(id), x = this.thing(id) ?? f, caught = this.caughtNow(), drags = f !== undefined && this.hauler(f) !== undefined;
    if (this.s.over !== null) return NONE;
    return this.s.wounds.flatMap((_, rib): readonly Seated[] => {
      if (x?.rib === rib) return this.canPut(x, rib) ? [{ rib, gains: this.gains(id), loose: NONE, drags: false }] : NONE;
      if (!this.can(`put:${id}:${rib}`)) return NONE;
      const then = new Fight(this.k, copy(this.s), true);
      then.press(`put:${id}:${rib}`);
      const still = then.caughtNow();
      return [{ rib, gains: then.gains(id), loose: [...caught].filter((f) => !still.has(f) && then.foe(f) !== undefined), drags }];
    });
  }
  private canSit(a: Arm, p: number): boolean {
    const free = (b: Arm): boolean => b.on === null && this.ready(b);
    const other = this.s.arms.find((b) => b.at === p);
    return p >= 0 && p < this.s.places.length && a.at >= 0 && p !== a.at && this.s.places[p] !== this.s.places[a.at] && free(a) && (other === undefined || free(other));
  }

  /** Whether a key can be done now. */
  can(key: string): boolean {
    if (this.s.over !== null) return false;
    if (key === "end") return true;
    const [verb, who = "", to = "", from = ""] = key.split(":");
    const a = this.hand(who);
    switch (verb) {
      case "grab": return a !== undefined && this.ready(a) && this.canHold(a, to) && !this.forbidden({ verb, hand: who, on: to, at: null });
      case "pass": {
        const giver = this.hand(from);
        return a !== undefined && giver !== undefined && giver !== a && this.ready(a) && holds(giver, to) && giver.stuck === null && giver.waits === null && this.passable(to) && this.canDrop(giver) && this.canHold(a, to) && !this.forbidden({ verb, hand: who, on: to, at: from });
      }
      case "throw": {
        const by = this.thrower(who, from);
        return by !== undefined && this.canFly(who) && this.canThrowAt(who, to) && !this.forbidden({ verb, hand: by.id, on: who, at: to });
      }
      case "strike": {
        const f = this.foe(to);
        return a !== undefined && f !== undefined && a.on === null && this.ready(a) && this.strikes(a) && this.inReach(f) && !this.forbidden({ verb, hand: who, on: to, at: null });
      }
      case "drop": return a !== undefined && this.canDrop(a) && !this.forbidden({ verb, hand: who, on: a.on as string, at: null });
      // It is both, for whoever forbids either.
      case "move": return a !== undefined && this.can(`drop:${who}`) && !this.forbidden({ verb: "grab", hand: who, on: to, at: null }) && this.canMove(a, to);
      case "use": return this.usesOf(who).includes(to) && !this.forbidden({ verb, hand: who, on: to, at: null });
      case "put": {
        const x = this.thing(who) ?? this.foe(who);
        const rib = Number(to);
        return this.canPut(x, rib) && to !== "" && Number.isInteger(rib) && rib >= 0 && rib < RULES.ribs && x?.rib !== rib && this.mayStand(who, rib);
      }
      case "sit": return a !== undefined && to !== "" && this.canSit(a, Number(to));
      case "swarm": return this.swarms().includes(who);
      case "stow": {
        const by = this.stower(who, from);
        return by !== undefined && to !== "" && this.bringsInto(by, who).includes(Number(to)) && !this.forbidden({ verb, hand: by.id, on: who, at: `n${to}` });
      }
      default: return false;
    }
  }
  /** Where her Swarmers can be sent besides where they go now: any ship, whatever keeps hands from it, an open wound, or she herself while she lacks something. */
  private swarms(): readonly string[] {
    const { s } = this;
    if (s.battle === undefined || swarmersAt(s.lights) <= 0) return NONE;
    const open = s.wounds.flatMap((w, r) => (w.n > 0 ? [`w${r}`] : [])), at = this.aimsAt();
    return [...s.foes.map((f) => f.id), ...open, ...(open.length > 0 || s.blood < s.max ? [HER] : [])].filter((id) => id !== at);
  }
  /** What can go from hand to hand: not a person, and not the deck or the spent. */
  private passable(id: string): boolean {
    return id[0] !== "q" && id[0] !== "o" && id[0] !== "d";
  }
  private strikes(a: Arm): boolean {
    return this.defs(a).some((d) => d.on.strike !== undefined);
  }

  /** Every key that can be done now, `end` last. One container in her is like another beside it: only the last of each bay is named, but `every` names them all, for a hand that is brought to one (asked for so, 2026-12-23). */
  keys(every = false): string[] {
    const { s } = this;
    const out: string[] = [];
    if (s.over !== null) return out;
    const strict = s.foes.some((f) => this.kind(f).hooks.forbids !== undefined);
    /** What is listed can be done, unless a ship forbids it. */
    const add: Add = (key, verb, hand, on, at = null) => { if (!strict || !this.forbidden({ verb, hand, on, at })) out.push(key); };
    const drops = s.arms.filter((a) => this.canDrop(a));
    for (const a of s.arms) {
      const open = drops.includes(a);
      if (open) add(`drop:${a.id}`, "drop", a.id, a.on as string);
      if (!this.ready(a)) { for (const to of this.usesOf(a.id)) add(`use:${a.id}:${to}`, "use", a.id, to); continue; }
      const takes = this.takes(a), then = open ? this.opened(a) : undefined;
      if (a.on === null || then !== undefined || takes.also.length > 0) {
        // The same hand once it has let go; none where it may not, or where that ends the fight.
        const loose = then?.s.over === null && !(strict && this.forbidden({ verb: "drop", hand: a.id, on: a.on as string, at: null })) ? then.hand(a.id) : undefined, freed = loose && then?.takes(loose);
        const to = (id: string): void => { if (this.canHold(a, id, takes)) add(`grab:${a.id}:${id}`, "grab", a.id, id); else if (then && loose && this.goesOver(a, id, then, loose, freed)) add(`move:${a.id}:${id}`, "grab", a.id, id); };
        for (const f of s.foes) to(f.id);
        for (const x of s.things) if (every || x.home === null || this.top(x)) to(x.id);
        for (let r = 0; r < RULES.ribs; r++) if ((s.wounds[r] as Wound).n > 0) to(`w${r}`);
        for (const b of s.arms) if (b !== a) to(b.id);
        if (takes.grab.length > 0) {
          for (let r = 0; r < RULES.ribs; r++) to(`r${r}`);
          for (const f of s.foes) f.acts.forEach((_, i) => to(`x${f.id}.${i}`));
          for (const c of s.gone) to(c.id);
          for (const p of s.people) to(`q${p.id}`);
          to("o");
          to("d");
        }
        for (const b of drops) if (b !== a) for (const id of heldBy(b)) if (this.passable(id) && this.canHold(a, id, takes)) add(`pass:${a.id}:${id}:${b.id}`, "pass", a.id, id, b.id);
        if (a.on === null && this.strikes(a)) for (const f of s.foes) if (this.inReach(f)) add(`strike:${a.id}:${f.id}`, "strike", a.id, f.id);
      }
      for (const to of this.usesOf(a.id)) add(`use:${a.id}:${to}`, "use", a.id, to);
      if (this.odd !== null && a.on === null) for (let p = 0; p < s.places.length; p++) if (this.canSit(a, p)) out.push(`sit:${a.id}:${p}`);
    }
    for (const m of this.crew) if (m.d.on.uses !== undefined) for (const to of this.usesOf(`q${m.id}`)) add(`use:q${m.id}:${to}`, "use", `q${m.id}`, to);
    const seen: string[] = [], barred = this.anySays("canStand");
    for (const a of s.arms) for (const id of heldBy(a)) {
      if (seen.includes(id)) continue;
      seen.push(id);
      for (const r of this.putsOf(id, barred)) out.push(`put:${id}:${r}`);
      this.throwsOf(id, add);
      const by = this.stower(id);
      if (by !== undefined) for (const n of every ? this.bringsInto(by, id) : this.bringsTo(by, this.thing(id) as Thing)) add(`stow:${id}:${n}`, "stow", by.id, id, `n${n}`);
    }
    if (this.anySays("tosses")) for (const a of s.arms) if (!seen.includes(a.id) && this.tosser(a.id)) this.throwsOf(a.id, add);
    for (const id of this.swarms()) out.push(`swarm:${id}`);
    out.push("end");
    return out;
  }
  /** Whether a hand of hers, or somebody aboard, has words for this at all. */
  private anySays(h: keyof Any): boolean {
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on[h] !== undefined) return true;
    return this.crew.some((m) => m.d.on[h] !== undefined);
  }

  private throwsOf(id: string, add: Add): void {
    const by = this.thrower(id);
    if (by === undefined || !this.canFly(id)) return;
    for (const f of this.s.foes) if (f.id !== id && this.inReach(f)) add(`throw:${id}:${f.id}`, "throw", by.id, id, f.id);
    for (let r = 0; r < RULES.ribs; r++) if ((this.s.wounds[r] as Wound).n > 0 && this.canThrowAt(id, `w${r}`)) add(`throw:${id}:w${r}`, "throw", by.id, id, `w${r}`);
  }

  // -------------------------------------------------------------------------
  // Doing it.

  /** Does what a key says. It must be one that `can` allows. */
  press(key: string): void {
    if (key === "end") {
      this.night();
      if (this.s.over === null) this.dawn(false);
      return;
    }
    const before = this.s.did.length;
    this.act(key, false);
    const did = this.s.did.length > before ? this.s.did.at(-1) : undefined, by = did === undefined || did.verb === "drop" ? undefined : this.hand(did.hand);
    // One that a foe has put off is not done yet.
    if (did && by && by.waits === null && this.inPlay(by) && this.s.over === null) for (const d of this.defs(by)) this.call(d, "acts", by, null, did);
    this.getsBack();
    if (this.s.over === null) this.look();
  }
  /** The foes point their acts again. */
  look(): void {
    this.foesAll("look");
  }
  private act(key: string, late: boolean): void {
    const { s } = this;
    const [verb = "", who = "", to = "", from = ""] = key.split(":");
    const a = this.hand(who);
    const by = verb === "throw" ? this.thrower(who, from) : verb === "stow" ? this.stower(who, from) : a;
    const did: Did | null = verb === "put" || verb === "sit" || verb === "swarm" ? null : verb === "move" ? { verb: "grab", hand: who, on: to, at: null } : { verb: verb as Did["verb"], hand: by?.id ?? who, on: verb === "throw" || verb === "stow" ? who : verb === "drop" ? (a?.on ?? "") : to, at: verb === "throw" ? to : verb === "pass" ? from : null };
    if (!late && by && did && (did.verb === "grab" || did.verb === "pass" || did.verb === "throw")) {
      for (const f of s.foes) if (this.foeCall(f, "putsOff", did) === true) {
        by.waits = verb === "throw" ? `throw:${who}:${to}` : key;
        by.acted = true;
        s.did = [...s.did, did];
        this.ev.push({ t: "putoff", arm: by.id, key, by: f.id });
        return;
      }
    }
    // One act, and two things done: whoever listens hears of a hand that lets go, and then of one that takes hold.
    if (verb === "move") {
      const hand = a as Arm;
      s.did = [...s.did, { verb: "drop", hand: who, on: hand.on as string, at: null }];
      this.release(hand, heldBy(hand), "drop");
      hand.limp = false;
    }
    if (did) s.did = [...s.did, did];
    switch (verb) {
      case "grab":
      case "move": return this.grabs(a as Arm, to);
      case "pass": return this.passes(a as Arm, to, this.hand(from) as Arm);
      case "throw": {
        const hand = by as Arm;
        const via = this.tosser(who, from)?.via ?? hand;
        hand.acted = hand.threw = true;
        this.toss(who, to, 1, via, hand);
        if (via !== hand && hand.on === null) hand.limp = true;
        else if (hand.on === null) hand.limp ||= !holds(hand, who) && who[0] === "a";
        return;
      }
      case "strike": {
        const hand = a as Arm;
        hand.acted = hand.limp = true;
        this.ev.push({ t: "strike", arm: hand.id, to });
        for (const d of this.defs(hand)) this.call(d, "strike", hand, null, to);
        return void this.crewCall("strike", hand, to);
      }
      case "drop": return this.release(a as Arm, heldBy(a as Arm), "drop");
      case "use": {
        this.ev.push({ t: "use", who, to });
        if (who[0] === "q") {
          s.used = [...s.used, who.slice(1)];
          const m = this.crew.find((x) => x.id === who.slice(1)) as Mate;
          for (let i = this.times(m); i > 0; i--) this.call(m.d, "use", null, m.id, to);
          return;
        }
        const hand = a as Arm;
        hand.acted = true;
        for (const d of this.defs(hand)) if (d.on.uses?.(this, hand, d.n).includes(to)) return void this.call(d, "use", hand, null, to);
        return;
      }
      case "put": {
        const x = (this.thing(who) ?? this.foe(who)) as Thing | Foe;
        const f = this.foe(who), by = f && this.hauler(f);
        if (f !== undefined && by !== undefined) return this.haul(f, Number(to), by.id, by.less);
        const other = this.at(Number(to));
        if (other && other !== x) other.rib = x.rib;
        x.rib = Number(to);
        return void this.ev.push({ t: "put", id: who, rib: x.rib });
      }
      // It goes in and is safe there. The hand is empty and has had its act, and is not limp: it stays, and no fresh one comes for it (asked for so, 2026-12-23).
      case "stow": {
        const hand = by as Arm, bay = bayAt(Number(to)), out = [...racksIn(s)].find(([, n]) => n === Number(to))?.[0];
        hand.acted = true;
        this.detach(hand, who);
        if (hand.on === null) {
          hand.turns = 0;
          hand.memo = { ...hand.memo, stowed: Number(to), stays: 1 };
          for (const b of s.arms.slice()) if (holds(b, hand.id)) this.release(b, [hand.id], "gone");
        }
        const x = this.thing(who) as Thing;
        // What stood there comes out in the same hand, before the bay it came from if nothing stands there.
        if (out !== undefined) this.attach(hand, out);
        this.stow(x, Number(to), hand);
        const box = out === undefined ? undefined : (this.thing(out) as Thing);
        if (box !== undefined && this.at(bay) === undefined && this.mayStand(box.id, bay)) box.rib = bay;
        const lost = Math.min(RULES.stowing, Math.max(0, hand.grip - 1));
        this.grip(hand, -lost);
        this.moment("stowed", hand, x, lost, "otherStowed");
        if (box === undefined || !holds(hand, box.id)) return;
        this.ev.push({ t: "grab", arm: hand.id, to: box.id });
        this.taken1(hand, box.id, bay, "back");
        return;
      }
      // It costs nothing and can be said again. A ship they leave, and no hand has caught, has been loose since: it can't be thrown this turn, or they would hold one after the other for that.
      case "swarm": {
        s.battle = { ...s.battle, aim: who };
        for (const f of s.foes) if (f.tame && !this.caught(f)) { f.tame = false; f.rib = null; }
        return void this.ev.push({ t: "swarm", to: who });
      }
      case "sit": {
        const p = Number(to);
        const other = s.arms.find((b) => b.at === p);
        if (other) other.at = (a as Arm).at;
        (a as Arm).at = p;
        return void this.ev.push({ t: "sit", arm: who, at: p });
      }
      default: throw new Error(`"${key}" is not an act`);
    }
  }
  private grabs(a: Arm, to: string): void {
    const { s } = this;
    a.acted = true;
    let id = to;
    const old = this.thing(to);
    const stack = old?.home ?? null;
    const was = !old || this.isHeld(to) ? null : old.home !== null ? "back" : old.land !== null ? "air" : old.stands ? "stands" : "drift";
    if (to[0] === "x") {
      const { f, i, act } = this.shot(to) as { f: Foe; i: number; act: Act };
      f.acts = f.acts.filter((_, j) => j !== i);
      const x = this.make("shell", act.n ?? 1, null);
      x.by = f.id;
      this.ev.push({ t: "snatch", arm: a.id, from: f.id, id: x.id, n: x.n });
      id = x.id;
    }
    if (to[0] === "a" && !this.hand(to)) this.fetch(s.gone.find((c) => c.id === to) as Card);
    // A hand laid on a bare rib holds nothing until its part gives it something.
    if (to[0] !== "r") {
      const f = this.foe(id);
      if (f) this.touched(f);
      this.attach(a, id);
    }
    if (was === "back") a.memo = { ...a.memo, unpacked: 1 };
    this.ev.push({ t: "grab", arm: a.id, to: id });
    this.taken1(a, id, stack, to[0] === "x" ? "air" : was);
    if (to[0] === "r" && a.on === null && this.inPlay(a)) a.limp = true;
  }
  /** A hand on a foe learns where its shots go. */
  private touched(f: Foe): void {
    if (f.acts.some((x) => x.rib === null)) f.acts = f.acts.map((x) => (x.rib === null ? { ...x, rib: this.roll(RULES.ribs) } : x));
  }
  private taken1(a: Arm, id: string, stack: number | null, was: string | null): void {
    this.moment("grab", a, id, stack, "otherGrab", was);
    const f = this.foe(id);
    if (f && holds(a, id)) this.foeCall(f, "grab", a);
  }
  private passes(a: Arm, id: string, giver: Arm): void {
    a.acted = true;
    this.attach(a, id);
    this.ev.push({ t: "pass", arm: a.id, id, from: giver.id });
    this.release(giver, [id], "pass");
    if (!holds(a, id)) return;
    this.taken1(a, id, null, null);
    for (const d of this.defs(a)) this.call(d, "passed", a, null, id, giver);
    this.crewCall("passed", a, id, giver);
    if (this.inPlay(giver)) this.moment("gave", giver, id, a);
  }

  // -------------------------------------------------------------------------
  // The end of a turn. HOOKS.md numbers these steps.

  private when(a: Arm): "end" | "late" | "dawn" {
    let w: "end" | "late" | "dawn" = "end";
    for (const d of this.defs(a)) w = d.on.worksAt?.(this, a, d.n) ?? w;
    return w;
  }
  private workAll(when: "end" | "late" | "dawn"): void {
    const jobs: { a: Arm; id: string; g: number }[] = [];
    for (const a of this.s.arms) if (a.on !== null && a.stuck === null && a.out <= 0 && this.when(a) === when) for (const id of [...heldBy(a), ...this.tugged(a)]) if (id.charCodeAt(0) !== 97) jobs.push({ a, id, g: this.power(a, id) });
    const sums = new Map<string, { n: number; hands: Given }>();
    const add = (id: string, n: number, hands: Given): void => { const was = sums.get(id); sums.set(id, { n: (was?.n ?? 0) + n, hands: [...(was?.hands ?? []), ...hands] }); };
    for (const { a, id, g } of jobs) if (this.grips(a, id)) { const x = this.work(a, id, g, true); add(id, x, gives(a.id, g, x)); }
    if (when === "end") for (const f of this.s.foes) { const g = this.moored(f.id); if (g > 0) add(f.id, g, [[null, g]]); }
    for (const [id, { n, hands }] of sums) this.press1(id, n, hands);
  }

  /** Steps 1 to 4: what happens before they act. false: the fight is over by it. */
  untilBlows(): boolean {
    const { s } = this;
    if (s.remains === true) { this.won(); return false; }
    this.ending = true;
    if (s.battle !== undefined) this.sent = this.swarm();
    this.locked = this.caughtNow();
    this.loosened = s.battle === undefined ? NONE : s.foes.filter((f) => f.still <= 0 && this.locked?.has(f.id) !== true).map((f) => f.id);
    this.all("ends");
    // Whoever is loose now stands nowhere, though the squeeze may make it easy to hold.
    for (const f of s.foes) if (!this.standing(f)) f.rib = null;
    // 1. Everything held is squeezed. Swarmers on ships do it with the hands, and those on her close wounds and give blood.
    this.workAll("end");
    if (this.sent !== null) this.tends(this.sent);
    // 2. Empty hands, and what waits for the squeeze to be over.
    for (const a of s.arms.slice()) if (a.on === null && !a.fresh && a.stuck === null && a.out <= 0 && a.waits === null && this.inPlay(a)) this.moment("empty", a);
    this.all("after");
    this.foesAll("after");
    if ((s.now.knit ?? 0) > 0) this.all("mended", s.now.knit);
    if (s.over !== null) return false;
    // 3. Wounds bleed.
    this.bleed();
    // Who has broken the last ship is not killed by the same turn's end (2026-12-22: the ship was gone, and the fight went on to her death).
    if (s.blood <= 0 && this.isWon()) s.blood = 1;
    if (this.lost(true)) return false;
    // 4. Is it won?
    if (!this.isWon()) return true;
    this.wins();
    return false;
  }
  /** What Swarmers do on her: each closes 1 of the wound it lies on, and each gives 1 blood. */
  private tends(sent: ReadonlyMap<string, number>): void {
    let on = 0;
    for (const [id, n] of sent) {
      if (id.charCodeAt(0) === 102) continue;
      on += n;
      this.ev.push({ t: "tends", id, n });
      if (id !== HER) this.knit(ribOf(id), n, "part");
    }
    this.heal(on);
  }
  /** In the black they are theirs: so many come down on her, where nobody can know and nothing stops them. */
  private boarded(): void {
    const { s } = this, n = s.battle === undefined || this.unseen() ? 0 : -swarmersAt(s.lights);
    if (n <= 0) return;
    // Only that it comes, and how much of it, can be seen before.
    const rib = this.peek ? null : this.roll(RULES.ribs);
    this.ev.push({ t: "boards", rib, n });
    this.lose(n);
    if (rib !== null) this.wound(rib, n, "swarm");
  }
  /** So many lights go out for the ships that are loose now. */
  shaded(): readonly { readonly id: string; readonly n: number }[] {
    const { s } = this, loose = this.ending ? this.loosened : s.battle === undefined ? NONE : s.foes.filter((f) => f.still <= 0 && !this.caught(f)).map((f) => f.id);
    if (s.lights <= 0) return NONE;
    return s.foes.flatMap((f) => { const { shades = 1 } = this.kind(f), n = loose.includes(f.id) ? putsOutAt(s.lights) * (typeof shades === "number" ? shades : shades(f)) : 0; return n > 0 ? [{ id: f.id, n }] : []; });
  }
  /** The turn is over, and the lights grow or go. false: the battle is over by it. */
  private cityTurns(): boolean {
    const { s } = this, was = s.lights, by = this.shaded();
    s.lights = lightsAfter(was, by.reduce((n, x) => n + x.n, 0));
    this.counts(s.lights - was);
    this.ev.push({ t: "lights", was, grows: growsAt(was), by, left: s.lights });
    if (s.lights >= WHOLE) {
      // All of them turn and run, the flagship first; the state keeps them, for whoever draws it.
      const crown = s.foes.find((f) => this.kind(f).storms !== undefined);
      if (!this.dead) this.ev.push({ t: "flees", id: crown?.id ?? null, to: s.foes.flatMap((f) => (f === crown ? [] : [f.id])), why: "lit" });
      this.won();
    }
    else if (this.storms(was)) this.won();
    else if (fallen(s.lights) && !this.dead) { s.over = "lost"; this.ev.push({ t: "lost", city: true }); }
    return s.over === null;
  }
  /** The city storms at each mark that its lights have reached for the first time. true: the battle is won by it. */
  private storms(was: number): boolean {
    const { s } = this, had = s.battle?.stormed ?? stormedAt(was), now = stormedAt(s.lights);
    if (s.battle === undefined || now <= had) return false;
    s.battle = { ...s.battle, stormed: now };
    for (const at of STORMS.filter((mark) => mark > had && mark <= now)) {
      const ship = s.foes.find((f) => this.kind(f).storms !== undefined); if (ship === undefined) return false;
      const all = this.kind(ship).storms === "itself" ? [ship] : s.foes.filter((f) => f.memo["blood"] !== undefined), goes = all.map((f) => Math.min(f.hull, stormOf(f.max)));
      this.ev.push({ t: "storm", id: ship.id, at, to: all.map((f) => f.id), n: goes.reduce((a, b) => a + b, 0) });
      // It is nobody's hit: no word of a ship or of a hand makes it more or less.
      all.forEach((f, i) => { const n = goes[i]!; f.hull -= n; f.lost += n; f.hurt = true; this.ev.push({ t: "hurt", id: f.id, n, by: "storm", left: f.hull }); if (f.hull <= 0) this.breaks(f, "storm"); });
    }
    return this.isWon();
  }
  /** Steps 1 to 7. */
  night(): void {
    const { s } = this;
    if (!this.untilBlows()) return s.remains === true && s.over === null ? this.turns() : undefined;
    // 5. What was in the air lands; then the foes that are not caught act.
    this.foesAct();
    this.boarded();
    if (s.over !== null || this.lost()) return;
    // The last of them has left: there is no turn after that with nobody in it.
    if (this.isWon()) { this.wins(); return s.remains === true ? this.turns() : undefined; }
    this.workAll("late");
    this.together(() => this.all("foesDone"));
    if (s.over !== null) return;
    // 6. Hands tire.
    this.tireAll();
    // 7. What drifts goes, and the empty hands.
    this.drift();
    // A hand's turn counts before its hold is asked: some hold harder by the turn.
    for (const a of s.arms) if (a.on !== null) a.turns++;
    for (const f of s.foes) {
      const caught = this.caught(f);
      const has = this.isHeld(f.id) || this.swarmed(f);
      f.tame = this.locked?.has(f.id) === true && has;
      f.turns = this.stayed(f) ? f.turns + 1 : 0;
      if (!has || !this.standing(f)) f.rib = null;
      if (caught && f.has.length > 0) this.spill(f, false);
    }
    for (const x of s.things) if (this.isHeld(x.id)) x.held++;
    this.all("night");
    this.foesAll("night");
    if (s.over !== null) return;
    for (const f of s.foes) {
      if (f.kept > 0) f.kept--;
      if (f.still > 0) f.still--;
      f.whole = f.lost > 0 ? 0 : f.whole + 1;
      f.lost = 0;
    }
    this.turns();
  }
  /** The empty hands go, the lights too, and what is counted by the turn begins anew. */
  private turns(): void {
    const { s } = this;
    this.spend();
    if (s.remains === true) { /* the ships are gone, and it costs nothing */ }
    else if (s.battle !== undefined) { if (!this.cityTurns()) return; }
    else if (s.turn >= RULES.dark) this.darken(1);
    s.rest = false;
    const { flew: _, ...last } = s.now;
    s.last = last;
    s.now = quiet();
    s.didLast = s.did;
    s.habit = habitOf(s.did, s.habit);
    s.did = NONE;
    s.used = NONE;
    s.letBy = NONE;
    this.locked = null;
    this.sent = null;
    this.ending = false;
  }
  /** Her blood has run out, and nobody could help. `bled`: by her wounds, before any ship has struck. */
  private lost(bled = false): boolean {
    const { s } = this;
    if (this.dead) return false;
    if (s.blood <= 0) this.dies();
    if (s.blood > 0) return false;
    if (this.past) { this.dead = true; this.ev.push({ t: "lost", ...(bled ? { why: "bled" } : {}) }); return false; }
    s.blood = 0;
    s.over = "lost";
    this.ev.push({ t: "lost" });
    return true;
  }
  /** Whoever can help does, one after another, until it has not run out. */
  private dies(): void {
    for (const a of this.s.arms.slice()) if (this.inPlay(a)) for (const d of this.defs(a)) if (this.s.blood <= 0) this.call(d, "dying", a, null);
    for (const m of this.crew) if (this.s.blood <= 0) this.call(m.d, "dying", null, m.id);
  }
  private bleed(): void {
    const { s } = this;
    let lost = 0;
    for (let r = 0; r < RULES.ribs; r++) {
      const b = this.bleedOf(r);
      if (b <= 0) continue;
      s.blood -= b;
      lost += b;
      this.costs((s.wounds[r] as Wound).of, b);
      this.ev.push({ t: "bleed", rib: r, n: b });
    }
    if (lost > 0) {
      s.now.bled += lost;
      this.all("bled", lost);
    }
    for (const f of s.foes.slice()) if (f.bleeds > 0 && s.foes.includes(f) && !this.isHeld(f.id)) this.hurt(f, f.bleeds, "bleeding");
  }
  /** Whether somebody is still to come that she has to break. One that strikes nobody keeps her no longer than it does where it stands. */
  private owed(): boolean {
    return (this.s.comes ?? NONE).some((x) => kindIn(this.k, this.s, x.kind, x.blood)?.meek !== true);
  }
  private isWon(): boolean {
    const { s } = this;
    if (this.owed() || s.foes.some((f) => !this.kind(f).meek)) return false;
    for (const a of s.arms) for (const d of this.defs(a)) if (d.on.mayWin?.(this, a, d.n) === false) return false;
    return this.crew.every((m) => m.d.on.mayWin?.(this, null, m.d.n) !== false);
  }
  private foesAct(): void {
    const { s } = this;
    for (const x of s.things.filter((y) => y.land !== null)) {
      if (!s.things.includes(x) || x.land === null) continue;
      const words = x.words && this.def(x.words);
      if (x.air > 0) {
        x.air--;
        if (words) this.call(words, "aloft", x as unknown as Hand, null);
        continue;
      }
      const { land } = x;
      const f = typeof land === "string" ? this.foe(land) : undefined;
      const g = typeof land === "string" ? (f ?? this.weakest()) : undefined;
      if (typeof land === "string" && !g) {
        x.land = null;
        x.left = RULES.drift;
        continue;
      }
      const { n } = x, were = this.wrecks(), since = this.hurts.length;
      this.ev.push({ t: "land", id: x.id, rib: typeof land === "number" ? land : null, to: g?.id ?? null, n });
      if (words && this.call(words, "lands", x as unknown as Hand, null, g) === true) {
        this.remove(x);
        this.goesHome(x, were, since);
        continue;
      }
      if (!g) {
        this.vanish(x);
        this.doer = typeof x.memo["from"] === "string" ? x.memo["from"] : null;
        this.hit(land as number, n, x.by ?? x.id, x.memo["blunt"] === 1);
        this.doer = null;
        continue;
      }
      // As a throw does: both lose the smaller number. What is left of it drifts.
      const left = Math.max(0, n - g.hull);
      if (left > 0) {
        x.n = left;
        x.land = null;
        x.left = RULES.drift;
      } else this.vanish(x);
      this.hurt(g, Math.min(n, g.hull) * this.wide(g), x.id);
      this.goesHome(x, were, since);
      if (left > 0) this.adrifts(x);
      else this.broken(NONE, { id: x.id, kind: x.kind, of: x.of, n: 0, rib: null, by: g.id, wreck: null, pull: 0, most: 0, hands: 0 });
    }
    if (this.unseen()) return;
    for (const f of s.foes.slice()) {
      if (!s.foes.includes(f)) continue;
      // The board has shown who does nothing this turn. What the squeeze loosens or catches counts from the next.
      const caught = this.wasCaught(f);
      const idle = f.still > 0 || caught;
      if (caught && f.still <= 0) this.all("idles", f);
      if (!idle) this.ticks(f);
      for (const act of f.acts) {
        if (!s.foes.includes(f)) break;
        // A part may have taken it out of the plan since.
        // `always` is for a caught one. Who is kept still does nothing at all.
        if (act.sign === true || f.still > 0 || (caught && act.always !== true) || !f.acts.includes(act) || (act.t !== "load" && (act.in ?? 0) > 0)) continue;
        if (act.if !== undefined) {
          const g = this.foe(act.if);
          if (!g || this.wasCaught(g)) continue;
        }
        if (!this.mayAct(f, act)) continue;
        const from = this.ev.length;
        this.doer = f.kind;
        this.does(f, act);
        this.doer = null;
        // A blow that another one gives the order for says whose that was.
        if (act.if !== undefined) for (let i = from; i < this.ev.length; i++) { const e = this.ev[i] as { readonly by?: string }; if (e.by === f.id) this.ev[i] = { ...e, order: act.if } as Json; }
      }
    }
  }
  /** What it was given goes off as it acts. */
  private ticks(f: Foe): void {
    for (const x of f.has) if (x.memo["ticks"] === 1 && this.s.foes.includes(f)) {
      f.has = f.has.filter((y) => y !== x);
      this.ev.push({ t: "tick", id: x.id, by: f.id, n: x.n });
      this.hurt(f, x.n, x.id);
    }
  }
  private mayAct(f: Foe, act: Act): boolean {
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.foeActs?.(this, a, d.n, act, f) === false) return false;
    return this.crew.every((m) => m.d.on.foeActs?.(this, null, m.d.n, act, f) !== false);
  }
  /** Where a shot at this rib would go now. */
  aimedAt(rib: number, f: SeenFoe): number {
    if (this.kind(f).aims === true) return rib;
    let r = this.s.lure ?? rib;
    for (const a of this.s.arms) for (const d of this.defs(a)) if (d.on.aimed !== undefined) r = d.on.aimed(this, a, d.n, r, f);
    for (const m of this.crew) if (m.d.on.aimed !== undefined) r = m.d.on.aimed(this, null, m.d.n, r, f);
    return r;
  }
  /** The one rib every shot of it comes to, wherever it is meant for; null: that hangs on where. */
  drawnTo(f: SeenFoe): number | null {
    const to = this.aimedAt(0, f);
    for (let r = 1; r < RULES.ribs; r++) if (this.aimedAt(r, f) !== to) return null;
    return to;
  }
  private does(f: Foe, act: Act): void {
    const { s } = this;
    const n = act.n ?? 0;
    switch (act.t) {
      case "shot": {
        // Under a Reading Lamp she knows where it comes, though not where it was meant for (2026-12-22).
        if (act.rib === null && this.peek && this.drawnTo(f) === null) return void this.ev.push({ t: "unknown", by: f.id, at: f.acts.indexOf(act), n });
        const rib = this.fires(f, act);
        return rib === null ? undefined : this.hit(rib, n, f.id, this.blunt(f, act));
      }
      case "blast": {
        // It goes off where it is held, and is gone.
        const rib = f.rib ?? act.rib;
        if (rib === null && this.peek) return void this.ev.push({ t: "unknown", by: f.id, n });
        const at = rib ?? this.roll(RULES.ribs);
        this.ev.push({ t: "blast", id: f.id, rib: at, n });
        this.leave(f);
        return this.hit(at, n, f.id, this.blunt(f, act));
      }
      case "lob": {
        const rib = this.fires(f, act);
        // Weakened to nothing, nothing flies.
        if (rib === null || n <= 0) return;
        const x = this.make("shell", n, null, { land: rib });
        x.by = f.id;
        x.memo = { ...x.memo, from: f.kind, ...(this.blunt(f, act) ? { blunt: 1 } : {}) };
        return void this.ev.push({ t: "lob", by: f.id, id: x.id, rib, n });
      }
      case "call": {
        if (act.of === undefined || s.foes.filter((g) => g.kind === act.of).length >= (act.most ?? RULES.foes)) return;
        const g = this.enter(act.of);
        if (g) this.ev.push({ t: "call", by: f.id, id: g.id });
        return;
      }
      case "seize": {
        const x = this.thing(act.id ?? null);
        return x ? this.seize(f, x) : undefined;
      }
      case "stick": {
        const a = this.hand(act.id ?? null);
        return a ? this.stick(a, f) : undefined;
      }
      case "cut": {
        const a = this.hand(act.id ?? null);
        if (!a) return;
        this.ev.push({ t: "cut", by: f.id, arm: a.id, n });
        return this.tire(a, n);
      }
      case "lift": {
        const back = this.back();
        const tall = (r: number | null): number => back.reduce((k, x) => k + (x.home === r ? 1 : 0), 0);
        const x = back.filter((y) => this.top(y as Thing)).sort((p, q) => tall(q.home) - tall(p.home))[0];
        return x ? this.seize(f, x) : undefined;
      }
      case "mend": {
        const g = act.id === undefined ? f : this.foe(act.id);
        return g ? this.mendFoe(g, Math.min(n, Math.max(0, g.max - g.hull))) : undefined;
      }
      case "light": return this.darken(Math.max(1, n), f.id);
      case "leave": return this.leave(f);
      case "load":
      case "none": return;
      default: {
        const k = this.kind(f);
        const own = k.does?.[act.t];
        if (!own) throw new Error(`"${f.kind}" has no act "${act.t}"`);
        this.ev.push({ t: "act", by: f.id, act: act.t });
        own.run(this, f, k.n, act);
      }
    }
  }
  /** The rib a shot of it goes to, once whoever answers a shot has; null: it does not come. */
  private fires(f: Foe, act: Act): number | null {
    const rib = this.aimedAt(act.rib ?? this.roll(RULES.ribs), f);
    // Each shot by itself: what draws them can be gone after the first.
    this.ev.push({ t: "aim", by: f.id, at: f.acts.indexOf(act), rib });
    this.all("foeFires", f, { ...act, rib });
    return this.s.foes.includes(f) ? rib : null;
  }
  private tireAll(): void {
    const { s } = this;
    const kept = new Set<string>();
    for (const a of s.arms) for (const id of heldBy(a)) if (id.charCodeAt(0) === 97) kept.add(id);
    this.were = this.caughtNow();
    for (const a of s.arms.slice()) {
      if (!this.inPlay(a) || a.on === null || a.fresh || a.stuck !== null) continue;
      // With its last grip it has broken a ship, and what is left of that is hers: it does not slip off it in the same moment (asked for so, 2026-12-24). A card that says that it slips goes before this.
      let t = s.rest || kept.has(a.id) || (a.grip <= 1 && this.broke.has(a.id)) ? 0 : 1;
      for (const d of this.defs(a)) if (d.on.tire !== undefined) t = d.on.tire(this, a, d.n, t);
      for (const b of s.arms) if (b !== a) for (const d of this.defs(b)) if (d.on.tireOther !== undefined) t = d.on.tireOther(this, b, d.n, t, a);
      for (const m of this.crew) if (m.d.on.tire !== undefined) t = m.d.on.tire(this, a, m.d.n, t);
      for (const id of heldBy(a)) {
        const f = this.foe(id);
        const k = f && this.kind(f);
        if (f && k?.hooks.tire !== undefined) t = k.hooks.tire(this, f, k.n, t, a);
      }
      if (t === 0) continue;
      a.grip = Math.max(0, a.grip - t);
      if (a.grip === 0) this.slip(a);
    }
    this.were = null;
    this.broke.clear();
  }
  private drift(): void {
    const { s } = this;
    for (const x of s.things.slice()) {
      const ends = x.memo["stands"];
      if (x.stands && typeof ends === "number" && ends > 0) {
        x.memo = { ...x.memo, stands: ends - 1 };
        if (ends === 1) {
          x.stands = false;
          x.rib = null;
          x.left = RULES.drift;
          this.adrifts(x);
          continue;
        }
      }
      if (x.left === null || x.stands || x.card !== null || this.isHeld(x.id)) continue;
      let stays = false;
      for (const a of s.arms) for (const d of this.defs(a)) if (d.on.keeps?.(this, a, d.n, x)) stays = true;
      for (const m of this.crew) if (m.d.on.keeps?.(this, null, m.d.n, x)) stays = true;
      if (stays) continue;
      x.left--;
      if (x.left < 0) this.vanish(x);
    }
  }
  /** Hands that hold nothing go among the spent. */
  private spend(): void {
    const { s } = this;
    for (const a of s.arms.slice()) {
      if (!this.inPlay(a)) continue;
      if (a.fresh) a.fresh = false;
      else if (a.on === null && a.stuck === null && a.out <= 0 && a.waits === null && !this.isHeld(a.id)) {
        const stays = a.memo["stays"] === 1 || this.defs(a).some((d) => d.on.stays?.(this, a, d.n)) || this.crew.some((m) => m.d.on.stays?.(this, a, m.d.n)) || s.arms.some((b) => b !== a && this.defs(b).some((d) => d.on.staysOther?.(this, b, d.n, a)));
        if (!stays) {
          this.away(a, "gone");
          continue;
        }
      }
      a.acted = a.threw = a.limp = false;
      if (a.memo["stays"] === 1 || a.memo["unpacked"] === 1) { const { stays: _, unpacked: _out, ...memo } = a.memo; a.memo = memo; }
      if (a.out > 0) a.out--;
    }
    for (const x of s.things.slice()) if (x.card !== null && !x.stands && !this.isHeld(x.id)) this.vanish(x);
    s.gone.push(...s.later.filter((q) => q.ever["soon"] !== 1));
    s.deck.push(...s.later.filter((q) => q.ever["soon"] === 1));
    s.later = NONE;
  }

  /** The acts of hers that a foe had put off. */
  late(): void {
    const { s } = this;
    for (const a of s.arms.slice()) {
      if (a.waits === null || !this.inPlay(a)) continue;
      const key = a.waits;
      a.waits = null;
      a.acted = a.limp = false;
      if (this.can(key)) this.act(key, true);
      else this.ev.push({ t: "toolate", arm: a.id, key });
      a.acted = a.threw = false;
      if (a.on === null) a.limp = false;
    }
  }
  /** Up to how many places the hands are filled as a turn begins. `tell` hears each change with whose it is, so that the page can say why fewer hands come, or more. */
  room(first = false, tell?: (by: string, n: number) => void): number {
    const { s } = this;
    let room = s.places.length;
    const now = (by: string, n: number): void => {
      if (n !== room) tell?.(by, n - room);
      room = n;
    };
    now(s.moreBy, room + s.more);
    if (first) for (const [by, n] of [["tired", -RULES.begins], ["rested", RULES.begins]] as const) if (s.begins.includes(by)) now(by, room + n);
    for (const a of s.arms) for (const d of [this.def(a), ...a.learned.map((l) => this.def(l))]) if (d.on.room !== undefined) now(a.id, d.on.room(this, a, d.n, room));
    for (const [i, p] of (this.odd ?? NONE).entries()) if (p?.on.room !== undefined) now(`place${i}`, p.on.room(this, null, p.n, room));
    for (const m of this.crew) if (m.d.on.room !== undefined) for (let i = this.times(m); i > 0; i--) now(`q${m.id}`, m.d.on.room(this, null, m.d.n, room));
    for (const f of s.foes) {
      const k = this.kind(f);
      if (k.hooks.room !== undefined) now(f.id, k.hooks.room(this, f, k.n, room));
    }
    return Math.max(RULES.least, room);
  }
  /** Step 8: the next turn. */
  dawn(first: boolean): void {
    const { s } = this;
    if (!first) s.turn++;
    if (!first) this.arrive();
    if (s.battle !== undefined) s.battle = { stormed: stormedAt(s.lights), ...s.battle, aim: this.aimsAt() };
    this.late();
    const room = this.room(first, (by, n) => this.ev.push({ t: "room", by, n }));
    s.more = 0;
    this.fill(room);
    this.aim();
    this.all("turn");
    this.foesAll("turn");
    this.workAll("dawn");
    this.look();
  }
  /** Who was still to come is a turn nearer, and there once its turn has come, or once nobody else is left (asked for so, 2026-12-23): then whoever would have come next. It strikes from that turn on, as the others do. Where the row is full it waits for the first place in it. Whoever is let out by another ship is there when that one has said so. */
  private arrive(): void {
    const { s } = this;
    if (s.comes === undefined || s.comes.length === 0) return;
    const alone = !s.foes.some((f) => !this.kind(f).meek), lets = s.foes.some((f) => this.kind(f).lets === true), near = s.comes.map((x): Coming => { if (x.sent && lets) return x; const { sent: _, ...own } = x; return { ...own, in: Math.max(0, x.in - 1) }; }), next = alone ? Math.min(...near.flatMap((x) => (x.sent ? [] : [x.in]))) : 0, now = (x: Coming): boolean => x.in <= (x.sent ? 0 : next);
    s.comes = near.filter((x) => !now(x));
    for (const x of near) if (now(x)) {
      const f = this.enter(x.kind, x.slot, x), k = f && this.kind(f);
      if (k === undefined) s.comes = [...s.comes, { ...x, in: x.sent ? 0 : 1 }].sort((a, b) => a.slot - b.slot);
      else if (x.ready === true) f!.next = due(k.plan(f!, s.turn, (n) => this.roll(n), k.n, this));
    }
  }
  /** They have not seen her yet: they do nothing, and show nothing. */
  private unseen(): boolean {
    return this.s.turn === 1 && this.s.begins.includes("unseen");
  }
  /** The foes show what they will do. */
  aim(): void {
    const { s } = this;
    const sees = this.crew.some((m) => m.d.on.foresees?.(this, null, m.d.n)) || s.arms.some((a) => this.defs(a).some((d) => d.on.foresees?.(this, a, d.n)));
    for (const f of s.foes) {
      const k = this.kind(f), told = k.tells === true ? f.dice : undefined;
      if (k.tells === true) f.dice = Array.from({ length: TOLD.many }, () => this.roll(TOLD.of));
      if (f.acts.some(waits)) { f.acts = later(f.acts); continue; }
      const roll = told === undefined ? (n: number): number => this.roll(n) : thrown(told);
      const acts = this.planned(f, f.next ?? k.plan(f, s.turn, roll, k.n, this));
      f.acts = this.unseen() ? NONE : acts;
      f.next = sees ? k.plan(f, s.turn + 1, roll, k.n, this) : null;
      for (const x of f.acts) if (x.rib !== undefined && x.n !== undefined) f.most = Math.max(f.most, x.n);
    }
  }
  /** What a ship that tells it (`tells`) will do in the turn after this one. Asked of the fight as this turn leaves it, for some of what it goes by is only settled there. */
  ahead(f: Foe): readonly Act[] | null {
    const k = this.kind(f);
    if (k.tells !== true || f.dice === undefined || f.still > 0) return null;
    return f.acts.some(waits) ? later(f.acts) : this.planned(f, k.plan(f, this.s.turn + 1, thrown(f.dice), k.n, this), this.s.turn + 1);
  }
  /** All it plans for a turn, with the numbers as they will be. What the siege adds goes on the first blow of a ship in a turn, and not on each of several (asked for so, 2026-12-23). */
  planned(f: Foe, plan: readonly Act[], turn: number = this.s.turn): Act[] {
    const first = plan.findIndex((x) => x.rib !== undefined && x.n !== undefined);
    return plan.map((x, i) => this.sized(f, x, turn, x.t === "load" || i === first));
  }
  /**
   * An act with its number as it will be: the difficulty's share, the siege, what has been taken off it. A gun that loads
   * says what it will fire, in the turn it fires. `turn`: the one this act is for. `first`: the siege adds to it.
   */
  private sized(f: Foe, x: Act, turn: number, first: boolean): Act {
    const { s } = this;
    // What burns is whole too, as it is said and as it is taken: the Eider's 5.2 left 64.8 blood on the page (a player, 2026-12-28).
    if ((x.rib === undefined && x.t !== "load") || x.n === undefined) return x.n === undefined || Number.isInteger(x.n) ? x : { ...x, n: Math.round(x.n) };
    if (x.counts === true) return { ...x, n: Math.max(0, x.n - f.weak) };
    const at = x.t === "load" ? turn + (x.in ?? 1) : turn;
    const late = Math.max(0, at - RULES.calm) * RULES.grows;
    const { even, ...act } = x, share = s.hits * (at === 1 && s.begins.includes("seen") ? RULES.seen : 1) * (s.even === undefined ? 1 : evened(even ?? this.kind(f).hard?.even, s.even));
    const adds = first ? Number(f.memo["harder"] ?? 0) : 0;
    return { ...act, n: Math.max(0, Math.round((x.n + late) * share) + (first ? harderAt(s.lights) : 0) + adds - f.weak), ...(adds > 0 ? { adds } : {}) };
  }

  // -------------------------------------------------------------------------

  /** The first turn: the deck is shuffled, she is laden, they come. */
  begin(foes: readonly string[], arrives: readonly Arrives[] = NONE, back: readonly ComesBack[] = NONE): void {
    this.s.deck = this.shuffle(this.s.deck);
    // Who comes later has its place from the start, and nobody else gets it. Where there are more of them than the row has places, they wait behind it.
    const behind = foes.length > RULES.foes ? RULES.row : 0;
    if (arrives.length > 0) this.s.comes = arrives.map(({ foe, turn, ready }) => ({ kind: foes[foe] as string, in: turn - 1, slot: behind + foe, ...(ready === undefined ? {} : { ready }) }));
    if (back.length > 0) this.s.comes = back.map((x, i) => ({ ...x, in: 0, slot: foes.length + i, sent: true }));
    for (const [i, kind] of foes.entries()) if (!arrives.some((x) => x.foe === i)) this.enter(kind);
    // The ship that lets them out has as many of them as there are.
    if (back.length > 0) for (const f of this.s.foes) if (this.kind(f).lets === true) f.hull = f.max = back.length;
    if (back.length > 0) this.arrive();
    if (this.s.begins.includes("wounded")) Object.assign(this.s.wounds[RULES.middle] as Wound, { n: RULES.wounded, was: RULES.wounded });
    // The first of its group is the ship at the way out, whoever stands beside it with more hull: at Appeal the mark was on a ship that had come back (asked for so, 2026-12-24).
    const [boss] = this.s.begins.includes("weak") ? this.s.foes : NONE, by = boss && this.kind(boss).handsOn, thin = this.s.foes.find((f) => f.kind === by) ?? boss;
    if (thin) thin.thin = "";
    for (const c of this.s.deck.slice()) {
      const d = this.def(c);
      if (d.on.fightStart !== undefined) this.call(d, "fightStart", c, null);
    }
    this.crewCall("fightStart", null);
    if (this.s.battle !== undefined) { this.s.battle = { ...this.s.battle, stormed: 0 }; if (this.storms(0)) this.won(); }
    this.dawn(true);
  }
  /** The same fight as she knows it: what she cannot see is dealt again. */
  redeal(seed: number): void {
    this.s.dice = (this.s.dice ^ Math.imul(seed + 1, 0x9e3779b1)) >>> 0;
    this.s.deck = this.shuffle(this.s.deck);
  }
}

export type Laid = {
  readonly seed: number;
  readonly group: string;
  readonly act: number;
  readonly rank: State["rank"];
  readonly foes: readonly string[];
  readonly arrives?: readonly Arrives[];
  readonly back?: readonly ComesBack[];
  readonly deck: readonly { readonly uid: string | null; readonly id: string; readonly way: Face; readonly plus?: number; readonly fed?: number }[];
  readonly people: State["people"];
  readonly places: readonly string[];
  readonly blood: number;
  readonly max: number;
  readonly containers: number;
  readonly lights: number;
  readonly battle?: true;
  readonly hits: number;
  readonly hulls?: number;
  readonly hard?: boolean;
  readonly even?: number | undefined;
  readonly follows?: true;
  readonly cubicles?: readonly number[];
  readonly beaten?: readonly string[];
  readonly habit?: Habit;
  readonly begins: readonly string[];
  readonly carry: State["carry"];
};
/** The state before anything has happened. */
export function lay(o: Laid): State {
  const all = cubiclesIn(o);
  return {
    group: o.group, act: o.act, rank: o.rank, dice: Math.imul(o.seed, 2654435761) >>> 0, turn: 1, blood: o.blood, max: o.max, next: 1, arms: [],
    deck: o.deck.map((c, i): Card => ({ id: `a${i}`, uid: c.uid, card: c.id, way: c.way, plus: c.plus ?? 0, learned: NONE, ever: NOTHING })), gone: [], foes: [],
    things: Array.from({ length: o.containers }, (_, i): Thing => ({ id: `c${i}`, kind: "crate", n: RULES.crate, of: null, rib: null, home: bayAt(all[i % all.length] as number), ...(i < all.length ? { rack: all[i] as number } : {}), left: null, land: null, stands: false, held: 0, aim: null, bag: NONE, by: null, air: 0, words: null, card: null, plan: NONE, memo: NOTHING })),
    wounds: Array.from({ length: RULES.ribs }, (): Wound => ({ n: 0, was: 0, by: null })), places: o.places, people: o.people, lights: o.lights, ...(o.battle === true ? { battle: { aim: "" } } : {}), dark: 0, more: 0, moreBy: "", rest: false, hits: o.hits, ...(o.hulls === undefined ? {} : { hulls: o.hulls }), ...(o.hard === true ? { hard: true } : {}), ...(o.even === undefined ? {} : { even: o.even }), ...(o.follows === undefined ? {} : { follows: o.follows }), cubicles: all, begins: o.begins, now: quiet(), last: quiet(),
    ...(o.deck.some((c) => c.plus !== undefined) ? { fed: Object.fromEntries(o.deck.flatMap((c) => (c.uid === null || c.plus === undefined ? [] : [[c.uid, c.fed ?? 0]]))) } : {}),
    did: NONE, didLast: NONE, letBy: NONE, later: NONE, lure: null, began: o.blood, used: NONE, earned: NONE, notes: NOTHING, ...(o.beaten === undefined ? {} : { beaten: o.beaten }), ...(o.habit === undefined ? {} : { habit: o.habit }), carry: o.carry, cost: {}, over: null,
  };
}
export function start(k: Known, o: Laid): State {
  const f = new Fight(k, lay(o));
  f.begin(o.foes, o.arrives, o.back);
  return f.s;
}
/** `showed`: it drew a card or threw a die, so what it shows was hidden until now. */
export type Stepped = { readonly state: State; readonly events: readonly Json[]; readonly showed: boolean };
export function step(k: Known, s: State, key: string, mute = false): Stepped {
  const f = new Fight(k, copy(s), mute);
  f.press(key);
  return { state: f.s, events: f.ev, showed: f.showed };
}
/**
 * The end of the turn, up to where the next one would begin: the same code, on a copy. `past`: where her blood runs out on the way, all that comes after that is told as well, as it would come if she lived, and
 * the state is lost with 0 blood in the end. For whoever looks at it: with her wounds alone enough to kill her the page showed no blow at all, and one closed wounds with nine orders and died of a 36 and a 16
 * that had stood nowhere (a player, 2026-12-27).
 */
export function forecast(k: Known, s: State, past = false): Stepped {
  const f = new Fight(k, copy(s));
  if (s.over === null) {
    f.peek = true;
    f.past = past;
    f.night();
    if (f.dead) { f.s.over = "lost"; f.s.blood = 0; }
  }
  return { state: f.s, events: f.ev, showed: f.showed };
}
/** The hand that will make a wound of a blunt blow of `x` there as this turn ends, and how large a one: asked once everything is squeezed, for what a hand holds may close or break by that. */
export function bruise(k: Known, s: State, rib: number, x: number, by: string): { readonly hand: Arm; readonly n: number } | null {
  const now = new Fight(k, s);
  if (now.bruises(rib, x, by) === null) return null;
  const then = new Fight(k, copy(s));
  then.peek = true;
  return then.untilBlows() ? then.bruises(rib, x, by) : null;
}
/** A bay where something may stand: what her hands give for it there, and which ships that are caught would not be any more, itself or another. */
export type Seated = { readonly rib: number; readonly gains: readonly Gain[]; readonly loose: readonly string[]; /** The ship is dragged there, past the bays between. */ readonly drags: boolean };
/** `arm`: whose words give it. `text`, `n`: `Seat.text`, and every number for it. */
export type Gain = { readonly arm: string; readonly text: string; /** It gives nothing there: that is over when the turn is, and `text` says so. */ readonly ends: boolean; readonly n: Numbers };
/** Every bay that something held may be set before, the one it stands at among them, each asked of the board as it would be then. */
export const seats = (k: Known, s: State, id: string): readonly Seated[] => new Fight(k, s).seats(id);
export const keys = (k: Known, s: State, every = false): string[] => new Fight(k, s).keys(every);
export const can = (k: Known, s: State, key: string): boolean => new Fight(k, s).can(key);
export function guess(k: Known, s: State, seed: number): State {
  const f = new Fight(k, copy(s));
  f.redeal(seed);
  return f.s;
}
