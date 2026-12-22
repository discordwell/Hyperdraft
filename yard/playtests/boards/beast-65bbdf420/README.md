# The Beast, build 65bbdf420: what each run held as each fight opened

Runs of 22 December on Hard by test players that see only what a player sees, played again with the same moves to write down what each run holds as each fight opens. The six kinds are the strongest player held to one kind of deck. The runs that met The Front Gate were written first, so while some are still to come this folder holds more of the long runs than the whole does. `turns.jsonl` holds The Front Gate, O-5 and The Mask a line a fight and in it an entry a turn: `hp` and `foes` as the turn begins, `intents` (what each foe means to do, by its id), `plays`, `dealt`, `block` as the turn ends, `took` (health lost by cause: `hits`, or `bleeding`, which is a held door), `absorbed` (what Block took), `hold` (how the turn was ended).

A line a run: `seed`, `result`, `act`, `fights`; a fight: `act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics` and `deck` as it opens, then `left` (0: it ended the run), `turns`, `won`; `toHits`, `pastBlock` and `healed` say how the health went where they were written: to hits, to a loss Block does not stop (a held door, 2 for each bar short; Bleeding), and what came back. In a deck `+` is a better card.

| player | runs | won | lost in act 1, 2, 3 |
|---|---|---|---|
| the strongest, free choice (`strongest.jsonl`) | 0 | 0 | 0, 0, 0 |
| a person's habits (`habits.jsonl`) | 3 | 0 | 0, 0, 3 |
| Creeped Out forced (`dread.jsonl`) | 1 | 0 | 0, 1, 0 |
| the Crowd forced (`crowd.jsonl`) | 0 | 0 | 0, 0, 0 |
| the Show forced (`show.jsonl`) | 1 | 1 | 0, 0, 0 |
| the Volume forced (`volume.jsonl`) | 2 | 0 | 0, 0, 2 |
| Bars forced (`build.jsonl`) | 2 | 1 | 0, 0, 1 |
| the Giveaway forced (`giveaway.jsonl`) | 2 | 1 | 0, 0, 1 |

## The rooms asked for

| room | met | ended | health in | cost | to hits | to held doors | turns |
|---|---|---|---|---|---|---|---|
| The Front Gate | 10 | 7 | 48 | 34.4 | 34.0 | 0.4 | 7.1 |
| O-5 | 10 | 0 | 63 | 26.7 | 21.5 | 5.2 | 6.5 |
| The Mask | 3 | 0 | 50 | 27.0 | 24.3 | 2.7 | 5.7 |
| First One Out | 10 | 0 | 62 | 23.7 | 9.1 | 14.6 | 2.3 |
| The Loading Dock | 4 | 0 | 68 | 8.5 | 3.5 | 5.0 | 1.5 |
| Loose Dogs | 6 | 0 | 66 | 1.2 | 1.2 | 0.0 | 1.5 |
| Over the Fence | 9 | 0 | 65 | 2.4 | 1.6 | 0.9 | 2.4 |
| The Machine Room | 4 | 0 | 60 | 10.5 | 10.5 | 0.0 | 5.0 |
| Hard to Destroy | 3 | 0 | 59 | 11.0 | 8.3 | 2.7 | 7.7 |
| One to One | 5 | 0 | 56 | 23.6 | 15.6 | 8.0 | 5.4 |

To hits and to held doors are known of 243 of the 244 fights, so the two need not add up to the cost. Over all of them:

| kind of room | fights | to hits | to held doors | of that, to end the fight on turn 1 |
|---|---|---|---|---|
| ordinary | 179 | 363 | 844 | 420 |
| hard | 33 | 321 | 178 | 0 |
| last | 31 | 670 | 118 | 0 |

## The Front Gate

