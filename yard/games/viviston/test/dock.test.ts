// A dock in the new look: faults that were met in play, 2026-12-23.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { portals, readsStores } from "../../../packages/shell/node/marked.ts";
import { faceOf } from "../client/face.ts";
import { highIn } from "../client/fit.ts";
import { CARDS } from "../content/cards.ts";
import { OVER_HER, clear, needOf, reachOf, standing } from "../look/dock-lay.ts";
import { FLANK, onBox } from "../look/flank.ts";
import { NAMED, listed } from "../look/list-lay.ts";
import { partIn, partOf } from "../look/parts.ts";
import type { Observation } from "../rules/observe.ts";
import { begin, quick, wander } from "./quick.ts";

it.each([["1296x700", 1440, 778], ["1280x720", 1422, 800], ["1728x934", 1665, 900]] as const)("in a window of %s the longest words of a dock end above her arms, and all of her is on the page", (_, w, h) => {
  for (const words of [20, 60, 110, 167, 190]) {
    const { high, stand } = clear({ form: "desk", size: { w, h } } as never, words);
    // The bar, the row's own room, the hand, the station with a name, and the words.
    expect(54 + 6 + high + 58 + words).toBeLessThanOrEqual(stand.y - OVER_HER * stand.w);
    expect(stand.y + 0.234 * stand.w).toBeLessThanOrEqual(h);
    expect(high).toBeGreaterThanOrEqual(150);
    expect(stand.w).toBeGreaterThanOrEqual(w * 0.5);
  }
});
/** Everything that is painted in a hand, as a dock 1 high holds it out. */
const held = Object.keys(CARDS).flatMap((id) => { const { reach, outline } = reachOf(id); return reach === undefined || outline === undefined ? [] : [{ id, reach, outline }]; });
it("what it costs stands beside every hand and its thing, not before it and not under it: at five of them it hid the thing, or looked like a part of it", () => {
  expect(held.length).toBeGreaterThan(50);
  for (const { id, reach, outline: { of, size } } of held) for (const high of [150, 230]) for (const n of [1, 2, 3, 4]) for (const side of ["left", "right"] as const) for (const less of [1, 0.7]) {
    const { left, right, cost } = needOf({ reach, outline: of, size: size(high), high, n }, side)(less), s = size(high) * less, [from, to] = side === "right" ? [cost!, right] : [-cost! - 58, left];
    // Up to a little over the uppermost container, at every height, all that is painted ends before the first of them begins.
    of[side].forEach((far, i) => { if (i * of.step * s < n * 25 + 20) expect(far * s, `${id}, ${n} at the ${side}`).toBeLessThan(from - 5); });
    expect(from).toBeGreaterThanOrEqual(0.2 * high); expect(to).toBeGreaterThanOrEqual(from + 58);
  }
});
it.each([["1728x934", 1665, 14, 40, 230, null], ["1440x900", 1440, 14, 40, 188, null], ["a phone", 844, 10, 12, 90, { hand: 64, most: 78, words: 236 }]] as const)("in a window of %s neither a part that is held out nor what it costs lies on the next one, or goes over the edge of the page", (_, w, gap, side, high, beside) => {
  const ways = ({ reach, outline: { of, size } }: (typeof held)[number]) => (beside === null ? (["right", "left"] as const).map((by) => needOf({ reach, outline: of, size: size(high), high, n: 2 }, by)) : [(less: number) => ({ left: reach.left * high * less, right: reach.right * high * less, cost: null })]);
  const plain = held.find(({ id }) => id === "fatLip")!;
  for (const a of held) for (const b of held) {
    const three = beside === null ? [a, b, a, plain, b] : [a, b, a], at = standing([...three.map((x) => ({ ways: ways(x) })), { room: beside === null ? 290 : 90 }], { first: false, last: false }, { w, gap, side, beside });
    const goes = (i: number): readonly [number, number] => { const { left, wrist, less, cost } = at[i]!, mid = left + wrist, { reach } = three[i]!; return [Math.min(mid - reach.left * high * less, cost === null ? mid : left + cost), Math.max(mid + reach.right * high * less, cost === null ? mid : left + cost + 58)]; };
    expect(goes(0)[0]).toBeGreaterThan(0);
    for (const i of three.keys()) if (i + 1 < three.length) expect(goes(i + 1)[0] - goes(i)[1], `${a.id}, ${b.id}`).toBeGreaterThan(beside === null ? 11.9 : 3.9);
    for (const { less } of at) expect(less).toBeGreaterThanOrEqual(0.4);
    expect(at.at(-1)!.left + at.at(-1)!.wide).toBeLessThanOrEqual(w - side + 0.01);
  }
});
it("every part whose hand is painted is shown in it: 22 hands lay there and had no row in the table, and a dock went on with the old ones", () => {
  const painted = Object.keys(CARDS).filter((id) => { const name = partOf(id); return name !== null && existsSync(join(import.meta.dirname, "../look/art", `${name.startsWith("arm-") ? name : `part-${name}`}.webp`)); });
  expect(painted.length).toBeGreaterThan(50);
  expect(painted.filter((id) => partIn(id) === null)).toEqual([]);
});
it("no class is laid out by two style sheets of the look: with the list there every hand of a dock lay on one place", () => {
  const sheets = import.meta.glob<Record<string, unknown>>("../look/*-css.ts", { eager: true }), of = new Map<string, Set<string>>();
  for (const [file, has] of Object.entries(sheets)) for (const css of Object.values(has).filter((x) => typeof x === "string")) {
    for (const [, all] of css.replace(/\/\*[^]*?\*\//g, "").matchAll(/([^{}]+)\{/g)) for (const one of all!.split(",").map((x) => x.trim())) if (/^\.lk-[a-z-]+$/.test(one)) of.set(one, (of.get(one) ?? new Set()).add(file));
  }
  expect(of.size).toBeGreaterThan(20);
  expect([...of].filter(([, files]) => files.size > 1).map(([one, files]) => `${one}: ${[...files].join(", ")}`)).toEqual([]);
});
it("a container is gripped at every place of it, not only near its middle", () => {
  const { w, h } = FLANK.hold;
  for (const [x, y] of [[0, 0], [0.48, 0], [-0.48, 0], [0.48, 0.48], [-0.48, -0.48]] as const) expect(onBox(x * w, y * h)).toBeLessThan(1);
  expect(onBox(w, 0)).toBeGreaterThan(1);
});

describe("a list of her parts, where one is chosen or only looked at", () => {
  const ids = Object.keys(CARDS);
  it.each([["1728x934", "desk", 1665, 900, 1.0377, 16], ["1440x900", "desk", 1440, 900, 1, 15], ["1280x692", "desk", 1440, 779, 0.889, 14], ["a phone", "phone", 844, 390, 1, 12]] as const)("in a window of %s all of it is read, in letters large enough, and from one to the next there is no gap", (_, form, w, h, scale, least) => {
    for (const n of [5, 8, 12, 17, 24]) for (const from of [0, 20, 45]) {
      const says = ids.slice(from, from + n).map((id) => ({ ...faceOf({ id, way: "own" }), broad: 0.8 })), at = listed({ form, size: { w, h } }, [{ cells: says }], form === "phone" ? 40 : 54), pad = form === "phone" ? 5 : 8;
      expect(at.letters * scale).toBeGreaterThanOrEqual(least);
      expect(at.cells).toHaveLength(says.length);
      at.cells.forEach((c, i) => {
        expect(highIn(says[i]!, c.w - 2 * pad, at.letters, NAMED[form])).toBeLessThanOrEqual(c.words);
        expect(c.words + c.hand).toBeLessThanOrEqual(c.h);
        const next = at.cells[i + 1]; if (next === undefined) return;
        // The next one begins where this one ends, or the next row where this row does.
        if (next.y === c.y) expect(next.x).toBeCloseTo(c.x + c.w, 3); else expect(next.y).toBeCloseTo(c.y + c.h, 3);
      });
      // What is pointed at stands under the list and beside her, over nobody.
      expect(at.place.x + at.place.w <= at.stand.x - 0.46 * at.stand.w || at.place.y + at.place.h <= at.stand.y - 0.026 * at.stand.w).toBe(true);
      expect(at.view.y + at.view.h <= at.place.y || at.view.x + at.view.w <= at.place.x).toBe(true);
    }
  });
});

const count = (html: string, what: string): number => html.split(what).length - 1;
/** The first page of a run that is wanted. */
function met(wants: (obs: Observation) => boolean): Observation {
  let obs: Observation | null = null;
  for (let seed = 1; seed < 60 && obs === null; seed++) wander(seed, (s) => { const o = quick.observe(s); if (!wants(o)) return undefined; obs = o; return "stop"; }, begin(seed));
  if (obs === null) throw new Error("no such page"); return obs;
}
describe("a hand and what is said of it come together", () => {
  let look: typeof import("./drawn.tsx");
  beforeAll(async () => { readsStores(); ({ other: look } = await loadClientWith<typeof look>(readManifest("viviston"), join(import.meta.dirname, "drawn.tsx"), undefined, [portals()])); }, 120_000);

  /** A page wants a window while it is drawn, and nothing of it is looked at here. */
  const paper = (): object => new Proxy({ style: {}, dataset: {}, children: [], isConnected: true }, { get: (own, k) => (k in own ? own[k as keyof typeof own] : () => null) });
  beforeEach(() => { vi.stubGlobal("innerWidth", 1728); vi.stubGlobal("innerHeight", 934); vi.stubGlobal("location", { search: "" }); vi.stubGlobal("matchMedia", () => ({ matches: false })); vi.stubGlobal("document", { createElement: paper, getElementById: () => null, body: paper(), head: paper(), documentElement: paper() }); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  // 2026-12-23: three seconds after the first dock of a run two collars stood empty over "4 Overdrive" and "3 Lure Magnet".
  it("at a dock a hand whose picture is not there yet has no number, no name and no price over its collar", () => {
    const obs = met((o) => "at" in o.page && o.page.at === "port"), page = obs.page as Extract<Observation["page"], { at: "port" }>, html = look.dock(obs);
    expect(count(html, "lk-yet")).toBe(page.deals.filter((d) => !d.done).length + 1);
    for (const said of ["hf-grip-of", "lk-name", "lk-says", "lk-cost"]) expect(count(html, said), said).toBe(0);
  });
  it("a new hand has them once its picture is there, and one that never comes keeps nobody waiting", async () => {
    vi.useFakeTimers(); vi.stubGlobal("Image", class { src = ""; decode = async (): Promise<void> => { if (this.src.includes("hand-empty")) throw new Error("the line is dead"); }; });
    const obs = met((o) => "ask" in o.page && o.page.ask === "parts"), { cards } = obs.page as Extract<Observation["page"], { ask: "parts" }>;
    expect([count(look.grow(obs), "hf-grip-of"), count(look.grow(obs), "hf-hold-told")]).toEqual([0, 0]);
    const all = look.sent(cards); await vi.advanceTimersByTimeAsync(20_000); await all;
    expect([count(look.grow(obs), "class=\"hf-grip-of"), count(look.grow(obs), "hf-hold-told")]).toEqual([cards.length, cards.length + 1]);
  });
});
