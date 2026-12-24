// Who stands in their place on the fight's stage, as the stage tells it (game.ts `StageProps.onPresent`): a figure's
// plate, intent and statuses wait for their figure to come in, and fade in as it does, so nothing stands over an empty
// spot (BRIEF 5.13: nothing pops in). A page with no stage, motion off (where every figure is there from the first
// frame) and a test with no stage count every figure as there.

import type { CSSProperties } from "react";
import { Component, createContext, useContext } from "react";
import type { Away, FigureId, Point } from "../game.ts";
import { ATTR, attrIs } from "../page.ts";

/** The figures standing in their places, or null when every figure counts as there. */
export const PresenceContext = createContext<ReadonlySet<FigureId> | null>(null);

/** Whether the figure stands in its place: its parts are drawn. */
export function useArrived(figure: FigureId): boolean {
  const present = useContext(PresenceContext);
  return present === null || present.has(figure);
}

/** How long a figure's parts take to fade in once it stands in its place (ms). */
export const ARRIVE_FADE_MS = 160;

/** A part kept unseen and untouchable until its figure stands in its place, fading in when it does. */
export function arrivedStyle(arrived: boolean): CSSProperties {
  return arrived ? { opacity: 1, visibility: "inherit", transition: `opacity ${ARRIVE_FADE_MS}ms ease-out` } : { opacity: 0, visibility: "hidden" };
}

/** The figures on their way from one place in the fight to another, their parts with them (`carryParts`). */
export const AlongContext = createContext<ReadonlySet<FigureId>>(new Set());

/** Whether a part that goes along with its figure (`PARTS`) is drawn: the figure stands in its place, or is on its way to a new one. */
export function useAlong(figure: FigureId): boolean {
  const arrived = useArrived(figure), along = useContext(AlongContext).has(figure);
  return arrived || along;
}

/** What goes along with a figure to a new place: its plate, its intent, and what a game marks so. */
const PARTS = [ATTR.plateOf, ATTR.intentOf, ATTR.goesWith] as const;
const PART = PARTS.map((of) => `[${of}]`).join(",");

type Way = { readonly x: number; readonly y: number };
/** The parts under way, each with how far its old place is from its new one, in the page's own px; one that steps out with its figure, how far out it is. */
const carried = new Map<HTMLElement, Way>();
/** Where each part was drawn right before the page stood it elsewhere, until it sets out from there. */
let stood: ReadonlyMap<HTMLElement, DOMRect> | null = null;

type Standing = { readonly figures: readonly { readonly id: FigureId; readonly feet: Point }[] };
/** Whether one who stood in the scene `was` has another place in `now`. */
const goesOn = (was: Standing, now: Standing): boolean =>
  was !== now && now.figures.some(({ id, feet }) => was.figures.some((f) => f.id === id && (f.feet.x !== feet.x || f.feet.y !== feet.y)));

/**
 * Notes where the parts of the figures are drawn, right before a page on which one of them has another place (React runs it
 * before it touches the page). On any other change it asks nothing: the answer has the browser lay out the page that goes once more.
 */
export class PartsStood extends Component<{ readonly scene: Standing }> {
  override getSnapshotBeforeUpdate(was: { readonly scene: Standing }): null {
    if (goesOn(was.scene, this.props.scene)) stood = new Map([...document.querySelectorAll<HTMLElement>(PART)].map((part) => [part, part.getBoundingClientRect()]));
    return null;
  }
  override componentDidUpdate(): void {}
  override render(): null {
    return null;
  }
}

/** How far a part has to go: from where it was drawn, which may be another place beside its figure; one new on the page, as far as its figure. */
function wayOf(part: HTMLElement, was: DOMRect | undefined, away: Away): Way {
  if (away.left < 0.05) return { x: 0, y: 0 };
  if (was === undefined) return { x: away.x / away.left, y: away.y / away.left };
  part.style.translate = "";
  const at = part.getBoundingClientRect(), scale = part.offsetWidth > 0 && at.width > 0 ? at.width / part.offsetWidth : 1;
  const by = scale * away.left;
  return { x: (was.left + was.width / 2 - at.left - at.width / 2) / by, y: (was.top - at.top) / by };
}

/**
 * Takes the parts of each figure on its way to a new place along, from where they stood to where they stand now, and
 * lets those go whose figure has come. Regression (filmed in the fourth game, 2026-12-23): at every kill the plates and
 * the intents of the foes who closed up went out for 0.7 to 1.1 s.
 * With one who steps out of its place to strike goes only what a game marks so (page.ts `stepsWith`), across alone: the
 * rest of its parts wait where it comes home to.
 */
export function carryParts(away: ReadonlyMap<FigureId, Away>, page: ParentNode = document): void {
  const before = stood, was = new Map(carried);
  stood = null;
  carried.clear();
  for (const [who, how] of away) {
    if (how.steps === true) {
      for (const part of page.querySelectorAll<HTMLElement>(attrIs(ATTR.stepsWith, who))) {
        carried.set(part, how);
        part.style.translate = `${how.x}px`;
      }
      continue;
    }
    for (const part of page.querySelectorAll<HTMLElement>(PARTS.map((of) => attrIs(of, who)).join(","))) {
      // One inside another goes with that; one in the run's bar stands there, wherever its figure goes.
      if (part.parentElement?.closest(PART) != null || part.closest('[data-region="run-bar"]') !== null) continue;
      const way = (before === null ? was.get(part) : undefined) ?? wayOf(part, before?.get(part), how);
      carried.set(part, way);
      part.style.translate = `${way.x * how.left}px ${way.y * how.left}px`;
    }
  }
  for (const part of was.keys()) if (!carried.has(part)) part.style.translate = "";
}
