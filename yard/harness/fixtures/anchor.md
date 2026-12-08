# The anchor game

2026-12-07. BUILD.md unit E2; DESIGN.md's preamble and 3.8.

The anchor is Four Dollars as the owner played it on Hard and called
well-tuned: "I feel like the overall difficulty is well-tuned for hard mode."
That build is commit 17a6f39b, tagged `yard-anchor`. No trunk tool can run a
commit, so its content lives on the trunk as a second game package,
`packages/content-anchor`, which exports `anchor: Game` and plays on the
trunk's engine. "On the anchor" means that package. It is never tuned, and
`harness/check-files.txt` guards it.

## What was taken

| Path | From the tag | Changed |
|---|---|---|
| `src/**` | `yard/packages/content-noir/src`, whole: cards, relics, enemies, cases, leads, flags, acts, economy, its one example, the story and the city | `index.ts` only: its header, and `noir` and `noirAct1` renamed `anchor` and `anchorAct1`. `content.name` stays `"noir"`. |
| `examples/**` | `yard/packages/wiki/src/examples`: the wiki's 57 examples of the noir rules | Two imports point at this package. The tag's scry answer (`{ do: "scry", at }`) is typed through `unknown`, in `dsl.ts`'s helper and three lines of `index.ts`, because the trunk has no such action. |
| `players/expert-shipped.json` | The `expert` preset of `yard/packages/sim`: `EVAL_WEIGHTS`, `T2_DEFAULTS` less its weights, `policy/run-policy.json` | Nothing. It is the run policy table itself, with the leaf and search numbers beside it under `shipped`. |

The content's hash on the trunk is `d1d0edd40a08017c`. The tag's own core
gives the same hash for the tag's content, so the data is the tag's to the
byte. `test/anchor.test.ts` checks the hash. It fails on any tuning, as a
probe that changed one heal showed.

The tag's content needed no change to compile or to play on the trunk's
engine. No engine change forced an edit to it.

Not taken: the tag's `content-noir/test` files. They test the tag's content
against the tag's engine. The examples are the executable statement of the
rules, and they are taken whole.

## What the trunk's engine changed since the tag, and what each moved

The trunk holds every engine commit since the tag (`git log
yard-anchor..HEAD -- yard/packages/core/src yard/packages/mechanics/src`).
`mechanics/src` has not changed. Three commits change play, and the retune joined
to the trunk (yard-core2 at d4c8900f, 2026-12-07) adds one more, d67b7e99.

| Commit | Rule | At the tag | On the trunk | The tag's examples it breaks |
|---|---|---|---|---|
| 5e0b7061 | 54, just in | An enemy that arrives during your turn shows its intent at once and acts in the enemy turn that follows. | It sits the next enemy turn out and shows its move for the one after. The owner, BRIEF 5.8: "they should not attack right away". | `exposed-rounds-down` (Big Sal's Shakedown no longer lands on turn 1: HP 57, not 45) and `on-fill-and-swap` (the yard bull's first club of 11 does not land: HP 70, not 59). |
| 3169ccba | 85 to 89, the one-panel scry | Reveal the next N unseen cards one at a time, and put each in your window or the discard pile. | Reveal them at once, then order them and the window's cards as one answer, discarding any for good. A later scry can move or discard what an earlier one kept. | `scry-and-the-window` and `scry-stacks`: their answers place one card at a time, which the trunk cannot take. |
| 3169ccba | 90, the short-pile shuffle | A scry short of unseen cards reveals what is there and does not shuffle. | It shuffles the discard pile, less its own discards, in below its cards and reveals on. | `empty-piles`: the discard pile is shuffled in, where the tag left it. |
| 097dcbb1 | 90, last clause | A scry of 0 or less does nothing. | A scry that turns up nothing still shows the window to order or discard; with no window it does nothing. | None. |
| d67b7e99 | 75, Shaken | A Shaken attacker's hits are cut by a quarter. | Cut by a third (the owner, BRIEF 5.8: "Weaken ... should probably do a little bit more"). | `grit-and-shaken`: the Shaken Mugger's Swing of 5 plus 2 Grit reads 4, not 5. |
| d67b7e99 | 76, kept Exposed | An enemy's Exposed loses a stack at every drop. | An enemy keeps the Exposed you put on it through the first drop after (the owner, BRIEF 5.8: "Expose, that ends after the turn ends, is fairly weak"). | None. |
| d67b7e99 | 68, one target | A part aimed at one target reads its numbers from the card's target. | It reads them from the one it is aimed at, as the many-target path does. | None. |

