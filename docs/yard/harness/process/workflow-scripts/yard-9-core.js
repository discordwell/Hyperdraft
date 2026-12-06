export const meta = {
  name: 'yard-encounter-v2-core',
  description: 'YARD: build the encounter model the owner asked for into the rules engine: Heat, Stalling, Survive and the turn track deleted; waves, the tell, the cleared room and passing by fighting; beats; staging data and the observation the new screen needs; the five proof cases rewritten; the bible, wiki and manual; then an independent check',
  phases: [
    { title: 'Subtract', detail: 'the merged base made green, then Heat, Stalling, Survive deleted', model: 'opus' },
    { title: 'Model', detail: 'waves and the way through, beats, staging and the observation', model: 'opus' },
    { title: 'Cases', detail: 'the five proof cases and the text of the rules', model: 'opus' },
    { title: 'Check', detail: 'an independent check of the model against the owner words', model: 'opus' },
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
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const D = `${ROOT}/yard/notes/design-v2`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)
const R = S({ done: ARR, deleted: ARR, departures: ARR, open: ARR, tests: STR, commit: STR })

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md). The owner saw the running game and said what was off (${ROOT}/docs/yard/BRIEF.md 5.4, 2026-12-04, binding): no timer; around the fifth turn more or harder enemies show up, with nothing counting down; a case can be passed just by fighting; a fight lasts a few turns in contact; the scene makes sense (people stand where the action puts them, a person a step mentions is in the picture and is not a target, the confrontation starts after the talk, the background may change); each case says whether its steps are in order or open together; and combat is read by eye, with far fewer words. A design run turned that into a model and the maintainer ruled to build it. This run builds the model into the rules engine. The owner will not playtest: it has to do exactly what its words say.

