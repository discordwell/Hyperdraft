// No page is shown half made: what it cannot be seen without is asked for before it, and it stays away until that is here; five seconds after the press it comes all the same, and then a small copy stands for each that is wanting (asked for so, 2026-12-24).
// Regression (2026-12-24): on a slow line a fight was an empty sky for ten seconds, then half of her, and its ships came last.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts needs

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PARTS } from "../../content/cards.ts";
import { KINDS } from "../../content/foes.ts";
import { nameOf, NAMES, url } from "../../look/art.ts";
import { newBody } from "../../look/dress.ts";
import { handNames } from "../../look/plain-hands.ts";
import { isPainted, wholeOf } from "../../look/ships.ts";
import type { Observation } from "../../rules/observe.ts";
import { engine } from "../engine.ts";
import { copy } from "../small.ts";

/** What has come of the pictures, and who waits for one; every small copy is there. */
const line = vi.hoisted(() => ({ here: new Set<string>(), wait: new Map<string, (() => void)[]>(), asked: [] as string[] }));
vi.mock("../../look/fetched.ts", () => ({
  isHere: (src: string) => (line.here.has(src) ? { src } : null), keepsClear: () => undefined, onHere: () => undefined,
  fetched: (src: string) => { line.asked.push(src); return line.here.has(src) ? Promise.resolve({ src }) : new Promise<void>((done) => line.wait.set(src, [...(line.wait.get(src) ?? []), done])); },
}));
vi.mock("../../../../packages/shell/src/art/small.ts", () => ({ hasSmall: () => true, smallComes: () => Promise.resolve({}), smallOf: () => ({}), sizeOf: () => ({ w: 4, h: 4 }) }));
vi.mock("../fights.tsx", () => ({}));
/** She herself, in either dress. */
const HERS = newBody ? ["ship-her", "ship-holds"] : ["bays-sperm", "bays-sperm-doors", "jib-1"];
/** A few KB each. */
const LITTLE = /^seat-/;
const comes = (src: string): void => { line.here.add(src); for (const done of line.wait.get(src) ?? []) done(); };

const { needsOf, needs } = await import("../needs.ts"), { needsFirst } = await import("../../look/needs.ts"), { needsAt } = await import("../../look/needs-behind.ts"), { seen } = await import("../../look/softly.ts");
const begun = (seed: number): Observation => engine.observe(engine.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular", variant: null } as never, engine.profiles.fresh));
/** The same run in a fight with these, and with these hands. */
const fights = (kinds: readonly string[], arms: readonly string[] = begun(1).deck.slice(0, 5).map((c) => c.id)): Observation => ({ ...begun(1), page: { at: "fight", fight: { foes: kinds.map((kind) => ({ kind })), arms: arms.map((card) => ({ card })) } } }) as unknown as Observation;
const names = (all: readonly unknown[]): readonly string[] => all.flatMap((n) => (typeof n === "string" ? [nameOf(n) ?? n] : []));
const pictures = (page: string, obs: Observation): readonly string[] => needsOf(page, obs).filter((n) => typeof n === "string");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] }); line.here.clear(); line.wait.clear(); line.asked.length = 0;
  vi.stubGlobal("document", { documentElement: { dataset: {} }, body: { dataset: {} }, querySelector: () => null, createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage: () => undefined, clearRect: () => undefined }) }) });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("the list of a page", () => {
  it("has for a fight every ship in it, all her hands, her containers and her doors", () => {
    for (const kind of new Set(begun(3).chart.stops.flatMap((s) => s.foes.map((f) => f.id)))) if (isPainted(kind)) {
      const all = names(needsAt(fights([kind])));
      for (const name of [...wholeOf(kind), ...handNames(), "box-0", ...HERS]) /* in ink another picture may stand for it */ expect(all, `${name} for ${kind}`).toContain(nameOf(url(name)));
      expect(names(needsFirst(fights([kind]))).toSorted()).toEqual(all.toSorted());
    }
  });
  it("is on the sheets of small copies, but for what comes with her by itself: every ship, every hand, what her bays become, and who is aboard", () => {
    const wanting = new Set([...names(needsFirst(fights(Object.keys(KINDS), Object.keys(PARTS)))), ...NAMES.filter((name) => /^(machine|face)-/.test(name))].filter((name) => copy(name) === null && !LITTLE.test(name)));
    for (let seed = 1; seed <= 60; seed++) {
      const obs = begun(seed), kinds = [...new Set(obs.chart.stops.flatMap((s) => s.foes.map((f) => f.id)))];
      for (const name of [...names(needsFirst(obs)), ...names(needsFirst(fights(kinds)))]) if (copy(name) === null && !LITTLE.test(name)) wanting.add(name);
    }
    expect([...wanting]).toEqual([]);
  });
  // Regression (2026-12-24): one first chart in three waited for a whole sheet of the last act besides, for the ship that lies far off before the city.
  it("is for every first chart on the first sheet, which is all it has to wait for", () => {
    const elsewhere = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) for (const name of names(needsFirst(begun(seed)))) if (!LITTLE.test(name) && copy(name)?.[0] !== 0) elsewhere.add(name);
    expect([...elsewhere]).toEqual([]);
  });
});

describe("a page whose pictures are on their way", () => {
  /** Lets so many ms go by. */
  const goes = (ms: number): Promise<unknown> => vi.advanceTimersByTimeAsync(ms);
  it("stays away until the last of them is here", async () => {
    await goes(60_000); const obs = begun(5), all = pictures("run", obs); let up = false;
    void needs("run", obs)!.then(() => { up = true; });
    for (const src of all.slice(1)) comes(src);
    await goes(1000); expect(up).toBe(false);
    comes(all[0]!); await goes(1); expect(up).toBe(true);
    expect(needs("run", obs), "and is not held up again").toBeNull();
  });
  it("comes after five seconds with a small copy for each that is wanting, and none is left out", async () => {
    await goes(120_000); const obs = begun(6), all = pictures("run", obs), late = all.filter((_, i) => i % 3 === 0); let up = false;
    void needs("run", obs)!.then(() => { up = true; });
    for (const src of all) if (!late.includes(src)) comes(src);
    await goes(4900); expect(up).toBe(false); expect(late.map(seen)).toEqual(late.map(() => null));
    await goes(200); expect(up).toBe(true); expect(all.filter((src) => seen(src) === null)).toEqual([]);
  });
  // Regression (2026-12-26): on a slow line she stood still for five seconds before the first fight of a run.
  it("comes from the chart as soon as a small copy of each is there", async () => {
    const { theArms, theShips } = await import("../../look/late.ts"); await Promise.all([(await import("../behind.ts")).fightsCome(), theArms(), theShips()]); await goes(180_000); (document as unknown as { querySelector: (of: string) => object | null }).querySelector = (of) => (of.includes("chart") ? {} : null); const obs = fights(["raider", "lurker"]); let up = false;
    void needs("fight", obs)!.then(() => { up = true; });
    await goes(1000); expect(up).toBe(true);
  });
});
