// SCP-8647 opens the last cell shut (mechanics/cage/foes/snake.ts), as the page tells it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/opened-cell.test.tsx

import { expect, it } from "vitest";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import { foldEvents, playerEvents, playerView, statusTableOf } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, press } from "../../test/helpers/foe-fight.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastEvent, BeastObs, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import { sceneWith } from "../table.tsx";

const seen = (f: FoeFight): BeastObs => engine.observe(f.s as unknown as BeastState) as BeastObs;
const flat = (xs: readonly (GameEvent | EventBlock)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as never) : [x]));

// Regression (filmed, 2026-12-25): where the cell it opened was the only one, the cage stood there with all its bars up again until the next turn, and the
// row was laid for one more, so the snake was half as large for a second and a half.
it("leaves the cage empty and itself as large as it was, from the moment it has opened the only cell", () => {
  const f = foeFight(["snake", { key: "brass", in: true }], [], { bars: 6 }), { after, events } = press(f), now = seen(after), shown = seen(f);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(after.s as Shape["state"]);
  store.settleNow();
  const base = store.getSnapshot().model, b = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error("no box");
  let told: CageTold | null = null, view = playerView(f.s), out = false;
  const tall: number[] = [], bars: number[] = [];
  for (const event of flat(playerEvents(events, shown as never, now as never))) {
    told = toldAfter(told, { cue: { t: "event", event: event as BeastEvent, within: [] } as never });
    view = foldEvents(view, [{ block: "turn", label: "", children: [event] } as never], statusTableOf(f.game));
    const m = { ...base, obs: now, shown, view, told } as unknown as Model;
    tall.push(Math.round(sceneWith(DRESS)(m, b.box)!.figures.find((g) => g.id === thingFigure(f.things[0]!))!.height));
    out ||= event.e === "arrived";
    if (out) bars.push(cageNow(m)!.bars);
  }
  expect([out, new Set(tall).size, new Set(bars)]).toEqual([true, 1, new Set([0])]);
});
