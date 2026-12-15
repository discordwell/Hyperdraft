# Everybody Back In: the art handoff

Written 2026-12-15 at commit `beeb1d675`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `gloss`, its packet `docs/yard/beast/style/packet-gloss.md`.
- A finished picture goes in `art-runs/yard-beast/final/gloss/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-beast/raw/gloss/` as `<file>.png` on the canvas below; `pnpm art:finals --game beast` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: yard/games/beast/art/tables.ts (artTables). Each key's full prompt, where the tables have words for it, is in the data.

## What changed since the handoff of 2026-12-15 (`../../yard-trunk/yard/runs/beast/art-handoff.json`, commit `51f0d2431`)

- Added: `char.drain_hands.attack`, `char.drain_hands.defeat`, `char.drain_hands.hit`, `char.drain_hands.idle`, `char.fallen_dclass.idle`, `char.fallen_scientist.idle`, `char.fallen_soldier.idle`, `char.office_guard.defeat`, `char.thousand_eyes.attack`, `char.thousand_eyes.defeat`, `char.thousand_eyes.hit`, `char.thousand_eyes.idle`, `panel.intro_2`
- Dropped: none
- Renamed: none
- Its words changed: `char.boss_1.attack`, `char.runner.attack`
- Finals added: `bg.cells.boiler`, `bg.cells.crates`, `bg.cells.cupboard`, `bg.cells.fire_door`, `bg.cells.gym`, `bg.cells.isolation`, `bg.cells.laundry`, `bg.cells.lockers`, `bg.cells.nine`, `bg.cells.padded`, `bg.cells.showers`, `char.drain_hands.attack`, `char.drain_hands.defeat`, `char.drain_hands.hit`, `char.drain_hands.idle`, `char.office_guard.defeat`, `char.thousand_eyes.attack`, `char.thousand_eyes.defeat`, `char.thousand_eyes.hit`, `char.thousand_eyes.idle`, `panel.intro_2`
- Finals gone: none

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 62 | 8 | 0 | 0 | 54 |
| relic | 18 | 3 | 0 | 0 | 15 |
| pose | 77 | 41 | 0 | 0 | 36 |
| face | 3 | 0 | 0 | 0 | 3 |
| place | 25 | 0 | 0 | 0 | 25 |
| panel | 4 | 4 | 0 | 0 | 0 |

