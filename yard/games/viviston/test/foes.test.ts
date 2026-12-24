// What holds of every ship, whatever its numbers.

import { describe, expect, it } from "vitest";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import type { Json } from "../rules/types.ts";
import type { State } from "../fight/types.ts";
import { tell, textOf } from "../fight/words.ts";
import { can, Fight, forecast, keys, step } from "../fight/engine.ts";
import { ask, board, end, events, K, press } from "./board.ts";

type Seen = { readonly t: string; readonly id?: string; readonly by?: string; readonly act?: string };
/** What a ship's line must say of a thing it does, by the event it makes. A thing that is not here is one no caught ship may do. */
const SAID: Readonly<Record<string, RegExp>> = {
  graze: /burns you/i, shot: /strikes/i, mend: /mends|whole again/i, blast: /goes off/i, call: /comes/i, dark: /light goes out/i, leave: /they leave/i,
  tidy: /passes over/i, shrug: /nothing hurts it/i, noThrowing: /forbids/i, noHolding: /forbids/i, noSqueezing: /forbids/i, spreads: /gets stronger/i, stiffens: /gets stronger/i, drinks: /gets stronger/i, thick: /what hurts it for less/i,
};
const SHOTS: readonly string[] = ["wound", "block", "blank", "unknown"];
/** What of this was the doing of the two ships of the test. */
const deed = (e: Seen): string | null => {
  const who = e.by ?? e.id;
  if (e.t !== "dark" && who !== "f1" && who !== "f2") return null;
  if (e.t === "act") return e.act ?? "";
  if (SHOTS.includes(e.t)) return "shot";
  return ["lob", "blast", "call", "seize", "stick", "cut", "leave", "mend", "dark"].includes(e.t) ? e.t : null;
};
/** What these do in so many turns, held all the while. */
function deeds(s: State, turns: number): ReadonlySet<string> {
  const done = new Set<string>();
  for (let i = 0; i < turns && s.over === null; i++) {
    const now = (events(s, "end") as readonly Json[]).flatMap((e) => deed(e as Seen) ?? []);
    // The wound of a ship that goes off, and its going, are one thing with that; and so is what a ship gets out of the fruit it takes.
    for (const d of now.includes("blast") ? now.filter((x) => x !== "shot" && x !== "leave") : now.includes("drinks") ? now.filter((x) => x !== "mend") : now) done.add(d);
    s = end(s);
  }
  return done;
}
/** Those that its line does not say it does though it is caught. */
const unsaid = (kind: string, done: ReadonlySet<string>): readonly string[] => {
  const aloud = (KINDS[kind]?.text ?? "").split(/(?<=[.!?])\s+/).filter((x) => /even caught|caught or not/i.test(x));
  return [...done].filter((d) => !aloud.some((x) => SAID[d]?.test(x)));
};
const two = (kind: string): State => board({ hand: ["palm:3"], foes: [{ kind, caught: true }, { kind, caught: true }], on: { a0: "f1" }, wounds: { 2: 3 }, crates: 3, turn: 3 });

// A person held the Pigeon Loft, read "Caught. It does nothing now.", and a pigeon came out (2026-12-22).
describe("a caught ship does nothing that its own line does not say aloud", () => {
  const held = Object.keys(KINDS).filter((kind) => { const s = two(kind); return ask(s).caught(s.foes[0]!); });
  it("is asked of nearly all of them", () => expect(held.length).toBeGreaterThan(35));
  it.each(held)("%s", (kind) => expect(unsaid(kind, deeds(two(kind), 5))).toEqual([]));
  it.each(["monitor", "oyster", "hospital", "ram", "duellist", "lighter"])("relief, with the job of a broken %s", (job) => {
    const s = two("relief");
    for (const f of s.foes) f.memo = { ...f.memo, job };
    expect(unsaid("relief", deeds(s, 5))).toEqual([]);
  });
  it("bouncer: a hurt of less than its number takes only 1 off it, caught or not, each hand by itself; one at its last is broken by what is large enough, though little hull is left", () => {
    const { hull, n } = KINDS["bouncer"]!, least = Number(n["least"]);
    const thrown = (size: number, more: object): number | undefined => { const s = board({ hand: ["palm:9"], foes: [{ kind: "bouncer", ...more }], things: [{ kind: "crate", n: size, in: "a0" }] }); return press(s, `throw:${s.things[0]!.id}:f1`).foes[0]?.hull; };
    for (const caught of [{ caught: true }, {}]) expect([thrown(least - 1, caught), thrown(least, caught)]).toEqual([hull - 1, hull - least]);
    expect([thrown(least - 1, { hull: 5 }), thrown(least, { hull: 5 })]).toEqual([4, undefined]);
    const squeezed = (hands: readonly string[]): number => hull - (end(board({ hand: hands, foes: ["bouncer"], on: Object.fromEntries(hands.map((_, i) => [`a${i}`, "f1"])), blood: 200 })).foes[0]?.hull ?? 0);
    expect([squeezed([`palm:${least}`]), squeezed([`palm:${least - 1}`, "palm:6"])]).toEqual([least, 2]);
  });
});

