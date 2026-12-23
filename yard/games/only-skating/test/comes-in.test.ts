// Whoever steps into a cleared room of Act 3 (content/act3.ts `swingsIn`).
import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { LEVEL, REGULAR, STEPS_IN } from "../content/level.ts";
import { fightOf } from "./helpers/fight.ts";
import { blockIs, foes, hitsOn, hp, lands, lined, viewOf } from "./helpers/proof.ts";

/** A Footsore Trooper's first hit, 5, as he steps in. */
const swingOf = (share: number): number => Math.round(5 * LEVEL[3].plain.hit * STEPS_IN * share);

it.each([["hard", swingOf(1)], ["regular", swingOf(REGULAR.hit)]] as const)("on %s, two troopers who step into the room she cleared hit the Block she lands with for %i each, and the sign and the landing's words say so before", (difficulty, swing) => {
  const s = blockIs(lined(fightOf(game, fight("a3-ditch"), Array.from({ length: 20 }, () => "ollie"), { act: 3, difficulty }), 9000), 10);
  expect(viewOf(s).nextSwing).toBe(2 * swing);
  expect(viewOf(s).lands[0]!.words).toContain(`Who steps in hits you for ${2 * swing}.`);
  expect(hitsOn(s, `land:${foes(s)[0]}`)).toEqual([2 * swing]);
  expect(hp(s) - hp(lands(s))).toBe(2 * swing - 10);
});
