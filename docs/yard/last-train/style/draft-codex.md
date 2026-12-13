# Malachite Grade
**Dominant hue** malachite green. **Light** pale opal bounce rising off mineral dust, slag and ash.

## 1. Style and prompt blocks

Paint a working frontier railroad in opaque oil and casein. Use a low horizon, large colored skies and distant Gothic ironwork. Give the train weight through a dark boiler, steel rods, cloth, soot and flaked green reflections. Keep the outer edges exact where the player reads a figure. Let brushwork show on broad planes and save the smallest marks for the wheels, fittings and faces. Warm fur and linen stay local. Pale light from the ground catches the underside of the iron. Flame is a pin of color, even on the bridge.

| Country | Ground and dark | Light |
|---|---|---|
| The Low Country | Bone dust, dead grey-green grass and plum shadows under pens | Violet dusk and small blue branding fires. Green dust rebounds under the train |
| The Steerworks | Blue-grey slag, black iron and iron-blue shadows | White steam and blue-white furnace mouths above a green reflection off the slag |
| Over the Moon | Pale ash and violet rock over deep bottle-green dark | Lime disc below the line, rose and lemon on the rim, tiny trestle fires |
| Beyond | Green grass and daisies | Full morning, reserved for the ending |

The engine studies use the broadside mechanics measured in R5, the locomotive materials of R6 and the trestle engineering of R26. R22 supports low horizons and deliberate rider silhouettes. R15 supplies scale through silhouettes lost in smoke. R11 supplies layers of white steam against cool iron. The luminous gulf and distant masses of R16 work with the engine's human-scale detail. The pictures apply those features to original scenery and designs. [Measured reference families](../research/look.md#4-the-references-looked-at)

| Direction already in the research | How this treatment differs |
|---|---|
| A, sodium violet | The mineral reflection carries green. Violet stays in the Low Country sky and in shadows. The iron has no sodium wash |
| B, moonlit lime | The surface under the wheels supplies the common light. The low lime moon belongs to the high range alone |
| C, steam yellow | Steam is white and the light is on the underside. Lemon belongs to the far rim in Act 3 |
| D, blue-fire azure | The furnace is a local blue-white source. Green is the broad reflection across all three countries |
| E, engraved grey with rose | The paint has broad modeled planes and clean contours. Rose is a distant rim and a small UI accent |
| First yard game, packet B | Mineral-green bounce and lights below the train replace a warm orange-red field. This palette uses violet dusk and pale slag in the open |
| Second yard game, print | Opaque paint models curved iron and fur. The cast is set over a broad green grade. Violet and blue stay local |
| Third yard game, gloss | Matte green and pale opal give the train its weight. Green covers surface area. Cyan sparks and pink clothes carry no scene |

Every job has a common paint and material block, a place line where needed and an individual silhouette or scene. The isolated assets ask for one subject, margins around the silhouette and alpha. The keyed rider has its own flat-key block. The model sheets carry Daisy's facial patch and ear tag, and the Devil's chin, moustache, horns and hat. Pose jobs take the idle as a reference. Job fields are relative to their own file as required by the wrapper. Run jobs in numbered order with `yard/tools/art/codex_image.py batch`. The other art tools are its `matte` command, the catalog, finals and review sheets in `yard/tools/art`, and `pnpm yard art check`. This is the existing painted route. [Prompts](../../../../art-runs/yard-last-train/style/draft-codex/prompts/) · [Foundation jobs](../../../../art-runs/yard-last-train/style/draft-codex/01-foundation.json) · [Reference jobs](../../../../art-runs/yard-last-train/style/draft-codex/02-referenced.json) · [Final poses and panel jobs](../../../../art-runs/yard-last-train/style/draft-codex/03-engine-poses.json) · [Roof, recoil and boss jobs](../../../../art-runs/yard-last-train/style/draft-codex/04-roof-and-recoil.json)

## 2. Pictures

