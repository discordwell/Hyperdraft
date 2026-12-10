# T1 r1 p0, unit-5-format: the video formats

Unit `format` of the architect's plan. Lane: words. Paths written, under `docs/yard/beast/research/`:

- `format.md`: the formats, their beats and hooks, ability seeds, the on-screen grammar, the game shows and
  fiction they come from, the send-up's lines. 56 references.
- `belongs/format.json`: 51 rows. format-1 to format-25 cover the real man, his companies and the platform.
  format-26 to format-41 cover other works. format-42 to format-51 are the not-a-target rows.

No picture was fetched. No page of the channel or the platform was fetched (rule 8). No code was written, so
there is no test.

## The gate, part by part

- **Every claim tagged.** `python3 tools/tags.py format.md` lists nothing (exit 0). A copy with planted faults
  (an untagged paragraph, an untagged table, a citation to R99) was listed: the check works on this file.
- **40 references with no stops.** That part belongs to `look`, not this unit.
- **A population for every figure.** Every count gives its population: the MrBeast Wiki on Fandom, category
  Videos, 774 pages read through its API on 2026-12-10. 496 of them are main-channel pages, 489 with a date. The
  method's regexes are in format.md 2.3.
- **Belongs.** `python3 tools/belongs.py lint` lists nothing (3 files, 126 rows). `belongs.py check` on format.md
  sections 1.6, 3, 4.2 and 7, where this page proposes anything, has no hit.

## The brief's "Must", item by item

| Must | Where |
|---|---|
| The hundred days first, as given (LN7): beats, counter, stakes, why it holds, recorded as the owner's example | format.md 1.1 to 1.6 |
| The other formats, each with beats, promise, hook and a generic name | format.md 2.1, with counts by period in 2.2 |
| An ability seed for each format, as capture, never a kill | format.md 3 (15 seeds) |
| The on-screen grammar, generic against owned (stands in for D1's parity table) | format.md 4.1, 4.2 |
| Game shows and elimination fiction, read for reasons, with what each owns | format.md 5.1 to 5.3 |
| The belongs rows (LN12 (1)), and which "Beast" compounds belong to his companies (D5) | belongs/format.json; format.md 6.1 |
| Not a target (LN12 (4)), as phrase rows with `instead: ""`, not retold | format-42 to format-51; format.md 6.2 |
| May: trademark registers | Not reached: the USPTO search API returned 404 and the status API returned 401 |
| May: the press on the channel's production guidance | Done: R34 to R36 |

## Hand-off to the join

### Findings

- **The hundred days is the channel's signature, but rare.** By title, 5 of 189 main-channel videos from 2020
  to 2025 name a hundred days, and 24 of 189 name any span of time [counted: format 1.1, 2.2]. The channel's
  production memo gives the hundred days in the circle as its example of "wow factor" [read: format R34].
- **Its beats.** Captives arrive blindfolded. The rules are read and the host leaves. Every tenth day comes an
  offer priced from the pot. A daily alarm burns the prize if nobody answers it in a minute. One offer pays a
  captive to abandon the other. The video ends on a two-way share-or-take choice [read: format R10, R32, R33].
  These beats give the game a cage with a day counter, a hold that can fail on a timer, and an offer on a fixed
  interval [inferred: format 1.6].
- **The format already puts the host in the cell.** All 8 endurance thumbnails the wiki describes show the host
  in the captive's place. 6 of 8 show a day number on the wall [counted: format 2.4]. The owner's Beast, a
  breaching SCP who cages others, is already this figure [judged].
- **The format is anyone's.** Every beat predates the channel: dance marathons, a 1995 hands-on-the-truck
  contest, Big Brother, Deal or No Deal, Golden Balls, Survivor and The Running Man. Only names, faces, voices and
  marks are owned [inferred: format 5.2].
- **Horror and show have traded places twice.** Squid Game, then the channel's real-life recreation, then
  Netflix's reality version, then Beast Games [read: format R1, R2, R41, R42]. beast sits on that seam [judged].
- **The mix moved from the host's own stunts to other people's endurance.** Counting and repeating stunts went
  from 17 of 300 titles to 0. A dollar figure in the title went from 22% to 41% [counted: format 2.2].
- **"Beast" plus a noun is taken.** The real man's companies use Beast Games, Beast City, Beast Island, Beast
  Land, Beast Industries, Beast Philanthropy, Beast Reacts and Beast Animations [read: format R1, R2, R3, R4, R31].
- **Draw counters as things in the scene, not the platform's frame.** Generic counters: a wall tally, a money
  pile, an alarm. The platform's frame is YouTube's: its logo, plaques and player [inferred: format 4.1].
- **The nearest comic neighbour is Dungeon Crawler Carl.** It is a lethal dungeon run as a galactic game show
  by an AI host, and it is a copy check (format-38) [read: format R47].

### Frames

- **The Hundred-Day Special.** The Beast wants to lock every breaching SCP and every Foundation guard away for a
  hundred days and film it [read: late notes LN7, LN8]. The horror is the site in breach and the things loose in
  it [judged]. The joke: he reads each containment procedure as a challenge rule, and every tenth day he offers a
  horror a coffee machine [judged].
- **Last One Out.** The Beast draws one circle around the whole site and shrinks it a little each day [judged].
  The horror is the facility closing in like the circle [judged]. The joke: everyone fights to stay inside a
  circle that is the cage. In his own thumbnail he poses as the captive [inferred: format 2.4] [judged].

### For later stages

- T2 | Start from format 1.5: containment procedures read as challenge rules, and the Beast's own "thumbnail"
  shows him in the cell. Draw counters as things in the scene (4.2).
- T3 | Build the owner's hundred days first, as given, with a dated comment (LN7). Its parts are a cage that
  counts days, an offer on a fixed interval and a hold that can fail on a timer (1.6). Every seed in section 3
  is a capture.
- T4 | Name format cards by the generic names in 2.1, or by new ones. Run `tools/belongs.py check` on every name.
- T6 | No platform frame, no real face and no real brand on a prize. The thumbnail pose, with the Beast in the
  cell and a late day number on the wall, is the format's and free to use (4.1, 4.2).
- W1 | The wiki may use the generic format names. It names no real channel, platform or brand (format-1 to
  format-25).

### Forks

- **What a "day" is.** A turn, a fight, or a stop on the run's map. T3 settles it against LN7, which must be built
  first as given.
- **Who answers the offer.** The player chooses for the captive, or the captive's intent decides. T3 settles it.
- **What the run is shaped like.** The shape of one video (promise, re-engagement beats, sudden end), or the
  hundred days as the run's clock. T2 settles it.

### Disagreements

- none

### Not reached

- **Music beds.** Tried a page and a search. No API applies. The browser was not tried. No source was found.
- **Creative Bloq on shocked-face thumbnails.** The page came back truncated, and the site has no API. The
  browser was not tried, because R38 covers the same point.
- **GINX on the 2021 circle.** The page returned the site's front page. The Wayback Machine's availability API
  found a copy, and the copy refused automated reads. The browser was not tried, because the wiki page R15
  covers the video.
- **The trademark registers.** The USPTO search API returned 404 and the status API returned 401 (a key is
  needed). The browser was not tried.
- **The full upload list.** Not fetched, by rule 8. The wiki stands in for it and lists nothing after 2025-11-23.

### Asks filed

- none

## Decisions

- **Counted on the fan wiki.** Alternative: the platform's own upload list, through its API. That needs a key,
  and rule 8 bars the channel's pages. Evidence: the wiki has 496 main-channel pages with infobox dates (format.md
  2.3). Overrule: a late note that allows the platform's API, then a recount with the same regexes.
- **Real brands are belongs rows** (Lamborghini, iPhone, Walmart: format-23 to format-25), although the real man
  does not own them. Alternative: leave brands to a general rule. Evidence: LN12 (1) bars real product names, and
  Lamborghini is in 10 of 496 titles. Overrule: delete the rows.
- **Some rows have no match strings, and are checked by eye.** These are Step, The Running Man, the likeness, the
  voice and the interface. Common words such as "tribal council", "sole survivor" and "tesla" were dropped.
  Alternative: keep them and accept false hits. Evidence: the architect's rule that a match must hit only its
  row's thing. Overrule: add strings to the rows.
- **One real person who has died is named as a match string,** in the not-a-target row format-47. Alternative:
  leave the row empty and check by eye. Evidence: the row's job is to catch the name. Overrule: empty its match
  list.
- **R32, R34 to R38 and R39 to R56 were read through the page route,** using a fetch that summarises. Wikipedia's API returned 429
  after about ten pages, and other units shared the machine. Alternative: wait, then re-read through the API.
  Overrule: re-read for exact wording before a later stage quotes these pages.
- **The owner's "half of his videos" stays as an example.** format.md 1.1 gives the count beside it (5 of 189 name
  a hundred days) and asks for no change (LN7 is marked loose).

## What was done and what is open

**Done:** format.md and belongs/format.json, both checked: tags.py lists nothing, belongs.py lint lists nothing,
and belongs.py check finds nothing in the sections that propose names.

**Open:** music beds, the trademark registers and the full upload list were not reached (above). The pages read
through the summarising fetch (R32 and R34 to R56) carry quotes that were not checked against the page's own
wording.
