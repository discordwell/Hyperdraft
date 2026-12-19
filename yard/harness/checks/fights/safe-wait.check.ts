// No safe place to wait (BRIEF 5.33; row LN180): the owner played the third game "super defensive, just focusing on
// bars, because a dude who's in the cage, even when I haven't shut the cage yet, he's not attacking me", and "as long as
// I can build up enough bars and I can defend a little bit, I can take my time". A state that stops the foes' threat
// without ending the fight must cost more the longer it is held.
//
// The reading (sim wait.ts): the plain player's whole Hard runs (greedy, G1); every fight's start is played again by the
// plain player and by the waiter, which for its first `wait.turns` turns (from the first turn a creature of the player's
// could strike, where the game states it: `measures.strikesFrom`) plays the turn search's best turn (T2) of those
// that end nothing (no foe out, no fight won, no step of the case filled, no module's progress raised, and, where no
// module states its progress, no foe's health lowered; where one does, a foe's health may be what holds), then plays as
// the plain player. In each fight tier the waiter must lose at
// least `wait.cost` health a waited turn more than the plain player in the middle fight (the median), and on average
// clear of the reading's noise (two standard errors);
// a fight lost counts the health the player had and a whole bar more, and a fight the plain player loses is left out (it
// cannot show what waiting costs: all it held is lost either way). A tier where it does not fails, with the waiter's
// line (what it played while it waited); one above the line within its noise is undecided; one read on fewer than
// `wait.runs[1]` fights is listed unread.
//
// What it cannot see: a safe line the turn search does not find within its beam; a wait that is safe only past the
// waited turns; a price a person pays outside the fight (a run's clock). The waiter's line names what it played, never
// why a person would.

import type { Check, Fault, Verdict } from "../types.ts";
import { LIMITS, TARGETS } from "../../targets.ts";

const ROW = "LN180";

const check: Check = {
  id: "fights.safe-wait",
  rows: [ROW],
  level: "engine",
  cls: "band",
  holds: { stage: false, why: "a safe wait; the fight still ends" },
  target: "wait.cost",
  stages: ["T5", "A2", "A4", "A6", "F1"],
  plants: ["fights.wait-free"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { contentHash } = await import("../../../packages/core/src/index.ts");
    const { makeBot, readWait, seedsOf } = await import("../../../packages/sim/src/index.ts");
    const turns = LIMITS["wait.turns"].value;
    const [runs, least] = LIMITS["wait.runs"].value as readonly [number, number];
    const margin = TARGETS["wait.cost"].value;
    // Where the plain player's runs reach fewer boss fights than a tier is read on, each act's boss is fought from that
    // act's start, as the lab reads elites (ask beast T5-wait-boss-tier: 1 boss fight won of 8 in 20 runs left the one
    // tier where the claim is made unread).
    const r = readWait(game, () => makeBot(game, { bot: "greedy" }), "greedy (G1), the expert's draft; the waiter searches its turns (T2); a boss the runs reach too seldom fought from each act's start", { seeds: seedsOf("dev", runs), difficulty: "hard", turns, cap: 60, contentHash: contentHash(game.content), bosses: least });
    const need = margin * turns;
    const faults: Fault[] = [];
    const lines: string[] = [];
    let undecided = 0;
    let read = 0;
    for (const t of r.tiers) {
      const said = `${t.tier} fights (${t.fights} the plain player won${t.lostByPlain > 0 ? `, ${t.lostByPlain} it lost left out` : ""}): the plain player loses ${t.plain.toFixed(1)} a fight and wins ${t.plainWon}; the waiter loses ${t.waiter.toFixed(1)} and wins ${t.waiterWon}; waiting ${turns} turns costs ${t.median.toFixed(1)} in the middle fight (${t.cost.toFixed(1)} ±${(2 * t.se).toFixed(1)} on average)`;
      const line = t.line.map(([k, n]) => `${k} (${n})`).join(", ");
      if (t.fights < least) {
        lines.push(`${said}: unread, under ${least} fights`);
        continue;
      }
      read++;
      // The middle fight, not the mean: a waiter that loses a few fights the plain player wins pulls the mean up while
      // most of its waits cost nothing (the third game's v0.5: a mean of 6.1 over 4 turns, the middle fight 0).
      if (t.median < need) {
        faults.push({
          code: "fights.safe-wait",
          path: `tier ${t.tier}`,
          message: `${said}, under ${need} (${margin} a waited turn): a safe place to wait. The waiter's line: ${line}`,
          row: ROW,
          fix: "make the state that stops the threat cost more the longer it is held: what is held grows or breaks free, the room worsens, or a clock the fiction gives presses; never a turn limit",
        });
      } else if (t.cost - 2 * t.se < need) {
        undecided++;
        lines.push(`${said}: undecided, its average within its noise of ${need}`);
      } else lines.push(`${said}: waiting costs`);
    }
    return {
      check: check.id,
      state: read === 0 || faults.length > 0 ? "fail" : undecided > 0 ? "undecided" : "pass",
      value: r.tiers.reduce((m, t) => Math.min(m, t.median / turns), Infinity),
      examined: r.tiers.reduce((n, t) => n + t.fights, 0),
      stamp: { ...ctx.stamp, player: r.arm, difficulty: "hard", acts: "all", seeds: `dev 0 to ${runs - 1}` },
      faults,
      evidence: [`${runs} Hard runs; the waiter holds back ${turns} turns${r.from === undefined ? "" : ` from turn ${r.from}`}`, ...lines, ...r.tiers.filter((t) => faults.some((f) => f.path === `tier ${t.tier}`)).map((t) => `${t.tier}: failed`)].join("; "),
    };
  },
};

export default check;
