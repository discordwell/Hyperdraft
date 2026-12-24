// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback): a turn of ours as its steps
// (lookback/turns.ts), and what each of them is called (lookback/words.ts).

import { serve } from "../../../packages/lookback/src/worker.ts";
import { rules } from "./lookback/turns.ts";
import { words } from "./lookback/words.ts";

serve(rules, words);
