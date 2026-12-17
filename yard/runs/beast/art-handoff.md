# Everybody Back In: the art handoff

Written 2026-12-17 at commit `5e3c89b62`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `gloss`, its packet `yard/games/beast/style/packet-gloss.md`.
- A finished picture goes in `art-runs/yard-beast/final/gloss/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-beast/raw/gloss/` as `<file>.png` on the canvas below; `pnpm art:finals --game beast` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: yard/games/beast/art/tables.ts (artTables). Each key's full prompt, where the tables have words for it, is in the data.

## What changed since the handoff of 2026-12-15 (`../../yard-trunk/yard/runs/beast/art-handoff.json`, commit `beeb1d675`)

- Added: none
- Dropped: `char.boss_1.attack`, `char.boss_1.defeat`, `char.boss_1.hit`, `char.boss_1.idle`, `char.drain_hands.attack`, `char.drain_hands.defeat`, `char.drain_hands.hit`, `char.drain_hands.idle`, `char.hall_moth.attack`, `char.hall_moth.defeat`, `char.hall_moth.hit`, `char.hall_moth.idle`, `char.office_guard.attack`, `char.office_guard.defeat`, `char.office_guard.hit`, `char.office_guard.idle`, `char.thousand_eyes.attack`, `char.thousand_eyes.defeat`, `char.thousand_eyes.hit`, `char.thousand_eyes.idle`
- Renamed: none
- Its words changed: `card.beast_air_horn`, `card.beast_behind`, `card.beast_bet_i_can`, `card.beast_big_reveal`, `card.beast_buffering`, `card.beast_bump`, `card.beast_check_locks`, `card.beast_cool_down`, `card.beast_creepy_mask`, `card.beast_crowd_barrier`, `card.beast_crowd_wild`, `card.beast_double_dare`, `card.beast_double_take`, `card.beast_double_up`, `card.beast_duck`, `card.beast_encore`, `card.beast_found_you`, `card.beast_go_viral`, `card.beast_head_count`, `card.beast_hello`, `card.beast_hold_still`, `card.beast_house`, `card.beast_hundred_days`, `card.beast_hype_man`, `card.beast_jump_scare`, `card.beast_last_one`, `card.beast_last_to_leave`, `card.beast_lean_in_hard`, `card.beast_lean_on_it`, `card.beast_lights_out`, `card.beast_louder`, `card.beast_make_noise`, `card.beast_megaphone`, `card.beast_mixed_company`, `card.beast_never_seen`, `card.beast_peer_pressure`, `card.beast_pile_in`, `card.beast_previously_on`, `card.beast_prize`, `card.beast_put_up_bars`, `card.beast_rattle`, `card.beast_reaction_shot`, `card.beast_read_rules`, `card.beast_scaffolding`, `card.beast_selfie`, `card.beast_slam`, `card.beast_squeeze_in`, `card.beast_steel_bars`, `card.beast_surprise`, `card.beast_take_cover`, `card.beast_turn_it_up`, `card.beast_unboxing`, `card.beast_wait_for_it`, `card.beast_wall_of_sound`, `char.beast_chair.attack`, `char.beast_chair.defeat`, `char.beast_chair.hit`, `char.beast_chair.idle`, `char.beast_counting.attack`, `char.beast_counting.contact`, `char.beast_counting.defeat`, `char.beast_counting.hit`, `char.beast_counting.idle`, `char.beast_eyes.attack`, `char.beast_eyes.defeat`, `char.beast_eyes.hit`, `char.beast_eyes.idle`, `char.beast_guard.attack`, `char.beast_guard.defeat`, `char.beast_guard.hit`, `char.beast_guard.idle`, `char.beast_hands.attack`, `char.beast_hands.defeat`, `char.beast_hands.hit`, `char.beast_hands.idle`, `char.beast_monitor.attack`, `char.beast_monitor.defeat`, `char.beast_monitor.hit`, `char.beast_monitor.idle`, `char.beast_moth.attack`, `char.beast_moth.defeat`, `char.beast_moth.hit`, `char.beast_moth.idle`, `char.beast_rats.attack`, `char.beast_rats.defeat`, `char.beast_rats.hit`, `char.beast_rats.idle`, `relic.beast_biscuit`, `relic.beast_bullhorn`, `relic.beast_chalk`, `relic.beast_confetti`, `relic.beast_double`, `relic.beast_earplugs`, `relic.beast_indoor`, `relic.beast_mixed_bag`, `relic.beast_padded`, `relic.beast_padlock`, `relic.beast_pleaser`, `relic.beast_popper`, `relic.beast_ring_light`, `relic.beast_spare_key`, `relic.beast_stunt_mat`
- Finals added: `char.beast_counting.attack`, `char.beast_counting.defeat`, `char.beast_counting.hit`, `char.beast_counting.idle`, `char.beast_eyes.attack`, `char.beast_eyes.defeat`, `char.beast_eyes.hit`, `char.beast_eyes.idle`, `char.beast_guard.attack`, `char.beast_guard.defeat`, `char.beast_guard.hit`, `char.beast_guard.idle`, `char.beast_hands.attack`, `char.beast_hands.defeat`, `char.beast_hands.hit`, `char.beast_hands.idle`, `char.beast_moth.attack`, `char.beast_moth.defeat`, `char.beast_moth.hit`, `char.beast_moth.idle`
- Finals gone: `char.boss_1.attack`, `char.boss_1.defeat`, `char.boss_1.hit`, `char.boss_1.idle`, `char.drain_hands.attack`, `char.drain_hands.defeat`, `char.drain_hands.hit`, `char.drain_hands.idle`, `char.hall_moth.attack`, `char.hall_moth.defeat`, `char.hall_moth.hit`, `char.hall_moth.idle`, `char.office_guard.attack`, `char.office_guard.defeat`, `char.office_guard.hit`, `char.office_guard.idle`, `char.thousand_eyes.attack`, `char.thousand_eyes.defeat`, `char.thousand_eyes.hit`, `char.thousand_eyes.idle`

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 62 | 8 | 0 | 0 | 54 |
| relic | 18 | 3 | 0 | 0 | 15 |
| pose | 57 | 41 | 0 | 0 | 16 |
| face | 3 | 0 | 0 | 0 | 3 |
| place | 25 | 0 | 0 | 0 | 25 |
| panel | 4 | 4 | 0 | 0 | 0 |

