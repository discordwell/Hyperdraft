// What stands behind a page between fights (the coordinator, 2026-12-23: "Give them a place behind them"). After a
// fight, the room just won: the fight's own stage stays standing (art.tsx `stage.pages`), and the cage and the cells the
// fight's page drew over it are drawn here again, where they stood, under a shade that comes up with the page. At every
// other stop, at the storeroom after the first fight, and on a page opened from a save, a picture of the place: the
// floor's corridor, as the 3D paints its rooms where the fights are drawn in it and as the style's plate where they are not.
//
// Nothing here is read, pressed or pointed at.

import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { ownStage, useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { gameAt } from "./acts.ts";
import { CorridorAlive } from "./alive.tsx";
import { filmed, look } from "./art.tsx";
import { useBarsBehind, useMoves } from "./door.tsx";
import { wholePicture } from "./corners.ts";
import type { Dress } from "./dress.tsx";
import { InPicture, farEndOf, sightingOf } from "./in-picture.tsx";
import type { FarEnd, Sighting } from "./in-picture.tsx";
import { FROZEN } from "./end-screen.tsx";
import { CellOver, DrawnBox, cageNow } from "./fight.tsx";
import { lastDoor, wonAct } from "./last-door.ts";
import type { Model } from "./shape.tsx";
import { HERO, rodsOf, thingFigure } from "./shape.tsx";
import { OVER_THE_ROOM } from "./slice.tsx";
import { tapeScene } from "./rewind.tsx";
import { CAGE_BODY } from "./shares.ts";
import { floorOf, litBy } from "./skin/brush.ts";
import { stoodOn } from "./skin/cage-back.ts";
import { Corridor } from "./skin/site.tsx";
import type { CagedScene } from "./skin/theatre.tsx";
import { cagedOf, encounterOf, fightLayout, pageObs, sceneOf, standOf, standing } from "./table.tsx";

/**
 * How much of the picture is left under a page: white in it comes to no lighter than the bare page's green was, so no
 * word on the page has less contrast than it had there.
 */
export const LEFT = 0.223;
/**
 * How much is left beside what the page says, and how far from the nearest word it is that much (the coordinator,
 * 2026-12-23: "to the left and right of them leave about 45% of the picture, fading to your 22% behind the words over
 * some 150 px"). A page written to its edges has no such place.
 */
export const BESIDE = 0.45, FADES = 150;
/** How far out of focus it is, and how long the shade takes to come up over a room just won. */
const BLUR = 3, COMES = 600;
/**
 * A room's floor goes into the dark in the last so many px of its picture, and the dark goes on to the window's foot.
 * Regression (2026-12-23): it went over into the skin's blue and then the bar's green, so the room ended at a line across
 * the page and half the page was bare.
 */
const MELTS = 96;

/** The model as the page drew the last of the fight just won, or null with none behind the page: none at the storeroom, which is another room, nor on a page of no fight's. */
export function wonModel(m: Model): Model | null {
  const { won } = m;
  const at = pageObs(m)?.screen;
  return won == null || won.view === null || at === undefined || !OVER_THE_ROOM.has(at.view) || (at.view === "reward" && at.opening === true) ? null : { ...m, ...won, aim: null, cuts: [] };
}

/** Whether this is the first page after a fight just won, its pay still being told; not where he came back to it by UNDO. */
export const justPaid = (m: Model): boolean => m.won != null && m.won.obs === m.obs && m.shell.back !== true;

/** What the stage stands on a page (`Views.stage`): the fight, and quiet under what it pays the room it was won in. */
export function stageScene(m: Model, box: DesignBox, page: PageKind = "fight"): CagedScene | null {
  if (page === "fight") return sceneOf(m, box);
  if (page === "ending") return tapeScene(m, box);
  const won = wonModel(m);
  const scene = won === null ? null : sceneOf(won, box);
  if (won === null || scene === null) return null;
  const things = [...standing(won).map((e) => e.uid as unknown as number), ...cagedOf(won).map((c) => c.uid)];
  // The fight's last picture, with what he does in it for having won (2026-12-23, as asked), stands quite still behind what it pays
  // (end-screen.tsx); behind a card made better for it, those caught breathe.
  // Its floor goes on under him to the window's foot (2026-12-23, as asked: he stands on something).
  const at = wholePicture(box);
  const below = page === "reward" && ownStage() ? Math.max(0, at.y + at.h - scene.rect.y - scene.rect.h) : 0;
  return { ...scene, won: wonAct(lastDoor(pageObs(won)), pageObs(m)), ...(below > 0 ? { below } : {}), quiet: { alive: page === "reward" ? [] : things.filter((uid) => standOf(won, uid) !== "loose").map(thingFigure) } };
}

/** What the fight's page drew over its stage that is the room and not a number: his camera, the cells and the cage. `onStage`: it is the room the stage shows now, which draws the cage's back too. */
export function RoomWon(props: { readonly won: Model; readonly dress: Dress | null; readonly box: DesignBox; readonly onStage: boolean }) {
  const { won } = props;
  const l = fightLayout(props.dress, won, props.box);
  const enc = encounterOf(pageObs(won));
  const caught = cagedOf(won);
  // The door that won it shut on what stands in the cage (fight.tsx).
  // What its last door took of its bars is gone from it, as it was when the page came.
  const rods = rodsOf(cageNow(won));
  const shut = l?.things.some((t) => t.stand === "cage" && caught.some((c) => c.uid === t.uid)) === true;
  useBarsBehind(l === null || enc === null || shut || !props.onStage ? null : { ...stoodOn(l.cage, l.stage), size: { w: l.cage.w, h: l.cage.h }, body: CAGE_BODY, bent: { bow: 0, gate: 1 }, bars: rods, moved: [0, 0] });
  if (l === null || enc === null) return null;
  const g = gameAt(pageObs(won));
  const enemyOf = (figure: string): string => {
    const uid = l.things.find((t) => t.figure === figure)?.uid;
    return [...enc.enemies, ...standing(won)].find((e) => (e.uid as unknown as number) === uid)?.enemy ?? caught.find((c) => c.uid === uid)?.enemy ?? "";
  };
  return (
    <>
      {"camera" in l && l.camera.w > 24 && <DrawnBox svg={look.camera({ w: l.camera.w, h: l.camera.h })} w={l.camera.w} h={l.camera.h} style={{ position: "absolute", left: l.camera.x, top: l.camera.y }} />}
      {l.cells.map((cell) => <CellOver key={cell[0]} stands={cell.map((f) => l.stands.get(f)!)} enemies={cell.map(enemyOf)} g={g} />)}
      <DrawnBox svg={shut ? look.cell({ w: l.cage.w, h: l.cage.h }) : look.cage({ w: l.cage.w, h: l.cage.h }, undefined, rods)} w={l.cage.w} h={l.cage.h} attrs={{ "data-cage-behind": shut ? "shut" : "open" }} style={{ position: "absolute", left: l.cage.x, top: l.cage.y, zIndex: 1 }} />
    </>
  );
}

/** The place a stop with no fight behind it stands in: its floor's corridor. */
export const placeOfStop = (m: Model): string => look.corridor(pageObs(m)?.run.act ?? 1);

/** A picture of a place, as wide and as high as the window: as it was filmed, else as the stage paints it. */
export function PlaceBehind(props: { readonly place: string; readonly w: number; readonly h: number }) {
  return useOwnStage() && filmed(props.place) === null ? <Corridor place={props.place} w={props.w} h={props.h} /> : <Art artKey={props.place} w={props.w} h={props.h} fit="cover" />;
}

/** What lives in that picture, over the shade: the light of the stage's wall alone, since a style's plate has no lamps of ours. */
export function PlaceAlive(props: { readonly place: string; readonly w: number; readonly h: number }) {
  return useOwnStage() && filmed(props.place) === null ? <CorridorAlive {...props} /> : null;
}

/** From where to where a page is written, across: its words, pictures and controls, in the window's px. */
export type Written = readonly [from: number, to: number];

const black = (left: number): string => `rgb(0 0 0 / ${Number((1 - left).toFixed(3))})`;

/** The shade across a page: `LEFT` where it is written and wherever that is not known, `BESIDE` well away from it. */
function shadeOver(written: Written | null): string {
  if (written === null) return `linear-gradient(90deg, ${black(LEFT)}, ${black(LEFT)})`;
  const [from, to] = written;
  return `linear-gradient(90deg, ${black(BESIDE)} ${from - FADES}px, ${black(LEFT)} ${from}px, ${black(LEFT)} ${to}px, ${black(BESIDE)} ${to + FADES}px)`;
}

/** A place's picture out of focus behind a page, and as dark as it is beside one's words. */
export const DIMMED: CSSProperties = { background: black(BESIDE), backdropFilter: `blur(${BLUR}px)`, WebkitBackdropFilter: `blur(${BLUR}px)` };

/** Where the words, pictures and controls `page` holds stand, in the px of `pane`, which is `w` of them wide. */
function boxesOn(page: Element, pane: Element, w: number): readonly Rect[] {
  const at = pane.getBoundingClientRect(), by = at.width === 0 ? 0 : w / at.width, all: Rect[] = [];
  const take = (r: DOMRect): void => {
    if (r.width > 0) all.push({ x: (r.left - at.left) * by, y: (r.top - at.top) * by, w: r.width * by, h: r.height * by });
  };
  for (const e of page.querySelectorAll("button, img, svg, canvas, [data-drawn]")) take(e.getBoundingClientRect());
  const words = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (words.nextNode()) {
    range.selectNodeContents(words.currentNode);
    take(range.getBoundingClientRect());
  }
  return by === 0 ? [] : all;
}

/** Where a page is written, across; null with nothing on it. */
const writtenOf = (all: readonly Rect[]): Written | null => (all.length === 0 ? null : [Math.floor(Math.min(...all.map((r) => r.x))), Math.ceil(Math.max(...all.map((r) => r.x + r.w)))]);

/**
 * The window a page stands in, `place`'s picture in it or none over the stage, and the shade over that. `page`: the page
 * itself, beside this one's layer, by its selector. `foot`: how far down the picture goes. `comes`: the shade comes up.
 */
function Pane(props: { readonly at: Rect; readonly radius: number | string; readonly page: string; readonly place: string | null; readonly foot: number; /** The backdrop of the room whose floor goes on under it. */ readonly ground?: string | undefined; readonly comes: boolean; /** The fight's last picture stands behind what it pays (end-screen.tsx): sharp, and evenly a little darker. */ readonly frozen?: boolean; /** What stands far back in it (in-picture.tsx), and himself, whom it is not behind. */ readonly far?: Far | null }) {
  const { at, foot } = props;
  const pane = useRef<HTMLDivElement>(null);
  const [written, setWritten] = useState<Written | null>(null);
  useLayoutEffect(() => {
    const page = pane.current?.closest("[data-region=behind]")?.parentElement?.querySelector(props.page);
    const now = page == null ? null : writtenOf(boxesOn(page, pane.current!, at.w));
    if (now?.[0] !== written?.[0] || now?.[1] !== written?.[1]) setWritten(now);
  });
  // Behind what a fight pays the stage draws the floor on to the window's foot by itself (`stageScene`).
  const goesOn = props.frozen === true && ownStage();
  const blur = props.frozen === true ? "none" : `blur(${BLUR}px)`;
  const comes = props.comes ? { animation: `yard-comes ${COMES}ms ease-out` } : {};
  const over: CSSProperties = { position: "absolute", left: 0, width: at.w, ...comes };
  const { far } = props;
  const taken = (picture: Element): readonly Rect[] => {
    const layer = picture.closest("[data-region=behind]")!;
    const all = [...(layer.parentElement?.querySelectorAll(`${props.page}, [data-region=run-bar], [data-region=relics], [data-region=corner]`) ?? []), ...[...layer.children].filter((e) => !e.contains(picture))];
    // One as wide as the window is the frame's lines or the lockers' painting, whose parts stand in it.
    return [...all.flatMap((e) => boxesOn(e, picture, at.w)).filter((r) => r.w < 0.9 * at.w), ...(far?.him == null ? [] : [far.him])];
  };
  const inPicture = far == null ? null : <InPicture key={far.stop} {...far} w={at.w} taken={taken} comes={comes.animation} />;
  return (
    <div ref={pane} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, borderRadius: props.radius, overflow: "hidden", zIndex: 2 }}>
      {props.place !== null && <PlaceBehind place={props.place} w={at.w} h={at.h} />}
      {props.frozen === true && inPicture}
      {!goesOn && foot < at.h && props.ground !== undefined && <div style={{ ...over, top: foot - MELTS, height: at.h - foot + MELTS, background: `linear-gradient(transparent, ${floorOf(props.ground).near} ${MELTS}px)` }} />}
      <div data-shade="" style={{ ...over, top: 0, height: at.h, background: props.frozen === true ? black(FROZEN) : shadeOver(written), backdropFilter: blur, WebkitBackdropFilter: blur }} />
      {props.frozen !== true && inPicture}
      {props.place !== null && <PlaceAlive place={props.place} w={at.w} h={at.h} />}
    </div>
  );
}

