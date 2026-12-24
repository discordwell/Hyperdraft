// The grown uncommons and rares: what a player sees each of them do, and each of its two ways. Then the loops that run
// through them, each to its end.

import { describe, expect, it } from "vitest";
import { mother } from "../content/parts/grown-common.ts";
import * as GROWN from "../content/parts/grown.ts";
import { keys } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { textOf } from "../fight/words.ts";
import { allowed, ask, board, end, K, night, press, stowKey } from "./board.ts";

const arm = (s: State, id: string) => s.arms.find((a) => a.id === id);
const cards = (s: State, card: string) => s.arms.filter((a) => a.card === card);
const hull = (s: State, i = 0) => s.foes[i]?.hull;
const wound = (s: State, rib: number) => s.wounds[rib]?.n;
const held = (s: State, id: string) => s.arms.filter((a) => a.on === id || a.also.includes(id)).map((a) => a.id);
const wreck = (s: State) => s.things.find((x) => x.kind === "wreck");
const shot = (rib: number, n: number) => ({ t: "shot", rib, n });
/** The board with this changed on its first foe, as if it had come about before. */
const since = (s: State, was: Partial<State["foes"][number]>): State => ({ ...s, foes: s.foes.map((f, i) => (i === 0 ? { ...f, ...was } : f)) });

it("every text has its numbers", () => {
  for (const p of Object.values(GROWN)) for (const way of [null, "own", "metal", "both"] as const) expect(textOf(p, way)).not.toMatch(/[{}]/);
  expect(textOf(GROWN.nip, null)).toBe("Can grab an unguarded bay: opens a wound of 5, bleeding at once. Three new hands come and can act.");
  expect(textOf(GROWN.boa, "metal")).toBe("Each turn it holds the same ship, its grip there doubles, up to four times as much. It squeezes only when it lets go: twice the sum of all those turns.");
  expect(textOf(GROWN.boa, null)).toBe("Each turn on the same ship, its grip there squeezes and catches twice as hard, up to four times. It still tires.");
  expect(textOf(GROWN.lastGasp, "metal")).toBe("While its grip is down to 1, it holds and squeezes with 7. Comes with a grip of 1.");
  expect(textOf(GROWN.fatLip, "metal")).toBe("A blow on a ship, container, wreck or missile it holds makes it larger by half of the blow. Each costs this hand 2 grip. The ship that struck loses half of its blow, too.");
  expect(textOf(GROWN.hush, "own")).toBe("While it holds, a ship that has stayed caught three turns is out of the fight.");
  expect(textOf(GROWN.hush, "metal")).toBe("While it holds: when every ship has stayed caught two turns running, you have won. One turn is enough if no ship was hurt that turn.");
});

describe("Nip", () => {
  const palms = ["palm", "palm", "palm", "palm", "palm"];
  it("opens a wound in a bare rib, holds it, and three hands come", () => {
    const s = press(board({ hand: ["nip"], deck: palms, foes: [{}] }), "grab:a0:r2");
    expect([wound(s, 2), arm(s, "a0")?.on, s.arms.length]).toEqual([5, "w2", 4]);
    expect(night(s).blood).toBe(70 - 4);
  });
  it("bites deeper where there is a wound, and not where something stands", () => {
    const o = board({ hand: ["nip"], deck: palms, foes: [{}], wounds: { 1: 4 }, things: [{ kind: "plate", n: 7, rib: 2, stands: true }] });
    expect(wound(press(o, "grab:a0:r1"), 1)).toBe(9);
    expect(allowed(o, "grab:a0:r2")).toBe(false);
  });
  it("is a plain hand on anything else", () => {
    const s = press(board({ hand: ["nip"], deck: palms, foes: [{}] }), "grab:a0:f1");
    expect(s.arms.length).toBe(1);
  });
  it("Bigger Bite: doubles an open wound; one that is held it only holds", () => {
    const o = board({ hand: ["nip+own", "palm"], deck: palms, foes: [{}], wounds: { 1: 6, 3: 6 }, on: { a1: "w3" } });
    const open = press(o, "grab:a0:w1");
    expect([wound(open, 1), open.arms.length]).toEqual([12, 5]);
    const shut = press(o, "grab:a0:w3");
    expect([wound(shut, 3), shut.arms.length]).toEqual([6, 2]);
  });
  it("Bite Back: a foe that was caught bleeds; one it only catches itself does not", () => {
    const at = (pull: number) => press(board({ hand: ["nip+metal", "palm"], deck: palms, foes: [{ pull }], on: { a1: "f1" } }), "grab:a0:f1");
    expect([at(3).foes[0]?.bleeds, at(3).arms.length]).toEqual([5, 5]);
    expect([at(4).foes[0]?.bleeds, at(4).arms.length]).toEqual([0, 2]);
    expect(hull(night(press(at(3), "drop:a0", "drop:a1")))).toBe(95);
  });
});

