export const meta = {
  name: 'yard-screen-v2-part-4',
  description: 'YARD: the rest of the game read by eye: a small art top-up (Augie reading and looking to the left, a standing look pose, Debtors who are not Muggers, a Study picture), the new art on the stage (facing, people behind furniture, people at windows and drains), the screens between fights (the lead board, Study, the Fence, the reward, the summary) redrawn with few words, then an independent look and its fixes, ending in a build the owner can play',
  phases: [
    { title: 'Art', detail: 'a small top-up, then the new art on the stage', model: 'opus' },
    { title: 'Run screens', detail: 'the board, Study, the Fence, reward and summary by eye', model: 'opus' },
    { title: 'Look', detail: 'an independent look, its fixes, the full suite, a build', model: 'opus' },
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
const ART = `${MAIN}/art-runs/yard-noir/final/B-frozen-1205c`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const D = `${ROOT}/yard/notes/design-v2`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const OPEN = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (Harrow, 1931) with a browser client, fully illustrated in style B "pulp" (authentic pulp-novel-cover gouache, made less busy, not mostly orange and black). The owner (${MAIN}/docs/yard/BRIEF.md 5.4, binding): "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to"; characters "change their positions relative to what they're doing"; a person a step mentions is in the picture and plainly not interactable; "it should still make sense". The combat screen has been rebuilt to that and checked three times, and all 27 Act 1 cases are on it. What is left before the owner plays: some pictures the stage needs, the new pictures put to use, and the screens between fights, which are still walls of words. The owner will not playtest for defects, so you look at everything you make.`

const SCREEN = `${OPEN}

Read first: the client's README (${ROOT}/yard/packages/client), ${D}/ui-v2.md and ${D}/ui-v2-additions.md (the screen's design), ${ROOT}/yard/notes/screen-look-3.md and screen-fix3.notes.md (the screen as it stands), ${ROOT}/yard/notes/screen-art-asks.md, ${MAIN}/yard/notes/art-topup-2.notes.md (what the art run delivered and what the screen must do to use it), and BRIEF 5.1, 5.4 and 5.5. Screenshots so far: ${ROOT}/yard/packages/client/shots/v2/ (m3/ has every case's first turn, look3/ two whole runs screen by screen, fix3/ the newest fixes).

Where: the git worktree ${ROOT} (branch \`yard-screen\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Another run is retuning the game's numbers, cards and rules in ${CORE2} and will be merged with this branch later by the maintainer: never touch that worktree or ${MAIN} (both read-only to you), and change no number and no rule (enemy HP and hits, card values, wave turns, tuning, what a day allows). This run changes the client, how a case is staged (spots, poses, facing, who waits where), and words shown to the player. To keep the later merge small, put new content text in new files where you can instead of editing lines the retuning is likely to touch (the cases' and leads' numbers). Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-screen\`.

The art: the finished pictures, frozen for this run, are in ${ART} (manifest.json and the files). Build and test with \`YARD_ART_OUT=${ART}\`.

Rules:
- Fix a defect where it starts, not where it shows. Each real defect gets the test that fails on the old code.
- The screen may not lie and may not guess: every symbol and number is read from the observation or the engine's own calls.
- Subtract first: what a change replaces is deleted with its styles, layout room and tests. Skin A keeps working.
- Everything a sentence used to say stays reachable by hover, long-press, keyboard focus or one click.
- No turn number and no timer anywhere a player looks. On a fight screen at most 30 visible words at rest, card text counted beside it.
- Colours only as tokens in the skin files; measure the hue share of the interface parts in your screenshots and do not drift to orange and black.
- Look at your work: photograph what you change with Playwright at 1440 by 900, 1280 by 720 and 1024 by 768 (own port: \`YARD_E2E_PORT=4831\`; ports 4832 and 4833 are taken; one browser run at a time), open the pictures, and fix what reads badly before you finish. Shots in packages/client/shots/v2/.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\` and \`pnpm client:build\`, and commit. The machine is shared and often heavily loaded: a timeout under load is rerun alone before it is believed.`

const result = await unit(async () => {
  phase('Art')
  const art = await step('art3', `${OPEN}

Your task: art top-up 3, a small one, then freeze a copy of the set for the client's builders. Work in the main worktree only: ${MAIN} (branch hyperdraft-yard-design-64a80661). Paths you own: \`yard/tools/art/**\`, \`docs/yard/noir/style/packet-B.md\` (tables only), \`art-runs/yard-noir/**\` except \`final/B-frozen-1205\` and \`review/\` (never touch those), and your notes file \`yard/notes/art-topup-3.notes.md\` (append as you go; continue from it if it exists). Read-only for you: \`yard/packages\` and the worktrees ${ROOT} and ${CORE2}. Never run git stash, reset --hard, clean, rebase or push; commit tool, doc and note changes locally.

Read first: \`yard/notes/art-topup-2.notes.md\` (exactly how a top-up is run: the pipeline, its commands, its looks; do this one the same way), \`docs/yard/noir/style/packet-B.md\`, BRIEF 5.1. The cases as staged are in ${ROOT}/yard/packages/content-noir/src/act1/*.ts (read-only), and every case's first turn as the screen draws it today is in ${ROOT}/yard/packages/client/shots/v2/m3/.

Paint, by the pipeline, to the finished set's standard:
1. Augie reading and searching to his left: \`char.augie.book.left\` and \`char.augie.lens.left\`, painted facing left (never a mirror), lit from the upper left, same canvas, baseline and anchor rules as his other poses.
2. A standing look. Today every step that asks for the lens symbol draws Augie crouched on the ground, so he crouches in the open street to spot a pickpocket, to watch a shell game and to read a crowd on a trolley: ten of 27 first turns show the same crouch. Paint \`char.augie.look\` and \`char.augie.look.left\`: standing, weight on one leg, hat brim tipped, eyes narrowed at something across the room, one hand in his coat pocket or at his chin; a man watching, not searching the floor. The crouch stays for steps that search something low.
3. Debtors. The boss's Debtors are people this run met who owe him (the cast names are in the content: DEBTOR_FACES), and today each is drawn as the Mugger's figure with a face disc, so the vault shows three identical red-jacketed men, one of them named June Lacey. Paint Debtor figures that are plainly not the Mugger and plainly not fighters by trade: ordinary Flats people made to stand in front of him, a worn man in shirtsleeves and braces with his hat crushed in his hands, a woman in a thin coat and cloche holding her bag in front of her like a shield; fists up badly or not at all. Read the cast list and decide how many figures it needs so that no two Debtors standing together are the same picture and a named woman is drawn as a woman (at least one man and one woman; more if the list is short enough to give each cast name its own). Say in your report how the screen picks a figure for a cast name.
4. A picture for Study on the board of leads, in the hand of the Rest and Fence pictures that are already in the set (find them and match their framing): Augie's desk at night under a green-shaded lamp, his notebook open, index cards pinned in a row, a cold cup of coffee. No orange light.
5. Anything in ${ROOT}/yard/notes/screen-art-asks.md that top-up 2 did not deliver and the screen still asks for (read its newest items), except what you judge wrong, which you list with the reason.
Look at every picture alone and in place at game size (the look pose on three of the cases that will use it, beside the people he is watching; the Debtors in the vault beside the Ragman and beside the Mugger so the difference shows; the left poses beside the right ones), redo what fails with the reason recorded, measure the hue spread against the set, run \`pnpm art:catalog B\` and \`pnpm art:finals B\`, the art tool's tests and the contact sheets.

Image generation only through \`python3 yard/tools/art/codex_image.py\` (the owner's own Codex login), \`batch -j 3\`, one batch at a time. Never run \`codex login\` or \`codex logout\`, bare \`sr\`, \`sr setup/login/switch\`, never restart the subrouter, and do not run \`pulp_briefs.py --write\`. Put nothing about the owner or this project in any request to an outside service beyond the picture briefs. If the image route fails, diagnose and retry, and report exactly what failed; use no other image service.

Last, when final/B is complete and looked at: copy it whole to ${ART} (\`cp -R\`; remove an older copy at that path first) so the client's builders have a set that does not move under them.

Report: each item delivered, redone (why) or not (why); the keys and manifest fields the screen needs for each; where the look pictures and sheets are; tests; commits.`,
    { phase: 'Art', model: 'opus', schema: S({ delivered: ARR, not_delivered: ARR, screen_needs: ARR, looks: ARR, tests: STR, commit: STR }) })

  const artin = await step('art-in', `${SCREEN}

Your task: step 1, the new art on the stage. Notes file: ${ROOT}/yard/notes/screen-a4.notes.md.

Two art top-ups have finished since this branch last took pictures. Top-up 2 (${MAIN}/yard/notes/art-topup-2.notes.md) and top-up 3, which reports: delivered ${cut(art.delivered, 2500)}; what the screen needs ${cut(art.screen_needs, 2500)}; not delivered ${cut(art.not_delivered, 600)}.

1. Merge the main line (\`git merge hyperdraft-yard-design-64a80661\`: the art tool, the client's catalog test, documents), move every build and test from the old frozen set to ${ART}, and repair what the new pictures move (a test that pinned a size or a spot reads it from the manifest).
2. Put all of it to use, each with its test and its pictures at the three sizes:
- Augie faces the subject of his step wherever a pose facing left is painted (never by mirroring); every step whose subject is on his left has \`faces\` set, and the content lint holds it.
- The standing look pose for every step that is watching, spotting or reading a room, the crouch only where he searches something low: go through all 27 cases' lens steps one by one and choose by what the step's words say he is doing; add the pose to the content's vocabulary if it needs one.
- People and waiting figures stand behind furniture where the manifest gives occluders (Big Sal behind his desk, Bridget among the barrels, anyone behind the bed), also on a reverse shot (polygons flipped).
- A wave told at a way stands its figures in the way's opening, darkened and rim-lit and clipped to it, placed by the polygon and not by the floor line (an upstaged rat must show in the drain's gap).
- The new people and busts (the driver, the drifter, the five voices, the landlady's and the drifter's busts): every spoken line shows its speaker's face; the driver at Pier Nine is drawn in the cab's window clipped to it while he is in the cab and on the pier once he is out.
- Debtors drawn with the Debtor figures, picked for a cast name as the art run says, so that no two standing together are the same picture.
- The rat at its manifest size (drop the client's override), the first room's doorway (the landlady in it; Down the stairs goes to it), Pier Nine's truck in the water (the case's spots still make sense on the new plate), the Flats' cellar door for the Professor.
- Sneaky Pete's card picture.
3. One defect the maintainer saw that no look listed: in Big Sal's office with Talk terms staged before any play, the tail of Sal's speech bubble ran through his arrival chip's number ("12" read as "1 2"). A later change moved bubbles off chip rows; check that a tail can cross no chip, tell or number in any of the 27 cases' first turns and with every legal spend staged, and fix the cause if one can.
4. Photograph the first turn of all 27 cases again at 1440 by 900 into shots/v2/a4/, plus each case's later beats where the picture or Augie's place changes, look at every one against its case's words, and fix what is plainly wrong.

Report what was built, one line per case on how it now reads, and what you could not do and why.`,
    { phase: 'Art', model: 'opus', schema: S({ done: ARR, cases: ARR, left: ARR, tests: STR, commit: STR }) })

  phase('Run screens')
  const runs = await step('run-screens', `${SCREEN}

Your task: step 2, the screens between fights read by eye. Notes file: ${ROOT}/yard/notes/screen-r4.notes.md.

Measured on two whole runs (screen-look-3.md): the board of leads holds 253 to 376 words (four lead cards, each a paragraph of typewriter text, with OPEN TO, PAYS and IF COLD as labelled sentences); Study 152 to 229 (each card shown twice, then its new text a third time, then a button that names it again); the summary 164; the Fence about 90; a reward 33 to 55; the title 42. Open look3/run-mouse-1440-010-board.png, -014-study.png, -011-fence.png, -009-reward.png and the summary before you start. The owner said of the fight screen "way too many words ... I don't want to read a bunch of language if I don't have to", and the same eye reads these. The story matters here (BRIEF 1.3: story and theme come first), so the words that stay are the ones that carry it, and everything that is a fact of the rules becomes a picture, a symbol or a number.

Design each screen first (a short design note in your notes file with what a player must be able to decide from it at a glance and how many words that needs), then build:
- The board. A lead is a picture, a name and one line: a crop of its case's plate from the manifest, the case's name, and a hook of at most twelve words in the game's voice, written by you for each of Act 1's leads from its full text (a new content file keyed by lead; the full text stays, opened on the lead by a click or focus and always in the Casebook). Its facts are symbols with tooltips, no labels: the hint symbol, its last day (shown on the calendar strip as now, and on the card as day pips), what it pays (coin and number, a card, a relic for an elite), what happens if it goes cold (a mark for vanishes, sours, or a consequence with the named later case in the tooltip), the red pencil for an elite. The day's news is one short line. The three off-duty choices are picture tiles with their effect as symbol and number (Rest: a heart and the HP it would give now; Study: the upgrade symbol and 2; the Fence: the coin and your gold), the count left as pips, and a choice that is not allowed today drawn closed with its reason in the tooltip (read it from the observation; the retuning run is adding a rule about when a day off may be taken, so draw whatever legality the observation gives and do not hard-code today's rule). The deck's symbol counts stay as a row. Target: at most 90 words at rest with four leads, the hooks included.
- Study. Each card once, with what the upgrade changes shown on the card itself (the changed number or words marked, the old value struck beside it); click or press the card to upgrade it; no restated sentence and no button that repeats the name. The header is the count left as pips and one way out. Target: no words but card text and at most eight more.
- The Fence, the reward and its card pick, the relic choice (an elite will offer two: lay it out for one, two or three), Rest, the title and the new-run screen, the death and win summaries: the same hand. Prices are a coin and a number; a thing you cannot afford is drawn so; the summary is the run's cases as a row of pictures with what each cost in HP, the deck, the relics and one line of story. Targets beyond card and relic text: the Fence 40 words, a reward 20, the summary 60, the title 20. On the title NEW RUN is the first choice and the guided wine cellar the second, its own panel cut to what a player cannot read off the screen.
- A word counter for these screens in the e2e helpers beside the fight screen's, with a spec that plays a whole run and fails any of these screens over its target.
Keep skin B's hand throughout (the stylised End Turn banner and energy burst are the owner's taste: "I like the more stylised End Turn banner and 3/3"), tooltips short, and everything usable by keyboard and touch at 1024 by 768.

Report each screen's words before and after, the pictures, and what you left.`,
    { phase: 'Run screens', model: 'opus', schema: S({ design: STR, done: ARR, word_counts: STR, shots: ARR, left: ARR, tests: STR, commit: STR }) })

  phase('Look')
  const look = await step('look4', `${SCREEN}

Your task: an independent look, without trusting the builders. You fix nothing. Report: ${ROOT}/yard/notes/screen-look-4.md (commit it), with the screenshots you cite in packages/client/shots/v2/look4/. The earlier looks' tools are in ${ROOT}/yard/notes/screen-look-3-tools/ (a browser held open behind a small driver, a lockstep comparison with a Node copy of the game, a sweep that stages every legal spend); reuse and extend them.

What the builders say. The art on the stage: ${cut(artin.done, 2200)}; left ${cut(artin.left, 600)}. The screens between fights: ${cut(runs.done, 2200)}; words ${cut(runs.word_counts, 800)}; left ${cut(runs.left, 600)}.

Build the client with the real art, serve it, and drive a real browser with real clicks, drags, keys and touch.
1. Three whole Act 1 runs from the title to the summary by real input (mouse at 1440, touch at 1024, keyboard at 1280), choosing as a new player would from what the screens show, without opening the manual. At each board: could you choose a lead from its picture, name, hook and symbols; did you ever need the full text, and was it one click away; did any symbol need its tooltip more than once; is every fact the old card stated still reachable? The same for Study, the Fence, a reward, a relic choice, Rest, the summaries. Count the words on every one of these screens against its target and name the worst.
2. All 27 cases' first turns and every later beat where the picture or Augie's place changes: does he face what he works on, does he stand and look where he should and crouch only where he searches; who stands behind what; who shows at a window, a drain or a door before coming in, and do they then come in from there; is every speaker's face on their line; are two identical figures ever side by side where the story says they are different people. One line per case with its worst moment's screenshot.
3. The sweep again on six cases the new art touched (her room, the wine cellar, Big Sal's office, Pier Nine, Sorkin's Vault, Cable Street): every legal spend staged, the page against the real end of turn.
4. Does a tail, chip, tell or bubble cross a number anywhere in what you played.
5. The owner's taste (BRIEF 5.1): authentic pulp cover, less busy, less orange; measure the hue share of the new screens' interface parts and of the new pictures against the set.
6. Anything that reads as unfinished: a drawn stand-in where a painting should be, a debug look, a screen in another hand.
Return the defects worst first, each with what you did, what you expected, what happened and the screenshot, marked as the screen's, the staging's or the art's.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, cases: ARR, run_screens: ARR, defects: ARR, word_counts: STR, shots: ARR }) })

  const fix = await step('fix4', `${SCREEN}

Your task: fix what the fourth look found, prove the whole client, and leave a build the owner can play. Notes file: ${ROOT}/yard/notes/screen-fix4.notes.md. Its report: ${ROOT}/yard/notes/screen-look-4.md. Its defects, worst first: ${cut(look.defects, 7000)}. The screens between fights: ${cut(look.run_screens, 1500)}.

Fix every defect that is the screen's or the staging's at its cause, worst first, each with the test that fails before the fix where a test can hold it. A defect that is the art's goes into ${ROOT}/yard/notes/screen-art-asks.md with exactly what is wanted; one that needs a number or a rule changed goes into ${ROOT}/yard/notes/screen-core-asks.md. One you judge not worth fixing is listed with the reason. Then the full browser suite in skin B alone on port 4831 with the real art (\`YARD_ART_OUT=${ART} YARD_E2E_PORT=4831 pnpm client:e2e\`), every failure read and fixed or the test brought up to date with the reason, then the gates. Last, build the client with the real art, copy the build (packages/client/dist) over ${ROOT}/yard/packages/client/play-build/ with BUILT-FROM.txt naming the commit, serve that folder once and load the title, a new run's first case and the board with no console errors. Also list, for the maintainer who will merge the retuned game into this branch: every file outside packages/client this branch changed since commit 26b7829e, and what in each the retuning could collide with.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, asks: ARR, e2e: STR, build: STR, merge_notes: ARR, tests: STR, commit: STR }) })

  return { art, artin, runs, look, fix }
})
return finish({ result })
