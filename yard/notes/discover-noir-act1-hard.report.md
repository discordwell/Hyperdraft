# What a strong player would learn: noir, act 1, hard

Unit: HP left as a gauntlet fight ends; a lost fight counts -28. Every difference is paired on the same fights and shuffles, with its 95% interval. Working gauntlet: sorkins_vault (entered at 54 HP), the_roofs (entered at 44 HP), the_school_on_cable_street (entered at 60 HP), twelve_dollars_and_a_watch (entered at 65 HP), 4 shuffles each (16 fights an arm). Claims are confirmed on 8 other shuffles of the same fights (32 fights). Pilot: {"bot":"t2"}.

What a run can hold, by how its days are spent (the 90th percentile over the runs played that way). A build is reachable when it fits inside one row:

| runs | cards added | start cards removed | upgrades | relics | copies of a card |
|---|---|---|---|---|---|
| instead follow:elite | 9 | 1 | 1 | 3 | 2 |
| never offDuty:rest | 8 | 1 | 3 | 2 | 2 |
| instead offDuty:study | 7 | 0 | 4 | 2 | 2 |
| never offDuty:study | 9 | 2 | 0 | 2 | 2 |
| always buyCard | 11 | 0 | 2 | 2 | 2 |
| never leaveFence | 9 | 1 | 2 | 2 | 2 |

## Findings

| kind | subject | claim | working | confirm | holds |
|---|---|---|---|---|---|
| action-high | upgrade | always right: the reference takes it nearly every time, and never taking it is worse (later value) | -12.2 [-18.2, -6.1] | -9.5 [-14.8, -4.1] | yes |
| spend | loose_thread | being spent is worth more than its play: its second use is the card | +8.4 [1.4, 15.3] | +7.1 [2.6, 11.6] | yes |
| spend | spit_on_your_hands | being spent is worth more than its play: its second use is the card | +7.4 [2.8, 11.9] | +4.8 [2.3, 7.4] | yes |
| upgrade | haymaker | its upgrade is worth far more than other upgrades | +12.1 [2.2, 22.0] | +9.1 [5.0, 13.1] | yes |
| upgrade | talk_him_down | its upgrade is worth far more than other upgrades | +17.9 [8.4, 27.5] | +4.5 [1.4, 7.6] | yes |

## (a) The strongest builds

Start deck: case_file, 2x duck, gumshoe, hangover, 2x jab, rough_up, shot_of_rye, snoop, sweet_talk. On the confirm fights it is worth -24.6 and wins 9%. The search looked at 50 builds in full.

| build | search value | confirm value | wins | turns | reachable by |
|---|---|---|---|---|---|
| bourbon, case_file+, 2x coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk, theory; relics: marked_deck, matchbook | 53.7 | 52.8 [49.9, 55.6] | 100% | 14.2 | always buyCard |
| bourbon, case_file+, 2x coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk, theory; relics: pocket_loupe, marked_deck | 52.6 | 51.1 [48.4, 53.8] | 100% | 15.3 | always buyCard |
| bourbon, case_file+, 2x coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab, rainy_day_fund+, rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk, theory; relics: pocket_loupe, marked_deck | 52.2 | 50.6 [47.6, 53.6] | 100% | 14.5 | always buyCard |
| 2x bourbon, case_file, coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, inside_man, jab+, jab, lateral_thinking, 2x rainy_day_fund, rotgut, rough_up, shot_of_rye, snoop, sweet_talk; relics: pocket_loupe, marked_deck | 51.7 | 50.6 [47.6, 53.5] | 100% | 16.9 | always buyCard |
| 2x bourbon, case_file, coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab+, lateral_thinking, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk; relics: pocket_loupe, marked_deck | 51.6 | 50.9 [47.9, 53.9] | 100% | 14.3 | always buyCard |
| 2x bourbon, case_file+, 2x coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk; relics: pocket_loupe, marked_deck | 51.5 | 47.4 [42.0, 52.8] | 97% | 24.3 | always buyCard |

What the best build is made of (cards carrying each tag): drink 6; gainEnergy 6; damage 5; block 4; draw 4; scry 3; on cardSpent> block 2; on turnEnd> block 2; if 2; applyStatus:exposed 1; applyStatus:shaken 1; (no face) 1; delay 1.

In the best tenth of the builds searched, against all of them (share of builds holding a card or relic; cards carrying a tag):

| what | best tenth | all |
|---|---|---|
| tag gainEnergy | 6.60 | 3.90 |
| tag drink | 6.00 | 4.12 |
| tag on turnEnd> block | 2.00 | 0.88 |
| tag scry | 2.60 | 1.50 |
| tag if | 2.40 | 1.36 |
| tag on cardSpent> block | 2.00 | 1.34 |
| relic pocket_loupe | 1.00 | 0.46 |
| relic marked_deck | 1.00 | 0.46 |
| card rotgut | 1.00 | 0.50 |
| card coffee_royale | 1.00 | 0.52 |
| card rainy_day_fund | 1.00 | 0.52 |
| card theory | 0.40 | 0.04 |
| card fire_escape | 1.00 | 0.64 |
| tag draw | 4.00 | 3.64 |
| card lateral_thinking | 0.40 | 0.08 |
| card filing_system | 1.00 | 0.68 |
| card bourbon | 1.00 | 0.68 |
| tag delay | 1.00 | 0.70 |
| card snoop | 1.00 | 0.70 |
| card inside_man | 0.20 | 0.02 |
| card jab | 1.00 | 1.00 |
| card duck | 1.00 | 1.00 |
| card rough_up | 1.00 | 1.00 |
| card sweet_talk | 1.00 | 1.00 |

Damage dealt by turn, best build: 7, 8, 11, 10, 15, 14, 9, 12, 16, 12, 17, 11, 13, 6, 19. Start deck: 10, 11, 7, 8, 10, 9, 10, 9, 7, 6, 14, 7, 6, 5, 5.

The best build, one copy of each card taken out:

| card out | the copy is worth |
|---|---|
| fire_escape | +0.3 [-1.7, 2.2] |
| coffee_royale | +0.1 [-1.0, 1.2] |
| case_file | +0.0 [-2.3, 2.3] |
| gumshoe | +0.0 [-1.4, 1.4] |
| filing_system | +0.0 [-1.7, 1.7] |
| jab | -0.1 [-2.2, 2.0] |
| theory | -0.1 [-2.0, 1.8] |
| rotgut | -0.1 [-1.3, 1.0] |
| hangover | -0.3 [-1.9, 1.4] |
| rainy_day_fund | -0.4 [-1.8, 0.9] |
| duck | -0.6 [-2.4, 1.3] |
| sweet_talk | -0.6 [-2.5, 1.2] |
| snoop | -0.7 [-2.4, 1.1] |
| rough_up | -0.9 [-3.4, 1.5] |
| bourbon | -1.1 [-2.4, 0.1] |
| shot_of_rye | -1.5 [-3.1, 0.1] |

