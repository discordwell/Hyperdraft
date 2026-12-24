// Who comes aboard, and the kinds of arm: what a player sees each of them do in a fight, and what each asks for it.

import { describe, expect, it } from "vitest";
import { tongue } from "../content/index.ts";
import { bestFurther, HABITS } from "../players/captain.ts";
import { loose } from "../rules/dice.ts";
import type { RunState } from "../rules/types.ts";
import { ARMS } from "../content/arms.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import { copy, forecast, keys, lay, start, step } from "../fight/engine.ts";
import { tell } from "../fight/words.ts";
import type { Act, Foe, State } from "../fight/types.ts";
import { resultOf } from "../fight/door.ts";
import cut from "../look/faces.json" with { type: "json" };
import { cutFrom } from "../look/faces-from.ts";
import { FACES } from "../look/people.ts";
import { allowed, ask, board, type Board, end, K, night, press, stowKey } from "./board.ts";
import * as run from "./quick.ts";

const POST = { hull: 100, pull: 99 };
const shot = (rib: number, n: number): Act => ({ t: "shot", rib, n });
const shoots = (...acts: Act[]) => ({ ...POST, acts });
const held = (s: State, hand: string): string | null | undefined => s.arms.find((a) => a.id === hand)?.on;
const thing = (s: State, id: string) => s.things.find((x) => x.id === id);
const inHand = (s: State, hand: string) => thing(s, held(s, hand) ?? "");
/** The numbers of the wounds that are there. */
const wounds = (s: State): readonly number[] => s.wounds.map((w) => w.n);
/** The same board with this person on a Lap (the hand a0), or On the Knee. */
const lap = (o: Board, who: string, way = ""): State => board({ ...o, hand: [`lap${way}`, ...o.hand], on: { ...o.on, a0: `q${who}` }, people: [who] });
/** A fight from its first moment, before which some only speak. */
const begin = (o: { people?: string[]; places?: string[]; lights?: number; blood?: number; deck?: string[]; acts?: Act[] }): State => {
  const s = copy(start(K, {
    seed: 3, group: "", act: 1, rank: "fight", foes: ["post"], deck: (o.deck ?? Array.from({ length: 14 }, () => "palm")).map((id) => ({ uid: null, id, way: null })), people: (o.people ?? []).map((id) => ({ id, counts: {} })),
    places: o.places ?? ["plain", "plain", "plain", "plain", "plain"], blood: o.blood ?? 70, max: 70, containers: 0, lights: o.lights ?? 40, city: 0, hits: 1, begins: [], carry: {},
  }));
  (s.foes[0] as Foe).acts = o.acts ?? [];
  return s;
};
/** She wins as this turn ends: the last foe is nearly gone, in this hand. */
const WON = { hull: 1, pull: 99 };

describe("what everybody says", () => {
  it("has its numbers in it, and the two halves apart", () => {
    for (const [id, p] of Object.entries({ ...PEOPLE, ...ARMS })) {
      if (id === "plain") continue;
      const gives = tongue.personGives(id);
      expect(gives, id).toMatch(/^[A-Z][^{}|]+\.$/);
      const rule = "fight" in p ? p.fight : "run" in p ? p.run : undefined;
      expect(rule?.text.replace(/\{[^}]*\}/g, ""), id).not.toMatch(/\d|\b(two|three|four|five|six|seven|eight|nine|ten|twice|third)\b/i);
      const asks = tongue.personAsks(id);
      if (asks !== null) expect(asks, id).toMatch(/^[A-Z][^{}|]+\.$/);
    }
    expect(tongue.personGives("tam")).toBe("Once a fight, as the third turn ends, every ship of theirs is hurt by 9.");
    expect(tongue.personAsks("tam")).toBe("Then hands on ships let go.");
    expect(tongue.personAsks("wilf")).toBeNull();
  });
});

/** What this fight has paid, once it is won. */
const paid = (s: State) => { const r = resultOf(K, s); return { containers: r.containers, wrecks: r.wrecks.map((w) => w.foe) }; };

describe("tam", () => {
  // 2026-12-22: the hands beside it let go first, the ship was free by then, and Hold Still kept nothing.
  it("Hold Still keeps what two hands had caught between them, whichever lets go first, as after a ship that tidies up", () => {
    const [f1, tidies] = [{ ...POST, pull: 14 }, { kind: "wipeYourFeet" }];
    for (const hand of [["palm:9", "holdStill:9"], ["holdStill:9", "palm:9"]]) {
      const tam = end(board({ hand, foes: [f1], on: { a0: "f1", a1: "f1" }, turn: 3, people: ["tam"] })), tidied = end(board({ hand, foes: [f1, tidies], on: { a0: "f1", a1: "f1" }, turn: 2 }));
      for (const s of [tam, tidied]) expect([held(s, "a0") ?? null, held(s, "a1") ?? null, ask(s).caught(s.foes[0]!)], hand.join()).toEqual([null, null, true]);
    }
  });
  const o: Board = { hand: ["palm", "palm"], foes: [POST, { ...POST, hull: 60 }], on: { a0: "f1" }, crates: 1, turn: 3, people: ["tam"] };
  it("hurts them all as the third turn ends, and what is on them lets go", () => {
    const s = night(press(board(o), "grab:a1:c0"));
    expect(s.foes.map((f) => f.hull)).toEqual([100 - 3 - 9, 60 - 9]);
    expect([held(s, "a0"), held(s, "a1")]).toEqual([undefined, "c0"]);
  });
  it("leaves the hands on a foe that he cannot hurt", () => {
    const s = night(board({ ...o, foes: [{ kind: "cable", hull: 6 }, POST] }));
    expect(held(s, "a0")).toBe("f1");
  });
  it("is quiet on every other turn", () => {
    for (const turn of [2, 4]) expect(night(board({ ...o, turn })).foes.map((f) => f.hull)).toEqual([97, 60]);
  });
  it("leaves the wreck of a foe he breaks in the hand that held it", () => {
    expect(inHand(night(board({ ...o, foes: [{ hull: 11, pull: 99 }, POST] })), "a0")?.kind).toBe("wreck");
  });
  it("on a Lap hurts twice; On the Knee nobody lets go", () => {
    const on = { ...o, hand: ["palm"], on: { a1: "f1" } };
    expect(night(lap(on, "tam")).foes.map((f) => f.hull)).toEqual([100 - 3 - 18, 60 - 18]);
    expect(held(night(lap(on, "tam")), "a1")).toBeUndefined();
    expect(held(night(lap(on, "tam", "+metal")), "a1")).toBe("f1");
  });
});

describe("pim", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 1, people: ["pim"] };
  it("lets any hand throw a thing the turn it grabs it, and not a foe", () => {
    expect(press(board(o), "grab:a0:c0", "throw:c0:f1").foes[0]?.hull).toBe(93);
    expect(allowed(press(board({ ...o, people: [] }), "grab:a0:c0"), "throw:c0:f1")).toBe(false);
    expect(allowed(press(board({ ...o, foes: [{ hull: 50, pull: 1 }, POST] }), "grab:a0:f1"), "throw:f1:f2")).toBe(false);
  });
  it("lets any hand stow a wreck the turn it grabs it", () => {
    const at = (people: string[]) => press(board({ ...o, people, things: [{ kind: "wreck", n: 5 }] }), "grab:a1:k2"), s = at(["pim"]), id = s.things.find((x) => x.kind === "wreck")!.id;
    expect(press(s, stowKey(s, id)).arms[1]).toMatchObject({ on: null, limp: false, acted: true, grip: 1 });
    expect(stowKey(at([]), id)).toContain("no hand can");
  });
  it("takes nothing out of a hand: a container is held as long as its grip lasts", () => {
    const s = press(board(o), "grab:a0:c0");
    expect([held(end(s, 2), "a0"), held(end(board({ ...o, on: { a0: "c0" } }), 2), "a0")]).toEqual(["c0", held(end(board({ ...o, on: { a0: "c0" }, people: [] }), 2), "a0")]);
  });
  it("lets her hold a foe for as long as she can", () => {
    expect(held(end(press(board(o), "grab:a0:f1"), 2), "a0")).toBe("f1");
  });
});

