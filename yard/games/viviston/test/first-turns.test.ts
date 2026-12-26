// What somebody who has never played met in their first turns, and what the page did or did not say to it (the first ten readers of the new look, 26 December 2026).

import { expect, test, vi } from "vitest";
import { ranks } from "../client/fight/late.ts";
import { relief } from "../client/fight/teach.ts";
import { rules } from "../client/fight/rules.ts";
import { pointsAt } from "../client/mouse.ts";
import { GROUPS } from "../content/groups.ts";
import { door as makeDoor } from "../fight/door.ts";
import type { Since } from "../rules/fight-door.ts";
import type { State } from "../fight/types.ts";
import { allowed, board, BOOK, end, press } from "./board.ts";
import { browser, draw, goes, page, phones, seen, spot } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();

const DOOR = makeDoor(BOOK);
/** The fight after these acts, as the page has it: each of them can still be taken back. */
function after(from: State, ...keys: readonly string[]): { readonly s: State; readonly since: Since<State> } {
  let s = from, since: Since<State> | undefined; for (const key of keys) { since = DOOR.noted(s, DOOR.read(s, key)!, since); s = press(s, key); } return { s, since: since! };
}
const rests = (): void => draw(25);

// Each time, on the phone: rest a finger on a container that a Sling holds, to read it, and the next pull at a ship did nothing and said nothing.
test("a finger that has rested on something to read it holds nothing, and the next pull goes", async () => {
  const from = board({ hand: ["sling", "palm"], foes: ["picket"], crates: 3, turn: 2 }), { s, since } = after(from, "grab:a0:c0"), { stage, done, shows } = await page(s, { phone: true }); shows(s, { since: since as never }); draw(20);
  const at = spot(stage.p("c0")); stage.down(at); rests(); stage.up(at); expect([stage.grab, done]).toEqual([null, []]); draw(3);
  const to = spot(stage.p("f1")); goes(stage, spot(stage.p("c0")), to); stage.up(to); expect(done).toEqual(["throw:c0:f1"]); stage.dispose();
});

// One reader's containers went up as shields twice: a finger came to rest on them while a hand was picked up.
test("while a hand is picked up a finger that rests on a goal reads it, and a tap does it", async () => {
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], crates: 3, turn: 2 }), { stage, done, told } = await page(s, { phone: true }), hand = spot(stage.p("a0"));
  stage.down(hand); draw(2); stage.up(hand); expect(stage.grab?.stuck).toBe(true); const box = spot(stage.p("c0"));
  for (const at of [box, spot(stage.p("f1"))]) { stage.down(at); rests(); if (at !== box) expect(told(), "it says what it is").not.toBe(""); stage.up(at); expect([stage.grab?.by, done], "the hand is still up").toEqual(["a0", []]); }
  stage.down(box); draw(2); stage.up(box); expect(done).toEqual(["grab:a0:c0"]); stage.dispose();
});

// Three of nine pulled a container that a hand had only just taken on to a ship: nothing came of it, and nothing was said.
test.each(phones)("a container that was only just taken, brought to a ship, says when it can be thrown, on %s", async (_, phone) => {
  const from = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], crates: 3, turn: 2 }), { s, since } = after(from, "grab:a0:c0"), { stage, done, shows, written } = await page(s, { phone }); shows(s, { since: since as never }); draw(20);
  const to = spot(stage.p("f1")); goes(stage, spot(stage.p("c0")), to); draw(8); expect(written().map((q) => q.s).join(" ")).toMatch(/It can be thrown next/); stage.up(to); expect(done).toEqual([]); stage.dispose();
});