### The horizon: the same fights with every enemy's HP and every hit times 1.5

An act's own fights say what wins that act. With no later act to play, enemies with more HP that hit harder stand in for one. The search was run again under that stress (20 builds in full), from the builds above and from the mechanics that gained most. Values are on the held-out fights.

|  | build | as the act stands | HP and hits x 1.5 | made of |
|---|---|---|---|---|
| best as the act stands | bourbon, case_file+, 2x coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk, theory; relics: pocket_loupe, marked_deck | 51.1 (100%, 15.3 turns) | 24.3 [15.5, 33.2] (84%, 26.8 turns) | drink 6; gainEnergy 6; damage 5; block 4; draw 4; scry 3; on cardSpent> block 2; on turnEnd> block 2 |
| under stress, 1 | 2x bourbon, case_file, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab+, lateral_thinking, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk; relics: pocket_loupe, marked_deck | 49.6 (100%, 12.8 turns) | 23.4 [14.9, 31.9] (84%, 21.8 turns) | gainEnergy 6; drink 5; damage 4; block 4; draw 3; if 3; on cardSpent> block 2; on turnEnd> block 2 |
| under stress, 2 | case_file+, 2x coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab, 2x rainy_day_fund, rotgut, rough_up+, shot_of_rye, snoop, squeeze, sweet_talk, theory; relics: pocket_loupe, marked_deck | 50.1 (100%, 9.8 turns) | 21.5 [14.0, 29.0] (88%, 17.0 turns) | damage 5; block 4; draw 4; drink 4; gainEnergy 4; scry 3; applyStatus:exposed 2; applyStatus:shaken 2 |
| under stress, 3 | 2x bourbon, case_file, coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab+, lateral_thinking, 2x rainy_day_fund, 2x rotgut, rough_up, shot_of_rye, snoop, sweet_talk; relics: pocket_loupe, marked_deck | 50.9 (100%, 14.3 turns) | 20.2 [11.6, 28.8] (84%, 25.0 turns) | gainEnergy 7; drink 6; damage 4; block 4; draw 4; if 3; scry 2; on cardSpent> block 2 |
| under stress, 4 | 2x bourbon, case_file, coffee_royale, 2x duck, 2x filing_system, fire_escape, gumshoe, hangover, 2x jab+, lateral_thinking, 2x rainy_day_fund, rotgut, rough_up, shot_of_rye, snoop, sweet_talk; relics: pocket_loupe, marked_deck | 50.6 (100%, 12.6 turns) | 19.6 [11.3, 28.0] (84%, 24.8 turns) | gainEnergy 6; drink 5; damage 4; block 4; draw 4; scry 2; on cardSpent> block 2; if 2 |

Mechanics: for each thing cards do, the shell with 2 copies of the two best cards that do it, against the shell.

| cards that | the two | as the act stands | HP and hits x 1.5 | damage a turn then |
|---|---|---|---|---|
| draw | coffee_royale, loose_thread | +14.1 [8.9, 19.2] | +31.7 [18.5, 44.9] | +7.6 [5.5, 9.7] |
| damage | double_cross, spit_on_your_hands | +8.2 [1.9, 14.5] | +21.1 [6.5, 35.8] | +7.2 [4.7, 9.8] |
| drink | bourbon, coffee_royale | +14.2 [8.4, 20.0] | +17.0 [3.9, 30.1] | +4.4 [2.7, 6.1] |
| gainEnergy | bourbon, coffee_royale | +14.2 [8.4, 20.0] | +17.0 [3.9, 30.1] | +4.4 [2.7, 6.1] |
| if | rotgut, double_cross | +8.3 [1.0, 15.6] | +9.6 [-2.3, 21.5] | +5.4 [2.8, 8.0] |
| gainGrit | knuckle_up, dutch_courage | +1.1 [-6.7, 8.9] | +8.1 [-2.1, 18.3] | +4.1 [1.5, 6.7] |
| scry | coffee_royale, dig_up_dirt | +1.9 [-3.0, 6.7] | +6.7 [-1.2, 14.5] | +2.7 [1.0, 4.4] |
| spent> delay | loose_thread, marked_bill | +8.1 [1.1, 15.1] | +5.8 [-3.0, 14.5] | +1.4 [0.0, 2.8] |
| spent> draw | loose_thread, marked_bill | +8.1 [1.1, 15.1] | +5.8 [-3.0, 14.5] | +1.4 [0.0, 2.8] |
| applyStatus:exposed | squeeze, sucker_punch | +7.3 [1.6, 13.0] | +5.6 [-2.7, 13.8] | +2.2 [0.3, 4.0] |
| block | fire_escape, inside_man | +4.4 [-4.4, 13.2] | +2.4 [-2.8, 7.6] | -2.4 [-4.2, -0.6] |
| damage*n | sucker_punch, combination | +0.8 [-7.0, 8.6] | +2.3 [-2.6, 7.2] | +2.8 [1.3, 4.3] |
| fill | sacramental_wine, leap_of_logic | +0.8 [-5.5, 7.1] | +1.9 [-2.1, 5.9] | -0.5 [-1.8, 0.9] |
| applyStatus:bleeding | cheap_shot, mark | -0.8 [-9.1, 7.4] | +1.9 [-2.1, 5.9] | +3.0 [1.2, 4.8] |
| spendLimit | grease_palm, under_the_table | +3.7 [-4.7, 12.1] | +1.8 [-2.0, 5.7] | +0.2 [-1.5, 1.9] |
| applyStatus:shaken@allEnemies | loose_lips, rumor_mill | +4.3 [-2.6, 11.3] | +1.8 [-2.0, 5.7] | -0.3 [-1.8, 1.1] |
| applyStatus:shaken | squeeze, dig_up_dirt | -2.6 [-10.5, 5.2] | +0.0 [0.0, 0.0] | -0.5 [-2.0, 1.0] |
| topdeck | tip_off, stack_the_deck | -8.7 [-15.2, -2.1] | +0.0 [0.0, 0.0] | -1.2 [-2.8, 0.4] |
| meter | cold_feet, beat_him_to_it | -10.3 [-23.5, 3.0] | +0.0 [0.0, 0.0] | -1.7 [-3.1, -0.3] |
| exhaustFromHand | clear_your_head, process_of_elimination | -3.5 [-12.9, 5.9] | +0.0 [0.0, 0.0] | -1.2 [-2.8, 0.3] |
| always spendLimitAlways | case_board, night_shift | -5.9 [-11.7, -0.2] | +0.0 [0.0, 0.0] | -2.0 [-3.7, -0.2] |

## (b) Every card

The shell (the deck each card is first read in): brass_tacks, case_file, crime_scene, 2x duck, fire_escape, gumshoe, hangover, haymaker+, index_cards, 2x jab, rainy_day_fund, rough_up+, shot_of_rye, sucker_punch, sweet_talk, tip_off; relics: telephone_slug, reading_glasses; worth 32.3, wins 100%.

