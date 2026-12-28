// What stands at the end of a fight, and between two acts.

import { expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { rand } from "../../../../packages/shell/test/helpers.ts";
import { doors } from "../../content/doors.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { HERO } from "../table.tsx";
import { pageOf } from "./page.tsx";

/** The game with foes that fall to a blow and a health that does not go, so that chance gets through the night. Some of it is always gone: what comes back on the way is shown, and while it is, the page still knew the old act. */
const easy: typeof client = {
  ...client,
  engine: {
    ...client.engine,
    step: (was, key) => {
      const s = structuredClone(was) as GameState;
      s.run.hp = s.run.maxHp - 20;
      if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
      return client.engine.step(s, key);
    },
  },
};

/** A whole night, pressed by chance: `on` hears each step while it still plays, with the observation it began with and all that is played of it, and again once the page has come to rest. */
function night(on: (store: Store<Shape>, before: Observation, played: readonly Beat[], rests: boolean) => void): void {
  let played: Beat[] = [];
  const store = new Store({ randomSeed: () => 1, game: easy, clock: new ManualClock(), storage: memoryStore(), replayer: (deps) => { const r = fakeReplayer(deps); r.subscribe((d) => void played.push(...d.beats)); return r; } }), r = rand(7);
  store.newRun("regular", { seed: 3, intro: false });
  for (let i = 0; i < 4000 && store.getSnapshot().legal.length > 0; i++) {
    const { legal } = store.getSnapshot(), before = store.obs()!;
    played = [];
    store.press(legal[Math.floor(r() * legal.length)]!.key);
    on(store, before, played, false);
    store.settleNow();
    on(store, before, played, true);
  }
}

/** The name that stands on the page between two acts; null where another page is open. */
const place = (page: string): string | null => /data-region="act".*?<h1[^>]*>([^<]*)</s.exec(page)?.[1] ?? null;

// Regression (a reader, 2026-12-27): "THE VILLAGE. On the way here you got 27 health back.", and a moment later the same line under THE SUBURBS.
it("the page between two acts has the name of the one he comes to, from its first moment on", () => {
  const said: (string | null)[] = [];
  night((store, before) => { if (store.obs()!.run.act > before.run.act) said.push(place(pageOf(store))); });
  expect(said).toEqual(game.content.acts.filter((a) => a.act > 1).flatMap((a) => [a.name, a.name]));
}, 60_000);

// Regression (a reader, 2026-12-27): the last fight of an act was won with no token left, and he stood there with his arms down and a sad face.
it("whoever has won a fight does not stand there as one who has nothing left", () => {
  const last: string[] = [];
  night((store, before, played, rests) => {
    if (!rests || before.screen.view !== "encounter" || store.obs()!.screen.view === "encounter") return;
    last.push(played.flatMap((b) => (b.beat === "pose" && b.who === HERO ? [b.pose] : [])).at(-1) ?? "none");
  });
  expect(last.length).toBeGreaterThan(10);
  expect(new Set(last)).toEqual(new Set(["idle"]));
}, 60_000);

// Regression (2026-12-27): his basket is a foe of its own and is not beaten with him, so he fell, and sat there again with it until the page went.
it("Krampus is gone with his basket once he has fallen", () => {
  const state = structuredClone(doors(game)["krampus-basket"]!()) as GameState, clock = new ManualClock(), seen: string[][] = [];
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of state.screen.enc.enemies) if (e.enemy === "krampus_basket") e.hp = 1;
  const store: Store<Shape> = new Store({ randomSeed: () => 1, game: client, clock, storage: memoryStore(), replayer: fakeReplayer }), box = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  if (!box.ok) throw new Error("no box");
  store.loadFixture(state as never);
  const stand = (): string[] => client.views.stage(store.getSnapshot().model, box.box, "fight")?.figures.map((f) => f.art) ?? [], kills = store.getSnapshot().legal.find((l) => { const r = client.engine.step(structuredClone(state) as never, l.key); return l.action.t === "play" && r.ok && client.engine.observe(r.state).screen.view !== "encounter"; });
  expect(stand().filter((a) => a.startsWith("enemy/"))).toEqual(["enemy/krampus_basket~0", "enemy/krampus_basket~1"]);
  store.press(kills!.key);
  for (let i = 0; i < 400 && store.getSnapshot().shell.busy; i++) { seen.push(stand().filter((a) => a.startsWith("enemy/"))); clock.advance(20); }
  expect(seen.filter((a) => a.length === 1)).toEqual([]);
  expect(seen.at(-1)).toEqual([]);
});
