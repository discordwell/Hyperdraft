# The King Below: the art handoff

Written 2026-12-18 at commit `ad37afecc`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `voxel`, its packet `yard/games/delve/style/packet-voxel.md`.
- A finished picture goes in `art-runs/yard-delve/final/voxel/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-delve/raw/voxel/` as `<file>.png` on the canvas below; `pnpm art:finals --game delve` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: yard/games/delve/art/tables.ts (art). Each key's full prompt, where the tables have words for it, is in the data.

## What changed since the handoff of 2026-12-17 (`../../yard-trunk/yard/runs/delve/art-handoff.json`, commit `deec99cd6`)

- Added: `bg.case.delve_a1_diggers`, `bg.case.delve_a1_diggings`, `bg.case.delve_a1_down`, `bg.case.delve_a1_late`, `bg.case.delve_a1_mule`, `bg.case.delve_a1_open_floor`, `bg.case.delve_a1_open_rocks`, `bg.case.delve_a1_orchard`, `bg.case.delve_a1_ring`, `bg.case.delve_a1_rock`, `bg.case.delve_a1_rocks`, `bg.case.delve_a1_tinker`, `bg.case.delve_a1_vein`, `bg.case.delve_a2_foreman`, `bg.case.delve_a2_horn`, `bg.case.delve_a2_iron`, `bg.case.delve_a2_lake`, `bg.case.delve_a2_lamp`, `bg.case.delve_a2_moss`, `bg.case.delve_a2_ravine`, `bg.case.delve_a2_scaffold`, `bg.case.delve_fight_301`, `bg.case.delve_fight_302`, `bg.case.delve_fight_303`, `bg.case.delve_fight_304`, `bg.case.delve_fight_305`, `bg.case.delve_fight_306`, `bust.delve_flock`, `bust.delve_mule`, `bust.delve_surveyor`, `bust.delve_tinker`, `char.delve_bearer.attack`, `char.delve_bearer.defeat`, `char.delve_bearer.hit`, `char.delve_bearer.idle`, `char.delve_bearer.recover`, `char.delve_climber.attack`, `char.delve_climber.defeat`, `char.delve_climber.hit`, `char.delve_climber.idle`, `char.delve_climber.recover`, `char.delve_dam.attack`, `char.delve_dam.defeat`, `char.delve_dam.hit`, `char.delve_dam.idle`, `char.delve_dam.recover`, `char.delve_delver.attack`, `char.delve_delver.defeat`, `char.delve_delver.hit`, `char.delve_delver.idle`, `char.delve_delver.recover`, `char.delve_foreman.attack`, `char.delve_foreman.defeat`, `char.delve_foreman.hit`, `char.delve_foreman.idle`, `char.delve_foreman.recover`, `char.delve_gnawer.attack`, `char.delve_gnawer.defeat`, `char.delve_gnawer.hit`, `char.delve_gnawer.idle`, `char.delve_gnawer.recover`, `char.delve_hallminer.attack`, `char.delve_hallminer.defeat`, `char.delve_hallminer.hit`, `char.delve_hallminer.idle`, `char.delve_hallminer.recover`, `char.delve_hod.attack`, `char.delve_hod.defeat`, `char.delve_hod.hit`, `char.delve_hod.idle`, `char.delve_hod.recover`, `char.delve_hornblower.attack`, `char.delve_hornblower.defeat`, `char.delve_hornblower.hit`, `char.delve_hornblower.idle`, `char.delve_hornblower.recover`, `char.delve_hound.attack`, `char.delve_hound.defeat`, `char.delve_hound.hit`, `char.delve_hound.idle`, `char.delve_hound.recover`, `char.delve_pebble.attack`, `char.delve_pebble.defeat`, `char.delve_pebble.hit`, `char.delve_pebble.idle`, `char.delve_pebble.recover`, `char.delve_ringstone.attack`, `char.delve_ringstone.defeat`, `char.delve_ringstone.hit`, `char.delve_ringstone.idle`, `char.delve_ringstone.recover`, `char.delve_thief.attack`, `char.delve_thief.defeat`, `char.delve_thief.hit`, `char.delve_thief.idle`, `char.delve_thief.recover`
- Dropped: none
- Renamed: none
- Its words changed: none
- Finals added: none
- Finals gone: none

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 107 | 5 | 0 | 0 | 102 |
| relic | 48 | 0 | 0 | 0 | 48 |
| pose | 165 | 100 | 0 | 0 | 65 |
| face | 7 | 3 | 0 | 0 | 4 |
| place | 52 | 5 | 0 | 0 | 47 |
| panel | 6 | 6 | 0 | 0 | 0 |

