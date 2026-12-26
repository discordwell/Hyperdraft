// What was chosen at a stop can be taken back until she sets out for the next one (asked for so, 2026-12-24).

import { expect, test } from "vitest";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import { Session } from "../../../packages/shell/src/session/session.ts";
import { type Shape, engine } from "../client/engine.ts";
import { profiles } from "../client/streak.ts";
import { run } from "../content/index.ts";
import { loose, pick } from "../rules/dice.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { pilot } from "../players/run.ts";
import { find } from "./quick.ts";

const game = { id: "viviston", ns: namespaceOf("viviston"), engine };
const at = (s: RunState, difficulty: Difficulty) => Session.fixture<Shape>(game, { ...s, difficulty }, profiles.fresh);
const seen = (s: Session<Shape>): string => JSON.stringify(s.obs());
const STOPS = ["port", "quiet", "graveyard", "signal"] as const;

test.each(STOPS)("on Regular every choice at a stop goes back, one by one, to her arrival there, also from the chart: %s", (stop) => {
  for (let seed = 1; seed <= 4; seed++) {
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

// Whoever has come back is met before the fight at the same stop, so what is chosen there is the last press before it.
test("on Regular a choice at a meeting before a fight goes back out of that fight, as long as nothing was done in it that shows more; on Hard it stands", () => {
  const chart = find((x) => x.act === 2 && x.place.at === "chart" && x.asks.length === 0 && x.been.length === 1 && x.chart.stops.some((k) => k.kind === "fight" && k.lanes.some((l) => l.to === x.at)));
  const stop = chart.chart.stops.find((k) => k.kind === "fight" && k.lanes.some((l) => l.to === chart.at))!.id;
  for (const difficulty of ["regular", "hard"] as const) {
    const s = at({ ...chart, returns: [{ id: "blanketBack", stop }] }, difficulty);
    s.act(`go:${stop}`);
    const met = seen(s), choice = s.legal().map((l) => l.key).find((k) => k.startsWith("choose:"))!;
    expect(s.act(choice).ok).toBe(true);
    expect(s.obs()?.page).toMatchObject({ at: "fight" });
    expect([s.undo(), seen(s) === met]).toEqual(difficulty === "regular" ? [true, true] : [false, false]);
  }
});

// "for easy mode it should be 'when you started the fight.'" (asked for so, 2026-12-26, in place of the last boss of 2026-12-24).
test("on Regular the way back ends where the fight began, from the chart after it too, and no further once she has set out", () => {
  let state = run.newRun({ seed: 3, difficulty: "regular" });
  const s = at(state, "regular"), plays = pilot(), inFight = (): boolean => (s.obs()!.page as { readonly at?: string }).at === "fight", onChart = (): boolean => (s.obs()!.page as { readonly at?: string }).at === "chart";
  const does = (): void => { const key = plays(state), r = run.step(state, key); if (!r.ok) throw new Error(r.why); state = r.state; expect(s.act(key).ok).toBe(true); };
  while (!inFight()) does();
  const began = seen(s);
  while (!onChart()) does();
  while (s.undo());
  expect([seen(s) === began, s.begins()]).toEqual([true, "stop"]);
  while (s.redo());
  does();
  const next = seen(s);
  for (let n = 0; n < 3; n++) does();
  while (s.undo());
  expect(seen(s)).toBe(next);
});
