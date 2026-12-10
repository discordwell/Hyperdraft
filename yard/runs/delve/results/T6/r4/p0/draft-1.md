# T6 r4 p0 draft-1: the built world

Stage T6 (style) of `delve` (*The King Below*), round 4, draft-1, after the owner's send-back (LN48). Work is in the
graphics lane (`yard-trunk-lanes/graphics`), uncommitted. Paths are from that lane's root unless they start with
`run/`.

**In one line.** A built treatment: every figure, ground, card picture, relic and panel is a model of cubes rendered by
the harness's built route, shown at LN48's two strengths (built figures on a drawn ground; the whole screen built),
with the whole screen built as the pick. It spent nothing from the image plan. All 20 composed screens pass the art
check's screens and outline parts, and the cast passes hue spread, vibrancy and busyness against both the game's
references and the treatment's own.

## What I made

| Part | Where |
|---|---|
| The treatment document | `docs/yard/delve/style/draft-1.md` (replaces round 1's print draft at this path) |
| The look, the palette, six figures by hand | `yard/games/delve/art/built/draft-1/` (`look.json`, `palette.vox`, `figures/`) |
| The world as models: grounds, house, the run's layer, card and relic props, panels, the course's blocks | written by `art-runs/yard-delve/style/draft-1/compose/world.py` into the built folder's `props/`, `scenes/`, `tiles/` |
| 40 built pictures | `art-runs/yard-delve/style/draft-1/final/` (raw in `raw/built/`, mattes in `matte/built/`) |
| 20 composed screens with figure masks | `art-runs/yard-delve/style/draft-1/screens/` (`compose/screens.py`, `compose/render.ts`) |
| Pose sheets, pose plan | `art-runs/yard-delve/style/draft-1/sheets/`, `poses.json` |
| The treatment's own references | `art-runs/yard-delve/style/draft-1/references.voxel.json` (`compose/refs.py`) |
| Measures | `art-runs/yard-delve/style/draft-1/measures-built/` |

- **Figures, each in idle, attack, hit and recover:** Wren (with contact, defeat and an empty-handed pose for the
  intro), the King (with contact and defeat), a starving wolf (Act 1, with defeat), a crawler (Act 2), one of the
  King's folk (Act 3), and Keld as the bystander, in idle.
- **Places:** the Long Meadow at night, the King's Stair, the Old Country, the home by day, Act 1's layer cut open.
- **Card pictures across the places:** Pick, Lampstone, Drystone Wall, Cairn, Struck Lode. **Relics:** the keystone, a
  horn. **Panels:** the intro's first picture, Act 2's close (*The Door*).
- **Screens** at 2560x1440 and 1024x768: a fight in each act's place, the run, the home, at both strengths. Each fight
  stands its parts where the client's own `fightLayout` puts them (ported), with intents as a symbol and a number,
  plates, the course with laid cards, Work, and a hand whose frames carry their rarity.

## Measures

Full output in `measures-built/` (`final.game-refs.txt`, `final.voxel-refs.txt`, `screens.txt`, `pictures.tsv`).

- **The cast, 27 pictures:** red plus orange 4.0% (references 14.2% and 14.8%); dominant blue 26.9%, violet 20.8%,
  cyan 15.5%; near-black 8.6%; chroma 30.9 inside both bands (11.7 to 33.7; 17.7 to 44.7); strong colour 79.7% over the
  floor of 65.7%; the busiest place's figure band 3.7% against 6.6%; the built part 0 faults. Coverage fails, as a
  style draft's does: 62 of the catalog's 94 keys have no picture.
- **The screens, 20:** every one holds at least 3.83 hues (least 3.93) and is under its width's busy line (closest:
  caves 11.9% at 1024 against 12.1%). Every one of 56 figures keeps its outline (weakest median 15.8 against 14.5).
  Red plus orange is at most 1.1% of a screen and near-black at most 2.5%. The places lead different hues: meadow
  azure, caves cyan, Old Country violet, run and home emerald.
