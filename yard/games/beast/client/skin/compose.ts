// A card's picture put together out of what the graphics card drew of him (stills.ts): the ground, a line round everything
// that stands on it, and what is drawn over it by hand (paint.ts). Plain 2D canvas and nothing of the page, so that a
// worker does it (compose-worker.ts). A thing by itself (trophies.ts) is only written out.

import { GROUNDS, HIGH, TAU, WIDE, darken, drawMarks, type Pen } from "./paint.ts";
import type { Shot } from "./shots.ts";

const { sin, cos } = Math;

/** What one is put together from: him and what is with him, as the plate was read back, and which way he faces. */
export type Take = { readonly name: string; readonly shot: Shot; readonly face: 1 | -1; readonly pixels: Uint8Array<ArrayBuffer> };

/** A thing by itself on a clear ground, `side` high and wide, as the plate was read back. */
export type Alone = { readonly name: string; readonly side: number; readonly pixels: Uint8Array<ArrayBuffer> };

/** The picture as it is put together, the line round them, and they; and a thing by itself. Each is kept for the next one. */
export type Sheets = { readonly pen: Pen; readonly edge: Pen; readonly them: Pen; readonly alone: Pen };

/** How a picture is written out. */
export const WRITTEN = { type: "image/webp", quality: 0.92 } as const;

/** The sheets, of `canvas`, in memory and not on the graphics card, so that nothing drawn on them has to be waited for. */
export function sheets(canvas: () => HTMLCanvasElement | OffscreenCanvas): Sheets {
  const sheet = (): Pen => {
    const made = Object.assign(canvas(), { width: WIDE, height: HIGH });
    const pen = (made as OffscreenCanvas).getContext("2d", { willReadFrequently: true });
    if (pen === null) throw new Error("no canvas to be had");
    return pen;
  };
  return { pen: sheet(), edge: sheet(), them: sheet(), alone: sheet() };
}

/** Puts what was read back from the plate on its sheet: the plate's rows run upward, and its colours have their share of the edge's clear in them. */
function unpack(them: Pen, from: Uint8Array): void {
  const { width, height } = them.canvas, image = them.createImageData(width, height), to = image.data, row = width * 4;
  for (let y = 0; y < height; y++) to.set(from.subarray((height - 1 - y) * row, (height - y) * row), y * row);
  for (let at = 3; at < to.length; at += 4) {
    const share = to[at]!;
    if (share === 0 || share === 255) continue;
    const whole = (255 / share) ** (1 / 2.2);
    for (let k = at - 3; k < at; k++) to[k] = to[k]! * whole;
  }
  them.putImageData(image, 0, 0);
}

/** Draws it, and says on which of the sheets. */
export function drawn(on: Sheets, it: Take | Alone): Pen["canvas"] {
  if ("shot" in it) {
    compose(on, it);
    return on.pen.canvas;
  }
  const { canvas } = on.alone;
  if (canvas.width !== it.side) Object.assign(canvas, { width: it.side, height: it.side });
  unpack(on.alone, it.pixels);
  return canvas;
}

/** Puts a card's together on `on.pen`. */
function compose(on: Sheets, { shot, face, pixels }: Take): void {
  unpack(on.them, pixels);
  const { pen, edge } = on, from = on.them.canvas, ground = GROUNDS[shot.kind];
  const x = (across: number): number => (face > 0 ? across : 1 - across) * WIDE;
  const round = shot.edge === undefined ? ground.edge : shot.edge;
  if (round !== null) {
    edge.globalCompositeOperation = "source-over";
    edge.clearRect(0, 0, WIDE, HIGH);
    for (let k = 0; k < 16; k++) edge.drawImage(from, cos((k / 16) * TAU) * 5, sin((k / 16) * TAU) * 5, WIDE, HIGH);
    edge.globalCompositeOperation = "source-in";
    edge.fillStyle = round;
    edge.fillRect(0, 0, WIDE, HIGH);
  }
  const first = shot.burst ?? shot.things[0] ?? [.8, .5];
  ground.behind(pen, shot, x(shot.face[0]), [x(first[0]), first[1] * HIGH]);
  if (shot.crowd === "beyond") ground.before?.(pen);
  drawMarks(pen, shot.marks, true, face);
  if (round !== null) pen.drawImage(edge.canvas, 0, 0);
  pen.drawImage(from, 0, 0, WIDE, HIGH);
  if (shot.dark) darken(pen, x(shot.face[0]), shot.face[1] * HIGH);
  if (shot.crowd === "before") ground.before?.(pen);
  drawMarks(pen, shot.marks, false, face);
}
