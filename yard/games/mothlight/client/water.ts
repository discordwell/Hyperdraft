// Where Pip stands on the sea behind an open page (views.tsx `behind`), and what room that leaves the page. Pip is at one
// side of the title and of the page a run is set out from, and at the other on every page of a run, near where a fight
// has it, so from the last blow to the reward it takes a few steps and nothing is cut.

import type { DesignBox, FigureId } from "../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { windowIn } from "./phone/edges.ts";
import { phoneFight } from "./phone/layout.ts";
import type { Model, Stood } from "./engine.tsx";
import type { Placed } from "./table.tsx";
import { HERO, layoutOf } from "./table.tsx";

/** The width of each side of a phone's page: three cards stand between them on the narrowest (skin/phone.ts). */
export const PHONE_SIDE = 118;

export type Standing = { readonly id: FigureId; readonly faces: "left" | "right"; readonly feet: { readonly x: number; readonly y: number }; readonly height: number };

/** In the box's px. */
export function pipOn(page: PageKind, box: DesignBox): Standing {
  if (page === "title" || page === "newRun") {
    const { x, y, w, h } = windowIn(box);
    return { id: HERO, faces: "left", feet: { x: x + w * 0.75, y: y + h * 0.8 }, height: h * 0.54 };
  }
  if (box.form === "phone") return { id: HERO, faces: "right", feet: { x: PHONE_SIDE / 2, y: phoneFight(box, []).figures[0]!.feet.y }, height: 92 };
  const { feet, height } = layoutOf(box, []).figures[0]!;
  // The cards to practise take the whole width: Pip is out of their way, not half behind the first of them.
  if (page === "service") return { id: HERO, faces: "right", feet: { x: -height, y: feet.y }, height };
  return { id: HERO, faces: "right", feet: { x: sideOf(box) / 2, y: feet.y }, height: Math.min(height, sideOf(box) * 0.72) };
}

/** Where he stands on the last page of a run won: on a rock at the left, clear of the line of lamps, and smaller than in a fight, for the picture draws back from him. */
export function pipHome(box: DesignBox): Standing {
  const { x, y, w, h } = windowIn(box), [across, down, tall] = box.form === "phone" ? [0.14, 0.374, 0.236] : [0.165, 0.477, 0.266];
  return { id: HERO, faces: "right", feet: { x: x + w * across, y: y + h * down }, height: h * tall };
}

/** The lantern in Pip's hand, on the title, on a page of a run or in a fight, as it was measured on film: on a desk Pip hovers a little higher over the water. */
export const lampOn = (box: DesignBox, page: "reward" | "fight" | "title" = "reward"): { readonly x: number; readonly y: number } => {
  const { feet, height } = page !== "fight" ? pipOn(page, box) : (box.form === "phone" ? phoneFight(box, []) : layoutOf(box, [])).figures[0]!;
  return { x: feet.x + height * (page === "title" ? -0.355 : 0.355), y: feet.y - height * (box.form === "phone" ? 0.2 : 0.26) };
};

/** Who stands on the last page of a run that was lost: who was left of its last fight, or, taken up again later, everyone who was in it. */
export function lostStood(m: Pick<Model, "obs" | "shown" | "stood">): Stood | null {
  const o = m.shown ?? m.obs;
  if (o?.screen.view !== "over" || o.screen.result === "won") return null;
  const all = m.stood ?? o.road.lostTo?.foes.map((enemy, uid) => ({ uid, enemy }) as unknown as Stood[number]) ?? [];
  return all.length === 0 ? null : all;
}
/** Where they and Pip stand on it: as the fight had them. */
export function lostFigures(box: DesignBox, left: Stood): readonly Pick<Placed, "id" | "feet" | "height">[] {
  return box.form === "phone" ? phoneFight(box, left.map((e) => e.uid)).figures : layoutOf(box, left).figures;
}
/** Where who put the light out stands, `by` or the first of them: the middle of it, the top of its head and its feet, in the box's px. */
export function lostBy(box: DesignBox, left: Stood, by: string | null): { readonly x: number; readonly head: number; readonly feet: number } {
  const { feet, height } = lostFigures(box, left)[1 + Math.max(0, left.findIndex((e) => e.enemy === by))]!;
  return { x: feet.x, head: feet.y - height, feet: feet.y };
}

/** The width of Pip's side of a page of a run. */
export const sideOf = (box: DesignBox): number => (box.form === "phone" ? PHONE_SIDE : Math.round(box.size.w * 0.27));

/** The width of the other side: `bare` where nothing stands there, and what is offered may come near the edge. */
export const otherOf = (box: DesignBox, bare: boolean): number => {
  if (box.form === "phone") return bare ? 24 : PHONE_SIDE;
  const u = Math.min(box.size.h / 900, box.size.w / 1440);
  return Math.round(bare ? 60 * u : Math.max(124, 216 * u));
};
