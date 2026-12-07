export const meta = {
  name: 'yard-motion',
  description: 'Four Dollars: figures that idle, react when hit and move when they attack. Study what the stage does today and design, build, an independent look, then fixes and a build to play',
  phases: [
    { title: 'Study', detail: 'measure what moves today, design the motion' },
    { title: 'Build', detail: 'the motion, its tests and frame strips' },
    { title: 'Look', detail: 'an independent look in a real browser, then fixes and a build' },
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


// ---- yard-40: Four Dollars, motion: idles, hit reactions and attacks
const A = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-anim'
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const OUT = `${MAIN}/art-runs/yard-noir/review/play-build-motion`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B; painted figures, one painting a pose). The owner plays it and asked on 2026-12-07 (${MAIN}/docs/yard/BRIEF.md 5.16; quoted here, binding):
> I'd like better animations for the detective game that I have: some light idle animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for attacking.
The maintainer's reading: in a fight every figure (the player's and each enemy, bystanders too) idles lightly, visibly reacts when it is hit, and visibly moves when it attacks. "Light" is the owner's word for the idle: alive, never wobbling. The stage already has a motion system (yard/packages/client/src/stage: motion.ts channels, rig.ts with a 1.2% breath, a lunge, a knock, a shake and a squash, director.ts, actors.ts with pose paintings, effects.ts, cues.ts; encounter/beats.ts and cues.ts), and the owner, having played it, still asked: so what is there today is too small to see, missing for some figures or moves, or reads as dead. Find out which by measuring, then make it right. Earlier words of the owner that bind this work: BRIEF 5.4 (few words, symbols and numbers; no on-screen timer; staging must make sense), 5.6 (two loops, each fast), 5.10 ("built very conservatively"; he wants things that pop), 5.11 (asked for a direction, build that step and one beyond and let him play both), 5.13 (things must not awkwardly pop in; graceful resizing).

