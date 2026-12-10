# T1 r2 p0, verifier: the research read again

Stage T1 (research) of `beast`, round 2 (gap-briefs), shape `build`. Lane: words (`pnpm yard stage where T1 --game
beast`), branch `yard/beast/T1`, head `bd7f4c159`, clean before and after. The research folder is
`docs/yard/beast/research/`, unchanged since `94d97487c`, the commit round 1's gate read. I changed nothing in the
lane. Every break, rebuild and re-measure ran on a scratch copy of the folder (a `git archive` of the lane's head)
with its own empty caches.

I chose a new sample: no claim, reference or entry below was in round 1's verifier sample.

## The gate, part by part

The words in `yard/harness/graph.ts`, stage `T1`: every claim tagged read, counted, inferred or judged; 40 references
with no stops.

- **Every claim tagged.** Met at the block level. One block holds untagged sentences (finding 3).
  - `tools/tags.py` with beast's map over research.md and the eight readers: exit 0.
  - My own parser, written without the tool's block rules: 1,378 blocks in scope (208 in research.md, 1,170 in the
    readers), the same as the integrator's count. 0 blocks with no tag and no tagging caption.
  - Sentences after a block's last tag: I searched every tagged block for any sentence break after the last tag's
    closing bracket. Two blocks have one:
    - `licence.md:363-366` holds a claim and a pointer after `[judged]:` (finding 3).
    - `format.md:9-11` is the page's tag legend. It is method, not a claim.
  - `tags.py` lists neither block. Its tail rule stops when the text right after the last tag starts lower-case
    (finding 2).
- **40 references with no stops.** Met.
  - `references/references.json`: 41 references, 243 pictures, `failed` empty, method `6fb7d8d6992a`.
  - I measured six of them again from a new empty cache: lobotomy-corporation, fall-guys, tv-studios, poppy-playtime,
    jail-cells and luck-be-a-landlord. That is one from each family, a set game and a set photograph, and two with
    five pictures. Result: 34 pictures fetched, 0 failed, method `6fb7d8d6992a`. All six references equal the
    recorded file key by key.
  - From `references.json`, with my own code, the figures research.md uses come out the same:
    - red plus orange 12.5%, near-black 40.3%;
    - facility 66.3% near-black and chroma 9.83;
    - set 19.7% and 25.19;
    - the cage photographs' per-reference figure-band edges 12.5% to 61.25%;
    - the first game 34.2% red plus orange (`four-dollars.json`), delve 16% and 31% (its look.md).
- **No reference named by an address.** The tool's own address pattern over every `.md` and `.json` file in the
  folder finds 0. Only the fetch scripts' code holds endpoints.

## Sources re-opened

Each claim was read again at its source on 2026-12-10, through the site's API where it has one.

