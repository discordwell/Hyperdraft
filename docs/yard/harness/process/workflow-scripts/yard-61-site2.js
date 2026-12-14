export const meta = {
  name: 'yard-site2',
  description: 'The roguelike site, second unit: recording that stops when switched off, the recording notice, the run reader split by difficulty and by fight and safe against forged runs, the shelf under the first game\'s new title with room for a second game on the shell; built on the trunk and on main\'s line side by side, then joined and checked independently as a visitor on a local copy of the production image',
  phases: [
    { title: 'Build', detail: 'two builders: the trunk side (yard/), main\'s side (the site)' },
    { title: 'Check', detail: 'independent: joined, a local production image, played as a visitor, plants' },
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


// ---- yard-61: SITE2, in two worktrees: yard-site2 (branch yard-site2, from the trunk) and yard-site2-main (branch yard-site2-main, from main's line)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TT = `${W}/yard-site2`
const TM = `${W}/yard-site2-main`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD builds roguelike deckbuilders; its games are hosted on the HYPERDRAFT site under /roguelike (a shelf that lists each game with a pinned release, a play page per game, a hosted service that records every run without a name, and a reader, pnpm yard runs, that turns the fetched records into numbers). The owner asked for this on 2026-12-08 (${MAIN}/docs/yard/BRIEF.md 5.19, binding): "get stat capture ready. If other people play it on the site, I want to have it hosted and I want to have Minecraft hosted so that you can select either one and then we'll make some more games." The first unit built and checked it (${MAIN}/docs/yard/site/DESIGN.md and CHECK.md: read both whole; CHECK.md's "Open" table and "What is left" are this unit's list). Since then the first game became Her Mark (its id is still four-dollars; a later harness stage renames it to noir), a client shell any game can use landed on the trunk with its own run recorder (yard/packages/shell; docs/yard/harness/X5-shell.md; yard/notes/harness-X5b-check.md), and the second game (id delve, The Buried Sun) will have a client on that shell within a day. This unit closes what stands between that and a deploy the maintainer can run without the owner (5.20: both games are carried to the end without waiting for him).

Two worktrees. The trunk's side is ${TT} (branch yard-site2, cut from origin/yard-trunk: everything under yard/). Main's side is ${TM} (branch yard-site2-main, cut from main's line, which holds the trunk joined at an older head: the site outside yard/: frontend/, src/server, scripts/roguelike, deploy.sh, Dockerfile, compose files, docs/yard/site, docs/design/brand.md). Each builder works in one and never writes the other. Run yard commands from a worktree's yard/ folder (pnpm is installed in both). Commit as you go with paths named and push your branch (git push -u origin <branch>). Never run git stash, reset, clean or rebase. Never touch yard/harness's stage runner, yard/games/delve, yard/runs, the anchor game, or anything under ${W}/yard-trunk and ${W}/yard-trunk-lanes. Do not deploy, and do not reach the production host at all: everything is proved on this machine. The machine is shared with several other runs, and the machine's worker lock is often held by long simulations: use at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. Read ${MAIN}/docs/design/brand.md before writing any word a visitor reads. The repository is public: no keys, tokens, hostnames or addresses in anything you write. Write plainly. Close every browser, server and container you start. Append progress to your notes file as you go and continue from it if it exists.

The words that tell a player runs are recorded were proposed to the owner on 2026-12-08 and he has not answered; by 5.20 the maintainer decides them and reports it, and they stay easy to change: use the three lines of DESIGN.md 4.4 as written, except the Settings line's last sentence, which must be true of what the code does once this unit lands ("Off: nothing is recorded or sent."). Mark each in code with a comment dated 2026-12-08 saying they are the maintainer's words awaiting the owner's, never in player text.`

phase('Build')
const [trunk, site] = await Promise.all([
  unit(() => step('site2:trunk', `${HEAD}

Your part: the trunk's side, in ${TT}. Notes file: ${TT}/yard/notes/site2-trunk.notes.md.

1. RECORD RUNS off stops recording, in both clients (the first game's yard/packages/client and the shell's recorder in yard/packages/shell/src/session/record.ts): while it is off nothing of the run is kept for sending, and switching it back on mid-run sends nothing of the part played while off (decide, and say, whether a run switched back on mid-way is recorded from that point as a partial run that the reader counts apart, or not at all: the reader must never count a run with a hole as a whole run). The first-run notice and the Settings line carry the words above, in both clients, from one place each. Tests in both clients; the first game's frozen-page pictures change only where the words changed (say which).
2. The reader, pnpm yard runs (yard/harness/cmd/runs.ts, harness/run/site-runs.ts): a table per fight (encounter id: times met, won, health lost, turns, the cards played most, deaths there) and every table split by difficulty, for any game whose runs it reads, a shell game's included (take the game from each run's header, replay through that game's engine as sim:runlog now does; a game the checkout cannot replay is listed with its count and the reason, never dropped silently). Runs are handed only to the builds the fetched builds.jsonl names; a header naming any other commit is counted as refused with the reason. One-run-once folds among the runs that replayed, never before. A run that says it is partial is counted apart.
3. The hosted service (yard/tools/play-server/hosted.ts, handler.ts): a header's keys are an allowlist (an unknown key refuses the chunk); nothing is appended after a footer; the limits of the first unit stand. Its tests, and the first unit's check tools (yard/notes/site-check-tools/) still pass.
4. A second game's storage: the shell namespaces every key a game keeps in the browser (save, player id, runs, outbox, settings) by the game's id from its manifest, and the site's build check (find it from DESIGN.md 3.3) refuses two games that would share any key, not only the save key. Prove it with the two fixture games the shell has (the stub and the bench) built side by side into one site folder.
Finish: tsc clean, the tests of what you touched, pnpm game for the first game at 2 workers green, fetch and merge origin/yard-trunk, push. Say exactly what main's side and the checker must know.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, record_off: STR, reader: STR, service: STR, storage_keys: STR, for_main_side: ARR, not_run: ARR, open: ARR, commit: STR }) })),
  unit(() => step('site2:main', `${HEAD}

Your part: main's side, in ${TM}. Notes file: ${TM}/docs/yard/site/site2-main.notes.md. First bring the worktree to the trunk as it stands: git fetch, merge origin/yard-trunk into this branch by the rule of ${MAIN}/docs/yard/site/DESIGN.md section 1 (code under yard/ takes the trunk's side; runs, art-runs, notes, docs/yard/BRIEF.md, docs/yard/noir and docs/yard/harness/process keep main's), pnpm install in yard/, and say what the join brought.

1. The shelf under the new title, from the game's own data: the row and the front door's plate read the title and the line from the release's manifest (Her Mark; the line "Harrow, 1931. A laundress who can't read brings an ex-cop the paper that sold her daughter. His name is on it. A noir detective deckbuilder."), with no title or hook written in the frontend's source. Find every place outside yard/ that still says the old title or hook (frontend, scripts/roguelike, tests, Dockerfile, compose, deploy.sh, Makefile, the cover image's name and its maker) and change each, except the path /roguelike/four-dollars/, which stays until the id is renamed: prepare the rename so that it is one data change and add the redirect route now, tested, so the old path will answer with a redirect to the new one the day the id changes (the path has shipped).
2. A second game on the shelf: build-yard.sh and the server build and mount a game whose client is on the shell exactly as one with its own client (the manifest's client is a folder or a module: yard/packages/core's clientOf says which; the shell's build is pnpm client:build --game <id>), with its own art folder, wiki or none, variants or none, and its run log route. Prove it with a fixture: a second pinned game built from the shell's stub at the trunk's head, in the local site (scripts/roguelike/local-site.sh), listed, played to an ending, its run recorded by the service and read back. Then take the fixture's pin out again: only real games are pinned on main.
3. The art mount: the first game's pictures are served from the folder the pin names; a fix on the trunk moved the three places that name it to final/B-frozen-story3 (compose, Makefile, deploy.sh). Check all of them agree after the join, that the folder on main holds every file the pinned build asks for, and that deploy.sh's own check would fail if they disagreed. Say plainly what the maintainer runs before the deploy (the seed step, and in what order).
4. deploy.sh's step 5 hung twice on this machine in the first unit's check (docker compose up -d --build, after both images were built). Find the cause if it can be found here in an hour; else make the step safe: build first, then up without --build, each with a time limit and a clear message, so a hang never leaves the maintainer guessing whether the old site is still up. Prove the script's path on the local site, never on the host.
5. The words: the shelf row's line as above; docs/design/brand.md says the three lines are the maintainer's, awaiting the owner's.
Finish: the frontend's tests, tests/test_server_roguelike.py, scripts/ci_quick.sh (list failures that main already had, apart), the local site up and down clean. Push. Say exactly what the checker must know.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, joined: STR, shelf: STR, second_game: STR, art_mount: STR, deploy_step: STR, before_deploy: ARR, not_run: ARR, open: ARR, commit: STR }) })),
])

phase('Check')
const check = trunk && site && await unit(() => step('site2:check', `${HEAD}

You are the independent checker. You built none of this. Work in ${TM} (main's side); report: ${TM}/docs/yard/site/CHECK2.md, commit and push yard-site2-main. Notes: ${TM}/docs/yard/site/site2-check.notes.md.

The trunk's side says: ${cut(trunk.built, 1500)} Record off: ${cut(trunk.record_off, 500)} Reader: ${cut(trunk.reader, 500)} Service: ${cut(trunk.service, 300)} Storage keys: ${cut(trunk.storage_keys, 300)} For main's side: ${cut(trunk.for_main_side, 600)} Open: ${cut(trunk.open, 400)}
Main's side says: ${cut(site.built, 1500)} Shelf: ${cut(site.shelf, 400)} Second game: ${cut(site.second_game, 400)} Art mount: ${cut(site.art_mount, 300)} Deploy step: ${cut(site.deploy_step, 400)} Before deploy: ${cut(site.before_deploy, 500)} Open: ${cut(site.open, 400)}

1. Join: fetch, merge origin/yard-site2 (the trunk's side) and origin/yard-trunk into yard-site2-main by the join rule; pnpm install; pnpm game for the first game at 2 workers.
2. The production image on this machine (scripts/roguelike/local-site.sh up), with the first game pinned at the joined head for the test (say so; restore the pin after), and as a visitor in a real browser with no test hooks: the front door, the shelf, the row's words, Play, the notice on the first new-run screen, a run played some way; then RECORD RUNS off in Settings, play on, on again, finish or abandon: read the service's files: is anything of the part played while off there? Run the reader on them: is that run counted as whole?
3. Forge against the reader and the service: a header naming a real commit that is not in builds.jsonl; a longer copy of a real run; a header with an extra key; lines after a footer; two games sharing a storage key in the build. Each must be refused or counted apart with its reason. A check that stays green on a forgery is a defect: fix small ones with a test, report large ones.
4. The second-game fixture: pin the shell's stub for the test, see it on the shelf beside the first game, play it to an ending, read its run with the reader split by difficulty and by fight; unpin.
5. The deploy script's steps on the local site with a planted hang (a compose command that never returns): does the script stop with a message that says whether the old site is still up? The old path's redirect, with the id changed in a scratch copy.
Write CHECK2.md for the maintainer: safe to deploy or not; the exact commands in order (the join, the pin, the art seed, the deploy, the checks after, the fetch of runs and the reader); how to go back; what a visitor will see; what is left.`, { phase: 'Check', model: 'opus', schema: S({ joined: STR, visitor: ARR, record_off: STR, forgeries: ARR, second_game: STR, deploy: STR, defects: ARR, safe_to_deploy: STR, commands: ARR, open: ARR, commit: STR }) }))

return finish({ trunk, site, check })
