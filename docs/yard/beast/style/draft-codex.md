# Cold Porcelain
**Dominant hue** Cobalt blue. **Light** White light reflected sideways off tile, fog and wet concrete.

## 1. The look and the models

The Site has the surfaces of a place that gets scrubbed every night. A door is a slab of blue enamel with a steel edge. White light strikes the floor and comes back up the legs of whoever is standing in it. The figures look rough beside the slabs. The Beast wears a short cuff and a ridiculous grin through all three floors. He means every chalk mark. Under him there is still an open doorway that should have been shut.

Keep the planes broad and the edges firm. Break up fur at the hump and forearms. Leave the walls open enough to see a door swing and a hand reach across the gap. Put the Beast’s work in a wide shot so a creature twice a guard’s width can fuss over a cage tag. Move close to a tooth, hand or hinge for dread. Keep the Porter small across the room until the ending. The two busts are identity proofs for production.

| Place | Ground and dark | Light |
| --- | --- | --- |
| The Deep Cells | Grey concrete and cream tile. Pale institutional green walls over deep green recesses. | Green-white floor strips, reflected across the concrete. A tube goes out partway down the block. |
| The Offices | Cream tile, grey-blue carpet, steel shelter doors and loose paper. | Full, flat strip light, the brightest floor. Smoke softens the returns at the far wall. |
| The Yard | Wet concrete under night blue. The gate has light-and-dark hazard stripes. | White floodlights in the rain. A few distant town lights. At first light the ending uses pale, cool fog. |

The only saturated lemon is `#F2F752` on the Beast’s chalk, cage tag, tin and the band he wraps around his absurd tip. Even a small tag stays lemon in shade. Steel and concrete carry the rooms. Muted brass stays on the Porter’s coat buttons. The fire plan’s one red lamp is a warning from the Site.

| Direction in the research | What distinguishes Cold Porcelain |
| --- | --- |
| A. Studio cyan | A floods a set with even cyan. Here the blue belongs to enamel and night, and light pools low across real floors. |
| B. Institutional green | B builds the whole run around green and tubes overhead. Green belongs to the Deep Cells here, with light coming back off the floor. |
| C. Prize yellow | C puts yellow and spotlights on the stage. Lemon fits on the Beast’s objects, against a shared floor lit from the side. |
| D. Show rose | D colours the air with stage washes. Here the lamps are white, and the saturation comes from materials. |
| E. The Beast’s own camera | E lights the room with a lime night view. Here every view is a room or a fire plan. The security camera is a small object on the cell wall. |
| Four Dollars | Four Dollars has orange-red painted pulp covers and warm upper-left light. Here cold enamel, hard silhouettes and reflected light carry the scenes. |
| Delve | Delve builds turf, soil and fractured stone out of readable blocks, with light from minerals and ore. Here the models use finer voxels to join curved silhouettes. The broad planes read as finished factory surfaces, and white electrical light reflects off them. |

[Look research](../research/look.md) · [Story, sections 4–5 and 12](../story/synthesis.md) · [Four Dollars](../../noir/style/packet-B.md) · [Delve](../../delve/style/packet-voxel.md)

The model directory holds a shared `look.json` and `palette.vox`, seven jointed figure files, the props and the scene files. The look uses a shallow orthographic view, a high white key, a low fill from the opposite side, and a blue-violet outer line. The figure turn is 28° and pitch 10°. The scene can widen its turn for a close object or add a local white source. Each pose keeps the same palette, surface details, pivots and scale. [Look and models](../../../../yard/games/beast/art/built/draft-codex/)

## 2. The pictures

**46 finals.** Opened and looked through all of them on the two contact sheets. The pose set contains 34 figures, including all four combat rigs in idle, windup, attack, contact, hit, recover and defeat. The 12 other finals are two busts, three plates, three card illustrations, two keepsakes and two story panels.

| Figure | Silhouette and identity |
| --- | --- |
| The Beast | A high shaggy hunch, broad rectangular grin, short legs and hands hanging toward the floor. A lemon stick sits behind one ear. The short cobalt Site jumpsuit has one blacked-out number panel. |
| The Porter | A long narrow coat tapering down to his boots, a low peaked cap, silver hair and bare hands. The same small side-smile is aimed at the door. |
| Hall moth | The body hangs between swept wings. Pale bands run over the tips. Two feelers lead and thin legs trail under the body. |
| Office security | A lean upright figure with padded shoulders, a rail of a visor and a long net with a wide oval hoop. |
| Kennel dog | A low double-backed body, blade ears, a long saw of a jaw and pale paws. The jaw hinges separately from the head. |
| Ruth | Hair in a low bun. A tray projects ahead of her, with the fat book laid on it. |
| Nan | A small head and folded shoulders above a broad armchair. At home her shadow reaches across the cell. |

