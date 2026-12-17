# Only Skating: the art handoff

Written 2026-12-16 at commit `8dc80cc0c`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `hot-rose`, its packet `docs/yard/only-skating/style/packet-hot-rose.md`.
- A finished picture goes in `art-runs/yard-only-skating/final/hot-rose/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-only-skating/raw/hot-rose/` as `<file>.png` on the canvas below; `pnpm art:finals --game only-skating` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: yard/games/only-skating/art/tables.ts (artTables). Each key's full prompt, where the tables have words for it, is in the data.

## What changed since the handoff of 2026-12-15 (`../../../yard-trunk/yard/runs/only-skating/results/T7/r1/p0/fixer-handoff/art-handoff.json`, commit `df9abd44e`)

- Added: `bust.person_chaser`, `scene.a1-close`, `scene.a2-close`, `scene.a2-open`, `scene.a3-open`
- Dropped: none
- Renamed: none
- Its words changed: none
- Finals added: none
- Finals gone: none

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 36 | 6 | 0 | 0 | 30 |
| relic | 15 | 3 | 0 | 0 | 12 |
| pose | 96 | 18 | 0 | 0 | 78 |
| face | 10 | 0 | 0 | 0 | 10 |
| place | 48 | 4 | 0 | 0 | 44 |
| panel | 4 | 2 | 0 | 0 | 2 |
| other | 4 | 0 | 0 | 0 | 4 |

174 keys the art checks ask a picture of have no final yet.

## Still to paint