| Set | What the paint provides |
|---|---|
| Daisy | One full-body and head sheet. The borrowed engine, tender and open passenger in idle, attack and hit |
| Carriages | A bare low deck, a pile and rising shovel, a tall square press, an open derrick with bent iron and a rear guard canopy |
| The Devil | One standing and head sheet. Black horse alongside at engine height. The hat has two holes and the skin is olive |
| Low Country | One Heeler in idle, attack and hit. A long muzzle, slender paws and high haunches |
| Steerworks | The Slag Run in idle, attack and hit. A tipped iron skip and a moving clump of half-cooled slag mark trouble on the rail |
| Over the Moon | A coyote in idle, attack and hit. A shoulder crest and plume tail show at roof scale |
| Boss designs | The Hangman Express taking a rear deck and the Company Town on its wheels. The Devil has the separate mounted figure |
| Bystander | Clinker in stoker's clothes, beside his tall square shovel |
| Cards | Coal Shovel at Low Country dusk, Steam Hammer in the works, Salvage Crew on a high trestle |
| Fittings | A bell and opal headlamp with bolt-on feet |
| Intro | *The Road Down*. Daisy in the foreground, a herd on the slope, and Drovers in the smoke |
| Seam | *The Last Offer*. The Devil and Daisy at the high trestle, the moon below |
| Home | A separate cab painting with the footplate, firebox, shovel, cord, window and coat |

[Picture files](../../../../art-runs/yard-last-train/style/draft-codex/pictures/) · [Mattes](../../../../art-runs/yard-last-train/style/draft-codex/mattes/) · [Contact sheet](../../../../art-runs/yard-last-train/style/draft-codex/contact-pictures.jpg)

## 3. Drawn in code

Pillow draws the three grades, horizon planes, furnace mouths, fog, track, trestle, embers and sparks. It draws signal marks, the course on the chart, the hand and its rarity punches, the plates and status chips. The plain End turn label sits on a flat switch plate. The energy count sits on a matching flat panel with a dial. Heat has its own smaller icon and place. The rail, round lenses and switch lever come from the train's materials. Part of the controls' design is width for a real label at the small size.

The Devil's shop mark is an open fork over a separate bar, drawn as a punch in iron. It can be stamped onto paper and equipment. The scene itself uses rail signs for what a player can do next. The seal is an original piece of letterless geometry. Story treatment keeps the mark on a flank only after the fact. The train's original livery is bare and unlettered. [Composing script](../../../../art-runs/yard-last-train/style/draft-codex/compose.py)

## 4. Composed screens

| Board | Small | Large |
|---|---|---|
| The Low Country | [1024 × 768](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-low-country-1024x768.png) | [2560 × 1440](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-low-country-2560x1440.png) |
| The Steerworks | [1024 × 768](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-steerworks-1024x768.png) | [2560 × 1440](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-steerworks-2560x1440.png) |
| Over the Moon | [1024 × 768](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-over-the-moon-1024x768.png) | [2560 × 1440](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-over-the-moon-2560x1440.png) |
| The Devil's chart | [1024 × 768](../../../../art-runs/yard-last-train/style/draft-codex/screens/run-chart-1024x768.png) | [2560 × 1440](../../../../art-runs/yard-last-train/style/draft-codex/screens/run-chart-2560x1440.png) |
| Cab | [1024 × 768](../../../../art-runs/yard-last-train/style/draft-codex/screens/home-cab-1024x768.png) | [2560 × 1440](../../../../art-runs/yard-last-train/style/draft-codex/screens/home-cab-2560x1440.png) |

A pale strip behind the figures leaves clear space for pale pink intent tags above them. The track holds the train broadside within the board. A Heeler gets a lower lane alongside, the slag fits ahead, and the coyote gets the rear canopy. The Devil has a riding lane on the high trestle. The opponent plates sit directly beneath their lane, including an aligned plate below the coyote so its numbers leave its carriage visible. The plates carry the same health pair and bar, Block shield and status row as the shell. The quiet strip of color below the track holds the hand. Each displayed card is whole, with a name, cost and punched rarity. Controls stay in reach on each flank.

The chart zooms into the Over the Moon sheet pinned in the cab. Soot connects the stops passed. A green ring shows the train at its current stop. Red discs close past switches and the key includes the marks for open, taken and closed. Open branches rise to the painted rider at the end. The route key uses plain names. The plate values, intent counts, rarity punches, chart position and cards in hand are illustrative states. Fight signs leave room for T3 to determine the effect. [Small screen contact sheet](../../../../art-runs/yard-last-train/style/draft-codex/contact-screens.jpg) · [Large screen contact sheet](../../../../art-runs/yard-last-train/style/draft-codex/contact-screens-large.jpg) · [Masks](../../../../art-runs/yard-last-train/style/draft-codex/screens/masks/)

## 5. Measures and gate

The fallback is `yard/tools/art/check/references/last-train.json`. Its 49 equally weighted references average 12.8% red plus orange and 34.3% near-black. The mean chroma band is 6.0 to 19.1. The research group's figure-band edge p10–p90 is 7.5%–33.6%. Those edges describe the reference set. An accepted game screen supplies the live edge and outline lines. `targets.ts` gives the hue margin as 5 points†, advisory, and the image jobs limit as 3. Hue, vibrancy, busyness and outline use the reference and acceptance lines defined there. [Targets](../../../../yard/harness/targets.ts) · [Reference summary](../research/look.md#10-what-this-means-for-t6)

