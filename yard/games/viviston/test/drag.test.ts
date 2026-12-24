// A hand and what it holds are one to whoever plays, and no word on the board is cut.

import { expect, test, vi } from "vitest";
import { called, effect, taken } from "../client/fight/drag.ts";
import { rules } from "../client/fight/rules.ts";
import { asNow, known, learnt, line, stays } from "../client/fight/teach.ts";
import { Seats } from "../client/fight/seats.ts";
import type { Ev, Fight, Hand, Move } from "../client/fight/seam.ts";
import { benched, moveOf } from "../client/fight/seam.ts";
import { PARTS } from "../content/cards.ts";
import { door as makeDoor } from "../fight/door.ts";
import { keys, step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { BOOK, type Board, K, board } from "./board.ts";

const door = makeDoor(BOOK);

const moves = (s: State): Move[] => keys(K, s).flatMap((k) => moveOf(k) ?? []);
const pull = (s: State, id: string, to: string | null): string | undefined => taken(s as unknown as Fight, moves(s), id).moves.find((m) => m.to === to)?.key;
const does = (s: State, key: string): string => { const f = s as unknown as Fight, it = rules.tries(f, key); return effect(moveOf(key) as Move, f, it, rules.ends(it.state), rules); };

test("a hand that holds a container, brought to a ship, throws it, as the container does", () => {
  const s = board({ hand: ["sling", "palm"], foes: ["picket"], crates: 1, on: { a0: "c0" } });
  expect(pull(s, "a0", "f1")).toMatch(/^throw:c0:f1/);
  expect(pull(s, "c0", "f1")).toBe(pull(s, "a0", "f1"));
  expect(does(s, pull(s, "a0", "f1") as string)).toMatch(/^Throw: 36 to \d+$/);
  // Its own place is where it lets go, and the only one.
  expect(taken(s as unknown as Fight, moves(s), "a0").moves.filter((m) => m.verb === "drop").map((m) => m.to)).toEqual([null]);
  expect(does(s, "drop:a0")).toBe("This hand lets go, and is done for this turn. Gone in 3 turns.");
  expect(step(K, s, "drop:a0").state.arms.find((a) => a.id === "a0")?.limp).toBe(true);
});

test("an empty hand does what it does itself", () => {
  const s = board({ hand: ["palm"], foes: ["picket"] }), it = taken(s as unknown as Fight, moves(s), "a0");
  expect(it.id).toBe("a0");
  expect(it.moves.every((m) => m.who === "a0")).toBe(true);
  expect(does(s, "grab:a0:f1")).toMatch(/^Holds: 3 of \d+$/);
});

test("a hand whose act is put off to the next turn says so when it is pulled at", () => {
  const s = step(K, board({ hand: ["dogLead", "palm"], foes: ["usualChannels"] }), "grab:a0:f1").state;
  expect(taken(s as unknown as Fight, moves(s), "a0").moves).toEqual([]);
  expect(rules.refuses(s as unknown as Fight, "a0", "a0")).toEqual({ text: "It does that next turn. Use another hand.", light: ["a1"] });
  expect(rules.refuses(s as unknown as Fight, "a1", "a1")).toBeNull();
});

test("a hand that is full says what to do instead, and what it says can be done", () => {
  const no = (hand: readonly string[]) => { const s = step(K, board({ hand, foes: ["picket"], crates: 2, wounds: { 2: 5 } }), "grab:a0:c1").state; return { s, it: rules.refuses(s as unknown as Fight, "a0", "w2") }; };
  // It took this one just now, and can do no more. Another hand is free: that one, and it can take hold of the wound.
  const two = no(["palm", "palm"]);
  expect(two.it).toEqual({ text: "The Palm has had its act this turn. Use another hand.", light: ["a1"] });
  expect(keys(K, two.s)).toContain("grab:a1:w2");
  // None is, and all that is left to do is to put the container somewhere else.
  const one = no(["palm"]);
  expect(one.it).toEqual({ text: "The Palm has had its act this turn.", light: [] });
  expect(keys(K, one.s).every((k) => /^(drop|put|end)/.test(k))).toBe(true);
  // One that is never let go of has not had its act, and is full all the same.
  const fast = board({ hand: ["coldHands", "palm"], foes: ["picket"], wounds: { 2: 5 }, on: { a0: "f1" }, turn: 2 });
  expect(keys(K, fast)).not.toContain("move:a0:w2");
  expect(rules.refuses(fast as unknown as Fight, "a0", "w2")).toEqual({ text: "The Chain Stopper holds Raider already. Use an empty hand.", light: ["a1"] });
});

const mid = (s: State): Fight => s as unknown as Fight;
/** One hand full, one ship more, a wound, a wreck that drifts, a container on her back, and a hand that holds something. */
const FULL: Board = { hand: ["palm:5", "palm:3"], foes: [{ kind: "picket", hull: 30, pull: 4 }, { kind: "bailiff", hull: 30, pull: 9 }], things: [{ kind: "wreck", n: 5 }, { kind: "crate", rib: 4 }], crates: 1, wounds: { 1: 8 }, turn: 2 };
test("a hand that goes over to something else says before it is let go what it leaves and what it takes", () => {
  const on = (what: string): State => board({ ...FULL, on: { a0: what, a1: "f2" } }), s = on("f1"), thing = (kind: string): string => s.things.find((x) => x.kind === kind && x.home === null)?.id ?? "";
  const from: Readonly<Record<string, string>> = { f1: "Frees the Raider.", w1: "Lets go of the wound.", a1: "Lets go of the other hand.", [thing("wreck")]: "Lets go of the wreck.", [thing("crate")]: "Lets go of the container." };
  const to: Readonly<Record<string, RegExp>> = { f1: /^(Catches|Holds)/, f2: /^Holds: 8 of 9\.$/, w1: /bleed|clos/i, c0: /container|bay|stops/i, a1: /hand/i, [thing("wreck")]: /wreck|ours|holds/i, [thing("crate")]: /container|rib|stops/i };
  let looked = 0;
  for (const [what, leaves] of Object.entries(from)) {
    const t = on(what), it = taken(mid(t), moves(t), "a0");
    for (const m of it.moves.filter((x) => x.verb === "move")) {
      const said = does(t, m.key);
      expect(said.startsWith(`${leaves} `), `${what} to ${m.to}: ${said}`).toBe(true);
      // The second half is what an empty hand would be told there.
      expect(said.slice(leaves.length + 1), `${what} to ${m.to}`).toMatch(to[m.to as string] ?? /^$/);
      looked++;
    }
  }
  expect(looked).toBeGreaterThan(20);
  expect(does(s, "move:a0:f2")).toBe("Frees the Raider. Holds: 8 of 9.");
  // One that is caught already is not caught again.
  const more = board({ ...FULL, on: { a0: "f1", a1: "w1" } });
  expect(does(more, "move:a1:f1")).toBe("Lets go of the wound. Holds: 8 of 4.");
  // Whoever holds this hand loses it, and that is said as well.
  expect(does(board({ ...FULL, on: { a0: "f1", a1: "a0" } }), "move:a0:w1")).toMatch(/^Frees the Raider\. The hand on it lets go too\. Closes 5 of 8\.$/);
  // Of two of a kind it says which one it takes.
  const pickets = board({ ...FULL, foes: [{ kind: "picket", hull: 30, pull: 9 }, { kind: "picket", hull: 30, pull: 4 }], on: { a0: "f1" } });
  expect(does(pickets, "move:a0:f2")).toBe("Lets go of the Raider. Catches this one.");
  // A ship it had not caught is not said to come free.
  const loose = board({ ...FULL, on: { a0: "f2" } });
  expect(does(loose, "move:a0:w1")).toMatch(/^Lets go of the Snatcher\. /);
  // Nor one that another hand still has.
  const two = board({ ...FULL, hand: ["palm:5", "palm:5"], on: { a0: "f1", a1: "f1" } });
  expect(does(two, "move:a0:f2")).toBe("Lets go of the Raider. Holds: 5 of 9.");
});

test("where a full hand can throw what it holds, it throws, and it goes over to all else", () => {
  const s = board({ ...FULL, on: { a0: "c0" } }), goals = (id: string): string[] => taken(mid(s), moves(s), id).moves.map((m) => `${m.verb}:${m.to}`);
  for (const id of ["a0", "c0"]) for (const ship of ["f1", "f2"]) expect(goals(id).filter((x) => x.endsWith(`:${ship}`)), id).toEqual([`throw:${ship}`]);
  expect(goals("a0")).toContain("move:w1");
  // The container itself is pulled to be put or thrown.
  expect(goals("c0").some((x) => x.startsWith("move:"))).toBe(false);
});

test("a wound, and a ship that is not caught, go nowhere themselves: pulled, it is the hand on them that goes over", () => {
  const s = board({ ...FULL, on: { a0: "w1", a1: "f2" } }), wound = taken(mid(s), moves(s), "w1"), ship = taken(mid(s), moves(s), "f2");
  expect([wound.id, wound.moves.find((m) => m.to === "f1")?.key]).toEqual(["a0", "move:a0:f1"]);
  expect(ship.moves.find((m) => m.to === "w1")?.key).toBe("move:a1:w1");
  // A ship brought to a ship is meant to be thrown, and is told why not.
  expect(ship.moves.some((m) => m.to === "f1")).toBe(false);
  expect(rules.refuses(mid(s), "f2", "f1")?.text).toBe("Catch it first. Then it can be thrown.");
});

test("what would be out of reach once the hand has let go is refused before, and says so", () => {
  const s = board({ hand: ["palm:4"], foes: [{ kind: "wrecker", acts: [], pull: 4 }, { kind: "tagalong", acts: [] }], on: { a0: "f1" }, turn: 3 });
  expect(moves(s).some((m) => m.key === "move:a0:f2")).toBe(false);
  expect(rules.refuses(mid(s), "a0", "f2")).toEqual({ text: "Once this hand lets go of the Scavenger, that one is out of reach.", light: ["f1"] });
});

test("a hand that springs up in a turn comes at the end, and no other moves; without room they draw together", () => {
  const seats = new Seats(), five = ["a0", "a1", "a2", "a3", "a4"], where = (ids: readonly string[], room: number, turn = 1): number[] => { const it = seats.lay(ids, turn, (seat) => seat < room); return ids.map((id) => it.seat(id) - (it.among - 1) / 2); };
  const before = where(five, 6);
  expect(where([...five, "a5"], 6)).toEqual([...before, 3]);
  expect(where(["a0", "a2", "a3", "a4", "a5"], 6)).toEqual([-2, 0, 1, 2, 3]);
  expect(where([...five, "a5", "a6"], 6)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
  expect(where(["a0", "a4"], 6, 2)).toEqual([-0.5, 0.5]);
  // A gap is taken before anybody moves (a player reached for a hand that had moved aside, 2026-12-22).
  const four = where(five, 5, 3);
  expect(where(["a0", "a2", "a3", "a4", "a5"], 5, 3)).toEqual([four[0], ...four.slice(2), four[1]]);
  // Where the button would lie over its name at the end it takes a gap; without one it hangs there all the same, and nobody moves.
  const last = (ids: readonly string[], turn: number): number[] => { const it = seats.lay(ids, turn, (seat) => seat < 6, (seat) => seat < 5); return ids.map((id) => it.seat(id)); };
  expect(last(five, 4)).toEqual([0, 1, 2, 3, 4]);
  expect(last(["a0", "a2", "a3", "a4", "a5"], 4)).toEqual([0, 2, 3, 4, 1]);
  expect(last(five, 5)).toEqual([0, 1, 2, 3, 4]);
  expect(last([...five, "a5"], 5)).toEqual([0, 1, 2, 3, 4, 5]);
});

test("with Norm aboard nothing promises that Absolute is shoved, and what is done to a shutter says it", () => {
  const at = (people: readonly string[], on: string): State => board({ hand: ["sling", "palm", "palm+metal"], foes: ["everythingInItsPlace", "station"], crates: 1, on: { a0: "c0", a1: on }, city: 9, turn: 2, people });
  for (const key of ["throw:c0:f1", "strike:a2:f1"]) expect(does(at(["norm"], "f1"), key), key).toBe(does(at([], "f1"), key));
  for (const key of ["throw:c0:f2", "strike:a2:f2"]) expect(does(at(["norm"], "f2"), key), key).not.toBe(does(at([], "f2"), key));
  const ends = (people: readonly string[]): readonly number[] => rules.ends(at(people, "f1") as unknown as Fight).state.foes.map((f) => f.hull);
  expect(ends(["norm"])).toEqual(ends([]));
});

test("a ship that calls somebody says so on its sign, in the turn before", () => {
  const signs: (string | null)[] = [];
  let s = board({ hand: ["palm"], foes: ["usualChannels"] });
  for (let turn = 0; turn < 3; turn++) { signs.push(rules.notice(s as unknown as Fight, (s as unknown as Fight).foes[0]!, rules.ends(s as unknown as Fight))); s = step(K, s, "end").state; if (s.foes.some((f) => f.kind === "clerk")) break; }
  expect(s.foes.map((f) => f.kind)).toContain("clerk");
  expect(signs.at(-1)).not.toBeNull();
});

test("a ship brought before the rib it fires at itself says so when its own shot passes it, and only then", () => {
  // The Dog Lead puts a ship before a rib that is not caught: that one goes on firing.
  const on = (hand: string, foe: object): State => board({ hand: [hand], foes: [{ kind: "picket", acts: [{ t: "shot", n: 6, rib: 2 }], ...foe }], on: { a0: "f1" }, turn: 3 });
  const led = on("dogLead", {}), key = keys(K, led).find((k) => k.startsWith("put:f1:2")) as string;
  expect(does(led, key)).toBe("Stands here. Its own blow passes it.");
  const to = step(K, led, key).state;
  expect(rules.ends(to as unknown as Fight).events.some((e) => e.t === "wound" && e.by === "f1" && e.rib === 2)).toBe(true);
  expect(rules.tell(to as unknown as Fight, "f1")?.now).toContain("Its own blow passes it.");
  // Before another rib, or caught and silent, there is nothing to say.
  expect(does(led, key.replace(":2", ":3"))).toBe("Stands here");
  expect(does(on("palm:9", { caught: true }), "put:f1:2")).toBe("Stands here");
});

test("a ship that is caught, by whatever means, is no longer said to want its ring filled", () => {
  const on = (more: object): Fight => board({ hand: ["palm:2", "palm"], foes: [{ kind: "boom", acts: [], ...more }], on: { a0: "f1" }, turn: 3 }) as unknown as Fight;
  for (const what of ["caught", "slips"]) learnt(what);
  expect(line(on({}), rules, null)?.text).toBe("Fill the ring to catch it.");
  expect(rules.caught(on({ caught: true }), on({ caught: true }).foes[0]!)).toBe(true);
  expect(line(on({ caught: true }), rules, null)?.text).not.toBe("Fill the ring to catch it.");
  // One ring has been filled: it is not said of the next ship either.
  expect(known("half")).toBe(true);
  expect(line(on({}), rules, null)).toBe(null);
});

/** Its first ship was caught when the last turn ended, too. */
const tamed = (b: Board): State => { const s = board(b); return { ...s, foes: s.foes.map((x, i) => (i === 0 ? { ...x, tame: true } : x)) }; };
test("a turn that begins with a caught ship or with full hands says what they are good for, each once", () => {
  for (const what of ["caught", "slips", "half", "box", "scrape"]) learnt(what);
  const s = tamed({ hand: ["palm:5", "palm:5", "palm:5"], foes: [{ kind: "picket", caught: true }, { kind: "picket" }], on: { a0: "f1", a1: "f2", a2: "f2" }, turn: 2 }), f = s as unknown as Fight;
  expect(keys(K, s)).toContain("throw:f1:f2");
  expect(line(f, rules, null)).toEqual({ what: "fling", at: "f1", text: "Caught, it can be thrown at another ship." });
  // One that nothing can be thrown at with is not said to fly.
  const alone = tamed({ hand: ["palm:5"], foes: [{ kind: "picket", caught: true }], on: { a0: "f1" }, turn: 2 }) as unknown as Fight;
  expect(line(alone, rules, null)?.what).not.toBe("fling");
  learnt("fling");
  expect(line(f, rules, null)).toEqual({ what: "full", at: "end", text: "Every hand is holding. They work again as the turn ends, and each is 1 weaker after. To hold something else, pull a hand to it." });
  // And one can.
  expect(keys(K, s)).toContain("move:a1:f1");
  // They do what it says: both ships lose hull, and each hand that still holds has 1 less.
  const after = step(K, s, "end"), lost = (after.events as readonly Ev[]).filter((e) => e.t === "hurt").map((e) => e.id);
  expect(new Set(lost)).toEqual(new Set(["f1", "f2"]));
  expect(after.state.arms.filter((a) => a.id === "a1" || a.id === "a2").map((a) => a.grip)).toEqual([4, 4]);
  learnt("full");
  expect(line(f, rules, null)).toBe(null);
  // That line has said it: it is not said again.
  expect(known("holds")).toBe(true);
});

test("that a full hand can go over to something else is said once, when no empty one is left to act", async () => {
  vi.resetModules();
  const { line, learnt, known } = await import("../client/fight/teach.ts");
  for (const what of ["caught", "slips", "half", "box", "scrape", "fling", "wound", "cover", "front", "idle"]) learnt(what);
  const s = board({ hand: ["palm:3", "palm:5", "palm:5"], foes: [{ kind: "picket", hull: 90, pull: 20, acts: [] }], crates: 2, on: { a0: "f1", a1: "f1" }, turn: 2 }), said = (x: State) => line(mid(x), rules, null);
  // One is empty: that one is for it.
  expect(said(s)).toBe(null);
  const full = step(K, s, "grab:a2:f1").state;
  expect(said(full)).toEqual({ what: "holds", at: "a1", text: "This hand can still let go and hold something else: pull it there." });
  expect(keys(K, full)).toContain("move:a1:c1");
  // Not in the first turn, and not of a hand that has nothing to go to.
  expect(said({ ...full, turn: 1 })).toBe(null);
  expect(said({ ...full, things: [] })).toBe(null);
  learnt("holds");
  expect(said(full)).toBe(null);
  expect(known("full")).toBe(false);
});

// A wreck stayed in the hand, and the blow went in beside it (asked for so, 2026-12-24).
test("a wreck in a hand is said to take what comes to an open bay, by a line once and by itself whenever it is pointed at", async () => {
  vi.resetModules();
  const { line, learnt } = await import("../client/fight/teach.ts");
  for (const what of ["fling", "full", "half", "slips", "caught", "wound", "cover", "drifts"]) learnt(what);
  const taken = (n: number, more: object = {}) => step(K, board({ hand: ["palm", "palm"], crates: 3, foes: [{ kind: "picket", acts: [{ t: "shot", n, rib: 1 }] }], things: [{ kind: "wreck", of: "picket", n: 12 }], turn: 1, ...more }), "grab:a0:k2").state as unknown as Fight;
  const f = taken(23), k = f.arms[0]!.on!, set = step(K, f as never, `put:${k}:1`).state as unknown as Fight;
  expect(line(f, rules, null)).toEqual({ what: "wreck covers", at: "w1", text: "This blow is 23. The wreck you hold takes 12 of it in front of its bay." });
  expect(rules.tell(f, k)!.now).toContain("In front of the bay that is hit it takes 12 of the 23.");
  expect(rules.tell(taken(9), k)!.now).toContain("it takes all of the 9.");
  expect(rules.tell(f, k)!.now).not.toContain("A hand can take it.");
  // Where nothing comes, it can stand there all the same; and set down it is not said again.
  expect(rules.tell(taken(9, { foes: [{ kind: "picket", acts: [] }] }), k)!.now).toContain("It can stand in front of a bay.");
  expect(line(set, rules, null)?.what).not.toBe("wreck covers");
  expect(line(f, rules, null)?.what).not.toBe("wreck covers");
});

test("where a shot comes to an open rib, a container is said to stop it, once", () => {
  for (const what of ["fling", "full", "half", "slips", "caught", "wound"]) learnt(what);
  const at = (blood: number, n = 9, more: object = {}): Fight => board({ hand: ["palm", "palm"], crates: 3, foes: [{ kind: "picket", acts: [{ t: "shot", n, rib: 1 }] }], blood, turn: 1, ...more }) as unknown as Fight;
  const said = { what: "cover", at: "w1", text: "This blow is 9. A container held in front of its bay takes 7 of it." };
  expect(line(at(70), rules, null)).toEqual(said);
  expect(line(at(70, 5), rules, null)?.text).toContain("takes all of it.");
  // Not with no hand for it, no container, or something there already.
  expect(line(at(70, 9, { crates: 0 }), rules, null)?.what).not.toBe("cover");
  expect(line(at(70, 9, { on: { a0: "f1", a1: "f1" } }), rules, null)?.what).not.toBe("cover");
  learnt("cover");
  // Never again, however little blood is left (asked for so, 2026-12-23).
  for (const blood of [70, 50, 20]) expect(line(at(blood), rules, null)).toBe(null);
  // It is as it says: with the container there, 2 of the 9 get through.
  const s = at(50) as unknown as State, taken = ((x: State): State => (x.things.find((q) => q.id === "c1")?.rib === 1 ? x : step(K, x, "put:c1:1").state))(step(K, s, "grab:a0:c1").state);
  expect(rules.ends(taken as unknown as Fight).events.filter((e) => e.t === "wound").map((e) => [e.rib, e.n])).toEqual([[1, 2]]);
});

test("whoever has a container before a shot already is not told that one stops it", async () => {
  vi.resetModules(); const { known: heard, line: says } = await import("../client/fight/teach.ts");
  const s = board({ hand: ["palm", "palm"], crates: 3, foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 1 }] }], turn: 1 }), up = step(K, s, "grab:a0:c1").state;
  says((up.things.find((q) => q.id === "c1")?.rib === 1 ? up : step(K, up, "put:c1:1").state) as unknown as Fight, rules, null); expect(heard("cover")).toBe(true);
});

