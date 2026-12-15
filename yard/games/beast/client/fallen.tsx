// The fallen on a fight's floor (T7 round 10, the fallen unit, 2026-12-15; LN203 to LN208): the Site's dead staff the
// game's data puts in this room (../art/fallen.ts `fallenIn`, carried on the observation as `BeastObs.fallen`), laid on
// the floor behind the fighters, each a figure of the stage lying down, with a hover over it that says who they were and their
// viewer status. Dress and lore: nothing here is a control, takes a press or changes a step.
//
// - `fallenPlaces`: where each body lies (`Layout.fallen`), for table.tsx's `layoutOf`: a little up the floor from the
//   fighters' line, so the stage draws it behind them, at its spot, moved along the floor clear of whatever stands there
//   and of the other bodies where the floor has room.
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
/** A body's feet lie this share of his height up the floor from the fighters' line: further back, behind them. */
const UP = 0.1;
/** Kept from the stage's sides, and the step a body is moved along the floor by, in design px. */
const EDGE = 8;
const STEP = 4;
/** The farthest a body is moved from its spot, as a share of the stage's width: half the room between two spots, so the bodies keep their spread. */
const REACH = 0.11;

/**
 * What stands on the floor of a fight, for laying the fallen: the stage, the fighters' line (`ground`, where their feet
 * stand), the Beast's height, and the box of everything standing (him, each thing, the open cage, the shut cells).
 */
export type Floor = { readonly stage: Rect; readonly ground: number; readonly tall: number; readonly standing: readonly Rect[] };

const area = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/**
 * Where each body lies, in design px, clear of every figure's place and the open cage where the floor has room (the
 * packet, section 18). Each lies at its spot (`Fallen.at`), moved along the floor to the nearest clear place no farther
 * than `REACH`; a body with none there takes the nearest clear place left on the whole floor; a body with none anywhere
 * lies near its spot where it covers least, behind what stands there. Pure.
 */
export function fallenPlaces(fallen: readonly Fallen[], floor: Floor, shares?: ReadonlyMap<FigureId, number>): Placed[] {
  const { stage } = floor;
  const w = Math.round(Math.min(floor.tall * PERSON.tall * PERSON.long, stage.w - 2 * EDGE));
  if (fallen.length === 0 || w <= 0) return [];
  const lo = stage.x + EDGE;
  const hi = Math.max(lo, stage.x + stage.w - EDGE - w);
  // Laid by shares of the stage found on another floor (`fallenShares`): each body where its share puts it, no search.
  if (shares !== undefined)
    return fallen.map((p) => {
      const h = Math.max(1, Math.round(w / (2 * figureReach(ART.fallen(p.role)))));
      const y = Math.max(stage.y, Math.round(floor.ground - floor.tall * UP) - h);
      const x = Math.min(hi, Math.max(lo, Math.round(stage.x + (shares.get(p.id) ?? p.at) * stage.w - w / 2)));
      return { figure: p.id, box: { x, y, w, h } };
    });
  const taken: Rect[] = [...floor.standing];
  const at = new Map<string, Rect>();
  /** The place that covers least within `reach` of the body's spot: outward from it, so the nearer of two is kept. */
  const nearest = (p: Fallen, reach: number): { readonly box: Rect; readonly cover: number } => {
    const h = Math.max(1, Math.round(w / (2 * figureReach(ART.fallen(p.role)))));
    const y = Math.max(stage.y, Math.round(floor.ground - floor.tall * UP) - h);
    const want = Math.min(hi, Math.max(lo, Math.round(stage.x + p.at * stage.w - w / 2)));
    let best = { box: { x: want, y, w, h }, cover: Infinity };
    for (let d = 0; d <= reach; d += STEP)
      for (const x of d === 0 ? [want] : [want - d, want + d]) {
        if (x < lo || x > hi) continue;
        const box: Rect = { x, y, w, h };
        const cover = taken.reduce((a, r) => a + area(box, r), 0);
        if (cover < best.cover) best = { box, cover };
      }
    return best;
  };
  const lay = (reach: number, clearOnly: boolean) => {
    for (const p of fallen) {
      if (at.has(p.id)) continue;
      const best = nearest(p, reach);
      if (clearOnly && best.cover > 0) continue;
      at.set(p.id, best.box);
      taken.push(best.box);
    }
  };
  lay(REACH * stage.w, true);
  lay(stage.w, true);
  lay(REACH * stage.w, false);
  return fallen.map((p) => ({ figure: p.id, box: at.get(p.id)! }));
}

/**
 * Where each body lies along a floor, as the share of the stage's width its middle stands at. The page lays the bodies
 * on one reference floor and carries these shares to the window's own (table.tsx `layoutWith`), so a body moves with the
 * window and never steps from one clear place to another as it is resized. Regression (the resize spec, T7 r10,
 * 2026-12-14): laid afresh at every size, a body jumped 33 to 71 px in one frame while the window moved 20.
 */
export function fallenShares(placed: readonly Placed[], stage: Rect): ReadonlyMap<FigureId, number> {
  return new Map(placed.map((p) => [p.figure, (p.box.x + p.box.w / 2 - stage.x) / stage.w]));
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