describe("Take This", () => {
  it("throws a wound the turn it grabs it, twice as hard, and closes it by what the ship loses", () => {
    const at = (h: number) => press(board({ hand: ["takeThis"], foes: [{ hull: h }, {}], wounds: { 2: 8 } }), "grab:a0:w2", "throw:w2:f1");
    expect([hull(at(20)), wound(at(20), 2), arm(at(20), "a0")?.limp]).toEqual([4, 0, true]);
    expect([at(5).foes.length, wound(at(5), 2), held(at(5), "w2")]).toEqual([1, 3, []]);
  });
  it("And This: the wound stays as large as it was, and bleeds", () => {
    const s = press(board({ hand: ["takeThis+own"], foes: [{ hull: 20 }], wounds: { 2: 8 } }), "grab:a0:w2", "throw:w2:f1");
    expect([hull(s), wound(s, 2), night(s).blood]).toEqual([4, 8, 62]);
  });
  it("And This: what else is on the wound stays there: a Clot of last turn goes on keeping it, a Palm closing it, and only the Wound Lifter lets go", () => {
    const at = (card: string, lifter = "takeThis+own") => press(board({ hand: [card, lifter], foes: [{ hull: 90 }], wounds: { 2: 10 }, on: { a0: "w2" }, turn: 2 }), "grab:a1:w2", "throw:w2:f1");
    expect([hull(at("cork")), wound(at("cork"), 2), held(at("cork"), "w2"), arm(at("cork"), "a1")?.limp, night(at("cork")).blood]).toEqual([70, 10, ["a0"], true, 70]);
    expect([held(at("palm"), "w2"), wound(night(at("palm")), 2), night(at("palm")).blood]).toEqual([["a0"], 7, 63]);
    const both = at("cork", "takeThis+both");
    expect([held(both, "w2"), both.foes[0]?.bleeds, night(both).blood]).toEqual([["a0"], 10, 70]);
    // Turn after turn, and larger each time.
    const next = press(end(at("cork+own")), "end");
    expect([wound(next, 2), held(next, "w2"), next.blood]).toEqual([23, ["a0"], 70]);
    // Really thrown away, it takes every hand with it.
    expect([held(at("cork", "takeThis"), "w2"), wound(at("cork", "takeThis"), 2)]).toEqual([[], 0]);
  });
  it("is the hand that throws, though another that is on the wound has its act left; two of them throw it one after the other", () => {
    const o = board({ hand: ["palm", "palm", "takeThis+own", "takeThis+own"], foes: [{ hull: 90 }], wounds: { 2: 10 }, on: { a0: "w2", a1: "w2" }, turn: 2 });
    expect(allowed(o, "throw:w2:f1")).toBe(false);
    const two = press(o, "grab:a2:w2", "grab:a3:w2", "throw:w2:f1", "throw:w2:f1");
    expect([hull(two), held(two, "w2"), allowed(two, "throw:w2:f1"), arm(two, "a0")?.acted]).toEqual([50, ["a0", "a1"], false, false]);
  });
  it("Yours Now: it is closed on her and bleeds on the foe, while nobody holds that foe", () => {
    const s = press(board({ hand: ["takeThis+metal", "palm"], foes: [{ hull: 20 }], wounds: { 2: 8 } }), "grab:a0:w2", "throw:w2:f1");
    expect([hull(s), wound(s, 2), arm(s, "a0")?.limp]).toEqual([20, 0, true]);
    expect(hull(night(s))).toBe(12);
    expect(hull(night(press(s, "grab:a1:f1")))).toBe(17);
  });
});

it("Take This, grown both ways: it bleeds on the foe, and stays on her as well", () => {
  const s = press(board({ hand: ["takeThis+both"], foes: [{ hull: 20 }], wounds: { 2: 8 } }), "grab:a0:w2", "throw:w2:f1");
  expect([hull(s), s.foes[0]?.bleeds, wound(s, 2)]).toEqual([20, 8, 8]);
});

describe("Second Breakfast", () => {
  it("what it squeezes off a foe is blood: its own share, up to the hull there was", () => {
    const at = (h: number) => night(board({ hand: ["secondBreakfast:3", "palm"], foes: [{ hull: h }, {}], blood: 50, on: { a0: "f1", a1: "f1" } }));
    expect([hull(at(100)), at(100).blood]).toEqual([94, 53]);
    expect(at(2).blood).toBe(52);
  });
  it("eats a wreck down, and then it is gone", () => {
    const s = board({ hand: ["secondBreakfast:3"], foes: [{}], blood: 50, things: [{ kind: "wreck", n: 4, in: "a0" }] });
    const one = end(s);
    expect([one.blood, wreck(one)?.n]).toEqual([53, 1]);
    expect([end(one).blood, wreck(end(one))]).toEqual([54, undefined]);
  });
  it("not from a wound, and never over full", () => {
    const s = night(board({ hand: ["secondBreakfast:3"], foes: [{}], blood: 50, wounds: { 2: 5 }, on: { a0: "w2" } }));
    expect(s.blood).toBe(48);
    expect(night(board({ hand: ["secondBreakfast:3"], foes: [{}], blood: 69, on: { a0: "f1" } })).blood).toBe(70);
  });
  it("Family Style: when the foe breaks, every other hand on it feeds her, and not before", () => {
    const each = GROWN.secondBreakfast.n.each;
    const at = (h: number, hands: readonly string[]) => night(board({ hand: ["secondBreakfast+own:3", ...hands], foes: [{ hull: h }, {}], blood: 40, on: Object.fromEntries(["a0", ...hands.map((_, i) => `a${i + 1}`)].map((a) => [a, "f1"])) })).blood;
    expect([at(50, ["palm", "palm"]), at(9, ["palm", "palm"]), at(3, [])]).toEqual([40 + 3, 40 + 3 + 2 * each, 40 + 3]);
  });
  it("Fit to Burst: what does not fit hurts the weakest foe", () => {
    const s = night(board({ hand: ["secondBreakfast+metal"], foes: [{}, { hull: 10 }], blood: 69, on: { a0: "f1" } }));
    expect([s.blood, hull(s), hull(s, 1)]).toEqual([70, 97, 8]);
  });
});

describe("Give a Hand", () => {
  it("throws an empty hand for four times its grip, and that hand is out of the fight", () => {
    const s = press(board({ hand: ["giveAHand", "greatArm"], foes: [{}] }), "throw:a1:f1");
    expect([hull(s), arm(s, "a1"), arm(s, "a0")?.acted]).toEqual([72, undefined, true]);
    expect([...end(end(s)).arms, ...end(end(s)).deck, ...end(end(s)).gone].map((a) => a.id)).toEqual(["a0"]);
  });
  it("only an empty one, only while it is empty itself, and not itself", () => {
    const s = board({ hand: ["giveAHand", "palm", "palm"], foes: [{}], crates: 2, on: { a1: "c0" } });
    expect([allowed(s, "throw:a1:f1"), allowed(s, "throw:a2:f1"), allowed(s, "throw:a0:f1")]).toEqual([false, true, false]);
    expect(allowed(press(s, "grab:a0:c1"), "throw:a2:f1")).toBe(false);
    expect(allowed(press(s, "drop:a1"), "throw:a1:f1")).toBe(false);
  });
  it("Hold My Arm: the thrown hand holds what it hit, and can still act", () => {
    const s = press(board({ hand: ["giveAHand+own", "palm"], foes: [{}] }), "throw:a1:f1");
    expect([hull(s), arm(s, "a1")?.on, arm(s, "a1")?.acted]).toEqual([88, "f1", false]);
    const w = press(board({ hand: ["giveAHand+own", "palm"], foes: [{ hull: 9 }, {}] }), "throw:a1:f1");
    expect(arm(w, "a1")?.on).toBe(wreck(w)?.id);
  });
  it("Open House: while it holds, another hand's act throws the next", () => {
    const s = press(board({ hand: ["giveAHand+metal", "palm", "greatArm"], foes: [{}], crates: 1, on: { a0: "c0" } }), "throw:a2:f1");
    expect([hull(s), arm(s, "a1")?.acted, arm(s, "a0")?.on]).toEqual([72, true, "c0"]);
    expect(allowed(s, "throw:a1:f1")).toBe(false);
  });
});

