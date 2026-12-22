// Dig on's control on the page after a fight (2026-12-22; digon.tsx), on a desk and on a phone: before each press it shows
// the ore it gives, how often it may still be pressed and who waits for it with the boss; the map then shows him.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { DIG_ON_KEY, digOnWords } from "../digon.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

const FORMS = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
const frames = script(null).frames;
const frame = (id: string): DelveState => structuredClone(frames.find((f) => f.id === id)!.save) as DelveState;

function page(s: DelveState, form: "desk" | "phone", size: { readonly w: number; readonly h: number }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** What the control shows, or null where it is not drawn. */
function shown(markup: string) {
  const control = /<button[^>]*data-dig-on="(\d)"[^>]*>.*?<\/button>/s.exec(markup);
  if (control === null) return null;
  const m = control[0];
  return {
    left: Number(control[1]),
    open: !/^<button[^>]* disabled/.test(m),
    dug: [...m.matchAll(/data-face-block="dug"/g)].length,
    ore: m.includes(">+1<") || m.includes("+1</span>"),
    who: /data-wait-hp="(\d+)"(?: data-wait-to="(\d+)")?/.exec(m)!.slice(1).map((x) => (x === undefined ? null : Number(x))),
  };
}

const press = (s: DelveState): DelveState => {
  const r = engine.step(s, DIG_ON_KEY as ActionKey);
  if (!r.ok) throw new Error("dig on was refused");
  return r.state;
};

describe("dig on's control", () => {
  it.each(FORMS)("on a %s, shows its ore, who waits for it and how often is left, before each press", (form, size) => {
    let s = frame("reward");
    const seen = [shown(page(s, form, size))];
    for (let i = 0; i < 3; i++) seen.push(shown(page((s = press(s)), form, size)));
    expect(seen).toEqual([
      { left: 3, open: true, dug: 0, ore: true, who: [16, null] },
      { left: 2, open: true, dug: 1, ore: true, who: [16, 35] },
      { left: 1, open: true, dug: 2, ore: true, who: [35, 54] },
      { left: 0, open: false, dug: 3, ore: false, who: [54, null] },
    ]);
  });

  it("says the same in words, and names itself to a reader of the page", () => {
    const s = frame("reward");
    expect(digOnWords(engine.observe(s).face!)).toBe("Take 1 bluesilver ore. Its noise wakes a Starving Wolf with 16 health, which waits with the Great Tor and steps in front of him on turn 2. You can do this 3 times here.");
    expect(digOnWords(engine.observe(press(s)).face!)).toBe("Take 1 bluesilver ore. The Starving Wolf waiting with the Great Tor comes with 35 health, not 16. You can do this twice more here.");
    expect(page(s, "desk", FORMS[0][1])).toContain('aria-label="Dig on: 1 bluesilver ore. A Starving Wolf (16 health) goes to wait with the Great Tor"');
  });

  it("is on no page but one after a fight won", () => {
    for (const id of ["opening", "run", FRAME.bossWaits]) expect(shown(page(frame(id), "desk", FORMS[0][1])), id).toBeNull();
  });
});
