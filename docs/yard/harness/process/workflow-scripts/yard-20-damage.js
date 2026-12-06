export const meta = {
  name: 'yard-act1-damage',
  description: 'YARD Act 1 retune continued after its economy step, on the owner\'s 2026-12-06 notes: newcomers after a cleared room wait a turn; a census of damage against Slay the Spire; four independent card designs (the big turn, scaling, Exposed and Shaken, the shape of a turn) built into one rework; then the final independent check',
  phases: [
    { title: 'Arrivals', detail: 'people who come in during your turn do not act at once', model: 'opus' },
    { title: 'Census', detail: 'damage as it stands, the Spire reference, targets', model: 'opus' },
    { title: 'Cards', detail: 'four designs, then the build', model: 'opus' },
    { title: 'Check', detail: 'the owner\'s sentences and the targets on confirm seeds', model: 'opus' },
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

// ---- yard-20: the Act 1 retune continued from its economy step, with the owner's 2026-12-06 notes on damage
const PRIOR = (args && args.done) || {}
const fit = PRIOR.fit, fights = PRIOR.fights, mid = PRIOR.midcheck, economy = PRIOR.economy
if (!fit || !fights || !mid || !economy) throw new Error('args.done must hold fit, fights, midcheck and economy')

const OWNER = `The owner played Act 1 of the three-act build on 2026-12-06 and said (${MAIN}/docs/yard/BRIEF.md 5.8, binding as direction; the numbers are the maintainer's and move by measurement):
> damage feels low and more to the point, it feels like there are not a lot of options for scaling damage. in general it's much easier to finish the cases than it is to fight. Which is fine. But the giving one, Expose, that ends after the turn ends, is fairly weak. Weaken, the status effect, should probably do a little bit more. Again it feels like even if I built a super-optimized deck, what would be my option for doing a big chunk of damage very quickly? It does not feel like there's anything whereas in Slay the Spire there's a lot, relatively speaking.
> when you defeat the current enemy and new enemies come in, they should not attack right away.
The maintainer's reading (BRIEF 5.8): cracking a case stays the easier path; a committed build must have real routes to damage that scales over a fight and over a run, and to a big turn, in every deck, on the scale Slay the Spire offers; Exposed (rule 74, 50%, rule 76 drops 1 at the end of its owner's side's turn, so 1 stack applied on your turn is gone before your next) must outlast the turn it is applied in, and Shaken (rule 75, 25% less) must cut more than it does; people who come in during your turn do not act in the enemy turn that follows. Today's damage kit, for orientation (read the cards yourself): Grit comes 1 at a time (Spit on Your Hands spent, Knuckle Up 2 and Exhausts, Dutch Courage per Drunk), the largest single hit is Haymaker 15 for 2, multi-hits are Flurry 3x3 and Sucker Punch 3x2, and nothing multiplies a turn. When an owner-asked change lands in code, mark it with a dated comment (2026-12-06, BRIEF 5.8).`

const game = async () => {
  phase('Arrivals')
  const arrivals = await step('arrivals', `${HEAD}

${OWNER}

Your task: the arrival rule, before any damage work, because it changes what killing is worth. Notes file: ${ROOT}/yard/notes/tune-arrivals.notes.md.

The economy step just finished; it reports: changed ${cut(economy.changed, 1500)}; numbers ${cut(economy.numbers, 1500)}; open ${cut(economy.open, 800)}.

As the rules stand (docs/yard/noir/bible/01-mechanics.md rules 176, 177, 180, 138, 51, 53, 182), a wave that comes in because the room was cleared, or because a step's on-fill effect called it, comes in at once during your turn and acts in that turn's enemy turn. The owner: they "should not attack right away". Make it so: a person who comes in during your turn (a cleared room, an on-fill call, an elite's or boss's last wave coming back) takes no action in the enemy turn that follows, and shows the intent of the turn after; people who come in on their own turn at the end of an enemy turn (the tell) are unchanged, since the player saw them coming. Decide and state in the rule how it reads on screen (the observation must say plainly that they will not act this turn; rule 47's number counts only who will act) and whether the Scene's own arrivals (rats arrive) are covered (they come during the enemy turn, so they already act later: say so). Change the rules' words keeping their numbers, the engine, the observation (a contract change: write the client's ask in gameplay-client-asks.md: what field, what the stage should draw, for example a symbol under the newcomer, and its tooltip), the hidden-information tests, the wiki pages and examples, the lints (lint 8 and 14 read waves), and a regression test that fails on today's behaviour. Then measure what it moves, the expert first, paired on dev seeds: ordinary cases (clean share, median, mean, P90, turns), passing by fighting against cracking, elites and boss bands, act damage, survival; and resize anything it pushes out of its band (an elite's or boss's last wave that comes back is the likeliest). Refit only if it moves what a card or a day is worth, and say why.`,
    { phase: 'Arrivals', model: 'opus', schema: NUM })

  phase('Census')
  const census = await step('damage:census', `${HEAD}

${OWNER}

Your task: measure damage as it stands, so the card work has a baseline and a target. You change no game content; you may add a sim tool, a metric or a bot fix with a test. Notes file: ${ROOT}/yard/notes/tune-damage-census.notes.md; commit the tool and the notes.

The arrival rule just changed: ${cut(arrivals.changed, 1200)}.

1. The ceiling. For the expert preset's leaving builds after Act 1 (300 dev seeds), and for forced builds that commit to damage in each of the five decks (bruiser, grifter, scholar, fixer, legwork: take every damage card and Grit source offered, upgrade attacks first), measure per encounter: damage dealt per turn (median, P90, max), the largest single turn, Grit reached by turn 3 and turn 6, how many turns to defeat each elite and each form of the boss when the bot is told to fight rather than crack, and the share of fights the build can pass by fighting. Show the same for the starting deck.
2. The reference. From the repo's research (docs/yard/research/gap-spire-run-data-act-and-fight-loss.md, spire-economy.md, card-craft.md) and your knowledge of Slay the Spire (say which is which and label guesses), what a committed Spire deck can do by the end of Act 1 and in Acts 2 and 3: typical and best single-turn damage, turns to kill Act 1 elites and bosses, and the cards that make it so (Strength scaling such as Inflame, Spot Weakness, Demon Form, Limit Break; big hits such as Heavy Blade, Bludgeon, Whirlwind with energy; multiplied turns such as Catalyst on Poison, Corpse Explosion, Glass Knife; the Silent's and the Defect's engines). Scale it to this game's enemy HP (the bible's HP table) and its spend-or-play economy (about 40% of cards are spent, so a deck plays fewer cards for their text).
3. The gap. Per deck: what route to a big turn and what route to scaling it has today, if any, and what it lacks; which existing cards are damage dead ends (a number with no way to grow); how much Exposed and Shaken change real fights at today's values and durations (how often the expert applies them, how much damage Exposed added, how much Shaken saved), and what 2 turns of Exposed, Exposed at 75%, and Shaken at 33% or 40% would change, as overrides on paired seeds. Propose targets for the build step to hit, at the expert preset: e.g. a committed Act 1 build's P90 single turn, its turns to kill an elite, and the same for the leaving build at the start of Act 2.`,
    { phase: 'Census', model: 'opus', schema: S({ ceiling: STR, reference: STR, gap: STR, statuses: STR, targets: ARR, tools: STR, commit: STR }) })

  phase('Cards')
  const ANGLES = [
    ['burst', 'the big turn: how a built deck does a big chunk of damage very quickly, in one or two turns (the owner\'s question). Spire\'s answers are Limit Break, Heavy Blade, Bludgeon, Whirlwind with energy, Catalyst, Corpse Explosion, Glass Knife; find this game\'s own (a spend that pays a play, a Defeat step that cashes a kill, Drunk as fuel, the room cleared as a payoff now that newcomers wait a turn). Every deck gets at least one route, and each route asks for set-up a careful player sees and builds toward'],
    ['scaling', 'damage that grows: across a fight (Grit and its sources, a Habit that adds each turn, attacks that grow each play, Bleeding that stacks) and across a run (a card that grows when upgraded or with the deck, a payoff a build commits to). Grit today comes 1 at a time; give each deck a scaling engine with a floor, and make the numbers it reaches matter against Act 2 and Act 3 HP'],
    ['statuses', 'Exposed and Shaken, and statuses that pay in damage: change their rules so they matter (Exposed outlasts the turn it is applied in; Shaken cuts more; say exactly how, as rule text, and probe the values), then the cards that apply, extend, spread and cash them in, and the Grifter (lips) given damage through statuses rather than a copied Attack'],
    ['turn', 'cards that change the shape of a turn and trade safety for power: what order you play in, when you spend instead of play, when to clear the room now that newcomers wait a turn, drinks consumed and what they cost next turn, health as a resource, bringing the next people in early'],
  ]
  const designs = (await parallel(ANGLES.map(([key, angle]) => () => step(`cards:design:${key}`, `${HEAD}

${OWNER}

Your task: a design, not a build. You write one file and change nothing else: ${ROOT}/yard/notes/tune-cards-design-${key}.md. Three other designers are working from other angles at the same time; do not read their files.

The census of damage as it stands: ceiling ${cut(census.ceiling, 1500)}; reference ${cut(census.reference, 1200)}; gap ${cut(census.gap, 1800)}; statuses ${cut(census.statuses, 1000)}; targets ${cut(census.targets, 800)}. The economy step reports the act as it now stands: ${cut(economy.numbers, 1000)}. Newcomers now wait a turn: ${cut(arrivals.changed, 600)}.

The owner's complaint about an earlier game was that its cards were "too samey and not game-changing enough". The older rulings (act1-rulings.md items 12, 15, 16, 17) also ask for: every payoff card to have a floor on both faces; the same-template pairs merged (Elementary and Theory, Cold Feet and Beat Him to It, Off the Books and Second Opinion; Stakeout and Crowd Control off the "Block plus per X" template); the cards weak everywhere reworked (act1-diagnosis.md item 16, act1-diagnosis-sim.md section 6; a card weak in Act 1 and strong later stays in Act 1's rewards, but its text must let a player see what it is for, and it must really pay later: score it on the stand-in bench); Black Coffee given a new job (0 of 83 offers; game2-drink.notes.md).

Read every card in the content (packages/content-noir/src/cards), the relics, and the mechanics vocabulary the engine already has (packages/mechanics; DESIGN.md), then sort the reward pool by template. On greed, the owner (BRIEF 5.3): "You kind of want to be as greedy as you can get away with but often taking a card that will be useful later, if it's not useful now (if you're waiting for a piece on a combo), that's often bad because sometimes that combo just never shows up and it's a dead card." So a card that pays later is a risk, never a free upgrade: give a combo piece a floor, and do not make any single later-paying card the obviously right pick. On drinks (BRIEF 5.3) drink cards "can be more powerful than otherwise would be because of the drawback"; build on the current drinking and do not redo it.

Your angle: ${angle}. Propose cards (and relics where a relic is the right home, since relics are what an elite is risked for) for the slots the merges and dead cards free and for any card you would replace outright. For each: name (in the game's voice: Harrow, 1931, a detective's kit), type, cost, symbols, both faces' exact text in the engine's vocabulary (say plainly if it needs a new mechanic and whether that is worth a rule), which deck wants it and why another might too, the decision it creates on the turn it is drawn, what it does to a fight when it works (in numbers against the census's targets), whether it pays now or later, and its floor. Probe the three you think strongest as overrides if the vocabulary allows, on paired seeds at the expert preset first and one weaker preset: act damage, the largest turn, turns to kill an elite, the bench score of the builds that took them, and whether the bots play them. Fewer, sharper cards beat many.`,
    { phase: 'Cards', model: 'opus', schema: S({ file: STR, cards: ARR, strongest: ARR, probes: STR, needs_new_mechanic: ARR }) })))).filter(Boolean)
  if (designs.length < 3) stop('cards:design', `only ${designs.length} of 4 designs came back`)

  const cards = await step('cards:build', `${HEAD}

${OWNER}

Your task: the damage, status and card rework, built from four independent designs. Notes file: ${ROOT}/yard/notes/tune-cards.notes.md.

The census's targets: ${cut(census.targets, 1000)}; its gap: ${cut(census.gap, 1200)}. The designs: ${designs.map((d) => d.file).join(', ')}. Their own strongest picks: ${cut(designs.map((d) => d.strongest), 3500)}. New mechanics they ask for: ${cut(designs.map((d) => d.needs_new_mechanic), 1500)}.

Judge first, in your notes: lay the four designs side by side and choose the set that best answers the owner's sentences (scaling, a big turn, Exposed and Shaken that matter) and "not samey, game-changing", while every card stays something its text fully describes. Prefer a card that creates a decision over one that is merely strong; a new mechanic earns a rule only if several cards and a later act can use it. Keep the pool's size and its spread across types, costs, symbols and the five decks within what the content lints ask.

Then build: the Exposed and Shaken rule changes (rule text keeping their numbers, rule 65's order, rule 47's shown number, the client's ask if what it draws changes), the merges, the floors on both faces (the upgraded face never worse than the base at any state), the reworked and new cards and relics, Black Coffee's new job, the Grifter's damage. Each with its tests, its wiki page regenerated, and its line in art-topup-2.md (a changed card whose picture no longer fits its name or action needs a new brief). Damage that scales will shorten fights for strong builds: that is the reward the owner asks for, so keep the ordinary-case targets for the expert's typical deck through most of Act 1 and let a committed build close fights faster late in the act; if enemies need more HP to keep the elites and boss in their bands, resize them and say so. Acts 2 and 3 (built on another branch, yard-acts, untuned) will be resized to these cards later: say what HP and damage they should expect.

Then measure, the expert first: refit the run policy with labels that look past the act; against the census's targets, the ceiling again (P90 and largest turn, turns to kill each elite and boss, per forced deck); for every new or changed card, pick rate at the expert and one weaker preset, play rate when drawn, and forced in and out (act damage, the largest turn, and the leaving build's bench score, paired), and whether it pays now, later or both; every relic by what holding it does to the bench; the five forced decks against each other (none far behind the best); the fire census (every card taken and played in whole runs); and the whole act on 200 confirm seeds against the targets. A card nobody takes or plays after the refit is not done: fix the card or the bot, and say which.`,
    { phase: 'Cards', model: 'opus', schema: S({ chosen: ARR, built: ARR, dropped: ARR, statuses: STR, numbers: STR, ceiling: STR, decks: STR, census: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Check')
  const check = await step('check', `${HEAD}

${OWNER}

Your task: the final independent check of the retuned Act 1. Report: ${ROOT}/yard/notes/act1-tuned.md (commit it). You may fix a defect you find, with a test; anything that is a design choice goes in the report for the maintainer.

What the steps say. Economy: ${cut(economy.changed, 1200)}; ${cut(economy.numbers, 900)}. Arrivals: ${cut(arrivals.changed, 800)}; ${cut(arrivals.numbers, 600)}. Census targets: ${cut(census.targets, 800)}. Cards: built ${cut(cards.built, 2500)}; statuses ${cut(cards.statuses, 600)}; ${cut(cards.numbers, 1000)}; ceiling ${cut(cards.ceiling, 800)}; decks ${cut(cards.decks, 600)}. Still open by their own account: ${cut([fit.open, fights.open, economy.open, arrivals.open, cards.open], 2500)}.

0. The owner's sentences, one row each, met, partly or not, with the evidence: damage no longer low; options for scaling damage; a big chunk of damage very quickly from a super-optimized deck, on Spire's scale; Exposed no longer fairly weak and lasting past the turn; Shaken doing a little more; cracking still the easier path; newcomers after a cleared room not attacking right away.
1. The targets, measured by you on 500 confirm seeds, the expert first and every other preset after, with the run policy refit on dev only: survival, where deaths fall, every ordinary case against each line of the rulings' spread (clean share, median, mean, P90, deaths, growth thirds, draw spread) and its length (median and mean turns, one-turn closes) beside Spire's row, elites taken per run and the safe route against the risky one, elites and boss against their bands, act damage, HP after the boss fight and into Act 2, off-duty mix and the valve, drinking (how often each preset is at 3 or more drinks, what it costs and when it pays), the five forced decks with their ceilings, and for each preset the build it leaves with and its bench score. One table: target, measured, in or out. Then the same headline on 300 dev seeds, and say whether dev and confirm agree within the pool noise.
2. Is it still easy for the expert, and why; skill pays (the gaps between presets and what they are made of); proper build or scraping by (the spread of leaving builds on the bench and which Act 1 choices separate them).
3. No timer: no cost or arrival a player cannot see coming from the picture and its tell. Sameness: sort the final reward pool by template and list any two cards that are still one card. List every card, relic and case no preset takes, plays or meets.
4. Text against mechanics: Exposed, Shaken and the arrival rule first (apply, watch the stacks drop, and check every shown number against what then happens), drinking (3, 5 and 10 drinks), then every changed or new card, relic, enemy, case and rule against a traced run. The mutation check: break three of the new rules or cards on purpose and confirm a test fails.
5. Play it as an expert with the text game: two whole Act 1 runs by your own strongest choices, one of them built for damage. Report the biggest turn you managed and how, where it was easy and why, where you had a real decision, what was tedious, what was fun, and anything that did other than its words, quoting the log. Compare with the expert preset on the same seeds.
6. The gameplay loop's gates: \`pnpm game\`, \`pnpm game:soak\`, \`pnpm sim:coverage\`, \`pnpm game:frames\`. Do not build or test the client, do not merge into the main line, and do not run \`pnpm full\`.
7. For the maintainer: every contract change and what the client must now draw (copy gameplay-client-asks.md into the report), the art top-up (every key with no picture), and what Acts 2 and 3 inherit and should be resized to.

Return the report, the table, every defect, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, owner_table: ARR, target_table: STR, skill: STR, defects: ARR, played: STR, client_asks: ARR, art_topup: ARR, suite: STR, head: STR }) })

  return { arrivals, census, designs, cards, check }
}

const gameplay = await unit(game)
return finish({ gameplay })