// None of the four who met the Muster could read its sign: it said one, two and three come, and three came every turn.
test("the sign of ships that wait behind the row says how many come next", () => {
  const { foes, arrives } = GROUPS["muster"]!, late = arrives!.filter((q) => q.turn > 1), first = foes.length - late.length; let s = board({ hand: ["palm"], foes: foes.slice(0, first), blood: 999, turn: 1 }) as State;
  s = { ...s, comes: late.map(({ turn }, i) => ({ kind: "muster", in: turn - 1, slot: 8 + first + i })) } as State;
  while ((s.comes ?? []).length > 0) { const says = ranks(seen(s)).filter((q) => q.rank === 0).length, had = s.comes!.length, next = end(s); expect(says).toBe(had - (next.comes ?? []).length); /* so that there is room for the next ones */ s = { ...next, foes: next.foes.slice(-1) }; }
});

// A run on Hard: every hand held, no new one came, three blows were due. The player let go of all four, and what each of them could have stopped was said nowhere.
test("with every hand full and a blow due it is known what one of them would stop, pulled over to a container", () => {
  const foes = [{ kind: "picket", hull: 60 }, { kind: "cutter", acts: [{ t: "shot", rib: 2, n: 7 }] }] as const, full = board({ hand: ["palm:1", "palm:1"], foes, crates: 4, on: { a0: "f1", a1: "f1" }, turn: 3 }), free = board({ hand: ["palm:1", "palm:1"], foes, crates: 4, on: { a0: "f1" }, turn: 3 });
  expect(relief(seen(full), rules)).toEqual({ rib: 2, takes: 7 }); expect(relief(seen(free), rules), "a hand is free").toBeNull();
});

// A part or a wreck was taken unread by one press after another: the next page opened under the mouse with its part already picked.
test("what comes under a mouse that lies still is not picked before the mouse goes to it", () => {
  const lay = { x: 500, y: 300 }; expect(pointsAt(lay, { clientX: 503, clientY: 302 }), "it trembles").toBe(false); expect(pointsAt(lay, { clientX: 560, clientY: 300 })).toBe(true);
});

// "33 → 15" stood at The Forty, a wreck was thrown at it, and 22 was left: half gone it tears itself out of every hand, and nothing said so before (Hard, on a phone, 2026-12-26). What is shown is what comes.
test.each(phones)("a throw that makes a ship tear loose says so, and shows what is left of the ship as the turn ends, on %s", async (_, phone) => {
  const s = board({ hand: ["palm:11", "palm:7", "palm:5"], deck: ["palm", "palm"], foes: ["usualChannels", "picket"], things: [{ kind: "wreck", n: 11, in: "a2" }], on: { a0: "f1", a1: "f1" }, crates: 4, turn: 4 }); s.foes[0]!.hull = 33; const k = s.arms[2]!.on!, { stage, written } = await page(s, { phone }), said = (): string => written().map((q) => q.s).join(" "), left = (of: State): string => `→${end(of).foes.find((f) => f.id === "f1")!.hull}`; draw(20);
  expect(left(s)).toBe("→15"); expect(said()).toContain("→15");
  const to = spot(stage.p("f1")); goes(stage, spot(stage.p(k)), to); draw(8); expect(stage.over()?.key).toBe(`throw:${k}:f1`); expect(left(press(s, `throw:${k}:f1`))).toBe("→22"); expect(said()).toContain("→22"); expect(said()).not.toContain("→15"); expect(said()).toMatch(/tears loose/i); stage.dispose();
});

// A container was pulled out of its cubicle before the bay where Fourth Gate lies: a Palm took it, it stood nowhere, "Fourth Gate lets nothing stand here", and the Palm was spent (Hard, on a phone, 2026-12-26).
test.each(phones)("a container that is pulled out of its cubicle before a bay stands before that bay, and where it can't no hand is spent, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], people: ["warden"], foes: [{ kind: "picket", acts: [{ t: "shot", rib: 0, n: 6 }] }], crates: 7, turn: 2 }), at = (rib: number) => { const { x, y } = stage.bayAt(rib); return { x, y }; }, { stage, done, shows, written } = await page(s, { phone }); draw(20);
  for (const id of ["c1", "c4"]) { goes(stage, spot(stage.p(id)), at(2)); draw(8); expect(written().map((q) => q.s).join(" ")).toMatch(/Fourth Gate lets nothing/); stage.up(at(2)); expect(done, id).toEqual([]); draw(20); }
  goes(stage, spot(stage.p("c1")), at(4)); draw(4); stage.up(at(4)); const [grab] = done.splice(0); expect(grab).toMatch(/^grab:a\d:c1$/); shows(press(s, grab!)); draw(60); expect(done).toEqual(["put:c1:4"]); stage.dispose();
});

