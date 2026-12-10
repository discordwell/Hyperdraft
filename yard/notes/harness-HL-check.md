# Harness unit HL: the independent check and the merge

I built none of HL. I merged HL-B (the shell's four T7 asks, the cold read's clipped plant, the play server's banner)
into HL-A (the research tools and checks, late notes as rows, the references record, lanes with their packages, asks
to the owner) on `yard-hl-a`. Then I broke each item on scratch copies, ran the first game's gates, and fixed three
defects, each with a test that fails without its fix. Running notes: `hl-check.notes.md`. The unit's report, with the
maintainer's commands: `harness-HL.md`.

## Verdict

**Yes, with three fixes: merge `yard-hl-a` into the trunk.** Every ask HL claims is answered on the real surface,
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
- At the merged head, before my fixes:
  - `pnpm typecheck`: 31 projects clean.
  - Harness 310, briefs and shapes 74, intake 75, screen checks and readers 185, story 47 (1 skipped), stage 51,
    lanes-run 24, dryrun 28, machine 42, play server 30, shell 294. All pass.

## Three defects, each fixed with a test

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
  - 92 sentences after a block's last tag, and 921 addresses, nearly all in References tables. Delve's T1 rules kept
    addresses in References tables and had no tail rule. I sampled each kind and found no misreading. A tail such as
    "*Settles it:* look fork 9's test" is a claim after the tag.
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
- **`pnpm game` in the words lane on the fixture**: RESULT-5.
- **The repair command**: defect 2 above. With the fix, it repaired the lane I broke and kept the other three. A
  read of the live lanes (no install) finds none stale now.

## 6. HL-B's items in a real browser

RESULT-6

## 7. The plant

RESULT-7

## 8. The first game

RESULT-8

## What beast's T2 and delve's next gates will do with this

RESULT-LIVE
