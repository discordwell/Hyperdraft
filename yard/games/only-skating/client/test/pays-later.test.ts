// A trick's pay that comes at a later stop stands on every page its fight pays, in words, and on no other fight's.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/pays-later.test.ts

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { endTurn, fightOf, read } from "../../test/helpers/fight.ts";
import { lineFor, unhurt } from "../../test/helpers/spots.ts";
import { STARTER } from "../../content/keys.ts";
import { engine } from "../engine.tsx";
import { laterOf } from "../slice.tsx";

const screen = (s: GameState) => ({ screen: engine.observe(s).screen }) as Parameters<typeof laterOf>[0]["before"];

it("says what the Pressed Men pay at the Pay Wagon on the page the fight pays, and on the pages after it", () => {
  const open = unhurt(fightOf(game, fight("a1-sacks"), STARTER, { act: 1, hp: 60 } as never));
  const him = read(game, open).enc.enemies.find((e) => String(e.enemy) === "sergeant")!;
  const s = lineFor(open, him.hp);
  const out = endTurn(game, s, `land:${him.uid as number}`);
  const said = laterOf({ before: screen(s), after: screen(out.state), shown: out.events as never }, {});
  expect(said).toBe("2 men fewer at the Pay Wagon");
  expect(laterOf({ before: screen(out.state), after: screen(out.state), shown: [] }, { later: said }), "the next page it pays").toBe(said);
  expect(laterOf({ before: screen(out.state), after: screen(s), shown: [] }, { later: said }), "the fight after").toBeNull();
});
