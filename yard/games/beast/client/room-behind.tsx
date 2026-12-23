// What stands behind a page between fights (the coordinator, 2026-12-23: "Give them a place behind them"). After a
// fight, the room just won: the fight's own stage stays standing (art.tsx `stage.pages`), and the cage and the cells the
// fight's page drew over it are drawn here again, where they stood, under a shade that comes up with the page. At every
// other stop, and on a page opened from a save, a picture of the place: Nan's block for her shop, else the floor's
// corridor, as the 3D paints its rooms where the fights are drawn in it and as the style's plate where they are not.
//
// Nothing here is read, pressed or pointed at.

import type { CSSProperties, ReactNode } from "react";
import type { DesignBox, StageScene } from "../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { gameAt } from "./acts.ts";
import { look } from "./art.tsx";
import { useMoves } from "./door.tsx";
import type { Dress } from "./dress.tsx";
import { CellOver, DrawnBox, cellDrawn } from "./fight.tsx";
import type { Model } from "./shape.tsx";
import { ART, thingFigure } from "./shape.tsx";
import { Corridor } from "./skin/site.tsx";
import { cagedOf, encounterOf, fightLayout, pageObs, sceneOf, standOf, standing } from "./table.tsx";

/**
 * How much of the picture is left under a page: white in it comes to no lighter than the bare page's green was, so no
 * word on the page has less contrast than it had there.
 */
export const LEFT = 0.223;
/** How far out of focus it is, and how long the shade takes to come up over a room just won. */
const BLUR = 3, COMES = 600;
/** How far down the room's shade goes on past the stage's foot, over the page's own ground, as a share of the window. */
const APRON = 0.3;

/** The model as the page drew the last of the fight just won, or null with none behind the page. */
export function wonModel(m: Model): Model | null {
  const { won } = m;
  return won == null || won.view === null ? null : { ...m, ...won, aim: null, cuts: [] };
}

/** What the stage stands on a page (`Views.stage`): the fight, and quiet under what it pays the room it was won in, where those caught breathe. */
export function stageScene(m: Model, box: DesignBox, page: PageKind = "fight"): StageScene | null {
  if (page === "fight") return sceneOf(m, box);
  const won = wonModel(m);
  const scene = won === null ? null : sceneOf(won, box);
  if (won === null || scene === null) return null;
  const things = [...standing(won).map((e) => e.uid as unknown as number), ...cagedOf(won).map((c) => c.uid)];
  return { ...scene, quiet: { alive: things.filter((uid) => standOf(won, uid) !== "loose").map(thingFigure) } };
}

/** What the fight's page drew over its stage that is the room and not a number: his camera, the cells and the cage. */
function RoomWon(props: { readonly won: Model; readonly dress: Dress | null; readonly box: DesignBox }) {
  const { won } = props;
  const theatre = useOwnStage();
  const l = fightLayout(props.dress, won, props.box);
  const enc = encounterOf(pageObs(won));
  if (l === null || enc === null) return null;
  const g = gameAt(pageObs(won));
  const caught = cagedOf(won);
  const enemyOf = (figure: string): string => {
    const uid = l.things.find((t) => t.figure === figure)?.uid;
    return [...enc.enemies, ...standing(won)].find((e) => (e.uid as unknown as number) === uid)?.enemy ?? caught.find((c) => c.uid === uid)?.enemy ?? "";
  };
  // The door that won it shut on what stands in the cage (fight.tsx).
  const shut = l.things.some((t) => t.stand === "cage" && caught.some((c) => c.uid === t.uid));
  return (
    <>
      {"camera" in l && l.camera.w > 24 && <DrawnBox svg={look.camera({ w: l.camera.w, h: l.camera.h })} w={l.camera.w} h={l.camera.h} style={{ position: "absolute", left: l.camera.x, top: l.camera.y }} />}
      {l.cells.map((cell) => {
        const enemies = cell.map(enemyOf);
        const drawn = cell.length > 1 || enemies.some((e) => cellDrawn(look.cagePainted(look.figureArt(e)), theatre));
        return drawn && <CellOver key={cell[0]} stands={cell.map((f) => l.stands.get(f)!)} enemies={enemies} g={g} />;
      })}
      <DrawnBox svg={(shut ? look.cell : look.cage)({ w: l.cage.w, h: l.cage.h })} w={l.cage.w} h={l.cage.h} attrs={{ "data-cage-behind": shut ? "shut" : "open" }} style={{ position: "absolute", left: l.cage.x, top: l.cage.y, zIndex: 1 }} />
    </>
  );
}

/** The place a stop with no fight behind it stands in: Nan's block for her shop, else its floor's corridor. */
export function placeOfStop(m: Model): string {
  const o = pageObs(m);
  return o?.screen.view === "fence" ? ART.home : look.corridor(o?.run.act ?? 1);
}

/** A picture of a place, as wide and as high as the window. */
function PlaceBehind(props: { readonly place: string; readonly w: number; readonly h: number }) {
  return useOwnStage() ? <Corridor place={props.place} w={props.w} h={props.h} /> : <Art artKey={props.place} w={props.w} h={props.h} fit="cover" />;
}

/** What lies behind a page between fights, in the window the page stands in, and the shade over it. */
export function RoomBehind(props: { readonly model: Model; readonly dress: Dress | null; readonly box: DesignBox }): ReactNode {
  const { box, dress } = props;
  const moves = useMoves();
  const at = dress?.frame.window(box) ?? { x: 0, y: 0, ...box.size };
  const won = wonModel(props.model);
  // The room's picture ends where the stage does; a place's fills the window.
  const stage = won === null ? null : (sceneOf(won, box)?.rect ?? null);
  const foot = stage === null ? at.h : Math.min(at.h, stage.y + stage.h - at.y);
  const dark = `rgb(0 0 0 / ${1 - LEFT})`;
  const blur = `blur(${BLUR}px)`;
  const over: CSSProperties = { position: "absolute", left: 0, width: at.w };
  return (
    // Its own layer, so nothing in it comes over the page; the stage is under it, where the shade's blur reads it.
    <div data-region="behind" data-behind={won === null ? "place" : "won"} aria-hidden="true" inert style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
      {won !== null && <RoomWon won={won} dress={dress} box={box} />}
      <div style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, borderRadius: dress?.frame.radius ?? 0, overflow: "hidden", zIndex: 2 }}>
        {won === null && <PlaceBehind place={placeOfStop(props.model)} w={at.w} h={at.h} />}
        <div data-shade="" style={{ ...over, top: 0, height: foot, background: dark, backdropFilter: blur, WebkitBackdropFilter: blur, ...(won !== null && moves ? { animation: `yard-comes ${COMES}ms ease-out` } : {}) }} />
        {foot < at.h && <div style={{ ...over, top: foot, height: Math.min(at.h - foot, at.h * APRON), background: `linear-gradient(${dark}, transparent)` }} />}
      </div>
    </div>
  );
}
