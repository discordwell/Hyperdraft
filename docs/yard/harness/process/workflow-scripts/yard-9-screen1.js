export const meta = {
  name: 'yard-screen-v2-part-1',
  description: 'YARD: build the combat screen the owner asked for (read by eye: a symbol and a number for an intent, statuses under each figure, no turn counter, people standing where the story puts them) into the browser client, part 1: the foundation and symbol set, the plates and intent chips, the case band, the stage; then an independent look',
  phases: [
    { title: 'Foundation', detail: 'view types, fixtures, the symbol set, the four missing drawings, the art rows', model: 'opus' },
    { title: 'Screen', detail: 'chips and plates, the case band, the stage', model: 'opus' },
    { title: 'Look', detail: 'an independent look in a browser against the mocks and the owner words', model: 'opus' },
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
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const MOCK = `${MAIN}/art-runs/yard-noir/review/ui-v2/final`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const D = `${ROOT}/yard/notes/design-v2`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)
const R = S({ done: ARR, deleted: ARR, shots: ARR, word_counts: STR, departures: ARR, open: ARR, tests: STR, commit: STR })

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder with a browser client (${ROOT}/yard/packages/client, React with a PixiJS stage, skin B "pulp"; read its README). The owner looked at the encounter screen and said (${ROOT}/docs/yard/BRIEF.md 5.4, 2026-12-04, binding): "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to"; an enemy's intent is a symbol and a number (a fist, a knife, a bullet with "2x10") plus the symbol of any status it will inflict; statuses sit under each character "Street Fighter style" with a count that mostly drops by one a turn, and hovering gives "a slight tooltip"; "I don't want a timer"; characters "change their positions relative to what they're doing"; a person a step mentions is in the picture with slight animation and plainly not interactable; the background may change. A design run drew that screen and the maintainer ruled to build it. This run builds it. The owner will not playtest: what the screen shows must be exactly what the rules will do.

Read first: ${D}/rulings.md (the ruling and eight decisions), ${D}/ui-v2.md (the screen to build, decision by decision, with the symbol set, the tooltips' words, the word counts and what moves when), ${D}/audit.md sections 0, 2, 5.3, 5.6 and 6 (where the design fell short: the four drawings it lacks, the mismatches with the rules, the tests that prove the owner's points), ${ROOT}/yard/notes/core2-observation.md (what the rules engine now tells the screen, field by field) and ${ROOT}/yard/notes/core2-client-asks.md (what changed under the client and which browser tests wait for you). Look at the mock screens, which are the target: ${MOCK}/*.png and the HTML and ${MOCK}/tools/ that drew them (specs.mjs is shaped like the observation), and ${MOCK}/symbols.png. Look at today's screen in ${ROOT}/yard/packages/client/shots/skin-b/. Then BRIEF 5.4 itself. Where ui-v2.md and audit.md disagree, audit.md and rulings.md win; where a mock shows a number the model does not have (audit 0), the model wins.

Where: the git worktree ${ROOT} (branch \`yard-screen\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Your paths: \`yard/packages/client\` and notes. Another run is still changing the rules engine and the cases in another worktree and will be merged with yours later: do not edit packages/core, mechanics, content-noir, protocol, sim or wiki (if the observation lacks something the screen needs, write it in ${ROOT}/yard/notes/screen-core-asks.md and build against a fixture). Never touch another worktree; ${MAIN} is read-only to you. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-screen\`.

The art: the finished pictures are in ${ART} (283 files and manifest.json, which now has a \`people\` section for the six bystander figures, the detective's ninth pose \`force\`, all nine of his poses on a 737 by 815 canvas with the anchor at 360, and eight new backgrounds). Build and test with \`YARD_ART_OUT=${ART}\` so the client loads them.

Rules:
- Subtract first: an element the new screen replaces is deleted with its styles, layout room and tests in the same step, not hidden. Skin A (the ink skin) keeps working through the same components with its own tokens; do not design it, but do not leave it broken.
- The screen may not lie and may not guess: every symbol and number is read from the observation, a number shown is the number that lands (the truth tests in packages/client/e2e and packages/protocol/test/truth stay green and grow), and nothing the player cannot know is drawn.
- Everything a sentence used to say stays reachable: a tooltip on hover, a long-press on touch, focus on the keyboard, and the LOG. A player who cannot hover can still play.
- Count the words: audit 5.6's first test (at most 30 visible words at rest on each reference state, card text counted beside it; no element of five or more words but a line bubble, card text, a prompt or an open tooltip) is the measure of the owner's main point. No turn number and no timer anywhere.
- Colours only as tokens in the skin files, the palette the skin's own (pulp red, yellow, slate, cream, the deep blues and greens): measure the share of saturated pixels by hue in your screenshots' interface parts, and do not drift to orange and black.
- Look at your work: photograph each state you build with Playwright at 1440 by 900, 1280 by 720 and 1024 by 768 (own port: \`YARD_E2E_PORT=4831\`; one browser run at a time; never the full e2e suite except where your task says), open the pictures, compare with the mock, and fix what reads badly before you finish. Leave the shots in packages/client/shots/v2/.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish your step with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\` and \`pnpm client:build\`, and commit. The machine is shared: a timeout under load is rerun alone before it is believed.`

const result = await unit(async () => {
  phase('Foundation')
  const c0 = await step('c0:foundation', `${HEAD}

Your task: the foundation the three screen steps after you stand on. Notes file: ${ROOT}/yard/notes/screen-c0.notes.md.

1. The base. This branch is the rules engine's build at its staging commit merged with the main line. Run the client's unit tests and build, fix what the merge broke, and record the baseline. Make the client's art catalog list what the art now has (the six \`person\` figures as their own kind, the detective's \`force\` pose, the new backgrounds as each case's own picture) and follow the manifest for the detective's wider canvas; show a fight with the real art still stands him where he stood.
2. Fixtures. The five reference states (the same moments as the mocks: the first case on turn 1 with a bystander; the turn a wave's tell shows and the turn after; an elite mid-fight with statuses on both sides, a multi-hit intent and one that inflicts a status; the boss; the crowded cellar) as scenarios under \`?hooks=1\` built from real engine states wherever the engine can reach them, so every number is the engine's; where the unfinished cases cannot reach a moment yet, a hand-built observation checked against the types, marked as such.
3. The symbol set, drawn in code as the skin's parts (ui-v2's set merged with the card symbols the client already draws): every intent symbol, every status, the arrive and "again" marks, the heart tag, the fist, the pips, at the size they show in a fight and large, each with its accessible name and its tooltip words in one table that a test reads (no symbol without a name and words; no two that look alike at fight size: photograph the whole set as a sheet and look).
4. The four drawings the design lacks (ruling 6; audit 2.1): the aim preview that shows what a killing blow brings (who comes in if the room is cleared, with the "again" mark for an elite's returning people), the step with two ways, the rival's meter, and a cast enemy's face on its plate. Design each in the design's own language, mock it as the others were mocked, look, and write the decision into ${D}/ui-v2-additions.md.
5. The word counter: the browser test of audit 5.6 item 1 and item 2 (no turn number, no "HEAT", no \`data-turn\`), written now and failing on today's screen, as the measure the next steps drive to green. Report today's counts.`,
    { phase: 'Foundation', model: 'opus', schema: S({ done: ARR, fixtures: ARR, symbols: STR, additions: ARR, word_counts: STR, core_asks: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Screen')
  const c1 = await step('c1:plates', `${HEAD}

Your task: C1 of audit 5.3: intent chips and plates. Notes file: ${ROOT}/yard/notes/screen-c1.notes.md. The foundation: ${cut(c0.done, 2000)}; fixtures ${cut(c0.fixtures, 800)}; the four added drawings ${cut(c0.additions, 800)}; left open ${cut(c0.open, 600)}.

Build, in place of the intent lane's sentences and the enemy and player plates: an intent as a chip over the one who will act (the symbol of how, the number, "2×10" for hits, the rider symbol and count of any status it inflicts, a dashed chip with 0 for an action that does nothing now, the arrive chip with faces and a count for a call), with the by-then mark where the number that lands differs from the action's base; under every figure a health bar with its numbers and a row of status symbols with counts, Block as the shield with its number, the detective's heart tag showing what the coming enemy turn will cost him after Block; a cast enemy's face on its plate; no names on plates. The tooltip for each chip and status in the design's words, built from the observation (how the number is made, what the status does and how long it lasts), on hover, long-press and focus. Big enemies keep their size and their chips stay clear of every face. Delete the intent lane's text, the plates' name and word rows and the INCOMING sentence with their layout room and tests.

The truth test of audit 5.6 item 7 for the chips and the heart tag (ending the turn costs exactly the tag's HP; each hit deals its chip's number) over the reference states and a played run. Drive the word counter down and report it.`,
    { phase: 'Screen', model: 'opus', schema: R })

  const c2 = await step('c2:band', `${HEAD}

Your task: C2 of audit 5.3: the case band. Notes file: ${ROOT}/yard/notes/screen-c2.notes.md. Before you: ${cut(c1.done, 1800)}; left open ${cut(c1.open, 600)}.

Build, in place of the title block, the turn track and the row of worded step cards: the case's beats as trays, the open one lit with every open step in it, a chevron between beats and "+" between the steps of a beat; a step as a tile with its symbols and pips (a short name only where the design keeps one), ghost pips where a staged spend will land (from the engine's own landing call), a filled step stamped, a Defeat step as the burst with its enemy's face, the step with two ways and the rival's meter as the foundation designed them, the fist drawn lit only once the last wave is in (ruling 5), the optional step, and the passed stamp when a case ends by fighting. The tooltip for a step says what it asks, what filling it does and who it brings, in the wiki's words. Delete the title block, "TURN n", the fuse, the Scene plaque and every sentence in the band, with their layout room and tests; the room they free goes to the picture (the band is short now: check the big enemies and the picture's top again).

Tests: the word counter's second half (no turn, no "HEAT", no \`data-turn\`) green; a spend's ghost pips equal where the symbols land, on every reference state and over a played run; steps open together both lit. Rewrite the acceptance list's S1 and S4 for the new band.`,
    { phase: 'Screen', model: 'opus', schema: R })

  const c3 = await step('c3:stage', `${HEAD}

Your task: C3 of audit 5.3: the stage. Notes file: ${ROOT}/yard/notes/screen-c3.notes.md. Before you: plates ${cut(c1.done, 1000)}; band ${cut(c2.done, 1200)}; left open ${cut(c2.open, 600)}.

Build what makes the scene make sense (the owner: characters "change their positions relative to what they're doing"; a person mentioned is in the picture "with slight animation" and plainly not interactable; "often this might mean changing the background"): the detective standing at the spot of the step he last worked in its pose, walking there when it changes (the \`force\` pose for forcing a door, never a punch at a door); bystanders from the observation's people, upstage, smaller, with a slow sway, behind the plate's occluders where the manifest gives them, with no plate, bar or chip, no hover ring, and an Attack dropped on one springing back (hover says the name and "Not in the fight"); waiting figures dark at their way in with a rim that lights when their tell shows; the tell itself at the way in (faces and a count, no words, no number of turns); a wave walking in to the right end of the row; the opening line and a beat's line as one bubble that is never a turn; the change of picture when a beat opens (the cut, the mirror where the case says so); and the aim preview for a killing blow as the foundation designed it. Timings as ui-v2 gives them; everything respects the reduced-motion setting and the game stays playable while things move.

Tests: audit 5.6 item 3 in the browser (a bystander cannot be targeted), a figure's feet on the line and nobody overlapping a face at the three sizes with a bystander and a waiting pair in the picture, the detective's spot following the observation, the picture changing on the beat event. Then the whole encounter by eye: play the first case, the cellar and Big Sal's office from first turn to last in the browser at 1440 by 900, photograph each turn, and look at the run of pictures as a player would: does the scene make sense, can you tell what will hit you, what the case needs and who is coming without reading? Fix what does not.`,
    { phase: 'Screen', model: 'opus', schema: R })

  phase('Look')
  const look = await step('look', `${HEAD}

Your task: an independent look at the screen so far, without trusting its builders. You fix nothing. Report: ${ROOT}/yard/notes/screen-look-1.md (commit it), with the screenshots you cite copied to packages/client/shots/v2/look/.

What they say they built. Foundation: ${cut(c0.done, 1200)}. Plates and chips: ${cut(c1.done, 1200)}; words ${cut(c1.word_counts, 300)}. Band: ${cut(c2.done, 1200)}. Stage: ${cut(c3.done, 1400)}; words ${cut(c3.word_counts, 300)}. Departures from the design by their account: ${cut([c1.departures, c2.departures, c3.departures], 2500)}. Still to come in part 2, so not defects: the hand, the spend slots, END TURN, the piles, drinking's marks, the keyboard order and the label mode.

Build the client with the real art, serve it, and drive a real browser with clicks, drags and keys at 1440 by 900, 1280 by 720 and 1024 by 768.
1. The owner's sentences in BRIEF 5.4 about the screen, one by one, each answered with a screenshot: yes, partly (what is missing), or no.
2. Against the mocks: each mock beside the same state in the client. What the client lost, and what it does better.
3. As an expert player, play three whole encounters (the first case, the wine cellar, Big Sal's office) reading only the screen. On each turn: what will hit me and for how much, what does the case need, who is coming? Note every time you had to open a tooltip or the log to play correctly, and every time the screen and what happened next disagreed (compare each settled screen with the text game's observation at the same point, as VERIFY-client-b.md did).
4. Count the words on every settled screen of those three encounters, with the worst screens named. Search for any turn number, countdown or timer.
5. Symbols: can each be told from the others at fight size, at 1024 by 768, by someone who has never seen the sheet? List the pairs you confused and the ones whose meaning you could not guess before the tooltip.
6. Without a mouse: play one encounter by keyboard alone and one with touch events alone. What could you not reach?
7. Measure: contrast of every chip and count against what is behind it on the three darkest and three brightest backgrounds; the hue spread of the interface parts; any text cut off or overlapping at the three sizes.

Return the defects worst first, each with what you did, what you expected, what happened and the screenshot.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, word_counts: STR, confused_symbols: ARR, shots: ARR }) })

  return { c0, c1, c2, c3, look }
})
return finish({ result })