| File | What | Name | Canvas | Words |
|---|---|---|---|---|
| `bg.case.a1_again` | a fight's place, checked | Pressed Men Again | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_bells` | a fight's place, checked | The Bell Tower | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_boss` | a fight's place, checked | The Pay Wagon | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_bridge` | a fight's place, checked | The Closed Bridge | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_example` | a fight's place, checked | The Provost | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_first_bell` | a fight's place, checked | The Morning Bell | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_first_boots` | a fight's place, checked | Boots on the Stair | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_first_shrine` | a fight's place, checked | Wrights at the Bottom | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_hung` | a fight's place, checked | The Wrights' Shrine | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_knees` | a fight's place, checked | Sisters on the Stair | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_label` | a fight's place, checked | Spoken For | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_marble` | a fight's place, checked | The Nave | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_orders` | a fight's place, checked | The Unbending | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_pilgrims` | a fight's place, checked | The Holy Stair | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_poster` | a fight's place, checked | Wanted | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_rite` | a fight's place, checked | Wrights | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_sacks` | a fight's place, checked | Pressed Men | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_walker` | a fight's place, checked | The Walking Cathedral | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_air` | a fight's place, checked | The Floating Man | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_bigger` | a fight's place, checked | More Licences | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_boss` | a fight's place, checked | Suet the Cook | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_bowl` | a fight's place, checked | The Crater | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_debt` | a fight's place, checked | The Owing | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_first_scouts` | a fight's place, checked | Scouts | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_first_swarm` | a fight's place, checked | The Teeming | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_gap` | a fight's place, checked | The Flyover | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_hunt` | a fight's place, checked | The Huntsman | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_larder` | a fight's place, checked | The Larder | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_pots` | a fight's place, checked | The Field Kitchen | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_road` | a fight's place, checked | The Teeming, Grown | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_seal` | a fight's place, checked | The Licensed | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_trench` | a fight's place, checked | The Long Trench | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_boss` | a fight's place, checked | Lord Alabaster | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_ditch` | a fight's place, checked | The Ditch | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_early` | a fight's place, checked | The Bailiffs | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_famous` | a fight's place, checked | The Stairs of Old | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_first_brooms` | a fight's place, checked | Attendants | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_first_play` | a fight's place, checked | The Play | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_ledges` | a fight's place, checked | The Plaza | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_lost` | a fight's place, checked | A Long Way for a Bag | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_masks` | a fight's place, checked | The Forewarned | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_oath` | a fight's place, checked | The Oathless | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_rewrite` | a fight's place, checked | The Play, Again | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_seen` | a fight's place, checked | More Attendants | 1672x941 | none yet: no scene in the art tables (places) |
| `bust.person_boss_1` | a person's face, checked | Colonel Grimshaw | 1024x1024, clear ground | none yet: no person person_boss_1 in the art tables (people) |
| `bust.person_boss_2` | a person's face, checked | Suet the Cook | 1024x1024, clear ground | none yet: no person person_boss_2 in the art tables (people) |
| `bust.person_boss_3` | a person's face, checked | Lord Alabaster | 1024x1024, clear ground | none yet: no person person_boss_3 in the art tables (people) |
| `bust.person_chaser` | a person's face, checked | Sergeant Tolley | 1024x1024, clear ground | none yet: no person person_chaser in the art tables (people) |
| `bust.person_mentor` | a person's face, checked | Wheels | 1024x1024, clear ground | none yet: no person person_mentor in the art tables (people) |
| `bust.person_ranker` | a person's face, checked | a trooper | 1024x1024, clear ground | none yet: no person person_ranker in the art tables (people) |
| `bust.person_sellers` | a person's face, checked | the dark gods | 1024x1024, clear ground | none yet: no person person_sellers in the art tables (people) |
| `bust.person_sweeper` | a person's face, checked | an Attendant | 1024x1024, clear ground | none yet: no person person_sweeper in the art tables (people) |
| `bust.person_tagalong` | a person's face, checked | Nibs | 1024x1024, clear ground | none yet: no person person_tagalong in the art tables (people) |
| `bust.person_villain` | a person's face, checked | Velvet | 1024x1024, clear ground | none yet: no person person_villain in the art tables (people) |
| `card.ask_them` | a card, checked | Ask Them | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.bail_out` | a card, checked | Bail Out | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.boardslide` | a card, checked | Boardslide | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.boneless` | a card, checked | Boneless | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.borrowed_air` | a card, checked | Borrowed Air | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.brace` | a card, checked | Brace | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.crooked_grind` | a card, checked | Crooked Grind | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.everybody_falls` | a card, checked | Everybody Falls | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.fifty_fifty` | a card, checked | 50-50 | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.five_forty` | a card, checked | 540 | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.frontside_180` | a card, checked | Frontside 180 | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.hang_on` | a card, checked | Hang On | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.heelflip` | a card, checked | Heelflip | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kick_turn` | a card, checked | Kick Turn | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.late_flip` | a card, checked | Late Flip | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.lockdown` | a card, checked | Lockdown | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.melon` | a card, checked | Melon | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.mixtape` | a card, checked | Mixtape | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.nosegrind` | a card, checked | Nosegrind | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.owe_it` | a card, checked | Owe It | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.pebble` | a card, checked | Pebble | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.pop_out` | a card, checked | Pop Out | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.pressure_flip` | a card, checked | Pressure Flip | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.roll_away` | a card, checked | Roll Away | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.scout_the_spot` | a card, checked | Scout the Spot | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.sign_here` | a card, checked | Sign Here | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.stalefish` | a card, checked | Stalefish | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.tail_grab` | a card, checked | Tail Grab | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.three_sixty` | a card, checked | 360 | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.wind_up` | a card, checked | Wind Up | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `char.bailiff.attack` | a foe's pose (attack), checked | Bailiff | 1024x1536, clear ground | none yet: no figure for bailiff in the art tables (cast) |
| `char.bailiff.hit` | a foe's pose (hit), checked | Bailiff | 1024x1536, clear ground | none yet: no figure for bailiff in the art tables (cast) |
| `char.bailiff.idle` | a foe's pose (idle), checked | Bailiff | 1024x1536, clear ground | none yet: no figure for bailiff in the art tables (cast) |
| `char.cook.attack` | a foe's pose (attack), checked | Suet the Cook | 1024x1536, clear ground | none yet: no figure for cook in the art tables (cast) |
| `char.cook.contact` | a foe's pose (contact), checked | Suet the Cook | 1024x1536, clear ground | none yet: no figure for cook in the art tables (cast) |
| `char.cook.defeat` | a foe's pose (defeat), checked | Suet the Cook | 1024x1536, clear ground | none yet: no figure for cook in the art tables (cast) |
| `char.cook.hit` | a foe's pose (hit), checked | Suet the Cook | 1024x1536, clear ground | none yet: no figure for cook in the art tables (cast) |
| `char.cook.idle` | a foe's pose (idle), checked | Suet the Cook | 1024x1536, clear ground | none yet: no figure for cook in the art tables (cast) |
| `char.crater_attendant.attack` | a foe's pose (attack), checked | Crater Attendant | 1024x1536, clear ground | none yet: no figure for crater_attendant in the art tables (cast) |
| `char.crater_attendant.hit` | a foe's pose (hit), checked | Crater Attendant | 1024x1536, clear ground | none yet: no figure for crater_attendant in the art tables (cast) |
| `char.crater_attendant.idle` | a foe's pose (idle), checked | Crater Attendant | 1024x1536, clear ground | none yet: no figure for crater_attendant in the art tables (cast) |
| `char.crawler.attack` | a foe's pose (attack), checked | Crawler | 1024x1536, clear ground | none yet: no figure for crawler in the art tables (cast) |
| `char.crawler.hit` | a foe's pose (hit), checked | Crawler | 1024x1536, clear ground | none yet: no figure for crawler in the art tables (cast) |
| `char.crawler.idle` | a foe's pose (idle), checked | Crawler | 1024x1536, clear ground | none yet: no figure for crawler in the art tables (cast) |
| `char.deep_attendant.attack` | a foe's pose (attack), checked | Gallery Attendant | 1024x1536, clear ground | none yet: no figure for deep_attendant in the art tables (cast) |
| `char.deep_attendant.hit` | a foe's pose (hit), checked | Gallery Attendant | 1024x1536, clear ground | none yet: no figure for deep_attendant in the art tables (cast) |
| `char.deep_attendant.idle` | a foe's pose (idle), checked | Gallery Attendant | 1024x1536, clear ground | none yet: no figure for deep_attendant in the art tables (cast) |
| `char.deep_trooper.attack` | a foe's pose (attack), checked | Footsore Trooper | 1024x1536, clear ground | none yet: no figure for deep_trooper in the art tables (cast) |
| `char.deep_trooper.hit` | a foe's pose (hit), checked | Footsore Trooper | 1024x1536, clear ground | none yet: no figure for deep_trooper in the art tables (cast) |
| `char.deep_trooper.idle` | a foe's pose (idle), checked | Footsore Trooper | 1024x1536, clear ground | none yet: no figure for deep_trooper in the art tables (cast) |
| `char.front_trooper.attack` | a foe's pose (attack), checked | Front Trooper | 1024x1536, clear ground | none yet: no figure for front_trooper in the art tables (cast) |
| `char.front_trooper.hit` | a foe's pose (hit), checked | Front Trooper | 1024x1536, clear ground | none yet: no figure for front_trooper in the art tables (cast) |
| `char.front_trooper.idle` | a foe's pose (idle), checked | Front Trooper | 1024x1536, clear ground | none yet: no figure for front_trooper in the art tables (cast) |
| `char.huntsman.attack` | a foe's pose (attack), checked | The Huntsman | 1024x1536, clear ground | none yet: no figure for huntsman in the art tables (cast) |
| `char.huntsman.hit` | a foe's pose (hit), checked | The Huntsman | 1024x1536, clear ground | none yet: no figure for huntsman in the art tables (cast) |
| `char.huntsman.idle` | a foe's pose (idle), checked | The Huntsman | 1024x1536, clear ground | none yet: no figure for huntsman in the art tables (cast) |
| `char.knight.attack` | a foe's pose (attack), checked | Unbending Sentry | 1024x1536, clear ground | none yet: no figure for knight in the art tables (cast) |
| `char.knight.hit` | a foe's pose (hit), checked | Unbending Sentry | 1024x1536, clear ground | none yet: no figure for knight in the art tables (cast) |
| `char.knight.idle` | a foe's pose (idle), checked | Unbending Sentry | 1024x1536, clear ground | none yet: no figure for knight in the art tables (cast) |
| `char.knight_captain.attack` | a foe's pose (attack), checked | Unbending Captain | 1024x1536, clear ground | none yet: no figure for knight_captain in the art tables (cast) |
| `char.knight_captain.hit` | a foe's pose (hit), checked | Unbending Captain | 1024x1536, clear ground | none yet: no figure for knight_captain in the art tables (cast) |
| `char.knight_captain.idle` | a foe's pose (idle), checked | Unbending Captain | 1024x1536, clear ground | none yet: no figure for knight_captain in the art tables (cast) |
| `char.lord.attack` | a foe's pose (attack), checked | Lord Alabaster | 1024x1536, clear ground | none yet: no figure for lord in the art tables (cast) |
| `char.lord.contact` | a foe's pose (contact), checked | Lord Alabaster | 1024x1536, clear ground | none yet: no figure for lord in the art tables (cast) |
| `char.lord.defeat` | a foe's pose (defeat), checked | Lord Alabaster | 1024x1536, clear ground | none yet: no figure for lord in the art tables (cast) |
| `char.lord.hit` | a foe's pose (hit), checked | Lord Alabaster | 1024x1536, clear ground | none yet: no figure for lord in the art tables (cast) |
| `char.lord.idle` | a foe's pose (idle), checked | Lord Alabaster | 1024x1536, clear ground | none yet: no figure for lord in the art tables (cast) |
| `char.marshal.attack` | a foe's pose (attack), checked | The Provost | 1024x1536, clear ground | none yet: no figure for marshal in the art tables (cast) |
| `char.marshal.hit` | a foe's pose (hit), checked | The Provost | 1024x1536, clear ground | none yet: no figure for marshal in the art tables (cast) |
| `char.marshal.idle` | a foe's pose (idle), checked | The Provost | 1024x1536, clear ground | none yet: no figure for marshal in the art tables (cast) |
| `char.mummer.attack` | a foe's pose (attack), checked | Mummer | 1024x1536, clear ground | none yet: no figure for mummer in the art tables (cast) |
| `char.mummer.hit` | a foe's pose (hit), checked | Mummer | 1024x1536, clear ground | none yet: no figure for mummer in the art tables (cast) |
| `char.mummer.idle` | a foe's pose (idle), checked | Mummer | 1024x1536, clear ground | none yet: no figure for mummer in the art tables (cast) |
| `char.oathless.attack` | a foe's pose (attack), checked | Oathless Knight | 1024x1536, clear ground | none yet: no figure for oathless in the art tables (cast) |
| `char.oathless.hit` | a foe's pose (hit), checked | Oathless Knight | 1024x1536, clear ground | none yet: no figure for oathless in the art tables (cast) |
| `char.oathless.idle` | a foe's pose (idle), checked | Oathless Knight | 1024x1536, clear ground | none yet: no figure for oathless in the art tables (cast) |
| `char.owing.attack` | a foe's pose (attack), checked | Owing Skater | 1024x1536, clear ground | none yet: no figure for owing in the art tables (cast) |
| `char.owing.hit` | a foe's pose (hit), checked | Owing Skater | 1024x1536, clear ground | none yet: no figure for owing in the art tables (cast) |
| `char.owing.idle` | a foe's pose (idle), checked | Owing Skater | 1024x1536, clear ground | none yet: no figure for owing in the art tables (cast) |
| `char.pay_wagon.attack` | a foe's pose (attack), checked | The Pay Wagon | 1024x1536, clear ground | none yet: no figure for pay_wagon in the art tables (cast) |
| `char.pay_wagon.contact` | a foe's pose (contact), checked | The Pay Wagon | 1024x1536, clear ground | none yet: no figure for pay_wagon in the art tables (cast) |
| `char.pay_wagon.defeat` | a foe's pose (defeat), checked | The Pay Wagon | 1024x1536, clear ground | none yet: no figure for pay_wagon in the art tables (cast) |
| `char.pay_wagon.hit` | a foe's pose (hit), checked | The Pay Wagon | 1024x1536, clear ground | none yet: no figure for pay_wagon in the art tables (cast) |
| `char.pay_wagon.idle` | a foe's pose (idle), checked | The Pay Wagon | 1024x1536, clear ground | none yet: no figure for pay_wagon in the art tables (cast) |
| `char.privateer.attack` | a foe's pose (attack), checked | Licensed Privateer | 1024x1536, clear ground | none yet: no figure for privateer in the art tables (cast) |
| `char.privateer.hit` | a foe's pose (hit), checked | Licensed Privateer | 1024x1536, clear ground | none yet: no figure for privateer in the art tables (cast) |
| `char.privateer.idle` | a foe's pose (idle), checked | Licensed Privateer | 1024x1536, clear ground | none yet: no figure for privateer in the art tables (cast) |
| `char.provost.attack` | a foe's pose (attack), checked | Provost's Man | 1024x1536, clear ground | none yet: no figure for provost in the art tables (cast) |
| `char.provost.hit` | a foe's pose (hit), checked | Provost's Man | 1024x1536, clear ground | none yet: no figure for provost in the art tables (cast) |
| `char.provost.idle` | a foe's pose (idle), checked | Provost's Man | 1024x1536, clear ground | none yet: no figure for provost in the art tables (cast) |
| `char.seer.attack` | a foe's pose (attack), checked | Long Mask | 1024x1536, clear ground | none yet: no figure for seer in the art tables (cast) |
| `char.seer.hit` | a foe's pose (hit), checked | Long Mask | 1024x1536, clear ground | none yet: no figure for seer in the art tables (cast) |
| `char.seer.idle` | a foe's pose (idle), checked | Long Mask | 1024x1536, clear ground | none yet: no figure for seer in the art tables (cast) |
| `char.sergeant.attack` | a foe's pose (attack), checked | Sergeant | 1024x1536, clear ground | none yet: no figure for sergeant in the art tables (cast) |
| `char.sergeant.hit` | a foe's pose (hit), checked | Sergeant | 1024x1536, clear ground | none yet: no figure for sergeant in the art tables (cast) |
| `char.sergeant.idle` | a foe's pose (idle), checked | Sergeant | 1024x1536, clear ground | none yet: no figure for sergeant in the art tables (cast) |
| `char.shrine_walker.attack` | a foe's pose (attack), checked | The Walking Cathedral | 1024x1536, clear ground | none yet: no figure for shrine_walker in the art tables (cast) |
| `char.shrine_walker.hit` | a foe's pose (hit), checked | The Walking Cathedral | 1024x1536, clear ground | none yet: no figure for shrine_walker in the art tables (cast) |
| `char.shrine_walker.idle` | a foe's pose (idle), checked | The Walking Cathedral | 1024x1536, clear ground | none yet: no figure for shrine_walker in the art tables (cast) |
| `char.sister.attack` | a foe's pose (attack), checked | Sister of the Stair | 1024x1536, clear ground | none yet: no figure for sister in the art tables (cast) |
| `char.sister.hit` | a foe's pose (hit), checked | Sister of the Stair | 1024x1536, clear ground | none yet: no figure for sister in the art tables (cast) |
| `char.sister.idle` | a foe's pose (idle), checked | Sister of the Stair | 1024x1536, clear ground | none yet: no figure for sister in the art tables (cast) |
| `char.swarm_mother.attack` | a foe's pose (attack), checked | Gorged Crawler | 1024x1536, clear ground | none yet: no figure for swarm_mother in the art tables (cast) |
| `char.swarm_mother.hit` | a foe's pose (hit), checked | Gorged Crawler | 1024x1536, clear ground | none yet: no figure for swarm_mother in the art tables (cast) |
| `char.swarm_mother.idle` | a foe's pose (idle), checked | Gorged Crawler | 1024x1536, clear ground | none yet: no figure for swarm_mother in the art tables (cast) |
| `char.wright.attack` | a foe's pose (attack), checked | Wright | 1024x1536, clear ground | none yet: no figure for wright in the art tables (cast) |
| `char.wright.hit` | a foe's pose (hit), checked | Wright | 1024x1536, clear ground | none yet: no figure for wright in the art tables (cast) |
| `char.wright.idle` | a foe's pose (idle), checked | Wright | 1024x1536, clear ground | none yet: no figure for wright in the art tables (cast) |
| `panel.intro_road` | the intro's third picture |  | 1672x941 | A double page of a hand-made skate zine, seen flat from straight above and filling the whole picture: bare paper with its gutter down the... |
| `panel.intro_zine` | the intro's second picture |  | 1672x941 | Wheels's shop, a cramped workshop under a stair of the cathedral city, at night: racks of old skateboard decks along the back wall in pal... |
| `relic.bailiffs_receipt` | a part, checked | Bailiff's Receipt | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.bell_metal_bearings` | a part, checked | Bell-Metal Bearings | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.brass_kicktail` | a part, checked | Brass Kicktail | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.cracked_deck` | a part, checked | Cracked Deck | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.hook_bearings` | a part, checked | Hook Bearings | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.marble_bearings` | a part, checked | Marble Bearings | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.organ_pipe_trucks` | a part, checked | Organ-Pipe Trucks | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.patchwork_deck` | a part, checked | Patchwork Deck | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.shrine_nose` | a part, checked | Shrine Nose | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.slate_grip_tape` | a part, checked | Slate Grip Tape | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.trench_wheels` | a part, checked | Trench Wheels | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.wire_pads` | a part, checked | Wire Pads | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `scene.a1-close` | a picture of act 1's closing |  | 1024x1024 | none yet: the art tables have no words for it |
| `scene.a2-close` | a picture of act 2's closing |  | 1024x1024 | none yet: the art tables have no words for it |
| `scene.a2-open` | a picture of act 2's opening |  | 1024x1024 | none yet: the art tables have no words for it |
| `scene.a3-open` | a picture of act 3's opening |  | 1024x1024 | none yet: the art tables have no words for it |

## Named by the art tables alone

The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): `bg.city.rail`, `bg.city.stair`, `bg.dome.plinth`, `bg.front.trench`, `card.drop_in`, `card.grind`, `card.seven_twenty`, `char.mentor.idle`, `char.player.attack`, `char.player.hit`, `char.player.idle`, `char.unbending.attack`, `char.unbending.hit`, `char.unbending.idle`, `char.villain.idle`, `char.villain.sit`, `panel.act1_lift`, `relic.bell_truck`, `relic.marble_wheels`, `relic.ration_grip`.

## Finals no key names

None.

