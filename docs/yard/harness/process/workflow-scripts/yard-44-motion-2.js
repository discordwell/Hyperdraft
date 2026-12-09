export const meta = {
  name: 'yard-motion-2',
  description: 'Four Dollars motion, second pass: the stage is taught the new contact, guard, stagger and fall paintings while the in-between paintings are painted; then those are wired, the whole is looked at as the owner would, and the play build is replaced',
  phases: [
    { title: 'Build', detail: 'wire the new paintings; paint the in-betweens' },
    { title: 'Look', detail: 'wire the second batch, look, fix, and replace the build' },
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


// ---- yard-44: Four Dollars, motion, second pass: the new paintings wired in, the in-between paintings asked for and painted
const A = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-anim'
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const OUT = `${MAIN}/art-runs/yard-noir/review/play-build-motion`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B; painted figures, one painting a pose). The owner plays it and asked on 2026-12-07 (${MAIN}/docs/yard/BRIEF.md 5.16; quoted here, binding):
> I'd like better animations for the detective game that I have: some light idle animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for attacking.
The maintainer's reading: in a fight every figure (the player's and each enemy, bystanders too) idles lightly, visibly reacts when it is hit, and visibly moves when it attacks. "Light" is the owner's word for the idle: alive, never wobbling. The stage already has a motion system (yard/packages/client/src/stage: motion.ts channels, rig.ts with a 1.2% breath, a lunge, a knock, a shake and a squash, director.ts, actors.ts with pose paintings, effects.ts, cues.ts; encounter/beats.ts and cues.ts), and the owner, having played it, still asked: so what is there today is too small to see, missing for some figures or moves, or reads as dead. Find out which by measuring, then make it right. Earlier words of the owner that bind this work: BRIEF 5.4 (few words, symbols and numbers; no on-screen timer; staging must make sense), 5.6 (two loops, each fast), 5.10 ("built very conservatively"; he wants things that pop), 5.11 (asked for a direction, build that step and one beyond and let him play both), 5.13 (things must not awkwardly pop in; graceful resizing).

