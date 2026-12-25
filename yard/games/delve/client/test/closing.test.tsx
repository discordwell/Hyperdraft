// The dark drawing in, on the page (rule noise.draws-in; 2026-12-22, the players' reading: a fight that stood still for
// ever). The rule must be readable before it bites: each foe that must fall wears a mark with the turns until every foe
// gains Rise, and its words say how much and what stops it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import { NOISE } from "../../mechanics/types.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

function render(state: DelveState, form: "desk" | "phone" = "desk", phone = { w: 844, h: 390 }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = form === "phone" ? boxFor(phone, "phone") : boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** Caught Out's three foes after `still` Works that hurt none, the last of them woken by the noise. */
function after(still: number): DelveState {
  const deck = ["brace", "brace", "brace", "pick", "pick", "wall"].map((k) => ({ card: kindId(k as never) as never, upgraded: false, tier: 1 }));
  const inner = encounterState(game, { caseId: "delve_a1_tinker" as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
  if (inner.screen.screen !== "encounter") throw new Error("no fight");
  const noise = inner.screen.enc.mech![NOISE] as unknown as NoiseFight;
  noise.still = still;
  // As the noise brings one in: named in `came`, and with an arrival's origin (core `arrivalOrigin`), by which the rule tells him from the fight's own.
  const woken = inner.screen.enc.enemies.at(-1)!;
  Object.assign(woken, { origin: `t1p/${woken.enemy}#0` });
  noise.came = [{ uid: woken.uid as unknown as number, level: 1 }];
  return { inner, row: [] };
}

const marks = (page: string): number => page.split('data-mark="closing"').length - 1;

describe("the dark drawing in, on the page", () => {
  it("shows nothing until three turns before, then a mark on each foe that must fall, with the turns and the words", () => {
    expect(marks(render(after(2)))).toBe(0);
    const page = render(after(4));
    expect(marks(page), "the fight's own two, never the one the noise woke").toBe(2);
    expect(page).toContain(html("None of the fight's own foes has fallen or lost a quarter of its health in 4 turns. In 2 turns the dark draws in: every foe gains Rise 1, then twice as much each turn, until one has. Take 4 more health off this one and it stops."));
  });

  it("says how much comes next once it runs", () => {
    expect(render(after(8))).toContain(html("Next turn the dark draws in: every foe gains Rise 8, then twice as much each turn, until one has."));
  });

  it("is on a phone's page too", () => {
    const page = render(after(4), "phone");
    expect(marks(page)).toBe(2);
    expect(page).toContain("In 2 turns the dark draws in");
    // On the smallest too it is seen without a press, whatever else its foe's line leaves out (2026-12-23).
    for (const [w, h] of PHONE_GRID) expect(marks(render(after(4), "phone", { w, h })), `${w}x${h}`).toBeGreaterThanOrEqual(1);
  });
});