The Beast also has a bunk pose. The Porter appears in idle, hold and wait. His coat, cap and hand keep their shapes at the gate and in the bust. Ruth and Nan each have a standing or seated figure on the block. [Cast and poses](../../../../art-runs/yard-beast/style/draft-codex/contact-cast.png)

| Picture | What is in it |
| --- | --- |
| Hundred Days, Deep Cells | One broad cage with a lemon day tag. |
| Enormous Tip, Offices | A stack of unbranded notes bound with the Beast’s lemon strip. |
| Last to Leave, Yard | The open gate with its hazard-stripe rail. |
| Chalk tin | A blue tin with three sticks and a bent lid, proposed for the Counting Man’s room. |
| Shelter key | The Director’s zinc key with a blue tag and a blank paper slip. |
| Intro picture 1 | The Beast on the bunk, grinning up at the Site camera. Nineteen sets of five chalk strokes and a final four. Ruth at the door with the tray and book. The ajar leaf has a handle. |
| Act 3 opening | White floodlights in rain. The stragglers cross the concrete. The Porter holds the gate, with the town beyond. |

[Places, cards, keepsakes and panels](../../../../art-runs/yard-beast/style/draft-codex/contact-pictures.png) · [Raw renders](../../../../art-runs/yard-beast/style/draft-codex/raw/) · [Finals](../../../../art-runs/yard-beast/style/draft-codex/final/)

## 3. Drawn in code

The three plate models supply terrain, ground, floor strips and door leaves. The cage is a rectangle of steel with a few thick bars at its edges. Keep the centre clear wherever a figure stands. `compose.py` draws the fire plan, the block’s room fronts and bunk, Nan’s shadow using her alpha, the sparse rain and light spill on the fight, the item icons, the enamel rail, the card frames, the intent symbols and the status chips. It places the finals and saves figure masks on the same canvas. It uses Pillow for drawing and layout.

[Composing script](../../../../art-runs/yard-beast/style/draft-codex/compose.py) · [Figure masks](../../../../art-runs/yard-beast/style/draft-codex/screens/masks/)

## 4. Composed screens

Each fight puts the Beast on the left and a different act’s opponent on the right. The active intent is a symbol with a number. The status labels sit at the feet so intent and status can be read separately. One, two or three diamonds on the top edge give each frame a rarity mark. The numbers and status names are samples. The stage, card images and furniture work before the turn is designed.

The plan shows the doors in reach: a person, a threat under a red lamp, and a crate. The lamp door says what it pays. Shut doors carry chalk. The walked-past door is an empty gap in the hall wall. The block shows the Beast’s bunk, Ruth with the book, Nan behind her bars, and one catch behind a marked door. The choice buttons say what they do. There is one sentence about the visit using up a door. The panels carry the other story beats through the figures and props.

The two sizes are the first and last entries of `SIZE_GRID` in `yard/harness/targets.ts`. [1024 × 768 contact sheet](../../../../art-runs/yard-beast/style/draft-codex/contact-screens-1024x768.png) · [2560 × 1440 contact sheet](../../../../art-runs/yard-beast/style/draft-codex/contact-screens-2560x1440.png) · [WORDS](../../harness/WORDS.md)

## 5. Measures and gate

Ran `pnpm yard art check <folder> --game beast` on `final` and `screens`. Both read `yard/tools/art/check/references/beast.json`, the fallback while the manifest has no style. The picture report reads the cast and plates. The screen report reads complete screens and their masks. The rows below also use the same stock `measure.py` and `screen.py` with the recorded job lists to print per-file values. Figure and object rows show picture edges. Plate and screen rows show edges in the band where figures stand. Colour percentages are shares of all measured pixels. Outline readings are CIE76 median and percent of the edge under the tool’s diagnostic difference of 10. This is the diagnostic default, with the acceptance line still to be recorded.

