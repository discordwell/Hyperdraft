// What each seat of a shape is asked, game-free. A stage's own text (`harness/stages/<stage>.<seat>.md`, written by
// the acceptance run) says what the stage is about; these duties say how a seat works, in the words the first game
// kept (audit-process 3.1). No duty holds a number: a number lives in targets.ts.

export type Duty = {
  /** What the seat does, in the brief's "Your task" section. */
  readonly does: string;
  /** The result fields the seat fills besides report, late_notes, found, open and left. */
  readonly fills?: readonly string[];
  /** Whether the seat finds defects a fixer takes (`found`). */
  readonly finds?: boolean;
  /** Whether the seat commits (only an integrator, at each unit's result). */
  readonly commits?: boolean;
};

/**
 * The one value of `worst` the runner reads apart (run/state.ts `BLOCKS_PLAY`). No duty holds a number: the result's
 * schema names the value (brief/common.js `ITEM.worst`), and the shapes test holds the two the same.
 */
const BLOCKS = "A defect a player cannot go on past (a fight with no end, a blank page, a control that does nothing with no other way on) takes the top value of `worst` that the result's schema names for it, and only such a defect does.";
const LOOK =
  `You did not build it and you fix nothing. Work from the rule text and the owner's rows, not from the builders' summary, which you may read only as what they say they built. Do not trust its tests: a test can be wrong, or pass without exercising the behaviour. ${BLOCKS}`;
/** A file shrunk with no reason stops the stage's end (run/guard.ts, P11); one line states it (ask T7-shrink-early). */
const SHRINKS = "A tracked source file you shrink by more than half (tests moved to another file, a rewrite) is named in `shrinks` with why, and the round's checkpoint states it; a shrink with no reason stops the stage's end.";
const FIX =
  SHRINKS + " Fix every finding at its cause, without asking: a defect the harness finds is fixed. A late note adds work to the round and never narrows it: whatever a note says the round is for, every finding is taken too, and no open item gives a note as its reason (the gate refuses one that does). Each real defect gets a regression test that fails without the fix. List what you leave open in `open`, worst first, with why. " + BLOCKS + " One left open past the look rounds fails the gate, whatever ask it names. An item only another lane or the harness can fix: file its ask (`run/asks.jsonl`), put its id in the item's `ask` (every id, when it waits on several), and keep the item to what the ask asks; a defect of your own goes in an item of its own, even when it touches an ask. An item that is a band check's own fault, a band that failed at the gate: put the check's id in the item's `band`; the band round takes it, not a look round.";