The other engine commits since the tag change no play. 0ac03cde changes which
name rule 146 rolls, and its trace held the same outcome and action count in
all 101 items. a315c531, aa9109cf, 0e571a36 and d6a2301e change what a view or
a text says. The rest are the wiki's. Of the retune's other engine commits,
e999d9f6 added an enemy call that 5b18dbed took out again; 2c7d6248 adds probe
numbers the content does not state; 12f621b0 and 2f4acd3c add named tunings,
which the anchor does not have; 1dfe25a3 and c3a796d4 add a card's rarity and
a room's flag to the views. None changes play. Joined later (2026-12-07):
teeth's f8dc0d88 makes a scry with nothing to show count as a scry (rule 90, as
the join carried it to the one-panel scry), which moves play for a "whenever
you scry" card on an empty pile, and names a Scene's empty action (a view);
cb672c66 and dcb2e6ea change what a lead and a step's text say; 175837cc (the
trunk's, and f45d26fa, the same line) stops `cloneState` sharing `bothDead`, so
a bot's search no longer writes into the state it searches from. No example
breaks on any of them. Teeth's `underTheWin` in the expert's evaluation (a won
fight outranks every open state of it) is the player's, not the engine's.

52 of the tag's 58 examples pass on the joined trunk as written: the content's
own wine cellar and 51 of the wiki's. The six above fail, each for its named
change. The test lists them and checks that each still fails, so the list
cannot outlive its reason.

What each change moved in whole runs is in the proof below.

## What the trunk's player changed since the tag

The shipped expert is the `expert` preset (`--bot t2`) with the tag's
numbers. Compared number by number with the trunk's (`EVAL_WEIGHTS`, the T2
search numbers, the run policy table's weights and rates, `BOT_DEFAULTS`), one
differs: the leaf's `drunkLater`, 0.7 at the tag and 0.9 on the trunk since
6eb2895b. `expert-shipped.json` pins all 34 leaf weights, the 7 search numbers
and the table, so a later default moves none of them. The test checks that it
names every number the trunk's expert reads, and that the file's hash is the
`playerHash` in `index.json`: the file was checked number by number against
the tag's `EVAL_WEIGHTS`, `T2_DEFAULTS` and `policy/run-policy.json`, so a
tuned weight fails the fast tests as a tuned card does.

Three changes to the player's code cannot be pinned by numbers:

| Commit | Change | Its own measurement |
|---|---|---|
| bb7ab4f5 | T2 never prunes a kill that wins the encounter: a closing-line search when every open step is a Defeat or the last wave is in. | The expert's own route on Regular identical; the every-elite route +2.0 points of survival [0.4, 3.6] (confirm[1000..1300)). |
| 3169ccba | The bot answers a scry by insertion, then single moves, never below the tag's answer by the window objective. | None separately. |
| 5e0b7061 | The bot's model knows a just-in enemy does not act. | With the rule: act damage -4.2 HP [-5.2, -3.2] on Act 1 Regular, dev[0..300), paired. |

## A fault in the tag's content that the trunk fixed

Mayor Hale's lamp swap did not cover Harrow Endures, Alone, his form after
Dot is talked down. The trunk fixed it in 3169ccba's content part. The anchor
keeps the fault: it is the build the owner played.

## The proof: the shipped expert on Hard