describe("ulla", () => {
  // A hand with 1 grip slips as the turn ends.
  const o: Board = { hand: ["palm", "palm", "palm"], foes: [{ ...POST, pull: 5 }, POST], on: { a0: "f1", a1: "f1", a2: "f2" }, people: ["ulla"], deck: Array.from({ length: 9 }, () => "palm") };
  const grip = (s: State, id: string): number => ask(s).gripOn(id);
  it("leaves a line where the first hand slipped, and the fresh hand comes all the same", () => {
    const s = end(board(o), 3);
    expect([s.arms.some((a) => ["a0", "a1", "a2"].includes(a.id)), s.arms.length, grip(s, "f1"), grip(s, "f2")]).toEqual([false, 5, 2, 0]);
    // It squeezes for the two, and never tires.
    const hull = (t: State): number => t.foes[0]?.hull ?? 0;
    expect([hull(s) - hull(end(s)), grip(end(s, 3), "f1")]).toEqual([2, 2]);
  });
  it("counts the lines with the hands towards the pull, and enough of them hold a ship alone", () => {
    const with_ = (lines: number, on: Readonly<Record<string, string>>): State => { const s = board({ ...o, hand: ["palm"], on }); (s.foes[0] as { memo: Record<string, number> }).memo = { lines }; return s; };
    const caught = (s: State): boolean => ask(s).caught(s.foes[0]!);
    expect([caught(with_(2, {})), caught(with_(2, { a0: "f1" })), caught(with_(6, {}))]).toEqual([false, true, true]);
  });
  it("leaves none for a hand that she opens", () => {
    expect(grip(end(press(board(o), "drop:a0", "drop:a1")), "f1")).toBe(0);
  });
});

describe("keepDry", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST], people: ["keepDry"] };
  it("lifts the next one of the stack along, as one of 14", () => {
    const s = press(board({ ...o, crates: 7 }), "grab:a0:c5");
    expect([inHand(s, "a0")?.n, inHand(s, "a0")?.rib, ask(s).back().map((x) => x.id)]).toEqual([14, 0, ["c1", "c2", "c3", "c4", "c6"]]);
    expect(s.arms[0]?.limp).toBe(false);
    expect(press(end(s), `throw:${held(s, "a0")}:f1`).foes[0]?.hull).toBe(86);
  });
  it("takes the top of the nearest stack when there is no next one, and one alone when that is all", () => {
    expect(ask(press(board({ ...o, crates: 5 }), "grab:a0:c4")).back().map((x) => x.id)).toEqual(["c0", "c2", "c3"]);
    expect(inHand(press(board({ ...o, crates: 1 }), "grab:a0:c0"), "a0")?.n).toBe(7);
  });
  it("takes one alone out of the water", () => {
    const s = board({ ...o, crates: 2, things: [{ kind: "crate" }] });
    const adrift = s.things.find((x) => x.left !== null)?.id;
    expect(inHand(press(s, `grab:a0:${adrift}`), "a0")?.n).toBe(7);
  });
  // 2026-12-23: with both lost he saved her nothing in seven hundred fights.
  it("counts both at the end, and has one of them on her back again when they break", () => {
    const s = press(board({ ...o, foes: [WON], crates: 5, on: { a1: "f1" } }), "grab:a0:c4");
    expect(paid(end(s)).containers).toBe(5);
    const ready = press(end(press(board({ ...o, crates: 5 }), "grab:a0:c4")), "end");
    const thrown = press(ready, `throw:${held(ready, "a0")}:f1`);
    expect([ask(ready).back().length, ask(thrown).back().map((x) => x.n), thrown.things.filter((x) => x.left !== null).length]).toEqual([3, [7, 7, 7, 7], 0]);
    expect(paid(thrown).containers).toBe(4);
  });
  it("gives none back for a container that was alone", () => {
    const ready = press(end(press(board({ ...o, crates: 1 }), "grab:a0:c0")), "end");
    expect(paid(press(ready, `throw:${held(ready, "a0")}:f1`)).containers).toBe(0);
  });
});

describe("sixtieth", () => {
  const o: Board = { hand: ["palm", "palm", "palm", "palm"], foes: [shoots(shot(0, 4)), shoots(shot(1, 5))], on: { a0: "f1", a1: "f1" }, people: ["sixtieth"] };
  // 2026-12-22, a stranger: her blood fell by 3 at the end of the first turn all the same. What a caught foe still does, one kept still does not.
  it("has a ship do nothing, not by a graze either, the turn a hand lets go of it, and the board says so", () => {
    const s = press(board({ hand: ["palm"], foes: [{ kind: "tick", acts: [shot(0, 4), { t: "graze", n: 3, always: true }] }], people: ["sixtieth"], blood: 50 }), "grab:a0:f1", "drop:a0");
    expect([night(s).blood, wounds(night(s))[0]]).toEqual([50, 0]);
    expect(tell(K, s, "f1").now).toBe("Does nothing this turn.");
  });
  it("does so while another hand stays on it, and for a hand that goes over to something else", () => {
    expect(wounds(night(press(board(o), "drop:a0")))).toEqual([0, 5, 0, 0, 0]);
    expect(wounds(night(press(board(o), "move:a0:f2")))).toEqual([0, 5, 0, 0, 0]);
  });
  // Every ship once until its number was made smaller (asked for so by the lead, 2026-12-23).
  it("does it for the first two ships in a fight, each of them once", () => {
    const s = end(press(board(o), "drop:a0", "grab:a2:f2", "drop:a2"));
    expect(wounds(s)).toEqual([0, 0, 0, 0, 0]);
    expect(wounds(night(press(s, "drop:a1")))).toEqual([4, 5, 0, 0, 0]);
    const three: Board = { hand: ["palm", "palm", "palm"], foes: [shoots(shot(0, 4)), shoots(shot(1, 5)), shoots(shot(3, 6))], on: { a0: "f1", a1: "f2", a2: "f3" }, people: ["sixtieth"] };
    expect(wounds(night(press(board(three), "drop:a0", "drop:a1", "drop:a2")))).toEqual([0, 0, 0, 6, 0]);
  });
  it("means no throw and no slip, and on a Lap the first two times", () => {
    const flung = press(board({ ...o, foes: [{ ...shoots(shot(0, 4)), caught: true }, shoots(shot(1, 5))], hand: ["sling+metal"], on: { a0: "f1" } }), "throw:f1:f2");
    expect(flung.foes.some((f) => f.still > 0)).toBe(false);
    const slipped = end(board({ ...o, hand: ["palm:1"], on: { a0: "f1" } }));
    expect(wounds(night(slipped))[0]).toBe(8);
    const on: Board = { ...o, on: { a1: "f1", a2: "f1" } };
    expect([lap(on, "sixtieth"), board({ ...on, hand: ["palm", ...o.hand] })].map((s) => wounds(night(press(end(press(s, "drop:a1")), "drop:a2")))[0])).toEqual([0, 4]);
  });
});

