// The picture of somebody who comes for him, which stands where he will until his body is here (foes.ts, foe-files.ts). It is
// taken of the body itself (art/foe-stills.ts) as he stands in a fight at the first moment of his idle, on nothing, in the
// fights' own light, so as he comes he is where it was, as large. It goes where the man goes and leans as he leans; who
// goes down on a knee or runs does neither in it, for a picture has no knees.

import * as THREE from "three";
import { isFilm } from "../film.ts";
import type { Man } from "../man.ts";
import { personPhoto } from "../photo-files.ts";
import { pictureOf as photograph } from "../photo.ts";
import { EXPOSED } from "./film-figure.ts";
import type { FoeId, Worn } from "./foes.ts";

/** What of the room round him a picture shows, in the drawn one's heights from that one's middle, as art/foe-stills.ts takes it. */
export const FRAME = { left: -0.86, right: 0.86, low: -0.55, high: 0.62 } as const;
/** Ruth's: she is taller in hers and holds nothing out. */
const HERS: { readonly [K in keyof typeof FRAME]: number } = { left: -0.3, right: 0.3, low: -0.55, high: 0.85 };
export const frameOf = (name: string): { readonly [K in keyof typeof FRAME]: number } => (name === "ruth" ? HERS : FRAME);

const PICTURES = import.meta.glob<string>("../figures/foes/*.webp", { query: "?url", import: "default", eager: true });
/** Who stands in another's file, and has a picture of his own: the Hammer Down, without the mask. */
export const ALSO = { a3_gate_guard: "a3_scp_035" } as const satisfies Readonly<Record<string, FoeId>>;
/** His picture's file: a number behind the name for one of several people in the same clothes. `kind`: his figure's kind, where the file is another's. */
export const stillName = (id: FoeId, who: number, men: number | undefined, kind: string = id): string => (Object.hasOwn(ALSO, kind) ? kind : men === undefined ? id : `${id}-${who + 1}`);
/** The picture of one of the fallen: how much of its width he is long, and how high it is for that. The lowest of him is at its foot. */
export const LIES = { long: 0.94, high: 0.47 } as const;
/** Somebody of the Site who lies on a room's floor, on his face: a photograph, for he never moves. His own length is 1, and the floor under him at 0. Null where the build has none. */
export function fallenStill(role: string): THREE.Object3D | null {
  const photo = personPhoto(`fallen-${role}`);
  if (photo === null || typeof document === "undefined") return null;
  const material = new THREE.MeshBasicMaterial({ map: photograph(photo).texture, color: new THREE.Color().setScalar(EXPOSED), transparent: true, depthWrite: false, toneMapped: false });
  isFilm(material);
  return new THREE.Mesh(new THREE.PlaneGeometry(1 / LIES.long, LIES.high / LIES.long).translate(0, LIES.high / 2 / LIES.long, 0), material);
}

type Picture = { readonly texture: THREE.Texture; readonly came: Promise<void> };
const pictures = new Map<string, Picture>();
function pictureOf(name: string): Picture | null {
  const url = PICTURES[`../figures/foes/${name}.webp`], had = pictures.get(name);
  // Off a page (a test) no picture can be read.
  if (url === undefined || had !== undefined || typeof document === "undefined") return had ?? null;
  let came = (): void => {};
  const here = new Promise<void>((done) => { came = done; }), texture = new THREE.TextureLoader().load(url, came, undefined, came);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const picture = { texture, came: here };
  pictures.set(name, picture);
  return picture;
}

/** `root`: what the figure stands in, his feet half its height under its middle. `leans`: whether it leans as he does; one whose picture shows another stance than the one he was built in does not. */
export function foeStill(him: Man, root: THREE.Object3D, name: string, leans = true): Worn & { /** Once the picture is drawn, for whoever takes one of it. */ readonly came: Promise<void> } {
  const picture = pictureOf(name), map = picture?.texture ?? null, material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
  const { left, right, low, high } = frameOf(name), sheet = new THREE.Mesh(new THREE.PlaneGeometry(right - left, high - low).translate((left + right) / 2, (low + high) / 2 + 0.5, 0), material);
  // As large as the man it stands for, for whoever measures him.
  sheet.geometry.boundingBox = new THREE.Box3();
  sheet.position.y = -0.5;
  sheet.visible = map !== null;
  root.add(sheet);
  const hips = new THREE.Vector3(), head = new THREE.Vector3(), at = (o: THREE.Object3D, into: THREE.Vector3): THREE.Vector3 => root.worldToLocal(o.getWorldPosition(into));
  const reads = (): { readonly x: number; readonly lean: number } => {
    root.updateWorldMatrix(true, true);
    at(him.pelvis, hips);
    at(him.head, head);
    return { x: hips.x, lean: Math.atan2(head.x - hips.x, Math.max(0.05, head.y - hips.y)) };
  };
  const rest = reads();
  const pale = new THREE.Color(), light = new THREE.Color(1, 1, 1);
  let much = 0;
  return {
    came: picture?.came ?? Promise.resolve(),
    stands() {
      if (!leans) return;
      const { x, lean } = reads();
      sheet.position.x = x - rest.x;
      sheet.rotation.z = -THREE.MathUtils.clamp(lean - rest.lean, -0.35, 0.35);
    },
    pales(to) {
      // The stage dims a figure by its colour, and a blow lights it on top of that.
      if (to === much) return;
      if (much === 0) light.copy(material.color);
      material.color.copy(pale.copy(light).multiplyScalar(1 + 1.6 * to));
      much = to;
    },
  };
}