10 met it; came with 48 of 70 health, left with 14, in 7.1 turns; ended 7; 31 cards, 8.4 of them better, 11.7 trophies, 109 money; 34.0 health to hits and 0.4 to held doors a fight (10 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Giveaway forced | 2000073 | 51, **ended** | 47, 4 | 5 | 87 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car, chalk, creepy_doll, teleprompter, night_light, ring_light | bargain_bin, buffering, dont_flinch, double_take, 2 duck, encore, head_count, hello, hundred_days, jump_scare, 2 last_to_leave, lose_count, 2 never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |
| a person's habits | 2000080 | 47, **ended** | 47, 0 | 8 | 206 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk, found_footage, sticky_note, tally_wall | bargain_bin, bet_i_can+, big_reveal, bring_friend+, buffering, cage_match, cool_down, dont_flinch, 2 duck, ghost_story+, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count+, 3 put_up_bars, 2 scaffolding+, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| the Volume forced | 2000101 | 44, **ended** | 44, 0 | 6 | 21 | clipboard, studio_audience, seekers_lamp, hard_hat, gift_bag, sticky_note, found_footage, turnstile, mixed_bag, folding_chairs | 2 air_horn, buffering, bury_tape, 2 dont_flinch, 2 duck, 3 encore, ghost_story, got_you, hello, hold_still, jump_scare, mic_drop, 3 put_up_bars, short_circuit, slam, 2 speaker_stack, 2 stage_dive, steel_bars, surprise, 3 surprise+, take_cover |
| Bars forced | 2000073 | 43, **ended** | 43, 0 | 9 | 170 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car, chalk, creepy_doll, ring_light | behind, buffering, dont_flinch, double_take, 2 duck, encore, hello, house+, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo+, prize, 3 put_up_bars, quiet_set, slam, steel_bars, 4 surprise+ |
| a person's habits | 2000059 | 36, **ended** | 36, 0 | 8 | 78 | clipboard, prop_box, donation_box, clown_car, biscuit, laugh_track, boombox, seekers_lamp, spare_key, must_go, clicker, gift_bag, toolbox, double, foam_finger | air_horn, buffering, cage_match, 3 cardboard_box, domino, dont_flinch, 2 duck, encore, found_you, gift_card, giveaway, hello, jump_scare+, make_noise+, musical_chairs+, over_shoulder+, 3 prize+, 3 put_up_bars, selfie+, 4 surprise+, 2 take_cover+, warehouse+ |
| the Volume forced | 2000073 | 36, **ended** | 36, 0 | 5 | 21 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, prize_wheel, clown_car, chalk, creepy_doll, teleprompter, ring_light | buffering, double_take, 2 duck, 3 encore, head_count, hello, hundred_days, jump_scare, last_to_leave, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, ringing_ears, slam, 2 stage_dive, steel_bars, surprise, 3 surprise+ |
| a person's habits | 2000199 | 21, **ended** | 21, 0 | 4 | 20 | clipboard, prize_wheel, hard_hat, second_camera, donation_box, bedtime, padlock, clicker, padded, seekers_lamp, gift_bag, confetti, earplugs, echo_chamber | boo+, buffering, bury_tape, cardboard_box, carry_set, 2 check_locks+, domino, 2 double_feature+, 2 duck, 2 flicker+, found_you, hello+, knitted+, last_one+, last_to_leave+, lose_count+, make_noise+, night_terrors+, peekaboo+, pile_in+, 3 put_up_bars, reaction_shot, 4 surprise+, take_cover+, trick_or_treat, unboxing |
| Bars forced | 2000010 | 69, 24 | 45, 0 | 10 | 114 | clipboard, bedtime, ring_light, second_camera, donation_box, sticky_note, echo_chamber, boombox, feedback_loop | behind, buffering, 6 check_locks, deluxe_cage, dont_flinch, 2 duck, found_you, got_you, group_photo, hello, jump_scare, live_stream, 2 over_shoulder, peekaboo, 3 put_up_bars, steel_bars, surprise, 3 surprise+, unboxing |
| the Show forced | 2000052 | 70, 56 | 14, 0 | 9 | 248 | gift_bag, seekers_lamp, reading_glasses, studio_audience, commentary, tally_wall, creepy_doll | buffering, cool_down, 2 dont_flinch, 2 duck, hello, 2 hype_man, last_to_leave, lean_on_it+, like_sub, night_shift, over_shoulder, prize, 3 put_up_bars, 2 reaction_shot, slam, 4 surprise+, take_cover+, thumbnail, unboxing |
| the Giveaway forced | 2000017 | 67, 60 | 7, 0 | 7 | 124 | gift_bag, prize_wheel, chalk, clown_car, reading_glasses, velvet_rope, boombox, seekers_lamp, teleprompter, ring_light, prop_box | 2 bargain_bin, behind, bet_cant+, brace, buffering, 4 bury_tape, dont_flinch, double_dare, double_take, 2 duck, gift_card, hello, lean_on_it+, look_behind, 3 put_up_bars, steel_bars, 4 surprise+, 2 take_cover, winner_takes |

## O-5

10 met it; came with 63 of 70 health, left with 36, in 6.5 turns; ended 0; 25 cards, 6.3 of them better, 7.4 trophies, 61 money; 21.5 health to hits and 5.2 to held doors a fight (10 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Bars forced | 2000010 | 70, 5 | 35, 30 | 6 | 16 | clipboard, bedtime, ring_light, second_camera, donation_box, sticky_note, echo_chamber, boombox | behind, buffering, 2 check_locks, deluxe_cage, 2 duck, found_you, got_you, group_photo, hello, jump_scare, live_stream, 2 over_shoulder, peekaboo, 3 put_up_bars, steel_bars, surprise, 3 surprise+, unboxing |
| the Show forced | 2000052 | 70, 22 | 48, 0 | 14 | 152 | gift_bag, seekers_lamp, reading_glasses, studio_audience | buffering, cool_down, dont_flinch, 2 duck, hello, 2 hype_man, last_to_leave, lean_on_it+, like_sub, night_shift, over_shoulder, prize, 3 put_up_bars, 2 reaction_shot, slam, 4 surprise+, take_cover+ |
| the Volume forced | 2000073 | 70, 30 | 40, 0 | 6 | 12 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, prize_wheel | buffering, double_take, 2 duck, 2 encore, hello, hundred_days, last_to_leave, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, slam, stage_dive, steel_bars, surprise, 3 surprise+ |
| the Volume forced | 2000101 | 68, 30 | 16, 22 | 6 | 58 | clipboard, studio_audience, seekers_lamp, hard_hat, gift_bag, sticky_note | air_horn, buffering, bury_tape, dont_flinch, 2 duck, 3 encore, got_you, hello, hold_still, jump_scare, 3 put_up_bars, short_circuit, slam, speaker_stack, 2 stage_dive, steel_bars, surprise, 3 surprise+, take_cover |
| a person's habits | 2000059 | 47, 12 | 35, 0 | 8 | 182 | clipboard, prop_box, donation_box, clown_car, biscuit, laugh_track, boombox | buffering, cage_match, 2 cardboard_box, dont_flinch, 2 duck, found_you, hello, jump_scare+, make_noise, over_shoulder+, prize+, 3 put_up_bars, 4 surprise+, take_cover, take_cover+, warehouse+ |
| a person's habits | 2000080 | 48, 36 | 12, 0 | 8 | 37 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk | bargain_bin, bet_i_can, bring_friend, buffering, cage_match, cool_down, dont_flinch, 2 duck, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count, 3 put_up_bars, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| Bars forced | 2000073 | 70, 58 | 12, 0 | 7 | 38 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel | behind, buffering, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo, prize, 3 put_up_bars, quiet_set, slam, steel_bars, surprise, 3 surprise+ |
| the Giveaway forced | 2000017 | 70, 60 | 10, 0 | 3 | 44 | gift_bag, prize_wheel, chalk, clown_car, reading_glasses, velvet_rope, boombox | 2 bargain_bin, bet_cant+, buffering, 2 bury_tape, double_dare, double_take, 2 duck, hello, lean_on_it+, look_behind, 3 put_up_bars, steel_bars, 4 surprise+, 2 take_cover, winner_takes |
| the Giveaway forced | 2000073 | 57, 50 | 7, 0 | 4 | 48 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel | bargain_bin, buffering, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |
| a person's habits | 2000199 | 60, 60 | 0, 0 | 3 | 19 | clipboard, prize_wheel, hard_hat, second_camera, donation_box, bedtime, padlock, clicker, padded | boo, buffering, bury_tape, cardboard_box, check_locks+, domino, double_feature+, 2 duck, flicker+, hello+, knitted+, last_one+, last_to_leave+, night_terrors+, peekaboo+, pile_in+, 3 put_up_bars, reaction_shot, 4 surprise+, take_cover+, trick_or_treat |

## The Mask

3 met it; came with 50 of 70 health, left with 23, in 5.7 turns; ended 0; 29 cards, 10.0 of them better, 9.3 trophies, 125 money; 24.3 health to hits and 2.7 to held doors a fight (3 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Bars forced | 2000073 | 57, 6 | 51, 0 | 8 | 130 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car, chalk | behind, buffering, dont_flinch, double_take, 2 duck, encore, hello, house+, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo+, prize, 3 put_up_bars, quiet_set, slam, steel_bars, 4 surprise+ |
| a person's habits | 2000199 | 27, 6 | 21, 0 | 4 | 37 | clipboard, prize_wheel, hard_hat, second_camera, donation_box, bedtime, padlock, clicker, padded, seekers_lamp, gift_bag, confetti | boo, buffering, bury_tape, cardboard_box, 2 check_locks+, domino, 2 double_feature+, 2 duck, flicker, flicker+, found_you, hello+, knitted+, last_one+, last_to_leave+, make_noise+, night_terrors+, peekaboo+, pile_in+, 3 put_up_bars, reaction_shot, 4 surprise+, take_cover+, trick_or_treat, unboxing |
| the Show forced | 2000052 | 67, 58 | 1, 8 | 5 | 207 | gift_bag, seekers_lamp, reading_glasses, studio_audience, commentary, tally_wall | buffering, cool_down, dont_flinch, 2 duck, hello, 2 hype_man, last_to_leave, lean_on_it+, like_sub, night_shift, over_shoulder, prize, 3 put_up_bars, 2 reaction_shot, slam, 4 surprise+, take_cover+, thumbnail, unboxing |

## First One Out

10 met it; came with 62 of 70 health, left with 39, in 2.3 turns; ended 0; 28 cards, 6.9 of them better, 9.7 trophies, 114 money; 9.1 health to hits and 14.6 to held doors a fight (10 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Volume forced | 2000073 | 65, 14 | 7, 44 | 2 | 100 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, prize_wheel, clown_car, chalk | buffering, double_take, 2 duck, 3 encore, hello, hundred_days, last_to_leave, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, ringing_ears, slam, stage_dive, steel_bars, surprise, 3 surprise+ |
| the Giveaway forced | 2000073 | 60, 16 | 0, 44 | 1 | 206 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car, chalk | bargain_bin, buffering, dont_flinch, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |
| a person's habits | 2000199 | 65, 27 | 0, 38 | 1 | 22 | clipboard, prize_wheel, hard_hat, second_camera, donation_box, bedtime, padlock, clicker, padded, seekers_lamp, gift_bag, confetti | boo, buffering, bury_tape, cardboard_box, 2 check_locks+, domino, 2 double_feature+, 2 duck, flicker, flicker+, hello+, knitted+, last_one+, last_to_leave+, make_noise+, night_terrors+, peekaboo+, pile_in+, 3 put_up_bars, reaction_shot, 4 surprise+, take_cover+, trick_or_treat, unboxing |
| Bars forced | 2000010 | 64, 30 | 34, 0 | 3 | 97 | clipboard, bedtime, ring_light, second_camera, donation_box, sticky_note, echo_chamber, boombox, feedback_loop | behind, buffering, 4 check_locks, deluxe_cage, dont_flinch, 2 duck, found_you, got_you, group_photo, hello, jump_scare, live_stream, 2 over_shoulder, peekaboo, 3 put_up_bars, steel_bars, surprise, 3 surprise+, unboxing |
| the Volume forced | 2000101 | 31, 2 | 29, 0 | 4 | 92 | clipboard, studio_audience, seekers_lamp, hard_hat, gift_bag, sticky_note, found_footage, turnstile | air_horn, buffering, bury_tape, dont_flinch, 2 duck, 3 encore, got_you, hello, hold_still, jump_scare, mic_drop, 3 put_up_bars, short_circuit, slam, 2 speaker_stack, 2 stage_dive, steel_bars, surprise, 3 surprise+, take_cover |
| a person's habits | 2000059 | 70, 54 | 0, 16 | 2 | 121 | clipboard, prop_box, donation_box, clown_car, biscuit, laugh_track, boombox, seekers_lamp, spare_key, must_go, clicker | air_horn, buffering, cage_match, 3 cardboard_box, dont_flinch, 2 duck, found_you, giveaway, hello, jump_scare+, make_noise, musical_chairs, over_shoulder+, 2 prize, prize+, 3 put_up_bars, 4 surprise+, take_cover, take_cover+, warehouse+ |
| a person's habits | 2000080 | 70, 57 | 13, 0 | 3 | 141 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk, found_footage, sticky_note | bargain_bin, bet_i_can, bring_friend, buffering, cage_match, cool_down, dont_flinch, 2 duck, ghost_story, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count, 3 put_up_bars, scaffolding, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| the Giveaway forced | 2000017 | 70, 63 | 7, 0 | 2 | 46 | gift_bag, prize_wheel, chalk, clown_car, reading_glasses, velvet_rope, boombox, seekers_lamp, teleprompter, ring_light | 2 bargain_bin, behind, bet_cant+, brace, buffering, 3 bury_tape, double_dare, double_take, 2 duck, gift_card, hello, lean_on_it+, look_behind, 3 put_up_bars, steel_bars, 4 surprise+, 2 take_cover, winner_takes |
| Bars forced | 2000073 | 61, 57 | 0, 4 | 1 | 126 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car, chalk | behind, buffering, dont_flinch, double_take, 2 duck, encore, hello, house+, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo+, prize, 3 put_up_bars, quiet_set, slam, steel_bars, 4 surprise+ |
| the Show forced | 2000052 | 68, 67 | 1, 0 | 4 | 193 | gift_bag, seekers_lamp, reading_glasses, studio_audience, commentary, tally_wall | buffering, cool_down, dont_flinch, 2 duck, hello, 2 hype_man, last_to_leave, lean_on_it+, like_sub, night_shift, over_shoulder, prize, 3 put_up_bars, 2 reaction_shot, slam, 4 surprise+, take_cover+, unboxing |

## The Loading Dock

4 met it; came with 68 of 70 health, left with 59, in 1.5 turns; ended 0; 28 cards, 9.0 of them better, 9.0 trophies, 75 money; 3.5 health to hits and 5.0 to held doors a fight (4 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Volume forced | 2000101 | 66, 46 | 0, 20 | 1 | 79 | clipboard, studio_audience, seekers_lamp, hard_hat, gift_bag, sticky_note, found_footage | air_horn, buffering, bury_tape, dont_flinch, 2 duck, 3 encore, got_you, hello, hold_still, jump_scare, mic_drop, 3 put_up_bars, short_circuit, slam, speaker_stack, 2 stage_dive, steel_bars, surprise, 3 surprise+, take_cover |
| a person's habits | 2000080 | 67, 60 | 7, 0 | 2 | 73 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk, found_footage | bargain_bin, bet_i_can, bring_friend, buffering, cage_match, cool_down, dont_flinch, 2 duck, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count, 3 put_up_bars, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| the Giveaway forced | 2000017 | 69, 62 | 7, 0 | 2 | 92 | gift_bag, prize_wheel, chalk, clown_car, reading_glasses, velvet_rope, boombox, seekers_lamp | 2 bargain_bin, bet_cant+, buffering, 2 bury_tape, double_dare, double_take, 2 duck, hello, lean_on_it+, look_behind, 3 put_up_bars, steel_bars, 4 surprise+, 2 take_cover, winner_takes |
| a person's habits | 2000199 | 69, 69 | 0, 0 | 1 | 56 | clipboard, prize_wheel, hard_hat, second_camera, donation_box, bedtime, padlock, clicker, padded, seekers_lamp | boo, buffering, bury_tape, cardboard_box, check_locks+, domino, double_feature+, 2 duck, flicker+, hello+, knitted+, last_one+, last_to_leave+, make_noise, night_terrors+, peekaboo+, pile_in+, 3 put_up_bars, reaction_shot, 4 surprise+, take_cover+, trick_or_treat |

## Loose Dogs

6 met it; came with 66 of 70 health, left with 64, in 1.5 turns; ended 0; 24 cards, 4.5 of them better, 8.0 trophies, 106 money; 1.2 health to hits and 0.0 to held doors a fight (6 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Show forced | 2000052 | 65, 58 | 7, 0 | 1 | 174 | gift_bag, seekers_lamp, reading_glasses, studio_audience, commentary | buffering, cool_down, dont_flinch, 2 duck, hello, 2 hype_man, last_to_leave, lean_on_it+, like_sub, night_shift, over_shoulder, prize, 3 put_up_bars, 2 reaction_shot, slam, 4 surprise+, take_cover+ |
| a person's habits | 2000059 | 64, 64 | 0, 0 | 2 | 221 | clipboard, prop_box, donation_box, clown_car, biscuit, laugh_track, boombox, seekers_lamp | buffering, cage_match, 2 cardboard_box, dont_flinch, 2 duck, found_you, hello, jump_scare+, make_noise, over_shoulder+, prize+, 3 put_up_bars, 4 surprise+, take_cover, take_cover+, warehouse+ |
| the Volume forced | 2000073 | 66, 66 | 0, 0 | 2 | 39 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, prize_wheel, clown_car | buffering, double_take, 2 duck, 2 encore, hello, hundred_days, last_to_leave, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, slam, stage_dive, steel_bars, surprise, 3 surprise+ |
| Bars forced | 2000010 | 63, 63 | 0, 0 | 1 | 42 | clipboard, bedtime, ring_light, second_camera, donation_box, sticky_note, echo_chamber, boombox, feedback_loop | behind, buffering, 2 check_locks, deluxe_cage, 2 duck, found_you, got_you, group_photo, hello, jump_scare, live_stream, 2 over_shoulder, peekaboo, 3 put_up_bars, steel_bars, surprise, 3 surprise+, unboxing |
| Bars forced | 2000073 | 68, 68 | 0, 0 | 2 | 67 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car | behind, buffering, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo, prize, 3 put_up_bars, quiet_set, slam, steel_bars, surprise, 3 surprise+ |
| the Giveaway forced | 2000073 | 68, 68 | 0, 0 | 1 | 91 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car | bargain_bin, buffering, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |

## Over the Fence

9 met it; came with 65 of 70 health, left with 62, in 2.4 turns; ended 0; 26 cards, 6.7 of them better, 8.6 trophies, 115 money; 1.6 health to hits and 0.9 to held doors a fight (9 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| a person's habits | 2000059 | 64, 56 | 0, 8 | 3 | 228 | clipboard, prop_box, donation_box, clown_car, biscuit, laugh_track, boombox, seekers_lamp | buffering, cage_match, 2 cardboard_box, dont_flinch, 2 duck, found_you, giveaway, hello, jump_scare+, make_noise, over_shoulder+, prize+, 3 put_up_bars, 4 surprise+, take_cover, take_cover+, warehouse+ |
| a person's habits | 2000080 | 64, 57 | 7, 0 | 2 | 101 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk, found_footage | bargain_bin, bet_i_can, bring_friend, buffering, cage_match, cool_down, dont_flinch, 2 duck, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count, 3 put_up_bars, scaffolding, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| the Show forced | 2000052 | 58, 51 | 7, 0 | 3 | 183 | gift_bag, seekers_lamp, reading_glasses, studio_audience, commentary | buffering, cool_down, dont_flinch, 2 duck, hello, 2 hype_man, last_to_leave, lean_on_it+, like_sub, night_shift, over_shoulder, prize, 3 put_up_bars, 2 reaction_shot, slam, 4 surprise+, take_cover+ |
| a person's habits | 2000199 | 69, 69 | 0, 0 | 1 | 84 | clipboard, prize_wheel, hard_hat, second_camera, donation_box, bedtime, padlock, clicker, padded, seekers_lamp | boo, buffering, bury_tape, cardboard_box, check_locks, check_locks+, domino, double_feature+, 2 duck, flicker+, hello+, knitted+, last_one+, last_to_leave+, make_noise, night_terrors+, peekaboo+, pile_in+, 3 put_up_bars, reaction_shot, 4 surprise+, take_cover+, trick_or_treat |
| the Volume forced | 2000073 | 66, 66 | 0, 0 | 3 | 60 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, prize_wheel, clown_car | buffering, double_take, 2 duck, 3 encore, hello, hundred_days, last_to_leave, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, slam, stage_dive, steel_bars, surprise, 3 surprise+ |
| Bars forced | 2000010 | 64, 64 | 0, 0 | 3 | 79 | clipboard, bedtime, ring_light, second_camera, donation_box, sticky_note, echo_chamber, boombox, feedback_loop | behind, buffering, 3 check_locks, deluxe_cage, dont_flinch, 2 duck, found_you, got_you, group_photo, hello, jump_scare, live_stream, 2 over_shoulder, peekaboo, 3 put_up_bars, steel_bars, surprise, 3 surprise+, unboxing |
| Bars forced | 2000073 | 68, 68 | 0, 0 | 2 | 78 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car | behind, buffering, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo, prize, 3 put_up_bars, quiet_set, slam, steel_bars, surprise, 3 surprise+ |
| the Giveaway forced | 2000017 | 62, 62 | 0, 0 | 3 | 101 | gift_bag, prize_wheel, chalk, clown_car, reading_glasses, velvet_rope, boombox, seekers_lamp | 2 bargain_bin, bet_cant+, buffering, 2 bury_tape, double_dare, double_take, 2 duck, hello, lean_on_it+, look_behind, 3 put_up_bars, steel_bars, 4 surprise+, 2 take_cover, winner_takes |
| the Giveaway forced | 2000073 | 68, 68 | 0, 0 | 2 | 120 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car | bargain_bin, buffering, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |

## The Machine Room

4 met it; came with 60 of 70 health, left with 50, in 5.0 turns; ended 0; 27 cards, 5.2 of them better, 9.2 trophies, 116 money; 10.5 health to hits and 0.0 to held doors a fight (4 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Volume forced | 2000073 | 66, 44 | 22, 0 | 6 | 84 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, prize_wheel, clown_car | buffering, double_take, 2 duck, 3 encore, hello, hundred_days, last_to_leave, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, ringing_ears, slam, stage_dive, steel_bars, surprise, 3 surprise+ |
| a person's habits | 2000080 | 63, 55 | 8, 0 | 7 | 119 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk, found_footage | bargain_bin, bet_i_can, bring_friend, buffering, cage_match, cool_down, dont_flinch, 2 duck, ghost_story, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count, 3 put_up_bars, scaffolding, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| Bars forced | 2000073 | 68, 61 | 7, 0 | 4 | 106 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car | behind, buffering, dont_flinch, double_take, 2 duck, encore, hello, house, hundred_days, last_to_leave, lose_count, never_seen, not_you, peekaboo, prize, 3 put_up_bars, quiet_set, slam, steel_bars, surprise, 3 surprise+ |
| the Giveaway forced | 2000073 | 44, 39 | 5, 0 | 3 | 154 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp, donation_box, indoor, prize_wheel, clown_car | bargain_bin, buffering, dont_flinch, double_take, 2 duck, encore, hello, hundred_days, last_to_leave, lose_count, never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |

## Hard to Destroy

3 met it; came with 59 of 70 health, left with 48, in 7.7 turns; ended 0; 30 cards, 9.0 of them better, 11.0 trophies, 115 money; 8.3 health to hits and 2.7 to held doors a fight (3 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Giveaway forced | 2000017 | 63, 50 | 13, 0 | 7 | 60 | gift_bag, prize_wheel, chalk, clown_car, reading_glasses, velvet_rope, boombox, seekers_lamp, teleprompter, ring_light | 2 bargain_bin, behind, bet_cant+, brace, buffering, 3 bury_tape, double_dare, double_take, 2 duck, gift_card, hello, lean_on_it+, look_behind, 3 put_up_bars, steel_bars, 4 surprise+, 2 take_cover, winner_takes |
| a person's habits | 2000080 | 61, 49 | 12, 0 | 9 | 149 | snack_bag, folding_chairs, earplugs, biscuit, toolbox, commentary, clicker, donation_box, boombox, chalk, found_footage, sticky_note | bargain_bin, bet_i_can, big_reveal, bring_friend, buffering, cage_match, cool_down, dont_flinch, 2 duck, ghost_story, got_you, hello, 2 help_me_out+, house+, jump_scare+, last_to_leave+, look_behind, lose_count, 3 put_up_bars, scaffolding, shout_out, superfan, 4 surprise+, take_cover+, tally_marks+, there_there, under_covers+ |
| a person's habits | 2000059 | 54, 46 | 0, 8 | 7 | 135 | clipboard, prop_box, donation_box, clown_car, biscuit, laugh_track, boombox, seekers_lamp, spare_key, must_go, clicker | air_horn, buffering, cage_match, 3 cardboard_box, dont_flinch, 2 duck, found_you, giveaway, hello, jump_scare+, make_noise, musical_chairs, over_shoulder+, 2 prize, prize+, 3 put_up_bars, 4 surprise+, take_cover, take_cover+, warehouse+ |

## One to One

5 met it; came with 56 of 70 health, left with 32, in 5.4 turns; ended 0; 21 cards, 4.2 of them better, 4.4 trophies, 77 money; 15.6 health to hits and 8.0 to held doors a fight (5 of them).

| player | seed | health in, left | to hits, to held doors | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| the Volume forced | 2000101 | 56, 9 | 13, 34 | 4 | 97 | clipboard, studio_audience, seekers_lamp | buffering, dont_flinch, 2 duck, 3 encore, got_you, hello, hold_still, jump_scare, 3 put_up_bars, short_circuit, slam, stage_dive, surprise, 3 surprise+ |
| a person's habits | 2000059 | 43, 23 | 20, 0 | 6 | 130 | clipboard, prop_box, donation_box, clown_car | buffering, cage_match, 2 cardboard_box, 2 duck, found_you, hello, jump_scare+, over_shoulder+, prize+, 3 put_up_bars, 4 surprise+, take_cover+, warehouse+ |
| the Volume forced | 2000073 | 55, 36 | 19, 0 | 5 | 53 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp | buffering, double_take, 2 duck, encore, hello, hundred_days, lose_count, mosh_pit, never_seen, peekaboo, 3 put_up_bars, quiet_set, slam, stage_dive, steel_bars, surprise, 3 surprise+ |
| Bars forced | 2000073 | 61, 42 | 19, 0 | 6 | 53 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp | buffering, double_take, 2 duck, encore, hello, hundred_days, lose_count, never_seen, not_you, peekaboo, prize, 3 put_up_bars, quiet_set, slam, steel_bars, surprise, 3 surprise+ |
| the Giveaway forced | 2000073 | 64, 51 | 7, 6 | 6 | 53 | clipboard, tally_wall, bedtime, hard_hat, seekers_lamp | buffering, double_take, 2 duck, encore, hello, hundred_days, lose_count, never_seen, 2 prize, 3 put_up_bars, quiet_set, steel_bars, surprise, 3 surprise+, warehouse |

## Every room

| act | room | tier | met | came with | cost | to hits | to held doors | turns | ended |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Grey Man | boss | 11 | 62 | 16.1 | 10.5 | 5.6 | 3.7 | 0 |
| 1 | Don't Look | elite | 4 | 61 | 18.0 | 0.0 | 18.0 | 2.0 | 0 |
| 1 | Keep Looking | elite | 3 | 63 | 10.7 | 0.0 | 10.7 | 2.0 | 0 |
| 1 | Bear Hugs | elite | 3 | 62 | 6.0 | 0.0 | 6.0 | 3.3 | 0 |
| 1 | The Coat Rack | normal | 2 | 70 | 16.0 | 0.0 | 16.0 | 1.0 | 0 |
| 1 | The Padded Cell | normal | 3 | 60 | 13.3 | 0.0 | 13.3 | 1.0 | 0 |
| 1 | The Drains | normal | 2 | 70 | 12.0 | 6.0 | 6.0 | 4.0 | 0 |
| 1 | Cell Nine | normal | 11 | 61 | 7.4 | 0.8 | 6.5 | 2.7 | 0 |
| 1 | The Drain | normal | 3 | 65 | 6.0 | 0.0 | 6.0 | 1.0 | 0 |
| 1 | The Night Shift's Lockers | normal | 11 | 59 | 4.0 | 0.0 | 4.0 | 1.5 | 0 |
| 1 | The Showers | normal | 1 | 24 | 4.0 | 0.0 | 4.0 | 2.0 | 0 |
| 1 | The Tenant | normal | 9 | 65 | 4.0 | 0.0 | 4.0 | 1.2 | 0 |
| 1 | The Room With No Door | normal | 1 | 70 | 4.0 | 0.0 | 4.0 | 2.0 | 0 |
| 1 | The Moth Catcher | normal | 5 | 70 | 3.6 | 2.4 | 1.2 | 2.4 | 0 |
| 1 | Loose Wheels | normal | 4 | 70 | 3.0 | 0.0 | 3.0 | 1.2 | 0 |
| 1 | Hall Moths | normal | 1 | 58 | 2.0 | 0.0 | 2.0 | 1.0 | 0 |
| 1 | The Barricade | normal | 1 | 70 | 2.0 | 0.0 | 2.0 | 2.0 | 0 |
| 1 | The Prize Cupboard | normal | 8 | 65 | 0.5 | 0.0 | 0.5 | 2.0 | 0 |
| 1 | Two Chairs | normal | 1 | 58 | 0.0 | 0.0 | 0.0 | 2.0 | 0 |
| 1 | Side by Side | normal | 1 | 55 | 0.0 | 0.0 | 0.0 | 2.0 | 0 |
| 2 | O-5 | boss | 10 | 63 | 26.7 | 21.5 | 5.2 | 6.5 | 0 |
| 2 | One to One | elite | 5 | 56 | 23.6 | 15.6 | 8.0 | 5.4 | 0 |
| 2 | The Plague Doctor | elite | 2 | 56 | 14.0 | 14.0 | 0.0 | 7.0 | 0 |
| 2 | Through the Walls | elite | 6 | 47 | 12.5 | 12.5 | 0.0 | 5.7 | 0 |
| 2 | Nets | normal | 8 | 67 | 13.8 | 8.5 | 5.2 | 3.4 | 0 |
| 2 | The Typing Pool | normal | 5 | 61 | 12.4 | 0.0 | 12.4 | 1.0 | 0 |
| 2 | The Filing Room | normal | 5 | 49 | 10.6 | 0.2 | 10.4 | 1.2 | 0 |
| 2 | Lab Rats | normal | 3 | 68 | 7.0 | 0.3 | 6.7 | 2.3 | 0 |
| 2 | The White Room | normal | 6 | 36 | 4.7 | 0.4 | 4.4 | 1.8 | 1 |
| 2 | Held | normal | 10 | 49 | 4.5 | 1.1 | 3.4 | 2.0 | 0 |
| 2 | Her Desk | normal | 1 | 30 | 4.0 | 0.0 | 4.0 | 1.0 | 0 |
| 2 | The Control Room | normal | 10 | 52 | 3.4 | 2.8 | 0.6 | 2.0 | 0 |
| 2 | The Meeting | normal | 3 | 64 | 2.0 | 0.0 | 2.0 | 2.3 | 0 |
| 2 | Burned Open | normal | 2 | 50 | 1.0 | 0.0 | 1.0 | 2.5 | 0 |
| 2 | Lab Four | normal | 2 | 65 | 0.0 | 0.0 | 0.0 | 2.0 | 0 |
| 2 | Overtime | normal | 4 | 50 | 0.0 | 0.0 | 0.0 | 2.8 | 0 |
| 2 | The Quiet Room | normal | 1 | 22 | 0.0 | 0.0 | 0.0 | 2.0 | 0 |
| 3 | The Front Gate | boss | 10 | 48 | 34.4 | 34.0 | 0.4 | 7.1 | 7 |
| 3 | The Mask | elite | 3 | 50 | 27.0 | 24.3 | 2.7 | 5.7 | 0 |
| 3 | Hard to Destroy | elite | 3 | 59 | 11.0 | 8.3 | 2.7 | 7.7 | 0 |
| 3 | The Machine Room | elite | 4 | 60 | 10.5 | 10.5 | 0.0 | 5.0 | 0 |
| 3 | First One Out | normal | 10 | 62 | 23.7 | 9.1 | 14.6 | 2.3 | 0 |
| 3 | The Flagpole | normal | 2 | 60 | 11.5 | 10.5 | 1.0 | 2.0 | 0 |
| 3 | The Radio Room | normal | 7 | 56 | 9.7 | 0.0 | 9.7 | 2.1 | 0 |
| 3 | The Queue | normal | 10 | 43 | 9.1 | 4.9 | 4.2 | 2.9 | 0 |
| 3 | The Floodlights | normal | 1 | 61 | 9.0 | 9.0 | 0.0 | 5.0 | 0 |
| 3 | The Loading Dock | normal | 4 | 68 | 8.5 | 3.5 | 5.0 | 1.5 | 0 |
| 3 | The Extra Dog | normal | 1 | 70 | 7.0 | 7.0 | 0.0 | 2.0 | 0 |
| 3 | The Kennels | normal | 5 | 59 | 5.4 | 1.4 | 4.0 | 2.4 | 0 |
| 3 | Over the Fence | normal | 9 | 65 | 2.4 | 1.6 | 0.9 | 2.4 | 0 |
| 3 | Loose Dogs | normal | 6 | 66 | 1.2 | 1.2 | 0.0 | 1.5 | 0 |
| 3 | The Old Watchtower | normal | 1 | 2 | 0.0 | 0.0 | 0.0 | 1.0 | 0 |
