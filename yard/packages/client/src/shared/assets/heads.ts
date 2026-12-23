// Where each painted figure's face is in its idle canvas: the face disc (shared/ui/Face.tsx) is cut there, and a
// figure seen through a window stands with its face in the glass (layout/stand.ts standInOpening).

import { artManifest, catalogRow } from "./resolve.ts";
import { artIdOf } from "./catalog.ts";

/**
 * Where each painted enemy's head is in its idle canvas: the centre's x as a share of the canvas's width, its y and
 * the disc's radius as shares of its height (measured on style B's finals for the ui-v2 mocks, final/tools/screen.js
 * HEADS). A kind not listed is cut over its feet near the top.
 */
export const HEADS: Readonly<Record<string, readonly [number, number, number]>> = {
  ragpicker: [0.43, 0.22, 0.075],
  // 2026-12-04 (screen look 1, defect 10): the Debtor and the Ragman cut to the face, not the cap: at a tab's size the
  // wider cuts were 10 px blobs of hat.
  mugger: [0.295, 0.225, 0.06],
  goon: [0.46, 0.11, 0.08],
  // 2026-12-05: the rat's canvas cropped round its body (art top-up 2), and the Debtor's seven figures (top-up 3), each
  // read off its idle on a 0.05 grid and drawn back as a disc (screen A4).
  sewer_rat: [0.23, 0.51, 0.17],
  debtor_june: [0.433, 0.125, 0.065],
  debtor_leon: [0.43, 0.108, 0.062],
  debtor_haller: [0.52, 0.115, 0.062],
  debtor_stanley: [0.374, 0.11, 0.062],
  debtor_yard_man_1: [0.28, 0.13, 0.065],
  debtor_yard_man_2: [0.335, 0.135, 0.065],
  debtor_yard_man_3: [0.32, 0.085, 0.062],
  // Measured again on the words art's idles (2026-12-09): the Peacoat's canvas grew to 1052 wide for his fall, and the
  // old centre left an empty disc with a sliver of his face at its edge; Big Sal's disc cut his fedora at the brow (the
  // words build's screen look).
  peacoat: [0.49, 0.08, 0.07],
  pickpocket: [0.47, 0.11, 0.08],
  big_sal: [0.48, 0.09, 0.085],
  ragman: [0.465, 0.19, 0.062],
  // Art top-up 4 grew the Yard Bull's canvas from 663 to 747 wide to the right, his anchor unchanged at 363: his head
  // stands where it stood, 0.55 of 663 = 0.488 of 747.
  yard_bull: [0.488, 0.11, 0.08],
  // Acts 2 and 3 (art-acts finals, read off each idle by eye on a 0.05 grid, yard-acts 2026-12-06).
  bootlegger: [0.51, 0.11, 0.075],
  torpedo: [0.46, 0.11, 0.075],
  sandhog: [0.475, 0.115, 0.075],
  runner: [0.35, 0.09, 0.075],
  jungle_buzzard: [0.4, 0.165, 0.14],
  professor: [0.575, 0.115, 0.09],
  picket_captain: [0.575, 0.215, 0.055],
  flatfoot: [0.435, 0.11, 0.085],
  precinct_dick: [0.52, 0.11, 0.075],
  bouncer: [0.47, 0.12, 0.075],
  bookkeeper: [0.41, 0.105, 0.075],
  coyle: [0.57, 0.11, 0.075],
  gus: [0.49, 0.2, 0.07],
  benny: [0.29, 0.11, 0.075],
  dunne: [0.29, 0.1, 0.075],
  lamplighter: [0.42, 0.15, 0.06],
  masked_guest: [0.54, 0.11, 0.075],
  usher: [0.51, 0.11, 0.075],
  guest_from_below: [0.46, 0.11, 0.075],
  // He has no face: the disc holds the whole skull.
  pale_crawler: [0.212, 0.6, 0.29],
  // Read again on the boss's idle by eye on a 0.05 grid (Her Mark 4c, W13): the old disc stood left of his face.
  ashworth: [0.335, 0.125, 0.06],
  vail: [0.41, 0.18, 0.065],
  penhallow: [0.27, 0.36, 0.06],
  hale: [0.45, 0.12, 0.075],
  // Act 2's (Her Mark 4b), read off each idle by eye on a 0.05 grid: the deep shift's face under his cap lamp, the
  // diver's helmet (its faceplate is his face).
  deep_shift: [0.36, 0.09, 0.065],
  diver: [0.47, 0.11, 0.085],
  // Act 3's Graves is the butler's painting (catalog.ts ART_OF; Her Mark 4c, W13), his face read off its idle.
  butler: [0.445, 0.085, 0.055],
};

/**
 * Where a person's face is in the figure it is cut from, for one whose bust is not painted (Her Mark 4b, W13: Harlan
 * Dunne beside his line at the rally, cut from `person.dunne`): x, y and the disc's radius as shares of the figure's
 * canvas, read off the painting by eye on a 0.05 grid.
 */
export const PERSON_HEADS: Readonly<Record<string, readonly [number, number, number]>> = {
  dunne: [0.45, 0.084, 0.068],
  // Alderman Ashworth beside his lines at the Ball (Her Mark 4c, C8), read off `person.ashworth_lectern` (Her Mark 4d,
  // item 1: 311 x 822, the face from his nose to his ear and his brow to his chin).
  ashworth: [0.5, 0.085, 0.048],
};

/**
 * A person whose face is cut from a figure other than their own `person/<id>`: Alderman Ashworth stands only at the
 * Ball's lectern, so his face is that figure's and he keeps no figure of his own that nothing draws (Her Mark 4d,
 * item 1; story v2 C12, one person, one look).
 */
export const PERSON_FACE_FIGURE: Readonly<Record<string, string>> = { ashworth: "ashworth_lectern" };

/**
 * Where a painted figure's face is from its feet, as shares of its height: how far down from the top of the figure
 * (the Ragpicker's sack rises over his head, so his face is a fifth of the way down) and how far across from its feet
 * (his face is well left of them, under the sack's weight); null with no measured head. Read from the face's place in
 * the canvas against the idle's height there (the manifest's `height` at `spritePxPerUnit`, standing on `baseline`).
 */
export function faceOf(id: string): { readonly down: number; readonly across: number } | null {
  const m = artManifest();
  const c = m?.characters[artIdOf(id)];
  const h = HEADS[artIdOf(id)] ?? c?.head;
  if (m === null || c === undefined || h === undefined) return null;
  const tall = c.height * m.spritePxPerUnit;
  return { down: Math.max(0, Math.min(1, (h[1] * c.canvas[1] - (c.baseline - tall)) / tall)), across: (h[0] * c.canvas[0] - c.anchor) / tall };
}

/**
 * The figure a portrait is cut from for someone with no bust painted, with the face's place on it (x, y and its disc's
 * radius, shares of the canvas): the enemy's own idle, or the person's figure; null for one with no measured face.
 */
export function faceFigure(who: string): { readonly key: string; readonly kind: "characters" | "people"; readonly id: string; readonly head: readonly [number, number, number] } | null {
  const own = HEADS[artIdOf(who)] ?? artManifest()?.characters[artIdOf(who)]?.head;
  if (own !== undefined && catalogRow(`char/${who}/idle`) !== null) return { key: `char/${who}/idle`, kind: "characters", id: artIdOf(who), head: own };
  const figure = PERSON_FACE_FIGURE[who] ?? who;
  const head = PERSON_HEADS[who];
  return head === undefined || catalogRow(`person/${figure}`) === null ? null : { key: `person/${figure}`, kind: "people", id: figure, head };
}