// A Chain Stopper says that it never tires, and tired on these: the ship's number took the place of the hand's (2026-12-24).
it.each(["fireship", "ram"])("%s: a hand on it tires by more, and one that never tires does not", (kind) => {
  const s = end(board({ hand: ["palm:9", "coldHands:3"], foes: [kind], on: { a0: "f1", a1: "f1" }, blood: 200 }));
  expect(["a0", "a1"].map((id) => s.arms.find((a) => a.id === id)?.grip)).toEqual([9 - Number(KINDS[kind]?.n["tires"]), 3]);
});

// Late in a fight every hand she had was too big for it, and nothing could end it (2026-12-22).
it("Least Said is hurt by a hand of any size, for no more than it lets through", () => {
  const { least } = KINDS["leastSaid"]!.n as { least: number };
  const s = board({ hand: ["palm:40"], foes: ["leastSaid"], on: { a0: "f1" }, turn: 12 });
  expect(end(s).foes[0]?.hull).toBe(s.foes[0]!.hull - least);
});

// With 13 hull left on the ship and 24 on a window, the city turned to the window and one hull was missing (2026-12-22).
it("the city fires at the last ship itself, however little it has left, and never at a window", () => {
  const s = board({ hand: ["palm:1"], foes: ["everythingInItsPlace", "station"], city: 9, blood: 900 });
  const worn = { ...s, foes: s.foes.map((f) => (f.kind === "everythingInItsPlace" ? { ...f, hull: 13 } : f)) };
  expect((events(worn, "end") as readonly { t: string; to?: string; n?: number }[]).filter((e) => e.t === "city")).toEqual([expect.objectContaining({ to: "f1", n: 9 })]);
  expect(end(worn).foes.find((f) => f.id === "f1")?.hull).toBe(4);
});

// The last ship was gone, two windows hung in the sky, and the button said "This ends us" (2026-12-22).
it("who breaks the last ship is not killed by the wounds of that same turn, whatever windows are left", () => {
  const s = board({ hand: ["palm:1"], foes: ["everythingInItsPlace", "station", "station"], city: 9, blood: 12, wounds: { 1: 30, 3: 12 } });
  const worn = { ...s, foes: s.foes.map((f) => (f.kind === "everythingInItsPlace" ? { ...f, hull: 9 } : f)) };
  const { over, blood } = end(worn);
  expect({ over, blood }).toEqual({ over: "won", blood: 1 });
  expect(end(s).over).toBe("lost");
});

// "Lit next" stood on a window whose light went to one that was opened as the turn ended; and to who sees the next turn, all four windows were said to fire (2026-12-22).
it("a window that is said to be lit next is, and no other that stands there, also when one more is opened", () => {
  let s = end(board({ hand: ["palm:1"], foes: ["everythingInItsPlace", "station", "station", "station", "station"], blood: 9999, people: ["seer"] }));
  const windows = (x: State) => x.foes.filter((f) => f.kind === "station"), marked = (x: State, t: string) => windows(x).filter((f) => f.acts[0]?.t === t).map((f) => f.id);
  for (let i = 0; i < 9; i++) {
    const then = end(s), said = marked(s, "load"), were = new Set(windows(s).map((f) => f.id));
    for (const f of windows(s)) if (!marked(s, "shot").includes(f.id)) expect([s.turn, f.id, marked(then, "shot").includes(f.id)]).toEqual([s.turn, f.id, said.includes(f.id)]);
    for (const f of windows(s)) expect([s.turn, f.id, /Strikes/.test(tell(K, s, f.id).next ?? "")]).toEqual([s.turn, f.id, marked(then, "shot").includes(f.id)]);
    expect(marked(then, "shot").filter((id) => were.has(id)).length).toBeGreaterThan(0);
    s = then;
  }
});

