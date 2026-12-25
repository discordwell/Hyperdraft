// What two players by mouse were told that was not so (2026-12-25), each as the page says it now. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/two-players.test.tsx

import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, press } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import type { BeastObs, BeastState } from "../shape.tsx";

const seen = (f: FoeFight): BeastObs => engine.observe(f.s as unknown as BeastState) as BeastObs;

it("the sum on the won page is what the purse gained, with what the lizards gave back in it", () => {
  const f = foeFight([{ key: "lizard", in: true }], [], { bars: 20 });
  const fed: FoeFight = { ...f, s: edit(f.s, (_es, c) => void Object.assign(c.foes![f.things[0]!]!, { ate: { money: 4, push: 4 } }), f.game) };
  const { after } = press(fed), { paid } = seen(after);
  const sum = paid!.pay + (paid!.tier?.n ?? 0) + (paid!.extra ?? []).reduce((n, x) => n + x.n, 0);
  expect(paid!.extra?.map((x) => x.n)).toContain(8);
  expect(sum).toBe(after.s.run.gold - fed.s.run.gold);
});

