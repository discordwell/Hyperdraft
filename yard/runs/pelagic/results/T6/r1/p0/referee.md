# Pelagic T6 (style), round 1: the referee

Seat: referee, 2026-12-19. Lane: graphics. I changed no code. This report and my notes are all I wrote.

## Verdict

The pick stands. `lime-mat` holds every owner row, and none is contradicted. The stage's gate passes. The look is the
deep sea, it is vivid and calm, and it looks like no other game of the yard.

Five things are for the fixer. One matters: the Bottom's place gives away the story's turn. Six readings are for the
owner before they are built on.

## What I read and ran

- The brief, the late notes (47 rows), the seven reports of this round, the packet
  `docs/yard/pelagic/style/packet-lime-mat.md`, the story `docs/yard/pelagic/story/synthesis.md`, the research
  `docs/yard/pelagic/research/look.md` (sections 1, 5, 8, 10) and its belongs lists, the voice page.
- Every kept picture, opened: the nine screens (eight at 2560 wide and Broadbill's fight at 1024; the Blue's fight,
  the run and the home at both sizes), the six scenes, all 44 figure poses, the six cards, three plates, two relics,
  the parts panel.
- The Codex briefs of the pick (two) and of draft-1 (three), read for words that pull another game's look.
- In the lane: `pnpm yard check --stage T6 --game pelagic` (three checks pass); `pnpm yard art check` on
  `art-runs/yard-pelagic/final/lime-mat` and on its `screens` (both pass, and every number is the packet's);
  `tsc -p games/pelagic/skin --noEmit` (passes); the 30 hashes the references record against the files on disk (all
  match); the pick's distance script again on the kept screens (0.55 from Last Train over all, 0.41 on Glim's fight).
- The yard's five other looks, one fight of each, on one sheet beside Glim's fight, by eye.
- draft-2's six screens at 2560 wide, to judge the pick.

## The checks the brief names

| Check | Verdict |
|---|---|
| No prompt holds a word that pulls one game's look | Holds. The packet's blocks name no game, artist or work. The Codex briefs name other games only in their lists of what is not taken. draft-1's first brief points Codex at `yard/games/mothlight/client/skin/` "for technique only"; the kept look shares neither its colours nor its finish. |
| No picture or model takes what belongs to one game | Holds. No diver, craft, manta or god. The card frame, the marks and the rested mark are Pelagic's own. One small note on Drift's mark is below (finding 12). |
| Every place's colour comes from the story | Partly. The Sparks is the story's violet. The Blue is green, not the story's blue-green (reading 2). The Bottom's water is a strong lilac where the story says a grey plain (reading 3). The chimneys' yellow is shimmer, never fire. |
| The measures beside the references are the art check's own | Holds. I ran the check; the packet's table is its output. The distance to the yard's looks is `screen.py` unchanged, set beside the research's table. |
| The composed screens show every part the drafts' list names | Holds: a fight in each act's place, three boss fights, intents as a mark and a number, a hand with a rarity mark on each frame, plates under the figures, the run, the home, at the grid's largest and smallest sizes. No status chip is drawn; the game has no status yet. |
| `game.json` names the art run and the kept style | Holds: `art-runs/yard-pelagic`, `lime-mat`, the references, `content`. |

