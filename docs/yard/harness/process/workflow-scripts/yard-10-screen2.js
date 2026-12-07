export const meta = {
  name: 'yard-screen-v2-part-2',
  description: 'YARD: finish the combat screen the owner asked for, part 2: merge the rules engine as it now stands (held symbols, drinking third design) and make the plan the screen shows the plan the rules run (the damage tag and chips after a staged spend); the card table with few words and drinking marks; the stage and symbol defects the independent look found; then a second independent look and its fixes',
  phases: [
    { title: 'Truth', detail: 'merge the engine, the plan after a staged spend, the asks of the core', model: 'opus' },
    { title: 'Screen', detail: 'the table and drinking marks; the stage and symbol defects', model: 'opus' },
    { title: 'Look', detail: 'full browser suite, a second independent look, its fixes', model: 'opus' },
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
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const MOCK = `${MAIN}/art-runs/yard-noir/review/ui-v2/final`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const D = `${ROOT}/yard/notes/design-v2`
const SHA = (args && args.core) || 'yard-core2'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)
const R = S({ done: ARR, deleted: ARR, shots: ARR, word_counts: STR, departures: ARR, open: ARR, tests: STR, commit: STR })

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder with a browser client (${ROOT}/yard/packages/client, React with a PixiJS stage, skin B "pulp"; read its README). The owner looked at the encounter screen and said (${ROOT}/docs/yard/BRIEF.md 5.4, 2026-12-04, binding): "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to"; an enemy's intent is a symbol and a number plus the symbol of any status it will inflict; statuses sit under each character "Street Fighter style" with a count, and hovering gives "a slight tooltip"; "I don't want a timer"; characters "change their positions relative to what they're doing"; a person a step mentions is in the picture and plainly not interactable; "it should still make sense". Part 1 of the build put that screen into the client (intent chips, plates, the case band of beats and tiles, the stage). An independent look then played it and listed what is wrong: ${ROOT}/yard/notes/screen-look-1.md, defects worst first. This run finishes the screen. The owner will not playtest: what the screen shows must be exactly what the rules will do.

Read first: ${ROOT}/yard/notes/screen-look-1.md (all of it), ${D}/rulings.md (the maintainer's rulings, 1 to 15), ${D}/ui-v2.md and ${D}/ui-v2-additions.md (the screen's design, decision by decision), ${D}/audit.md sections 5.3 and 5.6 (the build steps and the tests that prove the owner's points), ${ROOT}/yard/notes/screen-core-asks.md, the part 1 notes ${ROOT}/yard/notes/screen-c0.notes.md to screen-c3.notes.md, and BRIEF 5.3 and 5.4. The mock screens are in ${MOCK} (PNG, HTML and the tools that drew them); part 1's screenshots and the look's are in ${ROOT}/yard/packages/client/shots/v2/ and its look/ folder: open the ones your task touches before you change anything.

Where: the git worktree ${ROOT} (branch \`yard-screen\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Another run is writing the game's cases and its test players in ${CORE2} and will be merged with this branch later: never touch that worktree or ${MAIN} (both read-only to you), and outside packages/client change only what your task names. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-screen\`.

The art: the finished pictures are in ${ART} (283 files and manifest.json). Build and test with \`YARD_ART_OUT=${ART}\` so the client loads them.

Rules:
- Fix a defect where it starts, not where it shows. Each defect the look found that a test could have caught gets the test that fails on the old code (say in your notes why the old tests missed it and close that gap, not only the one case).
- The screen may not lie and may not guess: every symbol and number is read from the observation or from the engine's own calls; a number shown is the number that lands; nothing the player cannot know is drawn. Where what lands truly cannot be known, the screen shows that it is a floor and why, in a symbol, with the words in the tooltip.
- Subtract first: an element a change replaces is deleted with its styles, layout room and tests in the same step. Skin A keeps working through the same components.
- Everything a sentence used to say stays reachable by hover, long-press, keyboard focus and the LOG.
- Count the words: at most 30 visible words at rest on every reference state and every settled screen of a played encounter, card text counted beside it; no element of five or more words but a line bubble, card rules text, a prompt or an open tooltip. No turn number and no timer anywhere a player looks.
- Colours only as tokens in the skin files; measure the hue share of the interface parts in your screenshots and do not drift to orange and black.
- Look at your work: photograph each state you change with Playwright at 1440 by 900, 1280 by 720 and 1024 by 768 (own port: \`YARD_E2E_PORT=4831\`; one browser run at a time; never the full e2e suite except where your task says), open the pictures, and fix what reads badly before you finish. Shots in packages/client/shots/v2/.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\` and \`pnpm client:build\`, and commit. The machine is shared (another run is simulating games): a timeout under load is rerun alone before it is believed.`

const result = await unit(async () => {
  phase('Truth')
  const t0 = await step('t0:truth', `${HEAD}

Your task: the engine under the screen, and the plan the screen shows. Notes file: ${ROOT}/yard/notes/screen-t0.notes.md. In this step you may change packages/core, protocol and the wiki's sources as well as the client, each change with its test, its rule text where a rule's words change, and the save SCHEMA bumped if the state's shape changes.

1. Merge. Merge the commit ${SHA} of the branch \`yard-core2\` into \`yard-screen\` (\`git merge ${SHA}\`; resolve by reading both sides). It brings the maintainer's rulings 9 to 15 (symbols no open step takes are held and placed when the next beat opens; every fight can end; a step that names a person also fills when they fall, so "Talk terms" is now a step with two ways; bounded growth; one wave a turn) and drinking's third design as the game's rule (BRIEF 5.3: Drunk read as the next turn starts gives each Attack drawn a chance to miss and each card drawn a chance of dead symbols, 20/0 at 3 up to 80/80 at 10, the roll made on the draw and shown on the card; at 10 he refuses another drink; the old bill, Blurred and Reeling are gone). Read ${ROOT}/yard/notes/game2-rules.notes.md and game2-drink.notes.md after the merge for what changed in the observation. Make the client build and its tests pass on the merged engine, drawing nothing new yet beyond what keeps it truthful (delete the client's readers of what the engine deleted). Record the baseline.

2. The plan after a staged spend (the look's defects 1, 2 and 3; the screen's ask 2). Today the chips over the enemies read the end of turn with nothing spent, and the heart tag's preview stops at an arrival: with "Talk terms" staged the tag read −3? and the end of turn took 15, because the step's on-fill brings Big Sal in and he acts; with a closing spend staged the chips still showed bites that never land; and the tag showed a "?" on a number that was certain. Make one engine call the source for both: for the staged spend (and for no spend), what each actor will do as it would land after the spend resolves, including an actor the spend brings in (whose move is shown when the rules make it knowable, as a pattern's fixed opener is) and none for an actor who will be gone or a case that closes first, with the total after Block, and a flag with a reason wherever a part truly cannot be known to the player (a hidden roll). The client's own forecast code that re-derives any of this is deleted. On the screen: with a spend staged, the chips, the heart tag and the hatch on the HP bar all follow the plan; an actor the spend brings in shows his chip over his waiting figure while the spend is staged; a closing spend clears every chip that will not land; where a part is unknowable the tag shows the known floor and the unknown as a symbol with its cause (the arriver's face, the hidden pick), never a bare "?", and its tooltip says what is not known and why. Tests: the truth test now stages every legal spend at every end of turn of played runs (a scripted player that does fill the steps the search player never fills, "Talk terms" among them) and holds that the tag's number is the HP lost and each chip's number lands; the three cases the look found as named regressions.

3. The other asks of the core in screen-core-asks.md, as the maintainer rules them: item 1 (the rival meter's \`by\`, its result as parts, and a player's words for a flag result from the content) yes; item 3 (the optional step's reward as parts) yes; item 4: where the room itself acts as a spot in the content, observed (\`scene.at\`), and an arrival that is no wave's carrying where it comes from, yes, with the spots filled for the cases that have a room that acts (the cellar's drain, Pier Nine's water, and any other you find); the way's opening as a polygon is a fact of the picture, not of the rules, so it goes in the art's manifest beside the occluders (write the wanted polygons' cases into ${ROOT}/yard/notes/screen-art-asks.md; the client draws figures at a way only when the manifest gives the shape). Then the client draws each: the meter's face and result glyph, the optional's coin and number, the room's chips on the hazard, the trickle coming from the drain.

4. Turn numbers (defect 8): the LOG drawer and the reward receipt show no turn number (a rule between turns in the log; the receipt says how the case ended, not when). The text game for model players keeps its turn numbers. A test searches the drawers and the receipt as the word counter searches the screen.`,
    { phase: 'Truth', model: 'opus', schema: S({ merged: STR, done: ARR, plan_call: STR, regressions: ARR, core_changes: ARR, art_asks: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Screen')
  const t1 = await step('t1:table', `${HEAD}

Your task: C4 of audit 5.3, the table and access, and drinking's marks. Notes file: ${ROOT}/yard/notes/screen-t1.notes.md. Before you: ${cut(t0.done, 2200)}; the plan call: ${cut(t0.plan_call, 500)}; left open: ${cut(t0.open, 700)}.

The table is where the screen's words still are (21 to 24 a screen: ENERGY, "WINDOW nothing seen", the piles, "SPEND AT END OF TURN", "0 OF 2 SPENDS", SPEND 1 and 2, the THEN chips, the line under END TURN). Rebuild it by ui-v2's decisions so that every reference state and every settled screen of a played encounter is at or under 30 words at rest: the energy burst alone; the piles as a glyph and a count; the spend slots as empty outlines that show the staged card's symbols (as many slots as the spend limit, which rulings 11 and 13 let be 1 to 3), with what a staged spend will not place shown as symbols (held for a later beat, or lost) and nothing said about spends when only a kill is open until a card is staged; undo as its glyph; END TURN with nothing under it (CLOSE THE CASE when the staged spend closes it); what happens to the hand at end of turn in a tooltip. Then:
- Drinking (BRIEF 5.3; ui-v2 7.6; the merged observation): a Drunk chip under the detective with his count, like any status, its tooltip giving the chances that will apply when his next turn starts and that it drops by one a turn; a card drawn with a miss rolled on it marked on the card with the miss symbol, and a card with dead symbols showing those symbols struck out on its band, both exactly as the engine rolled them; at 10 a drink card shows the refused mark and cannot be played. Add reference states for these (real engine states) and truth tests: a marked Attack deals 0, a struck symbol places nothing.
- The inspect panel (defect 7): count first ("2×8"), the enemy's pattern as its chips in order where the rules let the player know it, a size that covers neither the detective's plate nor the hand, and the plate's tooltip saying what the click really shows.
- Selecting a card never puts a play control under the pointer that the next click would press by accident (the look's note on the symbol band); the keycap numbers on cards show once a key has been used and not before.
- The keyboard order: the relics control before END TURN; the spend slots reachable; the label mode of ui-v2 (a setting that prints each symbol's name beside it for a player who wants words) if the design keeps it, and the 12-pixel floor for every number and symbol.
- The word counter at 30 as a passing test on the reference states and across the three played encounters (first case, cellar, Big Sal), with the counts reported.`,
    { phase: 'Screen', model: 'opus', schema: R })

  const t2 = await step('t2:stage', `${HEAD}

Your task: the stage and symbol defects the look found. Notes file: ${ROOT}/yard/notes/screen-t2.notes.md. Before you: truth ${cut(t0.done, 1200)}; table ${cut(t1.done, 1500)}; left open: ${cut(t1.open, 600)}.

1. Defect 4: the large Block guard drawn on the stage in front of a figure lands on its neighbour and repeats the plate's shield. Delete it (Block is the shield on the plate), unless you can show a form that never touches another figure at any of the three sizes with six in a row and adds something the plate does not.
2. Defect 5: a card with no target dropped anywhere on the stage plays, whoever stands under the pointer; only an aimed card springs back from a bystander or a waiting figure.
3. Defect 6: the aim preview. A killing blow at the last enemy standing must not read as one more tell: build the mock's form (${D}/additions/, a1) with the ring under the target, the tag's own colour and the line, and keep the target's plate, bar and chip visible while a card is dragged over it (the dragged card stands off the pointer or shrinks) at 1024 by 768 too.
4. Defect 10: the symbols. Redraw until a person who has never seen the sheet tells them apart at fight size at 1024 by 768: knife from club, water from shaken, arrive from flee and from again; the by-then mark larger, and saying which way the status moved (gone, or its new count); the faces in a tile's tab at a size that reads. And the ones whose meaning could not be guessed (hook, gun, grit, junk, advance, miss, dead, the fist tile's hats, the dashed 0): redraw toward the plain object or act (the owner named a fist, a knife, a bullet), test each redraw by showing the bare sheet to a fresh subagent that has seen nothing and asking what each is, and keep what it names correctly. The symbols-alike test's threshold tightens to what you reach.
5. Defect 11: crowding with four or more enemies. A line's bubble never covers a neighbour's face and its tail ends at its speaker's face at every size; every chip stands over its own actor's head; the heart tag and the first enemy's HP numbers never read as one run. Extend the stage test's "no face covered, nothing touching" check to bubbles, chips, tags and bars with five enemies, a big enemy and a bystander.
6. Defect 12: contrast. Every chip's edge at least 3:1 against any picture behind it and its number at least 4.5:1, by a rim or plate that does not depend on the picture; bare HP numbers likewise. Measure on the three darkest and three brightest plates as the look did (its tools are in ${ROOT}/yard/notes/screen-look-1-tools/) and add fixtures for the plates it could not reach (the Roofs, Fulton Street, the Gray Homburg).
7. Sizes that make sense: a sewer rat stands as high as the detective's hip in the cellar. Give animals and small figures a story size that fits the room (a big rat is knee-high at most) wherever the client sets sizes, and say in ${ROOT}/yard/notes/screen-art-asks.md where the art's own canvas forces a wrong size.
8. Occluders and ways: the client already draws a plate's occluders and a way's shape when the manifest gives them. Add to screen-art-asks.md the exact polygons wanted, measured on the plates themselves (the desk in Big Sal's office, the bed in the room, the barrels in the cellar, the room's window, the cellar's drain), in the manifest's units, so the art run only has to check and write them.
Then play the first case, the cellar and Big Sal's office through in the browser at 1280 by 720, photograph each turn, and look at the run of pictures as a player would.`,
    { phase: 'Screen', model: 'opus', schema: R })

  phase('Look')
  const e2e = await step('e2e', `${HEAD}

Your task: the whole browser suite, once, and what it finds. Notes file: ${ROOT}/yard/notes/screen-e2e.notes.md. Before you: truth ${cut(t0.done, 900)}; table ${cut(t1.done, 900)}; stage ${cut(t2.done, 900)}; left open: ${cut(t2.open, 600)}.

Run the client's full Playwright suite with the real art (\`YARD_ART_OUT\`, port 4831), every spec, both skins. For each failure decide by reading: a test that still describes the old screen is rewritten to hold the same promise on the new one (or deleted with its reason if the thing it promised is gone); a real defect is fixed at its cause with the test kept. Then the acceptance list (packages/client's VERIFY and acceptance documents): rewrite each line the new screen changed so the list describes the screen as it is, and run it. Report what failed, what each failure was, and the suite green.`,
    { phase: 'Look', model: 'opus', schema: S({ failures: ARR, fixed: ARR, rewritten: ARR, open: ARR, tests: STR, commit: STR }) })

  const look = await step('look2', `${HEAD}

Your task: a second independent look at the screen, without trusting its builders. You fix nothing. Report: ${ROOT}/yard/notes/screen-look-2.md (commit it), with the screenshots you cite copied to packages/client/shots/v2/look2/. The first look's tools are in ${ROOT}/yard/notes/screen-look-1-tools/ (a browser held open behind a small driver, and a lockstep comparison with a Node copy of the game); reuse and extend them.

What the builders say. Truth: ${cut(t0.done, 1500)}; regressions ${cut(t0.regressions, 500)}. Table: ${cut(t1.done, 1500)}; words ${cut(t1.word_counts, 300)}. Stage: ${cut(t2.done, 1500)}. The suite: ${cut(e2e.fixed, 800)}; left open ${cut([t1.open, t2.open, e2e.open], 1200)}.

Build the client with the real art, serve it, and drive a real browser with real clicks, drags, keys and touch events.
1. Each of the first look's thirteen defects and its five notes: fixed (show it), partly, or not. Try to break each fix with a case its test does not cover.
2. The plan: at every turn of four whole encounters (the first case, the wine cellar, Big Sal's office filling "Talk terms" early, and the Ledger Cage boss), stage each spend the hand allows and compare the heart tag and every chip with what then happens. Any difference is the worst kind of defect.
3. Drinking: reach Drunk 3, 5 and 10 in play (Big Sal's office or the Jungle have the drinks), and check the chip, the marks on drawn cards against what those cards then do, and the refusal.
4. As an expert player reading only the screen: each turn, what will hit me, what does the case need, who is coming? Every time you needed a tooltip or the log, and whether it answered.
5. Words on every settled screen of those encounters (the limit is 30), the worst named; any turn number or timer anywhere, drawers and receipts included.
6. The symbols at fight size at 1024 by 768, cold: which pairs you confuse, which you cannot guess.
7. One encounter by keyboard alone, one by touch alone.
8. Contrast, hue spread, cut or overlapping text and crowding at the three sizes, with five enemies and a big one.
9. The owner's sentences in BRIEF 5.4, one by one, each with a screenshot: yes, partly, or no.
Return the defects worst first, each with what you did, what you expected, what happened and the screenshot.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, first_look: ARR, owner_table: ARR, defects: ARR, word_counts: STR, confused_symbols: ARR, shots: ARR }) })

  const fix = await step('fix2', `${HEAD}

Your task: fix what the second look found. Notes file: ${ROOT}/yard/notes/screen-fix2.notes.md. Its report: ${ROOT}/yard/notes/screen-look-2.md. Its defects, worst first: ${cut(look.defects, 6000)}. Symbols it confused: ${cut(look.confused_symbols, 600)}.

Fix every defect at its cause, worst first, each with the test that fails before the fix where a test can hold it. A defect that belongs to the cases' content or to the art (not to the screen) goes into ${ROOT}/yard/notes/screen-core-asks.md or screen-art-asks.md with what is wanted, exactly. A defect you judge not worth fixing is listed with the reason. Then rerun the specs your changes touch, photograph the changed states at the three sizes, look, and finish with the gates. Report what is fixed, what is left and why.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, asks: ARR, word_counts: STR, tests: STR, commit: STR }) })

  return { t0, t1, t2, e2e, look, fix }
})
return finish({ result })
