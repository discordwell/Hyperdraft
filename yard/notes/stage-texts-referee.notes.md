# Stage texts A1 to F7, the referee: running notes

Appended as I go. Continue from here if this file exists. The report is `stage-texts-referee.md`.

## 2026-12-08, the reading

- Base: `a0d4176c` on `yard-texts`. `origin/yard-trunk` held nothing this branch lacks at the first fetch.
- Brief tests at the base: 5 files, 66 tests, green.
- Read: worker.md, every text of A1 to F7 (27 files), T4, T5, T7 and the referee, judge and revise texts of the theme
  stages as models, graph.ts, generate.ts, roles.ts, cast.ts, lanes.ts, guard.ts (declaredPaths), pin.ts, cmd/job.ts,
  cmd/check.ts, loops/game.ts, loops/steps.ts, loops/full.ts, vitest.config.ts, the shapes' look-fix and author
  scripts, DESIGN 2.2 and 4 to 7, X5-shell.md, harness-X5.md, harness-HB.md, harness-HB-art.md, audit-process 2 and
  3.2, the every-game rows, BRIEF 5.10, 5.11, 5.19, 5.20.
- Checks by stage, from the registry (`briefIndex`): A1, A2, A3, A6, A7, W1, F3, F4, F7 have none; A5 and F2 one
  advisory (`players.c0`); A4 the story checks; G1, G3 the art checks; G2, G4, J1, F1, F5, F6 the screen checks.
- Every target key the texts name is in `targets.ts` (37 checked by script; `art.coverage` is a check's id).
- Every command the texts name is a script of `yard/package.json` or a file that exists, and takes the flags named.

## Found (each fixed in a text, or an ask)

1. Look-fix runs the lookers before the fixer (`harness/shapes/look-fix.js`, `ORDER`). `G4.md` had the fixer wire the
   art and add the frames "before the lookers". No seat runs before them. Text fixed to the order the shape runs; ask.
2. `play.spec.ts` stops at any ending within 400 steps and takes no variant. `J1.md` and `F6.md` said it plays "to an
   ending" (true) and "through the last boss ... on each variant kept" (false). Fixed; ask.
3. The wiki reads its rules from `yard/packages/wiki/data/rules.json` (the first game's bible, extracted). Nothing
   reads `yard/games/<game>/bible/rules.json`. `W1.md` said the rules pages come from the game's file. Fixed.
4. `pnpm game` has no wiki step for a game (`loops/game.ts`; `needs: "wiki"` lives only in a test). `W1.md` said the
   loop runs the wiki check once the manifest names a wiki. Fixed.
5. `Plan.promises` is a list of strings (`harness/checks/types.ts`). `A1.md` had each entry name its rule. Fixed.
6. A game's examples have one reader: the pack's `examples` export (`packages/protocol/bin/play.ts --example`), typed
   `Example` in core. `A1.md` named only the folder. Fixed.
7. A4's three authors run side by side in one lane with no contract seat (`cast.ts`, `author.js`). `A4.md` gave no
   split of files. Fixed.
8. Nothing writes a certificate file. `A6.md` stops when "the certificate is missing". Fixed: it is A5's report.
9. F3: five seats read one text, and the frozen seeds may be read once. No seat was named. Fixed: the mid-check.
10. F5's gate check reads frame facts the words lane does not make; blind under its least is a fail. Text made
    plain; ask.
11. F7: the pin has a command (`pnpm yard stage pin`), unnamed; `build-yard.sh` builds the first game only. Fixed.
12. G5: the shared patches and the synth were not named by path. Fixed.
13. G2: `yard/packages/shell` is in no lane. Text says what the shell lacks is an ask. The client folder is outside
    the graphics lane too: ask.
14. A7: nothing plants the two builds of the blind paired test. Text says where a breaker finds them, or says so.
    Ask.
15. `A3.md` said `pnpm game` runs each module's `check`. Only `mechanic.contract` calls it. Fixed.
16. `pnpm discover` takes `--game <module>#<export>`. `A3.md` and `A5.md` now say so.
17. `A6.md`'s refusal list left out a cut toward an advisory or invented target, the first game's worst tuning
    loss. Added.
18. `G1.md`: the image tool's path is from the repository's root, where every other command runs from `yard/`.

## Done

- Text fixes: commits `bbb08c15`, `9ca5ce13`. Every text of A1 to F7 is 500 words or fewer.
- `origin/yard-trunk` (`059b597d`) merged, no conflict: `28ae50dc`. It held no harness file.
- On the merged head: brief tests 5 files, 66 tests, green; `tsc -p harness` clean; `yard ledger check` ok.
- The report is `stage-texts-referee.md`: the verdict by stage, each fix with its reason, twelve asks.
