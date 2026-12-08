// A process that asks for two slots and prints what it got and whether it read the folder for them.

import { lease } from "../../src/index.ts";

const l = lease(2, { what: "covered child" });
const held = await l.ready();
process.stdout.write(`${JSON.stringify({ held, polls: l.polls })}\n`);
l.release();