describe("lunt", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST, POST], people: ["lunt"] };
  it("gives the first hand on each ship 2 more grip there, for squeezing and for catching", () => {
    expect(night(press(board(o), "grab:a0:f1", "grab:a1:f1")).foes[0]?.hull).toBe(100 - 5 - 3);
    expect(night(press(board(o), "grab:a0:f1", "grab:a1:f2")).foes.map((f) => f.hull)).toEqual([95, 95]);
    const caught = press(board({ ...o, foes: [{ ...POST, pull: 5 }] }), "grab:a0:f1");
    expect(ask(caught).caught(caught.foes[0] as Foe)).toBe(true);
  });
  it("leaves a ship at that: no other hand has it once the first has let go", () => {
    expect(night(press(board(o), "grab:a0:f1", "drop:a0", "grab:a1:f1")).foes[0]?.hull).toBe(97);
  });
  it("adds nothing on a wound or a container, and tires the hand as always", () => {
    expect(ask(press(board({ ...o, crates: 1 }), "grab:a0:c0")).power(board(o).arms[0]!)).toBe(3);
    const s = end(press(board(o), "grab:a0:f1"));
    expect([s.arms.find((a) => a.id === "a0")?.grip, ask(s).gripOn("f1")]).toEqual([2, 4]);
  });
  it("on a Lap gives it twice, and asks for nothing", () => {
    expect(night(press(lap(o, "lunt"), "grab:a1:f1")).foes[0]?.hull).toBe(100 - 7);
    expect(tongue.personAsks("lunt")).toBeNull();
  });
});

describe("bashir", () => {
  it("brings one hand more on the first turn for every eight quarters gone out", () => {
    expect([40, 33, 32, 24, 0].map((lights) => begin({ people: ["bashir"], lights }).arms.length)).toEqual([5, 5, 6, 7, 10]);
    expect(end(begin({ people: ["bashir"], lights: 24 })).arms.length).toBe(5);
  });
});

describe("colin", () => {
  it("closes the largest wound by the number of the turn, before it bleeds", () => {
    const o: Board = { hand: ["palm"], foes: [POST], wounds: { 0: 3, 2: 10 }, turn: 4 };
    const s = night(board({ ...o, people: ["colin"] }));
    expect([wounds(s), s.blood]).toEqual([[3, 0, 6, 0, 0], 61]);
    expect(wounds(night(lap(o, "colin")))).toEqual([3, 0, 2, 0, 0]);
  });
  it("closes one that a hand holds, but leaves a corked one as it is, and then no other either", () => {
    const o: Board = { hand: ["palm"], foes: [POST], wounds: { 1: 9, 2: 20 }, on: { a0: "w2" }, turn: 4, people: ["colin"] };
    // The hand squeezes it by 3 first.
    expect(wounds(night(board(o)))).toEqual([0, 9, 13, 0, 0]);
    expect(wounds(night(board({ ...o, hand: ["cork"] })))).toEqual([0, 9, 20, 0, 0]);
  });
});

describe("petty", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [shoots(shot(1, 9))], people: ["petty"] };
  const boxes = (s: State) => s.things.filter((x) => x.kind === "crate").map((x) => [x.n, x.rib]);
  it("pays for the first wound on each rib with a container as large, in front of that rib", () => {
    let s = night(board(o));
    expect([wounds(s), boxes(s)]).toEqual([[0, 9, 0, 0, 0], [[9, 1]]]);
    // The next blow there breaks it, and nothing is paid for that rib again.
    s = night(end(board(o)));
    expect([wounds(s)[1], boxes(s)]).toEqual([9, []]);
    expect(boxes(night(end(end(board(o)))))).toEqual([]);
  });
  it("pays for a wound that is there already with nothing, and for one of our own making like any other", () => {
    expect(boxes(night(board({ ...o, foes: [POST], wounds: { 0: 8 } })))).toEqual([]);
    const f = ask(board({ ...o, foes: [POST] }));
    f.wound(3, 5);
    expect(boxes(f.s)).toEqual([[5, 3]]);
  });
  it("takes back what is left of them when the fight ends, but not for a hand On the Knee", () => {
    const pays = (o: Board): number => { let s = end(board(o)); const box = s.things.find((x) => x.kind === "crate")?.id as string; s = end(press(s, `grab:a1:${box}`, "grab:a2:f1")); expect(s.over).toBe("won"); return s.things.filter((x) => x.kind === "crate" && x.memo["pays"] !== 0).length; };
    const won: Board = { ...o, hand: ["lap", "palm", "palm"], foes: [{ ...shoots(shot(1, 9)), hull: 1 }] };
    expect(pays(won)).toBe(0);
    expect(pays({ ...won, hand: ["lap+metal", "palm", "palm"], on: { a0: "qpetty" } })).toBeGreaterThan(0);
  });
});

describe("luis", () => {
  it("brings a hand that slips back the next turn, stronger for the rest of the fight", () => {
    const o: Board = { hand: ["palm", "palm"], foes: [POST], on: { a0: "f1" }, people: ["luis"] };
    const s = end(board({ ...o, deck: Array.from({ length: 9 }, () => "palm") }), 3);
    const back = s.arms.find((a) => a.id === "a0");
    expect([back?.on, back?.grip, back?.plus, allowed(s, "grab:a0:f1")]).toEqual([null, 5, 2, true]);
    // It is one of the five.
    expect(s.arms.length).toBe(5);
    // Once more round, and it has 2 more again.
    expect(end(press(s, "grab:a0:f1"), 5).arms.find((a) => a.id === "a0")?.grip).toBe(7);
    expect(night(press(board(o), "drop:a0")).gone.find((c) => c.id === "a0")?.plus).toBe(0);
  });
});

// Given back the next turn, a Ship Hook had one ship caught for a whole fight (2026-12-23).
describe.each([["luis", 3], ["usher", 1]] as const)("a Ship Hook that %s gives back", (who, grip) => {
  it("is no use for a turn, and then has its full grip", () => {
    const s = end(board({ hand: ["coatHooks"], foes: [POST], on: { a0: "f1" }, people: [who], deck: Array.from({ length: 9 }, () => "palm") }));
    const hook = (t: State) => t.arms.find((a) => a.id === "a0");
    expect([hook(s)?.on, hook(s)?.grip, allowed(s, "grab:a0:f1")]).toEqual([null, grip, false]);
    expect([hook(end(s))?.grip, allowed(end(s), "grab:a0:f1")]).toEqual([grip, true]);
  });
});

describe("agnieszka", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST], wounds: { 0: 10, 2: 4, 4: 1 }, people: ["agnieszka"] };
  it("lets no wound bleed that a hand is on, however large it is and however weak the hand", () => {
    expect(night(board(o)).blood).toBe(70 - 15);
    const s = press(board({ ...o, hand: ["palm:1"] }), "grab:a0:w0");
    expect([night(s).blood, wounds(night(s))[0]]).toEqual([70 - 5, 9]);
    expect(night(press(board(o), "grab:a0:w0", "grab:a1:w2")).blood).toBe(70 - 1);
  });
  it("lets it bleed again once the hand is off it", () => {
    const s = end(press(board(o), "grab:a0:w0"));
    expect([s.blood, night(press(s, "drop:a0")).blood]).toEqual([70 - 5, 70 - 5 - 7 - 5]);
  });
  it("asks for nothing", () => expect(tongue.personAsks("agnieszka")).toBeNull());
});

