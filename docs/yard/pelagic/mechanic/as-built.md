# Pelagic: the mechanic as built (T4, round 1)

The rules T4's units built differently from `synthesis.md` in this folder, and the rules they settled where the
synthesis left one open or said it two ways (LN2084). Read it beside the synthesis: a rule not listed here is built as
the synthesis says it. Written 2026-12-19 from the units' reports and the lane's code as it stood then, before the
integrator's join; the forks unit was still at work.

Each row names the synthesis section, what is built, the unit that built it and its file. A bare path is under
`yard/games/pelagic/`; a core path starts `yard/packages/core/`. The kinds:

- **differs**: built other than the synthesis says.
- **settled**: the synthesis leaves the rule open or says it two ways, and the unit chose.
- **fault**: built short of what was meant. Each is open, and the last section lists them for the integrator.

## The referee's rules left unsaid (LN2084)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Maren's health (12) | 80 at the run's start, and a run starts with 60 catch. At each act's seam she heals nine tenths of the health she has lost, so she starts the next act at nine tenths or more. The synthesis says she heals *to* nine tenths. | differs | pack | `content/index.ts` (`bossHealMissing` 9000) |
| The refused ink (5, promise 16) | Refused when her health less the halved shown strikes of the coming hunt's turn would not stay above the bill. A dark strike's hidden number is not counted; an At glow strike counts only while the floor glows; guards, Away and the Bite's price are not counted. | settled | ink | `mechanics/ink/bill.ts` (`halvedShown`, `inkRefused`) |
| The kept hand's carrier (6) | Core's `pocket` keyword on both faces of every card. `fallCheck` refuses a card without it (`fall.pocket`). No keepsake keeps the hand. | settled | fall-play | `mechanics/fall/data.ts` |
| Black Water fells the hunter (5, promise 12) | Any hit that fells the hunter, a card's included, sends the kin off in the same call. Tested with a strike, Nip, Spout, Black Water and the Bite. | settled | fall-play, fall-round | `mechanics/fall/floor.ts` (`fleeIfFallen`) |
| Term kinds (13) | Only the kit's four: status, keyword, symbol, term. | settled | fall-words | `content/terms.ts` |
| "None hands over a card" beside "an Unknown's pick of three" (11.3) | A card comes only for a card given up or at the cleaners' price. The pick of three is what she takes for the card she gives up, and it leans like every offer. | settled | fall-run | `mechanics/fall/gang.ts` (`UNKNOWN_WAYS`, `pickThree`) |
| Jet's aim (8.1) | Jet aims at any foe, the hunter included. | settled | architect, fall-play | `content/cards.ts`, `mechanics/fall/cardop.ts` |
| The button's short fact (11.2) | Fires on the starter and on section 9's deck: "Drift is 1 short of casting Bosun on turn 2 nine times in ten." | settled | fall-run | `mechanics/fall/button.ts` |

