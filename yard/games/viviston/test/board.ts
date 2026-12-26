// A board for a test: these hands, these foes, these things, and keys to press on it. HOOKS.md, "Testing one".

import { againIn } from "../content/foes/appeal.ts";
import { ARMS } from "../content/arms.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import { can, copy, Fight, type FightBook, forecast, keys, know, lay, step } from "../fight/engine.ts";
import { type Act, type Arm, type Foe, foe, type Rule, rule, type State, type Thing, type ThingKind } from "../fight/types.ts";
import type { Habit } from "../rules/fight-door.ts";
import type { Json, Way } from "../rules/types.ts";

/** A foe that does each turn what the board says, and nothing else. */
const post = foe({ act: 0, hull: 100, pull: 99, wreck: 6, parts: [], n: {}, text: "", plan: (f) => JSON.parse(String(f.memo["acts"] ?? "[]")) as Act[] });

const rulesOf = (of: Readonly<Record<string, object>>): Record<string, Rule<any>> =>
  Object.fromEntries(Object.entries(of).flatMap(([id, x]) => ("fight" in x && typeof x.fight === "object" && x.fight !== null && "on" in x.fight ? [[id, x.fight as Rule<any>]] : [])));
/** Nobody aboard sees the next turn any more; what the ships say of it is still the fight's. */
const seer = rule({ n: {}, text: "", on: { foresees: () => true } });

export const BOOK: FightBook = { parts: PARTS, people: { ...rulesOf(PEOPLE), seer }, places: rulesOf(ARMS), foes: { ...KINDS, post }, again: againIn, name: (id) => id };
export const K = know(BOOK);

/** `acts`: what a `post` does every turn (any other kind: this turn). `caught`: it stays caught though nobody holds it. */
export type OnBoard = { readonly kind?: string; readonly hull?: number; readonly pull?: number; readonly acts?: readonly Act[]; readonly caught?: true };
export type Lying = { readonly kind: ThingKind; readonly n?: number; readonly of?: string; /** The hand that holds it. */ readonly in?: string; readonly rib?: number };
export type Board = {
  /** "whip", "whip+own", "whip+metal", "whip+both": they are a0, a1, ... "whip:2" has a grip of 2 whatever the card says: for a test of what it does, not of its number. */
  readonly hand: readonly string[];
  /** Under them in the deck, numbered on. The last is drawn first. */
  readonly deck?: readonly string[];
  /** The same, among the spent. */
  readonly gone?: readonly string[];
  /** Kinds, or a post as you say: f1, f2, ... */
  readonly foes?: readonly (string | OnBoard)[];
  /** They drift, unless they are held or stand. Their ids: `s.things`. */
  readonly things?: readonly Lying[];
  /** Containers on her back: c0, c1, ... */
  readonly crates?: number;
  /** The cubicles that hold cargo: her containers stand in the first of them. All twenty when left out. */
  readonly cubicles?: readonly number[];
  /** By rib. */
  readonly wounds?: Readonly<Record<number, number>>;
  /** What hands hold as it begins, no act used: { a0: "f1" }. */
  readonly on?: Readonly<Record<string, string>>;
  readonly people?: readonly string[];
  /** Kinds of place; five plain ones. */
  readonly places?: readonly string[];
  readonly blood?: number;
  readonly lights?: number;
  /** How hard the ships hit, as the difficulty has it; 1: as their records say. */
  readonly hits?: number;
  /** What the ships' hull is multiplied by. */
  readonly hulls?: number;
  /** The ships are as they are on Hard. */
  readonly hard?: boolean;
  /** It is the battle over the city, and her Swarmers are sent there first: a ship, `w0` to `w4`, `her`; true: nobody has said. */
  readonly battle?: true | string;
  readonly turn?: number;
  readonly seed?: number;
  /** What she has done in this run so far, by its kind. */
  readonly habit?: Habit;
};

