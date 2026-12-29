// What the train's motion is made of (scenery.ts puts it together): how the train is going this frame, which every part
// draws from, and what each part is. The land (land.ts) goes by under the train, the running gear (gear.ts) turns under
// the painted engine and cars, the smoke (smoke.ts) streams back over them, and the ride (ride.ts) sways each vehicle.
//
// The train heads left, so everything of the land goes to the right. Lengths are stage px unless said. A frame that is
// not `moving` (motion off, a frozen page) is the rest picture: `way`, `clock` and `rush` 0, the same whenever taken.

import type { Container, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { hash01 } from "../../../../packages/shell/src/stage/rig.ts";
import type { Running } from "../scene.tsx";
import { FIG } from "../shape.tsx";
import type { Loop, Stride } from "./strides.ts";

/** A foe's own place in the beat, so no two run in step. */
export const saltOf = (who: FigureId): number => hash01(who, 11);

/** A figure of the scene where it stands this frame, its ride counted: the middle of its foot, and its size. */
export type Standing = { readonly id: FigureId; readonly art: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly turn: number; /** With no pale rim (`StageFigure.bare`). */ readonly bare?: boolean; /** The row of the ground he stands on, whatever lifts him off it; none for one on the train or on his way up to it. */ readonly row?: number };

/**
 * What rides a carriage beside its card, by the card (its uid), so a fire and a herd go where their card goes: `who` is the
 * carriage it stands on now; `alight` the turn ends its fire has left, 0 for none; `cows` how many are aboard.
 */
export type Load = { readonly card: number; readonly who: FigureId; readonly alight: number; readonly cows: number };
/** Every carriage on fire or with a cow aboard, front to back, and the cows in the cab, where none has a carriage to ride. */
export type Aboard = { readonly loads: readonly Load[]; readonly cab: number };
export const NOBODY: Aboard = { loads: [], cab: 0 };

/**
 * What rides the train as its rules keep it (mechanics `TrainState`): by card uid as text, and the cows in the cab.
 * `copies`: the cards whose carriages a foe has cast a copy of (rail/copies.ts), each 1; absent for none.
 */
export type Riding = { readonly alight: Readonly<Record<string, number>>; readonly cows: Readonly<Record<string, number>>; readonly cab: number; readonly copies?: Readonly<Record<string, number>> };

/** An empty train's. */
export const NO_RIDING: Riding = { alight: {}, cows: {}, cab: 0 };

const less = (r: Readonly<Record<string, number>>, card: string): Readonly<Record<string, number>> => (r[card] === undefined ? r : Object.fromEntries(Object.entries(r).filter(([k]) => k !== card)));

/** `r` with these copies: none of them is no word of them, as the rules' own state is read (engine.tsx `trainOn`). */
export const withCopies = ({ copies: _was, ...r }: Riding, copies: Readonly<Record<string, number>>): Riding => (Object.keys(copies).length === 0 ? r : { ...r, copies });

/** What rides it after the train tells `ev` of a card, `n` with it: the page plays a step event by event (engine.tsx `fold`). */
export function ridingAfter(r: Riding, ev: string, card: number | undefined, n: number): Riding {
  const k = String(card);
  switch (ev) {
    case "light":
      return card === undefined ? r : { ...r, alight: { ...r.alight, [k]: n } };
    case "cows":
      return card === undefined ? r : { ...r, cows: { ...r.cows, [k]: (r.cows[k] ?? 0) + n } };
    case "cab":
      return { ...r, cab: r.cab + n };
    // Every cow but those of the carriage they gather on is on its way there, or to the cab.
    case "gather":
      return { ...r, cows: r.cows[k] === undefined ? {} : { [k]: r.cows[k] }, cab: card === undefined ? r.cab : 0 };
    case "out":
      return { ...r, alight: less(r.alight, k) };
    case "cast":
      return card === undefined ? r : withCopies(r, { ...r.copies, [k]: 1 });
    case "melts":
      return withCopies(r, less(r.copies ?? {}, k));
    // The next card coupled takes the cab's cows: it is told as `cows`, just after.
    case "couple":
      return { ...r, cab: 0 };
    case "burnUp":
    case "loose":
    case "saved":
    case "tip":
    case "cut":
    case "kick":
    case "uncouple":
    case "hook":
    case "pull":
      return { ...r, alight: less(r.alight, k), cows: less(r.cows, k) };
    default:
      return r;
  }
}

/** What rides it as a turn starts: the end of the one before took a turn end off every fire. */
export const ridingNext = (r: Riding): Riding => ({ ...r, alight: Object.fromEntries(Object.entries(r.alight).map(([k, ends]) => [k, Math.max(1, ends - 1)])) });

/** What rides each carriage, front to back, by the card on each flatcar. */
export function aboardOf(cars: Readonly<Record<string, number>>, r: Riding): Aboard {
  const loads = Object.entries(cars)
    .map(([flatcar, card]): Load & { readonly at: number } => ({ at: Number(flatcar), card, who: FIG.car(Number(flatcar)), alight: r.alight[String(card)] ?? 0, cows: r.cows[String(card)] ?? 0 }))
    .filter((l) => l.alight > 0 || l.cows > 0)
    .sort((a, b) => a.at - b.at);
  return { loads: loads.map(({ card, who, alight, cows }) => ({ card, who, alight, cows })), cab: r.cab };
}
/** What a scene says of it (scene.tsx `Running.aboard`), read. */
export const aboardIn = (said: string | undefined): Aboard => (said === undefined ? NOBODY : (JSON.parse(said) as Aboard));

export type Going = {
  readonly moving: boolean;
  /** Ms since the frame before (0 at rest), and the motion's own clock: it stands while the page's does. */
  readonly dt: number;
  readonly clock: number;
  /** The clock a foe's legs go by (travel.ts `stride`). */
  readonly stride: number;
  /** How far the land has gone by at the rail since the page opened, in px at the train's largest size (`scale` 1). */
  readonly way: number;
  /** Px a ms the rail goes by now, at `scale` 1. */
  readonly speed: number;
  /** `speed` over the cruising speed: 1 while the player thinks, up to `HARD` at a highball's height. */
  readonly pace: number;
  /** How much smoke and light she has, 1 to 0 as the fire goes out; whether she is near her end, and it comes thin, with gaps; and whether her last blow has landed, and no more of it comes. */
  readonly breath: number;
  readonly low: boolean;
  readonly out: boolean;
  /** One of them falls by a way of his own (rail/falls.ts): the track he ran on lies there still. */
  readonly falls: boolean;
  /** How much of the page that track has yet to be laid over, from the right end on, 1 to 0: the car under one thrown brings it with it. */
  readonly unlaid: number;
  /** The row the far bank of a river lies at (rail/river.ts); 0 for none. */
  readonly shore: number;
  /** How far the dark has come over the land as an act's last boss lies in it (rail/falls.ts), 0 to 1. */
  readonly dark: number;
  /** How much of a cruise she rolls at, 0 as she stands to 1; and whether what comes out of her goes on while she does. */
  readonly rolls: number;
  readonly idles: boolean;
  /** 0 cruising to 1 at a highball's height: what blurs, streaks and throws sparks. */
  readonly rush: number;
  /** How large the train is drawn against its largest (1): the land on the rail is drawn to the same scale. */
  readonly scale: number;
  /** The rail's row. */
  readonly rail: number;
  readonly view: SceneryView;
  readonly page: Running["page"];
  /** `Running.built`. */
  readonly built: boolean;
  readonly act: 1 | 2 | 3;
  /** The Heat in the boiler, and how that burns: 0 cold to 1, half way at 8. */
  readonly heat: number;
  readonly fire: number;
  /** How much deeper the night is drawn round what burns, 0 to 1 (fire.ts): a lamp shows more in it. */
  readonly night: number;
  readonly engine: Standing;
  /** Every figure on the stage, the engine among them. */
  readonly standing: readonly Standing[];
};

/** The engine and tender's length at the train's largest size on the desk (layout.tsx `ENGINE_MOST`): `scale` 1. */
export const FULL_ENGINE = 557;
/**
 * How far past the page's sides the land is drawn, for a heavy blow shoves the whole picture aside for a moment (the
 * shell's director.ts `punch`, 49 px at its most). Regression (a player's look, 2026-12-24): the page's dark ground showed
 * down its edge in that moment.
 */
export const SHOVED = 56;
/** Px a ms the rail goes by at `scale` 1 while the player thinks. */
export const CRUISE = 0.4;
/** A highball's pace at its height, and a run's as the turn's cars fire. */
export const HARD = 3.6;
export const RUN = 1.7;

/** The land: every layer of the act's place, going by. */
export type Land = {
  /** Behind the train, and in front of it (what passes between it and the eye: thin and quick, never over a plate). */
  readonly back: Container;
  readonly front: Container;
  /** The land now standing, by its name (../lands.ts), and what a fight has in its own name, that stands in it; the pictures it starts to load. */
  place(land: string, named?: string): readonly Promise<unknown>[];
  /** Whether its pictures are in, so it can stand in the painted backdrop's place. */
  ready(): boolean;
  draw(g: Going): void;
  destroy(): void;
};

/**
 * The running gear: wheels and rods on each figure's own drawing, `turned` where that is drawn left for right; true for
 * one it draws whole. `man`: where his feet are drawn this frame, where in his drawing they are, and `lift` how far over his ground, px. `loop`: how the rope
 * over his head is held as he throws it, null while it is out of his hand (ropes.ts). `trips`: how far his forelegs have
 * gone from under him, a share of his height (stumble.ts).
 */
export type Gear = {
  /** The painted horses, cut in pieces, once they are in. */
  horses(): Texture | null;
  /** The painted drawings a figure runs in, once they are in; null for one that has none. */
  strideOf(art: string): Stride | null;
  /** What carries a man on the rails: it lies behind the figures, on the line. */
  readonly back: Container;
  /** Where the hind wheel of the handcar `who` stands on meets the rail; null for one on none. */
  hindWheel(who: FigureId): { readonly x: number; readonly y: number } | null;
  dress(who: FigureId, at: { readonly art: string; readonly pose: string; readonly w: number; readonly h: number }, layer: Container, g: Going, turned?: boolean, man?: { readonly x: number; readonly y: number; readonly feet: number; readonly behind?: number; readonly struck?: number | null; readonly lift?: number }, loop?: Loop | null, trips?: number): boolean;
  /** Each frame, before the figures are dressed. */
  draw(g: Going): void;
  destroy(): void;
};

/** The smoke, the steam, the sparks and the dust, behind the figures and over them. */
export type Smoke = {
  readonly back: Container;
  readonly front: Container;
  draw(g: Going): void;
  /** The whistle blown, a car fired, the last steam gone out of her: a burst where it happened, now. */
  burst(kind: "whistle" | "fire" | "knock" | "sigh", at: Standing): void;
  destroy(): void;
};
