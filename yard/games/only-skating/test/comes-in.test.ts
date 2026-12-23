// Whoever steps into a cleared room of Act 3 (content/act3.ts `swingsIn`).
import { expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { fightOf } from "./helpers/fight.ts";
import { blockIs, foes, hitsOn, hp, lands, lined } from "./helpers/proof.ts";

it.each([["hard", 12], ["regular", 7]] as const)("on %s, two troopers who step into the room she cleared hit the Block she lands with for %i each, and the screen says so before she lands", (difficulty, swing) => {
  const s = blockIs(lined(fightOf(game, fight("a3-lost"), Array.from({ length: 20 }, () => "ollie"), { act: 3, difficulty }), 9000), 10);
  const { ifCleared } = observe(game, s).screen as unknown as { readonly ifCleared: { readonly text: string } };
  expect(ifCleared.text).toContain(`${swing} damage`);
  expect(hitsOn(s, `land:${foes(s)[0]}`)).toEqual([swing, swing]);
  expect(hp(s) - hp(lands(s))).toBe(2 * swing - 10);
});
