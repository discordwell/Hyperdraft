# Pelagic, build 719ddd158: the strongest player's decks as each fight opened

Thirty runs of 23 December on Hard by the strongest test player on the build 719ddd158 (`--bot t2 --route bold`), on starts 2000003 and every seventh seed after it. It sees only what a player sees. 16 of the 30 were won. All hard hunts of Act 3 follow in `act3-hard.jsonl`, one a line, with the deck, the keepsakes and the health she came with and left with.

A line a run: `seed`, `result`, `act`, `fights`; a fight: `act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics` and `deck` as it opens, then `left` (0: it ended the run), `turns`, `won`; `toHits`, `pastBlock` and `healed` say how the health went where they were written: to hits, to a loss Block does not stop, and what came back. In a deck `+` is a better card.

| player | runs | won | lost in act 1, 2, 3 |
|---|---|---|---|
| the strongest test player, going boldly over the map (`bold.jsonl`) | 30 | 16 | 1, 8, 5 |

## The rooms asked for

| room | met | ended | health in | cost | to hits | to what Block does not stop | turns |
|---|---|---|---|---|---|---|---|
| Four Ribbons | 9 | 0 | 70 | 17.8 | 21.0 | 0.0 | 7.0 |
| One Breath | 4 | 0 | 76 | 17.2 | 17.2 | 0.0 | 7.0 |

To hits and to what Block does not stop are known of 502 of the 502 fights, so the two need not add up to the cost. Over all of them:

| kind of room | fights | to hits | to what Block does not stop | of that, to end the fight on turn 1 |
|---|---|---|---|---|
| ordinary | 307 | 2071 | 0 | 0 |
| hard | 121 | 1528 | 0 | 0 |
| last | 74 | 1514 | 0 | 0 |

## Four Ribbons

