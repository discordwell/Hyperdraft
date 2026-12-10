# Notes: the independent check of the re-key step (check A2)

Working notes for the check of `rekey.ts` (branch `yard-words`), by an agent that did not build it. Appended as the
run goes; the report is `../check-a2.md`.

## 2026-12-09

- Start: `yard-words` at f4b9fad0b (the builder's head, pushed). `origin/yard-story` is at 7b4610433 now: three commits
  past the aea90d15b the builder merged (two test timeouts, one report). The check merges the current head.
- Read: `rekey-report.md`, `rekey.md`, `rekey-plan.ts`, `rekey.ts`, BUILD-WORDS W1 "Re-keying" and "By hand beside
  the tool".
- (1) The proof repeated, in a scratch worktree (sparse, removed at the end): f4b9fad0b merged with origin/yard-story
  7b4610433; the three conflicts taken as both sides, as rekey-report.md gives them (script in the scratchpad). Census
  3,452 rows; `rekey.ts --dry-run`: 2,354 settled, 284 followed, 22 plan lines, 5 retired, 5 done, 72 new waiting,
  26 listed, 56 unheld; `rekey.ts`: 306 renamed, 5 retired, join --check 73; a second run "nothing to re-key". The
  builder's numbers, exactly.
- An independent proof of the follows, from git's own diff (histogram, base f4b9fad0b to the merge), not the tool's
  text matching: of the 284 file-key follows, git maps 272 old lines to exactly the line the tool chose; the other 12
  sit on lines git sees as edited (a font size, a `shut` prop, a template title before the string), each read: the same
  string. Over every file-key entry in the table (964): 929 where git and the table agree, 20 on edited lines (read),
  15 where git says the line moved and the entry stayed: all 15 are among the 26 listed (set-words.ts 9, Office.tsx 6).
  No settled entry sits on a look-alike in this merge.
- Content side (census base vs merge): 2,316 content rows unchanged, 15 reworded (7 are rules or glossary text, the
  other 8 are the 5 retired day-off and call lines plus three listed: Act 2's name, Night Court's opening, the
  tenants_out flag's meaning), 5 gone
  (the act cards' lines and two day-off lines: cuts, done), 22 new (the 15 cutscene lines, 2 optional steps, the
  clerk, the hot tip's wiki and rules text).
- Read by hand where they stand (31): Office.tsx:431, :439, :374; Over.tsx:195, :201, :234:2; RunBar.tsx:152:2, :167;
  LeadCard.tsx:233, :249:2; symbols.ts:508/:509 (the "A relic" twins, paired in order), :576:3; District.tsx:125;
  CityMap.tsx:308; CaseCard.tsx:42, :27:2; Study.tsx:43; Rest.tsx:63; App.tsx:184; store.ts:1132; cues.ts:101;
  band.ts:248; observe.ts:761, :787; narrate.ts:481, :508; content.acts[0].closing[2], acts[1].opening[0],
  acts[2].opening[2] says[0] and [1], daysOff[2/rest] and [3/study], acts[3].call.words[0], rosa_hears_things and
  stop_press optional names. Each is the string its entry was written for.
- (2) Plants, each in a scratch worktree at f4b9fad0b (census, then `rekey.ts --dry-run`, then restored); C2 on the
  merge before its re-key. Scripts in the scratchpad (a2/plants, a2/tools/plant.sh).
  - A1, LeadCard.tsx: a comment and a new Fact whose tooltip line is "After day {l.lastDay} it leaves the board." added
    above the Goes cold Fact (the string moves :230:2 to :232:2, the copy at :231:2). Listed: "its text stands at 2
    keys of its file, for 1 entry". Right.
  - A2, the same copy added with no comment, so it lands on :230:2, the old key. Not listed: the entry stays "settled"
    at :230:2, the copy's line, and the Goes cold line it was written for (:231:2) is only "no entry" (unheld), for a
    section's writer to word afresh. The table's decision («comes off the map») goes to the look-alike. A guess.
  - B1, "more days" to "days more" where it stands: listed. B2, the same and two lines added above: listed, and the two
    strings above it in the chain shift are listed behind it ("a person settles :231:2 first"); noisy, not wrong. B3,
    symbols.ts's "A relic" twins with the title recased and the lines moved: both listed. Right.
  - C1, the plan's Act 2 Rest line built over the cut line's key with "came up" as "came down": the cut is listed,
    showing the built line; the plan entry stays planned, unnamed.
  - C2, on the merge: Closing Act 1's panel 3 built as "...never read a one." Matched 21 (was 22), unheld 57: the
    built line is listed only as "no entry" for a section's writer; the plan entry (the table's decision «I signed the
    Ragman's papers for two years and never read one.») stays "settled" as planned, and nothing names it. A guess
    that the built line is new.
  - D1, run/Rest.tsx renamed RestDay.tsx: all 6 entries listed with "its text stands outside its file at
    RestDay.tsx:…", the 6 strings unheld. Right. D3, protocol/src/narrate.ts renamed: the census throws and rekey
    refuses ("run census first"). Loud, right.
- Fixed, with tests (rekey-plan.ts, rekey.test.ts; BUILD-WORDS W1 "Re-keying"): the two guesses are listed. (a) A
  settled entry whose words a string no entry holds also shows in its scope is listed with that string (A2). (b) A
  plan line still planned is listed when a built string of its scope that no settled entry holds reads within a word
  or two of it (`nearWords`: word edit distance, one per five words, lines of four words or more) (C1, C2). The new
  tests fail on f4b9fad0b's rules (3 of 20) and pass on the new (64 of 64 words tools' tests); one old test changed:
  "Fire" at a free key beside a settled "Fire" now lists the settled entry too, since either may be the copy.
  On the real merge the fixed rules list exactly the same 26 (no new listing, no false alarm); with them, every
  plant lists (A1, A2, B1 to B3, C1, C2, D1). At the head: census, sections and join checks pass, rekey plans nothing.
- (3) The table applied on the merge (after the re-key): 600 rewritten, 116 removed, 2 unplaced, 4 moved, 128 files;
  census 3,336, rekey 2 followed and 2 retired, a second apply writes no file; census and sections checks pass,
  join --check 73, apply --check 6 (2 unplaced, 4 moved). The builder's numbers.
- Act 1's first screens (first-run.new.md 1 to 11) read in the applied source: every line the two pages quote stands
  in the source as quoted (title, new-run, Ida's three panel lines, ACT ONE, the case's name, the landlady's line, the
  steps, the pencil notes), except the new: strings no unit has placed (Augie's "I read her all of it but my name.",
  the paper's «OCT. 1921» and «Ida Pruitt, her mark»). Strings still shown that the pages do not have, each waiting
  on its unit as apply.ts reports: the black line and panel 1's line (W3), "On Account" on the act card (W3), the
  new-run screen's quotation, heading and "A death starts the whole run again." (W10), and the painted words of
  set-words.ts (panel 2's IDA PRUITT, HER X MARK... cut, panel 4's WITNESS to «Witness: A. Sloane, Fourth Pct.»):
  these are among the 26 the re-key step lists, so join.ts drops them and apply.ts never sees them. INTRO_VERSION is
  still 2 (by hand).
- (4) The owner's line planted on the applied tree (noirStory.intro[1].line = "Read me this carbon. Bring my Dot
  home."), after the by-hand step that takes the three W1 strings off the carbon test's list (apply.ts had rewritten
  them in the test to their new texts, so "waits only on strings the table rewrites without it" failed first).
  Fails: census.ts --check and census.ts sections --check (stale, any change); join.ts --check
  ("noirStory.intro[1].line: the census shows neither its old text nor its new"); apply.ts --check (5 moved, was 4);
  rekey.ts lists it; vocab-text's carbon test ("is in a string of the content only where WAITING names it"). Fast
  gameplay tests: 3,955 passed, 66 failed against 3,956 and 65 on the same tree without the plant; the one new
  failure is the carbon test. The same line without the word ("Read me this paper. Bring my Dot home."): join.ts
  --check and apply.ts --check fail, rekey lists it; the carbon test and every gameplay test pass. Nothing in
  `pnpm game` or the vitest projects runs join.ts or apply.ts --check, so after W1 lands only the carbon ban guards
  the game's words in the loops.
- Fixed, with a test: INTRO_VERSION was a step by hand that nothing checked, and if it is missed the owner's profile
  (version 2) never sees the rewritten panels, the failure BRIEF 5.17 already had once. `intro-version.test.ts` now
  pins the panels' words to their version as a hash (a quoted line would be rewritten by apply.ts's test-quote step
  and follow the new words). It passes at the head; on the applied merge it fails ("raise it, and record them here as
  3: ..."); with INTRO_VERSION 3 and no hash it says to record it; with both, the file passes. `tsc -p packages/client`
  clean.
- Found: join.ts --check passed 9 of the 26 listed entries, the cuts whose keys are gone (set-words.ts:59 to :60:3,
  the painted words on intro panel 2; Office.tsx:123; Over.tsx:50): a cut with no census row reads as done, though
  its string stands at a key no entry holds. A person working from join --check's list alone would give those strings
  fresh entries and never see that the table cuts them. Fixed: join.ts --check names every entry planRekey lists
  (rules tested in rekey.test.ts). On the merge it reports 82 (26 listed + 56 unheld; was 73); at the head it passes.
  rekey-report.md's step 6 row says so.
- Report written: `../check-a2.md`. The scratch worktrees (the merge and the plants) removed; the scripts stay in the
  session's scratchpad (a2/tools: resolve.py, linemap.py, settled.py, plant.sh; a2/plants).