In: 2 copies added to the shell. Best build: one copy added to the search's best build (or, in brackets, one copy taken out of it). Upgrade: 2 copies upgraded against not. Uses, each switched off in turn: play (as printed against never playable), spent text (against the card without its text on being spent), marks (against the card placing nothing when spent). Best use: the largest of the three. Played and spent: shares of the times it was drawn; the rest it was let go.

| card | in | best build | upgrade | play | spent text | marks | best use | played | spent | does |
|---|---|---|---|---|---|---|---|---|---|---|
| filing_system | +14.5 [9.9, 19.1] | (+2.1 [-0.2, 4.4]) | +2.9 [-0.0, 5.8] | +19.9 [10.4, 29.4] |  | +0.3 [-2.8, 3.3] | play | 68% | 15% | on cardSpent> block |
| bourbon | +9.3 [2.5, 16.0] | (+1.6 [-0.3, 3.5]) | +1.2 [-6.7, 9.1] | +20.4 [14.6, 26.3] |  | +3.8 [-4.1, 11.6] | play | 66% | 4% | drink, gainEnergy |
| coffee_royale | +8.9 [2.9, 14.9] | (+0.8 [-0.7, 2.4]) | +0.3 [-3.3, 3.8] | +14.8 [7.2, 22.5] |  | -0.7 [-3.5, 2.1] | play | 89% | 2% | draw, drink, gainEnergy, scry |
| rainy_day_fund | +7.2 [3.0, 11.4] | (+0.6 [-1.4, 2.5]) | +2.6 [-0.7, 5.9] | +2.6 [-3.0, 8.3] |  | +1.2 [-2.2, 4.6] | play | 50% | 0% | on turnEnd> block |
| rotgut | +6.8 [0.7, 12.8] | (+0.5 [-1.1, 2.1]) | +5.1 [1.6, 8.5] |  |  |  |  |  |  | drink, gainEnergy, if |
| fire_escape | +6.7 [1.0, 12.4] | (+1.4 [-0.3, 3.1]) | +4.3 [-0.3, 8.9] |  |  |  |  |  |  | block, delay |
| loose_thread | +6.5 [-0.1, 13.1] | -0.3 [-1.5, 0.9] | +4.3 [0.2, 8.4] | -1.6 [-5.5, 2.3] | +8.4 [1.4, 15.3] | +10.3 [1.4, 19.2] | marks | 9% | 69% | draw, spent> delay, spent> draw |
| bathtub_gin | +6.3 [-1.5, 14.1] | -1.1 [-2.6, 0.3] | +6.6 [1.2, 12.1] |  |  |  |  |  |  | drink, gainEnergy |
| double_cross | +6.1 [-0.9, 13.1] | -1.1 [-2.7, 0.6] | +3.0 [-0.5, 6.5] |  |  |  |  |  |  | damage, if |
| squeeze | +5.9 [-0.4, 12.2] | -1.2 [-3.1, 0.7] | +2.5 [-2.6, 7.6] |  |  |  |  |  |  | applyStatus:exposed, applyStatus:shaken, if |
| everybody_freeze | +5.3 [-0.1, 10.7] | -0.7 [-2.2, 0.8] | +0.1 [-3.6, 3.8] |  |  |  |  |  |  | changeIntent@allEnemies |
| the_fix_is_in | +4.9 [0.4, 9.5] | -1.9 [-4.2, 0.4] | +0.5 [-3.3, 4.3] |  |  |  |  |  |  | always endOfTurnKeep |
| marked_bill | +4.9 [-1.7, 11.5] | -1.0 [-2.9, 0.9] | +2.3 [-0.9, 5.4] | +6.1 [-0.7, 12.9] | +2.8 [-2.1, 7.6] | +5.0 [-1.1, 11.1] | play | 28% | 49% | gainEnergy, if, spent> delay, spent> draw |
| the_long_con | +4.6 [-2.1, 11.3] | -1.0 [-3.0, 1.0] | -2.3 [-8.0, 3.4] |  |  |  |  |  |  | always enemyStatusesStay |
| inside_man | +4.5 [-4.1, 13.1] | -0.6 [-2.5, 1.3] | +0.7 [-3.1, 4.5] |  |  |  |  |  |  | block, gainEnergy, if |
| mind_palace | +4.3 [-1.0, 9.5] | -0.7 [-2.5, 1.1] | -2.8 [-7.6, 2.1] |  |  |  |  |  |  | always hunchThreshold |
| ace_in_the_hole | +3.5 [-2.5, 9.5] | -0.8 [-2.4, 0.9] | +3.4 [-1.4, 8.2] |  |  |  |  |  |  | draw, if |
| cross_reference | +3.3 [-3.7, 10.2] | -0.2 [-1.6, 1.2] | +2.5 [-2.6, 7.6] |  |  |  |  |  |  | draw |
| spit_on_your_hands | +3.1 [-1.0, 7.2] | -1.6 [-4.7, 1.6] | -1.1 [-7.1, 4.9] | -0.8 [-3.2, 1.6] | +7.4 [2.8, 11.9] | +8.1 [-0.1, 16.3] | marks | 29% | 50% | damage, spent> gainGrit |
| knuckle_up | +3.1 [-3.0, 9.2] | -0.1 [-1.2, 0.9] | +6.8 [2.7, 10.8] |  |  |  |  |  |  | gainGrit |
| lateral_thinking | +2.8 [-2.7, 8.3] | -0.3 [-1.9, 1.3] | +1.1 [-3.9, 6.1] |  |  |  |  |  |  | draw, gainEnergy, if |
| applejack | +2.6 [-7.6, 12.9] | -1.6 [-3.2, -0.1] | +5.8 [-6.8, 18.3] |  |  |  |  |  |  | block, drink |
| index_cards | +2.4 [-4.8, 9.5] | -1.2 [-4.5, 2.1] | +0.4 [-3.6, 4.5] | +1.1 [-2.7, 4.8] | +1.8 [-1.6, 5.1] | +10.1 [-0.9, 21.1] | marks | 3% | 59% | block, spent> block |
| smoking_gun | +2.4 [-5.2, 9.9] |  | +5.2 [0.5, 9.9] |  |  |  |  |  |  | damage |
| sleeve_card | +1.1 [-6.7, 8.9] |  | +3.6 [-0.8, 8.0] |  |  |  |  |  |  | block, if |
| inside_job | +1.1 [-6.1, 8.2] |  | +2.4 [-0.9, 5.8] |  |  |  |  |  |  | draw, giveBoth |
| train_of_thought | +1.1 [-6.8, 9.0] |  | +7.9 [-0.8, 16.5] |  |  |  |  |  |  | on hunch> delay, on hunch> draw, on hunch> gainEnergy |
| back_alley_rules | +1.0 [-4.4, 6.4] |  | +5.9 [-0.3, 12.2] |  |  |  |  |  |  | on enemyDefeated> draw, on enemyDefeated> gainEnergy |
| absinthe | +0.7 [-4.1, 5.4] |  | +4.9 [-3.0, 12.7] |  |  |  |  |  |  | draw, drink |
| night_owl | +0.5 [-5.3, 6.3] | -1.3 [-3.1, 0.6] | +0.4 [-3.0, 3.9] | +4.3 [-4.5, 13.0] | +2.4 [-1.9, 6.8] | +1.1 [-5.7, 7.8] | play | 48% | 40% | draw, spent> delay, spent> gainEnergy |
| needle_beer | +0.4 [-5.1, 5.8] |  | +9.1 [3.5, 14.6] |  |  |  |  |  |  | damage, drink |
| bluff | +0.1 [-6.0, 6.3] |  | +2.7 [-2.3, 7.7] |  |  |  |  |  |  | changeIntent |
| sacramental_wine | +0.1 [-4.5, 4.8] |  | +5.4 [0.6, 10.3] |  |  |  |  |  |  | drink, fill, gainEnergy |
| mean_drunk | -0.1 [-5.9, 5.8] |  | +2.9 [-1.9, 7.6] |  |  |  |  |  |  | on drinkPlayed> gainGrit |
| haymaker | -0.2 [-8.4, 8.0] |  | +12.1 [2.2, 22.0] |  |  |  |  |  |  | damage |
| bar_brawl | -0.2 [-10.4, 10.0] |  | +2.9 [-6.0, 11.9] |  |  |  |  |  |  | damage@allEnemies*n |
| sucker_punch | -0.8 [-8.2, 6.6] |  | +3.2 [0.7, 5.7] |  |  |  |  |  |  | applyStatus:exposed, damage*n |
| grease_palm | -0.8 [-6.6, 5.0] |  | +0.4 [-8.0, 8.7] |  |  |  |  |  |  | draw, spendLimit |
| loose_lips | -1.4 [-8.5, 5.6] |  | +6.9 [1.4, 12.5] |  |  |  |  |  |  | applyStatus:shaken@allEnemies |
| pick_the_lock | -1.4 [-7.4, 4.5] |  | +5.4 [0.4, 10.5] |  |  |  |  |  |  | draw, if |
| theory | -1.5 [-7.7, 4.7] | (+1.2 [-0.6, 3.0]) | +6.8 [0.9, 12.8] |  |  |  |  |  |  | damage |
| snap_judgment | -1.6 [-10.0, 6.7] |  | +9.3 [-1.1, 19.6] |  |  |  |  |  |  | gainEnergy |
| rumor_mill | -1.8 [-9.5, 6.0] |  | +6.9 [2.4, 11.5] |  |  |  |  |  |  | applyStatus:exposed@allEnemies, applyStatus:shaken@allEnemies |
| tip_off | -1.8 [-9.4, 5.8] |  | +2.6 [-3.4, 8.5] |  |  |  |  |  |  | draw, topdeck |
| cold_feet | -1.8 [-12.1, 8.4] |  | +1.4 [-3.1, 5.9] |  |  |  |  |  |  | applyStatus:shaken@allEnemies, meter |
| dutch_courage | -1.9 [-7.0, 3.3] |  | +4.9 [0.1, 9.7] |  |  |  |  |  |  | gainGrit |
| under_the_table | -1.9 [-7.5, 3.8] |  | +6.9 [1.6, 12.1] |  |  |  |  |  |  | draw, gainEnergy, spendLimit |
| combination | -1.9 [-8.0, 4.1] |  | +1.3 [-4.0, 6.5] |  |  |  |  |  |  | damage*n |
| closing_in | -2.2 [-6.3, 2.0] |  | +3.4 [-0.7, 7.5] |  |  |  |  |  |  | damage |
| telegraphed | -2.4 [-9.7, 5.0] |  | -0.7 [-2.6, 1.2] |  |  |  |  |  |  | damage*n, if |
| walk_it_off | -2.4 [-8.2, 3.5] |  | +5.1 [0.1, 10.2] |  |  |  |  |  |  | block |
| jimmy | -2.4 [-9.5, 4.7] |  | +4.3 [-0.4, 9.0] |  |  |  |  |  |  | block |
| cheap_shot | -2.8 [-10.4, 4.9] |  | +4.4 [-2.5, 11.2] |  |  |  |  |  |  | applyStatus:bleeding, damage |
| old_partner | -3.1 [-10.6, 4.3] |  | -2.0 [-7.0, 3.0] |  |  |  |  |  |  | on turnEnd> fill |
| every_angle | -3.2 [-11.7, 5.3] |  | +3.5 [-6.6, 13.6] |  |  |  |  |  |  | damage |
| clear_your_head | -3.7 [-9.3, 1.9] |  | +2.4 [-4.8, 9.5] |  |  |  |  |  |  | exhaustFromHand, gainEnergy |
| flurry | -3.9 [-13.5, 5.6] |  | +4.7 [-0.9, 10.3] |  |  |  |  |  |  | damage*n |
| paper_trail | -4.3 [-12.3, 3.8] |  | +2.7 [-0.7, 6.1] |  |  |  |  |  |  | damage |
| process_of_elimination | -4.4 [-11.1, 2.3] |  | +0.0 [0.0, 0.0] |  |  |  |  |  |  | draw, exhaustFromHand |
| case_board | -4.9 [-14.3, 4.6] |  | -0.4 [-7.4, 6.6] |  |  |  |  |  |  | always spendLimitAlways |
| leap_of_logic | -5.1 [-15.0, 4.8] |  | -0.9 [-8.1, 6.4] |  |  |  |  |  |  | fill |
| black_coffee | -5.1 [-10.3, 0.0] |  | +0.1 [-3.8, 3.9] |  |  |  |  |  |  | draw, setDrunk |
| make_the_connection | -5.4 [-11.2, 0.3] |  | -0.4 [-5.5, 4.7] |  |  |  |  |  |  | draw |
| dig_up_dirt | -5.4 [-14.5, 3.6] |  | -2.3 [-11.2, 6.7] |  |  |  |  |  |  | applyStatus:shaken, scry |
| stack_the_deck | -5.5 [-14.9, 3.9] |  | -1.4 [-6.5, 3.7] |  |  |  |  |  |  | scry, topdeck |
| throw_him_out | -5.6 [-13.5, 2.3] |  | +3.9 [-3.5, 11.2] |  |  |  |  |  |  | damage, fill, if |
| stakeout | -5.9 [-11.6, -0.3] |  | -5.9 [-15.5, 3.7] |  |  |  |  |  |  | block |
| brass_tacks | -6.0 [-15.1, 3.1] |  | -1.1 [-7.0, 4.8] |  |  |  |  |  |  | damage, draw, if |
| master_plan | -6.1 [-11.2, -0.9] |  | -5.6 [-15.0, 3.8] |  |  |  |  |  |  | on cardDrawn> setPaired |
| bad_temper | -6.1 [-15.2, 3.0] |  | +3.9 [-1.0, 8.8] |  |  |  |  |  |  | on statusApplied> gainGrit |
| mark | -6.4 [-14.9, 2.2] |  | +8.8 [0.7, 16.8] |  |  |  |  |  |  | applyStatus:bleeding |
| low_blow | -6.6 [-15.9, 2.8] |  | +1.4 [-5.6, 8.5] |  |  |  |  |  |  | applyStatus:exposed, damage |
| crime_scene | -6.7 [-14.4, 1.0] |  | +3.4 [-0.3, 7.2] |  |  |  |  |  |  | draw, scry, topdeck |
| eureka | -6.7 [-11.3, -2.1] |  | +0.1 [-5.4, 5.6] |  |  |  |  |  |  | always hunchBonus |
| long_way_round | -7.0 [-12.2, -1.8] |  | -1.9 [-8.2, 4.4] |  |  |  |  |  |  | on scried> draw |
| mutual_friend | -7.1 [-15.1, 0.9] |  | +9.6 [3.3, 16.0] |  |  |  |  |  |  | applyStatus:bleeding, applyStatus:exposed, applyStatus:shaken |
| deduce | -7.1 [-15.7, 1.6] |  | -1.3 [-11.7, 9.2] |  |  |  |  |  |  | fill |
| night_shift | -7.6 [-15.5, 0.2] |  | +1.1 [-4.2, 6.4] |  |  |  |  |  |  | always drawPerTurn, always spendLimitAlways |
| get_under_his_skin | -7.8 [-16.1, 0.6] |  | +5.6 [0.2, 11.1] |  |  |  |  |  |  | applyStatus:exposed, applyStatus:shaken |
| ahead_of_the_story | -7.9 [-16.2, 0.4] |  | -2.8 [-6.9, 1.3] |  |  |  |  |  |  | always spendFromWindow |
| double_dealing | -8.1 [-14.3, -2.0] |  | +2.1 [-4.6, 8.8] |  |  |  |  |  |  | on cardSpent> fill |
| beat_him_to_it | -8.4 [-17.2, 0.5] |  | -0.8 [-3.1, 1.5] |  |  |  |  |  |  | draw, meter |
| talk_him_down | -8.5 [-19.2, 2.2] |  | +17.9 [8.4, 27.5] |  |  |  |  |  |  | applyStatus:shaken, block |
| second_opinion | -8.5 [-14.3, -2.7] |  | +3.4 [-5.1, 11.8] |  |  |  |  |  |  | draw, fill |
| lucky_break | -8.8 [-16.3, -1.4] |  | +3.6 [0.0, 7.2] |  |  |  |  |  |  | draw |
| crowd_control | -8.9 [-17.7, -0.0] |  | +3.6 [-2.4, 9.5] |  |  |  |  |  |  | block |
| burned_bridges | -9.1 [-15.9, -2.2] |  | +3.4 [-3.0, 9.7] |  |  |  |  |  |  | damage |
| elementary | -9.3 [-16.6, -2.1] |  | -0.8 [-7.0, 5.5] |  |  |  |  |  |  | damage |
| twist_the_knife | -9.4 [-17.1, -1.6] |  | +2.4 [-2.4, 7.1] |  |  |  |  |  |  | applyStatus:shaken, fill, if |
| peephole | -9.4 [-18.4, -0.5] |  | +2.1 [-2.3, 6.4] |  |  |  |  |  |  | scry |
| follow_the_trail | -9.4 [-18.1, -0.8] |  | +2.4 [-5.0, 9.9] |  |  |  |  |  |  | draw |
| cross_check | -9.8 [-18.6, -0.9] |  | -1.0 [-5.1, 3.1] |  |  |  |  |  |  | draw, if, scry |
| iron_jaw | -10.4 [-17.7, -3.2] |  | +6.4 [0.5, 12.3] |  |  |  |  |  |  | block |
| con_artist | -11.5 [-24.9, 1.9] |  | +4.0 [-6.6, 14.6] |  |  |  |  |  |  | on statusApplied> damage@subject |
| off_the_books | -11.8 [-20.3, -3.3] |  | +1.0 [-3.2, 5.2] |  |  |  |  |  |  | fill |
| double_shift | -11.9 [-21.1, -2.7] |  | -0.1 [-5.8, 5.6] |  |  |  |  |  |  | spendLimit |
| shoe_leather | -12.0 [-20.6, -3.4] |  | +2.5 [-6.2, 11.2] | -6.1 [-15.9, 3.7] |  | -7.1 [-14.7, 0.6] | play | 62% | 7% | damage, scry |
| canvass | -12.4 [-23.1, -1.6] |  | +7.6 [-6.8, 21.9] | -3.6 [-16.9, 9.6] |  | -3.6 [-14.6, 7.4] | marks | 35% | 19% | scry |
| eyes_open | -12.6 [-22.0, -3.3] |  | +6.2 [-3.0, 15.4] | -1.4 [-10.5, 7.7] |  | -2.1 [-11.8, 7.6] | play | 25% | 8% | gainEnergy, if, scry |
| dragnet | -13.4 [-21.5, -5.3] |  | +9.3 [0.4, 18.1] | -7.8 [-17.1, 1.6] |  | -4.7 [-11.2, 1.9] | marks | 27% | 10% | damage@allEnemies, scry |

