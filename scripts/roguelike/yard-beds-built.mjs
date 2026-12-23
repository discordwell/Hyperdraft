// Checks a YARD client build holds every music and ambience bed its game
// plays (src/audio/beds.ts BED_IDS), as the build's own audio index lists
// them (dist/audio/index.json, written by tools/audio/music.ts from what is
// on disk). music.ts --ensure only warns when a download fails and leaves that
// bed silent; the Dockerfile's yard-builder stage runs this so a deploy does
// not ship a silent game while saying it succeeded.
//
//   node yard-beds-built.mjs <client dir> required|optional
//
// "optional" reports the missing beds and passes (publish.sh with YARD_MUSIC=optional,
// for when the music hosts are down and the download cache is empty).
// Node 25 imports beds.ts directly (type stripping).

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [clientArg, mode = "required"] = process.argv.slice(2);
if (clientArg === undefined || (mode !== "required" && mode !== "optional")) {
  console.error("usage: node yard-beds-built.mjs <client dir> required|optional");
  process.exit(2);
}
const client = resolve(clientArg);
const { BED_IDS } = await import(pathToFileURL(join(client, "src/audio/beds.ts")).href);
const index = JSON.parse(readFileSync(join(client, "dist/audio/index.json"), "utf8"));
const built = new Set(Object.keys(index.beds ?? {}));
const missing = BED_IDS.filter((id) => !built.has(id));

console.log(`music beds built: ${BED_IDS.length - missing.length} of ${BED_IDS.length}`);
if (missing.length > 0) {
  console.error(`music beds missing (silent in the game): ${missing.join(", ")}`);
  if (mode === "required") {
    console.error("The download or encode failed (see audio: lines above). Rebuild when OpenGameArt and Freesound answer, or build with YARD_MUSIC=optional to ship without them.");
    process.exit(1);
  }
}
