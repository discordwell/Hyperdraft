# Pelagic: the mechanic as built (T4, round 1)

The rules T4's units built differently from `synthesis.md` in this folder, and the rules they settled where the
synthesis left one open or said it two ways (LN2084). Read it beside the synthesis: a rule not listed here is built as
the synthesis says it. Written 2026-12-19 from the units' reports and the lane's code as it stood then, before the
integrator's join; the forks unit was still at work. The integrator's join (the same day) fixed twelve of the faults
listed last and changed the rows it touched. The fixer after the verifier (the same day) fixed six more and the
verifier's findings, and changed the rows they touched; the last section lists what stays open.

Each row names the synthesis section, what is built, the unit that built it and its file. A bare path is under
`yard/games/pelagic/`; a core path starts `yard/packages/core/`. The kinds:

- **differs**: built other than the synthesis says.
- **settled**: the synthesis leaves the rule open or says it two ways, and the unit chose.
- **fault**: built short of what was meant. The last section lists those still open after the join.

## The referee's rules left unsaid (LN2084)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Maren's health (12) | 80 at the run's start, and a run starts with 60 catch. At each act's seam she heals nine tenths of the health she has lost, so she starts the next act at nine tenths or more. The synthesis says she heals *to* nine tenths. | differs | pack | `content/index.ts` (`bossHealMissing` 9000) |
| No ink is refused (5, promise 16) | She may ink at any health, and its bill takes what it can down to 1. Section 5 refuses an ink where her health less the halved shown strikes would not stay above the bill; that kept the ink from her where it would have saved her life (at 10 health, a strike of 16 and a bill of 2). | differs | the join | `mechanics/ink/bill.ts`, `mechanics/fall/payload.ts` |
| The kept hand's carrier (6) | Core's `pocket` keyword on both faces of every card. `fallCheck` refuses a card without it (`fall.pocket`). No keepsake keeps the hand. | settled | fall-play | `mechanics/fall/data.ts` |
| Black Water fells the hunter (5, promise 12) | Any hit that fells the hunter, a card's included, sends the kin off in the same call. Tested with a strike, Nip, Spout and Black Water. | settled | fall-play, fall-round | `mechanics/fall/floor.ts` (`fleeIfFallen`) |
| Term kinds (13) | Only the kit's four: status, keyword, symbol, term. | settled | fall-words | `content/terms.ts` |
| "None hands over a card" beside "an Unknown's pick of three" (11.3) | A card comes only for a card given up or at the cleaners' price. The pick of three is what she takes for the card she gives up, and it leans like every offer. | settled | fall-run | `mechanics/fall/gang.ts` (`UNKNOWN_WAYS`, `pickThree`) |
| Jet's aim (8.1) | Jet aims at any foe, the hunter included. | settled | architect, fall-play | `content/cards.ts`, `mechanics/fall/cardop.ts` |
| The button's short fact (11.2) | Fires on the starter and on section 9's deck: "Drift is 1 short of casting Bosun on turn 2 nine times in ten." | settled | fall-run | `mechanics/fall/button.ts` |

