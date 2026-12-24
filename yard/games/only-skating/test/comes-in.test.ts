// Whoever steps into a cleared room of Act 3 (content/act3.ts `swingsIn`).
import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { LEVEL, REGULAR, STEPS_IN } from "../content/level.ts";
import { fightOf } from "./helpers/fight.ts";
import { blockIs, foes, hitsOn, hp, lands, lined, viewOf } from "./helpers/proof.ts";

/** An Attendant's first hit, 6, as he steps in. */
const swingOf = (on: "regular" | "hard"): number => Math.round(6 * LEVEL[3].plain.hit * STEPS_IN[3][on] * (on === "hard" ? 1 : REGULAR.hit));

it.each([["hard", swingOf("hard")], ["regular", swingOf("regular")]] as const)("on %s, the one who steps into the room she cleared hits the Block she lands with for %i, and the sign and the landing's words say so before", (difficulty, swing) => {
  const s = blockIs(lined(fightOf(game, fight("a3-hook"), Array.from({ length: 20 }, () => "ollie"), { act: 3, difficulty }), 9000), 1);
  expect(viewOf(s).nextSwing).toBe(swing);
  expect(viewOf(s).lands[0]!.words).toContain(`Who steps in hits you for ${swing}.`);
  expect(hitsOn(s, `land:${foes(s)[0]}`)).toEqual([swing]);
  expect(hp(s) - hp(lands(s))).toBe(swing - 1);
});