test("a note that stands there has been seen, also by one who goes away in the middle of it: it comes in no later run (asked for so, 2026-12-23)", async () => {
  const kept = new Map<string, string>(); vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
  try {
    vi.resetModules(); const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], wounds: { 2: 13 }, turn: 3 }) as unknown as Fight, first = await import("../client/fight/teach.ts");
    expect(first.line(s, rules, null)?.what).toBe("wound"); first.saw("wound");
    // While it stands it stands on.
    expect(first.line(s, rules, null)?.what).toBe("wound");
    vi.resetModules(); const { line: next } = await import("../client/fight/teach.ts"); expect(next(s, rules, null)?.what).not.toBe("wound");
  } finally { vi.unstubAllGlobals(); }
});

test("after the first act of a run no note comes but of how a great ship is broken that is met there for the first time (asked for so, 2026-12-23)", async () => {
  vi.resetModules(); const { line: says } = await import("../client/fight/teach.ts"), at = (s: State, act: number) => says(s as unknown as Fight, rules, null, new Map(), false, act)?.what ?? null;
  const wounded = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 1 }] }], crates: 3, wounds: { 2: 13 }, turn: 3 }), last = board({ hand: ["palm"], foes: ["everythingInItsPlace", "station"], city: 9, lights: 9, turn: 1 });
  expect([1, 2, 3].map((act) => at(wounded, act))).toEqual(["wound", null, null]); expect(at(last, 3)).toBe("ship");
});

