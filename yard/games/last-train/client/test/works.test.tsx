// The numbers over the carriages as the fight's page draws them (client/ahead.tsx `CarriageWork`): full for what a
// carriage does if it works now, hollow behind it for what it does as the next turn starts where that is another. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/works.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { layPayload } from "../../mechanics/train/lays.ts";
import { WORK_ROW, aheadWith, workOf } from "../ahead.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { DROP, ZONE } from "../shape.tsx";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { laysOf } from "../table.tsx";

const boxes = (["desk", "phone"] as const).map((form) => {
  const r = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form, true);
  if (!r.ok) throw new Error(`no ${form}`);
  return { form, box: r.box };
});

/** The fight's page, with its details shown or not. */
function drawn(s: LtState, box = boxes[0]!.box, details = true): string {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  void store.send({ kind: "local", msg: { t: "details", on: details } } as never);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: store.getSnapshot().model, send: sendOf(store) } as never)));
}
/** The numbers over the carriages, by carriage: "hit 2", and "hit 2 then 3" with a hollow one behind. */
function over(s: LtState, box = boxes[0]!.box): Record<string, string[]> {
  const works = [...drawn(s, box).matchAll(/data-work="(\d+)"(.*?)(?=data-work="|$)/gs)];
  return Object.fromEntries(works.map(([, at, rest]) => {
    const chips = [...rest!.matchAll(/data-work-kind="(\w+)"(.*?)(?=data-work-kind="|$)/gs)].map(([, kind, chip]) => {
      const now = /data-now="[^"]*"[^>]*>([^<]*)/.exec(chip!)?.[1];
      const then = /data-then="[^"]*"[^>]*>([^<]*)/.exec(chip!)?.[1];
      return [kind, now ?? "-", ...(then === undefined ? [] : [`then ${then}`])].join(" ");
    });
    return [at, chips];
  }));
}

const started = (key: FightKey, deck: readonly CardKey[], flatcars = 5): GameState => fightStart(game, { caseId: fight(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: [], hp: 60, maxHp: 80, flatcars, seed: 11 });
/** These cards coupled from the front, out of wherever they are, and the cows on each. */
function coupled(s: GameState, cars: readonly CardKey[], cows: readonly number[] = []): LtState {
  const inner = edit(s, (es, t) => {
    const { piles } = es.enc;
    for (const [i, k] of cars.entries()) {
      const { uid } = Object.values(es.run.deck).find((c) => c.card === card(k) && !Object.values(t.cars).includes(c.uid))!;
      for (const p of ["hand", "unseen", "window", "discard"] as const) (piles[p] as unknown[]).splice(0, piles[p].length, ...(piles[p] as readonly unknown[]).filter((x) => (typeof x === "object" ? (x as { uid: number }).uid : x) !== uid));
      piles.exhausted.push(uid);
      t.cars[String(i + 1) as never] = uid;
      t.order.push(uid);
      if ((cows[i] ?? 0) > 0) t.cows[String(uid)] = cows[i]!;
    }
  }, game);
  return { inner, seam: [] };
}
const uidOf = (s: LtState, k: CardKey): number => Object.values(s.inner.run.deck).find((c) => c.card === card(k))!.uid;

describe("the number over a carriage on the page", () => {
  // Regression (a stranger's run, 2026-12-24): "5 over a Headbutt that hits for 2, 2 over a Cowhand that hits for 10": this
  // turn's work and the next's stood there in one sum, less what Block and the last of a foe's health took of it.
  it("says what each hits for, whatever Block and health the foes have", () => {
    const s = coupled(started("a1_paint", ["headbutt", "cowhand", "brace", "headbutt", "headbutt", "brace", "brace", "brace"]), ["headbutt", "cowhand", "brace"], [0, 3]);
    const thin: LtState = { ...s, inner: edit(s.inner, (es) => {
      for (const e of es.enc.enemies) [e.hp, e.block] = [2, 3];
    }, game) };
    for (const { form, box } of boxes) for (const x of [s, thin]) expect(over(x, box), form).toEqual({ "1": ["hit 2"], "2": ["hit 5"], "3": ["guard +2"] });
  });

  it("puts the number of the turn after behind it, hollow, only where that is another", () => {
    const s = coupled(started("a1_paint", ["headbutt", "cowhand", "overtime", "headbutt", "headbutt", "brace", "brace", "brace"]), ["headbutt", "cowhand", "overtime"]);
    expect(over(s)).toEqual({ "1": ["hit 2"], "2": ["hit 2 then 3"] });
  });

  it("speaks the same of the card held over a carriage as once it lies there", () => {
    const s = coupled(started("a1_paint", ["headbutt", "cowhand", "brace", "headbutt", "headbutt", "brace", "brace", "brace"]), ["headbutt"]);
    const uid = uidOf(s, "cowhand");
    const inHand: LtState = { ...s, inner: edit(s.inner, (es) => {
      const { piles } = es.enc;
      if (!piles.hand.some((h) => h.uid === uid)) piles.hand.push({ uid, paired: false } as never);
      for (const p of ["unseen", "window"] as const) piles[p] = piles[p].filter((x) => x !== uid);
    }, game) };
    const lay = { card: uid, flatcar: 2 };
    const held = aheadWith(client.engine.observe(inHand).fight!, { lever: "end", lay })!;
    expect(workOf(held, uid)).toEqual([{ glyph: "hit", text: "2", then: "3" }]);
    const r = client.engine.step(inHand, `mech:train:${layPayload(lay)}` as never);
    if (!r.ok) throw new Error(r.reason);
    expect(over(r.state)).toEqual({ "1": ["hit 2"], "2": ["hit 2 then 3"] });
  });

  // Regression (a look at a phone, 2026-12-24): the foe who goes for the largest number had the sign of its blow under that
  // very number, for both stand at the carriage's foot there.
  it("stands beside the sign of the blow that comes at the carriage, on a phone, and never on it", () => {
    const s = coupled(started("a1_heelers", ["headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "brace", "brace"]), ["brace", "headbutt"]);
    const nips = edit(s.inner, (es) => {
      const e = es.enc.enemies[1]!;
      e.intent = { action: game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.name === "Nip the Heels")!.id, hesitate: false };
    }, game);
    const html = drawn({ ...s, inner: nips }, boxes[1]!.box);
    const placed = (name: string): { readonly left: number; readonly by: string } => {
      const style = new RegExp(`${name}="2"[^>]*style="([^"]*)"`).exec(html)![1]!;
      return { left: Number(/left:([\d.]+)px/.exec(style)![1]), by: /translate\((-?\d+)(?:%|,)/.exec(style)![1]! };
    };
    const [work, blow] = [placed("data-work"), placed("data-struck")];
    expect([work.by, blow.by]).toEqual(["-100", "0"]);
    expect(blow.left - work.left).toBeGreaterThanOrEqual(3);
  });

  // Regression (by finger at 844 by 390, 2026-12-24): what a card would do on the carriage it was carried to stood at that
  // carriage's foot, under the finger that carried it.
  it("stands over the carriage a finger carries a card to, and at its foot once it lies there, on a phone", () => {
    const s = coupled(started("a1_paint", ["headbutt", "cowhand", "brace", "headbutt", "headbutt", "brace", "brace", "brace"]), ["headbutt"]);
    const legal = client.engine.legal(client.engine.observe(s));
    const { uid, key } = Object.values(s.inner.run.deck).flatMap((c) => (c.card === card("headbutt") ? laysOf(legal, c.uid).flatMap((x) => (x.flatcar === 2 ? [{ uid: c.uid, key: x.key }] : [])) : []))[0]!;
    const { box } = boxes[1]!;
    const place = (html: string) => {
      const style = /data-work="2"[^>]*style="([^"]*)"/.exec(html)![1]!;
      return { top: Number(/top:([\d.]+)px/.exec(style)![1]), up: style.includes("translate(-50%, -100%)") };
    };
    drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: DROP.flatcar(2) });
    handNow.set({ uid, by: "drag", over: DROP.flatcar(2), key, marked: [] });
    const held = place(drawn(s, box, false));
    drags.set(null), handNow.set(null);
    const r = client.engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    const laid = place(drawn(r.state, box));
    expect([held.up, laid.up]).toEqual([true, false]);
    // Clear of the bar above it, one row high, and of the finger on the carriage's picture below.
    expect(held.top - WORK_ROW).toBeGreaterThanOrEqual(48);
    expect(laid.top - held.top).toBeGreaterThan(44);
  });

  // Regression (a stranger's look by finger, 2026-12-24): with DETAILS on, its line in the sky over the engine sent the number
  // of a card held over the fourth carriage to that carriage's foot, under the finger, with the sky over it free.
  it("stands over a carriage the working's line does not reach, with the details on", () => {
    const s = coupled(started("a1_heelers", ["rivet_gun", "headbutt", "headbutt", "brace", "brace", "brace", "brace", "brace"]), ["rivet_gun", "headbutt", "headbutt"]);
    const legal = client.engine.legal(client.engine.observe(s));
    const { uid, key } = Object.values(s.inner.run.deck).flatMap((c) => (c.card === card("brace") ? laysOf(legal, c.uid).flatMap((x) => (x.flatcar === 4 ? [{ uid: c.uid, key: x.key }] : [])) : []))[0]!;
    drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: DROP.flatcar(4) });
    handNow.set({ uid, by: "drag", over: DROP.flatcar(4), key, marked: [] });
    const html = drawn(s, boxes[1]!.box);
    drags.set(null), handNow.set(null);
    const line = /data-region="comes"[^>]*style="[^"]*left:([\d.]+)px;top:([\d.]+)px/.exec(html)!.slice(1).map(Number);
    const number = /data-work="4"[^>]*style="[^"]*left:([\d.]+)px;top:([\d.]+)px;transform:([^;]*);/.exec(html)!;
    // The line does stand in the sky, over what is left of the fourth carriage.
    expect(line[1]).toBeLessThan(Number(number[2]));
    expect(line[0]).toBeLessThan(200);
    expect(number[3]).toBe("translate(-50%, -100%)");
  });
});
