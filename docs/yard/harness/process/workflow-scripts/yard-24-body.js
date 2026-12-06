
// ---- yard-24: the harness that builds the next roguelike autonomously: understand, three designs, three critics, and a first strategy-discovery player
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const H = `${MAIN}/docs/yard/harness`
const META = `${W}/yard-meta`
const MSGS = '/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/owner-messages.md'
const MEMORY = '/Users/discordwell/.claude/projects/-Users-discordwell-Projects-HYPERDRAFT/memory'
const JOURNALS = '/Users/discordwell/.claude/projects/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/subagents/workflows'

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its first game, Four Dollars (film noir, Harrow 1931, three acts), was built over five days (2026-12-02 to 12-06) by one coordinating session running about forty multi-agent workflows, with the owner correcting it along the way. The owner now asks (2026-12-06, ${MAIN}/docs/yard/BRIEF.md 5.11, binding; read 5.10 to 5.12 in full):
> ultimately what I want you to do is take all of this instruction that I've given (not just the recent stuff but the initial instruction, and especially the corrections that I've had to make over time) and use that to design and build the overall (I'm just going to call it) harness tools for making another roguelike. Because after we fine-tune this I'm going to ask you to build another one with a different theme. now your goal here should be to make a game that is complete while also being fully autonomous. What I mean by that is: definitely allow it so that, by default, if I want to say, "I think: create the theme, stop, create act one, stop, finish the game," is good. I think that these are good default checkpoints. I want to see sort of how good a game you can make by going into completely autonomous mode.
> Mostly this is going to involve self-evals. The problem is that self-evals have to get to make a good game. You have to get good at playing the game. One of the difficulties: I initially didn't want to say, "Oh you should change the power level of upgrading," or "The card that gives you a strength when you toss it is actually incredibly powerful (because tossing it can be done without spending it and you simply have to draw)."
> The deck that I did well with was draw-heavy, plus strength gain, plus multi-hit, and then plus big blocks. The problem is figuring out that level of optimal strategy is fun.
And: "I set you to Fable specifically to have the higher-power model for the sort of self-redesign. Fully autonomous building."
So the product is the harness: tools, checks and stage scripts with which a coordinating Claude Code session, given a theme in a sentence, builds a complete, good roguelike deckbuilder (rules, cards, relics, enemies, acts, story, art, audio, a browser client, a wiki) with no help, stopping by default after the theme, after Act 1 and at the finished game, or not at all. Every instruction and correction the owner gave on the first game becomes a default, a check or a gate, so the owner never has to say it twice.

Where things are:
- ${MAIN}: the main worktree (branch hyperdraft-yard-design-64a80661, pushed to GitHub main, a public repository). docs/yard/BRIEF.md (the owner's words, dated, with the maintainer's readings: sections 1 to 5.12), docs/yard/noir/bible (the first game's design), docs/yard/research (sixteen research briefs), docs/yard/harness (your output folder; process/workflow-scripts holds every workflow script that built the first game), claudepad.md and oldpad.md at the root (the coordinating session's own log), yard/ (the pnpm workspace as merged so far: packages core, mechanics, content-noir, protocol, sim, players, wiki, client; loops/; tools/; notes/).
- Newer work on other worktrees under ${W}, each a branch of the same name: yard-core2 (gameplay and Act 1 tuning; a run is working there now), yard-hub (the newest client and the three acts; a run is working there now), yard-acts, yard-wiki, yard-screen, yard-bots, yard-fixes. Read them freely; write nothing in them and run nothing heavy in them.
- ${MSGS}: every message the owner typed in the coordinating session, dated (outside the repository; some entries are pasted skill text, skip those). ${MEMORY}: the session's saved lessons (feedback_*.md, project_hyperdraft_yard.md). ${JOURNALS}: one folder per workflow run, each with a journal.jsonl of its stages and results.
- The standing rules any design must keep: the workflow prefix and step() of the revive-workflow-agents skill (agents die in network outages and are revived from transcripts); at most about 8 web-fetching agents at once; image generation only through yard/tools/art/codex_image.py on the owner's ChatGPT plan, three at a time; no GitHub-hosted CI; two test loops (gameplay headless, graphics from frames) with the whole-game browser test once at the very end; every real bug gets a regression test.

Rules for your own work: you write only the file or folder your task names, and you do not commit, push, stash, reset or clean anything (the coordinating session commits). The repository is public: quote the owner's words about the game and the method; never copy hostnames, addresses, keys, account names or anything about other projects from the messages or the log. Another two runs are measuring on this machine: start no more than 4 heavy processes at a time. Write plainly: short sentences, the result and not the story of finding it, tables where a table is clearer.`

const R = (extra) => S({ file: STR, summary: STR, ...extra })

const harness = async () => {
  phase('Understand')
  const [ledger, tools, process, players] = await parallel([
    () => step('understand:ledger', `${HEAD}

Your task: the owner's ledger. Write ${H}/owner-ledger.md.

Read every one of the owner's messages (${MSGS}), the whole of BRIEF.md, the saved lessons (${MEMORY}) and the session log (claudepad.md, oldpad.md). Produce:
1. The ledger: one row for every instruction, preference, answer and correction the owner gave, in date order. For each: the date; their words (the shortest quote that carries it); what the session had done or would have done by default (for a correction: the thing that was wrong, concretely, with the file or number where the log shows it); the rule it becomes; and how a harness makes that rule hold without the owner saying it again, as exactly one of: a default (the harness does this unless told otherwise), a generator constraint (what designers and builders are briefed with), a lint (a static check on content, text or code), an eval (a measured check with a threshold, say what is measured and on whom), a gate (a stage cannot finish until it passes), a stop (the owner is shown something), or cannot be encoded (say why, and what proxy comes closest).
2. The corrections alone, ranked by what they cost (rework, days, the owner's patience): what the harness believed, why it believed it, and what earlier signal would have told it. Pay special attention to the things the owner had to discover by playing because no self-eval found them: an upgrade's value, the card discarded for Grit, the winning deck (draw, Grit, multi-hits, big Block), conservative caps, Hard never measured, enemies that do not grow, summons equal to their summoner, scry that does not stack, a day off that cannot be looked at first.
3. The principles: the fifteen or so rules that generate most of the ledger (for example: tune on Hard against the strongest play; build bold; the asked step and one beyond; the result, not the process; visual, few words; two loops), each with its rows.
4. What the owner has said about how they want to be involved: the stops, what they want to see at each, what they do not want to be asked, and what "fully autonomous" must therefore decide on its own.`,
      { phase: 'Understand', model: 'fable', schema: R({ rows: STR, top_corrections: ARR, principles: ARR }) }),
    () => step('understand:tools', `${HEAD}

Your task: an audit of the tools as they are. Write ${H}/audit-tools.md.

Across the main worktree and the newer branches (say which branch holds the newest copy of each thing), list what exists: each package and what it owns; the two loops and the gates inside them (pnpm game, game:soak, game:frames, sim:coverage, gfx, gfx:input, full, the trace gate); the content lints; the sim's tools (fits, benches, forced builds, censuses, probes); the players (presets, the run policy, the search bots, the text game, model players through codex); the wiki generator; the art tool and its pipeline (briefs, generation, mattes, finals, the manifest, QA looks); audio; the client (skins, stage, hub, the frames recorder). For each: what it proves or produces, how long it takes, and whether it is generic or tied to the noir game (name the files and the couplings: content ids in tools, story terms in core types such as cases, leads, the window, Drunk; art keys; the client's screens). Then answer: what would a second game with a different theme and possibly different mechanics have to supply, what could it reuse untouched, what must be generalized first and how large each change is; which mechanics live in packages/mechanics as vocabulary and which are hard-wired; what is missing entirely for an autonomous build (a new-game scaffold, a content schema a generator can target, a rules-text generator, a variant or tuning switch, a single command that says whether a game is done). Give file paths and line counts; run the cheap commands (not the heavy sims) to check what you claim.`,
      { phase: 'Understand', model: 'fable', schema: R({ generic: ARR, tied_to_noir: ARR, missing: ARR }) }),
    () => step('understand:process', `${HEAD}

Your task: the process as it actually ran, and the one it should have been. Write ${H}/audit-process.md.

Read the workflow scripts (${H}/process/workflow-scripts, in run order; the briefs inside them are the real record of what each stage was asked), the session log (claudepad.md, oldpad.md), the run journals (${JOURNALS}/*/journal.jsonl: stages, labels, results, failures; count agents and read durations where recorded), the notes files in yard/notes on each branch, and git history. Produce:
1. The timeline: every workflow in order with its purpose, its stages, what it produced, how long it took, how many agents, what failed or was revived, and whether its output survived or was redone later (and why: an owner correction, a wrong premise, a merge, an outage).
2. The rework map: which work was done more than once (the Act 1 tuning passes, the art styles, the client screens, the bots), what each redo cost, and the earliest point the cause could have been known.
3. The stage templates worth keeping: the brief shapes that worked (independent look then fix; design by several, build by one; measure before and after on paired seeds; notes files; the owner table of sentences met or not), with the wording that mattered, and the ones that did not work.
4. The pipeline that should have been: the stage graph from a one-sentence theme to a finished game, in order, with what each stage needs from earlier ones, what can run in parallel, where the three default stops fall, where branches should have been one trunk (the first game ended with six unmerged branches), and an honest estimate of wall-clock time and agent count for a second game if nothing were redone.
5. What the coordinating session itself did by hand between workflows (merging, rebuilding the play copy, relaunching after outages, folding the owner's notes into running runs) that a harness should do.`,
      { phase: 'Understand', model: 'fable', schema: R({ timeline: STR, rework: ARR, templates: ARR, pipeline: STR }) }),
    () => step('understand:players', `${HEAD}

Your task: how good the harness is at playing its own game, and how it gets better. Write ${H}/audit-players.md.

The owner: "self-evals have to get to make a good game. You have to get good at playing the game." In two runs on Hard the owner found what no automated player had: that discarding Spit on Your Hands for Grit is "incredibly powerful", what an upgrade is worth, and a winning deck of draw, Grit, multi-hits and big Block; and that the game was conservative. Meanwhile the tuning ran on a simulated expert that takes no elites, was measured on Regular, and was read as if it played optimally.
Read packages/players and packages/sim on yard-core2 and yard-bots (the presets, the leaf evaluator, the run policy and its fits, the search, the forced builds, the bench), the notes on them (yard/notes/bots-*.md, balance-*.md, tune-*.notes.md, act1-diagnosis*.md, fixes-*.md), the research briefs (docs/yard/research/llm-players.md, gap-strategy-notes-lift.md, gap-search-bot-cost.md, auto-balance.md) and BRIEF sections 5.2 and 6. Produce:
1. How each player decides, in a fight and between fights, what it cannot see or value, and its measured strength.
2. The misses: for each thing the owner found, why no player or tool found it (never tried, tried and mis-scored, outside the search's horizon, the policy's labels too noisy, the wrong difficulty), with evidence from the notes or a cheap run on a copy.
3. The ways a harness can find strategy for a game nobody has played: deeper search in fights; search over builds (forced archetypes, evolutionary or bandit deck search, every pair and triple of cards scored for synergy); card and action values by forced in and out; usage modes (played against spent or discarded); self-play policy improvement; model players that read the rules, play the text game, write hypotheses and have them tested by the sim (the research says notes alone lift little and tested helper code lifts much); a ladder of players. For each: what it finds, what it costs on this machine, what it needs from the engine, and how to know it worked.
4. Acceptance tests for "good at the game" that do not need a human: recovering planted strong cards and combos in a synthetic content package; recovering the owner's findings on this game blind; the strongest found line beating the shipped expert by a margin; regret of the in-fight pilot against a much deeper search; agreement between independent discovery methods.
5. What tuning should then be measured on (the strongest line on Hard first), and how the snowball and luck questions in BRIEF 5.11 are measured.`,
      { phase: 'Understand', model: 'fable', schema: R({ misses: ARR, methods: ARR, acceptance: ARR }) }),
  ])
  if (!ledger || !tools || !process || !players) stop('understand', 'an audit did not come back')
  const READS = `The four audits to read first, in full: ${ledger.file} (principles: ${cut(ledger.principles, 1500)}), ${tools.file}, ${process.file}, ${players.file}.`

  const designTrack = async () => {
    phase('Design')
    const LENSES = [
      ['pipeline', 'the pipeline first: the stage graph from a one-sentence theme to a finished game, as stage scripts a coordinating session runs; one trunk; state on disk so any stage can be resumed, revived or rerun; the three default stops and the no-stop mode; budgets and loop-until-the-gate-passes with a ceiling; what the owner is shown at each stop and how a note from them is folded into running work and into the ledger'],
      ['evals', 'the self-evals first: the harness is only as good as what it can tell about its own game. The gates of every stage; players that get good at the game before any number is trusted; tuning on Hard against the strongest found line; taste as checks (bold, not conservative; several multiplying systems; a spike per archetype; enemies that grow; few words; visual); the asked step and one beyond as playable tunings; what cannot be measured (fun) and the nearest honest proxies; how each eval is itself tested (planted defects it must catch)'],
      ['generic', 'the code first: what must be true of the workspace for a second game to be content and theme only. A content schema a generator can target; mechanics as vocabulary with rule text generated from it; a scaffold that makes a new game package, its bible, its wiki and its client skin; story terms out of core types; the art and audio pipelines keyed by a manifest; a single command that says what is done and what is not; the smallest set of changes that gets there, and what to leave tied to noir'],
    ]
    const designs = (await parallel(LENSES.map(([key, lens]) => () => step(`design:${key}`, `${HEAD}

Your task: a complete design for the harness, written alone. Write ${H}/design-${key}.md. Two other designers are writing from other starting points at the same time; do not read their files.

${READS}

Start from ${lens}. Your design must still be whole. It covers:
1. What the owner types to start a game, the default stops (theme; Act 1; the finished game) and the fully autonomous mode; what they are shown at each stop; what the harness decides alone and how it records why.
2. The stages in order, each with its inputs, its outputs on disk, who does it (one agent, several designers and one builder, an independent look), its gate, and what happens when the gate fails.
3. The players and the self-evals: how the harness gets good at a game nobody has played, which numbers wait on that, and the Hard-first tuning loop.
4. Taste: how the ledger's principles are held without the owner (briefs, lints, evals), including building bold and shipping the asked step and one beyond.
5. Content generation: rules, cards, relics, enemies, encounters, acts, story; how sameness and conservatism are caught; how every text stays true to its mechanics; the wiki.
6. Art, audio and the client: what is generated per game, what is reused, the budget, the look checks.
7. What is code in the workspace, what is a stage script, what is a skill or a document; names and file paths; what the first game already has.
8. The backtest: for each of the ledger's top corrections, the stage and check in your design that would have caught it before the owner did, or an honest "not caught".
9. Risks: where a run with no stops goes wrong without noticing, and the tripwires.
10. The build order: units small enough to verify one at a time, the check that proves each, what must exist before the second game starts and what can be learned during it.
Decide; do not list options. Where you depart from how the first game was built, say why.`,
      { phase: 'Design', model: 'fable', schema: R({ stages: ARR, gates: ARR, build_order: ARR, departures: ARR }) })))).filter(Boolean)
    if (designs.length < 2) stop('design', `only ${designs.length} of 3 designs came back`)

    phase('Critique')
    const CRITICS = [
      ['backtest', 'the backtest: take every row of the ledger that was a correction, and for each design decide whether its stages and checks, as written, would really have produced the right thing before the owner had to say it. Be hard on hand-waving: a gate named but with nothing measurable behind it does not count. Then the opposite: which of the owner\'s future corrections (the kind they tend to make) each design is still blind to'],
      ['feasible', 'feasibility and cost: for each design, what does not exist yet and how large it is; which stages depend on tools that were unreliable in the first game (bot fits moved by noise, agents dying in outages, image quotas, a machine that slows under load); the wall-clock and agent count of one game; what the coordinating session must still do by hand; what should be cut'],
      ['autonomy', 'the run with no stops: for each design, how it fails silently. Self-evals that the harness learns to satisfy without the game getting better; players that play badly and so approve a bad balance; taste checks that reward loud numbers over good design; drift across stages; cost with no ceiling; a wrong early choice (a theme, a core mechanic) that every later stage builds on. Say what tripwire each needs and whether the design has it'],
    ]
    const critiques = (await parallel(CRITICS.map(([key, lens]) => () => step(`critique:${key}`, `${HEAD}

Your task: an independent critique of three harness designs. Write ${H}/critique-${key}.md. You change nothing else.

${READS} The designs: ${designs.map((d) => d.file).join(', ')}.

Your lens: ${lens}. For each design: findings worst first, each with the place in the design and what would fix it. Then across the three: which design is the best base and why; what to graft from the others, piece by piece; what all three miss. Default to doubt: where a design asserts a tool exists or a check works, open the code or the notes and see.`,
      { phase: 'Critique', model: 'fable', schema: R({ best_base: STR, graft: ARR, all_miss: ARR }) })))).filter(Boolean)
    return { designs, critiques }
  }

  const discoverTrack = async () => {
    phase('Discover')
    const built = await step('discover:build', `${HEAD}

Your task: the first strategy-discovery player, built and proven. Work only in the worktree ${META} (branch yard-meta, cut from yard-core2 today; run \`pnpm install\` in its yard/ first). Here you do commit, as you go, and push the branch (\`git push -u origin yard-meta\`); never stash, reset --hard, clean or rebase. Notes file: ${META}/yard/notes/discover.notes.md (append as you go; continue from it if it exists).

${READS} Start from ${players.file}: the methods ${cut(players.methods, 1500)}; the acceptance tests ${cut(players.acceptance, 1200)}.

Build a tool, generic to any content package on this engine, that plays a game nobody has explained to it and reports what a strong player would learn: (a) the strongest builds reachable in an act and what they are made of (which cards together, in what counts, with which relics), found by search over builds with the strongest in-fight pilot you can afford; (b) the value of every card and relic by forced in and out, and how each is best used (played, spent, discarded, held), so a card whose best use is not its printed play is found; (c) the value of each thing a player can do between fights (an upgrade, a heal, a shop visit, a harder fight for a reward); (d) the outliers: anything worth far more than its peers, any action that is always right, any card nobody should take; (e) the gap report: what the shipped expert preset does differently from the strongest line found, decision by decision, so the bots can be fixed or refit; (f) how it knows: every claim with its paired-seed numbers and interval.
It must not know this game. No card, relic, enemy or status id or name appears in the tool's code, and a test enforces it. Prove it on a small synthetic content package you write for the purpose (about a dozen cards, with a planted two-card combo, a planted card whose discard is stronger than its play, and a planted overpowered upgrade): the tool finds all three plants and flags no decoy.
Then run it on this game's Act 1 as it stands in this worktree, on Hard, and report what it found, blind as a tool even though you have read the owner's findings: does it surface the card discarded for Grit, the value of an upgrade, and the build of draw, Grit, multi-hits and big Block, and where does the expert preset differ. Where it does not, find out why (the in-fight pilot's search, the horizon, the labels) and fix that, measuring the pilot's regret against a much deeper search on sampled states. Report honestly what it still misses and what it costs to run. Keep to 4 heavy processes.`,
      { phase: 'Discover', model: 'fable', schema: S({ design: STR, built: ARR, plants: STR, found_on_noir: STR, misses: ARR, cost: STR, tests: STR, commit: STR }) })

    const verified = await step('discover:verify', `${HEAD}

Your task: an independent check of the strategy-discovery tool. In ${META} (branch yard-meta) you may add tests and fix a defect with a test, committing and pushing; report in ${META}/yard/notes/discover-verify.md.

Its builder says: design ${cut(built.design, 1200)}; built ${cut(built.built, 1500)}; plants ${cut(built.plants, 600)}; on the noir game ${cut(built.found_on_noir, 1500)}; misses ${cut(built.misses, 800)}; cost ${cut(built.cost, 300)}.

1. Is it blind? Read the tool's code for anything that knows the noir game (ids, names, numbers tuned to it, a special case for discarding). Write a second synthetic content package of your own, with plants the builder never saw (a different combo shape, a card that is strong only at three copies, a trap card that looks strong and is not, an economy action that is secretly dominant), run the tool, and score it.
2. Is it right? Take its top three claims on the noir game and test each a different way (your own play with the text game on Hard, a hand-built forced deck, a deeper search): does the build it calls strongest really beat the expert preset, and by how much.
3. Does it find what the owner found (BRIEF 5.10 and 5.11), and what did it find that the owner did not say?
4. What would make a tuning run trust it: run time, variance between two runs with different seeds, and the smallest budget at which its top claims are stable.
Return a verdict: ready to gate tuning, ready with limits, or not ready, with what is missing.`,
      { phase: 'Discover', model: 'fable', schema: S({ verdict: STR, blind: STR, plants: STR, right: STR, owner_findings: STR, new_findings: ARR, defects: ARR, commit: STR }) })
    return { built, verified }
  }

  const [design, discover] = await parallel([() => unit(designTrack), () => unit(discoverTrack)])
  return { ledger, tools, process, players, design, discover }
}

const result = await unit(harness)
return finish({ result })