## The owner's rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-style`: the style exists before the mechanic | Answered | The look is picked before T3. Costs, intents, the hand's size and the Gang page's counts are stand-ins, and the packet says so. |
| `L57`: picked from candidates side by side on composed screens, vibrant and not busy | Answered, with one part for the owner | Three candidates were built on composed screens and judged by three judges. Strong colour is 43 to 73% of every kept screen; the figure band is under the accepted line on all 18. The owner is shown only the kept look at the stop (reading 1). |
| `L58`: matches real examples of the named style; no hue is both the light and the clothes | Read another way, defensibly | The owner named no style. The stage named the research's direction A (the whale fall's lime mat), and the kept screens lead lime as its references do (reading 6). Lime is the light and no figure wears it. |
| `L61`: end turn and energy in the game's own character, plain meaning, flat panels | Answered | End turn is a whorled shell with its two words. Mana is beads in a shell's cup with its number. Panels are flat. |
| `P13`: briefs name the existing tools, no new pipeline | Answered | The packet's section 10. The briefs name `yard/tools/art/check/` and bar any image tool. |
| `P17`: a report ends with done and open, offers no automation | Answered | The pick's report ends so. |
| `B5.27-run-page`: a thing of the world, with the way taken, open and shut | Answered | The slope side-on: Maren on her ledge, a trail of lights behind, lit ways ahead with their names, dark ways behind, the boss's outline at the foot, a key in the plain words. The story's whale below the page cannot be seen (finding 4). |
| `B5.25-kind`: unmistakably the kind the theme names | Read another way, defensibly | Sources in play, followers with attack and health, an attacker's mark, a block drawn as a line. But the table is figures in a scene, and foes carry intent chips (reading 5). |
| `B5.26-send-up`: nothing of a real person or company | Answered | None is drawn or named. |
| `LN2002`: fighting through the deep sea | Answered, with one reading | Real animals, three depths, no craft. The Bottom is the lightest and sweetest place of the three (reading 3). |
| `LN2018`: a look of its own, compared before it is taken | Answered | By measure, 0.41 or more from every yard look on every screen (the bar is in LN2037). By eye, on one sheet, it is not like any of the five. No check holds this row yet (ask `LN2018-holder`). |

Late notes placed here:

| Row | Verdict | Where, or what is missing |
|---|---|---|
| LN2033 | Answered | No picture generated. Pictures are held out of git. Codex built the look (gpt-6.3-astra, effort xhigh). The packet's section 11 says what stands where. |
| LN2034 | Answered | Measured beside the research's references and the yard's looks. Lime leads; orange and near-black are under 1%. |
| LN2037 | Answered, with one reading | Each of its five points is met. Its "form in three dimensions" is met by the figures; the places are flat (reading 4). The frame time is said and is slow (finding 6). |
| LN2040 | Answered | The kept code is in `yard/games/pelagic/skin/`; draft-1's folder is gone. |
| LN2044 | Partly | A leaving move is built for seven foes and asked of every enemy by the pose plan. Six story pictures are built. The packet's "rows to add, not code to write" is not so (findings 3 and 9). |
| LN2047 | Answered | Direction A. No screen is led by blue. No craft, no diver. Three grounds. All seven named animals are built. |

## Findings for the fixer (gate)

1. **The Bottom's place gives away the turn.** `bg.bottom.plain` draws three clusters of standing ribs with the lime
   mat and red worms, in every fight on the Bottom. The story keeps the old bones for the midpoint (*Like the Reef*,
   7.4). Before it, the hint is "a long, low white ridge with red tufts" that "looks like a ridge of rock". A player
   who fights isopods in row 1 has already seen the reef. Wanted: a plate for the fights before the midpoint with the
   far ridge only, the ribs from the midpoint on and behind Carmine, and a line in the packet saying which is which.
2. **The packet calls Carmine "her"**, twice (section 3 and the character colours). The story's Carmine is "he". The
   packet's words are what a code model is given.
3. **Three sentences of the packet are not so.** "Every colour is set in `palette.ts` and nowhere else": 330 colour
   literals sit in the other modules, 191 of them in `places.ts`. The table's water for the Bottom is the card's; the
   fights paint a lilac set in `places.ts`. "The rest are rows to add, not code to write": most of the story's
   remaining pictures need an animal that is not built (finding 9).
4. **The whale on the run page cannot be seen.** It is drawn at the foot in violet on violet haze. The story asks
   for "its dark shape below the foot of the page", so a glance says how far is left, and the packet says it "hangs
   below". draft-2's run page shows how it reads when it is seen.
