# G1 r2 p0, pilot: the band round of the cast and the composed screens

The art is Codex's (LN374, LN375), and its sign-in had expired (BRIEF 5.68). This round painted nothing. It worked the
three open bands from the client, the screens tool and the art tables, and handed the cast's fix to the painter through
the tables' words.

## The gate

`pnpm yard check --stage G1 --game last-train --record`, in the graphics lane, after the changes below. Only the
screens and scenes were composed again (LN378). The finals did not change, so their readings stand.

| Check | Class | r1's end | Now |
|---|---|---|---|
| art.built | gate | pass | pass |
| art.consistency | gate | pass (130) | pass (130) |
| art.public-paths | gate | pass (225) | pass (225) |
| story.one-face-one-person | gate | pass (15) | pass (15) |
| art.hue-spread | band | pass | pass |
| art.likeness | advisory | pass | pass |
| art.screens | band | fail, 7 faults | fail, 1 fault |
| art.outline | band | fail, 6 figures | fail, 3 figures |
| art.vibrancy-and-busyness | band | fail: chroma 20.0, over 19.1 | the same, until Codex paints again |

Every gate passes. The three bands are still open, each with fewer faults.

## What was done

- **The intro's second picture.** `panel.devil_desk` is still unpainted. Its stand-in (`yard/games/last-train/client/art.tsx` `deskPanel`)
  now shows the style's own painted finals: the Low Country plate, the Devil with his ledger, Daisy and the herd.
  They are inlined as data URLs, as beast's client does, because an SVG drawn as an image loads no outside file. A
  clerk's desk, an open ledger and a lantern are drawn in code. The scene holds 3.76 to 3.83 hues, against 2.40. Drawn
  in code alone, it held 2.09 to 2.23. The handoff still lists `panel.devil_desk` to paint, and a painted final
  replaces this stand-in with no code change.
- **Over the Moon's screen** comes from a new frame, `fight-a3-coupled` (`yard/games/last-train/client/facts.tsx`). It is the burning ties
  fight after its first turn, with every flatcar's car coupled. `yard/games/last-train/art/screens.ts` `FRAMES` names it. The first turn
  showed Clinker's opening line in the figure band (11.8% at 1280 by 720) and three empty flatcars pale on the pale
  canyon rim. The new frame reads 10.4% at 1280 wide and shows the train built (LN222).
- **A car that sits out is darkened on its own picture.** The veil was a box over the whole car (`yard/games/last-train/client/fight.tsx`
  `SitsOut`). It is now a mask cut to the car's idle final (`yard/games/last-train/client/art.tsx` `figureMask`). The box darkened the
  ground with the car, so on the coupled frame the Drag's two veiled cars lost their edge on the rim: 10 figures were
  out of outline. With the mask, 3 are out. A boarder's feet on its car are no longer veiled either. A car shown by its
  stand-in keeps the box.
- **The cast's chroma is handed to the painter.** The art tables now give new words to Coal Shovel's car, Runaway
  Boiler's car and Bellows' car: lemon on a band and the rail, and the rest in slate, steel or plum. Each has a dated
  comment. `pnpm art:handoff`, written to this seat's scratch with `--since` the run's handoff of 2026-12-20, lists their
  six keys under "Its words changed". Painted at about the cast's middle, those six pictures bring the cast's mean
  under 19.1. So the tables' own route hands a figure repaint on, which ask `G1-cast-repaint` said did not exist. That
  ask now covers only a repaint that names the picture it starts from (`from`, `change`).
- **The packet copy** (`yard/games/last-train/style/packet-night-line.md`) records the sat-out veil, the three lemon cars, the stand-in rule
  for an unpainted story picture, and this round's readings in section 9.
- **Plan.** `pnpm art:catalog --game last-train --plan` lists 101 figures made and 36 waiting. The handoff has 219 keys:
  189 with a final and 30 with nothing, the same 30 as r1.
- **Tests.**
  - `yard/games/last-train/client/test/art.test.tsx`: the desk's stand-in holds the four finals byte for byte, in order, loads nothing from
    outside, uses only the skin's inks, and stands Daisy to the Devil's right. This fails on the old stand-in.
  - `yard/games/last-train/client/test/frames.test.tsx`: `fight-a3-coupled` is the ties fight, after turn 1, with every flatcar coupled.
  - `yard/games/last-train/client/test/fight.test.tsx`: the sat-out veil is masked by the car's own final. This fails on the box.
  - Client vitest: 259 passed, 4 skipped. The client, its tests and the art folder typecheck clean.
  - `pnpm gfx --game last-train` is green: 102 frames, with the new one, and 0 failing. The facts show 26 of 26
    plants. It waited about 30 minutes for the browser slot held by only-skating's loop.

