// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback).

import { serve } from "../../../packages/lookback/src/worker.ts";
import { rules } from "./lookback/rules.ts";

serve(rules);