// The Ram said it scraped every turn and did in one of three; it said 43 and 47 came, the city being dark (2026-12-22).
describe("a ship's line is true however dark the city is", () => {
  const every = Object.keys(KINDS).filter((kind) => /burns you for \{graze\} a turn/i.test(KINDS[kind]!.text));
  // A little of it on nearly every ship asked nothing of whoever plays: it is the nature of two (asked for so, 2026-12-23).
  it("is said by the two whose nature it is, and by nobody else", () => expect(every.sort()).toEqual(["leastSaid", "tick"]));
  it.each(every)("%s burns you every turn, as it says", (kind) => {
    let s = board({ hand: ["palm:1"], foes: [kind, "post"], blood: 9999 });
    for (let i = 0; i < 6; i++) {
      expect((events(s, "end") as readonly Seen[]).some((e) => e.t === "act" && e.act === "graze" && (e.by ?? e.id) === "f1")).toBe(true);
      s = end(s);
    }
  });
  // How hard a shot hits is on its sign, which knows the lights and the difficulty. A line knows neither.
  it.each(Object.keys(KINDS))("%s names no size of a shot", (kind) => expect(KINDS[kind]!.text).not.toMatch(/\{(hit|first|big|small|thrown)\b/));
});

// A light went out and a person had seen no sign of it (2026-12-22). What the page draws, it draws from the forecast.
describe("whatever the end of a turn takes from her was in the forecast", () => {
  const has = (s: State): Readonly<Record<string, string | number>> => ({
    blood: s.blood, wounds: s.wounds.map((w) => w.n).join(), lights: s.lights,
    containers: s.things.filter((x) => x.kind === "crate").map((x) => `${x.id}:${x.n}`).sort().join(),
    hands: [...s.arms, ...s.gone, ...s.deck].map((a) => a.id).sort().join(),
  });
  it.each(Object.keys(KINDS))("%s", (kind) => {
    let x = 7;
    const die = (n: number): number => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 8) % n;
    for (let seed = 1; seed <= 4; seed++) {
      let s = board({ hand: ["palm:4", "palm:3", "palm:5", "palm:2"], deck: ["palm:4", "palm:3", "palm:3", "palm:5"], foes: [kind, "picket"], crates: 5, lights: 25, blood: 400, wounds: { 1: 4 }, seed });
      for (let turn = 0; turn < 10 && s.over === null; turn++) {
        for (let i = die(5); i > 0 && s.over === null; i--) { const may = keys(K, s).filter((k) => k !== "end" && !k.startsWith("drop")); if (may.length > 0) s = step(K, s, may[die(may.length)]!).state; }
        if (s.over !== null) break;
        const told = forecast(K, s), came = end(s), { blood, wounds, containers, ...rest } = has(told.state), now = has(came);
        // Where a shot goes that she cannot see is not told; and what she put off herself is done as the next turn begins.
        const blind = (told.events as readonly Seen[]).some((e) => e.t === "unknown"), late = s.arms.some((a) => a.waits !== null);
        expect({ turn: s.turn, ...now }).toMatchObject({ turn: s.turn, ...rest, ...(blind ? {} : { blood, wounds }), ...(blind || late ? {} : { containers }) });
        expect((told.events as readonly Seen[]).some((e) => e.t === "dark")).toBe(told.state.lights < s.lights);
        s = came;
      }
    }
  });
});

// A shot's wound bleeds from the next turn on. The needles' bled in the same turn, and nothing said so (2026-12-22).
describe("a wound that bleeds in the turn it is made is said to", () => {
  type Hurt = Seen & { readonly rib?: number };
  /** Whether a rib that was whole is opened by this one, and then bleeds. */
  const atOnce = (all: readonly Json[], by: string): boolean => {
    const ev = all as unknown as readonly Hurt[];
    return ev.some((e, i) => e.t === "wound" && e.by === by && ev.slice(i).some((x) => x.t === "bleed" && x.rib === e.rib));
  };
  it.each(Object.keys(KINDS))("%s", (kind) => {
    const s = board({ hand: ["palm:1"], foes: [kind], on: { a0: "f1" }, turn: 3 });
    expect(atOnce(events(s, "end"), "f1")).toBe(/bleeding at once/.test(KINDS[kind]!.text));
  });
  it.each(Object.keys(PARTS))("the hand %s", (id) => {
    const s = board({ hand: [id], deck: ["palm", "palm", "palm"], foes: [{ acts: [] }], crates: 1 });
    const grabs = keys(K, s).filter((k) => k.startsWith("grab:a0:"));
    expect(grabs.some((k) => atOnce([...events(s, k), ...events(press(s, k), "end")], "a0"))).toBe(/bleeding at once/.test(textOf(PARTS[id]!, null)));
  });
});

