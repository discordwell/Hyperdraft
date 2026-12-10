# T1 r1 p0, fixer: the verifier's findings fixed

Stage T1 (research) of `beast`, round 1, shape `build`. Lane: words (`yard-trunk-lanes/words`), base `3c02cde56`.
Paths are from the lane's root; the research folder is `docs/yard/beast/research/`. Nothing is committed: the stage's
end commits. The entries were rebuilt on a copy of the integrator's entry cache in the session scratchpad.

## The findings, one by one

**Finding 1 (worst 3): entries marked usable showed pictures `entries.py` never read. Fixed at the cause.**
- Cause one, the verifier's: the tool read a revision's source only when its comment spoke of a picture.
  - Fix: a page the rule passes on its picture comments is now read in every revision that has a source.
  - `decide()` gains a last rule: such a page with any revision's source unread is unsettled.
  - A source never fetched now counts as absent. Before, it counted as empty.
  - Each entry records which revisions were read: `revisions: {with_source, read, which}`.
  - `fetch` fetches the extra sources only for such pages. Reading every revision of all 107 pages would have
    meant 5,474 sources; this read needs 1,046.
- Cause two, the same class, found while fixing: the tool read no CSS background (a style's `url()`, a component's
  `bg-image`) and no HTML `<img>` in a revision's source.
  - SCP-5031 and the Children of the Scarlet King's hub draw `scp_trans.png` as a background now.
  - The Herman Fuller hub drew its poster background in revision 17.
  - `shown_pictures()` and `embeds()` now read both forms.
- Result. `entries.json`, rebuilt: 107 entries, 18 usable, 69 unsettled and 20 not used. Before: 29, 58 and 20.
  - Eleven entries went from usable to unsettled: SCP-096, SCP-294, SCP-426, SCP-079, SCP-2776, SCP-5031, and the
    hubs of Ambrose Restaurants, the Children of the Scarlet King, Gamers Against Weed, Herman Fuller and
    Vikander-Kneed Technical Media.
  - SCP-096 has the verifier's three April Fools pictures. SCP-294 and SCP-426 have theirs, plus `elucid.png`
    (2008) and `toaster.jpg` (2012). SCP-079 showed `Wheatley_model.jpg` on 2012-04-01. SCP-2776 showed three
    pictures in its first revision.
  - No other entry changed its use. Ten unsettled or not-used entries gained pictures, with the same use; one
    hub's list only changed order.
  - The `read` strings are unchanged. 1,150 pictures: 512 free, 623 unknown, 15 not free.
- Documents updated to the rebuild:
  - `licence.md` §6: the rule, what "shows or showed" covers, the counts table, a bullet on the eleven, the
    best-known line ("none of the fifteen is usable"), what the game may take today, the seven changed entry rows
    and the hub list. Its Not reached says what is still unread, and why it cannot make an entry usable.
  - `research.md`: finding 10, §3.3, fork 8.25 (37 of the 69 have no other bar than removed pictures) and §9.

**Finding 2 (worst 2): the text-licence rule had no test.** It has one now: `decide()` with free pictures and the
text `None`, CC BY-NC-SA 3.0 or CC BY-SA 4.0 gives unsettled.

**Finding 3 (worst 2): the data test trusted each picture's `free` mark.** A new data test checks
`classify(licence)` against `free` for every picture. A planted "All Rights Reserved" under a `free` mark fails it.
A second data test holds every usable entry to a full read.

**Finding 4 (worst 1): claims after a block's last tag.**
- The six claims are tagged: what-binds.md's five "Reading:" lines `[judged]`, and research.md's "no later stage
  takes the number" `[inferred: section 7 takes the reading ... not the count]`.
- The cause was that `tags.py` reads tags block by block. Under beast's map it now also lists an "untagged tail":
  a new sentence after a block's own last tag. Delve's map and output are unchanged.
- The rule listed 23 tails in the research. Each now has a tag, or, for a pointer, runs on as part of its tagged
  sentence. Among them were claims the verifier's count did not list: "Settled." twice in research.md §6, licence's
  "The choice is the owner's" twice, "Settled by the owner" twice, "Both entries are not used", the 13-usable hub
  count, and "These are the ones beast's theme presses on".
- `research.md`'s Tags paragraph and gate text say what the rule checks.

**Finding 5: comedy.md:14.** It now says the ending was reshot and the film was then well received. R30 was read
again: "rewritten and reshot after test audiences did not react positively"; "well received by critics and
audiences alike".

**Finding 6: comedy.md:9.** It now says the make-up Glenn Strange wore in a 1944 horror film amused in the 1948
comedy. It puts the shot counts on the 1931 Frankenstein (34% close) against the comedy (8%), as F11 does.

**Finding 7: research.md finding 13.** It now says the eight average 61% near-black, and the six orange-led games
67% (from `references.json`: 60.8% and 66.6%). `look.md:23`'s "they average 61%" had the same slip and now says
"the eight".

**The integrator's open item: format's quotes through a summarising fetch.** The verifier checked R32 and R34. I
checked R35 to R56: Willison's post, the memo copy, Tubefilter (through its own API) and English Wikipedia (through
its parse API). All hold but one:
- R56's "often exploitative" is not on the page. It is replaced by the page's own words: "often lasted for weeks or
  months", "exploitative entertainment events during the Great Depression".
