// What a card picked on a phone shows of itself on each thing before he taps one. Regression (the picked card's look at 712
// by 300, 2026-12-22): Surprise! picked showed its noise, 1, on every thing, and never the 6 it did to the one tapped, for
// a finger rests over nothing before it taps. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts aim-phone

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { cloneState, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { pushInLine } from "../phone/play.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";

/** The drain's room with `kind` alone in the hand and picked, and the phone's page as it then draws. */
function picked(kind: KindKey, upgraded: boolean) {
  const s = cloneState(encounterState(game, { caseId: pieceCaseId({ key: "drain" }), difficulty: "regular", soured: false, deck: [kind, "surprise", "put_up_bars"].map((k, i) => ({ card: kindId(k as KindKey), upgraded: upgraded && i === 0 })), relics: [], flags: [], hp: 70 }, 4)) as BeastState;
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const p = s.screen.enc.piles;
  const all = [...p.hand.map((x) => x.uid), ...p.unseen];
  const uid = all.find((u) => s.run.deck[u]!.card === kindId(kind) && s.run.deck[u]!.tier === (upgraded ? 1 : 0))!;
  p.hand = [{ uid, paired: false }];
  p.unseen = all.filter((u) => u !== uid);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  store.send({ kind: "local", msg: { t: "aim", card: uid as unknown as number } });
  const box = boxFor({ w: 712, h: 300 }, "phone");
  if (!box.ok) throw new Error("no phone box");
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box }))).replace(/<title>[^<]*<\/title>/g, "");
  return { s, uid, page };
}

const plate = (page: string, uid: number): string => page.split(`data-thing-line="${thingFigure(uid)}"`)[1]!.split("data-line-chips")[0]!.split("data-thing-line")[0]!;

it("shows on each thing it can go to the Fright a tap there leaves on it, and rings it, for every aimed card", () => {
  let shown = 0;
  for (const kind of Object.keys(KINDS) as KindKey[])
    for (const upgraded of [false, true]) {
      if (KINDS[kind].aimed !== true) continue;
      const { s, uid, page } = picked(kind, upgraded);
      const o = engine.observe(s);
      const was = new Map(o.turn!.cage.things.map((t) => [t.uid, t.fright]));
      for (const l of o.legal) {
        if (l.action.t !== "play" || l.action.card !== uid || l.action.target === null || l.action.target === undefined) continue;
        const at = l.action.target as unknown as number;
        const r = step(game, s, l.action);
        if (!r.ok || r.state.screen.screen !== "encounter") continue;
        const then = engine.observe(r.state as BeastState).turn?.cage.things.find((t) => t.uid === at);
        if (then === undefined || o.turn!.previews[l.key as string]?.things[String(at)]?.atLeast === true) continue;
        expect(page, `${kind} on ${at}`).toContain(`data-aim-at="${thingFigure(at)}"`);
        if (then.fright === was.get(at)) continue;
        shown++;
        expect(plate(page, at), `${kind}${upgraded ? "+" : ""} on ${at}`).toContain(`→${then.fright}<`);
      }
    }
  expect(shown).toBeGreaterThan(40);
}, 540_000);

// Regression (Act 1 by finger, 2026-12-23): SCP-096's "→28" ran under its push, 13, in its line of 98.
it("keeps a thing's push out of its line where the numbers of the card held take its room", () => {
  const x = { fright: 19, nerve: 34, push: 13 };
  expect([pushInLine(98, x, null), pushInLine(98, x, 28), pushInLine(150, x, 28)]).toEqual([true, false, true]);
  expect(pushInLine(98, { fright: 1, nerve: 8, push: 4 }, 7)).toBe(true);
});
