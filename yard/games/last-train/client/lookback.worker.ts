// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback): the page's own engine, and its pack.

import { serve } from "../../../packages/lookback/src/worker.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";

serve({ engine, game });
