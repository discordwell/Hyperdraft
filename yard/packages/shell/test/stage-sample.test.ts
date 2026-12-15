// The stage sample a slice writes for whoever builds its 3D stage (node/stage-sample.ts), on the client template: the
// real layout at both sizes with one id for each place (the hero's `player`), and one whole turn's beats, each card
// play's pose named by its card on the figure that acts for it before its attack, the turn closed by its end.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Beat, GameClient, GameShape } from "../src/game.ts";
import { SAMPLE_SIZES, stageSample } from "../node/stage-sample.ts";

const YARD = join(import.meta.dirname, "../../..");
const template = ((await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<GameShape> }).default;

describe("the stage sample", () => {
  const s = stageSample(template);

  it("lays the first fight frame's figures out at 1440 by 900 and 1024 by 768, the same ids at both", () => {
    expect(s.layout.map((l) => l.size)).toEqual(SAMPLE_SIZES.map((x) => ({ ...x })));
    const ids = s.layout.map((l) => l.figures.map((f) => f.id));
    expect(ids[0]).toEqual(ids[1]);
    expect(ids[0]![0]).toBe("player");
    for (const l of s.layout)
      for (const f of l.figures) {
        // Every figure stands inside its stage, its box on its feet.
        expect(f.feet.x, f.id).toBeGreaterThan(l.stage.x);
        expect(f.feet.x, f.id).toBeLessThan(l.stage.x + l.stage.w);
        expect(f.box.y + f.box.h, f.id).toBe(f.feet.y);
      }
  });

  it("plays one whole turn: each card play poses by its card before its attack, and the turn's end comes last", () => {
    expect(s.turn.length).toBeGreaterThan(1);
    expect(s.turn.at(-1)!.key).toMatch(/^end/);
    for (const step of s.turn.slice(0, -1)) {
      const beats: Beat[] = step.cues.flatMap((c) => c.beats);
      const pose = beats.findIndex((b) => b.beat === "pose");
      const attack = beats.findIndex((b) => b.beat === "attack");
      expect(pose, step.name).toBeGreaterThanOrEqual(0);
      const p = beats[pose] as Extract<Beat, { beat: "pose" }>;
      expect([p.who, p.as], step.name).toEqual(["player", "play"]);
      expect(p.pose, step.name).not.toBe("play");
      if (attack >= 0) expect(pose, step.name).toBeLessThan(attack);
    }
  });

  it("says why it found no multi-target or multi-hit action in a pack that has none", () => {
    for (const x of [s.multiTarget, s.multiHit]) if ("none" in x) expect(x.none).toMatch(/no action in \d+ tried/);
  });
});
