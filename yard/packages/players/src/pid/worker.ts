// A thread of the two tools (tools.ts).

import { serve } from "../threads.ts";
import { ready } from "./fights.ts";
import type { Did, Job } from "./fights.ts";

serve<Job, Did>(ready);
