// Every count a fight keeps on the screen is one a person can explain after a run (BRIEF 5.33; row LN172): the owner
// played the third game's slice and could not say what the days chalked on the pen's door did, while he understood Hype.
// A module declares each count it shows (core mechanic.ts `CountDef`: how to read and set it, the sentence a player
// would say of it, and what that sentence claims); play shows the rest (sim counts.ts, read in counts-read.ts):
//
// - **Nothing raises it** fails: no card and no turn raised it in the runs read, and the probes found no card that makes
//   it.
// - **It shows nothing** fails: a count met in at least one fight a run that shows what it does (taken away, the step
//   goes otherwise) in fewer fights than the runs read. A count the turn raises is read on the plain player's runs, as
//   every deck meets it; one only cards raise is read on runs whose deck holds the cards that make or pay it, as a deck
//   that drafts its route does. A count met in fewer fights than that which showed what it does in none of them fails
//   too: a count nothing spends is raised by the measuring player only when it has nothing better to play, so the more
//   useless it is the more seldom it is met (the HV check's coin, 2026-12-12).
// - **Its sentence is contradicted** fails: a source of a rise it claims that play never shows, or one play shows that
//   it does not claim; a move it claims that play never shows; or the move play shows most that it does not claim.
// Any other count met in fewer fights than the runs read is listed, seldom met, with what its sentence claims that play
// did not show. The runs are the plain player's and the first-time player's, on the same seeds (counts-read.ts). A module that keeps fight state and declares no
// count is read as unexamined: its counts must be declared for this check to read them.
//
// A count that stands only in a few cases' fights (a boss's own: core CountDef.standsIn) and that no run met is listed
// apart, never failed as raised by nothing or showing nothing.
//
// What it cannot see: a count the module shows and does not declare; whether a person reads the sentence as the engine
// does (a reader's seat); a move that shows only past the next turn's start. The ruling on that last (ask last-train
// T4-counts-reading): a count is taken away on every step it stands, so a move that lands on a later step (the next
// model a count sizes, built in the foes' turn) shows on that step when it is one the runs take; a count whose every
// move lands where no step of the runs reaches shows nothing and fails, and its module makes the move land on a step a
// run takes (size the model as the count rises) or the count leaves the screen. A count whose work lands turns after the
// step it is taken away on (delve's noise: a mark passed as a turn ends wakes an arrival that comes a turn or two later;
// ask delve A3-counts-later) has its module state how many (core CountDef.lands), and the reading follows the fight it
// was taken away on along the plays as made through those turns, reading what each later step moved; past them it is
// blind as before.

import type { CountMove } from "../../../packages/core/src/index.ts";
import type { CountSeen } from "../../../packages/sim/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { TARGETS } from "../../targets.ts";
import { readings, said } from "./counts-read.ts";

const ROW = "LN172";

const MOVE_SAID: Readonly<Record<CountMove, string>> = {
  out: "takes a foe out",
  keeps: "keeps a foe in",
  stops: "stops a foe's move",
  spurs: "makes a foe move",
  guards: "saves the hero health or gives Block",
  costs: "costs the hero health",
  hurts: "takes a foe's health",
  pays: "pays the run money",
  charges: "takes the run's money",
  hand: "changes the hand",
  count: "moves another count",
  objective: "moves the fight's objective",
  ends: "changes how the fight ends",
  play: "lets a play be made or refuses it",
};
const GATE_SAID = { card: "as a card is played", "turn-end": "at the turn's end", foes: "in the foes' turn", "turn-start": "as the next turn starts" } as const;
const turns = (n: number): string => (n === 1 ? "1 turn" : `${n} turns`);

/** The move play shows most, of those that are a count's own (another count moving, or a play refused, follow from them). */
export const mainMove = (c: CountSeen): CountSeen["moves"][number] | undefined => c.moves.filter((m) => m.move !== "count" && m.move !== "play")[0] ?? c.moves[0];

/** What contradicts a count's sentence, each in a line. */
export function contradictions(c: CountSeen): string[] {
  const out: string[] = [];
  const seen = { card: c.raised.card > 0, turn: c.raised.turn > 0 };
  for (const s of c.claims.raisedBy) if (!seen[s]) out.push(`it says ${s === "card" ? "a card" : "the turn"} raises it, and no ${s === "card" ? "card" : "turn"} did in ${c.stood} fights`);
  for (const s of ["card", "turn"] as const) if (seen[s] && !c.claims.raisedBy.includes(s)) out.push(`${s === "card" ? "a card" : "the turn"} raised it in ${s === "card" ? c.raised.card : c.raised.turn} fights, and its sentence does not say so`);
  for (const d of c.claims.does) {
    const kind = c.moves.filter((m) => m.move === d.move);
    if (kind.length === 0) out.push(`it says it ${MOVE_SAID[d.move]} ${GATE_SAID[d.when]}, and taken away on ${c.tried} steps it never did`);
    else if (!kind.some((m) => m.when === d.when)) out.push(`it says it ${MOVE_SAID[d.move]} ${GATE_SAID[d.when]}; play shows it ${GATE_SAID[kind[0]!.when]}`);
  }
  const main = mainMove(c);
  if (main !== undefined && !c.claims.does.some((d) => d.move === main.move)) out.push(`play shows it ${MOVE_SAID[main.move]} ${GATE_SAID[main.when]} in ${main.fights} fights, and its sentence does not say so`);
  return out;
}

