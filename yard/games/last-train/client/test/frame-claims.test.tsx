// The generated sweep (packages/shell/node/sweep.tsx) reads the claims on the page of each of this client's scripted
// frames, each placed as the graphics loop places it, and holds each to its action's step. Regression (ask
// T7-sweep-press, the third game's slice, 2026-12-11): a claim on a press the game's own staging sets (a door set to
// shut) was never read, so a verifier dropped one and every claim still held. Here a claim drawn only once a frame is
// placed, wrong on purpose (END TURN costs 9 energy), is found on that frame, by its id. Runs green at the join. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/frame-claims.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../shape.tsx";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

type C = typeof client;
const PLANT = "plant:wrong-claim";

/** The client, its fight page drawing one more claim once a frame tagged PLANT is placed: the turn's end costs 9. */
function planted(): C {
  let on = false;
  const Fight = client.views.fight;
  const fight = (props: ViewProps<Shape>) => {
    const end = props.model.legal.find((l) => !client.engine.own(l.action))?.key ?? null;
    return (
      <>
        <Fight {...props} />
        {on && end !== null && <span {...saysAttrs({ what: "costs", of: "energy", n: 9, on: [end] })} />}
      </>
    );
  };
  const scripted = (v?: string | null) => client.frames.scripted(v).filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names)/.test(t))).slice(0, 1).map((f) => ({ ...f, id: `${f.id}+planted`, tags: [...f.tags, PLANT] }));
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

describe("the claims on this client's scripted frames", () => {
  it("are read and held, beside the sweep's own pages", () => {
    const all = sweep(client, game);
    const none = sweep({ ...client, frames: { ...client.frames, scripted: () => [] } }, game);
    expect(all.says).toEqual([]);
    expect(all.claims.read).toBeGreaterThan(none.claims.read);
  });

  it("find a wrong claim a frame's own placing draws, on that frame", () => {
    const out = sweep(planted(), game);
    const wrong = out.says.filter((f) => f.how === "scripted");
    expect(wrong.length).toBe(1);
    expect(wrong[0]!.kind).toMatch(/\+planted$/);
    expect(wrong[0]!.message).toMatch(/says it costs 9 of energy/);
  });
});