### Unchanged art check

The picture argument is a scratch catalog of aliases to the exact source PNGs. The tool recognizes families by filename, which lets it read the model sheets and pose sets without renaming the sources or modifying provenance. The screen argument is the actual screen folder. The art check reads cast color, plate edges and screen anchors. The bundled `measure.py` and `screen.py` supply the per-file values that its summary omits. The keyed rider has a separate displayed matte reading.

```text
  references: yard/tools/art/check/references/last-train.json (the harness's fallback: the game's manifest names no references, so no style is picked)
  hue spread: red plus orange 4.6% of the cast's pixels, against the references' 12.8% (49 references): pass
    dominant hue: orange (4.6%); bands over 1%: orange 4.6%
    near-black 22.7% of the cast's pixels, the references' 34.3% (printed, deciding nothing)
    every band against the references' mean plus 5 points† (advisory): none over
  vibrancy: chroma 8.3 (references 6.0 to 19.1), strong colour 5.9% (no floor: last-train has no picked style recorded yet; the floor is the picked style's own, recorded after the style stage): undecided
  busyness: the busiest plate's band 5.0% (bg.cab.interior); no line: last-train has no screens the owner accepted recorded yet, which are recorded after a stop: undecided
  consistency: 18 figures, no manifest; 0 faults: pass
  references: yard/tools/art/check/references/last-train.json (the harness's fallback: the game's manifest names no references, so no style is picked)
  screens: 10 composed screens; no line: last-train's references record no accepted composed screens (record.ts --screens): undecided
  outline: 17 figures on 10 screens; no line: last-train's references record no outline line (record.ts --outline): undecided
UNDECIDED: catalog-pictures, screens
```

The cast chroma of **8.3** sits inside the research band. Warm brown on the cow, the canvas and skin drives the cast's small saturated warm band. The composed boards put the strongest continuous color in the grade. Raw cast hue and screen hue therefore tell different parts of the result.

### Picture readings