describe("abernathys", () => {
  it("put the smallest thing adrift back on her stacks, as a container", () => {
    const o: Board = { hand: ["palm"], foes: [POST], things: [{ kind: "wreck", n: 9 }, { kind: "wreck", n: 4 }, { kind: "shell", n: 2 }] };
    const stowed = (s: State) => night(s).things.filter((x) => x.home !== null).map((x) => [x.kind, x.n]);
    expect(stowed(board({ ...o, people: ["abernathys"] }))).toEqual([["crate", 7]]);
    expect(stowed(lap(o, "abernathys"))).toEqual([["crate", 7], ["crate", 7]]);
    expect(stowed(lap(o, "abernathys", "+metal"))).toEqual([["wreck", 4], ["wreck", 9]]);
    // With no cubicle free it goes on drifting (2026-12-23: words brought it in all the same).
    expect(stowed(board({ ...o, cubicles: [0], crates: 1, people: ["abernathys"] }))).toEqual([["crate", 7]]);
  });
});

describe("ngaire", () => {
  const o: Board = { hand: ["palm", "palm", "palm"], foes: [POST], crates: 1, on: { a0: "c0" }, people: ["ngaire"], things: [{ kind: "wreck", n: 5, of: "pike", in: "a1" }, { kind: "wreck", n: 9, of: "oyster" }] };
  const numbers = (s: State) => s.things.map((x) => x.n);
  it("has all that a hand holds grow by 4 as the turn ends, and nothing else", () => {
    const s = board(o);
    expect([numbers(s), numbers(night(s))]).toEqual([[7, 5, 9], [11, 9, 9]]);
    expect(numbers(night(board({ ...o, people: [] })))).toEqual([7, 5, 9]);
  });
  it("does it before a ship strikes, and once for two hands on the same", () => {
    expect(thing(night(board({ ...o, foes: [shoots(shot(0, 9))], on: { a0: "c0", a2: "c0" }, things: [] })), "c0")?.n).toBe(2);
  });
  it("pays for no more than it was", () => {
    expect(paid(night(board({ ...o, foes: [WON], on: { a0: "c0", a2: "f1" }, things: [] }))).containers).toBe(1);
  });
});

describe("lucian", () => {
  const o: Board = { hand: ["palm", "palm", "palm"], foes: [shoots(shot(0, 4)), shoots(shot(1, 5)), shoots(shot(2, 6), shot(3, 1))], people: ["lucian"] };
  it("has every ship strike the first one she grabs, for that turn", () => {
    const s = press(board(o), "grab:a0:f1", "grab:a1:f2"), t = night(s);
    expect([wounds(t), t.foes.map((f) => f.hull)]).toEqual([[0, 0, 0, 0, 0], [100 - 3 - 4 - 5 - 6 - 1, 97, 100]]);
    expect(wounds(night(end(s)))).toEqual([4, 5, 6, 1, 0]);
  });
  it("does it for one ship in a fight, though the hand lets go", () => {
    expect(night(press(board(o), "grab:a0:f1", "drop:a0", "grab:a1:f2")).foes.map((f) => f.hull)).toEqual([100 - 4 - 5 - 6 - 1, 97, 100]);
    expect(wounds(night(press(end(press(board(o), "grab:a0:f1", "drop:a0")), "grab:a1:f2")))).toEqual([4, 5, 6, 1, 0]);
  });
  it("has a ship that is alone strike itself, but not one that is caught, and on a Lap twice", () => {
    const alone: Board = { ...o, foes: [shoots(shot(0, 4))] };
    const s = night(press(board(alone), "grab:a0:f1"));
    expect([wounds(s)[0], s.foes[0]?.hull]).toEqual([0, 100 - 3 - 4]);
    expect(night(press(board({ ...alone, foes: [{ ...shoots(shot(0, 4)), pull: 3 }] }), "grab:a0:f1")).foes[0]?.hull).toBe(100 - 3);
    expect(night(press(lap(o, "lucian"), "grab:a1:f1")).foes[0]?.hull).toBe(100 - 3 - 2 * (4 + 5 + 6 + 1));
  });
});

describe("fatoumata", () => {
  it("has one more place", () => {
    expect(begin({ people: ["fatoumata"] }).arms.length).toBe(6);
  });
  it("takes the smallest wreck, in a hand or in a cubicle, and no container", () => {
    const o: Board = { hand: ["palm", "palm", "palm"], foes: [WON], on: { a0: "f1" }, things: [{ kind: "crate", n: 1, in: "a1" }, { kind: "wreck", n: 7, of: "pike", in: "a2" }], people: ["fatoumata"] };
    // The last foe leaves a wreck of 6 in a0.
    expect(paid(end(board(o)))).toEqual({ containers: 1, wrecks: ["pike"] });
    const s = board({ ...o, things: [{ kind: "wreck", n: 3, of: "pike", in: "a2" }], cubicles: [0] });
    expect(paid(end(press(s, `stow:${s.things[0]!.id}:0`)))).toEqual({ containers: 0, wrecks: ["post"] });
  });
});

describe("warden", () => {
  const o: Board = { hand: ["palm"], foes: [shoots(shot(2, 5), shot(2, 6), shot(1, 3))], crates: 1 };
  it("stops the first shot at the middle rib each turn", () => {
    const s = board({ ...o, people: ["warden"] });
    expect(wounds(night(s))).toEqual([0, 3, 6, 0, 0]);
    expect(wounds(night(end(s)))[2]).toBe(12);
    expect(wounds(night(lap(o, "warden")))).toEqual([0, 3, 0, 0, 0]);
  });
  it("lets nothing of hers stand there", () => {
    expect(allowed(press(board({ ...o, people: ["warden"] }), "grab:a0:c0"), "put:c0:2")).toBe(false);
    expect(allowed(press(board({ ...o, people: ["warden"] }), "grab:a0:c0"), "put:c0:3")).toBe(true);
    // Where the most comes: at the middle rib if it may stand there.
    expect([press(board({ ...o, people: ["warden"] }), "grab:a0:c0"), press(lap(o, "warden", "+metal"), "grab:a1:c0")].map((s) => s.things.find((x) => x.id === "c0")?.rib)).toEqual([1, 2]);
    const five = press(board({ ...o, crates: 5, people: ["warden"] }), "grab:a0:c4");
    expect([held(five, "a0"), ask(five).front(2)]).toEqual(["c4", undefined]);
  });
});

describe("sunny", () => {
  const won = (turn: number): State => end(board({ hand: ["palm"], foes: [WON], on: { a0: "f1" }, turn, people: ["sunny"] }));
  it("pays two for a fight won by the end of the third turn, and takes one for one that is not won by the end of the sixth", () => {
    expect([1, 3, 4, 6, 7].map((turn) => won(turn).earned)).toEqual([[{ v: "containers", n: 2 }], [{ v: "containers", n: 2 }], [], [], [{ v: "pay", n: 1 }]]);
  });
});