110 keys the art checks ask a picture of have no final yet.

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
| `card.beast_air_horn` | a card, checked | Air Horn | 1536x512 | close up, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far t... |
| `card.beast_behind` | a card, checked | Behind the Bars | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_bet_i_can` | a card, checked | I Bet I Can | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_big_reveal` | a card, checked | The Big Reveal | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_buffering` | a card, checked | Buffering | 1536x512 | a small monitor on the wall of a dim guard post, its picture stuck: a plum-furred monster frozen in mid-step with one foot in the air and... |
| `card.beast_bump` | a card, checked | Bump in the Night | 1536x512 | at night in a long hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square... |
| `card.beast_check_locks` | a card, checked | Check the Locks | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_cool_down` | a card, checked | Cool Down | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_creepy_mask` | a card, checked | Creepy Mask | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_crowd_barrier` | a card, checked | Crowd Barrier | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_crowd_wild` | a card, checked | The Crowd Goes Wild | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_double_dare` | a card, checked | Double Dare | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_double_take` | a card, checked | Double Take | 1536x512 | seen across a long bright hall of cells, a hall moth (as big as a dog, cream-furred, with wide pale lemon-yellow wings) walks past an ope... |
| `card.beast_double_up` | a card, checked | Double Up | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_duck` | a card, checked | Duck | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_encore` | a card, checked | Encore | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_found_you` | a card, checked | Found You! | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_go_viral` | a card, checked | Go Viral | 1536x512 | a long wall of small square monitors down a hall of cells, more and more of them the further the hall goes, and every screen shows the sa... |
| `card.beast_head_count` | a card, checked | Head Count | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_hello` | a card, checked | Hello, Everybody! | 1536x512 | in the middle of a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin o... |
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
| `card.beast_louder` | a card, checked | Louder! | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_make_noise` | a card, checked | Make Some Noise! | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_megaphone` | a card, checked | Megaphone | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_mixed_company` | a card, checked | Mixed Company | 1536x512 | inside a small square cage (thick pale silver-grey steel bars, a hot magenta pink paper tag hanging from it on a string) sit a hall moth ... |
| `card.beast_never_seen` | a card, checked | Never Seen Anything Like It | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_peer_pressure` | a card, checked | Peer Pressure | 1536x512 | seen across a long bright hall of cells, three hall moths as big as dogs, cream-furred with wide pale lemon-yellow wings sitting inside a... |
| `card.beast_pile_in` | a card, checked | Everybody Back In | 1536x512 | seen down a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big s... |
| `card.beast_previously_on` | a card, checked | Previously On | 1536x512 | a small square monitor on a wall bracket in a hall of cells shows a still picture of the Beast shutting a cage on a moth, and the Beast (... |
| `card.beast_prize` | a card, checked | A Prize Nobody Asked For | 1536x512 | seen from across a cell in the old wing with pale green gloss walls and a cream tiled floor: the Beast, beaming, holds out an enormous gl... |
| `card.beast_put_up_bars` | a card, checked | Put Up Bars | 1536x512 | seen across a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big... |
| `card.beast_rattle` | a card, checked | Rattle the Bars | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_reaction_shot` | a card, checked | Reaction Shot | 1536x512 | close up, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far t... |
| `card.beast_read_rules` | a card, checked | Read Me the Rules | 1536x512 | Ruth (a young woman in a slate-blue cardigan over a pale cream staff shirt, her dark hair in a low ponytail), a fat cream ring binder ope... |
| `card.beast_scaffolding` | a card, checked | Scaffolding | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_selfie` | a card, checked | Selfie | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_slam` | a card, checked | Slam the Door | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_squeeze_in` | a card, checked | Squeeze In | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_steel_bars` | a card, checked | Steel Bars | 1536x512 | a heavy bundle of thick pale silver-grey steel bars, tied round with pale lemon-yellow hazard tape, dropped with a clang on the blue-grey... |
| `card.beast_surprise` | a card, checked | Surprise! | 1536x512 | seen across a long bright hall of cells, the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big... |
| `card.beast_take_cover` | a card, checked | Take Cover | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_turn_it_up` | a card, checked | Turn It Up | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_unboxing` | a card, checked | The Unboxing | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_wait_for_it` | a card, checked | Wait For It | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
| `card.beast_wall_of_sound` | a card, checked | Wall of Sound | 1536x512 | the Beast (a huge shaggy plum-furred monster with no neck, two small eyes and a wide grin of big square white teeth, in a far too small s... |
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
| `relic.beast_biscuit` | a trophy, checked | The Biscuit Tin | 1024x1024, clear ground | a round old biscuit tin, slate blue with a cream band round it, its lid tipped open on a few pale cream biscuits |
| `relic.beast_bullhorn` | a trophy, checked | The Bullhorn | 1024x1024, clear ground | a handheld bullhorn of pale silver-grey metal with a slate-blue pistol grip and a pale lemon-yellow trigger |
| `relic.beast_chalk` | a trophy, checked | The Stick of Chalk | 1024x1024, clear ground | a fat stick of hot magenta pink chalk, worn down at one end, with a little pink chalk dust round it |
| `relic.beast_confetti` | a trophy, checked | Confetti Cannon | 1024x1024, clear ground | a short pale silver-grey tube of a confetti cannon with a slate-blue twist grip, hot magenta pink and pale lemon-yellow confetti bursting... |
| `relic.beast_double` | a trophy, checked | Double or Nothing | 1024x1024, clear ground | a big pale silver coin spinning on its edge, caught upright, both faces plain |
| `relic.beast_earplugs` | a trophy, checked | Earplugs | 1024x1024, clear ground | a pair of soft round foam earplugs, pool-tile cyan, in a small open slate-blue case |
| `relic.beast_indoor` | a trophy, checked | Indoor Voice | 1024x1024, clear ground | a small round slate-blue volume knob on a square cream wall plate, turned all the way down to its lowest notch, with one small hot magent... |
| `relic.beast_mixed_bag` | a trophy, checked | Mixed Bag | 1024x1024, clear ground | a small open drawstring bag of sage-green cloth spilling a jumble of odd small things: a pale silver key, a cream moth's feather, a small... |
| `relic.beast_padded` | a trophy, checked | The Padded Cage | 1024x1024, clear ground | a small square cage of pale silver-grey steel bars, its floor and its corners padded with plump quilted cream cushions |
| `relic.beast_padlock` | a trophy, checked | The Old Padlock | 1024x1024, clear ground | a heavy old padlock of pale silver-grey steel, worn smooth with age, its shackle shut, with a small hot magenta pink paper tag on a string |
| `relic.beast_pleaser` | a trophy, checked | Crowd Pleaser | 1024x1024, clear ground | a big foam hand of pool-tile cyan with one finger pointing up, the kind waved in a crowd |
| `relic.beast_popper` | a trophy, checked | Party Popper | 1024x1024, clear ground | a small party popper, a cone of pool-tile cyan card with its string pulled, a burst of pale lemon-yellow and hot magenta pink paper strea... |
| `relic.beast_ring_light` | a trophy, checked | Ring Light | 1024x1024, clear ground | a round ring light on a short slate-blue stand, its whole ring glowing a clean cool white |
| `relic.beast_spare_key` | a trophy, checked | Spare Key | 1024x1024, clear ground | a single old steel key, pale silver, tied by a string to a small cream paper tag |
| `relic.beast_stunt_mat` | a trophy, checked | Stunt Mat | 1024x1024, clear ground | a thick folded crash mat of pool-tile cyan with slate-blue edges, like a gym's |

## Named by the art tables alone

The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): `card.back_to_your_cells`, `card.do_not_hide`, `card.enormous_tip`, `card.hundred_days`, `card.keep_a_camera_on_it`, `card.last_to_leave`, `card.shut_the_door`, `card.the_prize`, `char.fallen_dclass.idle`, `char.fallen_scientist.idle`, `char.fallen_soldier.idle`, `char.fence_walker.attack`, `char.fence_walker.hit`, `char.fence_walker.idle`, `char.keeper.idle`, `char.kennel_dog.attack`, `char.kennel_dog.hit`, `char.kennel_dog.idle`, `char.player.attack`, `char.player.camattack`, `char.player.camhit`, `char.player.camidle`, `char.player.defeat`, `char.player.hit`, `char.player.host`, `char.player.idle`, `char.runner.attack`, `char.runner.defeat`, `char.runner.hit`, `char.runner.idle`, `char.trader.idle`, `char.villain.idle`, `panel.act1_close`, `relic.keys_to_nothing`, `relic.night_guards_cap`, `relic.runner_up_cup`.

## Finals no key names

16 finals under an id the game does not use: `bg.block.home`, `bg.cells.boiler`, `bg.cells.crates`, `bg.cells.cupboard`, `bg.cells.fire_door`, `bg.cells.gym`, `bg.cells.hall`, `bg.cells.isolation`, `bg.cells.laundry`, `bg.cells.lockers`, `bg.cells.nine`, `bg.cells.padded`, `bg.cells.post`, `bg.cells.showers`, `bg.offices.filing`, `bg.yard.gate`. Each is painted again under its key, or moved out of the finals folder.

