// The Devil in the moon: a hit on him counts nothing, once or twice by his light, what she does not use she keeps, and at
// half his health he puts the light out.

import { expect, it } from "vitest";
import { HARD } from "../../content/foes.ts";
import type { CardKey } from "../../content/keys.ts";
import { givenBy, turnAhead } from "../../mechanics/train/forecast.ts";
import type { Scene, Setting } from "../helpers/scene.ts";
import { scene } from "../helpers/scene.ts";

const butts = (n: number): CardKey[] => Array.from({ length: n }, () => "headbutt");
const night = (o: Setting): Scene => scene({ foes: "a3_devil_moon", ...o });
/** What a turn draws, and what a hand holds. */
const [DRAWS, FULL] = [5, 10];

// 24 December, a player: she kept nine cards, drew one, and nothing had said so. A look the same day: with ten cards kept a
// Highball said 3 cards, and none came.
it("says how many cards come up to the hand she keeps, and gives a Highball no card her hand has no room for", () => {
  for (let n = 0; n <= FULL; n++) {
    const after = night({ hand: butts(n) }).end();
    expect(after.said!.next.drawn, `${n} kept`).toEqual(n === 0 ? null : { n: after.hand.length - n, sure: true, full: n + DRAWS > FULL });
    const s = night({ hand: butts(n), cars: ["mail_car", "mail_car"] });
    const come = s.end({ lever: "highball" }).hand.length - Math.min(FULL, n + DRAWS);
    expect(givenBy(turnAhead(s.game, s.s, ":hb")!).draw, `${n} kept, a Highball`).toEqual({ n: come, sure: true });
  }
});

// 24 December, a stranger: END TURN and the Highball both promised half his health, and the pass after END TURN bought two dark
// turns, the second with a full hand and nothing to do, where the Highball bought one.
it("the light is out for one turn, whatever part of a turn's end takes him to half his health, and the page says so before", () => {
  const half = HARD.devil_moon.hp / 2;
  const hit = (s: Scene): number => s.foes[0]! - s.play("headbutt").foes[0]!;
  /** What a Headbutt takes off him on this turn and the next three. */
  const nights = (s: Scene): number[] => Array.from({ length: 4 }).reduce<{ s: Scene; hits: number[] }>((a) => ({ s: a.s.end(), hits: [...a.hits, hit(a.s)] }), { s, hits: [] }).hits;
  // Under the half moon a hit counts once.
  const once = hit(night({ draw: butts(5) }).end());
  const met = new Set<string>();
  for (const lever of ["end", "highball", "wide"] as const)
    for (let over = 1; over < 40; over += 2) {
      const s = night({ cars: ["headbutt", "headbutt", "headbutt"], draw: butts(10), foeHp: half + over }).end();
      const out = s.end({ lever });
      if (s.foes[0]! <= half || out.foes[0]! > half) continue;
      expect({ lever, over, hp: out.foes[0], light: out.said!.light, hits: nights(out) }).toEqual({ lever, over, hp: half, light: 0, hits: [0, once, 2 * once, 0] });
      met.add(`${lever}, ${s.end().foes[0]! > half ? "by the lever" : "by the next pass"}`);
    }
  expect([...met].sort()).toEqual(["end, by the next pass", "highball, by the lever", "highball, by the next pass", "wide, by the lever", "wide, by the next pass"]);
});
