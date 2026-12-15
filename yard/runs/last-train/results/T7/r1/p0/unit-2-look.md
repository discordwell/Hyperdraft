# T7 r1 p0: unit-2-look

Stage T7 (the slice) of `last-train`, round 1, unit "look" of the architect's plan. Lane: graphics, on `e063f71d3`
with the architect's import. My changes are uncommitted. Paths are from the lane's root or the run folder (`run/...`).

**In one line.** The packet and the art tables now say what LN279's findings 2, 3, 4 and 8 ask. Every final the game
draws is named by a key with words. The pose plan asks a picture of every card's car. The research's own references
script is retired for the harness's. I painted no picture. 17 pictures with finals are to be painted again by Codex,
and the 22 keys with no picture have words.

## What changed

| File | Change |
|---|---|
| `docs/yard/last-train/style/packet-night-line.md` | Finding 2: the Devil wears a new black coat (charcoal slate, open over the waistcoat) from Act 2's close (story 8.3); in shirtsleeves through Act 1. Finding 3: every foe, every boss included, is drawn at one height; the Devil riding in Act 3 breaks it at 1.5 times. Finding 4: Act 1's horizon is a cold pale blue (the branding fires' light), and the cab is lined in pale steel with the act's night in its windows; no rose in either. The Act 1 stage-line block and "The Devil riding" colours say the same, so every prompt carries it. Finding 8: a card's picture shows its car. Also: every card's car is painted (dead cars for junk), the fights' own places, the three marks (a table), the pose plan's `pieces`, and the fact that `plates.py` has no row for a fight's place |
| `yard/games/last-train/art/tables.ts` | Words for all 30 cards' cars at rest and at work, and for the two junk cards' dead cars. Words for `logo.last_train`, `logo.cowtrain` and `logo.cowtrans`. The four bosses as figures with a contact pose: `hangman`, `hook_car` and `company_town` as vehicles, and `devil` as the rider in the coat. The 14 fights' places `bg.case.*`. The seam panels `a1_close` and `a2_close`. New words for the four carried cards. Repaints for `bg.low_country.line`, `panel.home_cab`, `panel.intro_road`, `panel.devil_rides_up` and `panel.act3_open`. Places now sit in the `art` data, where the handoff reads them. The catalog notes any card whose car fires and has no car at work in the pose plan |
| `yard/games/last-train/style/poses.json` | `pieces`: `"*"` asks `char.car_{id}.idle` of every card; each of the 30 cards with coupled train data asks `char.car_{id}.attack` (LN357) |
| `docs/yard/last-train/research/references/sources.json` | gains `families`, the seven in the tables' order (LN357) |
| `docs/yard/last-train/research/references/measure_refs.py`, `test_measure_refs.py` | deleted: `yard/tools/research/refs.py` does their work (LN357) |

## What I ran

- `node_modules/.bin/tsc -p games/last-train/art`: clean.
- `pnpm art:handoff --game last-train --out <my scratch>/handoff --since run/art-handoff.json`:
  - 211 keys: 189 with a final and 22 with nothing, every one with words. **0 finals no key names** (51 before).
  - Since the architect's handoff: 55 keys added (the 48 car pictures of Codex's pass, two dead cars, three logos and
    two seam panels), none dropped, 40 reworded.
  - Reworded with a repaint asked: `bg.low_country.line`, the `char.devil.*` and `char.devil_rider.*` poses, and
    `panel.home_cab`, `panel.intro_road`, `panel.devil_rides_up`, `panel.act3_open`.
  - Reworded with words that are new, no repaint asked: the other two act places, the 14 `bg.case.*` places, and the
    `hangman`, `hook_car` and `company_town` poses (contact has no picture yet).
- `pnpm art:catalog --game last-train --out <my scratch>/catalog`: 134 jobs, no error; I read the prompts for a
  machine's contact, a fight's place, a dead car, the Devil's contact, a logo and the Low Country.
- Probe of the catalog's note: with `bellows` dropped from `pieces`, the note names `bellows`; as written, no note.
- `python3 yard/tools/research/refs.py verify --dir docs/yard/last-train/research`: exit 0 before and after.
- `refs.py table`, `counts` and `hues` print the same bytes as `measure_refs.py` did (both runs kept in my scratch).
  `table` is the one look.md holds.
- Probe: a reference outside the seven families is refused once `families` is listed.
- `tags.py --dir docs/yard/last-train/research`: the same 29 lines before and after, all bare tags already there. No
  citation became unresolved.
- `belongs.py check` on the packet, the tables and the pose plan: exit 0.
- `compose/test_style.py`: 10 of 12 pass. The 2 failures do not read my files and were there before me: the logo
  finals' names, which its regex does not know, and `game.json`'s `art.screens`.