The comparable research set is 41 references, covering 184 store screens and 59 photographs. Its mean is 12.5% red plus orange, 40.3% near-black, and chroma 16.9. The reference chroma band is 8.7–26.5. Figure-band edges average 13.8%, with p10–p90 at 4.2–21.8%. The first game’s research set is 34% red plus orange, and delve’s is 16%. Those are comparison populations. [Measured references](../research/references/references.json) · [Population and source list](../research/references/sources.json) · [Targets](../../../../yard/harness/targets.ts)

The cast reads **blue 53.0%**, with azure at 23.7%. It has **0.0% red plus orange**, **0.2% near-black**, **chroma 25.9**, and **77.0% strong colour**. Red plus orange passes. The advisory comparison from `art.hue-margin` is the reference mean plus **5 points†**. The report lists both blue and azure over that line. Chroma falls in the reference band. Vibrancy and busyness are undecided pending a picked floor and accepted screens. The busiest plate is the Offices at 7.6% in the figure band. Built and consistency checks pass with zero faults. Both batch commands exit 1 for undecided lines. [Picture report](../../../../art-runs/yard-beast/style/draft-codex/measures/pictures-check.txt) · [Screen report](../../../../art-runs/yard-beast/style/draft-codex/measures/screens-check.txt)

### Screens

The smallest outline median is 20.7, on the Beast in the large Yard fight. Across all 20 masked figures, at most 1.2% of any edge falls under the diagnostic difference. The gate light behind the Porter brought his large-screen outline from 11.9 to 34.9.

| Screen | R + O | Near-black | Lead hue | C* | Band edges | Outline median / under 10, left to right |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| [fight-deep-cells-1024x768](../../../../art-runs/yard-beast/style/draft-codex/screens/fight-deep-cells-1024x768.png) | 0.0% | 0.0% | azure | 17.23 | 11.3% | 34.3 / 0.0% · 25.0 / 0.0% |
| [fight-deep-cells-2560x1440](../../../../art-runs/yard-beast/style/draft-codex/screens/fight-deep-cells-2560x1440.png) | 0.0% | 0.0% | azure | 16.96 | 10.2% | 38.4 / 0.0% · 28.3 / 0.0% |
| [fight-offices-1024x768](../../../../art-runs/yard-beast/style/draft-codex/screens/fight-offices-1024x768.png) | 0.0% | 0.0% | azure | 13.08 | 13.0% | 45.6 / 1.2% · 49.5 / 0.0% |
| [fight-offices-2560x1440](../../../../art-runs/yard-beast/style/draft-codex/screens/fight-offices-2560x1440.png) | 0.0% | 0.0% | azure | 13.37 | 11.0% | 55.4 / 0.0% · 39.1 / 0.0% |
| [fight-yard-1024x768](../../../../art-runs/yard-beast/style/draft-codex/screens/fight-yard-1024x768.png) | 0.0% | 0.0% | blue | 22.27 | 9.7% | 24.4 / 0.7% · 35.0 / 1.2% · 27.0 / 0.0% |
| [fight-yard-2560x1440](../../../../art-runs/yard-beast/style/draft-codex/screens/fight-yard-2560x1440.png) | 0.0% | 0.0% | blue | 21.81 | 9.3% | 20.7 / 0.1% · 34.9 / 0.0% · 26.7 / 0.0% |
| [home-cell-block-1024x768](../../../../art-runs/yard-beast/style/draft-codex/screens/home-cell-block-1024x768.png) | 0.0% | 0.0% | blue | 13.19 | 9.7% | 47.6 / 0.0% · 49.5 / 0.0% · 36.9 / 0.0% |
| [home-cell-block-2560x1440](../../../../art-runs/yard-beast/style/draft-codex/screens/home-cell-block-2560x1440.png) | 0.0% | 0.0% | blue | 12.06 | 8.8% | 48.5 / 0.0% · 49.3 / 0.0% · 36.9 / 0.0% |
| [run-fire-plan-1024x768](../../../../art-runs/yard-beast/style/draft-codex/screens/run-fire-plan-1024x768.png) | 0.0% | 0.0% | azure | 4.28 | 10.0% | — |
| [run-fire-plan-2560x1440](../../../../art-runs/yard-beast/style/draft-codex/screens/run-fire-plan-2560x1440.png) | 0.0% | 0.0% | azure | 4.63 | 7.0% | — |

### Pictures

