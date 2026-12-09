export const meta = {
  name: 'yard-motion-join',
  description: 'Four Dollars: the motion branch joined with the one trunk, the back-row blow that lands in empty air fixed, an independent look, and one build with both tunings and the new motion for the owner to play',
  phases: [
    { title: 'Join', detail: 'merge the trunk into the motion branch, loops green' },
    { title: 'Stage', detail: 'a blow reaches the man it hits' },
    { title: 'Look', detail: 'an independent look, fixes, the build' },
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


// ---- yard-49: Four Dollars, the motion branch joined with the trunk
const A = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-anim'
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const OUT = `${MAIN}/art-runs/yard-noir/review/play-build-1208`
const T = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk'

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B; painted figures, one painting a pose). The owner plays it and asked on 2026-12-07 (${MAIN}/docs/yard/BRIEF.md 5.16; quoted here, binding):
> I'd like better animations for the detective game that I have: some light idle animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for attacking.
The maintainer's reading: in a fight every figure (the player's and each enemy, bystanders too) idles lightly, visibly reacts when it is hit, and visibly moves when it attacks. "Light" is the owner's word for the idle: alive, never wobbling. The stage already has a motion system (yard/packages/client/src/stage: motion.ts channels, rig.ts with a 1.2% breath, a lunge, a knock, a shake and a squash, director.ts, actors.ts with pose paintings, effects.ts, cues.ts; encounter/beats.ts and cues.ts), and the owner, having played it, still asked: so what is there today is too small to see, missing for some figures or moves, or reads as dead. Find out which by measuring, then make it right. Earlier words of the owner that bind this work: BRIEF 5.4 (few words, symbols and numbers; no on-screen timer; staging must make sense), 5.6 (two loops, each fast), 5.10 ("built very conservatively"; he wants things that pop), 5.11 (asked for a direction, build that step and one beyond and let him play both), 5.13 (things must not awkwardly pop in; graceful resizing).

