// Beast's variants (variants/) against the cage's forks (bible/forks.json): the default sets nothing, every file is
// listed, every fork T5 keeps open is a variant whose sets are its arm's, no closed fork is one, and a closed fork's arm
// is the pack's already. T5 r5 settled every fork, each closed on the arm the pack plays, so as decided is the only
// variant (round 1's count-up was the pen's fork).

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { variantsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { HARD_PUSH } from "../content/hard.ts";
import { CAGE_TUNING, cageTuning } from "../mechanics/cage/tuning.ts";
import { DARE_TUNING, dareTuning } from "../mechanics/dare/tuning.ts";
import { VARIANT_FILES } from "../variants/index.ts";

type Settled = { readonly state: "closed"; readonly arm: string; readonly why: string } | { readonly state: "open"; readonly variant: string; readonly why: string; readonly settles: string };
type ForkFile = { readonly forks: readonly { readonly id: string; readonly arms: readonly { readonly name: string; readonly sets: Record<string, unknown> }[]; readonly settled?: Settled }[] };

const forks = (JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as ForkFile).forks;
const DIR = new URL("../variants/", import.meta.url);

describe("the variants: as decided, and each fork T5 kept open", () => {
  it("every file of variants/ is listed, the default first, and the default sets nothing", () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
    expect([...files].sort()).toEqual([...VARIANT_FILES].sort());
    const list = variantsOf(game);
    expect(list.map((v) => v.name)).toEqual(VARIANT_FILES);
    expect(list[0]).toMatchObject({ name: "as-decided", isDefault: true });
    expect(game.tunings?.list[0].sets).toEqual({});
  });

  it("T5 settled every fork: each is closed on an arm or open as a variant, and says why (T5 r5 triage)", () => {
    for (const f of forks) {
      expect(f.settled?.state, `${f.id} is not settled`).toMatch(/^(closed|open)$/);
      expect(f.settled!.why.length, `${f.id}: no why`).toBeGreaterThan(0);
    }
  });

  it("each open fork is a variant whose sets are its arm's, every other variant is an open fork's, and at most two stay open", () => {
    const open = forks.flatMap((f) => (f.settled?.state === "open" ? [{ fork: f, name: f.settled.variant }] : []));
    expect(open.length).toBeLessThanOrEqual(2);
    for (const { fork, name } of open) {
      const arm = fork.arms.find((a) => a.name === name);
      expect(arm, `${fork.id}: no arm ${name}`).toBeDefined();
      expect(game.tunings?.list.find((t) => t.name === name)?.sets, `${fork.id}: variant ${name}`).toEqual(arm!.sets);
    }
    expect(VARIANT_FILES.slice(1)).toEqual(open.map((o) => o.name));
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

  it("as decided plays the modules' draft numbers: every fork's first arm, which sets nothing", () => {
    expect(cageTuning(game)).toEqual({ ...CAGE_TUNING, hardPush: HARD_PUSH });
    expect(dareTuning(game)).toEqual(DARE_TUNING);
    for (const f of forks) expect([f.id, f.arms[0]?.sets]).toEqual([f.id, {}]);
  });
});
