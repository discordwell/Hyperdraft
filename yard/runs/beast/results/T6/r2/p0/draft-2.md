# T6 r2 p0 draft-2: *On Air*, the kept gloss framed as his video

Stage T6 (style) of `beast`, round 2, draft-2, 2026-12-10. The work is in the graphics lane
(`yard-trunk-lanes/graphics`, branch `yard/beast/T6`), uncommitted. Paths are from that lane's root unless they start
with `run/`.

**In one line.** The kept style, `gloss`, unchanged as the look, with what the owner's words change redrawn: the screen
is his video (a title bar with its dress, a Route bar, captions), End turn is a play triangle in his pink chalk that says
End turn, the run is the floor's own plan off the guard post's wall, and the old things are drawn afraid of him. Painted.
The art check passes on all 46 finals and all 12 composed screens.

## What I made

| Part | Where |
|---|---|
| The treatment's document, also its packet in the one format (it reads with `readPacket`) | `docs/yard/beast/style/draft-2.md` |
| 15 new pictures (raw, with provenance rewritten to relative and `~` paths) | `art-runs/yard-beast/style/draft-2/raw/` |
| 46 finals: the 15, 26 carried byte for byte from `final/gloss`, 5 plates drawn in code; and their manifest | `art-runs/yard-beast/style/draft-2/final/` |
| 6 composed screens at 2560 x 1440 and 1024 x 768, with figure masks | `art-runs/yard-beast/style/draft-2/screens/` |
| Act 1's closing cutscene in the frame, at both sizes | `art-runs/yard-beast/style/draft-2/scenes/` |
| The pose plan (parses with `parsePosePlan`) | `art-runs/yard-beast/style/draft-2/poses.json` |
| The jobs, and the scripts: jobs, finals, grounds, frame, plan, screens | `art-runs/yard-beast/style/draft-2/jobs/`, `compose/` |
| The art check's outputs | `art-runs/yard-beast/style/draft-2/measure/` |

- **Painted** (`codex_image.py batch`, two batches): the Beast's idle (a host's hello) and host (his camera in his fist,
  on himself); the Counting Man in idle, attack, hit and defeat; the Thing from the Bottom in the same four; three cards
  (*On Camera*, *Shut the Door*, *Back to Cells*, one in each place); the intro's third picture (the camera off its
  bracket in his hand) and Act 1's close (the Thing jammed in the stairwell, every eye on him).
- **Drawn in code:** the title bar and its dress, the Route bar, captions, End turn, the chalk energy, the floor's plan
  with the guards' grease pencil and his chalk, the key card, the boss's page, the cover, the Offices' monitors, the
  guard post's wall. The kept style's card, plate, intent and chips are imported from `gloss/compose/kit.py`.
- **Screens:** a fight in each act's place (the Counting Man peeking at him; the Thing hiding behind the last guard;
  the Yard with his speaker line), the run on Act 1's plan, the home with Nan's three things, and the cover.

## What I carried, what I dropped, and why

- **Carried, because the owner did not fault it:** the look whole (every prompt block word for word, the palette, the
  ink, the Beast with no horns or nose, the pink that is his alone), every kept figure, card, trophy and the intro's
  first picture, the cage as the defeat pose, the punched rarity tag, the plate, intents and chips, three grounds, the
  references and the art check's lines.