test("that a dark city makes their blows larger is said once, by a ship that strikes, and it is what the rules do", async () => {
  vi.resetModules();
  const { line, learnt } = await import("../client/fight/teach.ts");
  learnt("cover");
  const at = (lights: number, more: object = {}): State => board({ hand: ["palm"], foes: ["picket"], lights, turn: 2, ...more }), said = (s: State) => line(s as unknown as Fight, rules, null), blow = (s: State): number => (step(K, s, "end").state.foes[0]?.acts[0]?.n ?? 0);
  expect(said(at(31))).toBe(null);
  expect(said(at(30))).toEqual({ what: "harder", at: "f1", text: "The darker the city, the harder they strike: each ship's first blow of a turn is 1 larger now." });
  expect(said(at(18))?.text).toContain("2 larger");
  expect([blow(at(30)) - blow(at(31)), blow(at(18)) - blow(at(31))]).toEqual([1, 2]);
  // It had said "every blow": of a ship that strikes twice only the first is larger, and of one whose number is how many they are, none (asked for so, 2026-12-24).
  const twice = (lights: number): (number | undefined)[] => board({ hand: ["palm"], foes: ["greaser"], lights, turn: 2 }).foes[0]!.acts.map((a) => a.n), [first, second] = twice(40);
  expect(twice(20)).toEqual([first! + 2, second]);
  expect(said(at(20, { foes: ["muster"] }))).toBe(null);
  learnt("harder");
  expect(said(at(30))).toBe(null);
});

