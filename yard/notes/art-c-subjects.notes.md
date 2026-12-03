# Art C: picture briefs for cards and relics

Task: one or two sentences per card and relic naming what the picture shows, for the style C (Dark Deco cel) prompts. Output is data only, in `yard/tools/art/subjects/cards.json` and `relics.json`; another agent wires them into `jobs.ts`.

## Progress

- 2026-12-03: read the task, the style (style.md, the two sample card windows, mock/battle_act1.png), jobs.ts, story.ts, bible parts 1 §6, 2 and 4. Dumped the 111 card ids and 56 relic ids from content (all match jobs.json). No notes file existed, so this run starts fresh.
- 2026-12-03: first pass written for all 111 cards and 56 relics, each tagged by subject (hands, face, prop, place, pair, group, figure, shadow), shot and light.
- 2026-12-03: sameness pass. Sorted the cards by subject and rewrote 20 cards and 1 relic that would paint like another. Among them: two lapel grabs (Spit on Your Hands now a shoulder heave), two hotel doormen (Ace in the Hole now at a speakeasy door slot), two bar pours and a third glass on a bar (Bourbon and Sacramental Wine now two-shots), two lampposts (Night Owl now on a window ledge), two people lying down in an office (Hangover now on an iron bed, Bruise now seen from behind), two speakeasy crowds (Everybody Freeze now a dance hall), three banks (Follow the Trail now a station concourse, Crowd Control a department store), two records-room drawers (Index Cards now a dart stopped by a wad of cards), two raised newspapers (Snoop), two photographs held beside a face (Deduce now the detective in profile by a match), papers on a desk seen from above (Case File low and three-quarter, Cross-Check a dusted tumbler at a window), two hands-from-behind on a street (Gumshoe now block and punch at once, as its text does both), two upturned crates (Back Alley Rules on an ash can), and two bells (Swizzle Stick now a rooster). A word-overlap check across all 6,105 card pairs found none sharing more than 15% of their distinctive words.
- 2026-12-03: written to `yard/tools/art/subjects/cards.json` and `relics.json`, each a flat map of content id to brief, sorted by id.

## What the files hold

- Every card id and relic id in `catalog/C/jobs.json`, no more and no fewer: 111 cards (8 starters, 3 Junk), 56 relics.
- One or two sentences each, naming who does what with which prop, the shot, and the light. Cards are composed for the 3:1 strip (close, waist-up, side-on, low or top-down; no tall compositions). Relics are one object, its material and one telling detail.
- The detective appears by role in 15 of 111 cards (jab, sweet_talk, gumshoe, iron_jaw, dutch_courage, eyes_open, bluff, talk_him_down, inside_man, deduce, lateral_thinking, leap_of_logic, telegraphed, walk_it_off, clear_your_head). His clothes are never described, so the style block's look holds. Other cards show only a hand, a hat brim or a shadow that could be his.
- Drinks, Black Coffee, Dutch Courage, Mean Drunk and the drinking relics draw the name's subject (the bottle, the glass, the habit), never the effect.
- Enemies come from story §10 by look, spread so no type carries more than three cards: the goon (Haymaker, Cheap Shot, Bluff), mugger, pickpocket, yard bull, ragpicker, mack, bouncer, torpedo, bootlegger, precinct dick, bookkeeper, picket captain, sandhog, the Peacoat, the Professor, Big Sal, the Ragman (Closing In) and Benny (Old Partner). Named people are described, not named, since the image model knows no names.
- No writing: papers, placards, ledgers, cards and tags are blank, ruled or marked. Every person is an adult (the pickpocket is "grown", the runner "in his twenties"). No wounds; the one bruise is a colour on a back.

## Least sure

Iron Liver (a riveted iron anatomical model; could read as an organ or a blob; the fallback is an iron-tonic bottle), Gin Mill (the §11 quote's key on a bell fob, not a still), Smoking Gun (an Attack drawn as the evidence, not a blow), Index Cards (the dart joke could read as a stabbing), Stack the Deck (ballot stuffing, so it is not a third card-cheat picture), Second Opinion (an X-ray of a hand), Peephole (the fisheye circle has to fit the middle third), Every Angle (mirror repeats are hard for the model), Hair of the Dog (a prairie oyster may not read), Marked Bill (pinpricks too small at strip size).
