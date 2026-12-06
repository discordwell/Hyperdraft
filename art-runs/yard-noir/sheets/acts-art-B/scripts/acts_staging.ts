// Art-acts: writes acts.ts ACT_CASES as JSON for acts_sheets.py.
import { writeFileSync } from "node:fs";
import { ACT_CASES } from "../../../../../yard/tools/art/acts.ts";
writeFileSync(new URL("./staging.json", import.meta.url), JSON.stringify(ACT_CASES, null, 1));
