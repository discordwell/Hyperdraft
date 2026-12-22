// What the stage stands on a fight (packages/shell/src/game.ts `Views.stage`): the act's line under its night, the train
// heading left on its rail (the engine and tender, each flatcar's car in firing order, the caboose), Daisy on the
// footplate, and every foe still standing, where it stands now. One id per thing, stable while the fight stands
// (LN330): `engine`, `car:<n>` (its art the coupled card's car, `car_<kind>`, or a bare flatcar, `car_empty`),
// `caboose`, `hero`, `e<uid>`. Nothing is mirrored: a figure's `faces` sets only the way it steps, lunges and walks in.
// Every figure faces left, so each walks in from the right, but a foe ahead, on the line past the cowcatcher, which
// faces right, toward the train it strikes. The stage moves by beats alone (beats.tsx); this says only where each
// stands at rest.

import type { DesignBox, FigureId, StageFigure, StageScene, Weight } from "../../../packages/shell/src/game.ts";
import { aspectOf } from "./art.tsx";
import type { Aspect, FoeSpot, LayoutInput, Model, Spot, TrainLayout } from "./shape.tsx";
import { FIG, pageObs } from "./shape.tsx";
import { layoutInputOf, weightOf } from "./table.tsx";
import { trainLayout } from "./layout.tsx";
import { phoneTrainLayout } from "./phone/fight.tsx";

/** Each act's place: the backdrop the stage draws behind the line (art keys of the finals `bg.<place>.<view>`). */
export const BACKDROPS: Readonly<Record<number, string>> = { 1: "bg/low_country/line", 2: "bg/steerworks/flats", 3: "bg/over_the_moon/trestles" };

/** The act's backdrop; an act past the last stands in the last's place. */
export const backdropOf = (act: number): string => BACKDROPS[Math.max(1, Math.min(3, act))]!;

const figure = (s: Spot, weight: Weight, faces: StageFigure["faces"] = "left"): StageFigure => ({ id: s.id, art: s.art, faces, feet: s.feet, height: s.height, weight, kind: "fighter", dark: false });

/**
 * The way a foe faces: toward the train. Regression (T7 r1 p1, looker-screen 2): a foe ahead faced left like the rest,
 * so the Yard Bull, at the left edge, stepped away from the engine he hit and left the window for two frames.
 */
export const facesOf = (f: Pick<FoeSpot, "place">): StageFigure["faces"] => (f.place.at === "ahead" ? "right" : "left");

/** The figures a layout stands: the train from the engine to the caboose, Daisy, then each foe, its weight by its kind. */
export function figuresOf(l: TrainLayout, foes: LayoutInput["foes"]): StageFigure[] {
  const kinds = new Map(foes.map((f) => [f.uid, f.kind]));
  return [
    figure(l.engine, "heavy"),
    ...l.cars.map((c) => figure(c, "medium")),
    figure(l.caboose, "medium"),
    figure(l.hero, "medium"),
    ...l.foes.map((f) => figure(f, weightOf(kinds.get(f.uid) ?? ""), facesOf(f))),
  ];
}

/**
 * The cars a foe's intent names this turn (the train's view, `TrainView.named`; ask T7-early-named), each by its figure,
 * which the shell brackets where it stands (game.ts `StageScene.marked`). A flatcar the layout does not stand is left out.
 */
export function markedOf(l: Pick<TrainLayout, "cars">, named: readonly number[]): readonly FigureId[] {
  return named.flatMap((n) => (l.cars.some((c) => c.flatcar === n) ? [FIG.car(n)] : []));
}

/** The scene for a model at a box with the given pictures' aspects: null off a fight, and until the replay has folded the fight in. */
export function sceneOf(m: Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "fallen" | "brief">>, box: DesignBox, aspect: Aspect): StageScene | null {
  const input = layoutInputOf(m);
  if (input === null || m.view?.inner.encounter == null) return null;
  const l = (box.form === "phone" ? phoneTrainLayout : trainLayout)(box, input, aspect);
  const marked = markedOf(l, pageObs(m)?.fight?.train.named ?? []);
  return { rect: l.stage, backdrop: backdropOf(pageObs(m)!.inner.run.act), figures: figuresOf(l, input.foes), acting: null, bandTop: l.bandTop, ...(marked.length === 0 ? {} : { marked }) };
}

export function stageScene(m: Model, box: DesignBox): StageScene | null {
  return sceneOf(m, box, aspectOf);
}