test("what her containers are for is said once, when the first is gone, and not in the last fight, where they have lit their lights", async () => {
  vi.resetModules();
  const { line, learnt } = await import("../client/fight/teach.ts");
  const at = (more: object = {}): Fight => ({ ...board({ hand: ["palm"], foes: [{ kind: "picket", acts: [] }], crates: 3, turn: 2 }), ...more }) as unknown as Fight, said = (f: Fight, fewer: boolean) => line(f, rules, null, new Map(), fewer);
  expect(said(at(), false)).toBe(null);
  const it = said(at(), true);
  expect([it?.what, it?.text]).toEqual(["cargo", "Throw them, pay with them: each container left at the end is one more light for the city."]);
  expect(at().things.find((x) => x.id === it?.at)?.kind).toBe("crate");
  // With none left it stands by the end of the turn.
  expect(said(at({ things: [] }), true)?.at).toBe("end");
  expect(said(at({ city: 12 }), true)).toBe(null);
  learnt("cargo");
  expect(said(at(), true)).toBe(null);
});

test("a part whose gift is for a hand says first where it goes, and over a ship that only its grip counts there", () => {
  const all = Object.values(PARTS).filter((p) => p.gives === "hand");
  expect(all.map((p) => p.id).sort()).toEqual(["goodBoots", "growingPains", "hatStand", "mother", "somebodysAnchor"]);
  for (const p of all) expect(p.text, p.id).toMatch(p.id === "growingPains" ? /^Put it on any other hand: / : /^Put it on a hand that holds(?: something)?: /);
  const over = (card: string, to = "f1"): string => does(board({ hand: [card, "palm"], foes: [{ kind: "picket", pull: 20 }], wounds: { 2: 9 }, on: { a1: "f1" }, turn: 2 }), `grab:a0:${to}`);
  expect(over("goodBoots")).toBe(`Holds: ${PARTS["palm"]!.grip + PARTS["goodBoots"]!.grip} of 20. Only its grip counts here. Squeeze Engine is for another hand`);
  expect(over("goodBoots", "w2")).toBe(`Closes ${PARTS["goodBoots"]!.grip} of 9. Only its grip counts here. Squeeze Engine is for another hand`);
  expect(over("goodBoots", "a1")).toBe("Hold this hand");
  // Brought to an empty hand it is told what is missing, and is not sent to a ship; the hands at work light up.
  const s = board({ hand: ["goodBoots", "palm", "palm"], foes: ["picket"], on: { a1: "f1" }, turn: 2 });
  expect(keys(K, s)).not.toContain("grab:a0:a2");
  expect(rules.refuses(s as unknown as Fight, "a0", "a2")).toEqual({ text: "That hand is empty. Let it hold something first, then put this one on it.", light: ["a1"] });
  // What has grown so that it gives something on a ship too is not said to be of no use there.
  for (const card of ["palm:4", "growingPains+metal", "mother+own"]) expect(over(card), card).toMatch(/^Holds: \d+ of 20$/);
});

