// The title as the page has it before the script comes.
import { join } from "node:path";
import { expect, it } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";

type Early = typeof import("../../../../packages/shell/src/app/early-draw.tsx");
const early = await loadClientWith<Early, GameClient<GameShape>>(readManifest("viviston"), join(import.meta.dirname, "../../../../packages/shell/src/app/early-draw.tsx"));

// Regression (2026-12-24): after a run that was won the page opened with Continue, and lost it again as the script came.
it.each([["none", false, false], ["one that goes on", true, true], ["one that was won", "won", false]] as const)("it has Continue only with a run to go on with: %s", (_, save, is) => {
  const fit = boxOf({ w: 1728, h: 934 }, early.client.forms ?? [], undefined, true); if (!fit.ok) throw new Error(fit.reason);
  const html = early.other.titleOf(early.client, { save, runs: save === "won" ? 5 : 0, streak: save === "won", device: null })(fit.box);
  expect(/<button[^>]*data-control="continue"/.test(html)).toBe(is);
});
