// The board of a fight goes on, and what is seen there is what is taken. That every act can be done by hand and by key is in `played.test.ts`, what the board says in `told.test.ts`; how any of it looks is judged in a picture.

import { expect, test, vi } from "vitest";
import { fightKeys } from "../client/engine.ts";
import { rules } from "../client/fight/rules.ts";
import type { Ev } from "../client/fight/seam.ts";
import { PARTS } from "../content/cards.ts";
import { cubiclesIn, step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { door as makeDoor } from "../fight/door.ts";
import { board, BOOK, K } from "./board.ts";
import { acts, keysOf } from "./boards.ts";
import { browser, draw, far, goes, page, phones, seen, spot, tamed } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();

// Regression (2026-12-23): the window was hidden, the turn passed without a picture, and the board never came free.
test("a turn of which no picture came, and one that never begins, hold the board for a moment and not for good", async () => {
  const s = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 } });
  for (const begins of [true, false]) {
    const { stage, shows, plays } = await page(s), { state, played } = plays(s, "end"); if (begins) expect(stage.busy).toBe(true); else { shows(s); draw(3); }
    shows(state, { played }); draw(begins ? 100 : 200);
    expect([stage.busy, stage.view?.turn, stage.view?.blood], `it began: ${begins}`).toEqual([false, state.turn, state.blood]); stage.dispose();
  }
});

// Regression (2026-12-27): at Instant the page's clock is through before the board has seen it run, and four of five turns stood still for two and a half seconds.
test("at Instant the next turn stands there at once", async () => {
  const s = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 } }), { stage, shows } = await page(s, { pace: () => 0 }), { state, events } = step(K, s, "end");
  shows(state, { played: { n: 1, key: "end", events: events as readonly Ev[] } }); draw(3);
  expect([stage.busy, stage.view?.turn]).toEqual([false, state.turn]); stage.dispose();
});

// Regression (2026-12-22): Undo, Undo, and no hand could be taken up any more. (2026-12-24): after a look at an earlier turn the last act was played once more.
test("after Undo, and after a look at an earlier turn, the board stands free in that fight and plays nothing twice", async () => {
  let jumps = 0; const first = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), { stage, shows, plays } = await page(first, { calm: false, jumps: () => jumps }), stands = (): unknown[] => [stage.busy, stage.view?.turn, stage.view?.arms.filter((a) => a.on !== null).length];
  plays(first, "end"); shows(first); draw(1); expect(stands(), "it is taken back before its first picture").toEqual([false, first.turn, 0]);
  const turn = plays(first, "end"), second = turn.state; draw(2); shows(second, { played: turn.played }); draw(100);
  const grab = plays(second, acts(second).find((k) => k.startsWith("grab:"))!); draw(1); shows(grab.state, { played: grab.played }); draw(1);
  shows(second, { played: turn.played }); draw(20); expect(stands(), "the act is taken back").toEqual([false, second.turn, 0]);
  shows(grab.state, { played: grab.played }); expect(stands()[2], "and done again").toBe(1); shows(first); draw(20); expect(stands(), "all is taken back").toEqual([false, first.turn, 0]);
  shows(second, { played: turn.played }); draw(100); jumps++; shows(first); draw(1); expect(stands(), "an earlier turn").toEqual([false, first.turn, 0]);
  jumps++; shows(second, { played: turn.played }); draw(1); expect(stands(), "and back").toEqual([false, second.turn, 0]); stage.dispose();
});

// Regression (2026-12-23): "End the turn" was pressed while her doors still stood open, and blows fell on them from ships that were not there yet.
test("what is pressed in a new fight waits until her doors are shut and the ships are in their places, and in one that goes on it waits for nothing", async () => {
  let falls = 0; const { stage } = await page(board({ hand: ["palm"], foes: ["picket"], turn: 1 }), { calm: false, falls: () => falls }); draw(40); expect(stage.awaits, "the doors stand open").toBe(true);
  falls = 0.4; draw(45); expect(stage.awaits, "the last door is not shut").toBe(true); falls = 1.4; draw(2); expect(stage.awaits).toBe(false); const at = spot(stage.p("f1")); draw(60); expect(far(stage.p("f1"), at), "it was there").toBeLessThan(10); stage.dispose();
  const later = await page(board({ hand: ["palm"], foes: ["picket"], turn: 2 }), { calm: false }); expect(later.stage.awaits).toBe(false); later.stage.dispose();
});

// Regression (2026-12-24), "Cannot set properties of undefined": while the first act waited for the ships, a throw of what no hand there had yet taken was offered.
test("while an act waits, only what can be done in the fight that is shown is offered", () => {
  const s = board({ hand: ["longNose", "palm"], foes: ["picket"], crates: 3, turn: 1 }), after = step(K, s, "grab:a0:c0").state, as = (of: State) => keysOf(of).map((key) => ({ key: `f:${key}` }));
  const offered = fightKeys({ obs: { legal: as(s) }, legal: new Set(as(after).map((q) => q.key)) } as unknown as Parameters<typeof fightKeys>[0]);
  expect(offered.size).toBeGreaterThan(0); expect(keysOf(after).some((k) => !offered.has(k)), "something can be done only after it").toBe(true); for (const key of offered) expect(() => rules.tries(seen(s), key), key).not.toThrow();
});

// Regression (2026-12-24): the board gave up a turn that it held back itself, and it went by without a picture.
test("a turn that waits for the ships of a new fight is played once they are there, however long that takes", async () => {
  let falls = 0, at: number | null = null; const s = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 }, turn: 1 }), { stage, shows } = await page(s, { calm: false, falls: () => falls }), { state, events } = step(K, s, "end");
  shows(s, { next: seen(state), played: { n: 1, key: "end", events: events as readonly Ev[] }, clock: () => at, legal: new Set() }); draw(150); expect([stage.awaits, stage.view?.turn]).toEqual([true, 1]);
  falls = 9; draw(50); at = 0; draw(2); expect([stage.awaits, stage.busy, stage.view?.turn], "it is played").toEqual([false, true, 1]); stage.dispose();
});

// Regression (2026-12-23), every turn: a ship sinks as it is caught, and the next hand was let go of where it had just been. "There is nothing to hold here."
test("a hand never misses a ship because that has moved: it is taken where it was and where it is", async () => {
  const s = board({ hand: ["palm:9", "palm:3"], foes: ["picket", "picket"], turn: 2 }), caught = step(K, s, "grab:a0:f1").state;
  for (const early of [true, false]) for (const where of ["was", "is"]) {
    const { stage, shows, done } = await page(s, { calm: false }), was = spot(stage.p("f1")), from = spot(stage.p("a1")), takes = (): void => { stage.down(from); stage.move({ x: from.x, y: from.y - 60 }); };
    if (early) takes(); shows(caught); draw(3); if (!early) takes(); const at = where === "was" ? { x: was.x, y: was.y - 40 } : spot(stage.p("f1")); stage.move({ x: at.x + 30, y: at.y + 60 }); draw(8); stage.move(at); draw(25); stage.up(at);
    expect(done, `taken up ${early ? "before it was caught" : "while it sank"}, let go of where it ${where}`).toEqual(["grab:a1:f1"]); stage.dispose();
  }
});

// Regression (2026-12-22): the wreck in a hand stood at 1170, then at 1021, then at 607 across, and the next drag took hold of nothing.
test.each(phones)("a held thing keeps its place while the turn lasts, whatever the other hands do, on %s", async (_, phone) => {
  for (const [kind, holder] of [["wreck", 0], ["crate", 4]] as const) {
    let s = board({ hand: ["palm:6", "palm:6", "palm:6", "palm:6", "palm:6"], foes: ["picket", "bailiff", "wrecker"], things: [{ kind, n: 6, in: `a${holder}` }], crates: 3, wounds: { 1: 4, 3: 5 }, turn: 2 }); const id = s.things.find((q) => q.home === null)!.id, { stage, shows, plays } = await page(s, { phone }), first = spot(stage.home.get(id)!);
    for (const [i, to] of ["f3", "f1", "f2", "w3"].entries()) { const { state, played } = plays(s, `grab:a${[1, 2, 3, 4 - holder][i]}:${to}`); s = state; shows(s, { played }); draw(20); expect(spot(stage.home.get(id)!), `${kind}, after a hand went to ${to}`).toEqual(first); }
    stage.dispose();
  }
});

// Regression (found by a finger, 2026-12-24): two hands that pass each other as the turn ends were taken for one another.
test("while her hands still change places after a turn a press takes the hand that is seen there", async () => {
  const s = board({ hand: ["palm:3", "palm:4", "palm:5", "greatArm", "palm:2", "palm:6"], deck: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], crates: 4, on: { a1: "f1" }, turn: 1 }), { stage, shows, plays } = await page(s, { phone: true, calm: false }), { state, played } = plays(s, "end"); let t: number | null = 0, moved = 0;
  shows(s, { next: seen(state), played, clock: () => t, legal: new Set() }); for (; t < 4000; t += 40) draw(1); t = null; shows(state, { played, clock: () => t });
  for (let i = 0; i < 25; i++) { draw(1); for (const { id, on } of stage.view!.arms) { const palm = stage.drawn.get(id)?.palm, to = stage.home.get(id); if (on !== null || palm === undefined || to === undefined) continue; moved = Math.max(moved, far(palm, to)); expect(stage.under(palm), `${i * 40} ms: ${id} is seen there`).toBe(id); } }
  expect(moved, "they do change places").toBeGreaterThan(40); stage.dispose();
});