266 keys the art checks ask a picture of have no final yet.

## Still to paint

| File | What | Name | Canvas | Words |
|---|---|---|---|---|
| `bg.case.delve_a1_diggers` | a fight's place, checked | The Burrow's End | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_diggings` | a fight's place, checked | Marl's Old Diggings | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_down` | a fight's place, checked | Straight Down | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_late` | a fight's place, checked | The Bottom of the Hole | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_mule` | a fight's place, checked | Tansy's Mule | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_open_floor` | a fight's place, checked | Under the Floor | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_open_rocks` | a fight's place, checked | Walking Rocks | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_orchard` | a fight's place, checked | The Orchard | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_ring` | a fight's place, checked | The Stone Ring | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_rock` | a fight's place, checked | The Lone Rock | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_rocks` | a fight's place, checked | More Rocks | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_tinker` | a fight's place, checked | Caught Out | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a1_vein` | a fight's place, checked | Bluesilver | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_foreman` | a fight's place, checked | The Foreman | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_horn` | a fight's place, checked | The Horn-blower | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_iron` | a fight's place, checked | Lake-iron | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_lake` | a fight's place, checked | The Still Lake | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_lamp` | a fight's place, checked | Marl's Lamp | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_moss` | a fight's place, checked | Glow Moss | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_ravine` | a fight's place, checked | The Ravine | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_a2_scaffold` | a fight's place, checked | The Scaffold | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_1` | a fight's place, checked | Wolves at the Door | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_10` | a fight's place, checked | Crawlers | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_11` | a fight's place, checked | Watch on the Shelf | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_12` | a fight's place, checked | Shell and Eel | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_13` | a fight's place, checked | The Thing in the Lake | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_14` | a fight's place, checked | The Mason | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_15` | a fight's place, checked | The Miners | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_16` | a fight's place, checked | A Mender at the Wall | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_17` | a fight's place, checked | Lamp-eaters | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_18` | a fight's place, checked | The Menders' Yard | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_19` | a fight's place, checked | The Shield-bearer | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_2` | a fight's place, checked | An Old Tunnel | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_20` | a fight's place, checked | The King | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_3` | a fight's place, checked | The Burrow | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_301` | a fight's place, checked | The Keystone | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_302` | a fight's place, checked | The Horn Hall | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_303` | a fight's place, checked | A Dry Fountain | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_304` | a fight's place, checked | Stone Hounds | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_305` | a fight's place, checked | The King's Gate | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_306` | a fight's place, checked | The Lamp-thief | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_4` | a fight's place, checked | Bear in the Hill | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_5` | a fight's place, checked | Three Wolves | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_6` | a fight's place, checked | The Ice Cave | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_7` | a fight's place, checked | The Great Tor | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_8` | a fight's place, checked | Out of the Lake | 1672x941 | none yet: no scene in the art tables (places) |
| `bg.case.delve_fight_9` | a fight's place, checked | The Shell-Beast | 1672x941 | none yet: no scene in the art tables (places) |
| `bust.delve_flock` | a person's face, checked | The wild sheep | 1024x1024, clear ground | none yet: no person delve_flock in the art tables (people) |
| `bust.delve_mule` | a person's face, checked | Tansy's mule | 1024x1024, clear ground | none yet: no person delve_mule in the art tables (people) |
| `bust.delve_surveyor` | a person's face, checked | Marl | 1024x1024, clear ground | none yet: no person delve_surveyor in the art tables (people) |
| `bust.delve_tinker` | a person's face, checked | The tinker | 1024x1024, clear ground | none yet: no person delve_tinker in the art tables (people) |
| `card.delve_adze` | a card, checked | Adze | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_ambush` | a card, checked | Ambush | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_anvil` | a card, checked | Anvil | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_aside` | a card, checked | Set Aside | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_auger` | a card, checked | Auger | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_bar` | a card, checked | Quarryman's Bar | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_barrow` | a card, checked | Wheelbarrow | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_behindstones` | a card, checked | Stand Behind the Stones | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_behindwall` | a card, checked | Behind the Wall | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_brace` | a card, checked | Brace | 1536x512 | A timber brace wedged under a sagging block in a tunnel roof, holding it up. |
| `card.delve_breakguard` | a card, checked | Break Guard | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_brittle` | a card, checked | Brittle Ground | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_burst` | a card, checked | Burst the Vein | 1536x512 | A vein of bluesilver bursting out of a block of stone in a spray of ore cubes. |
| `card.delve_buttress` | a card, checked | Buttress | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_capstone` | a card, checked | Capstone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_cart` | a card, checked | Ore Cart | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_cast` | a card, checked | Cast the Light | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_cavein` | a card, checked | Cave-In | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_chisel` | a card, checked | Chisel | 1536x512 | A bluesilver chisel set to the joint between two cut blocks of stone, a small hammer raised over it. |
| `card.delve_clear` | a card, checked | Clear the Rubble | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_commission` | a card, checked | Keld's Commission | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_counterweight` | a card, checked | Counterweight | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_counting` | a card, checked | Counting Stones | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_crowbar` | a card, checked | Crowbar | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_crust` | a card, checked | Crust of Bread | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_dazzle` | a card, checked | Dazzle | 1536x512 | A lampstone flashing white in a dark cave, the eyes of the things in the dark screwed shut against it. |
| `card.delve_digin` | a card, checked | Dig In | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_door` | a card, checked | Brace the Door | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_doubleshift` | a card, checked | Double Shift | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_dowsing` | a card, checked | Dowsing | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_drawedge` | a card, checked | Draw the Edge | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_drill` | a card, checked | Plug Drill | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_drive` | a card, checked | Drive Home | 1536x512 | A pick driven deep into the last block of a row of cut blocks, every block before it cracked by the blows that came first. |
| `card.delve_echo` | a card, checked | Deep Echo | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_edgeonedge` | a card, checked | Edge on Edge | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_eyes` | a card, checked | Night Eyes | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_faultline` | a card, checked | Fault Line | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_featherplug` | a card, checked | Feather and Plug | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_findgrain` | a card, checked | Find the Grain | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_fold` | a card, checked | Raise the Fold | 1536x512 | A low wall of blocks raised round a fold of sheep on the meadow, the wall's top course set with sharp stones. |
| `card.delve_follow` | a card, checked | Follow the Vein | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_foot` | a card, checked | Set the Foot | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_gad` | a card, checked | Hammer and Gad | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_gap` | a card, checked | Leave a Gap | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_gatepost` | a card, checked | Gatepost | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_getbehind` | a card, checked | Get Behind the Wall | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_glowworm` | a card, checked | Glowworm Jar | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_grain` | a card, checked | Read the Grain | 1536x512 | A hand laid flat on a block of slate, the stone's grain showing as pale lines that run to one weak place. |
| `card.delve_guide` | a card, checked | Guide Stone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_hail` | a card, checked | Hail of Stones | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_hammer` | a card, checked | Hammer | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_hatchet` | a card, checked | Hatchet | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_heaped` | a card, checked | Heaped Cairn | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_heirloom` | a card, checked | Keld's Heirloom | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_holdsplit` | a card, checked | Hold the Split | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_hone` | a card, checked | Hone | 1536x512 | A bluesilver blade laid on a whetstone block, a bright edge running along it. |
| `card.delve_hurdle` | a card, checked | Gate Hurdle | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_hush` | a card, checked | Hush | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_ineyes` | a card, checked | Lamp in the Eyes | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_kit` | a card, checked | Tinker's Kit | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_landslide` | a card, checked | Landslide | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_lightroom` | a card, checked | Light the Room | 1536x512 | A pane of lampstone in a frame of four posts standing on its block, its light reaching out past the frame into a dark room. |
| `card.delve_longshift` | a card, checked | Long Shift | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_luckyfind` | a card, checked | Lucky Find | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_mark` | a card, checked | Keld's Mark | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_mattock` | a card, checked | Mattock | 1536x512 | A broad mattock of bluesilver, its wide blade buried in a block of violet soil, clods of soil cubes thrown up round it. |
| `card.delve_mirror` | a card, checked | Mirror Stone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_moonstone` | a card, checked | Moonstone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_motherlode` | a card, checked | Mother Lode | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_muffle` | a card, checked | Muffle | 1536x512 | A pick wrapped in rags, striking a block of stone with no sound, the rings of noise round it gone still. |
| `card.delve_niche` | a card, checked | Lamp Niche | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_noon` | a card, checked | Bright as Day | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_pail` | a card, checked | False Dawn | 1536x512 | A pail of glowing daylight held up in a dark tunnel, pale light spilling over its rim like a false dawn. |
| `card.delve_paydirt` | a card, checked | Pay Dirt | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_peg` | a card, checked | Take Down a Peg | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_penin` | a card, checked | Pen Them In | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_prop` | a card, checked | Set a Prop | 1536x512 | A pit-prop of stacked stones under a tunnel's roof, a small cube of lampstone set on its top. |
| `card.delve_raisecourse` | a card, checked | Raise a Course | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_rampart` | a card, checked | Rampart | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_readstones` | a card, checked | Read the Stones | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_rebuild` | a card, checked | Rebuild | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_rubble` | a card, checked | Rubble | 1536x512 | A heap of broken stone blocks and grit filling a place in a tunnel, nothing of use in it. |
| `card.delve_runcrack` | a card, checked | Run the Crack | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_salt` | a card, checked | Sand the Blocks | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_sap` | a card, checked | Sap | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_shake` | a card, checked | Shake Loose | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_shatter` | a card, checked | Shatter | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_shim` | a card, checked | Shim | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_sledge` | a card, checked | Sledge | 1536x512 | A heavy sledge of dark iron on a long haft coming down on a block of slate, the block split down its middle. |
| `card.delve_spit` | a card, checked | Spit on Your Hands | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_split` | a card, checked | Split the Stone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_staggered` | a card, checked | Staggered Stones | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_standing` | a card, checked | Standing Stone | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_swing` | a card, checked | Swing Through | 1536x512 | A pick swung right through a row of three blocks, the blocks bursting apart along its path. |
| `card.delve_tailings` | a card, checked | Tailings Heap | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_temper` | a card, checked | Temper | 1536x512 | A grindstone of cubes on a wooden frame, a bluesilver blade laid to it, a fan of pale sparks off its edge. |
| `card.delve_topple` | a card, checked | Topple | 1536x512 | A wall of cut blocks toppling forward, its top course already falling. |
| `card.delve_turf` | a card, checked | Turf Wall | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_waymark` | a card, checked | Waymark | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_weakspot` | a card, checked | Every Weak Spot | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_wedge` | a card, checked | Wedge | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `card.delve_wind` | a card, checked | Second Wind | 1536x512 | none yet: no brief in art/subjects/cards.json |
| `char.delve_bearer.attack` | a foe's pose (attack), checked | Shield-bearer | 1024x1536, clear ground | none yet: no figure for delve_bearer in the art tables (cast) |
| `char.delve_bearer.defeat` | a foe's pose (defeat), checked | Shield-bearer | 1024x1536, clear ground | none yet: no figure for delve_bearer in the art tables (cast) |
| `char.delve_bearer.hit` | a foe's pose (hit), checked | Shield-bearer | 1024x1536, clear ground | none yet: no figure for delve_bearer in the art tables (cast) |
| `char.delve_bearer.idle` | a foe's pose (idle), checked | Shield-bearer | 1024x1536, clear ground | none yet: no figure for delve_bearer in the art tables (cast) |
| `char.delve_bearer.recover` | a foe's pose (recover), checked | Shield-bearer | 1024x1536, clear ground | none yet: no figure for delve_bearer in the art tables (cast) |
| `char.delve_climber.attack` | a foe's pose (attack), checked | Ravine Climber | 1024x1536, clear ground | none yet: no figure for delve_climber in the art tables (cast) |
| `char.delve_climber.defeat` | a foe's pose (defeat), checked | Ravine Climber | 1024x1536, clear ground | none yet: no figure for delve_climber in the art tables (cast) |
| `char.delve_climber.hit` | a foe's pose (hit), checked | Ravine Climber | 1024x1536, clear ground | none yet: no figure for delve_climber in the art tables (cast) |
| `char.delve_climber.idle` | a foe's pose (idle), checked | Ravine Climber | 1024x1536, clear ground | none yet: no figure for delve_climber in the art tables (cast) |
| `char.delve_climber.recover` | a foe's pose (recover), checked | Ravine Climber | 1024x1536, clear ground | none yet: no figure for delve_climber in the art tables (cast) |
| `char.delve_dam.attack` | a foe's pose (attack), checked | Den Mother | 1024x1536, clear ground | none yet: no figure for delve_dam in the art tables (cast) |
| `char.delve_dam.defeat` | a foe's pose (defeat), checked | Den Mother | 1024x1536, clear ground | none yet: no figure for delve_dam in the art tables (cast) |
| `char.delve_dam.hit` | a foe's pose (hit), checked | Den Mother | 1024x1536, clear ground | none yet: no figure for delve_dam in the art tables (cast) |
| `char.delve_dam.idle` | a foe's pose (idle), checked | Den Mother | 1024x1536, clear ground | none yet: no figure for delve_dam in the art tables (cast) |
| `char.delve_dam.recover` | a foe's pose (recover), checked | Den Mother | 1024x1536, clear ground | none yet: no figure for delve_dam in the art tables (cast) |
| `char.delve_delver.attack` | a foe's pose (attack), checked | Great Digger | 1024x1536, clear ground | none yet: no figure for delve_delver in the art tables (cast) |
| `char.delve_delver.defeat` | a foe's pose (defeat), checked | Great Digger | 1024x1536, clear ground | none yet: no figure for delve_delver in the art tables (cast) |
| `char.delve_delver.hit` | a foe's pose (hit), checked | Great Digger | 1024x1536, clear ground | none yet: no figure for delve_delver in the art tables (cast) |
| `char.delve_delver.idle` | a foe's pose (idle), checked | Great Digger | 1024x1536, clear ground | none yet: no figure for delve_delver in the art tables (cast) |
| `char.delve_delver.recover` | a foe's pose (recover), checked | Great Digger | 1024x1536, clear ground | none yet: no figure for delve_delver in the art tables (cast) |
| `char.delve_foreman.attack` | a foe's pose (attack), checked | Foreman | 1024x1536, clear ground | none yet: no figure for delve_foreman in the art tables (cast) |
| `char.delve_foreman.defeat` | a foe's pose (defeat), checked | Foreman | 1024x1536, clear ground | none yet: no figure for delve_foreman in the art tables (cast) |
| `char.delve_foreman.hit` | a foe's pose (hit), checked | Foreman | 1024x1536, clear ground | none yet: no figure for delve_foreman in the art tables (cast) |
| `char.delve_foreman.idle` | a foe's pose (idle), checked | Foreman | 1024x1536, clear ground | none yet: no figure for delve_foreman in the art tables (cast) |
| `char.delve_foreman.recover` | a foe's pose (recover), checked | Foreman | 1024x1536, clear ground | none yet: no figure for delve_foreman in the art tables (cast) |
| `char.delve_gnawer.attack` | a foe's pose (attack), checked | Root Gnawer | 1024x1536, clear ground | none yet: no figure for delve_gnawer in the art tables (cast) |
| `char.delve_gnawer.defeat` | a foe's pose (defeat), checked | Root Gnawer | 1024x1536, clear ground | none yet: no figure for delve_gnawer in the art tables (cast) |
| `char.delve_gnawer.hit` | a foe's pose (hit), checked | Root Gnawer | 1024x1536, clear ground | none yet: no figure for delve_gnawer in the art tables (cast) |
| `char.delve_gnawer.idle` | a foe's pose (idle), checked | Root Gnawer | 1024x1536, clear ground | none yet: no figure for delve_gnawer in the art tables (cast) |
| `char.delve_gnawer.recover` | a foe's pose (recover), checked | Root Gnawer | 1024x1536, clear ground | none yet: no figure for delve_gnawer in the art tables (cast) |
| `char.delve_hallminer.attack` | a foe's pose (attack), checked | Hall Miner | 1024x1536, clear ground | none yet: no figure for delve_hallminer in the art tables (cast) |
| `char.delve_hallminer.defeat` | a foe's pose (defeat), checked | Hall Miner | 1024x1536, clear ground | none yet: no figure for delve_hallminer in the art tables (cast) |
| `char.delve_hallminer.hit` | a foe's pose (hit), checked | Hall Miner | 1024x1536, clear ground | none yet: no figure for delve_hallminer in the art tables (cast) |
| `char.delve_hallminer.idle` | a foe's pose (idle), checked | Hall Miner | 1024x1536, clear ground | none yet: no figure for delve_hallminer in the art tables (cast) |
| `char.delve_hallminer.recover` | a foe's pose (recover), checked | Hall Miner | 1024x1536, clear ground | none yet: no figure for delve_hallminer in the art tables (cast) |
| `char.delve_hod.attack` | a foe's pose (attack), checked | Hod-carrier | 1024x1536, clear ground | none yet: no figure for delve_hod in the art tables (cast) |
| `char.delve_hod.defeat` | a foe's pose (defeat), checked | Hod-carrier | 1024x1536, clear ground | none yet: no figure for delve_hod in the art tables (cast) |
| `char.delve_hod.hit` | a foe's pose (hit), checked | Hod-carrier | 1024x1536, clear ground | none yet: no figure for delve_hod in the art tables (cast) |
| `char.delve_hod.idle` | a foe's pose (idle), checked | Hod-carrier | 1024x1536, clear ground | none yet: no figure for delve_hod in the art tables (cast) |
| `char.delve_hod.recover` | a foe's pose (recover), checked | Hod-carrier | 1024x1536, clear ground | none yet: no figure for delve_hod in the art tables (cast) |
| `char.delve_hornblower.attack` | a foe's pose (attack), checked | Horn-blower | 1024x1536, clear ground | none yet: no figure for delve_hornblower in the art tables (cast) |
| `char.delve_hornblower.defeat` | a foe's pose (defeat), checked | Horn-blower | 1024x1536, clear ground | none yet: no figure for delve_hornblower in the art tables (cast) |
| `char.delve_hornblower.hit` | a foe's pose (hit), checked | Horn-blower | 1024x1536, clear ground | none yet: no figure for delve_hornblower in the art tables (cast) |
| `char.delve_hornblower.idle` | a foe's pose (idle), checked | Horn-blower | 1024x1536, clear ground | none yet: no figure for delve_hornblower in the art tables (cast) |
| `char.delve_hornblower.recover` | a foe's pose (recover), checked | Horn-blower | 1024x1536, clear ground | none yet: no figure for delve_hornblower in the art tables (cast) |
| `char.delve_hound.attack` | a foe's pose (attack), checked | Stone Hound | 1024x1536, clear ground | none yet: no figure for delve_hound in the art tables (cast) |
| `char.delve_hound.defeat` | a foe's pose (defeat), checked | Stone Hound | 1024x1536, clear ground | none yet: no figure for delve_hound in the art tables (cast) |
| `char.delve_hound.hit` | a foe's pose (hit), checked | Stone Hound | 1024x1536, clear ground | none yet: no figure for delve_hound in the art tables (cast) |
| `char.delve_hound.idle` | a foe's pose (idle), checked | Stone Hound | 1024x1536, clear ground | none yet: no figure for delve_hound in the art tables (cast) |
| `char.delve_hound.recover` | a foe's pose (recover), checked | Stone Hound | 1024x1536, clear ground | none yet: no figure for delve_hound in the art tables (cast) |
| `char.delve_pebble.attack` | a foe's pose (attack), checked | Fieldstone | 1024x1536, clear ground | none yet: no figure for delve_pebble in the art tables (cast) |
| `char.delve_pebble.defeat` | a foe's pose (defeat), checked | Fieldstone | 1024x1536, clear ground | none yet: no figure for delve_pebble in the art tables (cast) |
| `char.delve_pebble.hit` | a foe's pose (hit), checked | Fieldstone | 1024x1536, clear ground | none yet: no figure for delve_pebble in the art tables (cast) |
| `char.delve_pebble.idle` | a foe's pose (idle), checked | Fieldstone | 1024x1536, clear ground | none yet: no figure for delve_pebble in the art tables (cast) |
| `char.delve_pebble.recover` | a foe's pose (recover), checked | Fieldstone | 1024x1536, clear ground | none yet: no figure for delve_pebble in the art tables (cast) |
| `char.delve_ringstone.attack` | a foe's pose (attack), checked | Standing Stone | 1024x1536, clear ground | none yet: no figure for delve_ringstone in the art tables (cast) |
| `char.delve_ringstone.defeat` | a foe's pose (defeat), checked | Standing Stone | 1024x1536, clear ground | none yet: no figure for delve_ringstone in the art tables (cast) |
| `char.delve_ringstone.hit` | a foe's pose (hit), checked | Standing Stone | 1024x1536, clear ground | none yet: no figure for delve_ringstone in the art tables (cast) |
| `char.delve_ringstone.idle` | a foe's pose (idle), checked | Standing Stone | 1024x1536, clear ground | none yet: no figure for delve_ringstone in the art tables (cast) |
| `char.delve_ringstone.recover` | a foe's pose (recover), checked | Standing Stone | 1024x1536, clear ground | none yet: no figure for delve_ringstone in the art tables (cast) |
| `char.delve_thief.attack` | a foe's pose (attack), checked | Lamp-thief | 1024x1536, clear ground | none yet: no figure for delve_thief in the art tables (cast) |
| `char.delve_thief.defeat` | a foe's pose (defeat), checked | Lamp-thief | 1024x1536, clear ground | none yet: no figure for delve_thief in the art tables (cast) |
| `char.delve_thief.hit` | a foe's pose (hit), checked | Lamp-thief | 1024x1536, clear ground | none yet: no figure for delve_thief in the art tables (cast) |
| `char.delve_thief.idle` | a foe's pose (idle), checked | Lamp-thief | 1024x1536, clear ground | none yet: no figure for delve_thief in the art tables (cast) |
| `char.delve_thief.recover` | a foe's pose (recover), checked | Lamp-thief | 1024x1536, clear ground | none yet: no figure for delve_thief in the art tables (cast) |
| `relic.delve_annex` | a keepsake, checked | Stone Annex | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_apron` | a keepsake, checked | Leather Apron | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_bargain` | a keepsake, checked | Night's Bargain | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_bellows` | a keepsake, checked | Bellows Chain | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_bottomless` | a keepsake, checked | Bottomless Sack | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_box` | a keepsake, checked | Tinker's Box | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_cloth` | a keepsake, checked | Sacking Cloth | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_coin` | a keepsake, checked | Lucky Coin | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_coldchisel` | a keepsake, checked | Cold Chisel | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_colours` | a keepsake, checked | Every Colour of Stone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_crackedbell` | a keepsake, checked | Cracked Bell | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_crock` | a keepsake, checked | Bread Crock | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_crook` | a keepsake, checked | Shepherd's Crook | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_doublehook` | a keepsake, checked | Double Hook | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_dovetail` | a keepsake, checked | Dovetail Gauge | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_echostone` | a keepsake, checked | Echo Stone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_everlit` | a keepsake, checked | Ever-Lit Stone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_felt` | a keepsake, checked | Rings of Felt | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_feltboots` | a keepsake, checked | Felt Boots | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_file` | a keepsake, checked | Keld's File | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_frostwedge` | a keepsake, checked | Frost Wedge | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_gloves` | a keepsake, checked | Heavy Gloves | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_glowglass` | a keepsake, checked | Glass of Glowworms | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_hardhat` | a keepsake, checked | Hard Hat | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_heavyhammer` | a keepsake, checked | Heavy Hammer | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_heavypack` | a keepsake, checked | Heavy Pack | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_hobnails` | a keepsake, checked | Hobnail Boots | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_listening` | a keepsake, checked | Listening Stick | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_loudhammer` | a keepsake, checked | Loud Hammer | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_mallet` | a keepsake, checked | Cairn-Builder's Mallet | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_masongloves` | a keepsake, checked | Stonemason's Gloves | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_masonplumb` | a keepsake, checked | Mason's Plumb | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_mossy` | a keepsake, checked | Mossy Cairn | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_oldapron` | a keepsake, checked | Keld's Old Apron | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_oresack` | a keepsake, checked | Ore Sack | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_plumb` | a keepsake, checked | Plumb Line | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_pocketmirror` | a keepsake, checked | Pocket Mirror | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_ropebell` | a keepsake, checked | Rope and Bell | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_saddle` | a keepsake, checked | Pack Saddle | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_saltpouch` | a keepsake, checked | Salt Pouch | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_splitting` | a keepsake, checked | Splitting Wedges | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_stamp` | a keepsake, checked | Keld's Stamp | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_strap` | a keepsake, checked | Pick Strap | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_sunstone` | a keepsake, checked | Sun-Stone | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_toll` | a keepsake, checked | Toll Jar | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_tooth` | a keepsake, checked | Trophy Tooth | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_vest` | a keepsake, checked | Sheepskin Vest | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |
| `relic.delve_wedgebag` | a keepsake, checked | Bag of Wedges | 1024x1024, clear ground | none yet: no brief in art/subjects/relics.json |

## Named by the art tables alone

The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): `bg.caves.stair`, `bg.home.day`, `bg.meadow.night`, `bg.oldcountry.hall`, `bg.run.section`, `bust.smith`, `bust.surveyor`, `bust.trader`, `char.delve_noonman.contact`, `char.player.attack`, `char.player.contact`, `char.player.defeat`, `char.player.empty`, `char.player.hit`, `char.player.idle`, `char.player.recover`, `char.smith.idle`, `char.surveyor.idle`, `char.trader.idle`, `panel.intro_dusk`, `panel.intro_meadow`, `panel.intro_night`, `panel.rubble`, `panel.the_door`, `panel.the_last_block`.

## Finals no key names

2 finals under an id the game does not use: `relic.horn`, `relic.keystone`. Each is painted again under its key, or moved out of the finals folder.

