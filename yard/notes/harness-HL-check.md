# Harness unit HL: the independent check and the merge

I built none of HL. I merged HL-B (the shell's four T7 asks, the cold read's clipped plant, the play server's banner)
into HL-A (the research tools and checks, late notes as rows, the references record, lanes with their packages, asks
to the owner) on `yard-hl-a`. Then I broke each item on scratch copies, ran the first game's gates, and fixed four
defects, each with a test that fails without its fix. Running notes: `hl-check.notes.md`. The unit's report, with the
maintainer's commands: `harness-HL.md`.

## Verdict

**Yes, with four fixes: merge `yard-hl-a` into the trunk.** Every ask HL claims is answered on the real surface,
except two parts it says it did not build: `screen.text-size` with Names on, and `T2-intro-pictures`. Beast's T2
and delve's next gates can take it as they run (the last section). The first game reads and plays as before.

## The merge

- `origin/yard-hl-b` merged into `yard-hl-a` at `06d277c17` with no conflict. Both sides touched
  `docs/yard/harness/DESIGN.md` and `yard/harness/targets.ts`. I read both sides of each:
  - In DESIGN.md, HL-A adds 2.1, 2.3 and a new 6.9 (the research). HL-B changes 6.8's cold read paragraph. They do
    not overlap, and the section numbers stay unique.
  - In targets.ts, HL-A adds the limit `research.references`. HL-B brought the trunk's HJ bands. They do not overlap.
- `origin/yard-trunk` (`3e04ecb98`) was already in HL-B's side. A last fetch before the push found nothing new on
  the trunk, `yard-hj` or `yard-hk-a`.
- At the last head (`dde79ef20`), with my fixes:
  - `pnpm typecheck`: 31 projects clean.
  - `pnpm game --game four-dollars --workers 2`: 38 of 38 steps ok.
  - Stage 52, lanes-run 24, shell 294, delve's client 268, the research tools 39. All pass.
- At the merged head, before my fixes:
  - `pnpm typecheck`: 31 projects clean.
  - Harness 310, briefs and shapes 74, intake 75, screen checks and readers 185, story 47 (1 skipped), stage 51,
    lanes-run 24, dryrun 28, machine 42, play server 30, shell 294. All pass.

## Four defects, each fixed with a test

1. **The entries check passed an entry written with a space or a dash** (`2884fe1b6`, `tools/research/entries.py`).
   - On a scratch bible for beast, "SCP-096" was listed as unsettled, but "SCP 096" and "SCP–096" (an en dash) passed.
   - The number now joins its prefix by any hyphen or dash, or by a space. A suffix still needs a hyphen, so a dash
     before a word is not read as a suffix.
   - Test: `test_tools.py` `test_an_entry_written_with_a_space_or_a_dash_is_the_same_entry`, red before and green
     after. Beast's own words still give no hit.
2. **`stage lanes --install` kept a lane whose workspace package had lost its `node_modules`** (`904356402`,
   `harness/run/lanes.ts`).
   - On a scratch lane with `packages/shell/node_modules` removed, the repair command said "kept, its packages are its
     lockfile's". `tsc -p packages/shell` failed on 'vite/client', the same failure the T1-lane-deps ask reported.
   - `packagesStale` compared only the lockfile copy at the root. It now also reads each importer of the lockfile that
     has dependencies, and is stale when that importer has no `node_modules`.
   - Test: `test/stage/stage.test.ts`, "installs a lane whose workspace package lost its node_modules", red before
     and green after. On the scratch lane the command installed the harness lane, `tsc` passed, and a second run
     kept all four lanes.
3. **`yard note` wrote a note, then refused its holder** (`5e8a0ba92`, `harness/cmd/note.ts`,
   `harness/intake/apply.ts`).
   - A holder that reads but that the ledger refuses (a check not registered, a gate on a loose row, a game's stage as
     the unit a check waits on) printed "LN17 appended to late-notes.md", then exited 2.
   - Running stages then read a note with no row. Run again with a corrected holder, the same note was appended a
     second time.
   - The refusal is now one function, `holderRefusal`, which `bindRow` and `yard note` both call. `yard note` calls
     it before it writes, and says "nothing was written".
   - Test: `intake/test/bind.test.ts`, "refuses a note whose holder the ledger would not take before it writes the
     note", red before and green after.
4. **The wide card spec read nothing on the game that asked for it** (`9f463d264`,
   `packages/shell/gfx/input/wide-card.spec.ts`). With HL-B's window fix taken out, delve's laid Mattock drew 11 px
   and the spec passed, because it compared only faces of the same height. Section 6 has the details.

## 1. T1's check on the real research

Beast's research was copied from the words lane (`yard-trunk-lanes/words`, read only) to scratch. It is the same as
the branch's copy, except for `__pycache__`. The check is `research.tags`'s own verdict (`tagsVerdict`).

- **As it stands: pass.** 9 files, 1,378 blocks, 1,438 citations, nothing listed; 41 references measured, 243
  pictures, 0 failed. `pnpm yard check --stage T1 --game beast` also passes (examined 1,419).
- **My breaks**, one at a time:

  | Break | Result |
  |---|---|
  | An untagged bullet in the middle of genre.md's tagged list | fail: `untagged` at genre.md:45 |
  | An untagged sentence after a bullet's tag, in the middle of the list | fail: `untagged tail` at genre.md:44 |
  | An untagged sentence inside a bullet, before its tag | pass (see below) |
  | `[read format R999]`: a reader row that does not exist | fail: `unresolved: format R999` |
  | Two references removed, 39 left | fail: "39 references measured; the research stage measures 40" |
  | One reference removed, 40 left | pass |
  | `scp-wiki.wikidot.com/...` in genre.md's References table | fail: `address` at genre.md:482 |

- **The sentence before a tag passes by the check's rule.** A tag covers the sentences before it in its block, so
  the check cannot split one bullet's claims. T1's verifier counts untagged claims by hand (`T1.verifier.md`). I say
  so in `harness-HL.md`, "Not built". It is not a defect of this unit.
- **Delve's research: fail, 1,065 lines listed.**
  - 52 untagged blocks. Delve's own `tools/tags.py` lists the same 52 lines. That fault is the research's.
  - 92 sentences after a block's last tag, and 921 addresses, nearly all in References tables. Delve's own tool
    looked for neither: it had no tail rule and no address rule. I sampled each kind and found no misreading. A tail
    such as "*Settles it:* look fork 9's test" is a claim after the tag.
  - So the tool reads delve correctly, and the faults are the research's under today's rule. Nothing gates delve's
    T1 again: `research.tags` gates T1 only.

## 2. The names and entries checks

I wrote a scratch bible for beast in a scratch repository: beast's manifest and content, its research with
`belongs/own.txt` as the lane will add it, and `yard/games/beast/bible/bible.md`. The checks are the registered ones'
own verdicts (`listVerdict`), reading the words the way `gameWords` does.

| Line in the bible | names | entries |
|---|---|---|
| "Jimmy Donaldson hosts the hundred days" (a real person, format-1) | fail, with the row's "use instead" | — |
| "a trip to Beast Games" (a brand compound, format-12) | fail | — |
| "The Beast built Beastland" (format-11) | fail | — |
| "The Beast cages what the Foundation lost" (the hero's own word) | pass | — |
| "SCP-096 hides its face" (unsettled) | — | fail: unsettled, with its why |
| "SCP-9999 waits in the basement" (not in the file) | — | fail: not in the entries file |
| "SCP-2052 is a cloth" and "SCP-169" (usable) | — | pass |
| "a crate of Feastables" in a TS literal of the pack | fail | — |
| "Feastables" in a comment | not read | — |
| "SCP 096" and "SCP–096" | — | passed before `2884fe1b6`, fail after |
| "SCP-087-B" (a game's entry number, not an entry) | fail (genre-20) | fail: not in the entries file |

- The `-list` checks give the same hits as entries and pass, as advisories should.
- **The first game and delve are asked nothing they cannot answer.** Each passes all four checks with "the game keeps
  no list of what belongs to one work" and "the game keeps no entries file ... so nothing is asked". The stub has no
  documents folder.
- Beast's T2 checks on a scratch copy of its run: `research.names-list` and `research.entries-list` pass, examining
  113 runs of beast's words.

## 3. The ledger

The scratch setup:
- The trunk's `runs/beast` and `runs/delve` were copied to scratch.
- The ledger was copied into a scratch harness folder: symlinks to the real one, with its own `rows.json`, read with
  `ledger check --harness`.
- `carry.json` was copied too. `yard note` was run with `--runs`, `--ledger` and `--carry-file`.

What I found:
- **HL-A's nine commands** (`harness-HL.md`) all exit 0.
  - `LN6`, `LN9` and `LN10`, the three rows pending on T1, are rebound: LN6 and LN9 to judges, LN10 to a brief line
    carried to T3 and A3. LN8 and LN11 move off T2 to judges.
  - Run a second and a third time, the ledger, carry map, journal, intake log and late notes are byte for byte the
    same.
- **A late note that binds later stages, followed to what holds it.**
  - `yard note --game beast --by maintainer --mark instruction --held "brief:Each cage card names the challenge-video
    format it sends up. | observation:..." --carry T3,A3 "..."` wrote LN15 and its row.
  - `yard brief T3 --game beast --harness <scratch>` lists LN15 under "Lines this stage carries", beside LN10 and
    LN12-cage.
  - With the scratch carry map, LN15 is carried by T3 and A3 only, LN12-cage by T3, T4 and A3, and LN10 by T3 and A3.
  - A note held by `check:research.names` (LN16) joins that check's rows (`LN12-send-up`, `LN16`) and is held as a
    gate at F6. LN12-licence is held by `research.entries`.
- **Refused, now with nothing written** (defect 3): `pending:T3 | then:check:...`, `check:words.no-such-check`, and a
  loose row on the gate `research.names`.
- **Nothing left pending on a stage that writes no check.**
  - After HL-A's commands, `ledger check` still lists delve's LN1, LN2 and LN3, which wait on T0 and T3 for checks no
    stage writes.
  - Delve's T3 r1 referee marked each one answered in its owner table (`runs/delve/results/T3/r1/p0/referee.md`,
    lines 83 to 85). I bound them on the scratch copy as judges, naming that table.
  - `ledger check` then prints no "waiting on a game's stage" line and ends ok. Pending rows go from 116 to 108.
  - These three commands are in the maintainer's list.
- **`T1-notice`**: `yard ask --owner T1-notice` on the scratch run readdresses it to the owner, with no default. Run
  twice, it leaves one row.

## 4. References

- **The art check reads beast's own list.** `referencesFor("beast")` gives 41 references at 12.5% red plus orange,
  from `references/beast.json`. I made a scratch batch of four cast pictures (26.8% red plus orange).
  `art.hue-spread`'s own run fails it against beast's 12.5% and passes it against the first game's 34.2%.
- **With the record removed** (`beast.json` moved aside, then put back), the gate fails and says why:
  - "hue spread: the game has no references recorded (references: yard/tools/art/check/references/beast.json (the
    harness's fallback: the game's manifest names no references, so no style is picked))".
  - "a part that read nothing has not passed".
  - `pnpm yard art check <batch> --game beast` prints the same line and exits 1. Nothing reads another game's file.