5. **Bosun has a brow.** A dark stroke over his eye makes a frown. The packet's own figure rule and the Codex brief
   both say no lids or brows, and the pick dropped brows from draft-codex.

## Findings for later stages (tuning)

6. **T7.** The frame time through the shell's stage is 24 to 47 ms at the small size and 48 to 66 ms at the large
   one, in software, with five figures. The slice's screens are rendered the same way. No line holds it.
7. **T7.** The flat stage for a browser without WebGL2 is not built (LN2038). The packet gives a recipe only.
8. **G1.** Maren, Agnes and Auntie Glim share one hue family (rose, wine, mauve). In Glim's fight the hero, an ally
   and the boss are one colour. The art check lists Agnes and Maren as each other's nearest face (0.920), and the
   cast's rose is over the advisory margin.
9. **G1.** About two dozen of the story's animals and things have no model: the stingers, the long teeth, the
   scavengers, the giant squid, the sea pigs, the sea spider, the boat, the net and more. Each is a model function,
   so a Codex job. A leaving move exists for four of the eight families at most.
10. **T7.** The cards show a cost as marks in the colours of mana. The shell's card face carries one number
    (`CardFace.cost` in `yard/packages/shell/src/game.ts`). The slice may need an ask to the harness.
11. **T4.** The stand-in card "Falling snow" carries "snow", a word on the voice page's list.
12. **T7.** Drift's mark is four diamonds on a pale grey-lilac disc. Magic's colourless mana is one diamond on a
    grey disc. It is not that mark, but a Magic player may read it so.

## Readings for the owner

Each was read one way on purpose. Each is defensible. Each can be overruled before more is built on it.

1. **Which look is kept.** The bold judge ranked draft-2 first as the look most its own; the two others ranked it
   last as grey and busy. The pick took the lime mat on the owner's own words on vibrancy. I opened both: draft-2 is
   grey first and the pick is right on those words. The owner is shown the kept look alone at the stop. To overrule:
   look at `art-runs/yard-pelagic/style/draft-2/screens/` beside the kept screens, and set `art.style`.
2. **The Blue holds no blue.** Its water is green, its sparks lime, and Glow's mark lime: cyan and azure are 0% of
   every screen. The story said blue-green deepening to ink blue, and Glow as living blue-green. LN2047, a
   maintainer's note, barred a look led by blue because the yard's other games are. Barring a lead is not barring the
   colour. To overrule: allow blue-green in the Blue's water and in Glow while lime still leads.
3. **The deepest place is the lightest.** Mean lightness reads 61 in the Blue, 43 in the Sparks and 68 on the
   Bottom, which is lilac water over a lime band with yellow towers. The story said a grey plain. The judges asked
   for more colour at depth, and this is how it was given. By eye it is closer to a meadow at dusk than to the sea's
   floor. To overrule: ask for a greyer, darker Bottom whose colour is the chimneys and the mat alone.
4. **What is three-dimensional.** The figures are solid models. The places are paintings made in code on flat
   planes, seen side-on with no depth of view. LN2033 says the look is to be 3D. To overrule: ask for the ground and
   far shapes as forms too.
5. **The table a Magic player knows.** Followers and foes are figures standing in a scene with plates, not cards
   laid on a table. Foes carry an intent chip, the roguelike's device, until T3 settles the foe (LN2029). To
   overrule: tell T3 and T7 how much of a card table the fight should show.
6. **The named style.** The owner named none, so the stage named the research's direction A and recorded it in
   `docs/yard/pelagic/style/references.json`. The accepted lines for screens are the first game's, carried. To
   overrule: name a style, or accept a Pelagic screen.

## Late notes

Read at the start, at each append to my notes and before finishing: 47 rows, LN2047 the last.