export const DUTIES: Readonly<Record<string, Duty>> = {
  solo: { does: "Do the stage's task below, alone, start to finish." },
  wire: {
    does: "You wire the round's screens before any looker sees them, so the lookers look at what will ship. Wire, record the frames and run the reader stage as your task says. Judge nothing and fix no finding: the fixer takes those after the lookers. List in `left`, by key, each picture still unnamed and each encounter with no frame.",
  },
  premise: {
    does: "This is a premise attack. Two rounds failed the same gate. Write down what both rounds assumed, then test that assumption directly with a cheap probe before anything else changes. Report the assumption, the probe and what it showed. If the assumption is false, say which earlier stage it sends the work back to in `step_back`.",
    fills: ["step_back"],
  },
  fix: { does: `The stage's gate failed: its verdicts name the faults. ${FIX}`, fills: ["tests", "shrinks"] },
  "harness-fix": { does: `A gate of the harness itself failed. Fix the harness, then run \`pnpm yard selftest\` and \`pnpm yard backtest\` where they exist, and list every threshold you changed as a decision. ${FIX}`, fills: ["tests", "decisions", "shrinks"] },

  draft: { does: "Write one complete draft of the stage's task, blind: you do not see the other drafts, and they do not see yours. Commit to one design; do not hedge between several." },
  "draft-codex": {
    does: "You operate a draft by another model family; you are not its author. Write it a brief that states the same task as yours, run it headless with `codex exec` on the model the `codex` block of pstack's `models.json` names (the repository's `CLAUDE.md` says where to read it; check `codex exec --help` for this machine's flags), and keep what it writes as the draft. Its brief, its event stream, its exit code, its error stream and its last message are files in your own scratch folder (`## Your scratch folder` above), never a shared one, so no other run, of this game or another, writes them. Take the run as finished only by a marker that carries its own process id, or by its own thread's turn ending, and read only its own thread's lines: an exit file or a last message without them may be another run's. Never run `codex login` or `codex logout`. Judge nothing yourself.",
  },
  judge: { does: "Judge every draft through your lens alone and nothing else. Rank them, and say for each what to take and what to drop, with the line of the draft you mean." },
  synthesis: { does: "Build one result from the drafts and the judges. Say what you took from each draft and what you dropped, and why. Where the judges disagree, decide and say how to overrule you." , fills: ["decisions"] },
  revise: { does: "Revise the result against the faults the stage's verdicts name and the referee's table of the last round. Change only what a fault or a row asks for, and say what changed and why.", fills: ["decisions"] },
  follow: {
    does: "This round follows a stage the owner sent back, and draws no drafts: the standing result is your base. Revise it for what follows from the change before it (the section above says what changed) and for what a late note asks of this stage, and keep everything else. For each part, say whether you kept it or changed it, and why. The critics and the referee read your revision.",
    fills: ["decisions"],
  },
  mend: {
    does: `This round follows a change in a stage before this one, and builds nothing again from nothing: this stage's last result and what its lane holds are your base. Mend them for what follows from the change (the section above says what changed) and for what a late note asks of this stage, and keep everything else. For each part, say whether you kept it or changed it, and why. ${SHRINKS}`,
    fills: ["tests", "decisions", "shrinks"],
  },
  critic: {
    does: "There are no drafts this round: the synthesis seat revised the standing result for what changed before this stage. Read that revision through your lens alone, wherever the stage's words above speak of drafts. Each place where the change was not carried through, where it broke something that stood, or where something was changed that neither the change nor a late note asked for, is a finding, with the line you mean.",
    finds: true,
  },
  referee: {
    does: "Hold the result against every owner row this brief names, one by one, in a table: answered (where), partly (what is missing), contradicted (how), or deliberately read another way (which way, and whether that reading is defensible). A contradicted row is a finding. The fourth verdict is the one the owner most needs: list those readings so they can be overruled before they are built.",
    finds: true,
  },

  architect: {
    does: "Your job is the shape, not the logic. Write the types and function signatures that are the contract between the units, and split the work into units whose paths never overlap. Get the data shapes right first. Return the units in `units`, each with its paths.",
    fills: ["units"],
  },
  "gap-briefs": { does: "The stage's gate found gaps. Plan one brief a gap as a unit, and return them in `units`, each with its paths.", fills: ["units"] },
  unit: { does: "Build your unit to the architect's contract. Your unit is named on your prompt's second line, after `as`; its paths are in the architect's report. Write only those paths." },
  integrator: {
    does: "Join the units' work into one change. You are the one agent who runs the whole-game loop. Commit a checkpoint at each unit's result, naming the paths you add; a unit's result that shrinks a tracked source file by more than half is committed with `--shrinks <path>=<why>`, and a checkpoint that says a file shrank with no stated reason is answered at once with the line it prints. A unit whose work breaks the loop is a finding, with the failing output.",
    finds: true,
    commits: true,
  },
  verifier: {
    does: `Check the change independently. ${LOOK} Make deliberate breaks of the code that its tests must catch, and report every break that still passes as a finding. Fix nothing.`,
    finds: true,
  },
  fixer: { does: FIX, fills: ["tests", "shrinks"] },
  "gate-fixer": {
    does: `The referee found faults against the gate's own words: its \`found\` items marked \`of: "gate"\` (and any it gave no \`of\`), in its report. Mend each at its cause in the result and the files it names, here in the lane, with a test that fails without the mend wherever one can hold it (a story check, a test of the bible, the screens or the plan). Take nothing else: a finding of tuning is a later stage's and a reading for the owner is his. ${SHRINKS} Say in your report, for each finding, what you changed and where, and the test.`,
    fills: ["tests", "shrinks"],
  },
  confirm: {
    does: "You are the second reader. Read each of the referee's findings of the gate's own words (its `found` items marked `of: \"gate\"`, and any it gave no `of`) and the fixer's report, then the result as it now stands. Say of each, in a table: mended (where, and the test that holds it) or not (what remains). Return each one not mended in `open`, its words and its worst as the referee gave them, with no ask and no band: the runner opens a look round for it. Fix nothing, and add no finding of your own.",
  },

  contract: {
    does: "Write the typed contract the authors write against: the stubs and types, and the split into parts that share no file. Return the parts in `units`, each with its paths. Write no content yourself.",
    fills: ["units"],
  },
  author: { does: "Write your part against the typed contract. Your part is named on your prompt's second line, after `as`, or in this brief; write only its paths." },

  looker: {
    does: `An independent look, without trusting the builders. ${LOOK} Find where it does not do what the rules and the owner's rows say, through your lens. Each defect is a finding, with where it shows and how to see it again.`,
    finds: true,
  },
  reviewer: {
    does: "Review your area of the change. Hand in each finding as a failing test that names it; a finding you cannot make fail is listed as a claim, not a finding.",
    finds: true,
    fills: ["tests"],
  },
  investigator: {
    does: "An independent root-cause investigation of the change's riskiest claim, not a checklist pass. Derive the cause yourself from the code and a probe; hand in each finding as a failing test.",
    finds: true,
    fills: ["tests"],
  },

  diagnosis: {
    does: "Diagnose why the bands are where they are, blind: you do not see the other diagnosis. Every comparison pairs runs by seed, gives its interval, names the player (the reference first, always), and is labelled measured, inferred or guess. If a simulated player does something no competent player would, that is a player defect: say so, and do not tune the game around it.",
    fills: ["claims", "probes_that_failed"],
  },
  refuter: {
    does: "Try to refute each claim of both diagnoses with a cheap probe of your own. A claim you cannot refute stands; one you refute is listed with the probe that refuted it. An earlier diagnosis's worst error was a bot's stall read as an enemy's damage.",
    fills: ["claims", "probes_that_failed"],
  },
  builder: {
    does: `Try each change the surviving claims call for as an override first, on paired dev seeds, and write it into the content only when the probe supports it. A cheap probe that disproves an idea is a result: record it. Record each change in \`run/changes.tsv\` with its cause table. Cards, statuses and scaling come before fights, and fights before the economy. ${SHRINKS}`,
    fills: ["claims", "probes_that_failed", "decisions", "tests", "shrinks"],
  },
  "mid-check": {
    does: "Measure the headline claims again yourself, on confirm seeds the builder did not use. Each claim that does not reproduce is a finding.",
    finds: true,
    fills: ["claims"],
  },

  player: {
    does: "Play the game from your seat, as the lens below says, with the model-player runner in `yard/packages/players` where it fits, and report what you met: defects (each a finding), what felt strong, what felt flat. Count your model runs in `model_runs`.",
    finds: true,
    fills: ["model_runs", "claims"],
  },
  triage: {
    does: "Read every player's report. Each real defect becomes a finding with a failing test the fixer takes. Duplicates are merged and named once. If the players found the game solved, or that nothing goes off, ask in `step_back` for one round back to the pool.",
    finds: true,
    fills: ["step_back", "tests"],
  },

  pilot: {
    does: "Run the manifest lint, then make pilot pictures of every kind before the whole catalog, with the existing art tools in `yard/tools/art` (a built style renders them from its models with `pnpm art:build`), then run `pnpm yard art check` on them. If the check fails, stop: each failing part is a finding, and no batch is made.",
    finds: true,
  },
  "amend-packet": {
    does: "The art redo rounds ran out. Amend the style packet so the pictures that kept failing come out right, then make the pilot again and run `pnpm yard art check` on it. Each part that still fails is a finding.",
    finds: true,
  },
  batch: {
    does: "Make the batch with the existing art tools in `yard/tools/art`, never a pipeline of your own, at most the image jobs the slot file allows at once; a built style renders it with `pnpm art:build` and runs no image job. Put the number of pictures made in `redo.batch`.",
    fills: ["redo"],
  },
  redo: {
    does: "Make again only the pictures the last round's lookers rejected, each with the sentence they gave added to its prompt (a built picture: their change made to its model), so the prompt or model of record is the one that worked. Put the number of pictures made in `redo.batch`.",
    fills: ["redo"],
  },
  "art-looker": {
    does: `Look at every new picture through your lens. ${LOOK} For each picture you reject, give its key in \`redo.keys\` and, in your report, the sentence to add to or change in its prompt (a built picture: the change to its model) so the next attempt comes out right.`,
    fills: ["redo"],
  },
  finals: {
    does: "Publish the accepted pictures as finals by version. A card or relic still without a picture after the redo rounds is drawn in code and named in `redo.drawn`; an enemy or person without one is named in `redo.missing`.",
    fills: ["redo"],
  },
};

export const dutyOf = (duty: string): Duty => {
  const d = DUTIES[duty];
  if (d === undefined) throw new Error(`no duty '${duty}' in harness/brief/roles.ts`);
  return d;
};
