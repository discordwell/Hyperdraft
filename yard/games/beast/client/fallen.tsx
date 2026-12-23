// The fallen on a fight's floor (T7 round 10, the fallen unit, 2026-12-15; LN203 to LN208): the Site's dead staff the
// game's data puts in this room (../art/fallen.ts `fallenIn`, carried on the observation as `BeastObs.fallen`), laid on
// the floor behind the fighters, each a figure of the stage lying down, with a hover over it that says who they were and their
// viewer status. Dress and lore: nothing here is a control, takes a press or changes a step.
//
// - `fallenPlaces`: where each body lies (`Layout.fallen`), for table.tsx's `layoutOf`: on the fight's floor as it is
//   for the whole fight (every thing at its home, the open cage at its largest), never in the open cage, behind the
//   fighters' line, clear of every figure and its intent where the floor has room, further up the floor and smaller
//   where it has none at the front (the packet, section 18).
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

/** A body is a person this share of the Beast's height, lying this share of that height long. */
const PERSON = { tall: 0.8, long: 0.9 } as const;
/**
 * How far up the floor a body's feet may lie, as shares of his height, the front row first: the front row a little behind
 * the fighters' line, the last no further back than the floor reaches on both stages (the 3D Site's floor meets its back
 * wall about half his height up, at 1440 by 900).
 */
export const ROWS_UP: readonly number[] = [0.1, 0.2, 0.3, 0.4];
/** Further up the floor, smaller: the share of its size a body loses for each share of his height it lies further back. */
const SHRINK = 1.1;
/** Kept from the stage's sides, and the step a body is moved along the floor by, in design px. */
const EDGE = 8;
const STEP = 4;
/** The farthest a body is moved from its spot, as a share of the stage's width: half the room between two spots, so the bodies keep their spread. */
const REACH = 0.11;
/** A body that lies partly behind a fighter shows at least this share of itself, the part a pointer rests on (LN208). */
export const SEEN_LEAST = 0.5;

/**
 * The floor of a fight as it stands for the whole fight, for laying the fallen: the stage, the fighters' line (`ground`,
 * where their feet stand), the Beast's height, the box of everything that stands on the floor at some point of the fight
 * (him, his camera, every thing at its home and its intent over it, whether it is loose, in the cage or shut now), and
 * the open cage at its largest, which no body lies in.
 */
export type Floor = { readonly stage: Rect; readonly ground: number; readonly tall: number; readonly standing: readonly Rect[]; readonly cage: Rect };

/**
 * How a body lies, carried from the floor it was laid on to another (`fallenShares`): the share of the stage's width its
 * middle stands at, and how far up the floor its feet lie, as a share of his height.
 */
export type Lain = { readonly at: number; readonly up: number };

/**
 * The desk's fallen lie at the far end of the things' row, on the front of the floor: a body's length as a share of his
 * height, at the most and at the least, and how far up the floor each lies, the front one first. 2026-12-22, the owner,
 * of the first fight: the fallen man "seems to float" behind a thing, its intent over his face. He lies on the floor, his
 * face clear of every thing and its chips. Where the row is short his legs lie behind the last thing, so the things keep
 * nearly their whole size.
 */
const COLUMN = { long: 0.55, least: 0.32, up: [0.02, 0.16, 0.3] } as const;
const COLUMN_GAP = 12;
/** The share of the row's things' room they give the fallen, at the most. */
const ROW_GIVES = 0.08;
/** How fast the column opens past the least row that holds a body, in px of column for each px of row. */
const COLUMN_OPENS = 4;

/** The least column that holds bodies beside a Beast `tall`: the half of the shortest that shows. */
const leastColumn = (tall: number): number => SEEN_LEAST * COLUMN.least * tall;

/**
 * How wide a column past the last thing the fallen take of a things' row `row` wide, beside a Beast `tall`: what its
 * things leave of it (`wanted` in all), up to a body's whole length; where that is under half a body, half a body, if
 * every line keeps its least (`lines` in all) and the things give up no more than `ROW_GIVES` of their room; else none.
 * Under the least such row it closes over a few px of the window and never in one step, so nothing in the row jumps as
 * the window is resized.
 */
