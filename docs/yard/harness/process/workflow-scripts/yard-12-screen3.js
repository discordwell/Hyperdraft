export const meta = {
  name: 'yard-screen-v2-part-3',
  description: 'YARD: the whole of Act 1 on the redrawn screen: merge the finished game (all 27 hand-staged cases, the test players, the check) into the screen branch, build what the check and the second look asked of the client and the content, then an independent look at every case in a real browser and its fixes, ending in a build the owner can play',
  phases: [
    { title: 'Merge', detail: 'the finished game into the screen branch; the asks', model: 'opus' },
    { title: 'Look', detail: 'every case in a real browser, then the fixes and the full suite', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const CORE2 = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2'
const ART = `${MAIN}/art-runs/yard-noir/final/B-frozen-1205`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const D = `${ROOT}/yard/notes/design-v2`
const SHA = (args && args.core) || '750a40dd'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder with a browser client (${ROOT}/yard/packages/client, React with a PixiJS stage, skin B "pulp"; read its README). The owner looked at an earlier encounter screen and said (${ROOT}/docs/yard/BRIEF.md 5.4, 2026-12-04, binding): "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to"; an enemy's intent is a symbol and a number plus the symbol of any status it will inflict; statuses sit under each character "Street Fighter style"; "I don't want a timer"; characters "change their positions relative to what they're doing"; a person a step mentions is in the picture, moving slightly and plainly not interactable; "it should still make sense"; "often this might mean changing the background". Two runs rebuilt the screen to that and two independent looks checked it on five cases. Meanwhile another run wrote all 27 Act 1 cases by hand on the new encounter model, staged for this screen, and nobody has yet seen 22 of them in the browser. This run puts the whole act on the screen and ends in a build the owner can open and play. The owner will not playtest for defects: what the screen shows must be exactly what the rules will do, and every case must make sense to the eye.

Read first: ${D}/rulings.md (the maintainer's rulings; ${MAIN}/yard/notes/design-v2/rulings.md is the newest copy), ${D}/ui-v2.md and ${D}/ui-v2-additions.md (the screen's design), ${D}/encounter-v2.md sections 6 and 7 (how a case is staged), ${ROOT}/yard/notes/screen-look-2.md and screen-fix2.notes.md (the screen as it stands and what was left), ${ROOT}/yard/notes/screen-core-asks.md and screen-art-asks.md, and BRIEF 5.3 to 5.5. Screenshots so far are in ${ROOT}/yard/packages/client/shots/v2/ (fix2/ and look2/ are the newest).

Where: the git worktree ${ROOT} (branch \`yard-screen\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Another run is retuning the game's numbers and cards in ${CORE2} and will be merged with this branch later by the maintainer: never touch that worktree or ${MAIN} (both read-only to you). So change numbers nowhere (enemy HP and hits, card values, wave turns, tuning): this run changes how a case is staged and drawn (spots, poses, facing, ways, who waits where, lines), the client, and what the client needs from the observation. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-screen\`.

The art: the finished pictures, frozen for this run, are in ${ART} (manifest.json and 283 files). Build and test with \`YARD_ART_OUT=${ART}\`. An art run is painting more (left-facing poses, a doorway, occluder and way shapes in the manifest); draw from the manifest what it holds and nothing it does not.

Rules:
- Fix a defect where it starts, not where it shows. Each real defect gets the test that fails on the old code.
- The screen may not lie and may not guess: every symbol and number is read from the observation or the engine's own calls; a number shown is the number that lands.
- Subtract first: what a change replaces is deleted with its styles, layout room and tests. Skin A keeps working.
- At most 30 visible words at rest on every settled screen of a played encounter, card text counted beside it; no turn number and no timer anywhere a player looks.
- Colours only as tokens in the skin files; do not drift to orange and black.
- Look at your work: photograph what you change with Playwright at 1440 by 900, 1280 by 720 and 1024 by 768 (own port: \`YARD_E2E_PORT=4831\`; ports 4832 and 4833 are taken; one browser run at a time), open the pictures, and fix what reads badly before you finish. Shots in packages/client/shots/v2/.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\` and \`pnpm client:build\`, and commit. The machine is shared and often heavily loaded (another run is simulating games): a timeout under load is rerun alone before it is believed.`

const result = await unit(async () => {
  phase('Merge')
  const merge = await step('merge', `${HEAD}

Your task: step 1, the finished game into the screen branch, and what was asked of the client. Notes file: ${ROOT}/yard/notes/screen-m3.notes.md.

1. Merge the main line (\`git merge hyperdraft-yard-design-64a80661\`, documents only) and then the game as finished and checked: \`git merge ${SHA}\` (branch yard-core2 at that commit: the remaining 22 cases staged by hand, the lead board, the test players' work, the independent check's fixes; read ${CORE2}/yard/notes/game2-check.md and its client asks in ${CORE2}/yard/notes/core2-client-asks.md, both read-only). Both sides changed the core: this branch made one call for the plan after a staged spend (core/src/plan.ts; landing.ts and spendLanding are gone) and the truth of the aim tag (ifCleared); the other side changed narration, rule 29's words, the leaf and the fits. Resolve every conflict by reading both sides and keeping both intents; where the other side's code reads something this branch deleted, move the reader. Then every reference fixture and client test follows the cases as they are really staged: hand-made patches that stood in for unstaged cases go (Twelve Dollars' and any other), and a test that pinned a seed's hand is found again with its own finder, never weakened.
2. The check's asks of the client, each drawn and tested: a wave that comes in with nobody in it draws nothing; an enemy that arrives as the case closes is named by its kind; held symbols placed when a kill opens the next beat fly from the held tray to their step and the log says Held; the END TURN plan and the tell agree when a staged spend changes who a wave brings (read what the engine gives and show the count with its cap where the engine cannot fix it; do not change the engine's rule, the retuning run is doing that).
3. The screen's own ask of the content (screen-core-asks.md item 7): a step may say which way the detective faces (\`faces\`), observed with the step and with the detective's place on the stage, with a content lint that a step's pose faces its subject; set it for every step of the 27 cases where the subject is on his left. The client turns him only when the manifest holds that pose facing left (never by mirroring); until then it draws what it draws today. For Down the stairs in the first case use what screen-fix2.notes.md proposes.
4. What the check's table of 27 cases lists as off on the stage and is not a number: the Professor in the School on Cable Street and the beat cop in the Shell Game come in at the left edge and walk across the detective (give each a way in that makes sense in its picture); the Water Tower's fence step shows "0 of 3" after the bull is down until its beat opens (say why and fix the cause if it is the screen's); Debtors who fall back to "a yard man" on the Mugger's art; anything else in that table that is the stage's.
5. Photograph the first turn of all 27 cases at 1440 by 900 into shots/v2/m3/ (a reference state or a scripted start for each; add what the hooks need), look at every one, and fix what is plainly wrong: a figure off the floor or in furniture, a line over a chip, a bystander where a fighter stands, a way with nobody at it, a plate that does not match the case's words. List what you could not fix and why.

Report what was merged and how each conflict went, what was built, and the 27 pictures with one line each on how the case reads.`,
    { phase: 'Merge', model: 'opus', schema: S({ merged: STR, done: ARR, cases: ARR, left: ARR, tests: STR, commit: STR }) })

  phase('Look')
  const look = await step('look3', `${HEAD}

Your task: an independent look at the whole of Act 1 on the screen, without trusting its builders. You fix nothing. Report: ${ROOT}/yard/notes/screen-look-3.md (commit it), with the screenshots you cite in packages/client/shots/v2/look3/. The earlier looks' tools are in ${ROOT}/yard/notes/screen-look-2-tools/ (a browser held open behind a small driver, a lockstep comparison with a Node copy of the game, and a sweep that stages every legal spend and compares the page with the real end of turn); reuse and extend them.

What the builders say: ${cut(merge.done, 2500)}. Case by case: ${cut(merge.cases, 3500)}. Left: ${cut(merge.left, 1000)}.

Build the client with the real art, serve it, and drive a real browser with real clicks, drags, keys and touch.
1. Every one of the 27 cases, played from its first turn to its end by your own choices (cracked, and for at least six ordinary cases passed by fighting instead), each at one of the three sizes so that every size sees nine. For each case: does the picture make sense with the case's words and steps at every beat (who stands where, who he faces, where people come in from, what the background is, what changes when the camera turns); can you tell from the screen alone what will hit you, what the case needs and who is coming; does anything overlap, float, clip or stand in furniture; is anything said in words that should be a symbol; the worst word count. One line per case and a screenshot of its worst moment.
2. The sweep on every case: every legal spend staged at every turn you play, the page against the real end of turn (heart tag, chips, arrivals, what closes). Any difference is the worst kind of defect.
3. Two whole Act 1 runs from the title to the summary by real input, one by mouse at 1440 and one by touch at 1024: the board of leads, an off-duty day of each kind, the reward and its card pick, the Fence, Study, Rest, a death or a win. Is every screen of the run in the same hand as the fight (skin B), readable, without a wall of words; does anything still show a turn number, an old rule (Heat, Stalling, the bill, Reeling, Blurred) or a debug look?
4. Drinking in play in a case that pours (Two Drunks Swinging, the Jungle): the chip, the marks on drawn cards against what the cards then do, the refusal at ten.
5. The owner's sentences in BRIEF 5.4, one by one, now across all 27 cases: yes, partly or no, naming the cases that fail each.
6. Sound and motion: with the sound on, does each kind of event (a hit, a block, a step filled, a wave in, a case closed, a drink) make its sound and move; is anything silent or still that should not be; do the bystanders move slightly.
Return the defects worst first, each with what you did, what you expected, what happened and the screenshot, marked as the screen's, the staging's (content) or the art's.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, cases: ARR, owner_table: ARR, defects: ARR, run_screens: ARR, word_counts: STR, shots: ARR }) })

  const fix = await step('fix3', `${HEAD}

Your task: fix what the third look found, then prove the whole client and leave a build the owner can play. Notes file: ${ROOT}/yard/notes/screen-fix3.notes.md. Its report: ${ROOT}/yard/notes/screen-look-3.md. Its defects, worst first: ${cut(look.defects, 7000)}. The run's screens: ${cut(look.run_screens, 1500)}.

Fix every defect that is the screen's or the staging's at its cause, worst first, each with the test that fails before the fix where a test can hold it. A defect that is the art's goes into ${ROOT}/yard/notes/screen-art-asks.md with exactly what is wanted; one that needs a number changed goes into ${ROOT}/yard/notes/screen-core-asks.md. One you judge not worth fixing is listed with the reason. Then the full browser suite in skin B alone on port 4831 with the real art (\`YARD_ART_OUT=${ART} YARD_E2E_PORT=4831 pnpm client:e2e\`), every failure read and fixed or the test brought up to date with the reason, then the gates. Last, build the client with the real art and copy the build (packages/client/dist) to ${ROOT}/yard/packages/client/play-build/ (ignored by git: add the ignore line), and say in your report the exact commit it was built from. Report what is fixed, what is left and why.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, asks: ARR, e2e: STR, build: STR, tests: STR, commit: STR }) })

  return { merge, look, fix }
})
return finish({ result })
