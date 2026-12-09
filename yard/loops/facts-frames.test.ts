// The first game's frames as the facts step reads them (loops/facts.ts `framesV1`). The HF notes (2026-12-09): the step
// made the client's own frames only when the file was missing, so after a content change it read the old file, and
// every frame of it was refused as another content's save. It now asks for them each pass; they are made again only
// when what decides them changed.

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { clientFrames } from "../packages/client/gfx/client-frames.ts";
import { CLIENT_FRAMES } from "../packages/client/gfx/frames.ts";
import { framesV1 } from "./facts.ts";

describe("the facts step's first-game frames", () => {
  it("makes the client's own frames again when the file on disk is another content's", async () => {
    const stamp = `${CLIENT_FRAMES}.hash`;
    const kept = [CLIENT_FRAMES, stamp].map((f) => [f, existsSync(f) ? readFileSync(f) : null] as const);
    const dir = mkdtempSync(join(tmpdir(), "yard-facts-frames-"));
    try {
      // A real frame of the client's, as the recorded play would hold one.
      await clientFrames();
      const frame = JSON.parse(readFileSync(CLIENT_FRAMES, "utf8").split("\n")[0]!) as { id: string };
      const first = join(dir, "frames.jsonl");
      writeFileSync(first, `${JSON.stringify({ ...frame, id: "recorded" })}\n`);
      // A file left from before a content change: a frame no build of this content makes, under another hash.
      writeFileSync(CLIENT_FRAMES, `${JSON.stringify({ ...frame, id: "stale/from-other-content" })}\n`);
      writeFileSync(stamp, "0000000000000000");
      const ids = (await framesV1(first, undefined)).map((f) => f.id);
      expect(ids[0]).toBe("recorded");
      expect(ids).not.toContain("stale/from-other-content");
      expect(ids.length).toBeGreaterThan(1);
      expect(readFileSync(stamp, "utf8")).not.toBe("0000000000000000");
      // A named file is read alone.
      expect((await framesV1(CLIENT_FRAMES, first)).map((f) => f.id)).toEqual(["recorded"]);
    } finally {
      for (const [f, bytes] of kept) if (bytes === null) rmSync(f, { force: true });
      else writeFileSync(f, bytes);
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
