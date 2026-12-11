// Delve's variants (variants/) against the forks T5 settled (bible/forks.json `settled`): the default sets nothing, every
// file is listed, every fork kept open is a variant whose sets are its arm's, and no closed fork is one.

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { variantsOf, withNamedTuning } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { FORKS_FILE } from "../players/forks.ts";
import { VARIANT_FILES } from "../variants/index.ts";

type Settled = { readonly state: "closed"; readonly arm: string } | { readonly state: "open"; readonly variant: string; readonly settles: string };
type ForkFile = { readonly forks: readonly { readonly id: string; readonly arms: readonly { readonly name: string; readonly sets: Record<string, unknown> }[]; readonly settled?: Settled }[] };

const forks = (JSON.parse(readFileSync(FORKS_FILE, "utf8")) as ForkFile).forks;
const DIR = new URL("../variants/", import.meta.url);

/**
 * The forks T4 round 4 opened for T5 (T3 rounds 5 and 6, synthesis 16.4; LN92 (2) and (4)): each written with its
 * measure and direction before anything is measured, so none is settled yet, and none is a variant until T5 keeps it
 * open. Every other fork is settled.
 */
const OPENED_FOR_T5 = ["mason-blow", "temper-step", "light-room"];

describe("the variants: as decided, and each fork T5 kept open", () => {
  it("every fork is settled but the three T4 round 4 opened for T5, and at most two stay open, each with what would settle it", () => {
    expect(forks.filter((f) => f.settled === undefined).map((f) => f.id)).toEqual(OPENED_FOR_T5);
    const open = forks.filter((f) => f.settled?.state === "open");
    expect(open.length).toBeLessThanOrEqual(2);
    for (const f of open) expect(f.settled?.state === "open" && f.settled.settles.trim() !== "").toBe(true);
  });

  it("every file of variants/ is listed, the default first, and the default sets nothing", () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
    expect([...files].sort()).toEqual([...VARIANT_FILES].sort());
    const list = variantsOf(game);
    expect(list.map((v) => v.name)).toEqual(VARIANT_FILES);
    expect(list[0]).toMatchObject({ name: "as-decided", isDefault: true });
    expect(game.tunings?.list[0].sets).toEqual({});
  });

  it("each open fork is a variant whose sets are its arm's, and every other variant is an open fork's", () => {
    const open = forks.flatMap((f) => (f.settled?.state === "open" ? [{ fork: f, name: f.settled.variant }] : []));
    for (const { fork, name } of open) {
      const arm = fork.arms.find((a) => a.name === name);
      expect(arm, `${fork.id}: no arm ${name}`).toBeDefined();
      expect(game.tunings?.list.find((t) => t.name === name)?.sets, `${fork.id}: variant ${name}`).toEqual(arm!.sets);
    }
    expect(VARIANT_FILES.slice(1)).toEqual(open.map((o) => o.name));
  });

  it("ring-and-a-half plays the pack with a spike's ring at one and a half noise", () => {
    expect(noiseTuning(game).ring).toBe(10);
    expect(noiseTuning(withNamedTuning(game, "ring-and-a-half")).ring).toBe(15);
  });
});
