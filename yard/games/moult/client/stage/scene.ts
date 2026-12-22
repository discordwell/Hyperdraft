// What the theatre stands: every figure in its place, how it holds itself now, and the ground under them. The one reader
// of the game's state for the stage; what the theatre is told is this and the beats.

import type { DesignBox, StageFigure, StageScene } from "../../../../packages/shell/src/game.ts";
import type { Model } from "../engine.tsx";
import { HERO, encounterOf, enemyId, layoutOf, weightOf } from "../table.tsx";
import type { Layout } from "../table.tsx";

/** `framed`: the window the page stands in, for a game with a frame (fight.tsx `framedOf`). */
export function sceneOf(m: Model, box: DesignBox, framed: { readonly window: Layout["window"]; readonly bar: number } | null): StageScene | null {
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies.map((e) => e.uid), framed);
  return {
    rect: l.stage,
    backdrop: `bg/${enc.case.id}`,
    figures: l.figures.map((f): StageFigure => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: f.id === HERO ? "right" : "left", feet: { x: f.feet.x - l.stage.x, y: f.feet.y - l.stage.y }, height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false };
    }),
    acting: null,
    bandTop: l.bandTop,
  };
}
