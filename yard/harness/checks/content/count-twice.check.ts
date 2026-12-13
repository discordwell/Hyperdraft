// No two counts for one job (BRIEF 5.33; row LN174): the owner found the third game's pot "basically just bars, but a
// slightly different version". Two counts do one job, in the engine's own terms (sim counts.ts):
//
// - taken away on a copy of the fight, each moves the same thing (a foe out, a foe's move, the hero's health or Block,
//   a foe's health, the hand, the objective, the fight's end) on the same kind of unit (a foe, the hero, the fight) at
//   the same point of the turn (a card's play, the turn's end, the foes' turn, the next turn's start); and
// - with the one taken away, raising the other (by a ladder up to the most it reached in the fights read, on the foes
//   the first one's move named) gives back every move taking the first away made, on at least `counts.one-job` of the
//   steps where the first moved anything.
// The pair fails together, each named with the other. Two counts both needed for one result (the third game's bars and
// Fright: a thing runs in only at its nerve, and the pen holds only while the bars meet the push) share a signature and
// are no stand-ins: raising one never gives back what taking the other away took, so they pass.
//
// What it cannot see: two counts that do one job at different points of the turn (one at a card's play, the other at
// the turn's end) or only past the next turn's start; a stand-in only a raise past the most the fights reached would
// show; two counts whose sentences a person would confuse though play tells them apart.

import type { CountSeen } from "../../../packages/sim/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { TARGETS } from "../../targets.ts";
import { PLAIN, readings, said } from "./counts-read.ts";

const ROW = "LN174";

/** A count's move signatures (kind, unit, gate), of the moves that are its own. */
const signatures = (c: CountSeen): Set<string> => new Set(c.moves.filter((m) => m.move !== "count" && m.move !== "play").map((m) => `${m.move} ${m.on} at ${m.when}`));

/** Pairs that do one job: each with the share of the first's moving steps the second gave back, and the signatures they share. */
export function oneJob(counts: readonly CountSeen[], line: number): { readonly a: CountSeen; readonly b: CountSeen; readonly gave: number; readonly of: number; readonly shared: readonly string[] }[] {
  const out: { a: CountSeen; b: CountSeen; gave: number; of: number; shared: string[] }[] = [];
  for (const a of counts)
    for (const b of counts) {
      if (a.key === b.key) continue;
      const shared = [...signatures(a)].filter((s) => signatures(b).has(s));
      if (shared.length === 0) continue;
      const s = a.standIns[b.key];
      if (s === undefined || s.of === 0 || s.gave / s.of < line) continue;
      out.push({ a, b, gave: s.gave, of: s.of, shared });
    }
  return out;
}

const check: Check = {
  id: "content.count-twice",
  rows: [ROW],
  level: "engine",
  cls: "band",
  target: "counts.one-job",
  stages: ["T5", "A2", "A3", "A4", "A6", "F1"],
  plants: ["content.count-twice"],
  needs: "Each module declares every count it keeps on a fight's screen in `counts` (core yard/packages/core/src/mechanic.ts `CountDef`), with a `set` that changes it as a card or rule would.",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { counts } = await readings(game);
    const line = TARGETS["counts.one-job"].value;
    const pairs = oneJob(counts.counts, line);
    const faults: Fault[] = [];
    const told = new Set<string>();
    for (const p of pairs) {
      const k = [p.a.key, p.b.key].sort().join(" ");
      if (told.has(k)) continue;
      told.add(k);
      const back = pairs.find((q) => q.a.key === p.b.key && q.b.key === p.a.key);
      const both = back === undefined ? `raising ${said(p.b)} gives back what taking ${said(p.a)} away takes on ${p.gave} of ${p.of} steps` : `each gives back what taking the other away takes (${p.gave} of ${p.of} steps, and ${back.gave} of ${back.of})`;
      faults.push({
        code: "content.count-twice",
        path: `mechanic ${p.a.key} ${p.b.key}`,
        message: `${said(p.a)} and ${said(p.b)} do one job: taken away, each ${p.shared.join("; ")}, and ${both}. ${p.a.name}: "${p.a.says}" ${p.b.name}: "${p.b.says}"`,
        row: ROW,
        fix: `give one of them a job the other cannot do (its own unit, its own point of the turn, or a result the other never gives), or take it out and give its cards to the other`,
      });
    }
    const tried = counts.counts.filter((c) => Object.keys(c.standIns).length > 0);
    const examined = counts.counts.length;
    const evidence = `${counts.runs} Hard runs (${counts.arm}), ${counts.fights} fights; ${examined} counts, ${tried.length} read for stand-ins: ${tried.map((c) => `${said(c)} given back by ${Object.entries(c.standIns).map(([k, s]) => `${k} on ${s.gave} of ${s.of}`).join(", ")}`).join("; ")}`;
    return {
      check: check.id,
      state: examined === 0 || faults.length > 0 ? "fail" : "pass",
      value: pairs.reduce((m, p) => Math.max(m, p.gave / p.of), 0),
      examined,
      stamp: { ...ctx.stamp, player: PLAIN, difficulty: "hard", acts: "all", seeds: `dev 0 to ${counts.runs - 1}` },
      faults,
      evidence: examined === 0 ? `no module declares a count (core mechanic.ts CountDef); ${evidence}` : evidence,
    };
  },
};

export default check;
