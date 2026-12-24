// The number of a blow stands where it is read (numbers.tsx). Regressions (filmed, 2026-12-23): it stood small on a dog's
// belly and on the engine's red wheels, and on a phone over what the foe meant to do. So at a desk's sizes and a phone's,
// with foes ahead, alongside and aboard, the number of any blow on anyone stands over the middle of its body, clear of
// every plate, of what every foe means to do, and, for one beside the train, of the train.

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { chipsAt } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { chipBox, trainLayout } from "../layout.tsx";
import { NUMBER_MS, bodiesOf, numberPx, numbers, standsAt } from "../numbers.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import type { FoePlace, LayoutInput, TrainLayout } from "../shape.tsx";
import { ART, FIG } from "../shape.tsx";

const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const FIGHTS: Readonly<Record<string, readonly (readonly [string, FoePlace])[]>> = {
  dogs: [["heeler", { at: "alongside" }], ["heeler", { at: "alongside" }]],
  gandies: [["gandy_dancer", { at: "ahead" }], ["gandy_dancer", { at: "ahead" }]],
  bull: [["yard_bull", { at: "ahead" }]],
  hangman: [["hangman", { at: "alongside" }], ["hook_car", { at: "alongside" }]],
  aboard: [["outrider", { at: "alongside" }], ["rustler", { at: "aboard", flatcar: 1 }]],
};
const SIZES = [{ form: "desk", w: 1728, h: 934 }, { form: "desk", w: 1280, h: 800 }, { form: "phone", w: 844, h: 390 }, { form: "phone", w: 932, h: 430 }] as const;

function layoutAt(s: (typeof SIZES)[number], foes: (typeof FIGHTS)[string]): TrainLayout {
  const b = boxFor({ w: s.w, h: s.h }, s.form, true);
  if (!b.ok) throw new Error("no box");
  const input: LayoutInput = { flatcars: 4, cars: { "1": ART.car("headbutt"), "2": ART.car("brace"), "3": ART.empty, "4": ART.empty }, foes: foes.map(([kind, place], i) => ({ uid: i + 1, kind, place })) };
  return s.form === "phone" ? phoneTrainLayout(b.box, input, aspectOf) : trainLayout(b.box, input, aspectOf);
}

describe("the number of a blow", () => {
  it("stands over who was hit, and never on what a foe means to do, a plate or the train's wheels", () => {
    for (const s of SIZES)
      for (const [name, foes] of Object.entries(FIGHTS)) {
        const l = layoutAt(s, foes);
        const intents = l.foes.map((f) => (f.intent.w === undefined ? chipsAt(f.intent, 2, s.form === "phone" ? 44 : 48) : chipsAt(f.intent, 1, f.intent.w)));
        const plates = [l.hero.plate, ...l.foes.map((f) => f.plate)];
        const bodies = bodiesOf(l), train = bodies.filter((b) => b.rides && !l.foes.some((f) => f.id === b.who)).map((b) => b.body);
        const room = { x: 6, y: l.bar.h + 4, w: l.stage.w - 12, h: l.bandTop - l.bar.h - 8 };
        for (const { who, body, rides } of bodies.filter((b) => b.who === FIG.hero || l.foes.some((f) => f.id === b.who)))
          for (const n of [3, 9, 18, 40]) {
            const keeps = [...intents, ...plates, ...l.cars.slice(0, 2).map((c) => chipBox(c.chip))];
            const at = (taken: readonly Rect[]): Rect => standsAt({ of: "hit", n, high: s.h }, body, room, keeps, rides ? [] : train, taken);
            const r = at([]), said = `${n} on ${who} in ${name} at ${s.w}x${s.h}`;
            for (const k of [...keeps, ...(rides || s.form === "phone" ? [] : train)]) expect(meet(r, k), `${said}, clear of ${JSON.stringify(k)}`).toBe(false);
            expect(r.y + r.h / 2, said).toBeLessThan(body.y + body.h * 0.5);
            // The next on the same figure stands beside it.
            expect(meet(at([r]), r), `the next ${said}`).toBe(false);
          }
      }
  });

  it("is as large as the blow, on a phone too, and is gone by 700", () => {
    expect([2, 9, 20, 45].map((n) => numberPx("hit", n, 934))).toEqual([34, 44, 60, 84]);
    expect(numberPx("hit", 2, 390)).toBeGreaterThanOrEqual(20);
    expect(numbers.stands).toBe(NUMBER_MS.gone);
  });
});
