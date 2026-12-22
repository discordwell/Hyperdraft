// The one thing each driver does, on a road with nothing else on it.

import { expect, test } from "vitest";
import { book, fight } from "../content/index.ts";
import type { Ev, Fight, Foe } from "../fight/index.ts";

type At = Partial<Omit<Foe, "id" | "kind" | "max">> & { readonly kind: string };
/** A fight with these drivers and no others; you are at 0, 0, and drive to the right. */
function road(foes: readonly At[], hand: readonly string[] = ["blast", "gun"]): Fight {
  const s = fight.start({ seed: 3, act: 1, rank: "fight", group: "gate", foes: ["courier"], deck: hand.map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: [], hull: 70, hullMax: 70, rules: { ...book.numbers.rules } });
  const like = s.foes[0]!;
  return { ...s, me: { x: 0, y: 0, h: 0, len: 5 }, due: [], foes: foes.map((f, i) => ({ ...like, id: `f${i}`, max: 60, hp: 60, x: 0, y: 0, h: 0, len: 4, plan: { len: 4, turn: 0 }, ...f })) };
}
function act(s: Fight, ...keys: string[]): { state: Fight; events: readonly Ev[] } {
  let at: { state: Fight; events: readonly Ev[] } = { state: s, events: [] };
  for (const key of keys) at = fight.step(at.state, fight.read(at.state, key) ?? expect.fail(key));
  return at;
}
const harm = (events: readonly Ev[], to: string, card?: string): number => events.reduce((n, e) => n + (e.t === "hit" && e.to === to && (card === undefined || e.card === card) ? (e.dmg ?? 0) : 0), 0);

test("a driver that is shoved takes its course along", () => {
  const s = road([{ kind: "paper", x: 2, y: 1.8, h: 180, plan: { len: 4, turn: -40 } }]);
  const path = (events: readonly Ev[]) => events.find((e) => e.t === "sail" && e.id === "f0")!.path!;
  const [plain, shoved] = [path(act(s, "end").events), path(act(s, "load:c0:starboard", "end").events)];
  expect(shoved[1]! - plain[1]!).toBeGreaterThan(1);
  expect(shoved.at(-2)! - shoved[1]!).toBeCloseTo(plain.at(-2)! - plain[1]!, 1);
});

test("a tailgater ends at you whichever way you go, and the sooner you brake the more it hurts itself", () => {
  const s = road([{ kind: "tailgater", x: -3, y: 0, len: 6 }]);
  const ends = ["sail:4:0", "sail:4:70", "sail:4:-70"].map((key) => act(s, key, "end"));
  for (const { events } of ends) expect(events.some((e) => e.t === "hurt" && e.by === "f0")).toBe(true);
  const near = act({ ...s, foes: s.foes.map((f) => ({ ...f, x: 1, y: 3 })) }, "sail:4:0", "end");
  expect(harm(near.events, "f0", "crash")).toBeGreaterThan(harm(ends[0]!.events, "f0", "crash"));
});

test("a Sunday driver takes the honks meant for what is behind it, yours and theirs", () => {
  const s = road([{ kind: "sunday", x: 2, y: 1.8, h: 180, plan: { len: 2, turn: 0 } }, { kind: "milk", x: 2, y: 3.9, h: 0 }]);
  const { events } = act(s, "load:c1:starboard", "end");
  expect(events.some((e) => e.t === "hit" && e.to === "f1" && e.by === "me")).toBe(false);
  expect(harm(events, "f0", "c1")).toBeGreaterThan(0);
  const shot = road([{ kind: "courier", x: 5, y: 5, h: -90, plan: { len: 0, turn: 0 } }]);
  const wall = { ...shot, foes: [...shot.foes, { ...s.foes[0]!, id: "f1", x: 5, y: 2.4, plan: { len: 0, turn: 0 } }] };
  expect(act(shot, "end").state.hp).toBeLessThan(70);
  expect(act(wall, "end").events.some((e) => e.t === "hurt" && e.by === "f0")).toBe(false);
});

test("a camper hits what is near it when it is parked, and nothing while it drives", () => {
  const s = road([{ kind: "camper", x: 5, y: 2, open: 0, plan: { len: 0, turn: 0 } }]);
  expect(act(s, "end").state.hp).toBe(70);
  expect(act({ ...s, foes: s.foes.map((f) => ({ ...f, open: 1 as const })) }, "end").state.hp).toBeLessThan(70);
});

