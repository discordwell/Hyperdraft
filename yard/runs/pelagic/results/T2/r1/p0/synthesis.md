# T2 r1 p0, the synthesis: Pelagic's story, cast and world

One story is built from the five drafts and the three judges' reports. This report says what was built, what came from
each draft, where the judges disagreed and how to overrule each decision, what was checked, and what is open.

## The story in a few lines

- **Hook** (`hook` in `yard/games/pelagic/game.json`): "A dead whale is sinking to the bottom of the sea with every
  hunter in the sea after it, and you are an octopus fighting your way down through them with a gang of fish, to lay
  your eggs where it lands."
- **Title:** Pelagic, the owner's (LN2001).
- **Hero:** Maren, an octopus who leads a gang of fish: Bosun the grouper and Whisk the goatfish.
- **Villain:** Carmine, leader of a squid pack hundreds strong. He wants the whole whale for his pack. He is met in the
  first scene after the intro, sets the big hunter of each depth on Maren, and is the last boss.
- **Acts:** The Blue (boss: Broadbill, a swordfish), The Sparks (boss: Auntie Glim, an anglerfish), The Bottom (boss:
  Carmine, on the whale).
- **The turn:** half way across the bottom the gang swims into a garden growing on old bones. The hunt for a prize
  becomes a place to leave young.
- **What it costs:** Maren loses an arm in Glim's fight and does not get it back. She lays her eggs and stays with
  them.

## What was written

| File | What it holds |
|---|---|
| `docs/yard/pelagic/story/synthesis.md` | The story, 831 lines, opening with `## On one page`. Fifteen sections: hook, title, villain, cast, world, the run between fights, spine and pool and turn, intro and seams and ending, screen list, names, rows met, drafts, judges, what is handed on, what was checked |
| `yard/games/pelagic/bible/story.ts` | The story as data: 12 cast, 15 facts, 66 scenes (30 on the spine, 36 in the pool), 2 seams, 3 objects, the kit, and `chart` and `choices` for the run page and the Unknowns. Ids are roles |
| `yard/games/pelagic/test/story.test.ts` | 28 tests on the bible |
| `yard/games/pelagic/bible/screens.json` | 39 marks, one for each line of both parity tables: 1 ours, the rest changed with how or absent with why |
| `docs/yard/pelagic/words/VOICE.md` | The voice page, with `## Period and trade` and its 14 words |
| `yard/games/pelagic/game.json` | `hook`, beside `title` |
| `docs/yard/pelagic/research/names/searched.json` | 95 names searched in five sources, each judged |
| `docs/yard/pelagic/research/research.md` | Its names table only, brought in step with the searched names (see "One change outside the story's own files") |

## What was taken from each draft, and what was dropped

Draft-3 is the base. Its ranks with the three judges sum to 5 (second, first, second). Draft-codex sums to 8, draft-4
and draft-2 to 10, draft-1 to 12.

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-3 | The frame, the cast, the three depths, the three colours, the run page, the rows of an act, a way in and out on every piece, nearly every line, the three conditions on a fight's end, the ending, the loss | "Racing" in the hook (L75). Hollis's sentence about two thousand years (no chronology holds it). Home as a stop with no service. Snacks (the engine has no potions). Every way that did nothing. Four of five card picks for a small price (LN2015). "No kit". The cold beating Carmine's pack before the last fight began. The garden as this whale's rib. The Midnight as Act 2's name. Two explaining lines. Glim giving Whisk back whole |
| draft-4 | The freed as who comes to the whale. A reason a way shuts on the page. Rows as the bible's days | Its story: the same frame as draft-1, the kindest of the five and the dearest to draw in code. Its two races (L75). Lessons at the head of each fight. The kit's floor and cap |
| draft-codex | A harm that stays. No floor under the kit. The events' rules: a card changes hands only for a card. The page's rules. The seams' shape, with the next boss set up in the opening. Each default seated the way its check reads it | Its story: the dearest to draw, with meaning in fine drawing a phone will not show. Its ink map. Its nine events, which all pay the same two goods. The opened egg held over three scenes. Its colour names |
| draft-1 | Plain key words. Seam openings that set up the next boss in talk. A stop where each way is a different good at a different price | Its story: the most new parts and night harbours the yard has spent. Its potions. Steps that need their own object in the fight |
| draft-2 | The hunter's flash before it strikes, as the story's reason for a foe whose next act shows. A table of figures taken from memory, as directions | Its story: Act 1 is sunlit surface water (LN2002), its want is a home (spent), its hunters explain themselves. A follower torn off for good in a fight: left to T3 |

## Where the judges disagreed, and what was decided