describe("Idle Hands", () => {
  const more = Number(GROWN.idleHands.n.more);
  it("stays while it is empty and gains so much a turn; once it has let go it comes back at 1", () => {
    const s = end(board({ hand: ["idleHands:1"], deck: ["palm"], foes: [{}] }), 2);
    expect(arm(s, "a0")?.grip).toBe(1 + 2 * more);
    const used = night(press(s, "grab:a0:f1", "drop:a0"));
    expect([arm(used, "a0"), used.gone.some((c) => c.id === "a0")]).toEqual([undefined, true]);
    expect(arm(end(press(s, "grab:a0:f1", "drop:a0")), "a0")?.grip).toBe(1);
  });
  it("Contagious: so does every other hand that did nothing", () => {
    const s = night(press(board({ hand: ["idleHands+own:1", "palm", "palm"], foes: [{}] }), "grab:a2:f1", "drop:a2"));
    expect([arm(s, "a0")?.grip, arm(s, "a1")?.grip, arm(s, "a2")]).toEqual([1 + more, 3 + more, undefined]);
    const two = night(board({ hand: ["idleHands+own:1", "idleHands+own:1", "palm"], foes: [{}] }));
    expect(two.arms.map((a) => a.grip)).toEqual([1 + more, 1 + more, 3 + more]);
  });
  it("grown with metal: stows and has more grip after it, whatever it had", () => {
    for (const grip of [1, 2, 9]) {
      const s = board({ hand: [`idleHands+metal:${grip}`], foes: [{}], things: [{ kind: "wreck", n: 5, in: "a0" }] }), t = press(s, stowKey(s, "k2"));
      expect([arm(t, "a0")?.grip, arm(end(t), "a0")?.grip, arm(end(t, 2), "a0")?.grip]).toEqual([grip + more, grip + more, grip + 2 * more]);
    }
  });
});

describe("Boa", () => {
  it("left alone it takes 4, 6, 8, 4", () => {
    const s = board({ hand: ["boa:4"], foes: [{}], on: { a0: "f1" } });
    expect([1, 2, 3, 4].map((t) => hull(end(s, t)))).toEqual([96, 90, 82, 78]);
  });
  it("the doubling counts for catching: it keeps a foe that its grip alone would lose, until it is worn out", () => {
    const s = board({ hand: ["boa:4"], foes: [{ pull: 6 }], on: { a0: "f1" } });
    const caught = (t: number) => { const f = ask(end(s, t)); return f.caught(f.s.foes[0] as State["foes"][number]); };
    expect([ask(s).gripOn("f1"), ask(end(s)).gripOn("f1"), ask(end(s, 2)).gripOn("f1")]).toEqual([4, 6, 8]);
    expect([caught(1), caught(2), caught(3)]).toEqual([true, true, false]);
  });
  it("in another hand it stops at four times", () => {
    const s = board({ hand: ["boa:4", "coldHands:4"], foes: [{ hull: 400 }], on: { a0: "f1", a1: "a0" } });
    expect([1, 2, 3, 4, 5].map((t) => hull(end(s, t)))).toEqual([396, 388, 372, 356, 340]);
  });
  it("what else it holds has its plain grip", () => {
    expect(ask(end(board({ hand: ["boa:4"], foes: [{}], crates: 1, on: { a0: "c0" } }))).gripOn("c0")).toBe(3);
  });
  it("Still Hungry: when that foe breaks it takes the next, wreck or no wreck, and the doubling goes on", () => {
    const s = end(board({ hand: ["boa+own:4"], foes: [{ hull: 4 }, {}], on: { a0: "f1" } }));
    expect(arm(s, "a0")?.on).toBe(wreck(s)?.id);
    const next = press(s, "grab:a0:f2");
    expect([arm(next, "a0")?.on, held(next, wreck(next)?.id ?? "")]).toEqual(["f2", []]);
    expect([hull(end(next)), hull(end(next, 2))]).toEqual([100 - 6, 100 - 6 - 8]);
  });
  it("Still Hungry: a foe that got away is not one that broke, for a Boa that may act again", () => {
    const s = press(end(board({ hand: ["boa+own:4", "palm"], foes: [{ hull: 10 }, {}, {}], crates: 1, on: { a0: "f1", a1: "c0" } })), "throw:c0:f1", "grab:a0:f2");
    expect(hull(night(s))).toBe(100 - 3 * 2);
    const f = ask(press(s, "drop:a0"));
    f.again(f.hand("a0") as NonNullable<ReturnType<typeof f.hand>>);
    expect(hull(night(press(f.s, "grab:a0:f3")), 1)).toBe(100 - 3);
  });
  it("without the way it has to let go first", () => {
    expect(allowed(end(board({ hand: ["boa"], foes: [{ hull: 4 }, {}], on: { a0: "f1" } })), "grab:a0:f2")).toBe(false);
  });
  it("One Swallow: nothing, and then all of it twice, however it lets go", () => {
    const s = end(board({ hand: ["boa+metal:4"], foes: [{}], on: { a0: "f1" } }), 2);
    expect(hull(s)).toBe(100);
    expect(hull(press(s, "drop:a0"))).toBe(100 - 2 * (4 + 6));
    expect(hull(end(s, 2))).toBe(100 - 2 * (4 + 6 + 8 + 4));
  });
});

