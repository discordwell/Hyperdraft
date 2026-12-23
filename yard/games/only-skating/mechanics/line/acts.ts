// What she may do in a turn that is no card played and no end of it: tell the Last Park's crowd what she came for
// (`crowd.ts`), and feed the Wood Chipper (`chipper.ts`). Each knows its own payloads by their first word.

import type { Acts } from "../../../../packages/core/src/index.ts";
import type { LineState } from "../types.ts";
import { chipperActs } from "./chipper.ts";
import { crowdActs } from "./crowd.ts";

const of = (payload: string): Acts<LineState> => (payload.startsWith("feed:") ? chipperActs : crowdActs);

export const lineActs: Acts<LineState> = {
  menu: (es, s) => [...crowdActs.menu(es, s), ...chipperActs.menu(es, s)],
  problem: (es, s, payload) => of(payload).problem(es, s, payload),
  name: (es, s, payload) => of(payload).name(es, s, payload),
  read: (typed, at) => crowdActs.read!(typed, at) ?? chipperActs.read!(typed, at),
  apply: (es, s, payload) => of(payload).apply(es, s, payload),
  play: true,
};
