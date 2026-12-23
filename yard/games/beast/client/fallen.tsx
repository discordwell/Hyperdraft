// The fallen on a fight's floor (T7 round 10, the fallen unit, 2026-12-15; LN203 to LN208): the Site's dead staff the
// game's data puts in this room (../art/fallen.ts `fallenIn`, carried on the observation as `BeastObs.fallen`), laid on
// the floor behind the fighters, each a figure of the stage lying down, with a hover over it that says who they were and their
// viewer status. Dress and lore: nothing here is a control, takes a press or changes a step.
//
// - `fallenLaid`: where each body lies (`Layout.fallen`), for both layouts (table.tsx, phone/fight.tsx): beside the last
//   figure of the row, on the floor as it is for the whole fight (every thing at its home), never across a figure; further
//   up the floor and smaller where there is less room, and not at all where there is none.
// - `fallenFigures`: each body as the stage's figure (`StageFigure`, kind `down`), for table.tsx's `sceneOf`.
// - `FallenSpots`: the hover over each body (`data-fallen`), for fight.tsx, drawn before the fighters' own hovers so
//   theirs stay on top where the two meet. It waits for its body to stand in its place, as a plate does.
//
// A body's `Placed.box` is the floor it covers as it lies, and its figure is as tall as that box: the stage scales a
// drawing by its own height (the 2D stage by the drawing's ink, the 3D cast by its rig), so the body is drawn as long as
// its stand-in's reach makes it (art.tsx `figureReach`), and the box is laid that long.

import type { FigureId, Rect, StageFigure } from "../../../packages/shell/src/game.ts";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { FallenPerson, FallenRole as DataRole } from "../art/fallen.ts";
import { fallenIn } from "../art/fallen.ts";
import type { Fallen, FallenIn, FallenRole, Layout, Placed } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { figureReach } from "./art.tsx";

// The data's own shapes are the client's: art/fallen.ts writes them apart from the client's project, so they are held
// equal here, where both are read.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const sameRoles: Same<FallenRole, DataRole> = true;
const samePerson: Same<Fallen, FallenPerson> = true;
void [sameRoles, samePerson, fallenIn satisfies FallenIn];

/**
 * How the fallen lie, at the far end of the things' row, on a desk and on a phone alike: a body's length as a share of his
 * height, at the most and at the least; how far up the floor the front one lies, as a share of his height, the farthest any
 * lies (the floor meets its back wall about 0.4 up: seen at 0.38, a body was a doll at the foot of the wall), and each behind another.
 *
 * 2026-12-22, the owner, of the first fight: the fallen man "seems to float" behind a thing, its intent over his face. He
 * lies on the floor, his face clear of every thing and its chips. 2026-12-23, asked for so: beside the last figure and never
 * across one, on a phone too, where he lay over a moth's head as if it wore him; with less room further back and smaller,
 * and with none he is not drawn there.
 */
const LIES = { long: 0.55, least: 0.3, near: 0.02, far: 0.3, apart: 0.14 } as const;
/** Further up the floor, smaller: the share of its size a body loses for each share of his height it lies further back. */
const SHRINK = 1.1;
const sizeAt = (up: number): number => 1 - SHRINK * (up - LIES.near);
/** Between the last figure and the bodies. */
const CLEAR = 6;
/** The share of the row's things' room they give the fallen, at the most. */
const ROW_GIVES = 0.09;
/** How fast the column opens past the least row that holds a body, in px of column for each px of row. */
const COLUMN_OPENS = 4;

/** The least column that holds a body beside a Beast `tall`: the shortest, as far back as one lies (and a px, as every box is whole px). */
const leastColumn = (tall: number): number => LIES.least * sizeAt(LIES.far) * tall + CLEAR + 1;

/**
 * How wide a column past the last thing the fallen take of a things' row `row` wide, beside a Beast `tall`: what its
 * things leave of it (`wanted` in all), up to a body's whole length, past the cell the last of them would be shut in
 * (`cell` wider than it is); where that is under the least a body lies in, that least, if every line keeps its own (`lines` in all) and the things give up no more than `ROW_GIVES` of their room; else
 * none. Under the least such row it closes over a few px of the window and never in one step, so nothing in the row jumps
 * as the window is resized.
 */
export function fallenColumn(tall: number, row: number, lines: number, wanted: number, cell = 0): number {
  const least = leastColumn(tall) + cell;
  const needs = Math.max(lines + least, Math.min(least / ROW_GIVES, (1 - ROW_GIVES) * wanted + least));
  if (row < needs) return Math.max(0, least - COLUMN_OPENS * (needs - row));
  return Math.min(LIES.long * tall + CLEAR + cell, row - lines, Math.max(least, row - wanted));
}

