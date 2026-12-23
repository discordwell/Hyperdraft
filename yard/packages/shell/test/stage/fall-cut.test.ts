// A cut after the last fall waits for the fall and its going (stage/timeline.ts `lay`, director.ts `goingMs`).
// Regression (ask T7-fall-cut, the second game's slice, 2026-12-09): the shell held a fall 400 ms (800 a boss's) while the
// stage's fall and going ran past it (a killing blow's pause and 60 ms, then the fall, the hold on the floor and the
// drain: up to about 710 ms, 960 a boss's), so a fight won swapped to its reward on a foe still falling, and a newcomer
// saw no foe fall. At every motion level with moves the page swaps only once the felled have gone; at off nothing
// waits for a fall (the maintainer's ruling on ask T7-off-pace), and the last blow is held a beat (T7-last-blow-hold).

import { describe, expect, it } from "vitest";
import type { FigureId, Log, MotionSetting, Weight } from "../../src/game.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { readMs } from "../../src/stage/timing.ts";
import { LAST_BLOW_HOLD_MS, STILL_MS } from "../../src/stage/timeline.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

type Case = { readonly name: string; readonly art: "duelist" | "blob"; readonly weight: Weight; readonly killing: boolean };

const CASES: readonly Case[] = [
  // A duelist falls into its defeat pose, holds it and drains; a blob crumples where it stands.
  { name: "a man with a defeat pose felled by the blow", art: "duelist", weight: "medium", killing: true },
  { name: "a man with a defeat pose felled after the blow", art: "duelist", weight: "medium", killing: false },
  { name: "a boss with a defeat pose felled by the blow", art: "duelist", weight: "boss", killing: true },
  { name: "a figure with no defeat pose felled by the blow", art: "blob", weight: "medium", killing: true },
  { name: "a heavy figure with no defeat pose felled after the blow", art: "blob", weight: "heavy", killing: false },
];

/** The hero's last blow on `foe`, its fall (on the blow's own cue, or after it), and the fight won. */
function lastBlow(foe: FigureId, killing: boolean, amount = 14): Log<FxEvent> {
  const [blow] = act("hero", foe, { amount });
  const kids = (blow as { readonly children: readonly FxEvent[] }).children.slice(0, 1);
  const fall: FxEvent[] = killing ? [{ e: "kill", who: foe, amount }] : [{ e: "hurt", who: foe, amount }, { e: "fall", who: foe, how: "fall" }];
  return [{ block: "act", label: "hero", children: [...kids, ...fall] }, { e: "won" }];
}

/** When the cut lands and when the felled figure is gone, in stage ms. */
function timed(c: Case, motion: MotionSetting): { readonly cut: number; readonly gone: number; readonly fell: number } {
  const foe: Cast = { id: "e1", art: c.art, weight: c.weight, x: 760 };
  const m = mount([foe], { motion });
  m.play(lastBlow("e1", c.killing));
  m.settle();
  const at = (beat: string) => m.cues.find((x) => x.d.beats.some((b) => b.beat === beat))!.t;
  const rig = m.driver.director.rigs.get("e1")!;
  return { cut: at("cut"), gone: rig.leaveAt!, fell: at("defeat") };
}

describe("a cut after the last fall", () => {
  for (const c of CASES)
    for (const motion of ["full", "lively"] as const)
      it(`waits for ${c.name} to go, at ${motion === "full" ? "light" : motion}`, () => {
        const t = timed(c, motion);
        expect(t.gone, "the figure goes after it falls").toBeGreaterThan(t.fell);
        expect(t.cut, `the cut at ${t.cut} ms, the figure gone at ${t.gone}`).toBeGreaterThanOrEqual(t.gone);
        // And no longer than it must: the cut comes as the last going ends, or a still moment after one whose fall, said
        // after its blow, went with it all the same.
        expect(Math.abs(t.cut - t.gone - (c.killing ? 0 : STILL_MS))).toBeLessThan(1);
      });

  // A figure whose own fall its game draws (skate's wish, 2026-12-22): it lies there whole that much longer, and only the
  // next picture waits for it.
  it("waits as much longer for a figure left as it fell a while before it goes (`goesAfter`), whole until then", () => {
    const fell = (goesAfter?: number) => {
      const m = mount([{ id: "e1", art: "blob", x: 760 }], { motion: "full", env: { looks: () => ({ hit: "flash" as const, defeat: "fade" as const, ...(goesAfter === undefined ? {} : { goesAfter }) }) } });
      m.play(lastBlow("e1", false));
      m.settle();
      const at = (beat: string) => m.cues.find((x) => x.d.beats.some((b) => b.beat === beat))!;
      const rig = m.driver.director.rigs.get("e1")!;
      return { fell: at("defeat").t, cut: at("cut").t, gone: rig.leaveAt!, alpha: (t: number) => rig.alpha.at(t) };
    };
    const soon = fell(), late = fell(600);
    expect(late.gone - late.fell).toBe(soon.gone - soon.fell + 600);
    expect(late.cut).toBe(late.gone + STILL_MS);
    expect(soon.alpha(soon.fell + 300)).toBeLessThan(1);
    expect(late.alpha(late.fell + 600)).toBe(1);
    expect(late.alpha(late.gone)).toBe(0);
  });

  // At off nothing waits for a fall; the page holds the won fight's last blow a beat past its number (ask
  // T7-last-blow-hold, after T7-off-pace's ruling: it turned in under 26 ms, and no frame showed the blow's end).
  it("swaps at off once the blow's number is read and held a beat, where nothing waits for a fall", () => {
    const t = timed(CASES[0]!, "reduced");
    expect(t.cut - t.fell).toBe(readMs(14) + LAST_BLOW_HOLD_MS.off);
  });
});