- **One face, one person:** a built figure is one model, so the face is the same in every pose (`sheets/`). The art
  check reads Wren and the King as different people (likeness 0.291).
- I opened every picture and every screen, at both sizes.

## Carried from the last result, dropped, and why

- **Carried:** the places' colour logic (cool grounds; the Fell's blue, the caves' teal, the deep's violet, now the
  story's three places); no orange on black; the cast in inks its ground lacks, with Wren's rose as the warm accent;
  one deep-indigo keyline round every figure; the run staged as a cross-section of blocks (LN16 (1)); intents as a
  symbol and a number; rarity in the frame's material; the pose plan's shape (`poses.json`); the stage's screen
  measures (hues, busy line by width, outline).
- **Dropped, for LN48:** the print finish, painted figures and the image-tool route; the rule against box-built
  creatures and the words blocky and voxel (withdrawn); the Buried Sun's names, places and cast (T2 r3 replaced them).

## Decisions the owner would have been asked

1. **The seat's direction.** The brief names none. I took the built route (LN48: "render them") and showed it at the
   asked step and one beyond, picking the whole screen built. The other choice is a painted voxel look through the
   image tool. Evidence: the built screens read as a block world at a glance, and the route costs no image calls. To
   overrule: take the `figures-*` screens, or paint from the prompt block in the document's section 11.
2. **Muted cut faces and far walls.** The ground's cut face, cave walls, the Old Country's walls and stone sky are
   low-colour stone, so the cast and lights carry each screen's colour. With them saturated the Old Country held 1.5
   hues and the run 2.9; muted, every screen holds 3.9 or more. To overrule: the `*earth`, `cavewall`, `hallwall`,
   `indigo` entries in `palette.vox`.
3. **The world's scale.** A block is six voxels, about a fifth of Wren, so the world and the cast share one grain and a
   course block is the size of a world block. The other choice is the genre's two blocks a person. To overrule:
   `BLOCK` and `FIGHT_PX` in `compose/world.py`.
4. **Heights on a fight screen** come from the models: the King fills the stage's room, his folk stand a head over
   Wren, a beast by the client's own fit rule. The client today gives every foe one height. To overrule:
   `foe_height` in `compose/screens.py`.
5. **The King's folk are dark muted stone** (the story's "stone-grey"), which also held the Old Country's hues and their
   outline. To overrule: `folkstone`, `folkdeep`.
6. **One neutral light for every picture.** The built route has one light; night is carried by colours and fog. A cool
   light turned muted greys blue.
7. **Round 1's print screens moved** to `art-runs/yard-delve/style/draft-1/round-1/screens/` so that `screens/` holds
   this treatment alone; renders go to `raw/built/` beside round 1's `raw/`. Round 1's `scripts/`, which the print's
   packet imports, are untouched. To overrule: move them back.