// A person threw a ship at the Tagalong in her own hand and read "Out of reach" (2026-12-22).
describe("a Tagalong", () => {
  const at = (on: Readonly<Record<string, string>>): State => board({ hand: ["palm:3", "bootScraper", "palm:9", "palm:3"], foes: [{ kind: "wrecker", acts: [] }, { kind: "tagalong", acts: [] }], things: [{ kind: "crate", in: "a2" }], on, turn: 3 });
  const reach = (s: State): readonly boolean[] => [`throw:${s.things[0]!.id}:f2`, "strike:a1:f2", "grab:a3:f2"].map((k) => can(K, s, k));
  it("is out of reach while the big one is loose", () => expect(reach(at({}))).toEqual([false, false, false]));
  it("is in reach while a hand holds it, though the big one is loose", () => {
    const s = at({ a0: "f2" });
    expect(ask(s).caught(s.foes[0]!)).toBe(false);
    expect(reach(s)).toEqual([true, true, true]);
    expect(press(s, "strike:a1:f2").foes[1]!.hull).toBeLessThan(s.foes[1]!.hull);
  });
  it("is out of reach again when the hand lets go", () => expect(reach(press(at({ a0: "f2" }), "drop:a0"))).toEqual([false, false, false]));
  // 2026-12-22: does it keep off only hands, or blows and throws too? The wiki says so now ("Out of reach").
  it("out of reach, loses all the same what goes to every ship or to the weakest", () => {
    const foes = [{ kind: "wrecker", acts: [] }, { kind: "tagalong", acts: [], hull: 9 }];
    const every = board({ hand: ["whip", "palm"], foes, crates: 1, turn: 3 }), weakest = board({ hand: ["seam+metal"], foes, wounds: { 0: 6 }, turn: 3 });
    expect(press(every, "grab:a0:c0", "drop:a0").foes[1]!.hull).toBeLessThan(9);
    expect(end(press(weakest, "grab:a0:w0")).foes[1]!.hull).toBeLessThan(9);
  });
});

// A squeeze of 6 for "the ship with the least hull" went to the Capstan's chain, whose 5 is its links, and nothing came of it (found going through all parts, 2026-12-24).
describe("the ship with the least hull", () => {
  // A kind of ship that nothing of ours can hurt, whoever else is there, says so: else what goes to the weakest would go to it and do nothing.
  it.each(Object.keys(KINDS))("is one that can lose some, or %s says that its number is no hull", (kind) => {
const after: number[] = []; let s = board({ hand: ["palm:40"], foes: [{ kind, hull: 90 }, { kind: "picket", hull: 900 }], blood: 900, turn: 2 });
    for (let i = 0; i < 4 && s.over === null; i++, s = end(s)) { const e = ask(structuredClone(s)), f = e.foe("f1"), had = f?.hull ?? 0; if (f === undefined) break; e.hurt(f, 40, e.s.arms[0] ?? "c0"); after.push(had - (e.foe("f1")?.hull ?? 0)); }
    expect(after.some((x) => x > 0)).toBe(KINDS[kind]!.counted !== true);
  });
  it.each([["capstan", "chain"], ["properDistance", "cable"], ["picket", "appeal"]])("is the %s, though the number of the %s is smaller", (kind, counts) => {
    const s = board({ hand: ["seam+metal"], foes: [{ kind, hull: 60 }, counts], wounds: { 0: 6 }, turn: 3 }), hull = (at: State): number => at.foes.find((f) => f.kind === kind)!.hull;
    expect(ask(s).weakest()?.kind).toBe(kind);
    expect(hull(end(press(s, "grab:a0:w0")))).toBeLessThan(60);
  });
});

