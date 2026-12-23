// The drawings the stage stands each figure by (a final's file, else its stand-in drawn in code; client/art.tsx
// `art.figure`), written for measure.mjs to read: each figure's idle, and each pose the art run rendered it in, so its
// lifts are measured too. Run by measure.mjs, never by the client's suite.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { art, stage } from "../../client/art.tsx";
import { BELOW_IDS } from "../../client/skin/below/names.ts";
import { FIGURE_IDS } from "../../client/standins.tsx";

it("writes each figure's drawings", () => {
  const out = process.env["SPANS_OUT"];
  if (out === undefined) throw new Error("SPANS_OUT names the file to write");
  const drawn: Record<string, Record<string, string>> = {};
  // The undercity's people are painted, with no stand-in of their own.
  for (const id of [...FIGURE_IDS, ...BELOW_IDS]) {
    const key = id === "player" ? "hero" : `enemy/${id}`;
    const idle = art.figure(key, "idle");
    if (idle === null) continue;
    const poses: Record<string, string> = { idle };
    // A painted figure's every pose (a stand-in's stand on their feet as drawn, so they lift nothing).
    if (!idle.startsWith("data:")) for (const pose of stage.poses(key)) {
      const url = art.figure(key, pose);
      if (url !== null && !url.startsWith("data:")) poses[pose] = url;
    }
    drawn[id] = poses;
  }
  writeFileSync(out, JSON.stringify(drawn));
});