| Picture | R + O | Near-black | Lead hue | C* | Edges |
| --- | ---: | ---: | --- | ---: | ---: |
| [bg.deep-cells.block](../../../../art-runs/yard-beast/style/draft-codex/final/bg.deep-cells.block.webp) | 0.0% | 0.0% | azure | 17.06 | 5.8% |
| [bg.offices.shelters](../../../../art-runs/yard-beast/style/draft-codex/final/bg.offices.shelters.webp) | 0.0% | 0.0% | azure | 9.82 | 7.6% |
| [bg.yard.gate](../../../../art-runs/yard-beast/style/draft-codex/final/bg.yard.gate.webp) | 0.0% | 0.0% | blue | 23.45 | 4.3% |
| [bust.beast](../../../../art-runs/yard-beast/style/draft-codex/final/bust.beast.webp) | 0.0% | 0.6% | blue | 26.76 | 25.7% |
| [bust.porter](../../../../art-runs/yard-beast/style/draft-codex/final/bust.porter.webp) | 0.0% | 0.1% | blue | 31.54 | 15.8% |
| [card.enormous-tip](../../../../art-runs/yard-beast/style/draft-codex/final/card.enormous-tip.webp) | 0.0% | 0.0% | yellow | 11.76 | 7.2% |
| [card.hundred-days](../../../../art-runs/yard-beast/style/draft-codex/final/card.hundred-days.webp) | 0.0% | 0.0% | azure | 15.49 | 11.5% |
| [card.last-to-leave](../../../../art-runs/yard-beast/style/draft-codex/final/card.last-to-leave.webp) | 0.0% | 0.0% | blue | 21.67 | 13.5% |
| [char.beast.attack](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.attack.webp) | 0.0% | 0.1% | blue | 25.33 | 34.0% |
| [char.beast.bunk](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.bunk.webp) | 0.0% | 0.0% | blue | 25.08 | 34.2% |
| [char.beast.contact](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.contact.webp) | 0.0% | 0.1% | blue | 25.86 | 33.0% |
| [char.beast.defeat](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.defeat.webp) | 0.0% | 0.1% | blue | 24.22 | 31.2% |
| [char.beast.hit](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.hit.webp) | 0.0% | 0.9% | blue | 28.00 | 31.2% |
| [char.beast.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.idle.webp) | 0.0% | 0.6% | blue | 25.74 | 28.1% |
| [char.beast.recover](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.recover.webp) | 0.0% | 0.1% | blue | 25.12 | 29.8% |
| [char.beast.windup](../../../../art-runs/yard-beast/style/draft-codex/final/char.beast.windup.webp) | 0.0% | 0.8% | blue | 27.05 | 27.4% |
| [char.hall-moth.attack](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.attack.webp) | 0.0% | 0.0% | blue | 22.36 | 35.5% |
| [char.hall-moth.contact](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.contact.webp) | 0.0% | 0.2% | blue | 22.18 | 39.3% |
| [char.hall-moth.defeat](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.defeat.webp) | 0.0% | 0.0% | blue | 22.28 | 31.4% |
| [char.hall-moth.hit](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.hit.webp) | 0.0% | 0.0% | blue | 22.34 | 31.4% |
| [char.hall-moth.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.idle.webp) | 0.0% | 0.0% | blue | 22.58 | 22.0% |
| [char.hall-moth.recover](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.recover.webp) | 0.0% | 0.0% | blue | 22.76 | 22.0% |
| [char.hall-moth.windup](../../../../art-runs/yard-beast/style/draft-codex/final/char.hall-moth.windup.webp) | 0.0% | 0.0% | blue | 22.45 | 24.1% |
| [char.kennel-dog.attack](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.attack.webp) | 0.0% | 0.0% | blue | 23.64 | 19.9% |
| [char.kennel-dog.contact](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.contact.webp) | 0.0% | 0.0% | blue | 23.62 | 18.5% |
| [char.kennel-dog.defeat](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.defeat.webp) | 0.0% | 0.0% | blue | 23.91 | 15.7% |
| [char.kennel-dog.hit](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.hit.webp) | 0.0% | 0.0% | blue | 23.44 | 22.5% |
| [char.kennel-dog.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.idle.webp) | 0.0% | 0.0% | blue | 23.55 | 18.1% |
| [char.kennel-dog.recover](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.recover.webp) | 0.0% | 0.0% | blue | 23.62 | 17.8% |
| [char.kennel-dog.windup](../../../../art-runs/yard-beast/style/draft-codex/final/char.kennel-dog.windup.webp) | 0.0% | 0.0% | blue | 23.63 | 20.6% |
| [char.nan.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.nan.idle.webp) | 0.0% | 0.0% | blue | 30.75 | 12.0% |
| [char.office-security.attack](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.attack.webp) | 0.0% | 0.4% | blue | 28.29 | 24.0% |
| [char.office-security.contact](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.contact.webp) | 0.0% | 1.0% | blue | 27.66 | 25.8% |
| [char.office-security.defeat](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.defeat.webp) | 0.0% | 1.6% | blue | 24.88 | 28.3% |
| [char.office-security.hit](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.hit.webp) | 0.0% | 0.0% | blue | 27.46 | 25.1% |
| [char.office-security.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.idle.webp) | 0.0% | 0.0% | blue | 27.97 | 20.6% |
| [char.office-security.recover](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.recover.webp) | 0.0% | 0.0% | blue | 27.96 | 22.7% |
| [char.office-security.windup](../../../../art-runs/yard-beast/style/draft-codex/final/char.office-security.windup.webp) | 0.0% | 0.0% | blue | 27.81 | 25.1% |
| [char.porter.hold](../../../../art-runs/yard-beast/style/draft-codex/final/char.porter.hold.webp) | 0.0% | 0.0% | blue | 32.69 | 15.6% |
| [char.porter.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.porter.idle.webp) | 0.0% | 0.0% | blue | 32.88 | 15.7% |
| [char.porter.wait](../../../../art-runs/yard-beast/style/draft-codex/final/char.porter.wait.webp) | 0.0% | 0.0% | blue | 33.37 | 15.5% |
| [char.ruth.idle](../../../../art-runs/yard-beast/style/draft-codex/final/char.ruth.idle.webp) | 0.0% | 0.4% | blue | 23.80 | 15.7% |
| [panel.intro-one](../../../../art-runs/yard-beast/style/draft-codex/final/panel.intro-one.webp) | 0.0% | 0.0% | azure | 18.76 | 25.0% |
| [panel.yard-arrival](../../../../art-runs/yard-beast/style/draft-codex/final/panel.yard-arrival.webp) | 0.0% | 0.0% | blue | 23.81 | 16.9% |
| [relic.chalk-tin](../../../../art-runs/yard-beast/style/draft-codex/final/relic.chalk-tin.webp) | 0.0% | 0.5% | blue | 38.80 | 8.9% |
| [relic.shelter-key](../../../../art-runs/yard-beast/style/draft-codex/final/relic.shelter-key.webp) | 0.0% | 0.5% | blue | 19.17 | 9.7% |