test("a paper boy throws from the left, then from the right", () => {
  // It comes the other way, with you on its left, two turns running.
  const by = { x: 7, y: -2.6, h: 180, plan: { len: 4, turn: 0 } };
  const first = road([{ kind: "paper", ...by, mute: 2 }, { kind: "sunday", x: -9, y: 0, plan: { len: 0, turn: 0 } }]);
  const one = act(first, "end").state;
  expect(one.hp).toBeLessThan(70);
  const two = { ...one, hp: 70, me: first.me, plan: first.plan, foes: one.foes.map((f) => (f.kind === "paper" ? { ...f, ...by } : f)) };
  expect(act(two, "end").state.hp).toBe(70);
});

test("what a rig tows is left behind when the cab is wrecked, and the fight is won", () => {
  const s = road([{ kind: "rig", x: 2, y: 2, h: 90, hp: 1 }, { kind: "load", x: 2, y: 4.2, h: 90 }, { kind: "load", x: 2, y: 6, h: 90 }]);
  expect(fight.over(act(s, "end").state)).toBe("won");
});

test("a driver that aims at where your drive ends is hit double, and no other", () => {
  const at: At = { kind: "courier", x: 2, y: 2.4, h: 0, plan: { len: 0, turn: 0 } };
  const near = road([{ ...at, h: -35 }]);
  const off = road([{ ...at, h: 90 }]);
  expect([...fight.aims(near)]).toEqual(["f0"]);
  expect([...fight.aims(off)]).toEqual([]);
  expect(harm(act(near, "end").events, "f0", "small")).toBe(2 * harm(act(off, "end").events, "f0", "small"));
});

test("the examiner's item pays when it is done, once, and not after its last turn", () => {
  const far = road([{ kind: "milk", x: -9, y: -3, plan: { len: 0, turn: 0 } }, { kind: "paper", x: 2, y: -1.4, h: 90, open: 0, plan: { len: 0, turn: 0 } }]);
  const item = { x: 5, y: 0, h: 0, last: 1, pay: [{ v: "gold", n: 20 }], worth: 7, done: "open" } as const;
  const asks = {
    spot: { ...item, kind: "spot" }, cones: { ...item, kind: "cones", x: 4.5 }, line: { ...item, kind: "line", x: 5.6 },
    pass: { ...item, kind: "pass", who: "f1", driver: "paper", side: "port" },
  } as const;
  const gold = (s: Fight): number => s.earned.reduce((n, u) => n + (u.v === "gold" ? (u["n"] as number) : 0), 0);
  for (const [kind, it] of Object.entries(asks)) {
    const on = act({ ...far, item: it }, "sail:5:0", "end").state;
    expect([kind, on.item.done, gold(on)]).toEqual([kind, "yes", 20]);
    expect(gold(act({ ...on, me: far.me }, "end").state), kind).toBe(20);
    // Turned hard away from all of them.
    const off = act({ ...far, item: it, foes: far.foes.map((f) => (f.id === "f1" ? { ...f, y: -5 } : f)) }, "sail:5:65", "end").state;
    expect([kind, off.item.done, gold(off)]).toEqual([kind, "no", 0]);
  }
  // Over the line is not at it.
  expect(act({ ...far, item: { ...asks.line, x: 4.6 } }, "sail:5:0", "end").state.item.done).toBe("no");
});

test("a shove that cannot go on is a crash, harder the more was left, and goes on into the next", () => {
  const still = { h: 90, open: 0 as const, plan: { len: 0, turn: 0 } };
  const row = (gap: number): Fight => road([{ kind: "milk", x: 2, y: 1.6, ...still }, { kind: "milk", x: 2, y: 3.1 + gap, ...still }, { kind: "milk", x: 2, y: 4.6 + gap, ...still }], ["blast", "pile", "heavy"]);
  const crash = (s: Fight, ...keys: string[]): number[] => { const { events } = act(s, ...keys, "end"); return ["f0", "f1", "f2"].map((id) => harm(events, id, "crash")); };
  const near = crash(row(0), "load:c0:starboard");
  const apart = crash(row(1.2), "load:c0:starboard");
  expect(near[0]).toBeGreaterThan(apart[0]!);
  expect(apart[0]).toBeGreaterThan(0);
  // The one in the middle is hit and then hits: the shove goes through the whole row.
  expect(near[1]).toBeGreaterThan(near[0]!);
  expect(near[2]).toBeGreaterThan(0);
  expect(crash(row(0), "load:c0:starboard", "load:c2:port")[0]).toBeGreaterThan(near[0]!);
  // What is too heavy to move stays where it is, and is hurt.
  const rig = act(road([{ kind: "rig", x: 2, y: 2, ...still }]), "load:c0:starboard", "end");
  expect(harm(rig.events, "f0", "crash")).toBeGreaterThan(0);
  expect(rig.events.some((e) => e.t === "push")).toBe(false);
});

