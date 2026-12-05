# game2-check: the game run, checked without trusting it

**The goal.** HYPERDRAFT YARD's first game has to work, do what its words say and be fun on the first try, because the owner will not playtest it. The game run (`yard-core2`, d975fb2b to b7d74886) built rulings 9 to 15, drinking's third design (BRIEF 5.3), all 27 Act 1 cases by hand under encounter v2, and the simulated players' refit. This check tests that work against the owner's sentences in BRIEF 5.3 and 5.4, the rulings and the model: traced runs, 52 deliberate breaks of the new code, my own two Act 1 runs played as an expert, degenerate play, rolls and secrets, and the expert's Act 1 on 300 confirm seeds. It started at b7d74886. Labels: **measured** (read off a run or a file named here), **inferred** (reasoned from one), **guess**. Scratch tools and raw outputs are in the session scratchpad's `g2c/`; progress is in `game2-check.notes.md`.

## The verdict

- **The owner's drinking numbers are the engine's** (measured). Over 1,500 run seeds at each Drunk, every cell of his table falls inside its 95% interval (3: 19.8% miss, 0.0% dead; 4: 19.8 / 20.4; 5: 39.9 / 20.4; 10: 79.9 / 80.8). A drink costs nothing on its own turn and is read as the next starts. At 10 every Drink card is refused, Hip Flask's free one included. Each sentence is traced in the text game below.
- **Encounter v2's sentences hold in all 27 cases** (measured). With no turn penalty, every ordinary case's last wave is first in the room on turn 4 or 5, an elite's on 5 or 6, and each comes after a one-turn tell. Ten upgraded Jabs pass all 19 ordinary cases with enemies, and every elite and boss is still open at turn 41. Every talk that came before a fight is an opening line, and every step a person is named in has that person in the picture.
- **Five defects, fixed, each with a test that fails before the fix** (measured):
  1. A wave that brings no one was narrated "More come in.", twice in a row in the Jungle.
  2. An arrival in a spend that also closes the case was narrated "Enemy 3 arrives".
  3. Held symbols that a kill's open beat takes were narrated "Fill:".
  4. Rule 29's sentence said the opposite of the engine about held symbols and the Floor.
  5. A fight-log test that plays two T2 runs timed out under load because it had no timeout of its own.
- **Of 52 deliberate breaks, 50 failed a test and 2 passed every test** (measured). The two were held symbols placed mid-turn counting for the Floor, and a lead's enemy HP flipped to a benefit in the pick fit. Both now have tests that fail on the break.
- **One truth gap stays open:** the tell is read before your end-of-turn spend (design question 2). A spend that blocks the coal chute makes the wave bring 3 rats where the tell said 2.
- **The game is easy for a strong player, for three reasons beyond the enemy numbers** (measured in my plays, inferred as causes):
  - Held symbols pre-load later beats, so on-fill arrivals and returning waves never act. Ruling 16 on the main line removes this.
  - Hunch on 3-symbol cards closes 7-symbol cases in 2 turns.
  - Elites cost a strong player 8 to 12 HP each for a random relic. The expert preset skips them and loses 11 and 17 HP over Act 1 on my two seeds, against my 60 and 61.
- **Rolls and secrets hold** (measured). Rule 129's probe over 300 seeds moved 0 rolls. The hidden-information twins found 0 differences at every preset: greedy, mid, newcomer and careless in runs and 300 encounters, and the expert in 20 runs.

## Gates

At b7d74886 (measured, before any change): typecheck clean. `pnpm test` gave 167 files, 2,999 passed and 1 failed, the fight-log timeout (defect 5), which passes alone.

At 8656f666 plus the rule 29 commit bba074b6 (measured):
- `pnpm typecheck` clean.
- `pnpm test`: 169 files, 3,006 passed, none failing. Every test over 2.5 s now carries its own timeout; the fight-log one was the only one without.
- `pnpm lint`: 20 passed.
- `pnpm wiki:check`: all ok. 184 rules, 166 covered, 58 examples, 43 enemy and Scene statements over 400 seeds, 188 card texts, manual 11,907 words, 15,593 links.
- `pnpm client:build`: ok.

## 1. The owner's sentences, each with its rule, its test and a traced run

Traces are scripted runs and the text game (`g2c/drinktext.ts`, `odds.ts`, `cases27.ts`, `tells.ts`, and my hand runs in `g2c/hand/`). All measured.

**BRIEF 5.3, drinking.**

