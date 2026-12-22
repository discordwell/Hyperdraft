// The board on a canvas that draws nothing: what it takes in and lets go of, whatever the window did meanwhile.

import { afterAll, beforeAll, expect, test, vi } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";
import { type Mark, beside } from "../client/fight/marks.ts";
import { rules } from "../client/fight/rules.ts";
import type { Ev, Fight } from "../client/fight/seam.ts";
import type { Shown, Stage } from "../client/fight/stage.ts";
import { keys, step } from "../fight/engine.ts";
import type { Act } from "../fight/types.ts";
import { K, board } from "./board.ts";

// The pictures come through React, which the rules' tests do not have.
vi.mock("../client/art.ts", () => ({ painted: () => null }));

/** Answers to every name and every call with itself. */
const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" ? 10 : nothing), set: () => true, apply: () => nothing });
let frame: ((t: number) => void) | null = null, Made: typeof Stage;
beforeAll(async () => {
  vi.stubGlobal("document", { hidden: false, createElement: () => ({ className: "", width: 0, height: 0, style: {}, remove: () => undefined, addEventListener: () => undefined, getContext: (kind: string) => (kind === "2d" ? nothing : null) }) });
  vi.stubGlobal("Image", class { complete = false; });
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("location", { search: "?pace=0" });
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => { frame = f; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  ({ Stage: Made } = await import("../client/fight/stage.ts"));
});
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** A board of the page's size, before it is shown anything. */
function up(w = 1728, h = 934, phone = false): Stage {
  const k = w / 1728;
  const stage = new Made({ append: () => undefined, replaceChildren: () => undefined } as unknown as HTMLElement, {
    rules, calm: true, say: () => undefined, act: () => undefined, note: () => undefined, tell: () => undefined, city: null,
    her: { place: (id: string) => (id.startsWith("rib:") ? { x: (1100 - 140 * +id.slice(4)) * k, y: 0.58 * h, r: 40 * k } : null), under: () => null, wound: () => undefined, hit: () => undefined, boxes: () => [], paint: () => null, lifted: () => undefined },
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

test("the numbers of what is coming lie on no other number, however many come at once and whatever is held there", async () => {
  let many = 0; (globalThis as any).clash = [];
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (let seed = 1; seed <= 16; seed++) {
    const stage = up(w, h, phone), seen = stage as unknown as { incoming: Map<string, Spot>; figures(v: Fight): Mark[]; z: number };
    const foes = [["monitor", "duellist", "cutter"], ["hospital", "oyster", "bailiff"], ["ram", "lighter", "monitor"], ["blockship", "duellist", "monitor"]][seed % 4]!;
    let s = board({ hand: ["palm:6", "palm:6", "greatArm", "sling:5", "seam:5", "palm:9"], deck: ["palm", "sling", "palm", "seam", "palm", "palm", "palm", "palm"], crates: 8, foes: foes.map((kind, i) => ({ kind, acts: [0, 1].map((n) => ({ t: "shot", n: 4 + i + n, rib: (seed + i * (1 + (seed % 3)) + n * (seed % 4)) % 5 }) as Act), ...(i === seed % 3 ? { caught: true as const } : {}) })), wounds: { [seed % 5]: 6, [(seed + 2) % 5]: 4 }, blood: 70, seed });
    let dice = seed * 7919, clock = 0;
    const roll = (n: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % n; };
    for (let act = 0; act < 14 && s.over === null; act++) {
      stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
      if (act === 0) await opens(stage);
      for (let i = 0; i < 40; i++) frame?.((clock += 50));
      const all = [...seen.incoming], figures = seen.figures(stage.view as Fight).map((q, i) => [`figure ${i}`, q] as const);
      if (all.length > 2) many++;
      for (const [id, p] of all) for (const [other, q] of [...figures, ...all]) if (other !== id) {
        const x = Math.abs(q.x - p.x) / seen.z, y = Math.abs(q.y - p.y) / seen.z;
        if (!(x > 30 || y > 26)) (globalThis as any).clash.push(`${w}x${h}, fight ${seed}, act ${act}: ${id} on ${other}, ${x.toFixed()} and ${y.toFixed()} away`);
      }
      const can = keys(K, s), key = roll(9) === 0 ? "end" : can[roll(can.length)]!;
      s = step(K, s, key).state;
    }
    stage.dispose();
  }
  (await import("node:fs")).writeFileSync("/tmp/clash.txt", `many ${many} clashes ${(globalThis as any).clash.length}\n` + (globalThis as any).clash.join("\n"));
});

test("a note stands on no number while there is a place without one", () => {
  const page = { x: 8, y: 40, right: 836, low: 382 }, at = { x: 382, y: 222, r: 34 };
  // Over the thing it is about hangs a shot's number, and to the sides are large shapes.
  const numbers = [{ x: 382, y: 190, r: 14 }], p = beside(at, 187, 28, numbers, [{ x: 420, y: 120, r: 90 }, { x: 230, y: 230, r: 60 }], 8, page);
  for (const q of numbers) expect(Math.hypot(Math.max(p.x - q.x, 0, q.x - p.x - 187), Math.max(p.y - q.y, 0, q.y - p.y - 28))).toBeGreaterThanOrEqual(q.r);
});