/** What stands far back in the picture behind a page, at which stop, and where he stands himself in the room he won. */
type Far = { readonly seen: Sighting; readonly stop: string; readonly end: FarEnd; readonly him: Rect | null };

/** The same for a page's picture `at` its window, over `scene` or a place (skin/corridor.tsx); null where nothing stands there. */
function farOf(m: Model, scene: CagedScene | null, at: Rect): Far | null {
  const o = pageObs(m), seen = sightingOf(o), him = scene?.figures.find((f) => f.id === HERO);
  if (seen === null) return null;
  const stop = `${o!.run.act} ${o!.run.map?.at}`;
  if (scene === null || him === undefined) return { seen, stop, end: { foot: PLACE_FLOOR * at.h, tall: PLACE_TALL * at.h, dim: PLACE_DIM }, him: null };
  const x = scene.rect.x + him.feet.x - at.x, y = scene.rect.y + him.feet.y - at.y, tall = him.height;
  return { seen, stop, end: farEndOf({ feet: { y }, height: tall }), him: { x: x - 0.62 * tall, y: y - tall, w: 1.24 * tall, h: tall } };
}
/** Where a place's floor begins, down its picture (skin/corridor.tsx), how tall what stands at its far end is there at most, of its height, and as dark as the shade there; under that shade's blur it was no more than a stain (a phone, 2026-12-24). */
const PLACE_FLOOR = 0.65, PLACE_TALL = 0.12, PLACE_DIM = "brightness(0.38) saturate(0.7) blur(0.7px)";