export function fallenColumn(tall: number, row: number, lines: number, wanted: number): number {
  const least = leastColumn(tall);
  const needs = Math.max(lines + least, Math.min(least / ROW_GIVES, (1 - ROW_GIVES) * wanted + least));
  if (row < needs) return Math.max(0, least - COLUMN_OPENS * (needs - row));
  return Math.min(COLUMN.long * tall + COLUMN_GAP, row - lines, Math.max(least, row - wanted));
}

/**
 * The fallen by their column, which ends at `right`, their heads at that end: the last at the front, each before it a
 * little further up the floor and smaller, drawn first and so behind it. A column shorter than the shortest body has its
 * legs behind the last thing, at least half of it in the column. None where the column holds no body anyone could make out.
 */
export function fallenLaid(fallen: readonly Fallen[], floor: Pick<Floor, "ground" | "tall">, column: { readonly right: number; readonly w: number }): Placed[] {
  if (column.w < leastColumn(floor.tall) - 0.5) return [];
  const long = Math.max(COLUMN.least * floor.tall, column.w - COLUMN_GAP);
  const laid = fallen.slice(0, COLUMN.up.length);
  return laid.map((p, i): Placed => {
    const back = laid.length - 1 - i;
    const up = COLUMN.up[back]!;
    const w = Math.round(long * (1 - SHRINK * (up - COLUMN.up[0])));
    const h = Math.max(1, Math.round(w / (2 * figureReach(ART.fallen(p.role)))));
    // Every second one a little further in, as far as half of it still shows.
    const inward = back % 2 === 0 ? 0 : Math.max(0, Math.min(long - w, column.w - SEEN_LEAST * w));
    return { figure: p.id, box: { x: Math.round(column.right - w - inward), y: Math.round(floor.ground - floor.tall * up) - h, w, h } };
  });
}

const area = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** A body's size on a floor, lying `up` the floor: as long as a person lies beside him there, smaller further back. */
function sizeAt(p: Pick<Fallen, "role">, floor: Pick<Floor, "stage" | "tall">, up: number): { readonly w: number; readonly h: number } {
  const scale = 1 - SHRINK * (up - ROWS_UP[0]!);
  const w = Math.max(1, Math.round(Math.min(floor.tall * PERSON.tall * PERSON.long * scale, floor.stage.w - 2 * EDGE)));
  return { w, h: Math.max(1, Math.round(w / (2 * figureReach(ART.fallen(p.role))))) };
}

/** A body's box with its middle at `mid`, lying `up` the floor, kept inside the stage. */
function boxAt(p: Pick<Fallen, "role">, floor: Pick<Floor, "stage" | "ground" | "tall">, mid: number, up: number): Rect {
  const { w, h } = sizeAt(p, floor, up);
  const { stage } = floor;
  const x = Math.min(Math.max(stage.x + EDGE, stage.x + stage.w - EDGE - w), Math.max(stage.x + EDGE, Math.round(mid - w / 2)));
  return { x, y: Math.max(stage.y, Math.round(floor.ground - floor.tall * up) - h), w, h };
}

/** A box moved along the floor out of the open cage, to the nearer side of it. */
function outOfCage(b: Rect, cage: Rect): Rect {
  if (b.x + b.w <= cage.x || b.x >= cage.x + cage.w) return b;
  return b.x + b.w / 2 < cage.x + cage.w / 2 ? { ...b, x: Math.round(cage.x - b.w) } : { ...b, x: Math.round(cage.x + cage.w) };
}

/**
 * Where each body lies, in design px (the packet, section 18: "clear of every figure's place and of the open cage").
 * The floor is the fight's whole (`Floor`), so a body lies in one place all fight, whoever runs into the cage or is shut.
 * Each body, in turn, takes the first of these that the floor has: a clear place within `REACH` of its spot, the front
 * row first; a clear place anywhere on the floor, the front row first; the place where it shows most of itself, at least
 * `SEEN_LEAST`, behind a fighter. A body with none of these is not laid in this room: never in the open cage, never under
 * a fighter where no pointer finds it. Pure.
 *
 * Regressions (the verifier, T7 r10, 2026-12-15): laid clear of what stood at that moment, a body moved across the floor
 * in the middle of a turn when things ran into the cage, onto the home a caged thing had left, over its line; and on a
 * full floor bodies lay inside the open cage, where a person reads as caged, and under the moths.
 */