describe("junho", () => {
  const four: Board = { hand: ["palm", "palm", "palm", "palm"], foes: [POST], crates: 2, on: { a0: "c0", a1: "c1" }, people: ["junho"] };
  it("catches everything that would drift, each in an empty hand that can throw it at once", () => {
    const s = press(press(board(four), "drop:a0"), "drop:a1");
    expect([held(s, "a2"), held(s, "a3"), ask(s).adrift()]).toEqual(["c0", "c1", []]);
    expect([allowed(s, "throw:c0:f1"), allowed(s, "throw:c1:f1")]).toEqual([true, true]);
  });
  it("puts the wreck of the ship a throw breaks into an empty hand, which throws it at the next ship in the same turn, and so on, as his card says", () => {
    let s = board({ hand: ["palm", "palm", "palm"], foes: [{ hull: 6, pull: 99 }, { hull: 5, pull: 99 }, POST], crates: 1, on: { a0: "c0" }, turn: 2, people: ["junho"] });
    for (const [key, hand] of [["throw:c0:f1", "a1"], ["throw:k4:f2", "a2"]] as const) { s = press(s, key); expect(inHand(s, hand)?.kind).toBe("wreck"); }
    // Each wreck was a 6, and is 5 larger.
    expect(press(s, `throw:${held(s, "a2")}:f3`).foes.map((f) => f.hull)).toEqual([100 - 11]);
    expect(tongue.personGives("junho")).toContain("grows by 5 and lands in an empty hand, which can throw it at once");
  });
  it("catches the same one once a turn, on a Lap twice, and next turn again", () => {
    const s = press(press(board(four), "drop:a0"), "drop:a2");
    expect([held(s, "a3"), ask(s).adrift().map((x) => x.id), thing(s, "c0")?.n]).toEqual([null, ["c0"], 7 + 5]);
    const t = end(press(board(four), "drop:a0"));
    expect(ask(press(t, "drop:a2")).adrift()).toEqual([]);
    let l = lap({ hand: ["palm", "palm", "palm", "palm"], foes: [POST], crates: 1, on: { a1: "c0" } }, "junho");
    for (const hand of ["a1", "a2"]) l = press(l, `drop:${hand}`);
    expect([held(l, "a3"), thing(l, "c0")?.n]).toEqual(["c0", 7 + 10]);
    expect(ask(press(l, "drop:a3")).adrift()).toHaveLength(1);
  });
  it("gives it to a hand that has let go already, when there is no other, but not to the one just opened to be rid of it", () => {
    const s = press(board({ hand: ["palm", "palm"], foes: [{ hull: 7, pull: 99 }, POST], crates: 1, on: { a0: "c0", a1: "c0" }, turn: 2, people: ["junho"] }), "throw:c0:f1");
    // The wreck of the foe the container broke. It is held, and not thrown before the next turn.
    expect([inHand(s, "a0")?.kind, allowed(s, `throw:${held(s, "a0")}:f2`)]).toEqual(["wreck", false]);
    expect(allowed(end(s), `throw:${held(s, "a0")}:f2`)).toBe(true);
    expect(ask(press(board({ hand: ["palm"], foes: [POST], crates: 1, on: { a0: "c0" }, people: ["junho"] }), "drop:a0")).adrift()).toHaveLength(1);
  });
  it("catches what slips as the turn ends too, and lets it drift when every hand is full or has slipped", () => {
    const o: Board = { hand: ["palm:1", "palm"], foes: [POST], crates: 1, on: { a0: "c0" }, people: ["junho"] };
    expect(held(night(board(o)), "a1")).toBe("c0");
    expect(ask(night(board({ ...o, hand: ["palm:1"] }))).adrift()).toHaveLength(1);
    expect(ask(night(board({ ...o, crates: 2, on: { a0: "c0", a1: "c1" } }))).adrift()).toHaveLength(1);
  });
  // Letting go costs nothing, and what he gives may be let go of again: with every part, every kind of ship and one more person beside him, a turn must run out of things to do.
  it("ends, whatever she lets go of and throws", () => {
    const parts = Object.keys(PARTS), ships = Object.keys(KINDS), others = Object.entries(PEOPLE).flatMap(([id, p]) => ("fight" in p && id !== "junho" ? [id] : []));
    let boards = 0, caught = 0;
    for (let seed = 1; seed <= 240; seed++) {
      const d = loose(seed), of = <T,>(l: readonly T[]): T => l[Math.floor(d() * l.length)] as T, some = <T,>(most: number, one: () => T): T[] => Array.from({ length: Math.floor(d() * (most + 1)) }, one);
      let s: State;
      try {
        s = board({
          hand: ["palm", "palm", ...some(5, () => (d() < 0.35 ? "palm" : `${of(parts)}${of(["", "+own", "+metal", "+both"])}`))], deck: some(6, () => of(parts)), people: ["junho", ...(d() < 0.6 ? [of(others)] : [])], crates: Math.floor(d() * 6),
          foes: ["picket", ...some(3, () => (d() < 0.5 ? { hull: 1 + Math.floor(d() * 9), pull: 1 + Math.floor(d() * 6) } : of(ships)))], things: some(3, () => ({ kind: of(["wreck", "shell", "crate", "plate", "gun"] as const), n: 1 + Math.floor(d() * 9) })), turn: 2 + Math.floor(d() * 3), seed,
        });
      } catch { continue; /* a part that has no place on this board */ }
      boards++;
      let acts = 0;
      // Standing a container before another rib and changing seats are free and can be done for ever; that is not his.
      for (; acts < 200 && s.over === null; acts++) {
        const all = keys(K, s).filter((k) => !/^(put|sit|end)/.test(k)), opens = all.filter((k) => /^(drop|throw)/.test(k));
        if (all.length === 0) break;
        const r = step(K, s, of(opens.length > 0 && d() < 0.8 ? opens : all));
        caught += (r.events as readonly { readonly t: string; readonly id?: string }[]).filter((e) => e.t === "person" && e.id === "junho").length; s = r.state;
      }
      expect(acts, `seed ${seed}`).toBeLessThan(200);
    }
    expect([boards > 150, caught > 150]).toEqual([true, true]);
  });
});

describe("wiebke", () => {
  const o: Board = { hand: ["palm", "palm", "palm"], foes: [{ hull: 5, pull: 99 }, POST], on: { a0: "f1", a1: "f1" } };
  it("leaves a wreck in each of two hands, half as large", () => {
    const s = night(board({ ...o, people: ["wiebke"] }));
    expect(["a0", "a1"].map((a) => [inHand(s, a)?.kind, inHand(s, a)?.n])).toEqual([["wreck", 3], ["wreck", 3]]);
  });
  it("leaves one, whole, when one hand held it", () => {
    const s = night(board({ ...o, on: { a0: "f1" }, foes: [{ hull: 3, pull: 99 }, POST], people: ["wiebke"] }));
    expect(s.things.map((x) => x.n)).toEqual([6]);
  });
  it("On the Knee both are whole", () => {
    const s = night(lap({ ...o, on: { a1: "f1", a2: "f1" } }, "wiebke", "+metal"));
    expect(s.things.map((x) => x.n)).toEqual([6, 6]);
  });
});