## The fight (3, 4)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| The kin's block rule (3.3) | Magic's (the owner, 2026-12-21: "just do it the Magic way!"). An untapped kin blocks one striker and a striker meets one kin; it takes the biggest it kills and lives, else the biggest it lives through, else the biggest it trades with, a tie going to the first to join; and it throws itself in front only where that keeps the hunter standing. The blocks are read after her eaters, a Keeper that vents first, every Gulp and every "when it strikes", on the numbers the strikes land with (`kinBlocks` does those on a copy of the fight). | settled | magic (2026-12-21) | `mechanics/fall/round.ts` (`blocksNow`, `kinBlocks`) |
| Tapping (3.2) | A kin that strikes, or goes to eat (fed or not), is tapped until the hunt's next turn begins (`FallState.tapped`); a follower that struck, ate or tended is tapped until her next turn starts. A tapped kin does not block, a tapped follower does not guard and is not pulled by a Beckon strike, and Dazzled passes over a tapped kin for the biggest that could block. A kin that waits, is Grabbed or was just Called is untapped. | settled | magic (2026-12-21) | `mechanics/fall/round.ts`, `mechanics/fall/block.ts`, `mechanics/fall/floor.ts` (`tapKin`, `canBlock`) |
| A sting (13) | Any damage a kin that stings deals a follower kills it, on the block and on the attack: the 1 more it dealt on the block alone was a second number for one creature. Shell that stops all its damage stops the sting. | differs | magic (2026-12-21) | `mechanics/fall/round.ts` (`kinKills`, `takesBlow`) |
| A Glow source glows the floor (3.2 step 4) | A basic Glow source glows the floor the round it is laid. Reef Edge glows the next round only. The seams that give Glow (Dim Water, Warm Shallows) never glow. The rule line `glow` still says every Glow source glows. | differs | pool, fall-words | `content/pool.ts`, `mechanics/fall/words.ts` |
| "This round, your followers" (LN2017, promise 31) | A pump to all her followers this round (Light Up, Out of the Cloud) is the floor's (`FallState.floorPump`), read where power and toughness are read, so a follower that joins later that round has it too. A pump to one picked follower stays on it. | settled | fixer | `mechanics/fall/cardop.ts`, `mechanics/fall/floor.ts` (`pumpOf`) |
| A Glow card glows the floor (3.2 step 4) | A card with a Glow pip in its cost glows the floor as it is played. | settled | fall-play | `mechanics/fall/cardop.ts` |
| Seams (11.4) | A seam gives one mana of either colour and rests when spent. `pay` picks each seam's colour for the whole cost at once. A seam comes in rested, so it gives nothing the turn it is laid. | settled | fall-play, pool | `mechanics/fall/mana.ts`, `content/pool.ts` |
| Looks (8.1; the owner, 2026-12-21: "we always show them the next 3 cards and then let them pick one") | A look shows the top cards of her deck, she takes one into her hand and the others go to the bottom: core's scry with `take`, which waits for her pick, the clauses after it done once she has picked. Whisk shows two, Feather Star three, Pick Through four. A look that only sorted the deck was worth 0.09 health a fight under the standing draw, which finds the sources itself. Outside a play (Whisk practised looks as it eats) the look waits until her next turn starts. With her hand full the card she took stays on top, the next draw's first. | differs | the join | `mechanics/fall/cardop.ts` (`look`, `takeLooked`) |
| Gulp under Hollow Stone (8.3) | The Stone gives every follower of hers Gulp 2 ("All followers gain Gulp 2.", the owner, 2026-12-21), read where Gulp is read (`gulpOf`): the strike, Jawbone, the Pelican Eel, the plans and the worth. A follower with a larger Gulp of its own keeps the larger. Eating taps under it as anywhere, and a guard eats nothing (it once spelled Gulp out: eating did not tap, strikers and guards ate up to 2 as they acted, and the hunt's Eats took twice as much; with the keyword alone that cost left it worth nothing in 400 Hard fights, and it is gone). | settled | rules (2026-12-21) | `mechanics/fall/floor.ts` (`gulpOf`), `mechanics/fall/round.ts` |
| Gulp under Gizzard Stone (8.3; the owner, 2026-12-21: "Gulp triggers on any action, not only attacking (attackers eat first)") | A follower that guards, eats or tends gulps up to its Gulp too, a follower that joined this turn and guards among them. One that waits does nothing, so it gulps nothing. In order: the eaters' eats, the strikers' Gulp and what their strikes set off, then the others' Gulp in the order they joined, all before a kin blocks. Uncommon; the pool holds twenty-one. | settled | the join | `mechanics/fall/round.ts` (`beforeBlocks`), `content/keepsakes.ts` |
| Lantern Shard (8.3) | Shoal gives the Shard's 2, not 1, for each other Shoal striker. Warm Stone adds its 1 to Vent's 4 a food. | settled | fall-round | `mechanics/fall/round.ts` |
| Survive (the owner, 2026-12-21: "there are a lot of "when it lives through the hunt" Gulp cards!") | One keyword for the one time: what follows "Survive:" happens as her next turn starts, from turn 2, if the follower lived through the hunt's turn, in the order they joined. Tripod Fish and Hairy Crab practised gulp 1, Vent Octopus vents 1, and Curl Up practised says "If it survives, it gulps up to 1." The page's numbers before End turn hold what they eat and vent (client `afterOf`, `survivors` run on the forecast's copy). | differs | the join | `mechanics/fall/turn.ts`, `mechanics/fall/words.ts`, `content/terms.ts` |
| The eating words (the owner, 2026-12-21: "maybe we need to kinda refactor it"; "Keep gulp as-is") | Eat: the order, 2 food, it taps. Gulp: eating without tapping, on a strike, or when a card, Survive or a keepsake says so. Food: what is eaten, each +1/+1 (it was "a bite" in some lines and "food" in others). Pelican Eel's line says "your followers with Gulp", so a Tripod Fish, which gulps and has no Gulp of its own, is plainly not one. | differs | the join | `mechanics/fall/words.ts`, `content/terms.ts` |
| The proposed orders (3.2 step 5) | A follower with no power and Tend tends; nothing is proposed to strike for 0. | settled | fall-round | `mechanics/fall/payload.ts` |
| An Eat over an empty fall (3.2 step 3) | The foe shows its next act instead, skipping at most as many acts as its pattern holds. | settled | fall-hunt | `mechanics/fall/foes.ts` (`drawHunt`) |
| A kin's bite (3.2 step 6f) | Each bite is +1 most health on the chassis foe, and +1 health by core's `healEnemy`, so the turn's events fold to the state it leaves. The log says the kin "gains" it (`foeRecovers`). Its wounds stay. | settled | fall-hunt, integrator | `mechanics/fall/foes.ts`, `content/index.ts` |
| The shown strike (9) | The fight screen's number for a strike counts what the proposed orders change by the hunt's turn (core's `byThen`). On a turn her followers could strike it reads one more than section 9's table until her orders are given. | settled | pack | `test/example.test.ts` |
| The kit as Carmine's fight opens (12, promise 30) | The kit stands ready on turn 1, not new, as the T3 simulation played it (LN2071 leaves the crowd joining new to T5). Each piece stands as its bodies (`KIT_BODIES`: a full kit is nine), so three wait. A body that waits for a place joins new. Every body fires its `joins` triggers as it joins, so the firefly squid dazzles the biggest kin as the fight opens. | settled | fall-play, fall-round, integrator | `mechanics/fall/state.ts`, `mechanics/fall/turn.ts`, `mechanics/fall/cardop.ts` (`joinKit`) |
| Comb of Light (8.3) | Counts the colours among the deck's sources, since no source is on the floor as a fight opens. | settled | fall-play | `mechanics/fall/state.ts` |
| Vent Keeper practised (11.6) | It vents before the strikes every turn; 11.6's "may" is no choice the payload holds. Its words say "it vents before your strikes". | differs | fall-round, fall-words | `mechanics/fall/round.ts`, `mechanics/fall/words.ts` |
| Black Water practised (11.6) | It deals for the inks of the fight as it is played, and a stored effect deals for the ink she chooses this turn as her next turn starts, because the ink is counted after the fall's turn end. | settled | fall-play | `mechanics/fall/cardop.ts` |
| A card on the floor stands in the exhausted pile (6, promise 29) | By core's `exhaust` keyword on every follower's and source's face, not by `toExhausted` during the play: core throws when a card's op moves the card resolving. `fallCheck` holds it (`fall.stands`). | differs | fall-play | `mechanics/fall/data.ts` |

## The ink (5)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| No ink is given (the owner, 2026-12-21) | The game never inks for her: every ink is her choice, from turn 1, and turn 2 draws. The given first ink stays the `first: "given"` arm, T4's ink whole being `INK_AS_BUILT` (F2's "as-built" arm). | differs | the ink's designer | `mechanics/ink/tuning.ts`, `mechanics/ink/bill.ts` (`inkGiven`) |
| What an ink does (the owner, 2026-12-21) | After the first ink of a fight the hunt's strikes in its next turn do nothing to Maren or her followers; after each later one they are halved, rounded down, on all of them (the `firstStops` form). An ink takes nothing from what the hunt Eats, Grows or Calls. The fall's `beforeBlock` cuts each foe strike before any guard meets it (the ink's pure `sideCut`), so under a stop a guard takes nothing, Through carries nothing and Away is kept. A kin whose strike meets an ink has still struck: it is tapped, and a guard before it still deals its power back. The other forms are the `form` switch: `me` (T4's, what reaches her halved), `all` (halved, on her and her followers), `stop` (every ink stops: a button, 98 of 100 Hard runs won at any strike size). | differs | the ink's designer | `mechanics/ink/bill.ts` (`cutFor`, `sideCut`), `mechanics/fall/block.ts`, `mechanics/ink/fight.ts` |
| The bill | The nth ink of a fight costs 2 x (n - 1) health by `loseHp` as her next turn starts, and no draw, so the first is free; its button shows the price. She may ink at any health. The `bill` switch keeps T4's `drawAndHealth`, `draw`, `health`, and adds `alternate` (the draw on every other ink) and `rising` (the standing one); `first: "free"` makes the first ink bill nothing. | differs | the ink's designer | `mechanics/ink/bill.ts` (`billFor`), `mechanics/ink/tuning.ts` |
| The ink's measures | Every form and bill measured on the same fights by the shipped expert and in whole Hard runs: `hd-scratch/pelagic-design/ink.md`; the probe is `players/ink-probe.ts`. | settled | the ink's designer | `players/ink-probe.ts` |
| A winning turn | A turn end that wins the fight inks nothing and bills nothing. | settled | ink | `mechanics/ink/fight.ts` |
| F2's "health" arm | No draw, and 2 x n health for the nth ink (2, 4, 6). | settled | ink | `mechanics/ink/bill.ts` (`billFor`) |
| The bill is no hit (5) | Its rule says "no guard and no Away". The synthesis also names Block, which Pelagic gives Maren nowhere. | differs | ink | `mechanics/ink/observe.ts` (rule `bill-no-hit`) |
| Squirt (8.3) | Each kin takes 1 for each ink this fight, for each Squirt held, by `dealHit` with the keepsake as the hit's source. | settled | ink | `mechanics/ink/fight.ts` |
| Inked and the other marks (8.4) | Inked, Dazzled, Grabbed and Away take core's `takesMore` at a factor of 1, so none changes a hit. The ink's check refuses an Inked that would (`ink.status`). | settled | pack, ink | `content/statuses.ts`, `mechanics/ink/fight.ts` |
| The ink's worth | A missed draw is priced at the leaf's own price of a card drawn, and the next bill's rise over the first's at its full price (health, and a card for a draw). Under `firstStops` a spent stop is charged half the hunter's printed strike, so the searching player keeps it for a strike worth it. A won fight is worth 0 to the ink. A keepsake of the ink is priced over 2 inks a fight. | settled | ink, the ink's designer | `mechanics/ink/value.ts` |

## The engine and the contract (6)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| A card's play (6.1 `cardOp`) | A card is `mech.fall` data at both tiers, and its face is one module operation (`PLAY`). Its clauses come from a closed list. | settled | architect | `mechanics/types.ts`, `mechanics/fall/data.ts` (`cardDefOf`) |
| Grown on the screen (6.4 item 4) | Also a core `hitBonus` status on the foe, so the strike an intent shows is the strike that lands. Bold was the second, and is removed (2026-12-21, synthesis 3.4). | settled | architect, pack | `content/statuses.ts` |
| New, Tapped and Glowing (8.4) | The fall's view of its own state, never chassis statuses. | settled | pack | `content/statuses.ts`, `mechanics/fall/observe.ts` |
| Kin-only aims (8.1) | Core's `aimable` is told the card being aimed, so Grab and Long Jet cannot aim at the hunter. Section 6.3 asked no core change for the fight. | differs | core-asks, fall-play | `yard/packages/core/src/mechanic.ts`, `mechanics/fall/cardop.ts` (`fallAimable`) |
| `measures.strikesFrom` (LN2067) | 2: a follower joins new on turn 1 and can strike on turn 2. | settled | fall-play | `mechanics/fall/index.ts` |
| A loss's `cause` (6.1) | "the hunt" for the fall and "the ink's bill" for the ink, not a cause in words such as "three strikes reached you unguarded". | differs | fall-value, ink | `mechanics/fall/observe.ts`, `mechanics/ink/index.ts` |
| The reward weight (6.3, `T3-weights`) | The defining module's `offerWeight`, a whole number from 1 to 1000, is read for a fight's card reward, a hard fight's take and a prize's rolled card. The shop does not read it (LN2068a). An Unknown's pick of three leans in the fall, not in core. 6.3 asked it to reach both. | differs | core-asks, fall-run | `yard/packages/core/src/run/rewards.ts`, `mechanics/fall/gang.ts` |
| Basics added and removed (6.3, `T3-settings`) | Core's setting member: listed in the observation and the text game, never in `legalActions`, so no bot loops on it. A board with one way on waits while a setting is listed. | settled | core-asks, fall-run | `yard/packages/core/src/run/days.ts`, `mechanics/fall/gang.ts` (`fallSettings`) |
| Basics out of the clean-out and practice (11.2) | A basic source carries core's `basic` flag, which the cleaners' paid clean-out and the Rest's practice never take. | settled | core-asks, pack | `yard/packages/core/src/content.ts`, `content/index.ts` |
| The button at the cleaners (6.3, `T3-button-screens`) | The Fence (core's shop and its removal are one screen) asks a module only when it sets `atFence`. Its acts come after leaving is listed, and none of them leaves the Fence. | settled | core-asks | `yard/packages/core/src/run/fence.ts` |
| The Unknown stop (6.3, `T3-ways`, smallest form) | A prize stop that pays nothing. On it the board offers only the modules' forced acts, and the stop's day ends when none is left. No new stop kind. | settled | core-asks, pack | `yard/packages/core/src/run/map.ts`, `content/map.ts` |
| Hard's junk | A Hard run's deck starts with Silt. It has no fall data and no `pocket`, so a draw of it does nothing; nothing plays it or cleans it out. The synthesis does not name it. | settled | pack | `content/index.ts` (`JUNK`) |

## The pool, practice and keepsakes (8, 11.4, 11.6)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| The 18 cards T4 writes (11.4) | Six sources beyond the basic (Reef Edge, Drop-off, Hot Seep and three seams), nine followers and three tricks. 11.4's words say three sources; its arithmetic gives six. Each colour holds 8 followers, 4 tricks and 2 sources, and 8 common, 4 uncommon and 2 rare. | differs | architect, pool | `content/keys.ts`, `content/pool.ts` |
| The seams' colour (11.4) | Each seam is counted in one colour: Dim Water in Glow, Warm Silt in Drift, Warm Shallows in Heat. | settled | pool | `content/pool.ts` |
| Drift's curve (11.4) | Drift's followers cost 1, 2, 2, 2, 2, 3, 4 and 4, not two at each cost: the named six already put four at cost 2. | differs | pool | `content/pool.ts`, `content/cards.ts` |
| Practice for sources (11.6) | A source beyond the basic has no practised form: both faces are the same, since a source's data is the card's, not a face's. It is marked core's `oneForm`, so no Rest offers to practise it. | settled | pool, fixer | `content/pool.ts`, `content/index.ts`, `yard/packages/core/src/run/off-duty.ts` |
| The 31 practised forms 11.6 leaves open | Each adds a clause, a keyword or a trigger, and none raises a number. Feather Star's is Tend 1, not a second look (F9 keeps three looks). Pick Through's adds a mana. Hot Plume's puts 1 into the fall, then vents the whole fall. | settled | pool | `content/pool.ts` |
| The ten new keepsakes (8.3) | Cracked Jar, Picked Bones, Bright Pebble, Pearl Shell, Jawbone, Sea Glass, Crab Claw, Cuttlebone, Sunken Log, Pumice. Each is a new rule kind of the fall, read at one place the fall already has. Pearl Shell serves a second colour. The pool of twenty is 6 common, 8 uncommon and 6 rare. | settled | pool | `content/keepsakes.ts` |
| Mussel Shell (8.3) | Its most health is core's relic `maxHp`, added as it is given (core `giveRelic`, the one path rewards and the shop take), with the health to match. | settled | fixer | `content/keepsakes.ts` (`keepsakeCore`), `yard/packages/core/src/run/rewards.ts` |
| The boss keepsakes (draft-2) | Each boss gives its own: Bill Chip at Act 1's boss (Broadbill), the Scrap of Glim's Light at Act 2's (Auntie Glim), by core's relic `acts`. | settled | fixer | `content/keepsakes.ts`, `yard/packages/core/src/run/rewards.ts` (`relicPool`) |
| Cuttlebone | "When you ink, Vent 1": read at the fall's turn end, from her ink flag or the given first ink. | settled | pool | `content/keepsakes.ts` |
| F8's one-pip arm | A colour with two or more pips in a cost keeps one pip, and the generic part grows to keep the mana value. | settled | fall-play | `mechanics/fall/mana.ts` (`costOf`) |
| F10's numbers arm | A follower's power +1; a trick's first number +1. | settled | fall-play | `mechanics/fall/data.ts` |
| The draw (3.2 steps 1 and 2, promise 19, F15; the owner, 2026-12-21) | Six cards on turn one (four to open, and the turn's own two), two or three of them sources, then two a turn. As a turn starts, if the draw would leave her with no source, or with no follower or trick, the next one in the deck comes in place of the draw's last card, which stays on top. No opening is dealt again. T4's draw (six and one a turn, a bad six dealt again once) is F15's other arm; the sources spread by every shuffle and a pick from the next three were measured beside it and taken out. | differs | draw | `mechanics/fall/hand.ts` (`sureDraw`), `mechanics/fall/tuning.ts` (`draw`) |
| F11's seven arm | An opening of seven, the turn-one draw beside it, and a hand limit of seven. | settled | fall-play | `mechanics/fall/hand.ts` |
| F5's `grows` arm | The Eel says "it gets +1/+1 for each food, as much as you put down this turn" and states put down. `doubled` states no count. | settled | fall-words | `mechanics/fall/words.ts`, `mechanics/fall/scales.ts` |
| Food in a card's words (14.6) | Every eat clause says "gulps up to N" (a card's eat never rests the eater, so it is said in Gulp's word; the owner, 2026-12-21), so Curl Up practised, Settle practised and Gobble state food. With the pool's Gulp, Vent and eat cards, `mechanic.scales` finds 41 cards on the pack that grow with a count, against 14.6's eleven; the plan's `scalers` stays 11. | differs | fall-words, pool | `mechanics/fall/words.ts`, `mechanics/fall/scales.ts`, `bible/plan.ts` |
| The strongest card (LN2075, LN2060c) | Hot Plume: 80 on the whale's fall of 20, against 16 for the next best. A card's worth to the run prices it at a typical fall of 3. | settled | fall-value | `mechanics/fall/value.ts` |

## The foe (10)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Hunters' numbers | Every hunter's health is its T3 simulation case's at 0.8 (the shark's section 9's 24). The strikes are the start the balance works from, since the ink's check (2026-12-21): the numbers that stood once Bold and the Bite were gone, 2 more on every strike, and 4 more again on the biggest of each round (2 on each hit of a Twice), which goes Through. A hunter's power is the mean of its strikes, rounded. Measured with the ink's form alone they won the expert 38 of 60 Hard runs; the new draw, the tapped kin and the looks that take a card were not in it. | settled | hunts, the ink's check | `content/foes.ts` |
| What a hunter opens on (the owner, 2026-12-21: "taking unavoidable T1 damage feels bad") | A hunter whose round of moves would begin with a strike or an Eat opens on Grow 1, once; then its round goes round as written. | settled | the join | `content/foes.ts` (`OPENS`) |
| No foe eats first (the owner, 2026-12-22: "on your first turn they're already eating ... you're not getting that food") | No foe's first move in a fight is an Eat, a Called kin's included: a squid's round is Strike 2, Wait, Eat 2, and a hagfish's Strike 2, Eat 1. | differs | the join | `content/foes.ts` |
| Roles | Plain hunters and every kin are `regular`, hard hunters `elite`, bosses `boss`. Core's Hard health rule reads only the last two. | settled | hunts | `content/foes.ts` |
| Carmine's ring (10) | One kind of squid stands in five fights: 2/2, showing Strike 2, Wait, Eat 2. The ring strikes first, where 10 has it eat first, and strikes 2, not 3. | differs | hunts, the join | `content/foes.ts` |
| The deck foe's deck (10, F1) | Its hunter's own plays, each twice, and four sources, not twelve followers. A hand of three face up, kept in `FallState.rival` and shown in the fall's view and the text game ("The hunter's hand: ..."); one draw a turn from turn 2. The deck's order is not saved: each draw is rolled from the run's seed as it is made. | differs | rival, integrator | `mechanics/fall/rival.ts`, `mechanics/fall/observe.ts` |
| The deck foe's mana (10, LN2081) | One for each source it has laid; it lays at most one a turn from its hand, as it draws. The fall's view and the text game show its sources laid. | settled | rival, fixer | `mechanics/fall/rival.ts` (`rivalMana`), `mechanics/fall/observe.ts` |
| The deck foe's play | One play a turn. A strike costs one for each smaller strike in its deck, a Grow N costs N, the rest cost 0. It plays an Eat while the fall holds food, else the dearest card it can pay for; with nothing payable it strikes its smallest. | settled | rival | `mechanics/fall/rival.ts` |

## Between fights (11, 12)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Catch (11.5) | Flat until the trunk's ranges land (LN2068a): 15 a fight, 30 a hard fight, 100 a boss. | differs | architect, pack | `mechanics/fall/tuning.ts`, `content/index.ts` |
| Prices (11.5) | The middles of the ranges: cards 50, 75 and 150; keepsakes 150, 250 and 300; the clean-out 75, and 25 more each time. The pack checked the ranges on the reference game's wiki (LN2063e): three of 11.5's upper ends are one low, and the wiki gives 83 for an uncommon card and 158 and 263 for a common and an uncommon keepsake. | differs | pack | `content/index.ts` |
| A fight's card offer (draft-2 11.1) | Three cards. A plain fight's are common 60%, uncommon 37%, rare 3%; a hard fight's are uncommon 80%, rare 20%, with one keepsake beside them. | settled | pack | `content/index.ts` (`offerOdds`) |
| The shop (11.5) | One shelf: five cards, three keepsakes and the clean-out. Its cards are core's, unweighted. 11.5's seven cards (by the shop's lean, one of a missing colour, one of Maren's own) wait for the trunk's shelves (LN2068a). The fall builds no shop weight, promise 21 names only the offers that lean, and F12 waits in the job's `lacks`. | differs | pack, fixer | `content/index.ts`, `bible/plan.ts`, `bible/forks.json` |
| A deed's pay (12) | 10 catch each, paid as a won fight closes. | settled | architect, fall-run | `mechanics/fall/tuning.ts`, `mechanics/fall/run.ts` |
| Where the deeds are read (12) | Bring everyone through and Don't get touched in every fight; Win in a crowd only in the Blue Shark's. Glim's fight reads Don't get touched alone (Whisk is gone there; draft-2 had Bosun alone). Carmine's reads none: his fight ends the run. | differs | hunts | `content/fights.ts` |
| The map's `once` (draft-2 11.1) | Not set: an act holds three plain fights, so a road may meet one twice. | differs | pack | `content/map.ts` |
| Scenes on the map (draft-2 11.1) | No scene stands by row: not the den, the midpoint or the late scene. | differs | pack | `content/map.ts` |
| An Unknown on the map | Hidden until it is reached. | settled | pack | `content/map.ts` |
| The Unknowns' pools (12, LN2043) | A way core cannot run (a fight at once, a tip) is not dealt, and an Unknown left with fewer than two ways leaves its act's pool. a1-boat is out, so Act 1's pool holds four. | differs | fall-run | `mechanics/fall/gang.ts` (`built`, `unknownPool`) |
| Which Unknown a stop deals | The act's pool in the map's keyed order, the next not met. Entering the stop again deals the same one. | settled | fall-run | `mechanics/fall/gang.ts` (`unknownAt`) |
| The Unknowns' amounts (story 7.5) | A little health 4, some 8; a little catch 15, some 30; a little healing 8, as the fall's tuning `unknown`. A way that gives catch gives some. A card at the cleaners' price costs a common's. | settled | fall-run | `mechanics/fall/tuning.ts`, `mechanics/fall/gang.ts` (`unknownAmounts`) |
| a2-trick's "give up a trick" | Any trick in the deck. | settled | fall-run | `mechanics/fall/gang.ts` (`givable`) |
| The first ones there (12) | Join the kit as the first fight of Act 3 is won, not at the act's call scene. | settled | fall-run | `mechanics/fall/run.ts` |
| The kit's pieces (12) | Each is a follower card that costs nothing, the same at both tiers, of core's `special` rarity, so no offer deals it. | settled | hunts | `content/kit.ts` |
| The button's draws (11.2) | It reads Pelagic's own draws, not the research tool's seven and its mulligan: under the standing draw, the sources met by each turn as the draw brings them (`sureMet`); under T4's, six, a draw on turn one and the free redeal, whose needs match the tool's sum for sum. Under the standing draw it asks for six sources at most: one comes every turn while the deck holds one, and a fight is about six turns long. | settled | fall-run, draw | `mechanics/fall/button.ts` (`drawsOf`, `buttonAnswer`) |
| Where the button stands (11.2) | On the board, a reward screen and the cleaners, while the deck's basics differ from its answer; never in a fight. Worth 1 health a fight to the cheap run policy. | settled | fall-run | `mechanics/fall/gang.ts` (`fallHub`) |
| Taking out a basic | Takes the newest of its colour. | settled | fall-run | `mechanics/fall/gang.ts` (`fallSettings`) |
| Basics in offers (11.3) | Kept out by their starter rarity, never by a weight of 0. | settled | fall-run | `mechanics/fall/lean.ts` |

## Words and terms (13)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Where the terms live (13) | `content/terms.ts`, not `wiki/terms.ts`, which is the words lane's. Asks `T4-terms` and `T4-terms-reading` move them. | differs | architect, fall-words | `content/terms.ts` |
| An intent and an order of one word (13) | Two rows, the intent first, so a capitalised Strike, Guard or Eat is the intent's. | settled | fall-words | `content/terms.ts` |
| A card's words (8.1) | Its rules alone; cost, kind and body are its face's data. A follower with no rule says its body ("A 2/3 follower."). The text game says the cost, the kind and a follower's body beside the name ("1 mana + 1 Drift, 2/3 follower"), from the module's `cardHead`, since the game has no energy for core's cost. | settled | fall-words, fixer | `mechanics/fall/words.ts` (`fallCardHead`), `yard/packages/core/src/observe.ts`, `yard/packages/protocol/src/text.ts` |
| Tier words | "plain" and "practised". | settled | fall-words | `mechanics/fall/words.ts` |
| The redeal's words (3.2) | "at no cost", since "free" is the term for a follower set to guard nothing (LN450). | settled | fall-words | `mechanics/fall/words.ts` |

## The plan (14)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| The promises (14.2) | 31: the thirty, and promise 31 from LN2017 (a lasting rule is read where it is used, never stamped as a body joins). Promise 21 names the offers that lean (a fight's, a hard fight's take, a prize's card, an Unknown's pick), not the shop, whose shelves are the trunk's (LN2068a). | differs | architect, fixer | `bible/plan.ts` |
| Core mechanics (14.1, 14.4) | Mana and the fall. The inks count names none (LN2078); 14.1 named ink. | differs | architect, fall-value, ink | `mechanics/fall/counts.ts`, `mechanics/ink/observe.ts` |
| Put down by you this turn (14.4) | Raised by a card only, not by the turn: the round puts down her dead and her Tend after any step could read it, then empties it. It claims `out` at the turn's end beside `hurts`. | differs | fall-value | `mechanics/fall/counts.ts` |
| The fall's count (14.4) | It claims `play` and `objective` at the turn's end beside 14.4's `hurts` and `count`. | differs | fall-value | `mechanics/fall/counts.ts` |
| The mana count (14.4) | The pool plus each ready seam, during her turn only. | settled | fall-value | `mechanics/fall/counts.ts` (`manaNow`) |
| F3 and F13 (14.3, LN2073) | Both are dropped: F3 with Bold, F13 with Maren's Bite (2026-12-21, synthesis 3.4); fork numbers are names and are not renumbered. | differs | architect, fall-round, rules | `bible/forks.json` |
| F7's `lasting` arm (14.3) | Black Water's lasting form: "this fight, each turn you ink after a follower of yours strikes, the hunter takes 2 for each ink this fight"; practised, it draws one too. A clause of its own (`inkLine`), read at the fall's turn end. | settled | fixer | `content/cards.ts`, `mechanics/fall/round.ts` |
| F9's `whisk` arm (14.3) | Feather Star and Pick Through take core's `special` rarity under the arm, so no offer deals them and Whisk is the pool's one look. | settled | fixer | `bible/forks.json` |
| The fall's `value` (6.1) | The T3 leaf, with the hunt's printed strikes over the turns it has left added, so a sooner kill is worth more. A won fight is worth its deeds done, at their catch. | settled | fall-value | `mechanics/fall/value.ts` |

## The owner's play, 2026-12-21 (the rules unit)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Bold (3.4) | Removed whole: the rule, its status and count, its Through, its preview and words, F3. | differs | rules | `mechanics/fall/round.ts`, `content/terms.ts` |
| A fight that runs long (3.4, promise 13) | From turn 20 the hunter Grows 1 as each of her turns starts (`late` in the fall's tuning), held in its Grown, so every strike it shows is the strike that comes; Grown's own line says so, and the text game says "The fight runs long". | differs | rules | `mechanics/fall/turn.ts`, `mechanics/fall/tuning.ts` |
| Maren's Bite (3.4) | Removed: the payload's `;bite`, its toggle, its price, its rules and term, F13. The ink's refusal no longer counts a Bite's price. | differs | rules | `mechanics/types.ts`, `mechanics/fall/payload.ts`, `client/` |
| Keywords a keepsake or a card gives (promise 14) | Hollow Stone gives every follower Gulp 2, and one with a larger Gulp keeps the larger (`gulpOf`). "+N Rich" adds to the Rich a body has: Picked Bones +1 to every follower, Glass Bottle +3 to the fight's first dead, Nip and Long Jet practised +1 to a foe they kill (`followerDies`, `foeSinks`). A card's eat that does not rest says "gulps", and Jawbone's 1 more goes to it as to a strike's (`gulpMore`); Jet Away and Out of the Cloud practised say "Maren is Away". | differs | rules | `mechanics/fall/floor.ts`, `mechanics/fall/words.ts` |
| Shoal on its payoffs (8.1, 11.4) | Lantern Shark and Barreleye have Shoal; one wording for the Shoal followers striking this turn: "Shoal strikers". | differs | rules | `content/cards.ts`, `content/pool.ts`, `mechanics/fall/words.ts` |

## Faults still open after the join

| What | Unit that found it | File |
|---|---|---|
| The contract's keys hold hyphens, which core's ids refuse; `idOf` turns them into underscores wherever an id is made. | fall-play | `content/keys.ts`, `mechanics/fall/data.ts` |
| Two words mean two things each (LN450): "rest" is Rested and the Rest stop; "Glow" is the colour and the floor that glows. ("bite" was also Maren's Bite until it was removed, 2026-12-21.) | verifier | `content/terms.ts`, `mechanics/fall/words.ts` |
| Not built: a way that starts a fight at once, a way that gives a tip (asks `T3-ways`, `T3-page`), and the den's keepsake choice. The two tipped hard fights (a1-biggest, a2-red) stand as plain hard stops. | fall-run, pack | `mechanics/fall/gang.ts`, `content/map.ts` |

Fixed in the join: the ten keepsakes' wiring; the kin's bite with no health event; `offerWeight` and `settings` in the
fall's member map; the kit of nine; the kit's `joins` triggers; the late deserter's fight (`a3-first-frozen`); Don't
get touched (`FallState.touched`); the typed `read` of a named turn; the inks count's claims (`costs` at the turn's end,
`hand` at the next turn's start); the ink weighed before the Bite and `flagsOpen`'s given ink (`inkGiven`); the deck
foe's state and hand in `FallState` and `FallView`; the Unknowns' state in `FallRun` and amounts in `FallTuning`.

Fixed by the fixer: the "this round" pumps (LN2017); Mussel Shell; the boss keepsakes; F7's and F9's arms; the deck
foe's sources; a source's practice; the text game's card head; and sixteen rules a break once left standing, each now
held by a test (`test/rules.test.ts`).