## For Codex: to paint again (LN374)

The catalog prints this list as a note. Each is from its words in the tables:

- `card.coal_shovel`, `card.steam_hammer`, `card.dining_car`, `card.runaway_boiler`: each shows its car (finding 8).
  Only these four do not reach the handoff page: ask `T7-handoff-card-words`.
- `char.devil.idle`, `.attack` and `.hit`, and `char.devil_rider.*`: the new black coat (finding 2).
- `panel.act3_open`: the coat (finding 2).
- `bg.low_country.line`, `panel.home_cab`, `panel.intro_road`, `panel.devil_rides_up`: no rose in Act 1's light or
  the cab (finding 4). The home's coat is charcoal and stays inside the picture (finding 10).
- `char.car_semaphore.idle` and `.attack`: the arm's band is raspberry, the Devil's colour. Its words say plum.
- No picture yet, words given: the 14 `bg.case.*`, the four contact poses, `char.car_cinder.idle`,
  `char.car_ear_tag.idle`, `panel.a1_close`, `panel.a2_close`.

## For the other units and the integrator

- **fight:** the packet's rule is every foe at `FOE`, every boss included (no `BOSS` 1.12), and `devil` at 1.5 times
  `FOE`. The 1.5 is mine and moves on what the screens show.
- **fight or integrator:** the client draws its act's backdrop for every fight (`client/scene.tsx` `BACKDROPS`). A
  fight's own place, once painted, is drawn only when the client reads its case's plate.
- **integrator:** `docs/yard/last-train/research/look.md` (lines 7, 12, 90, 151, 205, 304, 358) and `research.md`
  (lines 61, 68, 581) still name `measure_refs.py` in their words, and so does `test_research.py`'s docstring. These
  are outside my paths. `refs.py` with the same command name prints the same output.
- **integrator:** the handoff in the run folder is yours to write again (step 7). Its changes are the ones listed above.

## Asks filed (run/asks.jsonl)

- `T7-handoff-card-words` (harness): the handoff reads a card's words only from `art/subjects/cards.json` and marks
  a change by subject alone, so the four card repaints reach Codex only inside their prompts.
- `T7-case-plates` (harness): only the style's `plates.py` puts a place's horizon on the rail's row and draws its
  roadbed, and it has a row for the three act plates alone. The 14 fights' places would reach the finals with no rail.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The Devil riding stands 1.5 times a foe's height | 1.25, or the engine's height | Foes stand at 21.2% of the screen and the engine at 20% at most, so "as tall as the engine" taken literally makes him no bigger. At 1.12 he read smaller than a man beside a standing imp (finding 3) | The packet's section 3 row, and the fight unit's layout |
| 2 | Every other boss keeps the one foe height | Keep 1.12 for bosses | Architect: "every other foe keeps the one height"; finding 3 | Section 3's first row |
| 3 | Act 1's low light is a cold pale blue, from the branding fires | Lilac or lime | The story lights Act 1 in violet and blue (referee reading 4). Lilac is the ash cars' paint, and lime is the moon's | The Act 1 stage line and the Low Country's words |
| 4 | The intro's first picture and *The Devil Rides Up* lose their rose too | Only the place and the cab | Both show Act 1's sky; L58 as the packet states it | Drop their `repaint` in `tables.ts` |
| 5 | Codex's 20 cars get words written from their finals, the semaphore's band said as plum | Leave them without words | LN375; a repaint has words to go by | Edit `CARS` |
| 6 | A junk card's car is the bare flatcar, unpainted, with no picture at work | The Cinder's car in ash | A car's paint says what its card does; a dead car does nothing | `car_cinder`, `car_ear_tag` in `CARS` |
| 7 | The pose plan names the 30 firing cards by id | `"*"` for both poses | A junk card never fires; HW-c's own form; the catalog notes a firing card left out | `pieces` in `style/poses.json` |
| 8 | `devil_rider` (the style's sample) stays beside the content's `devil`, both in the coat | Drop `devil_rider` | LN384; the style's composed screens use it | Its row in `art.cast` |

## Late notes

Read at the start, at each append to my notes and before this report: 56 rows, LN209 to LN387, unchanged. The result
lists each.

## Open

- The 17 repaints and the 22 new pictures wait on Codex (LN374). Four of the repaints are not on the handoff's page
  (`T7-handoff-card-words`).
- The fights' places have no roadbed step (`T7-case-plates`), and the client does not draw them yet.
- The research documents still name `measure_refs.py` (integrator).

## Left

- The fight unit builds the Devil's 1.5 times and the one boss height.
- The run's handoff is written again by the integrator.