// "No hand gets to the ship", and a person met a hand that did (2026-12-24). It holds of every part, however a hand would come there.
describe("a ship no hand can grab", () => {
  const FIELDS = [{ foes: [{ kind: "capstan", hull: 900 }, "chain"], kept: ["capstan"] }, { foes: ["blockship", { kind: "picket", hull: 900 }, { kind: "picket", hull: 900 }], kept: ["picket"] }, { foes: [{ kind: "properDistance", hull: 900 }, "cable"], kept: ["properDistance"] }] as const;
  const on = (s: State, kinds: readonly string[]): readonly string[] => s.arms.filter((a) => [a.on, ...a.also].some((id) => s.foes.some((f) => f.id === id && kinds.includes(f.kind)))).map((a) => a.id);
  // Those whose own words lay a hand on a ship: on the next one, on the one it struck, or on whom another hand held.
  it.each(["coatHooks+own", "coldHands+metal", "jackInTheBox+own", "midwife+own", "giveAHand+own", "heaveHo+metal", "somebodysAnchor+metal"])("%s lays none on it either", (face) => {
    let seed = 7; const roll = (n: number): number => (seed = (seed * 48271) % 2147483647) % n;
    for (const { foes, kept } of FIELDS) for (let run = 0; run < 12; run++) {
      let s = board({ hand: [face, "palm:4", face, "palm:6"], deck: [face, "palm", "sling", face], foes: [...foes], crates: 6, blood: 900, wounds: { 1: 5 }, seed: run + 1 });
      for (let i = 0; i < 24 && s.over === null && s.foes.some((f) => f.kind === foes.find((q) => typeof q === "string")); i++) {
        const all = keys(K, s).filter((k) => k !== "end" && !k.startsWith("put")), key = all.length === 0 || roll(6) === 0 ? "end" : all[roll(all.length)]!; s = press(s, key);
        if (s.foes.some((f) => f.kind === foes.find((q) => typeof q === "string"))) expect(on(s, kept), `${key} on turn ${s.turn}`).toEqual([]);
      }
    }
  });
  it("a hand that catches whatever it holds is no exception", () => {
    for (const { foes } of FIELDS) { const s = board({ hand: ["coatHooks", "coatHooks+own", "coatHooks+metal"], foes: [...foes] }); for (const f of s.foes.filter((q) => !["chain", "cable", "blockship"].includes(q.kind))) for (const a of s.arms) expect(can(K, s, `grab:${a.id}:${f.id}`)).toBe(false); }
  });
});

