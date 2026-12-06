export const meta = {
  name: 'hyperdraft-front-door',
  description: 'HYPERDRAFT: a front door where a visitor first chooses Draft or Roguelike, a shelf of roguelike games with Four Dollars (the YARD detective game) on it, the game hosted on the site so visitors can play it, a YARD check on GitHub, all proven in a local container; then an independent look as a first-time visitor and its fixes. No deploy.',
  phases: [
    { title: 'Build', detail: 'front door, shelf, hosting, YARD check', model: 'opus' },
    { title: 'Look', detail: 'a first-time visitor in the local container, then fixes', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/hd-front'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT (the site at hyperdraft.discordwell.com: a FastAPI server in src/server and a React SPA in frontend/, deployed as one container by deploy.sh) has so far been a place to play trading card games against bots: a lab-styled home with an engine rack. Its owner is now also building roguelike deckbuilders with a harness called YARD (yard/: a TypeScript pnpm workspace; the first game, Four Dollars, a film noir detective roguelike, is a static browser client in yard/packages/client whose whole engine runs in the page), and said on 2026-12-06: "I would like visitors to be able to see yard. I would like them to be able to play Our detective game. We're going to make more games too by the way. I want you to update the UI for allowing them to play draft or roguelike. At the beginning". So: a visitor arriving at the site first chooses Draft (everything the site does today) or Roguelike (a shelf of YARD games, Four Dollars the first, more to come), and can play Four Dollars on the site.

Read before anything: docs/design/brand.md (binding: HYPERDRAFT in caps; the pitch; the lab is the meta-frame and each game keeps its own identity once you are in it; the copy guardrails), the repo's CLAUDE.md, frontend/src/pages/Home.tsx and frontend/src/components/lab/, src/server (how the SPA is served), Dockerfile, .dockerignore, docker-compose.prod.yml, deploy.sh, Makefile (seed-art), yard/README.md, yard/loops/README.md, yard/packages/client/README.md and its vite config and scripts/sync-art.ts (how the client gets its art).

Where: the git worktree ${ROOT} (branch \`hd-front\`, a full checkout with LFS files left as pointers; frontend and yard dependencies installed). Other runs work in other worktrees on YARD's game: never touch them or ${MAIN}. Never run git stash, reset --hard, clean, rebase or push, and never run deploy.sh, ssh to the server, or change anything on GitHub: the maintainer deploys after reading your work. Commit as you go on \`hd-front\`. Keep progress in the notes file your task names (append; continue from it if it exists). Do not write claudepad.md. A browser your tools open is closed when the tool ends.

Facts already settled: the owner's GitHub Actions minutes are blocked for private repos but this repo is public, so a workflow on GitHub-hosted runners runs free; the existing ci.yml is disabled and the maintainer will turn it back on. YARD's pictures are in Git LFS under art-runs/yard-noir (the frozen set the game ships with is a folder under art-runs/yard-noir/final/, for example B-frozen-acts); git archive and this worktree hold only LFS pointers for them, and the real files are on disk at ${MAIN}/art-runs/yard-noir/final/ (read-only to you).`

const result = await unit(async () => {
  phase('Build')
  const build = await step('front:build', `${HEAD}

Your task: build it. Notes file: ${ROOT}/docs/design/front-door.notes.md.

1. The front door. Design first, in the notes: what a first-time visitor sees, the one choice it asks (Draft or Roguelike), how each is described in the brand's voice without leading with engine internals, and how a returning visitor gets back to where they were. Build it in the lab frame (frontend/src/components/lab, the lab tokens and type), keeping every start-game path the home page has today working exactly as it does (its tests stay green). Draft leads to today's engine rack. Roguelike leads to a shelf of roguelike games read from one small registry (one entry per game: id, title, a line, its cover picture, where it is played, and its state, for example "in development: Act 1 being tuned"), so the next YARD game is one entry; Four Dollars is the only entry now, with a cover cut from its own art. Phone width works. HYPERDRAFT in caps.
2. Four Dollars on the site. Serve the YARD client's build at a stable path (for example /roguelike/four-dollars/) from the same container: a build stage in the Dockerfile for the yard workspace (its Node and pnpm versions, its lockfile), the server serving the built files, and the client working under that path (relative assets, its own wiki and audio, saves in the visitor's browser). Its pictures: the container build sees no art (git archive gives LFS pointers), so follow the site's existing pattern for card art (hydrated on the host by \`make seed-art\` via Git LFS and bind-mounted into the container, see docker-compose.prod.yml and the Makefile) or a better one you can justify; say which frozen art folder it serves and how changing it later works. The game keeps its own identity (skin B, its own title screen); add one quiet way back to HYPERDRAFT that does not break its look.
3. A YARD check on GitHub: a new workflow (for example .github/workflows/yard.yml) that runs YARD's gameplay loop (\`pnpm game\` in yard/) on pushes and pull requests that touch yard/, on GitHub-hosted runners, with the Node and pnpm versions the workspace needs and dependency caching. Do not edit ci.yml. You cannot run it on GitHub: run the same commands from a clean clone of this branch on this machine to prove them.
4. Prove it locally, once: build the production image (\`make docker-build\` or the Dockerfile directly) and run it with the art folder bind-mounted as production would, then in a real browser: the front door, both choices, the shelf, Four Dollars from the shelf to its first case and one turn played, its way back, a reload that keeps the save, and one existing card game started from Draft. Photograph each at 1440 by 900 and 390 by 844 into ${ROOT}/docs/design/front-door-shots/. Tear the container down when done.
Finish with the frontend's tests and build, YARD's \`pnpm game\` and \`pnpm gfx\` green (YARD_ART_OUT=${MAIN}/art-runs/yard-noir/final/B-frozen-acts), and commit. Report what you built, the decisions (with the art one), what deploy.sh and the server will need on the next deploy (exact commands), and what is left.`,
    { phase: 'Build', model: 'opus', schema: S({ built: ARR, decisions: ARR, deploy_steps: ARR, shots: ARR, left: ARR, tests: STR, commit: STR }) })

  phase('Look')
  const look = await step('front:look', `${HEAD}

Your task: an independent look, as a first-time visitor and as the person who will deploy it, without trusting the builder. You fix nothing. Report: ${ROOT}/docs/design/front-door-look.md (commit it).

What the builder says: ${cut(build.built, 2000)}; decisions ${cut(build.decisions, 1500)}; deploy steps ${cut(build.deploy_steps, 1500)}; left ${cut(build.left, 600)}.

1. Build and run the production image yourself as the builder says production runs it, with the art mounted. As someone who has never seen the site, at 1440 by 900 and at phone width: is the first choice clear, does each path lead somewhere that works, does the shelf make you want to play, does Four Dollars load fast enough and play a whole first case, does its way back work, does anything read as unfinished, any console error, any word that breaks the brand guide. Also: the site's existing card games still start from Draft.
2. Deploy safety: read the Dockerfile, compose, Makefile and deploy.sh changes against deploy.sh as it is and against yard/notes and the repo's memory of deploy traps (a deploy that builds an old image while the health check still answers): will the next \`deploy.sh\` build this, serve the game with its art, and keep everything that works today working? What could fail on the server that did not fail here (Docker build context, LFS hydration, disk, the bind mount's path, cache headers)?
3. The YARD workflow: would it pass on a clean GitHub runner (versions, caching, the commands, anything that needs a file LFS holds)?
Return the defects worst first and whether it is safe to deploy.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, defects: ARR, safe_to_deploy: STR, commit: STR }) })

  const fix = await step('front:fix', `${HEAD}

Your task: fix what the look found. Notes file: ${ROOT}/docs/design/front-door.notes.md (append). The look's report: ${ROOT}/docs/design/front-door-look.md. Its defects, worst first: ${cut(look.defects, 6000)}. Its deploy verdict: ${cut(look.safe_to_deploy, 1500)}.

Fix each at its cause, rebuild and rerun the image once to show the fixes, then the frontend's tests and build and YARD's \`pnpm game\` and \`pnpm gfx\`, and commit. Report what is fixed, what is left, and the exact deploy steps for the maintainer.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, deploy_steps: ARR, tests: STR, commit: STR }) })

  return { build, look, fix }
})
return finish({ result })