describe("Last Gasp", () => {
  it("its last turn is its best", () => {
    const s = board({ hand: ["lastGasp"], foes: [{}], on: { a0: "f1" } });
    expect([1, 2, 3].map((t) => hull(end(s, t)))).toEqual([97, 95, 85]);
  });
  it("in another hand it stays there", () => {
    const s = end(board({ hand: ["lastGasp", "greatArm"], foes: [{}], on: { a0: "f1" } }), 2);
    const held1 = press(s, "grab:a1:a0");
    expect([hull(end(held1)), hull(end(held1, 2))]).toEqual([85, 75]);
  });
  it("Deathbed Scene: every other hand at 1 counts as 10 as well, and lends a chain what stands on it", () => {
    expect(hull(night(board({ hand: ["lastGasp+own", "nip"], foes: [{}], on: { a0: "f1", a1: "f1" } })))).toBe(100 - 3 - 10);
    expect(hull(night(board({ hand: ["mother:2", "lastGasp+own", "nip"], foes: [{}], on: { a0: "a2", a1: "f1", a2: "f1" } })))).toBe(100 - 3 - (10 + mother.n["x"]! * 2));
    expect(hull(night(board({ hand: ["lastGasp+own", "nip"], foes: [{}], on: { a1: "f1" } })))).toBe(99);
  });
  it("Already Going beside a Deathbed Scene counts as 10, whichever of them came first", () => {
    for (const hand of [["lastGasp+metal", "lastGasp+own"], ["lastGasp+own", "lastGasp+metal"]]) {
      const s = board({ hand, foes: [{}, {}], on: { a0: "f1", a1: "f2" } });
      const [i, j] = hand[0] === "lastGasp+metal" ? [0, 1] : [1, 0];
      expect([hull(night(s), i), hull(night(s), j)]).toEqual([90, 97]);
    }
  });
  it("Already Going: comes at 1, and counts as 7", () => {
    const s = board({ hand: ["lastGasp+metal"], foes: [{}], on: { a0: "f1" } });
    expect([arm(s, "a0")?.grip, hull(night(s))]).toEqual([1, 93]);
    const o = board({ hand: [], deck: ["lastGasp+metal"], foes: [{}] });
    expect(arm(end({ ...o, deck: o.deck.map((c) => ({ ...c, plus: 2 })) }), "a0")?.grip).toBe(1);
  });
});

describe("Milk Teeth", () => {
  const slipped = (card: string) => end(board({ hand: [card], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [{}], on: { a0: "f1" } }), 2);
  it("slips: four fingers are there, take no place, and wait until they are used", () => {
    const s = slipped("milkTeeth");
    expect(cards(s, "finger").map((a) => [a.grip, a.on])).toEqual(Array.from({ length: 4 }, () => [1, null]));
    expect(s.arms.length).toBe(5 + 4);
    expect(cards(end(s), "finger").length).toBe(4);
    const [one] = cards(s, "finger");
    const used = end(press(s, `grab:${one?.id}:f1`));
    expect([hull(used), cards(used, "finger").length, used.gone.some((c) => c.card === "finger")]).toEqual([(hull(s) ?? 0) - 1, 3, false]);
  });
  it("only a slip brings them", () => {
    expect(cards(press(board({ hand: ["milkTeeth"], foes: [{}], on: { a0: "f1" } }), "drop:a0"), "finger")).toEqual([]);
  });
  it("Mouthful: four on one thing are 4 each", () => {
    const s = slipped("milkTeeth+own:2");
    const on = press(s, ...cards(s, "finger").map((a) => `grab:${a.id}:f1`));
    expect(ask(on).gripOn("f1")).toBe(16);
    expect(hull(end(on))).toBe((hull(s) ?? 0) - 16);
  });
  it("Second Row: they hold what it held", () => {
    const s = slipped("milkTeeth+metal:2");
    expect(cards(s, "finger").map((a) => a.on)).toEqual(["f1", "f1", "f1", "f1"]);
    expect([hull(end(s)), cards(end(s), "finger").length]).toEqual([(hull(s) ?? 0) - 4, 0]);
  });
});

describe("Heave-Ho", () => {
  it("throws 16 harder for each other hand on the thing", () => {
    expect(hull(press(board({ hand: ["heaveHo", "palm"], foes: [{}], crates: 1, on: { a0: "c0", a1: "c0" } }), "throw:c0:f1"))).toBe(100 - 7 - 16);
    expect(hull(press(board({ hand: ["heaveHo", "heaveHo"], foes: [{}], crates: 1, on: { a0: "c0", a1: "c0" } }), "throw:c0:f1"))).toBe(100 - 7 - 16);
  });
  it("not when it has had its act and another hand throws", () => {
    const s = press(board({ hand: ["heaveHo", "palm"], foes: [{}], crates: 1, on: { a1: "c0" } }), "grab:a0:c0", "throw:c0:f1");
    expect(hull(s)).toBe(93);
  });
  it("Down the Line: hands on those hands count, all the way", () => {
    const s = board({ hand: ["heaveHo+own", "palm", "palm", "palm"], foes: [{}], crates: 1, on: { a0: "c0", a1: "c0", a2: "a1", a3: "a2" } });
    expect(hull(press(s, "throw:c0:f1"))).toBe(100 - 7 - 3 * 16);
  });
  it("Follow Through: they all hold the foe; of its wreck, only the strongest", () => {
    const at = (h: number) => press(board({ hand: ["heaveHo+metal:2", "palm", "palm"], foes: [{ hull: h, pull: 5 }, {}], crates: 1, on: { a0: "c0", a1: "c0" } }), "throw:c0:f1");
    expect([hull(at(50)), held(at(50), "f1"), ask(at(50)).caught(at(50).foes[0] as State["foes"][number])]).toEqual([50 - 7 - 16, ["a0", "a1"], true]);
    expect(held(at(10), wreck(at(10))?.id ?? "")).toEqual(["a1"]);
  });
});

describe("Fat Lip", () => {
  const lip = (card: string, shots: readonly number[], hand: readonly string[] = [], on = {}) =>
    board({ hand: [card, ...hand], foes: [{ acts: shots.map((n) => shot(0, n)) }], crates: 1, on: { a0: "c0", ...on } });
  it("a shot makes what it holds larger by half of it and costs it 1", () => {
    const s = night(lip("fatLip", [8]));
    expect([s.things[0]?.n, wound(s, 0), arm(s, "a0")?.grip]).toEqual([7 + 4, 0, 3 - 1 - 1]);
  });
  it("costs it as much in another hand, and the shot after the last one comes through", () => {
    expect(arm(night(lip("fatLip", [8], ["palm"], { a1: "a0" })), "a0")?.grip).toBe(2);
    const s = night(lip("fatLip", [2, 2, 2, 2], ["palm"], { a1: "a0" }));
    expect([s.things[0]?.n, held(s, "c0"), wound(s, 0)]).toEqual([7 + 3, [], 2]);
  });
  it("a caught foe in front grows as well", () => {
    const s = press(board({ hand: ["fatLip"], foes: [{ pull: 2 }, { acts: [shot(1, 8)] }], on: { a0: "f1" } }), "put:f1:1");
    expect(hull(night(s))).toBe(100 - 3 + 4);
  });
  it("Swollen: other hands on it make it larger by their grip", () => {
    expect(night(lip("fatLip+own", [], ["palm"], { a1: "c0" })).things[0]?.n).toBe(10);
  });
  it("Split Lip: whoever fired is hurt by half of it, and each shot costs it 2", () => {
    const s = night(lip("fatLip+metal:3", [8], ["palm"], { a1: "a0" }));
    expect([hull(s), s.things[0]?.n, arm(s, "a0")?.grip]).toEqual([96, 11, 1]);
  });
});

describe("Midwife", () => {
  it("a wound that closes in it is a hand as strong as the wound was large", () => {
    const s = board({ hand: ["midwife", "palm"], foes: [{}], wounds: { 2: 5 }, on: { a0: "w2", a1: "w2" } });
    expect(cards(night(s), "newborn").map((a) => [a.grip, a.on])).toEqual([[5, null]]);
    expect(cards(end(s), "newborn").length).toBe(1);
  });
  it("two of them on one wound have one between them, and a wound closed elsewhere is none", () => {
    expect(cards(night(board({ hand: ["midwife", "midwife"], foes: [{}], wounds: { 2: 5 }, on: { a0: "w2", a1: "w2" } })), "newborn").length).toBe(1);
    expect(cards(night(board({ hand: ["midwife", "palm"], foes: [{}], crates: 1, wounds: { 2: 3 }, on: { a0: "c0", a1: "w2" } })), "newborn")).toEqual([]);
  });
  it("it comes round again, as strong", () => {
    const s = end(board({ hand: ["midwife"], foes: [{}], wounds: { 2: 3 }, on: { a0: "w2" } }), 3);
    expect(cards(s, "newborn").map((a) => a.grip)).toEqual([3]);
  });
  it("It Has Your Eyes: it is born holding whoever shot her", () => {
    const s = end(board({ hand: ["midwife+own"], foes: [{}, { acts: [shot(2, 3)] }] }));
    const n = night(press(s, "grab:a0:w2"));
    expect(cards(n, "newborn").map((a) => [a.grip, a.on])).toEqual([[3, "f2"]]);
    expect(cards(night(press(board({ hand: ["midwife+own", "nip", "palm"], foes: [{}] }), "grab:a1:r2", "grab:a0:w2", "grab:a2:w2")), "newborn").map((a) => a.on)).toEqual([null]);
  });
  it("Next Room: one that closes in any other hand, while it holds", () => {
    const at = (on: Record<string, string>) => cards(night(board({ hand: ["midwife+metal", "palm"], foes: [{}], crates: 1, wounds: { 2: 3 }, on })), "newborn").length;
    expect([at({ a0: "c0", a1: "w2" }), at({ a1: "w2" }), at({ a0: "w2" })]).toEqual([1, 0, 1]);
  });
});

describe("Bad Blood", () => {
  it("every foe loses what closed that turn, all wounds and hands together, once", () => {
    const s = night(board({ hand: ["badBlood", "palm:4", "palm:3"], foes: [{}, { hull: 7, acts: [shot(0, 5)] }], crates: 1, wounds: { 1: 5, 3: 9 }, on: { a0: "c0", a1: "w1", a2: "w3" } }));
    expect([s.foes.map((f) => f.hull), wound(s, 1), wound(s, 3), wound(s, 0)]).toEqual([[93], 1, 6, 0]);
    // What is more than the wound closes nothing, and nothing closed is nothing.
    expect(hull(night(board({ hand: ["badBlood", "palm:9"], foes: [{}], crates: 1, wounds: { 1: 5 }, on: { a0: "c0", a1: "w1" } })))).toBe(95);
    expect(hull(night(board({ hand: ["badBlood"], foes: [{}], crates: 1, wounds: { 1: 5 }, on: { a0: "c0" } })))).toBe(100);
  });
  it("only while it holds", () => {
    expect(hull(night(board({ hand: ["badBlood", "palm:4"], foes: [{}], wounds: { 1: 5 }, on: { a1: "w1" } })))).toBe(100);
  });
  it("Blood Brothers: what a foe bleeds she has", () => {
    const s = night(since(board({ hand: ["badBlood+own"], foes: [{}], crates: 1, blood: 50, on: { a0: "c0" } }), { bleeds: 4 }));
    expect([s.blood, hull(s)]).toEqual([54, 96]);
  });
  it("Ladies First: with none left she bleeds nothing", () => {
    const at = (card: string, foe = 4) => night(board({ hand: [card, "palm:4"], foes: [{ hull: foe }], crates: 1, blood: 9, wounds: { 1: 9 }, on: { a0: "c0", a1: "w1" } }));
    expect([at("badBlood+metal").over, at("badBlood+metal").blood]).toEqual(["won", 9]);
    expect([at("badBlood").over, at("badBlood").blood]).toEqual(["won", 4]);
    const lives = at("badBlood+metal", 100);
    expect([lives.blood, hull(lives)]).toEqual([4, 96]);
  });
});