Uses inside the best build:

| card | play | spent text | marks | best use | played | spent |
|---|---|---|---|---|---|---|
| filing_system | +1.8 [0.4, 3.1] |  | -0.3 [-2.0, 1.5] | play | 45% | 32% |
| bourbon | +0.9 [-0.3, 2.0] |  | +0.1 [-0.9, 1.1] | play | 30% | 30% |
| coffee_royale | +2.8 [-0.1, 5.6] |  | +1.1 [-0.4, 2.5] | play | 89% | 5% |
| rainy_day_fund | +3.5 [1.2, 5.8] |  | -0.2 [-1.5, 1.1] | play | 38% | 22% |

Pairs (2 copies of each in the shell): what the two add together, and how much of it is beyond their two values, in HP left and in damage a turn. 20 pairs were read on the working fights; the 12 that multiply most:

| pair | together, HP left | beyond their sum | together, damage a turn | beyond their sum |
|---|---|---|---|---|
| the_fix_is_in + mind_palace | +3.8 [-2.8, 10.4] | -5.4 [-10.9, 0.2] | -0.5 [-2.2, 1.1] | +1.1 [-0.4, 2.5] |
| everybody_freeze + knuckle_up | +8.1 [3.5, 12.7] | -0.3 [-5.5, 4.9] | +3.9 [2.1, 5.6] | +1.0 [-1.1, 3.2] |
| filing_system + loose_thread | +17.0 [11.9, 22.1] | -4.0 [-10.9, 2.9] | +2.1 [0.4, 3.7] | +0.7 [-2.3, 3.7] |
| the_fix_is_in + the_long_con | +5.4 [-0.9, 11.6] | -4.1 [-10.8, 2.6] | -0.1 [-1.7, 1.6] | +0.7 [-1.4, 2.7] |
| bathtub_gin + everybody_freeze | +10.3 [4.5, 16.1] | -1.3 [-9.1, 6.5] | +1.6 [-0.3, 3.5] | +0.5 [-2.1, 3.1] |
| filing_system + mind_palace | +13.8 [7.6, 19.9] | -5.0 [-10.3, 0.3] | -1.7 [-3.0, -0.5] | +0.5 [-1.4, 2.3] |
| filing_system + everybody_freeze | +15.4 [10.4, 20.5] | -4.4 [-10.8, 2.1] | -1.3 [-3.3, 0.6] | +0.3 [-1.9, 2.4] |
| squeeze + knuckle_up | +8.8 [2.5, 15.0] | -0.3 [-9.8, 9.3] | +4.3 [2.2, 6.4] | +0.1 [-3.1, 3.3] |
| filing_system + the_fix_is_in | +13.8 [8.0, 19.5] | -5.7 [-10.9, -0.4] | -0.7 [-1.9, 0.5] | +0.1 [-1.5, 1.6] |
| rotgut + everybody_freeze | +8.9 [2.7, 15.1] | -3.1 [-10.7, 4.4] | +1.6 [-0.4, 3.5] | -0.0 [-3.0, 3.0] |
| fire_escape + loose_thread | +13.4 [7.9, 18.9] | +0.2 [-6.7, 7.1] | +0.1 [-1.4, 1.6] | -0.1 [-2.7, 2.4] |
| everybody_freeze + the_fix_is_in | +5.1 [-3.9, 14.2] | -5.1 [-12.4, 2.2] | -1.3 [-2.7, 0.1] | -0.3 [-1.8, 1.3] |

