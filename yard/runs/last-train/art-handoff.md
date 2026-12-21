# Last Train: the art handoff

Written 2026-12-20 at commit `e1312b6a3`, from the game's content and its art tables. The data is `art-handoff.json` beside this page.

## Where things are

- The style: `night-line`, its packet `docs/yard/last-train/style/packet-night-line.md`.
- A finished picture goes in `art-runs/yard-last-train/final/night-line/` as `<file>.webp` or `<file>.png`, the file named as below: the art checks and the game read it there.
- Or a painted picture goes in `art-runs/yard-last-train/raw/night-line/` as `<file>.png` on the canvas below; `pnpm art:finals --game last-train` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.
- The art tables: yard/games/last-train/art/tables.ts (artTables). Each key's full prompt, where the tables have words for it, is in the data.

## What changed since the handoff of 2026-12-16 (`../../../yard-trunk/yard/runs/last-train/art-handoff.json`, commit `0ffc3a445`)

- Added: `bust.ox`, `bust.stoker`, `bust.yokemate`, `scene.a1-close`, `scene.a2-close`, `scene.a2-open`, `scene.a3-open`
- Dropped: none
- Renamed: none
- Its words changed: none
- Finals added: none
- Finals gone: none

## Counts

| What | Keys | Final | Raw | Stand-in | Nothing |
|---|---|---|---|---|---|
| card | 32 | 32 | 0 | 0 | 0 |
| relic | 17 | 17 | 0 | 0 | 0 |
| pose | 137 | 130 | 0 | 0 | 7 |
| face | 3 | 0 | 0 | 0 | 3 |
| place | 17 | 3 | 0 | 0 | 14 |
| panel | 7 | 4 | 0 | 0 | 3 |
| logo | 3 | 3 | 0 | 0 | 0 |
| other | 4 | 0 | 0 | 0 | 4 |

23 keys the art checks ask a picture of have no final yet.

## Still to paint