// The ordinary fights by the Roads asked a strong crew nothing: whatever was announced was held before it came (2026-12-23).
// It took 2 blood and ended no run: one act came late, and one could always wait (2026-12-23).
// Held from the third turn on it was a shield, and it broke without a moment of its own (a player's report, 2026-12-23).
describe("until The Harrow is caught, our first two acts of a turn come with the next; half gone, it tears loose and rams", () => {
  const at = (more: Partial<Parameters<typeof board>[0]> = {}): State => board({ hand: ["palm:4", "palm:4", "palm:4", "palm:4", "palm:4"], deck: ["palm", "palm"], foes: ["usualChannels"], wounds: { 1: 6 }, crates: 3, turn: 2, ...more });
  const on = (s: State): readonly (string | null)[] => ["a0", "a1", "a2", "a3", "a4"].map((id) => s.arms.find((a) => a.id === id)?.on ?? null);
  const waits = (s: State): readonly boolean[] => ["a0", "a1", "a2", "a3", "a4"].map((id) => s.arms.find((a) => a.id === id)?.waits != null);
  it("those we ask for first wait, whatever they are, and the next is done at once", () => {
    const s = press(at(), "grab:a0:f1", "grab:a1:w1", "grab:a2:c0", "grab:a3:c1");
    expect([on(s), waits(s)]).toEqual([[null, null, "c0", "c1", null], [true, true, false, false, false]]);
    const next = end(s);
    expect([on(next).slice(0, 2), waits(next).slice(0, 2)]).toEqual([["f1", "w1"], [false, false]]);
    // Done as this turn begins, they are none of its two.
    expect(waits(press(next, "move:a0:c2", "move:a1:f1", "move:a2:w1")).slice(0, 3)).toEqual([true, true, false]);
  });
  it("half gone in our hands, it is out of all of them, once, and rams the turn after unless it is caught again", () => {
    const n = (name: string): number => K.foes.get("usualChannels")!.n[name] as number, hurt = (s: State): number => s.wounds.reduce((x, w) => x + w.n, 0), blows = (s: State): readonly (number | undefined)[] => s.foes[0]!.acts.filter((a) => a.t === "shot").map((a) => a.n);
    const held = at({ hand: ["palm:6", "palm:6", "palm:9", "palm:9"], foes: [{ kind: "usualChannels", acts: [{ t: "shot", rib: 0, n: n("big") }] }], on: { a0: "f1", a1: "f1" }, wounds: {}, turn: 3 });
    const whole = end(held), torn = end({ ...held, foes: held.foes.map((f) => ({ ...f, hull: 30 })) });
    expect([on(whole).slice(0, 2), hurt(whole)]).toEqual([["f1", "f1"], 0]);
    expect([on(torn).slice(0, 2), hurt(torn), blows(torn), end(torn).blood < torn.blood]).toEqual([[null, null], 0, [n("ram")], true]);
    // Two hands come late, so it takes the third to hold it before it comes.
    const strong = { ...torn, arms: torn.arms.map((a) => ({ ...a, grip: 12 })) }, [x, y, z] = strong.arms.filter((a) => a.on === null).map((a) => a.id), again = press(strong, `grab:${x}:c0`, `grab:${y}:c1`, `grab:${z}:f1`);
    expect(ask(again).caught(again.foes[0]!)).toBe(true);
    const after = end(again);
    expect([after.arms.some((a) => a.on === "f1"), blows(after)]).toEqual([true, expect.not.arrayContaining([n("ram")])]);
  });
  it("letting go and hits count for none, and are done at once", () => {
    const s = at({ hand: ["palm:4", "bootScraper", "palm:4", "palm:4", "palm:4"], on: { a0: "c0" } }), after = press(s, "drop:a0", "strike:a1:f1", "grab:a2:f1", "grab:a3:f1", "grab:a4:f1");
    expect([after.foes[0]!.hull < 50, waits(after)]).toEqual([true, [false, false, true, true, false]]);
  });
  it("from the third turn on enough hands on it end that, and what comes late in the second brings them there", () => {
    const s = press(at(), "grab:a0:f1", "grab:a1:f1", "grab:a2:f1", "grab:a3:f1"), third = end(s), free = third.arms.filter((a) => a.on === null);
    expect([third.turn, ask(third).caught(third.foes[0]!)]).toEqual([3, true]);
    expect(press(third, `grab:${free[0]!.id}:c1`).arms.some((a) => a.waits !== null)).toBe(false);
  });
});

