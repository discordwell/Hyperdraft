// The worker that draws what would keep the page from moving (drawn.ts).

import { type Ask, draws } from "./drawn.ts";
import { whole } from "./tape.ts";

self.onmessage = ({ data: { n, ask } }: MessageEvent<{ readonly n: number; readonly ask: Ask }>) => {
  const sheets = whole(draws(ask));
  // Handed over and not copied: a noise is some 18 MB.
  self.postMessage({ n, sheets }, { transfer: [...new Set(sheets.flatMap((s) => s.sides.map((x) => x.buffer)))] });
};