// On Hard one player pulled a Keelhaul at a ship several times and it never dragged one: nothing said that the ship has to be caught. Another was told of a ship on a Hostage Line to catch it first, which the words of that hand deny (2026-12-26).
test.each(phones)("a Keelhaul says that its ship has to be caught, and a ship on a Hostage Line is never told so, on %s", async (_, phone) => {
  const at = (stage: Awaited<ReturnType<typeof page>>["stage"], rib: number) => { const { x, y } = stage.bayAt(rib); return { x, y }; };
  { const { stage, done, written } = await page(board({ hand: ["keelhaul", "palm"], foes: ["bailiff"], on: { a0: "f1" }, crates: 3, turn: 2 }), { phone }); draw(20); goes(stage, spot(stage.p("a0")), at(stage, 3)); draw(8); expect(written().map((q) => q.s).join(" ")).toMatch(/Catch the ship first/); stage.up(at(stage, 3)); expect(done).toEqual([]); stage.dispose(); }
  for (const [kind, turn] of [["usualChannels", 2], ["usualChannels", 4], ["bailiff", 2]] as const) for (const rib of [null, 1]) {
    const s = board({ hand: ["dogLead", "palm"], foes: [kind], on: { a0: "f1" }, crates: 3, turn }), it = seen(rib === null ? s : press(s, `put:f1:${rib}`)); for (const to of ["", "r0", "r1", "r4", "w1"]) expect(rules.refuses(it, "f1", to)?.text ?? "", `${kind} ${to}`).not.toMatch(/Catch it first/);
  }
});

// A container was pulled out of its cubicle straight on to a ship, twice, with Jane Novak aboard, whose words say that it can be thrown as it is taken: a hand took it, and it was not thrown, without a word (2026-12-26).
test.each(phones)("a container that is pulled out of its cubicle on to a ship is thrown there if that can be, and otherwise no hand is spent and it says when, on %s", async (_, phone) => {
  for (const people of [["pim"], []]) {
    const s = board({ hand: ["palm", "palm"], people, foes: [{ kind: "picket", acts: [] }], crates: 4, turn: 2 }), { stage, done, shows, written } = await page(s, { phone }), said = (): string => written().map((q) => q.s).join(" "); draw(20);
    const to = spot(stage.p("f1")), hull = s.foes[0]!.hull; goes(stage, spot(stage.p("c1")), to); draw(8);
    if (people.length === 0) { expect(said()).toMatch(/Next turn it can be thrown/); stage.up(to); expect(done).toEqual([]); stage.dispose(); continue; }
    const told = said(); stage.up(to); const [grab] = done.splice(0); expect(grab).toMatch(/^grab:a\d:c1$/); const then = press(s, grab!), left = press(then, "throw:c1:f1").foes[0]!.hull; expect(left).toBeLessThan(hull); expect(told, "it says what is left of the ship").toContain(`→${left}`); shows(then); draw(60); expect(done).toEqual(["throw:c1:f1"]); stage.dispose();
  }
});

