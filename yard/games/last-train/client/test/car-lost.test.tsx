// A car taken off the train says why, and a boarded car's chip stands under its own car (early slice, verifier r1
// finding 7: the Brand Inspector's car 1 had its chip pushed out under the tender, beside Daisy's plate, and a turn
// later the car was gone with no cause on the screen; the Hangman's hook took a car the same way). And a fight won says
// what it paid (finding 6: the reward's page said nothing of the scrip, the healing or the flatcar).
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/car-lost.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { Block, Log } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { aspectOf } from "../art.tsx";
import { lostLine } from "../fight.tsx";
import { trainLayout } from "../layout.tsx";
import type { LtEvent, Shape } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { lostBy, slice, wonBy } from "../slice.tsx";

const mech = (ev: string, flatcar: number, card: number, n = 0): LtEvent => ({ e: "mech", by: TRAIN, ev, n, about: { block: flatcar - 1, card } }) as unknown as LtEvent;
const act = (label: string, children: Log<LtEvent>): Block<LtEvent> => ({ block: "enemyAct", label, children });

describe("a car the last step took off", () => {
  it("is read from the step's log with the foe whose act took it", () => {
    const log: Log<LtEvent> = [{ block: "turn", label: "", children: [act("The Brand Inspector", [mech("loose", 1, 7)]), act("Hook Car", [mech("hook", 4, 9)])] }, mech("couple", 2, 5)];
    expect(lostBy(log)).toEqual([
      { flatcar: 1, card: 7, how: "loose", by: "The Brand Inspector" },
      { flatcar: 4, card: 9, how: "hook", by: "Hook Car" },
    ]);
  });

  it("says how it went and where its card is", () => {
    expect(lostLine({ flatcar: 1, card: 7, how: "loose", by: "The Brand Inspector" }, "Headbutt")).toEqual({ title: "Flatcar 1: car lost", line: "The Brand Inspector knocked it loose: a hit got past your Block. Headbutt went to your discard pile." });
    expect(lostLine({ flatcar: 4, card: 9, how: "hook", by: "Hook Car" }, "Brace").line).toMatch(/^Hook Car hooked it off the back of the train\. Brace rides with the hook/);
  });
});

describe("a car's mark", () => {
  const fight = { inner: { screen: { view: "encounter" }, run: { act: 1, day: 2, hp: 50 } } } as unknown as Shape["obs"];
  const step = (action: unknown, shown: Log<LtEvent>) => ({ key: "k", action, before: fight, after: fight, shown, lines: [], ended: null }) as never;
  const lost = { flatcar: 1, card: 7, how: "loose" as const, by: "The Brand Inspector" };
  const local = { aim: null, rest: null, seamAt: 0, taken: [], lost: [lost] };

  it("stays through the turn it is seen in, a card played after it included", () => {
    expect(slice.onStep!(step({ t: "inner", action: { t: "play", card: 3, target: null } }, []), local).lost).toEqual([lost]);
  });

  it("goes at the whistle, and a new loss takes its place", () => {
    expect(slice.onStep!(step({ t: "inner", action: { t: "endTurn", payload: "" } }, []), local).lost).toBeUndefined();
    expect(slice.onStep!(step({ t: "inner", action: { t: "endTurn", payload: "" } }, [act("Hook Car", [mech("hook", 4, 9)])]), local).lost).toEqual([{ flatcar: 4, card: 9, how: "hook", by: "Hook Car" }]);
  });
});

describe("a boarded car's chip", () => {
  it("stands under its own car at every size, not under the tender", () => {
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1920, 1080]] as const) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`${w}x${h}`);
      const cars: Record<string, string> = { "1": ART.car("headbutt"), "2": ART.empty, "3": ART.empty, "4": ART.empty };
      const l = trainLayout(b.box, { flatcars: 4, cars, foes: [{ uid: 1, kind: "brand_inspector", place: { at: "aboard", flatcar: 1 } }] }, aspectOf);
      const car = l.cars[0]!;
      const mid = car.chip.x + car.chip.w / 2;
      expect(mid, `${w}x${h}`).toBeGreaterThanOrEqual(car.box.x);
      expect(mid, `${w}x${h}`).toBeLessThanOrEqual(car.box.x + car.box.w);
    }
  });
});

describe("a fight won", () => {
  const obs = (screen: unknown): Shape["obs"] => ({ inner: { screen } }) as unknown as Shape["obs"];
  const ev = (e: unknown): LtEvent => e as LtEvent;

  it("pays what its log says after the fight ends: the scrip, the healing, a Pick-up's flatcar", () => {
    const log: Log<LtEvent> = [
      ev({ e: "hp", unit: { unit: "player" }, delta: -5, after: 60, cause: "damage" }),
      ev({ e: "encounterEnded", result: "victory", way: null, turn: 4 }),
      ev({ e: "gold", delta: 15, after: 114 }),
      ev({ e: "hp", unit: { unit: "player" }, delta: 6, after: 66, cause: "heal" }),
      mech("pickUp", 1, 0, 5),
    ];
    expect(wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "reward" }), log)).toEqual({ fight: "Heelers", gold: 15, heal: 6, pickUp: 5 });
  });

  it("is no fight won on a step that stays in the fight or ends on a loss", () => {
    expect(wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "encounter" }), [])).toBeNull();
    expect(wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "over" }), [])).toBeNull();
  });
});
