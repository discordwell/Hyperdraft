// A step told in the water as the stage tells it (board/scene.ts over beats.tsx's beats, on the shell's own clock), for the
// tests that look at the scene as it goes (motion.test.tsx, sparks.test.tsx).

import type { ActionKey, Beat, DesignBox } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { cues } from "../beats.tsx";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { layoutFor } from "../table.tsx";

export const DESK: DesignBox = (() => {
  const b = boxFor({ w: 1728, h: 934 }, "desk");
  if (!b.ok) throw new Error("no desk");
  return b.box;
})();
export function modelOf(s: PgState): Model {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store.getSnapshot().model;
}

export type Told = { readonly key: ActionKey; readonly before: PgState; readonly after: PgState };

/** Plays a step in the water as the stage does, a frame at a time; `each` sees every frame, `plays` every beat. Then what stands there is held to the board. */
export function tell(t: Told, speed: number, each: (s: Scene, b: Board) => void = () => {}, plays: (b: Beat) => void = () => {}, letGo: Scene["enterFrom"] = null): { readonly s: Scene; readonly b: Board } | null {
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
  // Where the card was let go over the water, as the page says it (hand.tsx `useEnterFrom`).
  s.enterFrom = letGo;
  const ends = t.key.startsWith("endTurn");
  /** The board as the page draws it once `view` is told. */
  const shown = (view: Model["view"]): Board => boardOf({ ...m, obs: after, shown: before, view, shell: { ...m.shell, replayKind: "own" } })!;
  s.set(shown(engine.present(t.before)));
  let next = 0;
  // To the last beat, as the page goes: one that falls on the very end is told in the frame after it.
  for (let at = 0; at <= total || next < laid.length; at += 16 * speed) {
    for (; next < laid.length && laid[next]!.at <= at; next++) {
      s.set(shown(laid[next]!.view));
      for (const b of laid[next]!.beats) {
        plays(b);
        s.play(b, laid[next]!.dur / speed / 1000);
      }
    }
    s.step(0.016);
    each(s, now);
  }
  on = false;
  if (ends) s.set(now);
  for (let i = 0; i < 90; i++) s.step(0.016);
  return { s, b: now };
}