| The owner | Rule | The test that proves it | One traced run |
|---|---|---|---|
| "they're cards that don't always give you energy. They often do." | part 4 V34-V37 | `content-noir/test/cards-*`; wiki card checks | Six of nine drinks give energy: Shot of Rye, Bourbon, Bathtub Gin, Rotgut, Coffee Royale and Sacramental Wine. Needle Beer ("Deal 7 damage. Drink."), Applejack ("Gain 7 Block. Drink.") and Absinthe ("Draw 3 cards. Drink 2.") give none. |
| "drink cards can be more powerful than otherwise would be because of the drawback" | part 4 sizing; lint 3 (Drink at most 2) | `content-noir/test/drunk.test.ts` and the card-text checks | At equal cost a drink beats its plain card: Needle Beer costs 0 for 7 damage where Jab costs 1 for 6, and Applejack 0 for 7 Block where Duck costs 1 for 5. The expert takes Needle Beer on 72% of offers (game2-drink). |
| "alcohol takes a turn to start affecting you" | 13, 82, 165 | `drunk.test.ts` "Drunk 3: miss rolls just under 20% land ..., and Drunk drops to 2" | Her Room, seed 50025: three Bathtub Gins on turn 1 leave the turn-1 hand untouched at Drunk 6. Turn 2 says "This turn's draw was read at Drunk 6" and then shows "Drunk 5". |
| "At 3 drinks it's just a 20% chance to miss. At 4 ... 20% chance to miss and a 20% chance to miss a symbol. At 5 ... 40/20, etc." | 165; tuning `missByDrunk`, `deadByDrunk` (dated comment quoting him) | `drunk.test.ts` "nothing up to 2; from 3 ... to 80/80 at 10" and "at Drunk %i the marks fall within 3 points" | `odds.ts`, 1,500 run seeds at each Drunk, a mixed deck: every cell inside its interval (verdict). |
| "for any attack to miss" | 166, 167, 170 | `drunk.test.ts` "a Skill is never marked to miss"; "a missed Cheap Shot ... still applies its Bleeding" | Turn 2 above: a marked Cheap Shot reads "Miss. Apply 2 Bleeding. [misses this turn]". Played, the log says "Cheap Shot misses.", the enemy stays at 14 HP and Bleeding 2 lands. |
| "for symbols to be dead. A card will just not have a symbol" | 168 | "a card with dead symbols can be played but not spent"; "pairs with nothing" | The dead Cheap Shot appears in 0 of 11 legal end-of-turn spends. In run 2, under Rosa's Tab, Canvass reads "[dead symbols: lens, lips; spends as 1 wild]". |
| "and you'll have a debuff" | 172, 78 | `protocol/test/truth/drunk.test.ts` | "You: ... Drunk 6: 40% miss, 40% dead symbols", with "Next turn reads Drunk 6: 40% miss, 40% dead symbols; then Drunk 5: 40% miss, 20% dead symbols (rule 172)." |
| "You refuse to drink any more once you've hit ten." | 81, 143 | "no Drink card can be played at 10, not even Hip Flask's free one"; "a Drink 2 at 9 stops at 10" | At Drunk 10 with Hip Flask unused, every Drink card in hand says "[cannot play: you refuse another drink at Drunk 10 (rule 81)]". At 9, Hip Flask's free Gin stays at 9 and the next drink goes to 10. |

**BRIEF 5.4, across all 27 cases.** Each row was run on 10 seeds on Regular and on Hard with a soured lead (`cases27.ts`, three scripted players). The tells and the aim preview were checked over random play, 40 seeds a case on Regular, Hard, and Hard with a soured lead (`tells.ts`).

| The owner | Rule | The test | Traced over the 27 |
|---|---|---|---|
| "I don't want a timer." | 36, 50, 153, 159 retired | `sim/test/waves.test.ts` "an observation's JSON holds no wave's turn" | Idle play: every HP lost came from enemies or the Scene. The two fires are constant until something happens: Tar Street 4, Pier Nine 4 then 5. Two turn-keyed rewrites remain (question 7): Dips on the Trolley's car barn (+1 symbol at the end of turn 3), and Sorkin's runner and the Ashworth Butler, who fill meters by acting. |
| "Maybe around turn 5, more or harder enemies show up" | 176-179, 177's one-a-turn clause | `waves.test.ts`, `verify/waves.test.ts` | Regular: the last wave is first in the room on turn 4 or 5 in all 19 ordinary cases with enemies, and on 5 or 6 in the three elites. Sorkin's Vault's Ragman comes on 4 or 5, and the Ledger Cage's and the Roofs' pickers come only when the room is cleared. Hard with a soured lead moves each to 2 or 3. Over 3,272 waves that came on their turn, no enemy turn brought two. **Six last waves are smaller than the first wave and hit no harder** (question 3). |
| "If you beat them you don't get anything extra but you can pass just by fighting." | 180-182 | `sim/test/waves.test.ts` "an attack-only bot passes" each ordinary case | Ten upgraded Jabs, no spends: "passed" 10 of 10 in each of the 19, and "open at turn 41" 10 of 10 in each elite and boss. Tar Street and Pier Nine have no one to beat (lint 19). |
| "the characters will need to change their positions" | 2.6 staging | `protocol/test/truth/stage.test.ts` | Every beat moves Augie to its first step's spot and pose. The force pose is used on doors, the coal bin and grates (Tar Street, the Water Tower's fence, Pier Nine's cab, the coal cellar). |
| "If someone's mentioned in the background ... not interactable" | 184 | `stage.test.ts` targets over random play in all 27 | People in the picture: the landlady, June Lacey, Old Tuesday (twice), Bridget, Lottie Brandt (her beat only), Abe Sorkin, the driver and the drifter. None is ever a legal target. |
| "simply start the confrontation afterwards" | 175 | `stage.test.ts` rule 175; `act1-b2/b3-cases.test.ts` | 23 of 27 cases open on a line said before turn 1. The four with none are the Gray Homburg, Ninth Street, Tar Street and A Truck Off Pier Nine, where no talk came first. |
| "often this might mean changing the background" | 183's `place` | the B1 to B3 case tests | Plate changes: the Gray Homburg (pier wall to warehouse), Cable Street (the Flats to the school). Reverse shots: Big Sal, the Ashworth Study, the Water Tower, the Ledger Cage, the Roofs, Coffee in the Jungle. Mirrored from the start: A Clean Pair, Sorkin Writes, the coal cellar, the Gray Homburg. |
| "whether the actions need to be done concurrently or ... in parallel" | 183 | `beats.test.ts`; `place.test.ts` | Steps open together in nine beats: Her Room, the Jungle, Big Sal, Twelve Dollars, Cable Street, the Vault, the Ledger Cage and the Roofs (twice). Every other beat is one step. Every case states in a comment why its steps go in order or together (read in the four sources). |