| Source | Red + orange | Near-black | Dominant hue | Chroma | Strong | Edges |
|---|---:|---:|---|---:|---:|---:|
| [boss-studies.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/boss-studies.png) | 0.2% | 3.4% | violet | 11.4 | 22.6% | 36.0% |
| [cab-interior.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/cab-interior.png) | 0.0% | 18.7% | green | 8.7 | 7.2% | 5.0% |
| [card-coal.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/card-coal.png) | 0.0% | 33.8% | violet | 10.7 | 22.3% | 19.2% |
| [card-hammer.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/card-hammer.png) | 0.0% | 9.7% | emerald | 8.6 | 15.0% | 16.9% |
| [card-salvage.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/card-salvage.png) | 1.0% | 9.5% | lime | 15.3 | 36.5% | 22.7% |
| [carriage-bare.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/carriage-bare.png) | 0.0% | 39.6% | green | 6.2 | 0.1% | 24.3% |
| [carriage-caboose.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/carriage-caboose.png) | 0.0% | 28.8% | green | 8.6 | 2.8% | 34.4% |
| [carriage-coal.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/carriage-coal.png) | 0.0% | 50.0% | green | 4.5 | 0.4% | 24.7% |
| [carriage-hammer.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/carriage-hammer.png) | 0.0% | 30.8% | green | 5.6 | 0.0% | 33.2% |
| [carriage-salvage.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/carriage-salvage.png) | 0.5% | 26.4% | orange | 6.3 | 0.6% | 39.0% |
| [clinker.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/clinker.png) | 0.1% | 17.5% | lime | 7.1 | 2.1% | 22.9% |
| [coyotes-attack.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/coyotes-attack.png) | 0.1% | 2.6% | green | 8.0 | 0.1% | 23.4% |
| [coyotes-hit.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/coyotes-hit.png) | 0.2% | 3.5% | orange | 8.5 | 0.2% | 21.2% |
| [coyotes-idle.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/coyotes-idle.png) | 0.1% | 5.1% | orange | 7.5 | 0.1% | 20.1% |
| [cutscene-last-offer.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/cutscene-last-offer.png) | 2.0% | 13.4% | lime | 11.6 | 26.9% | 31.5% |
| [daisy-model.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/daisy-model.png) | 49.5% | 0.3% | orange | 22.5 | 51.8% | — |
| [devil-model.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/devil-model.png) | 7.9% | 45.9% | orange | 6.0 | 7.9% | — |
| [devil-mounted.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/devil-mounted.png) | 0.7% | 43.8% | orange | 3.5 | 0.7% | 19.9% |
| [devil-rider.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/devil-rider.png) | 4.0% | 45.5% | rose | 9.6 | 10.8% | — |
| [engine-attack.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/engine-attack.png) | 13.5% | 24.0% | orange | 9.9 | 14.5% | 38.0% |
| [engine-hit.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/engine-hit.png) | 10.6% | 29.4% | orange | 9.3 | 11.8% | 38.0% |
| [engine-idle.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/engine-idle.png) | 10.0% | 29.8% | orange | 8.5 | 10.0% | 34.7% |
| [fitting-bell.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/fitting-bell.png) | 0.0% | 28.1% | emerald | 8.6 | 4.3% | 17.3% |
| [fitting-headlamp.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/fitting-headlamp.png) | 2.1% | 28.1% | orange | 6.7 | 2.8% | 19.1% |
| [heelers-attack.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/heelers-attack.png) | 0.0% | 15.9% | orange | 7.7 | 0.0% | 14.7% |
| [heelers-hit.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/heelers-hit.png) | 0.2% | 15.1% | orange | 8.4 | 0.2% | 14.1% |
| [heelers-idle.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/heelers-idle.png) | 0.0% | 29.8% | orange | 7.6 | 0.0% | 13.4% |
| [intro-road.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/intro-road.png) | 6.9% | 0.6% | violet | 14.3 | 32.0% | 20.4% |
| [slag-run-attack.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/slag-run-attack.png) | 0.0% | 12.0% | green | 7.1 | 3.2% | 19.3% |
| [slag-run-hit-fracture.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/slag-run-hit-fracture.png) | 0.0% | 11.5% | emerald | 8.3 | 5.9% | 23.3% |
| [slag-run-hit.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/slag-run-hit.png) | 0.0% | 10.7% | green | 7.7 | 5.5% | 22.3% |
| [slag-run-idle.png](../../../../art-runs/yard-last-train/style/draft-codex/pictures/slag-run-idle.png) | 0.0% | 14.1% | emerald | 7.0 | 2.1% | 17.4% |
| [devil-rider.png](../../../../art-runs/yard-last-train/style/draft-codex/mattes/devil-rider.png) | 4.2% | 48.1% | orange | 6.3 | 5.6% | 17.1% |

### Screen readings

| Screen | Red + orange | Near-black | Dominant hue | Chroma | Strong | Figure-band edges | Outline median, minimum / share under 10, maximum |
|---|---:|---:|---|---:|---:|---:|---|
| [fight-low-country-1024x768.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-low-country-1024x768.png) | 0.2% | 1.8% | green | 14.3 | 18.6% | 12.8% | 35.7 / 0.2% |
| [fight-low-country-2560x1440.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-low-country-2560x1440.png) | 0.2% | 2.4% | green | 14.0 | 24.8% | 16.5% | 32.3 / 0.1% |
| [fight-over-the-moon-1024x768.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-over-the-moon-1024x768.png) | 0.2% | 1.9% | green | 14.0 | 9.6% | 16.9% | 27.1 / 5.3% |
| [fight-over-the-moon-2560x1440.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-over-the-moon-2560x1440.png) | 0.3% | 2.5% | green | 13.5 | 12.7% | 21.9% | 25.2 / 5.2% |
| [fight-steerworks-1024x768.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-steerworks-1024x768.png) | 0.3% | 1.7% | green | 12.3 | 17.1% | 14.5% | 27.7 / 4.5% |
| [fight-steerworks-2560x1440.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/fight-steerworks-2560x1440.png) | 0.4% | 2.2% | green | 13.0 | 22.7% | 17.9% | 24.4 / 2.2% |
| [home-cab-1024x768.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/home-cab-1024x768.png) | 0.0% | 17.2% | green | 8.9 | 4.4% | 5.4% | 28.9 / 7.7% |
| [home-cab-2560x1440.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/home-cab-2560x1440.png) | 0.0% | 17.8% | green | 9.0 | 4.0% | 5.8% | 22.7 / 13.7% |
| [run-chart-1024x768.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/run-chart-1024x768.png) | 0.1% | 4.7% | emerald | 13.2 | 4.4% | 6.4% | 55.2 / 0.0% |
| [run-chart-2560x1440.png](../../../../art-runs/yard-last-train/style/draft-codex/screens/run-chart-2560x1440.png) | 0.1% | 6.2% | emerald | 13.2 | 4.1% | 6.1% | 48.0 / 0.0% |

