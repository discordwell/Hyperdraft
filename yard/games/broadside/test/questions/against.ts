// Proofs of the answers in wiki/questions.ts, by their ids: whoever is against her, and the way between two fights.
// test/wiki-questions.test.ts plays them all.
//
// A proof puts a few things on the board (`small`, a fight against small foes; `duel`, a match) and from there goes only by
// keys through the game's own `step`: what a player presses, and `his:...` for what the captain orders, so nobody has to
// think for him. The run's proofs go from `run.start` by the keys of its stops, and a fight on the way is laid out so that
// its next End turn is the last one (`fought`). A proof shows what makes its answer true, the contrast included: one that
// would pass were the answer wrong proves nothing.

import { expect } from "vitest";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import type { Shape } from "../../client/engine.ts";
import { engine } from "../../client/engine.ts";
import { fight, run } from "../../content/run.ts";
import { CARDS } from "../../play/grid/shadow/core.mjs";
import type { Hard, Run, Ship } from "../../play/run/road.mjs";
import { CAPTAIN, END, FIGHT, REGULAR, WRECK, YARD } from "../../play/run/table.mjs";
import { FOES, HIS_ORDERS, OUT, PARTS, RULES, RUNS, SLEEPS, TAKEN } from "../../wiki/questions.ts";
import type { Proofs } from "../helpers/proof.ts";

// ---- the state of a fight, as far as the proofs read and lay it (play/grid/shadow/core.mjs `newFight`) -----------------------

type Place = readonly [number, number];
type Lies = { card: string; what: string; hull: number };
type Out = { id: number; card: string; x: number; y: number; hull: number; on: number | string | null };
type Way = { readonly in: number; readonly runs: number } | null;
type Own = {
  x: number; y: number; face: number; lights: number; lightsMax: number; orders: number; parts: string[]; worn: number; grip: number; crew: number;
  helm: { by: number; in: number } | null; bays: (Lies | null)[]; guns: (string | null)[]; shut: (string | number | null)[]; ships: Out[];
  hand: { uid: string; id: string }[]; deck: string[]; pile: string[]; gone: string[];
  bound: { readonly arms?: readonly number[]; readonly half?: string; readonly way?: Way } | null;
};
type Foe = { id: number; kind: string; x: number; y: number; face: number; aims: number; held: number; hull?: number };
type Torpedo = { id: number; kind: string; x: number; y: number };
type State = Own & {
  turn: number; next: number; ox: number; oy: number; waits?: number; over: string | null; prizes?: string[]; late: { t: number; kind: string }[];
  foes: Foe[]; torps: Torpedo[]; rubble: number[]; chains: unknown[]; him: Own; captain: object;
};
type Event = { readonly t: string; readonly id?: string; readonly by?: string; readonly to?: string; readonly why?: string; readonly dmg?: number; readonly n?: number; readonly bay?: number; readonly lost?: boolean };
type After = { readonly state: State; readonly events: readonly Event[] };
type Seen = {
  readonly out: readonly [number, number]; readonly crew: readonly [number, number]; readonly falls: readonly { readonly in: number; readonly cells: readonly Place[] }[];
  readonly me: { readonly bays: readonly { readonly shut: string | null }[]; readonly armor: { readonly bow: { readonly plates: number } } };
  readonly him: { readonly crew: number; readonly armor: Readonly<Record<"port" | "starboard" | "bow" | "stern", { readonly armor: number }>>; readonly end: { readonly line?: readonly Place[] | null } };
};
/** The rules as the page calls them (play/grid/shadow/rules.mjs); play.d.ts names what the shell's half of the game needs. */
const rules = fight as unknown as {
  start(seed: number, id: string, hard: Hard, has: object): State;
  step(s: State, key: string): After;
  legal(s: State): readonly { readonly key: string }[];
  turned(s: State): State;
  see(s: State): Seen;
};

// ---- a board -----------------------------------------------------------------------------------------------------------------

const D: readonly Place[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const W = 44; // the window of play/grid/shadow/core.mjs
type Great = Pick<Own, "x" | "y" | "face">;
/** The place t spaces ahead of the middle of a great ship and o to its starboard. */
const at = (g: Great, t: number, o: number): Place => { const [dx, dy] = D[g.face]!; return [g.x + t * dx - o * dy, g.y + t * dy + o * dx]; };
/** And a place told so: [ahead, to starboard]. */
const from = (g: Great, { x, y }: { readonly x: number; readonly y: number }): Place => { const [dx, dy] = D[g.face]!, a = x - g.x, b = y - g.y; return [a * dx + b * dy, b * dx - a * dy]; };
/** Where something lies on the board itself: the window goes along with her. */
const lies = (s: State, q: { readonly x: number; readonly y: number }): Place => [q.x + s.ox, q.y + s.oy];
const none = <T,>(): (T | null)[] => Array<T | null>(6).fill(null);
const bare = () => ({ hand: [], deck: [], pile: [], ships: [], gone: [], bays: none<Lies>(), guns: none<string>(), helm: null });
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

type Stands = readonly [kind: string, t: number, o: number, face: number, more?: Partial<Foe>];
/** Somebody far off who keeps a fight going and does nothing in it. */
const FAR_OFF: Stands = ["screen", 18, -18, 2, { held: 99 }];
const puts = (s: State, [kind, t, o, face, more]: Stands): Foe => { const [x, y] = at(s, t, o), f = { id: s.next++, kind, x, y, face: (s.face + face) % 4, held: 0, aims: 0, to: null, ...({ count: 0, slow: 0, took: 0, had: 0 }), ...more }; s.foes.push(f); return f; };
/** A fight against small foes, each at [ahead of her, to her starboard] and looking along `face` against hers. In this turn they stay where they are; from the next on they do as the rules have it. */
function small(foes: readonly Stands[], has: object = {}): State {
  const s = copy(rules.start(1, "road.picket", "regular", { deck: [], ...has }));
  Object.assign(s, bare(), { late: [], rubble: [], torps: [], chains: [], foes: [] });
  for (const f of [...foes, FAR_OFF]) puts(s, f);
  return s;
}
/** A match against this captain with nothing out and no cards, he with none of his parts and no wish to come for her. him: [ahead of her, to her starboard, face against hers]. */
function duel([t, o, face]: readonly [number, number, number], id = "match.first", hull = 40): State {
  const s = copy(rules.start(1, id, "hard", { deck: [] })), { bays } = s.him, [x, y] = at(s, t, o);
  Object.assign(s, bare(), { rubble: [], drift: null, mass: null, torps: [], foes: [], late: [], lights: hull, lightsMax: hull, captain: { ...s.captain, then: null, chase: null, later: null } });
  Object.assign(s.him, bare(), { x, y, face: (s.face + face) % 4, parts: [], ...(id === "match.coldstart" && { bays }) });
  return s;
}
/** A ship of hers or of his that is out already. Gives its id, as the keys name it. */
function out(s: State, own: Own, card: string, [x, y]: Place, on: Out["on"] = null): string {
  const K = CARDS[card]! as unknown as { readonly hull: number; readonly go: number; readonly fuel?: number; readonly loads?: number };
  own.ships.push({ id: s.next++, kind: run.plain(card), card, x, y, face: s.face, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: 0, sent: 0, on, at: null, keep: from(own, { x, y }), prey: null, boarded: 0, age: 0, struck: 0 } as Out);
  return `s${s.next - 1}`;
}
/** One of hers at the side of foe f, with it. */
const beside = (s: State, card: string, f: Foe, [a, b]: Place = [-1, 0]): string => out(s, s, card, [f.x + a, f.y + b], f.id);
const gun = (card = "gun"): Lies => ({ card, what: "gun", hull: 1 });
/** A torpedo on its way, theirs or hers, n to whom it meets. It lies at [ahead, to starboard] of this great ship and runs along `face` against it. */
function torpedo(s: State, g: Great, [t, o, face]: readonly [number, number, number], { n = 4, mine = false, runs = RULES.run }: { readonly n?: number; readonly mine?: boolean; readonly runs?: number } = {}): string {
  const [x, y] = at(g, t, o); s.torps.push({ id: s.next++, kind: "torpedo", x, y, ...{ face: (g.face + face) % 4, n, run: runs, turns: 0, hull: 1, ...(mine && { mine: 1, card: "torpedo" }) } }); return `s${s.next - 1}`;
}
const rubbleAt = ([x, y]: Place): number => y * W + x;

const press = (s: State, ...keys: readonly string[]): State => keys.reduce((q, key) => rules.step(q, key).state, s);
/** The turn ends on these keys, and where nobody has said what he orders he orders nothing. */
const ends = (s: State, ...keys: readonly string[]): After => rules.step(press(s, ...(s.waits === 1 && !keys[0]?.startsWith("his:") ? ["his:"] : []), ...keys), "end");
const turn = (s: State, ...keys: readonly string[]): State => ends(s, ...keys).state;
/** As many turns as it takes, and no more than twelve. */
function until(s: State, is: (s: State) => boolean): State { let q = s; for (let i = 0; i < 12 && !is(q); i++) q = turn(q); expect(is(q), "it comes to that").toBe(true); return q; }
const hit = (events: readonly Event[], to: string, by?: string): Event[] => events.filter((e) => e.t === "hit" && e.to === to && (by === undefined || e.by === by));
const gone = (events: readonly Event[], id: string): string | undefined => events.find((e) => e.t === "gone" && e.id === id)?.why;
const can = (s: State, key: string): boolean => rules.legal(s).some((k) => k.key === key);
const shuts = (s: State): (string | null)[] => rules.see(s).me.bays.map((b) => b.shut);
const kinds = (s: State): string[] => s.foes.map((f) => f.kind);

// ---- a run -------------------------------------------------------------------------------------------------------------------

const go = (s: Run, ...keys: readonly string[]): Run => keys.reduce((q, key) => run.step(q, key).state, s);
const keysOf = (s: Run): string[] => run.legal(s).map((k) => k.key);
const board = (s: Run): State => s.fight as unknown as State;
/** What the run shows of a stop (play/run/road.mjs `see`), as far as the proofs read it. */
const seen = (s: Run) => run.see(s) as unknown as { readonly asks: string | null; readonly then: Run; readonly course: { readonly next: number | null } };
type Kept = Run & { readonly sits: readonly (string | null)[]; readonly next: readonly string[]; readonly wrecked: readonly string[]; readonly way: readonly number[] };
const kept = (s: Run): Kept => s as Kept;
const jams = (s: Run): number => s.deck.filter((id) => id === "jammed").length;

/** From a stop on: what is not pointed at yet is left lying, and at a signal the last choice is taken, which costs nothing. */
function sail(from: Run): Run {
  let s = from;
  for (let i = 0; i < 20; i++) {
    const keys = keysOf(s); if (keys.includes("sail")) return go(s, "sail");
    const { asks, course } = seen(s), one = (start: string) => keys.find((k) => k.startsWith(start));
    const key = asks === "card" ? "card:none" : asks === "one" ? "none" : asks === "pick" ? keys.filter((k) => k.startsWith("pick:")).at(-1) : asks === "course" ? one(course.next === null ? "next:" : "after:") : one(`${asks}:`);
    if (key === undefined) throw new Error(`nothing to say to ${asks}`); s = go(s, key);
  }
  throw new Error("she does not get away from this stop");
}
/** The fight she is in ends with its next End turn, she with this much hull: nobody is left, or he breaks up, or it is turn twelve and he is whole. */
function fought(s: Run, how: "won" | "away" = "won", hull: number = board(s).lights): Run {
  const f = copy(board(s)); Object.assign(f, { lights: hull, foes: [], late: [], torps: [], rubble: [], chains: [] });
  const captain = f.waits === 1; if (captain) { Object.assign(f.him, bare(), how === "won" ? { lights: 0 } : {}); f.captain = { ...f.captain, end: null, later: null }; if (how === "away") f.turn = RULES.lasts; }
  const done = go({ ...s, fight: f as unknown as NonNullable<Run["fight"]> }, ...(captain ? ["his:"] : []), "end");
  expect(done.place, "the fight is over").not.toBe("fight"); return done;
}
const captainHere = (s: Run): boolean => s.place === "fight" && run.stopAt(s).kind === "captain";
const stopHere = (kind: string, act = 0) => (s: Run): boolean => s.act === act && s.place === "stop" && s.at > 0 && run.stopAt(s).kind === kind;
/** On and on until it is so, every fight won with no loss; null where the run ends before that. */
function on(from: Run, is: (s: Run) => boolean): Run | null { let s = from; for (let i = 0; i < 200; i++) { if (is(s)) return s; if (s.place === "end") return null; s = s.place === "fight" ? fought(s) : sail(s); } return null; }
/** The first of these runs in which it comes to that. */
function first(is: (s: Run) => boolean, hard: Hard = "hard"): Run { for (let seed = 1; seed < 60; seed++) { const s = on(run.start(seed, hard), is); if (s !== null) return s; } throw new Error("no run comes to that"); }
/** The same run with another captain waiting in the fight she is in. */
function against(s: Run, id: string, more: Partial<Kept> = {}): Run {
  const c = copy(s), rows = c.chart.rows.map((row, r) => row.map((q, l) => (r === c.at - 1 && l === kept(c).way.at(-1) ? { ...q, id } : q)));
  return { ...c, chart: { ...c.chart, rows }, fighting: id, ...more } as Run;
}

export const PROOFS: Proofs = {
  // ---- small foes ------------------------------------------------------------------------------------------------------
  "their-own-ships": {
    says: "yes", shows: "the Railgun's line with a Gunship in it, a torpedo of theirs with a Gunship before it, and a captain's gun with his Corvette before it and without",
    run() {
      const s = until(small([["monitor", 0, 6, 3]]), (q) => rules.see(q).falls[0]?.in === 1), [x, y] = rules.see(s).falls[0]!.cells[1]!;
      const line = copy(s), gunship = puts(line, ["gunboat", 0, 0, 0]); [gunship.x, gunship.y] = [x - s.ox, y - s.oy];
      const shot = ends(line); expect(gone(shot.events, `f${gunship.id}`)).toBe("destroyed"); expect(hit(shot.events, `f${gunship.id}`, `f${line.foes[0]!.id}`)).toHaveLength(1);
      const past = (a: After) => hit(a.events, "me").reduce((n, e) => n + (e.dmg ?? 0), 0); expect(past(ends(s)), "with nobody in the line it is all hers").toBeGreaterThan(past(shot));
      const t = small([["gunboat", 0, -5, 1]]); torpedo(t, t, [0, -7, 1]); expect(hit(ends(t).events, `f${t.foes[0]!.id}`)).toHaveLength(1);
      const his = (way: boolean) => { const q = duel([0, -5, 0]); q.him.bays[4] = gun(); if (way) out(q, q.him, "corvette", at(q.him, 0, 2), null); return ends(q, "his:fire"); };
      expect(hit(his(false).events, "me", "gun")).toHaveLength(1);
      const waits = his(true); expect(waits.events.filter((e) => e.t === "gun")).toEqual([]); expect(waits.state.him.bays[4]?.card).toBe("gun"); expect(waits.state.him.ships[0]!.hull).toBe(CARDS["corvette"]!.hull);
    },
  },
  "next-ones-early": {
    says: "yes", shows: "a small fight of the pack in which the next two come after turns 2 and 3, with nobody left in turn 1 and with all of them there",
    run() {
      const s = copy(rules.start(1, "road.flanks", "regular", { deck: [] })), due = s.late.map((q) => q.t); expect(due).toEqual([2, 3]);
      const left = turn(s); expect([left.turn, left.late.length]).toEqual([2, 2]);
      s.foes = []; const early = turn(s); expect([early.turn, early.foes.length, early.late.map((q) => q.t)]).toEqual([2, 1, [3]]);
      const two = turn(early); expect(two.late.map((q) => q.t)).toEqual([3]); expect(turn(two).late).toEqual([]);
    },
  },
  "boarder-bay": {
    says: "fact", shows: "a Boarder that can reach all three bays of the side, with guns in none, one, two and all of them",
    run() {
      const held = (guns: readonly number[]) => { const s = small([["boarder", 4, -3, 1]]); for (const b of guns) s.bays[b] = gun(); return shuts(turn(turn(s))).indexOf("boarded"); };
      for (const guns of [[], [0], [1], [2], [0, 1], [0, 2], [1, 2]]) { const b = held(guns); expect(b, `guns in ${guns}`).toBeGreaterThanOrEqual(0); expect(b).toBeLessThan(3); expect(guns, "the bay it holds").not.toContain(b); }
      expect(held([0, 1, 2])).toBeGreaterThanOrEqual(0);
    },
  },
  "boarder-gun": {
    says: "no", shows: "a side full of guns: Fire in the turn in which the Boarder comes, and in the one in which it holds a bay",
    run() {
      const start = small([["boarder", 4, -3, 1]]); for (const b of [0, 1, 2]) start.bays[b] = gun(); const comes = turn(start), id = `f${comes.foes[0]!.id}`, holds = turn(comes), b = shuts(holds).indexOf("boarded"); expect(b).toBeGreaterThanOrEqual(0);
      const shot = ends(comes, "fire"); expect(gone(shot.events, id)).toBe("destroyed");
      const late = ends(holds, "fire"); expect(hit(late.events, "me", id)).toMatchObject([{ bay: b, lost: true }]); expect(late.events.some((e) => e.t === "gun" && e.bay === b)).toBe(false); expect([late.state.bays[b], late.state.guns[b]]).toEqual([null, null]);
    },
  },
  "guard-and-boarder": {
    says: "no", shows: "three turns of a Boarder at her side, with Deck Guard and without",
    run() {
      const three = (parts: readonly string[]) => { let s = turn(small([["boarder", 4, -3, 1]], { parts })); const id = `f${s.foes[0]!.id}`, all: After[] = []; s = turn(s); for (let i = 0; i < 3; i++) { const a = ends(s); all.push(a); s = a.state; } return { id, all, before: all[0]! }; };
      const w = three(["rail"]); for (const a of w.all) { expect(hit(a.events, w.id, "rail")).toMatchObject([{ n: PARTS.rail.hits, dmg: 0 }]); expect(kinds(a.state)).toContain("boarder"); expect(hit(a.events, "me")).toEqual([]); expect(shuts(a.state)).toEqual(none()); }
      expect(PARTS.rail.hits).toBeLessThan(FOES["boarder"]!.size);
      const o = three([]); expect(shuts(o.all[0]!.state)).toContain("boarded"); expect(hit(o.all[0]!.events, "me")).toHaveLength(1);
    },
  },
  "railgun-broken": {
    says: "yes", shows: "the turn in which the Railgun's shot falls: nothing done, broken by two Frigates, by a Slow Torpedo, and by three Long Guns+; and broken by two Frigates in the turn in which it is told",
    run() {
      const board = small([["monitor", 0, 6, 3]]), s = until(board, (q) => rules.see(q).falls[0]?.in === 1), id = `f${s.foes[0]!.id}`, hurt = (a: After) => hit(a.events, "me", id).length;
      expect(hurt(ends(s))).toBe(1);
      const ships = copy(s); beside(ships, "frigate", ships.foes[0]!, [0, -1]); beside(ships, "frigate", ships.foes[0]!, [1, -1]); const a = ends(ships); expect([gone(a.events, id), hurt(a)]).toEqual(["destroyed", 0]);
      const slow = copy(s), [t, o] = from(slow, slow.foes[0]!); torpedo(slow, slow, [t, o - 2, 1], { n: CARDS["slow"]!.hits!, mine: true }); const b = ends(slow); expect([gone(b.events, id), hurt(b)]).toEqual(["destroyed", 0]);
      const guns = copy(s); for (const bay of [3, 4, 5]) guns.bays[bay] = gun("long2"); const c = ends(guns, "fire"); expect(hurt(c)).toBe(1); expect(hit(c.events, id).length, "her guns reach it, after the shot").toBeGreaterThan(0);
      expect(c.events.findIndex((e) => e.t === "hit" && e.to === "me")).toBeLessThan(c.events.findIndex((e) => e.t === "gun"));
      const told = copy(until(board, (q) => rules.see(q).falls.length > 0)), when = rules.see(told).falls[0]!.in; expect(when).toBeGreaterThan(1); for (const [a, b] of [[0, -1], [1, -1]] as const) beside(told, "frigate", told.foes[0]!, [a, b]);
      let after = ends(told); expect(gone(after.events, id)).toBe("destroyed"); for (let i = 1; i < when; i++) { after = ends(after.state); expect(hurt(after)).toBe(0); }
    },
  },
  "launcher-broken": {
    says: "yes", shows: "a Launcher broken in the turn after it has sent, and its torpedo that turn and the next",
    run() {
      const s = copy(until(small([["torpedoBoat", 2, -7, 1]]), (q) => q.torps.length > 0)), [f] = s.foes, { id } = s.torps[0]!, place = (q: State) => lies(q, q.torps.find((p) => p.id === id)!);
      beside(s, "frigate", f!, [0, -1]); const a = ends(s); expect(gone(a.events, `f${f!.id}`)).toBe("destroyed");
      const [x0, y0] = place(s), [x1, y1] = place(a.state); expect(Math.abs(x1 - x0) + Math.abs(y1 - y0)).toBe(RULES.run);
      const next = ends(a.state).state.torps.find((p) => p.id === id); expect(next === undefined || String(place(ends(a.state).state)) !== String([x1, y1]), "it goes on").toBe(true);
    },
  },
  "flight-and-rubble": {
    says: "no", shows: "a Flight and a Corvette in the open, in rubble, and in rubble with Fighters out besides",
    run() {
      const play = (rubble: boolean, more = false) => { const s = small([["flight", 6, 3, 2]]), c = at(s, 5, 5), id = out(s, s, "corvette", c, rubble ? "here" : null); if (rubble) s.rubble = [rubbleAt(c)]; const f = more ? out(s, s, "drones", at(s, 2, 6)) : ""; const q = turn(s), a = ends(q), by = `f${q.foes.find((e) => e.kind === "flight")!.id}`; return [id, f, "me"].map((to) => hit(a.events, to, by).length); };
      expect(play(false)).toEqual([1, 0, 0]); expect(play(true)).toEqual([0, 0, 1]); expect(play(true, true)).toEqual([0, 1, 0]);
    },
  },
  "taken-ship": {
    says: "no", shows: "a Gunship taken by a Pod in a run: nobody new is hers, and the steel when the fight is won; and a Repair Ship of a captain who then gets away",
    run() {
      const s = first((q) => stopHere("fight")({ ...q, place: "stop" }) && q.place === "fight"), b = small([["gunboat", 0, -6, 1, { held: 9 }]]); beside(b, "boat", b.foes[0]!, [0, -1]);
      let q: Run = { ...s, fight: b as unknown as NonNullable<Run["fight"]> }; for (let i = 0; i < 2; i++) q = go(q, "end");
      expect([kinds(board(q)), board(q).ships.map((p) => p.card), board(q).prizes]).toEqual([["screen"], ["boat"], ["gunboat"]]);
      const won = fought(q); expect(won.steel - s.steel).toBe(FIGHT.steel + TAKEN.steel); expect(won.deck).toEqual(s.deck);
      const c = first(captainHere), d = duel([0, -16, 0]), his = out(d, d.him, "tender", at(d, 0, 6)); out(d, d, "boat", at(d, 0, 5), Number(his.slice(1)));
      let m: Run = { ...c, fight: d as unknown as NonNullable<Run["fight"]> }; for (let i = 0; i < 2; i++) m = go(m, "his:", "end");
      expect([board(m).him.ships, board(m).prizes]).toEqual([[], ["tender"]]); expect(fought(m, "away").steel - c.steel).toBe(CAPTAIN.steel); expect(fought(m).steel - c.steel).toBe(CAPTAIN.steel + TAKEN.steel);
    },
  },

  // ---- against a captain -----------------------------------------------------------------------------------------------
  "half-and-far": {
    says: "no", shows: "he at a sixth of his hull with a Corvette out: as far apart as a match lasts, a space further, and that same place as turn twelve ends; and a space further with none of his ships out",
    run() {
      const play = (off: number, now: number, ship = true) => { const s = duel([0, -14, 0]); Object.assign(s, { x: 8, y: 22, face: 0, turn: now }); Object.assign(s.him, { x: 8 + off, y: 22, face: 0, lights: 2, lightsMax: 12 }); if (ship) out(s, s.him, "corvette", at(s.him, -5, 0)); return turn(s).over; };
      expect(play(RULES.apart, 5)).toBe(null); expect(play(RULES.apart + 1, 5)).toBe("away"); expect(play(RULES.apart + 1, RULES.lasts)).toBe("won"); expect(play(RULES.apart + 1, 5, false)).toBe("won");
    },
  },
  "his-lost-ships": {
    says: "no", shows: "his Corvette broken in turn one and every card he has until the match ends; and The Carrier, who has nothing out, from turn nine to turn fifteen",
    run() {
      const cards = (h: Own): string[] => [...h.deck, ...h.pile, ...h.hand.map((c) => c.id), ...h.ships.map((p) => p.card), ...h.bays.flatMap((c) => (c ? [c.card] : []))];
      let s = duel([0, -16, 0], "match.headlong"); s.him.deck = Array<string>(6).fill("gun"); const his = out(s, s.him, "corvette", at(s, 0, 6)), mine = out(s, s, "corvette", at(s, 0, 5), Number(his.slice(1))); expect(mine).toBeTruthy();
      s = turn(s); expect([s.him.ships, s.him.gone]).toEqual([[], ["corvette"]]); s = { ...s, ships: [] }; Object.assign(s.him, { x: s.x, y: s.y - 16 });
      while (s.over === null) { expect(cards(s.him)).not.toContain("corvette"); s = turn(s); } expect(s.turn).toBeGreaterThan(RULES.lasts);
      let c = duel([0, -16, 0], "match.carrier"); c.turn = RULES.lasts - 3; const came: number[] = []; for (let i = 0; i < 6; i++) { const n = c.him.ships.length; c = turn(c); if (c.him.ships.length > n) { expect(c.him.ships.at(-1)!.card).toBe("corvette"); came.push(c.turn); } }
      expect(came).toEqual([RULES.lasts, RULES.lasts + 2]);
    },
  },
  "undo-and-him": {
    says: "no", shows: "through the shell: he orders, she orders a swing and takes it back, and there is nothing further to take back",
    run() {
      const start = first(captainHere), s = Session.fixture<Shape>({ id: "broadside", ns: "broadside" as never, engine }, start, engine.profiles.fresh), { him } = board(start), uid = him.hand[0]!.uid;
      const [key] = rules.legal(rules.turned({ ...copy(board(start)), waits: 0 })).filter((k) => k.key !== "end").map((k) => k.key); expect([uid, key].every(Boolean)).toBe(true);
      expect(s.act(`his:${key}`).ok).toBe(true); const his = copy(board(s.obs()).him); expect(his).not.toEqual(copy(him));
      expect(s.act("wheel:1").ok).toBe(true); expect(board(s.obs()).him).toEqual(his); expect(board(s.obs()).helm).not.toBeNull();
      expect(s.undo()).toBe(true); expect(board(s.obs()).helm).toBeNull(); expect(board(s.obs()).him).toEqual(his); expect(s.undo()).toBe(false);
    },
  },
  "his-orders": {
    says: "fact", shows: "every captain of the run as his match begins, on Hard and on Regular",
    run() {
      for (const id of [0, 1, 2].flatMap((n) => [...run.act(n).captains, ...run.act(n).end])) for (const hard of ["hard", "regular"] as const) { const v = rules.see(rules.start(1, id, hard, { deck: ["gun"] })); expect([v.him.crew, v.crew[1]], `${id}, ${hard}`).toEqual([HIS_ORDERS[hard], RULES.orders]); }
      expect(HIS_ORDERS.hard).toBe(RULES.orders); expect(HIS_ORDERS.regular).toBeLessThan(RULES.orders);
      const s = duel([0, -14, 0]); s.him.orders = HIS_ORDERS.regular; s.him.hand = [0, 1, 2].map((i) => ({ uid: `t.${i}`, id: "corvette" })); const lays = (n: number) => `his:${[0, 1, 2].slice(0, n).map((i) => `card:t.${i}:${i}`).join(";")}`; expect(press(s, lays(3)).him.hand).toHaveLength(1);
    },
  },
  "swing-waits": {
    says: "fact", shows: "she is held with a swing ordered: left alone, and with Fighters sent to the Grapple",
    run() {
      const s = duel([0, -6, 0]); s.him.hand = [{ uid: "g", id: "grapple" }]; const held = turn(s, "his:card:g:him", "wheel:1"), way = (q: State, r: State) => { const [a, b] = lies(q, q), [c, d] = lies(r, r); return Math.abs(c - a) + Math.abs(d - b); }; expect(held.helm).toMatchObject({ by: 1, in: 1 });
      const stays = turn(held); expect([way(held, stays), stays.face, stays.helm]).toEqual([0, held.face, { by: 1, in: 1 }]);
      const [claw] = held.him.ships, free = copy(held), id = out(free, free, "fighters", at(free, from(free, claw!)[0], -4)), a = ends(free, `his:`, `send:${id}:s${claw!.id}`); expect(gone(a.events, `s${claw!.id}`)).toBe("destroyed");
      expect([way(free, a.state), a.state.face]).toEqual([RULES.ahead, free.face]); const then = turn(a.state); expect([way(a.state, then), then.face]).toEqual([0, (free.face + 1) % 4]);
    },
  },
  "taken-bay": {
    says: "no", shows: "two turns of his Pod at a bay, four turns with the Pod gone, and the next fight of the run",
    run() {
      const s = duel([0, -7, 0]), pod = out(s, s.him, "boat", at(s, 0, -2), "him"); let q = turn(s, `his:send:${pod}:him:1`); expect(shuts(q)[1]).toBe("boarded"); q = turn(q); expect(shuts(q)[1]).toBe("taken");
      q = copy(q); q.him.ships = []; for (let i = 0; i < 4; i++) { q = turn(q); expect(shuts(q)[1]).toBe("taken"); } expect(q.over).toBeNull();
      const c = first(captainHere), won = fought({ ...c, fight: q as unknown as NonNullable<Run["fight"]> }), next = on(won, (r) => r.place === "fight")!; expect(shuts(board(next))).toEqual(none());
    },
  },
  "roll-and-pod": {
    says: "yes", shows: "his Pod at a bay for one turn, and then a Barrel Roll, and none",
    run() {
      const s = duel([0, -7, 0]), pod = out(s, s.him, "boat", at(s, 0, -2), "him"), held = turn(s, `his:send:${pod}:him:1`); expect(shuts(held)).toEqual([null, "boarded", null, null, null, null]);
      const rolls = copy(held); rolls.hand = [{ uid: "r", id: "roll" }]; const over = press(rolls, "his:", "card:r:me"); expect(shuts(over)[4]).toBeNull(); const q = turn(over); expect(shuts(q)).toEqual([null, "boarded", null, null, null, null]); expect(shuts(turn(q))[1]).toBe("taken"); expect(shuts(turn(held))[1]).toBe("taken");
    },
  },
  "called-ships": {
    says: "no", shows: "a swing he has sealed, named and not named, with a gun of his that bears on her and a Corvette of his at her side",
    run() {
      const s = duel([0, -5, 2]); s.him.bays[0] = gun(); s.him.bays[3] = gun(); const his = out(s, s.him, "corvette", at(s, 0, -2), "me"); s.him.hand = [{ uid: "g", id: "gun" }] as State["hand"]; s.hand = [{ uid: "c", id: "call" }] as State["hand"];
      const then = (by: number) => turn(s, "his:wheel:1", `card:c:call${by}`), right = then(1), wrong = then(-1); expect([right.him.orders, wrong.him.orders]).toEqual([0, right.him.crew]);
      const can = (q: State) => rules.legal(rules.turned(q)).map((k) => k.key).filter((k) => k !== "end"); expect(can(wrong).some((k) => k === "fire" || k.startsWith("card:"))).toBe(true); expect(can(right).filter((k) => !k.startsWith("send:"))).toEqual([]); expect(hit(ends(right).events, "me", his).length).toBeGreaterThan(0);
    },
  },
  "called-how-long": {
    says: "fact", shows: "a side named, three turns in which he goes straight on, and then the swing; the same with the other side named after it; and one in which he swings with his Bow Thrusters, to either side",
    run() {
      const s = duel([6, -9, 0]); s.him.parts = ["bowTugs"]; s.hand = ["c", "d"].map((uid) => ({ uid, id: "call" })) as State["hand"]; let q = press(s, "his:", "card:c:call1"); const other = press(q, "card:d:call-1");
      for (let i = 0; i < 3; i++) { q = turn(q); expect(q.him.orders).toBe(q.him.crew); } expect(turn(q, "his:wheel:1").him.orders).toBe(0); expect(turn(turn(other), "his:wheel:1").him.orders).toBe(s.him.crew);
      const now = turn(s, "his:"), tugs = rules.legal(rules.turned(now)).map((k) => k.key).filter((k) => k.startsWith("tugs")); expect(tugs.length).toBe(2);
      const left = tugs.map((k) => press(turn(press(s, "his:", "card:c:call1")), `his:${k}`).him.orders); expect(left.sort()).toEqual([0, s.him.crew]);
    },
  },
  "wait-strike-back": {
    says: "no", shows: "a Corvette of hers sent at a Corvette of his at her side, a gun of his that bears on her, and Fighters of his in her way: with the card and without it",
    run() {
      const s = duel([0, -7, 0]); s.him.bays[4] = gun(); const his = out(s, s.him, "corvette", at(s, 0, -2), "me"), flight = out(s, s.him, "fighters", at(s, 4, 0)), hers = out(s, s, "corvette", at(s, 2, -3)); s.hand = [{ uid: "w", id: "wait" }] as State["hand"];
      const sent = press(s, "his:fire", `send:${hers}:${his}`), as = ends(sent), waits = ends(press(sent, "card:w:me")), n = (r: After, to: string) => hit(r.events, to).length, why = (r: After, id: string) => r.events.find((e) => e.t === "gone" && e.id === id)?.why;
      expect(n(as, "me")).toBeGreaterThan(0); expect(n(waits, "me")).toBe(0); expect(n(waits, his)).toBeGreaterThan(0); expect(n(waits, hers)).toBe(0); expect([why(as, flight), why(waits, flight)]).toEqual([undefined, "crushed"]);
    },
  },
  "wait-great": {
    says: "no", shows: "he goes on with a swing he has ordered, and a mine of his lies on her way, both with the card laid",
    run() {
      const s = duel([0, -7, 0]); const [x, y] = at(s, 4, 0); s.torps.push({ id: s.next++, kind: "mine", card: "mine", x, y, face: 0, mine: 0, n: 4, run: 0, turns: 0, hull: 1 } as Torpedo); out(s, s.him, "corvette", at(s, 0, 5)); s.hand = [{ uid: "w", id: "wait" }] as State["hand"];
      const was = [s.him.x, s.him.y], r = ends(press(s, "his:wheel:1", "card:w:me")); expect([r.state.him.x, r.state.him.y]).not.toEqual(was); expect(r.state.him.helm).not.toBeNull(); expect(hit(r.events, "me").length).toBe(1);
    },
  },
  "wait-again": {
    says: "yes", shows: "two of the card, a Corvette of his at her side: laid now, again in the double turn, and what it does in each",
    run() {
      const s = duel([0, -7, 0]), his = out(s, s.him, "corvette", at(s, 2, -2), "me"); s.hand = ["w", "v"].map((uid) => ({ uid, id: "wait" })) as State["hand"]; const first = press(s, "his:", "card:w:me"), works = (r: After) => r.events.filter((e) => e.t === "work" && e.id === his).length;
      expect(can(first, "card:v:me")).toBe(false); const next = press(ends(first).state, "his:"); next.hand = [{ uid: "v", id: "wait" }] as State["hand"]; expect([works(ends(first)), works(ends(next))]).toEqual([0, 2]);
      const again = ends(press(next, "card:v:me")); expect([works(again), works(ends(press(again.state, "his:")))]).toEqual([0, 2]);
    },
  },
  "hitrun-once": {
    says: "no", shows: "a Corvette at his side with Hit and Run laid, and the end of that turn; then the same with Again laid before it",
    run() {
      const s = duel([0, -5, 0]), id = out(s, s, "corvette", at(s, 1, -2)); s.him.lights = s.him.lightsMax = 40; s.hand = ["hitrun", "again"].map((c) => ({ uid: c, id: c })) as State["hand"]; const there = press(s, "his:", `send:${id}:him:4`), work = (r: After) => r.events.filter((e) => e.t === "work" && e.id === id).length;
      const now = rules.step(there, "card:hitrun:me"); expect([work(now), work(ends(now.state))]).toEqual([1, 0]); expect(can(now.state, `send:${id}:him:4`)).toBe(true);
      const both = rules.step(press(there, "card:again:me"), "card:hitrun:me"); expect([work(both), work(ends(both.state))]).toEqual([1, 1]);
    },
  },
  "hitrun-idle": {
    says: "fact", shows: "a Corvette at his side and one that lies ahead of it with nobody beside it, Hit and Run laid, and the second one sent to him after it",
    run() {
      const s = duel([0, -5, 0]), a = out(s, s, "corvette", at(s, 1, -2)), b = out(s, s, "corvette", at(s, 4, -2)); s.him.lights = s.him.lightsMax = 40; s.hand = [{ uid: "h", id: "hitrun" }] as State["hand"];
      const now = rules.step(press(s, "his:", `send:${a}:him:4`), "card:h:me"); expect([hit(now.events, "him", a).length, hit(now.events, "him", b).length]).toEqual([1, 0]);
      const last = ends(now.state, `send:${b}:him:3`); expect([hit(last.events, "him", a).length, hit(last.events, "him", b).length]).toEqual([0, 1]);
    },
  },
  "burglar-when": {
    says: "yes", shows: "a Burglar at his bay with a Gun and at the one with a torpedo, and the same turn without it; then a Close Gun of his in the bay between",
    run() {
      const lie = (...bays: [number, Lies][]) => { const s = duel([0, -5, 0]); for (const [b, q] of bays) s.him.bays[b] = q; return { s, id: out(s, s, "burglar", at(s, 1, -2)) }; }, two: [number, Lies][] = [[3, gun()], [5, { card: "torpedo", what: "torpedo", hull: 1 }]], { s, id } = lie(...two);
      const does = (key?: string) => { const { events } = key === undefined ? rules.step(press(s, "his:fire"), "end") : rules.step(press(s, "his:fire", key), "end"); return [hit(events, "me").length > 0, events.some((e) => e.t === "new")]; };
      expect(does()).toEqual([true, true]); expect(does(`send:${id}:him:3`)).toEqual([false, true]); expect(does(`send:${id}:him:5`)).toEqual([true, false]);
      const q = lie(...two, [4, gun("close")]), after = ends(q.s, `send:${q.id}:him:3`); expect(gone(after.events, q.id)).toBe("destroyed"); expect(after.state.him.bays[3]?.card).toBe("gun");
    },
  },
  "burglar-keep": {
    says: "no", shows: "a Gun out of his bay: in her hand, then in her pile and never in his deck; and the deck of the run after a fight with it",
    run() {
      const s = duel([0, -5, 0]), id = out(s, s, "burglar", at(s, 1, -2)); s.him.bays[3] = gun(); const q = turn(s, `send:${id}:him:3`); expect(q.hand.map((c) => c.id).sort()).toEqual(["burglar", "gun"]); expect([q.him.gone, q.him.deck, q.him.pile]).toEqual([["gun"], [], []]);
      const later = turn(q); expect([...later.hand.map((c) => c.id), ...later.deck, ...later.pile].sort()).toEqual(["burglar", "gun"]);
      const c = first(captainHere), f = copy(c) as Run & { fight: State }; f.fight.pile.push("gun"); expect([...fought(f).deck].sort()).toEqual([...fought(c).deck].sort());
    },
  },
  "burglar-small-foes": {
    says: "fact", shows: "a Burglar beside each small foe that has aimed, and beside one that has not",
    run() {
      for (const [kind, card] of Object.entries({ torpedoBoat: "torpedo", gunboat: "gun", chaser: "gun", monitor: "long", minelayer: "mine", carrier: "fighters", boarder: "boat" })) {
        const s = small([[kind, 0, -6, 1, { held: 9, aims: 1 }]]), f = s.foes[0]!, id = out(s, s, "burglar", at(s, 0, -3)), key = `send:${id}:f${f.id}`; expect(turn(s, key).hand.map((c) => c.id), kind).toContain(card);
        f.aims = 0; s.chains = []; expect(can(s, key), kind).toBe(false);
      }
    },
  },
  "loose-needs-fire": {
    says: "fact", shows: "a loose Gun and a loose Close Gun at his side, without Fire and with it, beside a Gun in a bay",
    run() {
      const lie = (id: string) => { const s = duel([0, -6, 0]); s.him.lights = s.him.lightsMax = 40; s.hand = [{ uid: "l", id: "loose" }] as State["hand"]; s.bays[1] = gun(id); s.bays[0] = gun(); const q = press(s, "his:", "card:l:gun1"); return press(q, `send:s${q.ships[0]!.id}:him:4`); };
      const q = lie("gun"), id = `s${q.ships[0]!.id}`, mute = ends(q), fired = ends(q, "fire"); expect(hit(mute.events, "him")).toEqual([]); expect(hit(fired.events, "him", id)).toHaveLength(1); expect(fired.events.some((e) => e.t === "gun" && e.id === "me")).toBe(true);
      const then = press(fired.state, "his:"); expect(can(then, "fire")).toBe(false); const full = press(then, `load:${id}`); expect(full.orders).toBe(then.orders - 1); expect(can(full, "fire")).toBe(true); const c = lie("close"); expect(hit(ends(c).events, "him", `s${c.ships[0]!.id}`)).toHaveLength(1);
    },
  },
  "loose-lost": {
    says: "no", shows: "a loose Gun that a ship of his breaks, the pile after it, and the deck of the run after the fight",
    run() {
      const s = duel([0, -9, 0]); s.hand = [{ uid: "l", id: "loose" }] as State["hand"]; s.bays[1] = gun(); const q = press(s, "his:", "card:l:gun1"), [p] = q.ships; expect(q.pile).toEqual(["loose"]); out(q, q.him, "corvette", [p!.x + 1, p!.y], p!.id); const { state, events } = ends(q); expect(gone(events, `s${p!.id}`)).toBe("destroyed"); expect(state.gone).toEqual(["gun"]);
      const c = first(captainHere), f = copy(c) as Run & { fight: State }; f.fight.gone = ["gun"]; expect([...fought(f).deck].sort()).toEqual([...fought(c).deck].sort());
    },
  },
  "jettison-back": {
    says: "yes", shows: "Jettison with a Torpedo and a mine of a Mine Rack in the hand, and the hand of the turn after",
    run() {
      const s = duel([0, -7, 0]); s.hand = [{ uid: "j", id: "jettison" }, { uid: "t", id: "torpedo" }, { uid: "p", id: "mine", part: 1 }] as State["hand"]; s.deck = []; s.pile = [];
      const thrown = press(s, "his:", "card:j:off2"); expect(thrown.hand).toEqual([]); expect([...thrown.pile].sort()).toEqual(["jettison", "torpedo"]); expect(turn(thrown).hand.map((c) => c.id).sort()).toEqual(["jettison", "torpedo"]);
    },
  },
  "jettison-ships": {
    says: "yes", shows: "Jettison with a Corvette out and a loaded gun: the Corvette sent after it and before it, and the turn after Fire",
    run() {
      const s = duel([0, -7, 0]); s.waits = 0; s.hand = [{ uid: "j", id: "jettison" }, { uid: "t", id: "torpedo" }] as State["hand"]; s.bays[0] = gun(); const id = out(s, s, "corvette", at(s, 0, 3)), sends = (q: State): string | undefined => rules.legal(q).find((k) => k.key.startsWith(`send:${id}:`))?.key;
      const thrown = press(s, "card:j:off2"); expect(rules.legal(thrown).filter((k) => !/^(end|send)/.test(k.key))).toEqual([]); expect(sends(thrown)).toBeTruthy(); expect(can(press(s, sends(s)!), "card:j:off2")).toBe(true);
      expect(can(s, "fire")).toBe(true); expect(can(press(s, "fire"), "card:j:off2")).toBe(false);
    },
  },
  "seam-one-turn-off": {
    says: "no", shows: "No Time to Weld+ and a torpedo at his side, then a turn with another one, and a turn without",
    run() {
      const s = duel([0, -7, 0]), at = "port", strikes = (q: State): State => { const r = copy(q); torpedo(r, r.him, [0, -4, 1], { mine: true, n: RULES.armor.port, runs: 3 }); return r; }, stands = (q: State) => rules.see(q).him.armor[at].armor;
      s.hand = [{ uid: "w", id: "seam2" }] as State["hand"]; const open = turn(strikes(press(s, "his:")), "card:w:me"); expect(stands(open)).toBe(0); const again = turn(strikes(open)); expect(stands(again)).toBe(0); expect(stands(turn(again))).toBe(RULES.armor.port); expect(stands(turn(open))).toBe(RULES.armor.port);
    },
  },
  "his-escorts": {
    says: "no", shows: "The Carrier as he begins, with one hull left and a torpedo behind him",
    run() {
      const s = copy(rules.start(1, "match.carrier", "hard", { deck: [] })); s.him.lights = 1; torpedo(s, s.him, [-6, 0, 0], { mine: true, runs: 5 });
      const a = ends(s); expect(gone(a.events, "him")).toBe("destroyed"); expect(a.state.over).toBe("won"); expect(kinds(a.state)).toEqual(["screen", "screen"]);
    },
  },

  // ---- who holds the end of an act ---------------------------------------------------------------------------------------
  "wakes-sooner": {
    says: "no", shows: "seven turns of Cold Start, left alone and with three torpedoes at his side in every turn",
    run() {
      const play = (hits: boolean) => { let s = duel([6, -16, 1], "match.coldstart"); const asleep: number[] = [], armor: number[] = [], hull = s.him.lights; for (let i = 0; i < SLEEPS.until; i++) { asleep.push(s.him.shut.filter((x) => typeof x === "number").length); armor.push(rules.see(s).him.armor.port.armor); s = copy(s); if (hits) for (const t of [-2, 0, 2]) torpedo(s, s.him, [t, -6, 1], { mine: true, runs: 5 }); s = turn(s); } return { asleep, armor, lost: hull - s.him.lights }; };
      const calm = play(false), hurt = play(true); expect(hurt.lost).toBeGreaterThan(0); expect(calm.lost).toBe(0);
      for (const { asleep, armor } of [calm, hurt]) { expect(asleep).toEqual([6, 5, 4, 3, 2, 1, 0]); expect(armor).toEqual([...Array<number>(SLEEPS.until - 1).fill(RULES.armor.port + SLEEPS.armor), RULES.armor.port]); }
    },
  },
  "both-arms": {
    says: "fact", shows: "the swings he can order with both arms, with one and with none, one of them made, and a ship of hers and she herself under the place of an arm",
    run() {
      const ways = (s: State) => [-1, 1].filter((by) => can(rules.turned({ ...s, waits: 0 }), `wheel:${by}`)), breaks = (s: State, side: 1 | -1) => { const q = copy(s); torpedo(q, q.him, [-2, side * 7, side < 0 ? 1 : 3], { n: 8, mine: true, runs: 7 }); return turn(q); };
      const under = (s: State) => { const q = copy(s), id = out(q, q, "corvette", at(q.him, 2, 3)); return gone(ends(q).events, id); };
      const both = duel([0, -14, 0], "match.rake"); expect(ways(both)).toEqual([-1, 1]); expect(under(both)).toBe("crushed"); const over = (arms: readonly number[]) => { const q = duel([0, -4, 0], "match.rake"); q.him.bound = { arms }; return hit(ends(q).events, "me", "arm").length; }; expect([over([1, 1]), over([0, 0])]).toEqual([1, 0]);
      const one = breaks(both, 1); expect([one.him.bound?.arms, ways(one)]).toEqual([[1, 0], [1]]);
      const no = breaks(one, -1); expect(no.him.bound?.arms).toEqual([0, 0]); expect(ways(no)).toEqual([-1, 1]); expect(under(no)).toBeUndefined();
      for (const by of [-1, 1]) expect(turn(turn(no, `his:wheel:${by}`)).him.face).toBe((no.him.face + by + 4) % 4);
    },
  },
  "front-first": {
    says: "fact", shows: "The Halves broken in two, the front gone first, what he can order then, a ram of the back, and its end",
    run() {
      const s = parted(), front = copy(s); front.him.lights = 1; torpedo(front, front.him, [1, -3, 1], { mine: true }); const a = ends(front); expect([a.state.over, kinds(a.state), a.state.him.bound?.half]).toEqual([null, [], "back"]);
      let q = a.state; expect(rules.legal(rules.turned({ ...q, waits: 0 })).map((k) => k.key)).toEqual(["end"]); expect(q.him.shut).toEqual(Array(6).fill("taken")); expect(rules.see(q).him.crew).toBe(0);
      let rams = 0; for (let i = 0; i < 6 && !rams; i++) { const b = ends(q); rams += b.events.filter((e) => e.t === "ram" && e.by === "him").length; q = b.state; } expect(rams).toBe(1);
      q = copy(q); q.him.lights = 1; torpedo(q, q.him, [-3, 0, 0], { mine: true }); expect(turn(q).over).toBe("won");
    },
  },
  "hold-the-back": {
    says: "yes", shows: "his back in the turn in which it runs, let go and held by a Frigate; a Grapple laid the turn before that, and one laid in that very turn; and both when the front is gone",
    run() {
      const way = (s: State): Way => s.him.bound?.way ?? null, runs = (n: number) => (s: State) => way(s)?.in === n && way(s)?.runs === 1, rams = (a: After) => a.events.filter((e) => e.t === "ram").length;
      const s = until(parted(), runs(1)); expect(rams(ends(s))).toBe(1);
      const held = copy(s); beside(held, "frigate", held.foes[0]!); const a = ends(held); expect(rams(a)).toBe(0); expect(way(a.state)?.in).toBe(RUNS);
      const hand = (q: State): State => ({ ...copy(q), hand: [{ uid: "g", id: "grapple" }] }), early = until(parted(), (q) => runs(2)(q) && can(press(hand(q), "his:"), `card:g:f${q.foes[0]!.id}`)), pair = (q: State, ...keys: readonly string[]) => { const one = ends(hand(q), "his:", ...keys); return rams(one) + rams(ends(one.state)); };
      expect([pair(early), pair(early, `card:g:f${early.foes[0]!.id}`)]).toEqual([1, 0]);
      const late = until(parted(), (q) => runs(1)(q) && can(press(hand(q), "his:"), `card:g:f${q.foes[0]!.id}`)); expect([rams(ends(hand(late))), rams(ends(hand(late), "his:", `card:g:f${late.foes[0]!.id}`))]).toEqual([1, 1]);
      const alone = copy(s); alone.him.lights = 1; torpedo(alone, alone.him, [1, -3, 1], { mine: true }); const last = until(turn(alone), runs(1)); expect(rams(ends(last))).toBe(1);
      const frigate = copy(last); out(frigate, frigate, "frigate", at(frigate.him, 0, 2), "him"); expect(rams(ends(frigate))).toBe(1);
      const near = until(turn(alone), (q) => runs(2)(q) && can(press(hand(q), "his:"), "card:g:him")); expect([pair(near), pair(near, "card:g:him")]).toEqual([1, 0]);
    },
  },
  "cut-the-cable": {
    says: "no", shows: "guns, a torpedo and a Corvette on the cable; and twelve turns away from him",
    run() {
      const line = (s: State) => rules.see(s).him.end.line?.length ?? 0; let s = turn(duel([0, -12, 0], "match.onecable")); expect(line(s)).toBeGreaterThan(0);
      const q = copy(s); for (const b of [0, 1, 2]) q.bays[b] = gun(); torpedo(q, q, [0, -3, 3], { mine: true }); out(q, q, "corvette", at(q, 1, -5)); const a = ends(q, "his:", "fire"); expect(line(a.state)).toBeGreaterThan(0); expect(a.state.torps.length, "the torpedo flies on").toBe(1);
      const far = (t: State) => Math.max(Math.abs(t.x - t.him.x), Math.abs(t.y - t.him.y)); s = duel([0, -12, 2], "match.onecable"); let most = 0;
      for (let i = 0; i < 12; i++) { s = turn(s); most = Math.max(most, far(s)); expect(s.over).toBeNull(); expect(line(s)).toBeGreaterThan(0); }
      expect(most).toBeGreaterThan(20);
    },
  },
  "fall-to-him": {
    says: "no", shows: "Free Fall two spaces off his side, until she lies beside him and a turn longer; and her bow toward him",
    run() {
      let s = duel([5, -5, 0], "match.fall"); const hull = [s.lights, s.him.lights], off = (q: State) => Math.abs(from(q, q.him)[1]), all: number[] = [off(s)];
      for (let i = 0; i < 4; i++) { const a = ends(s); expect(a.events.some((e) => e.t === "ram")).toBe(false); s = a.state; all.push(off(s)); } expect(all).toEqual([5, 4, 3, 3, 3]); expect([s.lights, s.him.lights]).toEqual(hull);
      const bow = ends(duel([6, 0, 1], "match.fall")); expect(bow.events.filter((e) => e.t === "ram")).toMatchObject([{ by: "me" }]);
    },
  },
  "ice-and-his-shots": {
    says: "yes", shows: "his gun and his torpedo at her, with his ice between them and without, and his Fighters over it",
    run() {
      const s = duel([0, -9, 0], "match.shuts"); expect(rules.see(s).him.end).toBeTruthy(); const iced = turn(s); expect(iced.rubble.length, "he pushes it in").toBeGreaterThan(0);
      const play = (ice: boolean) => { const q = duel([0, -9, 0], "match.shuts"); if (ice) q.rubble = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((t) => rubbleAt(at(q, t, -4))); q.him.bays[4] = gun("long2"); q.him.bays[3] = null; torpedo(q, q, [-3, -6, 1], { runs: 5 }); const f = out(q, q.him, "fighters", at(q, -2, -6)), a = ends(q, `his:fire;send:${f}:him:2`); return { gun: hit(a.events, "me", "long2").length, torpedo: hit(a.events, "me").filter((e) => e.n === 4 && e.by?.startsWith("s")).length, fighters: hit(a.events, "me", f).length }; };
      expect(play(false)).toEqual({ gun: 1, torpedo: 1, fighters: 1 }); expect(play(true)).toEqual({ gun: 0, torpedo: 0, fighters: 1 });
    },
  },
  "other-and-foundry": {
    says: "no", shows: "what the run keeps for him behind a Foundry, a small fight, a captain and a wreck where nothing is taken, and his deck and parts with it",
    run() {
      const more = (s: Run): readonly string[] => sail(s).left.slice(s.left.length);
      const yard = first((s) => stopHere("yard")(s) && (s.here?.goods?.length ?? 0) > 0); expect(more(yard)).toEqual([]);
      const cards = first(stopHere("fight")); expect(more(cards)).toEqual(cards.here!.offer);
      const his = first((s) => stopHere("captain")(s) && (s.here?.one?.parts.length ?? 0) > 0); expect(more(his)).toEqual([...his.here!.offer!, ...his.here!.one!.parts]);
      const wreck = first(stopHere("wreck")), [lay] = wreck.here!.finds!; expect(more(wreck)).toEqual([lay!.card ?? lay!.part]);
      const boss = run.captain as unknown as (id: string, left: readonly string[]) => { readonly deck: readonly string[]; readonly parts: readonly string[] }; expect(boss("match.other", ["slow2", "gundeck"]).deck).toContain("slow2"); expect(boss("match.other", []).deck).not.toContain("slow2"); expect(boss("match.other", ["slow2", "gundeck"]).parts).toContain("gundeck");
    },
  },
  "other-and-old-parts": {
    says: "yes", shows: "a part bought at a Foundry and hung on the bay of another, and what the three ways of the last captain have then",
    run() {
      const s = first((q) => stopHere("yard")(q) && q.here!.stock!.some((p) => p.id !== "gundeck")), id = s.here!.stock!.find((p) => p.id !== "gundeck")!.id, full = { ...copy(s), steel: 50, parts: ["gundeck"], sits: ["gundeck", null, null, null, null, null] } as Run;
      const away = sail(go(full, `buy:${id}`, "place:0")); expect(away.parts).toEqual([id]); expect(away.left).toContain("gundeck");
      const parts = (who: string, left: readonly string[]) => (run.captain as unknown as (id: string, left: readonly string[]) => { readonly parts: readonly string[] })(who, left).parts;
      expect(parts("match.other", s.left)).not.toContain("gundeck"); expect(parts("match.other", away.left)).toContain("gundeck"); for (const who of ["match.shuts", "match.fall"]) expect(parts(who, away.left)).toEqual(parts(who, []));
      const begins = rules.start(1, "match.other", "hard", { deck: ["gun"], left: away.left }); expect(begins.him.parts).toContain("gundeck");
    },
  },
  "last-lost-ship": {
    says: "fact", shows: "what a lost run leaves to the next one, who can hold the end of act 3 then, and what else is other in that run",
    run() {
      const ship: Ship = { deck: ["bombers2", "slow2", "long2", ...fight.DECKS["first"]!], parts: ["gundeck", "plates"] }, lostRun = { ...run.start(1, "hard"), ...ship } as Run, profile = engine.profiles.afterRun(engine.profiles.fresh, lostRun, "lost"); expect(profile).toEqual({ lost: ship });
      const next = (seed: number, p: typeof profile) => engine.newRun({ seed, difficulty: "hard", variant: null }, p), ends = (p: typeof profile) => new Set(Array.from({ length: 20 }, (_, i) => run.holds(next(i + 1, p), 2)));
      expect(ends(profile)).toContain("match.otherLost"); expect(ends(engine.profiles.fresh)).not.toContain("match.otherLost");
      const { lost, ...rest } = next(3, profile); expect(lost).toEqual(ship); expect(rest).toEqual(next(3, engine.profiles.fresh));
      const him = rules.start(1, "match.otherLost", "hard", { deck: ["gun"], left: [], lost: ship }).him; expect(him.parts).toEqual(expect.arrayContaining([...ship.parts])); expect([...him.deck, ...him.hand.map((c) => c.id)]).toEqual(expect.arrayContaining(["bombers2", "slow2", "long2"]));
    },
  },

  // ---- between the fights ----------------------------------------------------------------------------------------------
  "got-away": {
    says: "no", shows: "what lies there when a captain has got away, and eight runs in which every captain on the way does",
    run() {
      const s = first(captainHere), away = fought(s, "away"); expect([away.place, away.end, away.steel - s.steel]).toEqual(["stop", null, CAPTAIN.steel]); expect([away.here!.offer, away.here!.one]).toEqual([undefined, undefined]);
      for (let seed = 1; seed <= 8; seed++) { const met = captainsOf(seed, "away"); expect(met.length).toBeGreaterThan(5); expect(new Set(met).size, `run ${seed}`).toBe(met.length); }
    },
  },
  "has-his-part": {
    says: "fact", shows: "Headlong as he is in act 2, with two parts, beaten for five hull by a ship with neither, one and both of them, on Hard and on Regular",
    run() {
      const id = "match.headlong2", [one, two] = run.captain(id).parts as [string, string], lost = 5;
      for (const hard of ["hard", "regular"] as const) {
        const s = first(captainHere, hard), beaten = (parts: readonly string[]) => fought(against(s, id, { parts, sits: [...parts, ...none<string>()].slice(0, 6), log: [] }), "won", s.hull - lost);
        expect(beaten([]).here!.one!.parts).toEqual([one]); expect(beaten([one]).here!.one!.parts).toEqual([two]); expect(beaten([one]).hull).toBe(s.hull - lost);
        const all = beaten([one, two]); expect(all.here!.one).toBeUndefined(); expect(all.here!.offer).toHaveLength(CAPTAIN.cards); expect(all.hull).toBe(s.hull - lost + Math.ceil(lost * (hard === "hard" ? CAPTAIN.crew : REGULAR.crew)));
      }
    },
  },
  "captain-of-act-one": {
    says: "fact", shows: "the captains on the maps of act 2 in twelve runs, against those met in act 1, and each of them as he is in either act",
    run() {
      const { again } = fight.ROAD, first1 = new Map(Object.entries(again).map(([a, b]) => [b, a])); let late = 0;
      for (let seed = 1; seed <= 12; seed++) { const s = on(run.start(seed, "hard"), (q) => q.act === 1)!, met = new Set(s.log.map((q) => q.id)); for (const q of s.chart.rows.flat()) if (q.kind === "captain" && first1.has(q.id!)) { late++; expect(met.has(first1.get(q.id!)!), `run ${seed}: ${q.id}`).toBe(false); } expect(s.chart.rows.flat().filter((q) => q.kind === "captain" && met.has(q.id!))).toEqual([]); }
      expect(late).toBeGreaterThan(0);
      for (const [a, b] of Object.entries(again)) { const [was, is] = [run.captain(a), run.captain(b)]; expect(is.parts.slice(0, was.parts.length)).toEqual(was.parts); expect(is.parts).toHaveLength(was.parts.length + 1); expect([...is.deck].sort()).not.toEqual([...was.deck].sort()); }
    },
  },
  "further-in": {
    says: "no", shows: "a wreck looked into twice, and what each thing in it costs then",
    run() {
      const s = first(stopHere("wreck")), then = (q: Run) => seen(q).then.hull, once = go(s, "further", "look"), twice = go(once, "further", "look");
      expect(once.hull).toBe(s.hull - WRECK.looks[1]!); expect(twice.hull).toBe(once.hull - WRECK.looks[2]!); expect(twice.here!.finds).toHaveLength(3);
      expect([then(go(twice, "keep:1")), then(go(twice, "keep:1", "keep:2"))]).toEqual([twice.hull, twice.hull]); expect(then(go(twice, "keep:1", "keep:2", "keep:0"))).toBe(twice.hull - WRECK.looks[0]!); expect(then(go(s, "keep:0"))).toBe(s.hull - WRECK.looks[0]!);
    },
  },
  "follower-and-captain": {
    says: "yes", shows: "the choice at the signal, then Cover and a Foundry and the captain behind them, and the same captain without it",
    run() {
      const s = first((q) => stopHere("signal")(q) && q.here!.signal === "convoy"), took = sail(go(s, "pick:all")); expect(took.place === "fight" ? kinds(board(took)).includes("chaser") : kept(took).next.includes("tailed")).toBe(true);
      for (const kind of ["quiet", "yard"]) {
        const at1 = (q: Run) => stopHere(kind, 1)(q) && captainHere(sail(q)), stop = first(at1), followed = sail({ ...stop, next: ["tailed"] } as Run), alone = sail(stop); expect(followed.fighting).toBe(alone.fighting);
        expect(kinds(board(followed)).filter((k) => k === "chaser")).toHaveLength(kinds(board(alone)).filter((k) => k === "chaser").length + 1); expect(kept(followed).next).toEqual([]); const f = board(followed); expect(from(f, f.foes.find((q) => q.kind === "chaser")!)[0], "behind her").toBeLessThan(0);
      }
    },
  },
  "move-a-part": {
    says: "no", shows: "a part bought at a Foundry, every bay it can hang at, the next stops with no key for it, and a new one on its bay",
    run() {
      const s = { ...copy(first(stopHere("yard"))), steel: 90, parts: [], sits: none<string>() } as unknown as Run, [a, b] = s.here!.stock!.map((p) => p.id) as [string, string], places = (q: Run) => keysOf(q).filter((k) => k.startsWith("place:")).length;
      expect(places(s)).toBe(0); const bought = go(s, `buy:${a}`); expect(places(bought)).toBe(6); let q = sail(go(bought, "place:4")); expect(kept(q).sits[4]).toBe(a);
      for (let i = 0; i < 4; i++) { if (q.place === "fight") q = fought(q); expect(places(q)).toBe(0); expect(kept(q).sits[4]).toBe(a); q = sail(q); }
      const swaps = sail(go({ ...s, parts: [a], sits: [null, null, null, null, a, null] } as unknown as Run, `buy:${b}`, "place:4")); expect([swaps.parts, kept(swaps).sits[4]]).toEqual([[b], b]);
    },
  },
  "escort-counts": {
    says: "yes", shows: "five Corvettes laid with the part's Frigate out and without it, and the fight after one in which the Frigate was lost",
    run() {
      const lays = (parts: readonly string[]) => { const s = small([], { parts }); s.ships = parts.length ? copy(rules.start(1, "road.picket", "regular", { deck: [], parts })).ships : []; s.hand = Array.from({ length: OUT }, (_, i) => ({ uid: `t.${i}`, id: "corvette" })); s.orders = OUT; return turn(s, ...s.hand.map((c, i) => `card:${c.uid}:${i}`)); }, waits = (s: State) => s.bays.filter((c) => c?.card === "corvette").length;
      const none1 = lays([]), with1 = lays(["escort"]); expect([none1.ships.length, waits(none1)]).toEqual([OUT, 0]); expect([with1.ships.map((p) => p.card).filter((c) => c === "frigate"), with1.ships.length, waits(with1)]).toEqual([["frigate"], OUT, 1]); expect(rules.see(with1).out).toEqual([OUT, OUT]);
      const s = { ...copy(first((q) => stopHere("fight")(q))), parts: ["escort"], sits: ["escort", ...none<string>().slice(1)] } as unknown as Run, next = on(sail(s), (q) => q.place === "fight")!; expect(board(next).ships.map((p) => p.card)).toEqual(["frigate"]);
      const lost = { ...copy(board(next)), ships: [], gone: ["frigate"] }, after = on(sail(fought({ ...next, fight: lost as unknown as NonNullable<Run["fight"]> })), (q) => q.place === "fight")!; expect(board(after).ships.map((p) => p.card)).toEqual(["frigate"]);
    },
  },
  "jammed-and-foundry": {
    says: "yes", shows: "two Jammed cards struck out at a Foundry one after the other, and one that goes along to the next act",
    run() {
      const s = first(stopHere("yard")), rich = { ...copy(s), steel: 30, deck: [...s.deck, "jammed", "jammed"] } as Run, one = sail(go(rich, "strike:jammed")); expect([jams(one), rich.steel - one.steel]).toEqual([1, YARD.strike]);
      const next = on(one, stopHere("yard", 1)); expect(next).not.toBeNull(); expect(jams(next!), "by itself it stays").toBe(1); const two = sail(go(next!, "strike:jammed")); expect([jams(two), next!.steel - two.steel]).toEqual([0, YARD.strike + YARD.more]);
    },
  },
  "next-act": {
    says: "fact", shows: "the end of act 1 won with five hull left, on Hard and on Regular",
    run() {
      for (const hard of ["hard", "regular"] as const) {
        const s = { ...copy(first((q) => q.act === 0 && q.place === "fight" && run.stopAt(q).kind === "end", hard)), parts: ["crew"], sits: ["crew", ...none<string>().slice(1)], steel: 9 } as unknown as Run, won = fought(s, "won", 5), mends = hard === "hard" ? END.mends : REGULAR.mends;
        expect([won.act, won.parts, won.steel, won.hull]).toEqual([1, s.parts, s.steel + END.steel, 5 + Math.ceil((s.of - 5) * mends)]); expect(won.deck.filter((id) => id !== "jammed")).toEqual(s.deck.filter((id) => id !== "jammed"));
      }
    },
  },
};

/** The Halves, broken in two by a torpedo from behind: his front lies where he lay, and his back is a small foe. */
function parted(): State {
  const s = duel([0, -12, 0], "match.halves"); s.him.lights = 9; torpedo(s, s.him, [-6, 0, 0], { n: 9, mine: true, runs: 5 });
  const q = turn(s); expect([q.him.bound?.half, kinds(q)]).toEqual(["front", ["half"]]); return q;
}
/** Who was met in a run, each by his first form, when every captain who can get away does. */
function captainsOf(seed: number, how: "won" | "away"): string[] {
  const { again } = fight.ROAD, met: string[] = []; let s = run.start(seed, "hard");
  for (let i = 0; i < 200 && s.place !== "end"; i++) { if (s.place !== "fight") { s = sail(s); continue; } const { kind } = run.stopAt(s), id = s.fighting!; if (kind !== "fight") met.push(Object.keys(again).find((k) => again[k] === id) ?? id); s = fought(s, kind === "captain" ? how : "won"); }
  return met;
}