// Found 2026-12-25: a hand on a wreck, and two on one wound, went from one side to the other with every picture.
const held = (one: number, on: Readonly<Record<string, string>>): State => board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: ["picket"], wounds: { 4: 9 }, things: [{ kind: "wreck", in: `a${one}` }], on, turn: 2 });
const PAIRS = [0, 1, 2, 3, 4].flatMap((a) => [0, 1, 2, 3, 4].filter((b) => b > a).map((b) => [a, b] as const));
/** What hops while nothing moves, and what is taken where a hand is seen. */
async function hops(boards: readonly State[], phone: boolean): Promise<readonly string[]> {
  const said: string[] = [];
  for (const s of boards) {
    const { stage } = await page(s, { phone }), busy = s.arms.filter((a) => a.on !== null), where = busy.map((a) => `${a.id} on ${a.on}`).join(", ");
    for (let i = 0, was = busy.map((a) => spot(stage.p(a.id))); i < 5; i++) { draw(); const now = busy.map((a) => spot(stage.p(a.id))); for (const [n, a] of busy.entries()) if (far(now[n]!, was[n]!) > 1) said.push(`${where}: ${a.id} goes ${Math.round(far(now[n]!, was[n]!))}`); was = now; }
    for (const a of busy) { const palm = stage.drawn.get(a.id)?.palm; if (palm === undefined) continue; stage.down(spot(palm)); if (stage.grab !== null && stage.grab.by !== a.id) said.push(`${where}: a press where ${a.id} is seen takes ${stage.grab.by}`); stage.cancel(); draw(3); }
    stage.dispose();
  }
  return [...new Set(said)];
}
test.each(phones)("while nothing moves a hand stays where it holds, and a press there takes that hand, on %s", async (_, phone) => {
  expect(await hops([0, 1, 2, 3, 4].map((n) => { const [one, two] = [0, 1, 2, 3, 4].filter((i) => i !== n); return held(n, { [`a${one}`]: "w4", [`a${two}`]: "w4" }); }), phone)).toEqual([]);
});
test.each(phones)("and so do two hands that hold one wreck, on %s", async (_, phone) => {
  expect(await hops(PAIRS.map(([a, b]) => { const s = held(a, {}), wreck = s.arms[a]!.on; return { ...s, arms: s.arms.map((q, i) => (i === b ? { ...q, on: wreck } : q)) }; }), phone)).toEqual([]);
});

/** A place in the ring of this ship where no hand lies on it; or its very middle, where a hand covers a small one whole. */
const bare = (stage: Awaited<ReturnType<typeof page>>["stage"], id: string): { x: number; y: number } => { const p = stage.p(id), r = 0.8 * stage.radius(id); return [...Array.from({ length: 16 }, (_, i) => ({ x: p.x + r * Math.cos((i * Math.PI) / 8), y: p.y + r * Math.sin((i * Math.PI) / 8) })), spot(p)].find((q) => stage.under(q) === id)!; };
// Five of ten newcomers wanted one hand off a caught ship and got the whole ship, some of them twice (2026-12-27): on a hand it is that hand, caught or not, on all the rest of the ship and its ring the ship, and a word says which before it is pulled.
// Reported 2026-12-24: "Pulling a tired hand from a caught ship to another ship throws the ship instead of moving the hand." And 2026-12-26, on a phone: five times in three fights the finger had the hand that lay on a caught ship, and not the ship.
test.each(phones)("what is pulled is what goes: a hand by its palm or its arm, and the ship it holds by all the rest of it, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:5", "palm:4"], deck: ["palm"], foes: ["muster", "muster", "muster"], crates: 4, on: { a0: "f1" }, turn: 2 }), { stage, done, shows, written } = await page(s, { phone });
  for (const [from, key] of [[stage.belowRing(s.arms[0]!)!, "move:a0:f2"], [stage.drawn.get("a0")!.palm, "move:a0:f2"], [bare(stage, "f1"), "throw:f1:f2"]] as const) { stage.move(spot(from)); draw(2); expect(written().map((q) => q.s)).toContain(key[0] === "m" ? "This hand" : "The ship, with its hand"); const to = spot(stage.p("f2")); goes(stage, spot(from), to); stage.up(to); expect(done.splice(0)).toEqual([key]); shows(s); draw(20); }
  // One whose palm lies out over the ring, and one on a ship that is not caught.
  const loose = tamed({ hand: ["palm:3", "palm:4"], deck: ["palm"], foes: ["muster", { kind: "muster", acts: [] }], crates: 4, on: { a0: "f1" }, turn: 2 }); loose.foes[0]!.tame = false; loose.foes[0]!.pull = 9; shows(loose); draw(30);
  const to = spot(stage.p("f2")); goes(stage, spot(stage.drawn.get("a0")!.palm), to); stage.up(to); expect(done.splice(0)).toEqual(["move:a0:f2"]);
  stage.dispose();
});

// A newcomer wanted a hand on another ship, and five times it threw what it held; and whoever took a container that hung over another arm had that arm, and a ship came loose (2026-12-26).
test.each(phones)("and so with a container, a wreck and a missile: pulled at itself it is thrown, and the hand that has it, pulled at itself, goes to the ship, on %s", async (_, phone) => {
  for (const kind of ["crate", "wreck", "shell"] as const) {
    const s = board({ hand: ["palm:5", "palm:4"], deck: ["palm"], foes: ["muster", { kind: "muster", acts: [] }], things: [{ kind, n: 5, in: "a0", rib: 2 }], crates: 4, turn: 2 }), id = s.arms[0]!.on!, { stage, done, shows } = await page(s, { phone });
    for (const [from, key] of [[stage.drawn.get("a0")!.palm, "move:a0:f1"], [{ x: stage.p(id).x, y: stage.p(id).y - 4 }, `throw:${id}:f1`]] as const) { const to = spot(stage.p("f1")); goes(stage, spot(from), to); stage.up(to); expect(done.splice(0), kind).toEqual([key]); shows(s); draw(20); }
    stage.dispose();
  }
});

test.each(phones)("a container that hangs before the arms of others is what is taken there, on %s", async (_, phone) => {
  const wrong: string[] = [];
  for (const rib of [0, 1, 2, 3, 4]) for (const at of [0, 2, 4]) {
    const s = tamed({ hand: ["palm:5", "greatArm", "palm:4", "palm:5"], foes: [{ kind: "muster", acts: [] }, { kind: "picket", acts: [] }, { kind: "bailiff", acts: [] }], things: [{ kind: "crate", n: 5, in: "a0", rib }], crates: 4, on: { a1: "f1", a2: "f2", a3: "f3" }, turn: 3 }); if (at !== rib) s.foes[0]!.rib = at; const id = s.arms[0]!.on!, { stage } = await page(s, { phone }), c = spot(stage.p(id)), k = phone ? 0.49 : 1;
    for (const [x, y] of [[0, 0], [-20, -14], [20, -14], [0, -24]] as const) { const got = stage.under({ x: c.x + x * k, y: c.y + y * k }); if (got !== id) wrong.push(`before bay ${rib}, a ship before ${at}, ${x},${y}: ${got}`); } stage.dispose();
  }
  expect(wrong).toEqual([]);
});

// Reported 2026-12-24: a wall is far broader than its ring, and a hand that was moved along it was let go of, and done for the turn.
test.each(phones)("a hand that is moved along a wall it holds still holds it, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:5", "palm:4"], foes: ["everythingInItsPlace", "station", "station"], crates: 4, on: { a0: "f1" }, turn: 2 }), { stage, done } = await page(s, { phone }), [w, h] = phone ? [844, 390] : [1728, 934], p = stage.p("f1");
  const along = Array.from({ length: 200 }, (_, i) => ({ x: ((i % 20) + 0.5) * (w! / 20), y: (Math.floor(i / 20) + 0.5) * (h! * 0.045) })).filter((q) => far(q, p) > stage.radius("f1") + 40 * (w! / 1728) && stage.under(q) === "f1"); expect(along.length).toBeGreaterThan(2);
  for (const to of [along[0]!, along.at(-1)!]) { goes(stage, spot(stage.belowRing(s.arms[0]!)!), to); expect(stage.over()).toBeNull(); stage.up(to); expect(done).toEqual([]); draw(10); }
  stage.dispose();
});

// Reported 2026-12-24: "I'm having trouble positioning the enemy ships so that they catch shots properly!" A long ship taken by its tail hung a whole bay beside the pointer. And two readers pointed at a bay with it, and it stood at the next one (2026-12-27): its middle comes under the pointer as it is lifted, so what is pointed at and where it hangs are one place.
test.each(phones)("a caught ship goes to the bay that is pointed at, and hangs with its middle there, wherever it is taken hold of, on %s", async (_, phone) => {
  const s = board({ hand: ["palm:6", "palm:6"], foes: [{ kind: "boom", caught: true, acts: [] }, "picket"], crates: 4, turn: 3, on: { a0: "f1", a1: "f1" } }), { stage, done, shows } = await page(s, { phone }), k = phone ? 0.49 : 1, r = 0.8 * stage.radius("f1"), keel = stage.keel(stage.view!.foes[0]!), m = stage.mark(stage.view!.foes[0]!), p0 = spot(stage.p("f1"));
  // By its number too: whoever took it there had nothing.
  const all = [{ x: 0, y: 0 }, { x: -r, y: 0 }, { x: r, y: -0.3 * r }, { x: 0.95 * keel.x, y: 0.95 * keel.y }, { x: m.x - p0.x, y: m.y - p0.y }].filter((at) => stage.under({ x: p0.x + at.x, y: p0.y + at.y }) === "f1"); expect(all.length).toBeGreaterThan(1); expect(stage.under({ x: m.x, y: m.y })).toBe("f1");
  for (const at of all) for (const rib of [0, 2, 4]) {
    const p = stage.p("f1"), from = { x: p.x + at.x, y: p.y + at.y }, bay = stage.frontOf(rib), to = { x: bay.x, y: bay.y - 30 * k };
    goes(stage, from, to); expect(Math.hypot(stage.carried.x - to.x, stage.carried.y - to.y)).toBeLessThan(1); stage.up(to); expect(done.splice(0), `taken at ${Math.round(at.x)},${Math.round(at.y)}`).toEqual([`put:f1:${rib}`]); shows(s); draw(20);
  }
  stage.dispose();
});