**Each case.** "Passed?" means ten upgraded Jabs passed it by fighting (measured, 10 seeds). Last waves are given on Regular.

| Case | Its mechanism | In order or together, and why | In the picture | Last wave | Passed? | What does not quite make sense |
|---|---|---|---|---|---|---|
| Somebody's Been in Her Room | cold open; a second picker climbs in on turn 2 | the picker and the floorboard together (one room), then the stairs | the landlady at the door, gone for the stairs | picker + the Ragman's yard man, turn 4/5 | yes | none |
| Night Court | silence the Nightbird before her whistles | in order: June's story, then the side door | June behind the rail, then gone | the lawyer's man + a Pickpocket | yes | none |
| Fulton Street at Dawn | name the carrier, corner him, ask | in order (each step needs the one before) | nobody | two Muggers | yes | none |
| The Jungle Under the Viaduct | talking the jungle off clears the room and brings the bulls | talk first, then the bedroll and the bulls together | Old Tuesday | one Yard Bull (16 HP) | yes | the last wave is smaller than the first (26 HP); with beat 2 pre-loaded the bull never acts |
| Sorkin's Vault | a heist; the tickets call the Ragman down | door, then tickets in order; debts and the Ragman together; then the stairs | nobody | two pickers when cleared, again | never | Debtors fall back to "a yard man" on the Mugger's art when no listed case closed |
| The Roofs | the warned Ragman; a chase first | in order, then debts and Ragman together, then page and fire escape together | nobody | two pickers when cleared | never | met in 0.3% of the expert's runs (ruling 18 addresses it) |
| The Ledger Cage | debts first; the cage by the reverse shot | in order, then page and Ragman together, then the chute | nobody | two pickers when cleared | never | none |
| Down in the Wine Cellar | the owner's example; the drain refills | in order: four beats, one step each | Bridget | three rats up to 6 | yes | at six rats standing the last wave brings no one (correct; said nothing after fix 1) |
| Closing Time at the Anchor | corner Haller by talk or fist; his friends come back | in order | nobody (Haller is the enemy) | two Muggers | yes | the expert closes it in one turn in 8% of fights |
| The Ashworth Study | race the Butler (meter 4) who dims the lamps | in order: the search, then the cabinet (reverse shot) | nobody (the housekeeper is a voice) | the Alderman's driver (one Mugger) | yes | the last wave (26 HP) is smaller than the first (32) |
| Chalk on the Water Tower | the fence through the gate bull or over it | in order | nobody (the brakeman is a voice) | a bull + the yard boss | yes | a fence step whose Defeat way is already done shows "0 of 3" until its beat opens |
| The Gray Homburg | a padlock outside, then a swarm inside | in order | nobody | the Packard's driver | yes | none |
| A Clean Pair of Hands | the coat, then the name | in order | nobody (Doc is a voice with his bust) | two pickers | yes | none |
| Ninth Street Shakedown | find the money, then run them off | in order | nobody (the vendor is never named in a step) | their collector + a Mugger, waiting at the pole | yes | none |
| Smoke Over Tar Street | no enemies; the fire grows when the door opens | in order | Lottie, once found | none (lint 19) | no one to beat | none |
| Sorkin Writes Everything Down | out-read or stop the runner (meter 3) | in order | Abe Sorkin | two pickers | yes | letting the runner go leads to the Roofs, which may be the easier boss (question 6) |
| Big Sal's Back Office | talk terms (or put Sal down) calls him | talk first, then the ledger and Sal together | nobody; Sal waits behind his desk | Goon + Mugger, turn 5/6, again | never | talking terms after a cleared room has brought Sal calls the collectors early, a trap; putting Sal down with the ledger pre-held closes the case on the kill |
| Twelve Dollars and a Watch | the Peacoat's swings, then his laugh | the crowd first, then the question and the kill together | the Peacoat on the steps until turn 2 | two Goons, turn 5/6, again | never | both symbol steps can be done on turn 1 (my run 2), leaving only a kill |
| The School on Cable Street | the Professor rotates his class | in order, then Stanley and the Professor together (plate change) | nobody | two Pickpockets up to 3, again | never | the Professor enters by the cellar door at 0.08, left of Augie, and crosses him to the fight line |
| The Shell Game | watch the shells and the shell man runs | in order | the beat cop waiting at 0.07 | the beat cop | yes | the cop also crosses Augie from the left |
| Rats in the Coal Cellar | block the chute or out-kill it | in order | nobody (the super is a voice) | three rats up to 6 | yes | blocking the chute in the turn of the tell makes the tell's count wrong (question 2) |
| A Truck Off Pier Nine | no enemies; the cold water | in order | the driver throughout | none | no one to beat | the plate shows the truck on the quay (art note) |
| Two Drunks Swinging | the crowd stands you a drink every other turn | in order | nobody | the crowd's champion (one Goon, 14 HP) | yes | the champion is weaker than either drunk (40 HP between them) |
| The Paddy Wagon | hear the drifter, get him clear | in order | the drifter | wagon cop + driver | yes | none |
| The Ragman's Cart | take the picker early and the bull stays put | in order | the yard bull waiting on the wall | the bull | yes | the last wave (16 HP) is smaller than the first (22) |
| Coffee in the Jungle | ask Tuesday, then the bindle | in order (reverse shot) | Old Tuesday, gone for the bindle | the new man's partner (one Buzzard) | yes | the last wave (12 HP) is under half the first (26) |
| Dips on the Trolley | a step that grows at the car barn | in order | nobody (the motorman is a voice) | the motorman's friend (one Goon) | yes | the car barn is a fixed-turn +1 (question 7); the last wave (14 HP) is smaller than the first (28) |

