// Places and panels, as a game's tables give them (DESIGN 7.1): a place is a plate the stage shows whole behind the
// fight, painted from its scene after the packet's stage line, in its weather; a panel is a full story picture between
// acts, painted from its scene with the people in it passed by path so they are the people of the run. A place or a
// panel may be painted again from its earlier picture (set aside by redo.py reject), so it stays the same place, and a
// plate may carry a known person's painted face (their portrait passed by path). The words here are the reused prompt
// grammar; what a place holds is the game's.

import type { Picture, Ref } from "./jobs.ts";
import { CARD_ACCENT, ORDINAL, SIZE, sentence } from "./jobs.ts";
import type { Recipe } from "./packets.ts";

/** A plate painted again from its earlier picture: `from`, that picture's file among the style's rejected images; `change`, what changes. */
export type Repaint = { readonly from: string; readonly change: string };
/** A painted face in a plate that must be a known person's: `file`, the portrait passed by path; `sentence`, what in the plate shows it. */
export type Likeness = { readonly file: string; readonly sentence: string };

/** A story panel in a packet that paints whole pictures: a full picture, its subject in the scene that follows. */
export const PANEL_FRAME = "A full-frame story illustration for a game, wide 16:9 landscape, wider than tall.";

/** A plate painted again from its earlier picture, passed by path, so the place stays the same place. */
export const REPAINT_REFERENCE = (change: string): string =>
  `The reference image is an earlier painting of this same place. Paint the same place again from the same viewpoint, keeping its walls, colours, light, layout and every thing in it where it is, and change only this: ${sentence(change)} This is a new painting, not an edit of the reference.`;

/** A plate whose painted portrait is a known person's, passed by path. */
export const LIKENESS_REFERENCE = (what: string): string =>
  `The reference image is a head-and-shoulders portrait of a man; it is not part of the scene. ${sentence(what)} Nothing else in the picture comes from the reference. This is a new painting, not an edit of the reference.`;

/** Where a place's one accent falls, for a packet that has accents and a game that names none. */
export const PLACE_ACCENT = "one small detail of the place";

/** A place's plate: the stage line, the scene, the style in the scene's weather. Needs a packet that gives a stage line. */
export function placePicture(
  p: { readonly key: string; readonly kind: string; readonly file: string; readonly act: number; readonly scene: string; readonly raining?: boolean; readonly repaint?: Repaint; readonly likeness?: Likeness; readonly accent?: string },
  recipe: Recipe,
): Picture {
  if (recipe.cleared === null) throw new Error(`${p.key}: style ${recipe.id}'s packet paints no whole plates (it has no stage line)`);
  if (p.repaint !== undefined && p.likeness !== undefined) throw new Error(`${p.key}: a plate painted again cannot also take a likeness`);
  const raining = p.raining === true;
  const refs: readonly Ref[] = p.repaint !== undefined ? [{ rejected: p.repaint.from }] : p.likeness !== undefined ? [{ raw: p.likeness.file }] : [];
  return {
    key: p.key,
    kind: p.kind,
    need: "place",
    file: p.file,
    size: SIZE.plate,
    transparent: false,
    head: [p.repaint === undefined ? "" : REPAINT_REFERENCE(p.repaint.change), p.likeness === undefined ? "" : LIKENESS_REFERENCE(p.likeness.sentence), recipe.cleared.stage(p.act, raining)],
    body: [p.scene, ...recipe.style("scenery", p.act, { hero: false, accent: p.accent ?? PLACE_ACCENT, raining }), recipe.framing],
    ...(refs.length > 0 ? { refs } : {}),
  };
}

/** Who or what a panel shows that the prompt passes by path: a person's picture (`who` says who), or a place's (`place`). */
export type PanelCast = { readonly file: string; readonly who: string; readonly place?: true };

/** The reference sentence of a panel that shows people or places of the run, then the earlier picture a panel painted again passes last. */
export function castReference(cast: readonly PanelCast[] | undefined, again: Repaint | undefined): string {
  if (cast === undefined && again === undefined) return "";
  const named = (cast ?? []).map((c, i) => `the ${ORDINAL[i]} shows ${c.who}`).join(", ");
  const places = (cast ?? []).some((c) => c.place === true);
  const people =
    cast === undefined
      ? ""
      : places
        ? `The reference images show who and what is in this picture: ${named}. Draw those same people and places, each person matching that person's face, hair, build, clothes and colours and each place its layout, things and colours, exactly unless the scene below says otherwise.`
        : `The reference images show the people in this picture: ${named}. Draw those same people, each matching that person's face, hair, build, clothes and colours exactly unless the scene below dresses them otherwise.`;
  // Story v3 (2026-12-08): a panel painted again that passes no people has the earlier picture as its one reference.
  const earlier =
    again === undefined
      ? ""
      : ` ${cast === undefined ? "The reference image" : "The last reference image"} is an earlier painting of this same picture: keep its layout, its light, its colours and everyone and everything in it where they are, and change only this: ${sentence(again.change)}`;
  return `${people}${earlier} This is a new image, not an edit of the ${cast === undefined ? "reference" : "references"}.`.trim();
}

/** A story panel: its cast's reference, the panel frame, the scene, the style in the act's core. */
export function panelPicture(
  p: { readonly key: string; readonly file: string; readonly act: number; readonly scene: string; readonly cast?: readonly PanelCast[]; readonly repaint?: Repaint },
  recipe: Recipe,
): Picture {
  if (p.cast !== undefined && p.cast.length > ORDINAL.length) throw new Error(`${p.key}: a panel passes at most ${ORDINAL.length} pictures of its cast`);
  const refs: readonly Ref[] = [...(p.cast ?? []).map((c) => ({ raw: c.file })), ...(p.repaint === undefined ? [] : [{ rejected: p.repaint.from }])];
  return {
    key: p.key,
    kind: "panel",
    need: "panel",
    file: p.file,
    size: SIZE.plate,
    transparent: false,
    head: [castReference(p.cast, p.repaint), PANEL_FRAME, p.scene],
    body: [...recipe.style("card", p.act, { hero: false, accent: CARD_ACCENT }), recipe.framing],
    ...(refs.length > 0 ? { refs } : {}),
  };
}