Relics (added to the shell; to the best build):

| relic | shell | best build | does |
|---|---|---|---|
| matchbook | +11.8 [7.0, 16.6] | +1.5 [0.6, 2.4] | on cardDrawnPaired> block |
| smoked_glasses | +11.1 [7.7, 14.5] | +0.1 [-1.4, 1.6] | always energyPerTurn, always hideIntents |
| retainer | +10.6 [7.3, 13.9] | +0.2 [-1.3, 1.6] | always economy, always energyPerTurn |
| late_hours | +10.6 [7.3, 13.9] | +0.2 [-1.3, 1.6] | always economy, always energyPerTurn |
| thermos | +10.6 [6.5, 14.6] | +0.9 [-0.1, 1.8] | always energyCarry |
| rabbits_foot | +9.4 [5.6, 13.2] | +0.3 [-1.1, 1.6] | on floor> block |
| desk_drawer | +7.7 [1.3, 14.0] | -3.1 [-5.3, -0.8] | always drawPerTurn, always endOfTurnKeep |
| marked_deck | +7.4 [1.4, 13.5] | +3.8 [-0.7, 8.2] | on cardSpent> delay, on cardSpent> draw |
| lamp_pin | +7.4 [0.8, 13.9] |  | always drawPerTurn, always hunchThreshold, always spendLimitAlways |
| gin_mill | +7.3 [1.5, 13.2] |  | always energyPerTurn, on encounterStart> setDrunk |
| lead_pipe | +5.8 [1.4, 10.3] |  | on enemyDefeated> gainGrit |
| sleeve_holdout | +4.6 [-1.4, 10.7] |  | always endOfTurnKeep |
| violin_case | +4.6 [-1.3, 10.4] |  | always energyPerTurn, always spendLimitAlways |
| reading_glasses | +4.1 [-2.1, 10.3] |  | on hunch> block |
| fountain_pen | +3.9 [-1.8, 9.5] |  | on floor> delay, on floor> draw |
| brass_knuckles | +3.3 [-1.0, 7.5] |  | on encounterStart> gainGrit |
| swizzle_stick | +3.0 [-2.0, 8.0] |  | on drinkPlayed> applyStatus:exposed@allEnemies |
| bar_tab | +2.7 [-1.3, 6.7] |  | on drinkPlayed> draw |
| index_box | +2.2 [-2.1, 6.5] |  | on turnStart> giveBoth |
| bellboys_tip | +1.9 [-3.6, 7.5] |  | on turnStart> draw |
| press_card | +1.7 [-4.6, 8.0] |  | on encounterStart> fill |
| union_card | +1.5 [-3.6, 6.6] |  | on turnStart> draw |
| four_dollars | +1.1 [-7.5, 9.7] |  | always economy, on encounterStart> fill |
| ward_bosss_card | +1.0 [-4.8, 6.8] |  | on encounterStart> applyStatus:shaken@allEnemies |
| blank_check | +0.8 [-5.3, 6.9] |  | always spendLimitAlways, on encounterStart> applyStatus:grit@allEnemies |
| loaded_dice | +0.3 [-3.1, 3.7] |  | always floorRule |
| forged_warrant | +0.0 [-5.0, 5.0] |  | on turnStart> changeIntent@allEnemies |
| pawn_ticket | +0.0 [-5.3, 5.3] |  | on turnStart> gainEnergy |
| telephone_slug | -0.3 [-5.5, 4.8] |  | on playerStepFilled> delay, on playerStepFilled> gainEnergy |
| skeleton_key | -0.6 [-6.0, 4.7] |  | on turnStart> spendLimit |
| calling_card | -0.8 [-4.9, 3.3] |  | on encounterStart> applyStatus:exposed@allEnemies |
| getaway_car | -0.8 [-4.6, 2.9] |  | on playerStepFilled> applyStatus:shaken@allEnemies |
| pocket_loupe | -1.3 [-6.9, 4.2] | +0.8 [-0.8, 2.3] | always scryBonus |
| typewriter | -1.4 [-4.5, 1.8] |  | always spendLimitAlways |
| prize_belt | -1.4 [-7.4, 4.5] |  | on enemyDefeated> spendLimit |
| field_glasses | -1.7 [-5.7, 2.3] |  | on scried> damage@allEnemies |
| umbrella | -2.0 [-7.8, 3.8] |  | on encounterStart> block |
| rubber_stamp | -2.6 [-11.6, 6.5] |  | always floorRule |
| mouthguard | -3.0 [-7.8, 1.8] |  | on statusApplied> block |
| little_black_book | -3.1 [-8.5, 2.3] |  | always symbolIsWild |
| switchblade | -3.5 [-8.1, 1.1] |  | on statusApplied> damage@subject |
| rap_sheet | -3.5 [-8.1, 1.1] |  | on turnStart> gainEnergy |
| breath_mints | -3.5 [-8.1, 1.1] |  | on turnEnd> addDrunk |
| iron_liver | -3.5 [-8.1, 1.1] |  | always missPaid |
| hair_of_the_dog | -3.5 [-8.1, 1.1] |  | on drinkPlayed> restoreSymbols |
| rosas_tab | -3.5 [-8.1, 1.1] |  | always deadSpendWild |
| bootleggers_truck | -3.5 [-8.1, 1.1] |  | on cardMissed> damage@allEnemies |
| ashtray | -3.5 [-8.1, 1.1] |  | on turnStart> gainEnergy |
| dime_novel | -3.5 [-8.1, 1.1] |  | on playerStepFilled> heal |
| pawnbrokers_loupe | -3.5 [-8.1, 1.1] |  | always economy |
| forged_library_card | -3.5 [-8.1, 1.1] |  | always economy |
| wanted_poster | -3.5 [-8.1, 1.1] |  | always economy |
| shoeshine_kit | -3.5 [-8.1, 1.1] |  | on caseClosed> heal |
| hip_flask | -3.6 [-8.2, 0.9] |  | always firstDrinkFree |
| flashlight | -4.3 [-9.8, 1.3] |  | on turnEnd> delay, on turnEnd> gainEnergy |
| desk_sergeants_ledger | -18.0 [-27.6, -8.4] |  | always drawPerTurn, always spendLimitAlways |