// Four of four who had a Keelhaul drew the caught ship from the sky along the bays, as its words sound: it was only set down, and nothing squeezed (2026-12-27).
test.each(phones)("a hand that drags ships along her does so when the ship is drawn from the sky along the bays, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:6", "keelhaul:5", "palm:4"], foes: [{ kind: "muster", hull: 90, acts: [] }], crates: 4, turn: 3, on: { a0: "f1", a1: "f1", a2: "f1" } }), { stage, done, shows } = await page(s, { phone });
  const front = (n: number): { x: number; y: number } => { const q = stage.frontOf(n); return { x: q.x, y: q.y - (phone ? 12 : 24) }; }; stage.down(bare(stage, "f1")); for (const n of [4, 3, 2]) { stage.move(front(n)); draw(2); } stage.up(front(2)); expect(done.splice(0)).toEqual(["put:f1:4"]);
  const at = step(K, s, "put:f1:4").state; shows(at); draw(4); expect(done.splice(0)).toEqual(["put:f1:2"]); const moved = step(K, at, "put:f1:2"); expect((moved.events as readonly Ev[]).filter((e) => e.t === "haul").length).toBe(2);
  // Set down at one bay and no further, nothing more comes of it.
  shows(s); draw(20); stage.down(bare(stage, "f1")); stage.move(front(3)); draw(2); stage.up(front(3)); expect(done.splice(0)).toEqual(["put:f1:3"]); stage.dispose();
});

// Two newcomers let go of a caught ship beside its outline to put it back, and threw it at the other one (2026-12-27).
test.each(phones)("a ship let go of in its own part of the sky is back, and is thrown only where another is nearer, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:6", "palm:4"], foes: ["muster", "muster"], crates: 4, turn: 3, on: { a0: "f1" } }), { stage, done } = await page(s, { phone }), a = spot(stage.p("f1")), b = spot(stage.p("f2"));
  for (const [k, key] of [[-0.3, []], [0.3, []], [0.75, ["throw:f1:f2"]]] as const) { const to = { x: a.x + k * (b.x - a.x), y: a.y + 10 }; goes(stage, bare(stage, "f1"), to); stage.up(to); expect(done.splice(0), String(k)).toEqual(key); stage.cancel(); draw(20); }
  stage.dispose();
});

// Reported 2026-12-22: a part that can hold a bare rib (Thick Skin then, the Clot today) was let go of over one twice, and "There is nothing to hold here."
test.each(phones)("a hand that can hold a bare rib takes it wherever over that bay it is let go of, on %s", async (_, phone) => {
  const { stage } = await page(board({ hand: ["cork", "palm"], foes: ["picket"], turn: 2 }), { phone }); stage.down(spot(stage.p("a0")));
  for (const r of [0, 2, 4]) { const rib = stage.rib(r), front = stage.frontOf(r); for (const down of [0, 0.5, 1]) { stage.move({ x: (rib.x + front.x) / 2, y: front.y + down * (rib.y - front.y) }); expect(stage.over()?.key, `bay ${r}, ${down} of the way down`).toBe(`grab:a0:r${r}`); } }
  stage.dispose();
});

// Reported 2026-12-24: a container was let go of over a ship on the number of a hand there, and nothing came of it; at another place the next ship was struck.
test.each(["picket", "bumboat", "boom", "kettle", "usualChannels", "glasshouse", "orchard"])("a container let go of anywhere over the hull of %s is thrown at it", async (kind) => {
  const s = board({ hand: ["sling", "palm"], foes: [kind, "picket"], crates: 4, on: { a0: "c0", a1: "f1" }, turn: 3 }), { stage } = await page(s), p = stage.p("f1"), f = stage.view!.foes[0]!, r = 1.6 * stage.radius("f1"), wrist = stage.onWrist(s.arms[1]!); expect(acts(s)).toContain("throw:c0:f1");
  const all = Array.from({ length: 225 }, (_, i) => ({ x: p.x + ((i % 15) / 7 - 1) * r, y: p.y + (Math.floor(i / 15) / 7 - 1) * r })).filter((q) => q.y > 0 && stage.offPlates(f, q, [p]) <= 0 && /* there a bay is meant (asked for so, 2026-12-24) */ [0, 1, 2, 3, 4].every((rib) => { const b = stage.bayAt(rib); return Math.abs(q.x - b.x) > b.wide / 2 || Math.abs(q.y - b.y) > b.high / 2; })), wrong = new Set<string>(); expect(all.length).toBeGreaterThan(5);
  stage.down(spot(stage.p("c0"))); draw(); const { g } = stage.ground!, /* from the upper edge of the open bays down it is the bay's (the owner's fields, 2026-12-27) */ up = all.filter((q) => q.y < g.frames); for (const to of [...up, ...(wrist === null || /* there it is only put back where it was taken up */ far(wrist, stage.p("c0")) < 60 || wrist.y >= g.frames ? [] : [wrist])]) { stage.move(to); const m = stage.over(); if (m?.verb !== "throw" || m.to !== "f1") wrong.add(`${Math.round(to.x - p.x)},${Math.round(to.y - p.y)}: ${m?.key ?? "nothing"}`); }
  expect([...wrong]).toEqual([]); stage.dispose();
});

// Asked for so, 2026-12-24.
test("a part whose gift is for a hand goes to the nearest hand wherever over a ship it is let go of, and to the ship where no hand is", async () => {
  const card = Object.values(PARTS).find((p) => p.gives === "hand")!.id;
  for (const on of [{ a1: "f1", a2: "f1" }, { a1: "f1" }, {}] as Readonly<Record<string, string>>[]) for (const side of [1.1, -1.1]) {
    const s = board({ hand: [card, "palm", "palm"], foes: ["picket"], on, turn: 2 }), { stage, done } = await page(s), ship = stage.p("f1"), keel = stage.keel(stage.view!.foes[0]!), to = { x: ship.x + side * keel.x, y: ship.y + side * keel.y };
    const near = Object.keys(on).toSorted((a, b) => Math.min(...[a].flatMap((id) => [stage.p(id), stage.onWrist(s.arms.find((q) => q.id === id)!)!]).map((q) => far(q, to))) - Math.min(...[b].flatMap((id) => [stage.p(id), stage.onWrist(s.arms.find((q) => q.id === id)!)!]).map((q) => far(q, to))))[0] ?? "f1";
    goes(stage, spot(stage.p("a0")), to); stage.up(to); expect(done, `${card}, ${Object.keys(on).length} hands there`).toEqual([`grab:a0:${near}`]); stage.dispose();
  }
});

// Regression (2026-12-26): with the replay speed at Instant the way in of a fight's ships took no time and was divided by it: their places were no numbers, every picture failed, and no hand came free any more.
test("at instant speed a fight begins with every ship in its place, and a hand can take hold of it", async () => {
  vi.stubGlobal("window", { addEventListener: () => undefined }); vi.stubGlobal("localStorage", { getItem: () => JSON.stringify({ speed: "instant" }) });
  try {
    const first = board({ hand: ["palm"], foes: ["picket"] }), { stage, plays, shows } = await page(first, { calm: false, falls: () => Infinity }), [ship] = first.foes, at = stage.p(ship!.id);
    expect([at.x, at.y].every(Number.isFinite)).toBe(true);
    const grab = plays(first, acts(first).find((k) => k.startsWith("grab:"))!); draw(3); shows(grab.state, { played: grab.played }); draw(3); expect(stage.busy).toBe(false); stage.dispose();
  } finally { vi.stubGlobal("window", undefined); vi.stubGlobal("localStorage", undefined); }
});

// The owner, 2026-12-27: "I still seem to be able to stow wrecks like maybe a quarter of the time at best", and as all of the lower half did it: "I do still need to be able to drop items! ... it'll put it in, but not take up everything".
// Let go of anywhere on her a wreck goes in, out of a hand or as it drifts, whether a cubicle is free or not, and never before a bay instead; let go of beside her or under her it is dropped.
test.each(phones)("a wreck let go of on her is stowed, and beside her it is dropped, on %s", async (_, phone) => {
  for (const [how, more] of [["in a hand", { things: [{ kind: "wreck", in: "a0" }] }], ["drifting", { things: [{ kind: "wreck" }] }]] as const) for (const crates of [3, 20]) {
    const s = board({ hand: ["palm", "palm"], foes: ["picket"], crates, turn: 3, ...more } as Parameters<typeof board>[0]), { stage, done, shows } = await page(s, { phone }), k = s.things.find((q) => q.kind === "wreck")!.id, wrong: string[] = []; draw(20);
    for (const [x, ys] of [[0.17, [0.56, 0.62]], [0.28, [0.53, 0.64]], [0.34, [0.53, 0.66]], [0.46, [0.53, 0.68]], [0.58, [0.53, 0.68]], [0.7, [0.53, 0.62]], [0.82, [0.53, 0.6]], [0.04, [0.6, 0.76]], [0.3, [0.93]], [0.62, [0.95]], [0.96, [0.6, 0.9]]] as const) for (const y of ys) {
      const to = { x: x * (phone ? 844 : 1728), y: y * (phone ? 390 : 934) }, from = spot(stage.p(k)), on = x > 0.1 && x < 0.9 && y < 0.7; if (far(from, to) < 60) continue; goes(stage, from, to); stage.up(to); const did = done.splice(0).join(); stage.cancel();
      const good = how === "drifting" ? (on ? did.startsWith("grab:") && did.endsWith(`:${k}`) : did === "") : on ? did.startsWith(`stow:${k}:`) : did === "drop:a0"; if (!good) wrong.push(`${how}, ${crates} containers, at ${x},${y}: ${did || "nothing"}`); shows(s); draw(3);
    }
    expect(wrong).toEqual([]); stage.dispose();
  }
});

