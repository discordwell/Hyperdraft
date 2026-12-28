// The page of a run a player kept (packages/shell/src/game.ts `KeptOwn`): a file of its own, fetched as the first one is opened.

import type { KeptOwn } from "../../../../packages/shell/src/game.ts";
import { KeptPage } from "./page.tsx";

export const OWN: KeptOwn = { Page: KeptPage };
