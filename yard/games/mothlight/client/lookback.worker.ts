// Plays a lost run's last fight again, for "Why did I lose?" on its last page (packages/lookback).

import { serve } from "../../../packages/lookback/src/worker.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";

serve({ engine, game });
