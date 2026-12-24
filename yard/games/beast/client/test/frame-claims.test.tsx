// The generated sweep (packages/shell/node/sweep.tsx) reads the claims on the page of each of this client's scripted
// frames, each placed as the graphics loop places it, and holds each to its action's step. Regression (ask
// T7-sweep-press, the third game's slice, 2026-12-11): a claim on a press the game's own staging sets (a door set to
// shut) was never read, so a verifier dropped one and every claim still held. Here a claim drawn only once a frame is
// placed, wrong on purpose, is found on that frame, by its id. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/frame-claims.test.tsx
//
// Beast's copy (the frames unit, T7 r10): the game spends no energy (synthesis 2.2), so its facts give no energy and a
// claim of it is unread. The planted claim is said of the cage's bars, which the turn's end on the opening fight leaves
// at none.

import { describe, expect, it } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../engine.tsx";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { VALUE } from "../shape.tsx";
import { sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { script } from "./scripted.ts";

type C = typeof client;
const PLANT = "plant:wrong-claim";

/** The client, its fight page drawing one more claim once a frame tagged PLANT is placed: the turn's end costs 9 bars. */
function planted(): C {
  let on = false;
  const Fight = client.views.fight;
  const fight = (props: ViewProps<Shape>) => {
    const end = props.model.legal.find((l) => !client.engine.own(l.action))?.key ?? null;
    return (
      <>
        <Fight {...props} />
        {on && end !== null && <span {...saysAttrs({ what: "costs", of: VALUE.bars, n: 9, on: [end] })} />}
      </>
    );
  };
  const scripted = (v?: string | null) => script(v).frames.filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names)/.test(t))).slice(0, 1).map((f) => ({ ...f, id: `${f.id}+planted`, tags: [...f.tags, PLANT] }));
  return {
    ...client,
    views: { ...client.views, fight },
    frames: {
      ...client.frames,
      scripted,
      place: (tags, send) => {
        on = tags.includes(PLANT);
        client.frames.place(
          tags.filter((t) => t !== PLANT),
          send,
        );
      },
    },
  };
}

// The sweep draws every card kind's own pages, about 160 s of one core on the pool's 250 kinds (A3, 2026-12-18), and drew
// them twice in one test here: 280 s of its 300 alone, 374 s under the stage end's load. The comparison of the claims read
// with and without the scripted frames is made on one kind's pages, where the scripted frames' claims are the same.
// A3 r2 (the verifier): the one whole reading left here, the same as sweep-sample.test.tsx's, still ran 388 s against its
// 300 under the stage end's load. Its claim, every claim held on the whole sweep's pages and the scripted frames' with
// nothing unclaimed, is held in sweep-sample.test.tsx on that file's reading, so the suite draws the whole sweep once.
describe("the claims on this client's scripted frames", () => {
  it("are read beside the sweep's own pages", () => {
    // A few of the frames answer it; every frame's claims are read in sweep-sample.test.tsx, on the whole reading (2026-12-23).
    const some = script().frames.filter((f) => f.save !== null && f.tags.includes("page:fight")).slice(0, 5);
    const kinds = [Object.keys(game.content.cards)[0]!];
    const with_ = sweep({ ...client, frames: { ...client.frames, scripted: () => some } }, game, { kinds });
    const none = sweep({ ...client, frames: { ...client.frames, scripted: () => [] } }, game, { kinds });
    expect(none.claims.read).toBeGreaterThan(0);
    expect(with_.claims.read).toBeGreaterThan(none.claims.read);
  });

  it("find a wrong claim a frame's own placing draws, on that frame", () => {
    // The planted claim is on a scripted frame, so one kind's own pages are read beside them.
    const out = sweep(planted(), game, { kinds: [Object.keys(game.content.cards)[0]!] });
    const wrong = out.says.filter((f) => f.how === "scripted");
    expect(wrong.length).toBe(1);
    expect(wrong[0]!.kind).toMatch(/\+planted$/);
    expect(wrong[0]!.message).toMatch(new RegExp(`says it costs 9 of ${VALUE.bars}`));
  });
});