export function fallenPlaces(fallen: readonly Fallen[], floor: Floor): Placed[] {
  const { stage } = floor;
  const at = new Map<FigureId, Rect>();
  /** The body's best place of a rank no worse than `tier` (0 clear near its spot, 1 clear, 2 partly behind), or null. */
  const bestOf = (p: Fallen, tier: number): Rect | null => {
    const want = stage.x + p.at * stage.w;
    let best: { readonly box: Rect; readonly rank: readonly number[] } | null = null;
    for (const [row, up] of ROWS_UP.entries()) {
      const { w } = sizeAt(p, floor, up);
      for (let mid = stage.x + EDGE + w / 2; mid <= stage.x + stage.w - EDGE - w / 2; mid += STEP) {
        const box = boxAt(p, floor, mid, up);
        if (area(box, floor.cage) > 0 || [...at.values()].some((b) => area(box, b) > 0)) continue;
        const cover = Math.min(1, floor.standing.reduce((a, r) => a + area(box, r), 0) / (box.w * box.h));
        const off = Math.abs(box.x + box.w / 2 - want) / stage.w;
        // Clear near its spot; clear anywhere; else showing most of itself, never less than `SEEN_LEAST`.
        const rank = cover === 0 ? [off <= REACH ? 0 : 1, row, off] : cover <= 1 - SEEN_LEAST ? [2, Math.round(cover * 20), row, off] : null;
        if (rank !== null && rank[0]! <= tier && (best === null || before(rank, best.rank))) best = { box, rank };
      }
    }
    return best?.box ?? null;
  };
  // Every body near its spot first, then anywhere clear, then partly behind: a body never takes the place another has by its own spot.
  for (const tier of [0, 1, 2])
    for (const p of fallen) {
      if (at.has(p.id)) continue;
      const box = bestOf(p, tier);
      if (box !== null) at.set(p.id, box);
    }
  return fallen.flatMap((p) => (at.has(p.id) ? [{ figure: p.id, box: at.get(p.id)! }] : []));
}

const before = (a: readonly number[], b: readonly number[]): boolean => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! < b[i]!;
  return false;
};

/**
 * How each body lies along a floor (`Lain`). The page lays the bodies on one reference floor and carries these to the
 * window's own (`fallenCarried`; table.tsx `layoutWith`), so a body moves with the window and never steps from one clear
 * place to another as it is resized. Regression (the resize spec, T7 r10, 2026-12-14): laid afresh at every size, a body
 * jumped 33 to 71 px in one frame while the window moved 20.
 */
export function fallenShares(placed: readonly Placed[], floor: Pick<Floor, "stage" | "ground" | "tall">): ReadonlyMap<FigureId, Lain> {
  const { stage } = floor;
  return new Map(placed.map((p) => [p.figure, { at: (p.box.x + p.box.w / 2 - stage.x) / stage.w, up: Math.round(((floor.ground - p.box.y - p.box.h) / floor.tall) * 100) / 100 }]));
}

/**
 * The bodies laid on the reference floor (`fallenShares`), on this floor: each at its share of the stage and as far up the
 * floor, sized for this floor, kept out of the open cage. A body the reference floor did not lay is not laid here.
 */
export function fallenCarried(fallen: readonly Fallen[], floor: Floor, shares: ReadonlyMap<FigureId, Lain>): Placed[] {
  return fallen.flatMap((p): Placed[] => {
    const lain = shares.get(p.id);
    return lain === undefined ? [] : [{ figure: p.id, box: outOfCage(boxAt(p, floor, floor.stage.x + lain.at * floor.stage.w, lain.up), floor.cage) }];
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
