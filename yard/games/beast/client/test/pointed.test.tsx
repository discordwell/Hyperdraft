// The numbers on the cards of the hand (as asked, 2026-12-24): each is what lands, a trophy's in it, in the colour of more
// or of less than the card prints; and while a thing is pointed at, what lands on that thing (engine.tsx `pointedAt`).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { HIM } from "../aim.ts";
import { engine, pointedAt } from "../engine.tsx";
import type { BeastObs, BeastState } from "../shape.tsx";
import { ChipNumber } from "../phone/marks.tsx";
import { cageOf, encounterOf, faceOf, handNumbers } from "../table.tsx";

const HAND: readonly KindKey[] = ["surprise", "selfie", "hello", "put_up_bars", "unboxing"];

/** Two things that ask nothing with these cards in the hand, and three Chills on the second of them. */
function fight(trophies: readonly TrophyKey[] = []): FoeFight {
  const f = foeFight(["monitor", "monitor"], HAND, { trophies });
  return { ...f, s: edit(f.s, (_es, c) => void (famOf(c, "dread").creep[String(f.things[1])] = { "-1": 3 }), f.game) };
}
const cardAt = (o: BeastObs, f: FoeFight, k: KindKey) => encounterOf(o)!.hand.find((c) => (c.uid as unknown as number) === (f.hand[HAND.indexOf(k)] as unknown as number))!;
const face = (o: BeastObs, f: FoeFight, k: KindKey) => faceOf(cardAt(o, f, k), undefined, o);
/** The first number in a card's words. */
const says = (o: BeastObs, f: FoeFight, k: KindKey): number => Number(/\d+/.exec(cardAt(o, f, k).text)![0]);
const fright = (o: BeastObs, uid: number): number => ((t) => t.fright + t.panic)(cageOf(o)!.things.find((t) => t.uid === uid)!);

describe("the numbers on the cards of the hand", () => {
  it("while a thing is pointed at are what lands on that thing, on the cards he can aim there, and go back when it is left", () => {
    const f = fight(), s = f.s as BeastState, o = engine.observe(s), on = f.things[1] as unknown as number, bare = f.things[0] as unknown as number;
    const at = pointedAt(o, on);
    expect([says(o, f, "surprise"), says(at, f, "surprise")]).toEqual([6, 9]);
    for (const k of ["surprise", "selfie"] as const) {
      const key = o.legal.map((l) => l.key as string).find((x) => x.startsWith(`play:${cardAt(o, f, k).uid}`) && (x.endsWith(`:e${on}`) || !x.includes(":e")))!;
      const after = engine.step(s, key as ActionKey);
      if (!after.ok) throw new Error(after.reason);
      expect([k, says(at, f, k)]).toEqual([k, fright(engine.observe(after.state), on) - fright(o, on)]);
    }
    expect(cardAt(at, f, "put_up_bars").text).toBe(cardAt(o, f, "put_up_bars").text);
    // On the one with nothing on it, and with none pointed at, the hand reads as it did.
    expect(HAND.map((k) => cardAt(pointedAt(o, bare), f, k).text)).toEqual(HAND.map((k) => cardAt(o, f, k).text));
    expect(pointedAt(o, null)).toBe(o);
    // Nor is he a thing of the room: with the pointer on himself the hand reads as it did.
    expect(pointedAt(o, HIM)).toBe(o);
  });

  // Regression (two players by mouse, 2026-12-25): a card for the whole room is let go over the cage, and there it said "Frighten every loose thing 2" where it landed 4.
  it("of a card for every loose thing are the same wherever he points", () => {
    const f = foeFight([{ key: "monitor", in: true }, "monitor", "monitor"], ["hello", "conga_line", "surprise"], { bars: 40 }), g = { ...f, s: edit(f.s, (_es, c) => void (famOf(c, "dread").creep[String(f.things[2])] = { "-1": 3 }), f.game) };
    const o = engine.observe(g.s as BeastState), words = (x: BeastObs) => encounterOf(x)!.hand.slice(0, 2).map((c) => c.text);
    for (const on of [...f.things.map(Number), HIM]) expect(words(pointedAt(o, on)), String(on)).toEqual(words(o));
    // The one in the cage can't be aimed at, so an aimed card says nothing of it either.
    expect(encounterOf(pointedAt(o, Number(f.things[0])))!.hand[2]!.text).toBe(encounterOf(o)!.hand[2]!.text);
  });

  it("puts nothing else on the page: the pointed page is the same but for the hand's words and numbers", () => {
    const f = fight(), o = engine.observe(f.s as BeastState), at = pointedAt(o, f.things[1] as unknown as number);
    const rest = ({ numbers: _, screen, ...x }: BeastObs) => ({ ...x, screen: { ...screen, hand: null } });
    expect(rest(at)).toEqual(rest(o));
  });

  it("wear the colour of more where a trophy is in them, with no second number, in the words and on the chips", () => {
    const f = fight(["foam_finger"]), o = engine.observe(f.s as BeastState), up = face(o, f, "surprise");
    expect([up.text, up.was]).toEqual(["Frighten a thing 8. Loud 1.", { text: "Frighten a thing 6. Loud 1.", cost: 1, now: true }]);
    const chip = handNumbers(o, cardAt(o, f, "surprise") as never)[0]!;
    expect([chip.n, chip.by]).toEqual([8, "more"]);
    expect(renderToStaticMarkup(createElement(ChipNumber, { x: chip }))).toBe('<span class="card-now" data-by="more">8</span>');
    // One that is as it is printed wears none.
    expect(face(o, f, "put_up_bars").was).toBeUndefined();
  });
});
