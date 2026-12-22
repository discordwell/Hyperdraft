// The cars a foe's intent names this turn are bracketed where they stand (ask T7-early-named; packet: the fight brackets
// each in lemon): the train's view says which they are (`TrainView.named`), and the stage scene hands each car's figure
// to the shell (game.ts `StageScene.marked`), which draws the brackets on every stage and its fallback. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/marked.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { stageScene } from "../scene.tsx";
import type { LtState, Model } from "../shape.tsx";
import { FIG } from "../shape.tsx";

const box = (() => {
  const r = boxFor({ w: 1440, h: 900 }, "desk", true);
  if (!r.ok) throw new Error("no box");
  return r.box;
})();

/** A frame's fight with these flatcars named this turn, as the train sets them from the foes' shown intents. */
function named(id: string, flatcars: readonly number[]): LtState {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  const s = structuredClone(f.save as LtState);
  if (s.inner.screen.screen !== "encounter") throw new Error("not a fight");
  const train = s.inner.screen.enc.mech![TRAIN] as unknown as TrainState;
  train.turn.named = flatcars.map(String);
  return s;
}

function modelOf(s: LtState): Model {
  const obs = engine.observe(s);
  return { obs, shown: null, view: engine.present(s), legal: obs.legal, aim: null, rest: null, seamAt: 0, shell: undefined as never };
}

describe("the carriages a foe's intent names", () => {
  it("are said by the train's view and bracketed on the stage, each by its carriage's figure", () => {
    const s = named("fight-train", [2, 1]);
    const m = modelOf(s);
    expect(m.obs!.fight!.train.named).toEqual([1, 2]);
    expect(stageScene(m, box)?.marked).toEqual([FIG.car(1), FIG.car(2)]);
  });

  it("bracket none when the intents name none, and no carriage the train does not have", () => {
    expect(stageScene(modelOf(named("fight-train", [])), box)?.marked).toBeUndefined();
    expect(stageScene(modelOf(named("fight-train", [1, 99])), box)?.marked).toEqual([FIG.car(1)]);
  });
});
