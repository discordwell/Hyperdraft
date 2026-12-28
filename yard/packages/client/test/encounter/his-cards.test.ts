// The cards the Other Mr. Sloane plays at you (docs/yard/four-dollars/fights.md, 58) lie before him, as many as he plays, large enough to read.

import { beforeAll, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { endTurnPlan, legalActions, observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import { faceUpAt, laidOut } from "../../src/encounter/FaceUp.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { sessionAt } from "../truth/held.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame, render } from "./helpers.ts";

const HIM = "the_other_mr_sloane";
const at = (s: GameState) => {
  const { store } = testStore();
  store.load(sessionAt(noir, s));
  store.timeline.finish();
  return { store, laid: (f = frameAt(1728, 934)) => encounterModel(store.getSnapshot(), f, noir.content)! };
};

beforeAll(assets);

// Regression (somebody new to him, 2026-12-24): three cards lay before him where he played two.
it("the page lays out just those he plays, and says of each what it does", () => {
  const s = end(noir, firstTurnState(noir, HIM, { hard: true, cards: ["haymaker", "duck", "sleeve_card", "case_file", "jab", "flurry", "bad_temper"] })), { store, laid } = at(s), { plays } = endTurnPlan(noir, s, "")!.actors[0]!;
  expect(plays!.length).toBeGreaterThan(1);
  expect(laidOut(laid())).toEqual(plays);
  for (const says of ["data-face-up", "data-does"]) expect(render(store).split(`${says}="`).length - 1, says).toBe(plays!.length);
});

// Regression (somebody new to him, 2026-12-24): on the last step you stood so near him that his cards lay at not half their
// size for the rest of the fight, "CONNECTIO / NS" on one of them.
it("they lie as large on the last step as on the first", () => {
  const wide = (s: GameState) => [frameAt(1728, 934), phoneFrame()].map((f) => faceUpAt(at(s).laid(f))[0]!.rect.w);
  const onTheLast = (s: GameState) => { const { screen } = observe(noir, s); return screen.view === "encounter" ? screen.beats[1]!.steps[0]!.placed : 1; };
  // Every turn as much as may be goes on the case, until some of it is on throwing him out.
  const longest = (s: GameState) => legalActions(noir, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload.split(",").filter(Boolean).map(Number)] : [])).reduce((a, b) => (b.length > a.length ? b : a), []);
  let s = structuredClone(firstTurnState(noir, HIM, { hard: true, cards: Array.from({ length: 48 }, (_, i) => (i % 2 === 0 ? "sweet_talk" : "cross_reference")) }));
  s.run.hp = s.run.maxHp = 400;
  s = end(noir, s, longest(s));
  const first = wide(s);
  for (let t = 0; t < 8 && onTheLast(s) === 0; t++) s = end(noir, s, longest(s));
  expect(onTheLast(s)).toBeGreaterThan(0);
  wide(s).forEach((w, i) => expect(w, i === 0 ? "desk" : "phone").toBeGreaterThan(0.85 * first[i]!));
});

// Regression (a stranger on a phone, 2026-12-28): there who owes you one stands with no heading over him, and his cards lay on the two of them.
it("they lie clear of those who owe you one", () => {
  const { laid } = at(end(noir, firstTurnState(noir, HIM, { hard: true, cards: ["haymaker", "duck", "sleeve_card", "case_file", "jab", "flurry", "bad_temper"], favors: ["mr_plumb", "caspar_lund"] })));
  for (const f of [frameAt(1728, 934), phoneFrame()]) {
    const m = laid(f), his = faceUpAt(m).map((c) => c.rect);
    expect(his.length * m.layout.favors.length).toBeGreaterThan(3);
    expect(his.filter((a) => m.layout.favors.some((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h))).toEqual([]);
  }
});