export function board(o: Board): State {
  const said = [...o.hand, ...(o.gone ?? []), ...(o.deck ?? [])].map((x) => x.split(":"));
  const cards = said.map(([x = ""]) => { const [id = "", way] = x.split("+"); return { uid: null, id, way: (way ?? null) as Way | "both" | null }; });
  const f = new Fight(K, lay({
    seed: o.seed ?? 1, group: "", act: 1, rank: "fight", foes: [], deck: cards, people: (o.people ?? []).map((id) => ({ id, counts: {} })), places: o.places ?? ["plain", "plain", "plain", "plain", "plain"],
    blood: o.blood ?? 70, max: 70, containers: o.crates ?? 0, lights: o.lights ?? 40, ...(o.battle === undefined ? {} : { battle: true as const }), hits: o.hits ?? 1, hulls: o.hulls ?? 1, hard: o.hard === true, ...(o.habit === undefined ? {} : { habit: o.habit }), begins: [], carry: {}, ...(o.cubicles === undefined ? {} : { cubicles: o.cubicles }),
  }));
  const { s } = f;
  s.turn = o.turn ?? 1;
  s.deck = s.deck.map((c, i) => { const grip = said[i]?.[1]; return grip === undefined ? c : { ...c, plus: Number(grip) - f.def(c).grip }; });
  o.hand.forEach((_, i) => f.fetch(s.deck.find((c) => c.id === `a${i}`) as State["deck"][number]));
  s.gone = s.deck.splice(0, o.gone?.length ?? 0);
  for (const x of o.foes ?? []) {
    const p = typeof x === "string" ? { kind: x } : x;
    const g = f.enter(p.kind ?? "post") as Foe;
    if (p.hull !== undefined) g.hull = g.max = p.hull;
    if (p.pull !== undefined) g.pull = p.pull;
    if (p.acts !== undefined) f.memo(g, "acts", JSON.stringify(p.acts));
    if (p.caught) g.kept = 99;
  }
  f.aim();
  (o.foes ?? []).forEach((x, i) => {
    if (typeof x !== "string" && x.kind !== undefined && x.acts !== undefined) (s.foes[i] as Foe).acts = x.acts;
  });
  for (const x of o.things ?? []) {
    const y = f.scrap(x.n ?? (x.kind === "crate" ? 7 : 6), x.rib === undefined ? {} : { rib: x.rib }) as Thing;
    // Its id must say what it is.
    Object.assign(y, { id: `${{ crate: "c10", wreck: "k", shell: "s", plate: "p", gun: "g", scrap: "h", fruit: "b" }[x.kind]}${y.id.slice(1)}`, kind: x.kind, of: x.of ?? (x.kind === "wreck" || x.kind === "gun" ? "post" : null) });
    if (x.in !== undefined) f.puts(f.hand(x.in) as Arm, y.id);
  }
  for (const [rib, n] of Object.entries(o.wounds ?? {})) Object.assign(s.wounds[Number(rib)] as object, { n, was: n });
  for (const [a, id] of Object.entries(o.on ?? {})) f.puts(f.hand(a) as Arm, id);
  if (s.battle !== undefined) s.battle = { aim: typeof o.battle === "string" ? o.battle : f.aimsAt() };
  f.look();
  return copy(s);
}

/** Does these one after another; each must be allowed. */
export const press = (s: State, ...pressed: readonly string[]): State =>
  pressed.reduce((at, key) => {
    if (!can(K, at, key)) throw new Error(`cannot "${key}"; there is: ${keys(K, at).join(" ")}`);
    return step(K, at, key).state;
  }, s);
/** The key that stows this, where whoever does not choose is told to. */
export const stowKey = (s: State, id: string): string => keys(K, s).find((k) => k.startsWith(`stow:${id}:`)) ?? `no hand can stow ${id}`;
/** So many turns end. */
export const end = (s: State, turns = 1): State => press(s, ...Array.from({ length: turns }, () => "end"));
/** The state as the page foretells it: the end of this turn, before the next one begins. */
export const night = (s: State): State => forecast(K, s).state;
export const allowed = (s: State, key: string): boolean => can(K, s, key);
/** What the page is told of this act. */
export const events = (s: State, key: string): readonly Json[] => step(K, s, key).events;
/** To ask what a hook could: `ask(s).caught(...)`, `power`, `front`, `pullOf`. */
export const ask = (s: State): Fight => new Fight(K, copy(s));
