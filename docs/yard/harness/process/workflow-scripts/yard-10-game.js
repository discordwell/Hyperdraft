export const meta = {
  name: 'yard-encounter-v2-game',
  description: 'YARD: finish the new encounter model as a game: the maintainer follow-up rulings and the lead board, drinking rebuilt to the owner third design, the remaining 22 Act 1 cases written by hand, the simulated players taught waves, passing and beats, then an independent check with the expert first',
  phases: [
    { title: 'Rules', detail: 'merge, the follow-up rulings, leads, then drinking rebuilt', model: 'opus' },
    { title: 'Cases', detail: 'the remaining 22 Act 1 cases by hand, in three batches', model: 'opus' },
    { title: 'Players', detail: 'the simulated players learn the model; the bench; the refit', model: 'opus' },
    { title: 'Check', detail: 'an independent check, the expert first', model: 'opus' },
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
const R = S({ done: ARR, numbers: STR, departures: ARR, client_asks: ARR, art_asks: ARR, open: ARR, tests: STR, commit: STR })

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md). The owner will not playtest it: it has to work, do exactly what its words say, and be fun on the first try. On 2026-12-04 the owner said what was off (${ROOT}/docs/yard/BRIEF.md sections 5.2, 5.3 and 5.4, all binding, quoted there in full). A new encounter model was designed and its rules built into the engine with five cases rewritten as proof. This run finishes the model as a game.

Read first: BRIEF 1.4, 5.2, 5.3 and 5.4; ${D}/rulings.md (the maintainer's rulings, items 1 to 15); ${D}/encounter-v2.md (the model: sections 2, 3, 4 and 6); ${ROOT}/yard/notes/core2-check.md (what was built, checked and left open) and the five proof cases in packages/content-noir/src/act1 as the pattern for a hand-written case; ${ROOT}/yard/notes/act1-rulings.md (the expert as the baseline; ordinary fights as a spread; elites as chosen risk; the build that leaves Act 1), remembering that where it speaks of Heat, Stalling, "Defeat all" or the Reeling knob the model has replaced it.

What the owner's words ask of every decision here: the expert is the baseline ("you should always be playing as the expert"; "if you're getting good enough then figure out why the game is easy"); an ordinary fight has the potential to cost health and "often can cost a lot", decided by the build and the draw, never a fixed tax; a fight lasts a few turns in contact (Slay the Spire's Act 1 hallway fights: median 3 turns, 40% clean, one in ten costing a sixth of a health bar; docs/yard/research/gap-spire-run-data-act-and-fight-loss.md Table 2); no timer; a scene that makes sense; elites are the risk a strong player chooses for the relics a build needs; greed is a judgment ("as greedy as you can get away with"); and mechanics do what their text says.

Where: the git worktree ${ROOT} (branch \`yard-core2\`, a sparse checkout of \`yard\` and \`docs/yard\`; commands from its \`yard/\`). Work only there. Another run is rebuilding the browser client's combat screen in the worktree yard-screen from an earlier commit of this branch: do not redesign packages/client, keep it compiling with its unit tests green, and write what the screen must draw for anything you add or change in ${ROOT}/yard/notes/core2-client-asks.md (append). ${MAIN} is the main line: read-only to you. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-core2\`, each step green before the next.

Rules:
- The text is the mechanic. Each rule's sentence in the bible says exactly what the engine does, a rule's number stays when its sentence changes, the wiki's rules and examples are regenerated (\`pnpm --filter @yard/wiki rules\`, \`pnpm wiki:check\`), the lints pass, and the manual stays under 12,000 words. Check a sentence against a traced run before you write it.
- Subtract before you add; migrate every reader of what you delete in the same step. No switch that keeps an old rule alive.
- Every behaviour gets a test on what a player sees or a call returns; every real defect a regression test. Rolls are keyed by what they decide (the rule-129 probe stays green) and what the player cannot know is absent from the observation (the hidden-information tests).
- A detail the owner specified is marked in the code with a dated comment quoting him.
- Measure with the simulated players' tools (\`pnpm sim:fights\`, \`--skill expert|mid|newcomer|careless\`), the expert first and always, reading damage by source, as distributions and not only means; pair runs by seed with 95% intervals; dev seeds for work, confirm to confirm, never the frozen pool; \`--workers 4\`, never more (the machine is shared; a timeout under load is rerun alone before it is believed). Label every claim measured, inferred or guess. If a simulated player does what no competent player would, that is a defect in the player: fix it there with a behaviour test, or name it for the players' step; do not tune the game around it.
- Anything new that needs a picture (an enemy, a bystander, a place, a card whose picture no longer fits) gets a line in ${ROOT}/yard/notes/art-topup-2.md: its key, what it is, and a painter's sentence or two. Do not generate images.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish your step with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\` and \`pnpm client:build\`, and commit.`

const result = await unit(async () => {
  phase('Rules')
  const r1 = await step('rules', `${HEAD}

Your task: bring the branch up to date, then the maintainer's follow-up rulings and the lead board. Notes file: ${ROOT}/yard/notes/game2-rules.notes.md.

1. Merge. \`git merge yard-bots\` (the simulated players' run finished after this branch was cut from it: its check, its newcomer calibration, its fix to how arrivals are priced, and its open defects D1, D2, D4 in yard/notes/bots-check.md) and \`git merge hyperdraft-yard-design-64a80661\` (the main line: art rows, notes). Resolve conflicts by understanding both sides (the simulated players' code met a rules engine that has since lost Heat, Stalling and Survive and gained waves and beats: where their code reads a deleted thing, delete the reader and note what the players' step must rebuild). Make the suite green and record the expert's Act 1 on 200 dev seeds as the baseline.
2. Rulings 9 to 15 of ${D}/rulings.md, each built at its cause with its test and its sentence: the lethal-left-standing measure in the fight tool (9); symbols no open step takes are held and placed when the next beat opens, with the forecast, the preview and the observation telling the truth about held symbols (10: measure the share of elite and boss turns that lose a spend, before and after; it was 25% and 44%); every fight can end with no clock (11: the spend limit never below 1, one spend always makes progress, no beat that only a kill can pass for a deck that may hold no Attack; the stalemate tests' expected failures come off, and say for each of the five what ended it); a step that names a person fills only while that person is there or has a second way (12: Talk terms, or put Sal down); nothing grows the player without bound inside a fight (13: each per-kill or per-turn relic and card found by a search of the content, its new words, and a lint); at most one wave a turn in the engine (14); the text game's header (15).
3. The lead board (act1-rulings item 18): a lead whose case is already on the board is not drawn (two texts of one case shared the board on 23% of days), and every Act 1 case can be reached: find out why runs almost never start Cable Street, the Roofs, the Ragman's Cart, the Paddy Wagon and the other street cases, and fix the cause. Measure the share of runs that meet each case, before and after.`,
    { phase: 'Rules', model: 'opus', schema: S({ merged: STR, done: ARR, numbers: STR, players_must_rebuild: ARR, departures: ARR, client_asks: ARR, open: ARR, tests: STR, commit: STR }) })

  const drink = await step('drink', `${HEAD}

Your task: rebuild drinking to the owner's third design (BRIEF 5.3, 2026-12-04; read it in full, and 5.1's drinking part, which it replaces). Notes file: ${ROOT}/yard/notes/game2-drink.notes.md. Before you: ${cut(r1.done, 1800)}; left open ${cut(r1.open, 600)}.

Read rules 165 to 174 in the bible, the drinking code in packages/core (engine/bill.ts, the Blurred and Reeling state, the observation's bill block), every card and relic that drinks or names Blurred, Reeling or the bill, yard/notes/drunk-verify.md, and ${D}/ui-v2.md's drinking decisions with the mock ${MAIN}/art-runs/yard-noir/review/ui-v2/final/6-five-drinks-1440x900.png (what the screen will draw).

The design, the owner's numbers: the screen counts drinks consumed (Drunk), which drops by 1 each turn; a drink does nothing on the turn it is taken, the count is read as the next turn starts; up to 2 nothing happens; from 3 each Attack has a chance to miss and from 4 each card a chance that its symbols are dead, rising 20 points in turn (3: 20/0, 4: 20/20, 5: 40/20, 6: 40/40, on to 80/80 at 10); the detective carries a debuff that says both numbers; "You refuse to drink any more once you've hit ten" (a drink card cannot be played at 10). The maintainer's reading, flagged to the owner in BRIEF 5.3: each card is rolled as it comes into the hand, by its own keyed roll, and the card shows the result before the player acts (this Attack will miss this turn; this card's symbols are dead this turn and it cannot be spent); an Attack that will miss can still be spent and a card with dead symbols can still be played. Decide and write down the edges from the rules as they stand, each with a test: what a miss leaves of an Attack that also does something else; cards drawn or made during the turn; a card with no symbols, or wild ones; Both cards; whether the old order (read the count, then drop it) stays; what the forecast and the preview say.

Build it as the game's rule: Blurred and Reeling are removed with every reader. The rule numbers stay and their sentences change; the observation tells the whole truth (the count, both chances now and for next turn, each hand card's marks, the refusal at 10); the text game prints it; the wiki's rules, examples and the manual's drinking section are rewritten. Mark the owner's numbers and words with dated comments. Bump the save schema if the state's shape changes. The client still draws the old bill: remove what reads a deleted field so it compiles and its unit tests pass, and write exactly what the new screen must draw into core2-client-asks.md.

Then the content, by measurement with the expert first:
1. Every relic and card that named Blurred, Reeling or the old bill gets words that do something under the new costs (Iron Liver, Rosa's Tab, Hair of the Dog, Breath Mints, Black Coffee, Mean Drunk and the rest: list each, old words and new). No relic erases the costs for nothing.
2. Drink cards (the owner: "they're cards that don't always give you energy. They often do ... drink cards can be more powerful than otherwise would be because of the drawback"): size each above a plain card of its cost by about what its drinks cost a player already at 2, so drinking is right when a burst or a block matters now (the owner, 5.1: "it actually makes sense sometimes when you need to burst down an enemy or defend yourself") and wrong as a habit. Not every drink gives energy.
3. One Act 1 enemy pours a drink in a case most runs meet, as a decision for the player (the drink helps now), not a tax.
4. The simulated players value the new costs from the observation, with a behaviour test: the expert drinks past 2 when it wins the fight or saves real health, and not otherwise.

Measure on paired dev seeds, then confirm: how often each preset starts a turn at 3 or more drinks, the distribution of the count, what a turn at each count costs (enemy HP not dealt, symbols not spent), the stated chances against 2,000 keyed rolls, each drink card's pick and play rate and what forcing it in and out does to act damage, deaths while drunk. The bar: drinking past 2 happens in a real share of the expert's fights (it was 1 to 3% of turns), pays when it is chosen, and sometimes ends badly.`,
    { phase: 'Rules', model: 'opus', schema: S({ rule: STR, edges: ARR, reworded: ARR, drink_cards: ARR, numbers: STR, client_asks: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Cases')
  const CASE_TASK = `For each case: write it by hand from encounter-v2.md section 6.6 (and audit.md 5.2's notes for its batch at ${D}/audit.md), in the pattern of the five proof cases: its opening line where the scene has a talk before the confrontation; who is in the picture and where (bystanders from the finished figures where they exist: bridget, landlady, lottie, june, tuesday, sorkin; ${MAIN}/art-runs/yard-noir/final/B/manifest.json lists every picture, places included), the detective's spot and pose for each step (the \`force\` pose for forcing something, never a punch at a door); its beats, with the reason its steps are in order or together as a comment (the owner: "For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel"); its waves, with a real last wave in place of the placeholder (around the fifth turn in an ordinary case, harder than what came before; the model's tiers), and what passing it by fighting means there; a step that names a person only while that person is there; "how" on every enemy action; and its own mechanism kept, so no two cases play alike (the owner: "Every encounter can have its own mechanism"). Clear the case from lint 20's STILL_NEEDED and every other lint's waiting list. The scene has to make sense to someone who reads only the screen: say in one sentence what is happening in the room at each beat.

Then play each case you wrote in the text game, once cracking it as an expert and once fighting through, and read the log as a player: does what happens match what the screen said, does the scene make sense, is there a decision on most turns, is it over in a turn or two before anything has happened? Quote the log for anything off, and fix it. Then each case's numbers with the expert first (then mid and careless): turns as a distribution (the aim is a median of 3 and almost no one-turn closes), HP lost as a distribution (clean share, median, mean, P90, deaths), damage by source, cracked against passed, lethal left standing. Shape each case so it can hurt (enemies that act early, a hit that grows or is telegraphed, two enemies whose turns line up, the last wave) without becoming a tax; the full sizing comes in a later run, so get the shape right and the numbers plausible, and report what is off.`
  const b2 = await step('cases:b2', `${HEAD}

Your task: batch B2, ten cases by hand: Night Court, Fulton Street at Dawn, the Jungle under the Viaduct (the act's midpoint: its bulls as the last wave; by act1-rulings item 8 it is the act's set piece and today it is free), Closing Time at the Anchor, the Ashworth Study, Chalk on the Water Tower, the Gray Homburg, A Clean Pair of Hands, Ninth Street Shakedown, Sorkin Writes Everything Down. Notes file: ${ROOT}/yard/notes/game2-b2.notes.md. Before you: rules ${cut(r1.done, 1200)}; drinking ${cut(drink.rule, 600)}.

${CASE_TASK}`,
    { phase: 'Cases', model: 'opus', schema: R })
  const b3 = await step('cases:b3', `${HEAD}

Your task: batch B3 and B4, twelve cases by hand: the elites and boss variants Twelve Dollars and a Watch (the Peacoat at 42 HP, act1-rulings item 2), the School on Cable Street (Talk Stanley out: ruling 12), Sorkin's Vault, the Roofs; and the eight street cases in street.ts (A Truck off Pier Nine, Two Drunks Swinging, the Paddy Wagon, the Ragman's Cart, Shell Game, Rats in the Coal Cellar, Coffee in the Jungle, Dips on the Trolley). Notes file: ${ROOT}/yard/notes/game2-b3.notes.md. Before you: ${cut(b2.done, 1500)}; what the first batch found off: ${cut(b2.open, 800)}.

${CASE_TASK}

For the elites and bosses also: the Defeat stands in a beat with symbol steps (the owner: "defeat the elite and also resolve the symbols"), their people come back while the case is open, each grows (lint 17), and each asks the player a question a careful player answers better (what to kill first, when to spend, when to block): say it in one sentence per fight. The street cases are met late in the act and should be the harder pool (Spire's first three hallway fights come from an easy pool, the rest from a harder one): say which cases are the early pool and which the late.

When both batches are done: every Act 1 case is hand-written, no lint has a waiting list, the wiki's case and enemy pages are regenerated, every recorded example and hand-run transcript that played an old case is re-recorded, and the fire census (\`pnpm sim:coverage --workers 4\`) shows every case met and every enemy action fired.`,
    { phase: 'Cases', model: 'opus', schema: R })

  phase('Players')
  const sim = await step('players', `${HEAD}

Your task: teach the simulated players the new game, and give the retuning its instruments. Notes file: ${ROOT}/yard/notes/game2-players.notes.md. Before you: rules ${cut(r1.done, 1000)}; what the merge said the players must rebuild: ${cut(r1.players_must_rebuild, 1200)}; drinking ${cut(drink.rule, 500)}; cases ${cut(b3.done, 1000)}; open from the cases ${cut([b2.open, b3.open], 1200)}.

Read yard/notes/bots-check.md (the players as they were, their presets, their open defects D1, D2, D4, D5 and test gaps) and core2-check.md's list of what they play badly under the model. The expert preset is the baseline for everything that follows, so it has to be the strongest player we can build; where it does what no competent player would, the cause is found and fixed with a behaviour test. In order of how much each bends the numbers:
1. It fills a step whose on-fill calls a wave when that is right (Big Sal took it 11 turns against a hand player's 5), counts passing by fighting as a way to win and chooses between cracking and fighting through, sees waves and the coin as public odds before the tell, prices a case by all its waves, does not throw spends away, does not take optional steps first, and values held symbols, the drinking costs and the new card marks from the observation.
2. D1 (it scores cards that scry, topdeck or pocket below skipping), D2 (it scores a lead higher the more enemy HP its case has), D4 (its refit trades a Study for a Fence day that costs it health), each fixed at the cause, and the test gaps closed (the Exposed refit, the fitted table, the newcomer's rush and dial each get a behaviour test).
3. Elites as chosen risk: no fixed health rule; an elite lead is taken for what its relic is worth to the build against the risk at the health it has.
4. The stand-in bench (act1-rulings, "The build that leaves Act 1"): a committed command that scores a build leaving Act 1 on a fixed set of eight to twelve harder fights made from existing cases by overrides (more enemy HP, more symbols, harder waves; between them asking for damage, Block, every symbol and staying power), marked as a stand-in wherever it prints, with tests. Show it separates builds (the expert's against the careless preset's, a starter deck, a build with and without its relics). The refit's labels look past the act through it, so a draft, an upgrade and an elite's relic are scored on the act and on the bench; say how the weight between them is set.
5. Refit the run policy on the new game with \`pnpm sim:fit\`, then say whether the expert is still the strongest: compare it with the other presets and with your own play by hand of two whole Act 1 runs in the text game with the manual and wiki read (where you beat it on the same seed, say what it missed and fix that). The newcomer preset was fitted to model players on the old rules and is stale: keep its policy as a weaker player, say plainly it is uncalibrated, and do not tune anything to it.

Then the picture of Act 1 as it stands, the expert first, on 500 dev and 200 confirm seeds: survival and where deaths fall; ordinary cases as a spread against the rulings' lines (clean share, median, mean, P90, deaths, length, one-turn closes, the growth thirds, the draw spread with deck and case held fixed) beside Spire's row; elites (turns, HP, deaths, taken per run, the safe route against the risky one with the bench score of each); the boss; how often it Rests and why; drinking; cracked against passed by deck; the build it leaves with; and for each line where the expert has it easy, why (which cards, which habit, which rule). No tuning here: this is the reading the retuning starts from.`,
    { phase: 'Players', model: 'opus', schema: S({ done: ARR, expert: STR, bench: STR, picture: STR, easy_because: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

Your task: check this run without trusting it. You may fix a defect you find, with a test; a design question goes in the report. Report: ${ROOT}/yard/notes/game2-check.md (commit it).

What they say. Rules: ${cut(r1.done, 1200)}. Drinking: ${cut(drink.rule, 700)}; edges ${cut(drink.edges, 700)}; ${cut(drink.numbers, 500)}. Cases: ${cut(b2.done, 800)}; ${cut(b3.done, 900)}. Players: ${cut(sim.done, 1200)}; the expert ${cut(sim.expert, 500)}; the picture ${cut(sim.picture, 1200)}. Still open by their account: ${cut([r1.open, drink.open, b2.open, b3.open, sim.open], 2500)}.

1. The owner's sentences in BRIEF 5.3 (drinking: every number at 3, 4, 5 and 10 drinks, the turn's delay, the refusal at ten, drink cards above the curve) and 5.4 (no timer, more or harder enemies around the fifth turn, passing by fighting, the person a step mentions in the picture, the talk before the confrontation, steps in order or together) across all 27 cases, not only the five proofs: for each sentence the rule, the test, and a traced run; then each case in a table: its mechanism in a few words, in order or together and why, who is in the picture, its last wave, whether it can be passed by fighting, and anything in it that makes no sense as a scene.
2. Text against mechanics: every rule changed in this run and every changed card, relic and enemy, its words on the wiki against a traced run; forty deliberate breaks of the new code, each of which a test must catch (report the survivors and add the tests).
3. Play it as an expert: read the manual and the wiki, then play two whole Act 1 runs in the text game by your own strongest choices, building for a three-act run and taking the elites a strong player would, drinking when it is right. Where was it easy and why; where was there a real decision; what was tedious; what was fun; what did other than its words? Quote the log. Compare with the expert preset on the same seeds.
4. Degenerate play: lingering for gain, farming a returning wave, a deck that cannot finish a case (every stalemate seed, and a search for new ones over 3,000 random encounters), drinking with no cost, a build with no weakness.
5. Rolls and secrets: the rule-129 probe over 300 seeds and the hidden-information twins at every preset: 0 moved, 0 differences.
6. The whole suite, the wiki check, the client build, the fire census. Then your own measurement of the expert's Act 1 on 300 confirm seeds as distributions, against what the players' step reported.
7. For the maintainer: the design questions, fewest first, each with a recommendation; what the screen's builders must know (check core2-client-asks.md against what was built); the art list (art-topup-2.md, checked against the content: every key with no picture); and what the retuning should do first.

Return the report, every defect, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, cases_table: ARR, defects: ARR, played: STR, expert_numbers: STR, design_questions: ARR, client_asks: ARR, art_asks: ARR, suite: STR, head: STR }) })

  return { r1, drink, b2, b3, sim, check }
})
return finish({ result })