/**
 * The floor the fallen are laid on: the fighters' line (`ground`), the Beast's height, where the floor ends for them
 * (`right`), and the box of everything that stands on it at some point of the fight, whether it is loose, in the cage or
 * shut now, so a body lies in one place all fight.
 */
export type Floor = { readonly ground: number; readonly tall: number; readonly right: number; readonly standing: readonly Rect[] };

/**
 * Where each body lies, in design px: between the last figure and the floor's end, their heads at that end, the last at the
 * front, each before it a little further up the floor and smaller, drawn first and so behind it. Where the shortest body
 * has no room at the front they all lie as far back as makes them small enough; whoever would lie further back than the
 * floor reaches is not laid. Every place follows the window, none steps from one spot to another as it is resized.
 *
 * Regressions (the verifier, T7 r10, 2026-12-15): laid clear of what stood at that moment, a body moved across the floor
 * in the middle of a turn; and on a full floor bodies lay inside the open cage and under the moths. (2026-12-23) Up to
 * half of a body was let lie behind a figure, and a phone's bodies were laid on a desk's floor and carried over by their
 * shares of it: in the Laundry one lay across the third moth's head.
 */
export function fallenLaid(fallen: readonly Fallen[], floor: Floor): Placed[] {
  const { ground, tall, right } = floor;
  // What hangs higher than any of them lies is over them, not beside them.
  const over = ground - (LIES.far + 0.1) * tall;
  const room = right - CLEAR - Math.max(...floor.standing.filter((r) => r.y + r.h > over).map((r) => r.x + r.w));
  const long = Math.max(LIES.least * tall, Math.min(LIES.long * tall, room));
  const front = LIES.near + Math.max(0, 1 - room / long) / SHRINK;
  return fallen.flatMap((p, i): Placed[] => {
    const back = fallen.length - 1 - i;
    const up = front + back * LIES.apart;
    if (up > LIES.far + 1e-6) return [];
    const w = Math.floor(long * sizeAt(up));
    const h = Math.max(1, Math.round(w / (2 * figureReach(ART.fallen(p.role)))));
    // Every second one lies at the other end of the front one's length.
    const inward = back % 2 === 0 ? 0 : Math.floor(long * sizeAt(front)) - w;
    return [{ figure: p.id, box: { x: Math.floor(right) - w - inward, y: Math.round(ground - tall * up) - h, w, h } }];
  });
}

/**
 * Each body as the stage stands it: a figure down, lying where its place says, in the stage's own px, facing either way.
 * Down, not a bystander: the stage flinches a bystander when a blow lands near it and shifts its weight now and then,
 * and a figure down stays as it lies. Regression (the stage contract, T7 r10, 2026-12-14): as bystanders, two bodies
 * moved a pixel a frame with no cue that named them, flinching at the Fright landing on the things beside them.
 */
export function fallenFigures(fallen: readonly Fallen[], layout: Pick<Layout, "stage" | "fallen">): StageFigure[] {
  return fallen.flatMap((p, i): StageFigure[] => {
    const at = layout.fallen.find((x) => x.figure === p.id);
    if (at === undefined) return [];
    const b = at.box;
    return [
      {
        id: p.id,
        art: ART.fallen(p.role),
        faces: i % 2 === 0 ? "right" : "left",
        feet: { x: b.x + b.w / 2 - layout.stage.x, y: b.y + b.h - layout.stage.y },
        height: b.h,
        weight: "heavy",
        kind: "down",
        dark: false,
      },
    ];
  });
}

/**
 * A fallen person's viewer status, as the tooltip over them says it: one whole sentence (docs/yard/harness/WORDS.md).
 * 2026-12-13, beast LN205, the owner: "how many of your videos they liked and whether they were a subscriber or not."
 */
export function viewerLine(p: Pick<Fallen, "liked" | "subscribed">): string {
  return `They liked ${p.liked === 0 ? "none" : p.liked} of your videos and ${p.subscribed ? "were a subscriber" : "were not a subscriber"}.`;
}

/** The hovers over the bodies on the floor, each at its place: who they were and their viewer status. */
export function FallenSpots(props: { readonly fallen: readonly Fallen[]; readonly placed: readonly Placed[] }) {
  return (
    <>
      {props.fallen.map((p) => {
        const at = props.placed.find((x) => x.figure === p.id);
        return at === undefined ? null : <FallenSpot key={p.id} person={p} box={at.box} />;
      })}
    </>
  );
}

/** One body's hover: no control and no press, unseen and untouchable until the body stands in its place. */
function FallenSpot(props: { readonly person: Fallen; readonly box: Rect }) {
  const { person: p, box } = props;
  const arrived = useArrived(p.id);
  const tip = useTip({ title: p.who, line: viewerLine(p) }, { focusable: false });
  return <div {...tip} data-fallen={p.id} aria-hidden="true" style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, ...arrivedStyle(arrived) }} />;
}
