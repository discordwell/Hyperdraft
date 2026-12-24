// The audio table of the shelf build's fixture (games/bench-tracks): two beds made by build.ts with no download, so the
// site's build of a game with tracks is tested for real with no network (harness/test/shelf-build.test.ts). No sound of
// its own: the report's rules for a whole table are tested on made-up ones (tools/audio/report.test.ts).

import { createHash } from "node:crypto";
import { join } from "node:path";
import type { AudioTable, Bed } from "../../../tools/audio/report.ts";

const bed = (id: string): Bed => ({ id, file: id, title: id, author: "The bench", licence: "CC0", evidence: "https://example.org/bench", source: `https://example.org/${id}.ogg`, sha256: createHash("sha256").update(id).digest("hex"), bus: "music", seconds: 1 });

export const audio: AudioTable = {
  cues: {},
  sounds: {},
  beds: [bed("day"), bed("night")],
  targets: { busPeak: {}, momentaryUnderPeak: 12, bedLufs: { music: -18 }, truePeak: -1 },
  render: () => Promise.reject(new Error("the fixture has no sound")),
  bedDir: join(import.meta.dirname, "built"),
  sourceDir: join(import.meta.dirname, "cache"),
  sourceFile: (b) => `${b.id}.ogg`,
  bedBuild: { offline: ["node", "games/bench-tracks/audio/build.ts", "--offline"], online: ["node", "games/bench-tracks/audio/build.ts"] },
};
