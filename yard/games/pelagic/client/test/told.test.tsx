// A step told in the water ends on the true board, at its own pace and hurried, whoever comes and goes by the way (2026-12-22 and
// 2026-12-23). The scene is played as the stage plays it (board/scene.ts over beats.tsx's beats). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/told.test.tsx

import { expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { Water } from "../../test/helpers/water.ts";
import { cues } from "../beats.tsx";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { engine } from "../engine.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { DESK, modelOf, playOf, stateOf, took } from "./page.ts";

type Told = { readonly key: ActionKey; readonly before: PgState; readonly after: PgState };

/** Plays a step in the water as the stage does, a frame at a time; `each` sees every frame. */
function tell(t: Told, speed: number, each: (s: Scene) => void): { readonly s: Scene; readonly b: Board } | null {
  const m = modelOf(t.before);
  const was = boardOf(m);
  const now = boardOf(modelOf(t.after));
  if (was === null || now === null) return null;
  const r = engine.step(t.before, t.key);
  if (!r.ok) throw new Error(t.key);
  const [before, after] = [engine.observe(t.before), engine.observe(r.state)];
  const { cues: laid, total } = layoutReplay<Shape>(engine.present(t.before), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "lively", reach: () => 0 } }, "normal");
  const s = new Scene(was, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
  s.settle();
  let on = true;
  s.telling = () => on;
  const ends = t.key.startsWith("endTurn");
  /** The board as the page draws it once `view` is told. */
  const shown = (view: Model["view"]): Board => boardOf({ ...m, obs: after, shown: before, view, shell: { ...m.shell, replayKind: "own" } })!;
  s.set(shown(engine.present(t.before)));
  let next = 0;
  // To the last beat, as the page goes: one that falls on the very end is told in the frame after it.
  for (let at = 0; at <= total || next < laid.length; at += 16 * speed) {
    for (; next < laid.length && laid[next]!.at <= at; next++) {
      s.set(shown(laid[next]!.view));
      for (const b of laid[next]!.beats) s.play(b, laid[next]!.dur / speed / 1000);
    }
    s.step(0.016);
    each(s);
  }
  on = false;
  if (ends) s.set(now);
  for (let i = 0; i < 90; i++) s.step(0.016);
  return { s, b: now };
}

const figures = (b: Board): string[] => ["hero", ...(b.hunter === null ? [] : [b.hunter.fig]), ...b.fish.flatMap((f) => [f.fig, ...f.riders.map((g) => g.fig)]), ...b.kin.map((k) => k.fig)].sort();
/** A Nip that sinks a kin. Regression (2026-12-22): the kin was gone before the card reached it, for the board after a card is there at once. */
const nipped = ((): Told => {
  const before = stateOf(new Water({ hunt: "a1-shark", hand: ["nip"], floor: ["fry"], kin: ["kin-squid-1"] })), kin = boardOf(modelOf(before))!.kin[0]!, key = `play:1:e${kin.uid}` as Told["key"];
  return { key, before, after: took(before, key).state };
})();
const steps = [4, 6].flatMap((seed) => playOf(seed, 160)).flatMap(({ s, key }) => (/^(play|endTurn|mech)/.test(key) ? [{ key, before: s, after: took(s, key).state }] : [])).filter((t) => engine.observe(t.before).screen.view === "encounter" && engine.observe(t.after).screen.view === "encounter");

it("ends on the true board, and whoever comes or goes was seen", () => {
  const met = { came: 0, went: 0 };
  for (const [i, t] of [nipped, ...steps].entries()) {
    const seen = new Set<string>(), end = tell(t, i % 2 === 0 ? 1 : 4, (s) => s.actors.forEach((a) => !a.out && !a.gone && seen.add(a.id)));
    if (end === null) continue;
    const { s, b } = end, was = figures(boardOf(modelOf(t.before))!), now = figures(b);
    expect([...s.actors.values()].filter((a) => !a.gone && a.fade > 0.5 && !a.out).map((a) => a.id).sort(), t.key).toEqual(now);
    expect(s.pearls.filter((p) => !p.gone).length, `${t.key}: the food on the seabed`).toBe(b.food.now);
    expect([...was, ...now].filter((x) => !seen.has(x)), t.key).toEqual([]);
    met.came += now.filter((x) => !was.includes(x)).length;
    met.went += was.filter((x) => !now.includes(x)).length;
  }
  expect([met.came > 10, met.went > 10]).toEqual([true, true]);
});

// Regression (2026-12-23): the strikes of a hunter that a card had felled hung in the water after it, as if they were still to come.
it("has no strike left in the water once a card has felled the hunter", () => {
  const m = modelOf(stateOf(new Water({ hunt: "boss-1b", floor: ["rockfish"], health: 2 }))), b = boardOf(m)!, s = new Scene(b, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
  const due = () => [...s.lanes.values()].filter((l) => l.live).length;
  s.telling = () => true;
  s.settle();
  const before = due();
  s.set({ ...b, playing: true, planning: false, hunter: { ...b.hunter!, hp: 0 } });
  s.play({ beat: "own", move: "fell", who: b.hunter!.fig, ms: 1000 }, 1);
  for (let i = 0; i < 94; i++) s.step(0.016);
  expect([before > 0, due()]).toEqual([true, 0]);
});

// Regression (a player, 2026-12-27): Moray had a Rockfish strike at once, and the current of the strike it was still ordered to was gone.
it("still shows the strike of one that a card has had strike before its turn", () => {
  const w = new Water({ hunt: "a1-shark", floor: ["rockfish"], hand: ["moray"] }), rock = w.follower("rockfish").id;
  w.s.mana = { glow: 1, drift: 0, heat: 0, any: 2 };
  const before: PgState = { ...stateOf(w), draft: { ...NO_DRAFT, orders: [{ follower: rock, kind: "s" }] } }, key = engine.legal(engine.observe(before)).find((l) => l.key.startsWith("play:"))!.key;
  const end = tell({ key, before, after: took(before, key).state }, 1, () => undefined)!;
  expect(end.s.past.met.has(-rock), "it has struck, and that is over").toBe(false);
  expect(end.s.runs.get(rock)?.open ?? 0).toBeGreaterThan(0.9);
});

// Regression (the owner's Mac on film, 2026-12-28): past the fifth link of a chain nothing takes time, and the hunter's fall was counted
// with the rest: Broadbill and Mother Holdfast lay there at once after a last blow that came late.
it("has the hunter fall as long after a blow late in a chain as after an early one", () => {
  const fallOf = (shrimps: number, health: number): number => {
    const before = stateOf(new Water({ hunt: "boss-1", hand: ["nip"], floor: Array.from({ length: shrimps }, () => "snapping-shrimp"), health }));
    const r = engine.step(before, "play:1:e1" as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const [was, now] = [engine.observe(before), engine.observe(r.state)];
    const { cues: laid } = layoutReplay<Shape>(engine.present(before), { shown: engine.shown(r.log, was, now), panels: [] }, { engine, cues, obs: now, before: was, timing: { level: "lively", reach: () => 0 } }, "normal");
    return laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === "fell"))!.dur;
  };
  const early = fallOf(4, 6);
  expect([early > 2000, fallOf(6, 8)]).toEqual([true, early]);
});
