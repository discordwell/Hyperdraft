// Beast's variants (variants/) against the forks T5 settled (bible/forks.json `settled`): every fork is settled, at most
// two stay open, the default sets nothing, every file is listed, every fork kept open is a variant whose sets are its
// arm's, and no closed fork is one.

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { variantsOf, withNamedTuning } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { penTuning } from "../mechanics/pen/tuning.ts";
import { FORKS_FILE } from "../players/forks.ts";
import { VARIANT_FILES } from "../variants/index.ts";

type Settled = { readonly state: "closed"; readonly arm: string; readonly why: string } | { readonly state: "open"; readonly variant: string; readonly why: string; readonly settles: string };
type ForkFile = { readonly forks: readonly { readonly id: string; readonly arms: readonly { readonly name: string; readonly sets: Record<string, unknown> }[]; readonly settled?: Settled }[] };

const forks = (JSON.parse(readFileSync(FORKS_FILE, "utf8")) as ForkFile).forks;
const DIR = new URL("../variants/", import.meta.url);

describe("the variants: as decided, and each fork T5 kept open", () => {
  it("every fork is settled with its reasons, at most two stay open, and each open one says what would settle it", () => {
    expect(forks.filter((f) => f.settled === undefined).map((f) => f.id)).toEqual([]);
    for (const f of forks) expect(f.settled!.why.trim(), f.id).not.toBe("");
    const open = forks.filter((f) => f.settled?.state === "open");
    expect(open.length).toBeLessThanOrEqual(2);
    for (const f of open) expect(f.settled?.state === "open" && f.settled.settles.trim() !== "").toBe(true);
  });

  it("each closed fork names an arm of its own, and the pack plays that arm: its sets are the pack's already", () => {
    for (const f of forks) {
      const s = f.settled;
      if (s?.state !== "closed") continue;
      const arm = f.arms.find((a) => a.name === s.arm);
      expect(arm, `${f.id}: no arm ${s.arm}`).toBeDefined();
      expect(arm!.sets, `${f.id}: the pack does not play ${s.arm}`).toEqual({});
    }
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

  it("count-up plays the pack with no hundred-day lock, and the pack's burst calms what it lets out (fork burst, on half since T7 r4)", () => {
    expect([penTuning(game).hundredDays, penTuning(game).burst]).toEqual(["as-given", "half"]);
    expect(penTuning(withNamedTuning(game, "count-up")).hundredDays).toBe("count-up");
  });
});
