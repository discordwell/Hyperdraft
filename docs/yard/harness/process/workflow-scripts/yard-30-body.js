
// ---- yard-30: the harness design decided: one design from three and their critiques, checked, with its build order
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const H = `${MAIN}/docs/yard/harness`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its first game (Four Dollars, film noir) was built over five days by one coordinating Claude Code session running about fifty multi-agent workflows, corrected by the owner along the way. The owner asked (2026-12-06, ${MAIN}/docs/yard/BRIEF.md 5.11, binding; read 5.10 to 5.15 in full) for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good roguelike deckbuilder with no help, stopping by default after the theme, after Act 1 and at the finished game, or not at all; every instruction and correction the owner gave becomes a default, a check or a gate. "Mostly this is going to involve self-evals. The problem is that self-evals have to get to make a good game. You have to get good at playing the game." The owner set the stronger model for this work: "for the sort of self-redesign. Fully autonomous building."

What exists, all in ${H} (read them; they are long, so read each in full once and take notes as you go):
- owner-ledger.md (162 rows: every instruction and correction, the rule each becomes, how a harness holds it; 16 principles; open points), audit-tools.md, audit-process.md, audit-players.md.
- Three whole designs written independently: design-pipeline.md, design-evals.md, design-generic.md.
- Three critiques of them: critique-backtest.md (best base: evals, for its check layer), critique-feasible.md and critique-autonomy.md (best base: pipeline, for its runner). Each lists what to graft and what all three miss.
What has happened since those were written, which the design must take in:
- A strategy-discovery tool was built and independently checked on the branch yard-meta (${W}/yard-meta/yard: packages/discover, packages/content-plant, packages/content-probe; notes/discover.notes.md, notes/discover-verify.md, notes/discover-noir-act1-hard.report.md). Verdict: ready with limits. It found the card discarded for Grit and the worth of an upgrade blind, found all planted combos, and did not find the owner's winning build; the checker lists nine things missing, in order.
- A run log was built on yard-hub (${W}/yard-hub/yard: packages/protocol runlog, tools/play-server, pnpm sim:runlog; notes/runlog.notes.md): every run, human or bot, is its start plus its action keys, replayed for options and state, with a reader that compares a run with a bot decision by decision. The owner's own runs are now recorded when they play.
- The story was rewritten with rules a harness can check before anything is built: ${MAIN}/docs/yard/noir/story-v2/for-the-harness.md (twelve rules with checks), beside STORY.md and BUILD.md.
- A feasibility study on training a model to play: ${MAIN}/docs/yard/research/rl-player-feasibility.md. Its recommendation: an untrained model with the engine's tools as the default model player; the strength work goes into the search player's valuation; reinforcement learning only after a cheap pilot.
- The owner's later notes: BRIEF 5.13 (summons: the maintainer over-read an example into a test-enforced rule and was corrected the same day: "it doesn't have to be a test-enforced rule"; resizing; recording players), 5.14 (story, pacing, a ritual built from the run, every enemy its own picture, optional steps always pay, rarity conventions "part of all the games", "The rules are guidelines, they're not 100%"), 5.15. And a working habit that proved itself that day: stages read a late-notes file the maintainer appends to, so an owner's note reaches a running job without restarting it; before it existed, six runs were stopped and relaunched to fold notes in.
- The first game's branches are still apart (yard-core2 gameplay, yard-hub client and three acts, yard-meta, yard-acts); they will be merged into one trunk before any harness code is built, so design against one trunk.

Rules for your own work: you write only the file your task names, in ${H}; you do not commit, push, stash, reset or clean anything, and you run nothing heavy (another run is measuring on this machine). The repository is public: quote the owner's words about the game and the method, never hostnames, addresses, keys or account names. Write plainly: short sentences, the result and not the story of finding it, tables where a table is clearer. Decide; do not list options.`

const R = (extra) => S({ file: STR, summary: STR, ...extra })

