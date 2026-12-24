// The one sign of a foe's own rule, on his plate from the first turn on (client/rule-signs.ts).
//
// Regression (a stranger, 2026-12-24): under each foe stood "4 more", read as four more foes, "and the rule that decides the
// fight lies in there". They laid Drive Home, 8 four times, on a Risen Stone: the card stuck and nothing happened; and they
// learned "Snaps back 6" by being hit.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FOE_KEYS } from "../../content/foes.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { glyphs } from "../glyphs.tsx";
import { ruleSign } from "../rule-signs.ts";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY, foeFigure } from "../shape.tsx";
import { FOE_WORDS, courseOf, encounterOf, foeSaid, wordsIn } from "../table.tsx";

const DESK: Size = { w: 1728, h: 934 }, PHONES: readonly Size[] = [{ w: 844, h: 390 }, { w: 667, h: 375 }];
function page(state: DelveState, size: Size): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  const b = boxFor(size, size.w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}
const plateOf = (markup: string, uid: number): string => markup.split(`data-marks-of="${foeFigure(uid)}"`)[1]!.split("</div>")[0]!;
const rulesOn = (plate: string): readonly string[] => [...plate.matchAll(/data-rule="([^"]*)"/g)].map((m) => m[1]!);
const lay = (s: DelveState, uid: number, at: number): DelveState => {
  const r = engine.step(s, KEY.lay(uid, at));
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

/** Every foe of the game whose rule changes nothing about her next card, and why. */
const NONE: { readonly [key: string]: string } = {
  noonman: "it digs her ore, which stands under it with its number once it has some",
};
/** One rule each, on two foes. */
const SAME: { readonly [key: string]: string } = { delver2: "delver", tender2: "tender", tor: "wolf" };

/** A foe alone on his first turn, with nothing laid. A Mender has somebody to get up, and a Standing Stone a ring. */
const alone = (key: string, hard: boolean): { readonly s: DelveState; readonly uid: number } => {
  const f = foeFight(key.startsWith("tender") ? [{ key: "wolf" }, { key }] : key === "ringstone" ? [{ key }, { key }] : [{ key }], [null], { hard, lit: true });
  return { s: { inner: f.s, row: [] }, uid: f.foes[key.startsWith("tender") ? 1 : 0]! };
};

describe("the one sign of a foe's rule", () => {
  it.each(FOE_KEYS)("%s: stands on his plate from the first turn, or he is one of those with none", (key) => {
    for (const hard of [false, true]) {
      const { s, uid } = alone(key, hard);
      const f = courseOf(engine.observe(s))!.foes.find((x) => x.uid === uid)!, asks = f.ask !== undefined || f.snaps > 0;
      for (const size of [DESK, ...PHONES]) {
        const plate = plateOf(page(s, size), uid);
        expect(rulesOn(plate).length, `${key} at ${size.w}: ${asks ? "a rule and no sign of it" : "a sign and no rule"}`).toBe(asks && NONE[key] === undefined ? 1 : 0);
        // Nothing on a plate announces that there is more, and where he stands and in what light is behind the pointer only.
        expect(plate.replace(/<[^>]*>/g, " "), key).not.toMatch(/more|\+\d/);
        expect(plate, key).not.toMatch(/data-mark="(front|lit|dark|night)"/);
      }
    }
  });

  it("is another for each rule, and drawn in the game's own glyphs", () => {
    const whose = new Map<string, string>();
    for (const key of FOE_KEYS) {
      const { s, uid } = alone(key, true), sign = rulesOn(plateOf(page(s, DESK), uid))[0];
      if (sign === undefined) continue;
      expect(glyphs[sign as keyof typeof glyphs], sign).toBeDefined();
      const rule = SAME[key] ?? key;
      expect(whose.get(sign) ?? rule, `${sign} says two rules`).toBe(rule);
      whose.set(sign, rule);
    }
    expect(whose.size).toBeGreaterThan(20);
  });

  it.each(FOE_KEYS)("%s: is explained with what he does next in 45 words at most", (key) => {
    for (const hard of [false, true]) {
      const { s, uid } = alone(key, hard), o = engine.observe(s), e = encounterOf(o.inner)!.enemies.find((x) => (x.uid as unknown as number) === uid)!;
      const f = courseOf(o)!.foes.find((x) => x.uid === uid)!;
      const own = ruleSign(f, { hard, elite: false, hp: e.hp, max: e.maxHp, ring: 2, ore: 3, signs: [] });
      if (own === null) continue;
      expect(own.tip.line.split(/(?<=[.!?])\s+/).length, own.tip.line).toBeLessThanOrEqual(2);
      expect(own.tip.line, key).not.toBe("");
      expect(wordsIn(`${own.tip.title} ${foeSaid(e.name, e.intent, false, false, e.moves, { rule: own.tip.line, has: "" }, e.enemy).line}`), key).toBeLessThanOrEqual(FOE_WORDS + 3);
    }
  });

  // As asked (2026-12-24): "15.5 px at least on a phone with four foes; what does not fit there is smaller plates' health bar, not the sign".
  it("is read at 15.5 px on a phone with four foes, inside its plate", () => {
    const f = foeFight([{ key: "stone", hp: 40 }, { key: "wolf" }, { key: "wolf" }, { key: "wolf" }], ["drive", "pick", "pick", null], { meadow: true, lit: true, len: 4 });
    const bare: DelveState = { inner: f.s, row: [] }, struck = lay(bare, f.uids[0]! as unknown as number, 3);
    for (const size of PHONES)
      for (const s of [bare, struck]) {
        const markup = page(s, size);
        for (const uid of f.foes) {
          const plate = plateOf(markup, uid), at = plate.search(/data-rule="|data-sign="sticks"/), px = Number(/font-size:([\d.]+)px/.exec(plate.slice(at))![1]);
          expect(at, `${uid} at ${size.w}`).toBeGreaterThan(0);
          expect(px, `${uid} at ${size.w}`).toBeGreaterThanOrEqual(15.5);
        }
      }
  });

  // As asked (2026-12-24): "a card laid that will stick shows ON HIM that it will ... The same for the wolf: the 6 it gives back
  // stands beside his blow as soon as a striking card lies with no wall to its left."
  it("says before the press what the row as laid makes of it, on him", () => {
    const f = foeFight([{ key: "stone", hp: 40 }], ["drive", null, null, null], { meadow: true, lit: true, len: 4 });
    const bare: DelveState = { inner: f.s, row: [] }, uid = f.foes[0]!, drive = f.uids[0]! as unknown as number;
    for (const size of [DESK, ...PHONES]) {
      expect(plateOf(page(bare, size), uid), `${size.w}`).toMatch(/data-rule="stuck"[^]*>0\/3</);
      expect(plateOf(page(lay(bare, drive, 3), size), uid), `${size.w}`).toMatch(/data-sign="sticks" data-sign-n="1\/3"/);
    }
  });
});
