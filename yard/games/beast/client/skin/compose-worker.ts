// Puts the cards' pictures together beside the page (compose-away.ts sends what the graphics card drew): a page busy with a
// fight's frames keeps no picture waiting for its canvas to be written out, and no frame of it waits for a picture.

import { WRITTEN, compose, sheets, type Take } from "./compose.ts";

/** What comes back for a card: its picture, or why there is none. */
export type Told = { readonly card: string; readonly blob: Blob } | { readonly card: string; readonly wrong: string };

// Where nothing can be drawn here this throws, and the page puts them together itself.
const on = sheets(() => new OffscreenCanvas(1, 1));

async function told(take: Take): Promise<Told> {
  try {
    compose(on, take);
    return { card: take.card, blob: await (on.pen.canvas as OffscreenCanvas).convertToBlob(WRITTEN) };
  } catch (wrong) {
    return { card: take.card, wrong: String(wrong) };
  }
}

/** One at a time: they share the sheets. */
let turn: Promise<void> = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<Take>) => {
  turn = turn.then(async () => self.postMessage(await told(data)));
};