test("an open wound is said to bleed on until a hand holds it, once", async () => {
  // Nothing has been said yet.
  vi.resetModules();
  const { learnt: past, line: says } = await import("../client/fight/teach.ts");
  const at = (blood: number, wounds: Readonly<Record<number, number>>, more: object = {}): State => board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], wounds, blood, turn: 3, ...more }), said = (s: State) => says(s as unknown as Fight, rules, null);
  // Of two it is the worse one.
  expect(said(at(70, { 0: 4, 2: 13 }))).toEqual({ what: "wound", at: "w2", text: "Bleeds 13 a turn, less the grip of a hand on it." });
  // The number in the note is the one in the wound: of one that is struck this turn, which will be larger, it is not said yet.
  const struck = { foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 2 }] }], crates: 0 };
  expect(said(at(70, { 2: 13 }, struck))).toBe(null);
  expect(said(at(70, { 0: 4, 2: 13 }, struck))).toEqual({ what: "wound", at: "w0", text: "Bleeds 4 a turn, less the grip of a hand on it." });
  past("wound");
  // Never again, however little blood is left (asked for so, 2026-12-23).
  for (const blood of [70, 50, 30]) expect(said(at(blood, { 2: 13 }))?.what).not.toBe("wound");
  // It is as it says.
  const held = step(K, at(30, { 2: 13 }), "grab:a0:w2").state, next = step(K, held, "end").state;
  expect([next.blood, next.wounds[2]?.n]).toEqual([20, 10]);
});

test("a container taken from her back stands where a shot comes, and before its own rib when one comes there or nowhere", () => {
  const at = (ribs: readonly (readonly [number, number])[], more: object = {}): State => board({ hand: ["palm", "palm"], crates: 5, foes: ribs.map(([rib, n]) => ({ kind: "picket", acts: [{ t: "shot", n, rib }] })), turn: 2, ...more });
  const goes = (s: State, home: number): number | null | undefined => { const id = s.things.find((q) => q.home === home)?.id as string; return step(K, s, `grab:a0:${id}`).state.things.find((q) => q.id === id)?.rib; };
  expect(goes(at([[1, 9], [3, 13]]), 2)).toBe(3);
  expect(goes(at([[1, 9], [3, 13]]), 1)).toBe(1);
  // The page says so, and the shot is stopped with no second act.
  const s = at([[4, 7]]), id = s.things.find((q) => q.home === 0)?.id as string;
  expect(rules.ends(step(K, s, `grab:a0:${id}`).state as unknown as Fight).events.filter((e) => e.t === "wound")).toEqual([]);
  // A caught ship fires at nothing, and what is not known is not told.
  expect(goes(at([[3, 13]], { foes: [{ kind: "picket", caught: true, acts: [{ t: "shot", n: 13, rib: 3 }] }] }), 1)).toBe(1);
  expect(goes(at([], { foes: [{ kind: "seenAndNotHeard", acts: [{ t: "shot", n: 9, rib: null, always: true }] }] }), 1)).toBe(1);
});