Where: the git worktree ${A} (branch yard-anim, cut from the join branch's head; pnpm installed; run commands from its yard/ folder). Work only there and commit as you go with paths named; push with: git push -u origin yard-anim. Never run git stash, reset, clean or rebase. Another run is changing the client on the join branch at the same time (the new-run screen, the run bar, card faces, the reward screens, and a fault where status chips under figures shift 2 to 4 px between page loads): keep your changes inside the stage's motion, rig, director, actor and effect files and their tests as far as the work allows, do not restructure files you do not need, and never anchor a chip, plate or label to a moving body. Leave yard/packages/client/public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted if a build rewrites them.

The two loops (yard/loops/README.md): motion is pure functions of time and is proven by tests that sample the rig at chosen times; screens are proven in the graphics loop (pnpm gfx, pnpm gfx:input, with YARD_ART_OUT=${ART} for any client build; the frozen page that the loop photographs must stay still, so every picture is the same whenever it is taken). pnpm game must stay green (it typechecks the client). The machine is shared with three other runs: use at most 2 workers, start one browser at a time, and a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The owner's asks are marked in code with a dated comment (2026-12-07), never in player text. Image generation is not part of this work: a painting you want (a hurt pose, an attack pose) is an ask in a list, not a job you start. Close every browser and server you start. The repository is public: no hostnames, addresses, keys or account names in anything you write. Write plainly.`

const motion = async () => {
  phase('Study')
  const study = await step('motion:study', `${HEAD}

Your task: measure what moves today and design the motion. You change no client code in this stage. Notes file: ${A}/yard/notes/motion.notes.md (append as you go; continue from it if it exists). Deliverable: ${A}/yard/notes/motion-design.md, committed and pushed.

1. Build the client with the real art, serve it, and in a real browser at 1440x900 capture frames (about 30 a second) of: six seconds of a fight at rest; an enemy's attack on the player, unblocked and blocked; a multi-hit attack; the player's attack card on an enemy; a kill; a status tick (Bleed); an arrival; a buff and a debuff. From the frames, measure for each figure how many pixels its head, chest and feet move and for how long. Say for each of the owner's three asks (idle, hit, attack) what a player can see today, in pixels and milliseconds, and why it reads as still where it does (too small, too short, hidden by a pose swap, missing for a class of figure, the same for every figure, eased so it floats).
2. Count the pose paintings: for every character in the catalog, which poses exist (idle, attack, hurt, others) and which are missing; which figures are fighters, bystanders, waiting figures, summons.
3. Read how single-painting figures are animated in games of this kind (the reference deckbuilder's rigs: idle sway, hit shake, attack lunge; pose-swap games with a camera punch and a hit pause; the principles: anticipation, contact, follow-through, squash and stretch, secondary motion, hit-stop lengths). A few web reads are enough; say what you read.
4. Design, in ${A}/yard/notes/motion-design.md. For each move (idle, attack by kind: a blow, a shot, several hits, a heavy blow; taking a hit, a blocked hit, a status tick, death, buff, debuff, arrival, a card played by the player by kind) give the channels, lengths and sizes at 1440 wide, by weight class (small, medium, heavy, boss) so that no two classes move alike, and say which parts are a transform of the whole figure and which deform the painting (a mesh over the figure so the feet stay planted while the chest rises, the head bobs and the coat lags is the obvious tool: say whether Pixi's mesh gives it at this client's cost, and prototype it on one figure before you commit the design to it). Secondary motion that sells a hit: the shadow, an impact mark at the contact point, a dust puff at a landing, a flash, a short hit pause, a small stage punch on heavy hits only. Three levels, chosen in settings and by a query parameter: off (what reduced motion shows), light (the default: the owner's word) and lively (one step beyond, so he can play both). Rules of the design: no beat of the fight gets longer than it is today unless you name the beat and the milliseconds, input is never held by an animation, the skip still clears the queue, the contact frame of an attack lands on the cue that shows its damage, every figure's idle has its own phase and rate so a room never breathes in step, intents and chips stay readable while bodies move, and nothing pops (a move starts from where the figure is). List the paintings you would ask for (which figure, which pose, what it buys), worst gap first.
5. The test plan: which rig samples prove each move (sizes and times with tolerances), which frozen frames the graphics loop photographs, how a strip of frames is written for a reviewer, and the frame-time budget in a fight with five enemies.`,
    { phase: 'Study', model: 'opus', schema: S({ today: ARR, why_it_reads_still: ARR, poses_missing: ARR, design: STR, levels: STR, mesh_prototype: STR, paintings_asked: ARR, test_plan: ARR, open: ARR, commit: STR }) })

  phase('Build')
  const build = await step('motion:build', `${HEAD}

Your task: build the motion as designed. Read ${A}/yard/notes/motion-design.md and ${A}/yard/notes/motion.notes.md first; append to the notes as you go and continue from them if a build has started.

The study's summary: ${cut(study.design, 2500)} Levels: ${cut(study.levels, 600)} Mesh prototype: ${cut(study.mesh_prototype, 600)} Open: ${cut(study.open, 600)}

1. Build every move of the design at the three levels, on the stage's own clock and channels (no second animation system beside motion.ts). Where the design is wrong once it is on screen, change it, and say what you changed and why: the design is a plan, the screen is the judge.
2. Tests, each failing on the code you started from: rig samples for every move (the head moves at least the designed pixels in the idle while the feet stay within half a pixel; a hit moves the figure at least the designed distance within the designed time and it returns to rest; an attack's contact lands on the damage cue; two figures of one class are out of phase; the off level shows no movement at all; chips, plates and labels stay at their rest positions while the body moves); the frozen page is unchanged (the graphics loop's pictures do not change unless a rest pose changed, and then you say which and why); gfx:input: a card can be played and the turn ended during any animation, and the time from an action to the next accepted input is no longer than before (measure both); a resize during an animation leaves nothing off its place.
3. Measure the frame time in a fight with five enemies at light and lively (95th centile, this machine, real art) and say it. If the mesh costs too much, fall back by class and say so.
4. Strips for a reviewer in ${A}/yard/packages/client/shots/motion/: for each move, eight frames side by side at 1440x900, at light and at lively, and the same moves from the starting commit for comparison.
5. pnpm game, pnpm gfx and pnpm gfx:input green. Commit and push.`,
    { phase: 'Build', model: 'opus', schema: S({ built: ARR, changed_from_design: ARR, tests: STR, frame_time: STR, input_latency: STR, strips: ARR, loops: STR, open: ARR, commit: STR }) })

  phase('Look')
  const look = await step('motion:look', `${HEAD}

Your task: an independent look, as the owner would see it. You change no code. Report: ${A}/yard/notes/motion-look.md (commit it and push).

What the builder says it did: ${cut(build.built, 2000)}; changed from the design: ${cut(build.changed_from_design, 800)}; open: ${cut(build.open, 600)}.

Build the client with the real art, serve it, and play at least three fights in a real browser (a hallway fight with several enemies, an elite, a boss) at 1440x900 by mouse and one at 1024x768, at each of the three levels. Record frames and look at them, do not trust the tests. Judge against the owner's sentence, one row for each of idle, hit reaction and attack: met, partly or not, with frames. Then, worst first, every place where the motion reads as jelly or wobble, floats, is slow, repeats identically across figures, breaks a painting (a tear, sliding feet, a pose swap that jumps), hides or shakes an intent, a chip or a number, covers a card, delays a click, pops, or is simply too small to notice at arm's length. Compare an enemy turn's length and a card play's length with the starting commit. Check the off level is still, the frozen page is still, a resize mid-animation, a kill during a multi-hit, a skip, and two enemies attacking in a row. Say plainly whether a player who asked for "a little bit more alive" would say it now is, at light, and whether lively is a real step beyond.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, timings: STR, verdict: STR, commit: STR }) })

  const fix = await step('motion:fix', `${HEAD}

Your task: fix what the independent look found, then leave a build to play. Notes file: ${A}/yard/notes/motion.notes.md.

The look: ${cut(look.report, 2500)}; table ${cut(look.owner_table, 1200)}; defects ${cut(look.defects, 4000)}; verdict ${cut(look.verdict, 600)}.

1. Fix each defect at its cause with a regression test. Rerun pnpm game, pnpm gfx and pnpm gfx:input green; take fresh strips of what changed. Commit and push. Say what you left and why.
2. A build to play: in ${A}/yard run pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build, copy packages/client/dist/ to ${OUT}/ (make the folder; if it exists, replace its contents) and write ${OUT}/BUILT-FROM.txt with the branch, the commit and the date. Do not serve it: the maintainer does. Do not touch any other folder under ${MAIN}/art-runs.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, tests: STR, loops: STR, build_folder: STR, commit: STR }) })

  return { study, build, look, fix }
}

const result = await unit(motion)
return finish({ result })
