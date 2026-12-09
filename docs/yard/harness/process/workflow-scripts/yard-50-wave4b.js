export const meta = {
  name: 'yard-harness-wave-4b',
  description: 'YARD harness: what the second game asked of the harness (its references recorded, the stop page showing title, hook and villain, a gate re-read after a harness fault, human runs read on their own build, stage texts), and the players made better (the leaf, resting, the Act 3 stall, the claims from the owner\'s run), built side by side, then integrated, rechecked with planted faults and pushed',
  phases: [
    { title: 'Build', detail: 'two units on disjoint paths' },
    { title: 'Integrate', detail: 'each unit rechecked with a planted fault, the trunk merged in, commit and push' },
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


// ---- yard-50: harness wave 4b in the worktree yard-w5: HA (the second game's asks to the harness), Q4a (the players: the leaf, resting, the Act 3 stall), then the integrator
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-w5`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your own unit in section 3 in full, then the DESIGN.md sections your unit cites. The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.15 the newest).

Where: the git worktree ${T} (branch yard-w5, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed). The trunk is now one head: the client, three acts, the strategy lab, the wiki, and the gameplay retune with its two named tunings (loose and extra loose, chosen as a variant) all joined. A second game has been started by the harness (yard/games/delve and yard/runs/delve: The Buried Sun, an original block-world deckbuilder whose story is decided and whose style stage is running; its stages work in lanes beside the trunk's checkout): never write under yard/games/delve or yard/runs/delve, and remember your unit exists so that game can use the engine, the text and the art tools without naming the first. Other work will merge with yours soon and touches these places, so keep out of them unless your unit needs them: the first game's story strings and its title are being rewritten (packages/content-noir's story folders, the client's intro, office and end screens, the id four-dollars), and the stage's motion (packages/client/src/stage). Already on the trunk from earlier units (read yard/notes/harness-wave-1a.md, 2a, 3a, 3b, 3c, 3d, harness-wave-new.md, harness-L2.md and harness-wave-4a.md first): the yard command and the check record (harness/bin/yard.ts, harness/cmd, harness/checks/{types,registry}.ts, harness/run/verdict.ts; yard check, yard ledger check, yard marks, yard status), the ledger as data (harness/ledger/rows.json; harness/targets.ts), the reference game's figures (harness/reference/*.json), the anchor game (packages/content-anchor), frame facts (loops/facts.ts), the strategy lab (packages/discover), the runner on stubs (harness/graph.ts, harness/run/{state,journal,decisions,bill}.ts, harness/cmd/advance.ts: yard advance), the standing screen checks (harness/checks/screen, loops/resize.ts), the art check (tools/art/check), lanes and stage end (harness/run/{lanes,stage,guard,push,pin}.ts, harness/cmd/stage.ts, tests on scratch repositories in harness/test/stage) and the nine stage shapes with generated briefs and late notes (harness/shapes, harness/brief, harness/head.md, yard brief, yard note), yard advance running every stage in its lane, intake with the stop page and the restart job (harness/intake, harness/stop), the behaviour digest and the picture diff (pnpm sim:digest, pnpm gfx:pictures) one worker lock for the machine (packages/lock: withSlots, both pools), jobs, the reaper, the disk plan and the bench that stage end reads (yard job, yard reap, yard bench) and human runs read back (yard owner-runs), the story checks as code with the first game's story as data (packages/lint, harness/checks/story), pnpm game inside its time budget on shared workers, a game argument on every command with a manifest per game (yard/games/<id>/game.json, packages/core/src/manifest.ts), yard new with its scaffold, pnpm game back inside its budget after the join (L2), a game's statuses and words stated by its own pack (X3), and the art catalog and audio report read from a game's own tables (M2).

Rules: one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists (plus a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists). Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list: list the lines you need in your result and the integrator adds them. Do not commit and run no git command that writes; never git stash, reset, clean or rebase. Run your own tests directly (vitest on your files, node on your bins), not the whole of pnpm game: other builders' half-written files may break it, and that is the integrator's job. The machine is shared with five other runs: never use more than 2 workers for a sim or a lab pass, and say what you did not run for that reason. Never touch ${W}/yard-trunk or ${W}/yard-trunk-lanes. The repository is public: no hostnames, addresses, keys or account names in anything you write. A real bug found on the way gets a regression test. Write plainly. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'HA', model: 'opus', task: `Your unit: HA, a new unit: what the second game's first three stages asked of the harness, and what running them showed the harness lacks. Read ${W}/yard-trunk/yard/runs/delve/asks.jsonl (read only: the lines addressed to harness), ${W}/yard-trunk/yard/runs/delve/journal.jsonl and late-notes.md, and the owner's newest words in ${T}/docs/yard/BRIEF.md 5.17. Paths: yard/harness/** (not harness/scaffold/content), yard/tools/art/check/references/**, yard/packages/lint/src/story/**, yard/games/four-dollars/bible/**, docs/yard/harness/{DESIGN,BUILD}.md rows for what you build, and tests beside them. In this order, each with a test that fails without it:
1. T1-refs, first, because the style stage's gate needs it within hours: record the second game's measured references as yard/tools/art/check/references/delve.json from docs/yard/delve/research/references/references.json, and let the References type hold a game that has measured references but no picked style yet (the fields only the style stage can fill stay empty and the checks that need them say so, undecided with the reason, never a silent pass). Say in your result the one command that re-records it when the style stage's synthesis has left its own docs/yard/delve/style/references.json.
2. T2-stop-page with the owner's ruling (BRIEF 5.17: the story is decided before anything is built on it): a stop page shows the title, the hook sentence and the villain first, read from the manifest's title and hook and the bible's villain; the theme stop's page then shows the story's one page and the picked style's composed screens before anything else.
3. A gate re-read after a harness fault. The second game's research was refused at its stage's end by a fault of the harness's own push guard, and the only way on was a whole empty fix round; its story stage was refused once on the loop's time alone. Build pnpm yard advance --game <id> --regate <stage> --why "<what was fixed in the harness>": it reads the stage's last round again at the current trunk without spending a round of its ceiling, journals the re-read with its reason as a by-hand row, and refuses when the lane's tree changed since that round's checkpoint. A dry-run test shows a refused stage merged by a regate and its ceiling untouched.
4. Human runs read on the build that wrote them. pnpm yard owner-runs refused both of the owner's first recorded runs because their content hash was an older build's; the maintainer had to check out that commit by hand (the record: ${MAIN}/yard/playtests/runlogs/, written by commit 096dab53, and its report folder). Make the reader do it: for a run whose build is not the tree's, read it in a scratch checkout of the commit its header names (sparse, removed after, under the disk plan's floor), say which build each run was read on, and keep refusing only a run whose commit cannot be found. A test on a scratch repository with two builds.
5. T2-chronology (a bible with no chronology must not throw in dates-agree), T1-story-table (the story checks read a game's telling and its words from the manifest, not from a table that lists two games), T1-parity (a game's own parity table read from its documents beside the reference's), T1-ln5-scope and T1-ln4-holder (the two ledger rows), and T1-clock (already answered: the guard's address scan was removed; say so).
6. The first game's story as data has moved on: fetch and merge origin/yard-new into this branch (one commit, 2a2e8d9d: yard/games/four-dollars/bible/story.ts rewritten from the third story, title Her Mark, ${MAIN}/docs/yard/noir/story-v3/STORY.md and BUILD.md unit H1). With it two story tests fail because their plants still name the old hook: move the two plants as BUILD.md H1 says (the coincidence plant "Rosa keeps a carbon of every tab." and the refrain plant on Ida's "Bring my Dot home.") and update the test patterns, so the story tests are green on the new bible. Do not rename the game's id or touch its content: that is a later stage.
7. Stage texts. Every brief so far has said "No stage text exists yet for this seat" and the maintainer has carried each stage's task in a late note. Write the stage texts for the stages the second game has run or runs next, from those late notes (LN6, LN7, LN8, LN13, LN14 for T2; LN9, LN15 for T6; LN10 for T3) generalised to any game: harness/stages/T1.*.md, T2.*.md, T6.*.md and T3.*.md for each seat the shape gives them, each a page at most, naming no game and restating no target's number; a test that a generated brief for those stages no longer carries the missing-text line. Leave the other stages for the acceptance run and say which remain.
Finish by listing, for the maintainer, each ask id with answered (how), declined (why) or left.` },
  { id: 'Q4a', model: 'opus', task: `Your unit: Q4a, the leaf and the rollouts (BUILD.md section 4, wave 2, row Q4a; DESIGN.md section 4, the players; the owner's words in BRIEF 5.11: "A good player, a player who plays with optimal strategy, should be able to beat hard. Even an AI player should be able to beat hard", and the self-evals must find what a strong human finds), widened by what three measurements have shown since the row was written. Paths: packages/sim/src/{turn-search,lookahead,eval,run-policy,policy}.ts, packages/discover/src/pilot.ts, the run policy table under packages/sim/policy, and tests beside them. Evidence to read first: yard/notes/teeth-check.md and teeth-design.md (no sim line ever Rests, 0.00 rests a run, so routes that take elites read 6 to 23 points too low; a hand-played run that rested twice won); yard/notes/trunk.notes.md (the expert will not fill a step whose filling turns the room against it, and in two Act 3 boss rooms kills returning waves for ever: the Spur holding 4 of 5 on Smash the black lamp, Ashworth's Mirrors on What the glass shows; one extra-loose run hits the 20,000-action cap; the frames scan was given a turn-60 stop as a guard); and the owner's first recorded run with its report (${MAIN}/yard/playtests/runlogs/report/: by rollout the bot was right to visit the Fence on day 3 and to skip a third elite at low health, and wrong to take Index Cards over Train of Thought, cost 75.6, and to upgrade Gumshoe over The Fix Is In, cost 97.6; it agreed with him on 0 of 12 scries and 0 of 8 day choices). Build, each with a behaviour test in the row's manner (a small state where the right choice is plain, and the bot makes it):
1. The row's own: the Grit card is spent for Grit when that is plainly right; a status is valued by stacks, hits to come and turns left, shown on a fight where the new leaf and the old choose differently and the new choice wins more.
2. The Act 3 stall: a fight that cannot be won without filling a step is filled. The bot must compare the room after the fill with the room it is in for ever, not with the room before. Both rooms close within a sane turn count on the seeds the trace names; the turn-60 guard in frames stays as a guard and never fires on the trace's runs.
3. Resting and the day: the run policy values a day off by what the next fights will cost at this health against what Study and the Fence buy, so it Rests when it must and takes an elite when it can pay. Show the Rest rate by health band, the elite routes' Act 1 survival before and after, and that the every-elite and ready routes stop dying of attrition where a rest would have saved them.
4. The owner's claims, as lab questions, not as hand-set weights: say whether Train of Thought over Index Cards and The Fix Is In's upgrade over Gumshoe's hold on paired seeds with an interval, and if they do, find what feature the policy lacks (draw that finds the engine, a power's upgrade) and add the feature, not the card's name.
Rules for this unit: the bot's play changes, so the trace re-records: say so, re-record both tunings at the end (extra loose takes long: use the worker lock's grant, at most 2 workers, and start it only when everything else is done), and name every recorded item whose result moved. Tune nothing in the game: this unit changes players only, and a number in content that looks wrong is reported. Report, on Hard, confirm seeds, both tunings, before and after: the expert's Act 1 survival and whole-run win rate, each named line's, rests a run, elites a run, and the share of runs capped.` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`wave4b:${u.id}`, `${HEAD}

${u.task}

Finish by running your unit's check as BUILD.md words it and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: u.model, schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('wave4b:integrate', `${HEAD.replace('one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists', 'you are the integrator for this wave (BUILD.md section 0); the builders have finished. You may write any path the integration needs')}

Your task: integrate what the builders left uncommitted in ${T}. The rule above against committing does not apply to you: you commit, one commit per unit, adding paths by name, and push the branch (git push -u origin yard-w5); you do not push to yard-trunk, the maintainer merges. You may edit yard/package.json, the workspace file and the loops' step lists, and run pnpm install. You may run pnpm game at 4 workers.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 900)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Not run: ${cut(x.r.not_run, 500)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < UNITS.length ? 'Units with no result (stopped): ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Leave their files uncommitted and untouched, and list them.' : ''}

1. Read git status and sort every changed path to its unit; a path no unit owns is a finding. Add the script lines and loop steps asked for; pnpm install.
2. For each unit, rerun its check yourself as BUILD.md words it, and plant one fault of your own choosing per unit that its check must catch (then remove the plant): a check that stays green on your plant is a defect to fix or report. Fix small defects at their cause with a regression test; report large ones.
3. Fetch and merge origin/yard-trunk into this branch first (the second game's stages commit there; take the trunk's side for anything under yard/games/delve, yard/runs/delve and docs/yard/delve). pnpm game green at the merged head (4 workers) and inside its budget, with a bench reading beside the timing, for four-dollars, anchor, probe and delve. Run the harness steps of pnpm game:soak directly (the stage tests, the dry run, lanes-run and machine). The trace was re-recorded by Q4a: run the trace gate on loose and see it identical to the new record; run pnpm sim:coverage (0 stalemates, and say the capped count). yard ledger check exits 0 and prints its pending count. Write the result to ${T}/yard/notes/harness-wave-4b.md: per unit, what exists, what its check proved, what is open; each ask of the second game with answered, declined or left; the players' numbers before and after; and a section 'For the second game' with the commands the maintainer now runs (the regate, the references record, the stop page).
4. Commit per unit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ })
