// Proofs of the answers in wiki/questions.ts, by their ids: what a newcomer asks first. test/wiki-questions.test.ts plays them all.
//
// A proof puts a few things on the board (`small`, a fight against small foes; `duel`, a match) and from there goes only by
// keys through the game's own `step`: what a player presses, and `his:...` for what the captain orders, so nobody has to
// think for him. The run's proofs go from `run.start` by `sail`, and a fight in between is won as it stands (`wins`).
// A proof shows what makes its answer true, the contrast included: that a Corvette stops his Gun and Fighters do not is
// two boards, never one. One that would pass were the answer wrong proves nothing.

import { expect } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import type { Shape } from "../../client/engine.ts";
import { engine } from "../../client/engine.ts";
import { fight, run } from "../../content/run.ts";
import type { Hard, Run } from "../../play/run/road.mjs";
import { CARDS as ALL, FOES, PARTS } from "../../play/grid/shadow/core.mjs";
import { FIGHT, HULL, JAM, QUIET, REGULAR, YARD } from "../../play/run/table.mjs";
import { LONG, num, OUT, RULES, TURNED, WIDE } from "../../wiki/questions.ts";
import type { Proofs } from "../helpers/proof.ts";

// ---- the state of a fight, as far as the proofs read and lay it (play/grid/shadow/core.mjs `newFight`) -----------------------

type Place = readonly [number, number];
type Lies = { readonly card: string; readonly what: string; readonly hull: number };
type Out = { id: number; card: string; go: number; x: number; y: number; hull: number; fuel: number | null; load: number; on: number | string | null };
type Own = {
  x: number; y: number; face: number; lights: number; lightsMax: number; orders: number; parts: string[]; still: number; grip: number; fire: number; helm: { by: number; in: number } | null;
  bays: (Lies | null)[]; guns: (string | null)[]; shut: (string | null)[]; ships: Out[]; hand: { uid: string; id: string }[]; deck: string[]; pile: string[]; gone: string[];
};
type Foe = { id: number; kind: string; x: number; y: number; face: number; aims: number; held: number; to: { x: number; y: number; face: number; count: number } | null };
type Torpedo = { id: number; kind: string; card?: string; x: number; y: number; face: number; run: number };
type State = Own & {
  turn: number; next: number; ox: number; oy: number; waits?: number; over: string | null; leave?: number; prizes?: string[];
  foes: Foe[]; torps: Torpedo[]; rubble: number[]; chains: unknown[]; him: Own; captain: { stays: number };
};
type Event = { readonly t: string; readonly id?: string; readonly by?: string; readonly to?: string; readonly why?: string; readonly side?: string; readonly dmg?: number; readonly n?: number; readonly stopped?: number; readonly armor?: number; readonly cost?: number; readonly bay?: number; readonly lost?: boolean };
/** What the page reads of a fight, as far as the proofs do. */
type Bay = { readonly n: number | null; readonly shut: string | null; readonly at: Place; readonly next?: Place };
type Seen = {
  readonly me: { readonly at: Place; readonly bays: readonly Bay[]; readonly armor: { readonly bow: { readonly plates: number } } | null };
  readonly him: { readonly cone: readonly { readonly by: number }[]; readonly orders: readonly { readonly text: string; readonly by?: number }[] };
  readonly foes: readonly { readonly cells: readonly Place[]; readonly next: readonly Place[] | null }[];
  readonly ships: readonly { readonly id: string; readonly does: string; readonly work: readonly { readonly to: string }[] }[];
};
/** The rules as the page calls them (play/grid/shadow/rules.mjs); play.d.ts names what the shell's half of the game needs. */
const rules = fight as unknown as {
  start(seed: number, id: string, hard: Hard, has: object): State;
  step(s: State, key: string): { readonly state: State; readonly events: readonly Event[] };
  legal(s: State): readonly { readonly key: string }[];
  see(s: State): Seen;
  /** What this End turn and the ones after it take from her: the numbers on End turn are the first two. */
  losses(s: State): readonly { readonly n: number }[];
  /** The ram that End turn shows a turn before it comes. */
  ramNext(s: State): { readonly by: string; readonly her: number; readonly his: number } | null;
  /** Why a ship that is held over something cannot go there, and by how many spaces. */
  refuses(s: State, id: string): readonly { readonly is?: string; readonly n?: number }[];
};

// ---- a board -----------------------------------------------------------------------------------------------------------------