| Unit | Claim | Source | Result |
|---|---|---|---|
| genre | The writing guide's words: "secret government document", "framing device", "unlimited resources", "clinical tone", "scientific paper or government report", the fear-response example, metric units, "cold, not cruel", "actually speak", the six-pawed bear, "too incompetent" | the SCP Wiki, How To Write An SCP (R2) | each found word for word |
| genre | The death message "So, whose brilliant idea was it to put A GODDAMN MAN-SIZED VENTILATION DUCT in there?!" | the Containment Breach Fandom wiki, Death Messages (R36), API | holds |
| genre | The recall steps begin "an individual between the age of 10-25 (already done, thanks to a pre-restrained lure subject)", then the "femur breaker" | the SCP - Containment Breach Wiki (Fandom), SCP-106 (R43), API | holds, word for word |
| genre | Each side has respawn tickets, won by escorting captives out or damaging SCPs | the SCP: Secret Laboratory Fandom wiki, Respawn Tickets (R47), API | holds: both sides gain tickets by escorts. Only the task force gains them by damaging SCPs. |
| format | The 9 main-channel endurance titles from 2020 to 2025; the wiki describes 8 thumbnails; the host in the captive's place in 8 of 8; a day number in 6 of 8 | the MrBeast Wiki (Fandom), category Videos (774 pages) and the 10 titles opening "Survive" or "$10,000 Every Day You Survive", API | holds. The tenth title is on the gaming channel (2026). The bunker page describes no thumbnail. |
| format | His companies use Beast Games, Beast City, Beast Island, Beast Land, Beast Industries, Beast Philanthropy, Beast Reacts and Beast Animations | English Wikipedia at the four cited revisions (R1 to R4); the fan wiki's three channel pages (R31), API, as wikitext and rendered | seven hold; **Beast Animations is in none of them** (finding 4) |
| comedy | 13 of Balatro's 18 win and loss lines use a word of cards or gambling | the Balatro Wiki (Fandom), Jimbo (R49), API | holds: 8 win and 10 loss lines; 6 and 7 with such a word |
| comedy | Enjoyment of fear runs on an inverted U | PubMed, PMID 33137263 (R10), E-utilities | holds ("inverted-U-shaped relationship with fear") |
| comedy | Spencer: "only when consciousness is unawares transferred from great things to small"; "a corpse at a feast", "pain, anger, sadness, loathing, rather than mirth" (p. 206, quoting Bain) | the Internet Archive, item cu31924029047524, full text (R2) | holds, page 206 |
| capture | Magic: 125, 119, 45 cards; the older wording 31, and 31 outside the first query, so 150; detain 12 | Scryfall's search API (R30), each query as written | every count repeats exactly |
| capture | Lobotomy Corporation: good work's boxes pay the quota and buy gear, bad work's boxes hurt the agent | English Wikipedia (R21), API | holds |
| capture | Inscryption: a loser becomes a death card by the camera; the hero later captures its owner in a card | English Wikipedia (R29), API | holds |
| licence | The Foundation trademarks none of its characters or assets; the Russian mark (2019, the November 2021 ruling, the April 2022 appeal, cancelled that October); no new SCP-173 picture, at the author's request | English Wikipedia, SCP Foundation (R4), API | holds |
| licence | No licence, copying or notice file; nothing credits the SCP Wiki outside research notes; the house game names 11 entry numbers | the lane's tree (R19, R20), `git ls-tree`, `git grep` | holds. The new hits for "licen" are the research's own `licence.md` and `belongs/licence.json`. |
| licence | Six entries: SCP-169, SCP-2052, SCP-3001 and SCP-5000 usable; SCP-055 unsettled; SCP-2521 not used | `entries.py build` from a new empty cache (pages, histories, 67 revision sources, Crom) | each equals `entries.json` in every field but the read date |
| look | The owner's "all of your designs are primarily orange/black"; the house SCP game's institutional green and its ban on a comic mascot tone; T6's rule against orange-led or near-black-led treatments | `docs/yard/BRIEF.md`, the art direction, `T6.draft.md` (R46, R45, R51) at the lane's head | holds |
| engine | A fight ends only by its room (`checkCleared`); "a module still cannot win a fight by itself"; flee is `defeatEnemy(..., "fled")` then `settle`; `giveRelic` exported and no exported card grant; the run layer 1,923 lines | `waves.ts`, `X4-contract.md`, `flee.ts`, `encounter.ts`, `rewards.ts`, `run/` at the lane's head (R9, R2, R10, R8, R13, R20) | holds. Only `checkCleared` sets a victory. |
| binds | A countdown theme against the no-clock default is a logged reading with both variants kept; `daysPerAct` is content | `DESIGN.md` (R6), `content.ts` (R25) | holds |

Every figure I sampled carries its population in its reader: comedy F11 and F12, capture section 4, engine section 4
and format section 2.4. I found no figure without one.

## Names

- `tools/belongs.py check research.md --section 4.4` exits 0 over 263 rows.
- The names other sections propose also pass:
  - format.md section 3 (the 15 ability seeds): exit 0;
  - comedy's seeded lines (F51): exit 0;
  - research.md 4.1's four frames: no hit.
  - In the rest of research.md section 4 the check lists only works cited as sources or carriers, such as look
    directions' "Carried by" cells and tone rule 10's list. None of them is a proposal.
- The channel's titles are a by-eye row (format-17). I matched all 18 proposed names against the fan wiki's 774 video
  titles, whole and by two-word runs.
  - No name copies a title.
  - "Seek" is the common word inside "Hide And Seek".
  - "World's Biggest Cage" shares the generic "World's Biggest" with one title.
- The by-eye rows hold no name or picture that a §4.4 name matches.

## Deliberate breaks

I ran 43 code mutations, each applied to the scratch copy, run against its suite and restored. 12 planted text tails
went into `genre.md` and were run through `tags.py`.

Caught by the suites, among them every fix round 1 added:
- the tail rule turned off three ways;
- the first tag taken as the last;
- a passing page not read in every revision;
- `decide()` ignoring unread revisions;
- a never-fetched source counted as empty;
- the first revision dropped;
- CSS backgrounds, HTML images and shown backgrounds each dropped;
- the fetch's full read skipped;
- the re-read's pictures or unread count not carried;
- section headings matched without a word boundary;
- the hero's word allowed;
- a mechanic row with match strings;
- kind and date unchecked;
- lint not blocking check;
- the statue's known pictures, the file history and the removed notice each dropped;
- CC BY-NC marked free;
- the upscale, dark, clash and dim thresholds moved.

