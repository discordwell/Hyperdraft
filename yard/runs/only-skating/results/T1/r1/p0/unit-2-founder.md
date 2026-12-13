# T1 r1 p0, unit-2-founder: the founder's screens

Unit `founder` of the architect's contract (D1), stage T1 (research) of `only-skating`, round 1, 2026-12-13. Lane:
words, at `4f39e6467`. Nothing is committed (the stage's end does that).

## What was done

- Read Tony Hawk's Pro Skater 1 + 2 (2020), the current release of the skating kind's founder. The 2025 remake (3 + 4)
  is cited only for the timer's later change.
- Wrote three files, all in `docs/yard/only-skating/research/`:
  - `parity.json`: 24 screens in shape J. Each row has its affordances, its words at rest, a tagged `serves`, a source
    named by site and page title, and the revision or date read. No address.
  - `founder.md`: method and population, the screens in three groups, the makers' reasons by screen (L80), what each
    title of the series added and why, the series' own interface, one copy check, eight questions, Not reached and 39
    references.
  - `belongs/founder.json`: 26 rows covering the series' titles, makers, parks, secret characters, goal forms,
    display forms, sounds and bail lines.
- Routes (L55):
  - Tony Hawk's Games Wiki and English Wikipedia through api.php. Wikipedia rate-limited the requests, so they were
    retried after waits.
  - The store's appdetails, and the publisher's support pages by page.
  - GameSpot's review through the Wayback Machine, because the page refused.
  - Red Bull's interview in a browser, through the machine's browser slot, because the page refused and the Wayback
    copy held no text. The browser was closed afterwards.
- Every fetched page, cache and screenshot is in my scratch, not in the repository.

## Checks run (exit codes)

- `node --input-type=module -e "import { parityTables } ..."` from the lane's `yard/`: both tables print, with
  `[15, 24]` rows (0).
- `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research .../founder.md`: nothing listed (0).
  - The same check against a stub reader map in my scratch: 89 blocks and 276 citations, nothing listed (0).
  - A planted untagged line and a planted `[read R999]` are both listed (1), so the check catches them.
- `belongs.py lint` on `founder.json` alone, with `own.txt`, in scratch: 26 rows (0). On the real folder: 5 files and
  234 rows (0).
- No address in any of the three files (a grep for schemes, `www.` and common domain endings found none).
- `pnpm yard check --stage T1 --game only-skating`: `research.tags` fails, examined 0, because there is no
  research.md. research.md is the join's file.

## Hand-off to the join

### Findings
- The founder's run is a two-minute session played again and again. Its goals stay done between sessions, and a
  retry starts the next session. Its makers have tried the timer removed, brought back and stretched, and gave reasons
  each time [read: founder R3, R12, R14, R15, R36, R38] (founder.md section 1; section 4).
- The score is a chain, and a bail loses all of it. Each trick adds a step of multiplier, a repeat scores less, and
  manuals and reverts were added to make chains longer [read: founder R6, R11, R12, R13, R36] (section 1).
- The display shows the chain and the risk to it: the score and special meter, the trick string, the balance, landing
  and stance indicators, and the timer. Every element can be hidden. No source read gives the layout [read: founder
  R2, R9] (section 6).
- Growth comes in three kinds, priced apart. Stat points are found in parks, per skater. Trick slots come from a
  skater's challenges. Cash and XP buy looks only [read: founder R3, R4, R5, R15] (section 1).
- Goals send the player into the park. The tapes came from Super Mario 64's stars [read: founder R12, R18].
- One of the series' bail lines is "Stay off my lawn!". The collector's "off his ground" (LN261, LN270) is said in the
  game's own words [read: founder R29] (section 1; founder-24; Q-founder-7).

### Copy checks
- Tony Hawk's Pro Skater 1 + 2 (the series): the game takes the kind's verbs and none of the series' names, set of
  parks, named goal kinds, display, sounds or bail lines (founder-21, founder-14, founder-15).

### Frames
- none (not this unit's)

### Questions
- Q-founder-1 (B5.25-kind, D1; T2): which of the 24 screens a deckbuilder keeps, changes or drops.
- Q-founder-2 (LN76; T3, T4): what the trick-slot editor and the stat points become.
- Q-founder-3 (B5.25-kind, LN263; T3): what the trick string and its multiplier become in a card turn.
- Q-founder-4 (LN263, LN264; T2, T3): what the two-minute session becomes, and whether the one-more-go retry stays.
- Q-founder-5 (B5.25-kind; T2, T4): which goal kinds become a fight's or an act's goals.
- Q-founder-6 (LN263; T3): what the special meter is in a card turn, beside the big trick that skips Chaos's cost.
- Q-founder-7 (LN261, LN274; T2): how the collector's "off his ground" stays the game's own and not the series' bail
  line.
- Q-founder-8 (B5.25-kind; T6, A3): which parts of the display the game shows so that the kind reads at a glance.

### Kept words
- none. The only single-word match strings are `thps`, `activision` and `neversoft`, and none is in
  `/usr/share/dict/words`.

### Saved lists
- none

### For later stages
- T2: mark the 24 rows of `parity.json` beside the reference's 15. The end-of-session row is inferred, with its words
  unstated.
- T3: the chain's rules (each trick adds a step, repeats decay, a bail loses all) and the timer's history are in
  founder.md sections 1, 4 and 5.
- T4: the founder grows a skater by points found and slots earned, never by buying power (section 3.1).
- T6: the founder's display layout and type were not read. Draw the game's own.
- A3: none.
- The `look` unit's rows for the founder's screenshots should use this unit's owner strings:
  - `a video game (Tony Hawk's Pro Skater 1 + 2)` for the release;
  - `a video game (Tony Hawk's Pro Skater)` for the series' first-game forms.
- The real pros are persons and belong to `skate`. The Ripper and Birdhouse are skateboard companies' and belong to
  `style`. This unit wrote no row for either.

### Not reached
- The end-of-session screen's words and layout: tried the publisher's pages, the fan wiki (its pages and api.php),
  Wikipedia, GameSpot's review, four guide sites, and a search for speed-run guides. None describes it.
- The display's layout and type: no text source describes them, the store's six screenshots show no display, and no
  video was watched.
- IGN's review: the page refused (403). Its API and the browser were not tried, because GameSpot's review covered the
  same ground.

### Asks filed
- none

## Decisions

- **The release read is 1 + 2 (2020), not 3 + 4 (2025).**
  - Alternative: read 3 + 4.
  - Evidence: the architect gives this order, and 1 + 2 could be read. 3 + 4 adds only the timer's stretch, which is
    cited [read: founder R38].
  - Overrule: a round that reads 3 + 4 and swaps the table.
- **Owner strings follow where a form began.**
  - The first game's forms (the letters, the tape, the gap text, the meter, the session, the bail lines, the songs)
    are under `a video game (Tony Hawk's Pro Skater)`.
  - The forms read from the remake are under `a video game (Tony Hawk's Pro Skater 1 + 2)`.
  - Private Carrera is under `a video game (Tony Hawk's Pro Skater 2)`.
  - The store's trademark signs are dropped from the title.
  - Alternative: everything under the store page's heading.
  - Overrule: change the strings in `founder.json` and lint again.
- **Common phrases are rows checked by eye, with `match: []`.** These are the bail lines (among them "Stay off my
  lawn!") and the parks as a set.
  - Alternative: match strings such as `stay off my lawn`, `skate tour`, `skate shop` or `high score`.
  - Evidence: each is a common phrase of English or of skating, and the first sits beside the owner's own word
    "lawn". A string would flag ordinary lines of the game.
  - Overrule: add the strings to the rows.
- **The end-of-session row is kept, tagged inferred, with its words marked unstated.**
  - Alternative: drop the row.
  - Evidence: the session's end exists and pays XP and cash [read: founder R4, R30]. Only its words are unread.
  - Overrule: delete the row before T2.

## Done and open

**Done:** the three files above, checked as listed. The late notes were read at the start, at each append to my notes
file, and before finishing: 18 rows, LN257 to LN274, unchanged. No ask is open to the words lane.

**Open:**
- The end-of-session screen's words and the display's layout are unread (Not reached).
- research.md and test_research.py are the join's. The gate fails until they exist.
- tags.py does not read the tagged `serves` lines in `parity.json`. The join's test holds them (the architect's
  step 3).