test("a hand pulled off a ship comes alone, and it is the hand that is spoken of", () => {
  const s = board({ hand: ["palm:3", "palm:3"], foes: [{ kind: "picket" }, { kind: "picket" }], on: { a0: "f1" }, turn: 2 }), f = s as unknown as Fight;
  expect(taken(f, moves(s), "a0")).toMatchObject({ id: "a0", hand: "a0", load: "f1" });
  // Pulled at itself, the ship goes to the hand that takes it over. A caught one stays as well when it is the hand that is pulled, and comes along when it is pulled itself (2026-12-24: "I pulled at a hand, and I had the ship").
  expect(taken(f, moves(s), "f1").id).toBe("f1");
  const caught = tamed({ hand: ["palm:9", "palm:3"], foes: [{ kind: "picket", caught: true }, { kind: "picket" }], on: { a0: "f1" }, turn: 2 });
  const verbs = (id: string): ReadonlySet<string> => new Set(taken(caught as unknown as Fight, moves(caught), id).moves.map((m) => m.verb));
  expect(taken(caught as unknown as Fight, moves(caught), "a0")).toMatchObject({ id: "a0", hand: "a0", load: "f1" }); expect([...verbs("a0")].sort()).toEqual(["drop", "pass", "throw"]);
  expect(taken(caught as unknown as Fight, moves(caught), "f1").id).toBe("f1"); for (const verb of ["throw", "put"]) expect(verbs("f1")).toContain(verb);
});

test("a lesson stands by the thing it was said of, for its time, and no longer", () => {
  const ours = { what: "bleeds", at: "t1", text: "It bleeds until it is closed." }, ring = { what: "half", at: "f1", text: "Fill the ring to catch it." };
  expect(stays({ ...ours, turn: 3 }, ours, 3)).toBe(true);
  expect(stays({ ...ours, turn: 3 }, ours, 4)).toBe(false);
  expect(stays({ ...ours, turn: 3 }, { ...ours, at: "t2" }, 3)).toBe(false);
  expect(stays({ ...ring, turn: 3 }, { ...ring, at: "f2" }, 3)).toBe(false);
  expect(stays({ ...ring, turn: 3 }, ring, 4)).toBe(true);
  expect(stays({ ...ring, turn: 3 }, ring, 5)).toBe(false);
  // Nobody has seen it yet: there was no room for it.
  expect(stays({ ...ours, turn: null }, ours, 6)).toBe(true);
  // Its numbers are those of this moment, not those it was first said with.
  const rib = { what: "cover", at: "w1", text: "This blow is 19.", turn: 3 };
  expect(asNow(rib, { what: "cover", at: "w1", text: "This blow is 13." })).toEqual({ ...rib, text: "This blow is 13." });
  expect(asNow(rib, { what: "cover", at: "w2", text: "This blow is 7." })).toBe(rib);
});

test("a Duellist that has had its one hand this turn says so, to a hand and to what is thrown", () => {
  const s = board({ hand: ["palm", "palm", "palm:9"], foes: [{ kind: "duellist" }, { kind: "boom", caught: true }], on: { a2: "f2" }, turn: 3 }), f = (x: object): Fight => x as unknown as Fight;
  expect(rules.refuses(f(s), "a1", "f1")).toBe(null);
  const met = f(step(K, s, "grab:a0:f1").state);
  for (const who of ["a1", "f2"]) expect(rules.refuses(met, who, "f1")?.text).toBe("One hand a turn, whether it holds, throws or hits. It has had its one.");
});

test("once a hand has done something and another nothing, the end of the turn says what becomes of that one, and only once", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "boom", acts: [] }], turn: 3 }), f = (x: object): Fight => x as unknown as Fight;
  for (const what of ["half", "caught", "slips"]) learnt(what);
  expect(line(f(s), rules, null)).toBe(null);
  const one = step(K, s, "grab:a0:f1").state;
  expect(line(f(one), rules, null)).toEqual({ what: "idle", at: "end", text: "An empty hand is gone when the turn ends. Another comes." });
  expect((step(K, one, "end").events as readonly Ev[]).some((e) => e.t === "spent" && e.arm === "a1")).toBe(true);
  expect(line(f(step(K, one, "grab:a1:f1").state), rules, null)).toBe(null);
  learnt("idle");
  expect(line(f(one), rules, null)).toBe(null);
});

test("what one hand holds is taken over both ways: brought to the hand that takes, and that hand brought to it", () => {
  const s = board({ hand: ["handMeDown", "palm:4"], foes: [{ kind: "boom", acts: [] }], on: { a1: "f1" }, turn: 3 });
  const over = keys(K, s).find((k) => k.startsWith("pass:a0:f1:a1")) as string;
  expect(over).toBeDefined();
  expect(pull(s, "a1", "a0")).toBe(over);
  // It can hold that hand as well: the two lie side by side.
  expect(taken(s as unknown as Fight, moves(s), "a0").moves.filter((m) => m.to === "a1").map((m) => m.key).sort()).toEqual(["grab:a0:a1", over]);
  expect(does(s, over)).toBe("Takes it over. Both are done for this turn.");
  expect(step(K, s, over).state.arms.every((a) => a.acted || a.limp)).toBe(true);
  expect(step(K, s, over).state.arms.find((a) => a.id === "a0")?.on).toBe("f1");
  // On the ship itself it takes hold beside the other.
  expect(pull(s, "a0", "f1")).toBe("grab:a0:f1");
});

