# T6 r1 draft-1: Tiled

Stage T6 (style) of `beast`, round 1, seat draft-1, 2026-12-10. Worked in the graphics lane
(`yard-trunk-lanes/graphics`, branch `yard/beast/T6`); nothing committed.

## The treatment

**Tiled**, research direction A (studio cyan), painted. The Site is a tiled, washable building in pool-tile cyan,
aqua-green, mint and cream, lit by flat tube light, so nothing hides in shadow and the same surface reads as a
pool-side studio to the Beast and as a morgue to everyone else. Flat gouache, one thick deep green-teal keyline, no
black. Each place keeps the story's own ground: the Deep Cells institutional green with a deep green dark, the Offices
flat and too bright in cream and grey-blue, the Yard night blue under floodlights and rain. The Beast is a cream-white
shaggy monster in a too-small aqua boilersuit with his number painted out; his colour, a cool lemon, is only on his
chalk, tags, marks and rare frames. The Porter is a small old man in deep violet. Defeat is never death: a cage frame
and four bars drop over what was beaten.

- Document: `docs/yard/beast/style/draft-1.md` (in the lane).
- Pictures, screens, scripts, measures: `art-runs/yard-beast/style/draft-1/` (in the lane): `final/` (25 painted
  pictures, matted, and 5 code-drawn plates), `screens/` (10 composed screens and `masks/`), `scripts/` (`jobs.py`
  the prompt blocks and banned words, `drawn.py` the parts drawn in code, `compose.py`, `plates.py`, `finals.py`,
  `bands.py`, `contact.py`), `measure/`, `contact/`, `poses.json`.

No seat direction was given (no late note assigns them, as LN15 did for delve), so seat 1 took the research's first
direction. Painted, not built: the game is a facility and a grin, not a block world, and its comedy is in faces.

## Measures (the art check's own, beside beast's 41 references)

- Cast (15 pictures): red plus orange 0.2% (line 12.5%): **pass**; dominant **cyan** 24.4%; near-black 1.0%
  (references 40.3%); chroma 18.6 inside 8.7 to 26.5; strong colour 42.6%. Vibrancy and busyness undecided: no style
  picked, no screen accepted yet.
- Plates (drawn in code), edges where figures stand: 3.1% to 5.1%.
- Screens: no screen led by orange or near-black (near-black at most 0.3%); lead hues emerald (Act 1, home, run),
  cyan (Act 2), azure (Act 3, the story's night). Every figure's outline median 21.2 or more; the weakest is the
  Beast on Act 2's cream wall at 1024 x 768, 21.2 with 14% of the edge under 10.
- Gate, `pnpm yard check --stage T6 --game beast --runs <seat folder>`: both checks fail, "beast has no art run on
  disk". The manifest names no art run or kept style until the synthesis writes them.

## Found and fixed while working

- The first cast was led by **azure**: the image tool turned "blue-grey" cloth and a "teal-blue" keyline azure. I
  changed the words to sea-green, grey-teal and deep green-teal, and made the four azure pictures again. They are
  kept in `raw/rejected/`.
- On dark grounds the keyline nearly matched the ground. Act 1 and Act 3 figures now carry a rim of their place's
  light.
- The caged figure lost its edge behind its bars. The cage is now read as the figure, and its base has a full
  keyline: from 14.1 with 32% of the edge under 10 to 29.2 with 0%.
- Two plates were busier than the first game's accepted ones (Offices 7.3%, home 6.6%). Both are calmed, to 4.9% and
  5.1%.
- Stopping my own batch left its three image sessions running with no parent, outside the image lock. I stopped
  them by hand and filed ask `T6-batch-orphans` to the harness about `codex_image.py`.

## Cost

32 image sessions: 25 kept, 4 made again, 3 stopped in flight. Each took 35 to 60 s, three at once. No usage limit was
met. At the full count of about 200 pictures (no place pictures; every ground is code), expect about 250 sessions,
near 75 minutes of the image lock.

## Done

One whole treatment: style paragraph and prompt blocks, held by a banned-word check; the hero in idle, attack and hit
with a sheet; the villain; an enemy of each act in idle, attack and hit; a bystander; five cards across the places;
three keepsakes; the intro's first picture; the Act 3 opening picture. Grounds, the fire plan, icons, frames with
rarity marks, intent tokens, status chips, the cage and the top bar are drawn in code. Composed screens (three
fights, the run, home) are at 2560 x 1440 and 1024 x 768 with masks. The measures, the pose plan, the list of what
belongs to the games the look draws on, and the cost are in the document.

## Open

- The gate fails until the synthesis names the art run and the kept style in `game.json`.
- The Act 3 picture's fence walkers and guards were drawn without their figures as references and do not match them.
- Card text is unreadable at 1024 x 768 (the skin stage's card face).
- Nan, Gus, the Director and the Counting Man are not painted this round.
- Ask `T6-batch-orphans` (to the harness) is open.
