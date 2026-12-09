export const meta = {
  name: 'yard-x5-shell-beside',
  description: 'YARD harness unit X5, changed: the client shell is grown beside the first game\'s client, not cut out of it. An architect fixes the interface; three builders write the loops per game, the shell\'s core and the shell\'s stage; an integrator builds a stub game end to end on it; an independent checker plays it, plants faults and pushes',
  phases: [
    { title: 'Architect', detail: 'the interface and the file list, written as types' },
    { title: 'Build', detail: 'three builders on disjoint paths' },
    { title: 'Stub', detail: 'a stub game drawn end to end on the shell; integration and commits' },
    { title: 'Check', detail: 'independent: played in a browser, plants, the first game untouched, push' },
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


// ---- yard-56: X5 by a second client, in the worktree yard-shell (branch yard-shell, from the trunk)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-shell`
const D = `${T}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its browser client (yard/packages/client: React with a PixiJS stage) was built for the first game (film noir). A second game is being built by the harness now (id delve, The Buried Sun: an original block-world deckbuilder; its fight will have its own table, probably a bench of slots with no energy, and its run layer is a dig grid in cross-section, not a calendar), and the owner said on 2026-12-08 (${MAIN}/docs/yard/BRIEF.md 5.19): "I'm interested in seeing the Minecraft game playable version because I feel like, for this one, I've largely figured out the game so I kind of want to play something else", and of the first game "just tune it a bit": it is to be finished and hosted, not grown; and "then we'll make some more games". A study (${T}/yard/notes/x5-shell-plan.md and x5-shell.notes.md: read both in full) sorted the client into a shell (91 files, 6,004 lines), the first game's (186 files) and mixed files (116 files, about 2,370 lines that name the first game), designed the interface a game supplies (GameClient: engine, skin, views, slice, stage table, gestures, frames, facts), and priced cutting the shell out of the first game's client at 52 to 77 builder-hours with two high-risk steps, each proven by the first game's pictures staying byte-equal.

The maintainer's decision, which changes unit X5 (${D}/BUILD.md) and binds you: the shell is GROWN BESIDE the first game's client, not cut out of it. A new package, yard/packages/shell, is made by copying the shell files and the mixed files out of packages/client and cutting the first game out of the copies behind the study's interface. The first game's client (packages/client) is not touched at all: it keeps its own copies, stays on its pictures, and is ported onto the shell later, if ever, when a third game has shown what the shell must be. The duplication is accepted and said out loud in the docs. So nothing here is proven by the first game's pictures; it is proven by a stub game drawn and played end to end on the shell, by the harness's screen checks reading that game, and by the first game's loops being untouched and green. The second game's own views are not yours: its stage T7 builds them on what you leave, so what you leave must make that work small: a title and new-run view, a run-layer view slot, a fight table slot with the shell giving cards, figures with idle, hit and attack motion, intents, statuses, tooltips, drag and play, undo, settings, save, the run recorder, resizing and input.

Where: the git worktree ${T} (branch yard-shell, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed; pictures are LFS pointers: a first-game client build, if you need one for comparison, uses YARD_ART_OUT=${ART}). Never run git stash, reset, clean or rebase. Never edit yard/packages/client/** (three other runs are changing it and it is frozen for this unit), yard/games/delve, yard/runs/delve, or anything under ${W}/yard-trunk and ${W}/yard-trunk-lanes. The harness names no game: nothing you write names the first or the second game outside tests' fixtures. The owner's words on screens bind the shell (BRIEF 5.4: few words, symbols and numbers, statuses under figures, tooltips, no on-screen timer; 5.13: nothing pops in, graceful resizing; 5.16: figures idle lightly, react when hit, move when they attack; three motion levels). The machine is shared with five other runs: at most 2 workers, one browser at a time; a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The repository is public: no keys or tokens. Write plainly. Close every browser and server you start. Append progress to your notes file as you go and continue from it if it exists.`

phase('Architect')
const arch = await unit(() => step('x5:architect', `${HEAD}

Your task: fix the shape before the builders start. Notes: ${T}/yard/notes/x5-architect.notes.md. Commit and push what you write (git push -u origin yard-shell).

1. The package: yard/packages/shell with its package.json, tsconfig, vitest config, and src/game.ts holding the interface as TypeScript types, complete enough that three builders can work against it without talking: GameClient and each member the study lists (engine, skin, art, words, views, slice, cues, stage table, gestures, frames, facts, audio, hooks), the shell's own state and the one input path (act), the storage namespace rule (keys yard.<ns>.*, a game field in the save envelope), and the page facts a view must expose for the screen checks (page kind, card zones, value-of). Types only and small pure helpers; tsc clean. Where the study left a choice open, decide it and say why in a comment's worth of prose in the doc below, not in code.
2. How a game names its client: a field in the manifest (packages/core's manifest type), read by the build (client:build --game <id> writes dist/<id>), by the loops and by the screen checks. Add the field and its reader with a test; the first game names its existing client so nothing about it changes.
3. The file list, as data the builders read (yard/packages/shell/COPY.json or a table in the doc): for every shell and mixed file of the study that the shell takes, where its copy goes in packages/shell/src, which builder owns it (core or stage), and for mixed files the lines to cut and what interface member replaces them. Leave out what a second game does not need on day one (skins A and B, the first game's symbols, audio beds) and say so.
4. ${D}/X5-shell.md: the decision (grown beside, with the reason and the cost: two copies of about 8,000 lines until the first game is ported), the interface in a page, the proof (the stub), what T7 of a game does with it (the steps, as a recipe a stage can follow: copy the scaffold's client template into the game's folder, name it in the manifest, fill the views), and what is left for later. Update BUILD.md's X5 row to this unit as changed, with its new check: a stub game passes pnpm gfx and the six screen checks with drawn stand-ins; the first game's loops are green and its client's files are unchanged (git diff empty under packages/client).
5. The three builders' paths, disjoint: A the loops and checks per game (yard/loops/**, yard/harness/checks/screen/**, the frames and facts records under loops/.cache/<id>/, plants and readers that pin a game; the study's X5.1); B the shell's core (packages/shell/src except stage/: boot, session over game.engine, save, settings, input, tooltips, buttons, drawers, undo, the card frame, plates and chips as components, the recorder, resize, the store's shell state, the hooks the screen checks read); C the shell's stage (packages/shell/src/stage/**: clock, motion channels and levels, rig, director, actors, effects, labels, driven by the game's stage table, with idle, hit and attack motion for any figure and a backdrop that may be drawn in code).`, { phase: 'Architect', model: 'opus', schema: S({ interface: STR, manifest_field: STR, copy_list: STR, decided: ARR, builders: ARR, open: ARR, commit: STR }) }))

phase('Build')
const UNITS = [
  { id: 'A', what: `Builder A: the loops and the screen checks read any game (the study's X5.1). Frames, facts and resize records per game under loops/.cache/<id>/; the pin of one client game removed (loops/facts.ts CLIENT_GAME, harness/checks/screen/facts.ts, steps.ts, frames.ts and every reader and plant the study lists); pnpm gfx, gfx:input, game:frames and the resize sweep take --game and find the game's client through the manifest field; a game with no client or no facts reads blind with a reason, never "examined 0" as a failure with no cause; stage end's pnpm gfx records the frames first when the record is absent (a stage was refused today because loops/frames.jsonl, which git ignores, did not exist in its lane: fix at the cause, with a test). Proof: the first game's examined counts and verdicts are equal before and after for all six screen checks; the plants still catch.` },
  { id: 'B', what: `Builder B: the shell's core, by the architect's file list (owner: core). Copy each listed file from packages/client into packages/shell, cut the first game out behind the interface, and make it compile and pass its copied tests (rewritten to a tiny fixture game in the tests' folder, not the first game). The session runs any game.engine; saves, settings and the recorder use the game's namespace; the one input path; tooltips, drawers, undo, the card frame with slots (cost may be absent), plates and chips (health keyed by owner kind, intents as icon and number, statuses under figures); resize and the design box; the page facts the screen checks read. Proof: tsc clean; the package's tests green; a lint test that fails when a file under packages/shell imports a game's content or names one.` },
  { id: 'C', what: `Builder C: the shell's stage, by the architect's file list (owner: stage). Copy the stage from packages/client (clock, motion channels and the three levels off, light and lively, rig, director, actors, effects, labels) into packages/shell/src/stage and cut the first game out behind the stage table: the hero, the poses a figure has (idle, attack, hit and where given contact, recover, defeat), weight classes, the light pool (a lamp, flat rings or none), weather, hit and defeat effects by name, and a backdrop that is a picture or a drawing made in code (a grid of blocks must be drawable, scaled with the screen). Keep every motion test that is pure (the rig sampled at chosen times) and make them run on a fixture stage table with two figure kinds; figures with one painting still idle, flinch and lunge. Proof: tsc clean; the stage's tests green on the fixture; nothing in the copy names the first game (the same lint).` },
]
const built = arch && await Promise.all(UNITS.map((u) => unit(() => step(`x5:build:${u.id}`, `${HEAD}

The architect has committed the interface (packages/shell/src/game.ts), the manifest field, the file list and ${D}/X5-shell.md: read them first. The architect's summary: ${cut(arch.interface, 1200)} Manifest: ${cut(arch.manifest_field, 300)} Decided: ${cut(arch.decided, 800)} Builders: ${cut(arch.builders, 900)} Open: ${cut(arch.open, 400)}

${u.what}

Rules for a builder: two other builders work in this worktree now on their own paths; write only yours (plus your notes file yard/notes/x5-build-${u.id}.notes.md). Do not commit and run no git command that writes. Do not edit yard/package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.test.json or a loop's step list unless you are builder A and the path is yours: list the lines you need and the integrator adds them. If the interface is wrong for your part, do not change game.ts: write the change you need in your result and work to it locally with a clearly marked local type. Run your own tests, not the whole of pnpm game.`, { phase: 'Build', model: 'opus', schema: S({ built: ARR, check: STR, interface_changes: ARR, lines_for_integrator: ARR, not_run: ARR, open: ARR, summary: STR }) }))))

phase('Stub')
const done = built ? UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r) : []
const stub = done.length === UNITS.length && await unit(() => step('x5:stub', `${HEAD}

You are the integrator, and you build the proof. The three builders have finished and committed nothing. Notes: ${T}/yard/notes/x5-stub.notes.md. You may write any path the integration needs except packages/client.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 1200)} Interface changes asked: ${cut(x.r.interface_changes, 700)} Lines asked for: ${cut(x.r.lines_for_integrator, 600)} Not run: ${cut(x.r.not_run, 400)} Open: ${cut(x.r.open, 500)}`).join('\n')}

1. Settle the interface changes the builders asked for in game.ts, add the workspace and script lines, pnpm install, tsc clean across the shell, and commit each builder's work as its own commit (paths by name).
2. The scaffold's client template (yard/harness/scaffold/client, copied into a new game by yard new or by a game's T7) and a fixture game yard/games/stub made from the scaffold's pack and that template, naming its client in its manifest. On the shell it draws, end to end, with stand-ins drawn in code and no picture file: a title and new run (two difficulties), a run layer that is a small grid you dig down through (pick a cell, a fight or a find), one fight with the scaffold's stand-in cards on a table of slots (cards, two enemy figures that idle, flinch when hit and lunge when they attack, intents as icon and number, statuses under figures, tooltips, drag to play, end turn, undo where the engine allows), a reward (take one of three), a rest, and an ending; save and continue; settings with the three motion levels; the run recorded. It is deliberately plain: it proves the shell, it is not a game.
3. pnpm client:build --game stub writes a build; pnpm gfx --game stub and gfx:input --game stub green with frames scripted from examples (no pilot); the six screen checks of the slice stage (glyphs, clipping, pending-choice, words-at-rest, words-at-rest-fight, resize-sweep) examine five or more pages each on the stub at the five sizes and pass; yard check for a T7-like gate on a scratch run of the stub reads them. The first game: git diff under packages/client is empty; pnpm game green; pnpm gfx green for it (YARD_ART_OUT=${ART}).
4. Write ${T}/yard/notes/harness-X5.md: what exists, the recipe for a game's T7 in numbered steps with the commands, what each check proved, what is open. Commit and push the branch (git push -u origin yard-shell); do not push the trunk. Leave a build of the stub to look at: copy its dist to ${MAIN}/art-runs/yard-noir/review/play-build-stub/ (make the folder; replace its contents) with BUILT-FROM.txt; do not serve it.`, { phase: 'Stub', model: 'opus', schema: S({ commits: ARR, stub: STR, checks: ARR, first_game: STR, recipe: ARR, open: ARR, summary: STR }) }))

