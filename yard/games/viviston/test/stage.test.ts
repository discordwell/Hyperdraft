// The board on a canvas that draws nothing: what it takes in and lets go of, whatever the window did meanwhile.

import { afterAll, beforeAll, expect, test, vi } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";
import { beside } from "../client/fight/marks.ts";
import { rules } from "../client/fight/rules.ts";
import { type Ev, type Fight, moveOf } from "../client/fight/seam.ts";
import type { Shown, Stage } from "../client/fight/stage.ts";
import { keys, step } from "../fight/engine.ts";
import type { Act } from "../fight/types.ts";
import { K, board } from "./board.ts";

// The pictures come through React, which the rules' tests do not have.
vi.mock("../client/art.ts", () => ({ painted: () => null }));

/** Answers to every name and every call with itself. */
const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" ? 10 : nothing), set: () => true, apply: () => nothing });
type Written = { readonly s: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** What the top canvas has on it since it was last cleared. */
let written: Written[] = [];
/** The filled discs on it, each with how much had been written before it: a picture that may lie on a number. */
let discs: { readonly x: number; readonly y: number; readonly r: number; readonly after: number }[] = [];
/** A canvas that keeps only what is written on it, and where. */
function paper(canvas: { readonly className: string }): unknown {
  let at = { k: 1, x: 0, y: 0 }, kept: { at: typeof at; own: Record<string, unknown> }[] = [], own: Record<string, unknown> = { font: "10px", textAlign: "center", globalAlpha: 1 }, disc: { x: number; y: number; r: number } | null = null;
  const px = (): number => parseFloat(/([\d.]+)px/.exec(String(own["font"]))?.[1] ?? "10"), wide = (s: string): number => s.length * px() * 0.52;
  const does: Record<string, unknown> = {
    save: () => void kept.push({ at, own: { ...own } }), restore: () => { const was = kept.pop(); if (was !== undefined) ({ at, own } = was); },
    setTransform: (k: number) => { at = { k, x: 0, y: 0 }; kept = []; }, translate: (x: number, y: number) => { at = { ...at, x: at.x + x * at.k, y: at.y + y * at.k }; }, scale: (k: number) => { at = { ...at, k: at.k * k }; },
    clearRect: () => { if (canvas.className === "hff-top") { written = []; discs = []; } }, beginPath: () => { disc = null; }, arc: (x: number, y: number, r: number) => { disc = { x: at.x + x * at.k, y: at.y + y * at.k, r: r * at.k }; }, fill: () => { if (disc !== null && disc.r > 11 && canvas.className === "hff-top") discs.push({ ...disc, after: written.length }); }, measureText: (s: string) => ({ width: wide(String(s)) }),
    fillText: (s: string, x: number, y: number) => { const w = wide(String(s)), left = own["textAlign"] === "left" ? 0 : own["textAlign"] === "right" ? w : w / 2; if (canvas.className === "hff-top" && Number(own["globalAlpha"]) > 0.3) written.push({ s: String(s), x: at.x + (x - left) * at.k, y: at.y + (y - 0.36 * px()) * at.k, w: w * at.k, h: 0.72 * px() * at.k }); },
  };
  return new Proxy({}, { get: (_, k) => does[k as string] ?? own[k as string] ?? nothing, set: (_, k, to) => { own[k as string] = to; return true; } });
}
/** Pairs that lie on one another by more than a tenth of the smaller, and what a picture covers. */
const clashes = (): string[] => [...discs.flatMap((d) => written.slice(0, d.after).flatMap((a) => (Math.hypot(Math.max(a.x - d.x, 0, d.x - a.x - a.w), Math.max(a.y - d.y, 0, d.y - a.y - a.h)) < d.r * 0.85 ? [`a picture on "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`] : []))), ...written.flatMap((a, i) => written.slice(0, i).flatMap((b) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 && w * h > 0.1 * Math.min(a.w * a.h, b.w * b.h) ? [`"${b.s}" and "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`] : [];
}))];
let frame: ((t: number) => void) | null = null, Made: typeof Stage;
beforeAll(async () => {
  vi.stubGlobal("document", { hidden: false, createElement: () => { const it = { className: "", width: 0, height: 0, style: {}, remove: () => undefined, addEventListener: () => undefined, getContext: (kind: string) => (kind === "2d" ? (own ??= paper(it)) : null) }; let own: unknown; return it; } });
  vi.stubGlobal("Image", class { complete = false; });
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("location", { search: "?pace=0" });
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => { frame = f; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  ({ Stage: Made } = await import("../client/fight/stage.ts"));
});
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** The acts the board has asked for, and what stands in the yellow note. */
let done: string[] = [], noted: string | null = null;
/** Whether her body is still being made. */
let coming = false;
/** A board of the page's size, before it is shown anything. */
function up(w = 1728, h = 934, phone = false): Stage {
  const k = w / 1728;
  const stage = new Made({ append: () => undefined, replaceChildren: () => undefined, querySelector: () => null } as unknown as HTMLElement, {
    rules, calm: true, say: () => undefined, act: (key: string) => void done.push(key), note: (what: { readonly text: string } | null) => { noted = what?.text ?? null; return true; }, tell: () => undefined, city: null,
    her: { place: (id: string) => (id.startsWith("rib:") ? { x: (1100 - 140 * +id.slice(4)) * k, y: 0.58 * h, r: 40 * k } : null), coming: () => coming, under: () => null, wound: () => undefined, hit: () => undefined, boxes: () => [], paint: () => null, lifted: () => undefined },
  } as unknown as ConstructorParameters<typeof Stage>[1]);
  stage.size(w, h, phone ? 34 : 54, phone);
  return stage;
}
/** It opens when everybody can be drawn. */
const opens = (stage: Stage): Promise<void> => vi.waitFor(() => expect(stage.busy).toBe(false));

test("a turn of which no picture was drawn leaves the board at its end, and it goes on", async () => {
  const stage = up();
  const before = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 } }), done = step(K, before, "end"), at = (s: typeof before): Fight => s as unknown as Fight;
  const page = (s: typeof before, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s)), ...more });
  const played = { n: 1, key: "end", events: done.events as readonly Ev[] };
  stage.show(page(before, {}));
  await opens(stage);
  frame?.(16);
  stage.show(page(before, { next: at(done.state), played, clock: () => 0, legal: new Set() }));
  expect(stage.busy).toBe(true);
  // The window was hidden: the whole turn passes, and the page goes on, before the next picture.
  stage.show(page(done.state, { played }));
  frame?.(4000);
  expect(stage.busy).toBe(false);
  expect(stage.view?.blood).toBe(done.state.blood);
  expect(stage.view?.turn).toBe(done.state.turn);
  stage.dispose();
});