// Hard, on a phone: a wreck that drifted, a hand that was spent and a container with no hand free were pulled at, and nothing said why nothing came of it (2026-12-26).
test.each(phones)("no pull at a thing or a ship ends without a word, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }, "bumboat"], things: [{ kind: "wreck" }], on: { a1: "f2" }, crates: 4, turn: 2 }), full = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [] }], on: { a0: "f1" }, crates: 4, turn: 2 }), k = s.things.find((x) => x.kind === "wreck")!.id, silent: string[] = [];
  for (const [of, ids] of [[s, [k, "f1", "f2"]], [full, ["c0", "f1"]]] as const) for (const id of ids) for (const to of ["f1", "c2", "c3"]) { if (to === id) continue; const { stage, written } = await page(of, { phone }); draw(20); const before = new Set(written().map((q) => q.s)); goes(stage, spot(stage.p(id)), spot(stage.p(to))); draw(8); if (stage.over() === null && !written().some((q) => !before.has(q.s) && /[a-z]{3}/i.test(q.s)) && (stage as unknown as { readonly refusal: unknown }).refusal === null) silent.push(`${id} to ${to}`); stage.dispose(); }
  expect(silent).toEqual([]);
});

// A Strongarm that had taken a hand said "Strikes for 32" and under it "Does nothing", and once a piece of it had gone it stood pale, without a number, and still struck (Hard, 2026-12-26).
test("a ship that strikes is not said to do nothing, and one that lost a piece this turn shows the hull of the next", async () => {
  const took = end(board({ hand: ["greatArm"], deck: ["palm", "palm", "palm", "palm", "palm"], foes: ["pressBoat"], hard: true, crates: 4, turn: 2 })); expect(took.foes[0]!.acts.map((a) => a.t)).toContain("none"); expect(rules.tell(seen(took), "f1")!.now).not.toMatch(/does nothing/i);
  const f = took.foes[0]!, half = f.max / 2, lost = { ...took, foes: [{ ...f, hull: half, lost: half }] } as State, { stage, written } = await page(lost, { phone: false }); draw(20); expect(written().map((q) => q.s)).toContain(`${half}`); stage.dispose();
});

// The first hint about containers was not true: "It stops blows at this bay" stood at one that the Snatcher took before the blow came (a newcomer, 2026-12-26).
test("no line promises that a container stops a blow which it does not stop, for a ship takes it first", async () => {
  vi.resetModules(); const { line, learnt } = await import("../client/fight/teach.ts"); for (const what of ["hand", "half", "caught", "over"]) learnt(what);
  let taken = 0;
  for (const kind of ["bailiff", "picket"]) for (const turn of [1, 2, 3, 4]) {
    const s = press(board({ hand: ["palm", "palm"], foes: [kind, { kind: "boom", acts: [{ t: "shot", rib: 2, n: 5 }] }], crates: 4, turn }), "grab:a0:c0"), it = seen(allowed(s, "put:c0:2") ? press(s, "put:c0:2") : s), steals = rules.ends(it).events.some((e) => e.t === "seize" && e.id === "c0"), stops = rules.ends(it).events.some((e) => e.t === "block" && e.id === "c0"); taken += Number(steals);
    const said = line(it, rules, null)?.what; if (steals) { expect(stops).toBe(false); expect(said, `${kind}, turn ${turn}`).toBe("stolen"); } else expect(said, `${kind}, turn ${turn}`).not.toBe("stolen");
  }
  expect(taken).toBeGreaterThan(0);
});

// Found by finger, 2026-12-26: a hand that was let go of on the lower half of another took a container out of the cubicle behind that.
test.each(phones)("on another hand it is that hand that is meant, and no container behind it, on %s", async (_, phone) => {
  const s = board({ hand: ["palm:3", "greatArm:7"], foes: ["picket"], things: [{ kind: "crate", in: "a1", rib: 2 }], crates: 5, turn: 3 }), { stage } = await page(s, { phone }); draw(20); const p = spot(stage.p("a1")), had = new Set<string>();
  for (const dy of [0, 10, 20, 30]) { goes(stage, spot(stage.p("a0")), { x: p.x, y: p.y + dy * (phone ? 0.7 : 1) }); draw(3); had.add(stage.over()?.key ?? "nothing"); stage.cancel(); draw(2); }
  expect([...had].filter((key) => !key.includes("a1"))).toEqual([]); stage.dispose();
});