Outline numbers use the screen reader's default difference of 10 because the fallback has no accepted line. The mask follows the visible alpha of matted figures. Coupled rolling stock can form one outline component. The endpoints of the edge range describe these boards.

### T6 gate

```text

> yard@ yard ~/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/last-train/graphics/yard
> node harness/bin/yard.ts check --stage T6 --game last-train --runs ../../scratch/T6/r1/p0/draft-codex/codex-work/gate-runs

yard check: stage T6 on last-train, 3 of 106 registered checks, at 4e4efd2249db
  fail      band     art.hue-spread                   examined 0: last-train names no art run yet: yard/games/last-train/game.json has no art block, which the style stage (T6) writes at its synthesis, so this check has no kept finals to read (and 1 more)
  pass      gate     art.public-paths                 examined 74
  fail      band     art.vibrancy-and-busyness        examined 0: last-train names no art run yet: yard/games/last-train/game.json has no art block, which the style stage (T6) writes at its synthesis, so this check has no kept finals to read (and 1 more)
  wrote ~/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/last-train/scratch/T6/r1/p0/draft-codex/codex-work/gate-runs/last-train/verdicts/T6.json
ok
```

## 6. One face, one person

Daisy carries a brown eye patch, a white nose blaze, a square zinc tag, short horns and a damp dark muzzle. The cab opens around that pattern in all the engine poses. The introduction shows her at full size. She holds the throttle with one hoof and stays built as a cow. The Devil's brim gives him the same wide edge in silhouette. His hat, blunt horns, grey moustache and long chin anchor the sheet, the rider and the seam panel. He wears shirtsleeves through Act 1 because his coat hangs in the cab. He's a man's size there and grows to engine height at the turn.

Read with the art check's likeness measurement on crops of the painted heads. The classifier finds warm patches, and the cow can register as a skin-colored patch. Identity is read by eye from muzzle, blaze, tag and patch placement. For the Devil, brim and horns carry the silhouette while the face remains readable in the study and the side view.

| Sample | Face box found |
|---|---|
| daisy-sheet | [292, 176, 347, 247] |
| daisy-cab | [230, 0, 404, 129] |
| daisy-intro | [64, 15, 374, 245] |
| devil-sheet | [88, 74, 402, 195] |
| devil-original | [87, 130, 368, 456] |
| devil-rider | [33, 106, 367, 358] |
| devil-seam | [106, 101, 262, 217] |

| Same subject pair | Likeness |
|---|---:|
| devil-original / devil-rider | 0.359 |
| devil-seam / devil-sheet | 0.346 |
| daisy-cab / daisy-intro | 0.322 |
| devil-rider / devil-sheet | 0.266 |
| devil-rider / devil-seam | 0.237 |
| daisy-cab / daisy-sheet | 0.234 |
| daisy-intro / daisy-sheet | 0.184 |
| devil-original / devil-seam | 0.141 |
| devil-original / devil-sheet | -0.028 |

## 7. Pose plan for motion

| Pose | Train and Daisy | Foes |
|---|---|---|
| Idle | Paint the chassis and cab broadside with rods near level. Keep rolling the rail ties, nearer dust and far terrain at different speeds | Give the hound a long gait, hold the skip rolling ahead and keep the coyote low on the platform |
| Attack and contact | Paint a throttle push and a new rod angle using the idle reference. Register both at the middle driving wheel. Contact is the piston and a short line of sparks in the installation's own slot | Extend the Heeler at the rear wheel, roll the skip into the rail and put the coyote's forefeet on the struck car. Paint each from its idle |
| Hit | Paint the front springs compressed and Daisy low in the same cab. A short puff is local to the part struck | Recoil from contact in the same direction of travel, on the same baseline and with the same equipment |
| Recover | Return through the first rod phase to idle and clear the contact mark | Ease from hit back to idle, returning the wheels or feet to their contact point |
| Defeat | Paint weight settling onto the rails, steam dying and Daisy still present. Preserve wheelbase and train order | Paint the hound sliding clear, slag splitting apart and the coyote leaving the roof. Reference the hit and idle for the last silhouette |