// The same with an open wound: a hand closes it, also one that holds something, and a wreck pulled itself is brought in.
test.each(phones)("over a wound a hand closes it with what it holds let go of, and a wreck itself is stowed, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], things: [{ kind: "wreck", in: "a0" }], crates: 3, wounds: { 2: 6 }, turn: 3 }), { stage } = await page(s, { phone }), k = s.things.find((q) => q.kind === "wreck")!.id; draw(20); const w = spot(stage.p("w2"));
  const does = (id: string, from: { readonly x: number; readonly y: number }): string => { stage.down(spot(from)); draw(); const by = stage.grab?.by; stage.move({ x: from.x + 8, y: from.y + 30 }); stage.move(w); draw(); const key = `${by === id ? "" : `${by}! `}${stage.over()?.key}`; stage.cancel(); draw(3); return key; };
  expect(does(k, stage.p(k))).toMatch(new RegExp(`^stow:${k}:`)); const wrist = stage.belowRing(s.arms[0]!) ?? stage.onWrist(s.arms[0]!)!; expect(does("a0", wrist)).toBe("move:a0:w2"); stage.dispose();
});

// Taking over from another hand went wrong too easily (2026-12-27). A part whose gift that is takes over wherever it is let go of on something that a hand holds, from the nearest that has it; every other hand joins.
test.each(phones)("a hand whose gift is to take over does so wherever over a ship or a wound it is let go of, and any other joins, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "sling", "handMeDown", "palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }], on: { a0: "f1", a1: "f1", a3: "w2" }, wounds: { 2: 6 }, crates: 4, turn: 3 }), { stage } = await page(s, { phone }), f = stage.view!.foes[0]!, r = stage.radius("f1"), p = spot(stage.p("f1")); draw(20);
  const on = Array.from({ length: 169 }, (_, i) => ({ x: p.x + (i % 13 - 6) * 0.2 * r, y: p.y + (Math.floor(i / 13) - 6) * 0.15 * r })).filter((q) => q.y > 60 * (phone ? 0.7 : 1) && stage.offPlates(f, q, [p]) <= 0); expect(on.length).toBeGreaterThan(8);
  const does = (id: string, all: readonly { readonly x: number; readonly y: number }[]): string[] => { stage.down(spot(stage.p(id))); const had = new Set(all.map((q) => { stage.move(q); draw(); return stage.over()?.key ?? "nothing"; })); stage.cancel(); draw(3); return [...had].sort(); };
  expect(does("a2", on)).toEqual(["pass:a2:f1:a0", "pass:a2:f1:a1"]); expect(does("a4", on)).toEqual(["grab:a4:f1"]);
  const w = spot(stage.p("w2")), at = [{ x: w.x, y: w.y }, { x: w.x + 20 * (phone ? 0.5 : 1), y: w.y + 20 * (phone ? 0.5 : 1) }]; expect(does("a2", at)).toEqual(["pass:a2:w2:a3"]); expect(does("a4", at).every((key) => /^grab:a4:(w2|a3)$/.test(key))).toBe(true); stage.dispose();
});

// "Pull it off the ship, and it lets go" (the lesson): the sky round its own ship kept the hand, and said nothing (found 2026-12-27; a stranger "found no way" to let go on the 24th).
test.each(phones)("a hand pulled off its ship to any side lets go, and near it it stays, on %s", async (_, phone) => {
  const s = board({ hand: ["palm"], foes: ["picket"], on: { a0: "f1" }, crates: 4, turn: 3 }), { stage } = await page(s, { phone }), p = spot(stage.p("f1")), k = phone ? 0.49 : 1; draw(20); const from = spot(stage.onWrist(s.arms[0]!)!);
  for (const [x, y] of [[-420, 0], [420, 0], [360, 60], [0, 420]] as const) { goes(stage, from, { x: p.x + x * k, y: p.y + y * k }); expect(stage.over()?.key, `${x},${y}`).toBe("drop:a0"); stage.cancel(); draw(3); }
  goes(stage, from, { x: p.x, y: p.y }); expect(stage.over()).toBeNull(); stage.dispose();
});

// The owner, 2026-12-27: "pop out like I hover over another hand and then 3 little areas appear, one to take it over one to grab onto the main ship one to hold it".
test.each(phones)("over another hand three areas come out: take over, hold the ship, hold this hand; each does that, and the hand itself holds the ship, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "sling", "palm", "greatArm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }, "bumboat"], on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1" }, crates: 4, turn: 3 }), { stage, done, shows } = await page(s, { phone }); draw(20); const got: string[] = [];
  const hovers = (id: string): void => { const p = stage.drawn.get(id)?.palm ?? stage.p(id); goes(stage, spot(stage.p("a4")), { x: p.x, y: p.y }); draw(12); };
  for (const id of ["a0", "a1", "a2", "a3"]) for (const i of [0, 1, 2]) {
    hovers(id); const out = stage.pop; expect([out?.of, ...(out?.choices.map((c) => c.title) ?? [])]).toEqual([id, "Hold the ship", "Take over", `Hold the ${{ a0: "Palm", a1: "Sling", a2: "Palm", a3: "Great Arm" }[id]}`]); expect(stage.over()?.key).toBe("grab:a4:f1");
    const [from, box] = [spot(stage.p(id)), out!.rings[i]!]; for (const b of out!.rings) { expect(b.x - b.r >= 0 && b.x + b.r <= (phone ? 844 : 1728) && b.y - b.r >= (phone ? 34 : 54) && b.y + b.r <= (phone ? 390 : 934)).toBe(true); expect(Math.hypot(from.x - b.x, from.y - b.y)).toBeGreaterThan(b.r); }
    // Always at the right, wherever the page has room for them (2026-12-27: "nobody's hand can learn it").
    expect(out!.rings.every((b) => b.x > from.x)).toBe(true);
    // On the way there it crosses what lies between, and loses none of them.
    for (const u of [0.25, 0.5, 0.75, 1]) { stage.move({ x: from.x + u * (box.x - from.x), y: from.y + u * (box.y - from.y) }); draw(2); } expect(stage.pop?.of).toBe(id); stage.up({ x: box.x, y: box.y }); got.push(done.splice(0).join()); shows(s); draw(6);
  }
  expect(got).toEqual(["a0", "a1", "a2", "a3"].flatMap((id) => ["grab:a4:f1", `pass:a4:f1:${id}`, `grab:a4:${id}`]));
  // Elsewhere they are gone, and pulled quickly past a hand none come.
  hovers("a0"); stage.move({ x: phone ? 700 : 1500, y: phone ? 60 : 140 }); draw(2); expect(stage.pop).toBeNull(); stage.cancel(); const a = spot(stage.p("a0")), b = spot(stage.p("a3")); goes(stage, spot(stage.p("a4")), { x: a.x - 60, y: a.y }); for (const u of [0, 0.35, 0.7, 1]) { stage.move({ x: a.x + u * (b.x + 90 - a.x), y: a.y + u * (b.y - a.y) }); draw(1); expect(stage.pop).toBeNull(); } stage.dispose();
});

