export const meta = {
  name: 'yard-act1-two-loops',
  description: 'YARD: Act 1 finished in the two loops at once: on the gameplay loop, labels a refit can trust, then the elites and the boss, a mid check, the economy and the card rework from three designs, with a final check; on the graphics loop, an independent look at every case and every screen between fights from recorded frames, then its fixes; no browser plays the game',
  phases: [
    { title: 'Fit', detail: 'cheaper, trustworthy labels; the refit; the act as it stands', model: 'opus' },
    { title: 'Fights', detail: 'the elites and the boss', model: 'opus' },
    { title: 'Mid check', detail: 'independent re-measure and expert play in the text game', model: 'opus' },
    { title: 'Economy', detail: 'heals, Rest, the Fence, what Act 2 inherits', model: 'opus' },
    { title: 'Cards', detail: 'three independent designs, then the build', model: 'opus' },
    { title: 'Check', detail: 'the gameplay targets on confirm seeds', model: 'opus' },
    { title: 'Look', detail: 'the graphics loop: an independent look from frames, then the fixes', model: 'opus' },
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

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md; the owner's design is ${ROOT}/docs/yard/BRIEF.md sections 1.4 and 5, and what is marked (owner) there is binding). The owner will not playtest: the game has to work and be fun on the first try, and the only players before the owner are simulated ones and model players. Act 1 was diagnosed, the owner then redirected the design of an encounter (no timer; more or harder people arrive in waves with a tell; an ordinary case can be passed by fighting; steps come in beats; BRIEF 5.4), and that model, drinking's third design (BRIEF 5.3) and all 27 Act 1 cases are now built on it and checked. This run tunes that Act 1 against its strongest player, so Acts 2 and 3 can be built on it.

Read first: BRIEF 5.2, 5.3 and 5.4; ${MAIN}/yard/notes/design-v2/rulings.md (the maintainer's rulings 1 to 29; this copy is the newest: copy it over ${ROOT}/yard/notes/design-v2/rulings.md if they differ); ${ROOT}/yard/notes/design-v2/encounter-v2.md (the model); in ${ROOT}/yard/notes: game2-check.md (the game as built and independently checked, with what it left open), game2-players.notes.md (the simulated players as they are now, the stand-in bench, the refit, and the picture of Act 1 with the expert first: the reading this run starts from), act1-rulings.md (the targets and the older item-by-item rulings; where it speaks of Heat, Stalling, a "Defeat all" way or the Reeling knob, the model replaced it) and bots-check.md (the presets, the fight-by-fight tool, the refit command).

The baseline is the expert (the owner, 2026-12-04, BRIEF 5.2, quoted in the rulings: "you should always be playing as the expert. You should always be baselining it against the most skilled version of yourself"; "if you're getting good enough then figure out why the game is easy"). Every target is stated for the expert preset first and the weaker presets are read after as a check that skill pays; they are never the dial. As built and checked (game2-check.md, game2-players.notes.md; measured on 500 dev and 300 confirm seeds) the refit expert wins every Act 1 run and loses 15 HP in the whole act. Why, by the players' and the check's own reading: it takes its three Studies on days 2 to 4 and the Fence on day 5, so its first lead is met with six upgrades against enemies at the starter's numbers; 82 to 85% of its ordinary fights cost nothing (mean 0.6 HP, none over 10) and neither the draw nor the deck's growth changes that; it leaves a last enemy standing with the kill in hand at 38% of ordinary turn ends because one Block card covers him; it takes no elite (0.03 a run), and forced to take every one it loses 49 HP and 3% of runs for a build no better on the bench (-11.4 against -10.0), the relic being one at random; the boss costs it 10 HP over 9 turns; it never needs Rest. That is the finding to change, at its causes.

The targets, from the rulings (the owner's sentences bind; the numbers are the maintainer's, anchored on Slay the Spire's measured fights in docs/yard/research/gap-spire-run-data-act-and-fight-loss.md Table 2, and move by measurement):
- An ordinary case is tuned to a spread and never to a fixed cost (the owner: "Ordinary cases do not need to cost health. They should always have the potential. If your build is strong for where in the game you are, then you can get by but if you get a good draw you can get by, but with randomness. Ordinary hallway fights should cost health and often can cost a lot of health."). For the expert: 30 to 40% of ordinary fights clean (0 or 1 HP), a median near 2 HP and a mean of about 4, one in ten costing 11 HP or more, a rare death; the top third of decks by growth for the day pays about half of what the bottom third pays; the spread across shuffles with deck and case held fixed is wide.
- Length (the owner: "it's way too easy to just blitz through resolving fights ... Look up the general average number of rounds and see if we're way the fuck off"): an ordinary case lasts a median of 3 turns and a mean of 3.3 to 3.7, as Spire's Act 1 hallway fights do, not 2; no case closes in one turn more than about 5% of the time.
- Elites are the risk a strong player chooses (the owner: "elites drop better gear (they drop artifacts, the things that you will need to empower your build), then you want to be playing a more risky Act 1 intentionally"): 5 to 6 turns, 10 to 18 HP for the expert, a real chance to die when taken hurt; the risky route (every elite) loses a few points of Act 1 survival against the safe one and leaves with a clearly better build, and is the right call for a strong player over the run.
- The boss: 8 to 10 turns, 15 to 22 HP for the expert, the largest share of the act's deaths. The expert survives Act 1 about 90 to 95% at the risk it chooses.
- Rest is the valve and is meant to help: the expert should need it on about one free day in five.
- Each weaker preset pays clearly more than the one above it.
- An act is not tuned alone (the owner: "it is entirely possible to make a build that is great for Act One and then fucks you over later ... Are you making a proper build or are you just scraping by"): every report gives the build each preset leaves Act 1 with and its score on the stand-in bench, and final sizes wait for Acts 2 and 3.
The owner's standing complaint about an earlier game is that cards were "too samey and not game-changing enough" and that mechanics did not do what their text said.

Where: the git worktree ${ROOT} (branch \`yard-core2\`, pnpm installed; run commands from its \`yard/\`). Work only there, and start by merging the main line (\`git merge hyperdraft-yard-design-64a80661\`; it holds the joined trunk and should fast-forward). ${MAIN} is read-only to you. Another run is working on the browser client in ${SCREEN} at the same time (read-only to you). Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-core2\`.

This run works in the gameplay loop only (the owner, BRIEF 5.6, 2026-12-05: "I want a super efficient setup: just a gameplay loop and a graphics loop"; "We'll do the full integration test once at the very end"). Read yard/loops/README.md first. \`pnpm game\` (about 20 s) after every change; \`pnpm game:soak\` (about 70 s) before a step is called done; \`node packages/sim/bin/trace.ts\` tells you whether a change moved play at all (a speed change must leave it byte-identical; a game change re-records it with \`--write\` and says so in the commit). Never build or test the client and never start a browser: a change to a protocol type is a contract change, \`pnpm game\` compiles the client against it, and if that compile fails, write the client's ask into ${ROOT}/yard/notes/gameplay-client-asks.md (the field, what it means, which screen needs it) and leave the client alone. Sim tools default to 8 workers; use that and do not run two heavy jobs at once.

Rules:
- Try a change as an override first (\`--content path=JSON\`, \`--tuning path=value\`) on paired dev seeds, and write it into the content only when the probe supports it. A cheap probe that disproves an idea is a result: record it.
- After content changes that move what a deck or a day is worth, refit the run policy with the refit command before reading run-level numbers, and say that you did. Fight-level numbers come from the fight-by-fight tool. Every comparison pairs runs by seed, gives a 95% interval, names the preset (the expert first, always), and is labelled measured, inferred or guess. When a number says the expert has it easy, say why (which cards, which habit, which rule) before changing anything. Dev seeds for work, the confirm pool to confirm, never the frozen pool. A timeout under load is rerun alone before it is believed.
- If a simulated player does something no competent player would (stalls, ignores a new card, refuses a fight for a fixed reason), that is a bot defect: fix it in the sim with a behaviour test, do not tune the game around it.
- The text is the mechanic. A card, enemy, relic or rule does exactly what its words say; the wiki's rules and examples are regenerated (\`pnpm --filter @yard/wiki rules\`, \`pnpm wiki:check\`), the lints pass (every one), and the manual stays under 12,000 words. A rule's number stays when its sentence changes. Every real defect gets a regression test. A detail the owner specified keeps its dated comment.
- A new or changed card is done only when the simulated players take it and play it in whole runs (\`pnpm sim:coverage\`), not when its effect is correct.
- Anything new or changed that needs a picture (a card, an enemy, a case's place, a relic) gets a line in ${ROOT}/yard/notes/art-topup-2.md: its key, what it is, and one or two sentences a painter could work from. Do not generate images.
- Refit the run policy only when a change moves what a card, a relic, a day or a deck is worth, and say why each refit was needed; a refit round now takes about 40 minutes. Read numbers that do not depend on the policy (fight-level ones) without one.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish your step with \`pnpm game\` and \`pnpm game:soak\` green, then \`pnpm game:frames\` (so the graphics side can draw the game as it now is), and commit.`

const NUM = S({ changed: ARR, numbers: STR, probes_that_failed: ARR, open: ARR, tests: STR, commit: STR })

const game = async () => {
  phase('Fit')
  const attrition = await step('fit', `${HEAD}

Your task: step 1, labels a refit can trust, then the refit and the whole act as it now stands. Notes file: ${ROOT}/yard/notes/tune-fit.notes.md.

The owner asked why a refit costs so much. The answer (yard/notes/loops-game.notes.md and loops-verify.md): a round plays 40 runs, stops at about 770 between-fight decisions (board days, card picks, Fence visits), tries every option (about 4.8), and plays each option to the end of the act on 4 shuffles by the expert: about 15,000 playthroughs, 20 worker-seconds a label, 39 to 45 minutes on 8 workers. And the labels are noisy: the two halves of a label's samples pick the same best option about 27% of the time, the fit's lambda sits at its maximum, and the fitted weights stay near their priors, so most of that compute buys little. Fix the cost of a good label, not only its speed:
1. Measure first: for a sample of labels, how far apart the options' values are against their spread over shuffles; how often the decision does not matter (options within noise of each other) and how often it does; which options are dominated after one or two shuffles.
2. Then make labels cheaper per bit of signal, the trace gate holding for play: for example sample adaptively (two shuffles per option, drop options plainly worse, spend more shuffles only on the close contenders, stop when the best is separated or a cap is hit), label only decisions where the options can differ, reuse a rollout's shared prefix, or value the act's end by something less noisy than the HP left over one shuffle. Judge each by split-half agreement on decisions that matter and by labels per worker-hour; keep what wins. Target: agreement on decisions that matter of 60% or more, at no more compute a round than today.
3. Close the gap loops-verify.md left on this side: the board view carries what Rest would heal, so the client never steps the engine to preview it (a contract change; write the client's ask).
4. Refit on the committed content (tune-attrition's design, commit b094d3a4 and after; read ${ROOT}/yard/notes/tune-attrition.notes.md and tune-rules.notes.md), as many rounds as agreement needs, and say whether the newcomer preset is calibrated or only a weaker player.
5. Then the whole act at the expert and each other preset on 300 dev seeds, paired with the trunk's committed table: the ordinary cases against each line of the targets beside Spire's row, the growth thirds, the draw spread, turns per case, kills left in hand and what they cost, cracked against passed by fighting, act damage, survival, where deaths fall, HP as the first elite and the boss start, how often the expert Rests and takes elites, how often each case and each form of the boss is met, and the leaving builds' bench scores. This is the baseline the elites, the boss and the economy are tuned from.`,
    { phase: 'Fit', model: 'opus', schema: S({ changed: ARR, numbers: STR, boss_forms: STR, labels: STR, probes_that_failed: ARR, open: ARR, tests: STR, commit: STR }) })
  const rules = attrition

  const fights = await step('fights', `${HEAD}

Your task: step 3, the elites and the boss, resized for a player who now often arrives hurt. Notes file: ${ROOT}/yard/notes/tune-fights.notes.md. The attrition step reports: ${cut(attrition.numbers, 2500)}; open: ${cut(attrition.open, 800)}.

An elite's or boss's people keep coming back and it cannot be passed by fighting: it is closed by its steps, with its Defeat in a beat beside or before them. As checked, the expert takes no elite: forced to take both it loses 49 HP in the act (an elite costs it 18 HP, P90 42, over 6 turns) and 3% of runs, and leaves with a build no better on the bench, while the boss's relic alone is worth 8.9 a bench fight. Ruling 23 made the elite's relic a choice of two; here make the choice worth the fight: score every relic an elite can pay by what holding it does to the bench and to the rest of Act 1, rework the ones worth nothing (words that do exactly what they say, a test, the wiki page, a line in the art list if its picture no longer fits), and say what an elite's pair is worth against what the fight costs. Resize by measurement until, on the confirm pool, each elite sits in the expert's band (5 to 6 turns, 10 to 18 HP, a chance to die that is small at full health and real when it is taken hurt), and the boss in each of its forms sits in the expert's band (8 to 10 turns, 15 to 22 HP), the warned Ragman on the Roofs not the easiest of the three (ruling 29), and holds the largest share of the act's deaths; the weaker presets pay clearly more at each. Then the elite decision itself (the owner: "elites drop better gear ... you want to be playing a more risky Act 1 intentionally"): measure the expert forced down the safe route (no elite), one elite, and every elite offered, and at each the Act 1 survival and the leaving build's bench score. The risky route should cost a few points of Act 1 survival and leave with a clearly better build; with the refit policy the expert should choose elites most of the time, sometimes resting first and sometimes letting one go cold when badly hurt. If the safe route is as good, say whether the relics are too weak, the elites too costly, or the leads too few, and fix the cause (the count of elite leads an act offers is a lever). A fight is not only numbers: each elite and each form of the boss should ask the player a question a careful player answers better (what to kill first, when to spend, when to block, when to bring the next people in); say in one sentence what each asks, and show it in the gap between the expert and the mid, newcomer and careless presets. Spends lost on a turn, and turns with nothing put on the case, should be rare for the expert in each.

Then the whole act on 200 confirm seeds, the expert first and every other preset after: survival, where deaths fall, elites taken per run, the per-fight table, act damage, HP after the boss fight, Rests per run, and the leaving builds' bench scores.`,
    { phase: 'Fights', model: 'opus', schema: NUM })

  phase('Mid check')
  const mid = await step('midcheck', `${HEAD}

Your task: an independent check of the first three steps before the economy is built on them. You change no game content; you may fix a bot defect or a test. Report: ${ROOT}/yard/notes/tune-midcheck.md (commit it).

What they say. Rules: ${cut(rules.changed, 1800)}; ${cut(rules.boss_forms, 500)}. Ordinary cases: ${cut(attrition.changed, 2200)}; ${cut(attrition.numbers, 1400)}. Elites and boss: ${cut(fights.changed, 1500)}; ${cut(fights.numbers, 1500)}.

1. Re-measure the headline claims yourself on confirm seeds they did not use where possible (a later slice of the confirm pool), the expert first: for ordinary cases each line of the targets' spread (clean share, median, mean, P90, deaths, the growth thirds, the draw spread; and that the swing is the game's, not a bot's habit) and their length (median 3 turns, mean 3.3 to 3.7, one-turn closes); elite and boss bands; the safe route against the risky one; survival and where deaths fall. Report every claim that does not reproduce.
2. Look for the simulated players being the cause of a number: damage by source in every case, turns with nothing put on the case, kills left in hand, cases a preset never takes, cards never played. An earlier diagnosis's worst error was a bot's stall read as an enemy's damage.
3. Is anything a timer in disguise? Search the changed cases for any cost or arrival tied to the turn number that a player cannot see coming from the picture and the tell, and for any enemy whose growth makes one line of play forced. The owner: "I don't want a timer"; "I don't think a hard 5-turn clock is the correct approach".
4. Play as an expert. Read the manual and the wiki first (\`pnpm wiki:build\`), plan, and play to win with your strongest lines, building for a three-act run and taking the elites a strong player would. Use the text game (\`pnpm play\`, \`pnpm play:session\`) to play, by your own choices, four retuned ordinary cases (an early one, a late one, one you crack and one you pass by fighting), each elite and the boss, once each. For each: was there a real decision on most turns, where was it easy and why, was the cost when it came something you could see and answer, did anything read wrongly or do something other than its words, was it tedious? Quote the log. Compare your lines with the expert preset's on the same seed: where you did better, say what the bot missed (that is a bot defect to fix).
5. Text against mechanics: for every changed case, enemy and rule, the words on the wiki's page against what the engine does in a traced run. Lints, the wiki check, the hidden-information tests, the suite.

Return what holds, what does not, and the defects, worst first.`,
    { phase: 'Mid check', model: 'opus', schema: S({ holds: ARR, does_not_hold: ARR, defects: ARR, played: ARR, suite: STR, commit: STR }) })

  phase('Economy')
  const economy = await step('economy', `${HEAD}

Your task: first fix what the mid check found in the game, then step 4, the economy. Notes file: ${ROOT}/yard/notes/tune-economy.notes.md.

The mid check: does not hold ${cut(mid.does_not_hold, 2500)}; defects ${cut(mid.defects, 3500)}; from playing ${cut(mid.played, 2000)}.

Fix each of those in the game that is a defect, with a test, and re-measure what it moves. Then:
1. Size the heal after a case so that health lost in a bad fight is still mostly missing at the next one and Rest has a job (the rulings expect 2 or 3 against a mean cost near 5); then the heal after the boss, so that some of the skill gap in health carries into Act 2 (today 3 HP of 15 survives): propose a value from what the gaps between presets after the boss fight are now, and say what Acts 2 and 3 inherit at each preset (HP, deck size, upgrades, relics, gold, sources of growth, spread of symbols, bench score).
2. The valve: these sizes are provisional (the rulings: final sizes wait for Acts 2 and 3). Ruling 22 changed when a day off may be taken; check that it did what it was for (the expert's days off spread through the act, upgrades at its first lead) and resize Study only if it is still the answer on every free day. With the refit run policy and labels that look past the act (the bench), measure for the expert first how often each of Study, Rest and the Fence is the best action, on which days and at what health, and what "always Study", "never Rest" and "always the Fence" cost against the fitted policy in Act 1 survival and in bench score. The bar: the expert chooses Rest on about one free day in five or more because lookahead says so (often to take an elite it would otherwise skip), the Fence when gold buys something worth a day, and Study otherwise; a player who never Rests pays for it. If the expert still never needs Rest, the act is still easy: say why. Fix what Rest heals and what the Fence sells and at what price against the gold a run has by each day. Keep each of the three a thing a player can explain in a sentence.
3. Then the whole act on 200 confirm seeds against the targets, the expert first and every other preset after, with the leaving builds and their bench scores, and say which numbers are still off and what you would change next.`,
    { phase: 'Economy', model: 'opus', schema: S({ fixed_from_midcheck: ARR, changed: ARR, numbers: STR, inherits: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Cards')
  const ANGLES = [
    ['turn', 'cards that change the shape of a turn: what order you play in, when you spend instead of play, what the window and the spend slots are for, when to clear the room and when to hold a man up'],
    ['build', 'cards a deck is built around: a payoff that asks for a way of playing across a whole run and rewards committing to it, for each of the five decks'],
    ['risk', 'cards that trade safety for power: drinks consumed and what they cost next turn (Attacks that miss, dead symbols), health as a resource, bringing the next people in early, gambling on what the next draw or the next lead is'],
  ]
  const designs = (await parallel(ANGLES.map(([key, angle]) => () => step(`cards:design:${key}`, `${HEAD}

Your task: a design, not a build. You write one file and change nothing else: ${ROOT}/yard/notes/tune-cards-design-${key}.md. Two other designers are working from other angles at the same time; do not read their files.

The owner's complaint about an earlier game was that its cards were "too samey and not game-changing enough". The older rulings (act1-rulings.md items 12, 15, 16, 17) ask for: every payoff card to have a floor on both faces; the same-template pairs merged (Elementary and Theory, Cold Feet and Beat Him to It, Off the Books and Second Opinion; Stakeout and Crowd Control off the "Block plus per X" template); the cards that are weak everywhere reworked (the diagnosis lists cards dead in Act 1 in act1-diagnosis.md item 16 and act1-diagnosis-sim.md section 6; a card weak in Act 1 and strong later stays in Act 1's rewards, because taking it is the proper build, but its text must let a player see what it is for, and it must really pay later: score it on the stand-in bench); Black Coffee given a new job (nobody takes it: 0 of 83 offers; read game2-drink.notes.md); and the Grifter (lips) given damage through its own idea, statuses that pay in damage, not a copied Attack. The economy step reports the act as it now stands: ${cut(economy.numbers, 1500)}.

Read every card in the content (packages/content-noir/src/cards) and the mechanics vocabulary the engine already has (packages/mechanics; DESIGN.md), then sort the reward pool by template: which cards are the same card with a different number or symbol. On greed, the owner (BRIEF 5.3): "You kind of want to be as greedy as you can get away with but often taking a card that will be useful later, if it's not useful now (if you're waiting for a piece on a combo), that's often bad because sometimes that combo just never shows up and it's a dead card." So a card that pays later is a risk the player may take, never a free upgrade: give a combo piece a floor so it is poor, not blank, alone, and do not make any single later-paying card the obviously right pick. On drinks, the owner: drink cards "can be more powerful than otherwise would be because of the drawback"; drinking was rebuilt to the owner's third design and the drink cards resized (game2-drink.notes.md), so build on that and do not redo it. The encounter model gives cards new things to be about: who comes next and when (a tell, a wave, a cleared room), steps open together, a step that brings someone in, passing by fighting against cracking. Your angle: ${angle}. Propose, for the slots the merges and dead cards free and for any card you would replace outright, cards from your angle. For each: name (in the game's voice: Harrow, 1931, a detective's kit), type, cost, symbols, both faces' exact text in the engine's existing vocabulary (say plainly if it needs a new mechanic and whether that is worth a rule), which deck wants it and why another deck might too, the decision it creates on the turn it is drawn, what it does to a fight when it works, whether it pays now or later in the run (the game should offer both and let a player see which), and its floor. Probe the three you think strongest as overrides if the vocabulary allows, on paired seeds at the expert preset first and one weaker preset, and report act damage, the bench score of the builds that took them, and whether the bots play them. Also give the floor rewrite for each existing payoff card (both faces) and your Grifter proposal. Fewer, sharper cards beat many.`,
    { phase: 'Cards', model: 'opus', schema: S({ file: STR, cards: ARR, strongest: ARR, probes: STR, needs_new_mechanic: ARR }) })))).filter(Boolean)
  if (designs.length < 2) stop('cards:design', `only ${designs.length} of 3 designs came back`)

  const cards = await step('cards:build', `${HEAD}

Your task: step 5, the card and relic rework, built from three independent designs. Notes file: ${ROOT}/yard/notes/tune-cards.notes.md.

The designs: ${designs.map((d) => d.file).join(', ')}. Their own strongest picks: ${cut(designs.map((d) => d.strongest), 3000)}. New mechanics they ask for: ${cut(designs.map((d) => d.needs_new_mechanic), 1500)}.

Judge first, in your notes: lay the three designs side by side, and choose the set that best answers "not samey, game-changing" while every card stays something its text fully describes and the engine's vocabulary can say. Prefer a card that creates a decision over one that is merely strong; take the best of each design; a new mechanic earns a rule only if several cards and a later act can use it. Keep the pool's size and its spread across types, costs, symbols and the five decks within what the content lints ask.

Then build: the merges, the floors on both faces (the upgraded face never worse than the base at any state), the reworked and new cards, Black Coffee's new job, the Grifter's damage, and any relic the census shows never firing or whose words no longer do anything. Each with its tests, its wiki page regenerated, and its line in art-topup-2.md (a changed card whose picture no longer fits its name or action needs a new brief).

Then measure, the expert first: refit the run policy with labels that look past the act; for every new or changed card, pick rate at the expert and one weaker preset, play rate when drawn, and forced in and out (act damage and the leaving build's bench score, paired), and say of each whether it pays now, later or both; every relic by what holding it does to the bench score (relics are what an elite is risked for: one that does nothing for a build is a defect); the five forced decks against each other (no deck far behind the best in act damage or bench score at the expert preset); the fire census (every card taken and played in whole runs); and the whole act on 200 confirm seeds against the targets, the expert first. A card nobody takes or plays after the refit is not done: fix the card or the bot, and say which it was.`,
    { phase: 'Cards', model: 'opus', schema: S({ chosen: ARR, built: ARR, dropped: ARR, numbers: STR, decks: STR, census: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

Your task: the final independent check of the retuned Act 1, and the merge. Report: ${ROOT}/yard/notes/act1-tuned.md (commit it). You may fix a defect you find, with a test; anything that is a design choice goes in the report for the maintainer.

What the steps say. Economy: ${cut(economy.changed, 1500)}; ${cut(economy.numbers, 1200)}. Cards: built ${cut(cards.built, 2500)}; ${cut(cards.numbers, 1200)}; decks ${cut(cards.decks, 600)}. Still open by their own account: ${cut([rules.open, attrition.open, fights.open, economy.open, cards.open], 2500)}.

1. The targets, measured by you on 500 confirm seeds, the expert first and every other preset after, with the run policy refit on dev only: survival, where deaths fall, every ordinary case against each line of the rulings' spread (clean share, median, mean, P90, deaths, growth thirds, draw spread) and its length (median and mean turns, one-turn closes) beside Spire's row, elites taken per run and the safe route against the risky one, elites and boss against their bands, act damage, HP after the boss fight and into Act 2, off-duty mix and the valve (how often the expert Rests and why), drinking (how often each preset is at 3 or more drinks, what it costs and when it pays), the five forced decks, and for each preset the build it leaves with (health, deck size, upgrades, relics, gold, sources of growth, spread of symbols) and its bench score. One table: target, measured, in or out. Then the same headline on 300 dev seeds, and say whether dev and confirm agree within the pool noise.
2. Is it still easy for the expert, and why: where the expert is above a target, name the cards, habits or rules that make it so. Skill pays: the gaps between expert, mid, newcomer and careless in survival, in health and in the leaving build, and what each gap is made of (which fights, which habits). If one habit still decides the act, as Study did, say so. Proper build or scraping by: among runs that survive Act 1, how far apart are the best and worst leaving builds on the bench, and which Act 1 choices separate them (elites taken, cards, upgrades).
3. No timer: no cost or arrival that a player cannot see coming from the picture and its tell, nothing that counts turns on any screen of the text game but the turn's own number. Sameness: sort the final reward pool by template again and list any two cards that are still one card. List every card, relic and case no preset takes, plays or meets.
4. Text against mechanics: drinking first (reach 3, 5 and 10 drinks and check every mark against what then happens), then every changed or new card, relic, enemy, case and rule, the words on its wiki page against a traced run. The mutation check: break three of the new rules or cards on purpose and confirm a test fails.
5. Play it as an expert: read the manual and the wiki, then play two whole Act 1 runs with the text game by your own strongest choices, building for a three-act run and taking the risks a strong player would. Report where it was easy and why, where you had a real decision, what was tedious, what was fun, and anything that did other than its words, quoting the log. Compare with the expert preset on the same seeds; where you did better, say what the bot missed.
6. The gameplay loop's own gates: \`pnpm game\`, \`pnpm game:soak\`, \`pnpm sim:coverage\`, \`pnpm game:frames\` (every needed tag present). Do not build or test the client, do not merge into the main line, and do not run \`pnpm full\`: the maintainer joins the two loops and runs the integration once.
7. List for the maintainer: every contract change and what the client must now draw (copy ${ROOT}/yard/notes/gameplay-client-asks.md into the report), the art top-up (art-topup-2.md checked against the content: every key that has no picture), and what Acts 2 and 3 inherit.

Return the report, the table, every defect, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, target_table: STR, skill: STR, defects: ARR, played: STR, client_asks: ARR, art_topup: ARR, suite: STR, head: STR }) })

  return { fit: attrition, fights, mid, economy, designs, cards, check }
}

const GFX_ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const GFX_ART = `${MAIN}/art-runs/yard-noir/final/B-frozen-1205c`
const GFX_HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B "pulp"). The owner reads the game by eye (${MAIN}/docs/yard/BRIEF.md 5.4, binding): "there are way too many words ... I want the combat to be visual"; intents are a symbol and a number; statuses under each character; "I don't want a timer"; characters "change their positions relative to what they're doing"; a person a step mentions is in the picture and plainly not interactable; "it should still make sense". And on how the work is done (BRIEF 5.6, binding): "I want a super efficient setup: just a gameplay loop and a graphics loop"; "We'll do the full integration test once at the very end". The owner will not playtest for defects, so what the screen shows must be exactly what the rules will do, and every screen must make sense to the eye.

Where: the git worktree ${GFX_ROOT} (branch \`yard-screen\`, pnpm installed; run from its \`yard/\`). Start by merging the main line (\`git merge hyperdraft-yard-design-64a80661\`; it holds the joined trunk and should fast-forward). Another run is retuning the game in ${ROOT} at the same time and will be merged with this branch later by the maintainer: never touch that worktree or ${MAIN} (both read-only to you). Change no rule, number, card or case text; you change the client, how a case is staged (spots, poses, facing, who waits where), and words the screen shows. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-screen\`.

This run works in the graphics loop only. Read yard/loops/README.md first. \`pnpm gfx\` (about 100 s: the client's unit tests, then every frame in loops/frames.jsonl drawn with motion frozen, checked and photographed into contact sheets) and \`pnpm gfx --tag case:<id>\` or \`--tag screen:<kind>\` for one case or screen in seconds; \`pnpm gfx:input\` (about 50 s) for dragging, aiming, keys, touch and tooltips on loaded states. \`pnpm game:frames\` records the frames from real play when the game changes (about 30 s; it reads no client code). Never click a whole game through a browser and never run \`pnpm full\`. Art: \`export YARD_ART_OUT=${GFX_ART}\`. Port 4831 is yours. A browser your tools open is closed when the tool ends; a helper you start yourself is stopped before you finish (an hourly guard closes leftovers, but do not rely on it).

Rules:
- Fix a defect where it starts, not where it shows, and give each real defect the check in \`pnpm gfx\` or \`pnpm gfx:input\` (or a client unit test) that fails on the old code.
- The screen may not lie and may not guess: every symbol and number is read from the observation or the engine's own calls.
- Subtract first: what a change replaces is deleted with its styles, layout room and tests. Skin A keeps working.
- On a fight screen at most 30 visible words at rest, card text counted beside it; the screens between fights keep the targets yard/notes/screen-r4.notes.md set. No turn number and no timer anywhere a player looks.
- Colours only as tokens in the skin files; do not drift to orange and black.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish with \`pnpm gfx\` and \`pnpm gfx:input\` green, and commit.`

const graphics = async () => {
  const look = await step('look5', `${GFX_HEAD}

Your task: an independent look, from frames, without trusting the builders. You fix nothing. Report: ${GFX_ROOT}/yard/notes/screen-look-5.md (commit it), with the pictures you cite in packages/client/shots/v2/look5/.

What has not been looked at by anyone outside its builder: the screens between fights redrawn by eye (yard/notes/screen-r4.notes.md: the board of leads as picture, name, hook and symbols; Study with the change on the card; the Fence; the reward and the relic choice for one, two or three; Rest; the title and new run; the summaries), the new art on the stage (screen-a4.notes.md: Augie facing left, the standing look pose, the seven Debtor figures, people behind furniture, figures in windows, drains and doors, the voices' faces on their lines), the retuned game's rows of up to nine enemies (drawn and unit-tested only), the elite's choice of two relics, closed days off and hollow pips, and the 25 findings in packages/client/gfx/known.ts that the graphics builder and the check left for the maintainer.

1. Run \`pnpm game:frames\` and \`pnpm gfx\`, and look at every contact sheet and every frame's picture at 1440 by 900 yourself, case by case and screen by screen, against the case's words and the owner's sentences. Use \`pnpm game:frames --seed N --every K\` for any moment the main file does not hold (a whole case played every action, a board on every day), and draw it with \`pnpm gfx --frames <file>\` or the README's way. For each of the 27 cases, one line: does he face what he works on, stand and look where he watches, crouch only where he searches low; who stands behind what; who shows at a way before coming in and are they drawn there; is every speaker's face on their line; are two identical figures ever side by side where the story says they are different people; does a row of seven to nine read. For each screen between fights: could a new player choose from it at a glance; is any fact the old screen stated now unreachable; words against its target.
2. Each of the 25 known.ts findings: real, and whose (the screen's, the staging's, the art's), or not a defect, with your reason.
3. \`pnpm gfx:input\` and, by hand with its driver on loaded states only: turning a lead over, an upgrade, a purchase, a relic choice of two, a closed day off's tooltip, tooltips by long press at 1024 by 768.
4. Anything that reads as unfinished: a drawn stand-in where a painting should be, a debug look, a screen in another hand, an orange-and-black drift (measure the interface's hue share).
Return the defects worst first, each with the frame id, what you expected and what you saw, and its picture, marked as the screen's, the staging's or the art's; and the known.ts verdicts.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, cases: ARR, run_screens: ARR, known: ARR, defects: ARR, shots: ARR }) })

  const fix = await step('fix5', `${GFX_HEAD}

Your task: fix what the fifth look found. Notes file: ${GFX_ROOT}/yard/notes/screen-fix5.notes.md. Its report: ${GFX_ROOT}/yard/notes/screen-look-5.md. Its defects, worst first: ${cut(look.defects, 7000)}. Its verdicts on known.ts: ${cut(look.known, 2500)}.

Fix every defect that is the screen's or the staging's at its cause, worst first, each with its check. One that is the art's goes into ${GFX_ROOT}/yard/notes/screen-art-asks.md with exactly what is wanted; one that needs a rule or a number goes into ${GFX_ROOT}/yard/notes/screen-core-asks.md. Retire each known.ts entry the look judged fixed or not a defect, so the list holds only what is still open, each with its owner. Also the graphics side's own gap from yard/notes/loops-verify.md: the client's unit tests run the simulated players (SearchBot, randomPolicy) in 11 files inside \`pnpm gfx\`; make the ones that only need states read frames, and move those that test a session over many actions (save, undo, guided, account) to \`pnpm full\` or to a client tier \`pnpm gfx\` does not run, each listed with the reason. Then \`pnpm gfx\` and \`pnpm gfx:input\` green, timed once, and commit. Report what is fixed, what is left and why, and every file outside packages/client you changed (for the maintainer's merge with the retuning).`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, asks: ARR, moved_tests: ARR, outside_client: ARR, timings: STR, commit: STR }) })

  return { look, fix }
}

const [gameplay, graphicsResult] = await parallel([() => unit(game), () => unit(graphics)])
return finish({ gameplay, graphics: graphicsResult })
