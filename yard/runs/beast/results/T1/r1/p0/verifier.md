# T1 r1 p0, verifier: the research read again

Stage T1 (research) of `beast`, round 1, shape `build`. Lane: words (`yard-trunk-lanes/words`), head `3c02cde56`.
Paths below are from the lane's root; the research folder is `docs/yard/beast/research/`. I changed nothing in the
lane. Every break and rebuild ran on a scratch copy of the folder, with its own empty caches.

## The gate, part by part

The words in `yard/harness/graph.ts`: every claim tagged read, counted, inferred or judged; 40 references with no
stops.

- **Every claim tagged.** Met at the block level, with six untagged claims at the sentence level.
  - `tools/tags.py` on research.md and the eight readers lists nothing at the head (exit 0).
  - My own count uses my own parser. It splits the same files into blocks: 208 in research.md and 1,169 in the
    readers, against the integrator's 208 and 1,168. It then splits each block into sentences.
  - Of 2,004 sentences in scope, 1,542 carry a tag and 462 do not:
    - 177 are pieces of bold headlines, which add no claim of their own (research.md's own rule);
    - 169 come before a later tag in the same block;
    - 91 sit under a tagged caption (look's description tables 41, research.md §7 24, genre §6 11, what-binds 9,
      engine 6);
    - 25 come after the last tag of their block, where no tag can cover them. I read all 25. Six are claims: the
      five "Reading:" lines of `what-binds.md` §6 (lines 204, 207, 210, 215, 217) and research.md:489 ("no later
      stage takes the number"). The rest are pointers, notes on method, or one miscount of mine (look.md:182).
  - The tool cannot see these six. It marks a whole block tagged when any one sentence holds a tag. I checked this
    by adding an untagged claim sentence to a tagged bullet: tags.py still exits 0.
- **40 references with no stops.** Met.
  - 41 references are measured. I measured five again from an empty cache, one from each family:
    scp-containment-breach, confetti, five-nights-at-freddys, vault-doors and balatro.
  - That is 30 pictures, 0 failed, method `6fb7d8d6992a`. Each reference equals `references/references.json` key
    by key.
  - The family figures research.md uses come out the same from that file: facility 66% near-black and chroma 9.8;
    set 20% and 25.2, five of nine led by azure; six of eight mascot games led by orange.
- **No reference is named by an address.**
  - tags.py lists no address in the nine files.
  - I scanned `sources.json`, `references.json`, `entries.json`, `seed.json`, the seven `belongs/*.json` files and
    the three probe files with the tool's own address pattern, plus `://` and `www.`. None holds one.

## Sources re-opened

Each claim below was read again at its source on 2026-12-10, by the route the reader used (page or API).

| Unit | Claim | Source | Result |
|---|---|---|---|
| genre | The Locked Box Test; "If it is the box, then it's probably Thaumiel"; class is how hard a thing is to contain, not danger | the SCP Wiki, Object Classes | holds |
| genre | Omega-7 used cooperative anomalies to contain anomalies | the SCP Wiki, Mobile Task Forces | holds ("utilizing cooperative anomalous humanoid entities"; disbanded) |
| genre | SCP: Contain and Extract makes containing and collecting every SCP the goal; its quoted lines | Steam store, app 5208530, appdetails | holds; the quotes are its short description |
| genre | Tag counts: comedy 1,200, horror 1,594, both 110; numbered 270, 600, 38 | the SCP Wiki, every page of both tag listings | repeats: 1,199, 1,594, 110; 270, 600, 38 |
| genre | 9 SCP-named store games: 6 escape or survive, 1 against the Foundation, 1 picks a side, 1 contains | genre §5.1's own rows | holds |
| format | The bunker's daily alarm, the one-minute scanners, the prize burning, the day-20 offer, the day-40 $100,000 defection offer, the day 14 to 19 jump, the 50-hour visitor | MrBeast Wiki (Fandom), the bunker video's page, API | holds |
| format | 5 of 189 titles from 2020 to 2025 name a hundred days; Lamborghini in 10 of 496 | the same wiki, all 774 category pages through the API, counted by format §2.3's stated method | the same five titles, 10 of 496; date ranges come to 301 and 190 titles against 300 and 189 (one title each way), dollar figures 77: within a title |
| format | Seven quotes from the leaked production memo | Alexander Jarvis's site, the memo copy | each found word for word |
| format | The 2023 room: "blindingly bright", paper cards, an offer every ten days, the refused $50,000 mystery box with car keys, both split | Supercar Blondie, Andie Reeves, 2023-12-18 | holds |
| comedy | Benign violation and its three conditions | PubMed, PMID 20587696, abstract | holds |
| comedy | Test cards scored 13 against the 55 a release needed | English Wikipedia, Little Shop of Horrors (film), API | holds; see finding 5 for the sentence's last clause |
| comedy | "decidedly unscary" | English Wikipedia, Five Nights at Freddy's (film), API | holds |
| comedy | Testers lost interest in a powerless, insulting GLaDOS | English Wikipedia, GLaDOS, API | holds ("not interested in her when she was powerless and insulting players") |
| comedy | "there's a sense that you can control this" | English Wikipedia, Ghostbusters, API | holds |
| comedy | The Frankenstein shot counts, 39 (34%) against 6 (8%) | PubMed Central, PMC11155347, full text | holds in F11; see finding 6 for line 9 |
| capture | Cassette Beasts keeps the target above zero while recording; damage dealt raises the odds and damage taken lowers them | the Cassette Beasts Wiki, Recording, API | holds |
| capture | Library of Ruina: Stagger Resist at zero freezes a guest; defeated guests' books burn into pages | English Wikipedia, Library of Ruina, API | holds |
| licence | "3.0 or later"; no technical measures; derived even with no existing anomaly; updated October 16, 2026 | the SCP Wiki, Statement On V/H/S SCP Foundation Film | holds |
| licence | The release statement for games; "MUST release your work under CC-BY-SA 3.0"; SCP-173's former image | the SCP Wiki, Licensing Guide | holds |
| licence | Four entries' records (SCP-096, SCP-2521, SCP-999, SCP-173) | each page, its history and Crom, rebuilt with `entries.py` from an empty cache; boxes read by hand | each equals `entries.json`; but see finding 1 |
| engine | Delve 313 searches, wide beam better in 116 (37%), median gap 12; by tier 67 of 221, 31 of 56, 18 of 36; first game 203 of 2,709 (7.5%); beast 0 of 287 | `engine/probe-search-*.json` | holds |
| binds | The house SCP game: Safe 3/1, Euclid 4/2, Keter 5/3; Containment 6, Liberation 7, Total Breach 24; "two games of solitaire"; 11 entry numbers, SCP-1004 among them | `docs/design/scp_rules.md`, `src/cards/scp/*.py` at HEAD | holds |
| binds | The cage is spent twice: the Ledger Cage, the Cage-Tenders | `docs/yard/noir/story-v3/STORY.md`, `yard/games/delve/bible/story.ts` at HEAD | holds |

The integrator left open the quotes format took through a summarising fetch (R32, R34 to R56). R32 and R34 hold
when checked against the pages. R35 to R56 were not checked.

Every parenthetical id in the readers ("(R13)", which tags.py does not read) is in its reader's References table.

## Names

- `tools/belongs.py check research.md --section 4.4` exits 0 over 263 rows, run again.
- The channel's titles are a by-eye row (format-17), not checked by text. So I matched every name in §4.4 against
  all 774 video titles in the fan wiki's category. The only hit is "Seek", the common word inside "Hide and
  Seek". No proposed name copies a title.
- The live trade marks on "SCP" names are in `belongs/licence.json` as match strings: DR. SCP, THE SCP EXPERIENCE,
  V/H/SCP and the motto on clothing. A planted "Dr. SCP" is listed.
- §4.4 proposes no real entry. The setting's words it lists (the Foundation, Site, O5 Council, the classes, the motto)
  are offered with the wiki's credit, as §3.2 and §3.4 allow.

## Deliberate breaks

There were 48 breaks, each applied to the scratch copy, checked, and restored. Each one is a code mutation in the
tools, a data edit, or a planted text. The architect's list:

| Break | Expected | Result |
|---|---|---|
| An untagged bullet planted in genre §2 and in research.md §1 | listed | listed |
| A citation to a missing row (comedy R995) | unresolved | unresolved |
| A host written into look.md's References row R1 | address | address |
| A Commons picture that does not exist; a source of kind `page` | `failed` names it; refused | named in `failed`; refused, nothing written |
| `measure.py` changed by one line | `method` differs and a test fails | a test fails |
| Mean chroma +1, red plus orange without orange, band edge read as the whole plate, near-black doubled, the summary's chroma read from saturation, the upscale mark moved | a value test fails | each fails a test |
| A not-free picture planted in scp-096's fetched page | not used | not used, with its reason |
| A seed marking an entry usable | refused | refused, nothing written |
| A brand from `belongs/format.json` written "Beast-INDUSTRIES!" in a test file | listed | listed (format-6) |

My own breaks, each caught by its suite:
- `readers.py`: every block tagged, the tag pattern loosened, captions crossing a break, headlines tagged with
  nothing under them, top-level-domain hosts dropped, the address pass skipped, every citation resolving, Not
  reached read as claims, research.md read to §8 only.
- `belongs.py`: no accent folding, no punctuation folding, two owners sharing a match, upper-case matches, the
  hero's word allowed, References read, an untagged `why`, matches on a mechanic row.
- `entries.py`: not-free pictures ignored, unread pages passing, `REMOVED` and `KNOWN_PICTURES` emptied, `LIKENESS`
  unwired, unknown pictures passing, BY-SA 4.0 or BY-NC-SA counted free, the copyright pattern dropped, `check`
  passing not-used entries or ignoring the `-J` suffix.
- The recorded data: one chroma in `references.json`, one cell of look.md's measures table, and one entry flipped
  from not used to usable in `entries.json`.

Breaks that still pass (findings 2 and 3):
- In `entries.py` `decide()`, deleting the text-licence rule (`if text != "CC BY-SA 3.0"`) leaves all 22 tests
  passing.
- In `entries.json`, a usable entry's picture licence rewritten to "All Rights Reserved", with its `free` left as
  "free", leaves all 22 tests passing.

One more break passes but holds the behaviour. Removing `load_seed`'s refusal leaves the tests green, but
`decide()` still refuses a seed that says usable. That is not a finding.

## Findings

1. **SCP-096, SCP-426 and SCP-294 are marked usable, but each page showed pictures that `entries.py` never read.**
   (worst 3)
   - What happened: the tool reads a revision's source only when the revision's comment speaks of a picture. So it
     read 24 of about 1,150 sourced revisions across the 29 usable entries.
   - What I found: reading SCP-096's 47 sourced revisions, the page showed three pictures. They are `096afd.jpg`
     (revisions 13 and 14, 2011-04-01), `unknown.png` (revision 42, 2020-04-01) and `scp096scribble.jpg` (revision
     48, 2021-04-01). Each was an April Fools edit reverted the next day, with comments like "April Fools".
   - Reading only the April Fools revisions of five other usable entries found two more cases. SCP-426 showed
     `scp426scribble.jpg` (2021-04-01). SCP-294 showed `unknown.png` (2020-04-01) and `scp294scribble.jpg`
     (2021-04-01). None of these pictures is on record, and none has a known licence.
   - Why it matters: by the rule as licence.md and entries.py state it ("every picture the page shows or showed";
     an unknown picture makes the entry unsettled), all three entries are unsettled.
   - What it changes:
     - research.md §3.3 lists them as "Usable today".
     - Finding 10's "of the 15 best-known only one is usable" rests on SCP-096.
     - T2 to T4 are told to use any entry that comes back usable.
   - Why it is not a fetch limit: licence's Not reached and research.md §9 list this as not reached. It was
     reachable: the same history module returns these revisions.
   - Fix: read every sourced revision of an entry the rule would otherwise mark usable. Alternatively, the owner may
     rule that reverted joke edits do not count, under fork 8.25, and the tool would then say so.
   - Regression test: a history in which a revision embeds a picture under a comment with no picture word. The
     entry comes back unsettled, not usable.
2. **The text-licence rule has no test.** (worst 2)
   - Deleting `decide()`'s check that the text is CC BY-SA 3.0 passes all 22 tests.
   - The data test is blind to it too: all 107 entries read CC BY-SA 3.0.
   - Without the check, a page whose licence was not found (text `None`) would come back usable.
   - Regression test: `decide()` with free pictures and the text `None`, or another licence, gives unsettled.
3. **`entries.json`'s data test trusts each picture's `free` mark.** (worst 2)
   - `Data.test_uses_follow_the_rule` feeds `decide()` the stored `free`, never `classify(licence)`.
   - So a licence string edited by hand to "All Rights Reserved", with its mark left free, passes.
   - Today `classify()` agrees with the stored mark on all 1,113 pictures, so a check is safe to add.
   - Regression test: for every picture, `classify(p["licence"])[0] == p["free"]`.
4. **Six claims carry no tag, and the tag check cannot see them.** (worst 1)
   - They are `what-binds.md` lines 204, 207, 210, 215 and 217 (the "Reading:" inferences after a `[read]`) and
     research.md:489 ("no later stage takes the number").
   - tags.py works block by block, so a claim sentence after the block's last tag passes.
   - The fix is a tag on each, `[inferred: ...]` or `[judged]`. A sentence-level rule for tags.py, if wanted, is
     the tool owner's call (`T1-tools`).
5. **comedy.md:14 goes past its source.** (worst 1)
   - It says Little Shop of Horrors "passed after a reshoot" under `[read R30]`.
   - The page says the ending was reshot after negative tests, and the film was then well received. It does not say
     a test screening passed.
   - research.md does not repeat the clause.
6. **comedy.md:9 joins two film pairs.** (worst 1)
   - It says the make-up "frightened in a 1944 horror film and amused in a 1948 comedy, because the comedy kept the
     monster far from the camera", under `[read R9]`.
   - The source's shot counts compare the 1931 Frankenstein with the 1948 comedy, not the 1944 film. F11 states
     this correctly.
7. **research.md finding 13 reads as if the six orange-led mascot games average 61% near-black.** (worst 1)
   - 61% (60.8%) is the mean of all eight. The six orange-led games average 66.6%.
   - look.md:274 says "of the eight", which is correct.

## Late notes

Read at the start, at each append to my notes, and before this report: LN6 to LN12. No row was added.

## Decisions

- **April Fools pictures count as "showed".**
  - Alternative: treat a reverted joke edit as never the entry.
  - Evidence: the rule and licence.md's reading of it name no exception. The tool already counts pictures deleted
    long ago.
  - Overrule: the owner's reading of fork 8.25. Finding 1 then shrinks to the tool saying why it skips them.
- **The independent count is by sentence.**
  - Alternative: count by block, as tags.py does, which gives 0.
  - Evidence: the gate says "every claim", and one block often holds several claims.
  - Overrule: read the gate's "claim" as tags.py's block.
- **Every break and rebuild ran on a scratch copy with its own caches, never in the lane.**
  - Alternative: break the lane's files in place.
  - Evidence: the brief bars me from writing the lane.
  - Overrule: none needed.
- **"worst" is a scale of my own.** 3 is a wrong verdict a later stage would act on. 2 is a rule no test holds.
  1 is a wording slip or one missing tag.
  - Overrule: rescale.

## What was done and what is open

**Done:**
- Sources re-opened for the 23 rows of the table above, which cover every reader, plus four entries.
- All 29 usable entries rebuilt from an empty cache.
- Five references re-measured from an empty cache: identical.
- My own sentence count of untagged claims.
- Every name in §4.4 checked against the list and against the channel's titles.
- 48 deliberate breaks, plus the architect's live ones (an unfetchable picture, a `page` source, a planted not-free
  picture, a forced seed).

**Open, for a fixer:**
- Finding 1: three usable entries that are unsettled by the rule, and the picture search that misses them.
- Findings 2 and 3: two entries rules with no test.
- Findings 4 to 7: six untagged claims and three wording slips.

**Not checked:**
- Format's R35 to R56 quotes.
- The other 23 usable entries' uncommented revisions. Only the April Fools revisions of five were read.
- Capture R38 (the Horrified rulebook).
- The whole-game loop, which is the integrator's to run. Its 11 failing steps are the base's (`T1-lane-deps`); the
  change touches nothing under `yard/`.