Planted tails after `[read R5]` in `genre.md:140`:
- Listed: a capitalised sentence, a digit start, a bold start, an underscore start.
- **Not listed (exit 0):** a sentence after a run-on clause (`[read R5], which runs on. The Foundation was founded in
  1802.`), the same after `]:`, a lower-case start, a code-span start (`` `SCP-173` escapes weekly.``), a link start,
  a `(` start, a curly-quote start.

Code mutations that still pass every test:

| Mutation | Where | Holds today's data? |
|---|---|---|
| `check` lists only "not used" entries, so an unsettled one passes | `entries.py:741` | no test; finding 1 |
| The tail rule no longer counts a digit start as a sentence | `readers.py`, `untagged_tail` | finding 2 |
| The tail rule no longer skips a bold or underscore lead | `readers.py`, `_TAIL_LEAD` | finding 2 |
| The `_image` tag rule dropped | `entries.py:602` | finding 5 |
| The page footer's licence no longer used when the box lacks one | `entries.py`, `entry()` | finding 5 |
| A picture comment's revision read without the one before it | `entries.py`, `revisions_to_read` | finding 5 |
| Match strings found inside words, not as whole words | `belongs.py`, `hits` | finding 5 |
| An empty owner, or a match listed twice in a row, passes lint | `belongs.py`, `_shape` | finding 5 |
| Commons pictures fetched 1,280 wide | `measure_refs.py`, `FULL_WIDTH` | finding 5. My re-measure at 1,920 matched the recorded values, so the data is right. |
| A reference's `medium` not checked | `measure_refs.py`, `check_sources` | finding 5 |
| A tail's line reported as its block's first line | `readers.py`, `untagged_tail` | finding 5 |
| Fenced headings read as headings by `check` | `belongs.py`, `sections` | no fenced heading in the research; minor |
| A tag ends at its first `]` | `readers.py`, `untagged_tail` | equivalent on the data: no tag nests a bracket |
| A comment on a revision with no source also read | `entries.py`, `revisions_to_read` | equivalent: the read still needs a source |
| "licence" not folded to "license" | `entries.py`, `norm_licence` | equivalent: no path reads that word |

I probed the `_image` rule's weight on the real data. Without it, SCP-055 rebuilt from a new cache with all 32 of its
revisions read is still unsettled: those revisions show `fkxgg0.jpg` and `MissingNo__by_aaarhus.jpg`. So the rule's
removal changes no recorded use.

## Findings

Scale: 3 is a wrong verdict a later stage would act on. 2 is a rule no test holds, or one a plain input defeats. 1 is
a wording slip, one missing tag or one citation.

1. **`entries.py check` passing an unsettled entry is held by no test.** (worst 2)
   - Changing `entries.py:741` from `elif e["use"] != "usable":` to `elif e["use"] == "not used":` passes all 31
     tests.
   - `Check.test_check_lists_absent_and_not_used_and_passes_usable` uses only usable, not-used and absent entries.
   - Why it matters: research.md 3.3 and section 7 tell T2 and T4 to run `entries.py check` and to use only an entry
     that comes back usable. Ask `T1-entries-check` asks the harness to run it. 69 of 107 entries are unsettled,
     among them SCP-682, SCP-096 and SCP-049. Under the break, `check` would pass all of them silently.
   - Regression test: the Check test's entries gain one marked "unsettled". `check` lists it, and `main` exits 1.
2. **The untagged-tail rule misses a claim after a block's last tag in most shapes.** (worst 2)
   - `untagged_tail` (`readers.py:254`) reads only the first character after the last tag. If that character is not
     `[A-Z0-9]` once `_TAIL_LEAD` is skipped, it returns None for the rest of the block.
   - A run-on clause or `]:` therefore hides any number of later sentences. A sentence that starts lower-case, with a
     code span, a link, `(` or a curly quote is never listed.
   - Round 1's fix test covers a capital start and a run-on with no sentence after it. Two of its own cases, a digit
     start and a bold lead, can be broken without a failing test.
   - One real instance passes because of it (finding 3).
   - Fix: list the block's text after the last tag's closing bracket when it holds any sentence break, not only when
     it opens with one.
   - Regression test: each planted shape above is listed, and `[judged]; a clause that runs on is the item's.` still
     is not.
3. **licence.md:363-366 carries a claim after its block's last tag.** (worst 1)
   - The bullet opens `**What it means for beast** [judged]:`, and its last tag is that `[judged]`.
   - After it come "It should not use the four live marks above as names, should not put the whole registered
     clothing phrase on any goods, and should draw its own emblem rather than the wiki's, so no player reads the game
     as the wiki's own." and "Each mark is a row in `belongs/licence.json`."
   - By research.md's own rule, a tag covers its sentence and those before it, so both are untagged.
   - It is the only claim my count finds untagged in 1,378 blocks.
   - Fix: a `[judged]` after the first sentence and `[read: the rows]` or a run-on for the pointer.
