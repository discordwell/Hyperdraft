// The cards' pictures, and what stands behind the next pages (grounds.ts), drawn beside the page (stills.ts sends what it
// wants, and shows what comes back): a page busy with a fight's frames keeps no picture waiting, and no frame of it waits
// for a picture.

import { Asked, type Ask } from "./asked.ts";
import { isGround, packed, paintGround, type Cells } from "./ground.ts";
import { still } from "./still.ts";
import { cardOf } from "./still-key.ts";

/** What the page is told: that this worker can draw, and then each picture, or why there is none. */
export type Told = "ready" | { readonly key: string; readonly blob: Blob } | { readonly key: string; readonly cells: Cells } | { readonly key: string; readonly wrong: string };

const asked = new Asked(), tell = (told: Told) => (self as unknown as Worker).postMessage(told, typeof told !== "string" && "cells" in told ? [told.cells.cells.buffer, ...told.cells.masks.map((mask) => mask.buffer)] : []);
let busy = false;

async function draw(key: string): Promise<Told> {
  try {
    if (isGround(key)) return { key, cells: packed(paintGround(key)) };
    const { card, w, h } = cardOf(key), canvas = new OffscreenCanvas(w, h);
    for (const _ of still(canvas.getContext("2d", { willReadFrequently: true })!, card));
    return { key, blob: await canvas.convertToBlob() };
  } catch (wrong) {
    return { key, wrong: String(wrong) };
  }
}

self.onmessage = async ({ data }: MessageEvent<Ask>) => {
  asked.add(data);
  if (busy) return;
  busy = true;
  for (let next = asked.take(); next !== null; next = asked.take()) {
    tell(await draw(next.key));
    // What was asked for meanwhile is heard before the next one is chosen.
    await new Promise((on) => setTimeout(on));
  }
  busy = false;
};

// Where nothing can be drawn here this throws, and the page draws them itself.
if (new OffscreenCanvas(1, 1).getContext("2d") === null) throw new Error("no canvas in a worker");
tell("ready");