| File | What | Name | Canvas | Words |
|---|---|---|---|---|
| `bg.case.a1_gate` | a fight's place, checked | The Yard Gate | 1672x941 | At the left of the picture, ahead of the line, the tall timber arch of the stockyard gate stands on the horizon, its two great gates swun... |
| `bg.case.a1_hangman` | a fight's place, checked | The Hangman Express | 1672x941 | A tall iron railway crane stands on a siding on the horizon, an empty hook hanging from its jib, and a line of telegraph poles runs along... |
| `bg.case.a1_heelers` | a fight's place, checked | Heelers | 1672x941 | Long low kennel sheds and a dog run stand behind the fences, with a long trail of dust kicked up along the horizon. The rest is its act's... |
| `bg.case.a1_inspector` | a fight's place, checked | The Brand Inspector | 1672x941 | A long low brand office stands on the horizon with one lit window, a tall branding post outside it and a row of pale blue branding fires ... |
| `bg.case.a1_rustlers` | a fight's place, checked | Rustlers | 1672x941 | A rustlers' camp stands far off by a dry creek bed: three low tents, a ring of stones round a small pale blue fire and a line of empty co... |
| `bg.case.a2_committee` | a fight's place, checked | The Steering Committee | 1672x941 | A tall works office with a long row of lit windows and a clock tower stands on the horizon, and loudspeakers on tall poles stand in a row... |
| `bg.case.a2_gang` | a fight's place, checked | The Rail Gang | 1672x941 | Stacks of rails and ties are piled along the horizon beside a pile driver's tall frame and a gang's row of low tents, all in iron-blue si... |
| `bg.case.a2_repo` | a fight's place, checked | Repossession | 1672x941 | A repossession yard stands on the horizon behind a tall iron fence and a locked gate: stacked wheels, boilers and pieces of seized machin... |
| `bg.case.a2_town` | a fight's place, checked | The Company Town | 1672x941 | The deep wheel ruts of the Company Town cross the far slag toward the horizon, where a huge iron shed, the Town's berth, stands open and ... |
| `bg.case.a3_coyotes` | a fight's place, checked | Coyotes | 1672x941 | Coyote dens show in the far canyon walls, dark holes under overhangs of violet rock. The rest is its act's place, Over the Moon, the high... |
| `bg.case.a3_devil` | a fight's place, checked | The Devil Himself | 1672x941 | Far ahead, at the left of the picture, a gap in the farthest rim shines with lemon and pale lime first light, and a cattle guard's pale b... |
| `bg.case.a3_drovers` | a fight's place, checked | The Drovers | 1672x941 | The green smoke is thick here and hides the farthest rims, and in it enormous dark riders on horseback, as tall as hills, are close. The ... |
| `bg.case.a3_outriders` | a fight's place, checked | Outriders | 1672x941 | Riders' cairns stand on the far canyon rims, and one signal fire burns lime-green on a butte, its smoke trailing. The rest is its act's p... |
| `bg.case.a3_ties` | a fight's place, checked | Burning Ties | 1672x941 | Far ahead, at the left of the picture, a long low fire burns along the horizon, lemon-white with pale lime edges, its smoke streaming bac... |
| `bust.ox` | a person's face, checked | Buck | 1024x1024, clear ground | none yet: no person ox in the art tables (people) |
| `bust.stoker` | a person's face, checked | Clinker | 1024x1024, clear ground | none yet: no person stoker in the art tables (people) |
| `bust.yokemate` | a person's face, checked | Bright | 1024x1024, clear ground | none yet: no person yokemate in the art tables (people) |
| `char.car_cinder.idle` | Cinder's piece on the stage (idle), checked | Cinder | 1536x1024, clear ground | A dead car: the bare flatcar, its planks and sides left unpainted ash grey, heaped with dead grey cinders and lumps of clinker, cold and ... |
| `char.car_ear_tag.idle` | Ear Tag's piece on the stage (idle), checked | Ear Tag | 1536x1024, clear ground | A dead car: the bare flatcar, its planks and sides left unpainted ash grey, with one giant plain lemon-yellow plastic cattle ear tag lyin... |
| `char.company_town.contact` | a foe's pose (contact), checked | The Company Town | 1536x1024, clear ground | The Company Town, a whole works town on wheels, side-on in exact profile facing screen-left: three sheds with peaked slate roofs in a row... |
| `char.devil.contact` | a foe's pose (contact), checked | The Devil Himself | 1536x1024, clear ground | A very tall, lean gentleman, a head taller than any man, long-legged and narrow, with a long lean face, a neat moustache and a thin, poli... |
| `char.hangman.contact` | a foe's pose (contact), checked | The Hangman Express | 1536x1024, clear ground | The Hangman Express, a rival steam locomotive and its coal tender, side-on in exact profile facing screen-left: a long Gothic nineteenth-... |
| `char.hook_car.contact` | a foe's pose (contact), checked | Hook Car | 1536x1024, clear ground | The Hangman Express's crane car: a flatcar with a tall pale steel lattice crane at its back end, its long jib raised toward screen-left, ... |
| `char.trader.idle` | a figure's pose (idle) | The Cash Cow | 1024x1536, clear ground | A plump, sleek, well-fed dairy cow on four legs, black and white, with a little gold ring through one ear, a bright cream apron tied roun... |
| `panel.a1_close` | a story picture |  | 1672x941 | Side-on at night, a long slate-blue steam locomotive with raspberry-pink driving wheels and its train of cars runs toward screen-left acr... |
| `panel.a2_close` | a story picture |  | 1672x941 | Side-on at night on the pale slag flats under an iron-blue sky full of white steam. At the right of the picture the Company Town, a whole... |
| `panel.devil_desk` | a story picture |  | 1672x941 | The second picture of the story, the foot of the road down. Night, under a violet sky paling to a cold blue low down. At the bottom of th... |
| `scene.a1-close` | a picture of act 1's closing |  | 1024x1024 | none yet: the art tables have no words for it |
| `scene.a2-close` | a picture of act 2's closing |  | 1024x1024 | none yet: the art tables have no words for it |
| `scene.a2-open` | a picture of act 2's opening |  | 1024x1024 | none yet: the art tables have no words for it |
| `scene.a3-open` | a picture of act 3's opening |  | 1024x1024 | none yet: the art tables have no words for it |

## Named by the art tables alone

The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): `bg.low_country.line`, `bg.over_the_moon.trestles`, `bg.steerworks.flats`, `char.brand_hand.attack`, `char.brand_hand.hit`, `char.brand_hand.idle`, `char.car_caboose.idle`, `char.car_empty.idle`, `char.devil_rider.attack`, `char.devil_rider.hit`, `char.devil_rider.idle`, `char.engine.idle`, `char.engine_gothic.idle`, `char.herd.idle`, `char.hound.attack`, `char.hound.hit`, `char.hound.idle`, `char.model_one.attack`, `char.model_one.hit`, `char.model_one.idle`, `char.player.attack`, `char.player.hit`, `char.player.idle`, `char.stoker.idle`, `char.trader.idle`, `char.villain.idle`, `logo.cowtrain`, `logo.cowtrans`, `logo.last_train`, `panel.a1_close`, `panel.a2_close`, `panel.act3_open`, `panel.devil_desk`, `panel.devil_rides_up`, `panel.home_cab`, `panel.intro_road`, `relic.bell`, `relic.big_whistle`.

## Finals no key names

None.

