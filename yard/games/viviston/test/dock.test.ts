// A dock in the new look: faults that were met in play, 2026-12-23.

import { join } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { portals, readsStores } from "../../../packages/shell/node/marked.ts";
import { OVER_HER, clear } from "../look/dock-lay.ts";
import { FLANK, onBox } from "../look/flank.ts";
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
it("a container is gripped at every place of it, not only near its middle", () => {
  const { w, h } = FLANK.hold;
  for (const [x, y] of [[0, 0], [0.48, 0], [-0.48, 0], [0.48, 0.48], [-0.48, -0.48]] as const) expect(onBox(x * w, y * h)).toBeLessThan(1);
  expect(onBox(w, 0)).toBeGreaterThan(1);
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
