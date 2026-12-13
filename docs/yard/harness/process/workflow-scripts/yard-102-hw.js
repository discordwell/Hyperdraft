export const meta = {
  name: 'yard-harness-hw',
  description: "YARD harness unit HW: the counts reading that stops the third game's probes stage; a band that waits on the harness opens no round; a several-shape stage ends by its referee's findings; a measure says where it is, names a stuck chunk and runs as a job; the contract probe where a beaten thing stays; a harness test's failure spends no game's round; recorded screen anchors and the measure's hash; the research tools; and four games' open asks to the harness, sorted first, built by three builders with disjoint files and refuted by an independent checker who merges",
  phases: [
    { title: 'Sort', detail: 'every open ask given to a builder or set aside, with the reason' },
    { title: 'Build', detail: 'three builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges all three, then each claim by its own break' },
  ],
}
// ---- Standard workflow prefix: outage-safe and revivable (2026-11-21) ----
// Paste after `export const meta = {...}`. Call step() wherever the script would call agent().
// Keep the DONE line exactly as it is: `wf_revive.py rerun` replaces that one line.
const DONE = (args && args.done) || {} // wf-revive:done
const STOPPED = []          // { label, why } for every unit that stopped; return it with the results
const PROBE_WAIT_MIN = [2, 5, 10, 20, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] // about 5.5 h, plus each probe's own retries
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let gate = null             // while set, the API is thought to be down; resolves true when a probe answers
let apiGone = false         // set when the last probe failed: no new stage starts in this run
let probes = 0             // probe labels end in :tryN so wf_revive.py treats them as one stage, "probe"

function waitForApi(why) {
  if (gate) return gate
  log(`[outage] ${why}. New stages wait until a probe answers.`)
  gate = (async () => {
    for (const minutes of PROBE_WAIT_MIN) {
      const ok = await agent('Reply with the single word: ok', { label: `probe:try${++probes}`, model: 'haiku', effort: 'low' }).catch(() => null)
      if (ok !== null) return true
      await sleep(minutes * 60000)
    }
    return false
  })().then((up) => {
    gate = null
    apiGone = !up
    log(up ? `[outage] the API answers again (probe ${probes}).` : '[outage] still down after the last probe: remaining stages stop.')
    return up
  })
  return gate
}

function stop(label, why) {
  STOPPED.push({ label, why })
  log(`[stopped] ${label}: ${why}. Its unit goes no further; revive it with revive-workflow-agents.`)
  const e = new Error(`unit stopped at ${label}: ${why}`)
  e.unitStopped = true
  throw e
}

// One stage of one unit. Labels must be stable and unique: `build:<unit>`, `verify:<unit>:r2`.
// Returns the agent's result. Never returns null: a stage without a result throws, so no later stage runs.
// In pipeline() that drops the item and skips its remaining stages; in parallel() the thunk resolves to null;
// in plain sequential code wrap each unit in unit().
async function step(label, prompt, opts = {}) {
  const had = DONE[label]
  if (had !== undefined && !(had && had.$wait)) return had
  while (gate) await gate
  if (apiGone) stop(label, 'not started: the API did not come back')
  const call = had === undefined
    ? agent(prompt, { ...opts, label })
    : agent(`An agent outside this run is finishing the stage "${label}". Wait for the file ${had.$wait}: run \`until [ -s ${had.$wait} ]; do sleep 20; done; cat ${had.$wait}\` as one Bash call with a ten-minute limit, and again each time it times out. The file holds one JSON object, which is this stage's result. Return that same object as your result: the same keys with the same values. Do nothing else.`,
      { schema: opts.schema, phase: opts.phase, label: `${label}:wait` })
  let value = null
  let why = 'no result (an API error, an outage, or a skip)'
  try { value = await call } catch (e) {
    why = String((e && e.message) || e)
    if (!/^agent (stalled|lost its reply|abandoned)/.test(why)) throw e   // a script or spawn error: fail loudly
  }
  if (value === null || value === undefined) {
    waitForApi(`${label} returned no result`)
    stop(label, why)
  }
  return value
}