## (c) Between fights

In the lab, on the best build with no upgrades: every card upgraded is worth +2.9 [0.8, 4.9] a fight; 10 more HP going into each fight is worth +8.6 [7.4, 9.8].

| one upgrade of | worth a fight |
|---|---|
| shot_of_rye | +2.2 [0.1, 4.2] |
| bourbon | +2.2 [0.3, 4.0] |
| fire_escape | +2.1 [0.3, 3.9] |
| coffee_royale | +1.6 [-0.6, 3.8] |
| gumshoe | +1.5 [-0.3, 3.3] |
| rough_up | +1.4 [-0.3, 3.0] |
| case_file | +1.3 [-0.5, 3.1] |
| rainy_day_fund | +1.3 [-0.3, 2.9] |
| filing_system | +1.2 [-0.7, 3.1] |
| theory | +1.1 [-0.8, 2.9] |
| jab | +1.0 [-0.9, 2.9] |
| sweet_talk | +0.9 [-1.0, 2.8] |
| rotgut | +0.9 [-1.5, 3.2] |
| snoop | +0.8 [-1.2, 2.7] |
| duck | +0.4 [-2.1, 3.0] |
| hangover | +0.0 [0.0, 0.0] |

In one unit, on the best build: the best single upgrade (shot_of_rye) +2.2 [0.1, 4.2] in every later fight, the median upgrade +1.2 [-0.7, 3.1]; the best relic (marked_deck) +3.8 [-0.7, 8.2] in every later fight, the median relic +0.3 [-1.1, 1.6]; 10 HP +8.6 [7.4, 9.8] in the one fight it is spent in.

