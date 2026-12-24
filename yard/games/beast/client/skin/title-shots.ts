// The stills of the title's ways to begin (client/title-ways.tsx), taken in the manner of the cards' own (stills.ts,
// compose.ts): the same figures, light, grounds and line. art/title-stills.ts opens this in a browser and keeps what it
// gives as skin/title/*.jpg. No page loads it.

import * as THREE from "three";
import { wantBodies } from "./body/files.ts";
import { drawn } from "./compose.ts";
import type { Sheets } from "./compose.ts";
import { Piece, coat, navy, steel } from "./kit.ts";
import { HIGH, WIDE } from "./paint.ts";
import type { Pen } from "./paint.ts";
import type { SceneryName } from "./scenery.ts";
import { castHim, castThing, makeSet, pose } from "./set.ts";
import { stagedShot } from "./shots.ts";
import type { Staged } from "./staged.ts";

const wood = coat(0xb9814f, 0, .06), green = coat(0x1f5a4c, 0, .04), chalk = coat(0xfff6df, 0, .5);
const board = (p: Piece, color: number, x: number, y: number, z: number, wide: number, high: number, thick: number): void => p.shape(color, new THREE.BoxGeometry(wide, high, thick), x, y, z);

/** What stands about in these alone: no card has them, so they are not among the pictures' own (scenery.ts). */
const OWN = {
  /** The same cage with more in it than its bars hold: they bow out, and one has let go. */
  bent_cage: (p) => {
    for (const [x, out, side] of [[-1, 10, -16], [-.5, 26, -20], [.5, 26, 20], [1, 10, 16]] as const) p.cord(steel, 3.4, [x * 52, -58, 44], [x * 52 + side * .7, -28, 44 + out * .8], [x * 52 + side, 0, 44 + out], [x * 52 + side * .7, 28, 44 + out * .8], [x * 52, 58, 44]);
    p.cord(steel, 3.4, [0, -58, 44], [2, -34, 56], [12, -14, 80], [30, -2, 96]);
    p.cord(steel, 3.4, [0, 58, 44], [-1, 42, 52], [-6, 30, 66]);
    for (const x of [-1, 1]) for (const z of [-1, -.33, .33]) p.cord(steel, 3, [x * 52, -58, z * 44], [x * 64, 0, z * 44], [x * 52, 58, z * 44]);
    for (const y of [-1, 1]) { for (const z of [-1, 1]) p.box(navy, 0, y * 60, z * 44, 114, 7, 7); for (const x of [-1, 1]) p.box(navy, x * 52, y * 60, 0, 7, 7, 94); }
    board(p, navy, 0, -61, 0, 104, 3, 88);
  },
  /** A school's board on the wall: what is loose, an arrow, and the cage it goes into, in his chalk. */
  school_board: (p) => {
    const wide = 176, high = 104;
    board(p, green, 0, 0, 0, wide, high, 4);
    for (const k of [-1, 1]) { p.box(wood, 0, k * (high / 2 + 2), 2, wide + 12, 8, 9); p.box(wood, k * (wide / 2 + 2), 0, 2, 8, high + 4, 9); }
    const line = (...at: (readonly [number, number])[]): void => p.cord(chalk, 1.9, ...at.map(([x, y]) => [x, y, 4] as [number, number, number]));
    const ring = (x: number, y: number, r: number): void => line(...Array.from({ length: 13 }, (_, k) => [x + Math.cos(k * Math.PI / 6) * r, y + Math.sin(k * Math.PI / 6) * r] as const));
    // It: a round face, two eyes, two feelers, two wings. The arrow is in the picture's middle, where the play disc lies while the still is lit.
    const X = -48;
    ring(X, 2, 13); for (const k of [-1, 1]) { p.ball(chalk, X + k * 5, 3, 4, 2.6); line([X + k * 5, 12], [X + k * 9, 20], [X + k * 15, 25]); line([X + k * 13, 4], [X + k * 24, 14], [X + k * 28, 4], [X + k * 20, -6], [X + k * 13, -4]); line([X + k * 11, -8], [X + k * 20, -14], [X + k * 18, -22], [X + k * 8, -12]); }
    line([-13, 0], [11, 0]); line([1, 10], [12, 0]); line([12, 0], [1, -10]);
    for (const y of [-30, 30]) line([19, y], [59, y]); for (const x of [21, 30, 39, 48, 57]) line([x, -30], [x, 30]);
  },
} satisfies Readonly<Record<string, (p: Piece) => void>>;
/** One of them where a row asks for a thing by its name: the set has them built before it is asked (`titleStill`). */
const own = (name: keyof typeof OWN): SceneryName => name as string as SceneryName;