## Measured

| Reading | r1's end | Now | The line |
|---|---|---|---|
| Intro scene 2, hues | 2.09 to 2.23 | 3.76 to 3.83 | at least 2.40 |
| Over the Moon, figure band at 1280 wide | 11.8% | 10.4% | at most 11.4% |
| Over the Moon, hues | 4.21 to 4.30 | 4.13 to 4.22 | at least 3.83 |
| Low Country, figure band at 1280 wide | 12.6% | 12.6% | at most 11.4% |
| Figures out of outline | 6 | 3 | 0 |
| The cast's chroma | 20.0 | 20.0 | 6.0 to 19.1 |

## Open

1. **art.vibrancy: the cast's chroma is 20.0, over 19.1.** The three lemon cars are reworded and listed for Codex.
   The band closes when Codex paints them again. Codex's sign-in on the Mac had expired, and renewing it is the owner's.
2. **art.screens: Low Country at 1280 by 720 reads 12.6%, against 11.4%.** At 1280 by 720 the shell lays the page
   out in a 1280 by 768 box, so the hand's band takes 27.9% of the height, against 23.8% at 1920. The check's 16:9
   crop then puts the cards' top 72 design rows inside the figure band, scaled up 1.5 times. That costs 5.3 points,
   and the stage's bottom edge costs 1.0 more. The fight shows a foe ahead, one aboard and one alongside (LN219), and
   the hound alongside adds 3.1 points. Smaller cards or a calmer fight would close it. Neither was taken: the cards
   are already at the narrow box's size, and the fight is the act's trouble.
3. **art.outline: the hound alongside at 1024 by 768.** 14.6% of its edge is under 10, against 11.9%. Its head stands
   under the plate of the foe aboard flatcar 1, and its rear foot under its own plate. At 1024 wide the ground right of
   the plates row is 430 px, and the hound is 511 px wide at the one foe height, so nothing fits there. Only the
   synthetic three-foe frame meets this.
4. **art.outline: Headbutt's car at 1024 and 2560.** 18.1% and 14.0% of its edge are under 10. Its final has a clear
   slit, two or three pixels tall, between the ram's rail and the flatcar's deck (`char.car_headbutt.idle`). It is a
   matte fault in Codex's picture. `car_brace` has smaller holes.
5. **30 keys have no picture.** These are the same 30 as r1: 22 checked keys, then `panel.devil_desk` and seven
   others. All are on the handoff.
6. **Seen on the screens and carried from r1.** The hound's intent sits over its hindquarters at 1280 by 720. On the
   Devil's fight, his plate is drawn over his horse's legs. A foe aboard no longer stands under a box.
7. **The handoff lists four act-seam scenes that the client draws under panel keys.** This waits on ask
   `G1-handoff-scene-alias`.

## Decisions

- The Devil's desk stand-in shows the style's painted plate and figures, with the desk drawn in code. The alternative
  was the flat desk in code until Codex paints it. To undo, draw `deskPanel` from `placeBody` alone.
- Over the Moon's screen is the coupled ties fight after its first turn. To undo, set
  `FRAMES["over-the-moon"]` back to `"encounter-a3_ties"`.
- A sat-out car is veiled on its own picture. To undo, drop `...mask` in `SitsOut`.
- The three lemon cars are reworded to put lemon on a band and the rail. To undo, restore their words in
  `yard/games/last-train/art/tables.ts`.
- Low Country at 1280 by 720 is left open. Neither the hand's band nor the act's fight was changed for the check.

## What was done, what is open

Done: the intro's second picture now shows a stand-in built from the painted finals. Over the Moon's screen comes from
the coupled fight. A car that sits out is darkened on its own picture. The three lemon cars are reworded and listed
for Codex. The packet copy is amended, and tests cover each change. art.screens went from 7 faults to 1, and
art.outline from 6 figures to 3. Open: the cast's chroma, which waits on Codex's repaint. Low Country's busyness at
1280 by 720. The hound at 1024 by 768. Headbutt's car's matte. The 30 unpainted keys.