describe("Phantom Limb", () => {
  const slipped = (card: string) => end(board({ hand: [card], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [{ pull: 20 }], on: { a0: "f1" } }), 2);
  it("slips and holds on, at 1, and five other hands are there", () => {
    const s = slipped("phantomLimb:2");
    expect([arm(s, "a0")?.on, arm(s, "a0")?.grip, s.arms.length]).toEqual(["f1", 1, 6]);
    const later = end(s, 3);
    expect([arm(later, "a0")?.on, hull(later)]).toEqual(["f1", (hull(s) ?? 0) - 3]);
    expect(arm(night(press(s, "drop:a0")), "a0")).toBeUndefined();
  });
  it("As If It Were There: at the grip it had when it grabbed", () => {
    const s = slipped("phantomLimb+own:2");
    expect([arm(s, "a0")?.grip, hull(end(s))]).toEqual([2, (hull(s) ?? 0) - 2]);
  });
  it("the grip it had when it grabbed, not when it came", () => {
    const s = end(board({ hand: ["idleHands+own:1", "phantomLimb+own:2"], foes: [{}] }));
    const grown = 2 + Number(GROWN.idleHands.n.more);
    expect(arm(end(press(s, "grab:a1:f1"), grown), "a1")?.grip).toBe(grown);
  });
  it("put down, it is a hand like any other again", () => {
    const f = ask(press(slipped("phantomLimb"), "drop:a0"));
    f.again(f.hand("a0") as NonNullable<ReturnType<typeof f.hand>>);
    f.grip(f.hand("a0") as NonNullable<ReturnType<typeof f.hand>>, 2);
    expect(arm(night(press(f.s, "grab:a0:f1")), "a0")?.grip).toBe(2);
  });
  it("Cold Spot: the foe loses 2 pull a turn, never under 1", () => {
    const s = slipped("phantomLimb+metal:2");
    expect([s.foes[0]?.pull, end(s).foes[0]?.pull, end(s, 12).foes[0]?.pull]).toEqual([18, 16, 1]);
  });
});

describe("Tantrum", () => {
  it("what another hand puts down is thrown at the weakest", () => {
    const s = press(board({ hand: ["tantrum", "palm"], foes: [{}, { hull: 30 }], crates: 2, on: { a0: "c0" } }), "grab:a1:c1", "drop:a1");
    expect([hull(s), hull(s, 1), s.things.map((x) => x.id)]).toEqual([100, 23, ["c0"]]);
  });
  it("not what it lets go of itself, not what is passed, and with no foe it drifts", () => {
    const o = board({ hand: ["tantrum", "palm", "palm"], foes: [{}], crates: 2, on: { a0: "c0", a1: "c1" } });
    expect(hull(press(o, "drop:a0"))).toBe(100);
    expect(hull(press(o, "pass:a2:c1:a1"))).toBe(100);
  });
  it("a foe that could be thrown is, too", () => {
    const s = end(board({ hand: ["tantrum", "greatArm"], foes: [{ pull: 3, hull: 30 }, {}], crates: 1, on: { a0: "c0", a1: "f1" } }));
    const t = press(s, "drop:a1");
    expect(t.foes.map((f) => [f.id, f.hull])).toEqual([["f2", 100 - 23]]);
  });
  it("Teeth and All: what slipped hits twice", () => {
    const s = board({ hand: ["tantrum+own", "nip"], foes: [{}], crates: 2, on: { a0: "c0", a1: "c1" } });
    expect([hull(night(s)), hull(press(s, "drop:a1"))]).toEqual([100 - 14, 93]);
  });
  it("Kick the Furniture: everything that drifts goes as it grabs", () => {
    const s = board({ hand: ["tantrum+metal"], foes: [{}], crates: 1, things: [{ kind: "wreck", n: 6 }, { kind: "shell", n: 9 }] });
    expect([hull(press(s, "grab:a0:c0")), press(s, "grab:a0:c0").things.length]).toEqual([85, 1]);
  });
});

describe("The Ticklish Bit", () => {
  const palms = ["palm", "palm", "palm", "palm", "palm", "palm"];
  it("lets go: so do all, and as many come", () => {
    const s = press(board({ hand: ["ticklishBit:2", "palm", "palm", "palm"], deck: palms, foes: [{}], crates: 2, on: { a0: "c0", a1: "c1", a2: "f1" } }), "drop:a0");
    expect(["a0", "a1", "a2"].map((id) => arm(s, id)?.limp)).toEqual([true, true, true]);
    expect([s.arms.length, ask(s).emptyHands().filter((a) => !a.limp).length]).toEqual([4 + 4, 1 + 4]);
  });
  it("as the turn ends they are there for the next, and the draw fills only what is still free", () => {
    const s = end(board({ hand: ["ticklishBit:2", "palm"], deck: palms, foes: [{}], crates: 2, on: { a0: "c0", a1: "c1" } }), 2);
    expect([held(s, "c0"), held(s, "c1"), s.arms.length]).toEqual([[], [], 5]);
  });
  it("Cold Hands do not", () => {
    const s = press(board({ hand: ["ticklishBit:2", "coldHands:4"], deck: palms, foes: [{}], crates: 1, on: { a0: "c0", a1: "f1" } }), "drop:a0");
    expect([arm(s, "a1")?.on, s.arms.length]).toEqual(["f1", 4]);
  });
  it("Not There!: things stay standing where they stood through the next turn, and then drift", () => {
    const s = press(board({ hand: ["ticklishBit+own", "palm"], deck: palms, foes: [{ acts: [shot(1, 3), shot(0, 0)] }], crates: 2, on: { a1: "c1", a0: "c0" } }), "drop:a0");
    expect(s.things.map((x) => [x.rib, x.stands])).toEqual([[0, true], [1, true]]);
    expect(end(s).things.map((x) => [x.n, x.stands])).toEqual([[7, true], [4, true]]);
    expect(end(s, 2).things.map((x) => x.stands)).toEqual([false, false]);
  });
  it("Donkey Kick: a foe let go of so is hurt by all the grip on it, once", () => {
    const s = press(board({ hand: ["ticklishBit+metal:2", "palm", "palm", "palm"], deck: palms, foes: [{}, {}], crates: 1, on: { a0: "c0", a1: "f1", a2: "f1" } }), "drop:a0");
    expect(s.foes.map((f) => f.hull)).toEqual([94, 100]);
    expect(press(board({ hand: ["ticklishBit+metal:2"], foes: [{}], on: { a0: "f1" } }), "drop:a0").foes[0]?.hull).toBe(98);
  });
});

