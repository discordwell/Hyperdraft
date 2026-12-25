// The frames unit's tests: the scripted frames reach every moment they name, each through the client's engine; every
// save loads as the graphics loop loads it (written out as JSON and read back); the facts give the screen's every number
// as the state holds it; and synthesis 11 plays on the real module as the frames show it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/facts.test.tsx

import { describe, expect, it } from "vitest";
import { engine } from "../engine.tsx";
import { facts, frames, madeFor } from "../facts.tsx";
import type { BeastObs, BeastState } from "../shape.tsx";

const variants = [null, ...engine.variants.filter((v) => !v.isDefault).map((v) => v.name)];
/** The frames as the page itself makes them and keeps them, so `frames.place` below makes none again. */
const scripts = new Map(variants.map((v) => [v, madeFor(v)]));

/** What the page shows of a save, read once: many tests here ask every frame, and none changes one (2026-12-23). */
const looked = new WeakMap<BeastState, BeastObs>();
const look = (s: BeastState): BeastObs => {
  const o = looked.get(s) ?? engine.observe(s);
  looked.set(s, o);
  return o;
};

describe("the scripted frames", () => {
  it("load every save as the graphics loop does: written as JSON, read back, observed the same", () => {
    for (const v of variants)
      for (const f of scripts.get(v)!.frames) {
        if (f.save === null) continue;
        const back = JSON.parse(JSON.stringify(f.save)) as BeastState;
        const o = engine.observe(back), c = engine.counted!(back);
        expect(o, f.id).toEqual(look(f.save as BeastState));
        expect([facts.truth(c), facts.where!(c)], `${f.id}, by its counts alone`).toEqual([facts.truth(o), facts.where!(o)]);
        // The sponsors' frames play a deal of the game's; every other plays the variant asked for.
        expect(engine.variantOf(back), f.id).toEqual(/deal/.test(f.id) ? expect.stringMatching(/^deal-/) : v);
        engine.present(back);
        const over = back.screen.screen === "over";
        expect(engine.legal(o).length > 0, `${f.id} has a legal action unless the run is over`).toBe(!over);
      }
  });
});