[Per-picture jobs and readings](../../../../art-runs/yard-beast/style/draft-codex/measures/pictures.jsonl) · [Per-screen jobs and readings](../../../../art-runs/yard-beast/style/draft-codex/measures/screens.jsonl)

### Stage gate

Ran the T6 check with the seat scratch folder as `--runs`. It examined zero pictures on both band rows. The manifest has no `art` block, so these rows could not read this treatment. The command returned exit 0 and printed `ok` for the stage while its two band verdicts said `fail`. The second fault on each row is `verdict.under-least`. The path below is displayed relative to `$TMPDIR`.

```text
yard check: stage T6 on beast, 2 of 63 registered checks, at e9357f3c7be1
  fail      band     art.hue-spread                   examined 0: beast has no art run on disk (set YARD_ART_RUNS to its folder) (and 1 more)
  fail      band     art.vibrancy-and-busyness        examined 0: beast has no art run on disk (set YARD_ART_RUNS to its folder) (and 1 more)
  wrote $TMPDIR/beast-T6-r1-draft-codex/beast/verdicts/T6.json
ok
```

## 6. One face, one person

The Beast keeps the uneven fur ridge, wide tooth line, black rectangle on the chest and chalk behind the same ear from idle to hit and into the bunk picture. The Porter keeps his peak, the silver strip over his ear, his coat and his bare hands in the idle, the held door, and his bust. Both busts cut at the lower torso on purpose. The close Porter is a model proof. The playable view shows him across the room.

The likeness part ran on both busts, both idle figures and the other five idle figures. It printed the following.

```text
likeness: 0 faces, 0 pairs of different people; listed for a reader, each face's nearest look-alike, where the two are each other's nearest: 0
  no face found in 9: bust/beast, bust/porter, char/beast, char/hall-moth, char/kennel-dog, char/nan, char/office-security, char/porter, char/ruth
```

The check looks for skin-coloured pixels. The Beast has no human face and the Porter’s small planes did not register. The identity evidence here is the same geometry rendered in multiple poses and inspected on the pictures. [Cast sheet](../../../../art-runs/yard-beast/style/draft-codex/contact-cast.png) · [Picture report](../../../../art-runs/yard-beast/style/draft-codex/measures/pictures-check.txt)

