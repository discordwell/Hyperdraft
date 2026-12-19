# Wave 6's landing

Written 2026-12-19 by the coordinator that landed the wave. The Mac that built wave 6 went travelling with its
owner on 2026-12-18, and its verifier was stopped unfinished at 20:41Z so that two machines never land one wave.
The last two stages, the verifier and the last seat, ran on a rented Linux machine (8 threads, 16 GB). Scratch
files are under `<scratch>/hd/w6/_close/`: the verifier's in `verify-boat/`, the last seat's in `land/`, and the
stopped Mac verifier's, as handed over, in `verify/`. This machine's base files are in `<scratch>/hd/base6-here/`.

**What is true now.** `hd-bots` is at `014323451`, fast-forwarded from `8ea9e5a81` to the head of `hd-w6-all` and
pushed. All 21 units of wave 6 are on it. Nothing is deployed. The whole suite at `8db82f708`, the last commit
that changes a test or the source, fails no test that this machine's base passes. The client type-checks, its 992
tests pass, and it builds. The verifier found nothing that breaks the suite or a game. Four of its five small
findings are fixed with regression tests, and the fifth is a choice about `test_auto_repair` that waits on the
owner. What is still open is in [`OPEN-ITEMS.md`](OPEN-ITEMS.md).

## This machine against the suite box

The suite box cannot be reached from this machine, so the whole suite ran here: `<venv>/bin/python
<scratch>/hd/base6/run_suite.py <checkout> <out dir> <label>`, one process. The venv is built from the box's
package list on the same Python, 3.12.3. Before any reading of wave 6, the suite ran here at the wave's base,
`910384974`, in a detached worktree, and was compared with the box's base files.

