export const meta = {
  name: 'yard-act1-retune',
  description: 'YARD: retune Act 1 from the maintainer rulings: rules, ordinary cases that cost health, elites and boss, heals and off-duty days, a card rework from three independent designs, with a refit and paired measurement after each step, a mid check and a final independent check on the confirm pool',
  phases: [
    { title: 'Rules', detail: 'leads, spends in Defeat fights, the bench, then drinking rebuilt', model: 'opus' },
    { title: 'Fights', detail: 'ordinary cases, the midpoint, elites and the boss', model: 'opus' },
    { title: 'Mid check', detail: 'an independent re-measure before the economy', model: 'opus' },
    { title: 'Economy', detail: 'heals, Study, Rest and the Fence', model: 'opus' },
    { title: 'Cards', detail: 'three designs, one build', model: 'opus' },
    { title: 'Check', detail: 'the target on the confirm pool, the census, the merge', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-tune'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md; the owner's design is ${ROOT}/docs/yard/BRIEF.md sections 1.4 and 5, and what is marked (owner) there is binding). The owner will not playtest: the game has to work and be fun on the first try, and the only players before the owner are simulated ones and model players. Act 1 was diagnosed and the maintainer has ruled. This run makes Act 1 match the rulings, so Acts 2 and 3 can be built on it.

Read first, in ${ROOT}/yard/notes: act1-rulings.md (the brief: the target, the ruling on each item, the attrition work, the order), act1-diagnosis.md (the merged list the rulings answer, with every probe's override), bots-check.md (the simulated players as they are now: the presets newcomer, mid, expert and careless, the fight-by-fight tool, the refit command, the baseline). The two source diagnoses (act1-diagnosis-sim.md, act1-diagnosis-content.md) are there when you need the reasoning behind an item.

The baseline is the expert (the owner, 2026-12-04, BRIEF 5.2, quoted in the rulings: "you should always be playing as the expert. You should always be baselining it against the most skilled version of yourself"; "if you're getting good enough then figure out why the game is easy"). Every target is stated for the expert preset first and the weaker presets are read after as a check that skill pays; they are never the dial. Today the expert wins Act 1 99.5% of the time, loses half a point of health in an ordinary case and never needs to Rest: that is the finding to explain and change.

The targets, from the rulings (the owner's sentences bind; the numbers are the maintainer's, anchored on Slay the Spire's measured fights in docs/yard/research/gap-spire-run-data-act-and-fight-loss.md Table 2, and move by measurement):
- An ordinary case is tuned to a spread and never to a fixed cost (the owner: "Ordinary cases do not need to cost health. They should always have the potential. If your build is strong for where in the game you are, then you can get by but if you get a good draw you can get by, but with randomness. Ordinary hallway fights should cost health and often can cost a lot of health."). For the expert: 30 to 40% of ordinary fights clean (0 or 1 HP), a median near 2 HP and a mean of about 4, one in ten costing 11 HP or more, a rare death; the top third of decks by growth for the day pays about half of what the bottom third pays; the spread across shuffles with deck and case held fixed is wide.
- Length (the owner: "it's way too easy to just blitz through resolving fights ... Look up the general average number of rounds and see if we're way the fuck off"): an ordinary case lasts a median of 3 turns and a mean of 3.3 to 3.7, as Spire's Act 1 hallway fights do, not 2; no case closes in one turn more than about 5% of the time.
- Elites are the risk a strong player chooses (the owner: "elites drop better gear (they drop artifacts, the things that you will need to empower your build), then you want to be playing a more risky Act 1 intentionally"): 5 to 6 turns, 10 to 18 HP for the expert, a real chance to die when taken hurt; the risky route (every elite) loses a few points of Act 1 survival against the safe one and leaves with a clearly better build, and is the right call for a strong player over the run.
- The boss: 8 to 10 turns, 15 to 22 HP for the expert, the largest share of the act's deaths. The expert survives Act 1 about 90 to 95% at the risk it chooses.
- Rest is the valve and is meant to help: the expert should need it on about one free day in five.
- Each weaker preset pays clearly more than the one above it.
- An act is not tuned alone (the owner: "it is entirely possible to make a build that is great for Act One and then fucks you over later ... Are you making a proper build or are you just scraping by"): every report gives the build each preset leaves Act 1 with and its score on the stand-in bench, and final sizes wait for Acts 2 and 3.
The owner's standing complaint about an earlier game is that cards were "too samey and not game-changing enough" and that mechanics did not do what their text said.

Where: the git worktree ${ROOT} (branch \`yard-tune\`, a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run commands from its \`yard/\`). Work only there. ${MAIN} is the main line, where another agent works on the browser client: never write or run anything in it. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-tune\`.

Rules:
- Try a change as an override first (\`--content path=JSON\`, \`--tuning path=value\`) on paired dev seeds, and write it into the content only when the probe supports it. A cheap probe that disproves an idea is a result: record it.
- After content changes that move what a deck or a day is worth, refit the run policy with the refit command before reading run-level numbers, and say that you did. Fight-level numbers come from the fight-by-fight tool. Every comparison pairs runs by seed, gives a 95% interval, names the preset (the expert first, always), and is labelled measured, inferred or guess. When a number says the expert has it easy, say why (which cards, which habit, which rule) before changing anything. Dev seeds for work, the confirm pool to confirm, never the frozen pool. \`--workers 4\`, never more: the machine is shared and often loaded, and a timeout under load is rerun alone before it is believed.
- If a simulated player does something no competent player would (stalls, ignores a new card, refuses a fight for a fixed reason), that is a bot defect: fix it in the sim with a behaviour test, do not tune the game around it.
- The text is the mechanic. A card, enemy, relic or rule does exactly what its words say; the wiki's rules and examples are regenerated (\`pnpm --filter @yard/wiki rules\`, \`pnpm wiki:check\`), the lints pass (including the incoming lint's on-fill reading), and the manual stays under 12,000 words. A rule's number stays when its sentence changes. Every real defect gets a regression test. A detail the owner specified keeps its dated comment.
- A new or changed card is done only when the simulated players take it and play it in whole runs (\`pnpm sim:coverage --workers 4\`), not when its effect is correct.
- Anything new or changed that needs a picture (a card, an enemy, a case's place, a relic) gets a line in ${ROOT}/yard/notes/art-topup.md: its key, what it is, and one or two sentences a painter could work from. Do not generate images.
- Client tests that pin a seed's hand or a card's words may break: repair them by finding the seed or fixture again with the test's own finder where one exists; do not weaken an assertion.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish your step with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, and commit.`

const NUM = S({ changed: ARR, numbers: STR, probes_that_failed: ARR, open: ARR, tests: STR, commit: STR })

const result = await unit(async () => {
  phase('Rules')
  const rules = await step('rules', `${HEAD}

Your task: step 1 of the rulings' order, the rule changes. Notes file: ${ROOT}/yard/notes/tune-rules.notes.md.

1. Item 18: rule 149 also skips a lead whose case is already on the board, and every Act 1 case is reachable (no run starts the Ragman's Cart or the Paddy Wagon today: find out why and fix the cause). Measure board days with two leads to one case, the cold rate, and the share of runs that start each case, before and after.
2. Item 11: spends must stay alive in elite and boss fights. Build both candidates behind a tuning switch so they can be measured on the same seeds: (A) the owner's sentence taken literally, "defeat the elite and also resolve the symbols": an elite's or boss's Defeat goal stands beside its symbol steps and the case closes when both are done, in either order; (B) the smaller rule: symbols spent while a Defeat step is current are held and go to the next step when it opens. For each, write the rule's sentence, make the observation, the forecast and the screen's step row tell the truth (the client reads the observation: say what the client must now draw, in art-topup.md's sibling file tune-client-asks.md, and do not edit the client), and measure at the expert, mid and newcomer presets on Big Sal, Twelve Dollars and the boss: the share of turns with no progress, the share of turns that spend, median turns, HP lost, deaths. Check what each does to the boss's steps after the kill. Recommend one: it must read in one sentence, leave the fewest dead turns, and keep the play-or-spend choice alive in most turns. Leave the switch in place with your recommendation as the default; the stories of the cases (which step reads first) may need their on-fill effects re-ordered: list every case you touched.
3. The stand-in bench (the rulings' section "The build that leaves Act 1"): a committed command that scores a build leaving Act 1 on a fixed set of harder fights made from existing cases by overrides (more enemy HP, longer symbol steps, later Heat; eight to twelve fights that between them ask for damage, Block, every symbol and staying power), marked as a stand-in wherever it prints, with tests. It takes a run's leaving state (deck, upgrades, relics, HP) and returns fights won and HP lost with the expert's fight play. Show it separates builds: the expert's leaving builds against the careless preset's, a starter deck, and the same build with and without its relics. Then make the refit command able to use it in its labels, so a draft, an upgrade and an elite's relic are scored on the act and on the bench, and say how the weight between the two is set. Remove any fixed health rule for taking an elite from the run policy: an elite is taken for what its relic is worth over the run against the risk at the health the player has.`,
    { phase: 'Rules', model: 'opus', schema: S({ changed: ARR, item11: STR, numbers: STR, client_asks: ARR, open: ARR, tests: STR, commit: STR }) })

  const drink = await step('drink', `${HEAD}

Your task: rebuild drinking to the owner's third design (BRIEF 5.3, 2026-12-04; the rulings' item 19). Notes file: ${ROOT}/yard/notes/tune-drink.notes.md. The rules step before you reports: ${cut(rules.changed, 2000)}.

Read BRIEF 5.1's drinking part (the second design, now replaced), BRIEF 5.3 in full, rules 165 to 174 in the bible, the drinking code in packages/core (engine/bill.ts, the Blurred and Reeling state, the observation's bill block), every card and relic that drinks or names Blurred, Reeling or the bill, and yard/notes/drunk-verify.md.

The design, the owner's numbers: the screen counts drinks consumed (Drunk), which drops by 1 each turn; a drink does nothing on the turn it is taken, the count is read as the next turn starts; up to 2 nothing happens; from 3 each Attack has a chance to miss and from 4 each card a chance that its symbols are dead, rising 20 points in turn (3: 20/0, 4: 20/20, 5: 40/20, 6: 40/40, on to 80/80 at 10); the detective carries a debuff that says both numbers; at 10 he refuses another drink (a drink card cannot be played). The maintainer's reading, in BRIEF 5.3: each card is rolled as it comes into the hand, by its own keyed roll (rule 129, by the card's origin), and the card shows the result before the player acts (this Attack will miss this turn; this card's symbols are dead this turn and it cannot be spent); an Attack that will miss can still be spent and a card with dead symbols can still be played, so the two costs fall on the two halves of a dual-use card. Decide and write down the edges from the rules as they stand, each with a test: what a miss leaves of an Attack that also does something else; cards drawn or made during the turn; a card with no symbols, or wild ones; Both cards; whether the old order (read the count, then drop it) stays; what the forecast and the preview say.

Build it as the game's rule, not as a switch beside the old one: Blurred, Reeling and the Reeling knob the bots run added are removed, with every reader of them (migrate callers, then delete). The rule numbers stay and their sentences change; the observation tells the whole truth (the count, both chances now and next turn, each hand card's marks, the refusal at 10); the text game prints it; the wiki's rules, examples and the manual's drinking section are rewritten (the manual stays under 12,000 words). Mark the owner's numbers and words with dated comments where they are coded. Bump the save schema if the state's shape changes. List in tune-client-asks.md exactly what the browser client must now draw in place of its Blurred and Reeling marks (do not edit the client).

Then the content, by measurement with the expert first:
1. Every relic and card that named Blurred, Reeling or the old bill gets words that do something under the new costs (Iron Liver, Rosa's Tab, Hair of the Dog, Breath Mints, Black Coffee, Mean Drunk and the rest: list each, old words and new). No relic erases the costs for nothing.
2. Drink cards (the owner: "they're cards that don't always give you energy. They often do ... drink cards can be more powerful than otherwise would be because of the drawback"): size each drink card above a plain card of its cost by about what its drinks cost a player who is already at 2, so that drinking is right when a burst or a block matters now (the owner, BRIEF 5.1: "it actually makes sense sometimes when you need to burst down an enemy or defend yourself") and wrong as a habit. Not every drink gives energy.
3. Item 19(d): one Act 1 enemy pours a drink (rule 143) in a case most runs meet, as a decision for the player (the drink helps now), not a tax.
4. The simulated players value the new costs from the observation (a miss chance on Attacks in hand next turn, dead symbols, the refusal), with a behaviour test: the expert drinks past 2 when it wins the fight or saves real health, and not otherwise.

Measure on paired dev seeds, then confirm: how often each preset is at 3 or more drinks at a turn's start, the distribution of the count, what a turn at each count costs (enemy HP not dealt, symbols not spent), drink cards' pick and play rates and what forcing each in and out does to act damage, deaths while drunk, and whether any drink card or drinking relic is an always-pick or never-pick. The bar: drinking past 2 happens in a real share of fights for the expert (not 1 to 3% of turns, as before), pays when it is chosen, and sometimes ends badly.`,
    { phase: 'Rules', model: 'opus', schema: S({ rule: STR, edges: ARR, reworded: ARR, drink_cards: ARR, numbers: STR, client_asks: ARR, open: ARR, tests: STR, commit: STR }) })

  phase('Fights')
  const attrition = await step('attrition', `${HEAD}

Your task: step 2, the attrition work: ordinary cases that cost health, the midpoint, the Water Tower, and new cases. Notes file: ${ROOT}/yard/notes/tune-attrition.notes.md. The rules step reports: ${cut(rules.changed, 2500)}; on item 11: ${cut(rules.item11, 1200)}. The drinking step: ${cut(drink.rule, 800)}; ${cut(drink.numbers, 800)}.

Read the rulings' section "The attrition work" and items 5 to 8 again, and BRIEF 5.2. The owner's design: "Enemies keep coming until the mystery is resolved", "every encounter can have its own mechanism", and of ordinary fights: they "do not need to cost health. They should always have the potential"; a build strong for where the run is gets by, a good draw gets by, "but with randomness"; they "should cost health and often can cost a lot of health". Today's ordinary cases cost the expert half a point of health in a median of 2 turns, nobody ever pays much, and four are non-events that often close in one turn (the rulings' table sets this against Spire: 3 turns, 40% clean, one fight in ten costing a sixth of a bar). Start by saying why the expert has them easy and fast, case by case, from traced fights (the diagnosis names causes: the starter deck clears the opening enemies on turn 1, enemies that open with no attack, a last step that closes on two spends with the board empty). You are tuning a spread, not a median: do not build a tax that takes the same few HP from everyone.

First extend the fight-by-fight tool so it can show the spread the rulings ask for, with tests: per case the whole distribution of HP lost (share clean, mean, median, P75, P90, max, deaths); HP lost by thirds of deck growth for the day (rewards taken, upgrades, relics; say how you score growth); and the draw spread (the same deck and case replayed over many shuffles: the spread of HP lost with everything else fixed). The expert preset has no fallible dial, so its draw spread is the game's own: that is the one to tune. Add the distribution of turns per case (median, mean, share closed in one and in two turns).

For every ordinary Act 1 case (the cold opens, the pool cases, the street cases): get its distribution at the expert first, then the mid, newcomer and careless presets, then give it the spread the rulings describe with the levers in their order, one case at a time, keeping each case's own mechanism and story and making no two cases feel the same (a clock, reinforcements, a rival who advances, a guard who must fall: use what the case already is). The swing has to come from things a player can see and answer (a big hit telegraphed a turn ahead, a hit that grows, two enemies whose turns line up, a reinforcement that arrives if a step is left) so that a good hand or a grown deck gets through clean and a bad hand or a thin deck pays, sometimes a lot. Ordinary cases get harder through the act (an early pool and a later pool, or cases that scale with the day; choose by what the lead board and the story allow, and say which). Each weaker preset should pay clearly more than the one above it (the mid preset at least half again the expert's mean): careless play must cost, careful play must be rewarded. Lips decks lose on kills, so do not turn every talk-out route into a fight.

Rebuild the midpoint, the Jungle under the Viaduct, as the act's set piece per item 8, and the Water Tower per item 5. Write three to five new pool cases where the lead board repeats itself most (each with its leads, its place and enemies from the existing cast unless a new enemy earns its place), each to the same band.

Then the whole act at the expert and each other preset on 300 dev seeds paired with your starting commit: the per-case distributions, the growth thirds and the draw spread, the turns per case, act damage, survival, where deaths fall, HP as the first elite and the boss start, how often the expert now Rests, how often each case is met, and the leaving builds' bench scores. Report every case's before and after against each line of the rulings' spread, and which lever did it.`,
    { phase: 'Fights', model: 'opus', schema: NUM })

  const fights = await step('fights', `${HEAD}

Your task: step 3, the elites and the boss, resized for a player who now often arrives hurt. Notes file: ${ROOT}/yard/notes/tune-fights.notes.md. The attrition step reports: ${cut(attrition.numbers, 2500)}; open: ${cut(attrition.open, 800)}.

Apply items 1, 2 and 3 in the forms the rulings name (the content boss at 140 HP; the Peacoat at 42 HP; Big Sal at 36 HP with "Past the door" at 2 symbols and Shakedown 8), on top of the rules step's choice for item 11. Then resize by measurement until, on the confirm pool, each elite sits in the expert's band (5 to 6 turns, 10 to 18 HP, a chance to die that is small at full health and real when it is taken hurt), and the boss sits in the expert's band (8 to 10 turns, 15 to 22 HP) and holds the largest share of the act's deaths; the weaker presets pay clearly more at each. Then the elite decision itself: measure the expert forced down the safe route (no elite), one elite, and every elite offered, and at each the Act 1 survival and the leaving build's bench score. The risky route should cost a few points of Act 1 survival and leave with a clearly better build; with the refit policy the expert should choose elites most of the time, sometimes resting first and sometimes letting one go cold when badly hurt. If the safe route is as good, say whether the relics are too weak, the elites too costly, or the leads too few, and fix the cause (the count of elite leads an act offers is a lever). Sorkin's Vault and the Ledger Cage's other boss cases get the same treatment as the Ragman's main case. Every fight passes both readings of the incoming lint. A fight is not only numbers: each elite and the boss should ask the player a question a careful player answers better (what to kill first, when to spend, when to block); say in one sentence what each asks, and show it in the gap between the expert and the mid, newcomer and careless presets.

Then the whole act on 200 confirm seeds, the expert first and every other preset after: survival, where deaths fall, elites taken per run, the per-fight table, act damage, HP after the boss fight, Rests per run, and the leaving builds' bench scores.`,
    { phase: 'Fights', model: 'opus', schema: NUM })

  phase('Mid check')
  const mid = await step('midcheck', `${HEAD}

Your task: an independent check of the first three steps before the economy is built on them. You change no game content; you may fix a bot defect or a test. Report: ${ROOT}/yard/notes/tune-midcheck.md (commit it).

What they say. Rules: ${cut(rules.changed, 1500)}; item 11: ${cut(rules.item11, 800)}. Drinking: ${cut(drink.rule, 800)}; edges ${cut(drink.edges, 800)}; ${cut(drink.numbers, 800)}. Attrition: ${cut(attrition.changed, 2000)}; ${cut(attrition.numbers, 1200)}. Fights: ${cut(fights.changed, 1500)}; ${cut(fights.numbers, 1500)}.

1. Re-measure the headline claims yourself on confirm seeds they did not use where possible (a later slice of the confirm pool), the expert first: for ordinary cases each line of the rulings' spread (clean share, median, mean, P90, deaths, the growth thirds, the draw spread; and that the swing is the game's, not a stall) and their length (median 3 turns, mean 3.3 to 3.7, one-turn closes); elite and boss bands; the safe route against the risky one; survival and where deaths fall. Report every claim that does not reproduce.
2. Look for the simulated players being the cause of a number: damage by source in every case (Stalling, Heat and the bill should be traces unless the case is built on them), turns with no progress, cases a preset never takes, cards never played. The diagnosis's worst error was a bot stall read as an enemy's damage.
3. Play as an expert. Read the manual and the wiki first (yard/packages/wiki; \`pnpm wiki:build\`), plan, and play to win with your strongest lines, building for a three-act run and taking the elites a strong player would. Use the text game (\`pnpm play\`, \`pnpm play:session\`; read yard/README.md) to play, by your own choices, the rebuilt midpoint, two rebuilt ordinary cases, one new case, each elite and the boss, once each. For each: was there a real decision on most turns, where was it easy and why, did anything read wrongly or do something other than its words, was it tedious? Quote the log. Compare your lines with the expert preset's on the same seed: where you did better, say what the bot missed (that is a bot defect to fix).
4. Text against mechanics: drinking first (get to 3, 4, 5 and 10 drinks in the text game and check every number and mark on the screen against what then happens, over enough turns to see the chances; the stated chances against 2,000 keyed rolls), then for every changed or new case, enemy and rule, check the words on the wiki's page against what the engine does in a traced run.
5. Lints, the wiki check, the hidden-information tests, the suite.

Return what holds, what does not, and the defects, worst first.`,
    { phase: 'Mid check', model: 'opus', schema: S({ holds: ARR, does_not_hold: ARR, defects: ARR, played: ARR, suite: STR, commit: STR }) })

  phase('Economy')
  const economy = await step('economy', `${HEAD}

Your task: first fix what the mid check found in the game, then step 4, the economy. Notes file: ${ROOT}/yard/notes/tune-economy.notes.md.

The mid check: does not hold ${cut(mid.does_not_hold, 2500)}; defects ${cut(mid.defects, 3500)}; from playing ${cut(mid.played, 2000)}.

Fix each of those in the game that is a defect, with a test, and re-measure what it moves. Then:
1. Item 4: size the heal after a case so that health lost in a bad fight is still mostly missing at the next one and Rest has a job (the rulings expect 2 or 3 against a mean cost near 5); then the heal after the boss, so that some of the skill gap in health carries into Act 2 (today 3 HP of 15 survives): propose a value from what the gaps between presets after the boss fight are now, and say what Acts 2 and 3 inherit at each preset (HP, deck size, upgrades, relics, gold, sources of growth, spread of symbols, bench score).
2. Item 9 and the valve: these sizes are provisional (the rulings: final sizes wait for Acts 2 and 3), so change causes, not Study itself. With the refit run policy and labels that look past the act (the bench), measure for the expert first how often each of Study, Rest and the Fence is the best action, on which days and at what health, and what "always Study", "never Rest" and "always the Fence" cost against the fitted policy in Act 1 survival and in bench score. The bar: the expert chooses Rest on about one free day in five or more because lookahead says so (often to take an elite it would otherwise skip), the Fence when gold buys something worth a day, and Study otherwise; a player who never Rests pays for it. If the expert still never needs Rest, the act is still easy: say why. Fix what Rest heals and what the Fence sells and at what price against the gold a run has by each day. Keep each of the three a thing a player can explain in a sentence.
3. Then the whole act on 200 confirm seeds against the targets, the expert first and every other preset after, with the leaving builds and their bench scores, and say which numbers are still off and what you would change next.`,
    { phase: 'Economy', model: 'opus', schema: S({ fixed_from_midcheck: ARR, changed: ARR, numbers: STR, inherits: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Cards')
  const ANGLES = [
    ['turn', 'cards that change the shape of a turn: what order you play in, when you spend instead of play, what the window and the spend clip are for'],
    ['build', 'cards a deck is built around: a payoff that asks for a way of playing across a whole run and rewards committing to it, for each of the five decks'],
    ['risk', 'cards that trade safety for power: drinks consumed and what they cost next turn (Attacks that miss, dead symbols), health as a resource, Heat and the clock, gambling on what the next draw or the next lead is'],
  ]
  const designs = (await parallel(ANGLES.map(([key, angle]) => () => step(`cards:design:${key}`, `${HEAD}

Your task: a design, not a build. You write one file and change nothing else: ${ROOT}/yard/notes/tune-cards-design-${key}.md. Two other designers are working from other angles at the same time; do not read their files.

The owner's complaint about an earlier game was that its cards were "too samey and not game-changing enough". The rulings (items 12, 15, 16, 17) ask for: every payoff card to have a floor on both faces; the same-template pairs merged (Elementary and Theory, Cold Feet and Beat Him to It, Off the Books and Second Opinion; Stakeout and Crowd Control off the "Block plus per X" template); the cards that are weak everywhere reworked (the diagnosis lists cards dead in Act 1 in act1-diagnosis.md item 16 and act1-diagnosis-sim.md section 6; a card weak in Act 1 and strong later stays in Act 1's rewards, because taking it is the proper build, but its text must let a player see what it is for, and it must really pay later: score it on the stand-in bench); Black Coffee given a new job (the drinking step may already have given it one: read tune-drink.notes.md); and the Grifter (lips) given damage through its own idea, statuses that pay in damage, not a copied Attack. The economy step reports the act as it now stands: ${cut(economy.numbers, 1500)}.

Read every card in the content (packages/content-noir/src/cards) and the mechanics vocabulary the engine already has (packages/mechanics; DESIGN.md), then sort the reward pool by template: which cards are the same card with a different number or symbol. On greed, the owner (BRIEF 5.3): "You kind of want to be as greedy as you can get away with but often taking a card that will be useful later, if it's not useful now (if you're waiting for a piece on a combo), that's often bad because sometimes that combo just never shows up and it's a dead card." So a card that pays later is a risk the player may take, never a free upgrade: give a combo piece a floor so it is poor, not blank, alone, and do not make any single later-paying card the obviously right pick. On drinks, the owner: drink cards "can be more powerful than otherwise would be because of the drawback"; the drinking step has rebuilt the rule and resized the drink cards (tune-drink.notes.md), so build on that and do not redo it. Your angle: ${angle}. Propose, for the slots the merges and dead cards free and for any card you would replace outright, cards from your angle. For each: name (in the game's voice: Harrow, 1931, a detective's kit), type, cost, symbols, both faces' exact text in the engine's existing vocabulary (say plainly if it needs a new mechanic and whether that is worth a rule), which deck wants it and why another deck might too, the decision it creates on the turn it is drawn, what it does to a fight when it works, whether it pays now or later in the run (the game should offer both and let a player see which), and its floor. Probe the three you think strongest as overrides if the vocabulary allows, on paired seeds at the expert preset first and one weaker preset, and report act damage, the bench score of the builds that took them, and whether the bots play them. Also give the floor rewrite for each existing payoff card (both faces) and your Grifter proposal. Fewer, sharper cards beat many.`,
    { phase: 'Cards', model: 'opus', schema: S({ file: STR, cards: ARR, strongest: ARR, probes: STR, needs_new_mechanic: ARR }) })))).filter(Boolean)
  if (designs.length < 2) stop('cards:design', `only ${designs.length} of 3 designs came back`)

  const cards = await step('cards:build', `${HEAD}

Your task: step 5, the card and relic rework, built from three independent designs. Notes file: ${ROOT}/yard/notes/tune-cards.notes.md.

The designs: ${designs.map((d) => d.file).join(', ')}. Their own strongest picks: ${cut(designs.map((d) => d.strongest), 3000)}. New mechanics they ask for: ${cut(designs.map((d) => d.needs_new_mechanic), 1500)}.

Judge first, in your notes: lay the three designs side by side, and choose the set that best answers "not samey, game-changing" while every card stays something its text fully describes and the engine's vocabulary can say. Prefer a card that creates a decision over one that is merely strong; take the best of each design; a new mechanic earns a rule only if several cards and a later act can use it. Keep the pool's size and its spread across types, costs, symbols and the five decks within what the content lints ask.

Then build: the merges, the floors on both faces (the upgraded face never worse than the base at any state), the reworked and new cards, Black Coffee's new job, the Grifter's damage, and any relic the census shows never firing (Hair of the Dog) or any relic whose text the bill made stale. Each with its tests, its wiki page regenerated, and its line in art-topup.md (a changed card whose picture no longer fits its name or action needs a new brief).

Then measure, the expert first: refit the run policy with labels that look past the act; for every new or changed card, pick rate at the expert and one weaker preset, play rate when drawn, and forced in and out (act damage and the leaving build's bench score, paired), and say of each whether it pays now, later or both; every relic by what holding it does to the bench score (relics are what an elite is risked for: one that does nothing for a build is a defect); the five forced decks against each other (no deck far behind the best in act damage or bench score at the expert preset); the fire census (every card taken and played in whole runs); and the whole act on 200 confirm seeds against the targets, the expert first. A card nobody takes or plays after the refit is not done: fix the card or the bot, and say which it was.`,
    { phase: 'Cards', model: 'opus', schema: S({ chosen: ARR, built: ARR, dropped: ARR, numbers: STR, decks: STR, census: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

Your task: the final independent check of the retuned Act 1, and the merge. Report: ${ROOT}/yard/notes/act1-tuned.md (commit it). You may fix a defect you find, with a test; anything that is a design choice goes in the report for the maintainer.

What the steps say. Economy: ${cut(economy.changed, 1500)}; ${cut(economy.numbers, 1200)}. Cards: built ${cut(cards.built, 2500)}; ${cut(cards.numbers, 1200)}; decks ${cut(cards.decks, 600)}. Still open by their own account: ${cut([rules.open, drink.open, attrition.open, fights.open, economy.open, cards.open], 2500)}. Drinking was rebuilt to the owner's third design: ${cut(drink.rule, 600)}.

1. The targets, measured by you on 500 confirm seeds, the expert first and every other preset after, with the run policy refit on dev only: survival, where deaths fall, every ordinary case against each line of the rulings' spread (clean share, median, mean, P90, deaths, growth thirds, draw spread) and its length (median and mean turns, one-turn closes) beside Spire's row, elites taken per run and the safe route against the risky one, elites and boss against their bands, act damage, HP after the boss fight and into Act 2, off-duty mix and the valve (how often the expert Rests and why), drinking (how often each preset is at 3 or more drinks, what it costs and when it pays), the five forced decks, and for each preset the build it leaves with (health, deck size, upgrades, relics, gold, sources of growth, spread of symbols) and its bench score. One table: target, measured, in or out. Then the same headline on 300 dev seeds, and say whether dev and confirm agree within the pool noise.
2. Is it still easy for the expert, and why: where the expert is above a target, name the cards, habits or rules that make it so. Skill pays: the gaps between expert, mid, newcomer and careless in survival, in health and in the leaving build, and what each gap is made of (which fights, which habits). If one habit still decides the act, as Study did, say so. Proper build or scraping by: among runs that survive Act 1, how far apart are the best and worst leaving builds on the bench, and which Act 1 choices separate them (elites taken, cards, upgrades).
3. Sameness: sort the final reward pool by template again and list any two cards that are still one card. List every card, relic and case no preset takes, plays or meets.
4. Text against mechanics: every changed or new card, relic, enemy, case and rule, the words on its wiki page against a traced run. The mutation check: break three of the new rules or cards on purpose and confirm a test fails.
5. Play it as an expert: read the manual and the wiki, then play two whole Act 1 runs with the text game by your own strongest choices, building for a three-act run and taking the risks a strong player would. Report where it was easy and why, where you had a real decision, what was tedious, what was fun, and anything that did other than its words, quoting the log. Compare with the expert preset on the same seeds; where you did better, say what the bot missed.
6. Merge the main line into this branch (\`git merge hyperdraft-yard-design-64a80661\`), resolve conflicts, repair client tests the new content broke without weakening them, run the whole suite: \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, \`pnpm sim:coverage --workers 4\`, \`pnpm client:build\`, and the client's browser tests (\`YARD_E2E_PORT=4812 pnpm client:e2e\`). Do not merge into the main line yourself.
7. List for the maintainer: what the client must now draw (tune-client-asks.md, checked against what the steps actually built; the drinking marks first), the art top-up (art-topup.md, checked against the content: every key that has no picture), and what Acts 2 and 3 inherit.

Return the report, the table, every defect, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, target_table: STR, skill: STR, defects: ARR, played: STR, client_asks: ARR, art_topup: ARR, suite: STR, head: STR }) })

  return { rules, drink, attrition, fights, mid, economy, designs, cards, check }
})
return finish({ result })