## 2. Text against mechanics

**Rules changed in this run, read against traced runs** (measured):
- 13, 82, 165 to 174 (drinking): traced in section 1.
- 81 and 143 (the cap): traced at 9 and 10.
- 3 and lint 3: card symbols and Drink at most 2, read in the content.
- 21 to 23 (the spend limit never below 1): `case-track.test.ts`.
- 28 and 33 (held symbols): traced in my runs. For example, "2 held for a later step (key, key in all)" on Fulton turn 1, then "2 on Corner him (2). 1 on Corner him (3)." as its beat opened.
- 29 (the Floor): **its sentence was wrong** (defect 4, below).
- 126 (the Fence never removes your last Attack card): test and break.
- 149 (no lead for a case already on the board): break caught.
- 177 (one wave a turn): 3,272 waves on their turn in `tells.ts`, none doubled.
- Lints 14, 21 and 22: breaks caught.

**Changed cards, relics and enemies, their words against a run** (measured):
- Cards:
  - Needle Beer: 7 damage, Drink. Run 1: "The Ragman 2 takes 7".
  - Coffee Royale: draws after its scry, and the draw is never marked. Run 2 at Drunk 5: both drawn attacks marked, and its draw brought an unmarked Jab.
  - Sneaky Pete: "Gain 2 energy. Drink 2. Exhaust.", poured by the Buzzard's Swig ("Sneaky Pete #19" in hand on turn 2, "Sneaky Pete leaves your deck" at the close).
  - Mean Drunk and Bad Temper: "if you have 3 or fewer Grit" and "4 or fewer"; breaks of both caps are caught.
- Relics:
  - Umbrella: "8 Block at the start of each encounter" ("Umbrella triggers. You gain 8 Block (8).").
  - Typewriter: spend limit 3 on a turn with at most one card played. The screen showed 3, then 2 after a third play.
  - Bar Tab: "Bar Tab triggers. You draw Bathtub Gin."
  - Rosa's Tab: "spends as 1 wild".
  - Iron Liver, Hair of the Dog, Bootlegger's Truck, Gin Mill, Lead Pipe and Prize Belt: tests, each also broken (all caught).
- Enemies:
  - The Ragman's "Open the Ledger: 1 Debtor arrives, up to 3 Debtors": with the debts read and no Debtor standing, "The Ragman: a yard man arrives (HP 8)".
  - The Peacoat at 42 HP.
  - The Professor gains Grit by Hold Forth (Cable Street idle: "Grit 1").
  - The Nightbird whistles again, the Butler dims the lamps, the Buzzard pours: each in its case test, each broken and caught.
  - `wiki:check` also matches every enemy sentence against simulated fights and every card's text against its effect.

**Defects found reading words against runs** (fixed, each with a test that fails before the fix):
1. **"More come in." over an empty doorway.** A wave whose enemies are all capped (rule 55) or whose slot's flag is unset still emits `waveIn`, and the narrator said it came in. In the Jungle the line was said twice, once for the Goon's empty wave and once for the bull. `narrate.ts` now says a wave only when an `arrived` follows. Test: `protocol/test/truth/waves-said.test.ts`, two cases.
2. **"Enemy 3 arrives (HP 16)."** When a spend fills the Jungle's *Not a bull* and the held symbols close the case in the same spend, no observation ever shows the bull, so the narrator had no name. It now names an arrival by its kind from the waiting figures, `ifCleared` or the tell: "Yard Bull 3 arrives (HP 16)."
3. **"Fill: 3 on Out the rag chute (3)."** Held symbols placed when a kill opens the next beat were narrated as a Fill, and any lost then as "Fill wilds". They are now "Held: 3 on ...".
4. **Rule 29's words.** "Nothing at all went onto a step or was held this turn" says that held symbols placed mid-turn stop the Floor. The engine says they do not, since they went onto the case on the turn they were held. The sentence now says what the engine does: "none of this turn's symbols or wilds went onto a step or was held; ... symbols held on an earlier turn and placed this turn as a beat opens are not this turn's". Change log §11.20. Test: `protocol/test/truth/held-floor.test.ts`, Sorkin's Vault.