test("where a hand can take over what another holds, and take hold of that hand too, each has its own name", () => {
  const f = board({ hand: ["palm", "palm"], foes: ["boom"], on: { a1: "f1" } }) as unknown as Fight, it = (verb: Move["verb"]): string => called({ key: "", verb, who: "a0", to: "a1" }, f, rules);
  expect([it("pass"), it("grab")]).toEqual(["Take it over", "Hold this hand"]);
});

test("what a hand takes hold of is named before it is let go: a hand, a ship, a container", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket" }], crates: 1, turn: 3 }), f = s as unknown as Fight;
  const says = (key: string): string => effect(moveOf(key) as Move, f, rules.tries(f, key), null, rules);
  for (const [to, words] of [["f1", /^(Holds|Catches)/], ["c0", /^Holds the container before this bay$/], ["a1", /^Hold this hand$/]] as const) { const key = `grab:a0:${to}`; if (keys(K, s).includes(key)) expect(says(key)).toMatch(words); else expect(to).toBe("a1"); }
});

test("a hand on a ship whose shots grow with every hand says how large it makes them, before it is let go of", () => {
  const s = (hands: number): State => board({ hand: ["palm", "palm", "palm", "palm:9", "palm:9"], foes: ["seenAndNotHeard", "picket"], on: Object.fromEntries(Array.from({ length: hands }, (_, i) => [`a${i}`, "f1"])), turn: 1 });
  const most = (at: State): number => Math.max(...at.foes[0]!.acts.map((a) => (a.t === "shot" ? (a.n ?? 0) : 0)));
  for (const [hands, words] of [[1, "Holds: "], [3, "Catches it. "]] as const) { const at = s(hands), by = `a${hands}`, said = does(at, `grab:${by}:f1`); expect(said).toContain(words); expect(said).toContain(`. Its blows grow to ${most(step(K, at, `grab:${by}:f1`).state)}.`); }
  // Of any other ship nothing is said.
  expect(does(s(1), "grab:a1:f2")).not.toContain("blows grow");
});

test("what is hers is counted as it is paid: a wreck in The Shy One twice", () => {
  const s = board({ hand: ["palm", "palm:9"], foes: [{ kind: "picket", hull: 3 }], things: [{ kind: "wreck", of: "boom", in: "a0" }], on: { a1: "f1" }, crates: 2, places: ["shyOne", "plain", "plain", "plain", "plain"], turn: 3 });
  const end = rules.ends(s as unknown as Fight).state, paid = door.result(end as unknown as State), keeps = rules.keeps(end);
  expect(end.over).toBe("won");
  const counted = keeps.reduce((n, id) => n + rules.pays(end, id), 0);
  expect(counted).toBe(paid.containers + paid.wrecks.length);
  expect(paid.wrecks.filter((w) => w.foe === "boom")).toHaveLength(2);
});

test("a hand that took something this turn and is brought to a ship says that it can throw it next turn, and it can", () => {
  // A player let the turn end and thought the throw was laid on (2026-12-22).
  const s = step(K, board({ hand: ["hug:9", "palm"], foes: ["picket"], crates: 2, turn: 3 }), "grab:a0:c1").state, f = s as unknown as Fight;
  expect(keys(K, s).some((k) => k.startsWith("throw:c1:"))).toBe(false);
  expect(rules.refuses(f, "a0", "f1")?.text).toBe("It can throw this next turn.");
  const next = step(K, s, "end").state;
  expect(keys(K, next).some((k) => k.startsWith("throw:c1:f1"))).toBe(true);
});

test("what a throw costs is said before the hand lets go, and no ship that breaks tonight is to be held on for", () => {
  // Players five (2026-12-22): a wreck was gone from "Hers now" without a word; and advice was given for a ship that broke in the same turn.
  const s = board({ hand: ["palm", "palm:9"], foes: [{ kind: "picket", hull: 36 }], things: [{ kind: "wreck", of: "limpet", in: "a0" }], turn: 3 }), f = s as unknown as Fight, id = s.things[0]!.id, key = `throw:${id}:f1`;
  expect(keys(K, s)).toContain(key);
  expect(effect(moveOf(key) as Move, f, rules.tries(f, key), rules.ends(f), rules)).toMatch(/^Throw: 36 to \d+\. It won't come home\.$/);
  const held = (hull: number): string | undefined => { const b = board({ hand: ["palm:9", "palm"], foes: [{ kind: "picket", hull, pull: 5 }, "tagalong"], turn: 2 }), c = step(K, b, "grab:a0:f1").state as unknown as Fight; return rules.refuses(c, "f1", "f2")?.text; };
  expect(held(36)).toBe("Caught this turn. Hold on, and throw it next turn.");
  expect(held(4)).toBe("Caught this turn, and it breaks as the turn ends.");
});

test("a hand that grabs a bare rib says what comes of it there", () => {
  // A player (2026-12-22): Thick Skin over a rib said "Holds it".
  for (const [card, words] of [["thickSkin", /^Grows a plate of \d+ here$/], ["nip", /^Opens a wound of 5 here$/], ["cork", /^Opens a wound of 1 here$/]] as const) {
    const s = board({ hand: [card, "palm"], foes: ["picket"], turn: 2 }) as unknown as Fight, it = rules.tries(s, "grab:a0:r1");
    expect(effect(moveOf("grab:a0:r1") as Move, s, it, rules.ends(it.state), rules)).toMatch(words);
  }
});

test("what cannot stand before a rib is told why, and never that it stands there already", () => {
  // A player (2026-12-22): the Fourth Warden's rib answered "It stands here already.", and two shots came in.
  const s = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [{ t: "shot", rib: 2, n: 9 }] }], crates: 1, on: { a0: "c0" }, people: ["warden"], turn: 2 }) as unknown as Fight;
  expect(rules.refuses(s, "c0", "r2")?.text).toBe("Fourth Gate lets nothing stand here.");
  expect(rules.refuses(s, "c0", "xf1.0")?.text).toBe("Fourth Gate lets nothing stand here.");
  const there = step(K, s as unknown as State, "put:c0:1").state as unknown as Fight;
  expect(rules.refuses(there, "c0", "r1")?.text).toBe("It stands here already.");
});

