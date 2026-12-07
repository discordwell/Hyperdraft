export const meta = {
  name: 'yard-two-loops',
  description: 'YARD: split the work into a gameplay loop and a graphics loop the owner asked for: one trunk (the retuned game merged with the redrawn client), then a headless gameplay loop with fast and slow tiers, faster sims and recorded frames, in parallel with a graphics loop that draws recorded frames with motion frozen and no game played, then an independent check that each loop is fast, separate and catches what it should',
  phases: [
    { title: 'Trunk', detail: 'the retuned game and the redrawn client on one branch', model: 'opus' },
    { title: 'Loops', detail: 'the gameplay loop and the graphics loop, built side by side', model: 'opus' },
    { title: 'Verify', detail: 'joined, timed alone, broken on purpose', model: 'opus' },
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
const SCREEN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const GAME = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const ART = `${MAIN}/art-runs/yard-noir/final/B-frozen-1205c`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder: a TypeScript pnpm workspace \`yard/\` with a pure deterministic engine (packages core, mechanics, content-noir, protocol), simulated players and measuring tools (sim, players), a rules wiki (wiki) and a browser client (client: React with a PixiJS stage). Building it had become slow, and the owner said (docs/yard/BRIEF.md 5.6, 2026-12-05, binding): "if the compute is that heavy, I actually want you to first make it so that the game can be played headlessly so we can test the graphics and gameplay separately. I want a super efficient setup: just a gameplay loop and a graphics loop. This might require refactoring the code but that's fine." and "We'll do the full integration test once at the very end." This run builds that: two loops, each one command, each fast enough to run after every change, and neither needing the other.

The two loops, as the maintainer has decided them:
- The gameplay loop plays and measures the game with no browser and never builds or tests the client: the engine, the content, the rules' text, the text game, the simulated players, the sims. Commands \`pnpm game\` (after every change), \`pnpm game:soak\` (the slow tests that play whole runs, before a step is called done) and \`pnpm game:frames\` (records frames for the graphics loop).
- The graphics loop draws states the gameplay loop recorded and never plays the game: \`pnpm gfx\` loads frames into the client with motion frozen, checks what is drawn and photographs it; \`pnpm gfx:input\` checks dragging, aiming, keys and touch on a handful of states.
- Integration is neither loop: whole runs clicked through a real browser, and independent looks that play the game in one, are \`pnpm full\`. Nobody runs it in this run, and no later step runs it but the last one before a review.
- The contract between the loops is the protocol package's types (the observation, the events, the save) and the frame file: JSON lines, each \`{"id": string, "tags": string[], "save": <a save exactly as the engine writes it and the client's session loads it>}\`. Tags come from this vocabulary: \`case:<id>\`, \`beat:<n>\`, \`tier:normal|elite|boss\`, \`turn-start\`, \`tell\`, \`wave-in\`, \`choice:<kind>\`, \`drunk:<n>\`, \`hand:<n>\`, \`enemies:<n>\`, \`dying\`, \`screen:board|study|fence|reward|relic|rest|won|lost\`, \`day:<n>\`, \`leads:<n>\`. A change to a protocol type is a contract change: the gameplay side makes it, and its loop compiles the client (\`tsc -p packages/client\`, seconds) so the trunk never stops compiling, but does not test it.

Measured on 2026-12-05 on a quiet machine, the numbers this run starts from: one expert run takes 1.3 s on one thread, and its profile is flat (mechanics case/place.ts 14%, core query.ts progressSteps 10%, sim eval.ts 11%, engine clone.ts 7%, case/spend.ts 6%); the unit suite is 193 files, 3,146 tests and 647 file-seconds, of which the sim package is 435 (leaf.test 101, ladder 89, hidden 68, search 49, fight-log 35, hidden-twins 25), content-noir's lints.test 63 and the client's controls.test 56; a refit round of the run policy (\`pnpm sim:fit\`) labelled 729 decisions in 7,000 s on 4 workers; the browser suite is about 225 tests in 53 to 80 minutes on one worker, one spec that clicks a whole run through taking 10 to 28 minutes; and a headless browser page that is merely open on a fight screen keeps the browser's GPU process at 6 to 10 cores, because the stage redraws 60 times a second in software. That last number is why the machine's load passed 100 and why everything else then timed out. The machine has 12 fast cores and 4 slow ones and is shared with other work.

Rules:
- Explain a number before you change anything for it: profile, then fix the cause; say for each speed-up what limited it before and what limits it now. Timings are taken with nothing else of this project running where you can arrange it, three times, the median given, with the machine's load beside it.
- Nothing about the game changes: no rule, number, card, case, word or picture. The proof on the gameplay side is exact: the same seeds give byte-identical action traces and results before and after.
- Subtract: a script, config or test a loop replaces is deleted or moved, not left beside it. Tests are not deleted to make a loop fast: a slow test moves to the slow tier or to \`full\`, or is made fast at its cause (a smaller state, a narrower question), and every move is listed with the reason.
- Never run git stash, reset --hard, clean, rebase or push. Commit as you go on your branch. ${MAIN} is read-only to you. Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Do not run the browser suite's whole-run specs or anything else that belongs to \`full\`, except where your task says to time one once.`

const result = await unit(async () => {
  phase('Trunk')
  const trunk = await step('trunk', `${HEAD}

Your task: step 1, one trunk. Notes file: ${SCREEN}/yard/notes/loops-trunk.notes.md. Work in the git worktree ${SCREEN} (branch \`yard-screen\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run from its \`yard/\`). ${GAME} is read-only to you.

Two branches hold the newest game and the newest client. \`yard-screen\` (here) has the redrawn client, the new art in use, the screens between fights redrawn, and a few core changes of its own (engine/staging.ts openNextBeat moving the detective to a Defeat step's spot; CaseStepDef.faces and subject; the look pose; TellView.upTo and EndTurnPlan.tell; LeadView.pays and goesCold; hooks.ts; four cases restaged with no number changed): read yard/notes/screen-fix3.notes.md, screen-a4.notes.md and screen-r4.notes.md for exactly what and why. \`yard-core2\` has the retuning as far as it got: rulings 16 to 29 built (held symbols narrowed, the Ragman warned by a loud Sorkin case, an elite's relic a choice of two, days off earned, a tell fixed when it shows with its cap, the car barn on an arrival, and more) and ordinary cases resized by the day they are met: read ${GAME}/yard/notes/tune-rules.notes.md and tune-attrition.notes.md and ${MAIN}/yard/notes/design-v2/rulings.md (the newest copy).

1. Merge the main line (\`git merge hyperdraft-yard-design-64a80661\`: documents and the art tool) and then \`git merge yard-core2\`. Resolve every conflict by reading both sides and keeping both intents: the retuning's numbers and rules with this branch's staging, facing and screen fields. Where both sides built the same thing (a tell's cap; the tell after a staged spend against a tell fixed when it shows), keep the engine's rule from the retuning and make this branch's client read it; delete the duplicate. Reference fixtures and client tests follow the game as it now is (a test that pinned a seed's hand or an enemy's number is found again with its own finder or reads the value from the game, never weakened).
2. The client draws what the retuning added, each from the observation and with a unit test: an elite's choice of two relics on the reward screen; a day off that may not be taken today drawn closed with its reason, and the days-off pips showing what can still be used; the car barn's change when the motorman's friend boards; anything else the notes list as a client ask.
3. Before the loops exist, the gates as they are: \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, \`YARD_ART_OUT=${ART} pnpm client:build\`. Do not run the browser suite; instead load six reference states and the board in one short Playwright script of your own on port 4831 and confirm they draw with no console error.
4. Then the skeleton both loops will fill, so that the two builders after you never edit the same lines: in yard/package.json the scripts \`game\`, \`game:soak\`, \`game:frames\`, \`gfx\`, \`gfx:input\`, \`full\`, each running its own file under a new yard/loops/ folder (game.ts, soak.ts, frames.ts, gfx.ts, gfx-input.ts, full.ts) that for now prints what it will do and exits non-zero; yard/loops/README.md with the two loops as described above and a table of who owns which path (gameplay: packages core, mechanics, content-noir, protocol, sim, players, wiki, loops/game.ts, soak.ts, frames.ts, vitest.config.ts; graphics: packages/client, loops/gfx.ts, gfx-input.ts, full.ts); and \`full.ts\` already real: it runs today's \`pnpm client:e2e\` unchanged.
Commit, and report the head commit, how each conflict went, what the client now draws, and anything you could not settle.`,
    { phase: 'Trunk', model: 'opus', schema: S({ head: STR, conflicts: ARR, client: ARR, open: ARR, tests: STR }) })

  phase('Loops')
  const [game, gfx] = await parallel([
    () => step('game-loop', `${HEAD}

Your task: the gameplay loop. Notes file: ${GAME}/yard/notes/loops-game.notes.md. Work in the git worktree ${GAME} (branch \`yard-core2\`, pnpm installed; run from its \`yard/\`): first \`git merge yard-screen\` there, which brings the trunk (commit ${cut(trunk.head, 60)}) and should fast-forward. You own the paths yard/loops/README.md lists for gameplay and nothing in packages/client. Another builder is building the graphics loop in ${SCREEN} at the same time (read-only to you; it runs a browser): keep your own jobs to 6 worker threads while it works.

1. A trace gate first, before any speed work: a command that plays a fixed set of seeds at each preset (expert, mid, newcomer, careless, greedy; whole runs and a sample of single encounters) and writes a digest of every action taken and every result. Record it at the trunk commit. Every later change of yours must leave it byte-identical, and it becomes a test in the slow tier.
2. \`pnpm game\`, the loop a builder runs after every change: typecheck the gameplay packages, compile the client against them (the contract check), the fast tests, every content lint, \`wiki:check\`. Target on a quiet machine: 90 seconds or less, and say what limits it. \`pnpm game:soak\`, the slow tier: the tests that play whole runs or thousands of encounters (leaf, ladder, hidden, search, fight-log, hidden-twins and the like), the trace gate, the fire census at a small size. Target: 6 minutes or less. Decide the tiers by measuring each file; make a slow test fast at its cause where its question allows (lints.test's 63 seconds and each of the sim files: what do they spend it on?); list every file's tier and time before and after. Tests under load must not flake: a test that plays runs carries its own timeout.
3. The sims. Profile the expert run and the fit's labelling and make them cheaper at the cause, the trace gate holding: the flat profile above says where to look first (step placement and its compositions, progressSteps, state copies made by the search, the leaf's evaluation). Then the fit: where do 7,000 seconds for 729 labels go (how many rollouts a label, how long each, what is recomputed); make a round restartable from its labels; choose its default worker count from the machine (leave 4 fast cores free) and let every sim tool take the same \`--workers\` default; report runs a second a thread and a fit round's time before and after. Targets: an expert run at 0.8 s a thread or better, a fit round in 35 minutes or less at the default workers with labels of the same quality (same samples a label, or say exactly what was traded and show the fitted table plays no worse on 300 paired seeds).
4. \`pnpm game:frames\`: play headless and write the frame file the graphics loop draws (the contract is above). One deterministic command that covers, by tags, every Act 1 case at every beat (its first turn, a later turn, a turn with a tell showing, a turn after a wave came in), each tier, each kind of pending choice, hands of 3 to 10 cards, 1 to 6 enemies, Drunk 0, 3, 5 and 10, a turn that would kill, and every screen between fights on an early, a middle and a late day (the board with 2 to 5 leads, Study, the Fence, a card reward, an elite's relic choice, the boss's relic choice, Rest, a won and a lost summary); from real play by the presets, with a coverage report that fails when a tag the vocabulary names is missing. It writes to a cache folder ignored by git, keyed by a hash of the content and engine so an unchanged game costs nothing, and takes about a minute or less otherwise. Also a small \`--seed N --every K\` mode that records a whole run every K actions, for the graphics loop to draw whatever real play reaches.
5. The game played headlessly by a person or a model is the text game (\`pnpm play\`, \`pnpm play:session\`): confirm a whole Act 1 run can be played to its end with it at the trunk, fix what stops it, and say in loops/README.md how.
Finish with \`pnpm game\` and \`pnpm game:soak\` green, timed three times, and commit. Report the timings before and after, each speed-up with its cause, every test's tier, the frames' coverage, and what you left.`,
      { phase: 'Loops', model: 'opus', schema: S({ timings: STR, speedups: ARR, tiers: STR, frames: STR, trace_gate: STR, left: ARR, commit: STR }) }),
    () => step('gfx-loop', `${HEAD}

Your task: the graphics loop. Notes file: ${SCREEN}/yard/notes/loops-gfx.notes.md. Work in the git worktree ${SCREEN} (branch \`yard-screen\`, at the trunk commit ${cut(trunk.head, 60)}; run from its \`yard/\`). You own packages/client and the paths yard/loops/README.md lists for graphics, and nothing in the gameplay packages (if the client needs something from them, write the ask in your notes and work round it). Another builder is building the gameplay loop in ${GAME} at the same time and is profiling: keep your browser work to 4 workers. The art is in ${ART}: build with \`YARD_ART_OUT=${ART}\`. Own port 4831 (4832 and 4833 are taken).

1. The cost of an open page first. Reproduce it: serve the build, open a fight screen in the headless browser the tests use, and measure the browser's processes while nothing happens. Find out why (the stage's ticker redrawing every frame, software rendering, filters, the rain, the canvas size) and fix it at the cause for players and tests both: a fight screen where nothing moves must cost close to nothing, ambient motion (a bystander's sway, rain) must be cheap, and the test hooks get a frozen mode where the stage draws exactly one frame when a state is loaded or when asked, with every animation at its end state. Try a hardware-backed headless browser too and say what it changes. Report cores used by an idle page before and after, in the test browser and in a real one.
2. \`pnpm gfx\`: client typecheck, the client's unit tests (controls.test takes 56 seconds: why?), then one pass that draws frames and plays nothing. It reads the frame file the gameplay loop records (the contract is above; until that command lands, write frames yourself from the client's reference fixtures and its first-turn fixture with a small headless script, and take the real file when it exists: the check after you joins the two), loads each frame's save through the session with motion frozen, and for each one runs the checks the browser specs make today on a state they had to play to reach: words at rest against each screen's limit, nothing overlapping or cut or off the picture, chips and tails clear of numbers, contrast, every picture key resolved to a real file, the detective's pose, spot and facing against the observation, no console error; a staged spend where a check needs one is staged through a hook, not played. It photographs every frame at 1440 by 900 and a tagged sample at 1280 by 720 and 1024 by 768, and writes contact sheets by case and by screen that a person can look through in a minute, with a failing frame's id on its picture. Parallel across pages. Target on a quiet machine: 300 frames in 6 minutes or less, with what limits it.
3. \`pnpm gfx:input\`: the interaction a frame cannot show, on a handful of loaded states and never a whole game: drag and click to play and to spend, aim and its tag, the kill guard, tooltips by hover, focus and long press, keys, touch, the drawers, turning a lead over, an upgrade, a purchase, a relic choice. Motion gets the same treatment: an animation is checked by stepping a clock the test owns (start, middle, end state), not by waiting. Target: 4 minutes or less.
4. Sort every existing browser spec, test by test: its question goes to \`gfx\` (a state drawn), \`gfx:input\` (an interaction on a loaded state), or stays in \`full\` (it needs a game played through the page: the whole-run specs, the acceptance list's played lines, the cue census over a played encounter). Move the first two kinds onto frames and delete their played versions; \`pnpm full\` keeps the rest and still passes its own typecheck. List every test with where it went and why, and time \`full\` once at the end only if the machine is quiet (otherwise say it was not timed).
5. Say in loops/README.md how a builder looks at a change: which command, where the sheets land, how to draw one case or one screen alone in seconds (\`pnpm gfx --tag case:wine_cellar\`), how to add a check.
Finish with \`pnpm gfx\` and \`pnpm gfx:input\` green, timed three times, and commit. Report the idle cost before and after, the timings, where every spec went, what the frames pass missed that the played specs caught, and what you left.`,
      { phase: 'Loops', model: 'opus', schema: S({ idle_cost: STR, timings: STR, specs: STR, checks: ARR, asks_of_game: ARR, left: ARR, commit: STR }) }),
  ])
  if (!game || !gfx) stop('loops', `a loop did not come back: game ${!!game}, gfx ${!!gfx}`)

  phase('Verify')
  const verify = await step('verify', `${HEAD}

Your task: join the two loops and check them without trusting their builders. Report: ${SCREEN}/yard/notes/loops-verify.md (commit it). Work in ${SCREEN} (branch \`yard-screen\`): \`git merge yard-core2\` brings the gameplay loop in; resolve what conflicts. You may fix what you find, with a test where one can hold it. The art is in ${ART}.

What the builders say. Gameplay: timings ${cut(game.timings, 900)}; speed-ups ${cut(game.speedups, 1500)}; frames ${cut(game.frames, 700)}; trace gate ${cut(game.trace_gate, 400)}; left ${cut(game.left, 600)}. Graphics: idle cost ${cut(gfx.idle_cost, 600)}; timings ${cut(gfx.timings, 700)}; specs ${cut(gfx.specs, 900)}; asks of the gameplay side ${cut(gfx.asks_of_game, 600)}; left ${cut(gfx.left, 600)}.

1. Joined: \`pnpm gfx\` draws the frame file \`pnpm game:frames\` records (not the stand-in), every tag of the vocabulary present, every frame loading; settle the graphics side's asks of the gameplay side.
2. Timed alone, nothing else of this project running, three times each, the median and the load beside it: \`pnpm game\`, \`pnpm game:soak\`, \`pnpm game:frames\` cold and warm, \`pnpm gfx\`, \`pnpm gfx:input\`, an expert run a thread, 300 expert runs at the default workers, and one fit round (once). The cores an idle fight page costs in the test browser. A table: target, measured, met or not, and what limits each that is not met.
3. Separate: while \`pnpm game\` and \`pnpm game:soak\` run, no browser and no client build or client test starts (watch the process list); while \`pnpm gfx\` runs, the engine's step is never called on a frame (instrument it for the check) and no sim runs. Run both loops at once and say what each then takes.
4. Nothing about the game changed: the trace digest at the trunk commit against now, byte for byte; the wiki's check; a diff of the content and rules text against the trunk (only the loops' own files, tests and performance changes should differ: list anything else).
5. Each loop catches what it should. Break the game five ways on purpose (a card's number, a rule's order, a case's step, an enemy's intent, a protocol field renamed): \`pnpm game\` or \`pnpm game:soak\` must fail each, and say which tier caught it and in how many seconds. Break the picture five ways (a chip moved onto a number, a word limit passed, a pose facing the wrong way, a missing picture key, a tail through a chip): \`pnpm gfx\` must fail each with the frame's id. A break neither loop catches is a gap: close it or list it for \`full\`.
6. What the loops do not cover and \`full\` must, once, at the end: a short list with the reason for each.
7. loops/README.md read as a builder would who has never seen the project: is it enough to work in one loop without touching the other? Fix it. Update yard/README.md's commands to the loops.
Then \`pnpm game\`, \`pnpm game:soak\`, \`pnpm gfx\`, \`pnpm gfx:input\` green and commit. Return the table, the breaks and what caught them, the gaps, and the head commit.`,
    { phase: 'Verify', model: 'opus', schema: S({ report: STR, table: STR, separate: STR, unchanged: STR, breaks: ARR, gaps: ARR, full_must: ARR, head: STR }) })

  return { trunk, game, gfx, verify }
})
return finish({ result })