const decide = async () => {
  phase('Decide')
  const design = await step('harness:decide', `${HEAD}

Your task: the one design the harness will be built from. Write ${H}/DESIGN.md.

Judge first, in a short opening section: the base, and what is grafted from the other two, piece by piece, following the critiques where they agree and ruling where they disagree (two say the pipeline design is the base for its runner; one says the evals design for its check layer: say how the runner of one carries the check layer of the other). Resolve the contradictions the critiques found inside each design. Answer every item under "what all three miss".

Then the design, complete enough that builders can work from it without asking:
1. What the owner types, the default stops (theme; Act 1; the finished game) and the mode with no stops; what is shown at each stop; how a note from the owner reaches running work (the late-notes file, the note bound to a check and swept over the whole game) and when an example is read as an example and when as a rule (the summons over-read is the test case: a note becomes a check only when the owner's words ask for a rule, and "guidelines, not 100%" is honoured by making such checks advisory unless the ledger says gate).
2. The runner: one command that advances a game, its state on disk, the stage graph from a one-sentence theme to a finished game, one trunk (no long-lived branches: say how parallel stages share one tree or short worktrees that merge back within the stage), budgets and ceilings, what halts a run, what happens when a gate fails.
3. The check layer: the check record and its verdict states, levels of trust, plants for every check, the backtest against the ledger as a command, advisory against gating checks.
4. The players, in the order they are trusted: the search pilot and its valuation, the deck lab and the discovery tool with the checker's nine missing things scheduled, the reference line on Hard, the challenger, model players with the engine's tools, recorded human runs as the benchmark that outranks every bot (the run log), and where reinforcement learning would enter if the pilot passes. Which numbers wait on which.
5. Tuning: Hard first against the strongest line; Regular derived; the days off unequal; luck quartiles; bold by default (spikes, multiplying systems, enemies that grow by act, no cap for safety); tunings as named override sets with the asked step and one beyond both built.
6. Content and story: the story outline and cast before any content, the twelve story rules as checks, the rarity conventions, optional objectives that pay, every enemy its own picture, text generated from mechanics, the wiki.
7. Art, audio and the client: what is generated per game and what is reused; the two loops and the one integration test; resizing, recording and the looks that found the first game's screen faults, as standing checks.
8. What is code in the workspace, what is a stage script, what is a document; names and paths; what the first game already has and what must be generalized (take the audit's couplings).
9. The backtest table: every correction in the ledger (and the later ones in BRIEF 5.13 to 5.15), with the stage and check that would have caught it, or an honest "not caught".
10. The run with no stops: where it fails silently, and each tripwire.
11. The build order: units small enough to verify one at a time, each with its check, what must exist before the second game starts, and what the first job is. The proof that the harness works is the first game itself: before any second game, the harness is run over Four Dollars from its current state and must find the faults the owner found.`,
    { phase: 'Decide', model: 'fable', schema: R({ base: STR, grafts: ARR, stages: ARR, build_order: ARR, not_caught: ARR }) })

  phase('Check')
  const CRITICS = [
    ['ledger', 'the owner\'s ledger, row by row, and the later notes (BRIEF 5.13 to 5.15): for each correction, would this design, as written, have produced the right thing before the owner had to say it; is each "caught" backed by something measurable; which principle is only stated and never checked; and where does the design do the thing the owner corrected (conservative caps, an example read as a rule, a target invented and then tuned to, the best option weakened for variety)'],
    ['build', 'the build order and the run with no stops: is each unit small enough to verify, in an order that works, against the code as it stands on the branches (open the code where the design says a thing exists); what the first week of building looks like; which tripwires are missing; what is over-built and should be cut so that a second game can start sooner; and whether "run the harness over Four Dollars first" is specified well enough to pass or fail'],
  ]
  const critiques = (await parallel(CRITICS.map(([key, lens]) => () => step(`harness:check:${key}`, `${HEAD}

Your task: an independent check of the decided design ${design.file}. Write ${H}/DESIGN-check-${key}.md. You change nothing else.

Your lens: ${lens}. Findings worst first, each with the place in the design and what would fix it. Default to doubt.`,
    { phase: 'Check', model: 'fable', schema: R({ findings: ARR }) })))).filter(Boolean)

  const final = await step('harness:final', `${HEAD}

Your task: revise the design on its checks, then write the build plan. The design: ${design.file}. The checks: ${critiques.map((c) => c.file).join(', ')}.

1. Revise ${H}/DESIGN.md in place: answer every finding (fixed, or declined with the reason, in a list at the end).
2. Write ${H}/BUILD.md: the units in order, each with its files on the trunk, what it reuses from the first game's code, its check, its size (small, medium, large), and what it needs first; grouped into waves that can be built in parallel without touching the same files; the first wave fully specified (enough to hand to builders today, once the trunk exists); and the acceptance run over Four Dollars with its pass and fail lines.
3. Write ${H}/README.md: one page for the owner in plain words: what the harness will do when they type a theme, what they will be shown at each stop, what it decides alone, what it cannot judge and how it says so, and what gets built first.`,
    { phase: 'Check', model: 'fable', schema: R({ answered: ARR, waves: ARR, first_wave: ARR, acceptance: STR, readme: STR }) })

  return { design, critiques, final }
}

const result = await unit(decide)
return finish({ result })
