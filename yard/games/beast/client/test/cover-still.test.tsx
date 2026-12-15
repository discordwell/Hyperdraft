// The cover's 3D title on a held clock (T7 r10, the integrator). Regression (the facts pass, 2026-12-14): the frames and
// facts passes open the page with its clock held, and the title's 3D Beast kept moving on the browser's own frames, so
// two photographs of one cover differed in up to 855,579 pixels and the contrast read off the page was another page's.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cover-still.test.tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Cover } from "../cover.tsx";
import type { Shape } from "../shape.tsx";

// The title's canvas says whether it was told to stand still; the rest of the 3D module is the real one.
vi.mock("../skin/theatre.tsx", async (real) => ({
  ...(await real<typeof import("../skin/theatre.tsx")>()),
  Broadcast: ({ still }: { readonly still: boolean }) => createElement("canvas", { "data-cinema": "title", "data-still": String(still) }),
}));

/** A clock the browser runs: time moves by itself. */
class RunningClock extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

async function stillOn(clock: ManualClock, motion: "full" | "reduced"): Promise<string | undefined> {
  const client = (await import("../index.tsx")).default;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, replayer: fakeReplayer, storage: null });
  store.setSettings({ motion });
  store.toTitle();
  store.settleNow();
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box at 1440 by 900");
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cover, { box: b.box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) })));
  return /data-cinema="title" data-still="(true|false)"/.exec(html)?.[1];
}

describe("the cover's 3D title", () => {
  it("stands still on a held clock, whatever the motion setting", async () => {
    expect(await stillOn(new ManualClock(), "full")).toBe("true");
  });
  it("moves on a running clock, and stands still at reduced motion", async () => {
    expect(await stillOn(new RunningClock(), "full")).toBe("false");
    expect(await stillOn(new RunningClock(), "reduced")).toBe("true");
  });
});