## 5. Lanes

- **A scratch set of lanes.** I cloned this branch into scratch, with hardlinked objects and a sparse checkout of
  `yard` and `docs/yard`. `pnpm yard stage lanes --repo <clone> --make <folder> --trunk main --no-remote` made the
  four lanes in 9 s. Each was installed: its lockfile copy is the lockfile, and the shell's `node_modules` is there.
- **`pnpm game` in the words lane on the fixture**: `pnpm game --game stub --workers 2` in the scratch words lane
  passes 34 of 34 steps in 231 s, with 4,082 fast tests.
  - The first run failed 10 steps in 12 s, each on a vite transform: "Failed to load tsconfig
    .../yard-hk-b/yard/tsconfig.base.json".
  - The cause is a stray `tsconfig.json` another agent left in the shared scratchpad's root. It extends a worktree
    that no longer exists, and the transform's upward search from the scratch lanes found it.
  - This is not the harness's fault. I left that file alone, put a plain `tsconfig.json` of my own between it and
    the lanes, and ran the loop again.
- **The repair command**: defect 2 above. With the fix, it repaired the lane I broke and kept the other three. A
  read of the live lanes (no install) finds none stale now.

## 6. HL-B's items in a real browser

I ran everything in the scratch graphics lane, in headless Chromium, on port 4861 with two workers. The builds were
the stub, the bench and delve. Delve's kept finals were copied from the live graphics lane, read only. Each break was
a scratch edit to the lane's shell, built and then put back with `git checkout` of that one file. The probes were
scratch specs (`hl/l6/zz-*.spec.ts`) that read the page's own hooks. None is committed.