- R51's unquoted "safe havens" is now the page's "two safety nets".
- research.md §9 says the quotes are checked.

## The gate, part by part

The words in `yard/harness/graph.ts`: every claim tagged read, counted, inferred or judged; 40 references with no
stops.
- **Every claim tagged.** Met.
  - `python3 tools/tags.py` on research.md and the eight readers exits 0, with the untagged-tail rule on.
  - It reads 208 blocks and 143 citations in research.md, and 1,170 blocks and 1,293 citations in the readers.
- **40 references with no stops.** Met, untouched by this stage: 41 references, method `6fb7d8d6992a`.
  `references/test_measure_refs.py` passes 28.
- **Other checks.** `tools/test_tools.py` passes 29 and `entries/test_entries.py` 31. `tools/belongs.py lint`
  passes over 7 files and 263 rows. `belongs.py check research.md --section 4.4` exits 0. `entries.py check
  research.md` lists only entries named in order to list them.

## Tests added

Each one fails without its fix. I checked this on scratch copies with the fix removed.
- `entries/test_entries.py`:
  - `Rule.test_a_picture_under_a_comment_with_no_picture_word_is_found` (finding 1)
  - `Rule.test_a_passing_page_with_a_revision_not_read_is_unsettled` (finding 1)
  - `Rule.test_a_background_the_page_draws_is_a_picture` (finding 1, the background class)
  - `Rule.test_text_not_under_the_licence_is_unsettled` (finding 2)
  - `Fetch.test_a_page_the_rule_would_pass_is_fetched_in_every_revision_with_a_source` (finding 1, the fetch)
  - `Data.test_each_picture_mark_follows_its_licence` (finding 3)
  - `Data.test_a_usable_entry_was_read_in_every_revision` (finding 1, the data)
  - Two more hold the behaviour that stays: `Rule.test_a_failing_page_keeps_its_picture_comment_read` and
    `Fetch.test_a_page_the_rule_fails_is_fetched_in_its_picture_comments_only`.
- `tools/test_tools.py`: `Tags.test_a_sentence_after_a_block_s_last_tag_is_an_untagged_tail` (finding 4). The
  fixture's first bullet now runs on after its tag, so the clean folder stays clean.

## Late notes

Read at the start, at each append to my notes and before this report. The file held LN6 to LN12; no row was added.
- LN6, LN9, LN10: taken, kept as the join holds them. No fix changed them, and the names check over §4.4 (LN10's
  ability seeds) still exits 0.
- LN7: taken, kept; no number of the example moved.
- LN8: not mine; placed at T2, and no finding touched the goal.
- LN11: taken. The comedy reader's two claims (findings 5 and 6) now say what their sources say.
- LN12: taken for (2). The entries rule now reads every picture a page showed, so fewer entries pass, and §3.3 lists
  the eight objects, two guides and eight hubs left. (1), (3) and (4) are untouched.

## Decisions

- **Every revision is read only for a page that passes on its picture comments.**
  - Alternative: read every revision of all 107 pages.
  - Evidence: more pictures can only keep a not-usable entry not usable. The full read would be 5,474 fetches
    against 1,046.
  - Overrule: fetch `sourced_revisions(rows)` for every page in `Fetcher.all_for`, then rebuild.
- **A CSS background or an HTML image is a picture the page shows.**
  - Alternative: count only image tags and image components.
  - Evidence: the rule says "every picture the page shows or showed", and these are drawn on the page.
  - Overrule: drop `CSS_PICTURE` and the `<img` pattern from `shown_pictures()` and `embeds()`.
- **`scp_trans.png` stays unknown.** It is probably the wiki's emblem, which `belongs` lists as CC BY-SA 3.0.
  - Alternative: add a `KNOWN_PICTURES` row so SCP-5031 and the hub come back usable.
  - Evidence: no record names that file's licence or author.
  - Overrule: add the row with a source that names the file.
- **April Fools and first-revision pictures count as "showed".** This keeps the verifier's reading.
  - Overrule: the owner's reading of fork 8.25, now with its count.
- **The untagged-tail rule is beast's map only.**
  - Alternative: tag the six claims and leave the tool block-level.
  - Evidence: the verifier's break (an untagged claim added to a tagged bullet) passed `tags.py`.
  - Overrule: set `tails=False` in beast's map.
- **A pointer sentence after a tag runs on into the tagged sentence ("..., and section 6 holds the fork") and is
  not tagged.**
  - Alternative: give pointers a tag.
  - Evidence: a pointer makes no claim.
  - Overrule: tag them.

## What was done and what is open

**Done:**
- Findings 1 to 7, each fixed at its cause.
- A second hole of finding 1's class (backgrounds and HTML images), fixed.
- The entries rebuilt and every document that states their counts updated.
- Format's R35 to R56 quotes checked; one misquote corrected.
- Ten tests added.

**Open:**
- 69 unsettled entries. Each waits on a source for an unknown picture's licence, or on the owner's reading of fork
  8.25. Eleven of them were usable at the join.
- `scp_trans.png` has no licence on record. A source naming it would settle SCP-5031 and the CotSK hub.
- The tail rule is a heuristic. It sees a new sentence after a tag, not a claim that runs on in lower case after
  one.
- Base problem: the loop fails 11 of 35 steps for the lane's missing shell dependencies (`T1-lane-deps`).
- Not checked: capture R38 (the Horrified rulebook).
