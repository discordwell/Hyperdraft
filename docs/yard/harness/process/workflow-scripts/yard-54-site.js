export const meta = {
  name: 'yard-site-and-stat-capture',
  description: 'The hosted roguelike shelf: every playable YARD game listed and picked from one page, every run played there recorded without a name, and a tool that reads the records back as numbers; the trunk joined into main so the site builds the current game; built, independently checked, not deployed',
  phases: [
    { title: 'Study', detail: 'what the site serves today, the join of the trunk into main, the design' },
    { title: 'Build', detail: 'shelf from manifests, the run-log endpoint, the stats reader, the build script' },
    { title: 'Check', detail: 'independent: the image run locally, runs posted and read back, abuse cases, push' },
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


// ---- yard-54: the hosted shelf and stat capture, in the worktree yard-site (branch yard-site, from main's line)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-site`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT's site has a "roguelike shelf" (frontend/src/pages/Shelf.tsx, frontend/src/roguelike, src/server/roguelike.py, scripts/roguelike/build-yard.sh, deploy.sh; production is a Docker image on a rented box, deployed by deploy.sh from origin/main) that serves one YARD game, the first (id four-dollars), as a static build at /roguelike/four-dollars/. The owner said on 2026-12-08 (${MAIN}/docs/yard/BRIEF.md 5.19; quoted here, binding):
> I like the regular and hard selections so just tune it a bit and get stat capture ready. If other people play it on the site, I want to have it hosted and I want to have Minecraft hosted so that you can select either one and then we'll make some more games.
("Minecraft" is his name for the second game: id delve, The Buried Sun, an original block-world deckbuilder now being built by the harness; it has no playable client yet.) The maintainer's reading: the shelf lists every YARD game that can be played, found from the games' manifests and builds and never from a list written by hand, and a visitor picks one; a game appears the day its build exists, with no change to the site's code; every run played on the hosted site is recorded without a name; a tool reads the records back as numbers a designer tunes from; more games will follow, so nothing names a game. The game's own client already records a run and sends it (BRIEF 5.13; yard/packages/protocol's RunLogChunk; yard/tools/play-server/handler.ts is the handler "the local play server, the client's dev server and a hosted site mount"); what is missing is the hosted side and the reader across many players.

Where: the git worktree ${T} (branch yard-site, cut from the head of main's line; large card-art folders are left out of the checkout). The YARD code on main is old: the current game lives on the branch yard-trunk (436 commits ahead of the fork point; main is 23 ahead, mostly documents, art and recorded runs). Joining the two is part of this work. Three other runs will keep merging into yard-trunk (the story rewrite, the players, one tuning for the first game) and a second game is being built there: so the join must be repeatable (a merge the maintainer runs again later), and you keep out of yard/packages/client's screens, the sim and the content. Never run git stash, reset, clean or rebase; never push to main or yard-trunk (push your branch: git push -u origin yard-site); never deploy, never ssh to a server, never touch DNS: the maintainer deploys. Read docs/design/brand.md before any text a visitor reads. The repository is public: no keys, tokens, hostnames or addresses in anything you write. No GitHub-hosted CI. The machine is shared with four other runs: at most 2 workers for anything heavy; close every browser, container and server you start. Every real defect gets a regression test. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

phase('Study')
const study = await unit(() => step('site:study', `${HEAD}

Your task: join the trunk into this branch, then study and design. Notes file: ${T}/yard/notes/site.notes.md. Deliverable: ${T}/docs/yard/site/DESIGN.md, committed and pushed.

1. The join: git fetch origin yard-trunk and merge it into this branch. Expect conflicts under yard/ and docs/yard: take the trunk's side for code under yard/ (but keep main's yard/playtests/runlogs, its art-runs and its docs/yard/BRIEF.md, docs/yard/noir, docs/yard/delve/research and docs/yard/harness/process, which main holds newer), and say for each conflicted path which side won and why. pnpm install in yard/, pnpm game green (2 workers). Write the two commands the maintainer runs to repeat the join later.
2. What the site does today: how deploy.sh and build-yard.sh build the game and from which ref, what the image holds, how src/server/roguelike.py serves a game and its art, what the shelf page shows and where its list of games comes from, what the client sends to /runlog and when (the recorder, its chunking, its ids, offline behaviour), what handler.ts does with it, and where a hosted run would have to be written for it to survive a redeploy (the compose file's volumes).
3. The design, for the maintainer to read in ten minutes:
   - The shelf: the list of games is data written by the build (one entry a game from its manifest: id, title, hook sentence, a cover picture, the difficulties it offers, its build's commit and date), read by the shelf page; a game with no build is not listed; build-yard.sh builds every game whose manifest says it has a client, not one named game. The first game's id will change from four-dollars to noir in a later unit: an old path must keep working (a redirect), and a visitor's saves must survive it; say how, without building the rename.
   - Stat capture: the endpoint on the hosted server (the Python server takes the POST, or a small node service beside it runs handler.ts as it is: choose on the evidence, the fewest moving parts that reuse the protocol's own parser, and say why), with: a size cap a request and a run, a cap on runs a day and on disk in total with the oldest pruned or new ones refused (say which), a rate limit that does not store an address, validation by the protocol's schema so junk is refused, the build's content hash in every record so a run is always read on the build that wrote it, storage on a volume outside the image, and no personal data at all (no address, no user agent beyond a coarse device class if the recorder already sends one, no cookie; a random id a browser, which the client already makes). The player is told once, plainly, that runs are recorded without a name to tune the game, with a switch in Settings that stops it: words by brand.md, shown to the maintainer in the design for the owner's eyes.
   - The reader: yard runs report (or the name that fits the harness's commands), from a folder of recorded runs across many players and builds: runs, wins and abandons by game, build, difficulty and act; where runs end (fight, day, HP); the cards and relics taken and passed with pick rates and win rates beside the expert's choices on the same states; biggest turns; time a run and a turn; input device and screen size as the recorder has them; each number with its count, and nothing printed from fewer than a stated number of runs. It reads a run on the build that wrote it (yard owner-runs already does this for one player: reuse it). Output as text and JSON, and one static HTML page the maintainer can open.
   - Fetching: one command that copies the hosted records to this machine for the reader (the maintainer runs it; it reads the host from deploy.sh's own configuration, never from a file you write).
   - The test plan: the image built and run locally, a real browser plays a run against it, the records land, survive a restart of the container, and read back; the abuse cases (oversize, junk, a flood, a run replayed, a full disk) each refused as designed.`, { phase: 'Study', model: 'opus', schema: S({ join: ARR, today: ARR, design: ARR, endpoint_choice: STR, notice_words: STR, test_plan: ARR, open: ARR, commit: STR }) }))

phase('Build')
const build = study && await unit(() => step('site:build', `${HEAD}

Your task: build the design. Read ${T}/docs/yard/site/DESIGN.md and ${T}/yard/notes/site.notes.md first; append to the notes and continue from them if a build has started. First repeat the join if origin/yard-trunk has moved.

The design's summary: ${cut(study.design, 3500)} Endpoint: ${cut(study.endpoint_choice, 500)} Notice: ${cut(study.notice_words, 400)} Open: ${cut(study.open, 600)}

1. The shelf from data: the build writes the games' list; the shelf page reads it; build-yard.sh builds every game with a client; tests on a scratch tree with two games and with a game that has no client (the frontend's own tests and the script's).
2. The hosted run-log endpoint with every limit in the design, each limit with a test; storage on a volume in docker-compose.prod.yml; the client pointed at it when built for the site (an environment value at build time, as VITE_YARD_HOME is), the one-time notice and the Settings switch (the client's settings screen is another run's ground: make the smallest change there, and say exactly which lines).
3. The reader and the fetch command, with tests on recorded fixtures: use the owner's three real runs in yard/playtests/runlogs as one fixture set and generated bot runs as another.
4. deploy.sh and the Makefile carry what the new pieces need (the volume, the build of every game, a check after deploy that the shelf lists the games and a test record round-trips), still deploying from origin/main; change nothing that would deploy.
5. Prove it locally: build the image (or the server without Docker if the disk is short: say which), serve it, play part of a run in a real browser at the served path, see the records on the volume, restart, read them back with the reader. pnpm game green; the Python tests you touched and scripts/ci_quick.sh if the server changed (say what you ran). Commit as you go and push.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, limits: ARR, client_lines: STR, proved: STR, tests: STR, deploy_changes: ARR, open: ARR, commit: STR }) }))

phase('Check')
const check = build && await unit(() => step('site:check', `${HEAD}

You are the independent checker. You did not build this. Report: ${T}/docs/yard/site/CHECK.md (commit and push). Notes file: ${T}/yard/notes/site-check.notes.md.

What the builder says: ${cut(build.built, 2200)} Limits: ${cut(build.limits, 1200)} Client lines: ${cut(build.client_lines, 300)} Proved: ${cut(build.proved, 600)} Deploy changes: ${cut(build.deploy_changes, 800)} Open: ${cut(build.open, 600)}

1. Run the whole thing yourself as a visitor would meet it: the server as production runs it, the shelf page in a real browser by mouse, pick the game, play through at least two fights on Regular and abandon, start another on Hard; then read what was recorded and say whether a designer could tune from it. A second game: make a scratch game with a client build (copy the first under another id in a temporary tree) and see the shelf list both with no code changed.
2. Attack the endpoint: oversize bodies, junk that almost parses, another build's hash, a thousand runs in a minute from one client, a replayed chunk, a chunk for a finished run, a path that tries to leave the folder through the run id, the disk cap reached. Each must end as the design says and none may store an address or write outside the volume. Read the stored files and the server's logs for anything personal.
3. Plant a fault in each of: the games' list (a game with no build listed), a limit, the hash check, the reader's small-count rule, the notice's switch (recording continues after it is off). A check that stays green is a defect: fix small ones with a test, report large ones.
4. Read deploy.sh's diff line by line as the person who will run it against the live box: what it does on a first deploy with no volume yet, on a disk that is nearly full, when the build of one game fails (the other must still ship or the deploy must stop before the old site is replaced: say which is true), and how to go back. Do not deploy.
5. Repeat the join if origin/yard-trunk has moved; pnpm game green; the frontend's tests; scripts/ci_quick.sh. Push the branch.
Say plainly, for the maintainer: is it safe to merge into main and deploy, the exact commands in order, what the owner will see at the site's address, and what is left.`, { phase: 'Check', model: 'opus', schema: S({ visitor: STR, attacks: ARR, plants: ARR, defects: ARR, deploy_read: ARR, loops: STR, safe_to_deploy: STR, commands: ARR, open: ARR, commit: STR }) }))

return finish({ study, build, check })