const check: Check = {
  id: "content.counts-explained",
  rows: [ROW],
  // A game's own row on a count it shows (the third game's LN175, "Hype is understood as built") is bound here.
  gameRows: true,
  level: "engine",
  cls: "band",
  holds: { stage: false, why: "a count unexplained; the game plays" },
  target: "counts.explained",
  stages: ["T5", "A2", "A3", "A4", "A6", "F1"],
  plants: ["content.count-idle"],
  needs: "Each module declares every count it keeps on a fight's screen in `counts` (core yard/packages/core/src/mechanic.ts `CountDef`): how to read and set it, the one sentence a player would say of it, and what that sentence claims raises it and what it does.",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { counts } = await readings(game);
    const line = TARGETS["counts.explained"].value;
    const faults: Fault[] = [];
    const lines: string[] = [];
    const entries: { path: string }[] = [];
    const undeclared = [game.rules.mechanics.defining, game.rules.mechanics.risk].filter((m) => m !== undefined && m.init !== undefined && (m.counts ?? []).length === 0).map((m) => m!.id);
    for (const c of counts.counts) {
      // A boss's own count no run reached (core CountDef.standsIn) is listed apart: the runs never met its fight.
      if (c.stood === 0 && c.standsIn !== undefined && c.standsIn.length > 0) {
        const where = c.standsIn.map((k) => game.content.cases[k as never]?.name ?? k).join(", ");
        entries.push({ path: `mechanic ${c.key}` });
        lines.push(`${said(c)}: stands only in ${where}'s fight, which none of the ${counts.runs} runs reached: not read here (its stage reads it in that fight)`);
        continue;
      }
      const deck = c.with === undefined ? "" : ` (read on runs whose deck holds ${c.with.join(", ")})`;
      const fault = (code: string, message: string, fix: string) => void faults.push({ code, path: `mechanic ${c.key}`, message: `${said(c)}${deck}: ${message}`, row: ROW, fix });
      if (c.raised.card + c.raised.turn === 0) {
        fault("content.count-unmade", `nothing raised it in ${counts.runs} runs (${counts.fights} fights), and no card of the pool makes it`, "give it a maker a deck meets: a card of the pool, or a rule of the fight");
        continue;
      }
      if (c.stood < counts.runs && c.moved > 0) {
        entries.push({ path: `mechanic ${c.key}` });
        lines.push(`${said(c)}: seldom met, in ${c.stood} fights of ${counts.runs} runs${contradictions(c).length > 0 ? `; what its sentence claims and play did not show: ${contradictions(c).join("; ")}` : ""}`);
        continue;
      }
      if (c.moved < counts.runs * line)
        fault(
          "content.count-shows-nothing",
          `it stood in ${c.stood} fights of ${counts.runs} runs and showed what it does in ${c.moved} (taken away on ${c.tried} steps${c.lands === undefined ? ", the step" : ` and followed ${turns(c.lands)} past the next turn's start, the fight`} went otherwise in ${c.moved} fights): a person plays a run and does not see what it is for. It says: "${c.says}"`,
          "make it do something a fight shows while it stands, every step it rises if it can (a reading at every point, as Shaken reads half a thing's nerve), or take it off the screen",
        );
      for (const why of contradictions(c)) fault("content.count-says-otherwise", `"${c.says}" ${why}`, "say what play shows, or make it do what it says");
    }
    for (const m of undeclared) {
      faults.push({ code: "content.counts-undeclared", path: `mechanic ${m}`, message: `the ${m} module keeps fight state and declares no count it shows`, row: ROW, fix: "declare each count the module shows in its `counts` (core mechanic.ts CountDef)" });
    }
    const examined = counts.counts.length;
    const evidence = [
      `${counts.runs} Hard runs (${counts.arm}), ${counts.fights} fights; ${examined} counts declared${undeclared.length > 0 ? `; ${undeclared.join(", ")} declares none` : ""}`,
      ...counts.counts.map((c) => `${said(c)}: stood in ${c.stood} fights, raised by ${c.raised.card} fights' cards and ${c.raised.turn} fights' turns, showed what it does in ${c.moved}${c.lands === undefined ? "" : ` (followed ${turns(c.lands)} past the next turn's start)`}${c.with === undefined ? "" : ` (with ${c.with.join(", ")} in the deck)`}${mainMove(c) === undefined ? "" : `, most ${MOVE_SAID[mainMove(c)!.move]} ${GATE_SAID[mainMove(c)!.when]}`}`),
      ...lines,
    ].join("; ");
    return {
      check: check.id,
      state: examined === 0 || faults.length > 0 ? "fail" : "pass",
      examined,
      stamp: { ...ctx.stamp, player: counts.arm, difficulty: "hard", acts: "all", seeds: `dev 0 to ${counts.runs / 2 - 1}, each arm` },
      faults,
      entries,
      evidence: examined === 0 ? `no module declares a count (core mechanic.ts CountDef); ${evidence}` : evidence,
    };
  },
};

export default check;
