// The board on a canvas that draws nothing: what it takes in and lets go of, whatever the window did meanwhile.

import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Ev, Fight } from "../client/fight/seam.ts";
import type { Shown, Stage } from "../client/fight/stage.ts";
import { keys, step } from "../fight/engine.ts";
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

test("a turn of which no picture was drawn leaves the board at its end, and it goes on", () => {
  const stage = new Made({ append: () => undefined, replaceChildren: () => undefined } as unknown as HTMLElement, {
    rules, calm: true, say: () => undefined, act: () => undefined, note: () => undefined, tell: () => undefined, city: null,
    her: { place: () => null, wound: () => undefined, hit: () => undefined, boxes: () => [], paint: () => null, lifted: () => undefined },
  } as unknown as ConstructorParameters<typeof Stage>[1]);
  stage.size(1728, 934, 54, false);
  const before = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 } }), done = step(K, before, "end"), at = (s: typeof before): Fight => s as unknown as Fight;
  const page = (s: typeof before, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s)), ...more });
  const played = { n: 1, key: "end", events: done.events as readonly Ev[] };
  stage.show(page(before, {}));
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

test("a ship that fires twice, nobody knows where, has two marks at two places", () => {
  const stage = new Made({ append: () => undefined, replaceChildren: () => undefined } as unknown as HTMLElement, {
    rules, calm: true, say: () => undefined, act: () => undefined, note: () => undefined, tell: () => undefined, city: null,
    her: { place: () => null, wound: () => undefined, hit: () => undefined, boxes: () => [], paint: () => null, lifted: () => undefined },
  } as unknown as ConstructorParameters<typeof Stage>[1]);
  stage.size(1728, 934, 54, false);
  const s = step(K, board({ hand: ["palm"], foes: ["seenAndNotHeard"] }), "end").state, foe = s.foes[0]!;
  expect(foe.acts.filter((a) => a.t === "shot" && a.rib === null)).toHaveLength(2);
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s)) });
  frame?.(16);
  const marks = foe.acts.flatMap((a, i) => (a.t === "shot" ? [stage.spot({ key: "", verb: "grab", who: "a0", to: `x${foe.id}.${i}` } as never)] : []));
  expect(marks.every((m) => m !== null)).toBe(true);
  expect(Math.abs(marks[0]!.x - marks[1]!.x)).toBeGreaterThan(40);
});
