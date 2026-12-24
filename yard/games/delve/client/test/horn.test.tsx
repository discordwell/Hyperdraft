// The horn is one sign with one meaning: how many more a foe calls, or a room cleared brings. Regression (2026-12-23, the
// audit of the signs): it carried the HEALTH of one on his way, of one who waits with the boss and of the sleeper woken
// (34, 26), and a COUNT when a foe calls ("Arrives 1"), and a second horn meant "Calls". A foe's health wears the heart.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { SIGN, signsListed, signsOn } from "../signs.tsx";
import { glyphs } from "../glyphs.tsx";
import { script } from "./scripted.ts";

const FORMS = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
/** The most any foe or cleared room brings in at once is far under the least health a foe comes with. */
const MOST = 5;

function page(save: unknown, form: "desk" | "phone", size: { readonly w: number; readonly h: number }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(save) as never);
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** Each sign on a page with the text that follows it, up to the next sign. */
const signs = (markup: string): readonly { readonly glyph: string; readonly then: string }[] =>
  [...markup.matchAll(/<svg[^>]*data-glyph="([\w-]+)"[^>]*>.*?<\/svg>([^]*?)(?=<svg|$)/gs)].map((x) => ({ glyph: x[1]!, then: x[2]!.replace(/<[^>]*>/g, " ").trim() }));
/**
 * The sign right before a foe's health, for each place that shows it of one who is not standing there yet: asleep, on his way,
 * waiting with the boss or in the next fight. One asleep, or on his way, may have it in his words alone (2026-12-24): then
 * there is none.
 */
const beforeHealth = (markup: string): readonly (string | undefined)[] =>
  [...markup.matchAll(/data-(waiting|den|wait-hp)="([^"]+)"/g)].flatMap((m) => {
    const from = markup.slice(m.index), signs = (s: string) => [...s.matchAll(/data-glyph="([\w-]+)"/g)].map((x) => x[1]);
    if (m[1] !== "waiting") return signs(from.slice(0, 20_000)).slice(0, 1).filter((s) => s !== "asleep");
    const number = from.indexOf(`data-value-of="${valueField.hp(m[2]!)}"`);
    return number < 0 ? [] : signs(from.slice(0, number)).slice(-1);
  });

describe("the horn and the heart", () => {
  it.each(FORMS)("on a %s, no health of a foe is drawn with the horn on any page, and a horn's number is how many come", (form, size) => {
    const seen = { horns: 0, healths: 0 };
    for (const f of script(null).frames) {
      if (f.save === null) continue;
      const markup = page(f.save, form, size);
      for (const s of signs(markup)) {
        if (s.glyph !== "arrive") continue;
        // The Horn-blower's own sign where he calls nobody (rule-signs.ts).
        if (!/^\d/.test(s.then)) {
          expect(markup, f.id).toContain('data-rule="arrive"');
          continue;
        }
        const n = Number(/^\d+/.exec(s.then)?.[0]);
        expect(n, `${f.id}: a horn, then "${s.then.slice(0, 40)}"`).toBeGreaterThanOrEqual(1);
        expect(n, `${f.id}: a horn, then "${s.then.slice(0, 40)}"`).toBeLessThanOrEqual(MOST);
        seen.horns++;
      }
      const at = beforeHealth(markup);
      expect(at, f.id).toEqual(at.map(() => "health"));
      seen.healths += at.length;
    }
    expect(seen.horns).toBeGreaterThan(0);
    expect(seen.healths).toBeGreaterThan(3);
  });

  it("is one drawing, and counts a foe's calls into one number", () => {
    expect(Object.values(glyphs).filter((g) => g.title === "Calls")).toEqual([glyphs[SIGN.calls.glyph]]);
    const call = { foe: 1, kind: "calls", on: { foe: 1 } } as const, names = { foe: () => "The King", thing: () => "" };
    expect(signsListed(signsOn([call]).foe.get(1), names)).toMatchObject([{ glyph: "arrive", n: 1, line: "The King calls another in." }]);
    expect(signsListed(signsOn([call, call]).foe.get(1), names)).toMatchObject([{ glyph: "arrive", n: 2, line: "The King calls 2 more in." }]);
  });
});
