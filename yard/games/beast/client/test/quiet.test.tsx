// The quiet before a boss, and the Beast's No (client/quiet.ts, client/skin/no.ts; asked for so, 2026-12-23: "Find your own
// length and your own refusal"). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/quiet.test.tsx

import { describe, expect, it } from "vitest";
import { bossesOf, caseSlots } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BOSSES_LATER } from "../acts.ts";
import { bossOf } from "../boss-says.ts";
import { awaited, nameOver } from "../quiet.ts";
import { thingFigure } from "../shape.tsx";
import type { Model } from "../shape.tsx";

const { director, gate } = BOSSES_LATER.cases;

describe("the quiet before a boss", () => {
  // Regression (seen on film, 2026-12-24): four bosses that came later stood in their rooms at once, under the block's own sign.
  it("is before every boss but the Grey Man, who has the dark, and his name is over the door while he is in the room", () => {
    const m = { told: null } as Pick<Model, "told">;
    const names = game.content.acts.flatMap((a) => bossesOf(a).map((b) => {
      const kase = game.content.cases[b.fallback]!;
      return [bossOf(game, kase)!.name.toUpperCase(), nameOver(m, kase.id, caseSlots(kase).map((x) => x.enemy as string)), nameOver(m, kase.id, [])];
    }));
    expect(names.filter((x) => x[0] !== x[1])).toEqual([["THE GREY MAN", null, null]]);
    expect(names.map((x) => x[2])).toEqual(names.map(() => null));
  });
});

describe("what END TURN costs", () => {
  // Regression (seen on film, 2026-12-23): "-5" stood under END TURN in the Doorman's quiet, before he was in the room.
  it("waits for the boss: for nobody yet in the quiet, then for him, and for no one in any other fight", () => {
    const m = (quiet?: "tape" | "named") => ({ told: quiet === undefined ? null : { quiet } }) as unknown as Pick<Model, "told">;
    const him = [{ enemy: BOSSES_LATER.enemies.doorman, uid: 4 }];
    expect([awaited(m("tape"), gate as string, []), awaited(m("named"), gate as string, [])]).toEqual(["nobody", "nobody"]);
    expect(awaited(m(), gate as string, him)).toBe(thingFigure(4));
    expect([awaited(m(), gate as string, []), awaited(m(), "beast_moths", [{ enemy: "beast_moth", uid: 4 }])]).toEqual([null, null]);
  });
});

