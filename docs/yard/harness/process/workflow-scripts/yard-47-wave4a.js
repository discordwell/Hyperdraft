export const meta = {
  name: 'yard-harness-wave-4a',
  description: 'YARD harness, two units a second game needs: words, statuses and small sets moved from the engine to the content pack (X3), and the art catalog and job list read from a game\'s own tables (M2), built side by side in their own worktree, then integrated, rechecked with planted faults and pushed',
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


// ---- yard-47: harness wave 4a in the worktree yard-w4: X3 (words as data), M2 (art from the game's tables), then the integrator
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-w4`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders (first game: Four Dollars, film noir). The owner asked for the harness itself: tools, checks and stage scripts with which a session, given a theme in a sentence, builds a complete, good game with no help. The design is decided: ${D}/DESIGN.md. The build plan is ${D}/BUILD.md: read its section 0 (how a unit reads; its rules bind you) and your own unit in section 3 in full, then the DESIGN.md sections your unit cites. The owner's words are in ${T}/docs/yard/BRIEF.md (5.10 to 5.15 the newest).

Where: the git worktree ${T} (branch yard-w4, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed). The trunk is now one head: the client, three acts, the strategy lab, the wiki, and the gameplay retune with its two named tunings (loose and extra loose, chosen as a variant) all joined. A second game has been started by the harness (yard/games/delve and yard/runs/delve: an original block-world deckbuilder at its story stage; its stages work in lanes beside the trunk's checkout): never write under yard/games/delve or yard/runs/delve, and remember your unit exists so that game can use the engine, the text and the art tools without naming the first. Other work will merge with yours soon and touches these places, so keep out of them unless your unit needs them: the first game's story strings and its title are being rewritten (packages/content-noir's story folders, the client's intro, office and end screens, the id four-dollars), and the stage's motion (packages/client/src/stage). Already on the trunk from earlier units (read yard/notes/harness-wave-1a.md, 2a, 3a, 3b, 3c, 3d and harness-wave-new.md first): the yard command and the check record (harness/bin/yard.ts, harness/cmd, harness/checks/{types,registry}.ts, harness/run/verdict.ts; yard check, yard ledger check, yard marks, yard status), the ledger as data (harness/ledger/rows.json; harness/targets.ts), the reference game's figures (harness/reference/*.json), the anchor game (packages/content-anchor), frame facts (loops/facts.ts), the strategy lab (packages/discover), the runner on stubs (harness/graph.ts, harness/run/{state,journal,decisions,bill}.ts, harness/cmd/advance.ts: yard advance), the standing screen checks (harness/checks/screen, loops/resize.ts), the art check (tools/art/check), lanes and stage end (harness/run/{lanes,stage,guard,push,pin}.ts, harness/cmd/stage.ts, tests on scratch repositories in harness/test/stage) and the nine stage shapes with generated briefs and late notes (harness/shapes, harness/brief, harness/head.md, yard brief, yard note), yard advance running every stage in its lane, intake with the stop page and the restart job (harness/intake, harness/stop), the behaviour digest and the picture diff (pnpm sim:digest, pnpm gfx:pictures) one worker lock for the machine (packages/lock: withSlots, both pools), jobs, the reaper, the disk plan and the bench that stage end reads (yard job, yard reap, yard bench) and human runs read back (yard owner-runs), the story checks as code with the first game's story as data (packages/lint, harness/checks/story), pnpm game inside its time budget on shared workers, a game argument on every command with a manifest per game (yard/games/<id>/game.json, packages/core/src/manifest.ts), and yard new with its scaffold.

Rules: one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists (plus a notes file yard/notes/harness-<unit>.notes.md, appended as you go and continued from if it exists). Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list: list the lines you need in your result and the integrator adds them. Do not commit and run no git command that writes; never git stash, reset, clean or rebase. Run your own tests directly (vitest on your files, node on your bins), not the whole of pnpm game: other builders' half-written files may break it, and that is the integrator's job. The machine is shared with five other runs: never use more than 2 workers for a sim or a lab pass, and say what you did not run for that reason. Never touch ${W}/yard-trunk or ${W}/yard-trunk-lanes. The repository is public: no hostnames, addresses, keys or account names in anything you write. A real bug found on the way gets a regression test. Write plainly. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, not_run: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'X3', model: 'opus', task: `Your unit: X3, words as data; statuses and small sets from content (BUILD.md section 4, wave 3, row X3; DESIGN.md 8.1 and the sections it cites). Paths: packages/core/src/{statuses,symbols,stage,parts}.ts, packages/core/src/text/**, packages/protocol/src/{names,narrate,text}.ts, packages/content-noir/src/words.ts, packages/content-probe/src/**, and tests beside them. Today about 1,700 lines of literals in core name the first game's statuses, symbols, stage words and parts, so a second game's status beyond the four is an engine change and its text game speaks the first game's words (docs/yard/delve/research/engine-costs.md lists exactly what a second game needs: read its findings 4 and 5 and its section 5, they are your acceptance from the second game's side). Move the words and the small sets to the content pack so that a game states its own statuses (with how each ticks, stacks and reads), symbols, stage words and parts, and core holds the machinery only. The check, as BUILD.md words it: the first game renders byte-equal text (prove it over the whole trace and the wiki build, not a sample); the behaviour digest is unchanged (pnpm sim:digest against a digest recorded before you start, both tunings named in your report with which you ran); content-probe gains a fifth status and other words with no edit to core. Then the second game's side: yard/games/delve's scaffold pack (read only) must still compile and play in the text game, and say what a pack must now provide that the scaffold does not, as lines for the integrator (the scaffold is harness/scaffold, the other builder does not touch it: you may edit harness/scaffold/content only to keep it compiling, and say so). Do not rename a save's or a run log's keys; if a word is part of a saved format, it stays where saves read it and you say which.` },
  { id: 'M2', model: 'opus', task: `Your unit: M2, art from the game's tables; the audio picker (BUILD.md section 4, wave 4, row M2; DESIGN.md 7.1 to 7.3 and 7.6). Paths: tools/art/{catalog,scenes,people,packets,jobs}.ts and their tests, tools/audio/**. Today the art catalog is built from about 2,500 lines of the first game's scene data and names it throughout, so a second game cannot count its art plan or make a job list. Make the catalog, the packets and the job list read a game's own tables through its manifest (the style packet, the cast with one picture a pose and one face a person, cards and relics, places, panels), with the first game's data moved to its own place and nothing about it left in the tool. Note that the newest art tool rows for the first game (own skins for six enemies, new poses named contact, guard, stagger, defeat and recover, the second story's panels) were made on the design branch's copy of tools/art and are not all on this branch: read ${MAIN}/yard/tools/art and ${MAIN}/yard/notes/art-topup-4.notes.md, bring those rows across as data so the two copies stop drifting, and say what you brought. The check, as BUILD.md words it: the first game's catalog regenerates to the same keys (prove it against ${MAIN}/art-runs/yard-noir/catalog/B as it stands, and list any key that differs with the reason); the art plan is counted from a game's tables (run it on the first game and on a small made-up table for a second game in a test, and on yard/games/delve's scaffold, which has almost none: it must say so and not fall back to the first game's); the audio report passes. Image generation is not part of this unit: start no image job. Then say, for the second game's style stage (T6, which will ask for about 80 pictures of treatments on composed screens, with terrain and item icons drawn in code and only what has a face generated: docs/yard/delve/research/look.md and research.md findings 7 and 13), what commands it will run with your tools and what it still has to do by hand.` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`wave4a:${u.id}`, `${HEAD}

${u.task}

Finish by running your unit's check as BUILD.md words it and reporting each line of it as passed, failed or not run with the reason.`, { phase: 'Build', model: u.model, schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('wave4a:integrate', `${HEAD.replace('one other builder is working in this same worktree right now, on its own paths. Write only the paths your unit lists', 'you are the integrator for this wave (BUILD.md section 0); the builders have finished. You may write any path the integration needs')}

Your task: integrate what the builders left uncommitted in ${T}. The rule above against committing does not apply to you: you commit, one commit per unit, adding paths by name, and push the branch (git push -u origin yard-w4); you do not push to yard-trunk, the maintainer merges. You may edit yard/package.json, the workspace file and the loops' step lists, and run pnpm install. You may run pnpm game at 4 workers.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 900)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Not run: ${cut(x.r.not_run, 500)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < UNITS.length ? 'Units with no result (stopped): ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Leave their files uncommitted and untouched, and list them.' : ''}

1. Read git status and sort every changed path to its unit; a path no unit owns is a finding. Add the script lines and loop steps asked for; pnpm install.
2. For each unit, rerun its check yourself as BUILD.md words it, and plant one fault of your own choosing per unit that its check must catch (then remove the plant): a check that stays green on your plant is a defect to fix or report. Fix small defects at their cause with a regression test; report large ones.
3. Fetch and merge origin/yard-trunk into this branch first (the second game's stages commit there; resolve nothing under yard/games/delve or yard/runs/delve by hand: take the trunk's). pnpm game green at the merged head (4 workers) for four-dollars, anchor, probe and delve. Run the harness steps of pnpm game:soak directly (the stage tests, the dry run, lanes-run and machine) and not the gameplay soak. Run pnpm gfx once (YARD_GFX_PORT=4885, the art at ${ART}, 2 workers) since X3 moves words the screens draw: the pictures must not change; gfx:input is not yours to run. The trace gate for the first game must read identical on loose (extra loose takes about an hour: run it only if a text or status path it alone uses changed, and say). yard ledger check exits 0 and prints its pending count. Write the result to ${T}/yard/notes/harness-wave-4a.md: per unit, what exists, what its check proved, what is open; which ledger rows pending on these units are now bound; and a section 'For the second game' saying what its pack, its text game and its style stage can now do and what still waits on which unit (X4 the mechanic contract, X5 the client shell).
4. Commit per unit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, defects: ARR, loops: STR, open: ARR, summary: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ })
