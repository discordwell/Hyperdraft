// Art-acts: writes shares.json (character and bystander heights as shares of the detective) for acts_look.py.
import { writeFileSync } from "node:fs";
import { HEIGHTS } from "../../../../yard/tools/art/finals.ts";
import { PEOPLE } from "../../../../yard/tools/art/people.ts";
const out: Record<string, number> = {};
for (const [id, h] of Object.entries(HEIGHTS)) out[id] = h.share;
for (const [id, p] of Object.entries(PEOPLE)) out[`person:${id}`] = p.share;
writeFileSync(new URL("./shares.json", import.meta.url), JSON.stringify(out, null, 1));
