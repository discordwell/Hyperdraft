// Our own telling of a run a player kept (packages/shell/src/game.ts `KeptOwn`): a file of its own, fetched as the first run is kept or opened.

import type { KeptOwn } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../engine.ts";
import { KeptPage } from "./page.tsx";
import { tells } from "./tell.ts";

export const OWN: KeptOwn<Shape> = { tells, Page: KeptPage };
