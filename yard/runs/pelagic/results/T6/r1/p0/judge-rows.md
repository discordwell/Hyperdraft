# T6 r1 p0: judge-rows

The three style drafts of `pelagic`, judged through the owner's rows this stage carries and the stage's checks.
2026-12-19. Line numbers are lines of each draft's report in `run/results/T6/r1/p0/`.

## Rank

1. **draft-1, the lime mat.** It holds every row and is the only draft that is weakest on none.
2. **draft-codex, rose mother-of-pearl.** The most vivid and the calmest. It is also the nearest of the three to the
   yard's other looks, and the least like a Magic table.
3. **draft-2, the engraved deep.** The look most its own. It is the least vivid and, by eye, the busiest, which are
   the two things L57 asks about.

Second and third are close. draft-2 wins LN2018, L58 and B5.25. draft-codex wins L57 on both halves, and L57 is the
row with the owner's own words and this stage's band. If the owner weighs a look of its own over vibrancy, they swap.

## What was read

- Every composed screen of every draft at 2560x1440 and 1024x768, opened one by one: 12 of draft-1, 13 of draft-2
  (one more at 1920x1080), 10 of draft-codex.
- `pnpm yard art check` in the lane on the three `screens` folders and on the three casts, with `--game pelagic`.
- `pnpm yard check --stage T6 --game pelagic` in the lane.
- A reading of my own with `measure.py`'s `colour_pixels` and `colour`, the bars and the hand cropped off, to see
  what leads each world. The script and its output are in my scratch folder.
- The three documents in `docs/yard/pelagic/style/`, and `docs/yard/pelagic/research/look.md` sections 1, 5, 6 and 8.

## By eye

- **draft-1.** Soft solid animals on a pool of lit ground, lime light, deep green beyond. The three depths are three
  places: green rock under sun, a plum canyon, a grey-lilac plain with chimneys. No bar frames the fight; the plates
  float on the scene. It looks like no yard game. The Blue, the home and the run page are vivid. The Sparks and the
  Bottom are quieter than the owner's ask.
- **draft-2.** A grey engraving with one lime glow. Nothing in the yard looks like it. It reads grey first: the
  home and the run page hold almost no colour. The Blue fight puts a school of about 60 glowing fish behind the
  figures, and the Sparks about 150 lime sparks. Both read busy.
- **draft-codex.** A glossy cartoon: a rose octopus on emerald, violet and pale silt, wine bars above and below.
  Clean, bright and calm. Its frame is the yard's frame in a new colour: figures side-on on a band, a gradient
  ground, a dark bar with light cards (look.md section 5). The animals have human brows.

## By the measures

All from the art check's own code. The game has no picked style, so the check reads its fallback references and
records no line for screens, outline or scenes. Every batch is undecided on those. That is the pick's to record and
no draft's fault.

