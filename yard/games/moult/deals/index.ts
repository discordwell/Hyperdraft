// The shells she can walk out in in place of her own (packages/core/src/deals.ts): each hangs there once its boss of Act 1 has been broken,
// and is worn from the start of a run to its end. One file a shell, named by its file (`forty-legs.ts` is "forty-legs"), in the order they hang.
//
// To add one: write `<id>.ts` with its `name`, its `face` (every page says the shell in these words), what it `sets` in the pack and what it
// `leaves` out of every offer, list it here, and say in mechanics/shells.ts how a moult goes in it and in `BOSSES` whose shell it is.

import type { DealFile } from "../../../packages/core/src/index.ts";
import type { ShellId } from "../mechanics/shells.ts";
import { DOR } from "./dor.ts";
import { FORTY_LEGS } from "./forty-legs.ts";
import { HORNET } from "./hornet.ts";
import { STAG } from "./stag.ts";
import { WALLFISH } from "./wallfish.ts";

export const SHELLS: Readonly<Record<ShellId, DealFile>> = {
  stag: STAG,
  wallfish: WALLFISH,
  hornet: HORNET,
  dor: DOR,
  "forty-legs": FORTY_LEGS,
};