**Deliberate breaks** (`g2c/mutants.json`, 52 breaks of this run's code; `mutate.py` ran each break's own tests in a scratch copy, then the whole suite if they passed; measured):

| Area | Breaks | Caught |
|---|---|---|
| Drinking (165-172, 81, 83, 143, 169; the relics) | 23: table index off by one; a miss rolled on Skills; Junk rolled; the dead roll sharing the miss roll's key; marks that never end; Iron Liver not hitting or free; Rosa's Tab always on; Drunk read after the drop; no drop; refusal at 9; Hip Flask's drink at 10; no cap; encounters starting drunk; later draws rolled; a miss that deals damage; a dead Both card spending; dead cards pairing; the debuff at Drunk 2; the owner's 4 turned to 0; Hair restoring every card; the Truck's 5 to 10; Gin Mill at 4 | 23 |
| Held symbols, the Floor, the spend limit (23, 28, 29) | 5: hold everything; never place the held; held not stopping the Floor; the Floor ignoring a limit of 1; a limit of 0 | 5 |
| Placing held symbols counting for the Floor (28, 29) | 1 | **survived**; test added (defect 4) |
| Waves (177) and the narration of an empty wave | 3 | 3 |
| Fence (126), lead board (149) | 2 | 2 |
| Lints 16, 17, 21 and 22 (caps, Talk terms without its second way, Hold Forth without Grit, a Nightbird with no second whistle) | 6 | 6 |
| The batch cases (the Anchor's 4, the mark's 4, the shells' 3, the pour, the Ledger's cap, the chute, the crowd's round) | 7 | 7 |
| The players (the held value at 0, a miss at no cost, the coin read off the sample, lethal never booked) | 4 | 4 |
| A lead's enemy HP made a benefit (SIGNS caseHp +1) | 1 | **survived**; test added in `run-policy.test.ts` |

## 3. Played as an expert

I read the manual's rules through the bible and played two whole Act 1 runs in the text game by my own strongest choices. I built for a three-act run, took both elites each time and drank when it was right (`g2c/hand/r1.txt`, `r2.txt`, and their `.log` transcripts; `hp.ts` replays them). The expert preset was played on the same seeds (`g2c/expert1.ts`). All measured unless marked.

| | Seed 1000007, me | the expert | Seed 1000015, me | the expert |
|---|---|---|---|---|
| Fights | 9 (2 elites) | 8 (no elite) | 10 (2 elites) | 8 (no elite) |
| Act damage | 60 | 11 | 61 | 17 |
| Ordinary fights | 6 at 0 HP each; 2 to 3 turns | 7, 3 HP in all; the Anchor in **one** turn | 7, 15 HP in all (4, 1, 4, 0, 3, 3, 0); 2 to 4 turns | 7 at 0 HP; the Gray Homburg passed in 2 turns |
| Elites | Big Sal 8 HP over 5 turns (Umbrella); Twelve Dollars 12 over 4 (Typewriter) | skipped | Big Sal 12 over 6 (Rosa's Tab); Twelve Dollars 9 over 3 (Flashlight) | skipped |
| Boss | the Ledger Cage, 40 over 7 | Sorkin's Vault, 8 over 11 | Sorkin's Vault, 25 over 11 | the Ledger Cage, 17 over 7 |
| Off duty | Study x2, Fence | Study x3, Fence | Study, Fence | Study x3, Fence |

**Where it was easy, and why** (measured in the logs; the causes inferred):
- **Hunch on 3-symbol cards.** On the Ledger Cage's first turn, "Spent Shot of Rye + Bar Brawl + Cross-Reference: boot, lens, lips, lips, key, book. / Hunch: 2 wild." filled *Read the debts* and *The wire cage* and put two on *Dot's page*. In run 2, Index Cards and Cross-Reference closed the 7-symbol Ragman's Cart in two turns, and both symbol steps of Twelve Dollars on turn 1.
- **Held symbols pre-load later beats.** At Tar Street, two Jabs held for the door ("2 held for a later step (boot, boot, boot, boot in all)") meant one spend filled all three steps. In the Jungle, *Not a bull* and both later steps filled in one spend: "The room is cleared: more come in. / Yard Bull 3 arrives (HP 16). ... Case closed on turn 2." The bull never swung. At Big Sal I cleared the Goons, held the ledger's four symbols and put Sal down: "Talk terms is filled. ... Held: 4 on The ledger (4). The ledger is filled. Case closed." His collectors had come in and never mattered. Sorkin's Vault closed on the Ragman's death the same way. This is ruling 16's case exactly, and I used it every time I could (inferred: a strong player always will).
- **Umbrella's 8 Block** covered whole turns of the cold-open tier.
- **Ordinary fights cost nothing.** Six fights on seed 1000007 cost 0 HP. Their enemies are at the starter's numbers, and my deck had grown.

**Where there was a real decision:**
- **When to bring Big Sal.** Filling *Talk terms* while a Goon stands brings him at the end of my turn, after the Goon's Grab, for 12 with Exposed (run 1, turn 3, 8 HP). Clearing the room first brings him at once, and then the talk's call brings his collectors early.
- **Drinking for the boss kill.** Run 1, Ledger Cage turn 6: Gin and Coffee Royale to Drunk 4 left the Ragman at 4 HP, and turn 7 read "Drunk 4: 20% miss, 20% dead symbols" with Shot of Rye dead. Run 2, Vault turn 6: one more Needle Beer for 10 damage took me to Drunk 5. The next turn said "This turn's draw was read at Drunk 5" with "Spit on Your Hands ... Miss. ... [misses this turn]" and "Jab #1 ... Miss." Both attacks drawn were marked. The bill came due, and it was my choice.
- **Typewriter** (spend limit 3 on a turn with at most one card played) against playing my hand. Scry ordering mattered every turn.

**What was tedious:** a scry is one prompt per card, often three prompts. Run 2's 11-turn boss repeated block-and-hit turns. A 55-entry action list appears whenever 3-card spends are legal. The same "Note: Grit adds ..." and "No open step takes symbols" lines print every screen.

**What was fun:** the first held pre-load (closing Tar Street in one spend), the Hunch turns, Bar Tab's clean draws at a high Drunk, and the Big Sal timing puzzle.

**What did other than its words:** the four narration and rule-29 defects above, all fixed, and the tell against the end-of-turn spend (question 2).

**Is the expert still the strongest?** On HP, yes: 11 and 17 against my 60 and 61, because it skips both elites and Studies three times. My builds left with two random relics and a boss relic each. Whether they are better for Acts 2 and 3 is the STAND-IN bench's question; the players' step measured the risky route's builds as no better (-11.4 against -10.0). I found no fight where the expert did what no competent player would. Its one-turn Anchor and two-turn Homburg are the content's numbers, not a defect in the player.

## 4. Degenerate play

All measured unless marked.
- **Lingering for gain.** Nothing outlives an encounter: no gold, max HP, card or upgrade comes from a kill or a turn. Rule 59 stands, and the census finds no such trigger. Inside a fight, every relic and Habit that grows you is capped (lint 22), and each cap's break failed a test. Cards that grow you when spent (Spit on Your Hands, +1 Grit a spend) or that scale with a stacked status (Talk Him Down) still grow once each deck cycle, as the run named. Lingering in an elite fight only meets the elite's own Grit (lint 17).
- **Farming a returning wave.** An elite's or boss's last wave returns on every clear, but no kill pays (rule 59), and Lead Pipe and Prize Belt stop at 4 Grit and a spend limit of 3.
- **A deck that cannot finish a case.** The fire census found **0 stalemates** (core2-check found 5) over 3,000 random and 3,000 greedy encounters (any case, a random deck, relics and flags), 600 random and greedy runs and 500 T2 runs, with Tier 0 deep on every step. The five pinned seeds in `stalemate.test.ts` pass (ruling 11: the spend limit is never below 1, one spend at a limit of 1 earns the Floor, and the Fence never takes your last Attack card); the breaks of each were caught.
- **Drinking with no cost.** Three ways, none a defect by the words, each worth knowing:
  - A drink on the turn the case closes is never read (rule 83). The expert won 41 ordinary, 1 elite and 92 boss fights unpaid in 300 confirm runs (it held Drunk above 2 that no turn read).
  - Mid-turn draws are never marked (rule 169), so a draw engine dodges most of the bill. Bar Tab draws a clean card for every drink; Coffee Royale, Case File and Cross-Reference do the same. In run 2 at Drunk 5 both rule-13 attacks missed, and Coffee Royale's draw brought an unmarked Jab.
  - Drunk read at 2 costs nothing, so a drink a turn is free indefinitely: that is the owner's line.
  - Iron Liver plus Rosa's Tab turn both costs into energy and wilds. That is the owner's "a player who finds them wants more booze" (BRIEF 1.4), at the price of two uncommon relics.
- **A build with no weakness** (inferred from my plays and the expert's tables): three or four 3-symbol cards make a Hunch most turns, and held symbols let every beat be pre-loaded. Together they close every ordinary case in two or three turns at no cost. The boss is the only fight that costs. Ruling 16, tough C's numbers and ruling 17 are the retuning's answers.

## 5. Rolls and secrets

- **Rule 129's probe over 300 dev seeds** (`YARD_PROBE_SEEDS=300`; measured, 153 s): 300 seeds were forked at a play, a target, a card reward and a board action. Compared: 14,776 shuffle, 3,307 pick, 40,610 pool-draw, 3,972 index and 127,779 below rolls. **0 moved**, 0 unmapped, 0 drift. There are fewer shuffles a seed than core2-check's 362 (now 49) because the greedy bot no longer sits 95 turns at Big Sal: it won 39 of 40 runs in 8 fights each (measured). The miss and dead rolls are keyed by encounter, turn and place in rule 13's draw (`rngKeys.miss`, `rngKeys.dead`). The break that made the dead roll share the miss roll's key was caught.
- **The hidden-information twins at every preset** (measured), each with **0 differences**:
  - greedy: 30 runs (3,778 seed and 2,434 unseen-order twins) and 300 encounters (4,983 / 3,462 / 62 hidden-pick twins);
  - expert: 20 runs (3,004 / 2,057);
  - mid: 20 runs (4,040 / 2,836 / 3) and 120 encounters (2,685 / 1,825);
  - newcomer: 20 runs (3,967 / 3,006 / 4) and 120 encounters (2,557 / 1,674);
  - careless: 20 runs (3,102 / 2,324 / 6) and 300 encounters (6,954 / 4,526 / 202).
  At 120 encounters the mid and newcomer runs met no hidden-pick twin, so the test's own count failed on that line, as game2-rules saw at 100. Rerun at 300 encounters both pass with 0 differences: mid 7,153 / 4,636 / 122, newcomer 6,917 / 4,338 / 183. The expert's 120-encounter half was still running after 100 minutes (a full T2 search a decision) and is not reported; bots-check ran it at 150 with 0 differences.

## 6. The suite, the wiki, the client, the fire census, and the expert's Act 1

**The fire census** (`pnpm sim:coverage 3000 300 500 --workers 4`, 455 s, Tier 0 deep on every step; measured):
- **0 problems and 0 stalemates.** 500 of 500 T2 runs won, 0 capped. Every case was started, every lead offered and every flag set, and no counter stayed at zero. Every Act 1 enemy and Scene action was shown; the two never shown are the Chorister's (Act 3).
- Never fired in a whole run: 7 cards, 32 relics and 2 Habits, and every one of them fired in a sampled encounter.
  - The cards: Dutch Courage, The Long Con, Master Plan, The Fix Is In, Mind Palace, Double Shift and Old Partner.
  - The relics were 17 at game2-b3. The rise is inferred to come from the refit expert skipping both elites, so no elite relic enters a T2 run, and from boss relics being taken as the run ends.

**The expert's Act 1 on confirm[0..300)** (`pnpm sim:fights --skill expert --runs 300 --seeds confirm --workers 4`, 340 s; `g2c/expert-confirm300.txt`; measured):
- Act damage: 300 of 300 runs won.
  - Mean 14.4 [13.4, 15.3], median 13, P75 19, P90 27, P95 31, worst 48.
  - By 5-HP buckets: 0-4: 33 runs, 5-9: 65, 10-14: 70, 15-19: 62, 20-24: 30, 25-29: 23, 30-34: 9, 35-39: 4, 40+: 4.
  - The players' step reported 14.8 on confirm[0..200) and 15.1 on dev[0..500), so mine agrees.
- HP as the boss starts: 69.7. Off duty: Study 3.00, Fence 1.00 and Rest 0.003 a run (one Rest in 300 runs).
- Ordinary fights (2,090):
  - HP lost: 0 in 81.7%, 1 in 3.0%, 2-3 in 7.7%, 4-6 in 7.1%, 7-10 in 0.5%, 11+ in 0%. Mean 0.6, P90 3.
  - Turns: 1 in 2.4%, 2 in 30.6%, 3 in 53.2%, 4 in 12.7%, 5 in 1.1%. Passed by fighting: 24 (1%).
  - Against the rulings (clean 30-40%, mean about 4, P90 near 11) and Spire (40% clean, P90 11 of 70): the length matches Spire's and the cost is a tenth. This matches the players' report.
- Elites: 10 fights in 300 runs, all Twelve Dollars: 2 to 35 HP, mean 14.1.
- Boss (300 fights): mean 9.8, median 9, P90 20, worst 30; turns median 9, P90 12.
  - Damage: Hooked Pole 5.4, Count It Twice 3.3, Debtors 0.9.
  - Variants: the Ledger Cage 179 fights, Sorkin's Vault 120, the Roofs 1.
- Drinking: turns read at Drunk 3 or more are 3% of ordinary turns, 6% of elite turns and 20% of boss turns (in 46% of boss fights); none on a losing turn.
- Lethal left standing at 38% of ordinary turn ends. Ruling 9's threshold is 15%; ruling 17 on the main line says what to do.

## 7. For the maintainer

**Already ruled on the main line** (rulings 16 to 21, written after this run's base). This check's evidence agrees with each:
- 16, held symbols only when no open step takes a symbol: every pre-load in section 3 is its case.
- 17, a live enemy must cost: lethal left standing at 38%.
- 18, the Roofs: 1 of 300.
- 19, the Anchor: the expert took it once in my two seeds' runs and closed it in one turn.
- 20, words for nothing: defect 1 is the same class and is fixed here.
- 21, drinking's open items.
BRIEF 5.5 (an example shows a mechanism, not its numbers) settles the wine cellar's 3.

**Design questions**, the most consequential first, each with a recommendation:
1. **Elites do not pay a strong player.** Mine cost 8 to 12 HP each for a random relic (Umbrella, Typewriter, Rosa's Tab, Flashlight), and the expert skips them. *Recommend:* an elite offers a choice of two relics from its own tier, as the boss offers three, before any HP retuning. act1-rulings: "If the safe route is as good, relics are too weak or elites too cheap to skip: fix that."
2. **The tell is read before your end-of-turn spend.** A spend whose fill changes the board changes who comes, with no screen between. Blocking the coal chute in the turn of the tell made the wave bring 3 where the tell said 2 (5 of 40 random seeds). *Talk Stanley out* let a capped class wave with no tell bring one. *Recommend:* fix the wave's arrivals when its tell first shows, so the tell names exactly who comes (ruling 14's words); otherwise show the wave's own count with its cap, as summon intents do.
3. **Six ordinary last waves are smaller than their first wave and hit no harder:** the Jungle, the Ashworth Study, Two Drunks, the Ragman's Cart, Coffee in the Jungle and Dips on the Trolley, plus Cable Street's class. Encounter v2 2.2 says "larger or harder than its first", and the owner said "more or harder enemies". Lint 8's cap on a wave alone pushed them down. *Recommend:* a lint, at the retuning's tough-C numbers, that a last wave holds at least the first wave's HP or hits harder.
4. **Hunch with 3-symbol cards** turns a 7-symbol case into a two-turn case. *Recommend:* after ruling 16, measure the share of spends that Hunch, by archetype, before changing anything. Hunch is the owner's variety reward and should stay.
5. **Rule 169 makes a draw engine the cure for drinking.** Bar Tab and Coffee Royale draw clean cards at any Drunk. *Recommend:* keep it, since the preview argument still holds, but say it in the drinking tooltip, so a player knows a drawn card is clean.
6. **Losing Sorkin's runner race leads to the Roofs**, which cost the expert 8.8 HP against the Vault's 13.0 (8 fights, thin). If it holds, warning the Ragman is the better choice. *Recommend:* when ruling 18 makes the Roofs common, check that the warned boss is the harder form.
7. **Two fixed-turn rewrites remain:** the car barn adds a symbol at the end of turn 3, and the runner's meter fills in three of his actions. *Recommend:* tie the car barn to the motorman's friend coming aboard (the last wave), so the step grows when someone arrives, not on a turn.

**What the screen's builders must know** (appended to `core2-client-asks.md`, "game2-check"):
- an empty wave draws nothing;
- an arrival in a closing spend is in the events only;
- held symbols placed mid-turn fly from the tray;
- rule 29's Floor follows `spendLanding`;
- the tell can change under your own spend (question 2).
I spot-checked the asks written by this run against the observation (measured): Two Drunks' Scene is null on even turns; the coal cellar's Scene intent turns null the moment the chute fills; the Jungle's unflagged wave is skipped by `fightThrough` and `ifCleared`.

**The art list** (`art-topup-2.md`, checked against the content and the painted finals in `art-runs/yard-noir/final/B`; `g2c/artkeys.ts`; measured): 221 keys are needed and 5 have no final.
- `card.sneaky_pete`, `person.driver` and `person.drifter` are listed (the drifter optional, drawn on the Buzzard's idle meanwhile).
- `char.debtor` and `char.runner` draw the Mugger's and the Pickpocket's art by design (`client/src/shared/assets/catalog.ts` `DERIVED_ENEMY`).
- Pier Nine's plate note stands.
Nothing is missing from the list.

**What the retuning should do first:**
1. Build ruling 16 (held symbols only on a Defeat-only beat) and re-measure. Every pre-load above disappears, and with it the cases that close on the turn their wave walks in.
2. Size the enemies to tough C, with last waves larger than first waves (question 3) and ruling 17's growing enemy. The expert's ordinary fights cost a tenth of Spire's, and its clean share is 82% against Spire's 40%.
3. Make elites pay (question 1), then remeasure the risky route against the safe one.
4. Refit the run policy last, once the costs it learns from are real.

## Defects

**Fixed, each with a test that fails before the fix** (measured):
1. An empty wave narrated "More come in." (`protocol/src/narrate.ts`; `waves-said.test.ts`).
2. An arrival in a closing spend narrated "Enemy 3" (`narrate.ts` `arrival`; `waves-said.test.ts`).
3. Held symbols placed mid-turn narrated as a Fill (`narrate.ts` `heldOut`; `waves-said.test.ts`).
4. Rule 29's sentence against the engine (bible rule 29 and §11.20; `held-floor.test.ts`).
5. The lethal-left fight-log test with no timeout of its own, which timed out under load (`fight-log.test.ts`, 60 s like its siblings).

**Test gaps closed:** placing held symbols counting for the Floor (`held-floor.test.ts`); a lead's enemy HP held at zero or below in the pick fit (`run-policy.test.ts`).

**Small fixes, no test needed:**
- The Dips comment said the car barn rewrites to 4; the code and its test say 5.
- Stale Blurred and Reeling tuning fields in five test fixtures were replaced by the current table.
- Two stale comments were corrected.

**Open:** the tell against the end-of-turn spend (question 2), and the content findings in questions 1 and 3 to 7.

## Commits

On `yard-core2`, each green on its own tests before the next and on all five gates at bba074b6:
- 20ab7ac1: fix: a wave that brings no one is not said to come in; the lethal-left fight-log test's timeout; the Dips comment.
- 8656f666: fix: an arrival in a closing spend named by its kind; held symbols placed mid-turn said as held.
- bba074b6: fix: rule 29's words and its test; the pick fit's caseHp sign test; stale Blurred and Reeling fixture fields.
- 9b3bcdcc: docs: the draft of this report, the notes, and the client asks.
- This commit: docs: this report.

The scratch tools are in the session scratchpad's `g2c/`, not in the repo: `cases27.ts`, `tells.ts`, `odds.ts`, `drinktext.ts`, `hp.ts` with the hand runs, `expert1.ts`, `artkeys.ts`, `asks.ts`, `mk_mutants.py` and `mutate.py` with `mutants.json` and its results, and the raw outputs.
