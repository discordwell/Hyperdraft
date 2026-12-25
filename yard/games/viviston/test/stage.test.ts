// The board of a fight: that it goes on, that what is seen there is what is taken, and that what it says is what comes. That every act can be
// done by hand and by key is in `played.test.ts`; how any of it looks is judged in a picture.

import { expect, test, vi } from "vitest";
import { fightKeys } from "../client/engine.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { rules } from "../client/fight/rules.ts";
import { moveOf } from "../client/fight/seam.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { step } from "../fight/engine.ts";
import type { Act, State } from "../fight/types.ts";
import { ICONS } from "../look/icons.ts";
import { ask, board, K } from "./board.ts";
import { acts, type Board, browser, draw, keysOf, page, seen } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();

const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y), spot = ({ x, y }: Spot): Spot => ({ x, y });
/** The ships that hands hold were caught in the turn before, so that they can be thrown. */
const tamed = (o: Parameters<typeof board>[0]): State => { const s = board(o); return { ...s, foes: s.foes.map((f) => (s.arms.some((a) => a.on === f.id) ? { ...f, tame: true } : f)) }; };
/** Where something is brought to in two steps, as a pointer comes there. */
const goes = (stage: Board, from: Spot, to: Spot): void => { stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); draw(); stage.move(to); draw(); };
const phones = [["a desk", false], ["a phone", true]] as const;

// Regression (2026-12-23): the window was hidden, the turn passed without a picture, and the board never came free.
test("a turn of which no picture came, and one that never begins, hold the board for a moment and not for good", async () => {
  const s = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 } });
  for (const begins of [true, false]) {
    const { stage, shows, plays } = await page(s), { state, played } = plays(s, "end"); if (begins) expect(stage.busy).toBe(true); else { shows(s); draw(3); }
    shows(state, { played }); draw(begins ? 100 : 200);
    expect([stage.busy, stage.view?.turn, stage.view?.blood], `it began: ${begins}`).toEqual([false, state.turn, state.blood]); stage.dispose();
  }
});

// Regression (2026-12-22): Undo, Undo, and no hand could be taken up any more. (2026-12-24): after a look at an earlier turn the last act was played once more.
test("after Undo, and after a look at an earlier turn, the board stands free in that fight and plays nothing twice", async () => {
  let jumps = 0; const first = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), { stage, shows, plays } = await page(first, { calm: false, jumps: () => jumps }), stands = (): unknown[] => [stage.busy, stage.view?.turn, stage.view?.arms.filter((a) => a.on !== null).length];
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
// Found 2026-12-25, and not mended yet: whoever mends it takes `.fails` out.
test.fails.each(phones)("and so do two hands that hold one wreck, on %s", async (_, phone) => {
  expect(await hops(PAIRS.map(([a, b]) => { const s = held(a, {}), wreck = s.arms[a]!.on; return { ...s, arms: s.arms.map((q, i) => (i === b ? { ...q, on: wreck } : q)) }; }), phone)).toEqual([]);
});

// Reported 2026-12-24: "Pulling a tired hand from a caught ship to another ship throws the ship instead of moving the hand."
test.each(phones)("what is pulled is what goes: a caught ship is thrown, and the hand on it, pulled by its arm, goes alone, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:5", "palm:4"], deck: ["palm"], foes: ["muster", "muster", "muster"], crates: 4, on: { a0: "f1" }, turn: 2 }), { stage, done, shows } = await page(s, { phone });
  for (const [from, key] of [[stage.belowRing(s.arms[0]!)!, "move:a0:f2"], [stage.p("f1"), "throw:f1:f2"]] as const) { const to = spot(stage.p("f2")); goes(stage, spot(from), to); stage.up(to); expect(done.splice(0)).toEqual([key]); shows(s); draw(20); }
  stage.dispose();
});

