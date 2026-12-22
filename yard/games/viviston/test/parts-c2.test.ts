// The taken rares and the parts with one place of their own: what a player sees each of them do, and each of its two ways.

import { describe, expect, it } from "vitest";
import * as COMMON from "../content/parts/grown-common.ts";
import * as RARE from "../content/parts/taken-rare.ts";
import { can, copy, Fight, know, lay, start, step } from "../fight/engine.ts";
import { type Act, foe, type Part, rule, type State } from "../fight/types.ts";
import type { Json, Rank, Way } from "../rules/types.ts";

/** A foe that does each turn what the test says. */
const post = foe({ act: 0, hull: 100, pull: 99, wreck: 6, parts: [], n: {}, text: "", plan: (f) => JSON.parse(String(f.memo["shots"] ?? "[]")) as Act[] });
/** Somebody aboard who mends her a little each turn, and asks for a little of the first hand. */
const nurse = rule({ n: { x: 2 }, text: "", on: { after: (c, _a, n) => void c.heal(n.x) } });
const ALL = [...Object.values(COMMON), ...Object.values(RARE)] as readonly Part[];
const K = know({ parts: Object.fromEntries(ALL.map((p) => [p.id, p])), people: { nurse }, places: {}, foes: { post }, name: (id) => id });

type Shot = { readonly rib: number; readonly n: number; readonly t?: string; readonly in?: number };
type Post = { readonly hull?: number; readonly pull?: number; readonly shots?: readonly Shot[] };
type Laid = {
  hand: readonly string[]; foes: readonly Post[]; deck?: readonly string[]; crates?: number; things?: readonly { kind: "crate" | "wreck" | "shell"; n: number }[]; wounds?: Readonly<Record<number, number>>;
  blood?: number; rank?: Rank; act?: number; turn?: number; people?: readonly string[];
};
const cardsOf = (ids: readonly string[]) => ids.map((x, i) => { const [id = "", way] = x.split("+"); return { uid: `u${i}`, id, way: (way ?? null) as Way | null }; });
const laid = (o: Omit<Laid, "foes">, carry: Readonly<Record<string, Json>> = {}) => ({
  seed: 1, group: "", act: o.act ?? 1, rank: o.rank ?? "fight", foes: [], deck: cardsOf([...o.hand, ...(o.deck ?? [])]), people: (o.people ?? []).map((id) => ({ id, counts: {} })), places: ["plain", "plain", "plain", "plain", "plain"],
  blood: o.blood ?? 70, max: 70, containers: o.crates ?? 0, lights: 40, city: 0, hits: 1, begins: [], carry,
});
/** Hands are a0, a1, ... as they are named here ("palm+own"), then the deck; foes f1, f2, ...; containers c0, c1, ... on her back. */
function board(o: Laid): State {
  const f = new Fight(K, lay(laid(o)));
  f.s.turn = o.turn ?? 1;
  for (const p of o.foes) {
    const g = f.enter("post") as State["foes"][number];
    const acts = (p.shots ?? []).map((x) => ({ t: "shot", ...x }));
    Object.assign(g, { hull: p.hull ?? 100, max: p.hull ?? 100, pull: p.pull ?? 99, acts, memo: { shots: JSON.stringify(acts) } });
  }
  for (const [i] of o.hand.entries()) f.fetch(f.s.deck.find((c) => c.id === `a${i}`) as State["deck"][number]);
  for (const x of o.things ?? []) {
    const y = x.kind === "wreck" ? f.wreck("post", 6) : x.kind === "shell" ? f.shell(x.n) : f.crate();
    f.grow(y, x.n - y.n);
  }
  for (const [rib, n] of Object.entries(o.wounds ?? {})) Object.assign(f.s.wounds[Number(rib)] as object, { n, was: n });
  return copy(f.s);
}
const press = (s: State, ...keys: readonly string[]): State => keys.reduce((at, key) => {
  if (!can(K, at, key)) throw new Error(`cannot: ${key}`);
  return step(K, at, key).state;
}, s);
const hull = (s: State, id: string): number | undefined => s.foes.find((f) => f.id === id)?.hull;
const arm = (s: State, id: string) => s.arms.find((a) => a.id === id);
const thing = (s: State, id: string | null | undefined) => s.things.find((x) => x.id === id);
const back = (s: State): number => s.things.filter((x) => x.home !== null).length;
const wounds = (s: State): number[] => s.wounds.map((w) => w.n);
const caught = (s: State, id: string): boolean => { const f = new Fight(K, copy(s)); const g = f.foe(id); return g !== undefined && f.caught(g); };
/** The foes' ids, in order: a board gives them numbers as it makes them. */
const foes = (s: State): string[] => s.foes.map((f) => f.id);

