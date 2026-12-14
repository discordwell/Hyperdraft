# T1 r1 p0, verifier: read again

Stage T1 (research) of `last-train`, round 1, shape `build`, words lane (`yard-trunk-lanes/last-train/words`), lane
head `282e1a91b`. 2026-12-13. Scratch: `yard-trunk-lanes/last-train/scratch/T1/r1/p0/verifier/` (plants, fetches,
the re-measure, my own counter). I changed no file in the lane.

## Verdict

The research holds up. Every sampled claim but one says what its source says, the measures repeat exactly, and no
untagged claim is left. Three proper-name defects remain. The names check on section 4.4 fails at this head. Two names
the research proposes or offers as free belong to modern works that no belongs row lists. Four smaller defects follow.
None stops a player.

## The gate and the tools at this head

| Command | Result |
|---|---|
| `pnpm yard check --stage T1 --game last-train` (lane's `yard/`) | pass, examined 1622 |
| `tags.py --dir docs/yard/last-train/research --json` | exit 0: 10 files, 1,573 blocks, 1,881 citations, none listed |
| `belongs.py lint --dir docs/yard/last-train/research` | exit 0, 8 files, 343 rows |
| `belongs.py check --dir ... research.md --section "4.4"` | **exit 1**: research.md:533 hits cows-11 ("Moophisto") |
| `python3 -B -m unittest discover -s references -p test_measure_refs.py` | 35 tests OK |

## Findings

1. **The names check on 4.4 fails, and research.md says that it passes** (worst 2). The join wrote its plant's word
   into 4.4's own closing paragraph: "with 'Moophisto' planted in the frames' line it lists cows-11". So the command
   that paragraph cites now hits cows-11 and exits 1. research.md lines 61 to 62 ("the check of section 4.4 finds no
   hit") and 531 to 534 ("finds no hit ... exit 0") are false at this head. The architect's join step 3 says each hit
   is removed from 4.4 or answered there.
2. **"The Hell-Bound Train" is offered as free, but a modern work holds the same title and premise** (worst 2). 4.4
   lists it among "public-domain figures and works the readers offer as free to take". The 1910 cowboy song is public
   domain (Gutenberg ebook 21300, checked). But Robert Bloch's "That Hell-Bound Train" (The Magazine of Fantasy &
   Science Fiction, September 1958; Hugo for best short story, 1959) is in copyright. It is a story of a deal with the
   conductor of a black train to Hell, and it was reprinted as "The Hell-Bound Train" (English Wikipedia's article,
   read through its API). It is the nearest modern work to the frame The Devil's Railroad. No belongs row names it,
   underworld did not read it, and no copy check holds it. Titles near it are also unlisted: "Hellbound Train" (Savoy
   Brown, 1972) and the 1930 film "Hell-Bound Train" (English Wikipedia search).
3. **The frame name "The Devil's Railroad" is an existing work's title** (worst 2). It is the title of a 2000 AD serial
   by Peter Milligan and Rufus Dayglo (Progs 2352 to 2366, 2023 to 2024). In it, two lovers flee "through hell" by a
   smuggling route of that name (English Wikipedia's Peter Milligan bibliography; the publisher's own pages). There is
   also a 1981 Western novel, "Longarm and the Devil's Railroad". The research checked the owner's names against
   existing works but not its own proposed names. The 4.4 check reads only belongs match strings, so it cannot catch
   this. No row exists.
4. **A source does not support "fight its way out"** (worst 1). cows.md line 9 says three Steam games "have a bovine
   fight its way out of a slaughterhouse (2021, 2023, 2026)". R2 is Steer Madness, and what R2 records as read is the
   store's short description, which names no slaughterhouse. The store's long description says Bryce "was recently
   rescued from the slaughterhouse". research.md line 209 has the weaker "get out", which holds.
5. **A hand-edited measure passes the script's tests and the gate** (worst 1). On a scratch tree I added 0.2 to one
   picture's near-black share in references.json (longhorns, its second picture). All 35 tests passed, and so did the
   gate (pass, 1622). Only a fresh measure finds this. My re-measure (below) and the integrator's both matched the file,
   so the file at head is sound. But no test holds the file to what the cached pictures give.
6. **A common word passes as a match string** (worst 1). The contract's rule 7 says a match string is "never a common
   word alone". Lint accepted "train" planted on rails-1. In the files, cows-21 (Abattoir: Cow Escape) holds `cowmen`,
   the ordinary plural of cowman, a cattleman, with `instead` empty. A cattle game's plain word would hit that row.
   `animalism` (cows-33) and `multicast` (order-11) are dictionary words too, but each is tied to its work.
7. **An address in sources.json passes tags.py and the gate** (worst 1, the harness's). Both read only Markdown. I
   planted a Commons host name in the first reference's population: tags.py exits 0 and the gate passes. At head,
   sources.json and references.json hold no address (grep). Ask `T1-sources-address` filed to the harness.

Already open, confirmed: a citation to an unknown reader (`[read: nosuch R1]`) passes a reader's own tags.py run when
the folder has no research.md (exit 0). Ask `T1-tags-no-map` covers it.

## Deliberate breaks

Each break was made on a scratch copy (`plants.py`, output `plants-out.txt`; the reference script on a scratch tree with
its own copy of `yard/tools/art/check`).

| Break | Caught by | Result |
|---|---|---|
| An untagged claim in each of the 9 readers and in research.md section 1 | tags.py and the gate | caught, 10 of 10 |
| A claim after a block's last tag | tags.py | caught (untagged tail) |
| A fake tag `[ready ...]`; a tag only inside a code span | tags.py | caught |
| growth's row out of research.md's table | tags.py `files` | caught: growth.md is no longer read (the gate also fails on research.md's growth citations) |
| `[read: order R999]`; `[read: nosuch R1]` in research.md | tags.py and the gate | caught |
| `[read: nosuch R1]` in order.md with no research.md | tags.py | **passes** (ask `T1-tags-no-map`) |
| A host in cows.md's References row | tags.py and the gate | caught (address) |
| An address in references/sources.json | tags.py and the gate | **passes** (finding 7) |
| `cow hell` as a match string | lint | caught |
| One match string in a genre row and a rails row; in two rails rows | lint | caught |
| `train` alone as a match string | lint | **passes** (finding 6) |
| A source of kind `page`; the family "the town" | `measure_refs.py fetch` | refused, exit 2 |
| A Commons title that does not exist | `measure` | lands in `failed`; the gate fails on a planted `failed` row |
| `measure` with neither `--cache` nor `$LAST_TRAIN_REF_CACHE` | the script | refused, exit 2, nothing written |
| measure.py changed | the script's tests | caught (`test_recorded_references_were_measured_by_todays_measure_py`) |
| 10 references' pictures emptied (39 measured) | the gate | caught (`references-short`) |
| A picture measure edited by hand | tests and the gate | **passes** (finding 5) |
| Q-order-99 in section 8, in no reader | the join's grep | caught by the grep (no check reads it) |

## Re-measured from an empty cache

There is one reference from each family: rain-steam-and-speed, coalbrookdale-by-night, dore-inferno, longhorns,
hard-west-2, last-train-home and monster-train. That is 28 pictures, fetched into a new empty cache with `-j 2`. Every
value equals references.json, method `6fb7d8d6992a`. I also recomputed look.md's findings 1 to 7 from references.json
and all match. Examples: 38 of 49 references are led by red or orange, 35 of them by orange. The weird west family is
71% near-black at L* 18. Chroma runs 6.0 to 19.1 from p10 to p90. Doré is 72.4% edges in the figure band. Paintings
average 29.6% and photographs 22.4%. Bosch is 27 points brown out of 37.

## Untagged claims, counted again

I wrote a counter of my own (`count_untagged.py`), separate from readers.py. It finds 1,573 blocks, the same count per
file as tags.py. I found no untagged claim outside the contract's two rules: a table or list under a tagged caption,
and a bold headline over tagged bullets. Those rules cover research.md's 16 bold headlines in section 1 and order.md's
rows 216 to 221. look.md uses a bare `[counted]` 56 times. Its tags paragraph defines that tag as measured by the
script, on the population its table names. Two method lines in look.md cite no id: `[read, words mine]` at line 78 and
`[read: the script]` at line 7.

## Sources re-opened

| Unit | Claim | Source, route | Says it? |
|---|---|---|---|
| order | Focused 5.4%, Infinity 23.4% (R7) | Steam global achievement percentages, API | yes |
| order | Backpack Battles Fatigue from 17 s, "intended to prevent the battles from going on indefinitely" (R39) | the Backpack Battles Wiki, API | yes |
| order | Frostpunk overdrive +4% an hour, -2% off, warns at 95%, explodes at 100% (R50) | the Frostpunk Wiki, API | yes |
| genre | 51 Powers: 14, 11, 14, 12; 30 uncommon, 21 rare (R1 to R4) | the Slay the Spire Wiki's four lists, API, my own parse | yes |
| genre | Prince raised from $6 to $8, "how good playing the same card every turn" (R32) | the Dominion Strategy Wiki, Wayback copy of 2024-08-03 | yes |
| genre | Cooke: "a way for us to balance units against each other" (R17) | VGChartz, page | yes |
| growth | 105 of 300 leave: 0 of 15, 5 of 76, 52 of 140, 48 of 69 (R1, R2) | the same four lists, the named cards | yes |
| growth | Starvation, "a countermeasure against soft-locking" (R20) | the Inscryption Wiki, API | yes |
| rails | The General in the US public domain since 1954 (R41) | English Wikipedia, API | yes |
| rails | The owner's names: no Steam hit; "Cow Hell" near Cowboy Hell | Steam store search, API | yes |
| underworld | "the devil himself was the engineer", an imp shovelling bones, the damned listed by race (R16) | Project Gutenberg ebook 21300 | yes |
| underworld | "like dogies", "know every brand", "the great, final sale"; "the devil's own brand" (R16) | the same | yes |
| cows | Slaughterhouse 2021, Abattoir: Cow Escape 2026 (R1, R3) | Steam appdetails | yes |
| cows | Steer Madness: a bovine fights its way out of a slaughterhouse (R2) | Steam appdetails | **no**: rescued (finding 4) |
| cows | 27 million cattle driven to Kansas railheads (R17) | English Wikipedia, API | yes |
| look | D7 rows for Last Train Home and Monster Train (R36, R43) | their first screenshots, from my cache, viewed | yes |
| look | the design box is 1024 to 1440 wide (R62) | `yard/packages/shell/src/layout/screens.ts` | yes |
| house | the probe's summaries (section 4) | `engine/probe-search-*.json` | yes |
| house | 15 counts, 9 conditions, 37 ops, 17 triggers, 17 static mods, 49 event kinds (finding 10) | `yard/packages/core/src/ops.ts`, `events.ts` | yes: 50 event arms, `defeated` twice |

Balatro's 22.4% and 71.4% (order R19) are both in Steam's percentages. Steam's community page would not load, so I
could not confirm which achievement each number belongs to.

## Proper names (4.4) against the belongs list

The match strings over 343 rows hit only "Moophisto" (finding 1). Read one by one, the frames' names, the look
directions, the public-domain figures and the free cow words each match no row. Two collide with works that no row
lists: The Devil's Railroad (finding 3) and The Hell-Bound Train (finding 2). Each frame in 4.1 holds LN210 as the owner
said it. Sixteen Tons, which The Company Line draws on, has rows (underworld-57, 58).

## Base, in one line

The loop fails one harness test at the base, outside this stage's paths (ask `T1-loop-w1-ln238`, the integrator's).

## Late notes

Read at the start, at each notes append and before finishing: 17 rows, LN209 to LN225, unchanged.

| Row | Status | How |
|---|---|---|
| LN209 | not mine | the build is the session's; a verifier reads only |
| LN210 | taken | each 4.1 frame checked to hold the plot as the owner said it |
| LN211 | taken | pun-density counts and the spent moo pun read; the names the puns echo checked against belongs (findings 1 to 3) |
| LN212 | not mine | balance is T3's; the research's balance-check reading is ask `T1-train-growth-reading` |
| LN213 | taken | "The Hell-Bound Train" and the cowboy songs re-read at the source (R16) |
| LN214 | taken | the Powers and Prince counts that price an install re-opened |
| LN215 | taken | order's order-of-firing sources re-opened (R7, R39) |
| LN216 | not mine | an example the design stages build; research only cites it |
| LN217 | taken | Frostpunk's overload and Prince's price re-opened |
| LN218 | taken | growth's 105-of-300 count re-derived |
| LN219 | taken | rails' owner-names search re-run on Steam |
| LN220 | taken | The Hangman Express and The Company Town re-searched; "The Devil Himself" read |
| LN221 | taken | seven references re-measured from an empty cache; look's findings recomputed |
| LN222 | taken | the D7 screenshots and the design box re-checked |
| LN223 | not mine | design (T3); research cites it only |
| LN224 | not mine | design (T3); research cites it only |
| LN225 | not mine | the owner's verdict, placed at T0 |

## Asks

- Filed: `T1-sources-address` (harness), finding 7.
- Already open and confirmed: `T1-tags-no-map`.

## Decisions

- **One ask filed.** My paths name only this report and my notes, but the Asks rule sends a harness gap to the harness
  as an ask. Alternative: report it only. Evidence: plant B4b. Overrule: decline `T1-sources-address`.
- **Bold headlines and captioned rows counted as tagged.** I followed the contract's two rules, so I did not count
  them as untagged. Alternative: count research.md's 16 headlines as untagged. Evidence: research.md's tags paragraph;
  tags.py's docstring. Overrule: a late note that asks for a tag on every headline.
- **Bloch's story and the 2000 AD serial are findings, not notes.** 4.4 offers one name as free and proposes the other
  as a frame. Under B5.26-send-up the belongs list names such works. Alternative: leave them to T2, since no name is
  final. Overrule: a late note.

## Done and open

**Done:** ran the gate, tags.py, lint, the 4.4 check and the script's tests at head. Made 22 deliberate breaks (18 rows
above). Re-measured 7 references (28 pictures) from an empty cache. Counted untagged claims with my own counter.
Re-opened 19 claims across all 8 units. Checked 4.4's names against the 343 belongs rows and against works.

**Open:** findings 1 to 6 for a fixer in the words lane; finding 7 waits on `T1-sources-address`; the unknown-reader
gap waits on `T1-tags-no-map`; the base loop failure waits on `T1-loop-w1-ln238`.