Where: the git worktree ${A} (branch yard-anim, cut from the join branch's head; pnpm installed; run commands from its yard/ folder). Work only there and commit as you go with paths named; push with: git push -u origin yard-anim. Never run git stash, reset, clean or rebase. The motion is built (two passes: ${A}/yard/notes/motion-design.md, motion.notes.md, motion-look.md and the strips beside them; three levels, off, light and lively; paintings for contact, guard, stagger, defeat and recover read from the art manifest). Meanwhile the trunk became one head (origin/yard-trunk, checked out at ${T}, which you never write): the gameplay retune with two tunings chosen as a variant on the new-run screen, the Act 1 boss's clock, the elites' second reward, the client's fixes for the reward and Study screens and the status chips, a waiting wave kept inside the picture (packages/client/src/stage/scene.ts insidePicture), a game argument on every command, and a second game's scaffold (yard/games/delve, yard/runs/delve: never write there). The owner is playing the trunk's build from ${OUT} on port 4838 and the motion build from another folder on port 4836: start or stop no server on ports 4832 to 4850, and write to ${OUT} only in your last step, as one swap. Never anchor a chip, plate or label to a moving body. Leave yard/packages/client/public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted if a build rewrites them.

The two loops (yard/loops/README.md): motion is pure functions of time and is proven by tests that sample the rig at chosen times; screens are proven in the graphics loop (pnpm gfx, pnpm gfx:input, with YARD_ART_OUT=${ART} for any client build; the frozen page that the loop photographs must stay still, so every picture is the same whenever it is taken). pnpm game must stay green (it typechecks the client). The machine is shared with three other runs: use at most 2 workers, start one browser at a time, and a timeout under load is run again alone before it is called a failure. Every real defect gets a regression test. The owner's asks are marked in code with a dated comment (2026-12-07), never in player text. Image generation is not part of this work: a painting you want (a hurt pose, an attack pose) is an ask in a list, not a job you start. Close every browser and server you start. The repository is public: no hostnames, addresses, keys or account names in anything you write. Write plainly.`

const join = async () => {
  phase('Join')
  const merged = await step('mjoin:merge', `${HEAD}

Your task: bring the trunk into the motion branch. In ${A}: git fetch origin, then merge origin/yard-trunk into yard-anim. Read every conflict on both sides (the stage's files changed on both: the trunk's insidePicture and chip fixes, the motion's rig, director, actors, fit and effects; the client's settings and save now hold both the variant and the motion level; the art tools' rows). Keep both sides' behaviour and say for each conflicted file what each side did and what the result does. Then: pnpm install; pnpm game green; pnpm gfx and pnpm gfx:input green with YARD_ART_OUT=${ART} (the trunk is green on both, so a failure here is this merge's or the motion's: fix it at its cause with a regression test; the motion branch's earlier base failures, the resize sweep on the reward and Study screens and three input specs, are fixed on the trunk and must be green now). The graphics loop's frozen pictures must equal the trunk's except where a rest pose changed: list each picture that differs and why. Re-check that the motion's own specs still pass on the joined game under both variants. Commit the merge and each fix, and push (git push origin yard-anim).`,
    { phase: 'Join', model: 'opus', schema: S({ conflicts: ARR, fixes: ARR, pictures_changed: ARR, loops: STR, open: ARR, commit: STR }) })

  phase('Stage')
  const reach = await step('mjoin:reach', `${HEAD}

Your task: a blow reaches the man it hits. The second pass's look found the one place the motion still breaks the owner's rule that staging must make sense (BRIEF 5.4): an enemy striking from the back of the row lands its blow in empty air, 300 to 700 px short of Augie, while the impact mark appears on Augie (a Goon past the Mugger, the Bookkeeper past the Bouncer, the Sandhog's pick beside Dunne, the Yard Bull's club beside the Mugger: ${A}/yard/notes/motion.notes.md and the strips in yard/notes/motion-paint5/). The reach is set by weight class, not by distance. The merge stage's report: ${cut(merged.fixes, 800)} Open: ${cut(merged.open, 600)}

Fix it so that every melee blow's contact painting meets its victim: the striker steps out of the row to striking distance as its act begins (Augie already walks to his target and back at a walk's pace), strikes, and steps home, with the figure acting drawn in front of its line as the last stage made it; a shot, a throw and a call stay where they stand. Choose how the time is found: the approach rides inside the act's existing lead and wind-up where the distance allows, and where it cannot, the act's lead grows by the least that reads, by class, and you name the milliseconds (the earlier rule stands: no beat grows without its name and size, input is never held, the skip clears everything, the off level is not slower than the trunk). Two enemies striking in a row must not cross through each other in a way that reads as a muddle, and a figure stepping out must not cover an intent, a chip or a number that the player needs at that moment. Then the smaller leftovers of the second pass that need no painting: getting up from one knee into a step that faces the other way (rise facing as he knelt, then turn), and the Mugger's shear on the first frame back from his attack painting. Tests fail on the code you start from: for every melee enemy in all three acts at every row position, the contact painting's weapon end is within the designed distance of the victim's body on the damage number's frame; the enemy turn's length at each level against the trunk's, by class; off no slower. Fresh strips of a back-row blow for a small, a medium, a heavy and a boss figure, before and after, at light and lively. pnpm game, pnpm gfx and pnpm gfx:input green. Commit and push.`,
    { phase: 'Stage', model: 'opus', schema: S({ built: ARR, timings: STR, tests: STR, strips: ARR, loops: STR, open: ARR, commit: STR }) })

  phase('Look')
  const look = await step('mjoin:look', `${HEAD}

Your task: an independent look at the joined game, as the owner would play it. You change no code. Report: ${A}/yard/notes/motion-join-look.md (commit it and push).

The merge: ${cut(merged.conflicts, 1200)} The staging fix: ${cut(reach.built, 1200)} Timings: ${cut(reach.timings, 500)}

Build the client with the real art, serve it on a port outside 4832 to 4850, and play in a real browser at 1440x900 by mouse and at 1024x768: Act 1 through its boss on loose at light, an elite and the boss on extra loose at lively, and two Act 2 or 3 fights from recorded runs with back-row strikers. Record frames and look at them. Judge against the owner's sentence, one row for each of idle, hit reaction and attack: met, partly or not, with frames. Then worst first: any blow that does not reach, any figure that crosses another in a muddle, covers an intent or a number, slides, pops, tears, or stands dead; any place the join broke what either side had (the variant chooser, the run bar, the boss's countdown chip, the elite's take screen, the reward and Study screens at 1280 and 1024, a waiting wave at the picture's edge, the settings' motion level surviving a reload and a variant change, run recording). Compare an enemy turn's length with the trunk's build at each level. Say plainly whether this is the build to put in front of the owner.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, timings: STR, verdict: STR, commit: STR }) })

  const fix = await step('mjoin:fix', `${HEAD}

Your task: fix what the look found, then leave the build. The look: ${cut(look.report, 2000)}; table ${cut(look.owner_table, 1000)}; defects ${cut(look.defects, 4000)}; verdict ${cut(look.verdict, 500)}.

1. Fix each defect at its cause with a regression test; say what you left and why. pnpm game, pnpm gfx and pnpm gfx:input green. Fetch and merge origin/yard-trunk once more if it moved (take the trunk's side for anything under yard/games/delve and yard/runs/delve), rerun the loops, commit and push yard-anim.
2. The build: in ${A}/yard run pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build; copy packages/client/dist/ to a new folder beside ${OUT}, write its BUILT-FROM.txt (branch, commit, date, the art folder, both variants and the three motion levels with how to choose each), then swap it into ${OUT} with two renames so a page being played never loads half a build, keeping the replaced build in your scratch folder. The play server on port 4838 serves that folder: after the swap, fetch its index over HTTP and confirm it is the new one. Start or stop no server.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, loops: STR, build_folder: STR, served: STR, commit: STR }) })

  return { merged, reach, look, fix }
}

const result = await unit(join)
return finish({ result })
