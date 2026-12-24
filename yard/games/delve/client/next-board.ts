// The lesson's boards lie on one ground (2026-12-24, as asked: "the felled man lies and is gone the way every felled foe goes,
// the next one walks in over the same ground. One Wren in every frame."). So while a board is being won its stage is told
// who stands on the next one, and brings him in as the last man goes (skin/stage.ts `callsNext`): he stands there as that
// board opens, and goes on under his own name in it.

import type { DesignBox, FigureId, StageFigure, StageScene } from "../../../packages/shell/src/game.ts";
import { lessonNext, lessonOf, lessonStart } from "../content/lesson.ts";
import { engine } from "./engine.tsx";
import type { CourseScene } from "./plan.ts";
import { HERO, type Model } from "./shape.tsx";
import { sceneOf } from "./table.tsx";

/** What the stage has the `i`th foe of the next board by, until that board is open. */
const comesAs = (i: number): FigureId => `next:${i}`;
const foesOf = (s: StageScene | null): readonly StageFigure[] => s?.figures.filter((f) => f.id !== HERO && f.kind === "fighter") ?? [];

const known = new Map<string, readonly StageFigure[]>();
/** Who stands on the board after the one that is being won, where he will stand. */
function nextFoes(m: Model, box: DesignBox): readonly StageFigure[] {
  const now = lessonOf(m.obs!.inner.run), step = now === null ? null : lessonNext(now), begins = step === null ? undefined : engine.starts?.[lessonStart(step)];
  if (begins === undefined) return [];
  const key = `${step}:${box.form}:${box.size.w}:${box.size.h}`, had = known.get(key);
  if (had !== undefined) return had;
  const state = begins(1), obs = engine.observe(state), foes = foesOf(sceneOf({ ...m, obs, shown: obs, view: engine.present(state) }, box)).map((f, i) => ({ ...f, id: comesAs(i) }));
  known.set(key, foes);
  return foes;
}

/** A board's stage: which board it is, who comes from the one before under his own name now, and, as it is `won`, who comes next. */
export const boardScene = (scene: CourseScene, m: Model, box: DesignBox, won: boolean): CourseScene => {
  const foes = foesOf(scene);
  return {
    ...scene,
    figures: scene.figures.map((f) => (foes.includes(f) ? { ...f, was: comesAs(foes.indexOf(f)) } : f)),
    board: { nth: m.shell.session, done: m.shell.boards?.done === true, next: won ? nextFoes(m, box) : [] },
  };
};