// Reported 2026-12-24: a wall is far broader than its ring, and a hand that was moved along it was let go of, and done for the turn.
test.each(phones)("a hand that is moved along a wall it holds still holds it, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:5", "palm:4"], foes: ["everythingInItsPlace", "station", "station"], crates: 4, on: { a0: "f1" }, turn: 2 }), { stage, done } = await page(s, { phone }), [w, h] = phone ? [844, 390] : [1728, 934], p = stage.p("f1");
  const along = Array.from({ length: 200 }, (_, i) => ({ x: ((i % 20) + 0.5) * (w! / 20), y: (Math.floor(i / 20) + 0.5) * (h! * 0.045) })).filter((q) => far(q, p) > stage.radius("f1") + 40 * (w! / 1728) && stage.under(q) === "f1"); expect(along.length).toBeGreaterThan(2);
  for (const to of [along[0]!, along.at(-1)!]) { goes(stage, spot(stage.belowRing(s.arms[0]!)!), to); expect(stage.over()).toBeNull(); stage.up(to); expect(done).toEqual([]); draw(10); }
  stage.dispose();
});

// Reported 2026-12-24: "I'm having trouble positioning the enemy ships so that they catch shots properly!" It was the pointer that decided, a whole bay off for whoever took a long ship by its tail.
test.each(phones)("a caught ship goes to the bay its middle is over, wherever it is taken hold of, on %s", async (_, phone) => {
  const s = board({ hand: ["palm:6", "palm:6"], foes: [{ kind: "boom", caught: true, acts: [] }, "picket"], crates: 4, turn: 3, on: { a0: "f1", a1: "f1" } }), { stage, done, shows } = await page(s, { phone }), k = phone ? 0.49 : 1, r = 0.8 * stage.radius("f1"), keel = stage.keel(stage.view!.foes[0]!);
  for (const at of [{ x: 0, y: 0 }, { x: -r, y: 0 }, { x: r, y: 0 }, { x: 0.95 * keel.x, y: 0.95 * keel.y }]) for (const rib of [0, 2, 4]) {
    const p = stage.p("f1"), from = { x: p.x + at.x, y: p.y + at.y }, bay = stage.frontOf(rib), to = { x: bay.x + at.x, y: bay.y - 30 * k + at.y }; if (from.y < 40 * k) continue;
    goes(stage, from, to); stage.up(to); expect(done.splice(0), `taken at ${Math.round(at.x)},${Math.round(at.y)}`).toEqual([`put:f1:${rib}`]); shows(s); draw(20);
  }
  stage.dispose();
});

