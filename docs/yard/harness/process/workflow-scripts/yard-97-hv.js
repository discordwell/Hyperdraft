export const meta = {
  name: 'yard-harness-hv',
  description: "YARD harness unit HV: the shell plays a game's sounds and shows its credits; a play preview never holds a lane and a process the stage did not start opens no round; the checks the owner's play of the third game asked for (every count explained, no count twice, a core mechanic's share of the pool, no safe place to wait); and the two games' 110 open asks to the harness, sorted first, then built by three builders with disjoint files, then merged and checked independently",
  phases: [
    { title: 'Sort', detail: 'every open ask given to a builder or set aside, with the reason' },
    { title: 'Build', detail: 'three builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges all three, then each item by its own break' },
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
const BEAST = `${TRUNK}/yard/runs/beast`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = (x) => `${W}/yard-hv-${x}`
const PLAN = `${WT('a')}/yard/notes/harness-HV-plan.md`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const FILES = {
  a: "yard/harness/run, yard/harness/cmd, yard/harness/stop, yard/harness/brief, yard/harness/shapes, yard/harness/intake, yard/harness/readers, yard/harness/graph.ts, yard/harness/jobs, yard/harness/ledger (the rows your work holds), yard/tools/play-server, yard/tools/audio (the build and report tools, not what the shell plays), yard/loops, yard/packages/lock, the stage texts yard/harness/stages/T1.*.md, T2.*.md, T7.md, T8.md, G2.md, G5.md and J1.md, and their tests; notes yard/notes/harness-HV-a.notes.md; report yard/notes/harness-HV-a.md",
  b: "yard/packages/core but its text folder (core/src/text is builder C's), yard/packages/sim, yard/packages/players, yard/packages/mechanics, yard/packages/discover, yard/harness/checks/content, yard/harness/checks/balance, yard/harness/checks/bold, yard/harness/checks/fights, yard/harness/checks/players, yard/harness/checks/mechanic, yard/harness/targets.ts, the stage texts yard/harness/stages/T3.*.md, T4.md, T5.md, A1.md, A2.md, A3.*.md, A4.md and A6.md, and the ledger rows your checks hold; notes yard/notes/harness-HV-b.notes.md; report yard/notes/harness-HV-b.md",
  c: "yard/packages/core/src/text, yard/packages/protocol, yard/packages/shell, yard/packages/wiki, yard/packages/lint, yard/harness/scaffold, yard/harness/checks/screen, yard/harness/checks/page, yard/harness/checks/words, yard/harness/checks/art, yard/harness/checks/audio, yard/tools/art, the stage texts yard/harness/stages/T6.*.md, G1.md, G3.md and G4*.md, and the ledger rows your checks hold; notes yard/notes/harness-HV-c.notes.md; report yard/notes/harness-HV-c.md",
}

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it. The first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client) has a tuning wave running on the branch yard-her-acts that re-records its trace. The second (delve, a block world) is past its first stop: its card pool is being authored now (A3, the gameplay lane), its map (G2) and its audio (G5) are built, and A4, G3 and G4 follow. The third (beast: a host of challenge videos who cages everything) was played by the owner at its slice and sent back: its research, story and style are done again, its mechanic is being drafted fresh now (T3 round 4), and T4, T5 and T7 follow; its pictures are to be redone in 3D outside the run. The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22); he reads by eye, with few words (5.4). The harness names no game: a fix is for any game, with the game's own data in the game's folders.