test("A Chain Stopper says that it can't throw, on the card and to whoever tries", () => {
  // A player (2026-12-22): "The Chain Stopper holds a container already. Use an empty hand.", after two turns planned on that throw.
  const s = board({ hand: ["coldHands"], foes: ["picket"], crates: 1, on: { a0: "c0" }, turn: 3 }) as unknown as Fight;
  for (const who of ["a0", "c0"]) expect(rules.refuses(s, who, "f1")?.text, who).toBe("The Chain Stopper can't throw what it holds.");
  expect(PARTS["coldHands"]?.text).toContain("Can't throw.");
});

test("a hand on a ship brought to a wound is told of the hand, and which one can go there", () => {
  // A player (2026-12-22) was told how to catch the ship. A hand that has had its act this turn: any other goes there itself.
  const at = (hand: string[]) => step(K, board({ hand, foes: ["picket"], wounds: { 3: 9 }, turn: 2 }), "grab:a0:f1").state as unknown as Fight;
  expect(rules.refuses(at(["palm", "seam"]), "f1", "w3")).toEqual({ text: "That hand is busy with the ship. Use an empty one.", light: ["a1"] });
  expect(rules.refuses(at(["palm"]), "f1", "w3")?.text).toBe("That hand is busy with the ship, and no other is free.");
});

// It lay there as bright as the others, would not be taken up, and no word said why (2026-12-22).
test("a hand that was cut says that it is no use, and is not drawn as one that is ready", () => {
  const s = step(K, board({ hand: ["palm:7", "palm"], deck: ["palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm"], foes: ["cutter", "picket"], on: { a0: "f2" }, blood: 900 }), "end").state, f = s as unknown as Fight, cut = f.arms.find((a) => a.id === "a0") as Hand;
  expect(cut.out).toBe(1);
  expect([benched(cut), f.arms.filter((a) => a.id !== "a0").some(benched)]).toEqual([true, false]);
  for (const to of ["f1", "a0"]) expect(rules.refuses(f, "a0", to)?.text).toContain("is no use this turn.");
  expect(rules.tell(f, "a0")?.now).toContain("It is no use this turn.");
});

test("what the plate, the ring, the number or the rib already say of an order is not said again over it, and what they do not say is", () => {
  // Over a ship stood "Holds: 3 of 6", and under it "0→3 of 6 to catch" (2026-12-23).
  const shot = (rib: number) => [{ t: "shot" as const, n: 6, rib }];
  const s = board({ hand: ["palm:3", "palm:9", "palm:9"], foes: [{ kind: "picket", hull: 30, pull: 6, acts: shot(2) }, { kind: "bailiff", hull: 30, pull: 9 }], wounds: { 1: 5 }, crates: 5, on: { a2: "f1" }, turn: 2 }), box = s.things.find((q) => q.home === 2 && keys(K, s).includes(`grab:a0:${q.id}`))?.id;
  const load = board({ hand: ["sling", "palm"], foes: ["picket"], crates: 1, on: { a0: "c0" } }), loud = board({ hand: ["palm", "palm"], foes: ["seenAndNotHeard"], on: { a0: "f1" }, turn: 1 }), led = board({ hand: ["palm:9"], foes: [{ kind: "picket", hull: 30, pull: 6, acts: shot(2), caught: true }], on: { a0: "f1" }, turn: 2 });
  const both = (b: State, key: string): [string, string] => { const f = b as unknown as Fight, it = rules.tries(f, key), end = rules.ends(it.state), m = moveOf(key) as Move; expect(keys(K, b), key).toContain(key); return [effect(m, f, it, end, rules), effect(m, f, it, end, rules, { brief: true })]; };
  expect(both(s, "grab:a0:f2")).toEqual(["Holds: 3 of 9", ""]);
  expect(both(s, "grab:a1:f2")).toEqual(["Catches it", ""]);
  expect(both(s, "grab:a0:w1")).toEqual(["Closes 3 of 5", ""]);
  expect(both(s, "grab:a1:w1")).toEqual(["Holds it shut", ""]);
  expect(both(s, `grab:a0:${box}`)[1]).toBe("");
  expect(both(s, "move:a2:f2")).toEqual(["Frees the Raider. Catches this one.", "Frees the Raider."]);
  expect(both(load, "throw:c0:f1")).toEqual([expect.stringMatching(/^Throw: 36 to \d+$/), "Throw"]);
  expect(both(loud, "grab:a1:f1")).toEqual([expect.stringMatching(/^Holds: 6 of \d+\. Its blows grow to \d+\.$/), expect.stringMatching(/^Its blows grow to \d+\.$/)]);
  expect(both(led, "put:f1:2")).toEqual(["Stands here", ""]);
});

// Two tables of the page had their own words for what a hand holds, and called a missile a slug (2026-12-24).
test("a missile and a planter are called on the page what their cards say, taken hold of, let go of, or taken off you", () => {
  const flying = (kind: string): State => { let s = board({ hand: ["palm:9", "palm:9"], deck: ["palm:9", "palm:9", "palm:9", "palm:9"], foes: [kind], blood: 900 }); for (let i = 0; i < 6 && !s.things.some((x) => x.kind === "shell"); i++) s = step(K, s, "end").state; return s; };
  for (const [kind, word] of [["tagalong", "missile"], ["glasshouse", "planter"]] as const) {
    const s = flying(kind), it = s.things.find((x) => x.kind === "shell")!.id, a = s.arms.find((x) => x.on === null && !x.acted)!.id, held = step(K, s, `grab:${a}:${it}`).state;
    expect(does(s, `grab:${a}:${it}`), kind).toContain(`the ${word}`);
    const next = { ...held, arms: held.arms.map((x) => ({ ...x, acted: false })) }, wound = { ...next, wounds: next.wounds.map((w, i) => (i === 0 ? { ...w, n: 5, was: 5 } : w)) };
    expect(does(wound, `move:${a}:w0`), kind).toMatch(new RegExp(`^Lets go of the ${word}\\.`));
    const thief = board({ hand: ["palm"], foes: ["bailiff"] }), taken = { ...held, foes: [{ ...thief.foes[0]!, id: "f9", acts: [{ t: "seize", id: it }] }] };
    expect(rules.tell(taken as unknown as Fight, "f9")?.now, kind).toContain(`Takes your ${word}.`);
  }
});
