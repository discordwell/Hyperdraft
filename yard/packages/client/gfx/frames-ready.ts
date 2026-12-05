// Makes sure a frame file exists for the graphics loop: the gameplay loop's (loops/frames.jsonl) when it is there,
// else the client's own, written now (fixture-frames.ts).

import { FIXTURE_FRAMES, framesPath } from "./frames.ts";

if (framesPath(process.env["YARD_FRAMES"]) === FIXTURE_FRAMES) await import("./fixture-frames.ts");