130 keys the art checks ask a picture of have no final yet.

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
| `bust.beast_boss_2` | a person's face, checked | the Director | 1024x1024, clear ground | none yet: no person beast_boss_2 in the art tables (people) |
| `bust.beast_keeper` | a person's face, checked | Ruth | 1024x1024, clear ground | none yet: no person beast_keeper in the art tables (people) |
| `bust.beast_trader` | a person's face, checked | Nan | 1024x1024, clear ground | none yet: no person beast_trader in the art tables (people) |
| `card.beast_air_horn` | a card, checked | Air Horn | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_behind` | a card, checked | Behind the Bars | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_bet_i_can` | a card, checked | I Bet I Can | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_big_reveal` | a card, checked | The Big Reveal | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_buffering` | a card, checked | Buffering | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_bump` | a card, checked | Bump in the Night | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_check_locks` | a card, checked | Check the Locks | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_cool_down` | a card, checked | Cool Down | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_creepy_mask` | a card, checked | Creepy Mask | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_crowd_barrier` | a card, checked | Crowd Barrier | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_crowd_wild` | a card, checked | The Crowd Goes Wild | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_double_dare` | a card, checked | Double Dare | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_double_take` | a card, checked | Double Take | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_double_up` | a card, checked | Double Up | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_duck` | a card, checked | Duck | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_encore` | a card, checked | Encore | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_found_you` | a card, checked | Found You! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_go_viral` | a card, checked | Go Viral | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_head_count` | a card, checked | Head Count | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_hello` | a card, checked | Hello, Everybody! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_hold_still` | a card, checked | Hold Still | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_house` | a card, checked | You Won a House! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_hundred_days` | a card, checked | A Hundred Days | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_hype_man` | a card, checked | Hype Man | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_jump_scare` | a card, checked | Jump Scare | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_last_one` | a card, checked | Last One In | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_last_to_leave` | a card, checked | Last to Leave | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_lean_in_hard` | a card, checked | Lean In Hard | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_lean_on_it` | a card, checked | Lean on It | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_lights_out` | a card, checked | Lights Out | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_louder` | a card, checked | Louder! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_make_noise` | a card, checked | Make Some Noise! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_megaphone` | a card, checked | Megaphone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_mixed_company` | a card, checked | Mixed Company | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_never_seen` | a card, checked | Never Seen Anything Like It | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_peer_pressure` | a card, checked | Peer Pressure | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_pile_in` | a card, checked | Everybody Back In | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_previously_on` | a card, checked | Previously On | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_prize` | a card, checked | A Prize Nobody Asked For | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_put_up_bars` | a card, checked | Put Up Bars | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_rattle` | a card, checked | Rattle the Bars | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_reaction_shot` | a card, checked | Reaction Shot | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_read_rules` | a card, checked | Read Me the Rules | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_scaffolding` | a card, checked | Scaffolding | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_selfie` | a card, checked | Selfie | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_slam` | a card, checked | Slam the Door | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_squeeze_in` | a card, checked | Squeeze In | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_steel_bars` | a card, checked | Steel Bars | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_surprise` | a card, checked | Surprise! | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_take_cover` | a card, checked | Take Cover | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_turn_it_up` | a card, checked | Turn It Up | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_unboxing` | a card, checked | The Unboxing | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_wait_for_it` | a card, checked | Wait For It | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.beast_wall_of_sound` | a card, checked | Wall of Sound | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `char.beast_chair.attack` | a foe's pose (attack), checked | Office Chair | 1024x1536, clear ground | none yet: no figure for beast_chair in the art tables (cast) |
| `char.beast_chair.defeat` | a foe's pose (defeat), checked | Office Chair | 1024x1536, clear ground | none yet: no figure for beast_chair in the art tables (cast) |
| `char.beast_chair.hit` | a foe's pose (hit), checked | Office Chair | 1024x1536, clear ground | none yet: no figure for beast_chair in the art tables (cast) |
| `char.beast_chair.idle` | a foe's pose (idle), checked | Office Chair | 1024x1536, clear ground | none yet: no figure for beast_chair in the art tables (cast) |
| `char.beast_counting.attack` | a foe's pose (attack), checked | The Counting Man | 1024x1536, clear ground | none yet: no figure for beast_counting in the art tables (cast) |
| `char.beast_counting.contact` | a foe's pose (contact), checked | The Counting Man | 1024x1536, clear ground | none yet: no figure for beast_counting in the art tables (cast) |
| `char.beast_counting.defeat` | a foe's pose (defeat), checked | The Counting Man | 1024x1536, clear ground | none yet: no figure for beast_counting in the art tables (cast) |
| `char.beast_counting.hit` | a foe's pose (hit), checked | The Counting Man | 1024x1536, clear ground | none yet: no figure for beast_counting in the art tables (cast) |
| `char.beast_counting.idle` | a foe's pose (idle), checked | The Counting Man | 1024x1536, clear ground | none yet: no figure for beast_counting in the art tables (cast) |
| `char.beast_eyes.attack` | a foe's pose (attack), checked | The Thing with a Thousand Eyes | 1024x1536, clear ground | none yet: no figure for beast_eyes in the art tables (cast) |
| `char.beast_eyes.defeat` | a foe's pose (defeat), checked | The Thing with a Thousand Eyes | 1024x1536, clear ground | none yet: no figure for beast_eyes in the art tables (cast) |
| `char.beast_eyes.hit` | a foe's pose (hit), checked | The Thing with a Thousand Eyes | 1024x1536, clear ground | none yet: no figure for beast_eyes in the art tables (cast) |
| `char.beast_eyes.idle` | a foe's pose (idle), checked | The Thing with a Thousand Eyes | 1024x1536, clear ground | none yet: no figure for beast_eyes in the art tables (cast) |
| `char.beast_guard.attack` | a foe's pose (attack), checked | Night Guard | 1024x1536, clear ground | none yet: no figure for beast_guard in the art tables (cast) |
| `char.beast_guard.defeat` | a foe's pose (defeat), checked | Night Guard | 1024x1536, clear ground | none yet: no figure for beast_guard in the art tables (cast) |
| `char.beast_guard.hit` | a foe's pose (hit), checked | Night Guard | 1024x1536, clear ground | none yet: no figure for beast_guard in the art tables (cast) |
| `char.beast_guard.idle` | a foe's pose (idle), checked | Night Guard | 1024x1536, clear ground | none yet: no figure for beast_guard in the art tables (cast) |
| `char.beast_hands.attack` | a foe's pose (attack), checked | Drain Hands | 1024x1536, clear ground | none yet: no figure for beast_hands in the art tables (cast) |
| `char.beast_hands.defeat` | a foe's pose (defeat), checked | Drain Hands | 1024x1536, clear ground | none yet: no figure for beast_hands in the art tables (cast) |
| `char.beast_hands.hit` | a foe's pose (hit), checked | Drain Hands | 1024x1536, clear ground | none yet: no figure for beast_hands in the art tables (cast) |
| `char.beast_hands.idle` | a foe's pose (idle), checked | Drain Hands | 1024x1536, clear ground | none yet: no figure for beast_hands in the art tables (cast) |
| `char.beast_monitor.attack` | a foe's pose (attack), checked | The Hall Monitor | 1024x1536, clear ground | none yet: no figure for beast_monitor in the art tables (cast) |
| `char.beast_monitor.defeat` | a foe's pose (defeat), checked | The Hall Monitor | 1024x1536, clear ground | none yet: no figure for beast_monitor in the art tables (cast) |
| `char.beast_monitor.hit` | a foe's pose (hit), checked | The Hall Monitor | 1024x1536, clear ground | none yet: no figure for beast_monitor in the art tables (cast) |
| `char.beast_monitor.idle` | a foe's pose (idle), checked | The Hall Monitor | 1024x1536, clear ground | none yet: no figure for beast_monitor in the art tables (cast) |
| `char.beast_moth.attack` | a foe's pose (attack), checked | Hall Moth | 1024x1536, clear ground | none yet: no figure for beast_moth in the art tables (cast) |
| `char.beast_moth.defeat` | a foe's pose (defeat), checked | Hall Moth | 1024x1536, clear ground | none yet: no figure for beast_moth in the art tables (cast) |
| `char.beast_moth.hit` | a foe's pose (hit), checked | Hall Moth | 1024x1536, clear ground | none yet: no figure for beast_moth in the art tables (cast) |
| `char.beast_moth.idle` | a foe's pose (idle), checked | Hall Moth | 1024x1536, clear ground | none yet: no figure for beast_moth in the art tables (cast) |
| `char.beast_rats.attack` | a foe's pose (attack), checked | Rat Swarm | 1024x1536, clear ground | none yet: no figure for beast_rats in the art tables (cast) |
| `char.beast_rats.defeat` | a foe's pose (defeat), checked | Rat Swarm | 1024x1536, clear ground | none yet: no figure for beast_rats in the art tables (cast) |
| `char.beast_rats.hit` | a foe's pose (hit), checked | Rat Swarm | 1024x1536, clear ground | none yet: no figure for beast_rats in the art tables (cast) |
| `char.beast_rats.idle` | a foe's pose (idle), checked | Rat Swarm | 1024x1536, clear ground | none yet: no figure for beast_rats in the art tables (cast) |
| `char.fallen_dclass.idle` | a figure's pose (idle) | a D-class worker | 1536x1024, clear ground | A grown man in a faded sage-grey jumpsuit with a number stencilled on its chest, short cropped hair and plain canvas shoes. Pose: lying o... |
| `char.fallen_scientist.idle` | a figure's pose (idle) | a scientist | 1536x1024, clear ground | A grown woman in a long white lab coat over slate-blue trousers, her hair in a bun, her glasses knocked askew, a clipboard dropped by her... |
| `char.fallen_soldier.idle` | a figure's pose (idle) | a soldier | 1536x1024, clear ground | A grown man in a slate-blue uniform and heavy boots, a round steel helmet rolled off beside his head. Pose: lying on the floor on the bac... |
| `relic.beast_biscuit` | a trophy, checked | The Biscuit Tin | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_bullhorn` | a trophy, checked | The Bullhorn | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_chalk` | a trophy, checked | The Stick of Chalk | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_confetti` | a trophy, checked | Confetti Cannon | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_double` | a trophy, checked | Double or Nothing | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_earplugs` | a trophy, checked | Earplugs | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_indoor` | a trophy, checked | Indoor Voice | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_mixed_bag` | a trophy, checked | Mixed Bag | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_padded` | a trophy, checked | The Padded Cage | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_padlock` | a trophy, checked | The Old Padlock | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_pleaser` | a trophy, checked | Crowd Pleaser | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_popper` | a trophy, checked | Party Popper | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_ring_light` | a trophy, checked | Ring Light | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_spare_key` | a trophy, checked | Spare Key | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.beast_stunt_mat` | a trophy, checked | Stunt Mat | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |

## Named by the art tables alone

The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): `card.back_to_your_cells`, `card.do_not_hide`, `card.enormous_tip`, `card.hundred_days`, `card.keep_a_camera_on_it`, `card.last_to_leave`, `card.shut_the_door`, `card.the_prize`, `char.boss_1.attack`, `char.boss_1.defeat`, `char.boss_1.hit`, `char.boss_1.idle`, `char.drain_hands.attack`, `char.drain_hands.defeat`, `char.drain_hands.hit`, `char.drain_hands.idle`, `char.fallen_dclass.idle`, `char.fallen_scientist.idle`, `char.fallen_soldier.idle`, `char.fence_walker.attack`, `char.fence_walker.hit`, `char.fence_walker.idle`, `char.hall_moth.attack`, `char.hall_moth.defeat`, `char.hall_moth.hit`, `char.hall_moth.idle`, `char.keeper.idle`, `char.kennel_dog.attack`, `char.kennel_dog.hit`, `char.kennel_dog.idle`, `char.office_guard.attack`, `char.office_guard.defeat`, `char.office_guard.hit`, `char.office_guard.idle`, `char.player.attack`, `char.player.camattack`, `char.player.camhit`, `char.player.camidle`, `char.player.defeat`, `char.player.hit`, `char.player.host`, `char.player.idle`, `char.runner.attack`, `char.runner.defeat`, `char.runner.hit`, `char.runner.idle`, `char.thousand_eyes.attack`, `char.thousand_eyes.defeat`, `char.thousand_eyes.hit`, `char.thousand_eyes.idle`, `char.trader.idle`, `char.villain.idle`, `panel.act1_close`, `panel.intro_1`, `panel.intro_2`, `panel.intro_3`, `relic.keys_to_nothing`, `relic.night_guards_cap`, `relic.runner_up_cup`.

## Finals no key names

16 finals under an id the game does not use: `bg.block.home`, `bg.cells.boiler`, `bg.cells.crates`, `bg.cells.cupboard`, `bg.cells.fire_door`, `bg.cells.gym`, `bg.cells.hall`, `bg.cells.isolation`, `bg.cells.laundry`, `bg.cells.lockers`, `bg.cells.nine`, `bg.cells.padded`, `bg.cells.post`, `bg.cells.showers`, `bg.offices.filing`, `bg.yard.gate`. Each is painted again under its key, or moved out of the finals folder.