In the shell (2 copies of a card upgraded against not, table in (b)): the mean upgrade is worth +2.9 a fight, the best (talk_him_down) +17.9 [8.4, 27.5], the median (bluff) +2.7 [-2.3, 7.7], and 0 of 100 are worth less than nothing with their interval below zero.

Start cards upgraded (every copy) in the shell:

| card | copies | worth a fight |
|---|---|---|
| case_file | 1 | +6.6 [1.5, 11.8] |
| duck | 2 | +3.1 [-2.0, 8.3] |
| shot_of_rye | 1 | +2.6 [-3.2, 8.4] |
| jab | 2 | +2.3 [-2.8, 7.5] |
| rough_up | 1 | +1.0 [-4.2, 6.2] |
| sweet_talk | 1 | +0.9 [-1.7, 3.4] |
| gumshoe | 1 | +0.1 [-4.0, 4.1] |
| snoop | 2 | -7.9 [-17.8, 2.0] |

Whole runs. The reference player survives the act in 85% of 200 runs (deaths: sorkins_vault 5, big_sals_back_office 2, the_ledger_cage 16, sorkin_writes_everything_down 1, the_roofs 3, wine_cellar 2, ninth_street_shakedown 1, twelve_dollars_and_a_watch 1). Each kind of action below was forced on the same seeds, against the reference's own choices: on (always when it is legal, or instead of its sibling choices whenever the reference picked one of them) and never. Survival is in points. Later value: the build the run leaves, on sorkins_vault, twelve_dollars_and_a_watch, the_roofs with every enemy's HP times 1.5; a dead run counts -28.

| action | on offer | reference takes | forced on | survival | HP at the end | later value | never: survival | HP at the end | later value |
|---|---|---|---|---|---|---|---|---|---|
| takeCard | 1567 | 90% |  |  |  |  | -65.0 [-80.3, -49.7] | -26.3 [-31.7, -20.9] | -27.3 [-35.1, -19.4] |
| skipCard | 1567 | 10% |  |  |  |  | +2.5 [-2.5, 7.5] | +0.8 [-1.8, 3.5] | +0.7 [-2.4, 3.7] |
| follow:elite | 1434 | 1% | instead | -42.5 [-62.6, -22.4] | -15.2 [-23.0, -7.3] | -11.4 [-21.6, -1.2] | +2.5 [-2.5, 7.5] | +0.8 [-0.5, 2.2] | +1.4 [-1.1, 4.0] |
| follow:pool | 1382 | 43% | instead | -5.0 [-19.2, 9.2] | -2.3 [-6.7, 2.2] | -2.8 [-9.2, 3.6] | -30.0 [-49.2, -10.8] | -11.8 [-19.3, -4.3] | -6.7 [-15.6, 2.3] |
| follow:midpoint | 909 | 13% | instead | -20.0 [-36.3, -3.7] | -8.9 [-14.7, -3.2] | -3.9 [-11.9, 4.0] | +5.0 [-9.2, 19.2] | +2.3 [-3.9, 8.4] | -1.5 [-7.9, 4.8] |
| offDuty:rest | 810 | 36% | instead | -32.5 [-49.1, -15.9] | -12.6 [-19.1, -6.2] | -19.1 [-26.4, -11.7] | -17.5 [-31.6, -3.4] | -9.7 [-14.2, -5.2] | -3.6 [-10.9, 3.8] |
| offDuty:study | 810 | 31% | instead | -25.0 [-43.6, -6.4] | -9.9 [-16.7, -3.1] | -6.4 [-16.0, 3.3] | -10.0 [-22.0, 2.0] | -3.6 [-8.9, 1.6] | -7.0 [-13.6, -0.3] |
| offDuty:fence | 810 | 31% | instead | -37.5 [-54.6, -20.4] | -16.7 [-22.0, -11.4] | -17.9 [-24.9, -10.9] | -7.5 [-22.5, 7.5] | -0.9 [-7.3, 5.4] | -5.8 [-12.5, 0.9] |
| follow:followUp | 471 | 6% | instead | +7.5 [-0.9, 15.9] | +3.7 [0.7, 6.6] | +0.8 [-3.3, 4.9] | -2.5 [-7.5, 2.5] | -0.8 [-3.2, 1.6] | -0.2 [-4.1, 3.6] |
| buyCard | 467 | 46% | always | -5.0 [-19.2, 9.2] | -1.9 [-8.1, 4.4] | -5.7 [-12.8, 1.4] | -32.5 [-49.1, -15.9] | -15.8 [-21.4, -10.1] | -14.3 [-21.7, -6.9] |
| leaveFence | 467 | 11% | always | -55.0 [-70.9, -39.1] | -22.3 [-28.0, -16.7] | -24.9 [-31.6, -18.1] | +2.5 [-2.5, 7.5] | +1.8 [0.2, 3.3] | +2.4 [-0.1, 4.8] |
| upgrade | 249 | 100% |  |  |  |  | -20.0 [-32.8, -7.2] | -8.1 [-12.7, -3.4] | -12.2 [-18.2, -6.1] |
| finishStudy | 249 | 0% |  |  |  |  |  |  |  |
| removeCard | 203 | 100% |  |  |  |  | -10.0 [-24.0, 4.0] | -4.0 [-9.8, 1.8] | -7.1 [-14.3, 0.1] |
| follow:street | 138 | 30% | instead | +0.0 [0.0, 0.0] | -0.3 [-2.4, 1.9] | +1.0 [-1.5, 3.5] | -5.0 [-12.0, 2.0] | -1.9 [-4.4, 0.6] | -1.2 [-4.2, 1.9] |

