// The report schema, and the example in briefs/report.md, which must stay a
// report the schema accepts: a player copies its shape.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseReport } from "../src/report.ts";

const brief = readFileSync(fileURLToPath(new URL("../briefs/report.md", import.meta.url)), "utf8");
const example = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(brief)![1]!) as Record<string, unknown>;

describe("report schema", () => {
  it("accepts the report brief's own example", () => {
    expect(parseReport(example, 200)).toMatchObject({ ok: true });
  });

  it("names every field that does not fit, and lines outside the log", () => {
    const parsed = parseReport({ ...example, observations: [{ kind: "fun", line: 999, expected: "", happened: "x" }], rating: 8 }, 200);
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.errors).toEqual([
      'observations[0].kind must be one of "confusion", "wording", "missing information", "suspected bug", "exploit", found "fun"',
      "observations[0].line must be a log line number from 0 to 200, found 999",
      "observations[0].expected must be a non-empty string",
      'unknown field "rating"',
    ]);
  });

  it("holds exactly three hardest decisions", () => {
    const parsed = parseReport({ ...example, hardest: (example["hardest"] as unknown[]).slice(0, 2) }, 200);
    expect(parsed).toMatchObject({ ok: false, errors: ["hardest must hold exactly 3 decisions, found 2"] });
  });
});
