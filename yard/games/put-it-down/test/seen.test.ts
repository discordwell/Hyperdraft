// A fight as its page plays it.

import { expect, test } from "vitest";
import type { Cue } from "../../../packages/shell/src/game.ts";
import { played, told } from "../../../packages/shell/src/lesson/lead.ts";
import { layoutReplay } from "../../../packages/shell/src/stage/timeline.ts";
import { type PageEvent, engine } from "../client/engine.ts";
import { lesson } from "../client/lesson.ts";
import { cueOf } from "../client/sound.ts";
import type { Fight } from "../fight/beam.ts";

const step = (s: ReturnType<typeof lesson.run>, key: string) => { const r = engine.step(s, `f:${key}` as never); if (!r.ok) throw new Error(r.reason); return r; };

// The page as it stands afterwards was laid over the last moment as that began: the last slide of a step, and the piano coming down, were never seen (12-23).
test("the last moment of a step has its whole time before the page after it", () => {
  for (const [n, breaks, key] of [[0, false, "lift:0=3"], [3, true, "end"]] as const) {
    const state = lesson.run(lesson.steps()[n]!.state), fight = (state.place as unknown as { fight: Fight }).fight;
    if (breaks) Object.assign(fight, { reach: [2, 0] }), fight.who[0]!.weight = 9;
    const before = engine.observe(state), r = step(state, key), obs = engine.observe(r.state);
    const { cues, total } = layoutReplay(engine.present(state), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues: { panels: () => [], beats: (c: Cue<PageEvent>) => (c.t === "event" ? cueOf(c.event, before, "light") : []) }, obs, before, timing: { level: "light", reach: () => 0 } } as never, "normal");
    const events = cues.flatMap((c) => (c.cue.t === "event" ? [{ e: c.cue.event as PageEvent, at: c.at }] : [])), last = events.findLast(({ e }) => e.e === "moment")!, ends = last.at + (last.e.e === "moment" ? last.e.shown.ms : NaN);
    expect(events.slice(events.indexOf(last) + 1).map(({ at }) => at >= ends)).toEqual(expect.arrayContaining([true]));
    expect(events.slice(events.indexOf(last) + 1).some(({ at }) => at < ends)).toBe(false);
    expect(total).toBeGreaterThanOrEqual(ends);
  }
});

// Sending the last one home in a step ended its fight, the page went on to the reward, and the lesson waited for ever (12-23).
test("every step of the lesson goes on once it is played, its fight won or lost or neither", () => {
  const right = [["lift:0=5"], ["lift:1=3"], ["play:c1@w1", "lift:0=2"], ["lift:0=3", "play:c1", "end"]];
  lesson.steps().forEach((s, i) => {
    const now = lesson.at(engine.observe(right[i]!.reduce((state, key) => step(state, key).state, lesson.run(s.state)))) as Fight;
    expect([played(s, now), told(s, now).good], s.over).toEqual([true, true]);
  });
});
