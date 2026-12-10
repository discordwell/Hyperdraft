# Words build: the trunk merged in

Progress notes. The goal: `yard-words-build` holds `origin/yard-trunk` (3e04ecb98) with every conflict resolved and
the first game's loops green, so the trunk takes it with no conflict.

## Log

- Start: HEAD 3edf92c61, MERGE_HEAD 3e04ecb98 (= origin/yard-trunk, not moved since). Merge base 0820ff2a4. Four
  files unmerged: content-noir `words.ts`, players `story.test.ts`, protocol `narrate.ts`, tools/art `finals.ts`.
- Resolved, staged (not committed):
  - protocol `narrate.ts`: the trunk's `namesOf(before, after)` with `standingOf`, `wordsAt` and `foeName`; the build's
    fallbacks kept, read from `foeNumbers === "twins"`: an unshown foe "an enemy", an unnamed kind "A debtor".
  - core `words.ts`: `numberEveryFoe` deleted; `foeNumbers`'s doc says Her Mark says "twins", with the lookers'
    2026-12-09 reason. The `totals` doc no longer calls "brackets" the first game's.
  - content-noir `words.ts`: `foeNumbers: "twins"`, `totals: "to"`, the trunk's `storyStarts`.
  - players `story.test.ts`: both of the build's tests and the trunk's `noStoryYet` test; the last title is the build's.
  - tools/art `finals.ts`: `heightOf` and feet `o.feet?.[key] ?? x.stand_x ?? x.feet_x`, plus the build's `lift`.
  - protocol `chassis-words.test.ts`: the lone-foe test now says "every" outright (noir says twins); a new test holds
    "A debtor" / "An enemy" under twins and "Enemy 6" / "Enemy 7" under every.
  - Auto-merged files read: observe.ts, text.ts, story.ts, batch.ts, finals.py: no clash.
- Note: "twins" also drops a lone foe's number on the text game's fight screen (text.ts `encounter`), as delve's.
- `pnpm typecheck`: 31 projects clean (the trunk's projects in).
- Found by protocol's tests: under "twins" the first game's fight screen reads "Fritz Haller (Mugger)", and a play typed
  with that target was refused ("not on the board"), the class tune-midcheck fixed (2026-12-06). Fixed in protocol
  `names.ts` (`targetNumbered`: a numberless target naming exactly one foe standing takes its number), in both the
  parse and the refusal's reason. Regression: `tier2-pilot-1.test.ts` "a target typed as its row shows it" types the row
  with, without and as the cast name; it fails without the fix (checked). `hidden.test.ts` matches a row with or without
  its number.
- tools/art tests (finals.test.ts included): 4 files, 71 passed.
- The words table: the census was stale (the trunk moved lines in observe.ts and narrate.ts, and rewrote four log lines
  to read `{healthWord(w)}`). `census.ts` written, then `rekey.ts --with` four answers (narrate.ts 351/352/355/356 to
  382/383/386/387, the decided texts reading `{healthWord(w)}` for "HP"); two chrome entries added by hand
  (`noirWords.foeNumbers`, `noirWords.storyStarts`). 52 renamed. Then census, sections, join, apply `--check` pass,
  a second `rekey --dry-run` plans nothing; 2,221 entries, 2,910 census rows; the words tools' tests 72 pass.
- Harness tests alone: 32 files, 295 passed (the trunk's count).
- `pnpm game --workers 2` (1st): 36 of 38. Fast tests 237 files: 4,099 passed, 22 skipped, 1 failed (the text digest,
  below). Red: the story check tests, the harness stage's (`harness/checks/story/run.ts:142` reads a case's
  `opening`), as before the merge.
- The text digest's sample moved, on purpose: under "twins" the fight screen shows a lone foe with no number. Proof:
  a probe playing each item twice, the screens from words with "every" and the narration from "twins", hashes to the
  old record exactly on all three items. Recorded again; behaviour parts byte for byte the same.
- The second and third games against the trunk: a scratch worktree at 3e04ecb98 (sparse, node_modules linked), and a
  probe printing textLine (text hash, length, behaviour) for the trace's 20 greedy and random items of delve and of
  beast at both trees: identical, line for line. 38 of 40 played; delve's two sampled encounters fail the same way at
  both (they are the first game's bench cases).
- Trace gate, check only: 101 items, 0 differ (537.7 s on 2 workers). Not re-recorded. The content hash is unchanged
  (6635ece7facb87e8), so the frames (states from the same play) do not move either; not re-recorded.
- Commits: the merge 826bc6736 (the resolutions and the one word); 9a1aa6351 (the parser fix and its regression
  test); fbdd2eb98 (the table re-keyed); 9e848e9a5 (the text digest).
- `pnpm game --workers 2` (2nd, at the merged tree): 37 of 38. Fast tests 237 files, 4,100 passed, 22 skipped. The
  red step is the story check tests: the suite fails to load (`harness/checks/story/run.ts:142` reads a case's
  `opening`, which the words build removed), 36 skipped, 12 passed; the harness stage's, as before the merge.
- `pnpm game --workers 2 --game delve`: 35 of 36; `--game beast`: 34 of 35. The same one red step; fast tests as above.
- The owner's copy: the bundle changed (the merged core and protocol), so rebuilt at 9e848e9a5 (`pnpm wiki:build`,
  then `client:build` with `final/B-frozen-words3`: 653 real, 0 stand-ins; wiki 360 pages) and synced over the
  folder's contents with the folder kept. Art, audio, wiki and save-format.json are byte-identical to the last build.
  Save format: schema 13, content 6635ece7facb87e8, unchanged. BUILT-FROM.txt updated; port 4851 serves the new page.

## Open

- The story check suite (the harness stage's): red as before the merge.
- Under "twins", a game whose kind ids carry a prefix would print it in the rare "A <kind>" line (delve: "A delve
  wolf", where the trunk printed "Enemy 6"): a summoned foe no screen ever stands. Not seen in delve's 20 trace items.
