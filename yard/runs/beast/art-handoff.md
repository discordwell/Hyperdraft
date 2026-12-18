# Everybody Back In: the art handoff

Written 2026-12-18 at commit `ea0732d6a`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `gloss`, its packet `yard/games/beast/style/packet-gloss.md`.
- A finished picture goes in `art-runs/yard-beast/final/gloss/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-beast/raw/gloss/` as `<file>.png` on the canvas below; `pnpm art:finals --game beast` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: yard/games/beast/art/tables.ts (artTables). Each key's full prompt, where the tables have words for it, is in the data.

## What changed since the handoff of 2026-12-17 (`../beast/scratch/A3/r1/p1/integrator/art-handoff-base.json`, commit `5e3c89b62`)

- Added: `card.beast_across_hall`, `card.beast_bargain_bin`, `card.beast_bars_house`, `card.beast_bet_cant`, `card.beast_boo`, `card.beast_brace`, `card.beast_bring_friend`, `card.beast_bury_tape`, `card.beast_cage_match`, `card.beast_cardboard_box`, `card.beast_carry_set`, `card.beast_clear_shelves`, `card.beast_cold_spot`, `card.beast_conga_line`, `card.beast_contagious`, `card.beast_cut_to_black`, `card.beast_deluxe_cage`, `card.beast_domino`, `card.beast_dont_flinch`, `card.beast_double_feature`, `card.beast_eleven`, `card.beast_final_round`, `card.beast_flicker`, `card.beast_free_samples`, `card.beast_front_row`, `card.beast_ghost_story`, `card.beast_gift_card`, `card.beast_give_away`, `card.beast_giveaway`, `card.beast_going_live`, `card.beast_got_you`, `card.beast_group_photo`, `card.beast_help_me_out`, `card.beast_like_sub`, `card.beast_live_stream`, `card.beast_look_behind`, `card.beast_lose_count`, `card.beast_measure`, `card.beast_mic_drop`, `card.beast_monster_vents`, `card.beast_mosh_pit`, `card.beast_musical_chairs`, `card.beast_night_shift`, `card.beast_night_terrors`, `card.beast_nightmare_fuel`, `card.beast_not_you`, `card.beast_over_shoulder`, `card.beast_overnight`, `card.beast_packed_house`, `card.beast_peekaboo`, `card.beast_plus_one`, `card.beast_premiere`, `card.beast_quiet_set`, `card.beast_ringing_ears`, `card.beast_short_circuit`, `card.beast_shout_out`, `card.beast_sneak_peek`, `card.beast_speaker_stack`, `card.beast_stage_dive`, `card.beast_superfan`, `card.beast_tally_marks`, `card.beast_there_there`, `card.beast_thumbnail`, `card.beast_trick_or_treat`, `card.beast_triple_dog`, `card.beast_under_bed`, `card.beast_under_covers`, `card.beast_warehouse`, `card.beast_winner_takes`, `relic.beast_bedtime`, `relic.beast_blackout`, `relic.beast_boombox`, `relic.beast_catch_release`, `relic.beast_clearance`, `relic.beast_clicker`, `relic.beast_clipboard`, `relic.beast_clown_car`, `relic.beast_collector_shelf`, `relic.beast_commentary`, `relic.beast_creepy_doll`, `relic.beast_donation_box`, `relic.beast_echo_chamber`, `relic.beast_foam_finger`, `relic.beast_folding_chairs`, `relic.beast_found_footage`, `relic.beast_gaffer`, `relic.beast_gift_bag`, `relic.beast_glow_stick`, `relic.beast_hard_hat`, `relic.beast_late_checkout`, `relic.beast_laugh_track`, `relic.beast_name_tags`, `relic.beast_night_light`, `relic.beast_night_vision`, `relic.beast_poker_chip`, `relic.beast_prize_budget`, `relic.beast_prize_wheel`, `relic.beast_prop_box`, `relic.beast_reading_glasses`, `relic.beast_second_camera`, `relic.beast_seekers_lamp`, `relic.beast_snack_bag`, `relic.beast_sticky_note`, `relic.beast_studio_audience`, `relic.beast_tally_wall`, `relic.beast_teleprompter`, `relic.beast_toolbox`, `relic.beast_turnstile`, `relic.beast_velvet_rope`, `relic.beast_whistle`
- Dropped: none
- Renamed: none
- Its words changed: none
- Finals added: none
- Finals gone: none

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 131 | 8 | 0 | 0 | 123 |
| relic | 59 | 3 | 0 | 0 | 56 |
| pose | 57 | 41 | 0 | 0 | 16 |
| face | 3 | 0 | 0 | 0 | 3 |
| place | 25 | 0 | 0 | 0 | 25 |
| panel | 4 | 4 | 0 | 0 | 0 |