// For sequential code: `const a = await unit(async () => { ...one unit's step() calls... })`.
// A stop becomes null, so the other units go on.
async function unit(run) {
  try { return await run() } catch (e) { if (e && e.unitStopped) return null; throw e }
}
// End the script with `return finish({ ...results })`. If a probe is out, the run ends when the API answers,
// so the run's completion notice tells the main session that it can revive the stopped units now.
async function finish(result) {
  if (gate) await gate
  return { ...result, stopped: STOPPED }
}
// ---- end of prefix
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const MAIN = `${W}/big-fluffy-claude-going-64a80661`
const RUNS = `${TRUNK}/yard/runs`
const WT = (x) => `${W}/yard-hw-${x}`
const PLAN = `${WT('a')}/yard/notes/harness-HW-plan.md`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const FILES = {
  a: "yard/harness/run, yard/harness/cmd, yard/harness/stop, yard/harness/brief, yard/harness/shapes, yard/harness/intake, yard/harness/readers, yard/harness/graph.ts, yard/harness/jobs, yard/harness/ledger (the rows your work holds), yard/tools/play-server, yard/tools/audio (the build and report tools, not what the shell plays), yard/loops, yard/packages/lock, the stage texts yard/harness/stages/T2.*.md, T7.md, T8.md, G2.md, G5.md and J1.md, and their tests; notes yard/notes/harness-HW-a.notes.md; report yard/notes/harness-HW-a.md",
  b: "yard/packages/core but its text folder (core/src/text is builder C's), yard/packages/sim, yard/packages/players, yard/packages/mechanics, yard/packages/discover, yard/harness/checks/content, yard/harness/checks/balance, yard/harness/checks/bold, yard/harness/checks/fights, yard/harness/checks/players, yard/harness/checks/mechanic, yard/harness/checks/engine, yard/harness/checks/jobs, yard/harness/targets.ts, the stage texts yard/harness/stages/T3.*.md, T4.md, T5.md, A1.md, A2.md, A3.*.md, A4.md and A6.md, and the ledger rows your checks hold; notes yard/notes/harness-HW-b.notes.md; report yard/notes/harness-HW-b.md",
  c: "yard/packages/core/src/text, yard/packages/protocol, yard/packages/shell, yard/packages/wiki, yard/packages/lint, yard/harness/scaffold, yard/harness/checks/screen, yard/harness/checks/page, yard/harness/checks/words, yard/harness/checks/art, yard/harness/checks/audio, yard/tools/art, yard/tools/research, yard/harness/checks/research, the stage texts yard/harness/stages/T1.*.md, T6.*.md, G1.md, G3.md and G4*.md, and the ledger rows your checks hold; notes yard/notes/harness-HW-c.notes.md; report yard/notes/harness-HW-c.md",
}


const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Five games are in it. The first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client) is tuned and merged. The second (delve, a block world) is at its pool stage, A3, whose gate is measuring now. The third (beast: a host of challenge videos who cages everything) has its new mechanic, the cage, built in text, and is stopped at its probes stage, T5, by gaps in the harness (below). The fourth (last-train: a cow escaping Cow Hell on a stolen train whose carriages hold cards that fire by themselves) has its research, story, style and mechanic, and its engine build, T4, is running. The sixth (only-skating: a skater in a grim dark far future) has its research and story, and its style, T6, is running. The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22).