// Found 2026-12-27: they came out all along an arm and stayed only close to the hand: between the two they came and went fifteen times a second.
test.each(phones)("wherever they come out they stay as long as the pointer lies there or only trembles, and what is carried lies as still, on %s", async (_, phone) => {
  let s = board({ hand: ["palm", "sling", "palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30, acts: [] }, "bumboat"], on: { a0: "f1" }, wounds: { 2: 6 }, crates: 4, turn: 3 }); s = step(K, s, "grab:a1:a0").state; const { stage } = await page(s, { phone }), k = phone ? 0.55 : 1, wrong: string[] = []; draw(20); let came = 0;
  const p = spot(stage.p("a0")); stage.down(spot(stage.p("a3"))); stage.move({ x: stage.p("a3").x, y: stage.p("a3").y - 30 }); draw(2);
  for (let i = 0; i < 48; i++) {
    const at = { x: p.x + (-90 + (i % 8) * 34) * k, y: Math.max(phone ? 40 : 60, p.y + (-60 + Math.floor(i / 8) * 44) * k) }; stage.move(at); draw(50); const of = stage.pop?.of ?? null, was = stage.p("a3"); if (of !== null) came++;
    for (let n = 0; n < 60; n++) { stage.move({ x: at.x + (n % 2) * 2, y: at.y + (n % 4 < 2 ? 0 : 2) }); draw(1); if ((stage.pop?.of ?? null) !== of) { wrong.push(`at ${i}: ${of} is ${stage.pop?.of ?? "gone"} after ${n} pictures`); break; } const now = stage.p("a3"); if (Math.hypot(now.x - was.x, now.y - was.y) > 6) { wrong.push(`at ${i}: what is carried moved ${Math.round(Math.hypot(now.x - was.x, now.y - was.y))} px`); break; } }
  }
  expect(wrong).toEqual([]); expect(came).toBeGreaterThan(4); stage.dispose();
});

// 2026-12-27: begun on an arm, 6 of 22 pulls came to the act that was meant, and in 17 of 71 the areas went or came on the way: on the way to one of them the direction says which.
// The same day they held on however far one went, and three players had a wreck they had passed in place of the ship they let go on: past a ring they are gone.
test.each(phones)("on the way from the hand to one of them the direction says which is meant; and past them or away on the other side they are gone and do not come again at once, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }, "bumboat", "picket"], on: { a0: "f1" }, crates: 4, turn: 3 }), { stage, done, shows } = await page(s, { phone }), k = phone ? 0.68 : 1; draw(20);
  const hovers = (): { readonly x: number; readonly y: number } => { const p = spot(stage.drawn.get("a0")!.palm); goes(stage, spot(stage.p("a1")), p); draw(12); expect(stage.pop?.of).toBe("a0"); return p; };
  for (const i of [0, 1, 2]) for (const far of [34, 80, 124, 150]) for (const turn of [-14, 0, 14]) {
    const p = hovers(), { rings, choices } = stage.pop!, q = rings[i]!, way = Math.atan2(q.y - p.y, q.x - p.x) + (turn * Math.PI) / 180, to = { x: p.x + far * k * Math.cos(way), y: Math.max(phone ? 40 : 60, p.y + far * k * Math.sin(way)) };
    for (const u of [0.3, 0.6, 1]) { stage.move({ x: p.x + u * (to.x - p.x), y: p.y + u * (to.y - p.y) }); draw(2); } expect(stage.over()?.key, `${choices[i]!.title}, ${far} px off, ${turn} aside`).toBe(choices[i]!.move.key); stage.up(to); expect(done.splice(0)).toEqual([choices[i]!.move.key]); shows(s); draw(40);
  }
  for (const [x, y] of [[-130, 10], [300, 20]] as const) { const p = hovers(); stage.move({ x: p.x + x * k, y: p.y + y * k }); draw(2); expect(stage.pop).toBeNull(); stage.move(p); draw(12); expect(stage.pop).toBeNull(); draw(60); expect(stage.pop?.of).toBe("a0"); stage.cancel(); draw(40); } stage.dispose();
});

// A hand that had acted was offered only to take over there, and did that where it was let go of: what it can do instead of what it did was not looked for (found 2026-12-27).
test.each(phones)("a hand that has acted has the same choice over another as one that has not, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm", "palm"], foes: ["picket", "bumboat"], on: { a1: "f1", a2: "f2" }, crates: 3, turn: 3 }), door = makeDoor(BOOK), { stage, shows } = await page(s, { phone }), over = (): readonly string[] => { draw(20); const p = spot(stage.drawn.get("a2")!.palm); goes(stage, spot(stage.p("a0")), p); draw(14); const all = stage.pop?.choices.map((c) => c.title) ?? []; stage.cancel(); return all; };
  const fresh = over(), key = "grab:a0:a1", since = door.noted(s, door.read(s, key)!, undefined); shows(step(K, s, key).state, { since } as never); expect(fresh).toEqual(["Hold the ship", "Take over", "Hold the Palm"]); expect(over()).toEqual(fresh); stage.dispose();
});

// A Perch can help to hold a ship as well as any hand, and no pull did it: wherever on that ship it was let go of, it went on to the hand there (found in a whole run by finger, 2026-12-27).
test.each(phones)("a part whose gift is for a hand goes to the hand on a ship, and to the ship itself by the ring beside that hand, on %s", async (_, phone) => {
  const s = board({ hand: ["hatStand", "palm"], foes: ["picket"], on: { a1: "f1" }, crates: 3, turn: 3 }), { stage, done } = await page(s, { phone }); draw(20); const to = spot(stage.drawn.get("a1")!.palm);
  goes(stage, spot(stage.p("a0")), to); expect(stage.over()?.key).toBe("grab:a0:a1"); draw(20); const all = stage.pop!, i = all.choices.findIndex((c) => c.move.key === "grab:a0:f1"); expect(all.choices.map((c) => c.title)).toEqual(["Hold the ship", "Take over", "Hold the Palm"]);
  stage.move(all.rings[i]!); draw(2); stage.up(all.rings[i]!); expect(done).toEqual(["grab:a0:f1"]); stage.dispose();
});

// 2026-12-24: brought back to its ship, a hand took hold of the one beside it, and the ship came loose.
test.each(phones)("a hand let go of over another on its own ship stays where it was, and what it can do with that one stands beside it, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }], on: { a0: "f1", a1: "f1" }, crates: 4, turn: 3 }), { stage, done } = await page(s, { phone }); draw(20); const to = spot(stage.drawn.get("a1")!.palm);
  goes(stage, spot([stage.belowRing(s.arms[0]!), stage.onWrist(s.arms[0]!)].find((q) => q != null && stage.under(q) === "a0")!), to); expect(stage.grab?.by).toBe("a0"); expect(stage.over()).toBeNull(); draw(20); const on = spot(stage.drawn.get("a1")!.palm); stage.move(on); draw(24); expect(stage.over()).toBeNull(); expect(stage.pop?.choices.map((c) => c.title)).toEqual(["Hold the Palm", "Let go"]); stage.up(on); expect(done).toEqual([]); stage.dispose();
});