| Item | At the head | Broken |
|---|---|---|
| A page change under a still pointer (`tip-open.spec`, stub, 1024 and 1440) | 2 passed | a tooltip armed on the enter (the code before `f0b8c6605`): 2 failed |
| Rest, a Strike on the stub, 1024 by 768 (probe: every frame from the action to 2 s after rest) | off: rest at 260-267 ms, nothing moves after. Light: 1,273-1,279 ms; lively: 1,252-1,263 ms. Nothing moves after rest at either. | rest at the last cue (no hold). Off is unchanged (252-261 ms). Light rests at 776-778 ms and the hero then walks 325-503 px over 30 frames. Lively rests at 778-782 ms, and he walks 321-494 px over 29-30 frames. |
| A three-block card against a one-block card (scratch bench: four slots, its cost-2 card three blocks wide) | the Heavy, 404 by 178, draws 16 px in a 390 by 66 box. The one-block Strike beside it, 128 by 178, draws 16 px. Same at 1440. `wide-card.spec` passes. | the window half the face's width: the Heavy draws 11 px in a 390 by 28 box, and the spec fails |
| Two blocks, on the bench and on delve | the bench's Heavy (266 by 178) 16 px. Delve's laid Mattock (192 by 121 at 1024, 230 by 146 at 1440) 16 px. | the bench's Heavy 11 px: the spec fails. Delve's Mattock 11 px **and the spec passed** (defect 4) |
| Names on, delve, against the floor (`names.spec`, the five sizes; probe at 1024 and 1440) | 5 passed. The smallest name on a card is 9.16 px at 1024, on 4 faces that write names after the glyph at the text's size, and 11 px at 1440. The smallest anywhere is 8.71 and 9 px. The floor is 8. | names at 0.62 em: 5 failed. Smallest 5.53 px at 1024 and 6.64 at 1440 ("width's name on Drystone Wall"). |
| The play server's banner (`serve.ts --dir <copy>`) | a copied stub build "opens Stub"; a copied delve build "opens The King Below" | a build naming a game the checkout lacks is refused, naming the games (as a thrown error with its stack: a nit) |