8. **The treatment's own references** are T1's measures of five voxel and toy-block games (Dragon Quest Builders 2,
   Cube World, Trove, Veloren, LEGO Builder's Journey), leaving out the founder, Teardown's owned light and the
   night-dark sets. To overrule: `SETS` in `compose/refs.py`.
9. **The home's services are a row of buttons** under the house, not labels on its objects; at 1024x768 labels
   collided. **No Undo is drawn** (LN43).

## Late notes

LN1 to LN60, as the file stood at my last read.

| Row | Status | How, or why not |
|---|---|---|
| LN1 | taken | Built through the harness's own route (`pnpm art:build`) and checked by its art check. |
| LN2 | not mine | The turn is T3's. |
| LN3 | not mine | The mechanic is T3's; the style adds no rule. |
| LN4 | taken | A block world: every place, the house and the run are built of blocks; dig, build and the night each have a picture. |
| LN5 | not mine | Four Dollars' animation. |
| LN6 | taken | No research repeated; the founder's list and T1's reference measures are read from research. |
| LN7 | taken | Document section 5: each of the founder's rows a block look could fall into, and how the models keep off it. |
| LN8 | not mine | T2's story. |
| LN9 | taken where it stands | Its box-creature and word rule is withdrawn by LN48. Its colour rule holds: red plus orange and near-black printed for every picture and screen; no picture is led by them; terrain, icons and the furniture are code or models, not generated. |
| LN10 | not mine | T3's. |
| LN11 | not mine | T1's. |
| LN12 | taken | No identifier carries the title or the hook; files use role keys (`player`, `villain`, `smith`). |
| LN13 | not mine | T2's. |
| LN14 | taken, the look's part | No flame; the house built up (the larder); each place's own dark and light. |
| LN15 | taken where it still applies | A treatment whole: style paragraph, pictures, drawn parts, composed screens, measures, one face, the pose plan, cost. Its direction (the print) and its painted route are replaced by LN48; its sizes by the brief's (2560x1440 and 1024x768). |
| LN16 | taken where it still applies | (1) the world is blocks, figures now too (LN48); (2) every screen holds several hues, and the places differ in lead hue; (3) composed fights measured with the ground in place; (4) the course as T3 decided it, the cards' words placeholders; (5) and (6) were round 2's. |
| LN17 | taken | Everything through the harness's tools; nothing done round them. |
| LN18 | not mine | Round 3's packet tasks for the print. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3's. |
| LN21 | taken | Every choice is reported with how to overrule it. |
| LN22 | not mine | The image plan; this treatment spends none of it. |
| LN23 | not mine | T4's. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's client hooks. |
| LN26 | not mine | T4's. |
| LN27 | not mine | T5's. |
| LN28 | not mine | A1's run layer; the run screen draws the story's version of it. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's intro and checks. |
| LN34 | taken | The few words on the screens are plain ("Work", "Dig on", "Harder", place names); no workshop words. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's facts and Guard. The screens draw Guard as a glyph and a number. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's beats. |
| LN40 | not mine | A1's. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken, the look's part | No Undo drawn; hidden intent drawn as a stamp the player can read as hidden. |
| LN44 | not mine | A3's. |
| LN45 | taken, the look's part | The last boss's screen shows him calling (a horn and a number) with his folk in front of him. |
| LN46 | taken, the look's part | The run screen: Wren digging down, three ways ringed, the rock round them shut and muted, the harder way marked with what it pays. |
| LN47 | taken, the look's part | The intro's first picture and Act 2's close are built; the rest of the intro and the act pictures are G1's. |
| LN48 | taken | The whole round: voxel figures and a voxel world, shown at the asked step and one beyond; nothing of the founder's own. |
| LN49 | taken | Open items carry `ask` and `band`. |
| LN50 | not mine | T3's names and starter. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | T3's and A2's. |
| LN53 | not mine | T3's and A1's; lampstone is drawn where a player looks. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | not mine | T4's. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | It is for the codex draft's run only. |

## Done, and open

**Done.**

- Wrote the look, the palette and six figure models; generated the world's models; rendered 40 pictures.
- Composed 20 screens at the grid's largest and smallest sizes at two strengths, with figure masks.
- Measured every picture and screen beside the game's references and the treatment's own; all screen and cast parts
  pass.
- Wrote the treatment document, the pose plan and the pose sheets.

**Open, worst first.**

1. Figures stand on a rendered ground with no contact shade under their feet, so they can look pasted on. A shade
   drawn in code under each figure is the fix.

**Left.**

- The other 13 enemy kinds, Tansy, Marl, the Mason and the keepers are not modelled.
- The client draws each place's room in code; showing a built place behind a fight is T7's change.
- The rest of the intro, the seam cutscenes, the ending's house and the run page's pieces are G1's.
- Picking a treatment, the packet, `game.json`'s art and the stop page are the synthesis's.
- The cards' words on the screens are placeholders.
- I did not run the stage's gate: it reads the game's kept finals (`final/print`), which this draft does not change.