describe("Hush", () => {
  it("every foe caught two turns running: she has won, and holds the wreck", () => {
    const s = end(board({ hand: ["hush", "greatArm"], foes: [{ pull: 3 }], crates: 1, on: { a1: "f1" } }));
    expect(end(s).over).toBeNull();
    const t = night(press(s, "grab:a0:c0"));
    expect([t.over, held(t, wreck(t)?.id ?? "")]).toEqual(["won", ["a1"]]);
  });
  it("not in the first turn", () => {
    expect(night(board({ hand: ["hush", "greatArm"], foes: [{ pull: 3 }], crates: 1, on: { a0: "c0", a1: "f1" } })).over).toBeNull();
  });
  it("not while one of them is loose", () => {
    const s = since(board({ hand: ["hush", "greatArm"], foes: [{ pull: 3 }, {}], crates: 1, on: { a0: "c0", a1: "f1" } }), { turns: 5 });
    expect(night(s).over).toBeNull();
  });
  it("One by One: three turns, though it is alone; then it is out, and its wreck is in the hand that had it", () => {
    const at = (turns: number, foes: object[]) => night(since(board({ hand: ["hush+own", "greatArm"], foes, crates: 1, on: { a0: "c0", a1: "f1" } }), { turns }));
    const s = at(2, [{ pull: 3 }, {}]);
    expect([s.foes.map((f) => f.id), held(s, wreck(s)?.id ?? ""), s.over]).toEqual([["f2"], ["a1"], null]);
    expect([at(1, [{ pull: 3 }]).over, at(2, [{ pull: 3 }]).over]).toEqual([null, "won"]);
  });
  it("Lights Out: one turn is enough if nobody was hurt in it", () => {
    const s = board({ hand: ["hush+metal", "palm"], foes: [{ caught: true }, { caught: true }], crates: 1 });
    expect(night(press(s, "grab:a0:c0")).over).toBe("won");
    expect(night(press(s, "grab:a0:c0", "grab:a1:f2")).over).toBeNull();
    expect(night(press(end(s), "grab:a0:f1")).over).toBe("won");
  });
  it("Lights Out: not while one of them is loose", () => {
    expect(night(board({ hand: ["hush+metal"], foes: [{ caught: true }, {}], crates: 1, on: { a0: "c0" } })).over).toBeNull();
  });
  it("Lights Out: a foe that is caught only after it has fired has not stayed caught that turn", () => {
    const s = night(board({ hand: ["hush+metal", "hug"], foes: [{ pull: 6, acts: [shot(3, 8), shot(0, 1)] }], crates: 1, on: { a0: "c0", a1: "f1" } }));
    expect([s.over, wound(s, 3), hull(s), s.foes[0]?.pull]).toEqual([null, 8, 100, 3]);
  });
  it("both ways: one that was hurt takes three turns, none hurt takes one", () => {
    const s = board({ hand: ["hush+both"], foes: [{ caught: true }], crates: 1 });
    expect(night(press(s, "grab:a0:c0")).over).toBe("won");
    expect([1, 2].map((turns) => night(press(since(s, { turns }), "grab:a0:f1")).over)).toEqual([null, "won"]);
  });
});

describe("Welcome Aboard", () => {
  it("a foe that breaks in it is a hand with its pull for grip, and leaves no wreck", () => {
    const s = board({ hand: ["welcomeAboard", "palm"], foes: [{ hull: 3, pull: 8 }, {}], crates: 1, on: { a0: "f1", a1: "c0" } });
    expect([cards(night(s), "newborn").map((a) => [a.grip, a.ever["of"]]), wreck(night(s))]).toEqual([[[8, "post"]], undefined]);
    const now = press(s, "throw:c0:f1");
    const [b] = cards(now, "newborn");
    expect(allowed(now, `grab:${b?.id}:f2`)).toBe(true);
  });
  it("though a stronger hand is on it, too", () => {
    const s = night(board({ hand: ["greatArm", "welcomeAboard"], foes: [{ hull: 3, pull: 8 }, {}], on: { a0: "f1", a1: "f1" } }));
    expect([cards(s, "newborn").length, wreck(s)]).toEqual([1, undefined]);
  });
  it("a ship that nothing can catch is a hand as strong as its wreck", () => {
    const s = press(board({ hand: ["welcomeAboard", "palm"], foes: [{ kind: "greaser", hull: 5 }, {}], crates: 1, on: { a0: "f1", a1: "c0" } }), "throw:c0:f1");
    expect(cards(s, "newborn").map((a) => a.grip)).toEqual([5]);
  });
  it("Old Habits: while it holds, it shoots as it used to", () => {
    const s = press(board({ hand: ["welcomeAboard+own", "palm"], foes: [{ hull: 3, pull: 4, acts: [shot(0, 9)] }, {}, { hull: 50 }], crates: 1, on: { a0: "f1", a1: "c0" } }), "throw:c0:f1");
    const [b] = cards(s, "newborn");
    expect(night(s).foes.map((f) => f.hull)).toEqual([100, 50]);
    expect(night(press(s, `grab:${b?.id}:f2`)).foes.map((f) => f.hull)).toEqual([96, 41]);
  });
  it("Sign Here: it comes as soon as its hull is under its pull", () => {
    const at = (h: number) => night(board({ hand: ["welcomeAboard+metal"], foes: [{ hull: h, pull: 8 }, {}], on: { a0: "f1" } }));
    expect([at(10).foes.map((f) => f.id), cards(at(10), "newborn").map((a) => a.grip), wreck(at(10))]).toEqual([["f2"], [8], undefined]);
    expect(at(11).foes.map((f) => f.id)).toEqual(["f1", "f2"]);
  });
  it("Sign Here: also when it loses pull, but not as it is grabbed", () => {
    const f = ask(press(board({ hand: ["welcomeAboard+metal"], foes: [{ hull: 5, pull: 8 }, {}] }), "grab:a0:f1"));
    expect(f.s.foes.length).toBe(2);
    f.pull(f.s.foes[0] as State["foes"][number], -2);
    expect([f.s.foes.map((x) => x.id), cards(f.s, "newborn").map((a) => a.grip)]).toEqual([["f2"], [6]]);
  });
});

