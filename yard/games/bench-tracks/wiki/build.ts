// The fixture's own page of its rules, as a game with rules of its own makes one: `node build.ts --out DIR` writes
// DIR/index.html (packages/shell/bin/build.ts `buildOwnWiki`; harness/test/shelf-build.test.ts).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const at = process.argv.indexOf("--out");
if (at < 0) throw new Error("usage: build.ts --out DIR");
const out = process.argv[at + 1]!;
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), "<!doctype html><title>Bench Tracks</title><p>Two tracks and no rules.</p>\n");
