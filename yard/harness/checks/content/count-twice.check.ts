// No two counts for one job (BRIEF 5.33; row LN174): the owner found the third game's pot "basically just bars, but a
// slightly different version". Two counts do one job, in the engine's own terms (sim counts.ts):
//
// - taken away on a copy of the fight, each moves the same thing (a foe out, a foe's move, the hero's health or Block,
//   a foe's health, the hand, the objective, the fight's end) on the same kind of unit (a foe, the hero, the fight) at
//   the same point of the turn (a card's play, the turn's end, the foes' turn, the next turn's start); and
// - with the one taken away, raising the other (by a ladder up to the most it reached in the fights read, on the foes
//   the first one's move named) gives back every move taking the first away made, on at least `counts.one-job` of the
//   steps where the first moved anything.
// A count no one other count stands in for may be given back by several raised together: the third game's pot brought
// a thing in (Fright's job) and lowered what it pushed with (what the bars meet), so the bars and Fright together give it
// back. The count fails, named with the counts that do its job. One that one other gives back and that works through it
// (taken away, that count moves: it makes it, as Noxious Fumes makes Poison) is its maker, and passes. Two counts both needed for one result (the third game's bars and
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

/**
 * Counts that do another's job: each with the counts that stand in for it (one, or several raised together), the share
 * of its moving steps they gave back, and the signatures it shares with them. One stand-in is named before a set.
 */
export function oneJob(counts: readonly CountSeen[], line: number): { readonly a: CountSeen; readonly by: readonly CountSeen[]; readonly gave: number; readonly of: number; readonly shared: readonly string[] }[] {
  const byKey = new Map(counts.map((c) => [c.key, c]));
  const out: { a: CountSeen; by: CountSeen[]; gave: number; of: number; shared: string[] }[] = [];
  for (const a of counts) {
    const found = Object.entries(a.standIns)
      .filter(([, s]) => s.of > 0 && s.gave / s.of >= line)
      .map(([k, s]) => ({ by: k.split("+").map((x) => byKey.get(x)).filter((x): x is CountSeen => x !== undefined), s }))
      .filter((f) => f.by.length > 0)
      .sort((x, y) => x.by.length - y.by.length || y.s.gave / y.s.of - x.s.gave / x.s.of)[0];
    if (found === undefined) continue;
    // A count that works through one other (taken away, that count moves: Noxious Fumes makes Poison, the third game's
    // Everybody Back In makes Fright) is its maker, not a second count for its job. One that only two or more together
    // give back does a job of theirs in a form of its own, and is read as doing it.
    if (found.by.length === 1 && a.moves.some((m) => m.move === "count" && m.on === found.by[0]!.name)) continue;
    const shared = [...signatures(a)].filter((x) => found.by.some((b) => signatures(b).has(x)));
    if (shared.length === 0) continue;
    out.push({ a, by: found.by, gave: found.s.gave, of: found.s.of, shared });
  }
  return out;
}

const check: Check = {
  id: "content.count-twice",
  rows: [ROW],
  level: "engine",
  cls: "band",
  holds: { stage: false, why: "a count said twice; the game plays" },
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
      const names = [p.a, ...p.by];
      const k = names.map((x) => x.key).sort().join(" ");
      if (told.has(k)) continue;
      told.add(k);
      const others = p.by.map(said).join(" and ");
      const back = p.by.length === 1 ? pairs.find((q) => q.a.key === p.by[0]!.key && q.by.length === 1 && q.by[0]!.key === p.a.key) : undefined;
      if (back !== undefined) told.add([p.a.key, back.a.key].sort().join(" "));
      const both = back !== undefined ? `each gives back what taking the other away takes (${p.gave} of ${p.of} steps, and ${back.gave} of ${back.of})` : `raising ${others}${p.by.length > 1 ? " together" : ""} gives back what taking ${said(p.a)} away takes on ${p.gave} of ${p.of} steps`;
      faults.push({
        code: "content.count-twice",
        path: `mechanic ${names.map((x) => x.key).join(" ")}`,
        message: `${said(p.a)} does the job of ${others}: taken away, ${p.a.name} ${p.shared.join("; ")}, and ${both}. ${names.map((x) => `${x.name}: "${x.says}"`).join(" ")}`,
        row: ROW,
        fix: `give ${p.a.name} a job ${p.by.length > 1 ? "they" : "the other"} cannot do (its own unit, its own point of the turn, a result ${p.by.length > 1 ? "they" : "it"} never give${p.by.length > 1 ? "" : "s"}), or take it out and give its cards to ${others}`,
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