| Row | | How or why |
|---|---|---|
| LN2001 | taken | The title is on the home in drawn letters; checked |
| LN2002 | taken | Held in the rows' table; reading 3 |
| LN2003 | taken | Checked nothing of Magic's is drawn; reading 5, finding 12 |
| LN2004, LN2005, LN2006, LN2008 | not mine | The run's rules, T3; the Gang page's button is a stand-in |
| LN2007 | not mine | Research, T1 |
| LN2009 | not mine | T7; a card's rules open on a press, seen |
| LN2010, LN2011, LN2012 | not mine | The wiki: T7, T3, W1 |
| LN2013, LN2014 | not mine | The pool, T3 |
| LN2015 | not mine | Events, T2 |
| LN2016 | taken | Keepsakes are drawn as the things held on every screen; checked |
| LN2017 | not mine | An effect's rule, T4 |
| LN2018 | taken | The look set beside the yard's five by eye, and the distance measured again |
| LN2019, LN2020, LN2021 | not mine | The King Below's faults (LN2022) |
| LN2022 | taken | Those three listed as not mine |
| LN2023, LN2024 | not mine | Research, T1 |
| LN2025, LN2026 | not mine | Research, T1; read here as the ground for the measures and the belongs check |
| LN2027 | taken | The frame, marks and colours of mana checked as Pelagic's own |
| LN2028, LN2029, LN2030, LN2031 | not mine | The rules, T3 |
| LN2032 | not mine | Player text, T4 |
| LN2033 | taken | Checked: no picture in git, the model named, the table of what stands where; reading 4 |
| LN2034 | taken | The hue spread and the distance checked against the references and the yard's looks |
| LN2035 | not mine | The slice, T7 |
| LN2036 | not mine | This seat ran no Codex; the pick's script names the model it says |
| LN2037 | taken | Held point by point; reading 4, finding 6 |
| LN2038 | not mine | The slice, T7; finding 7 is filed for it |
| LN2039, LN2046 | not mine | The wiki's terms, T4 |
| LN2040 | taken | Checked: the kept code is in the skin, draft-1's folder is gone |
| LN2041, LN2042, LN2043 | not mine | The story's notes for T3 |
| LN2044 | taken | Held; findings 3 and 9 |
| LN2045 | not mine | Words on screens, T7; finding 11 is one more word of that kind |
| LN2047 | taken | Held; reading 2 |

## Decisions

1. **The pick is upheld.** The alternative was to send the stage back for draft-2. Evidence: draft-2's screens are
   grey first, and the owner's row asks for vibrancy. To overrule: reading 1.
2. **The Bottom's ribs are a finding for this round, not for the slice.** The alternative was a note to T7.
   Evidence: the plate is this stage's, and the slice builds on it as it stands. To overrule: say the reef may show
   from the first fight.
3. **The Blue without blue is a reading, not a contradiction.** The alternative was to send it back as against the
   story's colour. Evidence: LN2047 outranks the story's table, and the look is led by green there on purpose. To
   overrule: reading 2.
4. **The frame time is tuning, not a gate finding.** The alternative was to hold the look until it is faster.
   Evidence: no line exists, and it was measured in software on a loaded machine. To overrule: set a line in
   `yard/harness/targets.ts`.

## Done

- The kept look held against eleven owner rows and six late notes, row by row.
- The six checks of the brief made, with the gate and the art check run again in the lane.
- Five findings for the fixer, seven for later stages, six readings for the owner.

## Open

1. No check holds LN2018; it rests on a seat's script and the eye (asks `LN2018-holder`, `T1-yard-looks`).
2. The shell reads the word "Heat" on a fight as a clock; the kept fights keep the word off (ask `T6-heat-word`).

## Left

- The whole set was not rendered again; the pick did that, and the recorded hashes match the files.
- `pnpm gfx` was not run: no code was changed.
- Broadbill's fight, the Gang page, the six scenes and the figures were opened at one size only; draft-codex's
  screens were not opened.
