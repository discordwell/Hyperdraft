// The first turn (BRIEF 5.24, the owner: "if you don't get defense, that's in your first turn and they're attacking the
// first turn. That's really rough"). For every fight, on the opening hands the game deals (the starter at the cold
// open; every other fight on the decks runs carried into it, run.ts), played by the strongest player to the end of the
// first enemy turn: whether the fight's foes aimed a hit at the player, the share of hands that hold no answer (a card
// that takes health off that first enemy turn when played alone, absorbing or preventing it: the probe of
// packages/sim/src/fight-asks.ts, which reads a module's cards as it reads the chassis's), and what the first enemy turn
// cost a hand without an answer against a hand with one. Printed per fight and per act.
//
// It lists the fights where at least `fights.first-turn-hands` of the opening hands hold no answer and lose at least
// `fights.first-turn-health` of the hero's health in that turn: health lost before the player made a choice that
// mattered. A fight dealt fewer hands than four boards' shuffles is printed and not listed. It is about luck the player cannot answer, never about difficulty: a first run that loses, and an Act 1
// that is easy for one who knows the game, are right (BRIEF 5.23).
//
// Advisory, at first: the lines are measured on two games and a fixture, and the answer probe reads one card at a time,
// so a hand whose answer is two cards together (one that doubles the next card, laid before a wall) reads as holding
// none. It becomes a gate when the probe reads the hand whole (the turn's best play against the turn's best play
// with every answer taken out) and a third game's fights fall on the same side of the lines.

import { LIMITS } from "../../targets.ts";
import type { Check, Verdict } from "../types.ts";

const ROW = "B5.24-first-turn";

const pct = (x: number | null): string => (x === null ? "none" : `${Math.round(x * 100)}%`);

const check: Check = {
  id: "fights.first-turn",
  rows: [ROW],
  level: "lab",
  cls: "advisory",
  holds: { stage: false, why: "a census of first turns" },
  stages: ["A4", "A6", "F1", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["fights.first-turn-bare"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { firstTurnsOf } = await import("./run.ts");
    const f = await firstTurnsOf(game, ctx);
    const m = { strong: f.b.strong.name, said: f.b.said, first: f.first, probes: f.probes };
    const health = LIMITS["fights.first-turn-health"].value as number;
    const share = LIMITS["fights.first-turn-hands"].value as number;
    const { firstTurns } = await import("../../../packages/sim/src/index.ts");
    const name = (id: string) => game.content.cases[id as never]?.name ?? id;
    const rows = firstTurns(m.first, m.probes, health);
    // A fight read on fewer boards than a reading needs is printed and never listed: three hands are not a share.
    const { MIN_FIGHTS } = await import("../../../packages/sim/src/index.ts");
    const least = MIN_FIGHTS * (LIMITS["fights.read-shuffles"].value as number);
    const listed = rows.filter((r) => r.hands >= least && r.unlucky / r.hands >= share);
    const acts = [...new Set(rows.map((r) => r.act))].map((a) => {
      const rs = rows.filter((r) => r.act === a);
      const n = rs.reduce((s, r) => s + r.hands, 0);
      const sum = (k: "hit" | "bare" | "unlucky") => rs.reduce((s, r) => s + r[k], 0);
      return `act ${a}: ${n} hands; foes hit on the first turn in ${pct(sum("hit") / n)}; no answer in ${pct(sum("bare") / n)}; no answer and ${pct(health)} of health lost or more in ${pct(sum("unlucky") / n)}`;
    });
    return {
      check: check.id,
      state: rows.length === 0 ? "fail" : "pass",
      examined: rows.length,
      stamp: { ...ctx.stamp, player: m.strong, difficulty: "hard", acts: "1-3", seeds: `confirm, ${LIMITS["fights.read-runs"].value} runs, ${LIMITS["fights.read-shuffles"].value} shuffles` },
      entries: listed.map((r) => ({ path: r.case })),
      evidence: [
        ...m.said,
        `listed: ${pct(share)} of opening hands or more hold no answer and lose ${pct(health)} of health or more in the first enemy turn (fights.first-turn-hands, fights.first-turn-health), on ${least} hands or more`,
        ...acts,
        ...rows.map((r) => `${name(r.case)} (act ${r.act}, ${r.tier}): ${r.hands} hands; hit on turn 1 ${pct(r.hit / r.hands)}; no answer ${pct(r.bare / r.hands)}, costing ${pct(r.costBare)} of health against ${pct(r.costAnswered)} with one; listed share ${pct(r.unlucky / r.hands)}${listed.includes(r) ? " (listed)" : ""}`),
      ].join("\n"),
    };
  },
};

export default check;
