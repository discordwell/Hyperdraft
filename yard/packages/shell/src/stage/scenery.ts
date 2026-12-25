// A game's own drawing on the 2D stage, round the figures the shell stands (game.ts `StageTable.scenery`): the land a
// train runs through, its wheels and rods, its smoke (asks last-train T6-moving-ground and T6-train-stage). The game owns
// the module and draws in Pixi; the shell loads it with the stage, hands it the scene, the beats and each frame's times,
// and draws what it answers. Until its pictures are in, and wherever WebGL is missing, the backdrop stands in its place.
//
// Time. A frame that is not `moving` (motion off, a frozen page) is the scenery at rest: the same picture whenever it is
// taken. `dt` is never more than 100 ms, so a page left and come back to does not leap.
//
// It moves nothing the page reads: a figure's sway (`carry`) is a few pixels about its place, and the plates, the cards
// and the drop places stand where the scene puts them. While its camera is away from rest nobody is said to stand in
// their place, so the figures' plates wait for it.

import type { Container } from "pixi.js";
import type { ArtTable, Beat, FigureId, MotionLevel, StageScene } from "../game.ts";
import type { StageTokens } from "./light.ts";

export type SceneryDeps = { readonly art: ArtTable; readonly tokens: StageTokens };

export type SceneryFrame = {
  /** The page's clock (ms). */
  readonly now: number;
  /** Ms of the page's clock since the frame before, at most 100; 0 on a frame that is not `moving`. */
  readonly dt: number;
  /** The stage's time (ms at Normal speed), which the cues' times are in: it runs faster while a replay is skipped. */
  readonly t: number;
  readonly level: MotionLevel;
  /** False at motion off and on a frozen page: draw the scenery at rest. */
  readonly moving: boolean;
  /** Where a figure is this frame; null for one not on the stage. */
  readonly where: (who: FigureId) => Whereabouts | null;
  /** How far the blow that lands on one at `lands` (the stage's time) moves it off there, px to the right: how far it will, before it lands (director.ts `knocks`). `light`: a scratch. */
  readonly knocks: (who: FigureId, lands: number, light: boolean) => number;
  /** Where on its body a blow from over it lands, px right of its feet: at `up` of its height, on the drawing it is struck in, or, `light`, on the one it has. The blow's star bursts there (effects.ts `landsOn`). */
  readonly struck: (who: FigureId, light: boolean, up: number) => number;
};

/** Where a figure's feet stand and how tall it is drawn, on its way to its place too; and of one that falls (StageFigure.lies), where it went over, when, and when it comes down, in the stage's time. */
export type Whereabouts = { readonly x: number; readonly y: number; readonly height: number; readonly falls?: { readonly x: number; readonly at: number; readonly lands: number } };

/** How a figure rides this frame, on top of every move the shell gives it. */
export type Carry = {
  /** Px it stands off its place, right and down. */
  readonly dx: number;
  readonly dy: number;
  /** Radians it turns about its feet, clockwise. */
  readonly turn: number;
  /** How high its drawing is, about its feet: 1 as drawn, less than 0 on its head, as of one that rolls over. Absent: 1. Its shadow stays as it is. */
  readonly tall?: number;
  /** Px the front end of the drawing the scenery has in its place is lower than the shell's own has it (its hind end: less than 0), as of one whose forelegs fold: a mark on it goes down with it. */
  readonly bows?: number;
  /** Its drawing at rest is left for right, about its feet, turned from where the scene has it face, as of one with his back to them; whatever it strikes in or is struck in is as it faces. Absent: as it faces. */
  readonly about?: true;
  /** Px further from the eye than its own the ground is that it goes on there, round another: its shadow lies on that, and whoever stands nearer is drawn over it. Absent: its own. */
  readonly beyond?: number;
  /** Whether it breathes as the shell's figures do: false for an engine or a car. */
  readonly breathes: boolean;
  /** Its value, 1 as drawn. */
  readonly value: number;
  /** The pose it is drawn in while it does nothing else (a dog's stride at its longest): one it has a drawing of. */
  readonly pose?: string;
  /** Px that drawing is moved over, right, so its body lies where the rest's does; its shadow stays. Only while it is the one drawn. */
  readonly lays?: number;
  /** It comes in from past the page's edge or goes out over it, as a train rolls in: its drawing is not held inside (actors.ts `inside`). */
  readonly past?: true;
  /** How much of the way from where one that fell went down to where the scene has it lie (StageFigure.lies) the ground has brought it, 0 to 1, in place of the stage's own even way there. */
  readonly brought?: number;
};

/** What a scene is drawn through: `zoom` times as large, the stage's point (`x`, `y`) staying where it is. */
export type Camera = { readonly x: number; readonly y: number; readonly zoom: number };

/** The part of the stage drawn, in stage px: the scene's rect and what it bleeds past its sides. */
export type SceneryView = { readonly left: number; readonly right: number; readonly height: number };

/** When a scene is placed: before the stage's first frame too, and long after its last one, where the page hid it since. */
export type SceneryNow = {
  /** The stage's time, as a frame's `t`. */
  readonly t: number;
  /** Whether the stage moves, as a frame says it. */
  readonly moving: boolean;
};

export type Scenery = {
  /** Drawn behind the figures and their shadows, in the backdrop's place, in stage px. */
  readonly back: Container;
  /** Drawn over the figures, under the hand's shade. */
  readonly front: Container;
  /** The scene now standing, on each render of the page and each new size. Returns the pictures it starts loading. */
  place(scene: StageScene, view: SceneryView, now: SceneryNow): readonly Promise<unknown>[];
  /** Whether it draws the place itself now, so the backdrop can go. */
  covers(): boolean;
  /** A beat of the replay: when it starts and how long it lasts, in stage time. Every beat, the game's own among them. */
  beat(b: Beat, t: number, dur: number): void;
  /** The replay was skipped to its end: whatever a beat set going has ended. */
  snap(): void;
  /** Moves on to this frame, before any figure is laid out. */
  frame(f: SceneryFrame): void;
  /** How `who` rides this frame, or null to leave it to the shell. Asked only on a `moving` frame. */
  carry(who: FigureId): Carry | null;
  /**
   * What the scenery draws on a figure's own drawing (a wheel over the one in it). `layer` is the figure's, kept
   * across frames: it lies over the drawing in the drawing's own px from its top left corner, and goes where the figure
   * goes. `art` and `pose` are the drawing shown, `w` and `h` its size as the page has it, which may be less than its
   * picture's (art/sent.ts). Never asked of a stand-in. True: the layer has the whole figure in it, so the drawing itself is not
   * drawn this frame (a horse whose legs run, cut from its own drawing). "away": the scenery draws it somewhere else
   * altogether, and it throws no shadow where it stood.
   */
  dress(who: FigureId, at: { readonly art: string; readonly pose: string; readonly w: number; readonly h: number }, layer: Container): boolean | "away";
  /** The camera this frame, or null at rest. */
  camera(): Camera | null;
  destroy(): void;
};

export type SceneryMaker = (deps: SceneryDeps) => Scenery;

/** The most of the page's clock one frame moves the scenery on by. */
export const SCENERY_STEP_MS = 100;