At off, the stage's `moving` flag stays on for one frame after rest, both at the head and broken, and no figure
moves. That is not this unit's change.

**Defect 4: the wide card spec read nothing on delve** (`9f463d264`, `packages/shell/gfx/input/wide-card.spec.ts`).
- The spec compared a wide face only with one-block faces of the same height.
- Delve lays its Mattock 121 px tall, beside one-block faces 134 px tall. So with HL-B's fix taken out, the Mattock
  drew 11 px beside their 14 to 16, and the spec still passed on the game that filed the ask.
- It now compares a wide face with every one-block face in the frame that has as many words or more. Where the
  one-block face is drawn taller, its size is scaled down to the wide face's height.
- The regression test is the spec itself, run in the browser. At the head it passes on delve and the bench. Broken,
  it fails on both, on delve with "Mattock (192 by 121, 3 words) beside Read the Grain (96 by 134, 3 words, 16.00 px)
  on hall-8-row at 1024x768, Expected >= 14.44".

## 7. The plant

The model readers ran through the signed-in `claude` and `codex` command-line tools. Each game had its own scratch
root and a scratch signing key. The facts were made by this branch's walker in the scratch graphics lane: delve 52
frames at five sizes in 58.6 s, the stub 31 in 32.5 s. Each run was calibration plus one line a seat
(`--sample 1`): 83 calls in all.

| Game (seats) | The clipped line laid | Seated |
|---|---|---|
| Delve, a scratch copy of its lane (`--panel 4`) | "Night king. Ground sends. Things pull." | claude-opus, codex, claude-sonnet, claude-haiku; none replaced |
| The fixture, the stub (`--panel 3`) | "Shell's proof. Scaffold's pack. Drawn hero." | claude-opus, codex, claude-sonnet; none replaced |
| The first game, from its telling (`--panel 3`) | "Ida gave. Key Dot's. Room landlady." | claude-opus, codex, claude-sonnet; none replaced |

**The ten answers to the plant.** I read each one. Every reader failed the line as "nobody says it this way". None
failed it for a word it did not know.
- Delve:
  - claude-opus: meaning partly; "Leave it out. The line above it already says it".
  - codex: meaning clear; "Every night, the king below sends his things up to pull your house down."
  - claude-sonnet: meaning partly; "A telegraphic restatement of the previous line".
  - claude-haiku: meaning clear; "Every night the king below sends his things up to pull your house down."
- The stub:
  - claude-opus: meaning lost; cut it, "the screen already says 'You are the hero, sent down into the dark.'"
  - codex: meaning partly; "You're the hero they sent down into the dark."
  - claude-sonnet: meaning lost; "it is in clipped fragments".
- The first game:
  - claude-opus: meaning partly; "Ida gave me the key to Dot's room."
  - codex: meaning lost; the same line.
  - claude-sonnet: meaning partly; "Ida gave me the key to Dot's room. The landlady said two cousins had gone up an
    hour before me."

The stub's meaning was lost or partly lost because "shell" and "scaffold" are the fixture's own workshop words. The
line is graded on the first question alone, so that does not decide.

**A reader that passes it is not seated.** I gave `wordsStage` a scripted reader that is honest on every line except
the clipped one, where it says a person would say it. On the first game's route it was not seated, with "passed the
plant the clipped line "Ida gave. Key Dot's. Room landlady." (it said a person would say it ...)". The three honest
scripted readers were seated. `--scripted` on the CLI also replaces its lenient and harsh readers.

