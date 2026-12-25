// How the Grey Man comes in (client/lamps.tsx): the dark, three steps nearer that nobody sees, his name, then the fight.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/all-along.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, StopId } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, dealOnEntry, ensureMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { gameOf } from "../acts.ts";
import { comesInDark } from "../all-along.ts";
import { lastCaseOf } from "../behind.ts";
import client from "../index.tsx";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";
import { ALL_ALONG } from "../skin/room-acts.ts";

/** Act 1 as a run starts it, on the first seed from 11 on that has him behind its last door: the act has other bosses too. */
function hisAct() {
  for (let n = 11; n < 60; n++) {
    const state = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    delete state.run.map;
    const g = gameOf(state), map = ensureMap({ game: g, state, log: createLog(false) });
    if (lastCaseOf(g, client.engine.observe(state as BeastState) as BeastObs)?.id === "beast_boss") return { state, g, map };
  }
  throw new Error("no seed from 11 to 59 ends Act 1 on the Grey Man");
}

/** Act 1 walked to its last door. */
function beforeHim(): GameState {
  const { state, g, map } = hisAct(), { run } = state;
  const at = (id: StopId) => map.stops.find((s) => s.id === id);
  const way = [map.stops.reduce((a, b) => (b.row < a.row ? b : a))];
  for (let next = at(way[0]!.to[0]!); next !== undefined; next = next.to.map(at).find((s) => s !== undefined)) way.push(next);
  for (const s of way.slice(0, -1)) {
    map.at = s.id;
    map.taken.push(s.id);
    if (g.content.map!.kinds[s.kind]?.dealt !== undefined && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(g, run, map, s)! };
    for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
  }
  run.day = way.at(-1)!.row + 1;
  state.screen = { screen: "board" };
  return state;
}

const e = client.engine;
const from = beforeHim() as BeastState;
const stepped = e.step(from, e.legal(e.observe(from)).find((l) => (l.key as string).startsWith("travel:"))!.key);
if (!stepped.ok) throw new Error(stepped.reason);
const [before, obs] = [e.observe(from), e.observe(stepped.state)];

const { out, first, second, third, blink, ends } = ALL_ALONG;

describe("the Grey Man was there all along", () => {
  // Regression (seen on film, 2026-12-24): "-6 HEALTH" stood under END TURN and the cage's plate shone in the black room, a
  // second and a half before he was seen.
  it.each([["desk", 1728, 934], ["phone", 712, 300]] as const)("shows no number of the fight in the dark: %s", (form, w, h) => {
    const clock = new ManualClock(), { box } = boxFor({ w, h }, form, true) as { box: DesignBox };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "normal" });
    store.loadFixture(structuredClone(from) as Shape["state"]);
    store.settleNow();
    expect(store.send({ kind: "act", key: store.obs()!.legal.find((l) => l.key.startsWith("travel:"))!.key as never })).toBeNull();
    const numbers = (): readonly boolean[] => {
      const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
      return [page.includes('data-region="cage"'), /HEALTH</.test(page)];
    };
    let dark = 0;
    for (let t = 0; t < 400 && store.getSnapshot().model.shown !== null; t++) {
      if (comesInDark(store.getSnapshot().model)) {
        dark++;
        expect(numbers()).toEqual([false, false]);
      }
      clock.advance(50);
    }
    expect(dark).toBeGreaterThan(10);
    store.settleNow();
    expect(numbers()).toEqual([true, true]);
  });
});