// Reported 2026-12-24: a container was let go of over a ship on the number of a hand there, and nothing came of it; at another place the next ship was struck.
test.each(["picket", "bumboat", "boom", "kettle", "usualChannels", "glasshouse", "orchard"])("a container let go of anywhere over the hull of %s is thrown at it", async (kind) => {
  const s = board({ hand: ["sling", "palm"], foes: [kind, "picket"], crates: 4, on: { a0: "c0", a1: "f1" }, turn: 3 }), { stage } = await page(s), p = stage.p("f1"), f = stage.view!.foes[0]!, r = 1.6 * stage.radius("f1"), wrist = stage.onWrist(s.arms[1]!); expect(acts(s)).toContain("throw:c0:f1");
  const all = Array.from({ length: 225 }, (_, i) => ({ x: p.x + ((i % 15) / 7 - 1) * r, y: p.y + (Math.floor(i / 15) / 7 - 1) * r })).filter((q) => q.y > 0 && stage.offPlates(f, q, [p]) <= 0 && /* there a bay is meant (asked for so, 2026-12-24) */ [0, 1, 2, 3, 4].every((rib) => { const b = stage.bayAt(rib); return Math.abs(q.x - b.x) > b.wide / 2 || Math.abs(q.y - b.y) > b.high / 2; })), wrong = new Set<string>(); expect(all.length).toBeGreaterThan(5);
  stage.down(spot(stage.p("c0"))); for (const to of [...all, ...(wrist === null ? [] : [wrist])]) { stage.move(to); const m = stage.over(); if (m?.verb !== "throw" || m.to !== "f1") wrong.add(`${Math.round(to.x - p.x)},${Math.round(to.y - p.y)}: ${m?.key ?? "nothing"}`); }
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

// Regression (2026-12-22): Everybody Pull over a ship that two others hold said 3, and would have had 7.
test("the number on a hand in the air is the grip it will have there, for every part whose grip depends on where it is", async () => {
  const hangs = Object.keys(PARTS).filter((id) => { const p = PARTS[id as keyof typeof PARTS] as unknown as Record<"fight" | "own" | "metal", { readonly on?: object } | undefined>; return [p.fight, p.own, p.metal].some((q) => q?.on !== undefined && ["power", "lend", "counts"].some((hook) => hook in q.on!)); }); expect(hangs.length).toBeGreaterThan(5);
  let changed = 0;
  for (const id of hangs) for (const way of ["", "+both"]) {
    const s = board({ hand: [`${id}${way}`, "palm:2", "palm:2", "palm:3"], foes: [{ kind: "picket", hull: 90, pull: 30 }], things: [{ kind: "wreck", n: 5 }], crates: 4, wounds: { 1: 8, 3: 4 }, on: { a1: "f1", a2: "f1", a3: "w3" }, turn: 2 }), { stage, written } = await page(s), had = ask(s).power(s.arms[0]!);
    for (const to of ["f1", "w1"]) {
      const m = stage.legalFor("a0").find((q) => q.to === to), at = m === undefined ? null : stage.spot(m); if (m === undefined || at === null) continue; goes(stage, spot(stage.p("a0")), at);
      const it = ask(step(K, s, stage.aimed ?? m.key).state), a = it.s.arms.find((q) => q.id === "a0"), will = a?.on == null ? had : it.power(a), own = stage.own; if (will !== had) changed++;
      expect(written().filter((q) => own !== null && Math.abs(q.y + q.h / 2 - own.y) < 3 && Math.abs(q.x + q.w / 2 - own.x) < 1).map((q) => q.s), `${id}${way} over ${to}, and it had ${had}`).toContain(String(will)); stage.cancel(); draw(5);
    }
    stage.dispose();
  }
  expect(changed).toBeGreaterThan(1);
});

// Reported 2026-12-22: a Cutter that was caught still had its red line to the strongest hand, and "Cuts the strongest hand".
test("a caught ship leaves nothing on the board or its card of an act it will not do", async () => {
  const waits = (a: Act): boolean => (a.in ?? 0) > 0 || a.t === "load" || a.t === "none", quiet = new Set<string>(), { stage, shows, written } = await page(board({ hand: ["palm"], foes: ["picket", "picket"], turn: 2 }));
  const says = (at: State): unknown => { shows(at); draw(10); return { words: written().map((q) => q.s).sort(), icons: stage.icons.map((q) => `${q.id}: ${q.says}`).sort(), cards: ["f1", "f2"].map((id) => rules.tell(seen(at), id)) }; };
  for (const kind of Object.keys(KINDS)) for (const turn of [2, 3]) {
    const free = board({ hand: [`palm:${KINDS[kind]!.pull + 3}`, "palm:4", "palm"], foes: [{ kind, hull: 400 }, { kind: "picket", hull: 400 }], crates: 3, turn, wounds: { 2: 3 }, on: { a1: "f2" } }); if (kind === "oyster" /* it is open to a hit while it means to shoot, caught or not */ || !keysOf(free).includes("grab:a0:f1")) continue;
    const s = step(K, free, "grab:a0:f1").state, bare: State = { ...s, foes: s.foes.map((f) => ({ ...f, acts: f.acts.filter((a) => (f.id === "f1" ? a.always === true || waits(a) : a.if !== "f1")) })) }, gone = s.foes.flatMap((f, i) => f.acts.filter((a) => !bare.foes[i]!.acts.includes(a)).map((a) => a.t)); if (gone.length === 0 || !rules.caught(seen(s), seen(s).foes[0]!)) continue;
    expect(step(K, s, "end").events, `${kind}: so it goes`).toEqual(step(K, bare, "end").events); expect(says(s), `${kind}, turn ${turn}: ${gone.join()}`).toEqual(says(bare)); for (const t of gone) quiet.add(t);
  }
  stage.dispose();
  for (const t of ["shot", "snip", "press"]) expect([...quiet]).toContain(t);
});

// Regression (2026-12-22): under a Reading Lamp the lines went to other ribs than the shots.
test("where the board says a shot goes is where it goes, whatever her hands hold", () => {
  let turned = 0;
  for (let seed = 0; seed < 20; seed++) {
    const s = board({ hand: [seed % 3 === 0 ? "readingLamp+own" : "readingLamp", "palm:9", "palm"], foes: [0, 1, 2].map((i) => ({ kind: "picket", hull: 90, pull: 5, acts: [{ t: "shot", n: 5 + i, rib: (seed * 7 + i * 3) % 5 }] })), wounds: { 1: 4, 3: 5 }, crates: 3, on: { a0: ["w1", "c0", "w3", "f1"][seed % 4]!, ...(seed % 5 === 0 ? { a1: "f2" } : {}) }, turn: 3, seed }), v = seen(s), end = rules.ends(v);
    for (const f of v.foes) for (const a of f.acts) { const to = rules.aims(v, f, a); if (to !== a.rib) turned++; for (const e of end.events) if (e.by === f.id && ["wound", "block", "blank"].includes(e.t)) expect(e.rib, `seed ${seed}, ${f.id}`).toBe(to); }
  }
  expect(turned).toBeGreaterThan(5);
});

// Regression (2026-12-24): wounds bled after the last ship had broken, from 32 to 1, and nothing had said so.
test.each(phones)("what her wounds bleed as the turn ends stands at her blood before the last ship breaks, and is what a turn that wins costs her, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:6", "palm:6"], foes: [{ kind: "picket", hull: 5, acts: [{ t: "shot", rib: 2, n: 8 }] }], things: [{ kind: "wreck", n: 9, in: "a0" }], wounds: { 1: 11, 3: 9 }, blood: 32, turn: 2 }), won = step(K, s, `throw:${s.arms[0]!.on}:f1`).state, over = step(K, won, "end").state, lost = s.blood - over.blood; expect([won.foes.length, over.over, lost > 0]).toEqual([0, "won", true]);
  const { stage, shows } = await page(s, { phone }), says = (): string => stage.icons.filter((q) => q.id === "blood" && q.icon === "bleeds").map((q) => q.says).join();
  expect(says()).toContain(` ${lost} `); shows(won); draw(10); expect(says(), "the ship is broken").toContain(` ${lost} `); stage.dispose();
});

