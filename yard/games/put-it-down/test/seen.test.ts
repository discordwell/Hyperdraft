// A fight as it is seen and heard: every moment of it has its time, and what is heard falls when it is seen to.

import { expect, test } from "vitest";
import type { Cue } from "../../../packages/shell/src/game.ts";
import { played, told } from "../../../packages/shell/src/lesson/lead.ts";
import { layoutReplay } from "../../../packages/shell/src/stage/timeline.ts";
import type { PageEvent } from "../client/engine.ts";
import { engine } from "../client/engine.ts";
import { lesson } from "../client/lesson.ts";
import { audio, cueOf, noteOf } from "../client/sound.ts";
import { type Fight, type Shown, add } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { when } from "../fight/times.ts";

type Way = "light" | "off";
/** A lesson's landing, a press on it, and the moments of it on the page's clock. */
function seen(step: number, change: (f: Fight) => void, key: string, level: Way = "light") {
  const state = lesson.run(lesson.steps()[step]!.state);
  change((state.place as unknown as { fight: Fight }).fight);
  const before = engine.observe(state), r = engine.step(state, `f:${key}` as never);
  if (!r.ok) throw new Error(r.reason);
  const after = engine.observe(r.state);
  const { cues, total } = layoutReplay(engine.present(state), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues: { panels: () => [], beats: (c: Cue<PageEvent>, at: { readonly level?: Way }) => (c.t === "event" ? cueOf(c.event, before, at.level) : []) }, obs: after, before, timing: { level, reach: () => 0 } } as never, "normal");
  return { total, cues: cues.flatMap((c) => (c.cue.t === "event" ? [{ e: c.cue.event as PageEvent, at: c.at, heard: c.beats.flatMap((b) => (b.beat === "sound" ? [b] : [])) }] : [])) };
}
const heavy = (f: Fight): void => void ((f.who[0]!.weight = 9), (f.h = [2, 5]));

// The page as it stands afterwards was laid over the last moment as that began, so the last slide of a step, and the piano coming down, were never seen (12-23).
test("the last moment of a step has its whole time before the page after it", () => {
  for (const [step, change, key] of [[0, () => {}, "lift:0=2"], [3, heavy, "end"]] as const) {
    const { cues, total } = seen(step, change, key);
    const last = cues.findLast((c) => c.e.e === "moment")!, shown = (last.e as unknown as { shown: Shown }).shown;
    const next = cues.slice(cues.indexOf(last) + 1);
    expect(shown.ms).toBeGreaterThan(300);
    expect(next.length).toBeGreaterThan(0);
    for (const c of next) expect(c.at).toBeGreaterThanOrEqual(last.at + shown.ms);
    expect(total).toBeGreaterThanOrEqual(last.at + shown.ms);
  }
});

test("a blow is heard as it lands, and nothing is heard that the table has not", () => {
  const { cues } = seen(1, (f) => void (add(f, "crate", 1).place = 7), "lift:0=4");
  const slides = cues.flatMap((c) => (c.e.e === "moment" && c.e.shown.ev?.t === "slide" ? [{ ...c, ev: c.e.shown.ev }] : []));
  expect(slides.length).toBeGreaterThan(1);
  for (const { ev, heard } of slides) expect(heard.find((s) => s.sound === (ev.off === undefined ? "hit" : "fall"))?.after).toBe(when(ev).land);
  // Each in a row is quicker than one as far would be alone.
  for (const { ev } of slides.slice(1)) expect(when(ev).at).toBeLessThan(when({ ...ev, chain: 0 }).at);
  for (const c of cues) for (const s of c.heard) expect(audio.sounds[s.sound], s.sound).toBeDefined();
});

test("with no motion a moment is heard at once", () => {
  for (const c of seen(3, heavy, "end", "off").cues) for (const s of c.heard) expect(s.after).toBeUndefined();
});

test("every card has a key of its own, his low and hers high, sour until it is tuned", () => {
  const at = (id: string): number => { const { sound, rate } = noteOf(id, 1); return [98, 164.81, 261.63, 440, 783.99, 1567.98][Number(sound.slice(5))]! * rate; };
  const ids = Object.keys(CARDS).filter((id) => CARDS[id]!.build !== "curse"), by = (who: string): number[] => ids.filter((id) => CARDS[id]!.by === who).map(at);
  expect(new Set(ids.map((id) => Math.round(at(id)))).size).toBe(ids.length);
  expect(Math.max(...by("his"))).toBeLessThan(Math.min(...by("both")));
  expect(Math.max(...by("both"))).toBeLessThan(Math.min(...by("hers")));
  expect([noteOf("heave", 0).sound, noteOf("heave", 1).sound, noteOf("stuck", 0).sound]).toEqual(["note.0.sour", "note.0", "stuck"]);
});

test("a key that has them do something sounds its own note, and not the pedal of a turn's end", () => {
  const { cues } = seen(0, (f) => { Object.assign(f, { cards: [{ uid: "c1", id: "geton", level: 0 }], hand: ["c1"] }); add(f, "aunt", 1); }, "play:c1");
  const heard = cues.find((c) => c.e.e === "moment")!.heard.map((s) => s.sound);
  expect(heard).toContain(noteOf("geton", 0).sound);
  expect(heard).not.toContain("pedal");
});

// Sending the last one home in a step ended its fight, the page went on to the reward, and the lesson waited for ever (12-23).
test("every step of the lesson goes on once it is played, its fight won or lost or neither", () => {
  const right = ["lift:1=2", "lift:1=1", "lift:0=6", "play:c1", "end", "end"];
  lesson.steps().forEach((step, i) => {
    let state = lesson.run(step.state);
    for (const key of [right[i]!, ...(right[i] === "end" ? [] : step.then.map(() => "end"))]) {
      const r = engine.step(state, `f:${key}` as never);
      if (!r.ok) throw new Error(`${step.over}: ${r.reason}`);
      state = r.state;
    }
    const now = lesson.at(engine.observe(state)) as Fight | null;
    expect(now, step.over).not.toBeNull();
    expect(played(step, now!), step.over).toBe(true);
    expect(told(step, now!).good, step.over).toBe(true);
  });
});