// The owner, 2026-12-27: "Maybe some hotkeys + if you hover over something?" Point where, press who.
test("a number sends that hand where the pointer is, with what it holds, and takes it up where the pointer is on nothing; E brings in what it is on", async () => {
  const s = board({ hand: ["palm", "sling", "palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }, "bumboat"], things: [{ kind: "wreck", in: "a3" }, { kind: "wreck", of: "boom" }], on: { a0: "f1" }, wounds: { 2: 6 }, crates: 4, turn: 3 }), { stage, done, shows } = await page(s, {}), [held, loose] = s.things.filter((q) => q.kind === "wreck").map((q) => q.id) as [string, string]; draw(20);
  const sent = (at: { readonly x: number; readonly y: number }, does: () => void): string => { stage.move(spot(at)); draw(); does(); const did = done.splice(0).join() || (stage.grab === null ? "nothing" : `up ${stage.grab.by}`); stage.cancel(); shows(s); draw(4); return did; }, her = { x: stage.frontOf(4).x, y: stage.p("w2").y + 40 };
  expect([sent(stage.p("f2"), () => stage.point(2)), sent(stage.p("f2"), () => stage.point(4)), sent(stage.p("f2"), () => stage.point(1)), sent(stage.frontOf(1), () => stage.point(4)), sent(stage.p("w2"), () => stage.point(3)), sent(her, () => stage.point(4)).replace(/\d+$/, "n")]).toEqual(["grab:a1:f2", `throw:${held}:f2`, "move:a0:f2", `put:${held}:1`, "grab:a2:w2", `stow:${held}:n`]);
  expect([sent({ x: 1640, y: 140 }, () => stage.point(2)), sent({ x: 200, y: 800 }, () => stage.point(3)), sent(stage.p("f1"), () => stage.point(1))]).toEqual(["up a1", "up a2", "up a0"]);
  expect(sent(stage.p(held), () => stage.bringsIn())).toMatch(new RegExp(`^stow:${held}:`)); expect(sent(stage.p(loose), () => stage.bringsIn())).toMatch(new RegExp(`^grab:a\\d:${loose}$`)); expect(sent(stage.p("f2"), () => stage.bringsIn())).toBe("nothing"); stage.dispose();
});

// Nobody found that the City Mirror (Rebel Radio since) can do anything (the owner's coordinator, 2026-12-27). It says so on a sign; and once a fight is not spent by a slip.
test.each(phones)("the act a hand has with what it holds stands beside it on a sign: a press does it, and sliding off it or letting the hand go on its own ship does nothing, on %s", async (_, phone) => {
  const s = board({ hand: ["burningGlass", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }], crates: 4, lights: 32, turn: 3, on: { a0: "f1" } }), { stage, done, written } = await page(s, { phone }); draw(20);
  const sign = [...(stage as unknown as { readonly actSigns: ReadonlyMap<string, { readonly x: number; readonly y: number }> }).actSigns.values()][0]!; expect(written().map((q) => q.s)).toEqual(expect.arrayContaining(["Call the city", "−32"]));
  stage.down(sign); stage.up({ x: sign.x + 150, y: sign.y + 60 }); expect(done.splice(0)).toEqual([]); stage.down(sign); stage.up(sign); expect(done.splice(0)).toEqual(["use:a0:f1"]); stage.cancel(); draw(3);
  const p = spot(stage.p("f1")), wrist = spot(stage.onWrist(s.arms[0]!)!); goes(stage, wrist, { x: p.x, y: p.y }); draw(20); expect(stage.pop?.choices.map((c) => c.title)).toEqual(["Call the city", "Let go"]); stage.up({ x: p.x, y: p.y }); expect(done.splice(0)).toEqual([]); stage.dispose();
});

// A wreck drifted beside her nose while a container stood before the front bay: on the upper half of it a hand took over that container, with "Holds the wreck" before it (a player, 2026-12-27).
test.each(phones)("a thing that drifts is had wherever it is seen, also beside the strip of the front bay, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], things: [{ kind: "crate", in: "a1", rib: 0 }, { kind: "wreck", of: "boom" }], crates: 4, turn: 3 }), { stage } = await page(s, { phone }), k = s.things.find((q) => q.kind === "wreck")!.id; draw(20); const p = spot(stage.p(k)), z = phone ? 0.59 : 1, had = new Set<string>();
  stage.down(spot(stage.p("a0"))); draw(); for (const x of [-48, -24, 0, 24, 48]) for (const y of [-42, -28, -14, 0, 14, 28, 42]) { stage.move({ x: p.x + x * z, y: p.y + y * z }); had.add(stage.over()?.key ?? "nothing"); } expect([...had]).toEqual([`grab:a0:${k}`]);
  // Half a bay beyond the front one its strip is over.
  const front = stage.frontOf(0), next = stage.frontOf(1), far_ = front.x + 1.3 * Math.abs(front.x - next.x); stage.move({ x: far_, y: front.y }); expect(stage.over()?.key).not.toMatch(/:c\d+/); stage.dispose();
});

// Three of three readers pulled a hand on that had just stowed something: what lay in her hold came out again, and drifted off without a word (2026-12-27).
test.each(phones)("a hand that has stowed is done and says so, wherever it is pulled, and what it stowed stays in her; pressed it takes that back, on %s", async (_, phone) => {
  const fight = board({ hand: ["palm", "palm"], foes: ["picket", "bumboat"], things: [{ kind: "wreck", in: "a0" }, { kind: "wreck", n: 7 }], wounds: { 2: 5 }, crates: 3, turn: 3 }), door = makeDoor(BOOK), other = fight.things.at(-1)!.id;
  // And when the last ship is gone, and she takes what is left of them.
  for (const [s, on] of [[fight, ["f1", "f2", "w2", "a1", other]], [{ ...fight, foes: [], remains: true } as State, [other, "a1"]]] as const) {
  const key = keysOf(s).find((q) => q.startsWith("stow:"))!, since = door.noted(s, door.read(s, key)!, undefined), now = step(K, s, key).state;
  const { stage, done, shows } = await page(s, { phone }); shows(now, { since } as never); draw(20);
  for (const id of on) { const p = stage.p(id); goes(stage, spot(stage.p("a0")), { x: p.x, y: p.y }); draw(12); expect([id, stage.over()?.key ?? null]).toEqual([id, null]); stage.up({ x: p.x, y: p.y }); expect(done.splice(0)).toEqual([]); if (id[0] === "f" || id === other) expect([id, (stage as unknown as { readonly refusal: { readonly text: string } | null }).refusal?.text ?? ""]).toEqual([id, expect.stringMatching(/act this turn|done for this turn/)]); stage.cancel(); draw(3); }
  const at = spot(stage.p("a0")); stage.down(at); stage.up(at); expect(done.splice(0)).toEqual(["back:a0"]); stage.dispose(); }
});

// A hand had thrown for 9, its number was pressed over the same ship, and the ship had the 9 back; and of eight hands the list beside the pointer left out the only one that was free (players, 2026-12-27).
test("the number of a hand never takes back what is done, and all that can do something are told of, those that are free first", async () => {
  const s = board({ hand: ["palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm"], foes: [{ kind: "picket", hull: 108, pull: 60 }, { kind: "bumboat", pull: 60 }], things: [{ kind: "wreck", n: 9, in: "a0" }], on: { a1: "f2", a2: "f2", a3: "f2", a4: "f2", a5: "f2", a6: "f2" }, crates: 3, turn: 3 }), door = makeDoor(BOOK), key = `throw:${s.arms[0]!.on}:f1`, since = door.noted(s, door.read(s, key)!, undefined), now = step(K, s, key).state;
  const { stage, done, shows, written } = await page(s); shows(now, { since } as never); draw(20); const p = stage.p("f1"), at = { x: p.x, y: p.y };
  stage.move(at); stage.point(1); expect(done.splice(0)).toEqual([]); expect(stage.holding).toBe(false); expect((stage as unknown as { readonly refusal: { readonly text: string } | null }).refusal?.text ?? "").toMatch(/act this turn|done for this turn/);
  const caps = (): readonly { readonly s: string; readonly x: number; readonly y: number }[] => written().filter((q) => /^[2-8]$/.test(q.s)), rows = new Map<string, number>(); stage.move({ x: at.x + 1, y: at.y }); draw(60);
  for (const q of caps()) if (caps().filter((r) => Math.abs(r.x - q.x) < 2).length > 5) rows.set(q.s, q.y); expect([...rows].toSorted((a, b) => a[1] - b[1]).map(([n]) => n)).toEqual(["8", "2", "3", "4", "5", "6", "7"]); stage.dispose();
});

// A gift that lay on one hand was pulled on to another in the same turn, and no picture was finished as long as it was over that one: 49 errors in a whole run by mouse (found 2026-12-27).
test.each(phones)("a hand that has acted is carried over all there is, and so is a container in her when every hand has acted, and every picture is finished, on %s", async (_, phone) => {
  const s = board({ hand: ["hatStand", "palm", "palm"], foes: ["picket", "bumboat"], on: { a1: "f1", a2: "f2" }, crates: 3, turn: 3 }), door = makeDoor(BOOK), key = "grab:a0:a1", since = door.noted(s, door.read(s, key)!, undefined), now = step(K, s, key).state, { stage, done, shows } = await page(s, { phone }); shows(now, { since } as never); draw(20);
  const over = (id: string, on: string): string | null => { const p = stage.p(on), at = { x: p.x, y: p.y }; goes(stage, spot(stage.p(id)), at); draw(3); const is = stage.over()?.key ?? null; stage.cancel(); draw(3); return is; };
  expect(over("a0", "a2")).toMatch(/^back:a0:/); for (const on of ["f1", "f2", "a1", "a2"]) for (const id of ["a0", "a1", "a2", "c0", "c1"]) if (id !== on) over(id, on); expect(done).toEqual([]); stage.dispose();
});

// Two free hands went past one another as the row closed up, and the rings round them had less than no radius: no picture was finished as long as that lasted (found in a whole run by mouse, 2026-12-27).
test.each(phones)("a hand is carried while two free ones it can go to pass one another, and every picture is finished, on %s", async (_, phone) => {
  const s = board({ hand: ["growingPains", "palm", "palm"], foes: ["picket"], crates: 3, turn: 3 }), { stage } = await page(s, { phone }), p = stage.p.bind(stage), to = p("a1"); goes(stage, spot(p("a0")), { x: to.x, y: to.y }); draw(2);
  vi.spyOn(stage, "p").mockImplementation((id) => (id === "a2" ? { ...p("a1"), x: p("a1").x + 1 } : p(id))); draw(3); expect(stage.over()?.key).toBe("grab:a0:a1"); stage.dispose();
});

// A hand was pulled while what the one before had thrown was still flying: it stayed below, and the words of the ship came up under the finger (a player on a phone, 2026-12-27).
test.each(phones)("a hand that is pulled while the last act still plays goes where it is let go of, or is up as soon as the board is free, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 30 }, "bumboat"], things: [{ kind: "wreck", in: "a0" }], crates: 3, turn: 3 }), key = `throw:${s.arms[0]!.on}:f1`, now = step(K, s, key).state;
  for (const how of ["let go", "still held"]) {
    const { stage, done, shows, plays } = await page(s, { phone, calm: false }); draw(20); const { played } = plays(s, key); draw(3, 16); expect(stage.busy).toBe(true); const f = stage.p("f2"), to = { x: f.x, y: f.y };
    stage.down(spot(stage.p("a1"))); stage.move({ x: to.x, y: to.y + 60 }); stage.move(to); if (how === "let go") stage.up(to); draw(4, 16); expect(done).toEqual([]);
    shows(now, { played }); for (let i = 0; i < 300 && stage.busy; i++) draw(1, 16); draw(12, 16); if (how === "still held") { expect(stage.grab?.by).toBe("a1"); expect(stage.over()?.key).toBe("grab:a1:f2"); stage.up(to); } expect(done, how).toEqual(["grab:a1:f2"]); stage.dispose();
  }
});

