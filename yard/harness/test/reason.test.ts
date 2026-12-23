import { expect, it } from "vitest";
import { reasonOf } from "../run/reason.ts";

// Regression (2026-12-22): of a file that does not parse, "Error: Transform failed with 1 error:" was all that was said.
it("says what a failed build says is wrong, and where in the tree, not its heading and not a warning before it", () => {
  const said = [
    "[INEFFECTIVE_DYNAMIC_IMPORT] a warning of the build",
    "error during build:",
    "Build failed with 1 error:",
    "",
    "[plugin yard-pictures] /somewhere/yard/games/x/client/fight.tsx",
    "Error: Transform failed with 1 error:",
    "",
    "[PARSE_ERROR] Unexpected token",
    "     ╭─[ ../../games/x/client/fight.tsx:244:11 ]",
    "     │",
    " 244 │ const x = ;",
    "─────╯",
    "    at transformWithOxc (file:///somewhere/yard/node_modules/vite/dist/node/chunks/node.js:7061:19)",
  ].join("\n");
  expect(reasonOf(said, 3)).toBe("[PARSE_ERROR] Unexpected token yard/games/x/client/fight.tsx:244:11");
});