test("a ship that fires twice, nobody knows where, has two marks at two places", async () => {
  const stage = up();
  const s = step(K, board({ hand: ["palm"], foes: ["seenAndNotHeard"] }), "end").state, foe = s.foes[0]!;
  expect(foe.acts.filter((a) => a.t === "shot" && a.rib === null)).toHaveLength(2);
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
  await opens(stage);
  frame?.(16);
  const marks = foe.acts.flatMap((a, i) => (a.t === "shot" ? [stage.spot({ key: "", verb: "grab", who: "a0", to: `x${foe.id}.${i}` } as never)] : []));
  expect(marks.every((m) => m !== null)).toBe(true);
  expect(Math.abs(marks[0]!.x - marks[1]!.x)).toBeGreaterThan(40);
});

test("nothing that is read lies on anything else that is read, however many shots come at once and whatever is held there", async () => {
  let many = 0;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (let seed = 1; seed <= 9; seed++) {
    const stage = up(w, h, phone), seen = stage as unknown as { incoming: ReadonlyMap<string, Spot>; p(id: string): Spot };
    const foes = [["monitor", "duellist", "cutter"], ["hospital", "oyster", "bailiff"], ["ram", "lighter", "monitor"], ["blockship", "duellist", "monitor"]][seed % 4]!;
    const shots = (i: number): Act[] => [0, 1].map((n) => ({ t: "shot", n: 4 + 4 * i + n, rib: (seed + i * (1 + (seed % 3)) + n * (seed % 4)) % 5 }) as Act);
    let s = board({ hand: ["palm:6", "palm:6", "greatArm", "sling:5", "seam:5", "palm:9"], deck: ["palm", "sling", "palm", "seam", "palm", "palm", "palm", "palm"], crates: 8, foes: foes.map((kind, i) => ({ kind, acts: shots(i), ...(i === seed % 3 ? { caught: true as const } : {}) })), wounds: { [seed % 5]: 6, [(seed + (seed % 2 === 0 ? 1 : 2)) % 5]: 4 }, blood: 70, seed, places: seed % 2 === 0 ? ["davit", "plain", "shyOne", "plain", "crane"] : ["plain", "plain", "plain", "nightWatch", "plain"] });
    let dice = seed * 7919, clock = 0;
    const roll = (n: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % n; };
    for (let act = 0; act < 12 && s.over === null; act++) {
      stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
      if (act === 0) await opens(stage);
      for (let i = 0; i < 4; i++) frame?.((clock += 400));
      if (seen.incoming.size > 2) many++;
      expect(clashes(), `${w}x${h}, fight ${seed}, act ${act}`).toEqual([]);
      // The same while something is brought to where it can go.
      const pulls = keys(K, s).flatMap((key) => moveOf(key) ?? []).filter((m) => m.to !== null), pull = pulls[roll(Math.max(1, pulls.length))], from = pull === undefined ? null : seen.p(pull.who), to = pull === undefined ? null : stage.spot(pull);
      if (from !== null && to !== null) {
        stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to);
        for (let i = 0; i < 4; i++) frame?.((clock += 400));
        expect(clashes(), `${w}x${h}, fight ${seed}, act ${act}, ${pull?.key} dragged`).toEqual([]);
        stage.cancel();
      }
      const can = keys(K, s), key = roll(9) === 0 ? "end" : can[roll(can.length)]!;
      s = step(K, s, key).state;
    }
    stage.dispose();
  }
  expect(many).toBeGreaterThan(50);
});