4. **"Beast Animations" is cited to sources that do not name it.** (worst 1)
   - These places cite format R1 to R4 and R31 for it:
     - research.md:169 (finding 12);
     - format.md:341;
     - `belongs/format.json` format-5's `why` (R31), printed again at research.md:808.
   - It is in none of English Wikipedia's MrBeast, Beast Games, Beast Industries or Template:MrBeast at the cited
     revisions.
   - It is not in the fan wiki's All MrBeast Channels, Channels/MrBeast or MrBeast (channel), as wikitext or
     rendered.
   - The fan wiki has its own page, Beast Animations: an inactive channel, formerly MrBeast 3. That page is not in
     format's References.
   - The fact stands and the row is right to hold it. The citation is wrong.
   - Fix: add that page as a References row and cite it.
5. **Smaller rules with no test.** (worst 1) Each break in the table above marked "finding 5" passes every test. None
   changes a recorded verdict today. Each needs a test that fails without it:
   - `_image` tag: a page tagged `_image` with no picture found is unsettled, not usable.
   - Footer licence: a page whose box lacks the licence takes the footer's.
   - Revision before: a picture removed under a "removed image" comment is found in the revision before.
   - Whole words: "seek" does not hit "seeking".
   - Lint: an empty owner fails, and a match listed twice in one row fails.
   - Commons width: the Commons request asks for 1,920 px.
   - Medium: a reference whose `medium` is not "photographs" is refused.
   - Tail line: a tail on a wrapped line reports its own line.

The words lane's loop failure (11 of 35 steps, the shell's packages missing in the lane) is the base's, with asks
`T1-lane-deps` and `T1-lane-switch`. It is not a finding of this check.

## Late notes

Read at the start, at each append to my notes and before this report: LN6 to LN12. No row was added.
- **LN6, LN9, LN10:** taken. I re-checked the names that carry them: the 15 ability seeds (LN10) and the frames that
  make the Beast the one who cages (LN6). The names check and the title match found no hit.
- **LN7:** taken. I re-counted the hundred-day thumbnails that stand behind it (format 2.4), and they hold. No number
  of the example moves.
- **LN8:** not mine. It is placed at T2, and nothing in this check touches the goal.
- **LN11:** taken. I re-read comedy's sources on why the clash works (R2, R10, R49), and they hold.
- **LN12:** taken. Its four parts:
  - (1) the belongs list and names checked;
  - (2) six entries rebuilt from an empty cache, and the `check` gap (finding 1);
  - (3) capture's Magic counts repeat;
  - (4) tone rule 10's list was checked in the names pass.

## Decisions

- **The tag legend in format.md:9-11 is not a claim.**
  - Alternative: list it with finding 3.
  - Evidence: it defines the tags and makes no statement about the world.
  - Overrule: tag it, or ask the tail rule to skip a legend.
- **An equivalent mutant is not a finding.** This covers a tag ending at its first `]`, a comment on a revision with
  no source, and "licence" folding.
  - Alternative: list them in finding 5.
  - Evidence: on today's data no input tells the mutant from the code.
  - Overrule: add the three to finding 5.
- **I fetched SCP-055's 32 revisions to weigh the `_image` rule.**
  - Alternative: report the break without weighing it.
  - Evidence: the probe shows the rule decides no recorded use, so finding 5 is 1 and not 2.
  - Overrule: rate it 2.
- **"Worst" uses round 1's scale.**
  - Overrule: rescale.

## What was done and what is open

**Done:**
- Sources re-opened for 18 claims across genre, format, comedy, capture, licence, look, engine and binds. 16 hold,
  one holds loosely (genre R47), and one cites the wrong pages (finding 4).
- Six references measured again from an empty cache: identical.
- Six entries rebuilt from an empty cache: identical.
- My own count of untagged claims: 0 blocks, and one block with an untagged tail.
- Every proposed name checked against the 263 rows and the 774 titles.
- 43 code mutations and 12 planted tails run.

**Open, for a fixer:**
- Finding 1: a test for `check` and unsettled entries.
- Finding 2: the tail rule and its tests.
- Finding 3: one tag in licence.md.
- Finding 4: one References row and three citations.
- Finding 5: eight small tests.

**Not checked:**
- licence R15, the USPTO's 186 records.
- capture R1 (Bulbapedia through the Wayback Machine).
- genre's tag counts, which round 1 repeated.
- The other 35 references and 101 entries.
- The whole-game loop, the integrator's: its 11 failing steps are the base's (`T1-lane-deps`, `T1-lane-switch`).