What this unit is for. Harness unit HU (yard/notes/harness-HU.md and harness-HU-check.md on the trunk: read both whole before anything else, above all "What is not built" and the check's "Not held") left a list, and since then the live games met these gaps, each found by a stage filing an ask or by the session doing by hand what the harness should have done:
(1) No game drawn by the shell makes a sound. The second game's audio stage built a typed cue table, 55 synthesized sounds, six music beds and their credits, and its gate passes; nothing in yard/packages/shell reads client.audio, the shell's table cannot name a bed by act or boss or a sound by an event's own values, no shell page draws credits, and the beds exist only in the checkout that built them (asks G5-shell-plays, G5-shell-audio-shape, G5-shell-credits, G5-bed-build; ${DELVE}/results/G5/r1/p0/solo.md).
(2) A play preview held a lane, twice on 2026-12-12. The session serves a stop's play copy with tools/play-server/serve.ts; started from a lane's yard/ folder, the server is a process that works in the lane. The third game's style stage could not start ("T7 is not parked"), and the second game's map round, with every gate check passing, failed its end on process.left and the harness opened a third look-fix round of three lookers for it. The server needs nothing from a lane: a play copy holds its own pictures and the server imports no client code.
(3) The owner played the third game's slice and said (BRIEF 5.33, ledger rows LN170 to LN180, each "pending harness"): he could not say what one count on screen did after playing; a second count did the first one's job; the core mechanic was thin, with too few cards and trophies acting on it (he named the reference game's poison, shivs and exhaust as the measure: docs/yard/research/reference-mechanic-share.md counts them and its section 8 proposes floors); and a safe slow line let him wait with no cost. No check reads any of these. The third game's mechanic is being drafted again now and reaches T4 and T5 next: the checks must exist before then.
(4) A real entry's credit has no screen. The third game's story now takes a real SCP entry (CC BY-SA 3.0); its credit is in the bible's strings, and neither the shell nor the wiki draws a credits page (asks T2-credit-3125, T2-credit-wiki, T1-credits in ${BEAST}/asks.jsonl; and G5-shell-credits for the audio's).
(5) 110 asks to the harness are open: 57 on delve and 53 on beast (pnpm yard ask --game delve --list and --game beast --list from the trunk's yard/, read only; each ask's whole text is in runs/<game>/asks.jsonl). Some name the third game's old mechanic (its pen, bars, pot, days and tallies), which is being designed again.
Already mended on the trunk this week by the session, each with its test (read the commits, do not redo them): a loop's test run again alone gets a longer timeout (5c4254040); the card fit reads line boxes (623728783) and measures each picture step with its own gap (1de3d3e6e); a kept card, a tooltip whose anchor left, the recorded run's play rule (b2fa0ba08); an open item that names a gate check that has since passed is settled (503e10c77); a loop past its budget on a machine short of memory is the machine's fault (175675469); a checkpoint names only paths with something staged.

${RULES(x, files)}`

function RULES(x, files) { return `Where: the git worktree ${WT(x)} (branch yard-hv-${x}, cut from the trunk on 2026-12-12 after HU's merge and the session's own fixes; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push origin yard-hv-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. A new check of yours is bound to the ledger row it holds (pnpm yard ledger: read how units HT and HU bound theirs, and touch no other row). Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes or ${W}/yard-her-acts or ${W}/hd-bots or ${W}/hd-w1 (the live runs, the first game's tuning and another program's worktrees: read only), and never edit yard/games/delve, yard/games/beast, yard/games/four-dollars, yard/runs, yard/packages/client or yard/packages/content-noir: what a live game must change to use your work goes in your report as a note for its next stage, in one sentence. The first game's records (its trace and text digest) must not move from a harness change: its tuning wave is re-recording them now, and a second cause of movement would be read as tuning. A chassis word or rule that a game needs different becomes something the game gives in its data, with the first game's value what it does today. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine has 16 cores and is shared with five live runs: at most 2 workers, every measuring run under the worker lock, one browser at a time, ports outside 4832 to 4899; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern; close every process you start. Scratch files go under ${W}/yard-hv-scratch/${x}/ (it exists; outside every checkout; keep it small and delete what you no longer need), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item before you change anything (on a fixture game, yard/games/stub, stub-map or stub-frame, the dry run's scratch repository, or a scratch copy of a live game read only) and show it gone after, with a plant or a test that holds it. For anything that is a measure: write your theory of what it will read before you run it, then run it, and say where you were wrong. Name the data shape first for anything new and write down what you set aside. An ask you answer is answered for every game; one that is not the harness's (it asks for a game's own content or tuning) is said so with the stage it belongs to. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.` }

const SORTED = S({ plan: STR, a: ARR, b: ARR, c: ARR, set_aside: ARR, counts: STR })
const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, live_games: ARR, report: STR })

phase('Sort')
const sorted = await unit(() => step('hv:sort', `${HEAD('a', 'in this seat only the plan file yard/notes/harness-HV-plan.md (you change no code)')}

You sort the work before three builders start; you build nothing. The three builders and their files:
- Builder A, the runner: ${FILES.a}.
- Builder B, content and rules: ${FILES.b}.
- Builder C, the shell and the words: ${FILES.c}.
Read every open ask to the harness of delve and beast whole (the two lists, then each ask's record in asks.jsonl, and the finding it cites where one line does not make it plain). Read both games' STATUS.md, the ledger's rows marked pending harness (pnpm yard ledger: the rows LN135 to LN200 above all), and HU's "What is not built" and "Not held". Then write ${PLAN}: one table row per ask and per pending row, with its id, its game, one plain sentence of what is wanted, the builder whose files hold the mend (A, B or C; where two builders' files are needed, the one who holds the larger part, with the other's part named for the checker), how bad it is for a player or for a stage (4 stops a stage or blanks a page, 3 a player is misled, 2 a defect a player meets, 1 polish), and asks that are one fault said twice joined in one row. Set an ask aside only for one of these reasons, written in its row: it names the third game's old mechanic, which is being designed again (say which part: the pen, the bars, the pot, the days, the tallies), and the general fault behind it, if there is one, is given to a builder as its own row; it asks for a game's own content or tuning (say the stage it belongs to); it is already mended on the trunk (name the commit and say how you saw it: the test, or the fault no longer reproducing). Order each builder's rows worst first. Commit the plan and push (git push origin yard-hv-a).

Return: plan (the path), a, b and c (each builder's ask ids, worst first), set_aside (each id with its reason in a few words), counts (one line).`, { phase: 'Sort', schema: SORTED }))
const given = (x) => sorted ? `The plan ${PLAN} (written by the sorter, on branch yard-hv-a: read it from that path; it gives you these asks, worst first: ${cut(sorted[x], 3000)}).` : `The sorter stopped, so there is no plan file: read every open ask to the harness of both games yourself and take each whose mend is in your files.`

phase('Build')
const built = await parallel([
  () => unit(() => step('hv:build:runner', `${HEAD('a', FILES.a)}

You build the runner. ${given('a')} In order:
1. A PLAY PREVIEW NEVER HOLDS A LANE (gap 2). pnpm yard play --game <id> serves a recorded play copy from a folder that is no lane's (say where the process works and why no lane's stage can read it as its own), on a port it prints; the stop page and the stage texts name that command and no other way to serve a copy. A stage's end that finds a process in its lane which the stage did not start (say how that is known: the pids a stage records, a process older than the round, a play server whose --dir is outside the lane) does not fail the round's work: it holds the gate, prints the one command that stops or moves the process, and opens no round, as a machine fault does (stage.ts MACHINE_FAULTS, statedOnly: read both and say which this is). The same for a stage that cannot start because another stage's lane is "not parked" for such a process. Show both on the dry run's scratch repository.
2. WHAT A STAGE BUILDS THAT ANOTHER CHECKOUT NEEDS (ask G5-bed-build): the audio gate reads built beds only where the game's build ran. Say which stages' gates read a file a build wrote outside git, and make each either build it where it is read or fail naming the command, never pass or fail by which checkout it ran in.
3. THE ASKS THE PLAN GIVES YOU, worst first. Each: reproduce, mend for every game, test, answer in one sentence. One you cannot finish is said so with what is left.
4. THE PENDING ROWS IN YOUR FILES: a ledger row marked pending harness whose holder is a brief line, a stage's order or a stop is given its holder, with the row bound as HT and HU bound theirs.
Finish: typecheck clean, the harness suites (harness/test, harness/brief/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge or change in another builder's files, what moved for the first game (nothing, or what and why), what is not built, and what each live game must change (one sentence each, for its next stage).`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hv:build:content', `${HEAD('b', FILES.b)}

You build what the harness holds a game's rules and content to. ${given('b')} In order:
1. THE CHECKS THE OWNER'S PLAY ASKED FOR (gap 3; rows LN170 to LN180; read BRIEF 5.33 and 5.35 whole, docs/yard/research/reference-mechanic-share.md whole, and the third game's research section 10 in docs/yard/beast/research/research.md for what the counts were). Name the data shape first: what a game must declare about its counts for these to be read (each count a player sees in a fight or on the run page: what raises it, what spends it, what it does when it is spent or reaches its mark, and the one sentence a player would say of it), and where the engine can tell by itself.
   (a) Every count is explained by play (LN172): a count with no maker, or no effect a fight's events show within the fights a measuring player plays, fails with the count named; so does a count whose declared sentence the events contradict. Read at T5 on the mechanic in text and again where the pool exists.
   (b) No two counts for one job (LN174): two counts whose effects on a fight are the same kind on the same target with the same gate (both stop a thing acting; both are spent to end a fight) fail together, each named with the other. Say exactly what "the same job" is in the engine's own terms and what it cannot see.
   (c) A core mechanic's share of the pool (LN176, LN177): for each mechanic the game calls core, the count and the share of cards and of trophies that make it, pay it, multiply it, convert it or cash it in, strict and wide as the research counts them, held to floors set as targets from the research's section 8 (the floors are the maintainer's proposal from the reference's numbers: keep each beside its source, as a target a game may overrule with a reason). Read at A3 on the pool and as an advisory at T3 on the drafted mechanic's sample cards.
   (d) No safe place to wait (LN179, LN180): a measuring player that only defends and waits (name the policy: it plays what blocks or holds and never what ends the fight, for N turns, before it plays to win) must do worse than the plain player by a margin you set and say why, in every fight tier; where it does as well or better the fight has a safe place to wait and fails, with the line of play named. Read at T5 and A2.
   Each with a plant on a fixture, and each read on the three games as they stand (a table, your theory written before each run): the third game's kept slice (tag beast-v0.5: a scratch copy, read only) must fail (a), (b) and (d) as the owner found, or you say why the check does not see what he saw.
2. A PERSON WHO MEETS A SOFT LOCK STOPS PLAYING (ask T7-abandoned-run). Read it whole and the owner's run it cites; build what it asks in your files, with the first-time player as a measuring arm where it asks for one.
3. THE ASKS THE PLAN GIVES YOU, worst first: each reproduced, mended for every game, tested, answered in one sentence.
4. THE PENDING ROWS whose holder is a check in your files (the LN135 to LN147 and LN152 to LN154 rows among them): each given its check with a plant, or said why not.
Finish: typecheck clean, your packages' suites, pnpm game --game four-dollars --workers 2 and the trace gate (say plainly whether the first game's trace moved; it must not), pnpm game for the fixtures, the harness suites (harness/test, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what each new check reads on the three games today, what the checker must merge, what is not built, and what each live game must change.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hv:build:screen', `${HEAD('c', FILES.c)}

You build the shell every new game is drawn by, and the words the chassis prints. ${given('c')} In order:
1. THE SHELL PLAYS A GAME'S SOUNDS (gap 1; asks G5-shell-plays, G5-shell-audio-shape). Read the second game's audio as built (the trunk's yard/games/delve/audio, read only, and its report) and the first game's player in yard/packages/client (read only: it plays today; take what is general). Name the data shape first: the table a game gives the shell (a sound for a beat and for an engine event by the event's own values; a bed for a page by act and boss; the mix targets), so that the second game's cues.ts soundOf and bedFor can be given as they are. The shell plays effects on the beats it stages, beds per page with a crossfade, obeys its settings (the volume controls and a mute that exist or that you add with tooltips), starts no sound before a first press (the browser's rule), and plays nothing when the game gives no table. A check in harness/checks/audio that a game with an audio table is heard: on the frame fixture with a fixture table, the page's audio graph plays the cue for a beat (read through a test seam, not by ear), and a planted shell that ignores the table fails.
2. CREDITS ON A SCREEN (gap 4; asks G5-shell-credits, and the third game's T2-credit-3125, T2-credit-wiki and T1-credits). One credits page in the shell, reached from the title and the settings, drawn from the game's data: the story's sources with their licences (a share-alike source says so, with its author and its page), the audio's beds, the art's, in whole plain sentences. The wiki draws the same list on a credits page. A check that a game whose bible or audio names a source shows it on both, with a plant.
3. THE ASKS THE PLAN GIVES YOU, worst first (the second game's map round's ten among them: a page with one choice after a raise or at the trader, the page live under an open drawer, the map's key and its order, a hero's line drawn as narration, pictures squeezed with Names on, a reload that loses a won ending, a tooltip that stays after Escape; and the third game's art band under the figures' feet, T7-band-under-feet: read ${BEAST}/results/T7/r8/p0/premise.md for what the probe showed). Each reproduced on the frame fixture, mended in the shell, the scaffold, the text or the art tools, tested, answered in one sentence.
4. The scaffold a new game's client starts from carries every general mend, so the fourth game starts with them.
Finish: typecheck clean, the shell's, protocol's, core text's, wiki's, lint's and scaffold's suites, the screen, page, words, art and audio checks' tests, pnpm gfx and pnpm gfx:input on the frame fixture (one browser, a port outside 4832 to 4905), the harness suites (harness/test, harness/checks/screen/test, harness/checks/story/test, harness/test/dryrun) and pnpm yard ledger check; pnpm game --game four-dollars --workers 2 with its trace and text digest unchanged. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge, what is not built, and what each live game must change (the lanes' own copies that can now be taken out, one sentence each).`, { phase: 'Build', schema: SCHEMA })),
])
const [A, B, C] = built

phase('Check')
const said = (n, v) => `Builder ${n}${v ? ` says: ${cut(v, 2600)}` : ' stopped: its items are not built; say so'}.`
const check = (A || B || C) ? await unit(() => step('hv:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HV-check.md; the unit's report yard/notes/harness-HV.md (its first screen for the owner in plain words a person would say aloud, twenty lines at most: what the harness now does that it did not, said against the five gaps above, and what it still does not; then for the maintainer: each item built with its commit, each ask answered by id in the words its answer will carry, each ask set aside and why, what is not built, what each live game's next stages meet and must change, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice and each whole: every pnpm yard ask --answer and pnpm yard note line with all its flags (--by maintainer --placed <stage>; a note is placed at a stage the game has not finished: read each game's STATUS.md for where it stands; a note for a round that is running ends with "This adds to the round's work; every other finding of the round is still the round's."), each on its own line starting with a dash and one backtick, with no dollar sign and no backtick inside it). Notes: yard/notes/hv-check.notes.md. Scratch: ${W}/yard-hv-scratch/check/. ${said('A', A)} ${said('B', B)} ${said('C', C)}
In this worktree (branch yard-hv-a): git fetch; merge origin/yard-hv-b, origin/yard-hv-c and origin/yard-trunk by hand, reading both sides (the ledger's rows above all); make the changes each left for you; pnpm typecheck, the harness suites (harness/test, harness/brief/test, harness/checks/story/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/checks/screen/test, harness/test/dryrun) and pnpm yard ledger check at the merged head; pnpm game --workers 2 with the first game's trace and text digest unchanged against the trunk's records.
1. Sound: on the frame fixture in a browser with your own table, a beat's sound and a page's bed reach the page's audio graph after a first press and not before; mute silences both; your own planted shell that ignores the table fails the check. Then build the second game's client on a scratch copy of the trunk with the merged shell and its audio as built: which of its cues are heard on a first fight, and which are not and why.
2. The preview: on the dry run's scratch repository, pnpm yard play serves a copy while a stage of that game starts and ends in the lane the copy was built in, with no fault; your own planted server working in the lane holds the gate, prints the command and opens no round.
3. The owner's four checks: your own planted game for each (a count nothing spends; two counts that both stop a thing acting; a core mechanic three cards touch; a fight where waiting behind block costs nothing) fails the check that should see it and no other. Then the third game's kept slice (tag beast-v0.5, a scratch copy): what each reads, against what he said.
4. Credits: a fixture game whose bible names a share-alike source and whose audio names a bed shows both on the shell's page and the wiki's; taken out of either, the check fails.
5. The asks: for every ask a builder answered, run its test and look once at the fault itself on the fixture it was reproduced on (the worst twenty first; say how many you looked at and which you only ran the test of). An answer whose fault is still there is not answered.
6. Every new check: its plant fails it; any that would stop a stage a live game has already passed (say which, and whether that is right: neither live game may be stranded by a check whose mend belongs to another stage or lane).
7. The live games, read only (${BEAST}, ${DELVE}): which briefs of their next stages change, and what the session must do by hand at the merge, if anything.
Push yard-hv-a. Say plainly which asks are answered, which are not, which are set aside, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, sound: ARR, preview: ARR, owner_checks: ARR, credits: ARR, asks_looked_at: ARR, new_checks: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, set_aside: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ sorted, A, B, C, check })
