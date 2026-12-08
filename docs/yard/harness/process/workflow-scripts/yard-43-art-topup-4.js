export const meta = {
  name: 'yard-art-topup-4',
  description: 'Four Dollars art, a top-up while the image plan lasts: the contact, guard and fall poses the motion study asked for, the six unpainted enemies and six cards, the five district plates repainted to the bottom edge, then the second story\'s pictures; an independent look at every picture, and redos',
  phases: [
    { title: 'Paint', detail: 'one batch at a time, in priority order' },
    { title: 'Look', detail: 'every picture looked at alone and in place, then redos' },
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


// ---- yard-43: Four Dollars art top-up 4, in the main worktree
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const A = `${W}/yard-anim`
const J = `${W}/yard-join`
const ART = `${MAIN}/art-runs/yard-noir`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931), fully illustrated in style B, the pulp palette (${MAIN}/docs/yard/noir/style/packet-B.md; the owner's words in ${MAIN}/docs/yard/BRIEF.md 5.1: an authentic pulp cover, less busy, less orange, rain only where it rains; 5.14: every monster its own skin, one face a person). This run paints what the game still lacks while the owner's image plan lasts (it is recorded as running to 2026-12-12), in the order below, so that what matters most exists if the run is cut short.

Where: the main worktree ${MAIN} (branch hyperdraft-yard-design-64a80661). Paths you own: yard/tools/art/** (rows and tables only, unless a tool is broken), docs/yard/noir/style/packet-B.md (tables only), art-runs/yard-noir/** except every final/B-frozen-* folder, final/B-standin and review/ (never touch those: the owner's running builds read some of them), and your notes file yard/notes/art-topup-4.notes.md (append as you go; continue from it if it exists, and never regenerate a picture already approved). Read-only: yard/packages and every other worktree. Commit your tracked paths locally, paths named; never git stash, reset, clean, rebase or push.

Read first: yard/notes/art-topup-2.notes.md and art-topup-3.notes.md and yard/notes/art-acts.notes.md (exactly how a batch is run: the pipeline, its commands, its looks, the model sheets, the matte, the finals and the manifest; do this the same way, painting ahead of the client with the art tool's own rows), packet-B.md, and the story bible's section on each recurring character's build, age and prop.

Rules: image generation only through python3 yard/tools/art/codex_image.py (the owner's own login), batch with -j 3 or single gen calls, one batch at a time on the whole machine: check with pgrep before each batch and wait if another is running (a second game's style stage may ask for the tool later; finish a batch, let it in, and carry on). Never run codex login or codex logout, bare sr, sr setup, sr login or sr switch, never restart the subrouter, and do not run pulp_briefs.py --write. Put nothing about the owner or this project in any request to an outside service beyond the picture briefs. If the wrapper says the session has no image tool or a usage limit is hit, stop generating and report exactly what failed; use no other image service and do not loop. To judge a picture, open it with the Read tool and look at it: a prompt is not evidence of what the picture shows. Keep raw and processed images apart and never write over a raw file. The repository is public: no hostnames, addresses, keys or account names in anything you write. Write plainly.`

const LIST = `The list, in this order:
1. Poses the motion study asked for (${A}/yard/notes/motion-design.md, its list of paintings asked for; read the reasons there). A contact frame (the weapon brought down or released, the moment the blow lands) for Hale (gavel down), the Yard Bull (club down), the Flatfoot (baton down), Benny Lusk (baton down), the Picket Captain (sign down), the Sandhog (pick in) and the Bootlegger (bottle away); for Augie a guard pose (forearms up) and a heavy-hit stagger (a knee down); a fall each for Big Sal and the Peacoat. Each is the same person as that character's model sheet and existing poses, on the same canvas and feet line, facing as its other poses face, so a swap between poses does not jump: check by laying the new pose over the idle. Name each pose in the manifest the way the existing poses are named and say the names in your report (the client will be taught them afterwards).
2. The six enemies that have no painting of their own: runner, debtor, benny_lusk, hales_shadow, old_sandhog, trapped_sandhog (the newest content names them: read their rows in ${J}/yard/packages/content-noir for who each is; the owner's rule is that every monster has its own skin, and a recurring person keeps one face). Each with idle, attack and hit, and for those in item 1's spirit a contact frame where the attack painting raises a weapon.
3. The six cards with no picture: airtight_case, dead_to_rights, method, on_the_payroll, rub_salt_in, throw_the_book (their text is in ${J}/yard/packages/content-noir; a picture brief each, in the pool's manner).
4. The five district plates repainted to the bottom edge: ${MAIN}/yard/notes/art-hub-asks.md section 1, as written there.
5. The second story's pictures: ${MAIN}/docs/yard/noir/story-v2/art-list.md (with STORY.md and outline-people.md for who each person is). Paint in the list's own priority order; reuse marked there is reuse, not a new picture. The story's build has not started, so paint ahead with the art tool's own rows and keys as the list names them.`

const art = async () => {
  phase('Paint')
  const paint = await step('art4:paint', `${HEAD}

Your task: paint the list. ${LIST}

Look at every picture alone and in place at game size beside the detective and the scene's other figures; redo what fails, with the reason recorded; keep each recurring character recognisable; measure the hue spread against the set (a picture led by orange fails unless its brief names an orange thing). Then run pnpm art:catalog B and pnpm art:finals B (from ${MAIN}/yard) and the art tool's tests, and make a contact sheet for each of the five items under ${ART}/contact/topup-4/. Report each picture delivered, redone (why) or not delivered (why), the keys and manifest fields the client needs for each new pose and figure, and where the sheets are.`,
    { phase: 'Paint', model: 'opus', schema: S({ delivered: ARR, not_delivered: ARR, pose_names: ARR, client_needs: ARR, sheets: ARR, image_route: STR, tests: STR, commit: STR }) })

  phase('Look')
  const look = await step('art4:look', `${HEAD}

Your task: an independent look at what the painter delivered. You generate nothing and change nothing but your report: ${MAIN}/yard/notes/art-topup-4-look.md.

The painter's report: delivered ${cut(paint.delivered, 3000)}; not delivered ${cut(paint.not_delivered, 1000)}; pose names ${cut(paint.pose_names, 800)}; sheets ${cut(paint.sheets, 500)}.

Open every delivered picture with the Read tool. For each: does it show what its brief says; is it the same person as that character's other pictures (face, build, clothes, prop, colours; lay a new pose over the idle and say whether the feet and scale agree); style B as the packet words it (white or cream light, each thing its own colour, calm, no ink outline, no writing, no frame); a clean matte with nothing cropped; the facing right; for a plate, no people, the band calm where heads will be, and for the district plates no seam and no flat fill below the painting. Run the art check on the set (the trunk's tool, read-only: ${W}/yard-trunk/yard/tools/art/check; say its verdict lines for likeness, hue spread and coverage). List the failures worst first, each with what to change in its brief.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, passed: { type: 'number' }, failures: ARR, likeness: ARR, check_lines: ARR }) })

  const redo = await step('art4:redo', `${HEAD}

Your task: redo what the independent look failed, then finish the set. Notes: ${MAIN}/yard/notes/art-topup-4.notes.md (continue from it). The look: ${MAIN}/yard/notes/art-topup-4-look.md, read it in full. Failures: ${cut(look.failures, 4000)}; likeness ${cut(look.likeness, 1200)}; the art check ${cut(look.check_lines, 800)}.

Redo each failed picture with the change the look names (at most three tries a picture; one that still fails is listed with its best try kept apart, not shipped). Carry on with any item of the list the painter did not reach: ${cut(paint.not_delivered, 1500)}. ${LIST}

Then pnpm art:catalog B, pnpm art:finals B, the tests, fresh contact sheets, and a copy of final/B whole to ${ART}/final/B-frozen-topup4 (cp -R, removing an older copy at that path first) for the client's builders. Commit your tracked paths. Report what shipped, what did not and why, and every key and manifest field the client needs.`,
    { phase: 'Look', model: 'opus', schema: S({ shipped: ARR, not_shipped: ARR, client_needs: ARR, frozen: STR, tests: STR, commit: STR }) })

  return { paint, look, redo }
}

const result = await unit(art)
return finish({ result })