phase('Check')
const check = stub && await unit(() => step('x5:check', `${HEAD}

You are the independent checker. You built none of this. Report: ${T}/yard/notes/harness-X5-check.md (commit and push). Notes: ${T}/yard/notes/x5-check.notes.md.

The integrator says: ${cut(stub.summary, 1500)} Stub: ${cut(stub.stub, 800)} Checks: ${cut(stub.checks, 1200)} First game: ${cut(stub.first_game, 300)} Recipe: ${cut(stub.recipe, 1200)} Open: ${cut(stub.open, 600)}

1. Play the stub in a real browser by mouse at 1440x900 and 1024x768, start to ending, at each motion level, and look at frames: does every figure idle lightly, visibly react when hit and move when it attacks; do intents, statuses and numbers stay still and readable; does anything pop in, overlap, clip or jump on resize; can a card be played and the turn ended during any animation; does save and continue work after a reload mid-fight; is the run recorded and does the harness's reader read it? Worst first, with frames.
2. Follow the recipe as a stage would, on a scratch game in a temporary copy of the tree (yard new, the client template copied, a different table and a different run-layer view written in an hour's worth of code, deliberately unlike the stub's: a bench of three slots that fire left to right, and a cross-section dig grid): where does the shell fight you, what did you have to reach around, what is missing for a game whose fight has no energy and whose cards occupy slots of different widths? Every place you reached around is a finding; fix the small ones in the shell with a test.
3. Plant a fault in each of: the namespace rule (two games' saves collide), the lint (a shell file imports a game), a screen check on the stub (a clipped label passes), the frames record (another game's frames read), the motion's off level (something moves), the manifest field (a game with no client read as having one). A check that stays green is a defect.
4. The first game is untouched: git diff under packages/client empty against the trunk; pnpm game green at 4 workers; its pnpm gfx green. Fetch and merge origin/yard-trunk if it has moved and rerun. Push the branch.
Say plainly for the maintainer: can the second game's slice stage build its client on this today, what it will take, and what is left.`, { phase: 'Check', model: 'opus', schema: S({ played: ARR, recipe_findings: ARR, plants: ARR, defects: ARR, first_game: STR, verdict: STR, open: ARR, commit: STR }) }))

return finish({ arch, built: Object.fromEntries(UNITS.map((u, i) => [u.id, built ? built[i] : null])), stub, check })