What this unit is for. Harness unit HV (yard/notes/harness-HV.md and harness-HV-check.md on the trunk: read both whole before anything else, above all "Not held" and the asks it left unanswered) was merged on 2026-12-13. Since then two new games started and three stages ended, and the session met these gaps, each by doing by hand what the harness should have done or by a stage filing an ask:
(1) THE THIRD GAME IS STOPPED AT T5 BY THE COUNTS READING. Its gate's band content.counts-explained fails on two faults that are the reading's own (asks T5-count-money and T5-noise-order in ${RUNS}/beast/asks.jsonl: read both whole): the reading has no move for money, so a count whose job is to pay prize money reads as doing nothing; and the reading's plain player plays a card that reads a this-turn count before the cards that raise it, which no person does. Three more bands (content.dud-census, balance.growth-pays, content.boss-threatens) are untrusted there because a wider search beats the measuring player on 8.7% of its turns (ask T5-search-order). The stage has spent rounds 5 and 6 on this and the runner now offers round 7, a band round the game cannot pass. Read ${RUNS}/beast/results/T5/r6/p0/fix.md whole. Wanted: each ask answered for every game; and the runner never opens a round of a game for a band whose only open faults wait on asks to the harness: it holds the stage, says which asks, and goes on when they are answered.
(2) A MEASURE THAT HANGS IS NOT TOLD FROM ONE THAT WORKS. The second game's A3 gate stood for nine hours on 2026-12-13. Its growth measure (packages/discover/bin/growth.ts) had 199 of 200 chunks done and the last sat for more than five hours inside one decision of the measuring player, in a rollout whose fight could not end; the process used its processor the whole time and printed nothing. The cause is mended (trunk c69ec3dc5: packages/sim/src/lookahead.ts ROLLOUT_FIGHT_TURNS, with its test). What is not mended: nothing told the session. Wanted: (a) every lab tool and job says, while it runs, where it is (chunks done of how many, and the oldest running chunk with its arm, its seeds and how long), in a file the runner reads, and pnpm yard status and STATUS.md show it; (b) a chunk far past its fellows (name the rule: a fence over the finished chunks' times, never a fixed number of minutes) is named as stuck with the command that plays it alone, and past a harder bound the measure stops with that as its fault, not as a pass or a silent wait; (c) the gate's long measures are started as a job the runner waits on (as T5's job is: pnpm yard wait), so pnpm yard advance returns at once, says what it waits for, and other games go on. The session's own tools for finding the stuck chunk are in ${W}/yard-hw-scratch/b/delve-growth (missing.ts lists the chunks a cache does not hold, one.ts plays one seed, trace.ts times a player's decisions): make what is general of them a tool the harness has.
(3) A STAGE OF THE SEVERAL SHAPE CLOSES WITH ITS REFEREE'S FINDINGS UNFIXED AND UNCARRIED. The shape (harness/shapes/several.js) has drafts, judges, a synthesis and a referee, and no fixer. When the stage's registered checks pass, the referee's findings go nowhere: the fourth game's story closed with a character who speaks after he is taken (208 of 1000 sampled runs) and its style with two contradictions of the story; the sixth game's story closed with the hero's board broken and never replaced. The session carried each by hand as late notes (${RUNS}/last-train/late-notes.md LN275 to LN279, ${RUNS}/only-skating/late-notes.md LN281 to LN283). A stage with no registered check (T3) already prints a judge line with the referee's two lists. Wanted: every several stage ends by its referee's lists. A finding of the gate's own words opens a fix part with a fixer seat (in the lane, with a test where one can hold it), and the referee or a second reader confirms it; a finding of tuning is carried, as a ledger row with a holder, to the stage the referee names; the readings the referee lists for the owner are gathered on the next stop's page. Nothing a referee found is dropped without a line saying why.
(4) THE CONTRACT PROBE CANNOT READ A GAME WHERE A BEATEN THING STAYS. Asks T4-cleared-stays, T4-held-falls-masked and T4-probe-held (${RUNS}/beast/asks.jsonl): mechanic.contract's clearedFault fells a room by setting health to 0 and settling, and core removes no one under atZero "stays", so on such a game the probe returns at its first fault and none of its walks runs.
(5) A HARNESS TEST THAT FAILS AT THE MERGED HEAD OPENED A GAME'S ROUND. On 2026-12-13 the third game's T3 ended, pnpm game at the merged head failed harness/intake/test/apply.test.ts (a list of brief lines pinned by hand, which a new every-game row broke), and the runner opened round 6 of the game. Wanted: the stage's end tells a failing test of the harness or of another game from one of this game, holds the stage with the test named, and spends no round; and that test stops pinning a list by hand.
(6) A CHANGE TO THE SCREEN MEASURE LEFT RECORDED ANCHORS STALE AND NOTHING FAILED. f7384e48c added a function to tools/art/check/screen.py, which moved its method hash; references/four-dollars.json's four blocks kept the old one, and the test that measures them again is skipped where the pictures are not checked out (the trunk), so it failed only when a branch that has the pictures merged. The second and third games' docs/yard/<game>/style/references.json still carry the old hash and print STALE in the art check. Wanted: a test that needs no picture compares every recorded method to the measure's current one; a tool that measures a game's recorded blocks again where its pictures exist, writes the new hash only when every other number is the same, and says which moved otherwise (the session's script is ${W}/yard-hw-scratch/c/restamp.ts); and the method hash moves only when what is measured can move, if you can show that safely.
(7) THE RESEARCH TOOLS. Asks from the fourth and sixth games' research (${RUNS}/last-train/asks.jsonl, ${RUNS}/only-skating/asks.jsonl): T1-refs-tool (the reference-measuring script is copied into each game, four copies now: hold one in yard/tools/research), T1-titles-table, T1-sources-address, T1-lint-common-word, T1-parity-empty, T1-tags-bare, T1-lint-owner, T1-data-address. And a rule the fourth game's verifier found the hard way: a name the research itself proposes is checked against existing works by search, not only against the belongs lists (its fixer wrote section 4.5 by hand).
(8) EVERY OPEN ASK TO THE HARNESS, of four games now: pnpm yard ask --game <id> --list for delve, beast, last-train and only-skating from the trunk's yard/ (read only; each ask's whole text is in runs/<game>/asks.jsonl). HV answered 56, set 8 aside and left 47; the new games and the stages since added more.
Already mended on the trunk since HV by the session, each with its test (read the commits, do not redo them): git's busy index is waited for, so two games' advances can share the trunk (97191afda); a rollout's fight is cut at 100 turns (c69ec3dc5); the first game's screen anchors carry the current hash (d138258b5 in that merge).

${RULES(x, files)}`

function RULES(x, files) { return `Where: the git worktree ${WT(x)} (branch yard-hw-${x}, cut from the trunk on 2026-12-13 after HV's merge and the session's own fixes; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push origin yard-hw-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. A new check of yours is bound to the ledger row it holds (pnpm yard ledger: read how units HU and HV bound theirs, and touch no other row). Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes or ${W}/yard-moth-pool or ${W}/hd-bots or ${W}/hd-w3 or ${W}/big-fluffy-claude-going-64a80661 (the live runs and other programs' worktrees: read only), and never edit yard/games/delve, yard/games/beast, yard/games/last-train, yard/games/only-skating, yard/games/four-dollars, yard/runs, yard/packages/client or yard/packages/content-noir: what a live game must change to use your work goes in your report as a note for its next stage, in one sentence. The first game's records (its trace and text digest) must not move from a harness change: they were re-recorded by its tuning wave, merged on 2026-12-13. A chassis word or rule that a game needs different becomes something the game gives in its data, with the first game's value what it does today. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine has 16 cores and is shared with six live runs: at most 2 workers, every measuring run under the worker lock, one browser at a time, ports outside 4832 to 4925 and not 5273 or 8130; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern; close every process you start. Scratch files go under ${W}/yard-hw-scratch/${x}/ (it exists; outside every checkout; keep it small and delete what you no longer need), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item before you change anything (on a fixture game, yard/games/stub, stub-map or stub-frame, the dry run's scratch repository, or a scratch copy of a live game read only) and show it gone after, with a plant or a test that holds it. For anything that is a measure: write your theory of what it will read before you run it, then run it, and say where you were wrong. Name the data shape first for anything new and write down what you set aside. An ask you answer is answered for every game; one that is not the harness's (it asks for a game's own content or tuning) is said so with the stage it belongs to. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.` }


const SORTED = S({ plan: STR, a: ARR, b: ARR, c: ARR, set_aside: ARR, counts: STR })
const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, live_games: ARR, report: STR })

phase('Sort')
const sorted = await unit(() => step('hw:sort', `${HEAD('a', 'in this seat only the plan file yard/notes/harness-HW-plan.md (you change no code)')}

