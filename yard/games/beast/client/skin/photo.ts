// A photograph as the 3D stage draws with it (photo-files.ts): its small copy, blurred, from the first moment on, and the large one over it as soon
// as it is here.

import * as THREE from "three";
import { photo, photoInTurn, type Photo } from "./photo-files.ts";

/** `here`: whether the large one is. `hurry`: somebody stands in it now, so it comes before all that is only ahead; told once it is here. */
export type Picture = { readonly texture: THREE.Texture; here: boolean; readonly came: Promise<void>; readonly hurry: () => Promise<void> };

/** How large a small copy is drawn, by its longer side, in px, and how far it is blurred of that: soft all over, with no square of it to be seen. */
const DRAWN = 320, BLUR = 0.022;

const texture = (): THREE.Texture => Object.assign(new THREE.Texture(), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });
/** Whether they count as here off a page: a test that measures a blow wants whoever strikes in the photograph he strikes in, and not in the one he stands in. */
export const OFF_PAGE = { here: false };
/** Off a page (a test), and for a file the build has not, nothing comes and nobody waits. Asked each time, for a figure keeps the pictures it has once been given. */
const nothing = (there = false): Picture => {
  let set = false;
  return { texture: texture(), get here() { return set || (there && OFF_PAGE.here); }, set here(is) { set = is; }, came: Promise.resolve(), hurry: () => Promise.resolve() };
};

let misses: Set<Promise<void>> | null = null;
/** Told by whoever is drawn in a photograph that is not here yet, large, with when it is. */
export const isMissed = (coming: Promise<void>): void => void misses?.add(coming);
/** Does a piece of work, and says which photographs somebody in it wanted to stand in that have not come (../stills.ts). */
export function missedIn(work: () => void): readonly Promise<void>[] {
  const before = misses, mine = new Set<Promise<void>>();
  misses = mine;
  try {
    work();
  } finally {
    misses = before;
  }
  return [...mine];
}

/** `now`: the stage stands with it now; else it is only ahead, and nothing stands in for it. */
export function pictureOf(of: Photo | null, now = true): Picture {
  if (of === null) return nothing();
  if (typeof Image === "undefined") return nothing(true);
  const map = texture(), shows = (image: HTMLImageElement | HTMLCanvasElement): void => {
    // What the card holds of it has the other one's size.
    map.dispose();
    map.image = image;
    map.needsUpdate = true;
  };
  let hurried: Promise<void> | null = null;
  const comes = (image: HTMLImageElement): void => {
    if (picture.here) return;
    picture.here = true;
    shows(image);
  };
  const picture: Picture = { texture: map, here: false, came: (now ? photo : photoInTurn)(of.url).then(comes), hurry: () => (hurried ??= photo(of.url).then(comes)) };
  if (now && of.small !== null) void blurred(of.small).then((canvas) => { if (!picture.here) shows(canvas); }, () => {});
  return picture;
}

async function blurred(small: string): Promise<HTMLCanvasElement> {
  const image = new Image(), canvas = document.createElement("canvas"), pen = canvas.getContext("2d")!;
  image.src = small;
  await image.decode();
  const k = DRAWN / Math.max(image.width, image.height);
  canvas.width = Math.round(image.width * k);
  canvas.height = Math.round(image.height * k);
  pen.imageSmoothingQuality = "high";
  pen.filter = `blur(${BLUR * DRAWN}px)`;
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}