describe("Half a Bridge", () => {
  it("gives the foe it holds what another held foe takes", () => {
    const s = board({ hand: ["halfABridge", "palm"], foes: [{}, {}] });
    const after = press(s, "grab:a0:f1", "grab:a1:f2", "end");
    expect([hull(after, "f1"), hull(after, "f2")]).toEqual([100 - 2 - 3, 100 - 3]);
  });
  it("two of them on two foes do not answer each other", () => {
    const after = press(board({ hand: ["halfABridge", "halfABridge"], foes: [{}, {}] }), "grab:a0:f1", "grab:a1:f2", "end");
    expect([hull(after, "f1"), hull(after, "f2")]).toEqual([96, 96]);
  });
  it("Whole Bridge: from a foe that nobody holds, too", () => {
    const thrown = (way: string): State => press(board({ hand: [`halfABridge${way}`, "palm"], foes: [{}, {}], crates: 1 }), "grab:a0:f1", "grab:a1:c0", "end", "throw:c0:f2");
    expect(hull(thrown(""), "f1")).toBe(98);
    expect(hull(thrown("+own"), "f1")).toBe(98 - 7);
  });
  it("Drawbridge: catches its foe when another is caught", () => {
    const s = press(board({ hand: ["halfABridge+metal", "palm"], foes: [{ shots: [{ rib: 0, n: 9 }] }, { pull: 3 }] }), "grab:a0:f1");
    expect(caught(s, "f1")).toBe(false);
    const both = press(s, "grab:a1:f2");
    expect(caught(both, "f1")).toBe(true);
    expect(wounds(press(both, "end"))).toEqual([0, 0, 0, 0, 0]);
  });
  it("two Drawbridges with nothing caught catch nothing", () => {
    const s = press(board({ hand: ["halfABridge+metal", "halfABridge+metal"], foes: [{}, {}] }), "grab:a0:f1", "grab:a1:f2");
    expect([caught(s, "f1"), caught(s, "f2")]).toEqual([false, false]);
  });
});

describe("Somebody's Anchor", () => {
  it("throws the hand it holds with all that hangs on it, and keeps it all", () => {
    const s = press(board({ hand: ["somebodysAnchor", "palm"], foes: [{}], crates: 1 }), "grab:a1:c0", "grab:a0:a1");
    expect(can(K, s, "use:a0:f1")).toBe(false);
    const after = press(s, "end", "use:a0:f1");
    expect(hull(after, "f1")).toBe(100 - 3 - 7);
    expect([arm(after, "a0")?.on, arm(after, "a1")?.on, thing(after, "c0")?.n]).toEqual(["a1", "c0", 7]);
  });
  it("Again: once for each hand in the chain", () => {
    const after = press(board({ hand: ["somebodysAnchor+own", "palm", "palm"], foes: [{}], crates: 1 }), "grab:a2:c0", "grab:a1:a2", "grab:a0:a1", "end", "use:a0:f1");
    expect(hull(after, "f1")).toBe(100 - 2 * (3 + 3 + 7));
  });
  it("Dropped Anchor: every hand of it now holds that foe, and what hung there drifts", () => {
    const after = press(board({ hand: ["somebodysAnchor+metal", "palm"], foes: [{}], crates: 1 }), "grab:a1:c0", "grab:a0:a1", "end", "use:a0:f1");
    expect(hull(after, "f1")).toBe(90);
    expect([arm(after, "a0")?.on, arm(after, "a1")?.on]).toEqual(["f1", "f1"]);
    expect(thing(after, "c0")?.left).not.toBeNull();
    expect(hull(press(after, "end"), "f1")).toBe(90 - 3 - 3);
  });
});