// With five hands on it a ninth of a ship was still the ship: pulled at its claw to be dragged along the bays one hand came off it (a player on a phone three times, 2026-12-27).
test.each(phones)("a ship that hands hold and that can be taken somewhere is had on most of its hull, each hand at its palm, and it stays the ship until it is let go of, on %s", async (_, phone) => {
  for (const kind of ["picket", "bumboat"]) {
    const s = tamed({ hand: ["keelhaul:5", "palm", "sling", "greatArm", "palm", "palm"], foes: [{ kind, hull: 90, pull: 8, acts: [] }, "bumboat"], crates: 4, turn: 3, on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1", a4: "f1" } }), { stage } = await page(s, { phone }); draw(20); const f = stage.view!.foes[0]!, p = spot(stage.p("f1")), r = stage.radius("f1"), on: string[] = [];
    for (let x = -2.2 * r; x <= 2.2 * r; x += r / 9) for (let y = -1.6 * r; y <= 1.6 * r; y += r / 9) if (stage.offPlates(f, { x: p.x + x, y: p.y + y }, [p]) <= 0) on.push(stage.under({ x: p.x + x, y: p.y + y }) ?? "nothing");
    expect(on.filter((q) => q === "f1").length / on.length, kind).toBeGreaterThan(phone ? 0.4 : 0.7); for (const a of ["a0", "a1", "a2", "a3", "a4"]) { const n = stage.onWrist(s.arms.find((q) => q.id === a)!); if (n !== null) expect(stage.under(n)?.[0]).toBe("a"); }
    stage.down(p); expect(stage.grab?.by).toBe("f1"); for (const to of [stage.frontOf(3), p, stage.frontOf(1)]) { stage.move(spot(to)); draw(3); expect([stage.grab?.by, stage.grab?.id]).toEqual(["f1", "f1"]); } stage.dispose();
  }
});

// From one hand to the next the ring that closes a wound lay where the ring of the container had been, and a container was lifted (a player, 2026-12-28).
test.each(phones)("the two rings of a wound with a container over it lie at one place, whichever of the two the hand comes to, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 0: 9 }, crates: 9, turn: 3 }), { stage } = await page(s, { phone }), wound = spot((stage as unknown as { woundAt(i: number): { x: number; y: number } }).woundAt(0)), over = s.things.map((q) => q.id).filter((id) => Math.abs(stage.p(id).x - wound.x) < (phone ? 40 : 70)); expect(over.length).toBeGreaterThan(0);
  const lie = (at: { x: number; y: number }): unknown => { goes(stage, spot(stage.p("a0")), at); draw(16); const all = stage.pop?.choices.map((c, i) => [c.title, Math.round(stage.pop!.rings[i]!.x), Math.round(stage.pop!.rings[i]!.y)]); stage.cancel(); draw(3); return all; };
  const from = lie(wound); expect(from).toHaveLength(2); for (const id of over) expect(lie(spot(stage.p(id)))).toEqual(from); stage.dispose();
});

// Five hands went to a wound, and the ship they had broken lived on without a word (a player, 2026-12-28).
test("whoever takes back that a ship breaks is told so before the hand is let go of, and the words lie inside their box", async () => {
  const s = board({ hand: ["palm:6", "palm:6", "kettleLid"], foes: [{ kind: "bumboat", hull: 11, acts: [] }, "picket"], things: [{ kind: "crate", n: 5 }], on: { a0: "f1", a1: "f1" }, wounds: { 2: 9 }, crates: 3, turn: 3 }), { stage, written } = await page(s), says = (on: { x: number; y: number }, hand = "a0"): string => { goes(stage, spot(stage.p(hand)), on); draw(4); const all = written().map((q) => q.s).join(" "); stage.cancel(); draw(3); return all; };
  expect(rules.ends(seen(s)).events.some((e) => e.t === "break" && e.id === "f1")).toBe(true); expect(says(spot((stage as unknown as { woundAt(i: number): { x: number; y: number } }).woundAt(2)))).toMatch(/no longer breaks/); expect(says(spot(stage.p("f2")), "a2")).not.toMatch(/no longer breaks/); stage.dispose();
});

// Three containers were held as the fight ended, the bar counted them, and they were lost for want of a cubicle (a player, 2026-12-28).
test("containers for which no cubicle is free are told of before the fight is left", () => {
  const all = cubiclesIn(board({ hand: ["palm"] })).length, held = (n: number): State => ({ ...board({ hand: ["palm", "palm", "palm"], things: Array.from({ length: n }, (_, i) => ({ kind: "crate" as const, n: 5, in: `a${i}` })), crates: all - 1, turn: 3 }), remains: true });
  expect([held(1), held(3)].map((s) => rules.behind(seen(s)))).toEqual([0, 2]);
});

// A hand that had got an order was pulled at its palm: the one that gave the order came, and took it back (a player on a phone, 2026-12-28).
test.each(phones)("a free hand that another one hangs on is had at its own palm and at its number, and so is the other, on %s", async (_, phone) => {
  for (const on of ["oneWithButtons", "hatStand", "teaUrn", "palm"]) {
    const s = board({ hand: ["longNose", "palm", on], foes: ["picket"], things: [{ kind: "wreck", n: 9, in: "a0" }], crates: 3, turn: 3 }), thrown = step(K, s, `throw:${s.arms[0]!.on}:f1`).state, key = "grab:a2:a0"; if (!keysOf(thrown).includes(key)) continue;
    const now = step(K, thrown, key).state, { stage } = await page(now, { phone }); draw(30); for (const id of ["a0", "a2"]) { expect([on, stage.under(spot(stage.drawn.get(id)!.palm))]).toEqual([on, id]); const n = stage.onWrist(now.arms.find((a) => a.id === id)!); if (n !== null) expect([on, "number", stage.under(n)]).toEqual([on, "number", id]); } stage.dispose();
  }
});

// An Override hung on a ship nothing can catch, nothing came of it, and no word said so (found 2026-12-27).
test.each(phones)("a hand whose rule can do nothing where it is brought says so before it is let go of, and only there, on %s", async (_, phone) => {
  const s = board({ hand: ["captainsChair", "kettleLid"], foes: [{ kind: "picket", pull: 9999 }, "bumboat"], things: [{ kind: "wreck" }], crates: 3, turn: 3 }), { stage, written } = await page(s, { phone }), wreck = s.things.at(-1)!.id;
  const says = (hand: string, on: string): string => { const p = stage.p(on); goes(stage, spot(stage.p(hand)), { x: p.x, y: p.y }); draw(6); const all = written().map((q) => q.s).join(" "); stage.cancel(); draw(3); return all; };
  expect(says("a0", "f1")).toMatch(/Only its grip counts here\. Nothing catches this ship/); expect(says("a1", wreck)).toMatch(/Heavy Lid is for ships/);
  for (const [hand, on] of [["a0", "f2"], ["a1", "f1"], ["a1", "f2"]] as const) expect(says(hand, on)).not.toMatch(/Only its grip|Nothing catches/); stage.dispose();
});

// How quickly the lights go out is seen beside her blood (asked for so, 2026-12-27).
test.each(phones)("in the battle over the city its lights stand over her blood with what is left of them as the turn ends, and so many it is, on %s", async (_, phone) => {
  for (const [lights, on] of [[13, {}], [8, { a0: "f2" }], [19, { a0: "f2", a1: "f3" }]] as const) {
    const s = board({ hand: ["palm:9", "palm:9"], foes: ["talok", { kind: "picket", hull: 90, pull: 6 }, { kind: "picket", hull: 90, pull: 6 }], battle: true, lights, on, crates: 3, turn: 5 }), { stage, written } = await page(s, { phone }), then = step(K, s, "end").state.lights!, left = written().filter((q) => q.x < (phone ? 110 : 220)).map((q) => q.s);
    expect(left).toContain(String(lights)); if (then !== lights) expect(left).toContain(`→${then}`); stage.dispose();
  }
});

// "with the hatbox one I like the idea of some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!" (the owner, 2026-12-27).
test("with the pointer resting on a chain each number adds its hand at the end, and the number of a hand in it does nothing", async () => {
  let s = board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: [{ kind: "picket", hull: 108, pull: 60 }, "bumboat"], people: ["oksana"], on: { a0: "f1" }, crates: 3, turn: 3 }); const { stage, done, shows } = await page(s), at = spot(stage.drawn.get("a0")!.palm); stage.move(at); draw(20);
  for (const [n, key] of [[2, "grab:a1:a0"], [3, "grab:a2:a1"], [4, "grab:a3:a2"]] as const) { stage.point(n); expect(done.splice(0)).toEqual([key]); s = step(K, s, key).state; shows(s); stage.move(at); draw(20); }
  for (const n of [1, 2, 3, 4]) { stage.point(n); expect([n, done.splice(0), stage.holding]).toEqual([n, [], false]); }
  stage.point(5); expect(done.splice(0)).toEqual(["grab:a4:a3"]); stage.dispose();
});

// The Chain Flail was brought to another ship, let go of its chain and held that ship as a plain hand (players, 2026-12-27).
test.each(phones)("a Chain Flail brought to another ship throws its chain there, on %s", async (_, phone) => {
  let s = board({ hand: ["palm:9", "palm:9", "somebodysAnchor:9"], deck: ["palm"], foes: [{ kind: "picket", hull: 90, pull: 60, acts: [] }, { kind: "bumboat", hull: 70, pull: 9, acts: [] }], crates: 3, turn: 3 }); for (const key of ["grab:a0:f1", "grab:a1:a0", "grab:a2:a1", "end"]) s = step(K, s, key).state;
  const { stage, done } = await page(s, { phone }), to = spot(stage.p("f2")); goes(stage, spot(stage.p("a2")), to); draw(20); expect(stage.over()?.key).toBe("use:a2:f2"); stage.up(to); expect(done.splice(0)).toEqual(["use:a2:f2"]); stage.dispose();
});

// Of the pulls at a container in a bay that bleeds none took it at once: all of that bay was the wound's (counted 2026-12-27).
test.each(phones)("in a bay that bleeds a container is had right on it, and the wound everywhere else, and each stands beside the other, on %s", async (_, phone) => {
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], crates: 4, wounds: { 1: 6 }, turn: 3 }), { stage, done } = await page(s, { phone }), box = s.things.find((q) => q.home !== null && q.home % 5 === 1)!, on = spot(stage.p(box.id)), hurt = stage.spot(stage.legalFor("a0").find((m) => m.to === "w1")!)!;
  goes(stage, spot(stage.p("a0")), on); draw(2); expect(stage.over()?.key).toBe(`grab:a0:${box.id}`); draw(20); expect(stage.pop?.choices.map((c) => c.title)).toEqual(["Close the wound", "Take the container"]); stage.up(on); expect(done.splice(0)).toEqual([`grab:a0:${box.id}`]); stage.cancel(); draw(20);
  goes(stage, spot(stage.p("a0")), hurt); draw(2); expect(stage.over()?.key).toBe("grab:a0:w1"); stage.dispose();
});