On the build, the expert won 2 of 220 three-act Hard runs and got through Act
1 in 155: dev[0..120) at the tag (`audit-players.md` A5) and confirm[0..100)
at d8434ddd (`notes/acts-check.md`). From d8434ddd to the tag only views,
three lead hooks' words, and the story and city outside content changed, and
the recorded trace is the same file.

`bin/baseline.ts` played the shipped expert on the anchor on the same 220
seeds (trunk e0d213af, 2 threads, 17 minutes):

| | Wins | Through Act 1 | Ended in Acts 1, 2, 3 |
|---|---|---|---|
| The build, as recorded | 2 of 220: 0.9% (95% 0.2 to 3.3) | 155 of 220: 70.5% (95% 64.1 to 76.1) | 65, 135, 20 |
| The anchor on the trunk | 6 of 220: 2.7% (95% 1.3 to 5.8) | 176 of 220: 80.0% (95% 74.2 to 84.8) | 44, 137, 39 |

The wins fall inside the build's interval. The reach through Act 1 does not:
80.0% against an interval of 64.1% to 76.1%.

**The difference is rule 54, just in (5e0b7061).** It was traced on the same
220 seeds, each change played alone on the tag's own engine and player in a
scratch copy of the tag (`git archive`, the commit's core and sim diffs
applied with `patch`), 2 threads each:

| Arm | Wins | Through Act 1 | Against the tag, paired: through Act 1 | Seeds gained, lost |
|---|---|---|---|---|
| The tag itself | 2 | 155 | (it is the record: every count matches, by pool and act) | |
| The tag + bb7ab4f5, closing line | 2 | 157 | +0.9 points (95% -0.3 to 2.2) | 2, 0 |
| The tag + 5e0b7061, just in | 3 | 173 | **+8.2 points (95% 2.9 to 13.4)** | 27, 9 |
| The tag + 3169ccba and 097dcbb1, scry | 2 | 159 | +1.8 points (95% -1.5 to 5.1) | 9, 5 |
| The trunk (all of them) | 6 | 176 | +9.5 points (95% 4.1 to 15.0) | 30, 9 |

The tag played by its own code reproduces the record exactly, so the
measurement is deterministic on this machine and the reference holds. Just in
alone moves Act 1's reach out of the build's interval (173 of 220, 78.6%). The
closing line and the scry are each not told from zero. The three parts sum to
+10.9 points against the whole's +9.5, inside the noise. Against the tag + just
in, the trunk moves +1.4 points (95% -2.5 to 5.2).

Why just in moves Act 1: an enemy that comes in during your turn no longer
hits in the enemy turn that follows. That is a cleared room's next wave, a
step's call such as Big Sal's boys, and an elite's or boss's last wave again
(5e0b7061's message). In the tag's two examples it breaks, it is 11 and 12 HP
a time.

**What this means for every check "on the anchor".** The anchor on the trunk
is the owner's content with the owner's player, on an engine where that
player gets through Act 1 8 to 10 points more often than on the build the
owner called well-tuned. Its wins stay inside the build's interval, but on the
same seeds 4 runs won that lost on the build and none the other way, which
220 seeds cannot yet tell from chance. A number read on the anchor that
depends on Act 1's difficulty carries this offset. Rule 54 is the owner's own
ruling (BRIEF 5.8), so the anchor keeps it.

## How to run it

```sh
# from yard/
node packages/content-anchor/bin/baseline.ts                      # the 220 seeds of the record, 2 threads
node packages/content-anchor/bin/baseline.ts --seeds dev:0:500    # other seeds
```

It prints each range's counts, then each share against the build's with the
difference and its interval, and exits 2 when a share falls outside. Rows go
to `packages/content-anchor/out/baseline.jsonl`, one a run, stamped with the
commit. A seed already there is not played again, so a stopped reading goes
on from where it stopped.

The tests are `packages/content-anchor/test/anchor.test.ts` (the hash, the
examples, the shipped expert's numbers, the reading) and
`baseline.soak.test.ts` (one Hard run on a worker thread).