Read first, in this order: ${D}/rulings.md (the maintainer's ruling and the eight decisions), ${D}/encounter-v2.md (the model: sections 2 to 6 are what you build, section 3 the rule sentences, 4 the content data shape, 5 the observation's new fields, 6 the cases), ${D}/audit.md sections 0, 2, 5.1, 5.6 and 6 (where the model and the screen disagree and how that was settled, the build steps A1 to A5, and the tests that prove the owner's points), then BRIEF 1.4 and 5.4 themselves. ${D}/ui-v2.md says what the new screen will draw; read the parts that name fields the engine must give it. Where encounter-v2.md and audit.md disagree, audit.md and rulings.md win.

Where: the git worktree ${ROOT} (branch \`yard-core2\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). It holds the main line, the rule-129 fixes and the simulated players' fixes merged together. Work only there. ${MAIN} is the main line and the worktrees yard-bots and yard-fixes beside it belong to other agents: never write or run anything in them. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-core2\`, each step green before the next.

Rules:
- Subtract before you add, and migrate every reader of a thing you delete in the same step: no switch that keeps the old rule alive beside the new one, no dead field left for later.
- The text is the mechanic: each rule's sentence in the bible says exactly what the engine does, a rule's number stays when its sentence changes, and the wiki's rules and examples are regenerated (\`pnpm --filter @yard/wiki rules\`, \`pnpm wiki:check\`). The manual stays under 12,000 words.
- Every behaviour you add gets a test written on what a player sees or a call returns, and each of audit.md 5.6's tests that falls in your step is written. Every real defect you find gets a regression test. Random rolls are keyed by what they decide (rule 129; packages/sim/test/rule129-probe.test.ts must stay green), and what the player cannot know is absent from the observation (the hidden-information tests).
- A detail the owner specified is marked in the code with a dated comment quoting him.
- All 27 Act 1 cases must load and play at every commit. Until a case is rewritten by hand it runs in a mechanical conversion; say what the conversion is.
- The simulated players and the tools in packages/sim must keep compiling and running (they will be taught the model in a later run; delete what reads a deleted thing, and note what they now play badly). The browser client in packages/client is being redrawn in a later run: keep it compiling and its unit tests passing by removing what draws a deleted thing (the turn track, "HEAT ON", the Stalling chip are meant to go), and list every browser test you had to mark as waiting for the new screen in ${ROOT}/yard/notes/core2-client-asks.md with what the client must now draw. Do not run the full browser suite.
- Simulations: \`--workers 4\`, never more; the machine is shared, and a timeout under load is rerun alone before it is believed.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Label claims measured, inferred or guess. Do not write claudepad.md.
- Finish your step with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\` and \`pnpm client:build\`, and commit.`

const result = await unit(async () => {
  phase('Subtract')
  const a1 = await step('a1:subtract', `${HEAD}

Your task: first make the merged base green, then step A1 of audit.md 5.1, the subtraction. Notes file: ${ROOT}/yard/notes/core2-a1.notes.md.

1. The base. This branch was made today by merging three lines (the simulated players' run at its current head, the rule-129 fixes whose save schema went from 1 to 2, and the main line with the client's new \`energyPerTurn\` and bill display). It typechecks; nobody has run its tests. Run the whole suite, fix what the merges broke at the cause, and record the baseline (test counts, and the expert preset's Act 1 on 200 dev seeds with the fight-by-fight tool if it runs). The simulated players' run is still going in its own worktree and will be merged in again later: do not tidy its code.
2. A1. Delete Heat (the Heat turn, its Grit, its events and fields), Stalling (rules 153 and 159 and everything that reads them, the forecast and Incoming terms included), Survive steps (rule 36), the "all" Defeat target and the Scene as a rival's filler, and the Reeling knob the simulated players' run added (drinking is rebuilt in a later run; leave the rest of the drinking rules as they are). Strip them from every case, enemy, card, relic, example and test that names them, by a codemod where the change is mechanical, so the build stays green: say for each case what replaces what it lost for now (the hand rewrite of the cases comes later in this run and after it). The turn number stays in the state for relics, the log and the bots; nothing shows it as a clock.

Return what you deleted with the count of lines out and in, and anything the model's text says to delete that you found still needed and why.`,
    { phase: 'Subtract', model: 'opus', schema: S({ base: STR, done: ARR, deleted: ARR, departures: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Model')
  const a2 = await step('a2:waves', `${HEAD}

Your task: step A2 of audit.md 5.1: waves, the tell, the cleared room and the way through by fighting (rules 176 to 182, with rules 39, 40, 51, 53, 54, 69, 134, 138 and 148 as reworded). Notes file: ${ROOT}/yard/notes/core2-a2.notes.md. The step before you: ${cut(a1.done, 2000)}; left open: ${cut(a1.open, 800)}.

Name the data first (a case's waves and what brings each in; what the encounter state holds about waves still to come; the coin of rule 178 as its own keyed roll, its result absent from the observation until its tell shows), then build: a wave comes on its turn, when a step's on-fill calls it, or when the room is cleared, whichever is first; the tell during the turn before; the cleared room bringing only the next wave, at once; an ordinary case passed when the room is cleared with no wave left, with the same rewards as cracking it and nothing extra; an elite's or boss's last wave coming in again; Hard and soured leads moving waves a turn earlier, never before turn 2. Give the 27 cases their waves mechanically from what they have (their staged arrivals become waves; a case with no later wave gets the default last wave the model names for its tier, marked as a placeholder for the hand rewrite) so every case plays and lint 14 can be written.

The tests of audit.md 5.6 that are yours: a case passed by fighting (an attack-only line ends with the way "passed" and the same rewards; the same line in an elite's case brings its people back and does not close); waves do not cascade (killing the first enemy on turn 1 brings only wave 2, and the last wave still comes on its own coin turn); the coin's result is not in the observation before its tell; no enemy turn starts with an empty board in a case with enemies. Then measure, with today's simulated players as they are and reading damage by source: turns per case, one-turn closes, the share of turns that end with exactly one enemy standing (ruling 8's gate: report it, do not act on it), cracked against passed.`,
    { phase: 'Model', model: 'opus', schema: S({ done: ARR, data: STR, numbers: STR, departures: ARR, open: ARR, tests: STR, commit: STR }) })

  const a3 = await step('a3:beats', `${HEAD}

Your task: step A3 of audit.md 5.1: beats (rule 183, with rules 27, 30, 31, 33, 35 and 37 as reworded). Notes file: ${ROOT}/yard/notes/core2-a3.notes.md. The steps before you: ${cut(a2.done, 1800)}; the wave data: ${cut(a2.data, 800)}; left open: ${cut(a2.open, 600)}.

A case's steps come in beats; every step of the open beat takes progress in any order and the next beat opens when all have filled; placement finishes the most steps, then leaves the most progress, ties to the leftmost; leftover symbols move on to the next beat. A Defeat step fills when its beat is open and the one enemy it names has been defeated, before or after the beat opened, and in an elite's or boss's case it stands in a beat with a symbol step (the owner: "defeat the elite and also resolve the symbols"), which keeps spends alive during the fight. A step may have two ways, one of them always symbols. Convert the 27 cases mechanically (each old step its own beat, in today's order, except where the model's section 6 already says two steps stand together and the change is safe) so every case plays.

Property tests for placement (the order cards are picked in never matters; no placement finishes fewer steps than another could), the forecast and the preview telling the truth about where a spend will land, and the observation showing which steps are open. Then measure on Big Sal, Twelve Dollars and the boss with today's simulated players: the share of turns with no progress and the share of turns that spend, before and after, since this is the change meant to keep the play-or-spend choice alive in long fights.`,
    { phase: 'Model', model: 'opus', schema: S({ done: ARR, numbers: STR, departures: ARR, open: ARR, tests: STR, commit: STR }) })

  const a4 = await step('a4:staging', `${HEAD}

Your task: step A4 of audit.md 5.1: the staging data and the observation the new screen needs (rules 175 and 184; encounter-v2.md sections 2.6, 4 and 5; ui-v2.md's list of what the engine must tell the screen; audit.md section 2 for the fields the model lacked). Notes file: ${ROOT}/yard/notes/core2-a4.notes.md. The steps before you: ${cut(a3.done, 1500)}; left open: ${cut(a3.open, 600)}.

Commit the types first, alone, so the screen can be built against fixtures while you fill them: the content's places, lines, people (bystanders: nothing targets, hits or counts them, and no legal action ever names one), the detective's spot and pose for each step, a beat's place and people, where a wave waits and how it comes in; and the observation's stage (the place, the beat, where the detective stands and what he is doing, the people, who is waiting and whether their tell shows), its beats, the Scene's intent, what clearing the room would bring, whether the way through by fighting is open, Incoming by source, where a previewed spend lands, and each intent as data a screen can draw without a sentence (how it is done: fist, blade, gun and the rest of the set the model names; hits and the number per hit; Block; the statuses it applies with their counts; who arrives and how many; that it does nothing now; what it will be by the time it lands; drinks poured; flees; a rival's advance). Then the events the screen animates (a beat opening, a wave coming in, a step being worked). Then fill them, and give every enemy action its "how". The text game prints the new facts in few words.

Tests: every number an intent carries is the number that lands (extend the forecast truth tests to the new intent data over random fights); no legal action targets a person or a waiting figure in any Act 1 case; the observation of two states that differ only in what the player cannot know is identical. Write ${ROOT}/yard/notes/core2-observation.md: the observation's new and removed fields, one line each, with an example value, for the people who will build the screen.`,
    { phase: 'Model', model: 'opus', schema: S({ done: ARR, types_commit: STR, fields: ARR, departures: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Cases')
  const b1 = await step('b1:proof-cases', `${HEAD}

Your task: batch B1 of audit.md 5.2: the five proof cases rewritten by hand under the model, from encounter-v2.md section 6.1 to 6.5 as corrected by audit.md and rulings.md. Notes file: ${ROOT}/yard/notes/core2-b1.notes.md. The engine as it now stands: waves ${cut(a2.done, 900)}; beats ${cut(a3.done, 700)}; staging ${cut(a4.done, 900)}.

The cases: Down in the Wine Cellar (the owner's own example in BRIEF 1.4, his steps kept; *Find the bottle* asks for 3 by ruling 3, with a dated comment naming both of the owner's sentences; Bridget as a bystander), Somebody's Been in Her Room (the landlady's step becomes the opening line and she stands in the doorway, by the owner's "talk to the landlady and then the confrontation starts"), Smoke Over Tar Street (the fire, no enemies, no timer on the screen: the fire's number changes on events, not by the turn), Big Sal's Back Office (an elite: the maintainer's numbers in ${ROOT}/yard/notes/act1-rulings.md item 3, Defeat beside the symbol steps, his people coming back), and the Ledger Cage (the boss: act1-rulings item 1's numbers, four beats). Each with its openings, people, spots and poses, waves, beats, the reason its steps are in order or together as a comment, and "how" on every action. Rewrite the executable example of the wine cellar and its checks, and every recorded example and test that plays these five.

Then play each of the five yourself in the text game, twice: once cracking the case as an expert, once fighting through (or trying to, in the elite and the boss). Turn by turn, does what happens match what the screen said would happen, does the scene make sense, was there a decision? Quote the log. Then their numbers with today's simulated players, expert first, damage by source: turns (the target is a median of 3 for an ordinary case, as Slay the Spire's hallway fights), one-turn closes, HP lost as a distribution, cracked against passed. Report what is off; resize only what is plainly broken (the full retuning comes later, on simulated players that know the model).`,
    { phase: 'Cases', model: 'opus', schema: S({ done: ARR, played: ARR, numbers: STR, departures: ARR, open: ARR, tests: STR, commit: STR }) })

  const text = await step('a5:text', `${HEAD}

Your task: step A5 of audit.md 5.1: the words. Notes file: ${ROOT}/yard/notes/core2-a5.notes.md. What was built: ${cut(a1.deleted, 800)}; ${cut(a2.done, 800)}; ${cut(a3.done, 600)}; ${cut(a4.done, 800)}; the proof cases ${cut(b1.done, 800)}; departures from the model along the way: ${cut([a1.departures, a2.departures, a3.departures, a4.departures, b1.departures], 2500)}.

Make the bible, the wiki and the manual say what the engine now does: rules 175 to 184 new, the rewordings and deletions of encounter-v2.md section 3 (rule 155 as ruling 1 has it), section 1's encounter paragraph and section 3.3's bands rewritten (no Heat row; the last wave by tier), every departure the builders made reflected in the sentence and not the other way round, and the lints of section 3.4 written as tests (lint 14 with ruling 7's exception; lint 20 on people in the picture and lines of at most 12 words). The wiki's Heat and Stalling pages go and Waves, Passing by fighting, Beats and Bystanders come in; the wine cellar example page is the new one; the manual's encounter chapter is rewritten in the manual's voice and stays under 12,000 words in all. Check each new or reworded rule's sentence against a traced run before you write it down. The 22 cases not yet rewritten by hand still run in their mechanical conversion: the lints that only a hand-written case can pass are reported for them, not failed, with the list of what each case still needs.`,
    { phase: 'Cases', model: 'opus', schema: S({ done: ARR, rules_changed: ARR, lints: ARR, cases_waiting: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

Your task: check the build of the model without trusting the builders. You may fix a defect you find, with a test; a design question goes in the report. Report: ${ROOT}/yard/notes/core2-check.md (commit it).

What they say. Subtraction: ${cut(a1.deleted, 1000)}. Waves: ${cut(a2.done, 1200)}; ${cut(a2.numbers, 600)}. Beats: ${cut(a3.done, 900)}. Staging and observation: ${cut(a4.done, 1200)}. Proof cases: ${cut(b1.done, 900)}; ${cut(b1.numbers, 600)}. Words: ${cut(text.rules_changed, 900)}. Still open by their account: ${cut([a1.open, a2.open, a3.open, a4.open, b1.open, text.open], 2500)}.

1. The owner's sentences in BRIEF 5.4 that the engine answers (no timer; more or harder enemies around the fifth turn with nothing counting down; passing by fighting with nothing extra; the person a step mentions in the picture and not a target; the talk before the confrontation; steps in order or together): for each, the rule, the test that proves it, and one traced run showing it. Search the engine, the observation, the text game and the client's compiled strings for anything that still counts turns down or names Heat or Stalling.
2. Each new rule, 175 to 184, and each reworded one: the sentence against a traced run, and a deliberate break of the code that the rule's test must catch. Report any test that still passes.
3. Degenerate play, as an expert trying to break it: farming a case for anything by lingering; killing in an order that skips the last wave; holding one weak enemy alive to stop waves coming (ruling 8's gate: measure the share of turns ending with exactly one enemy standing when a player tries to); passing an elite's case by fighting; a step filled with nobody to fill it on; a bystander affected by anything; placement that loses symbols. Use the text game and scripted lines.
4. Rolls and secrets: the rule-129 probe over 300 seeds with the new rolls (the coin, waves' enemies), and the hidden-information twins: 0 moved, 0 differences.
5. The whole suite, the wiki check, the client build, \`pnpm sim:coverage --workers 4\`. Then the expert preset over all of Act 1 on 300 dev seeds with damage by source, as a first look only: turns and HP per case as distributions, one-turn closes, cracked against passed, where today's simulated players play the new rules badly (they have not been taught waves or passing).
6. For the next runs: what the screen's builders must know that core2-observation.md does not say; what the 22 unwritten cases need; what the simulated players must learn, in order of how much it bends the numbers.

Return the report, every defect, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, owner_points: ARR, defects: ARR, degenerate: ARR, first_look: STR, next: ARR, suite: STR, head: STR }) })

  return { a1, a2, a3, a4, b1, text, check }
})
return finish({ result })
