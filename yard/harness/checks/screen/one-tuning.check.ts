// One tuning on screen (the maintainer's ruling for every game, 2026-12-08, from the owner's "we shouldn't have two
// selectors", BRIEF 5.19; row B5.19-one-tuning): a game shows one tuning, with Regular and Hard the only choice. Its
// variants are for the harness's own tests, by a blind name (the blind pair's builds) or the page's `?variant=`. Read on
// the frame facts of a page drawn on the shell (version 2): every page of the new-run page offers no tuning control
// (`data-setting="variant-<name>"`, the shell's NewRun), unless the game's manifest says it is still in tuning
// (`inTuning`). A set of the first game's own client (version 1) draws its own new-run page, and is not read.

import type { Check, Fault } from "../types.ts";
import type { FrameFactsV2 } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";

const ROW = "B5.19-one-tuning";

/** A control that chooses a tuning: the shell's new-run page marks each `data-setting="variant-<name>"`. */
export const isTuningControl = (attrs: Readonly<Record<string, string>>): boolean => (attrs["setting"] ?? "").startsWith("variant-");

const check: Check = {
  id: "screen.one-tuning",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a tuning control shown; the game plays" },
  stages: ["G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.tuning-selector"],
  reads: ["facts"],
  // The new-run page at every size of the grid: a set with no page of it has not shown the choice.
  least: () => 1,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const { set } = got;
    if (set.index.version !== 2) return noFacts(check.id, ctx, { state: "blind", why: `the facts are version ${set.index.version}: a client with a build of its own draws its own new-run page, which this check does not read` });
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const inTuning = readManifest(ctx.gameId).inTuning === true;
    const faults: Fault[] = [];
    let examined = 0;
    for (const page of set.pages()) {
      if (page.facts.version !== 2) continue;
      const facts = page.facts as FrameFactsV2;
      if (facts.page.kind !== "newRun" && !page.frame.tags.includes("page:newRun")) continue;
      examined++;
      const offered = facts.controls.filter((c) => isTuningControl(c.attrs)).map((c) => c.attrs["setting"]!.slice("variant-".length));
      if (offered.length > 0 && !inTuning) faults.push(pageFault("screen.one-tuning", page, `the new-run page offers a choice of tuning (${offered.join(", ")}); a game shows one, with Regular and Hard the only choice`, ROW, `drop the tuning choice from the new-run page; a variant is played by the page's ?variant= alone, or set "inTuning": true in yard/games/${ctx.gameId}/game.json while the game is in tuning`));
    }
    const v = gateVerdict(check.id, ctx, set, faults, [`${examined} pages of the new-run page`, inTuning ? "the manifest says the game is in tuning: its tunings may be offered" : "one tuning: no choice of tuning offered"]);
    return { ...v, examined };
  },
};

export default check;
