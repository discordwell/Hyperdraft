export const meta = {
  name: 'yard-x5-client-shell-study',
  description: 'YARD harness unit X5, study only: what in the browser client belongs to every game and what belongs to the first game, and the plan to split it so a second game with a different fight and a different run layer gets a playable client; no code changed',
  phases: [
    { title: 'Study', detail: 'one reader of the client, one plan' },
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


// ---- yard-55: X5 (the client shell for a second game), the study. Read only, on the trunk's checkout.
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-trunk`

const out = await unit(() => step('x5:study', `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its browser client (yard/packages/client: React with a PixiJS stage) was built for the first game (id four-dollars, film noir). A second game is being built by the harness right now (id delve, The Buried Sun: an original block-world deckbuilder; yard/games/delve, docs/yard/delve/story/synthesis.md, the style packet in ${W}/yard-trunk-lanes/graphics/docs/yard/delve/style/packet.md with composed screens under art-runs/yard-delve/style/print/screens/), and the owner said on 2026-12-08 he wants to play it next. Its fight will not be the first game's (no symbols mechanic; the leading draft has no energy: cards are set into slots on a bench and fire left to right; the mechanic stage T3 decides within hours), and its run layer is not a calendar of days: the player digs their own tunnels down through a cross-section of blocks. The harness's stage T7 (the slice) needs a client that can draw the second game, and its six screen checks today read only the first game's client (loops/facts.ts CLIENT_GAME; they fail "examined 0" on delve). Unit X5 in ${T}/docs/yard/harness/BUILD.md is that work: read its row, DESIGN.md's sections on the client and on the mechanic contract (6.1, X4), and yard/notes/harness-HA2.md's look-ahead table.

Your task: study and plan. You change no code. Work read-only in ${T} (the trunk's checkout; never write there except your two files below; never git stash, reset, clean or rebase). Three runs are changing the client on other branches and will merge soon (the story rewrite: intro, office and end screens, wiki; one tuning: the new-run screen's selector; the site: one settings switch and a build-time endpoint), so the plan must say which files it touches and in what order to keep those merges small. Deliverable: ${T}/yard/notes/x5-shell-plan.md and your notes ${T}/yard/notes/x5-shell.notes.md (leave both uncommitted; the maintainer commits).

1. Census: every file under packages/client/src (and its scripts, public folder, tests and the loops that drive it: loops/gfx.ts, gfx-input.ts, frames.ts, resize.ts, facts.ts; harness/checks/screen), sorted into: the shell (true for any game: boot, save and schema, settings, audio, the stage's clock, motion, rig and effects, a figure, a card's frame, tooltips, the keyword glossary, the wiki build, the run recorder, resizing, input, the store's plumbing); the first game's (its screens, its skin, its words, its run layer, its fight furniture, its symbols); and mixed files, with for each mixed file the lines that name the first game or assume its fight's turn or its run layer. Count lines in each pile.
2. What a game must supply for the shell to run it: write it as an interface (types and one paragraph each), covering the views (title and new run, the run layer, the fight's table, rewards, shop or services, rest, story panels, the ending), the skin (tokens, fonts, frames, the art catalog), the store's game slice (view models derived from engine state through the mechanic contract, never engine internals), the input a view may send, the frames the graphics loop photographs and the facts the screen checks read. Say where the first game's client already has this seam and where it must be cut.
3. The second game's needs against it, as far as its story and style fix them today: a dig-grid run layer in cross-section, a home that grows one thing an act, a fight with a bench of slots (or whatever T3 picks: design so the fight's table is the game's own view, with the shell giving cards, figures, intents, statuses, tooltips and motion), block terrain drawn in code, no flame, the print finish.
4. The plan, as ordered steps each ending green (pnpm game, pnpm gfx, gfx:input on the first game unchanged: its pictures byte-equal or the diff explained): first the moves that change no behaviour (the first game's files into its own folder, loaded through the manifest), then the seams, then a second game's stub views proving the shell (the scaffold's stand-in game drawn end to end: title, a run layer, one fight, a reward), then the loops and screen checks reading any game (frames recorded per game, facts per game). For each step: files, risk, how it is proven, and its size in hours for one builder. Name what T7 for delve needs at the least (the shortest set of steps that lets the harness draw and check delve's slice) and what can follow later.
5. Risks and choices the maintainer must make, each with your recommendation: one client package with game folders, or a package a game; how saves and the schema version work across games on one site (each game under its own path); how the wiki and the recorder name the game; what happens to the first game's id change to noir.`, { phase: 'Study', model: 'opus', schema: S({ census: ARR, interface: ARR, second_game: ARR, plan: ARR, least_for_T7: ARR, choices: ARR, open: ARR, files_written: ARR }) }))

return finish({ out })