describe("Still Ticking", () => {
  it("throws a thing for its number times the turns it was held", () => {
    const s = press(board({ hand: ["stillTicking"], foes: [{}], crates: 1 }), "grab:a0:c0", "end");
    expect(hull(press(s, "throw:c0:f1"), "f1")).toBe(100 - 14);
    expect(hull(press(s, "end", "throw:c0:f1"), "f1")).toBe(100 - 21);
  });
  it("Tick Tock: while it holds, so does every hand", () => {
    const s = press(board({ hand: ["stillTicking+own", "palm"], foes: [{}, {}], crates: 1 }), "grab:a0:f1", "grab:a1:c0", "end");
    expect(hull(press(s, "throw:c0:f2"), "f2")).toBe(100 - 14);
    expect(hull(press(s, "drop:a0", "throw:c0:f2"), "f2")).toBe(100 - 7);
  });
  it("Alarm: its squeeze grows with the turns as well", () => {
    const s = press(board({ hand: ["stillTicking+metal"], foes: [{}] }), "grab:a0:f1", "end");
    expect(hull(s, "f1")).toBe(100 - 3);
    expect(hull(press(s, "end"), "f1")).toBe(100 - 3 - 2 * 2);
  });
});

describe("Captain's Chair", () => {
  const shots = [{ rib: 0, n: 9 }];
  it("a caught foe in it fires at the weakest, itself when it is alone", () => {
    const two = press(board({ hand: ["captainsChair"], foes: [{ pull: 4, shots }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect([hull(two, "f1"), hull(two, "f2"), wounds(two)[0]]).toEqual([96, 41, 0]);
    expect(hull(press(board({ hand: ["captainsChair"], foes: [{ pull: 4, shots }] }), "grab:a0:f1", "end"), "f1")).toBe(100 - 4 - 9);
  });
  it("a foe it holds that is not caught fires as it always did", () => {
    const after = press(board({ hand: ["captainsChair"], foes: [{ shots }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect([hull(after, "f2"), wounds(after)[0]]).toEqual([50, 9]);
  });
  it("Full Ahead: so does every other caught foe", () => {
    const third = (way: string): number | undefined => hull(press(board({ hand: [`captainsChair${way}`, "palm"], foes: [{ pull: 4, shots }, { pull: 3, shots: [{ rib: 1, n: 5 }] }, { hull: 50 }] }), "grab:a0:f1", "grab:a1:f2", "end"), "f3");
    expect(third("")).toBe(41);
    expect(third("+own")).toBe(36);
  });
  it("Last Orders: a wreck in it fires what it last meant to, or its own number", () => {
    const broken = press(board({ hand: ["captainsChair+metal"], foes: [{ hull: 4, shots }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect(hull(broken, "f2")).toBe(41);
    expect(hull(press(broken, "end"), "f2")).toBe(32);
    const old = board({ hand: ["captainsChair+metal"], foes: [{}], things: [{ kind: "wreck", n: 6 }] });
    expect(hull(press(old, `grab:a0:${old.things[0]?.id}`, "end"), "f1")).toBe(94);
  });
});

describe("The Bilge Pump", () => {
  const sinking = (way: string, crates: number, hullOf = 100): State => press(board({ hand: [`bilgePump${way}`], foes: [{ hull: hullOf }], crates, blood: 5, wounds: { 2: 20 } }), "grab:a0:w2");
  it("a container goes in place of her blood, and with none left she is lost", () => {
    const after = press(sinking("", 2), "end");
    expect([after.over, after.blood, back(after)]).toEqual([null, 1, 1]);
    expect(press(sinking("", 0), "end").over).toBe("lost");
  });
  it("does nothing while it holds nothing", () => {
    expect(press(board({ hand: ["bilgePump"], foes: [{}], crates: 2, blood: 5, wounds: { 2: 20 } }), "end").over).toBe("lost");
  });
  it("two of them take one container", () => {
    const after = press(board({ hand: ["bilgePump", "bilgePump"], foes: [{}], crates: 3, blood: 5, wounds: { 2: 30 } }), "grab:a0:w2", "grab:a1:f1", "end");
    expect([after.over, back(after)]).toEqual([null, 2]);
  });
  it("Bucket Brigade: she has its number as blood", () => {
    expect(press(sinking("+own", 2), "end").blood).toBe(7);
  });
  it("Overboard: it hits the weakest foe as it goes, and that can win", () => {
    expect(hull(press(sinking("+metal", 2), "end"), "f1")).toBe(93);
    expect(press(sinking("+metal", 2, 7), "end").over).toBe("won");
  });
});

describe("Paperweight", () => {
  const lies = (s: State) => s.things.find((x) => x.card?.card === "paperweight");
  it("lies there as a thing of nine that any hand can hold and throw, and comes round again", () => {
    const s = board({ hand: ["paperweight", "palm"], foes: [{}] });
    const id = lies(s)?.id;
    const thrown = press(s, `grab:a1:${id}`, "end", `throw:${id}:f1`);
    expect(hull(thrown, "f1")).toBe(91);
    expect(lies(press(thrown, "end"))?.n).toBe(9);
  });
  it("takes a place, held or not", () => {
    const s = board({ hand: ["paperweight", "palm"], foes: [{}] });
    const places = (way: string): number => { const t = board({ hand: [`paperweight${way}`, "palm"], foes: [{}] }); return new Fight(K, press(t, `grab:a1:${lies(t)?.id}`)).taken(); };
    expect(new Fight(K, copy(s)).taken()).toBe(2);
    expect(places("")).toBe(2);
    expect(places("+own")).toBe(1);
  });
  it("Heavier: twice as large each time it was thrown or broke, and not when it was only let go", () => {
    const s = board({ hand: ["paperweight+metal", "palm", "palm"], foes: [{}] });
    const id = lies(s)?.id;
    const dropped = press(s, "end");
    expect(lies(dropped)?.n).toBe(9);
    const thrown = press(s, `grab:a1:${id}`, "end", `throw:${lies(press(s, `grab:a1:${id}`, "end"))?.id}:f1`, "end");
    expect(lies(thrown)?.n).toBe(18);
  });
});

describe("Polite Cough", () => {
  it("squeezes a foe three times, and catches it once", () => {
    const s = press(board({ hand: ["politeCough"], foes: [{ pull: 3 }] }), "grab:a0:f1");
    expect(caught(s, "f1")).toBe(false);
    expect(hull(press(s, "end"), "f1")).toBe(94);
  });
  it("Excuse Me: once more for each other hand on that foe", () => {
    expect(hull(press(board({ hand: ["politeCough+own", "palm"], foes: [{}] }), "grab:a0:f1", "grab:a1:f1", "end"), "f1")).toBe(100 - 4 * 2 - 3);
  });
  it("Pardon Me: a different foe each time, and round again", () => {
    const after = (n: number): (number | undefined)[] => { const t = press(board({ hand: ["politeCough+metal"], foes: Array.from({ length: n }, () => ({})) }), "grab:a0:f2", "end"); return foes(t).map((id) => hull(t, id)); };
    expect(after(3)).toEqual([98, 98, 98]);
    expect(after(2)).toEqual([98, 96]);
  });
});

describe("Sunday Best", () => {
  it("sends the first hit back whole, and not the second", () => {
    const after = press(board({ hand: ["sundayBest"], foes: [{ shots: [{ rib: 0, n: 9 }, { rib: 0, n: 5 }] }], crates: 1 }), "grab:a0:c0", "end");
    expect([hull(after, "f1"), thing(after, "c0")?.n, wounds(after)[0]]).toEqual([91, 2, 0]);
  });
  it("sends a shell back to the foe that lobbed it", () => {
    const s = press(board({ hand: ["palm", "sundayBest"], foes: [{ shots: [{ t: "lob", rib: 0, n: 10 }] }], crates: 1 }), "grab:a1:c0", "end");
    const after = press(s, "end");
    expect([hull(after, "f1"), thing(after, "c0")?.n]).toEqual([90, 7]);
  });
  it("Spit and Polish: it does not tire on such a turn", () => {
    const grip = (way: string, n: number): number | undefined => arm(press(board({ hand: [`sundayBest${way}`], foes: [{ shots: n ? [{ rib: 0, n }] : [] }], crates: 1 }), "grab:a0:c0", "end"), "a0")?.grip;
    expect([grip("", 9), grip("+own", 9), grip("+own", 0)]).toEqual([1, 2, 1]);
  });
  it("Hall of Mirrors: the first at each thing she holds", () => {
    const at = (way: string): State => press(board({ hand: [`sundayBest${way}`, "palm", "palm"], foes: [{ shots: [{ rib: 0, n: 9 }, { rib: 1, n: 9 }] }], crates: 2 }), "grab:a1:c0", "grab:a2:c1", "end");
    expect([hull(at("+metal"), "f1"), thing(at("+metal"), "c0")?.n, thing(at("+metal"), "c1")?.n]).toEqual([82, 7, 7]);
    expect(hull(at(""), "f1")).toBe(100);
  });
});

describe("The Good Silver", () => {
  const cut = (way: string): State => press(board({ hand: ["politeCough", `goodSilver${way}`], foes: [{ pull: 30 }] }), "grab:a0:f1", "grab:a1:f1", "end");
  it("every hurt is three more: three coughs and the common squeeze", () => {
    expect(hull(cut(""), "f1")).toBe(100 - 3 * (2 + 3) - (2 + 3));
  });
  it("Forty Knives: and more for each before it", () => {
    expect(hull(cut("+own"), "f1")).toBe(100 - 5 - 6 - 7 - 8);
  });
  it("Carving: each hurt takes one off its pull", () => {
    expect(cut("+metal").foes[0]?.pull).toBe(26);
  });
});

describe("Fish Slice", () => {
  const pays = (s: State): unknown[] => s.things.filter((x) => x.kind === "wreck").map((x) => x.memo["pays"] ?? 1);
  const won = (hand: readonly string[], rank: Rank = "fight", act = 1): State => press(board({ hand, foes: [{ hull: 4 }, { hull: 3 }], rank, act }), "grab:a0:f1", "grab:a1:f2", "end");
  it("the wreck in it pays twice, for a day", () => {
    const s = won(["fishSlice", "palm"]);
    expect([s.over, pays(s).sort(), s.earned]).toEqual(["won", [1, 2], [{ v: "days", n: 1 }]]);
  });
  it("does nothing in the last fight, and nothing without a wreck", () => {
    expect(won(["fishSlice", "palm"], "boss", 3).earned).toEqual([]);
    expect(press(board({ hand: ["palm", "fishSlice"], foes: [{ hull: 3 }] }), "grab:a0:f1", "end").earned).toEqual([]);
  });
  it("Second Helping: every wreck she holds, for the same day", () => {
    const s = won(["fishSlice+own", "palm"]);
    expect([pays(s), s.earned.length]).toEqual([[2, 2], 1]);
  });
  it("Off the Bone: what it squeezes off drifts as a shell", () => {
    const s = press(board({ hand: ["fishSlice+metal", "palm"], foes: [{}] }), "grab:a0:f1", "end");
    expect([hull(s, "f1"), s.things.map((x) => [x.kind, x.n])]).toEqual([96, [["shell", 4]]]);
  });
});

describe("After You", () => {
  const shots = [{ rib: 0, n: 9 }];
  it("gives a foe what it holds, and the foe does nothing this turn, and keeps it", () => {
    const s = press(board({ hand: ["afterYou", "palm"], foes: [{ shots, pull: 3 }], crates: 1 }), "grab:a0:c0");
    expect(can(K, s, "use:a0:f1")).toBe(false);
    const given = press({ ...s, foes: s.foes.map((f) => ({ ...f, acts: [] })) }, "end", "use:a0:f1", "end");
    expect(wounds(given)[0]).toBe(0);
    expect(given.foes[0]?.has.map((x) => x.id)).toEqual(["c0"]);
    expect(wounds(press(given, "end"))[0]).toBe(9);
  });
  it("the gift does not come back when the foe is caught, only when it breaks", () => {
    const s = press(board({ hand: ["afterYou", "palm"], foes: [{ pull: 3, hull: 6 }, {}], crates: 1 }), "grab:a0:c0", "end", "use:a0:f1", "grab:a1:f1", "end");
    expect(s.foes[0]?.has.length).toBe(1);
    const broken = press(s, "end", "end");
    expect(foes(broken)).toEqual(["f2"]);
    expect(thing(broken, "c0")).toBeDefined();
  });
  it("I Insist: one turn for each seven in it", () => {
    const quiet = (way: string): number[] => {
      const s = board({ hand: [`afterYou${way}`], foes: [{ shots }], things: [{ kind: "crate", n: 15 }] });
      const t = press({ ...s, foes: s.foes.map((f) => ({ ...f, acts: [] })) }, `grab:a0:${s.things[0]?.id}`, "end", "use:a0:f1", "end");
      return [wounds(t)[0] ?? 0, wounds(press(t, "end"))[0] ?? 0, wounds(press(t, "end", "end"))[0] ?? 0];
    };
    expect(quiet("")).toEqual([0, 9, 18]);
    expect(quiet("+own")).toEqual([0, 0, 9]);
  });
  it("Small Print: it goes off as the foe next acts", () => {
    const s = press(board({ hand: ["afterYou+metal"], foes: [{}], crates: 1 }), "grab:a0:c0", "end", "use:a0:f1", "end");
    expect(hull(s, "f1")).toBe(100);
    const after = press(s, "end");
    expect([hull(after, "f1"), after.foes[0]?.has.length]).toEqual([93, 0]);
  });
});

describe("Wisdom Tooth", () => {
  const won = (way: string, o: Partial<Laid>): State => press(board({ hand: [`wisdomTooth${way}`, "palm"], foes: [{ hull: 3 }], crates: 1, ...o }), "grab:a0:c0", "grab:a1:f1", "end");
  const out = [{ v: "lose", id: "wisdomTooth", uid: "u0" }, { v: "parts", family: "grown", rarity: "rare" }];
  it("comes out after a named ship, and a rare part grows there", () => {
    expect(won("", { rank: "hard" }).earned).toEqual(out);
    expect(won("", {}).earned).toEqual([]);
    expect(won("", { rank: "boss", act: 3 }).earned).toEqual([]);
  });
  it("does not when it holds nothing", () => {
    expect(press(board({ hand: ["wisdomTooth", "palm"], foes: [{ hull: 3 }], rank: "hard" }), "grab:a1:f1", "end").earned).toEqual([]);
  });
  it("Early: after any fight of seven turns", () => {
    expect(won("+own", { turn: 6 }).earned).toEqual([]);
    expect(won("+own", { turn: 7 }).earned).toEqual(out);
  });
  it("Impacted: three more grip for each rare part she has, wherever it lies", () => {
    const s = press(board({ hand: ["wisdomTooth+metal"], deck: ["lap", "palm", "churchOrgan"], foes: [{}] }), "grab:a0:f1", "end");
    expect(hull(s, "f1")).toBe(100 - 1 - 6);
  });
});

describe("Church Organ", () => {
  it("throws every container on her back after it, and the rest at the weakest", () => {
    const s = press(board({ hand: ["churchOrgan"], foes: [{}, { hull: 14 }], crates: 4 }), "grab:a0:c0", "end");
    const one = press(s, "throw:c0:f1");
    expect([hull(one, "f1"), back(one)]).toEqual([100 - 28, 0]);
    expect(hull(press(s, "throw:c0:f2"), "f1")).toBe(100 - 14);
  });
  it("Full Stops: what is not needed stays on her back", () => {
    const left = (way: string): number => back(press(board({ hand: [`churchOrgan${way}`], foes: [{ hull: 14 }], crates: 4 }), "grab:a0:c0", "end", "throw:c0:f1"));
    expect([left(""), left("+own")]).toEqual([0, 2]);
  });
  it("Encore: what her other hands hold flies as well", () => {
    const s = press(board({ hand: ["churchOrgan+metal", "palm"], foes: [{}], crates: 3 }), "grab:a0:c0", "grab:a1:c1", "end", "throw:c0:f1");
    expect([hull(s, "f1"), arm(s, "a1")?.on, s.things.length]).toEqual([100 - 21, null, 0]);
  });
});

describe("Never Let Go", () => {
  const next = (s: State, hand: readonly string[], crates = 0): State => start(K, { ...laid({ hand, deck: ["palm", "palm", "palm", "palm", "palm", "palm"], crates }, s.carry), foes: ["post"] });
  const holding = (s: State, uid: string) => s.arms.find((a) => a.uid === uid);
  it("still holds a wreck in the next fight, with its own number, and it does not pay", () => {
    const s = board({ hand: ["neverLetGo", "palm"], foes: [{ hull: 3 }], things: [{ kind: "wreck", n: 20 }] });
    const won = press(s, `grab:a0:${s.things[0]?.id}`, "grab:a1:f1", "end");
    expect([won.over, won.things.find((x) => x.n === 20)?.memo["pays"]]).toEqual(["won", 0]);
    const n = next(won, ["neverLetGo", "palm"]);
    const kept = thing(n, holding(n, "u0")?.on);
    expect([kept?.kind, kept?.of, kept?.n, holding(n, "u0")?.grip]).toEqual(["wreck", "post", 6, 4]);
    expect(new Fight(K, copy(n)).taken()).toBe(5);
    expect(holding(next(n, ["neverLetGo", "palm"]), "u0")?.on ?? null).toBeNull();
  });
  it("a container it keeps is one of those she still has", () => {
    const won = press(board({ hand: ["neverLetGo", "palm"], foes: [{ hull: 3 }], crates: 2 }), "grab:a0:c0", "grab:a1:f1", "end");
    const n = next(won, ["neverLetGo", "palm"], 2);
    expect([thing(n, holding(n, "u0")?.on)?.kind, back(n)]).toEqual(["crate", 1]);
  });
  it("keeps a hand, which comes empty; Whole Arm: with what that holds", () => {
    const kept = (way: string): State => next(press(board({ hand: [`neverLetGo${way}`, "greatArm", "palm"], foes: [{ hull: 3 }], crates: 1 }), "grab:a1:c0", "grab:a0:a1", "grab:a2:f1", "end"), [`neverLetGo${way}`, "greatArm", "palm"], 1);
    for (const [way, kind] of [["", undefined], ["+own", "crate"]] as const) {
      const n = kept(way);
      expect(holding(n, "u0")?.on).toBe(holding(n, "u1")?.id);
      expect(thing(n, holding(n, "u1")?.on)?.kind).toBe(kind);
    }
  });
  it("Have It Both Ways: the wreck pays, too", () => {
    const s = press(board({ hand: ["neverLetGo+metal"], foes: [{ hull: 4 }] }), "grab:a0:f1", "end");
    expect(s.things.map((x) => x.memo["pays"] ?? 1)).toEqual([1]);
    expect(holding(next(s, ["neverLetGo+metal"]), "u0")?.on?.[0]).toBe("k");
  });
  it("keeps nothing in the last fight", () => {
    expect(press(board({ hand: ["neverLetGo"], foes: [{ hull: 4 }], rank: "boss", act: 3 }), "grab:a0:f1", "end").carry).toEqual({});
  });
});

describe("Lap", () => {
  it("somebody in it does everything twice", () => {
    const s = board({ hand: ["lap", "palm"], foes: [{}], people: ["nurse"], blood: 50 });
    expect(press(s, "end").blood).toBe(52);
    expect(press(s, "grab:a0:qnurse", "end").blood).toBe(54);
    expect(can(K, s, "grab:a1:qnurse")).toBe(false);
  });
});
