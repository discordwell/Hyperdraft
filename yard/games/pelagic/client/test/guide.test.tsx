// The first fight's guide (guide.tsx), held to a first fight played by the engine: each thing Pelagic asks of nobody else
// is said once, in the turn it first matters, and what it points at is drawn then. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/guide.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { GameShape, TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { stepAt } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { tutorial } from "../guide.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

/**
 * What a selector of the guide's asks for, found in the page's markup: each names one attribute and what it starts with. A
 * follower is one she can pay for, with no shade over it (regression, 2026-12-22: once every card could be lifted for ink,
 * the guide said "Now a follower" beside Bosun, who was a mana short, with Whisk ready beside him).
 */
const DRAWN: Readonly<Record<string, { test(html: string): boolean }>> = {
  source: /data-card-zone="hand" data-card-kind="source"/,
  follower: { test: (html) => html.split("data-slot=").slice(1).some((slot) => /data-card-zone="hand"[^>]*data-card-kind="follower"/.test(slot) && !slot.includes("data-shade")) },
  strike: /data-drop="place:s"/,
  guard: /data-drop="place:g/,
  ink: /data-drop="maren"/,
  eat: /data-drop="place:e"/,
};

describe("the first fight's guide", () => {
  it("says each thing in the turn it first matters, beside a place that is drawn, and goes on as she does it", () => {
    const run = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, NEW_PROFILE as Shape["profile"]);
    const way = engine.legal(engine.observe(run)).find((l) => (l.key as string).startsWith("travel:"))!;
    const opened = engine.step(run, way.key);
    if (!opened.ok) throw new Error("the first stop does not open");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(opened.state as Shape["state"]);
    store.settleNow();
    const box = boxFor({ w: 1728, h: 934 }, "desk");
    if (!box.ok) throw new Error("no box");
    const now = () => store.getSnapshot();
    const html = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box.box }, createElement(Fight, { model: now().model, send: () => null, box: box.box }))));
    let at = 0;
    const told: string[] = [];
    const look = (): string | null => {
      const seen = { model: now().model, obs: now().obs, page: "fight", step: store.lastStep(), input: "mouse", again: false } as unknown as TutorialSeen<Shape>;
      at = stepAt(tutorial, at, seen);
      const step = tutorial[at];
      if (step === undefined || (step.when !== undefined && !step.when(seen))) return null;
      const drawn = DRAWN[step.id];
      if (drawn === undefined || !drawn.test(html())) return null;
      if (told.at(-1) !== step.id) told.push(step.id);
      expect(step.says(seen).length, step.id).toBeLessThan(100);
      return step.id;
    };
    /** What the guide asks for, done by the keys it is done with. */
    const DOES: Readonly<Record<string, RegExp>> = { source: /^play:/, follower: /^play:/, strike: /^order:\d+:s$/, guard: /^order:\d+:g/, ink: /ink/, eat: /^order:\d+:e$/ };
    for (let turn = 1; turn <= 5 && now().obs?.screen.view === "encounter"; turn++) {
      for (let i = 0, step = look(); step !== null && i < 4; i++, step = look()) {
        const key = now().model.legal.find((l) => DOES[step!]!.test(l.key as string));
        if (key === undefined) break;
        store.send({ kind: "act", key: key.key });
        store.settleNow();
      }
      store.send({ kind: "act", key: now().obs!.turn!.end.key! });
      store.settleNow();
    }
    expect(told).toEqual(["source", "follower", "strike", "guard", "ink"]);
  });
});