// Asked for so, 2026-12-23: icons and numbers, no sentence; and each icon explains itself.
test("no sentence stands on the board, and every icon says what it is when it is pointed at", async () => {
  const words: string[] = [], dumb: string[] = [], said = new Set<string>(), { stage, shows, written, told } = await page(board({ hand: ["palm"], foes: ["picket"], turn: 2 }));
  for (const kind of Object.keys(KINDS)) {
    let s = board({ hand: ["palm", "greatArm", "sling"], deck: ["palm", "palm", "palm"], gone: ["palm"], foes: kind === "bumboat" || kind === "tagalong" ? [kind, "picket"] : kind === "properDistance" ? [kind, "cable"] : [kind], on: { a0: "c1", a1: "f1" }, crates: 4, turn: 2, things: [{ kind: "wreck", n: 5, of: "picket" }] });
    for (let turn = 2; turn < 4 && s.over === null; turn++, s = step(K, s, "end").state) {
      shows(s); draw(10); for (const q of written()) if (/[a-z]{2}/i.test(q.s)) words.push(`${kind}, turn ${turn}: "${q.s}"`);
      for (const q of [...stage.icons]) { const at = { x: q.x + q.w / 2, y: q.y + q.h / 2 }; stage.move(at); draw(1); said.add(q.says); if (!stage.icons.some((i) => Math.abs(at.x - i.x - i.w / 2) <= i.w / 2 + 8 && Math.abs(at.y - i.y - i.h / 2) <= i.h / 2 + 8 && told().startsWith(i.says))) dumb.push(`${kind}, turn ${turn}: "${q.says}" is answered with "${told()}"`); }
    }
  }
  stage.dispose();
  expect(words).toEqual([]); expect(dumb).toEqual([]); expect(said.size).toBeGreaterThan(25);
});

