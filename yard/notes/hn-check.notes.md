# HN check notes (the checker and merger)

Progress, appended as I go. Continue from the last line if this file exists.

- start 2026-12-10: hn-a at 67515210e, origin/yard-hn-b at f23b3319a, origin/yard-trunk at 09a072843 (already in hn-a and hn-b).
- merged origin/yard-hn-b at 3554e5203 (textually clean; no file touched by both). Bound 28 rows to B's checks via yard note --runs scratch (pending 98 -> 72). Found and fixed: bindRow dropped otherReading (L53, L126); test in intake/test/bind.test.ts.
- census fix committed: carried census skips game rows with alone (was listing 19 decided rows). Test on the real ledger no longer pins LN20 pending.
- typecheck clean; suites at merge: harness/test 345/346 (census test pinned LN20 pending: fixed), brief 80, story 50+1 skip, intake 80, screen 197.
- cold read set-up: scratch game tide-market (smuggler in a drowned port). Briefs: yard-hn-scratch/check/briefs-after (head) and briefs-before (trunk 09a072843), 276 each; counts.tsv. Tools: q.mjs (row lookup by phrase), b.sh (prose grep of briefs), reach-after.tsv (row -> stages naming it).
- finding (cold read, structural): gates name check ids only; proposal-gate's columns (target cause probe rung confirm power effect grounds) are not in A6/A7/F3 text (A6 says only eases/hardens). Candidate: Check.needs printed in the gate section.
- committed: Check.needs printed in the gate section (six checks), test in brief/test/briefs.test.ts (fails with the print removed). LN5 rebound to the shell's fight-stage default (it animates every game's figures; direction.ts held nothing of it).
- cold read so far: BRIEF 5 read whole. Findings to name (not fixed): 5.18 (fix the harness, not the stage by hand) is in no skill line; 5.17's "no identifier carries the title" has no row; ~40 every-game rows pending on unbuilt checks are said in stage prose (A4, A6, A3, G2, W1) but no gate holds them.
- part 2 done (scratch harness copy yard-hn-scratch/check/struct): intake refuses a reading with no alone (exit 2); yard note refuses --alone "" (exit 2); a hand-written game row with no reason fails ledger check (exit 1, NO_REASON text); with a reason passes; yard note every-game brief row lands in beta's G2 T7. FINDING: intake binds a non-example every-game remark to a pending harness census (LN64): it reaches no stage of the next game's briefs.
- B5.14-office and L110 reworded (they told a map game to build a home; conflict with LN22's map with shop and rest stops). Carried test still holds them at their stages.
- part 4 done: checks.ts in scratch ran B's 11 checks on stub, plants, four-dollars, delve (results checks-data.txt, checks-screen.txt). Matches B's report except owner-numbers on four-dollars now passes (L6 is every game's default under A). Fixed: player-text-words flagged "the owner"/"ruling" of plain English (test); fire-census needs line points at the run folder the gate reads.
- part 6 done: beast-before/after.json in scratch (rows its next briefs gain). No new gate at T0-T2 that it passed. LN13 = T3.draft text + B5.24-routes; LN14 = mechanic.scales at T4.
- part 5: wiki byte for byte against trunk: 365 files, diff empty. Next: trace gate, text digest sample, pnpm game --workers 2.
- reports drafted: notes/harness-HN-check.md (RESULT_ placeholders for part 5 and the end runs), notes/harness-HN.md (owner's first screen, 143 lessons from where-met.md rerun at head, lanes, commands). Waiting on trace, digest, pnpm game.
- part 5 done: trace 101 identical; digest sample same; pnpm game ok 462.5 s; wiki 365 files identical. Next: final suites at head, reports, push.
- the trunk moved to 83f375484 (HM merged: lanes per game, seat scratch, an intro of pictured screens in the shell, names vs titles). Merging it by hand now; HM's intro and HN-B's Intro.pages overlap.
- trunk (HM) merged at 0b7ca4e91: shell keeps HM's Intro.screens + B's map; intro-pictured rewritten on HM's facts (screens, two or more; plant intro-text-only); suites green after: harness/test 351, brief 83, story 50+1, intake 80, screen 203, dryrun 29, stage 65, lanes-run 24, shell 300; ledger ok; wiki at head = trunk build (365 files). Running pnpm game, trace, digest again.
- merged head: pnpm game ok 242.0 s, trace 101 identical, digest sample same, wiki same. Reports final. Pushing.