- **Dropped, because his words change it:** the fire plan of doors (for the floor's plan), the plain End turn button
  (for the play triangle), the energy disc (for the chalk tin), the top bar's door boxes (for the Route bar), home's
  four service buttons (story 6.4 makes Rest and Shop rooms on the plan; home is a scene), the Beast's ready idle (for a
  host's hello).

## Checked

- **The art check on `final/`:** pass. Cast of 28: red plus orange 0.0% (references 12.5%), lead hue cyan 10.5%,
  near-black 8.7%, chroma 16.0 (8.7 to 26.5), strong colour 31.5% (floor 27.2%), the busiest plate 3.8% (line 6.6%),
  consistency 0 faults.
- **The art check on `screens/`:** pass. Hues 4.30 to 5.34 (line 3.83); fights' figure band 9.6% to 10.1% at 2560
  (line 10.7%) and 8.8% to 10.7% at 1024 (line 12.1%); 30 figures keep their outline, the weakest median 17.7.
- **The gate** (`pnpm yard check --stage T6 --game beast`, verdicts in my scratch with `--runs`): 2 of 2 pass. It reads
  the manifest's kept style (`final/gloss`), not this draft.
- **Names:** `belongs.py check` and `entries.py check` exit 0 on the document, the jobs, the provenance files, the
  scripts and the pose plan. No absolute path or account name is left in the draft's files.
- **This round's 15 alone** (a scratch copy): red plus orange 0.0%, chroma 12.6, strong colour 20.4%, under the
  floor: the two old things are pale by design. See Open.
- I opened every new picture and every screen at both sizes.

## Late notes

LN6 to LN25, as the file stood at my last read (20 rows).

| Row | | How, or why |
|---|---|---|
| LN6 | taken | The Beast is the host monster who cages: his host picture, the cover, every foe's defeat in his cage |
| LN7 | taken | Day marks: his wall of tallies, a tally on every door he cleared on the plan, *day 99* on the cover; no number of the example moved |
| LN8 | taken | The screens show caging and the things fleeing him; the plan arrows the hard rooms that climb to the gate |
| LN9 | taken | The screens are a roguelike's: a fight with a hand, the act's branching map, a choice of three at home |
| LN10 | taken | The host pose and the stand-in card names come from his lines (*On Camera*, *Shut the Door*, *Back to Cells*); A3 names the cards |
| LN11 | taken | Pale old things in plain light, the one hot Beast walking up to them; dread in their eyes and bodies |
| LN12 | taken | (1) No real face, name, logo, layout or red; the belongs table in the document. (2) No wiki entry drawn; the figures held off 096, 682, 106. (3) Every defeat is a cage. (4) Nothing real is mocked |
| LN13 | not mine | T3's mechanic drafts |
| LN14 | not mine | T4's mechanic module |
| LN15 | not mine | T2's third round |
| LN16 | taken | Scratch in the seat's own folder the harness now gives; the gate run with `--runs`; no process left; one batch at a time on the shared lock, three at once; painted, and why, in the document |
| LN17 | taken | Built first as given, dated in `compose/frame.py`: End turn is a play triangle that says End turn; his subscribe line as a caption; the dress jokes. No number moved |
| LN18 | taken | Built first as given, dated: the screen is his video (title bar, Route bar, captions, cover) and he is its host (a host's hello, his camera on himself) |
| LN19 | taken | The Counting Man and the Thing from the Bottom drawn afraid in every pose; their lines as captions on the fights; Act 1's close |
| LN20 | not mine | The harness's |
| LN21 | taken | The run on the floor's plan, corridors that branch and join |
| LN22 | taken | Every room's kind and every corridor drawn before he chooses; a key in plain words; the route ahead dashed; the rooms in reach washed |
| LN23 | taken | The Site's own drawing off the guard post's wall, the guards' grease pencil, his chalk |
| LN24 | taken | No name, no red box, no red bar, no scrubber; the Route bar fires nothing; every control says what it does |
| LN25 | taken | The dress jokes: *214 watching*, *1* like, *12 subscribed* (what is in his cells); End turn says End turn |

## Asks

- Filed, to the harness: `T6-image-lock`. The image tool's lock path follows TMPDIR, so a seat that keeps the tool's
  session folders in its own scratch holds a lock of its own. Shown by printing the path under two TMPDIRs. This draft set
  `YARD_IMAGE_LOCK` to the shared lock.

## Decisions the owner would have been asked

The document's section 14 has all of them with how to overrule. The ones that matter most:

1. **The kept look is the base, unchanged.** He faulted the frame, the map and the fear, not the look.
2. **The Route bar is the title bar's second line.** The story's Top bar mark puts it there. At the bottom it lifted the
   hand into the figure band, to 11.3% to 12.7%.
3. **End turn and energy are in his pink chalk.** L61 asks for the game's own character, and the video is his.
4. **The dress jokes** (LN25), each true in the story. None is a resource or a control.
5. **One door for each corridor on the plan**, so the drawing joins only what the graph joins.
6. **The old things are pale.** The cost is a batch of them alone under the strong-colour floor.
7. **I removed round 1's draft-2 tree from the working tree.** It is tracked at HEAD and recoverable with `git
   checkout HEAD -- art-runs/yard-beast/style/draft-2`. The brief gives this seat that folder, and this round's art
   check needs a clean `final/`.

## Done

- One treatment, worked out whole: the document and packet, 15 paintings, 26 carried finals, 5 plates, the frame, the
  controls, the plan, 6 screens at both sizes, a cutscene, the pose plan, and the cost.
- Measured with the art check on finals and screens (both pass) and ran the gate.
- One ask filed.

## Open, worst first

1. The old things alone read strong colour 20.4%, under the 27.2% floor. A batch made only of them would fail
   `art.vibrancy-and-busyness`. Batch them with the cast, or give them a saturated accent.
2. The image tool's lock follows TMPDIR (`T6-image-lock`).
3. The plan is a mock until beast's run layer exists (`T2-site-plan`, `T2-plan-settled`). The shell's `RunMap` lets a
   game draw its own map with the same attributes, which is how T7 would draw this one.
4. A caged foe leaves the stage after its defeat (`T6-cage-stays`, carried).
5. The image tool writes absolute paths into provenance files (`T6-sidecar-paths`). I rewrote mine.
6. Asked to look straight out at the viewer, the Beast's idle looks aside. His host picture looks into his camera.

## Left

- Ruth, Gus and the Director as figures, and the old things' model sheets, are not painted. The Porter has only his
  idle.
- Only Act 1's plan is drawn. The Offices and the Yard plans, and the gate's queue marks, are not.
- The loss, the end card, the other seams, and the Rest, Shop, Stores and Unknown room screens are not composed.
- The cutscene in `scenes/` is read as a panel in `final/`, not as a screen.
- No test covers the draft's scripts.
- The stand-ins are the card names and numbers, the energy count and the intents, for T3, A3 and T7.