const D: readonly Place[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const W = 44; // the window of play/grid/shadow/core.mjs
const FAR = 30;
/** The place t spaces ahead of the middle of a great ship and o to its starboard. */
const at = (g: Pick<Own, "x" | "y" | "face">, t: number, o: number): Place => { const [dx, dy] = D[g.face]!; return [g.x + t * dx - o * dy, g.y + t * dy + o * dx]; };
/** And a place told so: [ahead, to starboard]. */
const from = (g: Pick<Own, "x" | "y" | "face">, [x, y]: Place): Place => { const [dx, dy] = D[g.face]!, a = x - g.x, b = y - g.y; return [a * dx + b * dy, b * dx - a * dy]; };
const none = <T,>(): (T | null)[] => Array<T | null>(6).fill(null);
const bare = () => ({ hand: [], deck: [], pile: [], ships: [], gone: [], bays: none<Lies>(), guns: none<string>(), shut: none<string>(), shuts: none<string>() });
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

type Stands = readonly [kind: string, t: number, o: number, face: number, more?: Partial<Foe>];
/** Somebody far off, who keeps a fight going and does nothing in it. */
const FAR_OFF: Stands = ["carrier", FAR, 15, 2, { held: 99 }];
/** A fight against small foes, each at [ahead of her, to her starboard] and looking along `face` against hers. They stay where they are unless it is said (`to`). */
function small(foes: readonly Stands[], has: object = {}): State {
  const s = copy(rules.start(1, "road.picket", "regular", { deck: [], ...has }));
  Object.assign(s, bare(), { late: [], rubble: [], torps: [], wake: [], chains: [], many: 0, foes: [] });
  for (const [kind, t, o, face, more] of foes) { const [x, y] = at(s, t, o); s.foes.push({ id: s.next++, kind, x, y, face: (s.face + face) % 4, held: 0, aims: 0, to: null, ...({ count: 0, slow: 0, took: 0, had: 0 }), ...more }); }
  return s;
}
/** A match against a captain with nothing out and no cards. him: [ahead of her, to her starboard, face against hers]. */
function duel([t, o, face]: readonly [number, number, number]): State {
  const s = copy(rules.start(1, "match.first", "hard", { deck: [] }));
  const [x, y] = at(s, t, o);
  Object.assign(s, bare(), { rubble: [], torps: [], foes: [] });
  Object.assign(s.him, bare(), { x, y, face: (s.face + face) % 4 });
  return s;
}
/** A ship of hers or of his that is out already; on: "him", with the other great ship. Gives its id, as the keys name it. */
function out(s: State, own: Own, card: string, place: Place, more: Partial<Out> = {}): string {
  const K = ALL[card]! as unknown as { readonly hull: number; readonly go: number; readonly fuel?: number; readonly loads?: number; readonly guards?: number };
  const p = { id: s.next++, kind: run.plain(card), card, x: place[0], y: place[1], face: s.face, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: null, at: null, keep: from(more.on === "him" ? (own === s ? s.him : s) : own, place), prey: null, boarded: 0, age: 0, struck: 0, ...more };
  own.ships.push(p);
  return `s${p.id}`;
}
const hand = (own: Own, ...ids: readonly string[]): void => { own.hand = ids.map((id, i) => ({ uid: `t.${i}`, id })); };
/** What a card of hers brings in one blow. */
const hitsWith = (id: string): number => ALL[id]!.hits!;
const gun = (card = "gun"): Lies => ({ card, what: "gun", hull: 1 });
/** A torpedo of theirs, on its way. */
function comes(s: State, t: number, o: number, face: number): string { const [x, y] = at(s, t, o), p = { id: s.next++, kind: "torpedo", x, y, face: (s.face + face) % 4, n: 4, run: RULES.run }; s.torps.push(p); return `s${p.id}`; }
/** One of hers. */
function runs(s: State, t: number, o: number, face: number, card = "torpedo"): string { const [x, y] = at(s, t, o), p = { id: s.next++, kind: "torpedo", card, mine: 1, x, y, face: (s.face + face) % 4, n: hitsWith(card), run: num(card, "run"), turns: 0, hull: 1 }; s.torps.push(p); return `s${p.id}`; }

const press = (s: State, ...keys: readonly string[]): State => keys.reduce((q, key) => rules.step(q, key).state, s);
/** End turn; in a match he has ordered nothing if nobody said what. */
const end = (s: State): { readonly state: State; readonly events: readonly Event[] } => rules.step(s.waits ? press(s, "his:") : s, "end");
const turns = (s: State, n: number): State => (n === 0 ? s : turns(end(s).state, n - 1));
const keys = (s: State): readonly string[] => rules.legal(s).map((k) => k.key);
const on = (s: State, [x, y]: Place): string => `c${x + s.ox},${y + s.oy}`;
const foe = (s: State, i = 0): string => `f${s.foes[i]!.id}`;
const spot = (g: Own): Place => [g.x, g.y];
/** What her hull lost in it, and his. */
const took = (events: readonly Event[], who: "me" | "him"): number => events.reduce((n, e) => n + (e.t === "hit" && e.to === who ? e.dmg! : 0), 0);
const goneOf = (events: readonly Event[]): readonly string[] => events.filter((e) => e.t === "gone").map((e) => `${e.id} ${e.why}`);
const hitsOf = (events: readonly Event[], id: string): readonly Event[] => events.filter((e) => e.t === "hit" && e.to === id);
const ramOf = (events: readonly Event[]): Event | undefined => events.find((e) => e.t === "ram");
/** Where she went and when her guns went off, in order: "me" for a space or a swing of hers. */
const order = (events: readonly Event[]): readonly string[] => events.filter((e) => ["go", "turn", "gun"].includes(e.t)).map((e) => (e.t === "gun" ? "gun" : e.id!)).filter((x, i, all) => x !== "gun" || all[i - 1] !== "gun");

// ---- a run ---------------------------------------------------------------------------------------------------------------------

type Walk = Run & { readonly way: readonly (number | null)[]; readonly struck: number };
const keysAt = (s: Run): readonly string[] => run.legal(s).map((k) => k.key);
const go = (s: Run, ...all: readonly string[]): Walk => all.reduce((q, key) => run.step(q, key).state, s) as Walk;
const courseOf = (s: Run) => (run.see(s) as unknown as { readonly course: { readonly next: number | null; readonly nexts: readonly number[] }; readonly then: Run });
/** On to the next stop: nothing is taken, and what has to be said is said with the first key there is. */
function sail(s: Run): Walk {
  for (let i = 0; i < 12; i++) {
    const all = keysAt(s), asks = run.see(s).asks;
    if (all.includes("sail")) return go(s, "sail");
    const first = asks === "card" ? "card:none" : asks === "one" ? "none" : asks === "course" ? (courseOf(s).course.next === null ? "next:" : "after:") : `${asks}:`;
    s = go(s, all.find((k) => k.startsWith(first))!);
  }
  throw new Error("she never came away from there");
}
/** The fight she is in, won with so much hull left. */
function wins(s: Run, lights = s.hull): Walk {
  const f = s.fight as unknown as State, fought = { ...f, foes: [], late: [], lights, ...(f.him && { him: { ...f.him, lights: 0 } }) };
  return go({ ...s, fight: fought }, ...(f.waits ? ["his:", "end"] : ["end"]));
}
/** The first run that comes to such a stop, as she comes there. */
function come(hard: Hard, is: (s: Run) => boolean): Walk {
  for (let seed = 1; seed < 200; seed++) {
    let s: Run = run.start(seed, hard);
    for (let i = 0; i < 8 && s.end === null; i++) { s = sail(s); if (s.place === "fight") s = wins(s); if (is(s)) return s as Walk; }
  }
  throw new Error("no run came there");
}
const count = (list: readonly string[], id: string): number => list.filter((x) => x === id).length;
const sorted = (list: readonly string[]): readonly string[] => [...list].sort();

// ---- the proofs ----------------------------------------------------------------------------------------------------------------

/** A Gunship beside her, that fires this turn. */
const FIRES: Stands = ["gunboat", 0, 3, 3, { aims: 1 }];
const [FUEL, GOES] = [num("fighters", "fuel"), num("fighters", "go")];

/** He lies across from her side with his bow toward it, and his next two spaces take it into her. */
const RAMS: readonly [number, number, number] = [2, 6, 3];
/** The Grapple that he has laid on her hangs there. */
function held(): State {
  const s = duel([0, 6, 0]);
  hand(s.him, "grapple");
  return press(s, "his:card:t.0:him");
}
/** A free space beside a small thing of his, off both great ships. */
const beside = (s: State, q: Out): Place => D.map(([a, b]): Place => [q.x + a, q.y + b]).find((c) => [s, s.him].every((g) => { const [t, o] = from(g, c); return Math.abs(t) > 3 || Math.abs(o) > 1; }))!;

export const PROOFS: Proofs = {
  // ---- a turn ------------------------------------------------------------------------------------------------------------
  "ship-lost": {
    says: "no",
    shows: "In a run Fighters run dry and a Corvette is shot: both are out of the fight to its end, and in the deck the next one is dealt from.",
    run: () => {
      const s = sail(run.start(3, "regular")), f = s.fight as unknown as State;
      Object.assign(f, small([["monitor", FAR, 15, 2, { held: 99 }]]));
      hand(f, "fighters", "corvette");
      let q = go(s, "card:t.0:1", "card:t.1:4", "end");
      const g = q.fight as unknown as State, [t, o] = from(g, [g.ships.find((p) => p.card === "corvette")!.x, g.ships.find((p) => p.card === "corvette")!.y]);
      comes(g, t, o + 2, 3);
      let gone: readonly string[] = [];
      while (q.place === "fight") { gone = (q.fight as unknown as State).gone; q = go(q, "end"); }
      expect(sorted(gone)).toEqual(["corvette", "fighters"]);
      expect(sorted(q.deck)).toEqual(sorted(s.deck));
      while (q.place !== "fight") q = sail(q);
      const next = q.fight as unknown as State, dealt = [...next.deck, ...next.hand.map((c) => c.id)];
      expect(sorted(dealt)).toEqual(sorted(q.deck));
    },
  },
  "too-far": {
    says: "no",
    shows: "Fighters are held over a foe beyond their reach: no key sends them, the sign says by how much, and they lie where they lay; to a space in reach they go.",
    run: () => {
      const s = small([["breaker", 0, 2 + 1 + GOES + 4, 3, { held: 99 }]]), id = out(s, s, "fighters", at(s, 0, 2));
      expect(keys(s)).not.toContain(`send:${id}:${foe(s)}`);
      expect(() => press(s, `send:${id}:${foe(s)}`)).toThrow();
      expect(rules.refuses(s, id).find((r) => r.is === "far")!.n).toBe(4);
      expect(end(s).state.ships.map((p) => from(end(s).state, [p.x, p.y]))).toEqual([[0, 2]]);
      const there = press(s, `send:${id}:${on(s, at(s, 0, 2 + GOES))}`);
      expect([there.ships[0]!.x, there.ships[0]!.y]).toEqual(at(s, 0, 2 + GOES));
      expect(keys(turns(there, 1))).toContain(`send:${id}:${foe(s)}`);
    },
  },
  "times-two": {
    says: "fact",
    shows: "A Corvette beside a Breaker, told to work twice: an order less, two blows, none the turn after, one the turn after that.",
    run: () => {
      const s = small([["breaker", 0, 6, 3, { held: 99 }]]), id = out(s, s, "corvette", at(s, 0, 5), { on: s.foes[0]!.id }), blows = (q: State): number => hitsOf(end(q).events, foe(s)).length;
      expect(blows(s)).toBe(1);
      const twice = press(s, `twice:${id}`);
      expect(twice.orders).toBe(s.orders - 1);
      expect([twice, turns(twice, 1), turns(twice, 2)].map(blows)).toEqual([2, 0, 1]);
      expect(rules.see(turns(twice, 1)).ships[0]!.does).toBe("Rests this turn");
    },
  },
  "stand-still": {
    says: "no",
    shows: "A turn without an order takes her two spaces ahead, no key she has keeps her there, and in the turn of a swing she lies on the same spot, turned.",
    run: () => {
      const s = small([FAR_OFF]), ahead = (q: State): Place => from(s, [end(q).state.x + end(q).state.ox - s.ox, end(q).state.y + end(q).state.oy - s.oy]);
      for (const key of keys(s).filter((k) => k !== "end")) expect(ahead(press(s, key)), key).toEqual([RULES.ahead, 0]);
      expect(ahead(s)).toEqual([RULES.ahead, 0]);
      const swings = turns(press(s, "wheel:1"), 1), done = end(swings).state;
      expect([done.x + done.ox, done.y + done.oy]).toEqual([swings.x + swings.ox, swings.y + swings.oy]);
      expect(done.face).toBe((s.face + 1) % 4);
    },
  },
  "swing-twice": {
    says: "fact",
    shows: "Pressed whenever it can be: no Swing button in the turn after an order, one again in the turn after that, and after four turns she faces the other way. With Swing Now, or Bow Thrusters, in the turn after a swing she swings in that turn as well.",
    run: () => {
      let s = small([FAR_OFF]);
      const { face } = s, could: boolean[] = [], faces: number[] = [];
      for (let i = 0; i < 4; i++) { could.push(keys(s).includes("wheel:1")); if (could.at(-1)!) s = press(s, "wheel:1"); expect(keys(s).some((k) => k.startsWith("wheel"))).toBe(false); s = end(s).state; faces.push((s.face - face + 4) % 4); }
      expect(could).toEqual([true, false, true, false]);
      expect(faces).toEqual([0, 1, 1, 2]);
      const swung = (parts: readonly string[]): State => turns(press(small([FAR_OFF], { parts }), "wheel:1"), 2), card = swung([]), part = swung(["bowTugs"]);
      hand(card, "over");
      for (const [q, key] of [[card, "card:t.0:w1"], [part, "tugs:1"]] as const) expect([(q.face - face + 4) % 4, (end(press(q, key)).state.face - face + 4) % 4], key).toEqual([1, 2]);
    },
  },
  "swing-back": {
    says: "no",
    shows: "The turn after a swing was ordered, with one of every card in the hand, a ship out, Bow Thrusters and a Throttle: whatever is pressed, she swings, and after a Sidestep she does it a turn later.",
    run: () => {
      const s = turns(press(small([["carrier", 12, 8, 2, { held: 99 }]], { parts: ["bowTugs", "telegraph"] }), "wheel:1"), 1);
      hand(s, ...Object.keys(ALL).filter((id) => id !== "claw"));
      s.orders = 9;
      out(s, s, "corvette", at(s, 0, 3));
      const all = keys(s).filter((k) => k !== "end");
      expect(all.length).toBeGreaterThan(100);
      for (const key of all) { const then = end(press(s, key)).state; expect((/:go-?1$/.test(key) ? end(then).state : then).face, key).toBe((s.face + 1) % 4); }
      expect(end(press(s, all.find((k) => k.endsWith(":go1"))!)).state.face).toBe(s.face);
    },
  },
  "breaks-first": {
    says: "fact",
    shows: "The same Gunship, about to fire: broken by two Frigates or by a torpedo she loses nothing, broken by a Gun or crushed she is hit first.",
    run: () => {
      const ships = small([FIRES]);
      for (const t of [-1, 2]) out(ships, ships, "frigate", at(ships, t, 3));
      const torpedo = small([FIRES]);
      runs(torpedo, 0, 2, 1, "slow");
      const guns = small([FIRES]);
      guns.bays[5] = gun();
      const crushed = small([["gunboat", 4, 0, 2, { aims: 1, held: 1 }]]);
      const both = 2 * FOES["gunboat"]!.hits;
      for (const [s, why, loss] of [[ships, "destroyed", 0], [torpedo, "destroyed", 0], [press(guns, "fire"), "destroyed", both], [crushed, "crushed", both]] as const) {
        const { events } = end(s);
        expect(goneOf(events)).toContain(`${foe(s)} ${why}`);
        expect(took(events, "me")).toBe(loss);
      }
    },
  },
  dodge: {
    says: "no",
    shows: "A Gunship aims at her stern bay and his Gun is told to fire: straight on, at Full Burn or swinging she is hit alike. The line of a Railgun and a torpedo hit her where she goes on, and miss when she has swung.",
    run: () => {
      const moves: readonly ((s: State) => State)[] = [(s) => s, (s) => { hand(s, "ahead"); return press(s, "card:t.0:me"); }, (s) => ({ ...s, helm: { by: 1, in: 1 } }), (s) => ({ ...s, helm: { by: -1, in: 1 } })];
      for (const move of moves) {
        expect(took(end(move(small([["gunboat", -3, 3, 3, { aims: 1 }]]))).events, "me")).toBe(2 * FOES["gunboat"]!.hits);
        const s = duel([-5, 6, 0]);
        s.him.bays[0] = gun();
        expect(took(end(move(press(s, "his:fire"))).events, "me")).toBeGreaterThan(0);
      }
      const railgun = (swings: boolean): number => {
        const s = small([["monitor", 4, -10, 1]]), f = s.foes[0]!;
        s.chains = [{ by: f.id, kind: f.kind, in: 2, n: FOES["monitor"]!.hits, row: 0, cells: [], mid: [0, 0] }];
        if (swings) s.helm = { by: 1, in: 1 };
        return took(end(turns(s, 1)).events, "me");
      };
      expect([railgun(false), railgun(true)]).toEqual([FOES["monitor"]!.hits, 0]);
      const torpedo = (swings: boolean): number => { const s = small([FAR_OFF]); comes(s, 4, -6, 1); if (swings) s.helm = { by: 1, in: 1 }; return took(end(turns(s, 1)).events, "me"); };
      expect(torpedo(false)).toBeGreaterThan(0);
      expect(torpedo(true)).toBe(0);
    },
  },
  "spare-orders": {
    says: "no",
    shows: "Three orders at the start, none used, three the next turn. A Corvette that is out takes one to work twice, and a gun that has fired one to be loaded.",
    run: () => {
      const s = small([["breaker", 0, 6, 3, { held: 99 }]]), id = out(s, s, "corvette", at(s, 0, 5), { on: s.foes[0]!.id });
      s.guns[1] = "gun";
      expect([s.orders, turns(s, 1).orders, turns(s, 2).orders]).toEqual([RULES.orders, RULES.orders, RULES.orders]);
      const spent = press(s, `twice:${id}`, "load:1");
      expect([spent.orders, spent.bays[1]?.card]).toEqual([RULES.orders - 2, "gun"]);
      expect(turns(spent, 1).orders).toBe(RULES.orders);
    },
  },
  "undo-back": {
    says: "fact",
    shows: "The shell's session. On Hard: three choices at a stop and two orders of a turn are taken back one by one, and after Go, after End turn and after a look further into a wreck there is nothing to take back. On Regular: from a fight's third turn back to the first stop of the run, and from a lost run; over a small fight won, and not over the captain beaten at the end of act 1.",
    run: () => {
      const fixture = (r: Run) => Session.fixture<Shape>({ id: "broadside", ns: "broadside" as never, engine }, r, engine.profiles.fresh), s = fixture(run.start(3, "hard"));
      const does = (...all: readonly string[]): void => { for (const key of all) expect(s.act(key).ok, key).toBe(true); };
      const now = (): string => JSON.stringify(s.obs());
      const back = (): number => { let n = 0; while (s.undo()) n++; return n; };
      const stop = now();
      does("card:1", "card:none", "next:0");
      expect(now()).not.toBe(stop);
      expect(back()).toBe(3);
      expect(now()).toBe(stop);
      does("card:none", "next:0");
      const after = s.legal().map((l) => l.key).find((k: ActionKey) => k.startsWith("after:"));
      if (after !== undefined) does(after);
      does("sail");
      expect(back(), "after Go").toBe(0);
      does("end");
      const turn = now();
      does("wheel:1", s.legal().map((l) => l.key).find((k: ActionKey) => k.startsWith("card:"))!);
      expect(back()).toBe(2);
      expect(now()).toBe(turn);
      does("wheel:1", "end");
      expect(back(), "after End turn").toBe(0);
      const wreck = fixture(come("hard", (q) => run.stopAt(q).kind === "wreck"));
      expect([wreck.act("further").ok, wreck.undo()], "that she is to look is a choice").toEqual([true, true]);
      expect([wreck.act("further").ok, wreck.act("look").ok, wreck.undo()], "after the look").toEqual([true, true, false]);
      const regular = (r: Run): Session<Shape> => new Session<Shape>({ id: "broadside", ns: "broadside" as never, engine }, r, { mode: "fixture", store: null, profile: engine.profiles.fresh, run: { difficulty: "regular", fought: true } });
      const plays = (r: Session<Shape>, ...all: readonly string[]): void => { for (const key of all) expect(r.act(key).ok, key).toBe(true); };
      const easy = regular(run.start(3, "regular")), first = JSON.stringify(easy.obs());
      plays(easy, "card:none", "next:0");
      const on = easy.legal().map((l) => l.key).find((k: ActionKey) => k.startsWith("after:"));
      if (on !== undefined) plays(easy, on);
      plays(easy, "sail", "end", "end");
      while (easy.undo());
      expect(JSON.stringify(easy.obs()), "Regular: over turns and Go").toBe(first);
      // One End turn before a fight is over: won, and the last fight of act 1, and lost.
      const before = (is: (won: Run, q: Run) => boolean): Run => {
        let q: Run = run.start(3, "regular");
        for (let i = 0; i < 40; i++) { q = sail(q); if (q.place !== "fight") continue; const won = wins(q, q.of); if (is(won, q)) return q; q = won; }
        throw new Error("no such fight");
      };
      const over = (q: Run, more: Partial<State>): Session<Shape> => {
        const f = q.fight as unknown as State, s = regular({ ...q, fight: { ...f, ...more, ...(f.him && more.foes && { him: { ...f.him, lights: 0 } }) } } as Run);
        plays(s, ...(f.waits ? ["his:", "end"] : ["end"]));
        return s;
      };
      const none = { foes: [], late: [] };
      expect(over(before((won, q) => won.act === q.act), none).undo(), "a fight won").toBe(true);
      const last = over(before((won, q) => won.act > q.act), none);
      expect([last.undo(), last.undoName()], "the last captain of an act").toEqual([false, null]);
      const near = before((won, q) => won.act === q.act), f = structuredClone(near.fight) as unknown as State; comes(f, 3, 0, 2);
      const lost = over({ ...near, fight: f } as Run, { lights: 1 });
      expect([(lost.obs() as unknown as { readonly end?: string | null }).end, lost.undo()], "a lost run").toEqual(["lost", true]);
    },
  },

  // ---- her words -----------------------------------------------------------------------------------------------------------
  "own-ships": {
    says: "no",
    shows: "Seven Corvettes about her: straight on each keeps its place beside her, and as she swings five have to step aside; none loses hull.",
    run: () => {
      const s = small([FAR_OFF]), places: readonly Place[] = [[3, 2], [2, 3], [-3, 2], [-2, -3], [4, 0], [0, 2], [-3, -2]];
      for (const [t, o] of places) out(s, s, "corvette", at(s, t, o));
      const whole = places.map(() => ALL["corvette"]!.hull), ahead = end(s).state;
      expect(ahead.ships.map((p) => from(ahead, [p.x, p.y]))).toEqual(places);
      expect(ahead.ships.map((p) => p.hull)).toEqual(whole);
      const { state, events } = end({ ...s, helm: { by: 1, in: 1 } });
      expect(events.filter((e) => e.t === "shove" && e.by === "me").length).toBeGreaterThan(0);
      expect(state.ships.map((p) => p.hull)).toEqual(whole);
      for (const p of state.ships) { const [t, o] = from(state, [p.x, p.y]); expect(Math.abs(t) > 3 || Math.abs(o) > 1, `${t},${o}`).toBe(true); }
    },
  },
  "bay-waits": {
    says: "fact",
    shows: "Of a Corvette and Fighters just laid only the Fighters are out before End turn. With five out a Frigate stays in its bay until one is gone; a Boarder at the bay, and a Boarding Pod of his, keep it in too.",
    run: () => {
      const s = small([FAR_OFF]);
      hand(s, "corvette", "fighters");
      const laid = press(s, "card:t.0:1", "card:t.1:4"), cards = (q: State): readonly string[] => q.ships.map((p) => p.card);
      expect(cards(laid)).toEqual(["fighters"]);
      expect(cards(turns(laid, 1))).toEqual(["fighters", "corvette"]);
      const full = small([FAR_OFF]);
      for (let i = 0; i < OUT; i++) out(full, full, "corvette", at(full, i - 2, 4));
      hand(full, "frigate");
      const waits = turns(press(full, "card:t.0:1"), 2);
      expect([waits.bays[1]?.card, waits.ships.length]).toEqual(["frigate", OUT]);
      waits.ships.pop();
      expect(turns(waits, 1).bays[1]).toBeNull();
      const leaves = (q: State): boolean => { q.bays[1] = { card: "frigate", what: "out", hull: 4 }; return end(q).state.ships.some((p) => p.card === "frigate"); };
      const boarded = small([["boarder", 0, -2, 1], FAR_OFF]), b = boarded.foes[0]!, [x, y] = at(boarded, RULES.ahead, -2);
      b.to = { x, y, face: b.face, count: 0 };
      expect([rules.see(boarded).me.bays[1]!.shut, leaves(boarded)]).toEqual(["boarded", false]);
      const pod = duel([0, 12, 0]);
      out(pod, pod.him, "boat", at(pod, 0, -2), { on: "him" });
      expect([rules.see(press(pod, "his:")).me.bays[1]!.shut, leaves(pod)]).toEqual(["boarded", false]);
      expect([leaves(small([FAR_OFF])), leaves(duel([0, 12, 0]))]).toEqual([true, true]);
    },
  },
  "gun-shot": {
    says: "no",
    shows: "A Chaser hits a bay with a Gun in it: her hull is whole, the Gun lies among the used cards and is in the hand again, and nothing can be laid on that bay for a turn.",
    run: () => {
      const s = small([["chaser", 0, 3, 3, { aims: 1 }]]);
      s.bays[4] = gun();
      hand(s, "corvette");
      s.deck = Array<string>(5).fill("corvette");
      const { state, events } = end(s), hit = hitsOf(events, "me")[0]!;
      expect([hit.bay, hit.stopped, hit.lost, hit.dmg]).toEqual([4, FOES["chaser"]!.hits, true, 0]);
      expect(state.lights).toBe(s.lights);
      expect(state.pile).toContain("gun");
      const lays = (q: State): readonly string[] => keys(q).filter((k) => k.startsWith("card:")).map((k) => k.slice(-1));
      expect([lays(state).includes("1"), lays(state).includes("4")]).toEqual([true, false]);
      const next = turns({ ...state, foes: small([FAR_OFF]).foes }, 1);
      expect(next.hand.map((c) => c.id)).toContain("gun");
      expect(lays(next)).toContain("4");
      const empty = small([["chaser", 0, 3, 3, { aims: 1 }]]);
      expect(took(end(empty).events, "me")).toBe(FOES["chaser"]!.hits);
    },
  },
  "bay-part": {
    says: "yes",
    shows: "With a part at every bay the same bays take the same cards as without. Only a Launch Rail, a Standing Patrol and a Standing Escort do something else when they hang elsewhere.",
    run: () => {
      const six = ["bowTugs", "telegraph", "ram", "magazine", "crew", "bunkers"], lays = (has: object, id: string): readonly string[] => { const s = small([FAR_OFF], has); hand(s, id); return keys(s).filter((k) => k.startsWith("card:")); };
      for (const id of ["corvette", "torpedo", "gun"]) { expect(lays({}, id).length).toBeGreaterThanOrEqual(6); expect(lays({ parts: six, sits: six }, id)).toEqual(lays({}, id)); }
      const sits = (id: string, bay: number): object => ({ parts: [id], sits: six.map((_, b) => (b === bay ? id : null)) });
      const matters = Object.keys(PARTS).filter((id) => { const [a, b] = [2, 4].map((bay) => { const s = copy(rules.start(1, "road.picket", "regular", { deck: ["gun", "corvette"], ...sits(id, bay) })); return JSON.stringify([keys(s), s.ships]); }); return a !== b; });
      expect(sorted(matters)).toEqual(["catapult", "escort", "patrol"]);
    },
  },
  "fuel-turns": {
    says: "fact",
    shows: "Fighters are laid in turn one: out after the first and the second End turn, gone for the fight after the third.",
    run: () => {
      const s = small([FAR_OFF]);
      hand(s, "fighters");
      const laid = press(s, "card:t.0:1");
      expect(laid.ships.length, "out the moment they are laid").toBe(1);
      for (let i = 1; i < FUEL; i++) expect(turns(laid, i).ships.length, `after End turn ${i}`).toBe(1);
      const { state, events } = end(turns(laid, FUEL - 1));
      expect([state.ships.length, state.gone]).toEqual([0, ["fighters"]]);
      expect(goneOf(events)).toEqual([`s${laid.ships[0]!.id} fuel`]);
    },
  },
  "foe-again": {
    says: "fact",
    shows: "His Corvette goes three spaces off: a Corvette of hers that worked on it is on its way there again and hits. His Fighters fly six off: hers cannot reach them and lies idle. One that worked twice goes along and does nothing.",
    run: () => {
      const after = (his: string, away: number): { readonly q: State; readonly id: string; readonly mine: string } => {
        const s = duel([0, 14, 0]), id = out(s, s.him, his, at(s, 0, 6), { hull: 60 }), mine = out(s, s, "corvette", at(s, -1, 6), { on: s.him.ships[0]!.id, hull: 60 });
        s.him.ships[0]!.fuel = null;
        const next = end(s).state, p = next.him.ships[0]!, [t, o] = from(next, [p.x, p.y]);
        expect(next.ships.length).toBe(1);
        return { q: press(next, `his:send:${id}:${on(next, at(next, t + away, o))}`), id, mine };
      };
      const near = after("corvette", 3), far = after("fighters", GOES), works = ({ q, id }: { readonly q: State; readonly id: string }): number => hitsOf(end(q).events, id).length;
      expect([works(near), works(far)]).toEqual([1, 0]);
      expect(rules.see(near.q).ships.find((p) => p.id === near.mine)!.work.map((w) => w.to)).toEqual([near.id]);
      expect(keys(far.q)).not.toContain(`send:${far.mine}:${far.id}`);
      const s = small([["breaker", 0, 6, 3]]), id = out(s, s, "corvette", at(s, 0, 5), { on: s.foes[0]!.id }), rests = end(press(s, `twice:${id}`)).state;
      expect([rests.ships[0]!.on, hitsOf(end(rests).events, foe(s)).length]).toEqual([s.foes[0]!.id, 0]);
    },
  },
  "hull-next": {
    says: "no",
    shows: "Three hull lost in the first fight: on Hard they are missing in the next one, on Regular one is. Cover and a Foundry mend what the tables say.",
    run: () => {
      for (const [hard, back] of [["hard", FIGHT.mended], ["regular", REGULAR.mended]] as const) {
        const s = sail(run.start(3, hard)), won = wins(s, s.of - 3);
        expect(won.hull, hard).toBe(s.of - 3 + back);
      }
      let s: Run = sail(run.start(3, "hard"));
      s = wins(s, s.of - 3);
      while (s.place !== "fight") s = sail(s);
      expect(s.hull).toBeLessThan(s.of);
      expect((s.fight as unknown as State).lights).toBe(s.hull);
      const cover = { ...come("hard", (q) => run.stopAt(q).kind === "quiet"), hull: 5 }, yard = { ...come("hard", (q) => run.stopAt(q).kind === "yard"), hull: 5, steel: 9 };
      expect(sail(go(cover, "mend")).hull).toBe(5 + QUIET.mend.hull);
      const mended = sail(go(yard, "plates:4"));
      expect([mended.hull, mended.steel]).toEqual([5 + 4 * YARD.plates.hull, 9 - 4]);
    },
  },

  // ---- her cards -----------------------------------------------------------------------------------------------------------
  "fighters-home": {
    says: "yes",
    shows: "Fighters with one turn of fuel left come aboard, go out again for the one order there is, with all their fuel, and hit a Gunship as the turn ends.",
    run: () => {
      const s = small([["gunboat", 0, 6, 3]]), id = out(s, s, "fighters", at(s, 0, 3), { fuel: 1 });
      s.orders = 1;
      const home = press(s, `send:${id}:b4`);
      expect([home.ships.length, home.hand.map((c) => c.id), home.orders]).toEqual([0, ["fighters"], 1]);
      const again = press(home, `card:${home.hand[0]!.uid}:4`), p = again.ships[0]!;
      expect([p.fuel, again.orders]).toEqual([FUEL, 0]);
      expect(hitsOf(end(press(again, `send:s${p.id}:${foe(s)}`)).events, foe(s)).length).toBe(1);
    },
  },
  "fighters-shield": {
    says: "yes",
    shows: "Before a Gunship that fires, Fighters take the shots and are lost, and her hull is whole. Before his Gun they change nothing, and a Corvette there takes the shot. His Close Gun hits them.",
    run: () => {
      const gunship = (who: string | null) => { const s = small([["gunboat", 0, 4, 3, { aims: 1 }]]); if (who !== null) for (const t of [-1, 0, 1]) out(s, s, who, at(s, t, 2)); return end(s); };
      expect(took(gunship(null).events, "me")).toBe(2 * FOES["gunboat"]!.hits);
      expect(took(gunship("fighters").events, "me")).toBe(0);
      expect(gunship("fighters").state.gone).toEqual(["fighters", "fighters"]);
      const his = (who: string | null): number => { const s = duel([0, 6, 0]); s.him.bays[1] = gun(); if (who !== null) for (const t of [-1, 0, 1]) out(s, s, who, at(s, t, 3)); return took(end(press(s, "his:fire")).events, "me"); };
      expect(his(null)).toBeGreaterThan(0);
      expect(his("fighters")).toBe(his(null));
      expect(his("corvette")).toBe(0);
      const close = duel([0, 6, 0]);
      close.him.bays[1] = gun("close");
      out(close, close, "fighters", at(close, 0, 3));
      const shot = end(close);
      expect([took(shot.events, "me"), shot.state.gone]).toEqual([0, ["fighters"]]);
    },
  },
  "corvette-mends": {
    says: "no",
    shows: "A Corvette at hull 1 is at 1 three turns on. Aboard and out again it is whole, and so it is after one End turn near a Repair Ship, but not further off.",
    run: () => {
      const hurt = (): { readonly s: State; readonly id: string } => { const s = small([FAR_OFF]); return { s, id: out(s, s, "corvette", at(s, 0, 3), { hull: 1 }) }; }, whole = ALL["corvette"]!.hull!;
      const { s, id } = hurt();
      expect(turns(s, 3).ships[0]!.hull).toBe(1);
      const home = press(s, `send:${id}:b4`);
      expect(turns(press(home, `card:${home.hand[0]!.uid}:4`), 1).ships[0]!.hull).toBe(whole);
      const near = (far: number): number => { const { s: q } = hurt(); out(q, q, "tender", at(q, 0, 3 + far)); return turns(q, 1).ships[0]!.hull; }, mends = num("tender", "mends");
      expect([near(mends), near(mends + 1)]).toEqual([whole, 1]);
    },
  },
  "corvette-pulls": {
    says: "fact",
    shows: "Fighters at his stern with a ship of his beside them: a Corvette+ takes their hit, beside a plain Corvette they hit him.",
    run: () => {
      const hit = (his: string): readonly string[] => { const s = duel([0, 9, 0]); out(s, s.him, his, at(s.him, -5, 0), { hull: 30 }); const id = out(s, s, "fighters", at(s.him, -4, 0), { on: "him" }); return end(s).events.filter((e) => e.t === "hit" && e.by === id).map((e) => (e.to === "him" ? "him" : "his Corvette")); };
      expect(hit("corvette2")).toEqual(["his Corvette"]);
      expect(hit("corvette")).toEqual(["him"]);
    },
  },
  "grapple-off": {
    says: "fact",
    shows: "Held, she stays where she is. Every ship of hers that hits, sent to the Grapple, breaks it, and she goes her two spaces in that turn; with nobody sent she lies there for two turns and then goes.",
    run: () => {
      const s = turns(held(), 1), claw = s.him.ships[0]!, place = beside(s, claw), went = (a: State, b: State): number => from(a, [b.x + b.ox - a.ox, b.y + b.oy - a.oy])[0];
      for (const card of Object.keys(ALL).filter((id) => ALL[id]!.ship && ALL[id]!.hits && run.plain(id) === id)) {
        const q = copy(s), id = out(q, q, card, place), open = press(q, "his:");
        expect(keys(open), card).toContain(`send:${id}:s${claw.id}`);
        const { state, events } = end(press(open, `send:${id}:s${claw.id}`));
        expect([went(s, state), goneOf(events).includes(`s${claw.id} destroyed`)], card).toEqual([RULES.ahead, true]);
      }
      const holds = num("grapple", "turns"), all = [1, 2, 3].map((n) => went(s, turns(s, n)));
      expect(all).toEqual([0, 0, RULES.ahead]);
      expect(all.filter((n) => n === 0).length).toBe(holds);
    },
  },
  "pod-boards": {
    says: "yes",
    shows: "A Pod lies beside a Gunship that fires: the first turn she is hit, the second it is gone before it can fire.",
    run: () => {
      const s = small([FIRES, ["monitor", FAR, 15, 2, { held: 99 }]]);
      out(s, s, "boat", at(s, -1, 3), { on: s.foes[0]!.id });
      const [x, y] = at(s, RULES.ahead, 3), f = s.foes[0]!;
      f.to = { x, y, face: f.face, count: 0 };
      const first = end(s);
      expect([took(first.events, "me"), first.state.foes.length]).toEqual([2 * FOES["gunboat"]!.hits, 2]);
      expect(first.events.some((e) => e.t === "go" && e.id === foe(s)), "and it goes").toBe(true);
      first.state.foes[0]!.aims = 1;
      const second = end(first.state);
      expect([took(second.events, "me"), goneOf(second.events)]).toEqual([0, [`${foe(s)} taken`]]);
    },
  },
  "gun-when": {
    says: "fact",
    shows: "A Gun told to fire at a foe that lies before its bay goes off before she goes, at one she comes past after a space, once in either case. At a foe that has gone by then it does not go off, and it stays loaded. In the turn of a swing it goes off before it at one that lies there now, after it at one behind her, and never at one ahead of her.",
    run: () => {
      const fires = (t: number, to?: number) => { const s = small([["carrier", t, 4, 2, { held: to === undefined ? 99 : 0 }]]), f = s.foes[0]!; if (to !== undefined) { const [x, y] = at(s, to, 4); Object.assign(f, { kind: "gunboat", to: { x, y, face: f.face, count: 0 } }); } s.bays[4] = gun(); return end(press(s, "fire")); };
      expect(order(fires(1).events)).toEqual(["gun", "me", "me"]);
      expect(order(fires(2).events)).toEqual(["me", "gun", "me"]);
      const left = fires(0, -3);
      expect(order(left.events).slice(0, 3), "the Gunship goes first").toEqual([expect.stringMatching(/^f/), "me", "me"]);
      expect([left.state.bays[4]?.card, fires(1).state.bays[4]]).toEqual(["gun", null]);
      const match = duel([4, 6, 2]);
      match.bays[4] = gun();
      expect(order(end(press(match, "his:", "fire")).events)[0], "against a captain too").toBe("gun");
      const swing = (place: Place, o = 4): readonly string[] => { const s = small([["carrier", ...place, 3, { held: 99 }]]); s.helm = { by: 1, in: 1 }; s.bays[o] = gun(); return order(end(press(s, "fire")).events); };
      expect([swing([0, 4]), swing([-5, 0]), swing([4, 0])]).toEqual([["gun", "me"], ["me", "gun"], ["me"]]);
      const he = (t: number, o: number): readonly string[] => { const s = duel([t, o, o ? 0 : 1]); s.helm = { by: 1, in: 1 }; s.bays[4] = gun(); return order(end(press(s, "his:", "fire")).events).filter((x) => x !== "him"); };
      expect([he(-1, 6), he(-6, 0)], "against a captain too").toEqual([["gun", "me"], ["me", "gun"]]);
    },
  },
  "gun-torpedo": {
    says: "yes",
    shows: "A torpedo of theirs has run its three spaces and lies before a bay: Fire shoots it down, without Fire it hits her a turn later. One that reaches her in the same turn hits before the gun goes off.",
    run: () => {
      const s = small([FAR_OFF]), id = comes(s, 1, 7, 3);
      s.bays[4] = gun();
      expect(goneOf(end(press(s, "fire")).events)).toEqual([`${id} destroyed`]);
      expect(hitsOf(end(turns(s, 1)).events, "me").length).toBe(1);
      const near = small([FAR_OFF]);
      near.bays[4] = gun();
      comes(near, 1, 4, 3);
      expect(hitsOf(end(press(near, "fire")).events, "me").length).toBe(1);
    },
  },
  "torpedo-when": {
    says: "fact",
    shows: "A Torpedo is laid in turn one: after the first End turn it lies beside her, after the second it is three spaces further out, and a foe right in its way is hit only then.",
    run: () => {
      const s = small([FAR_OFF]);
      hand(s, "torpedo");
      const laid = press(s, "card:t.0:4"), lies = (n: number): Place => { const q = turns(laid, n); return from(q, [q.torps[0]!.x, q.torps[0]!.y]); };
      expect([lies(1)[1], lies(2)[1], lies(3)[1]]).toEqual([2, 2 + num("torpedo", "run"), 2 + 2 * num("torpedo", "run")]);
      const near = small([["breaker", 2, 4, 3, { held: 99 }]]);
      hand(near, "torpedo");
      const first = end(press(near, "card:t.0:4"));
      expect([hitsOf(first.events, foe(near)).length, hitsOf(end(first.state).events, foe(near)).length]).toEqual([0, 1]);
    },
  },
  "torpedo-shot-down": {
    says: "yes",
    shows: "Her Torpedo on its way to him: his Fighters sent to it, or his loaded Gun told to fire, and it is gone; with neither it hits him, and a Gun that has it further off than four spaces lets it be.",
    run: () => {
      const hers = (o = 2): State => { const s = duel([0, 12, 0]); runs(s, 0, o, 1); return s; }, sunk = (s: State): boolean => goneOf(end(s).events).includes(`s${s.torps[0]!.id} destroyed`);
      const flown = hers(), id = out(flown, flown.him, "fighters", at(flown, 0, 8)), sent = press(flown, `his:send:${id}:s${flown.torps[0]!.id}`);
      expect(sunk(sent)).toBe(true);
      expect(end(sent).events.some((e) => e.t === "go" && e.id === `s${flown.torps[0]!.id}`), "it has not run").toBe(false);
      const shot = (o: number, fire: boolean): boolean => { const s = hers(o); s.him.bays[1] = gun(); return sunk(press(s, fire ? "his:fire" : "his:")); };
      // he lies twelve off, his near side at eleven, and it has run three spaces when his guns look
      const [near, far] = [11 - RULES.reach - num("torpedo", "run"), 11 - RULES.reach - num("torpedo", "run") - 1];
      expect([shot(near, true), shot(near, false), shot(far, true)]).toEqual([true, false, false]);
      expect([shot(6, true), hitsOf(end(turns(hers(6), 1)).events, "him").length]).toEqual([true, 1]);
    },
  },
  "jammed-from": {
    says: "fact",
    shows: "A fight that leaves her just above half her hull puts nothing in the deck, one that leaves half or less puts one Jammed there. The next one, begun at half and ended lower, puts none; one begun above half again does.",
    run: () => {
      for (const hard of ["hard", "regular"] as const) {
        const s = sail(run.start(3, hard)), half = HULL[hard] * JAM.at, jammed = (left: number): number => count(wins(s, left).deck, "jammed");
        expect([jammed(half + 1), jammed(half), jammed(half - 1)], hard).toEqual([0, 1, 1]);
      }
      const on = (s: Run): Run => { do s = sail(s); while (s.place !== "fight"); return s; }, half = HULL.hard * JAM.at, one = wins(on(run.start(3, "hard")), half), low = on(one), two = wins(low, half - 2), well = on({ ...two, hull: half + 3 });
      expect([low.hull, count(two.deck, "jammed")]).toEqual([half, 1]);
      expect(well.hull).toBeGreaterThan(half);
      expect([half + 1, half - 1].map((left) => count(wins(well, left).deck, "jammed"))).toEqual([1, 2]);
    },
  },

  // ---- small foes ----------------------------------------------------------------------------------------------------------
  "behind-her": {
    says: "no",
    shows: "A Chaser right behind her: six guns told to fire do nothing to it, and a Corvette is sent there and hits. One that follows her lies before her guns as soon as she swings, to either side, and is shot.",
    run: () => {
      const armed = (s: State): State => { for (let b = 0; b < 6; b++) s.bays[b] = gun(); return press(s, "fire"); }, s = small([["chaser", -5, 0, 0]]);
      expect(hitsOf(end(armed(copy(s))).events, foe(s))).toEqual([]);
      const id = out(s, s, "corvette", at(s, -3, 2));
      expect(hitsOf(end(press(s, `send:${id}:${foe(s)}`)).events, foe(s)).length).toBe(1);
      for (const by of [1, -1]) {
        const swings = turns(press(turns(small([["chaser", -8, 0, 0]]), 2), `wheel:${by}`), 1), f = swings.foes[0]!;
        expect(Math.abs(from(swings, [f.x, f.y])[1]), "behind her until then").toBeLessThanOrEqual(1);
        expect(hitsOf(end(armed(swings)).events, foe(swings)).length, `swing ${by}`).toBe(1);
      }
    },
  },
  "torpedo-stop": {
    says: "fact",
    shows: "A torpedo comes at her side: with nothing done it hits. Fighters sent to it, a Corvette or Fighters in its way, or rubble there, and her hull is whole.",
    run: () => {
      const board = (more: (s: State, id: string) => State): readonly Event[] => { const s = small([FAR_OFF]), id = comes(s, 0, 4, 3); return end(more(s, id)).events; };
      expect(took(board((s) => s), "me")).toBeGreaterThan(0);
      const flown = board((s, id) => press(s, `send:${out(s, s, "fighters", at(s, -3, 5))}:${id}`));
      expect([took(flown, "me"), flown.some((e) => e.t === "gone" && e.why === "destroyed"), flown.some((e) => e.t === "go" && e.id !== "me")]).toEqual([0, true, false]);
      for (const card of ["corvette", "fighters"]) { const all = board((s) => { out(s, s, card, at(s, 0, 3)); return s; }); expect([took(all, "me"), all.filter((e) => e.t === "hit").length], card).toEqual([0, 1]); }
      const rock = board((s) => { const [x, y] = at(s, 0, 3); s.rubble = [y * W + x]; return s; });
      expect([took(rock, "me"), goneOf(rock).length]).toEqual([0, 1]);
    },
  },

  // ---- against a captain ---------------------------------------------------------------------------------------------------
  "ram-stop": {
    says: "fact",
    shows: "His bow comes at her side and rams it, with three Corvettes in his way or a torpedo as well. A Pusher sent to his bow, or a Grapple laid the turn before, and there is no ram. When he lies right beside her there is no room for the Pusher. Side Plates and sealed bays leave the ram what it is.",
    run: () => {
      const rams = (more: (s: State) => State): boolean => ramOf(end(more(duel(RAMS))).events)?.by === "him";
      expect(rams((s) => s)).toBe(true);
      expect(rams((s) => { for (const t of [1, 2, 3]) out(s, s, "corvette", at(s, t, 2)); return s; })).toBe(true);
      expect(rams((s) => { runs(s, 2, 2, 1); return s; })).toBe(true);
      const pushed = (s: State): State => { const id = out(s, s, "tug", at(s, 2, 2)); return press(s, "his:", `send:${id}:him:bow`); };
      expect(rams(pushed)).toBe(false);
      const { events } = end(pushed(duel(RAMS)));
      expect(events.filter((e) => e.t === "shove" && e.id === "him").length).toBe(1);
      const close = duel([2, 5, 3]), late = out(close, close, "tug", at(close, 4, 2));
      expect(ramOf(end(close).events)?.by).toBe("him");
      expect(keys(press(close, "his:")).filter((k) => k.startsWith(`send:${late}:him:`)).length, "it could go to a side of his").toBeGreaterThan(0);
      expect(keys(press(close, "his:"))).not.toContain(`send:${late}:him:bow`);
      const armored = duel(RAMS);
      armored.parts = ["plates"];
      hand(armored, "seal");
      expect(ramOf(end(press(armored, "his:", "card:t.0:me")).events)?.dmg).toBe(RULES.ram);
      const before = (lays: boolean): Event | undefined => { const s = duel([2, 8, 3]); hand(s, "grapple"); return ramOf(end(turns(lays ? press(s, "his:", "card:t.0:him") : s, 1)).events); };
      expect([before(false)?.by, before(true)]).toEqual(["him", undefined]);
    },
  },
  "ram-straight": {
    says: "fact",
    shows: "He crosses before her and nobody orders anything: a turn before, End turn has the ram with what it costs both, and it comes so.",
    run: () => {
      const s = press(duel([8, -4, 1]), "his:");
      expect(rules.ramNext(s)).toMatchObject({ by: "me", her: RULES.ramCost, his: RULES.ram });
      const first = end(s);
      expect(ramOf(first.events)).toBeUndefined();
      const { state, events } = end(first.state);
      expect(ramOf(events)).toMatchObject({ by: "me", dmg: RULES.ram, cost: RULES.ramCost });
      expect([s.him.lights - state.him.lights, s.lights - state.lights]).toEqual([RULES.ram, RULES.ramCost]);
    },
  },
  "captain-mends": {
    says: "no",
    shows: "A Corvette of hers takes 2 off his hull: they are gone three turns later, and his Corvette at hull 1 is still at 1. A Gunship that was reached by 2 needs all of its size again the next turn.",
    run: () => {
      const s = duel([0, 8, 0]);
      out(s, s.him, "corvette", at(s, 0, 5), { hull: 1 });
      out(s, s, "corvette", at(s.him, -4, 0), { on: "him" });
      const hit = end(s).state;
      expect(hit.him.lights).toBe(s.him.lights - hitsWith("corvette"));
      hit.ships = [];
      const later = turns(hit, 3);
      expect([later.him.lights, later.him.ships.map((p) => p.hull)]).toEqual([hit.him.lights, [1]]);
      const small1 = small([["gunboat", 0, 6, 3, { held: 99 }]]);
      out(small1, small1, "frigate", at(small1, 0, 5), { on: small1.foes[0]!.id, hull: 60 });
      expect(hitsWith("frigate") * 2).toBeGreaterThanOrEqual(FOES["gunboat"]!.size);
      expect(turns(small1, 2).foes.length, "3 and 3 in two turns do not break a size of 5").toBe(1);
    },
  },
  "armor-once": {
    says: "fact",
    shows: "Four Fighters at his side: with all three bays full his hull loses nothing, with empty ones what is past the armor. Two Corvettes there bring 4, and 2 come through: the armor stopped 2 of them all and not 2 of each.",
    run: () => {
      const loses = (card: string, places: readonly number[], full: boolean): { readonly hull: number; readonly armor: number } => {
        const s = duel([0, 9, 0]);
        if (full) for (const b of [0, 1, 2]) s.him.bays[b] = { card: "frigate", what: "out", hull: 4 };
        for (const t of places) out(s, s, card, at(s.him, t, -2));
        const hits = hitsOf(end(s).events, "him");
        expect(hits.length).toBe(places.length);
        return { hull: took(hits, "him"), armor: hits.reduce((n, e) => n + e.armor!, 0) };
      };
      const { port } = RULES.armor;
      expect(loses("fighters", [2, 1, 0, -2], true)).toEqual({ hull: 0, armor: port });
      expect(loses("fighters", [2, 1, 0, -2], false)).toEqual({ hull: 4 - port, armor: port });
      expect(loses("corvette", [1, 0], false)).toEqual({ hull: 2 * hitsWith("corvette") - port, armor: port });
    },
  },
  "stern-room": {
    says: "fact",
    shows: "Drones are sent to one end or one side of him until no key sends another there.",
    run: () => {
      const fit = (...parts: readonly string[]): number => parts.reduce((sum, part) => {
        let s = press(duel([0, 9, 0]), "his:"), n = 0;
        for (; n < 20; n++) { const id = out(s, s, "drones", at(s.him, n % 2, 8), { go: 40 }); if (!keys(s).includes(`send:${id}:him:${part}`)) break; s = press(s, `send:${id}:him:${part}`); }
        return sum + n;
      }, 0);
      expect([fit("stern"), fit("bow"), fit("0", "1", "2"), fit("3", "4", "5")]).toEqual([WIDE, WIDE, LONG, LONG]);
    },
  },
  "bow-plates": {
    says: "fact",
    shows: "Four plates as a match begins; his Corvette hits her bow, nothing gets through, one is gone and does not come back. The next match of a run begins with four, though three went in the one before. In a small fight the page shows no armor, and all of a blow goes through.",
    run: () => {
      const s = duel([0, 12, 0]), plates = (q: State): number => rules.see(press(q, "his:")).me.armor!.bow.plates;
      out(s, s.him, "corvette", at(s, 4, 0), { on: "him" });
      const { state, events } = end(s);
      expect(took(events, "me")).toBe(0);
      state.him.ships = [];
      expect([plates(s), plates(state), plates(turns(state, 3))]).toEqual([RULES.armor.bow, RULES.armor.bow - 1, RULES.armor.bow - 1]);
      const begin: number[] = [];
      for (let r: Run = run.start(1, "hard"); begin.length < 2;) {
        r = sail(r);
        if (r.place !== "fight") continue;
        const f = r.fight as unknown as State;
        if (run.stopAt(r).kind === "captain") begin.push(plates(f));
        r = wins({ ...r, fight: { ...f, worn: 3 } });
      }
      expect(begin).toEqual([RULES.armor.bow, RULES.armor.bow]);
      const other = small([["chaser", 6, 0, 2, { aims: 1 }]]);
      expect(rules.see(other).me.armor).toBeNull();
      expect(took(end(other).events, "me")).toBe(FOES["chaser"]!.hits);
    },
  },
  "half-line": {
    says: "fact",
    shows: "With a Corvette of his out, a captain with half his hull left in turn ten goes on until turn twelve has ended, and then it is won; with one more he gets away. With none out it is won as turn ten ends, and with one more it goes on. One who holds the end of an act goes on, with a ship and without.",
    run: () => {
      const ends = (left: (max: number) => number, ship: boolean, stays = 0): readonly (string | null)[] => { let s = duel([0, 14, 0]); if (ship) out(s, s.him, "corvette", at(s.him, 0, 5)); s.him.lights = left(s.him.lightsMax); s.captain.stays = stays; s.turn = RULES.lasts - 2; const all: (string | null)[] = []; for (let i = 0; i < 3 && s.over === null; i++) { s = end(s).state; all.push(s.over); } return all; };
      expect(ends((max) => max / 2, true)).toEqual([null, null, "won"]);
      expect(ends((max) => max / 2 + 1, true)).toEqual([null, null, "away"]);
      expect(ends((max) => max / 2, false)).toEqual(["won"]);
      expect(ends((max) => max / 2 + 1, false)).toEqual([null, null, "away"]);
      expect([ends(() => 1, true, 1), ends(() => 1, false, 1)]).toEqual([[null, null, null], [null, null, null]]);
    },
  },
  "his-swing": {
    says: "no",
    shows: "He orders a swing to either side, or none: all that the page has of it is the same, three outlines. The next turn, before anybody orders, it says which way he swings, and he does.",
    run: () => {
      const s = duel([4, 14, 0]), seen = ["his:", "his:wheel:1", "his:wheel:-1"].map((key) => JSON.stringify(rules.see(press(s, key))));
      expect(new Set(seen).size).toBe(1);
      const swung = press(s, "his:wheel:1");
      expect(rules.see(swung).him.cone.map((w) => w.by)).toEqual([-1, 0, 1]);
      const next = end(swung).state;
      expect(next.waits, "nobody has ordered yet").toBe(1);
      expect(rules.see(next).him.orders.map((o) => [o.text, o.by])).toEqual([["swings to starboard", 1]]);
      expect(end(next).state.him.face).toBe((s.him.face + 1) % 4);
    },
  },
  "pale-ship": {
    says: "fact",
    shows: "The places where the page has a Chaser and a Gunship pale are those they lie at after End turn, and she lies two spaces on. The way of a Torpedo that was just laid begins at her bay two spaces on.",
    run: () => {
      const s = small([["chaser", 5, 6, 0], ["gunboat", 0, 8, 0]]);
      for (const f of s.foes) { const [t, o] = from(s, [f.x, f.y]), [x, y] = at(s, t + 3, o); f.to = { x, y, face: f.face, count: 0 }; }
      hand(s, "torpedo");
      const laid = press(s, "card:t.0:4"), was = rules.see(laid), { state } = end(laid), is = rules.see(state);
      expect(is.foes.map((f) => f.cells)).toEqual(was.foes.map((f) => f.next));
      expect(is.foes.map((f) => f.cells)).not.toEqual(was.foes.map((f) => f.cells));
      const [t, o] = from(s, [spot(state)[0] + state.ox - s.ox, spot(state)[1] + state.oy - s.oy]);
      expect([t, o]).toEqual([RULES.ahead, 0]);
      const board = { x: s.x + s.ox, y: s.y + s.oy, face: s.face }, starts = was.me.bays[4]!.next!, torpedo = state.torps[0]!;
      expect(from(board, starts)[0] - from(board, was.me.bays[4]!.at)[0]).toBe(RULES.ahead);
      expect(from(board, [torpedo.x + state.ox, torpedo.y + state.oy])[0]).toBe(from(board, starts)[0]);
    },
  },
  "end-second": {
    says: "fact",
    shows: "A torpedo that arrives in the turn after this one: nothing goes now and 4 in the turn after, and so it comes when nothing is done. Fighters sent to it in this turn, or in the next, and it takes nothing.",
    run: () => {
      const s = small([FAR_OFF]), torpedo = comes(s, 2, 6, 3), costs = (q: State): readonly number[] => rules.losses(q).slice(0, 2).map((l) => l.n), first = end(s).state, second = end(first).state;
      const [now, next] = costs(s);
      expect([now, next! > 0]).toEqual([0, true]);
      expect([s.lights - first.lights, first.lights - second.lights]).toEqual([now, next]);
      const id = out(s, s, "fighters", at(s, -2, 5));
      expect(costs(press(s, `send:${id}:${torpedo}`))).toEqual([0, 0]);
      const later = end(s).state;
      expect(costs(later)[0]).toBe(next);
      expect(costs(press(later, `send:${id}:${torpedo}`))[0]).toBe(0);
    },
  },

  // ---- between the fights --------------------------------------------------------------------------------------------------
  "still-there": {
    says: "yes",
    shows: "The last Gunship breaks and a Flight is left: it leaves a turn later, and the fight is won. A Railgun far off leaves after turn eight. In a run such a win pays the steel and the three cards that one with nobody left pays.",
    run: () => {
      const s = end(small([["flight", 20, 15, 2, { held: 99 }], ["gunboat", 2, 6, 3, { held: 99 }]])).state, [t, o] = from(s, [s.foes[1]!.x, s.foes[1]!.y]);
      for (const side of [-1, 2]) out(s, s, "frigate", at(s, t + side, o));
      const first = end(s), second = end(first.state);
      expect([goneOf(first.events), first.state.over]).toEqual([[`${foe(s, 1)} destroyed`], null]);
      expect([goneOf(second.events), second.state.over]).toEqual([[`${foe(s)} left`], "won"]);
      const last = turns(small([["monitor", FAR, 15, 2, { held: 99 }]]), RULES.long - 1);
      expect([last.over, end(last).state.over, last.turn]).toEqual([null, "won", RULES.long]);
      const r = sail(run.start(3, "regular")), left = go({ ...r, fight: { ...first.state, lights: r.hull } as unknown as Run["fight"] }, "end"), none1 = wins(r);
      expect([left.steel, left.hull, left.here!.offer]).toEqual([none1.steel, none1.hull, none1.here!.offer]);
      expect(left.here!.offer!.length).toBe(FIGHT.offer.cards);
    },
  },
  "lose-cards": {
    says: "fact",
    shows: "At a Foundry one Gun is struck off for steel, and the next Foundry asks more; at Cover a Corvette is broken up and mends hull; at a mined gap a Torpedo goes for nothing. Each deck has one card less.",
    run: () => {
      const yard = { ...come("hard", (q) => run.stopAt(q).kind === "yard"), steel: 20 }, one = sail(go(yard, "strike:gun"));
      expect([one.deck.length, count(one.deck, "gun"), one.steel]).toEqual([yard.deck.length - 1, count(yard.deck, "gun") - 1, 20 - YARD.strike]);
      const asks = (struck: number): number => { let s: Run = { ...yard, struck } as Run; for (let i = 0; i < 40 && s.end === null; i++) { s = sail(s); if (s.place === "fight") s = wins(s); if (run.stopAt(s).kind === "yard") return (s.here as unknown as { readonly strike: number }).strike; } throw new Error("no other Foundry"); };
      expect([asks(0), asks(1)]).toEqual([YARD.strike, YARD.strike + YARD.more]);
      const cover = { ...come("hard", (q) => run.stopAt(q).kind === "quiet"), hull: 5 }, broken = sail(go(cover, "strip:corvette"));
      expect([count(broken.deck, "corvette"), broken.hull]).toEqual([count(cover.deck, "corvette") - 1, 5 + QUIET.strip.hull]);
      const gap = come("hard", (q) => run.stopAt(q).kind === "signal" && q.here!.signal === "mines"), sent = sail(go(gap, "pick:ahead", "strike:torpedo"));
      expect([count(sent.deck, "torpedo"), sent.steel, sent.hull]).toEqual([count(gap.deck, "torpedo") - 1, gap.steel, gap.hull]);
    },
  },
  "map-turn": {
    says: "yes",
    shows: "At a stop with two ways on: the one that was chosen before costs nothing, the other one two hull, and the stop after it is asked for anew. Nothing leads back.",
    run: () => {
      let s: Run = run.start(1, "regular");
      for (let seed = 1; ; seed++) { s = wins(sail(run.start(seed, "regular")), 20); if (courseOf(s).course.nexts.length > 1) break; }
      const { nexts } = courseOf(s).course, plain = go(s, "card:none");
      for (const l of nexts) {
        const there = sail(l === s.ordered ? plain : go(plain, `next:${l}`));
        expect([there.at, there.way.at(-1), there.hull]).toEqual([s.at + 1, l, s.hull - (l === s.ordered ? 0 : TURNED.hull)]);
      }
      expect(nexts).toContain(s.ordered);
      const after = [plain, ...nexts.filter((l) => l !== s.ordered).map((l) => go(plain, `next:${l}`))].flatMap((q) => keysAt(q).filter((k) => k.startsWith("after:")).map((k) => [q, k] as const));
      expect(after.length).toBeGreaterThan(0);
      for (const [q, key] of after) expect(courseOf(go(q, key)).then.hull, key).toBe(courseOf(q).then.hull);
    },
  },
};
