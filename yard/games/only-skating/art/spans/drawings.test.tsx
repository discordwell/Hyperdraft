// The drawings the stage stands each figure by (a final's file, else his cut-out for the map; client/art.tsx
// `art.figure`), written for measure.mjs to read: each figure's idle, and each pose the art run rendered it in, so its
// lifts are measured too. Run by measure.mjs, never by the client's suite.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { art, stage } from "../../client/art.tsx";
import { BELOW_IDS } from "../../client/skin/below/names.ts";
import { game } from "../../content/index.ts";

it("writes each figure's drawings", () => {
  const out = process.env["SPANS_OUT"];
  if (out === undefined) throw new Error("SPANS_OUT names the file to write");
  const drawn: Record<string, Record<string, string>> = {};
  for (const id of new Set(["player", "mentor", "villain", ...Object.keys(game.content.enemies), ...BELOW_IDS])) {
    const key = id === "player" ? "hero" : `enemy/${id}`;
    const idle = art.figure(key, "idle");
    if (idle === null) continue;
    const poses: Record<string, string> = { idle };
    // Every pose of his.
    for (const pose of stage.poses(key)) {
      const url = art.figure(key, pose);
      if (url !== null) poses[pose] = url;
    }
    drawn[id] = poses;
  }
  writeFileSync(out, JSON.stringify(drawn));
});
