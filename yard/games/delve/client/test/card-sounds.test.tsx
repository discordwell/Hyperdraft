// What a card of hers is heard as, where it has a sound of its own (blow-sounds.ts; 2026-12-24, as asked: "each card is
// heard for what it is and could be named with closed eyes ... two pats on stone and a wall that goes over, grease rubbed
// in, two picks one right after the other"), each on the moment it is seen, and on the ladder asked for with it.

import { expect, it } from "vitest";
import type { Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { soundsOf } from "../../../../packages/shell/src/audio/pick.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { moments } from "../../../../tools/audio/session.ts";
import { BEDS } from "../../audio/beds.ts";
import type { DelveSound } from "../../audio/cues.ts";
import { game } from "../../content/index.ts";
import { foesReady } from "../../mechanics/course/foes/index.ts";
import { edit } from "../../test/helpers/course-fixture.ts";
import type { FoeFight, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { audioOf } from "../audio.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { JOB_DONE } from "../foe-looks.ts";
import { planOf } from "../plan.ts";
import type { DelveEvent, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { PATS } from "../skin/motions.ts";
import { LEANS } from "../skin/pieces.ts";

const AUDIO = audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }])));
const SETTINGS: Settings = { speed: "normal", motion: "system", labels: false, record: true, skin: null, sound: true, music: 1, effects: 1 };

type Heard = SoundAsk & { readonly sound: DelveSound };
/** Each cue of a Work of a row (which card of the fight on which block), with what is heard in it, in ms from its start. */
function workOf(f: FoeFight, row: readonly (readonly [card: number, at: number])[]) {
  const s = { inner: f.s, row: row.map(([card, at]) => ({ uid: f.uids[card]! as unknown as number, at })) }, r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const before = engine.observe(s), after = engine.observe(r.state);
  const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level: "light", reach: () => 0 } } as never, "normal");
  return laid.cues.map((c) => ({ event: c.cue.t === "event" ? (c.cue.event as DelveEvent) : null, plan: c.beats.map(planOf).find((p) => p !== null) ?? null, moves: c.beats.flatMap((b) => (b.beat === "own" ? [b.move] : [])), heard: soundsOf(AUDIO, c) as readonly Heard[] }));
}
type Cue = ReturnType<typeof workOf>[number];
const STURDY = [{ key: "tender2", hp: 4000, full: 4000 }];
const at = (c: Cue | undefined, sound: DelveSound): readonly number[] => (c?.heard ?? []).filter((a) => a.sound === sound).map((a) => a.after ?? 0);
const hitsOf = (cs: readonly Cue[]): readonly Cue[] => cs.filter((c) => c.event?.e === "hit" && c.event.target.unit === "enemy");

const job = () => workOf(foeFight(STURDY, [{ stands: "wall" }, "pick", "lastjob"] as Row, { len: 5 }), [[2, 0], [1, 1]]);
const grease = (tier: number) => {
  const f = foeFight(STURDY, [null, null, null, null, "pick", { kind: "grease", tier }] as Row, { len: 5, lit: true });
  return workOf({ ...f, s: edit(f.s, (es, c) => { Object.assign(c.seam, { ore: 60, metal: 1 }); foesReady(es, c); }, game) }, [[4, 4]]);
};
const both = () => workOf(foeFight(STURDY, ["pick", "bothhands", "pick", null, null] as Row, { lit: true }), [[0, 0], [1, 1], [2, 2]]);

it("pats what stands twice, each pat on its frame, and it is heard to go over as it breaks and not before", () => {
  const cs = job(), pats = cs.filter((c) => at(c, "pat.stone").length > 0), done = cs.filter((c) => c.moves.includes(JOB_DONE));
  expect(pats.map((c) => at(c, "pat.stone"))).toEqual([PATS.map((share) => Math.round(pats[0]!.plan!.lead * share))]);
  expect(done.map((c) => at(c, "course.toppled"))).toEqual([[LEANS]]);
  expect(cs.filter((c) => at(c, "course.toppled").length > 0)).toHaveLength(1);
});

it("rubs the grease in once a Work, before the first blow it gives, and nothing lies over it", () => {
  for (const tier of [1, 3]) {
    const cs = grease(tier), rubbed = cs.filter((c) => at(c, "grease.rubs").length > 0);
    expect([rubbed.length, hitsOf(cs).length], `${tier}`).toEqual([1, tier === 1 ? 1 : 3]);
    const [c] = rubbed, by = c!.plan!.by!;
    expect(cs.indexOf(c!)).toBeLessThan(cs.indexOf(hitsOf(cs)[0]!));
    // Both rubs are done before her fist is up, and the block and her swing are heard after them.
    expect(at(c, "grease.rubs")[0]!).toBeLessThan(by.ms * 0.2);
    for (const a of c!.heard) if (a.sound !== "grease.rubs") expect(a.after ?? 0, a.sound).toBeGreaterThanOrEqual(by.ms);
  }
});

it("strikes Both Hands with two picks, one right after the other, and every other card with one", () => {
  const picks = hitsOf(both()).map((c) => at(c, "hit.foe"));
  expect(picks.filter((x) => x.length === 2)).toEqual([[0, 30]]);
  expect(picks.filter((x) => x.length === 1)).toHaveLength(4);
  // Two notes, not one pick twice.
  const [low, high] = hitsOf(both()).find((c) => at(c, "hit.foe").length === 2)!.heard.filter((a) => a.sound === "hit.foe");
  expect(high!.rate! / low!.rate!).toBeGreaterThan(1.2);
});

it("stands on the ladder: her quiet acts by a card laid, the thrown-down wall under a heavy blow, two picks a blow of their size", async () => {
  const cs = job(), pair = hitsOf(both()), heavy: readonly SoundAsk[] = [{ sound: "hit.foe", rate: 0.96 }, { sound: "body.man", rate: 0.96 }, { sound: "blow.deep", gain: -4.2 }];
  const loud = await moments(AUDIO, {
    laid: [{ sound: "card.laid" }], pats: cs.flatMap((c) => c.heard.filter((a) => a.sound === "pat.stone")), grease: [{ sound: "grease.rubs" }], heavy,
    over: cs.find((c) => c.moves.includes(JOB_DONE))!.heard, two: pair.find((c) => at(c, "hit.foe").length === 2)!.heard, one: pair.find((c) => at(c, "hit.foe").length === 1)!.heard,
  } as Record<string, readonly SoundAsk[]>, SETTINGS);
  for (const id of ["pats", "grease"]) expect(Math.abs(loud[id]! - loud["laid"]!), id).toBeLessThan(2.5);
  expect(loud["heavy"]!).toBeGreaterThan(loud["over"]!);
  expect(loud["over"]!).toBeGreaterThan(loud["one"]!);
  expect(loud["two"]! - loud["one"]!).toBeGreaterThan(0);
  expect(loud["two"]! - loud["one"]!).toBeLessThan(2.5);
});
