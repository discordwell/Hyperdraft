# Pelagic: the art handoff

Written 2026-12-20 at commit `16f04d8c7`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `lime-mat`, its packet `docs/yard/pelagic/style/packet-lime-mat.md`.
- A finished picture goes in `art-runs/yard-pelagic/final/lime-mat/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-pelagic/raw/lime-mat/` as `<file>.png` on the canvas below; `pnpm art:finals --game pelagic` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: the content alone (yard/games/pelagic/art/tables.ts does not exist). Each key's full prompt, where the tables have words for it, is in the data.

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 72 | 3 | 0 | 0 | 69 |
| relic | 22 | 0 | 0 | 0 | 22 |
| pose | 104 | 0 | 0 | 0 | 104 |
| place | 20 | 0 | 0 | 0 | 20 |
| panel | 3 | 0 | 0 | 0 | 3 |

215 keys the art checks ask a picture of have no final yet.

## Still to paint

| File | What | Name | Canvas | Words |
|---|---|---|---|---|
| `bg.case.a1_biggest` | a fight's place, checked | Carmine's Biggest | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_first_fangs` | a fight's place, checked | A Mouthful of Fangs | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_first_stragglers` | a fight's place, checked | Stragglers | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_first_threads` | a fight's place, checked | A Curtain of Threads | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_long` | a fight's place, checked | The Long One | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a1_shark` | a fight's place, checked | Blue Shark | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_fangtooth` | a fight's place, checked | Fangtooth | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_first_cold` | a fight's place, checked | Cold Squid | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_first_lamp` | a fight's place, checked | A Little Lamp | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_first_teeth` | a fight's place, checked | Teeth That Don't Fit | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_giant` | a fight's place, checked | The Long Arms | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a2_red` | a fight's place, checked | A Red Light | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_first_frozen` | a fight's place, checked | Frozen Squid | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_first_shells` | a fight's place, checked | Shell and Legs | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_first_slime` | a fight's place, checked | Hagfish | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_spider` | a fight's place, checked | Long Legs | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.a3_unfed` | a fight's place, checked | The One That Hasn't Eaten | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.boss_1` | a fight's place, checked | Broadbill | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.boss_2` | a fight's place, checked | Auntie Glim | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.boss_3` | a fight's place, checked | Carmine | 1672x941 | none yet: no scene in the art tables (places) |
| `card.barreleye` | a card, checked | Barreleye | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.basket_star` | a card, checked | Basket Star | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.black_water` | a card, checked | Black Water | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.boil_up` | a card, checked | Boil Up | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.brittle_star` | a card, checked | Brittle Star | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.change_colour` | a card, checked | Change Colour | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.curl_up` | a card, checked | Curl Up | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.dazzle` | a card, checked | Dazzle | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.dim_water` | a card, checked | Dim Water | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.drop_off` | a card, checked | Drop-off | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.eelpout` | a card, checked | Eelpout | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.feather_star` | a card, checked | Feather Star | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.feel_around` | a card, checked | Feel Around | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.firefly_squid` | a card, checked | Firefly Squid | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.flashlight_fish` | a card, checked | Flashlight Fish | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.glass_shrimp` | a card, checked | Glass Shrimp | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.goatfish` | a card, checked | Whisk | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.gobble` | a card, checked | Gobble | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.grab` | a card, checked | Grab | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.grenadier` | a card, checked | Grenadier | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.grouper` | a card, checked | Bosun | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.hatchetfish` | a card, checked | Hatchetfish | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.hot_light` | a card, checked | Hot Light | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.hot_plume` | a card, checked | Hot Plume | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.hot_seep` | a card, checked | Hot Seep | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.jet_away` | a card, checked | Jet Away | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_deserter` | a card, checked | The Squid Left Behind | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_deserter_late` | a card, checked | The Squid Left Behind | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_first` | a card, checked | The First Ones There | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_freed` | a card, checked | The Fish from the Net | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_pigs` | a card, checked | The Sea Pigs | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_sparks` | a card, checked | The Firefly Squid | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.kit_unfed` | a card, checked | The One That Hasn't Eaten | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.krill` | a card, checked | Krill | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.lantern_shark` | a card, checked | Lantern Shark | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.light_up` | a card, checked | Light Up | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.limpet` | a card, checked | Limpet | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.little_fry` | a card, checked | Little Fry | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.long_jet` | a card, checked | Long Jet | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.moray` | a card, checked | Moray | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.nip` | a card, checked | Nip | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.out_of_the_cloud` | a card, checked | Out of the Cloud | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.pelican_eel` | a card, checked | Pelican Eel | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.pick_through` | a card, checked | Pick Through | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.pyrosome` | a card, checked | Pyrosome | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.reef_edge` | a card, checked | Reef Edge | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.rockfish` | a card, checked | Rockfish | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.scale_worm` | a card, checked | Scale Worm | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.scaly_snail` | a card, checked | Scaly Snail | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.sea_cucumber` | a card, checked | Sea Cucumber | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.sea_lily` | a card, checked | Sea Lily | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.settle` | a card, checked | Settle | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.silt` | a card, checked | Silt | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.sinking` | a card, checked | Sinking | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.slime_eel` | a card, checked | Slime Eel | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.source_drift` | a card, checked | Drift Source | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.source_glow` | a card, checked | Glow Source | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.source_heat` | a card, checked | Heat Source | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.spawning_run` | a card, checked | Spawning Run | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.spout` | a card, checked | Spout | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.squat_lobster` | a card, checked | Squat Lobster | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.tripod_fish` | a card, checked | Tripod Fish | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.tube_worms` | a card, checked | Tube Worms | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.vent_keeper` | a card, checked | Vent Keeper | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.vent_octopus` | a card, checked | Vent Octopus | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.vent_shrimp` | a card, checked | Vent Shrimp | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.warm_shallows` | a card, checked | Warm Shallows | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.warm_silt` | a card, checked | Warm Silt | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.what_falls` | a card, checked | What Falls | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `char.hunter_a1_biggest.attack` | a foe's pose (attack), checked | Carmine's Biggest | 1024x1536, clear ground | none yet: no figure for hunter_a1_biggest in the art tables (cast) |
| `char.hunter_a1_biggest.hit` | a foe's pose (hit), checked | Carmine's Biggest | 1024x1536, clear ground | none yet: no figure for hunter_a1_biggest in the art tables (cast) |
| `char.hunter_a1_biggest.idle` | a foe's pose (idle), checked | Carmine's Biggest | 1024x1536, clear ground | none yet: no figure for hunter_a1_biggest in the art tables (cast) |
| `char.hunter_a1_biggest.leave` | a foe's pose (leave), checked | Carmine's Biggest | 1024x1536, clear ground | none yet: no figure for hunter_a1_biggest in the art tables (cast) |
| `char.hunter_a1_first_fangs.attack` | a foe's pose (attack), checked | Lancetfish | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_fangs in the art tables (cast) |
| `char.hunter_a1_first_fangs.hit` | a foe's pose (hit), checked | Lancetfish | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_fangs in the art tables (cast) |
| `char.hunter_a1_first_fangs.idle` | a foe's pose (idle), checked | Lancetfish | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_fangs in the art tables (cast) |
| `char.hunter_a1_first_fangs.leave` | a foe's pose (leave), checked | Lancetfish | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_fangs in the art tables (cast) |
| `char.hunter_a1_first_stragglers.attack` | a foe's pose (attack), checked | Pack Squid | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_stragglers in the art tables (cast) |
| `char.hunter_a1_first_stragglers.hit` | a foe's pose (hit), checked | Pack Squid | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_stragglers in the art tables (cast) |
| `char.hunter_a1_first_stragglers.idle` | a foe's pose (idle), checked | Pack Squid | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_stragglers in the art tables (cast) |
| `char.hunter_a1_first_stragglers.leave` | a foe's pose (leave), checked | Pack Squid | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_stragglers in the art tables (cast) |
| `char.hunter_a1_first_threads.attack` | a foe's pose (attack), checked | Jelly | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_threads in the art tables (cast) |
| `char.hunter_a1_first_threads.hit` | a foe's pose (hit), checked | Jelly | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_threads in the art tables (cast) |
| `char.hunter_a1_first_threads.idle` | a foe's pose (idle), checked | Jelly | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_threads in the art tables (cast) |
| `char.hunter_a1_first_threads.leave` | a foe's pose (leave), checked | Jelly | 1024x1536, clear ground | none yet: no figure for hunter_a1_first_threads in the art tables (cast) |
| `char.hunter_a1_long.attack` | a foe's pose (attack), checked | The Long One | 1024x1536, clear ground | none yet: no figure for hunter_a1_long in the art tables (cast) |
| `char.hunter_a1_long.hit` | a foe's pose (hit), checked | The Long One | 1024x1536, clear ground | none yet: no figure for hunter_a1_long in the art tables (cast) |
| `char.hunter_a1_long.idle` | a foe's pose (idle), checked | The Long One | 1024x1536, clear ground | none yet: no figure for hunter_a1_long in the art tables (cast) |
| `char.hunter_a1_long.leave` | a foe's pose (leave), checked | The Long One | 1024x1536, clear ground | none yet: no figure for hunter_a1_long in the art tables (cast) |
| `char.hunter_a1_shark.attack` | a foe's pose (attack), checked | Blue Shark | 1024x1536, clear ground | none yet: no figure for hunter_a1_shark in the art tables (cast) |
| `char.hunter_a1_shark.hit` | a foe's pose (hit), checked | Blue Shark | 1024x1536, clear ground | none yet: no figure for hunter_a1_shark in the art tables (cast) |
| `char.hunter_a1_shark.idle` | a foe's pose (idle), checked | Blue Shark | 1024x1536, clear ground | none yet: no figure for hunter_a1_shark in the art tables (cast) |
| `char.hunter_a1_shark.leave` | a foe's pose (leave), checked | Blue Shark | 1024x1536, clear ground | none yet: no figure for hunter_a1_shark in the art tables (cast) |
| `char.hunter_a2_fangtooth.attack` | a foe's pose (attack), checked | Fangtooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_fangtooth in the art tables (cast) |
| `char.hunter_a2_fangtooth.hit` | a foe's pose (hit), checked | Fangtooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_fangtooth in the art tables (cast) |
| `char.hunter_a2_fangtooth.idle` | a foe's pose (idle), checked | Fangtooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_fangtooth in the art tables (cast) |
| `char.hunter_a2_fangtooth.leave` | a foe's pose (leave), checked | Fangtooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_fangtooth in the art tables (cast) |
| `char.hunter_a2_first_cold.attack` | a foe's pose (attack), checked | Cold Squid | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_cold in the art tables (cast) |
| `char.hunter_a2_first_cold.hit` | a foe's pose (hit), checked | Cold Squid | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_cold in the art tables (cast) |
| `char.hunter_a2_first_cold.idle` | a foe's pose (idle), checked | Cold Squid | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_cold in the art tables (cast) |
| `char.hunter_a2_first_cold.leave` | a foe's pose (leave), checked | Cold Squid | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_cold in the art tables (cast) |
| `char.hunter_a2_first_lamp.attack` | a foe's pose (attack), checked | Dragonfish | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_lamp in the art tables (cast) |
| `char.hunter_a2_first_lamp.hit` | a foe's pose (hit), checked | Dragonfish | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_lamp in the art tables (cast) |
| `char.hunter_a2_first_lamp.idle` | a foe's pose (idle), checked | Dragonfish | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_lamp in the art tables (cast) |
| `char.hunter_a2_first_lamp.leave` | a foe's pose (leave), checked | Dragonfish | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_lamp in the art tables (cast) |
| `char.hunter_a2_first_teeth.attack` | a foe's pose (attack), checked | Daggertooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_teeth in the art tables (cast) |
| `char.hunter_a2_first_teeth.hit` | a foe's pose (hit), checked | Daggertooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_teeth in the art tables (cast) |
| `char.hunter_a2_first_teeth.idle` | a foe's pose (idle), checked | Daggertooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_teeth in the art tables (cast) |
| `char.hunter_a2_first_teeth.leave` | a foe's pose (leave), checked | Daggertooth | 1024x1536, clear ground | none yet: no figure for hunter_a2_first_teeth in the art tables (cast) |
| `char.hunter_a2_giant.attack` | a foe's pose (attack), checked | The Long Arms | 1024x1536, clear ground | none yet: no figure for hunter_a2_giant in the art tables (cast) |
| `char.hunter_a2_giant.hit` | a foe's pose (hit), checked | The Long Arms | 1024x1536, clear ground | none yet: no figure for hunter_a2_giant in the art tables (cast) |
| `char.hunter_a2_giant.idle` | a foe's pose (idle), checked | The Long Arms | 1024x1536, clear ground | none yet: no figure for hunter_a2_giant in the art tables (cast) |
| `char.hunter_a2_giant.leave` | a foe's pose (leave), checked | The Long Arms | 1024x1536, clear ground | none yet: no figure for hunter_a2_giant in the art tables (cast) |
| `char.hunter_a2_red.attack` | a foe's pose (attack), checked | Stoplight Loosejaw | 1024x1536, clear ground | none yet: no figure for hunter_a2_red in the art tables (cast) |
| `char.hunter_a2_red.hit` | a foe's pose (hit), checked | Stoplight Loosejaw | 1024x1536, clear ground | none yet: no figure for hunter_a2_red in the art tables (cast) |
| `char.hunter_a2_red.idle` | a foe's pose (idle), checked | Stoplight Loosejaw | 1024x1536, clear ground | none yet: no figure for hunter_a2_red in the art tables (cast) |
| `char.hunter_a2_red.leave` | a foe's pose (leave), checked | Stoplight Loosejaw | 1024x1536, clear ground | none yet: no figure for hunter_a2_red in the art tables (cast) |
| `char.hunter_a3_first_frozen.attack` | a foe's pose (attack), checked | Frozen Squid | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_frozen in the art tables (cast) |
| `char.hunter_a3_first_frozen.hit` | a foe's pose (hit), checked | Frozen Squid | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_frozen in the art tables (cast) |
| `char.hunter_a3_first_frozen.idle` | a foe's pose (idle), checked | Frozen Squid | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_frozen in the art tables (cast) |
| `char.hunter_a3_first_frozen.leave` | a foe's pose (leave), checked | Frozen Squid | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_frozen in the art tables (cast) |
| `char.hunter_a3_first_shells.attack` | a foe's pose (attack), checked | Giant Isopod | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_shells in the art tables (cast) |
| `char.hunter_a3_first_shells.hit` | a foe's pose (hit), checked | Giant Isopod | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_shells in the art tables (cast) |
| `char.hunter_a3_first_shells.idle` | a foe's pose (idle), checked | Giant Isopod | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_shells in the art tables (cast) |
| `char.hunter_a3_first_shells.leave` | a foe's pose (leave), checked | Giant Isopod | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_shells in the art tables (cast) |
| `char.hunter_a3_first_slime.attack` | a foe's pose (attack), checked | Hagfish Knot | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_slime in the art tables (cast) |
| `char.hunter_a3_first_slime.hit` | a foe's pose (hit), checked | Hagfish Knot | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_slime in the art tables (cast) |
| `char.hunter_a3_first_slime.idle` | a foe's pose (idle), checked | Hagfish Knot | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_slime in the art tables (cast) |
| `char.hunter_a3_first_slime.leave` | a foe's pose (leave), checked | Hagfish Knot | 1024x1536, clear ground | none yet: no figure for hunter_a3_first_slime in the art tables (cast) |
| `char.hunter_a3_spider.attack` | a foe's pose (attack), checked | Long Legs | 1024x1536, clear ground | none yet: no figure for hunter_a3_spider in the art tables (cast) |
| `char.hunter_a3_spider.hit` | a foe's pose (hit), checked | Long Legs | 1024x1536, clear ground | none yet: no figure for hunter_a3_spider in the art tables (cast) |
| `char.hunter_a3_spider.idle` | a foe's pose (idle), checked | Long Legs | 1024x1536, clear ground | none yet: no figure for hunter_a3_spider in the art tables (cast) |
| `char.hunter_a3_spider.leave` | a foe's pose (leave), checked | Long Legs | 1024x1536, clear ground | none yet: no figure for hunter_a3_spider in the art tables (cast) |
| `char.hunter_a3_unfed.attack` | a foe's pose (attack), checked | The One That Hasn't Eaten | 1024x1536, clear ground | none yet: no figure for hunter_a3_unfed in the art tables (cast) |
| `char.hunter_a3_unfed.hit` | a foe's pose (hit), checked | The One That Hasn't Eaten | 1024x1536, clear ground | none yet: no figure for hunter_a3_unfed in the art tables (cast) |
| `char.hunter_a3_unfed.idle` | a foe's pose (idle), checked | The One That Hasn't Eaten | 1024x1536, clear ground | none yet: no figure for hunter_a3_unfed in the art tables (cast) |
| `char.hunter_a3_unfed.leave` | a foe's pose (leave), checked | The One That Hasn't Eaten | 1024x1536, clear ground | none yet: no figure for hunter_a3_unfed in the art tables (cast) |
| `char.hunter_boss_1.attack` | a foe's pose (attack), checked | Broadbill | 1024x1536, clear ground | none yet: no figure for hunter_boss_1 in the art tables (cast) |
| `char.hunter_boss_1.hit` | a foe's pose (hit), checked | Broadbill | 1024x1536, clear ground | none yet: no figure for hunter_boss_1 in the art tables (cast) |
| `char.hunter_boss_1.idle` | a foe's pose (idle), checked | Broadbill | 1024x1536, clear ground | none yet: no figure for hunter_boss_1 in the art tables (cast) |
| `char.hunter_boss_1.leave` | a foe's pose (leave), checked | Broadbill | 1024x1536, clear ground | none yet: no figure for hunter_boss_1 in the art tables (cast) |
| `char.hunter_boss_2.attack` | a foe's pose (attack), checked | Auntie Glim | 1024x1536, clear ground | none yet: no figure for hunter_boss_2 in the art tables (cast) |
| `char.hunter_boss_2.hit` | a foe's pose (hit), checked | Auntie Glim | 1024x1536, clear ground | none yet: no figure for hunter_boss_2 in the art tables (cast) |
| `char.hunter_boss_2.idle` | a foe's pose (idle), checked | Auntie Glim | 1024x1536, clear ground | none yet: no figure for hunter_boss_2 in the art tables (cast) |
| `char.hunter_boss_2.leave` | a foe's pose (leave), checked | Auntie Glim | 1024x1536, clear ground | none yet: no figure for hunter_boss_2 in the art tables (cast) |
| `char.hunter_boss_3.attack` | a foe's pose (attack), checked | Carmine | 1024x1536, clear ground | none yet: no figure for hunter_boss_3 in the art tables (cast) |
| `char.hunter_boss_3.hit` | a foe's pose (hit), checked | Carmine | 1024x1536, clear ground | none yet: no figure for hunter_boss_3 in the art tables (cast) |
| `char.hunter_boss_3.idle` | a foe's pose (idle), checked | Carmine | 1024x1536, clear ground | none yet: no figure for hunter_boss_3 in the art tables (cast) |
| `char.hunter_boss_3.leave` | a foe's pose (leave), checked | Carmine | 1024x1536, clear ground | none yet: no figure for hunter_boss_3 in the art tables (cast) |
| `char.kin_drawn.attack` | a foe's pose (attack), checked | Bristlemouth | 1024x1536, clear ground | none yet: no figure for kin_drawn in the art tables (cast) |
| `char.kin_drawn.hit` | a foe's pose (hit), checked | Bristlemouth | 1024x1536, clear ground | none yet: no figure for kin_drawn in the art tables (cast) |
| `char.kin_drawn.idle` | a foe's pose (idle), checked | Bristlemouth | 1024x1536, clear ground | none yet: no figure for kin_drawn in the art tables (cast) |
| `char.kin_drawn.leave` | a foe's pose (leave), checked | Bristlemouth | 1024x1536, clear ground | none yet: no figure for kin_drawn in the art tables (cast) |
| `char.kin_hagfish.attack` | a foe's pose (attack), checked | Hagfish | 1024x1536, clear ground | none yet: no figure for kin_hagfish in the art tables (cast) |
| `char.kin_hagfish.hit` | a foe's pose (hit), checked | Hagfish | 1024x1536, clear ground | none yet: no figure for kin_hagfish in the art tables (cast) |
| `char.kin_hagfish.idle` | a foe's pose (idle), checked | Hagfish | 1024x1536, clear ground | none yet: no figure for kin_hagfish in the art tables (cast) |
| `char.kin_hagfish.leave` | a foe's pose (leave), checked | Hagfish | 1024x1536, clear ground | none yet: no figure for kin_hagfish in the art tables (cast) |
| `char.kin_isopod.attack` | a foe's pose (attack), checked | Isopod | 1024x1536, clear ground | none yet: no figure for kin_isopod in the art tables (cast) |
| `char.kin_isopod.hit` | a foe's pose (hit), checked | Isopod | 1024x1536, clear ground | none yet: no figure for kin_isopod in the art tables (cast) |
| `char.kin_isopod.idle` | a foe's pose (idle), checked | Isopod | 1024x1536, clear ground | none yet: no figure for kin_isopod in the art tables (cast) |
| `char.kin_isopod.leave` | a foe's pose (leave), checked | Isopod | 1024x1536, clear ground | none yet: no figure for kin_isopod in the art tables (cast) |
| `char.kin_light.attack` | a foe's pose (attack), checked | Little Light | 1024x1536, clear ground | none yet: no figure for kin_light in the art tables (cast) |
| `char.kin_light.hit` | a foe's pose (hit), checked | Little Light | 1024x1536, clear ground | none yet: no figure for kin_light in the art tables (cast) |
| `char.kin_light.idle` | a foe's pose (idle), checked | Little Light | 1024x1536, clear ground | none yet: no figure for kin_light in the art tables (cast) |
| `char.kin_light.leave` | a foe's pose (leave), checked | Little Light | 1024x1536, clear ground | none yet: no figure for kin_light in the art tables (cast) |
| `char.kin_squid.attack` | a foe's pose (attack), checked | Squid | 1024x1536, clear ground | none yet: no figure for kin_squid in the art tables (cast) |
| `char.kin_squid.hit` | a foe's pose (hit), checked | Squid | 1024x1536, clear ground | none yet: no figure for kin_squid in the art tables (cast) |
| `char.kin_squid.idle` | a foe's pose (idle), checked | Squid | 1024x1536, clear ground | none yet: no figure for kin_squid in the art tables (cast) |
| `char.kin_squid.leave` | a foe's pose (leave), checked | Squid | 1024x1536, clear ground | none yet: no figure for kin_squid in the art tables (cast) |
| `char.kin_thread.attack` | a foe's pose (attack), checked | Thread | 1024x1536, clear ground | none yet: no figure for kin_thread in the art tables (cast) |
| `char.kin_thread.hit` | a foe's pose (hit), checked | Thread | 1024x1536, clear ground | none yet: no figure for kin_thread in the art tables (cast) |
| `char.kin_thread.idle` | a foe's pose (idle), checked | Thread | 1024x1536, clear ground | none yet: no figure for kin_thread in the art tables (cast) |
| `char.kin_thread.leave` | a foe's pose (leave), checked | Thread | 1024x1536, clear ground | none yet: no figure for kin_thread in the art tables (cast) |
| `panel.intro_1` | the intro's first picture |  | 1672x941 | none yet: the art tables have no words for it |
| `panel.intro_2` | the intro's second picture |  | 1672x941 | none yet: the art tables have no words for it |
| `panel.intro_3` | the intro's third picture |  | 1672x941 | none yet: the art tables have no words for it |
| `relic.blot` | a keepsake, checked | Blot | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.boss_1_keepsake` | a keepsake, checked | Bill Chip | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.boss_2_keepsake` | a keepsake, checked | Scrap of Glim's Light | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.bright_pebble` | a keepsake, checked | Bright Pebble | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.comb_of_light` | a keepsake, checked | Comb of Light | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.crab_claw` | a keepsake, checked | Crab Claw | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.cracked_jar` | a keepsake, checked | Cracked Jar | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.cuttlebone` | a keepsake, checked | Cuttlebone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.glass_bottle` | a keepsake, checked | Glass Bottle | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.hollow_stone` | a keepsake, checked | Hollow Stone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.jawbone` | a keepsake, checked | Jawbone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.lantern_shard` | a keepsake, checked | Lantern Shard | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.mussel_shell` | a keepsake, checked | Mussel Shell | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.old_shell` | a keepsake, checked | Old Shell | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.pearl_shell` | a keepsake, checked | Pearl Shell | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.picked_bones` | a keepsake, checked | Picked Bones | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.pumice` | a keepsake, checked | Pumice | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.sea_glass` | a keepsake, checked | Sea Glass | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.shark_tooth` | a keepsake, checked | Shark Tooth | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.squirt` | a keepsake, checked | Squirt | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.sunken_log` | a keepsake, checked | Sunken Log | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.warm_stone` | a keepsake, checked | Warm Stone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |

## Named by the art tables alone

None.

## Finals no key names

54 finals under an id the game does not use: `bg.blue.ledge`, `bg.bottom.plain`, `bg.bottom.ribs`, `bg.sparks.canyon`, `card.comb_jelly`, `card.ink`, `card.snow`, `char.agnes.attack`, `char.agnes.hit`, `char.agnes.idle`, `char.bosun.attack`, `char.bosun.hit`, `char.bosun.idle`, `char.broadbill.attack`, `char.broadbill.hit`, `char.broadbill.idle`, `char.broadbill.leave`, `char.carmine.attack`, `char.carmine.hit`, `char.carmine.idle`, `char.carmine.leave`, `char.glim.attack`, `char.glim.hit`, `char.glim.idle`, `char.glim.leave`, `char.gulper.attack`, `char.gulper.hit`, `char.gulper.idle`, `char.gulper.leave`, `char.hairy_crab.attack`, `char.hairy_crab.hit`, `char.hairy_crab.idle`, `char.hairy_crab.leave`, `char.hollis.attack`, `char.hollis.hit`, `char.hollis.idle`, `char.isopod.attack`, `char.isopod.hit`, `char.isopod.idle`, `char.isopod.leave`, `char.maren.attack`, `char.maren.hit`, `char.maren.idle`, `char.pack_squid.attack`, `char.pack_squid.hit`, `char.pack_squid.idle`, `char.pack_squid.leave`, `char.whisk.attack`, `char.whisk.hit`, `char.whisk.idle`, `panel.parts`, `person.hollis`, `relic.bottle`, `relic.shell`. Each is painted again under its key, or moved out of the finals folder.