describe("norm", () => {
  const o: Board = { hand: ["palm", "palm", "palm", "palm"], foes: [{ ...POST, hull: 50 }, { ...POST, hull: 60 }], crates: 1, on: { a0: "c0", a1: "f1", a2: "f1", a3: "f2" }, people: ["norm"] };
  const thrown = (s: State, key: string) => press(s, key).foes.map((f) => f.hull);
  it("shoves the ship a throw hits into the hands that hold it, and they squeeze again as the turn ends", () => {
    const s = press(board(o), "throw:c0:f1");
    expect(s.foes.map((f) => f.hull)).toEqual([50 - 7 - 3 - 3, 60]);
    expect(night(s).foes.map((f) => f.hull)).toEqual([50 - 7 - 3 - 3 - 3 - 3, 60 - 3]);
  });
  it("does so for a hit, and for what a part does to a ship from outside", () => {
    expect(thrown(board({ ...o, hand: ["palm+metal", "palm", "palm", "palm"], on: { a1: "f1", a2: "f1", a3: "f2" } }), "strike:a0:f1")).toEqual([50 - 9 - 3 - 3, 60]);
    const gun = board({ ...o, hand: ["sorryGun", "palm", "palm", "palm"], on: { a0: "f2", a1: "f1", a2: "f1", a3: "c0" } });
    expect(press(gun, "drop:a3").foes.map((f) => f.hull)).toEqual([50 - 3 - 3 - 3, 60]);
  });
  it("shoves both ships that a Pair Line ties together, each once", () => {
    const s = press(board({ ...o, hand: ["palm+metal", "halfABridge", "palm"], on: { a1: "f1", a2: "f2" }, crates: 0 }), "strike:a0:f1");
    expect(s.foes.map((f) => f.hull)).toEqual([50 - 9 - 3, 60 - 9 - 3 - 3]);
  });
  // Its mirrors' every turn made the last fight a short one (2026-12-23).
  it("shoves the shutters of Absolute and never Absolute itself, whatever hurts it", () => {
    const at = (people: readonly string[], key: string | null) => { const s = board({ hand: ["palm", "palm", "palm"], foes: ["everythingInItsPlace", "station"], crates: 1, on: { a0: "c0", a1: "f1", a2: "f2" }, city: 9, turn: 2, people }); return (key === null ? end(s) : press(s, key)).foes.slice(0, 2).map((f) => f.hull); };
    expect(at(["norm"], "throw:c0:f1")).toEqual(at([], "throw:c0:f1"));
    expect(at(["norm"], null)).toEqual(at([], null));
    const [whole, shut] = at([], "throw:c0:f2") as [number, number];
    expect(at(["norm"], "throw:c0:f2")).toEqual([whole, shut - 3]);
  });
  it("adds nothing for a ship that no hand holds, nor to a squeeze", () => {
    expect(thrown(board({ ...o, on: { a0: "c0", a3: "f2" } }), "throw:c0:f1")).toEqual([43, 60]);
    expect(night(board(o)).foes.map((f) => f.hull)).toEqual([44, 57]);
  });
  it("leaves the wreck of a ship that breaks so in the strongest hand on it", () => {
    const s = press(board({ ...o, foes: [{ ...POST, hull: 11 }, { ...POST, hull: 60 }] }), "throw:c0:f1");
    expect(s.foes.map((f) => f.hull)).toEqual([60]);
    expect(s.things.map((x) => x.kind)).toEqual(["wreck"]);
  });
  it("on a Lap has them squeeze twice", () => {
    expect(thrown(lap({ ...o, on: { a1: "c0", a2: "f1" } }, "norm"), "throw:c0:f1")).toEqual([50 - 7 - 3 - 3, 60]);
  });
});

