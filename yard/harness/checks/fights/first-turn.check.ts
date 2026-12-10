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
// mattered. It is about luck the player cannot answer, never about difficulty: a first run that loses, and an Act 1
// that is easy for one who knows the game, are right (BRIEF 5.23).
//
// Advisory, at first: the lines are measured on two games and a fixture, and the answer probe reads one card at a time,
// so a hand whose answer is two cards together (one that doubles the next card, laid before a wall) reads as holding
// none. It becomes a gate when the probe reads the hand whole (the turn's best play against the turn's best play
// with every answer taken out) and a third game's fights fall on the same side of the lines.

import type { AnswerProbe, AskFight } from "../../../packages/sim/src/index.ts";
import { LIMITS } from "../../targets.ts";
import type { Check, Verdict } from "../types.ts";

const ROW = "B5.24-first-turn";

export type FirstTurn = {
  readonly case: string;
  readonly name: string;
  readonly act: number;
  readonly tier: string;
  readonly hands: number;
  /** Hands whose fight's foes aimed a hit at the player in the first enemy turn. */
  readonly hit: number;
  /** Hands that hold no answer. */
  readonly bare: number;
  /** The first enemy turn's health lost, as a share of the hero's health: with no answer in hand, with one. */
  readonly costBare: number | null;
  readonly costAnswered: number | null;
  /** Hands that hold no answer and lose at least the health line. */
  readonly unlucky: number;
};

const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : Math.round((xs.reduce((a, x) => a + x, 0) / xs.length) * 1000) / 1000);

/** Each fight's first turns, read against the probe's answers. */
export async function firstTurns(first: readonly AskFight[], probes: readonly AnswerProbe[], names: (id: string) => string, health: number): Promise<FirstTurn[]> {
  const { isAnswer } = await import("../../../packages/sim/src/index.ts");
  const answers = new Set(probes.filter(isAnswer).map((p) => `${p.case}|${p.card}@${p.tier}`));
  const by = new Map<string, AskFight[]>();
  for (const f of first) by.set(f.case, [...(by.get(f.case) ?? []), f]);
  return [...by].map(([id, fs]) => {
    const answered = (f: AskFight) => f.hand.some((c) => answers.has(`${id}|${c.card}@${c.tier}`));
    const lost = (f: AskFight) => (f.foe[0]?.hpLost ?? 0) / Math.max(1, f.maxHp);
    const bare = fs.filter((f) => !answered(f));
    return {
      case: id, name: names(id), act: fs[0]!.act, tier: fs[0]!.tier,
      hands: fs.length,
      hit: fs.filter((f) => (f.foe[0]?.hit ?? 0) > 0).length,
      bare: bare.length,
      costBare: mean(bare.map(lost)),
      costAnswered: mean(fs.filter(answered).map(lost)),
      unlucky: bare.filter((f) => lost(f) >= health).length,
    };
  }).sort((a, b) => a.act - b.act || a.case.localeCompare(b.case));
}

const pct = (x: number | null): string => (x === null ? "none" : `${Math.round(x * 100)}%`);

const check: Check = {
  id: "fights.first-turn",
  rows: [ROW],
  level: "lab",
  cls: "advisory",
  stages: ["A4", "A6", "F1", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["fights.first-turn-bare"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { measuresOf } = await import("./run.ts");
    const m = await measuresOf(game, ctx);
    const health = LIMITS["fights.first-turn-health"].value as number;
    const share = LIMITS["fights.first-turn-hands"].value as number;
    const rows = await firstTurns(m.first, m.probes, (id) => game.content.cases[id as never]?.name ?? id, health);
    const listed = rows.filter((r) => r.unlucky / r.hands >= share);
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
        `listed: ${pct(share)} of opening hands or more hold no answer and lose ${pct(health)} of health or more in the first enemy turn (fights.first-turn-hands, fights.first-turn-health)`,
        ...acts,
        ...rows.map((r) => `${r.name} (act ${r.act}, ${r.tier}): ${r.hands} hands; hit on turn 1 ${pct(r.hit / r.hands)}; no answer ${pct(r.bare / r.hands)}, costing ${pct(r.costBare)} of health against ${pct(r.costAnswered)} with one; listed share ${pct(r.unlucky / r.hands)}${listed.includes(r) ? " (listed)" : ""}`),
      ].join("\n"),
    };
  },
};

export default check;
