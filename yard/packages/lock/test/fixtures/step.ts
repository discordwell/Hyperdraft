// A loop's step as loops/steps.ts runs one once the loop's other steps have ended: a process whose only work is a
// top-level `await withSlots(...)`, with nothing else keeping it alive. Prints the slots it ran on.

import { withSlots } from "../../src/index.ts";

const slots = await withSlots(2, (grant) => grant.slots, { what: "test step" });
process.stdout.write(`${JSON.stringify({ slots })}\n`);
