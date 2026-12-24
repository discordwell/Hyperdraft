// A client's modules as Node reads them (node/load.ts).

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { Manifest } from "../../core/node/manifest.ts";
import { loadClientPart } from "../node/load.ts";

// Regression (2026-12-24): vite's runner failed on every style sheet, and a game that named a file through the module that
// writes its frame's page, which has that page's sheet as text, was built without its title before the script.
it("has a style sheet's text where the client asks for that", { timeout: 60_000 }, async () => {
  const folder = mkdtempSync(join(tmpdir(), "yard-load-"));
  try {
    writeFileSync(join(folder, "frame.css"), ".frame { margin: 0; }");
    writeFileSync(join(folder, "frame.ts"), 'import "./frame.css";\nimport css from "./frame.css?inline";\nexport const page = `<style>${css}</style>`;\n');
    const game = { id: "a", title: "A", root: folder, pack: { module: "content/index.ts" } } as unknown as Manifest;
    const { part } = await loadClientPart<{ readonly page: string }>(game, join(folder, "frame.ts"));
    expect(part.page).toBe("<style>.frame { margin: 0; }</style>");
  } finally {
    rmSync(folder, { recursive: true });
  }
});