test("a slick turns their own drive into a crash, and fuel makes that a fire", () => {
  // It crosses the road you came by; its friend stands where it would slide to.
  const s = road([{ kind: "courier", x: 3, y: 3.4, h: -90, len: 5, plan: { len: 5, turn: 0 } }, { kind: "milk", x: 3, y: -3, h: 0, plan: { len: 0, turn: 0 } }], ["slick", "fuel"]);
  const plain = act(s, "sail:7:0", "end");
  const slid = act(s, "sail:7:0", "load:c0:stern", "load:c1:port", "end");
  expect(plain.events.some((e) => e.t === "crash")).toBe(false);
  expect(slid.events.some((e) => e.t === "crash" && e.to === "f0" && e.from === "f1")).toBe(true);
  for (const f of slid.state.foes) expect([f.id, f.hp < 60, f.burn > 0]).toEqual([f.id, true, true]);
});

test("Fake Left makes them aim where the course ended then, wherever you go after", () => {
  const s = road([{ kind: "courier", x: 6, y: -4, h: 150 }, { kind: "courier", x: 7, y: 4, h: 200 }], ["decoy"]);
  const lured = act(s, "sail:5:40", "helm:c0").state;
  expect(fight.aims(lured).size).toBeGreaterThan(0);
  expect(fight.aims(act(lured, "sail:5:-40").state).size).toBe(0);
});

test("What He Said does what the card before it on its side did, and nothing without one", () => {
  const s = road([{ kind: "paper", x: 2, y: 2.6, h: 0, plan: { len: 0, turn: 0 } }], ["gun", "echo"]);
  const after = act(s, "load:c0:starboard", "load:c1:starboard", "end").events;
  expect(harm(after, "f0", "c1")).toBe(harm(after, "f0", "c0"));
  expect(harm(after, "f0", "c0")).toBeGreaterThan(0);
  expect(harm(act(s, "load:c1:starboard", "load:c0:starboard", "end").events, "f0", "c1")).toBe(0);
});

test("with Hit and Run a crash shoves the ship aside and the drive goes on past it", () => {
  const s = road([{ kind: "paper", x: 2.5, y: 0.3, h: 0, plan: { len: 0, turn: 0 } }], ["plow"]);
  const [stops, goes] = [act(s, "end"), act(s, "load:c0:bow", "end")];
  expect(stops.state.me.x).toBeLessThan(2.5);
  expect(goes.state.me.x).toBeCloseTo(5, 1);
  expect(goes.events.find((e) => e.t === "push")!.y).toBeGreaterThan(1.5);
  expect(goes.events.some((e) => e.t === "pass" && e.to === "f0")).toBe(true);
});

test("what a wreck did not need of a Write-Off hits the ship nearest to it, however far that is", () => {
  const s = road([{ kind: "paper", x: 2, y: 2.8, h: 0, hp: 3, plan: { len: 0, turn: 0 } }, { kind: "sunday", x: 9, y: 5, plan: { len: 0, turn: 0 } }, { kind: "sunday", x: -9, y: -5, plan: { len: 0, turn: 0 } }], ["over"]);
  const { events } = act(s, "load:c0:starboard", "end");
  const [first, next] = events.filter((e) => e.t === "hit" && e.card === "c0");
  expect(first!.to).toBe("f0");
  expect(next!.to).toBe("f1");
  expect(next!.dmg).toBeGreaterThan(0);
});

test("a U-Turn puts what was behind her ahead at once, and Floor It cannot bend", () => {
  const s = road([{ kind: "sunday", x: -4, y: 2.4, plan: { len: 0, turn: 0 } }], ["about", "floor"]);
  const round = act(s, "helm:c0").state;
  expect(round.me.h).toBe(180);
  expect(act(round, "end").events.some((e) => e.t === "pass" && e.to === "f0" && e.side === "port")).toBe(true);
  const fast = act(s, "sail:5:40", "helm:c1").state;
  expect([fast.plan.turn, fight.most(fast, 5)]).toEqual([0, 0]);
  expect(fight.reach(fast).hi).toBeGreaterThan(fight.reach(s).hi + 5);
});

test("a Litterbug leaves a cone for every card still in the hand", () => {
  const s = road([{ kind: "sunday", x: -9, y: 5, plan: { len: 0, turn: 0 } }], ["litter", "gun", "leak", "gun"]);
  expect(act(s, "load:c0:bow", "end").state.mines.filter((m) => m.mine)).toHaveLength(3);
});
