// Every choice a game's cards and relics can make a fight wait on has a way to answer it: on the page, in the text game and
// by the sim's players (node/choices.tsx). Bug (the owner, 2026-12-20): one card's look at the draw pile paused the fight,
// the page drew nothing to answer it, and the run waited for good. The game it was found in has this test of its own.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import type { ChoicesFn } from "../node/choices-types.ts";
import { loadClientWith, shellGameIds } from "../node/load.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { checkoutAt, leftOutBySparse } from "./left-out.ts";

/** The games whose fights are core's, without the shell's stubs and benches and without one that holds this test itself. */
const games = shellGameIds()
  .filter((id) => !/^(stub|bench)(-|$)/.test(id) && !existsSync(join(import.meta.dirname, "../../../games", id, "client/test/choices.test.tsx")))
  .map(readManifest)
  .filter((m) => m.rules !== "own");

it.each(games.map((m) => [m.id, m] as const))("%s asks nothing that a player cannot answer", { timeout: 300_000 }, async (id, m) => {
  const loaded = await loadClientWith<{ readonly choiceScreens: ChoicesFn }, GameClient<GameShape>, Record<string, unknown>>(m, join(import.meta.dirname, "../node/choices.tsx"), join(m.root, m.pack.module)).catch((e: unknown) => {
    // A game's own lane leaves out the pictures of the others (left-out.ts): a client that reads one is read on the trunk.
    const here = checkoutAt(import.meta.dirname);
    if (here === null || leftOutBySparse(e instanceof Error ? e.message : String(e), here) === null) throw e;
    return null;
  });
  if (loaded === null) return;
  const out = loaded.other.choiceScreens(loaded.client, loaded.also![m.pack.export]);
  expect([out.blind, out.unreached]).toEqual([null, []]);
  for (const f of out.findings) expect([f.page.ok, f.text.ok, f.sim.ok, f.pile?.ok ?? "answers"], `${id}: ${f.choice} (${f.from}): ${f.page.why}; ${f.text.why}; ${f.sim.why}; ${f.pile?.why ?? ""}`).toEqual(["answers", "answers", "answers", "answers"]);
});