describe("the Successor takes the wreck of another ship that breaks", () => {
  const at = (caught: boolean): State => board({ hand: ["palm:20", "palm:20"], foes: [caught ? { kind: "relief", caught } : "relief", { kind: "picket", hull: 5 }, {}], on: { a0: "f2", ...(caught ? { a1: "f1" } : {}) }, turn: 2 });
  const wrecks = (s: State): readonly string[] => s.things.filter((x) => x.kind === "wreck").map((x) => String(x.of));
  it("out of the hand that broke it, and has its job from then on", () => {
    const s = end(at(false));
    expect([wrecks(s), s.foes[0]?.has.map((x) => x.of)]).toEqual([[], ["picket"]]);
  });
  it("but not while it is caught, though it has the job all the same", () => {
    const s = end(at(true));
    expect([wrecks(s), s.foes[0]?.has.length, s.foes[0]?.memo["job"]]).toEqual([["picket"], 0, "picket"]);
  });
  it("keeps it when it is caught later, and drops it as it breaks", () => {
    const took = end(at(false)), free = took.arms.find((a) => a.on === null && !a.limp)!;
    const held = end({ ...took, arms: took.arms.map((a) => (a.id === free.id ? { ...a, on: "f1", grip: 20 } : a)) });
    expect(held.foes[0]?.has.length).toBe(1);
    const worn = { ...held, foes: held.foes.map((f) => (f.id === "f1" ? { ...f, hull: 1 } : f)) };
    expect([...wrecks(end(worn))].sort()).toEqual(["picket", "relief"]);
  });
});
describe("Champions that are left alone leave a turn later", () => {
  const leaves = (s: State): readonly boolean[] => s.foes.filter((f) => f.kind === "duellist").map((f) => f.acts.some((a) => a.t === "leave"));
  it("shows it for a whole turn, is gone as that turn ends, caught or not, and the fight is won", () => {
    for (const on of [{}, { a1: "f1" }]) {
      const s = end(board({ hand: ["palm:20", "palm:20"], foes: ["duellist", { kind: "picket", hull: 5 }], on: { a0: "f2", ...on } as Readonly<Record<string, string>>, turn: 2 }));
      expect([s.over, s.foes.map((f) => f.kind), leaves(s)]).toEqual([null, ["duellist"], [true]]);
      const gone = end(s);
      expect([gone.over, gone.things.filter((x) => x.of === "duellist").length]).toEqual(["won", 0]);
    }
  });
  it("two of them are alone, too, and one beside any other ship is not", () => {
    expect(leaves(end(board({ hand: ["palm"], foes: ["duellist", "duellist"] })))).toEqual([true, true]);
    for (const other of ["cutter", "relief", "blockship"]) expect([other, ...leaves(end(board({ hand: ["palm"], foes: ["duellist", other] })))]).toEqual([other, false]);
  });
  it("the Successor that has its job does not", () => {
    const s = board({ hand: ["palm"], foes: ["relief"] });
    for (const f of s.foes) f.memo = { ...f.memo, job: "duellist" };
    expect(end(s).foes[0]?.acts.map((a) => a.t)).toEqual(["shot"]);
  });
});
it("the Eclipse puts out a light on its turn though it is caught, and none when it is broken by then", () => {
  const held = (hull: number): State => board({ hand: ["palm:30"], foes: [{ kind: "monitor", hull }, {}], on: { a0: "f1" }, turn: Number(KINDS["monitor"]!.n["every"]), lights: 20 }), on = (hull: number): State => end(held(hull));
  expect([on(83).lights, on(20).lights]).toEqual([19, 20]);
  // It is named with it, for its disc shuts in that moment: nothing said whose doing it was, and the disc stayed where it was (2026-12-24).
  expect((events(held(83), "end") as readonly Seen[]).filter((e) => e.t === "dark").map((e) => e.by)).toEqual(["f1"]);
});

it("on Hard a shutter that a hand holds pulls twice as hard with each turn it is held, and as at first again after a turn without one", () => {
  const meet = (o: { readonly hard?: true }): State => board({ hand: ["palm:99", "palm:1"], foes: ["everythingInItsPlace", "station", "station"], blood: 9999, on: { a0: "f2", a1: "f3" }, ...o });
  let s = meet({ hard: true });
  const pulls = (x: State): number[] => ["f2", "f3"].map((id) => new Fight(K, x).pullOf(x.foes.find((f) => f.id === id)!)), [one = 0] = pulls(s), stays = (x: State): State => ({ ...x, foes: x.foes.map((f) => ({ ...f, hull: f.max })), arms: x.arms.map((a) => (a.id === "a0" ? { ...a, on: "f2", grip: 1 } : a.id === "a1" ? { ...a, on: "f3", grip: 1 } : a)) });
  expect(pulls(stays(end(stays(meet({})))))).toEqual([one, one]);
  s = stays(s); expect(pulls(s)).toEqual([one, one]);
  // A hand too weak to catch it holds it shut as well, and it pulls harder for that one too.
  s = stays(end(s)); expect(pulls(s)).toEqual([2 * one, 2 * one]);
  s = stays(end(s)); expect(pulls(s)).toEqual([4 * one, 4 * one]);
  s = end({ ...s, arms: s.arms.map((a) => (a.id === "a0" ? { ...a, on: null } : a)) }); expect(pulls(s)).toEqual([one, 8 * one]);
});
it("on Hard Absolute breaks a fifth at a time, one in a turn at the most", () => {
  const strong = (x: State): State => ({ ...x, arms: x.arms.map((a) => ({ ...a, on: "f1", grip: 999 })) });
  let s = board({ hand: ["palm:1"], foes: ["everythingInItsPlace", "station"], blood: 9999, hard: true }); const seen: number[] = [];
  for (let i = 0; i < 9 && s.over === null; i++) { s = end(strong(s)); seen.push(s.foes.find((f) => f.kind === "everythingInItsPlace")?.hull ?? 0); }
  expect([seen, s.over]).toEqual([[204, 153, 102, 51, 0], "won"]);
});
