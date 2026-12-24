// The page stands through a boss's fall, from the blow to its relics. It went blank as the Dor fell: the ball asked for the
// place of a foe that was gone (2026-12-24).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { createLog, startEncounter } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

// Nothing is painted here: a beast without a picture is as large as its outline, and there is no canvas to draw it on.
vi.mock(import("../stage/outline.ts"), async (real) => {
  const { standIn, ...rest } = await real();
  return { ...rest, standIn: (pic: string) => (({ w, h, foot, tall }) => ({ w, h, foot, tall, canvas: { toDataURL: () => "outline" } as HTMLCanvasElement }))(standIn(pic)) };
});

it.each(game.content.acts.filter(({ act }) => act < 3).flatMap(({ act, boss, others }) => [boss, ...(others?.bosses ?? [])].map((b) => [b.fallback as string, act] as const)))("%s falls and the page stands", (boss, act) => {
  const storage = memoryStore(), clock = new ManualClock();
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.newRun("hard", { seed: 3, intro: false });
  const { state } = JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<typeof store.loadFixture>[0] };
  state.run.act = act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: boss as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  Object.assign(state.run, { hp: 900, maxHp: 900 });
  for (const e of state.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
  store.loadFixture(state);
  const at = boxFor({ w: 1728, h: 934 });
  if (!at.ok) throw new Error("no box");
  const page = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: at.box })));
  const view = () => store.getSnapshot().obs?.screen.view;
  for (let i = 0; i < 40 && view() === "encounter"; i++) {
    const { legal } = store.getSnapshot();
    store.send({ kind: "act", key: (legal.find((l) => l.action.t === "play" && l.action.target !== null) ?? legal.find((l) => l.action.t === "endTurn"))!.key });
    for (let ms = 0; ms < 5000; ms += 200) {
      clock.advance(200);
      expect(page()).toContain("<");
    }
  }
  expect(view()).not.toBe("encounter");
});
