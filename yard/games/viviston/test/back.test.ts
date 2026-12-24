// What was chosen at a stop can be taken back until she sets out for the next one (asked for so, 2026-12-24).

import { expect, test } from "vitest";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import { Session } from "../../../packages/shell/src/session/session.ts";
import { type Shape, engine } from "../client/engine.ts";
import { profiles } from "../client/streak.ts";
import { run } from "../content/index.ts";
import { loose, pick } from "../rules/dice.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { find } from "./quick.ts";

const game = { id: "viviston", ns: namespaceOf("viviston"), engine };
const at = (s: RunState, difficulty: Difficulty) => Session.fixture<Shape>(game, { ...s, difficulty }, profiles.fresh);
const seen = (s: Session<Shape>): string => JSON.stringify(s.obs());
const STOPS = ["port", "quiet", "graveyard", "signal"] as const;

test.each(STOPS)("on Regular every choice at a stop goes back, one by one, to her arrival there, also from the chart: %s", (stop) => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = at(find((x) => x.place.at === stop && x.asks.length === 0, seed * 30), "regular"), d = loose(seed), was = [seen(s)];
    for (let n = 0; n < 12; n++) {
      const keys = s.legal().map((l) => l.key).filter((k) => !/^(go:|on$|f:)/.test(k));
      if (keys.length === 0) break;
      expect(s.act(pick(d, keys)).ok).toBe(true);
      was.push(seen(s));
    }
    expect(s.undoDepth()).toBe(was.length - 1);
    for (let n = was.length - 2; n >= 0; n--) { expect(s.undo()).toBe(true); expect(seen(s)).toBe(was[n]); }
  }
});

test("on Hard a choice that showed new parts stands, and what is chosen after it goes back as far as that", () => {
  const quiet = find((x) => x.place.at === "quiet" && x.asks.length === 0 && run.legal(x).some((a) => a.key === "grow")), s = at(quiet, "hard");
  s.act("grow");
  const shown = seen(s);
  expect(s.undoDepth()).toBe(0);
  s.act("none"); s.act("leave");
  expect(s.undoDepth()).toBe(2);
  s.undo(); s.undo();
  expect([seen(s), s.undo()]).toEqual([shown, false]);
});