Where: the git worktree ${A} (branch yard-anim, cut from the join branch's head; pnpm installed; run commands from its yard/ folder). Work only there and commit as you go with paths named; push with: git push -u origin yard-anim. Never run git stash, reset, clean or rebase. Another run is changing the client on the join branch at the same time (the new-run screen, the run bar, card faces, the reward screens, and a fault where status chips under figures shift 2 to 4 px between page loads): keep your changes inside the stage's motion, rig, director, actor and effect files and their tests as far as the work allows, do not restructure files you do not need, and never anchor a chip, plate or label to a moving body. Leave yard/packages/client/public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted if a build rewrites them.

The two loops (yard/loops/README.md): motion is pure functions of time and is proven by tests that sample the rig at chosen times; screens are proven in the graphics loop (pnpm gfx, pnpm gfx:input, with YARD_ART_OUT=${ART} for any client build; the frozen page that the loop photographs must stay still, so every picture is the same whenever it is taken). pnpm game must stay green (it typechecks the client). The machine is shared with three other runs: use at most 2 workers, start one browser at a time, and a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The owner's asks are marked in code with a dated comment (2026-12-07), never in player text. Image generation is not part of this work: a painting you want (a hurt pose, an attack pose) is an ask in a list, not a job you start. Close every browser and server you start. The repository is public: no hostnames, addresses, keys or account names in anything you write. Write plainly.`

const NOTES = `What exists now (read first): ${A}/yard/notes/motion-design.md (the design, and its list of paintings asked for in 4.12), ${A}/yard/notes/motion.notes.md, ${A}/yard/notes/motion-look.md (the independent look: its table and its eleven defects) and the fix stage's strips in ${A}/yard/notes/motion-fix/. The motion is built at three levels (off, light, lively) and a build of it is being played by the owner from ${OUT} on a local port: do not write to that folder until your last step, and then replace its contents in one go.

New paintings are in the art set since the motion was built (${MAIN}/yard/notes/art-topup-4.notes.md and art-topup-4-look.md; the set is ${ART}, its manifest names every pose): a contact frame (the blow landed) for hale, yard_bull, flatfoot, benny and benny_lusk, picket_captain, sandhog, bootlegger and deep_shift, whose attack paintings show the weapon raised; guard (forearms up) and stagger (a knee down) for augie; defeat (a fall) for big_sal and peacoat, the name bosses already use; attack2 and defeat for ashworth. Two canvases changed size (yard_bull, sandhog): read canvas, baseline and anchor from the manifest.`

const second = async () => {
  phase('Build')
  const [wire, paint] = await Promise.all([
    unit(() => step('motion2:wire', `${HEAD}

${NOTES}

Your task: teach the stage the new paintings. A raise painter shows its attack (raise) painting through the wind-up and its contact painting from the cue that shows the damage, held through the hit pause, then recovers; the impact mark sits where the contact painting's weapon ends. Augie shows guard on a hit blocked whole and when a Block card is played, and stagger on a hit of 15 or more and as the last frame of a loss. Big Sal and the Peacoat fall in their defeat painting at the kill, with the dust and the stage shake a heavy's fall earns, instead of draining away in the hit painting. A figure whose manifest entry lacks a pose behaves as it does today: nothing may depend on a painting that is not there, and a test proves it by removing each new pose from a manifest. Tests fail on the code you start from: the contact painting is on screen on the damage number's frame for each raise painter; guard shows on a blocked hit and never on an unblocked one; the defeat painting shows at the kill for the two heavies and no non-boss without one changes. Then the look's defects that are still open and need no new painting (its list, and the fix stage's "left"): the shadow that widens toward a lunge, and anything in the strips that still reads as a pause or a pop. Fresh strips of every move that changed, light and lively, beside the build the owner has (commit 096dab53). pnpm game, pnpm gfx and pnpm gfx:input: green wherever the base is green, and say which failures are the base's own. Commit and push. Do not make the play build: the last stage does.`,
      { phase: 'Build', model: 'opus', schema: S({ built: ARR, tests: STR, strips: ARR, loops: STR, open: ARR, commit: STR }) })),
    unit(() => step('motion2:paint', `${HEAD.replace('Image generation is not part of this work: a painting you want (a hurt pose, an attack pose) is an ask in a list, not a job you start.', 'In this stage you paint: image generation only through python3 yard/tools/art/codex_image.py in the main worktree (the owner\'s own login), batch with -j 3 or single gen calls, one batch at a time on the whole machine (check with pgrep first and wait if another is running). Never run codex login or codex logout, bare sr, sr setup, sr login or sr switch, never restart the subrouter, and do not run pulp_briefs.py --write. If the wrapper says the session has no image tool or a usage limit is hit, stop and report exactly what failed; use no other image service.')}

${NOTES}

Your task: paint the in-between paintings the motion still lacks, in the main worktree ${MAIN} (not in ${A}; you change no client code). Work exactly as art top-up 4 did (${MAIN}/yard/notes/art-topup-4.notes.md is the method: model sheets, the matte, laying a new pose over the idle so feet and scale agree, finals and the manifest; ${MAIN}/docs/yard/noir/style/packet-B.md is the style). Paths you own: yard/tools/art/** (rows and tables), art-runs/yard-noir/** except every final/B-frozen-* folder, final/B-standin and review/, and your notes file yard/notes/art-topup-5.notes.md. Commit your tracked paths locally, paths named; do not push.

The list, from the design's 4.12 (read the reasons there) and the look's defect 7 (a cut from the hurt or attack painting back to rest moves a head 30 to 80 px in one frame): a recover painting (halfway between the hurt pose and rest: straightening, weight coming back over the feet) for Augie, the Mugger, the Goon and the Pickpocket, the figures a player sees hit most; a contact frame for every remaining enemy whose attack painting shows the weapon raised and who has none yet (find them by looking at every attack painting in the set, and list which you judged raised); a fall (defeat) for each remaining heavy who still drains away in his hit painting (the design names the heavies: the Bouncer, the Picket Captain, Gus, Penhallow, the Sandhog). Each is the same person as that character's model sheet and other poses, on the same canvas and feet line, facing as the others face. Name the new pose recover in the manifest; contact and defeat as they are already named.

Look at every picture alone, laid over the idle, and in place at game size; redo what fails with the reason recorded (at most three tries; one that still fails is listed and not shipped). Then pnpm art:catalog B and pnpm art:finals B (from ${MAIN}/yard), the art tool's tests, the trunk's art check read-only (pnpm yard art check --game four-dollars from ${A}/../yard-trunk/yard, pointed at this art run as top-up 4 did), and a contact sheet under ${ART.replace('/final/B', '')}/contact/topup-5/. Report each picture delivered or not, and each pose name and manifest field the client needs.`,
      { phase: 'Build', model: 'opus', schema: S({ delivered: ARR, not_delivered: ARR, pose_names: ARR, client_needs: ARR, check: STR, commit: STR }) })),
  ])

  phase('Look')
  const last = await step('motion2:finish', `${HEAD}

${NOTES}

Your task: take the second batch of paintings, look at the whole as the owner would, and leave a build. The wiring stage: ${wire ? cut(wire.built, 1500) + ' Open: ' + cut(wire.open, 500) : 'did not come back; do its task first, as its notes in the motion notes file stand.'} The painter: ${paint ? 'delivered ' + cut(paint.delivered, 1500) + '; pose names ' + cut(paint.pose_names, 500) + '; the client needs ' + cut(paint.client_needs, 800) : 'did not come back; wire nothing of its list and say so.'}

1. Wire the recover painting: after a hit, the hurt painting gives way to recover and then to rest, timed so the head never jumps more than a few pixels in a frame (measure the largest one-frame head move in the hit and attack strips before and after, and say both). Wire the new contact and defeat paintings as the first batch was. Tests as before; nothing depends on a painting that is not there.
2. Build the client with the real art and play three fights in a real browser at 1440x900 at light and at lively, and one at 1024x768. Record frames and look at them. Judge against the owner's sentence, one row for each of idle, hit reaction and attack: met, partly or not, with the frames. Fix what you find that is yours to fix, with a regression test each; list the rest worst first.
3. pnpm game, pnpm gfx and pnpm gfx:input: green wherever the base is green; name the base's own failures. Commit and push.
4. The build to play: in ${A}/yard run pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build, then replace the contents of ${OUT}/ with packages/client/dist/ in one step (build into a scratch folder first and swap, so a page being played never loads half a build) and write ${OUT}/BUILT-FROM.txt with the branch, the commit and the date. The maintainer serves it; do not start or stop any server on ports 4832, 4834, 4836, 4841 or 4850.`,
    { phase: 'Look', model: 'opus', schema: S({ wired: ARR, head_jump: STR, owner_table: ARR, fixed: ARR, left: ARR, loops: STR, build_folder: STR, commit: STR }) })

  return { wire, paint, last }
}

const result = await unit(second)
return finish({ result })
