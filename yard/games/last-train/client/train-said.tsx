// How many carriages her train has and can have, said where the train is pointed at (mechanics/train/carriages.ts): in a
// fight at the caboose, at a carriage's number and at an empty carriage; between fights anywhere on the train behind the
// engine, wherever it is drawn.

import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { RelicId } from "../../../packages/core/src/index.ts";
import type { Rect, StageScene } from "../../../packages/shell/src/game.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { TrainCount } from "../mechanics/train/carriages.ts";
import { countWith, countWords } from "../mechanics/train/carriages.ts";
import { aspectOf } from "./art.tsx";
import type { LtObs } from "./shape.tsx";
import { FIG } from "./shape.tsx";

/** Words of a thing of the train with the count on a line of its own after them; the words alone where no run has a train. */
export const withCount = (words: TipWords, count: TrainCount | undefined): TipWords => (count === undefined ? words : { ...words, line: words.line === "" ? countWords(count) : `${words.line}\n${countWords(count)}` });

/**
 * Words of a fitting that is offered, with what it makes of the count on a line of its own where it moves it. Regression
 * (a player's look, 2026-12-24): the cards of a phone's shop cover the train, so nothing there said how many carriages she
 * had while Flying Switch asked 220 to take one.
 */
export function withFitting(words: TipWords, count: TrainCount | undefined, relic: string): TipWords {
  const moved = count === undefined ? null : countWith(count, game.content.relics[relic as RelicId]!);
  return moved === null ? words : { ...words, line: `${words.line}\n${moved}` };
}

/** The box round some of a train's vehicles. */
export function round(of: readonly Rect[]): Rect | null {
  if (of.length === 0) return null;
  const [x, y] = [Math.min(...of.map((r) => r.x)), Math.min(...of.map((r) => r.y))];
  return { x, y, w: Math.max(...of.map((r) => r.x + r.w)) - x, h: Math.max(...of.map((r) => r.y + r.h)) - y };
}

/** Where the stage draws the carriages and the caboose of a scene, in px of the page; null where it draws none, or nothing yet. */
export function carriagesOf(scene: StageScene | null): Rect | null {
  if (scene === null || scene.hidden === true) return null;
  return round(
    scene.figures.flatMap((f) => {
      if (f.id !== FIG.caboose && !/^car:\d+$/.test(f.id)) return [];
      const w = f.width ?? f.height * aspectOf(f.art);
      return [{ x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height }];
    }),
  );
}

/** Where the stage draws the train on the page this stands in (views.tsx `onLine`). */
export const OnTheLine = createContext<Rect | null>(null);

/** What the run knows of its train between fights. */
export type TrainNow = Pick<LtObs, "count">;

/** The words over a part of the page a train is drawn on. It stands under everything that is pressed there: laid first in what it is in. */
function Said(props: { readonly count: TrainCount; readonly rect: Rect | null; readonly children?: ReactNode }) {
  const { rect: r } = props;
  const words = { title: "Your train", line: countWords(props.count) };
  const tip = useTip(words, { focusable: false, page: "t:carriage" });
  return (
    <span {...tip} data-train-said="" role="img" aria-label={`Your train: ${words.line}`} style={r === null ? { display: "block", flex: "none" } : { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
      {props.children}
    </span>
  );
}

/** The words over the train the stage draws behind this page. */
export function TrainSaid(props: { readonly o: TrainNow | null }) {
  const { o } = props;
  const rect = useContext(OnTheLine);
  return rect === null || o?.count === undefined ? null : <Said count={o.count} rect={rect} />;
}

/** The words over a train the page draws itself, at `rect` of what it is in, or as large as the drawing it is put round. */
export function CountOver(props: { readonly o: TrainNow | null; readonly rect?: Rect | null; readonly children?: ReactNode }) {
  const { o } = props;
  if (o?.count === undefined || props.rect === null) return <>{props.children}</>;
  return <Said count={o.count} rect={props.rect ?? null}>{props.children}</Said>;
}