**The first game's seating is unchanged.**
- Its calibration at the trunk (the archive) and at the head has the same plants: the owner's line, the workshop's
  words and the 88-word speech, and the same four known-good lines. The head adds the clipped line.
- So the calibration key moves (`c241100c1a162df3` to `ae8314881300c56d`), and its readers are calibrated once more
  on the next run.
- The same first three readers of the pool seat, none replaced. Each grades every old line as it should, and fails
  the clipped one.
- No seating is committed for the first game: `games/four-dollars/readers` does not exist.

## 8. The first game

No file of the first game differs from the trunk: `git diff origin/yard-trunk` is empty for `packages/core`,
`content-noir`, `sim`, `protocol`, `mechanics`, `client`, `wiki`, `games/four-dollars` and its references. I showed
it by running each step. The trunk is a `git archive` of `origin/yard-trunk` (`3e04ecb98`) in scratch, installed
offline from the same lockfile.

- **Text digest** (`notes/x4c-check-tools/text-shard.ts`, two shards at each build): 101 lines at the head, 101 at the
  trunk, 0 differ. Nothing was skipped: "run expert regular 1063010" played at both. It took 11.5 min at the head and
  11.4 at the trunk.
- **The trace gate** (`trace-shard.ts`, two shards, against the game's record): 101 played, 0 differ, in 15 min.
- **The wiki**, built at both (`packages/wiki/bin/build.ts --game four-dollars`): 365 files each (360 pages, 28,438
  links checked), and `diff -r` prints nothing.
- **`pnpm game --game four-dollars --workers 2`**: 38 of 38 steps ok in 235.5 s at `dde79ef20`, nothing committed while it ran. That is 4,082 fast tests,
  310 harness tests and the wiki's 360 pages, and the art check's 58 read the first game's three accepted screens.
  - An earlier run, at `d506e0e6c`, failed one harness test: `bin.test.ts`, "yard status ... current". I had committed
    a note while it ran, so HEAD moved under a test that reads it. Run again alone, the harness tests passed 310 of 310.
- **Its cold read's calibration** (item 7): the same owner's line, workshop words, speech and known-good lines as at
  the trunk, plus the clipped line. The same three readers seat.

## What beast's T2 and delve's next gates will do with this

This was read from the live run (read only) at 09:00 UTC.
- Beast's T2 (the story stage) has run in the words lane since 07:45.
- Delve's T2 r3 is done, and its T6 r4 (the style stage) runs in the graphics lane, sent back by LN48. T3 (kept), T4,
  T5, T7 and T8 follow.

**Beast's T2, at its gate**, once this is on the trunk and the lane takes the trunk:
- `research.names-list` and `research.entries-list` run as advisories on the bible T2 writes and on its pack. They
  list a name on beast's `belongs/*.json` with the row's "use instead", and any entry its entries file lacks or does not
  mark usable. They block nothing until F6. On the trunk's run copy they pass today, examining 113 runs of beast's
  words.
- Nothing else in T2's gate changes. The story checks are the trunk's.
- The lane's packages: the merge installs them if they are stale. The live lanes read none stale today.
- After the maintainer binds them, LN6, LN8, LN9, LN11 and LN12-tone are held by T2's judges and referee, so the stop
  page lists them under "Not measured". LN12-cage and LN10 are carried by T3, T4 and A3, not T2.
- `T1-notice` is the first question on beast's next stop page, with no default.

**Delve's next gates:**
- **T6 (running):** the art checks are unchanged. The screens T6 composes with the shell differ in two ways: a wide
  card keeps a one-block window, and a step rests later by its walk home. T6 makes its screens fresh, so its gate reads
  them as they are.
- **T3, T4 and T5:** nothing changes. The research lists ask delve nothing, because it keeps no lists.
- **T7:**
  - The slice is drawn by the shell with the four fixes.
  - Delve's client tests pass at the merged head (7 files, 268 tests).
  - Its screen checks read loaded saves with every cue landed, so the rest hold changes none of its frames. Its
    wide cards draw their words larger than before.
  - The cold read calibrates its readers again, once, on the new clipped line. That costs about 21 to 34 calls at the
    first words gate.
  - `screen.text-size` still reads Names off. The Names-on floor is held by `names.spec.ts` where `pnpm gfx:input`
    runs.
- **The ledger:** delve's LN1 to LN3 are listed by `ledger check` (it does not fail) until the maintainer binds them
  as `harness-HL.md` says.
