// The voices on the road: said for a reason, never twice, never over each other.

import { describe, expect, test } from "vitest";
import { book, run } from "../content/index.ts";
import { ALWAYS, LINES } from "../content/voices.ts";
import type { RunEvent, RunState } from "../rules/types.ts";
import type { Fight } from "../fight/index.ts";
import { turn } from "../players/wheel.ts";
import { loose } from "../rules/dice.ts";

type Step = { readonly from: RunState; readonly to: RunState; readonly key: string; readonly events: readonly RunEvent[] };

/** A run with a hand that fights as well as it can see one play ahead, and takes the first thing it is offered elsewhere. */
function drive(seed: number, fights: number): Step[] {
  const steps: Step[] = [];
  const d = loose(seed);
  let plan: string[] = [];
  let s = run.newRun({ seed, difficulty: "regular" });
  while (run.ended(s) === null && (s.story?.fights ?? 0) <= fights) {
    const acts = run.legal(s);
    const inFight = s.place.at === "fight" && s.asks.length === 0;
    if (!inFight) plan = [];
    else if (!plan.length) plan = [...turn((s.place as { fight: unknown }).fight as Fight, "person", d)];
    const key = inFight ? `f:${plan.shift()}` : (acts[(seed + steps.length) % acts.length] as { key: string }).key;
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    steps.push({ from: s, to: r.state, key, events: r.events });
    s = r.state;
  }
  return steps;
}
const voices = (step: Step): Extract<RunEvent, { e: "voice" }>[] => step.events.flatMap((e) => (e.e === "voice" ? [e] : []));

describe("voices", () => {
  const runs = [1, 2, 3, 4].map((seed) => drive(seed, 5));

  test("four lines carry the story in every run, each at its place", () => {
    for (const steps of runs) {
      expect(steps[0]?.from.story?.now.lines).toEqual([{ who: "pell", says: ALWAYS.opening.says }]);
      const all = steps.flatMap(voices);
      const inFight = all.filter((v) => v.says === ALWAYS.failed.says || v.says === ALWAYS.license.says);
      expect(inFight.map((v) => v.who)).toEqual(["gloria", "pell"]);
      const second = steps.filter((x) => x.events.some((e) => e.e === "fightBegun"))[1];
      if (second) expect(voices(second).map((v) => v.says)).toEqual([ALWAYS.traffic.says]);
    }
  });

  test("no line is heard twice in a run, and only one person speaks at a time", () => {
    for (const steps of runs) {
      const all = steps.flatMap(voices).map((v) => v.says);
      expect(new Set(all).size).toBe(all.length);
      for (const step of steps) {
        const n = voices(step).length;
        expect(n).toBeLessThanOrEqual(2);
        // At a roadside stop its own people talk.
        if (step.to.place.at === "event" && step.to.asks.length === 0) expect(n).toBe(0);
      }
    }
  });

  test("Gloria fails you once in a fight, twice against a boss, and the crew leave most of it to you", () => {
    for (const steps of runs) {
      let gloria = 0;
      let crew = 0;
      for (const step of steps) {
        if (step.events.some((e) => e.e === "fightBegun")) [gloria, crew] = [0, 0];
        if (step.from.place.at !== "fight" || step.from.asks.length > 0) continue;
        for (const v of voices(step)) v.who === "gloria" ? gloria++ : crew++;
        expect(gloria).toBeLessThanOrEqual(step.from.place.rank === "boss" ? 2 : 1);
        expect(crew).toBeLessThanOrEqual(3);
      }
    }
  });

  test("what she says is true: her reason fits what just happened", () => {
    const line = (when: string, act: number): string => LINES.find((l) => l.who === "gloria" && l.when === when && l.act === act)?.says ?? "";
    let checked = 0;
    for (const step of runs.flat()) for (const v of voices(step)) {
      const evs = step.events.flatMap((e) => (e.e === "fight" ? [e.event as { t: string; by?: string; to?: string; side?: string; dmg?: number; done?: boolean }] : []));
      const { act } = step.from;
      if (v.says === line("crash", act)) { checked++; expect(evs.some((e) => e.t === "ram")).toBe(true); }
      if (v.says === line("behind", act)) { checked++; expect(evs.some((e) => e.t === "hurt" && e.side === "stern" && (e.dmg ?? 0) > 0)).toBe(true); }
      if (v.says === line("testDone", act)) { checked++; expect(evs.some((e) => e.t === "test" && e.done === true)).toBe(true); }
      if (v.says === line("others", act)) { checked++; expect(evs.some((e) => (e.t === "hit" || e.t === "crash") && e.by !== "me" && e.to !== "me")).toBe(true); }
    }
    expect(checked).toBeGreaterThan(3);
  });

  test("the worst moment is a hit the run took, and it only ever gets worse", () => {
    for (const steps of runs) {
      let was = 0;
      for (const { to } of steps) {
        const score = to.story?.worst?.score ?? 0;
        expect(score).toBeGreaterThanOrEqual(was);
        was = score;
      }
      const lost = steps.at(-1)?.to.tally.hullLost ?? 0;
      if (lost > 0) expect(was).toBeGreaterThan(0);
    }
  });

  test("the voices never change what the run does", () => {
    const [steps] = runs;
    const strip = (s: RunState): RunState => ({ ...s, story: null });
    for (const { from, to, key } of steps ?? []) {
      const silent = run.step(strip(from), key);
      if (!silent.ok) throw new Error(silent.why);
      expect(silent.state).toEqual(strip(to));
    }
    expect(book.numbers.acts).toBe(3);
  });
});