220 keys the art checks ask a picture of have no final yet.

## Still to paint

| File | What | Name | Canvas | Words |
|---|---|---|---|---|
| `bg.case.beast_barricade` | a fight's place, checked | The Barricade | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_boss` | a fight's place, checked | The Counting Man | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_cell_nine` | a fight's place, checked | Cell Nine | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_chairs` | a fight's place, checked | Two Chairs | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_coat_rack` | a fight's place, checked | The Coat Rack | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_crates` | a fight's place, checked | A Thousand Crates | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_drain` | a fight's place, checked | The Drain | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_drains` | a fight's place, checked | The Drains | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_eyes` | a fight's place, checked | A Thousand Eyes | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_fire_door` | a fight's place, checked | The Room With No Door | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_guards` | a fight's place, checked | Two Guards | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_gym` | a fight's place, checked | The Gym | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_laundry` | a fight's place, checked | The Laundry | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_lockers` | a fight's place, checked | The Night Shift's Lockers | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_mirror` | a fight's place, checked | The Mirror | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_monitor` | a fight's place, checked | The Hall Monitor | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_moths` | a fight's place, checked | Hall Moths | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_padded` | a fight's place, checked | The Padded Cell | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_pair` | a fight's place, checked | Side by Side | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_prizes` | a fight's place, checked | The Prize Cupboard | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_showers` | a fight's place, checked | The Showers | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_tenant` | a fight's place, checked | The Tenant | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_third_chair` | a fight's place, checked | The Third Chair | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_wish` | a fight's place, checked | One Wish | 1672x941 | none yet: the art tables have no words for it |
| `bg.case.beast_years` | a fight's place, checked | Ten Thousand Years | 1672x941 | none yet: the art tables have no words for it |
| `bust.beast_boss_2` | a person's face, checked | the Director | 1024x1024, clear ground | none yet: the tables give none |
| `bust.beast_keeper` | a person's face, checked | Ruth | 1024x1024, clear ground | none yet: the tables give none |
| `bust.beast_trader` | a person's face, checked | Nan | 1024x1024, clear ground | none yet: the tables give none |
| `card.beast_across_hall` | a card, checked | Across the Hall | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_air_horn` | a card, checked | Air Horn | 1536x512 | close up, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far t... |
| `card.beast_bargain_bin` | a card, checked | Bargain Bin | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_bars_house` | a card, checked | Bars on the House | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_behind` | a card, checked | Behind the Bars | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_bet_cant` | a card, checked | Bet You Can't | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_bet_i_can` | a card, checked | I Bet I Can | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_big_reveal` | a card, checked | The Big Reveal | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_boo` | a card, checked | Boo! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_brace` | a card, checked | Brace Yourself | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_bring_friend` | a card, checked | Bring a Friend | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_buffering` | a card, checked | Buffering | 1536x512 | a small monitor on the wall of a dim guard post, its picture stuck: a plum-furred monster frozen in mid-step with one foot in the air and... |
| `card.beast_bump` | a card, checked | Bump in the Night | 1536x512 | at night in a long hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square... |
| `card.beast_bury_tape` | a card, checked | Bury the Tape | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_cage_match` | a card, checked | Cage Match | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_cardboard_box` | a card, checked | Cardboard Box | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_carry_set` | a card, checked | Carry the Set | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_check_locks` | a card, checked | Check the Locks | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_clear_shelves` | a card, checked | Clear the Shelves | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_cold_spot` | a card, checked | Cold Spot | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_conga_line` | a card, checked | Conga Line | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_contagious` | a card, checked | Contagious | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_cool_down` | a card, checked | Cool Down | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_creepy_mask` | a card, checked | Creepy Mask | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_crowd_barrier` | a card, checked | Crowd Barrier | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_crowd_wild` | a card, checked | The Crowd Goes Wild | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_cut_to_black` | a card, checked | Cut to Black | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_deluxe_cage` | a card, checked | Deluxe Cage | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_domino` | a card, checked | Domino Effect | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_dont_flinch` | a card, checked | Don't Flinch | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_double_dare` | a card, checked | Double Dare | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_double_feature` | a card, checked | Double Feature | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_double_take` | a card, checked | Double Take | 1536x512 | seen across a long bright hall of cells, a hall moth (as big as a dog, cream-furred, with wide pale lemon-yellow wings) walks past an ope... |
| `card.beast_double_up` | a card, checked | Double Up | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_duck` | a card, checked | Duck | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_eleven` | a card, checked | Up to Eleven | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_encore` | a card, checked | Encore | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_final_round` | a card, checked | Final Round | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_flicker` | a card, checked | Lights Flicker | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_found_you` | a card, checked | Found You! | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_free_samples` | a card, checked | Free Samples | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_front_row` | a card, checked | The Front Row | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_ghost_story` | a card, checked | Ghost Story | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_gift_card` | a card, checked | Gift Card | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_give_away` | a card, checked | Give It Away | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_giveaway` | a card, checked | Biggest Giveaway Ever | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_go_viral` | a card, checked | Go Viral | 1536x512 | a long wall of small square monitors down a hall of cells, more and more of them the further the hall goes, and every screen shows the sa... |
| `card.beast_going_live` | a card, checked | Going Live | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_got_you` | a card, checked | Got You Again | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_group_photo` | a card, checked | Group Photo | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_head_count` | a card, checked | Head Count | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_hello` | a card, checked | Hello, Everybody! | 1536x512 | in the middle of a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin o... |
| `card.beast_help_me_out` | a card, checked | Help Me Out | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_hold_still` | a card, checked | Hold Still | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_house` | a card, checked | You Won a House! | 1536x512 | in the middle of a long bright hall of cells stands a whole little cream-white house with a slate-blue roof, a front door and two windows... |
| `card.beast_hundred_days` | a card, checked | A Hundred Days | 1536x512 | seen from across a long bright hall of cells, the Beast slams a small square cage of thick pale steel bars down over a hall moth as big a... |
| `card.beast_hype_man` | a card, checked | Hype Man | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_jump_scare` | a card, checked | Jump Scare | 1536x512 | seen close, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far... |
| `card.beast_last_one` | a card, checked | Last One In | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_last_to_leave` | a card, checked | Last to Leave | 1536x512 | at night in the rain on wet concrete at the top of a hill, seen from a distance, the Beast carries a struggling tall thin white dog back ... |
| `card.beast_lean_in_hard` | a card, checked | Lean In Hard | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_lean_on_it` | a card, checked | Lean on It | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_lights_out` | a card, checked | Lights Out | 1536x512 | a long hall of cells plunged into darkness, the dark a deep green, one strip light dangling dead from its wires; in the dark only two sma... |
| `card.beast_like_sub` | a card, checked | Like and Subscribe | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_live_stream` | a card, checked | Live Stream | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_look_behind` | a card, checked | Look Behind You | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_lose_count` | a card, checked | Lose Count | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_louder` | a card, checked | Louder! | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_make_noise` | a card, checked | Make Some Noise! | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_measure` | a card, checked | Measure Twice | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_megaphone` | a card, checked | Megaphone | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_mic_drop` | a card, checked | Mic Drop | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_mixed_company` | a card, checked | Mixed Company | 1536x512 | inside a small square cage (thick pale silver-grey steel bars, a hot magenta pink paper tag hanging from it on a string) sit a hall moth ... |
| `card.beast_monster_vents` | a card, checked | Monster in the Vents | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_mosh_pit` | a card, checked | Mosh Pit | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_musical_chairs` | a card, checked | Musical Chairs | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_never_seen` | a card, checked | Never Seen This Before | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_night_shift` | a card, checked | Night Shift | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_night_terrors` | a card, checked | Night Terrors | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_nightmare_fuel` | a card, checked | Nightmare Fuel | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_not_you` | a card, checked | Not You | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_over_shoulder` | a card, checked | Over Your Shoulder | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_overnight` | a card, checked | Overnight Challenge | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_packed_house` | a card, checked | Packed House | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_peekaboo` | a card, checked | Peekaboo | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_peer_pressure` | a card, checked | Peer Pressure | 1536x512 | seen across a long bright hall of cells, three hall moths as big as dogs, cream-furred with wide pale lemon-yellow wings sitting inside a... |
| `card.beast_pile_in` | a card, checked | Everybody Back In | 1536x512 | seen down a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big s... |
| `card.beast_plus_one` | a card, checked | Plus One | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_premiere` | a card, checked | Premiere Night | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_previously_on` | a card, checked | Previously On | 1536x512 | a small square monitor on a wall bracket in a hall of cells shows a still picture of the Beast shutting a cage on a moth, and the Beast (... |
| `card.beast_prize` | a card, checked | Prize Nobody Asked For | 1536x512 | seen from across a cell in the old wing with pale green gloss walls and a cream tiled floor: the Beast, beaming, holds out an enormous gl... |
| `card.beast_put_up_bars` | a card, checked | Put Up Bars | 1536x512 | seen across a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big... |
| `card.beast_quiet_set` | a card, checked | Quiet on Set! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_rattle` | a card, checked | Rattle the Bars | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_reaction_shot` | a card, checked | Reaction Shot | 1536x512 | close up, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far t... |
| `card.beast_read_rules` | a card, checked | Read Me the Rules | 1536x512 | Ruth (a young woman in a slate-blue cardigan over a pale cream staff shirt, her dark hair in a low ponytail), a fat cream ring binder ope... |
| `card.beast_ringing_ears` | a card, checked | Ringing Ears | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_scaffolding` | a card, checked | Scaffolding | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_selfie` | a card, checked | Selfie | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_short_circuit` | a card, checked | Short Circuit | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_shout_out` | a card, checked | Shout-Out | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_slam` | a card, checked | Slam the Door | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_sneak_peek` | a card, checked | Sneak Peek | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_speaker_stack` | a card, checked | Speaker Stack | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_squeeze_in` | a card, checked | Squeeze In | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_stage_dive` | a card, checked | Stage Dive | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_steel_bars` | a card, checked | Steel Bars | 1536x512 | a heavy bundle of thick pale silver-grey steel bars, tied round with pale lemon-yellow hazard tape, dropped with a clang on the blue-grey... |
| `card.beast_superfan` | a card, checked | Superfan | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_surprise` | a card, checked | Surprise! | 1536x512 | seen across a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big... |
| `card.beast_take_cover` | a card, checked | Take Cover | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_tally_marks` | a card, checked | Tally Marks | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_there_there` | a card, checked | There, There | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_thumbnail` | a card, checked | Thumbnail Face | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_trick_or_treat` | a card, checked | Trick or Treat | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_triple_dog` | a card, checked | Triple Dog Dare | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_turn_it_up` | a card, checked | Turn It Up | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_unboxing` | a card, checked | The Unboxing | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_under_bed` | a card, checked | Under the Bed | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_under_covers` | a card, checked | Under the Covers | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_wait_for_it` | a card, checked | Wait For It | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_wall_of_sound` | a card, checked | Wall of Sound | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_warehouse` | a card, checked | Empty the Warehouse | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_winner_takes` | a card, checked | Winner Takes All | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `char.beast_chair.attack` | a foe's pose (attack), checked | Office Chair | 1024x1536, clear ground | An ordinary office swivel chair, alive: a tall padded back and a padded seat, a short gas-lift column, and five spoked legs that end in s... |
| `char.beast_chair.defeat` | a foe's pose (defeat), checked | Office Chair | 1024x1536, clear ground | An ordinary office swivel chair, alive: a tall padded back and a padded seat, a short gas-lift column, and five spoked legs that end in s... |
| `char.beast_chair.hit` | a foe's pose (hit), checked | Office Chair | 1024x1536, clear ground | An ordinary office swivel chair, alive: a tall padded back and a padded seat, a short gas-lift column, and five spoked legs that end in s... |
| `char.beast_chair.idle` | a foe's pose (idle), checked | Office Chair | 1024x1536, clear ground | An ordinary office swivel chair, alive: a tall padded back and a padded seat, a short gas-lift column, and five spoked legs that end in s... |
| `char.beast_counting.contact` | a foe's pose (contact), checked | The Counting Man | 1024x1536, clear ground | A huge, heavy, stooped thing, broader than a wardrobe and a head taller than a doorway, hairless and soft. A great rounded hump of a back... |
| `char.beast_monitor.attack` | a foe's pose (attack), checked | The Hall Monitor | 1024x1536, clear ground | A very tall, very thin thing shaped like a man, a head taller than a doorway, with long thin arms and long thin legs and big flat hands. ... |
| `char.beast_monitor.defeat` | a foe's pose (defeat), checked | The Hall Monitor | 1024x1536, clear ground | A very tall, very thin thing shaped like a man, a head taller than a doorway, with long thin arms and long thin legs and big flat hands. ... |
| `char.beast_monitor.hit` | a foe's pose (hit), checked | The Hall Monitor | 1024x1536, clear ground | A very tall, very thin thing shaped like a man, a head taller than a doorway, with long thin arms and long thin legs and big flat hands. ... |
| `char.beast_monitor.idle` | a foe's pose (idle), checked | The Hall Monitor | 1024x1536, clear ground | A very tall, very thin thing shaped like a man, a head taller than a doorway, with long thin arms and long thin legs and big flat hands. ... |
| `char.beast_rats.attack` | a foe's pose (attack), checked | Rat Swarm | 1536x1024, clear ground | A tight heap of about a dozen ordinary rats, packed together into one low, rounded mass the size of a big dog, all moving as one animal: ... |
| `char.beast_rats.defeat` | a foe's pose (defeat), checked | Rat Swarm | 1536x1024, clear ground | A tight heap of about a dozen ordinary rats, packed together into one low, rounded mass the size of a big dog, all moving as one animal: ... |
| `char.beast_rats.hit` | a foe's pose (hit), checked | Rat Swarm | 1536x1024, clear ground | A tight heap of about a dozen ordinary rats, packed together into one low, rounded mass the size of a big dog, all moving as one animal: ... |
| `char.beast_rats.idle` | a foe's pose (idle), checked | Rat Swarm | 1536x1024, clear ground | A tight heap of about a dozen ordinary rats, packed together into one low, rounded mass the size of a big dog, all moving as one animal: ... |
| `char.fallen_dclass.idle` | a figure's pose (idle) | a D-class worker | 1536x1024, clear ground | A grown man in a faded sage-grey jumpsuit with a number stencilled on its chest, short cropped hair and plain canvas shoes. Pose: lying o... |
| `char.fallen_scientist.idle` | a figure's pose (idle) | a scientist | 1536x1024, clear ground | A grown woman in a long white lab coat over slate-blue trousers, her hair in a bun, her glasses knocked askew, a clipboard dropped by her... |
| `char.fallen_soldier.idle` | a figure's pose (idle) | a soldier | 1536x1024, clear ground | A grown man in a slate-blue uniform and heavy boots, a round steel helmet rolled off beside his head. Pose: lying on the floor on the bac... |
| `relic.beast_bedtime` | a trophy, checked | Bedtime Story | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_biscuit` | a trophy, checked | The Biscuit Tin | 1024x1024, clear ground | a round old biscuit tin, slate blue with a cream band round it, its lid tipped open on a few pale cream biscuits |
| `relic.beast_blackout` | a trophy, checked | Blackout Curtains | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_boombox` | a trophy, checked | Old Boombox | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_bullhorn` | a trophy, checked | The Bullhorn | 1024x1024, clear ground | a handheld bullhorn of pale silver-grey metal with a slate-blue pistol grip and a pale lemon-yellow trigger |
| `relic.beast_catch_release` | a trophy, checked | Catch and Release | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_chalk` | a trophy, checked | The Stick of Chalk | 1024x1024, clear ground | a fat stick of hot magenta pink chalk, worn down at one end, with a little pink chalk dust round it |
| `relic.beast_clearance` | a trophy, checked | Clearance Sale | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_clicker` | a trophy, checked | Clicker | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_clipboard` | a trophy, checked | Clipboard | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_clown_car` | a trophy, checked | Clown Car | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_collector_shelf` | a trophy, checked | Collector's Shelf | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_commentary` | a trophy, checked | Running Commentary | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_confetti` | a trophy, checked | Confetti Cannon | 1024x1024, clear ground | a short pale silver-grey tube of a confetti cannon with a slate-blue twist grip, hot magenta pink and pale lemon-yellow confetti bursting... |
| `relic.beast_creepy_doll` | a trophy, checked | Creepy Doll | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_donation_box` | a trophy, checked | Donation Box | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_double` | a trophy, checked | Double or Nothing | 1024x1024, clear ground | a big pale silver coin spinning on its edge, caught upright, both faces plain |
| `relic.beast_earplugs` | a trophy, checked | Earplugs | 1024x1024, clear ground | a pair of soft round foam earplugs, pool-tile cyan, in a small open slate-blue case |
| `relic.beast_echo_chamber` | a trophy, checked | Echo Chamber | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_foam_finger` | a trophy, checked | Foam Finger | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_folding_chairs` | a trophy, checked | Folding Chairs | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_found_footage` | a trophy, checked | Found Footage | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_gaffer` | a trophy, checked | Gaffer Tape | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_gift_bag` | a trophy, checked | Gift Bag | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_glow_stick` | a trophy, checked | Glow Stick | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_hard_hat` | a trophy, checked | Hard Hat | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_indoor` | a trophy, checked | Indoor Voice | 1024x1024, clear ground | a small round slate-blue volume knob on a square cream wall plate, turned all the way down to its lowest notch, with one small hot magent... |
| `relic.beast_late_checkout` | a trophy, checked | Late Checkout | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_laugh_track` | a trophy, checked | Laugh Track | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_mixed_bag` | a trophy, checked | Mixed Bag | 1024x1024, clear ground | a small open drawstring bag of sage-green cloth spilling a jumble of odd small things: a pale silver key, a cream moth's feather, a small... |
| `relic.beast_name_tags` | a trophy, checked | Name Tags | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_night_light` | a trophy, checked | Night Light | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_night_vision` | a trophy, checked | Night-Vision Camera | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_padded` | a trophy, checked | The Padded Cage | 1024x1024, clear ground | a small square cage of pale silver-grey steel bars, its floor and its corners padded with plump quilted cream cushions |
| `relic.beast_padlock` | a trophy, checked | The Old Padlock | 1024x1024, clear ground | a heavy old padlock of pale silver-grey steel, worn smooth with age, its shackle shut, with a small hot magenta pink paper tag on a string |
| `relic.beast_pleaser` | a trophy, checked | Crowd Pleaser | 1024x1024, clear ground | a big foam hand of pool-tile cyan with one finger pointing up, the kind waved in a crowd |
| `relic.beast_poker_chip` | a trophy, checked | Poker Chip | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_popper` | a trophy, checked | Party Popper | 1024x1024, clear ground | a small party popper, a cone of pool-tile cyan card with its string pulled, a burst of pale lemon-yellow and hot magenta pink paper strea... |
| `relic.beast_prize_budget` | a trophy, checked | Prize Budget | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_prize_wheel` | a trophy, checked | The Prize Wheel | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_prop_box` | a trophy, checked | Prop Box | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_reading_glasses` | a trophy, checked | Reading Glasses | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_ring_light` | a trophy, checked | Ring Light | 1024x1024, clear ground | a round ring light on a short slate-blue stand, its whole ring glowing a clean cool white |
| `relic.beast_second_camera` | a trophy, checked | Second Camera | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_seekers_lamp` | a trophy, checked | The Seeker's Lamp | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_snack_bag` | a trophy, checked | Snack Bag | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_spare_key` | a trophy, checked | Spare Key | 1024x1024, clear ground | a single old steel key, pale silver, tied by a string to a small cream paper tag |
| `relic.beast_sticky_note` | a trophy, checked | Sticky Note | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_studio_audience` | a trophy, checked | Studio Audience | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_stunt_mat` | a trophy, checked | Stunt Mat | 1024x1024, clear ground | a thick folded crash mat of pool-tile cyan with slate-blue edges, like a gym's |
| `relic.beast_tally_wall` | a trophy, checked | The Tally Wall | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_teleprompter` | a trophy, checked | Teleprompter | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_toolbox` | a trophy, checked | Toolbox | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_turnstile` | a trophy, checked | Turnstile | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_velvet_rope` | a trophy, checked | Velvet Rope | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_whistle` | a trophy, checked | Whistle | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |

## Named by the art tables alone

The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): `card.back_to_your_cells`, `card.do_not_hide`, `card.enormous_tip`, `card.hundred_days`, `card.keep_a_camera_on_it`, `card.last_to_leave`, `card.shut_the_door`, `card.the_prize`, `char.fallen_dclass.idle`, `char.fallen_scientist.idle`, `char.fallen_soldier.idle`, `char.fence_walker.attack`, `char.fence_walker.hit`, `char.fence_walker.idle`, `char.keeper.idle`, `char.kennel_dog.attack`, `char.kennel_dog.hit`, `char.kennel_dog.idle`, `char.player.attack`, `char.player.camattack`, `char.player.camhit`, `char.player.camidle`, `char.player.defeat`, `char.player.hit`, `char.player.host`, `char.player.idle`, `char.runner.attack`, `char.runner.defeat`, `char.runner.hit`, `char.runner.idle`, `char.trader.idle`, `char.villain.idle`, `panel.act1_close`, `relic.keys_to_nothing`, `relic.night_guards_cap`, `relic.runner_up_cup`.

## Finals no key names

16 finals under an id the game does not use: `bg.block.home`, `bg.cells.boiler`, `bg.cells.crates`, `bg.cells.cupboard`, `bg.cells.fire_door`, `bg.cells.gym`, `bg.cells.hall`, `bg.cells.isolation`, `bg.cells.laundry`, `bg.cells.lockers`, `bg.cells.nine`, `bg.cells.padded`, `bg.cells.post`, `bg.cells.showers`, `bg.offices.filing`, `bg.yard.gate`. Each is painted again under its key, or moved out of the finals folder.