Keep the car anchors and coupling heights in the same coordinate space as the masked sprites. Lock the centers of the wheels and the feet before reviewing a pose. The reflected light comes from below even when the engine rocks. For the owner’s sequence, the engine is on the right. The highlight passes right to left as the cards fire. The pale bracket marks the current carriage. The next one takes an open flange mark. A pipe pulse across a coupling can show a passed effect, an icon can show what passed, and the train stays composed in the same order until the mechanic reports a swap. The screens show a bracket only. Timing and the conditions for effects belong to T3.

## 8. Cost

The story bible has 22 cast entries, including Daisy and the Devil. It has 13, 11 and 8 fighting scenes by act, including three bosses. The count below provisions a unique sprite family per fight and an individual cast image. A late roster with multiple unique foes in one fight adds families. Three paints and a defeat per family leave recover available from hit and idle. The count uses the story as it stands for T6.

| Pictures | Working count |
|---|---:|
| Cast studies or portraits, including Daisy and the Devil's two sheets | 22 |
| Engine with Daisy, four states | 4 |
| Low Country foe poses, 13 × 4 | 52 |
| Steerworks foe poses, 11 × 4 | 44 |
| Over the Moon foe poses, 8 × 4 | 32 |
| Carriages | One bare, one rear guard canopy and one body for each card |
| Card pictures | One per card, 8 owner examples known today |
| Fittings | One per fitting, 3 described in the story |
| Intro, two seams, ending and loss | 3 + 6 + 5 + 1 = 15 |
| Cab | 1 |

This is **172 + 2 × cards + fittings** generated pictures before redos. The story supplies 191 at today's named minimum. For budgeting only, an 80-card, 24-fitting pool gives 356 pictures before redos. The drawn grades, route sheets, interface and masks spend zero image calls. Count shells again when the pool is fixed and count new content scenes at the same time. A stripped carriage and an installed carriage both have art, so the count grows with the deck.

The wrapper produced **32 source pictures from 32 jobs**, with **0 failed calls and two art redos**. The original rider arrived with a second locomotive edge and fog under the alpha. The rider redo used a flat key. The slag's first hit barely changed the skip's outline. The redo tips the skip and separates the rock. The roof and boss designs are additional pictures. Median tool time was 32.7s, and median session time was 51.6s. Successful session time summed to 27.7 minutes. The machine lock excludes queue wait from those times. At the observed median, 191 pictures take about 164 session minutes or 55 minutes at three-way overlap. The 356-picture example takes 306 session minutes or 102 minutes at three-way overlap. Add the observed two redos per 32 deliveries for an initial plan, plus queue, review and finishing. Every source has its prompt and generator provenance.

## The drawn train

Approach the locomotive as locomotive, tender and open deck hardware on one rail. The standard side-on mounting strip fixes rail line and coupling pitch. The engine's rivets and connecting rods are painted with the same care as the cab. Daisy is legible in the open cab and a pale passenger rides on the open tender. The tail platform is exposed. Fit one authored car body to each installed card. The coal bed reads as a low mound and slash, the press as a rectangular arch, and the salvage fitting as a triangle with a hanging crescent. The outline, a consistent structural palette and a repeated prop from the card painting identify each body. The same car provides the carriage's hit zone and firing anchor. The rail and interface remain stable as the rail ties and dust move.

In production, at nine across and at the hand's smallest width, resolve the raised prop first, the car silhouette second and any detail after that. Preserve the front and tail in view and make the foe's lane explicit. The test setup shows four car bodies at full detail. It establishes each car's reduced silhouette separately. [Small carriage study](../../../../art-runs/yard-last-train/style/draft-codex/contact-carriages.png)

## Painted, and “fully rendered”

The engine is finished paint with readable material response. The boiler has changing reflected bands along its cylinder. The wheels have tread, relief and catches of steel at their rods. Axles, rods, couplers and the front pilot all occupy a clear plane of action. The long view shows the entire consist, wheels down, with sparks and the bridge passing underneath. The stance can be animated from painted poses. The large scene paintings supply scale in the smoke and the train's place in the country. Broad ground shapes in code keep clarity behind its finished metal.

The Hangman Express takes the next track in black iron with a front crane and hook. The Company Town rolls on wheels wider than the locomotive, with foundries and chimneys above their line. The Devil rides on a black horse alongside, first a cattleman in shirtsleeves, then a matching black shape beside the engine. These are the story's production boards for the bosses. The two railway bosses share a painted design sheet. The rider gets a separate combat matte and the chart's last stop. [Boss studies](../../../../art-runs/yard-last-train/style/draft-codex/pictures/boss-studies.png) [Story sections 3 and 13](../story/synthesis.md)

## The research’s questions