9 met it; came with 70 of 81 health, left with 52, in 7.0 turns; ended 0; 27 cards, 9.7 of them better, 8.0 trophies, 223 money; 21.0 health to hits and 0.0 to what Block does not stop a fight (9 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the strongest test player, going boldly over the map | 2000087 | 79, 21 | 58, 0 | 9 | 375 | whale_tooth, bright_pebble, silkys_tooth, pumice, jar_of_stings, rolled_up_arm | elephant_seal, giant_squid, giant_tube_worm+, goatfish+, grouper+, herring_ball, immortal_jelly, mauve_stinger+, 2 nip, 3 rockfish+, scraps, sea_nettle+, silt, 2 source_drift, 2 source_glow, 3 source_heat, the_feast, the_feast+, ventworm+, what_falls, 2 wreckfish |
| the strongest test player, going boldly over the map | 2000164 | 80, 29 | 51, 0 | 7 | 295 | rusty_bell, tide_table, bill_chip, cracked_stone, sea_glass, kettle, rolled_up_arm | beaked_whale, black_swallower, eelpout, flashlight_fish, giant_squid, goatfish+, grouper+, 2 nip, ocean_sunfish, 2 rockfish, rockfish+, scraps, sea_nettle+, silt, snipe_eel+, 2 source_drift, 3 source_glow, 2 source_heat, strawberry_squid+, ventworm+, 2 wreckfish |
| the strongest test player, going boldly over the map | 2000178 | 51, 24 | 37, 0 | 8 | 615 | rusty_bell, squirt, whale_tooth, rib_cage, silkys_tooth, sea_glass, message_in_a_bottle, tide_table, rolled_up_arm, sailors_ledger, whale_rib | goatfish, grenadier, krill+, 2 nip, 3 rockfish+, scraps, silt, 3 source_drift, 3 source_glow, source_heat, sperm_whale+, vent_skate, viperfish, what_falls, 2 wreckfish |
| the strongest test player, going boldly over the map | 2000199 | 56, 47 | 19, 0 | 8 | 370 | sailors_ledger, mooring_rope, crossed_spines, silkys_tooth, ambergris, rolled_up_arm, jar_of_stings | cough_it_up, giant_oarfish+, goatfish+, grouper+, mauve_stinger, nip, pearlfish, pelican_eel, 3 rockfish+, scald_them, scraps, silt, snipe_eel+, 3 source_drift, 3 source_glow, source_heat, the_bloom, 2 wreckfish+ |
| the strongest test player, going boldly over the map | 2000045 | 80, 72 | 8, 0 | 6 | 15 | pearl_shell, loose_spine, silkys_tooth, jar_of_stings, inkwell, rolled_up_arm | 2 coelacanth+, elephant_seal, giant_squid, goatfish+, grouper+, jelly_bloom+, krill+, leatherback, nip, ocean_sunfish, 2 rockfish, rockfish+, salp+, scraps, silt, 2 source_drift, 3 source_glow, 2 source_heat, upwelling, vent_skate+, wreckfish, wreckfish+ |
| the strongest test player, going boldly over the map | 2000185 | 80, 77 | 12, 0 | 6 | 170 | fishing_float, lunch_tin, silkys_tooth, whale_rib, rib_cage, sailors_ledger, rolled_up_arm, hollow_stone, manganese_heart | beaked_whale, giant_squid, giant_tube_worm+, goatfish+, grouper+, jelly_bloom+, leatherback, lions_mane, 2 nip, ocean_sunfish, opah+, 2 rockfish+, scald_them+, scraps+, sea_nettle, silt, source_drift, 2 source_glow, 4 source_heat, the_feast, ventworm+, 2 wreckfish+ |
| the strongest test player, going boldly over the map | 2000108 | 76, 74 | 2, 0 | 7 | 45 | message_in_a_bottle, loose_spine, bill_chip, mooring_rope, lunch_tin, spiny_shell, cracked_stone, glims_rod, sea_glass, mussel_shell | false_bottom+, giant_oarfish+, giant_tube_worm+, goatfish+, grouper+, immortal_jelly, leatherback, nip, ocean_sunfish+, 3 rockfish+, scraps, silt, 3 source_drift, source_glow, 3 source_heat, the_feast+, vent_skate+, 2 ventworm+, wreckfish, wreckfish+ |
| the strongest test player, going boldly over the map | 2000122 | 55, 53 | 2, 0 | 5 | 65 | bright_pebble, picked_bones, spiny_shell, silkys_tooth, hollow_stone, bit_of_amber, twin_pearl, rolled_up_arm, rusty_bell, moon_snail_collar | 2 beaked_whale, carve_the_marrow, giant_larvacean, goatfish+, grouper+, megamouth+, nip, 3 rockfish+, salp+, scraps, silt, 4 source_drift, 2 source_glow, source_heat, tongue_louse, ventworm+, wreckfish, wreckfish+ |
| the strongest test player, going boldly over the map | 2000003 | 75, 75 | 0, 0 | 7 | 60 | bit_of_amber, silkys_tooth, ambergris, squid_pen, glims_rod, squirt | deep_mantis_shrimp, goatfish+, grouper+, herring_ball+, jelly_bloom+, leatherback, 2 nip, 3 rockfish+, scraps, silt, sixgill_shark+, 2 source_drift, 2 source_glow, 3 source_heat, vent_skate, what_falls+, 2 wreckfish+ |

## One Breath

4 met it; came with 76 of 80 health, left with 58, in 7.0 turns; ended 0; 26 cards, 10.0 of them better, 7.5 trophies, 188 money; 17.2 health to hits and 0.0 to what Block does not stop a fight (4 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the strongest test player, going boldly over the map | 2000017 | 75, 42 | 33, 0 | 7 | 375 | picked_bones, rib_cage, kettle, bill_chip, ambergris, music_box, jar_of_stings, glims_rod, egg_case | 2 elephant_seal, 2 giant_oarfish+, goatfish+, grouper+, 2 nip, 2 rockfish, rockfish+, scraps, silt, 4 source_drift, source_glow, 2 source_heat, trench_amphipod+, tripod_fish+, wreckfish, wreckfish+ |
| the strongest test player, going boldly over the map | 2000073 | 67, 38 | 29, 0 | 7 | 330 | twin_pearl, bill_chip, tide_table, hollow_stone, ambergris, rolled_up_arm | feather_star, 2 giant_squid, goatfish+, grouper+, immortal_jelly, lions_mane, mauve_stinger, 2 nip, 3 rockfish+, scraps, 2 sea_nettle+, silt, source_drift, 2 source_glow, 3 source_heat, ventworm+, warm_shallows, 2 wreckfish+ |
| the strongest test player, going boldly over the map | 2000157 | 80, 76 | 4, 0 | 7 | 5 | crab_claw, cracked_jar, picked_bones, kettle, silkys_tooth, ambergris, rolled_up_arm, ships_bell, hollow_stone | coelacanth+, giant_oarfish, giant_tube_worm+, goatfish+, grouper+, leatherback, lions_mane, nautilus, nine_brains+, nip, 2 rockfish, rockfish+, scald_them+, scraps, settle, silt, snipe_eel+, 3 source_drift, 2 source_glow, 2 source_heat, sperm_whale, what_falls, wreckfish, wreckfish+ |
| the strongest test player, going boldly over the map | 2000010 | 80, 77 | 3, 0 | 7 | 40 | cracked_jar, barnacles, silkys_tooth, fishing_float, rolled_up_arm, cork | coelacanth+, elephant_seal, goatfish+, grouper+, nip, nip+, ocean_sunfish, orange_roughy+, 3 rockfish+, scald_them, scraps+, silt, 2 source_drift, 2 source_glow, 3 source_heat, 2 ventworm+, 2 wreckfish+ |

## Every room

| act | room | tier | met | came with | cost | to hits | to what Block does not stop | turns | ended |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Broadbill | boss | 10 | 67 | 9.0 | 10.0 | 0.0 | 7.2 | 0 |
| 1 | Gloves | boss | 19 | 67 | 7.7 | 9.1 | 0.0 | 6.7 | 0 |
| 1 | The Closing Ring | elite | 9 | 71 | 16.1 | 16.1 | 0.0 | 8.9 | 1 |
| 1 | Mind the Tail | elite | 11 | 71 | 7.9 | 7.9 | 0.0 | 8.7 | 0 |
| 1 | Carmine's Biggest | elite | 12 | 71 | 6.7 | 6.8 | 0.0 | 7.3 | 0 |
| 1 | Blue Shark | elite | 12 | 73 | 5.0 | 5.0 | 0.0 | 7.8 | 0 |
| 1 | The Long One | elite | 8 | 71 | 4.4 | 5.6 | 0.0 | 7.6 | 0 |
| 1 | From Above | normal | 13 | 72 | 4.8 | 4.8 | 0.0 | 7.4 | 0 |
| 1 | A Curtain of Threads | normal | 13 | 71 | 4.6 | 4.6 | 0.0 | 6.4 | 0 |
| 1 | Stragglers | normal | 18 | 75 | 4.3 | 4.3 | 0.0 | 6.5 | 0 |
| 1 | A Mouthful of Fangs | normal | 23 | 74 | 3.8 | 4.3 | 0.0 | 6.6 | 0 |
| 1 | I Counted Six | normal | 19 | 70 | 3.2 | 3.3 | 0.0 | 5.8 | 0 |
| 1 | From Underneath | normal | 18 | 73 | 2.9 | 3.1 | 0.0 | 6.6 | 0 |
| 1 | It Eats Anything | normal | 12 | 72 | 2.0 | 2.0 | 0.0 | 6.5 | 0 |
| 2 | Mother Holdfast | boss | 18 | 63 | 23.1 | 25.7 | 0.0 | 7.4 | 3 |
| 2 | Auntie Glim | boss | 8 | 60 | 23.0 | 23.0 | 0.0 | 7.1 | 2 |
| 2 | Somebody's Inside | elite | 9 | 69 | 23.9 | 26.1 | 0.0 | 6.2 | 1 |
| 2 | Fangtooth | elite | 10 | 67 | 22.9 | 24.9 | 0.0 | 7.3 | 1 |
| 2 | A Red Light | elite | 7 | 73 | 9.1 | 11.9 | 0.0 | 5.3 | 0 |
| 2 | How Much Bigger? | elite | 6 | 75 | 9.0 | 11.2 | 0.0 | 5.0 | 0 |
| 2 | The Long Arms | elite | 9 | 68 | 8.8 | 10.7 | 0.0 | 6.6 | 0 |
| 2 | Cold Squid | normal | 15 | 69 | 12.4 | 13.3 | 0.0 | 5.3 | 1 |
| 2 | Round Holes | normal | 15 | 71 | 10.7 | 11.5 | 0.0 | 5.3 | 0 |
| 2 | A Little Lamp | normal | 16 | 66 | 9.5 | 10.6 | 0.0 | 5.0 | 0 |
| 2 | One Long Run | normal | 18 | 72 | 7.4 | 8.6 | 0.0 | 5.6 | 0 |
| 2 | A Sea Serpent | normal | 10 | 75 | 4.8 | 4.8 | 0.0 | 5.1 | 0 |
| 2 | Don't Wake It | normal | 16 | 69 | 4.4 | 6.0 | 0.0 | 6.5 | 0 |
| 2 | Teeth That Don't Fit | normal | 15 | 70 | 4.4 | 5.8 | 0.0 | 5.1 | 0 |
| 3 | Carmine | boss | 19 | 68 | 29.3 | 31.3 | 0.0 | 7.6 | 3 |
| 3 | Four Ribbons | elite | 9 | 70 | 17.8 | 21.0 | 0.0 | 7.0 | 0 |
| 3 | One Breath | elite | 4 | 76 | 17.2 | 17.2 | 0.0 | 7.0 | 0 |
| 3 | Long Legs | elite | 2 | 80 | 10.5 | 10.5 | 0.0 | 5.5 | 0 |
| 3 | The One That Hasn't Eaten | elite | 7 | 68 | 8.0 | 8.1 | 0.0 | 5.7 | 0 |
| 3 | Eleven Arms | elite | 6 | 72 | 6.0 | 7.3 | 0.0 | 7.0 | 0 |
| 3 | They're Not Waving | normal | 14 | 74 | 16.6 | 18.9 | 0.0 | 5.4 | 0 |
| 3 | Hagfish | normal | 13 | 77 | 16.0 | 16.5 | 0.0 | 5.5 | 1 |
| 3 | It's Carrying Something | normal | 11 | 66 | 6.1 | 8.2 | 0.0 | 6.0 | 0 |
| 3 | Shell and Legs | normal | 12 | 65 | 3.7 | 6.3 | 0.0 | 5.6 | 1 |
| 3 | They Can Smell It | normal | 12 | 71 | 1.7 | 2.3 | 0.0 | 5.3 | 0 |
| 3 | Frozen Squid | normal | 12 | 70 | 0.7 | 1.0 | 0.0 | 4.5 | 0 |
| 3 | Something in the Mud | normal | 12 | 68 | -0.2 | 1.5 | 0.0 | 4.2 | 0 |
