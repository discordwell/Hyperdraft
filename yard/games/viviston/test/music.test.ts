// The music of a place is there when she arrives.
import { expect, test, vi } from "vitest";
import { peopleOf } from "../client/peoples.ts";
import { heard } from "../client/sound/heard.ts";
import { SOUND } from "../client/sound/index.ts";
import { NEAR } from "../client/sound/sounds.ts";
import type { PageEvent } from "../client/engine.ts";
import type { Observation } from "../rules/observe.ts";
import type { RunState } from "../rules/types.ts";
import { begin, must, quick } from "./quick.ts";

const place = (bed: string | readonly string[] | null): string => String(bed).replace(/(\+\d|\.opens)$/, "");
/** The music of a page, without how grown she is; and what is drawn meanwhile. */
const plays = (o: Observation): string => place(SOUND.bed("run", SOUND.at!(o)));
const drawn = (o: Observation): string[] => SOUND.soon!("run", SOUND.at!(o)).map(place);

/** Every step of some runs, with whatever is pressed; in two of three every fight is won unhurt. */
function* steps(runs: number): Generator<{ key: string; was: Observation; is: Observation; events: readonly PageEvent[] }> {
  let dice = 7;
  for (let seed = 1; seed <= runs; seed++)
    for (let s: RunState = begin(seed), i = 0; i < 400; i++) {
      const all = quick.legal(s).map((a) => a.key), keys = all.includes("f:hold") && seed % 3 !== 0 ? ["f:hold"] : all;
      if (keys.length === 0) break;
      dice = (dice * 48271) % 2147483647;
      const key = keys[dice % keys.length]!, { state, events } = must(s, key);
      yield { key, was: quick.observe(s), is: quick.observe(state), events: events as readonly PageEvent[] };
      s = state;
    }
}

test("whatever page comes next, its music has been drawn on the page before it, and never more than five are", () => {
  const met = new Set<string>(), late = new Set<string>();
  for (const { key, was, is } of steps(30)) {
    met.add(plays(is));
    expect(drawn(was).length).toBeLessThanOrEqual(5);
    if (plays(is) !== plays(was) && !drawn(was).includes(plays(is))) late.add(`${plays(was)} to ${plays(is)} by ${key.split(":")[0]}, drawn: ${drawn(was).join(" ")}`);
  }
  expect([...late]).toEqual([]);
  expect([...met].sort()).toEqual(["boss.1", "boss.2", "boss.3", "chart.1", "chart.2", "chart.3", "fight.1", "fight.2", "fight.3", "hard", "lost", "port", "quiet", "won"]);
});

test("where she sails to is heard as she sets out, but a boss is waited for", () => {
  const now = vi.spyOn(performance, "now");
  let at = 0;
  now.mockImplementation(() => at);
  const ways = { far: 0, boss: 0 };
  for (const { was, is, events } of steps(12)) {
    const sailed = events.find((e) => e.e === "sailed");
    if (sailed === undefined) continue;
    const before = plays(was), boss = "at" in is.page && is.page.at === "fight" && is.page.rank === "boss";
    heard(sailed, was, is);
    expect(plays(was)).toBe(boss ? before : plays(is));
    ways[boss ? "boss" : "far"]++;
    // Taken back, and looked at for a while, it is the chart's again.
    at += 20000;
    expect(plays(was)).toBe(before);
  }
  now.mockRestore();
  expect(Math.min(ways.far, ways.boss)).toBeGreaterThan(0);
});

test("whoever may be met next has been drawn on the page before: the Court, the Bitaxi, the last ship; and a first fight waits for none of them", async () => {
  const late = new Set<string>(), first = new Set<number>();
  for (const { was, is, events } of steps(30)) {
    const near = (SOUND.at!(was) as { readonly near?: number }).near ?? 0;
    if (was.act === 1 && was.chart.stops.every((x) => !x.been || x.kind === "gate")) first.add(near);
    if (!events.some((e) => e.e === "fightBegun") || !("at" in is.page) || is.page.at !== "fight") continue;
    const foes = is.chart.stops.find((x) => x.here)!.foes.map((f) => peopleOf(f.id));
    for (const people of ["court", "bitaxi"] as const) if (foes.includes(people) && near < NEAR[people]) late.add(`${people} from ${plays(was)}, at a ${was.chart.stops.find((x) => x.here)?.kind}`);
    if (is.act === 3 && is.page.rank === "boss" && near < NEAR.absolute) late.add("the last ship");
  }
  expect([...late]).toEqual([]);
  expect(Math.max(...first)).toBeLessThan(NEAR.court);
});

// The boss's music began as the run stood in its fight, while the page was still the chart: 3.7 s of it on a slow machine, and then a cut (2026-12-23).
test("to a boss she comes in silence from the moment the run is there, and nothing ends its music a second time", async () => {
  const end = vi.fn();
  SOUND.bedHand!({ sink: () => undefined, end, again: () => undefined, play: () => undefined });
  const { was, is } = [...steps(12)].find((x) => "at" in x.is.page && x.is.page.at === "fight" && x.is.page.rank === "boss" && plays(x.was) !== plays(x.is))!;
  const there = { ...is, page: { ...is.page, fight: { rank: "boss", turn: 1, arms: [] } } } as Observation;
  for (const o of [was, there, there]) {
    SOUND.soon!("run", SOUND.at!(o));
    await Promise.resolve();
  }
  expect(end.mock.calls).toEqual([[0]]);
});

test("the chart a run begins on has the first part of its music, which is there sooner, and the whole of it once she has been anywhere else", async () => {
  const { was, is } = [...steps(1)].find((x) => plays(x.was) === "chart.1" && plays(x.is) !== "chart.1")!;
  const anew = async () => {
    vi.resetModules();
    const { SOUND } = await import("../client/sound/index.ts");
    return (page: "title" | "run", o: typeof was) => String(SOUND.bed(page, SOUND.at!(o)));
  };
  const first = await anew();
  expect([first("run", was), first("title", was), first("run", was), first("run", is), first("run", was)]).toEqual(["chart.1.opens", "title", "chart.1.opens", plays(is), "chart.1"]);
  const loadedElsewhere = await anew();
  expect([loadedElsewhere("run", is), loadedElsewhere("run", was)]).toEqual([plays(is), "chart.1"]);
});