const ROWS = {
  /** One thing behind good bars, and his thumb up. */
  regular: {
    kind: "bars", line: 0, tone: 0, eye: { from: [0, 0.05, 3], to: [0, 0.03, 0], sees: 21.5 }, middle: [0.5, 0.5], floor: 0.86,
    him: { at: [-0.38, 0, 0.12], stance: { yaw: 0.1, jaw: 0.8, eyes: 1.12, near: [40, 6, 26], far: [-38, -12, 12], curl: 1.5, wide: 0.3, tilt: 0.1, lean: -0.05 }, holds: { name: "thumb_up", size: 1.25 } },
    things: [{ name: "small_cage", at: [0.5, 0, -0.1], size: 0.86, turn: [-0.3] }],
    moths: [{ at: [0.5, -0.05, -0.1], tall: 0.64, turn: [-0.2], beat: 0.4 }],
  },
  /** Three of them in a cage whose bars bend, and he holds it shut with both hands. */
  hard: {
    kind: "scare", tone: 1, eye: { from: [0.1, -0.1, 2.6], to: [0.06, 0.02, 0], sees: 25 }, middle: [0.66, 0.5], burst: [0.66, 0.5],
    him: { at: [-0.42, 0.02, 0.3], stance: { yaw: 0.9, twist: -0.4, turn: -0.8, lean: -0.25, jaw: 0.25, eyes: 1.5, near: [36, 14, 30], far: [30, -10, 34], curl: 0.2, wide: 0.6, crouch: 0.3 }, palms: [[-1.4, 0, 0], [-1.4, 0, 0]] },
    things: [{ name: own("bent_cage"), at: [0.4, 0, 0], size: 0.95, turn: [-0.2] }],
    moths: [{ at: [0.24, 0.16, 0.05], tall: 0.55, turn: [-0.5, 0, 0.3], gasps: true, thrown: 0.4 }, { at: [0.6, 0.18, 0.05], tall: 0.55, turn: [0.3, 0, -0.3], gasps: true, thrown: 0.4 }, { at: [0.44, -0.22, 0.2], tall: 0.6, turn: [0], gasps: true }],
  },
  /** He beside a school's board: what is loose, an arrow, the cage. */
  tutorial: {
    kind: "block", eye: { from: [0, 0.08, 3], to: [0, 0.08, 0], sees: 26 }, middle: [0.4, 0.45], floor: null,
    him: { at: [1, -0.08, 0.15], stance: { yaw: -0.45, turn: 0.15, jaw: 0.75, eyes: 1.12, near: [40, -12, 16], far: [-46, -8, 24], curl: 1.4, wide: 0.2, lean: -0.04, held: [0, 0, 0.5] }, holds: { name: "chalk", size: 1.1, grip: "far" } },
    things: [{ name: own("school_board"), at: [-0.03, 0.09, 0], size: 1.36 }],
  },
  /** With his camera, on his way through the lamps: the run that waits. The disc lies left of him. */
  going: {
    kind: "crowd", line: 0, eye: { from: [0, 0.1, 2.4], to: [0, 0.12, 0], sees: 21.5 }, middle: [0.6, 0.45], crowd: "away",
    him: { at: [0.11, 0, 0], turn: [0.5], stance: { yaw: 0.2, jaw: 0.8, stepNear: 0.6, stepFar: -0.5, near: [36, 24, 20], far: [-34, -10, 14], curl: 1.1 }, holds: { name: "camera" } },
  },
} satisfies Readonly<Record<string, Staged>>;

export type TitleStill = keyof typeof ROWS;
export const TITLE_STILLS = Object.keys(ROWS) as readonly TitleStill[];

/** One of them as a JPEG's address, `scale` times a card's picture on each side, as fine as `most` bytes let it be. */
export async function titleStill(name: TitleStill, scale: number, most: number): Promise<string> {
  const [w, h] = [WIDE * scale, HIGH * scale];
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.setClearColor(0x000000, 0);
  const plate = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  await wantBodies();
  const set = makeSet(castHim(), castThing());
  for (const [of, build] of Object.entries(OWN)) {
    const piece = new Piece();
    build(piece);
    piece.finish(set.material);
    set.built.set(of, piece);
  }
  const shot = stagedShot(ROWS[name]), { face, eye } = pose(set, name, shot);
  renderer.setRenderTarget(plate);
  renderer.render(set.scene, eye);
  const pixels = new Uint8Array(w * h * 4);
  renderer.readRenderTargetPixels(plate, 0, 0, w, h, pixels);
  renderer.dispose();
  // The picture is put together in a card's own measures; what was read back lies on its sheet as it came.
  const sheet = (by: number): Pen => {
    const pen = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d")!;
    pen.scale(by, by);
    return pen as unknown as Pen;
  };
  const on: Sheets = { pen: sheet(scale), edge: sheet(scale), them: sheet(1), alone: sheet(1) };
  const picture = drawn(on, { name, shot, face, pixels }) as HTMLCanvasElement;
  let url = "";
  for (let quality = 0.9; quality >= 0.4; quality -= 0.02) if ((url = picture.toDataURL("image/jpeg", quality)).length * 0.75 <= most) break;
  return url;
}
