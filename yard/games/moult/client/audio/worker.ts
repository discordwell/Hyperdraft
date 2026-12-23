// The thread the sounds are worked out on (apart.ts).

import type { Answered, Asked } from "./apart.ts";
import { worked } from "./matter.ts";
import type { SoundName } from "./table.ts";
import { MADE } from "./table.ts";

self.onmessage = ({ data: { n, id, variant, rate } }: MessageEvent<Asked>) => {
  const x = worked(id, MADE[id as SoundName], variant, rate);
  self.postMessage({ n, x } satisfies Answered, { transfer: [x.buffer] });
};