test("while her body is still being made none of her hands is there, and then they are", async () => {
  const stage = up(), s = board({ hand: ["palm:7"], foes: ["picket"], wounds: { 2: 5 } }), has = (what: string): boolean => written.some((q) => q.s === what);
  coming = true;
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
  await new Promise((done) => setTimeout(done, 20));
  for (let i = 1; i < 40; i++) frame?.(i * 200);
  expect(has(String(s.foes[0]!.hull))).toBe(true);
  expect(has("7") || has("5")).toBe(false);
  expect(stage.busy).toBe(true);
  coming = false;
  for (let i = 40; i < 50; i++) frame?.(i * 200);
  expect(has("7") && has("5")).toBe(true);
  expect(stage.busy).toBe(false);
  stage.dispose();
});

test("a turn that brings fewer hands than she has places says who took them, for that turn", async () => {
  const stage = up(), before = board({ hand: ["palm:2", "palm"], deck: ["palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm"], foes: ["picket", "monitor"], people: ["bernadette"] });
  const at = (s: typeof before): Fight => s as unknown as Fight, page = (s: typeof before, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s)), ...more });
  const ends = (s: typeof before, n: number): typeof before => { const it = step(K, s, "end"), played = { n, key: "end", events: it.events as readonly Ev[] }; stage.show(page(s, { next: at(it.state), played, clock: () => 0, legal: new Set() })); stage.show(page(it.state, { played })); for (let i = 0; i < 9; i++) frame?.((clock += 60)); return it.state; };
  let clock = 0;
  const held = step(K, before, "grab:a0:f1").state;
  stage.show(page(held, {}));
  await opens(stage);
  frame?.(16);
  const next = ends(held, 1), says = (): string => written.map((q) => q.s).join(" ");
  expect(says()).toContain("One hand fewer Bernadette");
  ends(next, 2);
  expect(says()).not.toContain("fewer");
  stage.dispose();
});

test("an act taken back leaves the board at the fight before it, also when the act before that one was a whole turn", async () => {
  const stage = up(), at = (s: object): Fight => s as unknown as Fight, page = (s: ReturnType<typeof board>, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s)), ...more });
  const first = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), turn = step(K, first, "end"), second = turn.state, grab = keys(K, second).find((k) => k.startsWith("grab:")) as string, third = step(K, second, grab);
  const ended = { n: 1, key: "end", events: turn.events as readonly Ev[] }, grabbed = { n: 2, key: grab, events: third.events as readonly Ev[] };
  stage.show(page(first, {}));
  await opens(stage);
  stage.show(page(first, { next: at(second), played: ended, clock: () => 0, legal: new Set() }));
  frame?.(16);
  stage.show(page(second, { played: ended }));
  frame?.(32);
  stage.show(page(third.state, { played: grabbed }));
  frame?.(48);
  // Undo: the fight as it was, and the act played last is the turn again.
  stage.show(page(second, { played: ended }));
  for (let i = 4; i < 90; i++) frame?.(i * 16);
  expect(stage.busy).toBe(false);
  expect((stage as unknown as { view: Fight }).view.arms.every((a) => a.on === null)).toBe(true);
  // And the same act, done again, is played like any other; so it is after all has been taken back.
  stage.show(page(third.state, { played: grabbed }));
  expect((stage as unknown as { view: Fight }).view.arms.some((a) => a.on !== null)).toBe(true);
  stage.show(page(first, {}));
  frame?.(1600);
  expect(stage.busy).toBe(false);
  stage.show(page(first, { next: at(second), played: ended, clock: () => 0, legal: new Set() }));
  expect(stage.busy).toBe(true);
  stage.dispose();
});

