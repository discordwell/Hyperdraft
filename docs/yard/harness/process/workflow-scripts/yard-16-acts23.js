export const meta = {
  name: 'yard-acts-2-and-3',
  description: 'YARD: a first pass at Acts 2 and 3 so the owner can see the whole run fit together: each act staged on the new encounter model by its own designer, one coherence pass across all three acts, then the content and the three-act run built on the gameplay loop while the art is painted, then the graphics loop on the new acts, and an independent check that plays the whole run',
  phases: [
    { title: 'Design', detail: 'Act 2 and Act 3 staged, then one pass across all three acts', model: 'opus' },
    { title: 'Build', detail: 'content and the three-act run (gameplay loop) beside the art', model: 'opus' },
    { title: 'Screen', detail: 'the graphics loop on Acts 2 and 3', model: 'opus' },
    { title: 'Check', detail: 'the whole run played and looked at', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-acts'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const CORE2 = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2'
const SCREEN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const ART_FROZEN = `${MAIN}/art-runs/yard-noir/final/B-frozen-acts`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)
const D = `${ROOT}/docs/yard/noir/bible`

const GOAL = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder, Harrow 1931, three acts long, fully illustrated in style B "pulp". Act 1 (The Pruitt Girl) is built on the new encounter model, on screen, and being retuned. The owner, 2026-12-06: "I'd like you to go ahead and start building the next two acts just so I can see how they all fit together." So this run is a first pass at Act 2 (Dry Work) and Act 3 (The Long Night): written, staged, built, painted and on screen, so the whole run can be played from the cold open to the last image. It is a first pass: numbers are sized to make sense and the run must hold together, but fine tuning waits for Act 1's tuning to finish and is not this run's job.

The owner's binding design is in ${ROOT}/docs/yard/BRIEF.md: 1.4 (the game, the symbols, the encounter idea), 5 to 5.6 (answers; the owner on ordinary fights, the expert, greed, drinking, timers, staging, words, whose game it is, and the two loops). In short: no timer; more or harder people arrive in waves with a tell a turn ahead; an ordinary case can be passed by fighting and gains nothing extra; steps come in beats, one after another or together, each case saying which; characters stand where what they do puts them; a person a step names is in the picture, moving slightly and plainly not a target; talk first, then the confrontation; the background may change; combat is read by eye (symbol and number, statuses under people); "way too many words"; an example shows a mechanism, not its numbers; elites are the risk a strong player chooses; the expert is the baseline. Story and theme come first (BRIEF 1.3).

Read before anything: ${D}/02-story.md (the story bible: section 5 the three cases, 6 the foreshadowing plan, 7 the recurring characters, 8 the leads of every act, 9 every archetype every act, 10 the enemies of every act, 11 names, 13 the art list), ${D}/01-mechanics.md (the rules, numbered), ${ROOT}/yard/notes/design-v2/encounter-v2.md (the model, its sections 6 and 7 on staging) and rulings.md (the maintainer's rulings 1 to 29), and Act 1 as built in ${ROOT}/yard/packages/content-noir/src/act1/ (cases.ts, spine.ts, street.ts, leads.ts, elites.ts, enemies.ts, boss.ts, hooks.ts, wine-cellar.ts: the model to follow, case by case). Acts 2 and 3 in the story bible were written before the encounter model, so they still use "Defeat all enemies" ways, Scenes that bring someone every turn and other things the model replaced; the story stands, the staging is redone.`

const RULES = `
Where: the git worktree ${ROOT} (branch \`yard-acts\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run from its \`yard/\`). Two other runs are working in ${CORE2} (Act 1's numbers and the card rework) and ${SCREEN} (the screen): both read-only to you, as is ${MAIN} unless your task says otherwise. Put Acts 2 and 3 in new files (content-noir/src/act2/, act3/) and touch shared files (acts.ts, flags.ts, cards, relics, the engine) only where the acts need it, so the later merge stays small. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-acts\`. Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.

How work is checked here (BRIEF 5.6): the gameplay loop is \`pnpm game\` (about 20 to 40 s, after every change), \`pnpm game:soak\` (before a step is done) and \`pnpm game:frames\` (records states for the screen); the graphics loop is \`pnpm gfx\` and \`pnpm gfx:input\`. Read yard/loops/README.md. Nobody clicks a whole game through a browser and nobody runs \`pnpm full\` in this run. Sim tools: \`--workers 4\` (the machine is shared with two other runs).`

const result = await unit(async () => {
  phase('Design')
  const ACT = (n, name, extra) => step(`design:act${n}`, `${GOAL}

Your task: stage Act ${n}, ${name}, on the encounter model, as a design document. You change no code. Write ${D}/acts/act${n}-staged.md (create the folder) and commit it. Another designer is staging the other act at the same time; do not read their file.

${extra}

The document gives, for every case of the act (cold open variants, midpoint, every pool lead's case, the elites, the street cases the act needs, and the boss and its forms), in the shape Act 1's content uses: its place (an existing plate from ${MAIN}/art-runs/yard-noir/final/B/manifest.json backgrounds, or a new plate with a painter's sentence), its opening line and who says it, the people in the picture and where they stand, the enemies at the start and where, each wave with its turn and its tell (where they come in from, what the tell shows), the beats in order with their steps (symbols and counts, or Defeat a named enemy, or two ways), what each step's on-fill does, where Augie stands and which pose he takes for each step and which way he faces, the background changes, whether it can be passed by fighting, and what it pays; one line on what the case asks of a player that no other case asks. Then the act's leads (hint symbol, open days, going cold, follow-ups, flags set and read; a hook of at most twelve words each), its calendar (when the street hears of Augie), its enemies (name, role, HP, intents as a pattern, what grows the longer he lives, the art he needs), its elite and boss fights with the one question each asks, its cards or relics if the act needs any of its own (few; say why each), and the art list: every new plate, enemy, person and bust with a painter's sentence in style B. Size numbers from Act 1's as committed (${ROOT}/yard/packages/content-noir/src/act1/enemies.ts and ${ROOT}/yard/notes/tune-attrition.notes.md in ${CORE2}, read-only) scaled for an act where the player's deck has grown: say how you scaled.

Check your own design against the owner's sentences one by one (no timer, the tell, passing by fighting, beats, staging that makes sense, a person in the picture, talk first then the fight, few words, every case different), against section 6's foreshadowing plan and section 9's every archetype every act, and against the lints in ${ROOT}/yard/packages/content-noir/test (the content lints Act 1 passes: read them and design to them). List what you changed from the story bible and why.`,
    { phase: 'Design', model: 'opus', schema: S({ file: STR, cases: ARR, enemies: ARR, art: ARR, changed_from_story: ARR, open: ARR, commit: STR }) })

  const [a2, a3] = await parallel([
    () => ACT(2, 'Dry Work (Prohibition gangs and a corrupt union, the Crown Line tunnels, Leland Coyle\'s Gilded Bell, Harlan Dunne of Sandhogs Local 12)', 'Act 2 is where the run turns from the street to the mob: harder people, more of them, money and the city behind them. The boss at Sluice Gate Nine is a flood: the owner allowed a place that hurts until the steps are done (BRIEF 1.4, "a burning building that deals damage until the symbols are done"), and Act 1 has two (Tar Street, Pier Nine); make it read as water rising that a player can see and answer, never as a counter. Dot is met here and slips away.'),
    () => ACT(3, 'The Long Night (the League, the Landlord under Crown Hill, Mayor Hale)', 'Act 3 is the rupture: the occult arrives after two acts of none (section 6: "No ghost appears in Acts 1 or 2"). It must feel like the same game turned strange: the Landlord\'s Tenants are shadow with one lit window, the League\'s servants carry light. The boss is Mayor Hale with a rival meter beside Augie\'s case and the Landlord as the room; the optional step to talk Dot off the dais decides the ending. The ending and its last image are part of this act: say exactly what the player sees after the boss, both ways.'),
  ])
  if (!a2 || !a3) stop('design', 'an act design did not come back')

  const whole = await step('design:whole', `${GOAL}

Your task: one pass across the three acts, as the maintainer's reader, and the decisions that make them one run. Write ${D}/acts/run-whole.md and commit it; you may edit the two act documents (${a2.file}, ${a3.file}) to apply what you decide, saying so in each one's change list.

Check and decide: the story's through-line case by case (what each act learns, where each recurring character appears, the black book's path, Dot's arc, the foreshadowing plan's three plants for every truth and its payoff in Act 3); flags that cross acts (what Act 1 sets that Act 2 or 3 reads, and that every such read has a visible cause the player saw); the difficulty curve across the acts (enemy numbers, case lengths, elites, bosses, by act, against what a deck has at each act's start; the act transition: what heals, what carries, what the player chooses), and that no act's cases repeat another act's mechanism; every archetype every act (section 9); the act transitions on screen (what the player sees between the boss and the next act's cold open, and the run's end both ways); the art list across both acts merged and deduplicated, with what can reuse Act 1's art; and anything either designer marked open. Return the run's rulings.`,
    { phase: 'Design', model: 'opus', schema: S({ file: STR, rulings: ARR, art: ARR, open: ARR, commit: STR }) })

  phase('Build')
  const [build, art] = await parallel([
    () => step('build', `${GOAL}
${RULES}

Your task: build Acts 2 and 3 as designed, and the three-act run. Notes file: ${ROOT}/yard/notes/acts-build.notes.md. The designs: ${a2.file}, ${a3.file}, and the rulings across them in ${D}/acts/run-whole.md (${cut(whole.rulings, 2500)}).

1. The run across acts in the engine, if it is not there: what ends an act, what the player is offered between acts, what heals and carries, the act's own cold opens, calendar, leads, elites and boss, card and relic offers by act, the run's end won and lost, and the observation and text game telling the truth at each; rules sentences in the mechanics bible for anything new (a rule's number stays when its sentence changes), the wiki regenerated, a dated comment where the owner's words decide a detail.
2. The content of Acts 2 and 3, in the shape of Act 1's (cases with places, openings, people, waves with tells, beats, staging, poses, facing; leads with hooks in the hooks file's shape; enemies; elites; bosses with their forms; any act cards and relics with their wiki pages; flags), every content lint passing for every act.
3. The simulated players play all three acts: the expert, mid, newcomer and careless presets finish whole runs with no stall (the fire census over three acts: 0 problems and 0 stalemates), every case of Acts 2 and 3 is started and every lead offered. Size the new acts' numbers so that, on 200 dev seeds, the expert reaches the Act 2 boss in most runs and the Act 3 boss in many, each act costs it more than the last, and the weaker presets pay more at every act. Report per act: survival, where deaths fall, act damage, each case's HP and turns, each boss. These are first-pass numbers: say what you would tune next and do not refit the run policy for them.
4. Play one whole three-act run yourself in the text game (\`pnpm play\` or \`pnpm play:session\`), by your own strongest choices, from the cold open to the last line, and say where the story read well, where a case made no sense, and anything that did other than its words.
5. \`pnpm game:frames\` covers Acts 2 and 3 (extend the tag vocabulary and the coverage report so every case of every act, each between-act screen and the ending appear), and the graphics loop can draw it: \`pnpm game\` compiles the client against any contract change; write what the screen must now draw into ${ROOT}/yard/notes/acts-client-asks.md.
Finish with \`pnpm game\` and \`pnpm game:soak\` green and \`pnpm game:frames\`, and commit. Report what was built, the numbers, the play, the asks and what is left.`,
      { phase: 'Build', model: 'opus', schema: S({ built: ARR, numbers: STR, played: STR, client_asks: ARR, left: ARR, tests: STR, commit: STR }) }),
    () => step('art', `${GOAL}

Your task: paint Acts 2 and 3. Work in the main worktree ${MAIN} (branch hyperdraft-yard-design-64a80661). Paths you own: \`yard/tools/art/**\`, \`docs/yard/noir/style/packet-B.md\` (tables only), \`art-runs/yard-noir/**\` except \`final/B-frozen-1205\`, \`final/B-frozen-1205c\` and \`review/\` (never touch those), and your notes file \`yard/notes/art-acts.notes.md\` (append as you go; continue from it if it exists). Read-only: \`yard/packages\` and every other worktree. Never run git stash, reset --hard, clean, rebase or push; commit tool, doc and note changes locally. The maintainer will not merge into this branch while you work.

Read first: \`yard/notes/art-topup-2.notes.md\` and \`art-topup-3.notes.md\` (exactly how a batch is run: the pipeline, its commands, its looks; do this the same way, painting ahead of the client with the art tool's own rows), \`docs/yard/noir/style/packet-B.md\`, BRIEF 5.1 ("authentic pulp cover", "less busy", "less orange"; rain only where it rains), the story bible's section 7 (each recurring character's build, age and prop, so the model cannot drift them toward one face) and 13. The list to paint is in the designs: ${a2.file} and ${a3.file} (art sections) and ${D}/acts/run-whole.md (merged; reuse marked). Paint in this order so the run is seeable soonest: each act's boss and its room, the cold opens' plates and enemies, the midpoints, the elites, then the pool's plates, people and busts. Every enemy with its poses (idle, attack, hit) and its manifest entry; every plate; the people and busts; Act 3's Tenants as shadow with one lit window and the League's servants carrying light; Dot in each act's dress (story section 7).

Look at every picture alone and in place at game size beside the detective and the case's other figures, redo what fails with the reason recorded, keep each recurring character recognisable across acts, measure the hue spread against the set, run \`pnpm art:catalog B\` and \`pnpm art:finals B\` and the art tool's tests, and make contact sheets per act. Last, copy final/B whole to ${ART_FROZEN} (\`cp -R\`, removing an older copy at that path first) for the screen's builders.

Image generation only through \`python3 yard/tools/art/codex_image.py\` (the owner's own Codex login), \`batch -j 3\`, one batch at a time. Never run \`codex login\` or \`codex logout\`, bare \`sr\`, \`sr setup/login/switch\`, never restart the subrouter, and do not run \`pulp_briefs.py --write\`. Put nothing about the owner or this project in any request to an outside service beyond the picture briefs. If the image route fails, diagnose and retry, and report exactly what failed; use no other image service.

Report: each picture delivered, redone (why) or not (why); the keys and manifest fields the screen needs; where the sheets and looks are; tests; commits.`,
      { phase: 'Build', model: 'opus', schema: S({ delivered: ARR, not_delivered: ARR, screen_needs: ARR, looks: ARR, tests: STR, commit: STR }) }),
  ])
  if (!build) stop('build', 'the build did not come back')

  phase('Screen')
  const screen = await step('screen', `${GOAL}
${RULES}

Your task: Acts 2 and 3 on the screen, by the graphics loop. Notes file: ${ROOT}/yard/notes/acts-screen.notes.md. The build reports: ${cut(build.built, 2000)}; the screen's asks: ${cut(build.client_asks, 2000)}. The art: ${art ? `${cut(art.screen_needs, 2500)}; not painted: ${cut(art.not_delivered, 800)}` : 'the art run did not come back; draw what the frozen set holds and list every missing picture'}. Build with \`YARD_ART_OUT=${ART_FROZEN}\` (or ${MAIN}/art-runs/yard-noir/final/B-frozen-1205c if that folder does not exist, listing every picture missing).

1. Merge the main line first (\`git merge hyperdraft-yard-design-64a80661\`) so the art tool's rows and the client's newest work are here; resolve what conflicts.
2. The client draws Acts 2 and 3: the catalog rows for every new picture, the act on the run bar, the between-act screen, the run's end won and lost with its last image both ways, Act 3's look (shadow Tenants with one lit window, the League's light) where the stage needs more than a picture, and every ask the build wrote. Change no rule or number.
3. \`pnpm game:frames\` then \`pnpm gfx\`: every case of Acts 2 and 3 at every beat drawn, checked and photographed. Look at every contact sheet yourself against each case's design and the owner's sentences (who stands where, who faces what, who comes in from where, a speaker's face on their line, a row that reads, words under the limit, no orange-and-black drift), and fix what is plainly wrong in the staging or the screen at its cause. List what you could not fix and whose it is (the art's, the content's).
4. A contact sheet per act of every case's first turn and its boss's every form, at 1440 by 900, in ${ROOT}/yard/packages/client/shots/acts/ (the maintainer will show these to the owner).
Finish with \`pnpm gfx\` and \`pnpm gfx:input\` green and commit. Report what was built, one line per case on how it reads, the sheets' paths, and what is left.`,
    { phase: 'Screen', model: 'opus', schema: S({ built: ARR, cases: ARR, sheets: ARR, left: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${GOAL}
${RULES}

Your task: an independent check of the three-act run, without trusting its builders. Report: ${ROOT}/yard/notes/acts-check.md (commit it). You may fix a defect that is plainly a bug, with its test; a design choice goes in the report.

What they say. Build: ${cut(build.built, 1500)}; numbers ${cut(build.numbers, 1500)}; play ${cut(build.played, 1000)}; left ${cut(build.left, 800)}. Screen: ${cut(screen.cases, 2500)}; left ${cut(screen.left, 800)}.

1. Play two whole three-act runs in the text game by your own strongest choices, reading the manual and the wiki first. Does the story hold together from Ida's four dollars to the last image; does each act feel like the same game, harder and different; does any case make no sense in its picture or its words; was any step a chore; what was fun; anything that did other than its words (quote the log).
2. The fire census over three acts, every case of Acts 2 and 3 started, every flag that crosses acts set and read in some run, and the presets' per-act numbers on 200 confirm seeds against what the build reported.
3. Look at the screen's contact sheets for both acts and every case's frames against its design and the owner's sentences, one line per case.
4. The owner's sentences in BRIEF 1.4 and 5.2 to 5.4, across Acts 2 and 3: yes, partly or no, naming the cases that fail each.
5. What a player sees between the acts and at the end, both endings.
Return what holds, the defects worst first, the case table, and what the maintainer should show the owner first.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, holds: ARR, defects: ARR, cases: ARR, show_first: ARR, commit: STR }) })

  return { a2, a3, whole, build, art, screen, check }
})
return finish({ result })