describe("bernadette", () => {
  const palms = Array.from({ length: 12 }, () => "palm");
  const o: Board = { hand: ["palm", "palm", "palm"], deck: palms, foes: [shoots(shot(0, 4)), { ...shoots(shot(1, 5)), hull: 60 }], people: ["bernadette"] };
  const isCaught = (s: State, id: string) => ask(s).caught(s.foes.find((f) => f.id === id) as Foe);
  it("has the first ship caught for as long as that hand holds it, though it is alone", () => {
    let s = press(board({ ...o, foes: [shoots(shot(0, 4))] }), "grab:a0:f1"), turns = 0;
    for (; held(s, "a0") === "f1"; s = end(s)) { expect([isCaught(s, "f1"), wounds(s)[0]]).toEqual([true, 0]); turns++; }
    // As long as a palm holds.
    expect([turns, isCaught(s, "f1"), wounds(night(s))[0]]).toEqual([3, false, 4]);
  });
  it("lets it go free while another hand is on it, too", () => {
    const s = press(board({ ...o, foes: [shoots(shot(0, 4))] }), "grab:a0:f1", "grab:a1:f1");
    expect([isCaught(s, "f1"), isCaught(press(s, "drop:a1"), "f1"), isCaught(press(s, "drop:a0"), "f1")]).toEqual([false, true, false]);
  });
  it("throws it at another in the same turn, whole", () => {
    const s = press(board(o), "grab:a0:f2", "throw:f2:f1");
    expect(s.foes.map((f) => f.hull)).toEqual([40]);
    expect(allowed(press(board({ ...o, people: [] }), "grab:a0:f2"), "throw:f2:f1")).toBe(false);
  });
  it("does it for one ship in a fight, and for that hand", () => {
    const s = press(board(o), "grab:a0:f1", "grab:a1:f2");
    expect([isCaught(s, "f1"), isCaught(s, "f2"), allowed(s, "throw:f2:f1")]).toEqual([true, false, false]);
    expect(isCaught(press(s, "drop:a0", "grab:a2:f1"), "f1")).toBe(false);
  });
  // 2026-12-22, the first stranger: she was spent on a cable, which nothing can catch, and the place was gone all the same.
  it("is not spent on a ship that nothing can catch", () => {
    const s = press(board({ ...o, foes: [{ kind: "greaser" }, shoots(shot(1, 5))] }), "grab:a0:f1");
    expect(isCaught(press(s, "grab:a1:f2"), "f2")).toBe(true);
  });
  it("on a Lap holds the first two", () => {
    expect(wounds(night(press(lap(o, "bernadette"), "grab:a1:f1", "grab:a2:f2")))).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("usher", () => {
  it("keeps the first hand that slips, rested, beside as many new ones as ever, and none that is let go", () => {
    const o: Board = { hand: ["palm", "palm:1", "palm:1"], deck: Array.from({ length: 14 }, () => "palm"), foes: [POST], on: { a0: "f1", a1: "f1", a2: "f1" }, people: ["usher"] };
    const s = end(press(board(o), "drop:a0"));
    expect(s.arms.find((a) => a.id === "a1")).toMatchObject({ on: null, grip: 1, limp: false, acted: false });
    expect([s.arms.some((a) => a.id === "a0" || a.id === "a2"), s.arms.length]).toEqual([false, 1 + 5]);
    // For that one turn.
    expect(end(s).arms.length).toBe(5);
  });
  it("asks for nothing", () => expect(tongue.personAsks("usher")).toBeNull());
});

describe("wilf", () => {
  it("brings the first thing thrown each turn back, half as large", () => {
    const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 2, on: { a0: "c0", a1: "c1" }, people: ["wilf"] };
    const s = press(board(o), "throw:c0:f1");
    expect([s.foes[0]?.hull, inHand(s, "a0")?.kind, inHand(s, "a0")?.n]).toEqual([93, "crate", 3]);
    const t = press(s, "throw:c1:f1");
    expect([held(t, "a1"), t.things.length]).toEqual([null, 1]);
    expect(inHand(press(end(s), `throw:${held(s, "a0")}:f1`), "a0")?.n).toBe(1);
  });
});

describe("maud", () => {
  const o: Board = { hand: ["palm", "greatArm", "palm", "palm"], foes: [POST, { ...POST, hull: 50 }], crates: 2, on: { a3: "c1" }, people: ["maud"] };
  it("has each empty hand hit the weakest for half its grip, one that threw as well", () => {
    // The Great Arm and the palm that did nothing, and the one that threw.
    expect(night(press(board(o), "grab:a0:c0", "throw:c1:f1")).foes.map((f) => f.hull)).toEqual([93, 50 - 4 - 2 - 2]);
  });
  it("leaves the hands alone that hold, and hits twice on a Lap", () => {
    expect(night(board({ ...o, hand: ["palm"], on: { a0: "c0" } })).foes.map((f) => f.hull)).toEqual([100, 50]);
    expect(night(lap({ ...o, hand: ["palm"], on: {} }, "maud")).foes.map((f) => f.hull)).toEqual([100, 46]);
  });
});

describe("ifeoma", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [shoots(shot(2, 5), { t: "graze", n: 2, always: true }), shoots(shot(0, 3))], on: { a0: "f1" }, people: ["ifeoma"] };
  it("has no ship act on a turn on which no hand did, and what holds squeezes on", () => {
    const s = night(board({ ...o, foes: [shoots(shot(2, 5)), shoots(shot(0, 3))] }));
    expect([wounds(s), s.foes[0]?.hull]).toEqual([[0, 0, 0, 0, 0], 97]);
    expect(wounds(night(press(board({ ...o, foes: [shoots(shot(2, 5)), shoots(shot(0, 3))] }), "grab:a1:f1")))).toEqual([3, 0, 5, 0, 0]);
  });
  it("calls letting go no act", () => {
    expect(wounds(night(press(board({ ...o, foes: [shoots(shot(2, 5))] }), "drop:a0")))[2]).toBe(0);
  });
  it("has no wound bleed on such a turn, and all of them on the next", () => {
    const bled = (s: State): number => s.blood - end(s).blood;
    const s = board({ hand: ["palm", "palm"], foes: [POST], wounds: { 2: 9 }, people: ["ifeoma"] }), whole = board({ hand: ["palm", "palm"], foes: [POST], people: ["ifeoma"] });
    expect(bled(s)).toBe(bled(whole));
    expect(bled(press(s, "grab:a0:f1"))).toBe(bled(whole) + 9);
    expect(bled(end(s, 2))).toBe(bled(end(whole, 2)) + 9);
  });
  // Asked for so by the lead, 2026-12-23: every other turn was a rest while it could be had every other turn.
  it("does it on the first two such turns of a fight, whenever they come, and on a Lap on one more", () => {
    const quiet = (s: State, acts: readonly string[] = []): boolean[] => { const out: boolean[] = []; for (let i = 0; i < 5; i++) { const t = end(acts[i] ? press(s, acts[i] as string) : s); out.push((t.wounds[2]?.n ?? 0) === (s.wounds[2]?.n ?? 0)); s = t; } return out; };
    const alone: Board = { hand: ["coldHands"], foes: [shoots(shot(2, 5))], on: { a0: "f1" }, blood: 9999, people: ["ifeoma"] };
    expect(quiet(board(alone))).toEqual([true, true, false, false, false]);
    // A turn with an act is not one of the two.
    expect(quiet(board({ ...alone, hand: ["coldHands", "coldHands"] }), ["grab:a1:f1"])).toEqual([false, true, true, false, false]);
    const on = (way: string): State => board({ ...alone, hand: ["coldHands", `lap${way}`, "coldHands"], on: { a0: "f1", a1: "qifeoma", a2: "a1" } });
    expect(quiet(on(""))).toEqual([true, true, true, false, false]);
  });
});

/** She is there, with these people aboard and this much of everything. */
const inRun = (at: RunState["place"]["at"], who: string, o: Partial<RunState> = {}): RunState => ({ ...run.find((s) => s.place.at === at && s.asks.length === 0 && s.lights > 20), people: [{ id: who, counts: {} }], ...o });

describe("esperanza", () => {
  it("gives a part that grows further a twin that has not grown", () => {
    const s = inRun("quiet", "esperanza");
    const [c] = s.deck;
    const after = run.press(s, "further", `pick:${c?.uid}`, "way:own");
    expect(after.deck.length).toBe(s.deck.length + 1);
    expect(after.deck.at(-1)).toMatchObject({ id: c?.id, level: 0, way: null });
    expect(run.press({ ...s, people: [] }, "further", `pick:${c?.uid}`, "way:own").deck.length).toBe(s.deck.length);
    // It takes a rack: with none empty she says what goes overboard for it.
    const joined = s.deck.filter((x) => x.from !== "start").length;
    const full = run.press({ ...s, racks: joined + 5, containers: 5 }, "further", `pick:${c?.uid}`, "way:own");
    expect(full.asks).toMatchObject([{ ask: "room", card: { id: c?.id, level: 0 } }]);
    expect(full.deck.length).toBe(s.deck.length);
    const made = run.press(full, "over:container");
    expect(made.containers).toBe(4);
    expect(made.deck.at(-1)).toMatchObject({ id: c?.id, level: 0, way: null });
  });

  /** She has just said yes to her, and another arm waits to be chosen. */
  const comes = (o: Partial<RunState> = {}): { before: RunState; after: RunState } => {
    const seam = run.find((s) => s.place.at === "seam" && s.asks[0]?.ask === "aboard" && s.asks.length > 1);
    const before = { ...seam, people: [], racks: 30, ...o, asks: [{ ...seam.asks[0], who: ["esperanza"] }, ...seam.asks.slice(1)] as RunState["asks"] };
    return { before, after: run.press(before, "yes:esperanza") };
  };
  const grown = (s: RunState): RunState["deck"] => s.deck.map((c) => ({ ...c, level: 1, way: "own" }));

  it("lets a hand grow further as she comes aboard, before the arm is chosen, and gives its second one", () => {
    const { before, after } = comes();
    const [c] = before.deck;
    expect(after.asks.map((a) => a.ask)).toEqual(["further", ...before.asks.slice(1).map((a) => a.ask)]);
    // It is hers to give, not to take or leave.
    expect(run.quick.legal(after).map((a) => a.do)).not.toContain("back");
    const born = run.press(after, `pick:${c?.uid}`, "way:metal");
    expect(born.deck.find((x) => x.uid === c?.uid)).toMatchObject({ level: 1, way: "metal" });
    expect(born.deck.slice(before.deck.length)).toMatchObject([{ id: c?.id, level: 0, way: null }]);
    expect(born.asks).toEqual(before.asks.slice(1));
    expect([born.day, born.lights]).toEqual([before.day, before.lights]);
  });

  it("comes aboard all the same when no hand can grow further", () => {
    const { before, after } = comes({ deck: grown(comes().before) });
    expect(after.people.map((p) => p.id)).toEqual(["esperanza"]);
    expect([after.deck, after.asks]).toEqual([before.deck, before.asks.slice(1)]);
  });

  it("asks what goes overboard for the second one when no rack is empty", () => {
    const joined = comes().before.deck.filter((x) => x.from !== "start").length;
    const { before, after } = comes({ racks: joined + 3, containers: 3 });
    const [c] = before.deck, full = run.press(after, `pick:${c?.uid}`, "way:own");
    expect(full.asks.map((a) => a.ask)).toEqual(["room", ...before.asks.slice(1).map((a) => a.ask)]);
    const born = run.press(full, "over:container");
    expect([born.containers, born.deck.length, born.asks]).toEqual([2, before.deck.length + 1, before.asks.slice(1)]);
  });

  // 2026-12-23: the second one made it worth the while to grow a hand the way it had grown already, and the bench stopped on a key that is not allowed.
  it("has the test player grow a grown hand the other way", () => {
    const s = inRun("quiet", "esperanza"), both = { ...s, racks: 30, people: [{ id: "obuya", counts: {} }, ...s.people], deck: grown(s) };
    expect(bestFurther(both, HABITS)?.way).toBe("metal");
  });

  it("with Doctor Weight aboard asks for no grown hand as she comes, and in quiet water gives a second one that is grown the first way", () => {
    const weight = [{ id: "obuya", counts: {} }], all = grown(comes().before), one = all.map((c, i) => (i === 0 ? { ...c, level: 0 as const, way: null } : c));
    expect(comes({ people: weight, deck: all }).after.asks.map((a) => a.ask)).not.toContain("further");
    expect(run.quick.legal(comes({ people: weight, deck: one }).after).map((a) => a.key)).toEqual([`pick:${one[0]?.uid}`]);
    const s = inRun("quiet", "esperanza"), [c] = s.deck, both = { ...s, racks: 30, people: [...weight, ...s.people] };
    const once = run.press(both, "further", `pick:${c?.uid}`, "way:own"), twice = run.press(once, "further", `pick:${c?.uid}`, "way:metal");
    expect(twice.deck.slice(s.deck.length)).toMatchObject([{ id: c?.id, level: 0, way: null }, { id: c?.id, level: 1, way: "own" }]);
  });
});

describe("szabo", () => {
  it("strips the wreck she eats, and she eats half", () => {
    const won = { ...run.press(inRun("fight", "szabo"), "f:hold"), blood: 30, containers: 3 };
    const eaten = run.press(won, "eat:0"), usual = run.press({ ...won, people: [] }, "eat:0");
    expect([eaten.containers, usual.containers]).toEqual([4, 3]);
    expect([eaten.blood, usual.blood]).toEqual([30 + Math.round((usual.blood - 30) / 2), usual.blood]);
    expect(run.quick.legal(won).some((a) => a.key.startsWith("strip"))).toBe(false);
  });
});

describe("obuya", () => {
  it("lets a part grow the other way as well, for two days more", () => {
    const s = inRun("quiet", "obuya");
    const [c] = s.deck;
    const once = run.press(s, "further", `pick:${c?.uid}`, "way:own");
    expect(run.quick.legal(run.press({ ...once, people: [] }, "further")).some((a) => a.key === `pick:${c?.uid}`)).toBe(false);
    const twice = run.press(once, "further", `pick:${c?.uid}`, "way:metal");
    expect(twice.deck[0]).toMatchObject({ way: "own", both: true });
    const other = run.press(once, "further", `pick:${s.deck[1]?.uid}`, "way:metal");
    expect(twice.day - other.day).toBe(2);
  });
});

describe("davit", () => {
  it("never tires and never lets go, but throws", () => {
    const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 1, places: ["davit", "plain", "plain", "plain", "plain"], on: { a0: "c0", a1: "f1" } };
    const s = end(board(o), 4);
    expect([held(s, "a0"), s.arms[0]?.grip, held(s, "a1")]).not.toContain(undefined);
    expect([held(s, "a0"), s.arms[0]?.grip]).toEqual(["c0", 3]);
    expect(allowed(s, "drop:a0")).toBe(false);
    expect(press(s, "throw:c0:f1").foes[0]?.hull).toBe((s.foes[0]?.hull ?? 0) - 7);
  });
});

