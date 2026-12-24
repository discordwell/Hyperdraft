// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback): the page's own engine, its
// pack, and the lever's words, which the engine's names spell out as an order.

import { serve } from "../../../packages/lookback/src/worker.ts";
import type { Words } from "../../../packages/lookback/src/words.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";

const NOTCH: Readonly<Record<string, string>> = { "endTurn:": "END TURN", "endTurn::hb": "HIGHBALL", "endTurn::wo": "WIDE OPEN" };

export const words: Words = {
  step: (key) => {
    const to = NOTCH[key];
    return to === undefined ? null : { do: `pull the lever to ${to}`, did: `pulled the lever to ${to}`, done: `pulled the lever to ${to}` };
  },
};

serve({ engine, game }, words);
