// The trick a foe takes with his blow (carried.tsx, slice.tsx `takenAt`): in what he struck her with from the blow on, and
// a sign of his only once it is told. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/carried.test.tsx

import { expect, it } from "vitest";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { FOE_EV } from "../../mechanics/line/foes.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import { type Model, type Shape, foeOfFigure } from "../shape.tsx";

// Regression (filmed, 2026-12-24): he shut his claw on her and went home, and the sign of what he had taken came by itself.
it("is in his claw from the blow that takes it until he has it at home", () => {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: memoryStore(), replayer: createReplayer });
  store.setSettings({ speed: "normal" });
  store.loadFixture(fightOf(game, "a1_first_shrine", ["kickflip", "kickflip", "ollie", "ollie", "ollie", "ollie"], { hp: 60 }) as Shape["state"]);
  store.settleNow();
  const taken = () => (store.getSnapshot().model as unknown as Model).taken ?? null, told: { readonly what: "blow" | "seized"; readonly by: number | null }[] = [];
  store.replayer.subscribe((d) => {
    if (d.cue.t !== "event") return;
    const e = d.cue.event;
    if (e.e === "hit" && e.target.unit === "player") told.push({ what: "blow", by: null });
    if (e.e === "mech" && e.ev === FOE_EV.seized) told.push({ what: "seized", by: d.beats.flatMap((b) => (b.beat === "status" ? [foeOfFigure(b.who)] : []))[0] ?? null });
  });
  store.press("endTurn:ride");
  const seen: (number | null)[] = [];
  for (let t = 0, n = 0; t < 12000; t += 20) {
    clock.advance(20);
    for (; n < told.length; n++) seen[n] = taken()?.foe ?? null;
  }
  const at = told.findIndex((x) => x.what === "seized");
  expect(at, "nobody took a trick of hers").toBeGreaterThan(0);
  expect(told[at]!.by).not.toBeNull();
  expect(told[at - 1]!.what).toBe("blow");
  expect(seen[at - 1], "after the blow").toBe(told[at]!.by);
  expect(seen[at], "once it is told").toBeNull();
});