const BEHIND: CSSProperties = { position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" };

/** What lies behind a page between fights: the room just won, or the place the stop is in. */
export function RoomBehind(props: { readonly model: Model; readonly dress: Dress | null; readonly box: DesignBox }): ReactNode {
  const { box, dress } = props;
  const moves = useMoves();
  const at = dress?.frame.window(box) ?? { x: 0, y: 0, ...box.size };
  const won = wonModel(props.model);
  // Of the board's pages the Rest room alone has a place behind it (views.tsx `RestPage`).
  const view = pageObs(props.model)?.screen.view;
  // The room's picture ends where the stage does; a place's fills the window.
  const scene = won === null ? null : sceneOf(won, box);
  const stage = scene?.rect ?? null;
  const foot = stage === null ? at.h : Math.min(at.h, stage.y + stage.h - at.y);
  return (
    // Its own layer, so nothing in it comes over the page; the stage is under it, where the shade's blur reads it.
    <div data-region="behind" data-behind={won === null ? "place" : "won"} aria-hidden="true" style={scene === null ? BEHIND : { ...BEHIND, ...litBy(scene.backdrop) }}>
      {won !== null && <RoomWon won={won} dress={dress} box={box} onStage />}
      <Pane at={at} radius={dress?.frame.radius ?? 0} page={`[data-region="${view === "board" ? "rest" : view}"]`} place={won === null ? placeOfStop(props.model) : null} foot={foot} ground={scene?.backdrop} comes={won !== null && moves && props.model.shell.back !== true} frozen={won !== null && view === "reward"} far={farOf(props.model, scene, at)} />
    </div>
  );
}

/** What lies behind the rest just taken, in the window its button fills (views.tsx `RestedOver`): the corridor he slept in, over whatever page is under it. */
export function RestBehind(props: { readonly model: Model; readonly at: Rect; readonly radius: number | string }): ReactNode {
  return (
    <div data-region="behind" data-behind="place" aria-hidden="true" style={{ ...BEHIND, zIndex: "var(--z-dialog)" }}>
      <div style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.at.w, height: props.at.h, borderRadius: props.radius, background: "var(--back)" }} />
      <Pane at={props.at} radius={props.radius} page="[data-move-on=rest-seen]" place={look.corridor(pageObs(props.model)?.run.act ?? 1)} foot={props.at.h} comes={false} />
    </div>
  );
}
