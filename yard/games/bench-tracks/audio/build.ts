// `node games/bench-tracks/audio/build.ts [--offline] <bed id> ...`: the fixture's bed build. Each bed's two files are
// bytes of its own name, over the 4 KB under which Vite writes a file into the page's script and not beside it. The bed
// YARD_BENCH_REFUSED names is refused, as one is whose host does not answer.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const built = join(import.meta.dirname, "built");
mkdirSync(built, { recursive: true });
for (const id of process.argv.slice(2).filter((a) => !a.startsWith("--"))) {
  if (id === process.env["YARD_BENCH_REFUSED"]) {
    console.error(`refused: ${id}: no answer`);
    process.exitCode = 1;
  } else for (const x of ["webm", "m4a"]) writeFileSync(join(built, `${id}.${x}`), `${id}.${x} `.repeat(1000));
}