test("what can stand before a rib is taken anywhere in its column, and a drop that does nothing says why", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const caught of [true, false]) {
    const stage = up(w, h, phone), s = board({ hand: ["palm:9", "palm"], foes: [{ kind: "boom", ...(caught ? { caught: true as const } : { pull: 40 }) }, { kind: "boom", acts: [{ t: "shot", n: 8, rib: 3 }] }], on: { a0: "f1" }, turn: 3 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
    await opens(stage);
    let clock = 0;
    const draw = (): void => { for (let i = 0; i < 8; i++) frame?.((clock += 60)); }, seen = stage as unknown as { p(id: string): Spot; incoming: ReadonlyMap<string, Spot> };
    draw();
    const rib = stage.rib(3), above = stage.spot({ key: "", verb: "put", who: "f1", to: "r3" }) as Spot;
    // The mark on her belly, the end of the shot, half way up, and the place itself.
    for (const to of [rib, seen.incoming.get("xf2.0") as Spot, { x: rib.x + 20 * (w / 1728), y: (rib.y + above.y) / 2 }, above]) {
      done = []; noted = null;
      const from = { ...seen.p("f1") };
      stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move({ ...to }); stage.up({ ...to });
      draw();
      expect(done, `${w}x${h} at ${Math.round(to.y)}`).toEqual(caught ? ["put:f1:3"] : []);
      if (!caught) expect(noted).toMatch(/^Catch it first/);
    }
    // An empty hand over a rib with no wound, too.
    done = []; noted = null;
    const from = { ...seen.p("a1") }; stage.down(from); stage.move({ x: from.x, y: from.y - 30 }); stage.move({ ...rib }); stage.up({ ...rib });
    draw();
    expect(done).toEqual([]);
    expect(noted).toBe("There is nothing to hold here.");
    stage.dispose();
  }
});

test("whom a ship is going for is marked, and two wrecks that drift side by side each keep their own line", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const stage = up(w, h, phone), s = board({ hand: ["palm:3", "palm:2"], foes: [{ kind: "lightsOutAtNine", acts: [{ t: "snuff", id: "a0" }] }], on: { a0: "f1" }, turn: 3, things: [{ kind: "wreck", of: "boom" }, { kind: "wreck", of: "picket" }] });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
    await opens(stage);
    for (let i = 1; i < 12; i++) frame?.(i * 60);
    expect(written.filter((q) => q.s.startsWith("gone in")).length).toBe(2);
    expect(clashes(), `${w}x${h}`).toEqual([]);
    expect([...((stage as unknown as { about(v: Fight, id: string): ReadonlySet<string> | null }).about(s as unknown as Fight, "f1") ?? [])]).toContain("a0");
    stage.dispose();
  }
});

test("four hands on one wound, and it is hit again: what it comes to and each number has its own place", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const n of [1, 2, 3, 4]) for (const rib of [0, 2, 4]) {
    const stage = up(w, h, phone), on = Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, `w${rib}`]));
    const s = board({ hand: ["palm:3", "palm:2", "palm:1", "palm:4", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib }] }, { kind: "monitor", acts: [{ t: "shot", n: 9, rib }] }], wounds: { [rib]: 9, [(rib + 1) % 5]: 4 }, on, turn: 3 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
    await opens(stage);
    for (let i = 1; i < 12; i++) frame?.(i * 60);
    expect(written.some((q) => q.s === "+18")).toBe(true);
    expect(clashes(), `${w}x${h}, ${n} hands on rib ${rib}`).toEqual([]);
    stage.dispose();
  }
});

test("a note stands on no number while there is a place without one", () => {
  const page = { x: 8, y: 40, right: 836, low: 382 }, at = { x: 382, y: 222, r: 34 };
  // Over the thing it is about hangs a shot's number, and to the sides are large shapes.
  const numbers = [{ x: 382, y: 190, r: 14 }], p = beside(at, 187, 28, numbers, [{ x: 420, y: 120, r: 90 }, { x: 230, y: 230, r: 60 }], 8, page);
  expect(p.clear).toBe(true);
  // Among nothing but numbers it says that there is no place.
  expect(beside(at, 187, 28, Array.from({ length: 400 }, (_, i) => ({ x: (i % 20) * 44, y: Math.floor(i / 20) * 20, r: 14 })), [], 8, page).clear).toBe(false);
  for (const q of numbers) expect(Math.hypot(Math.max(p.x - q.x, 0, q.x - p.x - 187), Math.max(p.y - q.y, 0, q.y - p.y - 28))).toBeGreaterThanOrEqual(q.r);
});