## (e) The reference player against the strongest line

In the lab the reference player's median build (of 16, as it enters its last fight) is worth 32.2 a fight; the best build found is worth 53.7.

The tool's line as a whole-run player (its card, relic and upgrade values in place of the reference's draft; pilot: {"bot":"t2"}; rules: none; forced: nothing) on 40 seeds neither saw: survival 70% against 73% (-2.5 [-19.3, 14.3] points), HP at the end -0.8 [-7.8, 6.3], later value -1.8 [-9.6, 6.0].

| decision | the reference | the strongest line | worth |
|---|---|---|---|
| card reward: rotgut | takes it at 45% of 78 offers | takes it | +1.2 HP a fight a copy |
| card reward: loose_thread | takes it at 3% of 32 offers | takes it | +0.8 HP a fight a copy |
| card reward: squeeze | takes it at 27% of 26 offers | takes it | +0.6 HP a fight a copy |
| card reward: the_fix_is_in | takes it at 0% of 34 offers | takes it | +0.6 HP a fight a copy |
| in a fight: loose_thread | plays it 0% and spends it 100% of the times it is drawn | spends it for its text | +7.1 [2.6, 11.6] n=32 HP a fight |
| in a fight: spit_on_your_hands | plays it 29% and spends it 60% of the times it is drawn | spends it for its text | +4.8 [2.3, 7.4] n=64 HP a fight |
| upgrade: needle_beer | takes it at 0% of 32 offers | upgrades it first | +3.1 HP a fight |
| upgrade: rumor_mill | takes it at 0% of 33 offers | upgrades it first | +2.8 HP a fight |
| the build: cards with gainEnergy | 2.1 on average | 6 | the best build is worth 21.5 HP a fight more than the reference's median build |
| the build: cards with drink | 2.8 on average | 6 | the best build is worth 21.5 HP a fight more than the reference's median build |
| the build: cards with scry | 0.4 on average | 3 | the best build is worth 21.5 HP a fight more than the reference's median build |
| the build: cards with on cardSpent> block | 0.0 on average | 2 | the best build is worth 21.5 HP a fight more than the reference's median build |
| the build: cards with draw | 2.3 on average | 4 | the best build is worth 21.5 HP a fight more than the reference's median build |
| the build: cards with on turnEnd> block | 0.3 on average | 2 | the best build is worth 21.5 HP a fight more than the reference's median build |

## The pilot

Every number of the pilot's leaf was doubled and halved on a few fights of the shell; the third that moved the result most were then stepped up to four times each way on the working fights (87 arms in all). 1 moves won on the working fights; together +4.2 [0.0, 8.3], on the held-out fights +0.4 [-1.3, 2.0]: not adopted.

| number | from | to | worth a fight |
|---|---|---|---|
| pacePlayed | 0.6 | 1.2 | +4.2 [0.0, 8.3] |

The ladder, on the held-out fights (the shell):

| pilot | value | wins | against the pilot before | ms a fight |
|---|---|---|---|---|
| the pilot before | 32.1 | 100% |  |  |
| one play at a time | 24.8 | 97% | -7.3 [-12.5, -2.0] | 43 |
| twice the beam, three times the nodes | 34.9 | 100% | +2.9 [-0.4, 6.1] | 573 |
| four rollouts to the end at each turn | 38.0 | 100% | +5.9 [2.6, 9.3] | 3382 |

## Regret of the pilot

30 turn-start positions from the gauntlet fights of the shell. Judge: the pilot's search with 4 times the beam and 16 times the nodes; its 3 best different plans, the pilot's own, and the pilot's plays ended with up to 3 other spends, each played to the end of the fight on 12 re-drawn worlds with the pilot carrying on; the best is chosen on half of the worlds and its lead read on the other half. Mean regret +0.8 [-0.3, 1.9] HP a turn; the judge chose another plan at 14 positions; 4 positions over 3.

| cards in hand carry | mean regret |
|---|---|
| scry | +4.6 [-4.3, 13.5] |
| on turnEnd> block | +2.3 [-1.9, 6.6] |
| topdeck | +2.1 [-0.4, 4.7] |
| spent> block | +1.6 [-0.9, 4.0] |
| (no face) | +1.0 [-2.3, 4.4] |
| damage | +0.8 [-0.3, 2.0] |
| block | +0.8 [-0.3, 2.0] |
| draw | +0.7 [-0.7, 2.1] |
| applyStatus:exposed | +0.7 [-0.5, 1.9] |
| damage*n | +0.5 [-2.4, 3.5] |

| the better plan | positions | mean lead |
|---|---|---|
| -play gumshoe | 2 | 6.9 |
| +play duck | 4 | 3.1 |
| +spend gumshoe | 1 | 12.2 |
| +spend index_cards | 1 | 12.2 |
| -play crime_scene | 1 | 12.2 |
| -play sucker_punch | 2 | 3.5 |
| +spend sucker_punch | 1 | 5.5 |
| -play jab | 2 | 2.6 |
| +play rainy_day_fund | 1 | 4.2 |
| +spend tip_off | 1 | 3.8 |
| -spend duck | 1 | 3.8 |
| +play gumshoe | 2 | 1.6 |

## Cost

2.8 minutes on 4 workers; 10.0 thread-minutes; 896 lab fights played (and 13295 read from an earlier, stopped run's results, in none of these times). By stage (thread-minutes): reference runs 0.0; forced whole runs 0.0; the shell 0.0; card values in the shell 0.0; upgrade values 0.0; uses 0.0; pairs 0.0; relics in the shell 0.0; findings in the shell confirmed 0.0; build search 0.0; best builds confirmed 0.0; the horizon 0.8; the search's best build read card by card 0.0; one step further 0.0; the best build taken apart 0.0; the pilot refit 5.8; findings confirmed 0.0; whole runs 0.0; regret 3.4.