## The fight (3, 4)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| The kin's block rule (3.3) | A kin blocks one striker and a striker meets one kin. A kin that can kill several picks the biggest by size, a tie going to the first to join. Blocks are read before End turn and before any Gulp grows a striker. | settled | fall-round | `mechanics/fall/round.ts` (`kinBlocks`) |
| A Glow source glows the floor (3.2 step 4) | A basic Glow source glows the floor the round it is laid. Reef Edge glows the next round only. The seams that give Glow (Dim Water, Warm Shallows) never glow. The rule line `glow` still says every Glow source glows. | differs | pool, fall-words | `content/pool.ts`, `mechanics/fall/words.ts` |
| A Glow card glows the floor (3.2 step 4) | A card with a Glow pip in its cost glows the floor as it is played. | settled | fall-play | `mechanics/fall/cardop.ts` |
| Seams (11.4) | A seam gives one mana of either colour and rests when spent. `pay` picks each seam's colour for the whole cost at once. A seam comes in rested, so it gives nothing the turn it is laid. | settled | fall-play, pool | `mechanics/fall/mana.ts`, `content/pool.ts` |
| Looks (8.1) | Inside a card's play a look is core's scry, and the clauses after it wait for her answer. Outside a play (Whisk practised looks as it eats) the look waits until her next turn starts. The cards a look lets go go to the bottom of the deck. | settled | fall-play | `mechanics/fall/cardop.ts` |
| Gulp under Hollow Stone (8.3) | A striker eats the larger of its Gulp and the Stone's eat as it strikes, never both. | settled | fall-round | `mechanics/fall/round.ts` |
| Lantern Shard (8.3) | Shoal gives the Shard's 2, not 1, for each other Shoal striker. Warm Stone adds its 1 to Vent's 4 a food. | settled | fall-round | `mechanics/fall/round.ts` |
| What lives through the hunt's turn | Curl Up practised's eat and every "when it lives through the hunt's turn" trigger fire as her next turn starts, from turn 2. The turn's-end forecast does not list them. | settled | fall-round | `mechanics/fall/turn.ts` |
| The proposed orders (3.2 step 5) | A follower with no power and Tend tends; nothing is proposed to strike for 0. | settled | fall-round | `mechanics/fall/payload.ts` |
| An Eat over an empty fall (3.2 step 3) | The foe shows its next act instead, skipping at most as many acts as its pattern holds. | settled | fall-hunt | `mechanics/fall/foes.ts` (`drawHunt`) |
| A kin's bite (3.2 step 6f) | Each bite is +1 health and +1 most health on the chassis foe, with no health event, so nothing reads as a heal. Its wounds stay. | settled | fall-hunt | `mechanics/fall/foes.ts` |
| The shown strike (9) | The fight screen's number for a strike counts what the proposed orders change by the hunt's turn (core's `byThen`). On a turn her followers could strike it reads one more than section 9's table until her orders are given. | settled | pack | `test/example.test.ts` |
| The kit as Carmine's fight opens (12, promise 30) | The kit stands ready on turn 1, not new, as the T3 simulation played it (LN2071 leaves the crowd joining new to T5). A piece that waits for a place joins new. | settled | fall-play, fall-round | `mechanics/fall/state.ts`, `mechanics/fall/turn.ts` |
| Comb of Light (8.3) | Counts the colours among the deck's sources, since no source is on the floor as a fight opens. | settled | fall-play | `mechanics/fall/state.ts` |
| Vent Keeper practised (11.6) | It vents before the strikes every turn; 11.6's "may" is no choice the payload holds. Its words say "it vents before your strikes". | differs | fall-round, fall-words | `mechanics/fall/round.ts`, `mechanics/fall/words.ts` |
| Black Water practised (11.6) | It deals for the inks of the fight as it is played, and a stored effect deals for the ink she chooses this turn as her next turn starts, because the ink is counted after the fall's turn end. | settled | fall-play | `mechanics/fall/cardop.ts` |
| A card on the floor stands in the exhausted pile (6, promise 29) | By core's `exhaust` keyword on every follower's and source's face, not by `toExhausted` during the play: core throws when a card's op moves the card resolving. `fallCheck` holds it (`fall.stands`). | differs | fall-play | `mechanics/fall/data.ts` |

## The ink (5)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| The given first ink | Given only as turn 1 ends while no ink is made. | settled | ink | `mechanics/ink/bill.ts` (`inkGiven`) |
| A winning turn | A turn end that wins the fight inks nothing and bills nothing. | settled | ink | `mechanics/ink/fight.ts` |
| F2's "3 health a step" arm | No draw, and 3 x n health for the nth ink (3, 6, 9). | settled | ink | `mechanics/ink/bill.ts` (`billFor`) |
| The bill is no hit (5) | Its rule says "no guard and no Away". The synthesis also names Block, which Pelagic gives Maren nowhere. | differs | ink | `mechanics/ink/observe.ts` (rule `bill-no-hit`) |
| Squirt (8.3) | Each kin takes 1 for each ink this fight, for each Squirt held, by `dealHit` with the keepsake as the hit's source. | settled | ink | `mechanics/ink/fight.ts` |
| Inked and the other marks (8.4) | Inked, Dazzled, Grabbed and Away take core's `takesMore` at a factor of 1, so none changes a hit. The ink's check refuses an Inked that would (`ink.status`). | settled | pack, ink | `content/statuses.ts`, `mechanics/ink/fight.ts` |
| The ink's worth | A missed draw is priced at the leaf's own price of a card drawn, and the next bill's rise at its full step. A won fight is worth 0 to the ink. A keepsake of the ink is priced over 2 inks a fight. | settled | ink | `mechanics/ink/value.ts` |

## The engine and the contract (6)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| A card's play (6.1 `cardOp`) | A card is `mech.fall` data at both tiers, and its face is one module operation (`PLAY`). Its clauses come from a closed list. | settled | architect | `mechanics/types.ts`, `mechanics/fall/data.ts` (`cardDefOf`) |
| Grown and Bold on the screen (6.4 item 4) | Both are also core `hitBonus` statuses on the foe, so the strike an intent shows is the strike that lands. | settled | architect, pack | `content/statuses.ts` |
| New, Rested and Glowing (8.4) | The fall's view of its own state, never chassis statuses. | settled | pack | `content/statuses.ts`, `mechanics/fall/observe.ts` |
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
| Practice for sources (11.6) | A source beyond the basic has no practised form: both faces are the same, since a source's data is the card's, not a face's. | settled | pool | `content/pool.ts` |
| The 31 practised forms 11.6 leaves open | Each adds a clause, a keyword or a trigger, and none raises a number. Feather Star's is Tend 1, not a second look (F9 keeps three looks). Pick Through's adds a mana. Hot Plume's puts 1 into the fall, then vents the whole fall. | settled | pool | `content/pool.ts` |
| The ten new keepsakes (8.3) | Cracked Jar, Picked Bones, Bright Pebble, Pearl Shell, Jawbone, Sea Glass, Crab Claw, Cuttlebone, Sunken Log, Pumice. Each is a new rule kind of the fall, read at one place the fall already has. Pearl Shell serves a second colour. The pool of twenty is 6 common, 8 uncommon and 6 rare. | settled | pool | `content/keepsakes.ts` |
| Cuttlebone | "When you ink, Vent 1": read at the fall's turn end, from her ink flag or the given first ink. | settled | pool | `content/keepsakes.ts` |
| F8's one-pip arm | A colour with two or more pips in a cost keeps one pip, and the generic part grows to keep the mana value. | settled | fall-play | `mechanics/fall/mana.ts` (`costOf`) |
| F10's numbers arm | A follower's power +1; a trick's first number +1. | settled | fall-play | `mechanics/fall/data.ts` |
| F11's seven arm | An opening of seven, the turn-one draw beside it, and a hand limit of seven. | settled | fall-play | `mechanics/fall/hand.ts` |
| F5's `grows` arm | The Eel says "it gets +1/+1 for each food, as much as you put down this turn" and states put down. `doubled` states no count. | settled | fall-words | `mechanics/fall/words.ts`, `mechanics/fall/scales.ts` |
| Food in a card's words (14.6) | Every eat clause says "eats up to N", so Curl Up practised, Settle practised and Gobble state food. With the pool's Gulp, Vent and eat cards, `mechanic.scales` finds 41 cards on the pack that grow with a count, against 14.6's eleven; the plan's `scalers` stays 11. | differs | fall-words, pool | `mechanics/fall/words.ts`, `mechanics/fall/scales.ts`, `bible/plan.ts` |
| The strongest card (LN2075, LN2060c) | Hot Plume: 80 on the whale's fall of 20, against 16 for the next best. A card's worth to the run prices it at a typical fall of 3. | settled | fall-value | `mechanics/fall/value.ts` |

## The foe (10)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Hunters' numbers | Section 9's shark as written (24 health). Every other hunter's health is its T3 simulation case's at 0.8, and a hunter's power is the mean of its strikes, rounded. | settled | hunts | `content/foes.ts` |
| Roles | Plain hunters and every kin are `regular`, hard hunters `elite`, bosses `boss`. Core's Hard health rule reads only the last two. | settled | hunts | `content/foes.ts` |
| Carmine's ring (10) | One kind of squid stands in five fights: 2/2, showing Eat 2, Strike 2, Guard. The ring eats first, as 10 asks, but strikes 2, not 3. | differs | hunts | `content/foes.ts` |
| The deck foe's deck (10, F1) | Its hunter's own plays, each twice, not twelve followers. A hand of three face up; one draw a turn from turn 2. The deck's order is not saved: each draw is rolled from the run's seed as it is made. | differs | rival | `mechanics/fall/rival.ts` |
| The deck foe's mana (10, LN2081) | What it can pay is Bold's rises this fight, from 0. It has no sources. | differs | rival | `mechanics/fall/rival.ts` (`rivalMana`) |
| The deck foe's play | One play a turn. A strike costs one for each smaller strike in its deck, a Grow N costs N, the rest cost 0. It plays an Eat while the fall holds food, else the dearest card it can pay for; with nothing payable it strikes its smallest. | settled | rival | `mechanics/fall/rival.ts` |

## Between fights (11, 12)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Catch (11.5) | Flat until the trunk's ranges land (LN2068a): 15 a fight, 30 a hard fight, 100 a boss. | differs | architect, pack | `mechanics/fall/tuning.ts`, `content/index.ts` |
| Prices (11.5) | The middles of the ranges: cards 50, 75 and 150; keepsakes 150, 250 and 300; the clean-out 75, and 25 more each time. The pack checked the ranges on the reference game's wiki (LN2063e): three of 11.5's upper ends are one low, and the wiki gives 83 for an uncommon card and 158 and 263 for a common and an uncommon keepsake. | differs | pack | `content/index.ts` |
| A fight's card offer (draft-2 11.1) | Three cards. A plain fight's are common 60%, uncommon 37%, rare 3%; a hard fight's are uncommon 80%, rare 20%, with one keepsake beside them. | settled | pack | `content/index.ts` (`offerOdds`) |
| The shop (11.5) | One shelf: five cards, three keepsakes and the clean-out. Its cards are core's, unweighted. 11.5's seven cards (by the shop's lean, one of a missing colour, one of Maren's own) wait for the trunk's second shelf; `shopWeight` and `shopMissing` are built and nothing reads them. | differs | pack, fall-run | `content/index.ts`, `mechanics/fall/lean.ts` |
| A deed's pay (12) | 10 catch each, paid as a won fight closes. | settled | architect, fall-run | `mechanics/fall/tuning.ts`, `mechanics/fall/run.ts` |
| Where the deeds are read (12) | Bring everyone through and Don't get touched in every fight; Win in a crowd only in the Blue Shark's. Glim's fight reads Don't get touched alone (Whisk is gone there; draft-2 had Bosun alone). Carmine's reads none: his fight ends the run. | differs | hunts | `content/fights.ts` |
| The map's `once` (draft-2 11.1) | Not set: an act holds three plain fights, so a road may meet one twice. | differs | pack | `content/map.ts` |
| Scenes on the map (draft-2 11.1) | No scene stands by row: not the den, the midpoint or the late scene. | differs | pack | `content/map.ts` |
| An Unknown on the map | Hidden until it is reached. | settled | pack | `content/map.ts` |
| The Unknowns' pools (12, LN2043) | A way core cannot run (a fight at once, a tip) is not dealt, and an Unknown left with fewer than two ways leaves its act's pool. a1-boat is out, so Act 1's pool holds four. | differs | fall-run | `mechanics/fall/gang.ts` (`built`, `unknownPool`) |
| Which Unknown a stop deals | The act's pool in the map's keyed order, the next not met. Entering the stop again deals the same one. | settled | fall-run | `mechanics/fall/gang.ts` (`unknownAt`) |
| The Unknowns' amounts (story 7.5) | A little health 4, some 8; a little catch 15, some 30; a little healing 8. A way that gives catch gives some. A card at the cleaners' price costs a common's. | settled | fall-run | `mechanics/fall/gang.ts` (`UNKNOWN_AMOUNTS`) |
| a2-trick's "give up a trick" | Any trick in the deck. | settled | fall-run | `mechanics/fall/gang.ts` (`givable`) |
| The first ones there (12) | Join the kit as the first fight of Act 3 is won, not at the act's call scene. | settled | fall-run | `mechanics/fall/run.ts` |
| The kit's pieces (12) | Each is a follower card that costs nothing, the same at both tiers, of core's `special` rarity, so no offer deals it. | settled | hunts | `content/kit.ts` |
| The button's draws (11.2) | It reads Pelagic's own draws: six, a draw on turn one, and the free redeal as the mulligan, not the research tool's seven and its mulligan. Its needs match the tool's sum for sum. | settled | fall-run | `mechanics/fall/button.ts` (`drawsOf`) |
| Where the button stands (11.2) | On the board, a reward screen and the cleaners, while the deck's basics differ from its answer; never in a fight. Worth 1 health a fight to the cheap run policy. | settled | fall-run | `mechanics/fall/gang.ts` (`fallHub`) |
| Taking out a basic | Takes the newest of its colour. | settled | fall-run | `mechanics/fall/gang.ts` (`fallSettings`) |
| Basics in offers (11.3) | Kept out by their starter rarity, never by a weight of 0. | settled | fall-run | `mechanics/fall/lean.ts` |

## Words and terms (13)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| Where the terms live (13) | `content/terms.ts`, not `wiki/terms.ts`, which is the words lane's. Asks `T4-terms` and `T4-terms-reading` move them. | differs | architect, fall-words | `content/terms.ts` |
| An intent and an order of one word (13) | Two rows, the intent first, so a capitalised Strike, Guard or Eat is the intent's. | settled | fall-words | `content/terms.ts` |
| A card's words (8.1) | Its rules alone; cost, kind and body are its face's data. A follower with no rule says its body ("A 2/3 follower."). | settled | fall-words | `mechanics/fall/words.ts` |
| Tier words | "plain" and "practised". | settled | fall-words | `mechanics/fall/words.ts` |
| The redeal's words (3.2) | "at no cost", since "free" is the term for a follower set to guard nothing (LN450). | settled | fall-words | `mechanics/fall/words.ts` |

## The plan (14)

| Rule | As built | Kind | Unit | File |
|---|---|---|---|---|
| The promises (14.2) | 31: the thirty, and promise 31 from LN2017 (a lasting rule is read where it is used, never stamped as a body joins). | differs | architect | `bible/plan.ts` |
| Core mechanics (14.1, 14.4) | Mana and the fall. The inks count and Bold name none (LN2078); 14.1 named ink. | differs | architect, fall-value, ink | `mechanics/fall/counts.ts`, `mechanics/ink/observe.ts` |
| Put down by you this turn (14.4) | Raised by a card only, not by the turn: the round puts down her dead and her Tend after any step could read it, then empties it. It claims `out` at the turn's end beside `hurts`. | differs | fall-value | `mechanics/fall/counts.ts` |
| The fall's count (14.4) | It claims `play` and `objective` at the turn's end beside 14.4's `hurts` and `count`. | differs | fall-value | `mechanics/fall/counts.ts` |
| The mana count (14.4) | The pool plus each ready seam, during her turn only. | settled | fall-value | `mechanics/fall/counts.ts` (`manaNow`) |
| F3 and F13 (14.3, LN2073) | F3 gains the measure "share of quiet turns bitten". F13 gains a `byRule` arm: the payload holds no Bite, and on a turn Bold would rise the game bites at the first price while her health is above it, and Bold does not rise. | differs | architect, fall-round | `bible/forks.json`, `mechanics/fall/round.ts` |
| The fall's `value` (6.1) | The T3 leaf, with the hunt's printed strikes over the turns it has left added, so a sooner kill is worth more. A won fight is worth its deeds done, at their catch. | settled | fall-value | `mechanics/fall/value.ts` |

## Faults, open for the integrator

| What | Unit that found it | File |
|---|---|---|
| The ten new keepsakes are not parsed by the fall until the pool unit's `wiring.patch` is applied; `mechanic.contract` fails on them. | pool | `content/keepsakes.ts`, `mechanics/types.ts`, `mechanics/fall/data.ts` |
| A kin's bite raises its health with no health event, so the events of a turn a kin eats do not fold to the state it leaves; Tier 0 deep fails on every fight whose kin eat. | pack | `mechanics/fall/foes.ts` |
| Core rolls a boss's keepsake from both boss keepsakes, so Broadbill can give the Scrap of Glim's Light; draft-2 gives each boss its own. | pack | `content/keepsakes.ts`, `content/fights.ts` |
| `offerWeight: leanWeight` and `settings: fallSettings` are built and not wired into the fall's member map, so no reward leans and no basic can be added in play. | core-asks, fall-run | `mechanics/fall/index.ts` |
| A full kit stands as seven bodies, not nine: `initFall` joins one body a piece and does not read `KIT_BODIES`. | hunts | `mechanics/fall/state.ts`, `content/kit.ts` |
| A kit piece's `joins` trigger never fires, so the firefly squid piece Dazzles nothing. | hunts | `mechanics/fall/floor.ts` (`join`), `mechanics/fall/state.ts`, `mechanics/fall/turn.ts` |
| The late deserter is never found: `KIT_FINDS` keys it on `a3-flashes`, which is not one of the twenty fights. | hunts | `mechanics/fall/run.ts` |
| Don't get touched is never paid: `FallState` keeps no `touched`. | fall-run | `mechanics/fall/run.ts`, `mechanics/types.ts` |
| Mussel Shell's +6 most health is applied by no code. | fall-value, pool | `content/keepsakes.ts`, `mechanics/fall/value.ts` |
| F7's `lasting` arm and F9's `whisk` arm are read by no module, so both play the built arm. | forks | `mechanics/fall/tuning.ts` |
| The fall's typed `read` does not read back a turn as `name` words it ("End turn: all wait; ink; bite"); `mechanic.contract`'s probe faults `mechanic.read`. | fall-value, ink | `mechanics/fall/payload.ts` |
| The inks count claims `costs` at turn start and `hurts` at a card; play shows `costs` at the turn's end and `hand` at turn start. | fall-value | `mechanics/ink/observe.ts` |
| The fall's `problem` weighs `;ink` before a `;bite` in the same payload is paid, so an ink can pass whose bill the floor at 1 health then cuts. Its `flagsOpen` reads the first ink as given on any turn with no ink made, where the ink gives it only as turn 1 ends. | ink | `mechanics/fall/payload.ts` |
| The contract's keys hold hyphens, which core's ids refuse; `idOf` turns them into underscores wherever an id is made. | fall-play | `content/keys.ts`, `mechanics/fall/data.ts` |
| A source beyond the basic can be practised at a Rest, and nothing changes. | pool | `yard/packages/core/src/run/off-duty.ts`, `mechanics/fall/data.ts` |
| The deck foe's state rides outside `FallState`, and `FallView` does not carry its hand, so the text game does not show it. | rival | `mechanics/fall/rival.ts`, `mechanics/fall/observe.ts` |
| The Unknowns' run state (`met`, `pending`) and amounts ride outside `FallRun` and `FallTuning`. | fall-run | `mechanics/fall/gang.ts`, `mechanics/types.ts` |
| The text game's card head shows no cost, kind or body: core gives no cost without energy, and a card's words carry none. | fall-words | `mechanics/fall/words.ts`, `yard/packages/protocol/src/text.ts` |
| Not built: a way that starts a fight at once, a way that gives a tip (asks `T3-ways`, `T3-page`), and the den's keepsake choice. The two tipped hard fights (a1-biggest, a2-red) stand as plain hard stops. | fall-run, pack | `mechanics/fall/gang.ts`, `content/map.ts` |
