// Every choice the engine can wait on has a way to answer it, on every game the shell draws (harness/checks/page/
// choices.tsx): its client drawn through the shell's Page, the text game and the sim's players. Regression (the owner,
// 2026-12-20): Beast's Sneak Peek paused the fight on a look its fight page drew no control for, and the run waited for
// good. Each game's client is loaded as the build loads it (the shell's node/load.ts), with the check and the pack in its
// module graph. A choice a game's cards or relics raise must be answered everywhere; each choice core has that nothing
// of a game raises yet is read too and written out, so a client that would lock on the first card to raise it is seen
// before that card is made.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { loadClientWith, shellGameIds } from "../../packages/shell/node/load.ts";
import type { GameClient, GameShape } from "../../packages/shell/src/game.ts";
import type { ChoicesFn, ChoicesOut } from "../checks/page/choices-types.ts";
import { checkoutAt, leftOutBySparse } from "../run/left-out.ts";

const CHECK = join(import.meta.dirname, "../checks/page/choices.tsx");

type Check = { readonly choiceScreens: ChoicesFn };

async function read(id: string): Promise<ChoicesOut> {
  const m = readManifest(id);
  const r = await loadClientWith<Check, GameClient<GameShape>, Record<string, unknown>>(m, CHECK, join(m.root, m.pack.module));
  return r.other.choiceScreens(r.client, r.also![m.pack.export], { every: true });
}

describe("every choice a game's engine can wait on has an answer", () => {
  // A game whose rules are its own raises none of core's choices.
  for (const id of shellGameIds().filter((id) => readManifest(id).rules !== "own")) {
    it(`${id}: each choice its cards and relics raise is answered on the page, in the text game and by the sim`, { timeout: 300_000 }, async (ctx) => {
      // Another game's sparse lane leaves this game's art run out (run/left-out.ts): a client that reads a file of it is
      // read in its own lanes and on the trunk, not here. Any other error of the load is a fault.
      const out = await read(id).catch((e: unknown) => {
        const here = checkoutAt(import.meta.dirname);
        const left = here === null ? null : leftOutBySparse(e instanceof Error ? e.message : String(e), here);
        if (left === null) throw e;
        console.log(`not read here: ${id}'s client reads ${left}, which this sparse checkout leaves out`);
        return null;
      });
      if (out === null) return ctx.skip();
      expect(out.blind).toBeNull();
      expect(out.unreached, "a choice the pack raises that no fight reached").toEqual([]);
      for (const f of out.findings) {
        const pile = f.pile === null ? "none" : f.pile.ok;
        const line = `${id}: ${f.choice} (${f.from}): page ${f.page.ok}, ${f.page.why}; text ${f.text.ok}, ${f.text.why}; sim ${f.sim.ok}, ${f.sim.why}; pile ${pile}${f.pile === null ? "" : `, ${f.pile.why}`}`;
        // What nothing of the game raises yet is read and written out, and holds no one up.
        if (f.from === "none") {
          if (f.page.ok !== "answers" || (f.pile !== null && f.pile.ok !== "answers")) console.log(`latent: ${line}`);
          continue;
        }
        expect([f.page.ok, f.text.ok, f.sim.ok, f.pile?.ok ?? "answers"], line).toEqual(["answers", "answers", "answers", "answers"]);
      }
    });
  }
});