## 7. The pose plan for motion

Render each pose from its own figure model. Hinge the parts at the joints. Keep the same source blocks for the face, clothes and tool, and the same foot anchor across finals. Use the attack’s contact pose for the instant the hand, mouth or net reaches. Hold that pose long enough to see what touched. Return via recover. Defeat settles into a low, living pose that can be placed behind the cage’s open centre. The Porter’s action is a held door and a small shift of weight. He can wait upright at the end.

| Rig | Idle and windup | Attack and contact | Hit, recover and defeat |
| --- | --- | --- | --- |
| Beast | Low hands, then one shoulder draws back. | Steps in. His hand with chalk reaches furthest at contact. | Head rocks up, shoulders come back over the feet, then he sits and draws his arms in. |
| Hall moth | Broad wings at rest, then folds them toward the body. | Springs forward, curls the two wings in and lowers its feelers. | Rolls off axis, opens its wings again, then folds them low. |
| Office security | Net low at the side. Lifts it behind the shoulder. | Steps forward, hoop first. The rim tips down at contact. | The hoop rises as the guard recoils. The guard lowers it and sits. |
| Kennel dog | Wide low stance, then a crouch and raised ears. | Leaps and opens its hinged jaw, stretching its front paws out. | Rears back, finds its footing, then lies low with its legs tucked out. |

The build report checks the 34 baselines and compares 27 poses against their idles, with zero faults. It also compares 21 pairs of figures, with zero faults. The smallest change was the Porter’s wait at 5.5% of idle. Before choosing the speed of a turn, the next stage can decide how long to hold the model poses and how a cage arrives.

## 8. Cost

The first 46 renders took 33.3 seconds. Four rerenders made 42, 6, 46 and 46 pictures and took 37.2, 26.2, 37.5 and 40.6 seconds. That is 140 rerenders and about 2 minutes 55 seconds of build time across five commands. A shared palette edit rerenders the whole set. The first pass cropped both identity proofs and the tin, gave the card art the wrong aspect, crowded the tally marks and produced a net idle too close to attack. The first measured cast was above the reference chroma range. The last pose, crop and palette are the ones on the sheets. Zero render jobs failed. The prototype from first model source to the last rendered set took about nine minutes of elapsed seat time, including inspection and rework before the final screen-only light adjustment.

| Production count | Basis |
| --- | --- |
| 182 combat pose pictures | 26 rigs × 7 poses. Seven people including four combat roles. Sixteen regular silhouettes across the three floors if the coat rack and chairs get separate rigs, plus six elites. The Porter is counted once. |
| 10 cast pictures | Three noncombat figures and seven busts. |
| 19 plates and story panels | Three shared floor plates. Three intro pictures, four seam panels, eight ending panels and one loss. |
| C card pictures | One per card face with its own picture. The story supplies six action formats and leaves A3 to decide how many cards to make. The raised frame can reuse the base picture. |
| K keepsakes | One per keepsake. The story gives six elite rooms and three boss rooms as sources. The size of Nan’s stock and the opening three belong to the mechanic. |
| **211 + C + K pictures** | Baseline with shared plates. Add plates for additional rooms and separate art for any raised face that needs it. |

For a scale example, `content.counts` in `yard/harness/targets.ts` says “about 100 reward cards, 50 to 60 relics” for a game. On that population the estimate is **361–371 pictures**, with starters added if distinct from the reward pool. That is a planning example, since the story gives formats and places rather than a final inventory. [Story, sections 4, 8 and 12](../story/synthesis.md) · [Content counts](../../../../yard/harness/targets.ts)

**Built.** Zero image-plan jobs. At the measured mix it takes roughly five to six minutes to render a cold batch that big. Complex plates can push that up. Budget about 24–46 hours of authoring and review for the full example, using 20–35 minutes per combat rig, 10–18 per noncombat rig, 2–5 per bust, 15–25 per panel, 15–30 per plate and 4–8 per card or keepsake. Those intervals are estimates for the full game. Build jobs give repeatable silhouettes and hang onto the pivots. Reframing a bust and getting the fine fur to read involved eye work, and caps and net hoops still read angular up close.

**Painted.** Zero requests made. A one-picture-per-job paint treatment at the same count would need 361–371 first requests, plus redos. `slots.image-jobs` in `targets.ts` allows **3** jobs at once. This seat has no paint timing or redo rate to apply.