| Base at `910384974` | Failed | Passed | Skipped | Xfailed | Time |
|---|---|---|---|---|---|
| Suite box (2026-12-15) | 249 | 19894 | 223 | 156 | 2576.61 s |
| This machine (2026-12-18, beside the head's suite and a ladder run) | 251 | 19903 | 212 | 156 | 4056.75 s |

`suite_diff.py` from the box's base to this machine's: `20522 base ids, 20522 after, 13 differences`. The 17
direct-run files exit the same. Each of the 13 is this machine's and none is wave 6's (`bases_diff.txt`):

- 11 ids of `tests/test_build_yard.py` go from skipped to passed. The box skips them with "needs node and pnpm".
  This machine has both.
- `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` goes from passed to failure. It fails
  here alone at the base too (`1 failed`). The system `python3` has no pytest, and the folder `/app` exists here,
  so `_verify_fix` runs its check in `/app` and collects nothing. The closer saw the same id fail on the box at
  the base on 2026-12-18. The box's base file of 2026-12-15 has it passed.
- `tests/ai/mtg/test_fork.py::test_a_fork_of_the_core_fixture_at_turn_8_is_cheap` goes from passed to failure in
  the whole run only. A fork cost 1.156 times a deep copy, against a limit of 1, while two other heavy runs shared
  the machine. Its reading on the reference machine was 3.91 ms, against a limit of 15 ms. Alone at the base it
  passed 4 times of 4, and alone at the head 3 times of 3. It passed in both whole runs at the head.

Wave 6 is judged here against this machine's base. Against the box's base, a head run on this machine shows the
11 `test_build_yard` ids and `test_auto_repair` as changed, for the reasons above.

## The verifier

The verifier ran on opus at high effort from 20:48Z to 23:15Z on 2026-12-18 and changed no tracked file. It did
the four checks the Mac's verifier had not finished, repeated four of the finished ones, and took the rest from
the Mac's log as leads. Its verdict: the closing holds, with five findings, each small.

Run on this machine:

- The whole suite at the closer's head `a80eb6553`: `250 failed, 21236 passed, 212 skipped, 153 xfailed` in
  8653 s. Against this machine's base: 1380 differences. 1356 are new ids, all passed except MTG-21's strict
  expected failure, which junit writes as skipped. 19 are missing ids, the same 19 the closer lists. 5 changed:
  CORE-4's two fork gates and MTG-11's two Seam Rip ids go from skipped to passed, and the Magic fork id above
  goes from failure to passed. No id fails that this machine's base passes. The 250 failures are the same ids as
  the closer's run on the box.
- Changed expectations against the cards' and the rules' text: 11 tests over 5 owners (YGO-7, YGO-14, PKM-7,
  DEP-10 with all 45 untargeted Depths spells read, SCP-8, and the closer's own). The behaviour matches the text
  in each. Only the words of some Yu-Gi-Oh! refusals were off (finding 2).
- No bar moved: `git diff 8ea9e5a81..a80eb6553 -- docs/draft-door/PLAN.md` is one line, the fork waiver row of
  §4.13 gaining "Ended in wave 6" and its readings. Section 5 and the bot rows are unchanged.
- Pokémon's bar (PKM-8), which nobody had read on a held-out seed: Hard against random-legal 0.979 [0.938, 1.000]
  over 24 pairs on run seed 977, 47 wins to 1, no errors (PKM-8 reports 0.979 on seed 101). Hard against the
  legacy bot 0.646 [0.562, 0.750] over 24 pairs (PKM-8 reports 0.583 [0.521, 0.667]).
- Seeded play twice, under `PYTHONHASHSEED` 0 and 1: Depths, Pokémon and SCP, one bot-against-bot game each. The
  event logs (425, 250 and 201 events) are byte-equal.
- Five games through its own server, each to its end with no refusal: Cats against the served Hard bot, SCP as
  the Insurgency, Hearthstone, Pokémon and Yu-Gi-Oh!. SCP, Hearthstone and Pokémon still seat their legacy bots,
  as the closing says. Only Cats was swapped.
- A concede in Finance in headless Chromium: one question, "Leave the match?", then the end screen "You lose /
  You conceded".
- The Cats wiki through the server, with the pile caps, the scoring and one commander's number checked against
  `cats_core.py`. The Cats introduction, the SCP board played to its end, and the Pokémon board in Chromium.

Taken from the Mac verifier's log and not run again: the recordings' three largest classes of difference against
the unit reports; the bars of Cats, Hearthstone, SCP, Depths and Finance on seed 977; the Yu-Gi-Oh! concede
through the server; the two revert checks; the Cats board played to its end in a browser.

## What the last seat fixed

The five findings, each of the smallest grade, and what became of each:

| Finding | What was done | Commit |
|---|---|---|
| Cats introduction: the example cards' names drew near-white on the cream face (CATS-9) | A Cats face sets its own ink. The regression test read `rgb(243,244,246)` before the fix. In Chromium the names now read `rgb(62,44,28)` on `rgb(255,248,231)`. | `21c21e0bd` |
| Yu-Gi-Oh!: Stamping Destruction refused a person who held only a face-down Dragon, while its shown text did not say face-up | The shown text says "If you control a face-up Dragon". Regression test in `tests/cards/yugioh/test_ygo14_control.py`. The refusal template "{card} can't target that." stays, since no person meets it through the board and changing it rewrites 9 of YGO-7's expectations: it is an open item for YGO-8. | `b3eccc6c8` |
| SCP rules sheet said the end-of-turn discard is random; the person picks (the base has it) | The sheet says the person picks. `scp.test.tsx` failed on the old text. | `853e210c4` |
| Yu-Gi-Oh!: a person's attack wrote no battle damage line, a bot's did (the base has it) | Either seat's attack writes "N battle damage!". Regression test in `tests/test_yugioh_server_path.py`. The Yu-Gi-Oh! recording was re-recorded: all 86 snapshots are equal outside the game log, which gains 4 damage lines. | `8db82f708` |
| `test_auto_repair` fails on this machine for two reasons (no pytest for the system `python3`, and `/app` exists) | Not changed. It fails at the base on both machines today. The choices are in `OPEN-ITEMS.md`, "For the coordinator". | none |

Two sentences of the Closing in `reports/INTEGRATION.md` were corrected and marked, and its part "After the
verifier" was written (`014323451`).

## The whole suite and the client at `8db82f708`

`014323451` after it changes only `reports/INTEGRATION.md`. `tests/test_doc_paths.py` passed after that commit.

The whole suite on this machine, label `w6land`: `250 failed, 21238 passed, 212 skipped, 153 xfailed, 50 warnings
in 7447.56s (2:04:07)`.

- Against this machine's base (251 failed, 19903 passed, 212 skipped, 156 xfailed): `20522 base ids, 21853 after,
  1382 differences`, with `--deleted tests/ai/cats/test_legacy.py tests/test_cats_legacy_bot.py`. 1358 new ids:
  the closer's 1356 and the last seat's two regression tests, all passed except MTG-21's strict expected failure.
  19 missing ids, the closer's. 5 changed: the four that go from skipped to passed, and the Magic fork id from
  failure to passed. No id fails at the head that passes at the base. The one base failure that the head lacks is
  the Magic fork id. The coordinator ran the diff again after the landing and got the same counts.
- Against the box's base (249 failed, 19894 passed, 223 skipped, 156 xfailed): 1393 differences. The same 1358
  new and 19 missing, and 16 changed: the same four, the 11 `test_build_yard` ids, and `test_auto_repair` from
  passed to failure.
- Against the verifier's run at `a80eb6553`: 2 differences, the last seat's two new tests, both passed.
- The 17 direct-run files exit as at both bases.

**The client**, from `frontend/` at `8db82f708` with a scratch `cacheDir` and `--outDir`: `npx tsc --noEmit` exit
0; `npx vitest run --minWorkers=1 --maxWorkers=2`: 87 files, 992 tests passed; `npm run build`: exit 0, 661
modules. `import src.server.main` exits 0.

## The landing

The rule: land only when the suite has no failure the base lacks and no changed outcome is left unexplained. Both
held at `8db82f708`. On 2026-12-19 at 01:33Z the last seat pushed `hd-w6-all`, checked that the main checkout was
clean on `hd-bots` at `8ea9e5a81`, ran `git merge --ff-only origin/hd-w6-all`, and pushed `hd-bots`.
`git ls-remote origin hd-bots hd-w6-all` gives `014323451c123eac5b740a25bd5b767cb0b02a6f` for both. Since the merge
was a fast-forward, the suite's run at `8db82f708` stands for the landed head. No mend round after the first was
needed.

## Open

[`OPEN-ITEMS.md`](OPEN-ITEMS.md) holds every open item that PLAN's waves 7 and later do not already name, by
track, with the owner each finder suggested. The breaks a player can still meet:

- Finance: ten burn and removal Orders take any Trader sent as their target, the caster's own too (FIN-9).
- Magic: the engine offers a land play in a main phase while a spell is on the stack (MTG-11).
- Minecraft: a served match always gives turn 1 to the person (MC-9).
- SCP: the served bot is still the legacy one. SCP-8's bar reads 0.853 [0.831, 0.875] against 0.95 over 1,000
  held-out pairs, and no row of wave 7 or later holds the swap.
- Magic, Hearthstone, Pokémon, Yu-Gi-Oh!: reloading after a concede shows the game's own end with no cause (FE-5).
- Hearthstone, Pokémon, Magic, Yu-Gi-Oh!: the game's own end can flash before the conceded end screen (FE-5).
- Cats: a browser whose first Cats page is a finished match never sees the introduction (CATS-9).
- Cats: hovering a glossary term on a face with rules text shows two tooltips at once (the closing).
- SCP: a bot game's lobby blurb reads "Scp Site19 Containment" (SCP-8).

What waits on the owner: whether to deploy; the `test_auto_repair` choice; where the bar readings of SCP-8, FIN-9,
DEP-10, MTG-11, HS-9 and PKM-8 go in PLAN §4.13 and §5, since no bar and no reading of a bar was changed here;
a row for SCP's swap; a Cats unit to hold the seven Cats items; whether CORE-4's calibration needs a reading on a
fast core. Wave 7 is not planned or built.
