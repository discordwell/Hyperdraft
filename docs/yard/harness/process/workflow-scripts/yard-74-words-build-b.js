export const meta = {
  name: 'yard-her-mark-words-build-b',
  description: "Her Mark, the words build, part B: the table and the new pictures go into the game on the merged trunk (the words applied by key, who says each line), then the screens the voice needs (no case card, arrivals drawn in the office, the lead card, the close, the board, the map, names once, the game's own words), the words set on pictures and the pictures wired; Act 1 played cold in a browser by independent lookers, fixed, and built to play",
  phases: [
    { title: 'Apply', detail: 'merge, settle the listed strings, re-key, apply, speakers' },
    { title: 'Screens', detail: 'three builders side by side in their own worktrees' },
    { title: 'Join', detail: 'one integrator: words on pictures, the pictures wired, the loops' },
    { title: 'Look', detail: 'Act 1 played cold by three lookers, then one fixer' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2'
const SCREEN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)


// ---- yard-74: Her Mark's words build, part B, in the worktree yard-wb (branch yard-words-build, cut from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-wb`
const OUT = 'docs/yard/noir/words'
const ART = `${MAIN}/art-runs/yard-noir/review/play-build-words`
const RECIPE = (name) => `GIT_LFS_SKIP_SMUDGE=1 git -C ${T} worktree add -q -b ${name} ../${name} yard-words-build && cd ${W}/${name} && GIT_LFS_SKIP_SMUDGE=1 git sparse-checkout set --no-cone '/*' '!/frontend/' '!/assets/' && cd yard && pnpm install --frozen-lockfile`

const HEAD = (where) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder (Harrow, 1931). On 2026-12-09 the owner opened it, read its opening line, "Read me this carbon. Bring my Dot home.", and wrote: "my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well." Later: "Tell me the story; tell me the words you're using so I can iterate on it Period talk is fine, BTW." The standard every game's text is held to is docs/yard/harness/WORDS.md. Since then every string a player reads was rewritten or cut into one keyed table, ${OUT}/words.json (reading copy WORDS.md; how the game talks, VOICE.md; Act 1 screen by screen, first-run.new.md; the lines the owner was sent and will edit, owner-lines.md), with tools that keep the table and the game equal (yard/tools/words: census.ts, join.ts, rekey.ts, apply.ts; their reports in ${OUT}/notes/, above all rekey-report.md, apply-report.md, and the checks check.md, check-a.md, check-a2.md), and the pictures the fewer words need were painted (branch yard-words-art: yard/notes/words-art-report.md, words-art-check.md, words-art-check-2.md, whose last section is the wiring list: keys, sizes, each blank's box and the key of its string). The plan for this build is ${OUT}/BUILD-WORDS.md: units W1 to W13, what each must not touch, the order in section 5. Read it whole before you start; your task names your units. This run puts it all into the game so the owner can play Act 1 in the new words: fewer words, said by the people in the picture, a face beside every line, and no screen whose only work was to carry text. The owner reads by eye and will not playtest for defects: what you leave must be right on screen, not only in tests.

Where: the git worktree ${where} (run commands from its yard/ folder; the game's id is four-dollars in every path). A string a player reads comes from the table and is never written by hand: a string the table lacks is added to its section file (${OUT}/sections/<section>.words.json) under VOICE.md and join.ts is run. A line the owner worded is his and is kept; mark it in the code with a dated comment. No number moves: no step, symbol, flag, case, enemy, exhibit or relic effect changes, and the trace gate moves only by the content hash. Do not touch yard/harness, yard/runs, yard/games/delve, yard/packages/shell, the anchor game, docs/yard/BRIEF.md or the records. Never run codex login or logout, bare sr, sr setup, sr login or sr switch; never use bare git stash, reset --hard, clean or rebase; never stop a process by pattern (pkill): only one whose id you started. The machine is shared and loaded: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure. Scratch files go in your session's scratchpad, never /tmp. The repository is public: no key or token in anything you write. Every real defect gets a regression test. Keep a notes file (named in your task), append to it as you go, and continue from it when it exists. Commit as you go with paths named and push your branch.`

phase('Apply')
const applied = await unit(() => step('wb3:apply', `${HEAD(T)}

Branch yard-words-build, cut from the trunk, which now holds the story team's rebuilt Act 1 screens (their reports: yard/notes/her-mark-4a.md and the her-mark-4a.*.notes.md beside it). Notes file: yard/notes/words-build.apply.md. Report: yard/notes/words-build-apply.md. Your units: the merge, W1 and W2.
1. Merge origin/yard-words, then origin/yard-words-art (git fetch first; resolve by hand, reading both sides; rekey-report.md says how its proof resolved the core and protocol conflicts and names the one test the merge itself turns red, the anchor's the-boss example: fix that at its cause). pnpm install if the lockfile moved. The art folder is Git LFS and this worktree holds pointers: pull only what a step reads.
2. Settle what the re-key step lists for a person on this tree, by rekey-report.md's commands in order: the entries it cannot place (the story team's copies of the intro's painted words in set-words.ts and of the office's labels in Office.tsx: git's diff from the commit the table was last current at places most of them, as check-a2.md found; build that into rekey.ts if it is small, with a test, else answer them by hand), and every string the story team added that no entry holds (the count is in the report; each gets an entry in its section, written or cut under VOICE.md and read aloud). Then rekey, join.ts --check, apply.ts --check, apply.ts, census again, until join.ts --check and apply.ts --check pass and a second apply writes nothing.
3. W2: every close, lead line and fight line carries who says it, from the sections' read-throughs, as W2 describes; Augie speaks only his narrated lines.
4. By hand beside the tool, as BUILD-WORDS.md W1 lists: INTRO_VERSION 3 (the test intro-version.test.ts tells you the hash), the carbon test's list, LeadCard's other route's name.
5. The tests that quote old lines or old names are rewritten to the table's; a test that held a rule of writing the table retires (a per-line word limit, a required prop) is removed with a line in your report saying which rule went and what now holds the thing it protected. The text game's commands follow the table's names. Fields the screens still show and the table cuts stay until the screens' units remove them: list them by unit for the three builders who follow you.
Finish: pnpm typecheck; the fast gameplay tests (node_modules/.bin/vitest run --project 'game*' --tags-filter '!sweep'); the client's tests; pnpm game --workers 2 with the trace re-recorded as section 0 says (only the content hash moves: show it). Then make the three builders' worktrees so they start from your head: ${RECIPE('yard-wb-1')} ; ${RECIPE('yard-wb-2')} ; ${RECIPE('yard-wb-3')}. Push yard-words-build.`, { phase: 'Apply', schema: S({ merged: STR, settled: STR, applied: STR, speakers: STR, by_hand: ARR, tests: STR, waiting: ARR, trace: STR, open: ARR, commit: STR }) }))

phase('Screens')
const BUILDERS = [
  { n: 1, units: 'W3 and W4', what: 'no case-card screen and no office on an act\'s first day (a cold open, a boss or a case with no lead card shows its name over the fight\'s first frame); the office: each arrival drawn in the office with no page and no caption, Ida\'s paper opening to its witness line, day-off closes as pictures, no walk home after a day in the office, the padlock giving its reasons', files: 'the case card, the act card and the seam into a fight, the office and its hub, the day-off pages, and the content fields those screens read (openings, calls, passages, captions)' },
  { n: 2, units: 'W5 and W6', what: 'the lead card (the bringer\'s portrait and one line, the lead-in when a lead is handed on, the split card\'s two FOLLOWs, the calendar marks, no back); the close (one speech by the face beside it or none, the found thing in front, the elite\'s portrait at the head of the receipt)', files: 'the lead card, the close and the reward receipt, and the content fields those screens read (lead backs, hands, adds)' },
  { n: 3, units: 'W7, W8, W9 and W10', what: 'the board draws its states (the first fight\'s demonstration once a profile, the red track with the runner\'s face, the dotted optional step, step dots, move names over their owner, Act 3\'s kit slots); the map (district names once a profile, pins lift, a red ring with its relic, a last-day dot and curled corner, a red string, the boot sign); a person\'s name under their face once a profile; the game\'s own words (the margin notes with no word limit, the new-run page, the run bar, the summary with no seed or COPY, Room 9). Also one legibility defect the harness\'s new contrast check found on this game: the grit number on the player\'s plate reads 2.37:1 and 2.43:1 at 1024x768 against a floor of 2.5 (yard/notes/harness-HF-check.md): fix the number\'s colour at its cause and show the check passes on those pages', files: 'the encounter board, the map, the name plates, the margin notes, the new-run page, the run bar, the summary and Room 9, and the content fields those screens read (cast names, district tags)' },
]
const built = applied ? await parallel(BUILDERS.map((b) => () => unit(() => step(`wb3:screens:${b.n}`, `${HEAD(`${W}/yard-wb-${b.n}`)}

Branch yard-wb-${b.n}, cut from yard-words-build after the words were applied (the apply unit reported: ${cut(applied, 1800)}). Notes file: yard/notes/words-build.screens-${b.n}.md. Report: yard/notes/words-build-screens-${b.n}.md. Your units: ${b.units} of BUILD-WORDS.md: ${b.what}. Two other builders work beside you in their own worktrees on the other screens; yours are ${b.files}. Keep out of theirs; a line you need in one of theirs goes in your report for the integrator.
Build each unit as BUILD-WORDS.md gives it (files, what it does, its check, what it must not touch), then remove the fields your screens no longer show, which the apply tool left waiting on your units (run apply.ts --check to see them; after you remove a field run the census, rekey and join as rekey-report.md's commands say, so the table and the game stay equal). The pictures your screens need are painted on this branch (the wiring list at the end of yard/notes/words-art-check-2.md and words-art-check.md: key, file, size, each blank's box): name them in the content or the client so the catalog picks them up (pnpm client:art), and where a picture is missing use what the game does today and list it. Words on a picture are the integrator's (W11): leave the blank and say which string goes there. A close's picture is shown with cover today, which crops 209 to 300 px from each side at 1024 wide and hides seven blanks (words-art-check-2.md): whoever owns the close decides contained or a focus per picture, and says so.
Look at what you built, in a real browser, at 1440x900 and 1024x768 (build the client with the real art; serve on a port outside 4832 to 4850): every screen your units changed, on a new profile and on a profile that has seen it once. Read each as someone who has never seen the documents. Say what you saw; fix what is wrong. Then your units' checks, pnpm typecheck, the client's tests, the fast gameplay tests, pnpm gfx and pnpm gfx:input for this game (frames re-recorded where your screens changed them; say which). Commit and push.`, { phase: 'Screens', schema: S({ built: ARR, removed: STR, pictures: ARR, saw: ARR, for_integrator: ARR, checks: STR, open: ARR, commit: STR }) })))) : []

phase('Join')
const ok = built.filter(Boolean)
const joined = ok.length ? await unit(() => step('wb3:join', `${HEAD(T)}

You are the integrator, on branch yard-words-build. Notes file: yard/notes/words-build.join.md. Report: yard/notes/words-build.md. The three screen builders have finished on yard-wb-1, yard-wb-2 and yard-wb-3${ok.length < 3 ? ' (one stopped: say which units are not built)' : ''}; their reports are yard/notes/words-build-screens-<n>.md on their branches, and what they left for you: ${built.map((b, i) => `${i + 1}: ${cut(b && b.for_integrator, 900)}`).join(' ')}
1. Merge the three branches (git fetch; by hand, reading both sides), make the changes they left for you, and bring the table and the game equal again (census, rekey, join --check, apply --check).
2. W11: the words set on pictures, in code, in the measured box each picture leaves (the wiring lists give each blank; a tilted blank takes an angle or a quad: extend set-words as words-art-check.md says), every string from the table by its key; at 1024 wide no set string is under about 14 px, and the ledger row on Sal's close, Act 1's key fact, is plainly readable.
3. W13's wiring: every painted picture this build's screens name is in the catalog and the finals the build mounts; no screen of Act 1 shows a stand-in where a picture was painted; the art check and the art tests pass.
4. The loops, at the merged head: pnpm typecheck, pnpm game --workers 2 (trace re-recorded; only the content hash moves), pnpm gfx, pnpm gfx:input, the played Act 1 (e2e/act1.spec.ts) from the title to the end of the Ragman. The screen checks the harness now has (text size, text contrast, the hand veiled, clipping) pass on this game's pages or each failure is listed by page with whose it is.
5. Build to play: pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build into that folder (the folder the maintainer serves the owner's build from; it is git-ignored). Say the exact commands that rebuild it.
6. Write ${OUT}/first-run.built.md: Act 1 on the owner's route as the built game now shows it, screen by screen in first-run.new.md's format, taken from the running game (not from the table), and list every place it differs from first-run.new.md and owner-lines.md, with why.
Push yard-words-build.`, { phase: 'Join', schema: S({ merged: STR, set_words: STR, wired: STR, loops: STR, build: STR, differs: ARR, not_built: ARR, open: ARR, commit: STR }) })) : null

phase('Look')
const LOOKERS = [
  { id: 'cold', who: 'someone who plays deckbuilders, has never seen this game or any document about it, and skips text unless it earns its seconds', ask: 'Open no file of the repository but the build. After each scene say what you understood had happened and who the people are. List every line you would not say aloud, every word you did not know, every screen where you read and learned nothing, every moment you did not know what to do, every picture that contradicted its words.' },
  { id: 'words', who: 'the editor holding the owner\'s page', ask: `Hold ${OUT}/owner-lines.md and first-run.new.md beside the screen: is every spoken line on screen the page's line, said by the face the page names, where the page puts it; is any line on screen that the page does not have; does any old line survive anywhere (the case card, a tooltip, the log, the casebook, the wiki, the summary, Room 9 after a death); is any workshop word, id or rule number on screen; is every period name the table restored on its plate, and no period word on a button or a note.` },
  { id: 'screen', who: 'a designer checking the screens at 1440x900 and 1024x768', ask: 'Is there a face beside every spoken line and is it that person; does any portrait or close picture crop its subject or its words; is any set word too small, tilted off its paper, or over a busy ground; does any screen still exist only to carry text or hold one choice; do the office arrivals read without a page (the telephone, the card in the door, the face at the glass, the pin); does anything overlap, clip or flash; what is the wordiest screen left and what on it could a picture or a symbol carry.' },
]
const looks = joined ? (await parallel(LOOKERS.map((l) => () => unit(() => step(`wb3:look:${l.id}`, `Read ${WORKER}/worker.md before anything else (it is about how to work here).

You are ${l.who}. A game called Her Mark has been built into ${ART} (a folder of static files; serve it yourself on a free port outside 4832 to 4850 with: cd ${W}/yard-trunk/yard && node tools/play-server/serve.ts --dir ${ART} --port <port>, and stop only the server you started). Play Act 1 in a real browser, by mouse, on a new profile, from the title to the end of the act's boss, at 1440x900, then the first three days again at 1024x768; then lose a run on purpose and look at what follows; then start a second run on the same profile and see what is no longer shown. You may let fights play quickly, but you read every word on every screen and make every choice yourself. ${l.ask}
The owner of this game rejected its last text with these words: "my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well." Judge as he would: bluntly, worst first, no credit for cleverness. You fix nothing. Write your full findings, with a screenshot path for each, to ${T}/yard/notes/words-build-look-${l.id}.md (do not commit) and return the list.`, { phase: 'Look', schema: S({ found: ARR, worst: ARR, understood: STR, wordiest: STR, verdict: STR }) })))) ).filter(Boolean) : []

const fixed = looks.length ? await unit(() => step('wb3:fix', `${HEAD(T)}

You are the fixer, on branch yard-words-build. Notes file: yard/notes/words-build.fix.md. Three independent lookers played the build (their findings: yard/notes/words-build-look-cold.md, -words.md, -screen.md; commit those files). Worst first, they said: ${looks.map((l) => cut(l.worst, 1200)).join(' | ')}
Take every finding: fix it at its cause (a line through its section file and the table, a screen in its code, a picture's blank through set-words), with a regression test where it was a real defect, or say why it stands (a line the owner worded; a cold reader's taste against the voice's decision, with the decision quoted). A finding only a painter can answer is listed with the painter's words. Then the loops again at your head (pnpm typecheck, pnpm game --workers 2, pnpm gfx, pnpm gfx:input, the played Act 1), the build to play rebuilt into ${ART}, and ${OUT}/first-run.built.md and owner-lines.md brought current with what the game now shows (owner-lines.md keeps its form: each spoken line with who says it, and under any line that differs from what the owner was sent, that line and why). Write yard/notes/words-build.md's last section: what the owner will see, what is still open, worst first. Push.`, { phase: 'Look', schema: S({ fixed: ARR, stands: ARR, painter: ARR, loops: STR, build: STR, open: ARR, commit: STR }) })) : null

return finish({ applied, built, joined, looks, fixed })
