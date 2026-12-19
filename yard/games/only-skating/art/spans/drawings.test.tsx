// The drawing the stage stands each figure by (its idle: a final's file, else its stand-in drawn in code; client/art.tsx
// `art.figure`), written for measure.mjs to read. Run by measure.mjs, never by the client's suite.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { art } from "../../client/art.tsx";
import { FIGURE_IDS } from "../../client/standins.tsx";

it("writes each figure's idle drawing", () => {
  const out = process.env["SPANS_OUT"];
  if (out === undefined) throw new Error("SPANS_OUT names the file to write");
  const drawn: Record<string, string> = {};
  for (const id of FIGURE_IDS) {
    const url = art.figure(id === "player" ? "hero" : `enemy/${id}`, "idle");
    if (url !== null) drawn[id] = url;
  }
  writeFileSync(out, JSON.stringify(drawn));
});