describe("shyOne", () => {
  it("keeps what is in it out of every shot", () => {
    const o: Board = { hand: ["palm"], foes: [shoots(shot(0, 5))], crates: 1, places: ["shyOne", "plain", "plain", "plain", "plain"] };
    const s = press(board(o), "grab:a0:c0");
    expect(allowed(s, "put:c0:0")).toBe(false);
    expect([thing(night(s), "c0")?.n, wounds(night(s))[0]]).toEqual([7, 5]);
  });
  it("pays twice for a wreck in it", () => {
    const paid = (place: string): number => resultOf(K, end(press(board({ hand: ["greatArm"], foes: [{ hull: 3 }], places: [place, "plain", "plain", "plain", "plain"] }), "grab:a0:f1"))).wrecks.length;
    expect([paid("plain"), paid("shyOne")]).toEqual([1, 2]);
  });
});

describe("nightWatch", () => {
  const places = ["nightWatch", "plain", "plain", "plain", "plain"];
  it("squeezes as always, and once more after they have fired", () => {
    const o: Board = { hand: ["palm"], foes: [shoots(shot(2, 6))], wounds: { 2: 4 }, on: { a0: "w2" } };
    expect([night(board(o)).blood, wounds(night(board(o)))[2]]).toEqual([69, 7]);
    const s = night(board({ ...o, places }));
    expect([s.blood, wounds(s)[2]]).toEqual([69, 4]);
  });
  it("squeezes a foe twice, and only the hand in it does", () => {
    const s = night(board({ hand: ["palm", "palm"], foes: [POST, POST], on: { a0: "f1", a1: "f2" }, places }));
    expect(s.foes.map((f) => f.hull)).toEqual([94, 97]);
  });
});

describe("backDoor", () => {
  it("is filled with whoever was spent last", () => {
    const o: Board = { hand: ["palm", "seam"], deck: ["whip", "whip", "whip", "whip"], foes: [POST], places: ["plain", "plain", "backDoor"], on: { a0: "f1" } };
    const s = end(board(o));
    expect(s.arms.map((a) => a.card).sort()).toEqual(["palm", "seam", "whip"]);
    expect(s.arms.find((a) => a.card === "seam")?.at).toBe(2);
  });
});

describe("redArm", () => {
  it("is three places on a turn that begins with an open wound, and none otherwise", () => {
    const o: Board = { hand: ["palm"], deck: Array.from({ length: 9 }, () => "palm"), foes: [POST], places: ["plain", "plain", "plain", "plain", "plain", "redArm"] };
    expect(end(board(o)).arms.length).toBe(5);
    expect(end(board({ ...o, wounds: { 1: 9 } })).arms.length).toBe(5 + 3);
    expect(end(press(board({ ...o, wounds: { 1: 9 } }), "grab:a0:w1")).arms.length).toBe(5);
  });
});

describe("crane", () => {
  const places = ["plain", "plain", "plain", "plain", "plain", "crane"];
  it("is a place like any other, where a hand acts twice each turn", () => {
    expect(begin({ places, deck: Array.from({ length: 12 }, () => "palm") }).arms.length).toBe(6);
    const o: Board = { hand: places.map(() => "palm"), places, foes: [POST], crates: 4 };
    let s = press(board(o), "grab:a5:c3");
    const thrown = press(s, "throw:c3:f1");
    expect([thrown.foes[0]?.hull, allowed(thrown, "grab:a5:c2")]).toEqual([93, false]);
    expect([allowed(s, "move:a5:c0"), allowed(press(s, "move:a5:c0"), "move:a5:c1")]).toEqual([true, false]);
    // No other place does it.
    expect(allowed(press(s, "grab:a0:c2"), "throw:c2:f1")).toBe(false);
    // And again next turn.
    s = press(end(s), "throw:c3:f1");
    expect(allowed(s, "grab:a5:c2")).toBe(true);
    expect(allowed(press(s, "grab:a5:c2"), "throw:c2:f1")).toBe(false);
  });
  // With a second act after it, Training Fibre lets go of a ship and grabs it again every turn, three stronger each time, and holds it for good.
  it("is done with its turn once it lets go", () => {
    const s = board({ hand: places.map((p) => (p === "crane" ? "itchyPalm" : "palm")), places, foes: [POST], crates: 1, on: { a5: "f1" } });
    const free = press(s, "drop:a5");
    expect([held(free, "a5"), allowed(free, "grab:a5:f1"), allowed(free, "grab:a5:c0")]).toEqual([null, false, false]);
  });
  it("draws a hand of two places, which takes only this one", () => {
    const s = begin({ places, deck: ["greatArm", "palm", "palm", "palm", "palm", "palm"] });
    expect([s.arms.find((a) => a.card === "greatArm")?.at, s.arms.length, ask(s).taken()]).toEqual([5, 6, 6]);
    // One there, and two and two in the five others.
    expect(begin({ places, deck: Array.from({ length: 6 }, () => "greatArm") }).arms.length).toBe(4);
  });
});

describe("everybody small and round", () => {
  // Regression (2026-12-24): a face of 34 dots in the bar was the whole painting of its person, 600 KB for one of them, and a fight waited for it.
  it("is cut out of today's painting (node look/faces.mjs makes them)", () => { expect(cut).toEqual(Object.fromEntries(Object.keys(FACES).map((id) => [id, cutFrom(id)]))); });
});