| Question | Answer |
|---|---|
| Q-cows-7 | Four bovine legs, one hoof on a low throttle, with the stance set by the full-sheet animal. |
| Q-look-6 | Give the same face, tag and blaze the foreground in the intro and the open cab in each pose. The passengers ride behind her and face the way they are carried. |
| Q-look-5 | The slag occupies the rail ahead. The Heeler and Devil take the lower lane. The coyote takes the rear canopy. The reserve at the right of the consist lets each keep its own intent. A rival can use the lower lane or approach the rear coupler. |
| Q-look-1 | The paint gives the finished volume. The ground uses spare colored planes, and the fully rendered train keeps its own level baseline and replaceable bodies. |
| Q-look-3 | Put pale, colored mineral bounce behind the engine, with cool upper atmosphere and tiny localized flame. Use red for closure discs and plum for shadows. |
| Q-look-4 | Read the cast against the recorded chroma band. The screens use larger coherent green areas to carry vibrancy. The measurements above show where the reference pool and this treatment diverge. |
| Q-look-8 | Large black silhouettes and distance do the Gothic work. Texture stays at the rim and by the machine. The grade behind the intent and the floor behind the hand stay quiet. |
| Q-house-7 | A carriage is both a card-specific stage figure and a fight zone, joined at the physical coupler. |
| Q-look-2 | At 114 × 38 the pile, arch and derrick are three different outlines. The card and car also share their central tool. |
| Q-order-14 | A bracket sits under the acting carriage. The next coupling takes the following mark and a brief traveling icon can show the transfer. T3 supplies events. |
| Q-look-7 | Hold the full hand under the rail and plates. Set the intents just above the silhouettes, with target words when needed. A viewer reads the train as the hero and still sees the cards. |

## Belongs to one work

These are boundaries for the prompts and the eye review. The period paintings supply light, material and scale. No image was fetched, traced or passed as a reference. Each image reference is generated in this seat. The prompts name the story's own subjects and describe their silhouettes and materials. A reader can compare in-game compositions directly with the items below. [Research list](../research/research.md#belongs-to-one-work) · [Look rows](../research/belongs/look.json) · [Owner words](../research/belongs/own.txt)

| Works | Their own identifying material |
|---|---|
| Darkest Dungeon | Its four-on-four black ink staging, hero sheet, skill bar and torch meter (look-1–3). |
| Monster Train and Monster Train 2 | Stacked cutaway floors, Pyre, heaven-and-hell cast and depot town (look-4–5). |
| Cobalt Core, Balatro, Wildfrost, Inscryption | Opposing pixel ships and column numbers, filtered felt and score layout, snowy card figures, carved figures on a dark cabin table (look-6–9). |
| Slay the Spire | Its painted characters, enemies and card frames (look-10). Hand below and intents above are genre furniture. The rail, flat switch plates and stamped card frames belong to this setting. |
| Hard West 2 and Weird West | The moonlit posse, tactics maps and poker interface, and the dark isometric rooms and violet radial wheel (look-11–13). |
| West of Dead, Hunt: Showdown 1896, Evil West and Blood West | The burning skull, bayou and mountain monsters, gauntleted vampire hunter, and undead gunslinger in dark first-person interiors (look-14–17). |
| Last Train Home, Choo-Choo Charles and The Final Station | The armored train from above with its soldier row, the spider locomotive with its face, and the pastel pixel train and crafting tablet (look-18–20). |
| Unrailed!, Sunless Skies, Train Valley 2 and Metro Exodus | Cube track worlds, flying railway among towers, low-poly island layouts, and the gas-masked world of the armored train (look-21–24). |
| FTL and Spiritfarer | Top-down compartments with crew and a separate target board, and the building-stacked boat with its grid and ferrymaster (look-25–26). |
| The three earlier yard games | Their own cast and settled styles, the detective's orange-red city, the King's indigo block course, and the cyan gloss host and its crew. |

Also held at the eye review are the research list's poker-magic hands, railroad company names and marks, copyrighted railroad monsters and real mascots. This game's own story supplies the cow, the installed tools and the Devil's pursuit. The wall of the cab carries a plain coat and original chart. Cattle ride in the open. The slaughterhouse stays in the owner's caption. There are no brands applied on screen, no meat, leather or noose props.

The check ran against this page, every prompt and all job files. Its output was:

```text
(no output, exit 0)
```

## Decided in your seat

