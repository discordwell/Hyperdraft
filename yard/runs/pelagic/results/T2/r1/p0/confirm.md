# T2 r1 p0, the confirm: the referee's five findings, read again

All five findings of `run/results/T2/r1/p0/referee.md` are mended. The referee gave none of them an `of`, so all five
are read here. Four are held by tests. For each test, this seat put its fault back into a scratch copy of the bible and
saw that test fail. Finding 3 and two lines of finding 5 are prose, with no test. They were read as the files stand.
Nothing is left open.

## What was run

| Run | Result |
|---|---|
| The game's two test files (`yard/games/pelagic/test/`), in the lane | 36 of 36 pass |
| `pnpm yard check --stage T2 --game pelagic`, in the lane | 17 of 17 pass, the five gates among them |
| `story.test.ts` on a scratch copy of the bible, with each mended fault put back one at a time | 8 faults put back. Each fails exactly the test the fixer named for it, and no other |

The eight faults put back: Hatchetfish's added way dropped, and Lanternfish's. *Carmine's Biggest* back on row 9 as
its own hard fight. The net tipping it too. The eel charted as a hard fight. `boss-3.eggs` back, and
`afterTheWhale` back. "By morning" back.

## The findings

| # | Finding (worst) | Verdict | Where, and the test that holds it |
|---|---|---|---|
| 1 | An Unknown can arrive with one way (2) | mended | Every Unknown in `choices` (`yard/games/pelagic/bible/story.ts`) has two ways priced in nothing, health or a fight at once. None of those two is a tip. Read one by one: all twelve hold two such ways. The `Way` comment, 7.5 of `docs/yard/pelagic/story/synthesis.md` and the Unknown's mark in `yard/games/pelagic/bible/screens.json` say so. Test: *each keep two ways with an empty purse, no follower or trick to give, and every tipped fight spent* |
| 2 | Two kinds of piece cannot stand where their ways put them (2) | mended | *Carmine's Biggest* is a follow-up of *Firefly Squid* on row 8 (7 + 1). *A Red Light* is a follow-up of *Thick Snow* on row 3 (2 + 1). Each has one tipper: the net and *The Warm Water* lost their tips. The eel is charted `none`, and *Search the hold* starts it through `fights`. The bible's header, `chart`, `PageStop` and `Way`, and the story's 6.3, 7.1, 7.2 and 7.5 say where a tipped fight stands and that the eel is never a stop. Tests: *put each tipped fight on the row right below its one Unknown...* and *fight the eel at once where its Unknown stands...* |
| 3 | `## On one page` and the story disagree twice (1) | mended | *What it costs* now says the ones she was kind to come to her side, with the bottom's crowd and whoever she found on the bottom. "Has been to more of these than anyone" is gone from the story and the bible; only draft-3 keeps it. 6.3's row 1 says the player picks one of the three cold opens, and the bible's header says the same. The bible's pool comments give no counts. One remnant: the synthesis's own report (`run/results/T2/r1/p0/synthesis.md`, its bible row) still says 15 facts against the bible's 17. That file belongs to a past seat. The fixer's report states 17 (decision 1). No test: this is prose |
| 4 | Two identifiers carry words of the hook (1) | mended | `boss-3.harm` and `withGoal` in the bible. The test now reads every key and every declared name against the title, the cast's names and the hook's objects. Test: *gives no key or declared name a word of the hook's objects* |
| 5 | Three lines, read aloud (1) | mended | *Where the Light Runs Out*: Maren's "sitting" line is cut. The opening picture shows the swordfish circling across the way down, so `boss-1.way` still stands. Hollis stops at "He hunts squid up here every night." `boss-1.tie` is said by Broadbill as his fight opens, and section 3's tables say so. *Round the Whale*: "soon enough". Test, for the third line only: *has no line below the Blue that speaks of the sun or the morning*. The first two are prose |

## Decisions

1. **Finding 3 counts as mended, though the synthesis's report still says 15 facts.** The alternative was to return it
   open. The evidence: no seat in this stage may write a past seat's report. The fixer's report, the later record,
   gives 17. Every game file agrees with the bible. A look round could not edit that report either. To overrule:
   return finding 3 open, worst 1, and name a seat that may correct the synthesis's report.

## Done

- Read the referee's five findings, the fixer's report, and the result as it stands: the bible, the story's test, the
  story's sections the fixes touched, and the Unknown's screen mark.
- Ran the game's tests and the stage's gate in the lane. Probed each tested mend by putting its fault back into a scratch copy.
- Read the late notes at the start, at each append to the notes and before finishing: LN2001 to LN2040, 40 rows, none
  new.

## Open

- None.

## Left

- `run/results/T2/r1/p0/synthesis.md` still says 15 facts; the bible holds 17.
- The referee's five findings for later stages (T3, T6, T7) and seven readings for the owner are not this seat's to
  confirm. They are unchanged.
- No test holds the prose of finding 3 or the first two lines of finding 5.