1. **Which story.** The rows judge put draft-4 first, the build judge draft-3, the bold judge draft-codex. Decided:
   draft-3, on the sum of ranks, with the bold judge's grafts. To overrule: name draft-4 or draft-codex as the base.
   The page, the deeds, the Unknowns' rules and the kit's shape carry over. The cast and lines are written again.
2. **A kit, or none.** The build judge took draft-3's "no kit" as cheapest. The bold judge said nothing done in Act 1
   would then be seen in Act 3. Decided: a kit, "who comes to the whale", with no floor. To overrule: set
   `collectible` to null in the bible and drop that default with a reason.
3. **Optional steps.** The rows judge wanted steps in each fight's own words. The build judge wanted three conditions
   tested once each. Decided: three conditions, each named as a deed. To overrule: give a fight its own step, as an
   ask to T3.
4. **A harm that stays.** The bold judge asked for a loss nobody hands back. The rows judge asked that dark things be
   touched lightly. Decided: Maren's arm, in one picture and three lines. To overrule: Glim gives Whisk back whole;
   drop the fact `cost.arm` and the last two lines of her fight.
5. **Carmine at the whale.** Decided: he is winning when Maren arrives, and the fight breaks his ring. To overrule:
   restore draft-3's line, where the cold has beaten his pack already.
6. **The garden.** Decided: an older whale's bones, and no line calls it a whale. To overrule: the rib dragged off this
   whale, as draft-3 wrote it.
7. **The want.** Research lists "one place to reach at the end" as spent. Decided: kept, knowingly. Maren wants food
   round her young, the place is nobody's to keep, and she does not outlive it. To overrule: a new want needs a new
   ending, which is a new round of this stage.
8. **Three colours.** Glow, Drift and Heat are proposed. The count is T3's.
9. **Act 2's name.** The Sparks. To overrule: change the act card's words in the bible's seam. No key holds the name.
10. **Hard keeps some of the hurt.** The heal between acts is full on Regular and nine parts in ten on Hard. The share
    is the tuning's.

## Choices made where the owner would have been asked

- The hook says nothing of a race (L75).
- Home is not a stop. The old den is a scene on the first row.
- There are twelve Unknowns (5, 4, 3). Each has two or three ways, none does nothing, and a card changes hands only for
  a card or at a price (LN2015).
- Treasure is a choice of three, one of which costs health. It is not a bible scene.
- Four scene titles that were existing works' titles were renamed: Hundreds of Them, Somebody Lived Here, Lights All
  the Way Down, Like the Reef.

## One change outside the story's own files

`docs/yard/pelagic/research/research.md` holds the table of searched names, and T1's `research.tags` check holds it to
what `names.py table` prints. Searching the story's names made that table stale. The table was replaced with the
printed one (95 rows), and the sentence before it now says the story's names are in it. Nothing else in the research
was touched. `names.py lint --research` exits 0 and the research's own test passes (15 tests).

## Checked

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game pelagic` | 17 of 17 pass, the five gates among them. `research.names-searched` examined 100 names; `parity.screen-list` examined 39 |
| `yard/games/pelagic/test/story.test.ts` | 28 of 28 pass |
| The fifteen story rules, run on the bible | Each finds nothing |
| The kit over 1000 sampled routes | 1 to 6 pieces at the last fight, 31 different mixes; most often 4 (413 routes) |
| Hints of the turn, by act | 1, 2, 3 |
| `names.py lint --research` on the research folder | Exit 0 |
| `docs/yard/pelagic/research/test_research.py` | 15 of 15 pass |
| `belongs.py check` on the bible, the voice page, the screen marks and the manifest | No hit |

The first run of the stage check failed its names gate twice: once before the names were judged, and once on one
missed scene title. Both are mended and the check passes at this state of the lane.

## Open

- MusicBrainz did not answer (HTTP 503) for 17 of the 95 names, after a second try. Each row says so. Those names
  stand on the other four sources.
- The Unknown stop, with two or three priced ways, is not in the engine. It is handed to T3 by name, which asks for it.
- The bible's `pictures` is empty until the graphics lane has figures.
- No reader read the lines cold. The referee is the first.
- The synthesis names other games of the yard where it says what a name steers clear of. The bible, the voice page and
  the screen marks name none.

## Left

- The colours' count and play, the foe's fork, the starter, the deeds as rules, and what each of the kit does in the
  last fight: T3.
- Every card, keepsake and foe, and the wiki's terms: T4 and A3.
- The look of each depth and of the slope: T6.

## Done

The story is one document, one bible, one voice page and one set of screen marks, with every name searched and judged.
The stage's check passes. Five things are open, listed above.