| Choice | Alternative considered and how to overrule |
|---|---|
| Pale mineral bounce and malachite | A plum bounce would bring the first act's shadows forward. To take that, revise the common light block and the grade strip in the three boards, then remeasure. |
| Broad opaque painting over spare grades | Busy linework could add machinery to the skies. Put it in the distant scenery and reread the figure band if reviewing that alternative. |
| Right-facing engine | Mirror the whole stage to read firing order left to right. It needs matching facing for the foes and direction on the plates and effects. |
| Three physical carriage props plus one bare deck | Icons alone could fit smaller silhouettes. The install prompt keeps the props because their outlines answer LN222 at hand width. Use the same mount and redefine the individual silhouette block to revise any car. |
| Act 3 chart | Act 1 would put the Hangman Express at the top. Swap the chart's act and the painted end piece, then change the stops to match the Low Country line. |
| Heeler, slag and coyote as the three troubles | The Rail Gang could replace the slag with a character. Slag gave the proof an obstacle on the line. Change the Ahead sprite and intent placement together. |
| Switch plate and pressure dial | Plain discs would use the same control space. Preserve the labels and counts if changing the glyphs. |
| Clean panels and placeholder values | A longer hand could use the shell's fan. The examples are sized for the full train and a readable hand. Change control values and hand contents when T3 supplies the turn state. |
| The Last Offer as the seam picture | The Act 2 close would give the Company Town a foreground panel. The turn was chosen to stress the same mounted face at a new scale. Use that other scene as a new panel when the Town exists. |

## The late-note rows

| Row | Disposition |
|---|---|
| LN209 | Taken. Painted assets from the yard's wrapper and composed game boards at both required sizes. |
| LN210 | Taken. Daisy is a dairy cow in the intro and drives the stolen engine. The death stays in the owner's words. |
| LN211 | Taken in the signs and force names already in the story, including the act names and the Heelers. New story lines belong to the words pass. |
| LN212 | Not mine. T3 balances recurring effects. |
| LN213 | Taken. The rods and grade move, Heat has a place, and the tender carries a damned passenger in the open. |
| LN214 | Taken visually. Hand and a physically occupied or empty carriage are distinct places. T3 sets the action. |
| LN215 | Taken visually. The engine's end anchors the animation. A bracket marks the current slot in order. |
| LN216 | Taken. The three example cards and their three installed bodies are painted. |
| LN217 | Taken visually. Car slots, bracket and loose coupler marks can show a replay, split or swap. T3 sets the effects. |
| LN218 | Not mine. T3 owns the draw and installed-card lifecycle. |
| LN219 | Taken. The low side lane, ahead on the line and rear canopy have examples, with an intent name where a car is targeted. |
| LN220 | Taken. The two rail bosses have a painted study and the Devil is mounted and in motion. |
| LN221 | Taken. Broadside moving steam engine and cars, exposed rods, sparks, burning trestle and silhouettes in the intro smoke. |
| LN222 | Taken. Each example installation carries its own tool and silhouette. |
| LN223 | Not mine. T3 decides how strong a build becomes. |
| LN224 | Taken visually. Controls, hand, ahead/alongside/aboard placements and Heat keep their own room. T3 decides how they work. |
| LN225 | Not mine. This is the owner's rating. |
| LN275 | Not mine. Act 1 event timing and tests are T7's. |
| LN276 | Taken on the chart as a painted terminal creature and its proper name. The story's word choice and corrections are T7's. |
| LN277 | Not mine. Variants and race timing belong to T3. |
| LN278 | Not mine. A4 owns the Act 3 names, puns and whether the Devil speaks. |


## Open

1. The composed look is green-led. Orange from small regions of brown fur, skin and warm material still leads the raw cast's saturated bands. Cast strong color is 5.9%, and mean chroma is 8.3 toward the lower end of the fallback band. The reference file has no accepted vibrancy floor, figure-band cap or outline line.
2. The carriage strip proves the body shapes at 114 × 38. The fights prove four cars in the full composition. A maximum-length consist and denser hand remain a layout test for the slice, with real T3 intents and installation events.
3. The mounted reference and face crops carry the same design by eye. Likeness scores are weak evidence. The locomotive wheelbase drifts between paints, and the slag's attack resembles idle more closely than its fractured hit. The runtime registration and motion phases, defeat paintings and pose reviews are open.
4. The boss study establishes the hook and mobile foundry. Fight-ready pose sets for those two bosses, a shirtsleeves Devil and the rest of the cast, cards, and story paintings are open.
5. `pgrep -fl codex_image.py` returned “Cannot get process list” in this sandbox. The wrapper waited on its machine lock and serialized all four batches. The initial rider's extra train and fog and the first slag hit are visible in the picture sheet. All recorded generation calls completed.

