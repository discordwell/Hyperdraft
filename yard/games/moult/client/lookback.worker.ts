// What "Why did I lose?" runs in its workers (packages/lookback; the button: pages/why.tsx): the page's own engine, and its pack.

import { serve } from "../../../packages/lookback/src/worker.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";

serve({ engine, game });