describe("Growing Pains", () => {
  it("becomes the hand it grabs, and still holds it; an empty one will do", () => {
    const s = press(board({ hand: ["growingPains", "greatArm+metal"], foes: [{}], on: { a1: "f1" } }), "grab:a0:a1");
    expect([arm(s, "a0")?.card, arm(s, "a0")?.way, arm(s, "a0")?.grip, arm(s, "a0")?.on]).toEqual(["greatArm", "metal", 8, "a1"]);
    expect(arm(press(board({ hand: ["growingPains", "whip"], foes: [{}] }), "grab:a0:a1"), "a0")?.card).toBe("whip");
  });
  it("comes round as that hand for the rest of the fight, and does not do its grabbing now", () => {
    const s = press(board({ hand: ["growingPains", "oneWithButtons", "palm"], foes: [{}], on: { a2: "f1" } }), "grab:a0:a1");
    expect(hull(s)).toBe(100);
    expect(arm(end(press(s, "drop:a0")), "a0")?.card).toBe("oneWithButtons");
  });
  it("of a hand born in this fight it has the grip it was born with", () => {
    const s = end(board({ hand: ["midwife", "growingPains"], foes: [{}], crates: 1, wounds: { 2: 3 }, on: { a0: "w2", a1: "c0" } }));
    const [b] = cards(s, "newborn");
    const t = press(end(press(s, "drop:a1", `grab:${b?.id}:f1`)), `grab:a1:${b?.id}`);
    expect([arm(t, "a1")?.card, arm(t, "a1")?.grip]).toEqual(["newborn", 3]);
  });
  it("It Stuck: if it holds as the fight is won, it stays so for good", () => {
    const o = board({ hand: ["growingPains+own", "whip+own"], foes: [{ hull: 1 }], on: { a1: "f1" } });
    const s = press({ ...o, arms: o.arms.map((a) => ({ ...a, uid: `u${a.id}` })) }, "grab:a0:a1");
    expect(night(s).earned).toEqual([{ v: "lose", id: "growingPains", uid: "ua0" }, { v: "card", id: "whip", way: "own" }]);
    expect(night(press(s, "drop:a0")).earned).toEqual([]);
  });
  it("Borrowed: a foe in it fires at the weakest, and not at her if it is caught", () => {
    const at = (pull: number) => night(board({ hand: ["growingPains+metal:2"], foes: [{ pull, acts: [shot(2, 9)] }, { hull: 50 }], on: { a0: "f1" } }));
    expect([hull(at(2), 1), wound(at(2), 2)]).toEqual([41, 0]);
    expect([hull(at(3), 1), wound(at(3), 2)]).toEqual([41, 9]);
  });
});

/** Presses the first key that `pick` likes for as long as there is one, and says how many there were. */
const spin = (s: State, pick: (key: string) => boolean): { readonly s: State; readonly n: number } => {
  let at = s;
  for (let n = 0; n < 200; n++) {
    const key = keys(K, at).find(pick);
    if (key === undefined) return { s: at, n };
    at = press(at, key);
  }
  throw new Error("this turn does not end");
};

describe("Loops, and what ends them", () => {
  const many = (card: string, n: number) => Array.from({ length: n }, () => card);
  it("Nip on Nip: the deck runs out", () => {
    const { n } = spin(board({ hand: ["nip"], deck: many("nip", 11), foes: [{}] }), (k) => k.startsWith("grab:") && /:r\d$/.test(k));
    expect(n).toBeLessThanOrEqual(12);
  });
  it("The Ticklish Bit drawing another: limp hands are not in the deck", () => {
    const { s, n } = spin(board({ hand: ["ticklishBit"], deck: many("ticklishBit+own", 11), foes: [{}], crates: 9 }), (k) => /^(drop:|grab:a\d+:(c|f))/.test(k));
    expect(n).toBeLessThanOrEqual(24);
    expect(s.arms.every((a) => a.limp)).toBe(true);
  });
  it("Fat Lip under a Reading Lamp, both held: every shot costs it 1, and it is over", () => {
    let s = press(board({ hand: ["fatLip", "readingLamp", "coldHands", "coldHands"], foes: [{ acts: [shot(4, 5)] }], crates: 1, on: { a0: "c0", a1: "c0", a2: "a0", a3: "a1" } }));
    expect(ask(end(s)).s.things[0]?.n).toBe(10);
    s = end(s, 3);
    expect([held(s, "c0").includes("a0"), end(s).wounds.some((w) => w.n > 0) || (end(s).things[0]?.n ?? 0) < 22]).toEqual([false, true]);
  });
  it("Bad Blood with The Bilge Pump: every turn of it is a container, and then she is lost", () => {
    let s = board({ hand: ["badBlood", "bilgePump", "coldHands", "coldHands"], foes: [{ hull: 400 }], crates: 3, blood: 5, wounds: { 2: 9 }, on: { a0: "f1", a1: "f1", a2: "a0", a3: "a1" } });
    const left: number[] = [];
    for (let i = 0; i < 6 && s.over === null; i++) {
      s = end(s);
      left.push(s.things.length);
    }
    expect([left, s.over]).toEqual([[2, 1, 0, 0], "lost"]);
  });
});
