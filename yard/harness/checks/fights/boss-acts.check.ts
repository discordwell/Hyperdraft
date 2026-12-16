// A boss that does nothing (BRIEF 5.24, the owner: "The final boss just kind of sits around and does nothing."). For
// every boss and elite fight, played from the boards runs met it on (run.ts), by a careless player and by the game's
// strongest: the share of its foe turns that asked nothing of the player (packages/sim/src/fight-asks.ts `asks`: no
// health taken, no hit into Block the player laid, no one brought in, no status or card given, nothing of the player's
// put out of play, no change on the module's board; what standing defence takes without a choice asks nothing).
//
// It fails a fight whose quiet share under the careless player (random play, who defends by chance) is above
// `fights.quiet-line` (LIMITS, measured): the boss's own quiet, which no defence made. Under the strongest player a
// quiet turn is as often the player's answer as the boss's idling (Block laid before the hit, a foe made to hesitate,
// a wall that holds), so that share is printed beside it, as the boss meets a built deck. Each fight's row change is
// printed too: the cards the strongest player played in the fight's first third against its last, beyond what
// reshuffling its turns gives (`flatness`); a fight within the reshuffled spread is listed as flat, one puzzle solved
// once. It is listed, not failed: a three-turn fight's thirds are single turns, and a wall laid once and standing reads
// as a change of row.
//
// A boss or elite fight no board reaches is listed as not read: the strongest player never met it, and no person's
// recorded run did. Under `least` fights read the verdict is a fail, whatever was found.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "B5.24-boss-acts";

const pct = (x: number | null): string => (x === null ? "not read" : `${Math.round(x * 100)}%`);

const check: Check = {
  id: "fights.boss-acts",
  rows: [ROW],
  level: "lab",
  cls: "gate",
  holds: { stage: false, why: "a boss that idles; the fight still ends" },
  stages: ["A4", "F1", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["fights.idle-boss"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { CARELESS, hardFightsOf } = await import("./run.ts");
    const { flatness, foeReadings } = await import("../../../packages/sim/src/index.ts");
    const h = await hardFightsOf(game, ctx);
    const m = { strong: h.b.strong.name, careless: CARELESS.name, said: h.b.said, hard: { strong: h.strong, careless: h.careless } };
    const line = LIMITS["fights.quiet-line"].value as number;
    const strong = foeReadings(m.hard.strong);
    const careless = new Map(foeReadings(m.hard.careless).map((r) => [r.case, r]));
    const faults: Fault[] = [];
    const lines: string[] = [];
    const flatList: { path: string }[] = [];
    const hard = Object.values(game.content.cases).filter((c) => c.tier === "elite" || c.tier === "boss");
    for (const c of hard) {
      const r = strong.find((x) => x.case === c.id);
      const cr = careless.get(c.id);
      const flat = flatness(m.hard.strong.filter((f) => f.case === c.id));
      lines.push(`${c.name} (act ${c.act}, ${c.tier}): quiet ${pct(r?.quiet ?? null)} of ${r?.foeTurns ?? 0} foe turns in ${r?.fights ?? 0} fights (${m.strong}); ${pct(cr?.quiet ?? null)} (${m.careless}); row change ${flat === null ? "not read" : `${flat.change} (spread ${flat.spread})${flat.flat ? ", flat" : ""}`}`);
      if (flat?.flat === true) flatList.push({ path: c.id });
      if (cr?.quiet != null && cr.quiet > line)
        faults.push({
          code: "fights.boss-idle",
          path: c.id,
          message: `${c.name}: ${pct(cr.quiet)} of its foe turns ask nothing of a player who does not defend (${m.careless}, ${cr.foeTurns} turns in ${cr.fights} fights), over the line of ${pct(line)}; of the ${m.strong} player ${pct(r?.quiet ?? null)}`,
          row: ROW,
          fix: "give its quiet turns something the player must answer: a hit past standing defence, someone called in front of it, a change on the board, a status; or cut the turns that only guard, mend or wait",
        });
    }
    const read = hard.filter((c) => careless.get(c.id)?.quiet != null).length;
    return {
      check: check.id,
      state: faults.length > 0 || read < 1 ? "fail" : "pass",
      examined: read,
      stamp: { ...ctx.stamp, player: `${m.strong},${m.careless}`, difficulty: "hard", acts: "1-3", seeds: `confirm, ${LIMITS["fights.read-runs"].value} runs, ${LIMITS["fights.read-shuffles"].value} shuffles` },
      faults,
      entries: flatList,
      evidence: [...m.said, `the line: quiet above ${pct(line)} (fights.quiet-line)`, ...lines, ...hard.filter((c) => careless.get(c.id)?.quiet == null).map((c) => `${c.name}: not read (no board reaches it often enough)`)].join("\n"),
    };
  },
};

export default check;