You sort the work before three builders start; you build nothing. The three builders and their files:
- Builder A, the runner: ${FILES.a}.
- Builder B, content and rules: ${FILES.b}.
- Builder C, the shell, the words and the research tools: ${FILES.c}.
Read every open ask to the harness of delve, beast, last-train and only-skating whole (the four lists, then each ask's record in asks.jsonl, and the finding it cites where one line does not make it plain). Read the four games' STATUS.md, the ledger's rows marked pending harness (pnpm yard ledger), and HV's "Not held" and unanswered asks. Then write ${PLAN}: one table row per ask and per pending row, with its id, its game, one plain sentence of what is wanted, the builder whose files hold the mend (A, B or C; where two builders' files are needed, the one who holds the larger part, with the other's part named for the checker), how bad it is for a player or for a stage (4 stops a stage or blanks a page, 3 a player is misled, 2 a defect a player meets, 1 polish), and asks that are one fault said twice joined in one row. The gaps (1) to (7) above are rows too, at 4, each given to the builder its text below names. Set an ask aside only for one of these reasons, written in its row: it names the third game's old mechanic (its pen, bars, pot, days or tallies), which is gone, and the general fault behind it, if there is one, is given to a builder as its own row; it asks for a game's own content or tuning (say the stage it belongs to); it is the owner's to answer (say what is asked of him); it is already mended on the trunk (name the commit and say how you saw it: the test, or the fault no longer reproducing). Order each builder's rows worst first, and say honestly how many each can finish in one sitting: a builder takes its rows at 4 and 3 first, and the rest are listed as left. Commit the plan and push (git push origin yard-hw-a).

Return: plan (the path), a, b and c (each builder's ask ids, worst first), set_aside (each id with its reason in a few words), counts (one line).`, { phase: 'Sort', schema: SORTED }))
const given = (x) => sorted ? `The plan ${PLAN} (written by the sorter, on branch yard-hw-a: read it from that path; it gives you these asks, worst first: ${cut(sorted[x], 3000)}).` : `The sorter stopped, so there is no plan file: read every open ask to the harness of the four games yourself and take each whose mend is in your files.`

phase('Build')
const built = await parallel([
  () => unit(() => step('hw:build:runner', `${HEAD('a', FILES.a)}

You build the runner. ${given('a')} In order:
1. A BAND THAT WAITS ON THE HARNESS OPENS NO ROUND (gap 1, your part). Reproduce on the dry run's scratch repository: a stage whose gate checks pass and whose one failing band's open items each name an ask to the harness. Today the runner opens a band round. Build: it holds the stage, prints which asks it waits on and what answers them, spends no round, and goes on by itself at the next advance once each is answered. A band with a fault of the game's own still opens its round.
2. A STAGE OF THE SEVERAL SHAPE ENDS BY ITS REFEREE (gap 3). Name the data shape first: what a referee returns (its findings of the gate's words, its findings of tuning each with the stage that does it, its readings for the owner), read from the shape's result, not from its prose. Then: a fix part with a fixer seat for the first list, confirmed; rows with holders carried to the named stages for the second; the readings gathered for the next stop's page (harness/stop). Prove it on the dry run with a planted referee result, and say what the fourth and sixth games' closed stages would have done under it.
3. LONG MEASURES RUN AS A JOB, AND SAY WHERE THEY ARE (gap 2, parts a and c: the file a job writes while it runs is builder B's to make in packages/discover and yours to read). pnpm yard advance starts a gate's lab measures as a job, returns, and says what it waits on; pnpm yard wait and pnpm yard status show chunks done, the oldest running chunk and a stuck one by B's rule. Agree the file's shape with B through your notes files first (write yours in the first ten minutes: path, fields, who writes when).
4. A HARNESS TEST'S FAILURE HOLDS THE STAGE AND SPENDS NO ROUND (gap 5): the stage's end reads which step of the loop failed and whose it is; apply.test.ts derives its list or fails with the one command that brings it up to date.
5. pnpm yard new's proof ran the loop once at load 78 and failed two steps that passed alone: a step that fails under load is run again alone before the proof fails, as the loop itself does for a timeout; say what the loop already does and what was missing.
6. THE ASKS THE PLAN GIVES YOU, worst first. Each: reproduce, mend for every game, test, answer in one sentence. One you cannot finish is said so with what is left.
Finish: typecheck clean, the harness suites (harness/test, harness/brief/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge or change in another builder's files, whether anything of the first game's moved (it must not), what is not built, and for each live game what its session must do by hand at the merge (the third game's T5 above all: the exact commands that take it on from where it stands).`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hw:build:content', `${HEAD('b', FILES.b)}

You build what the harness holds a game's rules and content to. ${given('b')} In order:
1. THE COUNTS READING (gap 1). Read packages/sim/src/counts.ts, harness/checks/content/counts-read.ts and the third game's two asks and its fixer's report whole. (a) A move for the run's money a step pays or spends, read at its gate as the hero's health is, with a test that a count whose job is to pay shows its move. (b) The reading's plain player makes the play a person sees at once: a card that reads a count raised this turn is played after the cards in hand that raise it; or, where you can show the player is the cause, the reading says so and the band is untrusted with that reason instead of failing the game. Write your theory of what the third game's four counts will read before you run it on a scratch copy of its lane (${W}/yard-trunk-lanes/harness, read only: copy what you need), then run it and say where you were wrong. (c) Ask T5-search-order: the search fault that leaves a wider search beating the measuring player on 8.7% of turns. Find the cause by a probe before you change the search; a fix that moves the first game's trace is not taken without saying exactly which items move and why.
2. A MEASURE SAYS WHERE IT IS AND NAMES A STUCK CHUNK (gap 2, parts a and b). Name the shape of the progress file first and agree it with builder A through your notes files (write yours in the first ten minutes). Every lab tool that plays chunks through packages/discover's pool writes it as it goes. The stuck rule is a fence over the finished chunks' own times; say why your fence and what it does when few chunks are done. Past the harder bound the pool stops that chunk's worker, the tool ends with the chunk as its fault (arm, seeds, the command that plays it alone), and the check that reads the measure fails with it, never passes on 199 of 200. Reproduce the second game's hang on a fixture first (a planted fight that cannot end inside a rollout, with the cut of c69ec3dc5 turned off by a test hook, never by editing it out), and show your rule naming it within minutes. Make the general part of the session's three scripts a tool (pnpm discover:chunks or a flag of each tool: say which and why).
3. THE CONTRACT PROBE WHERE A BEATEN THING STAYS (gap 4): the three asks, each reproduced on a fixture module that states atZero "stays" and a cleared say, then mended so every walk of the probe runs on such a game.
4. THE ASKS THE PLAN GIVES YOU, worst first: each reproduced, mended for every game, tested, answered in one sentence.
Finish: typecheck clean, your packages' suites, pnpm game --game four-dollars --workers 2 and the trace gate (say plainly whether the first game's trace moved; it must not, and its boss search makes the trace slow: run it once, at the end), pnpm game for the fixtures, the harness suites (harness/test, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge or change in another builder's files, whether anything of the first game's moved, what is not built, and for each live game what changes for its next stage in one sentence.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hw:build:screen', `${HEAD('c', FILES.c)}

You build the shell every new game is drawn by, the words the chassis prints, the art check and the research tools. ${given('c')} In order:
1. RECORDED ANCHORS AND THE SCREEN MEASURE'S HASH (gap 6). A test that needs no picture: every method recorded in tools/art/check/references/*.json and in each game's docs/yard/<game>/style/references.json equals the measure's current one, or the test fails naming the file, the block and the command. The re-stamp tool (start from ${W}/yard-hw-scratch/c/restamp.ts, which did this for the first game by hand): given a game, it measures each recorded block again on its own files where they exist, writes the new hash only when every other field is the same, and prints what moved otherwise; where the pictures are not checked out it says which folder to materialize. You may not edit yard/games/delve or yard/games/beast or their docs: for those two games, run your tool on a scratch copy and put the exact command and its expected output in your report for the session to run in each game's lane. If you can show that the hash can be taken over what the measure reads and not over the whole file, do it, with a test that a function added beside the measure moves nothing.
2. THE RESEARCH TOOLS (gap 7): one reference-measuring script in yard/tools/research that the four games' copies become thin callers of or are replaced by in the stage text (you may not edit the games' folders: say in your report what each game's next research round does); the seven asks, each reproduced on a fixture research folder and mended; and the stage text T1 says a proposed name is searched against existing works, with the tool that does it and what it records.
3. THE ASKS THE PLAN GIVES YOU, worst first, in the shell, the protocol's text, the wiki, the scaffold and the screen, page, words, art and audio checks: each reproduced on a fixture game, mended for every game, tested, answered in one sentence. The fourth game's style asks among them (T6-moving-ground, T6-car-coverage, LN222-holder: a row that says each installed card visibly changes its carriage needs a check that reads it).
4. The scaffold a new game's client starts from carries every general mend.
Finish: typecheck clean, the shell's, protocol's, core text's, wiki's, lint's and scaffold's suites, the screen, page, words, art, audio and research checks' tests, pnpm gfx and pnpm gfx:input on the frame fixture (one browser, a port outside 4832 to 4925), the harness suites (harness/test) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge or change in another builder's files, whether anything of the first game's moved, what is not built, and for each live game what changes for its next stage in one sentence.`, { phase: 'Build', schema: SCHEMA })),
])
const [A, B, C] = built

phase('Check')
const said = (n, v) => `Builder ${n}${v ? ` says: ${cut(v, 2600)}` : ' stopped: its items are not built; say so'}.`
const check = (A || B || C) ? await unit(() => step('hw:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HW-check.md; the unit's report yard/notes/harness-HW.md (its first screen for the owner in plain words a person would say aloud, twenty lines at most: what the harness now does that it did not, said against the eight gaps above, and what is still not held).
${said('A', A)}
${said('B', B)}
${said('C', C)}
In this worktree (branch yard-hw-a): git fetch; merge origin/yard-hw-b, origin/yard-hw-c and origin/yard-trunk by hand, reading both sides (the ledger's rows above all); make the changes each left for you; pnpm typecheck, the harness suites (harness/test, harness/brief/test, harness/checks/story/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/test/dryrun), pnpm yard ledger check, pnpm game --game four-dollars --workers 2. Then try to refute each claim by its own break, on your own plants, not the builders':
1. The counts reading: your own planted module with a count that only pays money, and one a card reads after the cards that raise it; each passes where the builder says it now does and fails when you break the count. Then the third game's lane as it stands (a scratch copy, read only): what does content.counts-explained read now, and do the three untrusted bands read?
2. A band waiting on the harness: on the dry run, your own planted stage holds with no round spent and goes on when the ask is answered; a band with a fault of the game's own still opens its round.
3. The several shape: your own planted referee result with one finding of each kind; the fix part runs, the tuning row lands at its stage with a holder, the reading is on the stop page; a finding dropped in the result's shape fails loudly.
4. A stuck measure: your own planted fight that cannot end; the progress file names the chunk as stuck within the fence, the tool ends with it as its fault, the check fails with the seed and the command, and pnpm yard status shows it meanwhile. A slow but honest chunk (plant one ten times its fellows that does end) is not cut.
5. The contract probe on a module where a beaten thing stays: every walk runs.
6. A failing harness test at a stage's end holds the stage and spends no round.
7. The anchors: change one byte of the screen measure in a scratch copy; the picture-free test fails naming each stale block; the re-stamp tool refuses when you also move a recorded number.
8. The research tools: a fixture folder with one fault per ask; each is caught.
9. The asks: for every ask a builder answered, run its test and look once at the fault itself on the fixture it was reproduced on (the worst twenty first; say how many you looked at and which you only ran the test of). An answer whose fault is still there is not answered.
10. Every new check: its plant fails it; any that would stop a stage a live game has already passed (say which, and whether that is right: no live game may be stranded by a check whose mend belongs to another stage or lane).
11. The live games, read only (${RUNS}/delve, beast, last-train, only-skating): which briefs of their next stages change, and the exact commands the session runs by hand at the merge, the third game's T5 first.
Push yard-hw-a. Say plainly which asks are answered, which are not, which are set aside, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, claims: ARR, asks_looked_at: ARR, new_checks: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, set_aside: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ sorted, A, B, C, check })
