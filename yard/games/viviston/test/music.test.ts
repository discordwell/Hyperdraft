// The music of a place is there when she arrives.
import { expect, test, vi } from "vitest";
import { SOUND } from "../client/sound/index.ts";
import type { PageEvent } from "../client/engine.ts";
import type { Observation } from "../rules/observe.ts";
import type { RunState } from "../rules/types.ts";
import { begin, must, quick } from "./quick.ts";

const place = (bed: string | readonly string[] | null): string => String(bed).replace(/(\+\d|\.opens)$/, "");
/** The music of a page, without how grown she is; and what is drawn meanwhile. */
const plays = (o: Observation): string => place(SOUND.bed("run", SOUND.at!(o)));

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

/** The first step of them that leads into a boss's fight. */
function toBoss(): { readonly was: Observation; readonly is: Observation } {
  for (const x of steps(12)) if ("at" in x.is.page && x.is.page.at === "fight" && x.is.page.rank === "boss" && plays(x.was) !== plays(x.is)) return x;
  throw new Error("no boss in twelve runs");
}

// The boss's music began as the run stood in its fight, while the page was still the chart: 3.7 s of it on a slow machine, and then a cut (2026-12-23).
test("to a boss she comes in silence from the moment the run is there, and nothing ends its music a second time", async () => {
  const end = vi.fn();
  SOUND.bedHand!({ sink: () => undefined, end, again: () => undefined, play: () => undefined, music: () => true });
  const { was, is } = toBoss();
  const there = { ...is, page: { ...is.page, fight: { rank: "boss", turn: 1, arms: [] } } } as Observation;
  for (const o of [was, there, there]) {
    SOUND.soon!("run", SOUND.at!(o));
    await Promise.resolve();
  }
  expect(end.mock.calls).toEqual([[0]]);
});