// "a chain that goes on for as long as the deck lasts": the hand that comes is where the last one was let go of, and goes on to the chain at the next pull.
test.each(phones)("the hand that a Grasp Reflex brings hangs beside the chain, and joins it from there; and a Trapeze swings the chain on to a ship or a wound, on %s", async (_, phone) => {
  const s = board({ hand: ["graspReflex", "palm", "palm"], deck: ["palm", "palm", "palm"], foes: [{ kind: "picket", hull: 90, pull: 60 }, "bumboat"], crates: 4, turn: 3, on: { a0: "f1" } }), { stage, done, shows } = await page(s, { phone }), joins = (id: string, to: string): void => { const q = spot(stage.drawn.get(to)!.palm); goes(stage, spot(stage.p(id)), q); draw(20); stage.up(q); };
  joins("a1", "a0"); expect(done.splice(0)).toEqual(["grab:a1:a0"]); const r = step(K, s, "grab:a1:a0"), fresh = r.state.arms.find((a) => !s.arms.some((b) => b.id === a.id))!.id; shows(r.state, { played: { n: 5, key: "grab:a1:a0", events: r.events as readonly Ev[] } }); draw(30);
  const end = stage.drawn.get("a1")!.palm, at = stage.p(fresh); expect(Math.hypot(at.x - end.x, at.y - end.y)).toBeLessThan(phone ? 130 : 180); expect(stage.under(spot(at))).toBe(fresh); joins(fresh, "a1"); expect(done.splice(0)).toEqual([`grab:${fresh}:a1`]); stage.dispose();
  let t = board({ hand: ["palm", "trapeze", "palm"], foes: [{ kind: "picket", hull: 90, pull: 60 }, "bumboat"], crates: 3, wounds: { 2: 6 }, turn: 3 }); for (const key of ["grab:a0:f1", "grab:a1:a0", "grab:a2:a1"]) t = step(K, t, key).state; const two = await page(t, { phone }); draw(20);
  for (const to of ["f2", "w2"]) { const q = to === "f2" ? spot(two.stage.p("f2")) : two.stage.spot(two.stage.legalFor("a1").find((m) => m.to === "w2")!) ?? spot(two.stage.p("w2")); goes(two.stage, spot(two.stage.drawn.get("a1")!.palm), spot(q)); draw(20); two.stage.up(spot(q)); expect(two.done.splice(0)).toEqual([`use:a1:${to}`]); two.stage.cancel(); draw(20); } two.stage.dispose();
});

// On a phone a container before the wall hid the shutter behind it whole, and no finger got a hand on to that (found 2026-12-27).
test("a ship that is seen beside a thing is had there, though the thing has a finger's width round it", async () => {
  const s = board({ hand: ["palm", "palm"], foes: ["everythingInItsPlace", "station", "station", "station", "station", "station"], things: [{ kind: "crate", in: "a1" }], crates: 4, turn: 3 }), { stage } = await page(s, { phone: true }); stage.down(spot(stage.p("a0"))); const had = new Set<string>();
  for (let y = 40; y < 180; y += 4) for (let x = 200; x < 660; x += 6) { stage.move({ x, y }); const key = stage.over()?.key; if (key !== undefined) had.add(key); } expect(["f2", "f3", "f4", "f5", "f6"].filter((f) => !had.has(`grab:a0:${f}`))).toEqual([]); stage.dispose();
});

// "Wanted the caught Raider, got a hand on it", "wanted a hand and got the ship": three of four readers, one of them on a phone six times (2026-12-27).
test.each(phones)("over another ship both can be done, whichever was taken hold of, the hand or its caught ship, in the same order; along the bays both do the same, the Keelhaul too, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:6", "keelhaul:5"], foes: [{ kind: "muster", hull: 90, acts: [] }, { kind: "bumboat", hull: 60, pull: 9 }], crates: 4, turn: 3, on: { a0: "f1", a1: "f1" } }), { stage, done, shows } = await page(s, { phone });
  for (const [who, now] of [["hand", 0], ["ship", 1]] as const) for (const i of [0, 1]) {
    const from = who === "hand" ? stage.drawn.get("a0")!.palm : bare(stage, "f1");
    const to = spot(stage.p("f2")); goes(stage, spot(from), to); draw(20); expect(stage.pop?.choices.map((c) => [c.title, c.move.key])).toEqual([["Hold it", "move:a0:f2"], ["Throw the ship", "throw:f1:f2"]]); expect(stage.pop?.now).toBe(now); const { x, y } = stage.pop!.rings[i]!; stage.move({ x, y }); draw(2); stage.up({ x, y }); expect(done.splice(0)).toEqual([["move:a0:f2", "throw:f1:f2"][i]]); shows(s); draw(30);
  }
  stage.dispose();
  for (const who of ["hand", "ship"]) {
    const it = await page(s, { phone }), front = (n: number): { x: number; y: number } => { const q = it.stage.frontOf(n); return { x: q.x, y: q.y - (phone ? 12 : 24) }; }; it.stage.down(spot(who === "hand" ? it.stage.drawn.get("a0")!.palm : bare(it.stage, "f1"))); for (const n of [4, 3, 2]) { it.stage.move(front(n)); draw(2); }
    expect([who, it.stage.boundFor()?.key]).toEqual([who, "put:f1:2"]); it.stage.up(front(2)); expect(it.done.splice(0)).toEqual(["put:f1:4"]); it.stage.dispose();
  }
});

// A reader lost a container over a full hold: the hand that had it was pulled on to her, let go of it, and it drifted off (2026-12-27).
test.each(phones)("over a full hold a hand keeps what no cubicle takes, and says why; beside her it lets go of it, on %s", async (_, phone) => {
  let s = board({ hand: ["palm"], foes: ["picket"], things: [{ kind: "crate", in: "a0" }], crates: 1, turn: 3 }); for (let n = 2; n < 30 && acts(s).some((k) => k.startsWith("stow:")); n++) s = board({ hand: ["palm"], foes: ["picket"], things: [{ kind: "crate", in: "a0" }], crates: n, turn: 3 }); expect(acts(s).some((k) => k.startsWith("stow:"))).toBe(false);
  const { stage, done, written } = await page(s, { phone }), id = s.arms[0]!.on!, her = { x: stage.rib(2).x, y: stage.rib(2).y + (phone ? 20 : 40) };
  for (const from of [stage.drawn.get("a0")!.palm, stage.p(id)]) { goes(stage, spot(from), her); draw(4); expect(stage.over()).toBeNull(); expect(written().map((q) => q.s).join(" ")).toMatch(/No cubicle is free/); stage.up(her); expect(done.splice(0)).toEqual([]); stage.cancel(); draw(20); }
  const beside = { x: phone ? 40 : 90, y: phone ? 300 : 760 }; goes(stage, spot(stage.drawn.get("a0")!.palm), beside); draw(4); expect(stage.over()?.key).toBe("drop:a0"); stage.dispose();
});

// Of ten hands in a chain every second was missed: from eight on, a new one joins at the end, wherever on the chain it is let go of, and at once (measured by the mouse, 2026-12-27).
test.each(phones)("a hand let go of anywhere on a long chain joins its end, also in one quick pull, and on a short one the hand that is pointed at, on %s", async (_, phone) => {
  for (const many of [4, 9]) {
    let s = board({ hand: Array.from({ length: many + 1 }, () => "palm"), foes: [{ kind: "picket", hull: 90, pull: 60 }, "bumboat"], crates: 3, turn: 3 }); s = step(K, s, "grab:a0:f1").state; for (let i = 1; i < many; i++) s = step(K, s, `grab:a${i}:a${i - 1}`).state;
    const { stage, done, shows } = await page(s, { phone }), up = `a${many}`; draw(20);
    for (const on of [1, many - 2, many - 1]) for (const waits of [1, 20]) { const to = spot(stage.drawn.get(`a${on}`)!.palm); goes(stage, spot(stage.p(up)), to); draw(waits); stage.up(to); const [key] = done.splice(0); expect([many, on, waits, many < 8 && key !== `grab:${up}:a${on}` ? key : "as meant"]).toEqual([many, on, waits, "as meant"]); if (many >= 8) expect(key).toBe(`grab:${up}:a${many - 1}`); stage.cancel(); shows(s); draw(20); }
    stage.dispose();
  }
});

// In the lesson the ships hang lower, under its words, and what each strikes with stood between the signs of the bays: three blows were read as five (a player on a phone, 2026-12-28).
test("on a phone what a ship strikes with stands over the signs at her bays and never among them, however low the ships hang", async () => {
  let own = 0;
  for (const bar of [34, 60, 78]) for (const foes of [["picket", "bumboat"], ["picket", "picket", "picket"], ["monitor"], ["cutter", "picket"]]) {
    const s = board({ hand: ["palm"], foes, turn: 1, crates: 2 }), { stage } = await page(s, { phone: true }); stage.size(844, 390, bar, true); draw(20);
    const at = [...(stage as unknown as { readonly incoming: ReadonlyMap<string, { readonly y: number }> }).incoming], bays = (stage as unknown as { readonly columns: ReadonlyMap<string, unknown> }).columns, low = at.filter(([id]) => bays.has(id)).map(([, q]) => q.y), high = at.filter(([id]) => /^x[^.]+\.(?:edge|block)$/.test(id)).map(([, q]) => q.y); own += high.length;
    if (low.length > 0) for (const y of high) expect(Math.min(...low) - y, `${foes.join()} under ${bar}`).toBeGreaterThan(12); stage.dispose();
  }
  expect(own).toBeGreaterThan(4);
});

// On a phone what strikes the next bay in a later turn is broader than its bay: "18" and "27 after next" stood side by side in one line and were read as one number (2026-12-28).
test("on a phone a blow of a later turn never stands in one line with the blow of this turn at the bay beside it", async () => {
  let beside = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const s = board({ hand: ["palm"], foes: ["picket", "ram", "picket"], turn: 2, crates: 3, seed }), { stage } = await page(s, { phone: true }), at = (stage as unknown as { readonly columns: ReadonlyMap<string, { readonly y: number }> }).columns;
    const signs = s.foes.flatMap((f) => f.acts.flatMap((a, i) => { const q = at.get(`x${f.id}.${i}`); return q === undefined || typeof a.rib !== "number" ? [] : [{ y: q.y, rib: a.rib, later: (a.in ?? 0) > 0 }]; }));
    for (const a of signs) for (const b of signs) if (a.later && !b.later && Math.abs(a.rib - b.rib) === 1) { beside += 1; expect(b.y - a.y, `seed ${seed}, bays ${a.rib} and ${b.rib}`).toBeGreaterThan(9); }
    stage.dispose();
  }
  expect(beside).toBeGreaterThan(0);
});
