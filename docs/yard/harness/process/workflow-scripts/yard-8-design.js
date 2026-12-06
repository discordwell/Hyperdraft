export const meta = {
  name: 'yard-encounter-v2-design',
  description: 'YARD: design (no build) of the encounter as the owner now wants it: no timer, escalation by who shows up, a way through by fighting, scenes that make sense with staging and bystanders, steps in order or together, and a combat screen read by eye. Three independent rule designs and three independent screen designs (one by Codex) with mock screens, each synthesized by a judge, then an audit against the owner words',
  phases: [
    { title: 'Designs', detail: 'three rule designs and three screen designs, independent', model: 'opus' },
    { title: 'Synthesis', detail: 'one encounter model, then one screen design with mock screens', model: 'opus' },
    { title: 'Audit', detail: 'the owner words, sentence by sentence, and the build plan', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const OUT = `${ROOT}/yard/notes/design-v2`
const MOCK = `${ROOT}/art-runs/yard-noir/review/ui-v2`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md; the story is 02-story.md beside it). The owner has now seen the running game and said what is off. This run designs the answer. It builds nothing: no file under yard/packages, docs/yard/noir/bible or docs/yard/noir/ui changes. The maintainer reads the result, rules, and only then is it built.

Read first, and treat what is marked (owner) as binding: ${ROOT}/docs/yard/BRIEF.md sections 1.4 (the owner's design of the game: cracking the case, the wine cellar example, "enemies keep coming until the mystery is resolved", "every encounter can have its own mechanism"), 5, 5.1, 5.2, 5.3 and above all 5.4 (2026-12-04: no timer; around turn five more or harder enemies show up; you can pass just by fighting; characters change position with what they are doing; a person mentioned is in the picture, moving slightly, not interactable; talk to the landlady and then the confrontation starts; the background may change; each case says whether its steps are in order or open together; "way too many words"; intents as a symbol and a number; statuses under the character, fighting-game style, with a tooltip; "I want the combat to be visual"). The owner called 5.4 spitballing: the sentences guide, the details are ours to get right, and where a sentence can be read two ways say so and choose. Then ${ROOT}/yard/notes/act1-rulings.md (the maintainer's rulings on Act 1: the expert is the baseline; ordinary fights are a spread that can cost a lot and last a median of three turns; elites are the risk a strong player chooses; drinking's third design) and its table against Slay the Spire's measured fights. The owner uses Slay the Spire as "a good source of 'why did they do the things they did?'": when you borrow from it, say why it does what it does.

See the game as it is: the screenshots in ${ROOT}/yard/packages/client/shots/skin-b/ (B-encounter-1440x900.png, B-encounter-big-sal-1440x900.png, B-encounter-boss-1440x900.png, B-encounter-rain-1440x900.png, B-encounter-crowded-1440x900.png), the Act 1 content in ${ROOT}/yard/packages/content-noir/src/act1, the text game (\`pnpm play\` from ${ROOT}/yard; README says how), and the finished art in ${ROOT}/art-runs/yard-noir/final/B (manifest.json lists every picture; characters have idle, attack and hit poses, the detective eight poses; sixteen people have portraits only).

Where: write only under ${OUT}/ (your design, in the file your task names) and, for mock screens, under ${MOCK}/<your key>/. Other agents are writing other files in those folders at the same time: do not read a file your task does not name, and never edit another's. Do not commit. A different run is changing the simulated players in another worktree; do not touch other worktrees. If you run the simulator to probe an idea, use \`--workers 4\` at most and dev seeds, and know that today's simulated players stall on an empty board, so read damage by source.

Write plainly. A design is a set of decisions with reasons, each one checked against a real case, not a survey of options.`

phase('Designs')
const MODEL_ANGLES = [
  ['scene', 'Start from the scene. For each case ask what is happening in the room, who is there, where the detective stands and what he is doing, and let the steps, the people and the pressure follow from that. Your model is right if every Act 1 case reads as a small scene that makes sense and no two play alike.'],
  ['rules', 'Start from the rules. Find the smallest set of rules that replaces the turn track, Heat and Stalling and gives escalation, a way through by fighting, steps in order or open together, beats, and bystanders. Your model is right if it deletes more rules than it adds, each new rule is one sentence a player can repeat, and the core data for a case is obvious.'],
  ['pace', 'Start from the pace of a fight. Work out, from Slay the Spire\'s measured fights and from why its hallway fights last three turns and sometimes hurt, what makes turns in contact, chip damage and the hand without the Block it needs. Then say what in our dual-use game (a card is played or spent) produces the same, and how escalation and the way through by fighting are sized so that cracking the case fast is the skilled line and fighting through is the hard one. Probe with simulator overrides where you can.'],
]
const UI_ANGLES = [
  ['glyphs', 'claude', 'Start from the symbols. Design the visual language: the intent symbols (fist, knife, bullet and the rest the Act 1 cast needs; say which differences mean something and which are flavour), multi-hit as "2x10", the symbols of statuses and how one rides on an intent, the status row under each character with counts that mostly drop by one a turn, the step row with almost no words, and the tooltip each of these opens.'],
  ['stage', 'claude', 'Start from the stage. Design where everyone stands and how they move: the detective going to what the current step is about, enemies arriving, a bystander (the maid, the landlady) present, moving slightly and plainly not a target, a change of background mid-case, the tell that someone is about to show up (with no timer anywhere), and how the hand, the spend and the end of turn sit under it with the fewest words.'],
  ['codex', 'codex', ''],
]

const UI_TASK = (key) => `Your design is for the encounter screen only (the run screens are fine for now). It must answer the owner: "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to." Count the words on today's encounter screen first (every text node outside the cards' own rules text, in the five screenshots or from the built client at ${ROOT}/yard/packages/client), and give your design's count for the same five moments. Everything a sentence said today must still be reachable: say where each one went (a symbol, a number, a tooltip, the log, or gone and why). The screen may not lie: a number shown is the number that will happen.

Deliver: (1) ${OUT}/ui-${key}.md: the design, decision by decision, with the reason for each and what today's element it replaces; the full list of symbols with a one-line drawing brief each (they will be drawn in code in the game's pulp cover style, flat shapes with a dark offset, colours from ${ROOT}/yard/packages/client/src/shared/theme/skin-b.ts); the tooltip text for each; what the rules engine must tell the screen that it does not tell it today; how it reads at 1024 by 768 and for a player who cannot hover (touch, keyboard). (2) Mock screens as static HTML and SVG that you write and photograph with Playwright at 1440 by 900 (Playwright is installed in ${ROOT}/yard/packages/client), using the real finished art by file path, into ${MOCK}/${key}/: a first ordinary case on turn 1; an elite mid-fight with three enemies, statuses on both sides and a multi-hit intent; a case with a bystander in the picture and someone about to arrive; the same moment as today's B-encounter-1440x900.png for a side by side. Look at your own screenshots and fix what reads badly before you finish. Measure the share of saturated pixels by hue in your mocks' interface parts and keep the palette the skin's: not orange and black.`

const [models, uis] = await Promise.all([
  parallel(MODEL_ANGLES.map(([key, angle]) => () => step(`model:${key}`, `${HEAD}

Your task: one of three independent designs of the encounter's rules and data, the "encounter model". File: ${OUT}/model-${key}.md.

${angle}

Whatever your starting point, your design must settle all of these, each with its rule in one sentence and its reason:
1. No timer: what replaces the turn track, the Heat turn, Heat's Grit and Stalling (rules 50, 51, 153, 159 and what leans on them, such as rules 134 and 148). Nothing on the screen counts down.
2. Escalation: "around turn 5, more or harder enemies show up", not on a fixed turn and not announced as a clock. What decides when, how a case states it, whether the player gets any tell and what kind, and how it differs between ordinary cases, elites and the boss.
3. "You gain nothing by continuing to fight enemies ... but you can pass just by fighting": the maintainer reads this as a way through. Say exactly when a case is passed by fighting, what the player gets and does not get, and why cracking the case stays the better line for a deck that can.
4. Length and chip damage: why a fight under your model lasts a few turns in contact for the expert without any rule that forbids a fast finish.
5. Steps in order or open together, per case; where a Defeat goal stands (the owner: "Elite encounters: defeat the elite and also resolve the symbols").
6. Beats and staging: how a case says who is in the picture (enemies, and bystanders who cannot be targeted), where the detective is and what he is doing at each step, when the background changes, and when a confrontation starts (the owner's landlady: talk first, then the fight). Decide whether a quiet beat with no enemy is a turn of play, a line of story, or does not exist.
7. The data: the shape of a case in the content files under your model, written out for one case, and what the observation must carry so a screen can stage it.
8. What is deleted, what every existing case, enemy, card and relic that names Heat, Stalling or the turn track becomes, and what the simulated players need to learn.

Then prove it on five cases, each rewritten in full under your model (beats, who is on screen and where, steps and how they relate, enemies and when more come, the way through by fighting, what the player sees turn by turn in a typical play): the wine cellar (the owner's own example in BRIEF 1.4), Somebody's Been in Her Room (the landlady), Smoke Over Tar Street (the fire: the owner's "no enemies and a clock instead: a burning building that deals damage until the symbols are done", now with no timer on the screen), Big Sal's Back Office (an elite) and the Ledger Cage (the boss). Then one line each for every other Act 1 case, saying what changes. List the art it needs that does not exist (bystander figures, extra backgrounds), kept as small as the scenes allow, and the risks you see.`,
    { phase: 'Designs', model: 'opus', schema: S({ file: STR, rules: ARR, deletes: ARR, cases: ARR, art_needs: ARR, two_readings: ARR, risks: ARR }) }))),
  parallel(UI_ANGLES.map(([key, who, angle]) => () => who === 'codex'
    ? step('ui:codex', `${HEAD}

Your task: you are the operator of an independent screen design by Codex, as an earlier session was for the first interface design (read ${ROOT}/docs/yard/noir/ui/codex/operator-notes.md and run-codex.sh there: Codex runs headless as \`codex exec -m gpt-6.2-sol\` at xhigh reasoning with a wall-clock limit, its transcript kept). You do not design and you do not edit Codex's design. Make a new folder ${OUT}/codex/ with a copy of the run script pointed at it, write Codex's brief there (the same reading list as yours, the owner's words from BRIEF 5.4 quoted in full, and the task below word for word with the key "codex"), tell it not to read any other file under ${OUT}/ or ${MOCK}/, run it (90 minutes limit; one follow-up turn if a deliverable is missing), and keep operator notes. Never run codex login or logout, and never touch the subrouter.

The task you give Codex: ${UI_TASK('codex')}

When it ends, check the deliverables exist (the design file ${OUT}/ui-codex.md and the mock screenshots under ${MOCK}/codex/), look at its screenshots yourself, and report what it chose and anything missing. If Codex cannot be run at all, say exactly what failed and stop; do not write the design yourself.`,
      { phase: 'Designs', model: 'opus', schema: S({ file: STR, chose: ARR, screens: ARR, word_counts: STR, missing: ARR }) })
    : step(`ui:${key}`, `${HEAD}

Your task: one of three independent designs of the combat screen. ${angle}

${UI_TASK(key)}`,
      { phase: 'Designs', model: 'opus', schema: S({ file: STR, chose: ARR, screens: ARR, word_counts: STR, engine_asks: ARR }) }))),
])
const M = models.filter(Boolean), U = uis.filter(Boolean)

const result = await unit(async () => {
  if (M.length < 2) stop('model:designs', `only ${M.length} of 3 rule designs came back`)
  if (U.length < 2) stop('ui:designs', `only ${U.length} of 3 screen designs came back`)
  phase('Synthesis')
  const model = await step('model:synth', `${HEAD}

Your task: judge the independent designs of the encounter model and write the one to build. The designs: ${M.map((m) => m.file).join(', ')}. You may read those and nothing else under ${OUT}/. File: ${OUT}/encounter-v2.md.

First try to break each design: play each of its five rewritten cases in your head and on paper as the expert would (the fastest line, the greediest line, the fight-through line, the line that waits), and as a careless player; find the degenerate play, the rule that needs a second sentence, the scene that still makes no sense, the place it brings back a timer by another name, the case where fighting through is simply better than cracking it, the fight that still ends in a turn or two. Where the simulator can probe a claim with overrides, probe it. Write what you found.

Then write the model: take the strongest whole design as the base and graft the best parts of the others; where they disagree, decide and say why. Same eight points as the designers had (no timer; escalation; the way through by fighting; length and chip damage; steps in order or together and where Defeat stands; beats, staging, bystanders and background changes; the data and the observation; what is deleted and what leans on it), each as a rule in one sentence with its reason, then the rule sentences as they would be numbered in the bible, the content data shape, and the observation's new fields. Then every Act 1 case rewritten under it, the five proof cases in full and the rest in a paragraph each, each with: who is in the picture and where, the steps and how they relate, when more or harder enemies come, the way through by fighting, and one sentence on what question it asks the player. Then the art list (bystander figures and backgrounds that do not exist, by key, as few as the scenes allow), what the simulated players must learn, and the open decisions for the maintainer, each with your recommendation. Where one of the owner's sentences can be read two ways, give both readings and the one you built on.`,
    { phase: 'Synthesis', model: 'opus', schema: S({ file: STR, broke: ARR, rules: ARR, cases: ARR, observation: ARR, art_needs: ARR, open_decisions: ARR }) })

  const ui = await step('ui:synth', `${HEAD}

Your task: judge the independent designs of the combat screen and make the one to build, with mock screens the owner will look at. The designs: ${U.map((u) => u.file).join(', ')}, their mock screens under ${MOCK}/ (${U.map((u) => cut(u.screens, 300)).join('; ')}), and the encounter model the screen must show: ${model.file} (its new observation fields: ${cut(model.observation, 1500)}). File: ${OUT}/ui-v2.md; mocks in ${MOCK}/final/.

Look at every mock screenshot. Judge each design against the owner's sentences one by one (too many words; a symbol and a number for an intent; the status it will inflict as a symbol; statuses under the character with a count; a slight tooltip on hover; characters where their action puts them; a bystander present, moving, not a target; no timer) and against what a player must be able to tell at a glance on any turn: what will hit me and for how much, what I can do, what the case still needs, who is about to arrive. Say what each design got right and wrong, with the screenshot.

Then write the screen to build: the strongest design as the base with the best of the others grafted in, fitted to the encounter model (steps in order or together, beats, bystanders, background changes, the tell of an arrival, the way through by fighting, no turn track), and to drinking's third design in BRIEF 5.3 (drinks consumed, the debuff with both chances, the mark on an Attack that will miss this turn and on a card whose symbols are dead). Give: every element with what it shows and what today's element it replaces; the symbol set with a drawing brief each; every tooltip's words; the word count at the five reference moments against today's; what the rules engine must tell the screen; 1024 by 768 and no-hover use; what moves and when (the detective's walk, an arrival, a bystander's idle, a background change), in milliseconds.

Then build the final mocks as static HTML and SVG photographed with Playwright at 1440 by 900 and 1024 by 768, with the real art by path, into ${MOCK}/final/: the same moment as today's B-encounter-1440x900.png (and a side-by-side image of today against the mock); a first case on turn 1 with a bystander; the turn someone is about to arrive and the turn after; an elite mid-fight with statuses on both sides, a multi-hit intent and an intent that inflicts a status; a tooltip open on an intent and on a status; a hand at five drinks with one Attack that will miss and one card with dead symbols; a case whose background has changed for its second beat. Look at each, fix what reads badly, and measure the hue spread of the interface parts against the skin's palette. Write an index.html in ${MOCK}/final/ that shows them in that order with one plain sentence under each, for the owner (read ${ROOT}/docs/design/brand.md first; no jargon).`,
    { phase: 'Synthesis', model: 'opus', schema: S({ file: STR, judged: ARR, elements: ARR, word_counts: STR, engine_asks: ARR, screens: ARR, index: STR }) })

  phase('Audit')
  const audit = await step('audit', `${HEAD}

Your task: audit the two syntheses against the owner's words and against each other, and write the build plan. You design nothing new. Read ${model.file} and ${ui.file}, look at every image under ${MOCK}/final/, and read BRIEF 1.4, 5.1, 5.2, 5.3 and 5.4 again slowly. File: ${OUT}/audit.md.

1. Every sentence of the owner's in BRIEF 5.4, and those of 5.2 and 5.3 that bear on an encounter, in a table: answered (where), partly (what is missing), contradicted (how), or deliberately read another way (which way, and is that reading defensible).
2. The model against the screen: every rule the model adds must be visible on a mock or reachable by a tooltip, and nothing on a mock may show what the model does not have. List each mismatch.
3. Truth: for each mock, pick three numbers or symbols and say what in the model guarantees they are what will happen.
4. As an expert player, walk the five proof cases on the mocks: on each turn, can you tell at a glance what will hit you, what the case needs and who is coming? Where did you have to read?
5. The build plan, sized: the rule changes in the core and what they delete; the content to rewrite, case by case; the screen work; the simulated players; the art (each bystander figure and background by key, with a painter's sentence); the tests that prove the owner's points (a count of words on the screen, no turn track, a bystander that cannot be targeted, a case passed by fighting); and what can be built in parallel after what.
6. The open decisions for the maintainer, fewest first, each with a recommendation.`,
    { phase: 'Audit', model: 'opus', schema: S({ file: STR, owner_table: ARR, mismatches: ARR, build_plan: ARR, open_decisions: ARR }) })

  return { model, ui, audit }
})
return finish({ models: M, uis: U, result })