| Measure | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Cast, red plus orange (references 5.5% as printed) | 1.3%, pass | 0.5%, pass | 4.2%, pass |
| Cast, dominant hue | rose 6.0% | lime 13.0% | rose 21.5% |
| Cast, over the advisory margin | rose and magenta, just | lime 13.0% over 5.9% | rose 21.5% over 5.3% |
| Cast, chroma (inside the references' band as printed) | 15.8 | 10.8 | 21.9 |
| Screens, lead of strong colour | lime, all 12 | lime, all 13, at 82 to 97% | rose on 8, violet on the 2 Sparks |
| Screens, strong colour, fights | the Blue 60 to 61%; the Sparks, the Bottom and the boss 13 to 15% | 6.7 to 8.8% | 42 to 84% |
| Screens, strong colour, run and home | 72 to 84% | 1.0 to 2.2% | 33 to 45% |
| Screens, chroma | 12.8 to 29.6 | 4.9 to 11.1 | 19.7 to 30.5 |
| Figure band, fights | 8.2 to 12.8% | 7.8 to 11.6% | 10.7 to 12.7% |
| Figure band, home | 3.7 to 4.3% | 11.9 to 14.3% | 13.2 to 13.9% (the Gang page) |
| Weakest outline on a fight | 23.0 | 16.4 | 45.7 |
| World alone, cyan through violet (my reading) | 0%; the Sparks 3% | 0% | the Blue 22%, the run page 33%, the Sparks 85 to 86% |
| Nearest yard look (each draft's document; LN2037's bar is 0.29) | 0.66 and up | 0.82 and up | 0.38 to 0.41 for the fights' world, 0.51 to 0.56 whole |
| Frame time, software GL (each draft's report) | 9.6 to 17.7 ms, the figures' layer only | 38.3 ms at 1920x1080 | 36.5 ms and 54.2 ms |

- The casts' check prints "the candidate styles' dominant hues: rose, lime, rose: they do not all differ" (the L58
  note on `art.hue-spread`). draft-1 and draft-codex both lead rose, because both draw Maren rose. draft-1's rose is
  6.0% with violet and magenta beside it; draft-codex's is 21.5%.
- The busy reading does not see draft-2's school and sparks: they sit above the rows the figure band measures.
- The gate: `art.public-paths` passes, 93 examined. `art.hue-spread` and `art.vibrancy-and-busyness` examine nothing
  until the synthesis writes the art block in `yard/games/pelagic/game.json`.

## By cost

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Codex rounds | 3 of 3 | 3 of 3 | 2 of 3 |
| Code | 2,072 lines | 4,607 lines | 1,593 lines |
| Full render | about 32 s | about 67 s | about 9 s, the renders alone |

draft-codex is the cheapest and draft-2 the dearest. Cost moves no place.

## Row by row

| Row | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| `L13-style`: the style exists before the mechanic | Holds. Card names and numbers are stand-ins. | Holds. | Holds. Its Gang page draws the mana button as a stand-in for T3. |
| `L57`: vibrant, not busy | Vivid in the Blue, home and run page. The Sparks and the Bottom fall to 13 to 15% strong colour. Calm everywhere. | The weakest. Grey leads; colour is 1 to 9% of a screen. The Blue and the Sparks read busy. | The strongest on both halves. |
| `L58`: real examples; one hue not both light and clothes | Built on direction A's references. The light is lime and no figure wears lime. | The only draft sent back to real plates (line 42). The light is lime and the figures are grey. | Names no real style: "a new direction". Light and skin part after round 2 (line 84). Rose still carries the skin, the bars, the hearts, the threat and the fans. |
| `L61`: end turn and energy in the game's character, plain meaning, flat panels | Mana as beads in a shell cup with its number; End turn a pebble. Plain and in character. | End turn a roundel with a shell's whorl: the most in character. No mana number on the fight, only lit source marks. | Mana pills with a glyph and a count; End turn a yellow tail. Plain. The least in character. |
| `P13`: briefs name the existing tools, no new pipeline | Names the art check, `measure.py` and `screen.py`. Its blocks bar image, texture, model and font files. No line that says no new pipeline. | Says it outright: "The tools (P13) ... No new pipeline" in its document, section 2. | The seat's brief to Codex names `yard/tools/art` and bars a new pipeline. |
| `P17`: ends with done and open, offers no automation | Ends with Open and Left. | Ends with Done and Open. | Ends with Done and Open. |
| `B5.27-run-page`: a thing of the world; where, taken, open, shut | The slope with ledges. Maren on her ledge, a dotted trail, lit ways with names, dark ways. About a dozen stops: the clearest at a glance. | The rock face with about 30 stops. Trail lime, open white, shut dark. Dense at 1024 wide. | The wall with about 25 stops, a `YOU` tag, yellow ways open, dim ways beyond. Clear. Its ground is teal to navy, 13% near-black. |
| `B5.25-kind`: unmistakably the kind the theme names | The most a Magic table: sources in play, followers marked Attacking and Blocking, Follower and Trick on the cards, two followers beside Maren. | A block drawn as a line and shield between Bosun and a squid; sources in play. Foes carry no names. | One follower, one foe, one intent, a hand in a bar, deck and discard counts. It reads as the roguelike deckbuilder's screen, not as attackers and blockers. No sources in play. |
| `B5.26-send-up`: nothing of a real person or company | Holds: no real name, face or mark. | Holds. It caught Magic's snow mark in its own Cold chip and redrew it (line 38). | Holds. |
| `LN2002`: fighting through the deep sea | Holds: real animals, three depths, no craft. | Holds. | Holds. |
| `LN2018`: a look of its own, compared before it is taken | Holds: 0.66 and up, no cool band, no bar. | Holds best: 0.82 and up. | Over LN2037's bar, and nearest of the three. Its Sparks world is 85 to 86% cyan through violet, the bands the yard's looks hold at 60 to 86% (look.md section 5). It keeps the yard's frame. |

LN2047 asks that no look be led by the water's blue, cyan or azure. All three hold that by the measure. draft-codex
holds it most narrowly: its Blue world carries cyan at 22%, and its Sparks is violet with blue.

## draft-1: take and drop

Take:

- The look whole, as the base: lime as the light, the figures' own colours under a near-white key (line 155), deep
  green and never black.
- The three grounds, and how the two hard depths are answered: the Blue told by the drop and the green water (line
  157), the Sparks a muted plum so lime leads (line 156).
- The fight laid out as a table: sources in a row, Attacking and Blocking chips, plates under the feet, no bar.
- The mana as beads in a shell cup beside End turn (line 161).
- The run page as the slope (the fix of line 78).
- A leaving pose for each enemy family (line 80).
- The place drawn once and only the figures redrawn (line 160), with the frame time said as the figures' layer only
  (lines 61 to 62).

Drop or mend:

- The Sparks and the Bottom hold 13 to 15% strong colour beside the Blue's 60%. The owner asked for vibrancy in the
  whole game. Give the pool more reach in both, and take draft-codex's sulphur light for the Bottom.
- Broadbill and Auntie Glim are not built (line 177). LN2047 names both in the cast to draw.
- Maren's eyes read large and cartoon-yellow at 1024 wide (line 171). The seat's own round 1 fault was human faces
  (line 73); this is what is left of it.
- The hot jet reads as a small volcano (line 170).
- Bosun and Whisk have one pose each (line 180), and recover and defeat are not rendered (line 178).
- The cast's rose is just over the advisory (lines 45 and 173). Leave it: it is Maren's own colour and far from a
  lead.

## draft-codex: take and drop

Take:

- The Gang page (lines 22 to 23): the deck, the sources by colour with plus and minus, and Balance mana with its one
  line. No other draft drew the screen the owner's mana button lives on.
- The Bottom's sulphur-yellow chimney light on pale silt (line 10): the Bottom with the most colour of the three.
- The whole cast in five poses (line 18): Broadbill, Glim, Agnes and Hollis are built, with recover and defeat.
- The method of line 85 and lines 31 to 32: measure the world with the shell's bars masked off, so a panel's colour
  is not read as the look's.
- The sandbox settings of lines 43 to 49. Chromium started inside Codex's sandbox under them. The ask
  `T6-codex-browser` says it cannot.
- Renders byte-identical over three runs (line 25).

Drop:

- The wine bars and hand panel (lines 114 to 115). They make rose the lead of 8 screens in 10 (lines 29 to 30, 99 to
  101), and they are the yard's dark bar with light cards in another colour.
- Rose as the look's lead. It shares the cast's dominant hue with draft-1, and the yard's Only Skating already keeps
  a rose-led cast (look.md table Y).
- The Sparks as a violet column (line 9). It is the screen nearest a yard look in the whole round (lines 33 to 34).
- The fight as one follower against one foe. A Magic player would not know this table on sight.
- The pink fans at the margins of every depth (lines 88 to 89): one ornament on three grounds.
- The brows on the animals.
- It drew no boss fight and no title screen, so Carmine is not seen on a composed screen.

## draft-2: take and drop

Take:

- End turn as a roundel with a shell's whorl, and the keepsakes drawn as the things held (lines 19 to 20). The best
  answer to L61 in the round.
- The block drawn as a line and a shield between a follower and its attacker. It says attackers and blockers without
  a word.
- The catch of Magic's snow mark in a Cold chip (line 38), as a rule for whichever look is kept.
- The pose plan with a leaving move a family, and tableaux as data for the 90 story pictures (line 55), for LN2044.
- The three extra silhouettes and the full cast (lines 41 to 43).
- The count of words at rest on a fight (line 31).
- The ask `T6-codex-browser` (lines 47 to 49): the only seat that filed the harness gap.

Drop:

- Grey as the lead. Strong colour is 6.7 to 8.8% on fights (line 27) and 1 to 2% on the home and the run page. This
  is the owner's first ask, and the draft is last on it.
- The school of glowing fish in the Blue and the field of sparks in the Sparks. They are the busiest things in the
  round.
- The lime rim on every figure. One hue is the only colour of the cast, at 13.0% against an advisory of 5.9%.
- The home and intro whale that may read alive (lines 62 to 63).
- The home at 1024 wide, with a figure band of 14.3% (line 66), the highest in the round.
- Foes with no names on their plates, and a fight with no mana number.

## Late notes

Read at the start, at each append to my notes and before finishing: 47 rows each time, LN2047 last.

| Row | Status | How or why |
|---|---|---|
| LN2001 | taken | read on the home screens: draft-1 and draft-2 carry the title; draft-codex drew no title screen, said under its drops |
| LN2002 | taken | judged in the row table: all three are the deep sea |
| LN2003 | taken | judged under `B5.25-kind`: which fight reads as a Magic table |
| LN2004 | not mine | the starter deck is T3's |
| LN2005 | not mine | pulling basic mana is T3's |
| LN2006 | not mine | the button is T3's; draft-codex's page for it is named as a take |
| LN2007 | not mine | T1's research |
| LN2008 | not mine | reward weights are T3's |
| LN2009 | not mine | phone play is T7's |
| LN2010 | not mine | the wiki is T7's |
| LN2011 | not mine | keywords are T3's |
| LN2012 | not mine | the tutorial is W1's |
| LN2013 | not mine | card counts are T3's |
| LN2019 | not mine | a fault in The King Below (LN2022) |
| LN2014 | not mine | the pool's bridges are T3's |
| LN2015 | not mine | events are T2's |
| LN2016 | taken | read on the screens: all three show keepsakes as things; draft-2's is named as a take |
| LN2017 | not mine | an effect's rule is T4's |
| LN2020 | not mine | a fault in The King Below (LN2022) |
| LN2018 | taken | each draft judged for a look of its own, by eye and by its distance to the yard's looks |
| LN2021 | not mine | a fault in The King Below (LN2022) |
| LN2022 | taken | LN2019, LN2020 and LN2021 listed as not mine |
| LN2023 | not mine | T1's mana brief |
| LN2024 | not mine | T1's research of the foe |
| LN2025 | not mine | T1's references; read here as the measure's ground |
| LN2026 | not mine | T1's belongs list; each draft's belongs table was read against it |
| LN2027 | taken | judged under `B5.25-kind` and `B5.26-send-up`: each draft's own frame and marks |
| LN2028 | not mine | T3's reading of the rules |
| LN2029 | not mine | the foe's fork is T3's |
| LN2030 | not mine | T3's mana between fights |
| LN2031 | not mine | T3's reward weight |
| LN2032 | not mine | rule words are T4's |
| LN2033 | taken | checked: every draft is code, with no picture generated and none committed |
| LN2034 | taken | each look compared with the references and the yard's looks; none is orange on black |
| LN2035 | not mine | the slice is T7's |
| LN2036 | not mine | this seat ran no Codex; each draft's report names the model |
| LN2037 | taken | judged on renders, against its bar for the nearest yard look, with each draft's frame time |
| LN2038 | not mine | how the slice shows the look is T7's |
| LN2039 | not mine | the wiki's terms are T4's |
| LN2040 | taken | checked: each draft's code is under `yard/games/pelagic/art/look/<draft>/` |
| LN2041 | not mine | mana colours by depth are T3's |
| LN2042 | not mine | rule words are T3's |
| LN2043 | not mine | the count of Unknown stops is T3's |
| LN2044 | taken | named as takes: draft-1's leaving pose a family, draft-2's tableaux as data |
| LN2045 | not mine | words on screens are T7's |
| LN2046 | not mine | rule terms are T4's |
| LN2047 | taken | each draft judged on its direction, on no lead of blue, cyan or azure, on three grounds and on the cast named |

## Done

- Opened every composed screen of the three drafts at both sizes.
- Ran the art check on the screens and the casts, the stage's gate, and one reading of my own of each world.
- Ranked the drafts through the rows and the checks, and said what to take and drop from each.

## Open

- Second and third turn on one weight: L57 against LN2018. It is the synthesis's call, or the owner's.
- The screens, outline, scene, vibrancy and busyness lines wait for the pick to record them, and the two bands read
  nothing until the art block is written.
- The yard's other looks are not on disk in this lane. The eye's comparison with them rests on look.md section 5 and
  its table Y. The open ask `T1-yard-looks` is about that gap.
- The figures alone, the card pictures and the story scenes were not opened one by one. The rank rests on the
  composed screens.
