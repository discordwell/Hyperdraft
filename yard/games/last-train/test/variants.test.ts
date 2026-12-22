// Last Train's variants (variants/) against the forks T5 settled (bible/forks.json `settled`): the default sets nothing,
// every file is listed, every fork kept open is a variant whose sets are its arm's, and no closed fork is one. T5 r1
// closed eleven and kept dining-car open as past-hand.

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cardDef, variantsOf, withNamedTuning } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { card, fitting } from "../content/keys.ts";
import { relicRules } from "../mechanics/train/bolted.ts";
import { cardData } from "../mechanics/train/data.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { FORKS_FILE } from "../players/forks.ts";
import { CORES, CORE_KEYS } from "../players/cores.ts";
import { MEASURES, VARIANT_FILES } from "../variants/index.ts";

type Settled = { readonly state: "closed"; readonly arm: string } | { readonly state: "open"; readonly variant: string; readonly settles: string };
type ForkFile = { readonly forks: readonly { readonly id: string; readonly arms: readonly { readonly name: string; readonly sets: Record<string, unknown> }[]; readonly settled?: Settled }[] };

const forks = (JSON.parse(readFileSync(FORKS_FILE, "utf8")) as ForkFile).forks;
const DIR = new URL("../variants/", import.meta.url);

describe("the variants: as decided, and each fork T5 kept open", () => {
  it("every fork is settled, at most two stay open, each with what would settle it, and a closed fork's picked arm is the pack's own", () => {
    expect(forks.filter((f) => f.settled === undefined).map((f) => f.id)).toEqual([]);
    const open = forks.filter((f) => f.settled?.state === "open");
    expect(open.length).toBeLessThanOrEqual(2);
    for (const f of open) expect(f.settled?.state === "open" && f.settled.settles.trim() !== "").toBe(true);
    for (const f of forks.filter((x) => x.settled?.state === "closed")) {
      const picked = f.arms.find((a) => f.settled?.state === "closed" && a.name === f.settled.arm);
      expect(picked?.sets, f.id).toEqual({});
      expect(f.arms[0], f.id).toBe(picked);
    }
  });

  it("every file of variants/ is listed, the default first, and the default sets nothing", () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
    expect([...files].sort()).toEqual([...VARIANT_FILES, "cores", "takes-nothing"].sort());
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

  it("those made for measuring are played by their names and offered to nobody", () => {
    expect(MEASURES.map((v) => v.name)).toEqual(["takes-nothing", ...CORE_KEYS.map((k) => `core-${k}`)]);
    for (const { name } of MEASURES) {
      expect(withNamedTuning(game, name).content, name).not.toBe(game.content);
      expect(variantsOf(game).map((v) => v.name)).not.toContain(name);
    }
  });

  it("the pack holds the closed arms that changed it: chain loop, Flying Switch's carriage, the hopper's every Cinder", () => {
    expect(trainTuning(game).chain).toBe("loop");
    expect(relicRules(game.content.relics[fitting("flying_switch")]!)).toContainEqual({ do: "while", what: "moreCars", n: -1 });
    const hopper = cardData(cardDef(game.content, card("ash_hopper")))!;
    expect(hopper.coupled.map((acts) => acts[0])).toMatchObject([{ do: "burn", n: "all" }, { do: "burn", n: "all" }]);
  });

  it("past-hand plays the pack with a coupled Dining Car that hears the third card past the hand", () => {
    const heard = (g: typeof game) => cardData(cardDef(g.content, card("dining_car")))!.coupled.map((acts) => (acts[0]?.do === "on" ? acts[0].hears : null));
    expect(heard(game)).toEqual(["drawn", "drawn"]);
    expect(heard(withNamedTuning(game, "past-hand"))).toEqual(["drawnPast", "drawnPast"]);
  });
});
