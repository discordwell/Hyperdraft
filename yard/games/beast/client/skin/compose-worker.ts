// Puts the cards' pictures together, and writes the trophies' out, beside the page (compose-away.ts sends what the graphics card drew): a page busy with a
// fight's frames keeps no picture waiting for its canvas to be written out, and no frame of it waits for a picture.

import { WRITTEN, drawn, sheets, type Alone, type Take } from "./compose.ts";

/** What comes back for each: its picture, or why there is none. */
export type Told = { readonly name: string; readonly blob: Blob } | { readonly name: string; readonly wrong: string };

// Where nothing can be drawn here this throws, and the page puts them together itself.
const on = sheets(() => new OffscreenCanvas(1, 1));

async function told(it: Take | Alone): Promise<Told> {
  try {
    return { name: it.name, blob: await (drawn(on, it) as OffscreenCanvas).convertToBlob(WRITTEN) };
  } catch (wrong) {
    return { name: it.name, wrong: String(wrong) };
  }
}

/** One at a time: they share the sheets. */
let turn: Promise<void> = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<Take | Alone>) => {
  turn = turn.then(async () => self.postMessage(await told(data)));
};