## Painted or built

Built figures make the Beast’s bent knee and solemn reach for a tag look deliberate. The same hard corners on a shutter or a shelter door make the Site feel heavy. A cream surface can catch light without taking on the Beast’s accent, and his grin holds across the same poses. The built route made the pictures and terrain. Pillow drew the screens and furniture listed in section 3. There is no painted work in this treatment.

Run from `yard`:

```sh
pnpm art:build --game beast draft-codex \
  --raw ../art-runs/yard-beast/style/draft-codex/raw \
  --out ../art-runs/yard-beast/style/draft-codex/final
```

Run the supplied `compose.py` from the repository root with Pillow installed. The route is the existing `yard/tools/art/built/{model,look,build}.ts` and finals. The unused painted route is `yard/tools/art/codex_image.py`. The measures use `yard/harness/cmd/art.ts` and `yard/tools/art/check/{measure,screen}.py`. No new renderer or game code is required.

## Belongs to one work

The neighbouring references’ own expression sits outside this treatment. The closest crossings were checked on the actual renders, including the coat, net, cap, silhouettes, card rail, fire plan and intro framing.

| Work or owner | What is theirs |
| --- | --- |
| Earlier YARD games | The first game’s characters, painted plates and city signs. The second game’s lampstone, ore, miners, models and cutaway of its ground. The materials and models here are new. |
| SCP Wiki and SCP games | The Wiki’s entries, numbers, logos and setting terms have their own attribution and likeness rules. The games’ orange subjects, particular creatures, scope or scanner art and monitor rooms stay with those games. The statue’s original sculpture photo is excluded. The Porter opens physical doors in a neat coat. His look uses neither the Wiki’s decaying wall-walker nor the tall, grey, face-covering figure. |
| Portal and Lobotomy Corporation | The matched portal ovals and blue-eye core belong to Portal. The neon department cutaway, anime portraits, striped management furniture and DAY display belong to Lobotomy Corporation. This plan is a piece of the building with a wall gap and a chalk mark. |
| Lethal Company and Content Warning | The helmet scanner, body readout, orange suits, viewfinder corners and camera readouts are their own designs. The lighting and UI here come from the Site. |
| Five Nights at Freddy’s, Bendy and the Ink Machine, and Poppy Playtime | Their animatronics, pizzeria, night clock and feed layout, the sepia studio and dripping ink mascot, and the two coloured first-person grabber hands stay with those works. |
| Fall Guys, Crab Game, Party Animals and Cuphead | The beans and inflatable courses, matching tracksuits and scoreboard, plush animal cast, and rubber-hose figures, pie-cut eyes and period title cards stay with their makers. |
| Card and game-show references | Slay the Spire’s cast, cards, art and progression map belong to it. Balatro’s blotter, playing-card treatments and score layout, Cultist Simulator’s tabletop and timers, Dicey Dungeons’ living dice and equipment grid, and Jackbox’s game names and boards stay with those games. |
| The real channel host and his ventures | MrBeast, his legal and stage names, handles, face, body, hair, voice, words, logos, channels, thumbnail layouts and likenesses of collaborators. Beast Games, numbered contestants, branded sets, events, prize brands, companies, food products, toys and fundraisers. Creator plaques, the player, progress graphics, subscription furniture and channel controls belong to the platform. `format-42` through `format-51` cover real events and people that are out of bounds for jokes. |
| Related shows, films and productions | The masks, numbered green uniforms, doll and candy contest of Squid Game, the named props, formats and catchphrases in `format-29` through `format-41`, and the celebrity or event branding in `format-11` through `format-18`. |

The models use the story’s original figures. The three card pictures take generic formats: spending a hundred days somewhere, giving someone an odd prize, and being last to leave. There are no copied textures, music or image inputs. The SCP setting vocabulary is from the Wiki. W1’s Credits page and the client’s Credits drawer are the publication points for a Wiki credit and the CC BY-SA 3.0 notice. Publish the setting-derived story, game text and pictures in the repository under that licence. An entry taken later would need its title, authors and link, and confirmation that its picture is covered. This treatment takes no entry.

