// Foes beside the train as the stage carries them: what strangers saw in films of 25 December, one test for each.

import { expect, it } from "vitest";
import type { StageFigure } from "../../../../packages/shell/src/game.ts";
import { aspectOf } from "../art.tsx";
import { comesDownOn } from "../heard.ts";
import { trainLayout } from "../layout.tsx";
import { AtRest } from "../rail/at-rest.ts";
import { Bearing } from "../rail/bearing.ts";
import FOES from "../rail/foes.json" with { type: "json" };
import { gaitOf } from "../rail/ride.ts";
import { figuresOf } from "../scene.tsx";
import type { FoePlace } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";
import { boxAt } from "./page-at.tsx";

const still = { dx: 0, dy: 0, turn: 0, breathes: true, value: 1 } as const;
const foe = (id: string, kind: string, x: number): StageFigure => ({ id, art: `enemy/${kind}`, faces: "left", feet: { x, y: 600 }, height: 200, weight: "small", kind: "fighter", dark: false });

// 24 December, a film: the Heeler, thrown on his back, was on his legs again from one frame to the next. 25 December, a
// stranger: a man and a rider came down from the same blow without a sound.
it("whoever a hard blow throws comes down on its feet once, and is heard to", () => {
  const thrown = Object.keys(FOES).filter((k) => ![null, "wheels", "air"].includes(gaitOf(`enemy/${k}`)) && SIZES[`char.${k}.idle`] !== undefined && SIZES[`char.${k}.hit`] !== undefined);
  expect(thrown.length).toBeGreaterThan(3);
  for (const kind of thrown) {
    const f = foe("e1", kind, 1000), bearing = new Bearing(), lands: number[] = [];
    bearing.struck({ beat: "hit", who: "e1", amount: 9, blocked: false, by: null }, f, 0, { strides: true });
    let up = 0;
    for (let t = 0; t < 2000; t += 8) {
      const c = bearing.carry(f, still, t, [f]);
      if (c.dy < 0) up = t;
      if (bearing.comesDown(f, 0, t, true)) lands.push(t);
      if (t === 0 || t > 1900) expect([c.dy, c.tall ?? 1], kind).toEqual([0, 1]);
    }
    expect(up, `${kind}: off the ground`).toBeGreaterThan(0);
    expect(lands.map((t) => Math.abs(t - up) < 24), `${kind}: down as he is drawn down`).toEqual([true]);
    expect(comesDownOn(kind), kind).not.toBeNull();
  }
});

// 25 December, a stranger: the second of two Brand Hands turned round, his torch in his other hand, every few seconds while nothing happened.
it("each of two alike keeps the way he stands while nothing is done to him", () => {
  const foes = [1, 2].map((uid) => ({ uid, kind: "brand_hand", place: { at: "alongside" } as FoePlace }));
  const men = figuresOf(trainLayout(boxAt({ w: 1728, h: 934 }, "desk"), { flatcars: 3, cars: {}, foes }, aspectOf), foes).filter((f) => /^e\d$/.test(f.id));
  const rest = new AtRest();
  rest.stand(men);
  const ways = men.map((f) => [...new Set(Array.from({ length: 2000 }, (_, i) => rest.carry(f, still, 16 * i, 6 * i).about === true))]);
  expect(ways).toEqual([[false], [true]]);
});

// 25 December, a stranger: one going home behind his mate was drawn in front of him, his shadow on the row he had left.
it("one that goes home past his mate goes behind him, on the ground he is drawn on", () => {
  for (const kind of ["heeler", "outrider"]) {
    const bearing = new Bearing(), [me, mate] = [foe("e2", kind, 1000), foe("e1", kind, 600)];
    bearing.saw("e2", 600, 600);
    let behind = 0;
    for (let x = 600; x <= 1000; x += 5) {
      const { dy, beyond = 0 } = bearing.carry(me, still, 0, [mate, me]);
      behind = Math.min(behind, dy);
      bearing.saw("e2", x, 600 + dy);
      expect(Math.abs(beyond + dy), `${kind} at ${x}`).toBeLessThan(1);
    }
    expect(behind, kind).toBeLessThan(-0.4 * mate.height);
  }
});
