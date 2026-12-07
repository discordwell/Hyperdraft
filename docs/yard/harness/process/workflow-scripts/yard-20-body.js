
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