[Research copy checks](../research/research.md#belongs-to-one-work) · [Look ownership rows](../research/belongs/look.json) · [Format ownership rows](../research/belongs/format.json)

The name checker covered the proposed names in this document, every model and scene, the composition source and the two measurement job files. It printed no matches and returned exit 0. There were no image prompts or image jobs. [Name check output](../../../../art-runs/yard-beast/style/draft-codex/measures/names-check.txt)

## Decided in your seat

| Choice | Alternative | Why this one and how to overrule |
| --- | --- | --- |
| Cold cobalt and reflected white light | Use overhead institutional green across all three floors. | The rise through the Site reads by ground and light. Retune `palette.vox` and the shared fill in `look.json`. Adjust each scene’s light and preserve the story’s three grounds. |
| Lemon on the Beast’s things | A pink chalk and tag. | Lemon stays distinct from the red lamp and has room against the blue coat and green walls. Edit the `lemon` swatch in the model palette and composer. |
| Built models | Painted cutouts and keyed bases. | The coat, chalk and jaw keep the same shape from frame to frame. A painted swap would need the same silhouette and material constraints and a new full set of cuts. |
| Hall moth, office security, kennel dog | Drain hands, lab rats, fence walkers. | Wing, net and jaw ask different things of the outline. Swap the model IDs and interaction symbols in the composer for another set. |
| Ruth and Nan on the block | Show Gus as the bystander. | Both point to an actual home choice, and Nan’s shadow gets a useful surface. Gus can occupy another cell when his pose is built. |
| Yard opening as the seam | Use the close of Act 1 with the counted cell and binder. | The top floor changes distance and weather. The alternate uses the Deep Cells plate, a new Counting Man model and the book as drawn text. |
| Paper fire plan and three sample offers | A fuller floor with every distant room lit. | A person, threat and crate show three different choices in reach. Reposition the room geometry and preview cards in `compose.py` for a different floor sample. |
| Combat nameplates below and intent above | Put every readout in a shared rail. | It keeps the intended target attached to the number while the wall is clear. Move the chip and intent anchors in the composer if the client picks a tighter layout. |
| Three sample cards and two room keepsakes | Use named card effects and named relic rewards. | The images show format and scale ahead of mechanic decisions. Replace the sample labels or scenes when the card and keepsake inventory is written. |

| Late note | Disposition |
| --- | --- |
| LN6 | Taken. The shaggy anomaly wears a blacked-out suit number. Cages and chalk are his kit. |
| LN7 | Taken. The first panel carries 99 tally strokes and the card carries a tagged cage. |
| LN8 | Taken. Open breach doors, held staff doors and a catch on the block. The run goes up to contain what gets through. |
| LN9 | Taken. Video-format gestures sit in a secure facility with its own rules and cast. |
| LN10 | Taken. Hundred Days, Enormous Tip and Last to Leave make the formats visible ahead of A3. |
| LN11 | Taken. The Beast grins at his own count. The unlit doors, bright shelters and rain stay straight. |
| LN12 | Taken. Generic formats, original creatures and no entry likeness. A fight ends held. The setting credit and share-alike follow the story. |
| LN13 | Not mine. The mechanic draft’s arranged routes. |
| LN14 | Not mine. The mechanic module’s scales member. |
| LN15 | Not mine. The prior T2 referee round and its harness fix. |
| LN16 | Taken. One seat scratch folder, gate verdict inside it, zero image jobs and no persistent process. |

## Open

1. T6 recorded two band failures with zero examined. `pnpm yard check --stage T6 --game beast --runs "$TMPDIR/beast-T6-r1-draft-codex"` reaches the manifest lookup before the draft folder. Its suggested `YARD_ART_RUNS` override is ineffective for this state because `artRuns()` returns early when `GAME_ART[gameId]` is absent. A shared-tool fix would need a regression case with a game lacking an art block and an explicit draft folder, asserting that the folder is read or the missing style is named accurately. The direct picture and screen checks are the evidence for this seat.
2. The fallback has no picked strong-colour floor, accepted screen band or accepted outline line. The direct reports remain undecided on those rows. The built and consistency checks pass, and the direct hue row passes.
3. The skin detector found neither identity. The same-model busts, poses and scene pictures carry that check by eye. The full set’s other fighters, card and keepsake counts, late panels and dawn plate remain production work.
4. The fight views are intentionally wide. The close shot of the Porter and stronger close dread belong to the ending and later panels. The test busts show how much finer face detail the built route can carry at close range.

Finished 46 pictures, ten composed screens and masks, reproducible models, contact sheets and measurement evidence. [Progress notes](../../../../art-runs/yard-beast/style/draft-codex/NOTES.md)