// Asked for so, 2026-12-24.
test("every act of every ship has an icon, and the number of hands that let go is how many then do", () => {
  const signs = (s: State): ReturnType<typeof rules.signs> => rules.signs(seen(s), seen(s).foes[0]!, rules.ends(seen(s))), does = (kind: string, act: Act): State => board({ hand: ["palm", "palm"], foes: [{ kind, acts: [act] }, "picket"], crates: 3, on: { a0: "c1" } });
  const own = Object.entries(KINDS).flatMap(([kind, k]) => Object.entries(k.does ?? {}).flatMap(([t, d]) => (d.text === "" || t === "graze" || t === "haul" || t === "sends" ? [] : [[`${kind}: ${t}`, does(kind, { t, n: 2, always: true })] as const]))); expect(own.length).toBeGreaterThan(15);
  const all = ([{ t: "call", of: "picket" }, { t: "seize", id: "c0" }, { t: "stick", id: "a1" }, { t: "cut", id: "a0", n: 1 }, { t: "lift" }, { t: "mend", n: 1 }, { t: "light" }, { t: "leave" }] as Act[]).map((a) => [a.t, does("picket", a)] as const);
  for (const [what, s] of [...own, ...all]) { const { icons, words } = signs(s); expect(words, what).toBeNull(); expect(icons.length, what).toBeGreaterThan(0); for (const q of icons) expect(ICONS[q.icon], what).toBeDefined(); }
  for (const on of [{}, { a0: "f1" }, { a0: "f1", a1: "f1" }] as Readonly<Record<string, string>>[]) { const s = step(K, board({ hand: ["palm:9", "palm:9"], foes: ["wipeYourFeet"], crates: 3, on }), "end").state; expect(signs(s).icons.find((q) => q.icon === "drops")?.n).toBe(rules.ends(seen(s)).events.filter((e) => e.t === "letgo" && e.why === "made").length); }
});

// No other check sees what is written on the board, for it is a canvas.
test.each(phones)("nothing that is read on the board lies on anything else that is read, on %s", async (_, phone) => {
  const wrong = new Set<string>(), kinds = Object.keys(KINDS), looks = (where: string, all: readonly { readonly s: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]): void => all.forEach((a, i) => { for (const b of all.slice(0, i)) { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 0 && h > 0 && w * h > 0.1 * Math.min(a.w * a.h, b.w * b.h)) wrong.add(`${where}: "${b.s}" and "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`); } });
  for (const [foes, on] of [...kinds.flatMap((_, i) => (i % 3 === 0 ? [[kinds.slice(i, i + 3).filter((k) => !/^(sentence|glasshouse|lightsOutAtNine|everythingInItsPlace|station|cable|turret.)$/.test(k)), {}] as const] : [])), [["sentence"], { a0: "f1", a1: "f1" }], [["glasshouse"], { a0: "f1", a1: "f1", a2: "f1" }], [["monitor", "picket", "cutter"], { a0: "f1", a1: "f1", a2: "f1", a3: "f1", a4: "f1" }]] as readonly (readonly [readonly string[], Readonly<Record<string, string>>])[]) {
    if (foes.length === 0) continue; const s = board({ hand: ["palm", "greatArm", "sling", "seam", "palm+own"], deck: ["palm", "palm"], gone: ["palm"], foes, on, crates: 4, turn: 8, lights: 13, wounds: { 2: 4 }, things: [{ kind: "wreck", n: 5, of: "picket" }] }), { stage, written } = await page(s, { phone }); looks(foes.join(), written());
    const m = acts(s).map((k) => moveOf(k)!).find((q) => q.who === "a0" && q.to === "f1"), to = m === undefined ? null : stage.spot(m); if (to !== null) { goes(stage, spot(stage.p("a0")), to); draw(10); looks(`${foes.join()}, a hand over the first`, written()); } stage.dispose();
  }
  expect([...wrong]).toEqual([]);
});
