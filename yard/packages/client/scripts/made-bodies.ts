// Which paintings have a body (public/bodies), for the page: the build writes the list into it, so whoever makes a body adds
// its files and no list.

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const madeBodies = (): string[] => readdirSync(fileURLToPath(new URL("../public/bodies", import.meta.url))).filter((f) => f.endsWith(".bin")).map((f) => f.slice(0, -4)).sort();
