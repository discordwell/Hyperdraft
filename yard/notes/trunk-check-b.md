# Trunk check B: the join, checked as the owner will meet it

Checked at yard-join c49034db (2026-12-07). The brief named fb38151b; the client stage (V1, notes/variants.notes.md)
built on it to c49034db, so this check reads the merges up to fb38151b and plays the head. Nothing was fixed here and
no code changed: the fix stage owns every defect below and the merge of the trunk's three newer commits. The late
notes (owner-late-notes.md, 121 lines) were read at the start and again at the end; nothing was added between.

## Verdict

The join holds. No rule, card, relic, enemy, case, export or observation field is lost or doubled, and every test a
merge removed was renamed or replaced. Every card's text under both tunings is its mechanic. All of the owner's
standing asks hold by test, and I checked each one by eye. The two builds play to the end of Act 1 on Hard in a
browser. Each run is recorded with its tuning and replays. `pnpm game`, `pnpm gfx` and `pnpm gfx:input` are green.
The trace gate (loose) is identical.

Four defects remain. The worst is player text: on extra loose, the elite's take is described as rares, but the take
offers a power first, at whatever rarity that power has. One gate fails: the G4 screen checks' clipping gate. The
late notes held this stage to "passes except first-look", and that bar is not met.

## Defects, worst first

1. **On extra loose, the take's words say "rares", but it offers a power first** (the maintainer's ruling of
   2026-12-07, teeth-check item 1: "the take's first card is always one of the power cards ... whatever their
   rarity"). The lead's tooltip reads "Its take: A choice of 3 rares when the case closes."
   (`packages/client/src/run/LeadCard.tsx:203`). The text game's lead line reads "Reward: 30 gold, a relic, a card
   and a rare card." (`packages/core/src/run/leads.ts:498`; the comment at `:490` says this was meant: "it is still
   the take of rares the lead says it pays"). In my extra-loose run the take offered Dead to Rights [uncommon], then
   Eureka [rare] and The Fix Is In [rare]. On loose the words are true. No test reads the lead's words under extra
   loose.
2. **G4's clipping gate fails at the head.** `pnpm yard check --stage G4` passes resize-sweep, pending-choice,
   words-at-rest-fight, words-at-rest and glyphs. first-look fails as expected. clipping also fails, on 1 of 1,750
   pages: `run/expert/regular/1056017/244` at 1024x768. That page is in Act 2: a told wave of three waits at the
   door, and the third figure's hover box sits at x 1002 to 1107 of 1024. By eye, two and a half silhouettes show.
   The waiting spots are placed in the client's staging (`packages/client/src/stage/scene.ts:141`, `standersOf`).
   V1 recorded the same page before its own changes (variants.notes.md, 22:00), so V1 did not cause it.
3. **`session turns` is refused** ("unknown command"), though its usage lists it. Merge 67f75e05 joined the trunk's
   verb list (`packages/players/bin/session.ts:95`, `VERBS`, checked at `:282` before the switch) with the
   retune's `case "turns"` (`:309`), so the case is never reached. This is the retune's turn record for model
   players (BRIEF 5.13; act1-tuned.md section 5 used it). `packages/players/test/cli.test.ts` runs every other verb
   but not this one. The fix is one word, but it needs a test, so I left it to the fix stage.
4. **The run reports do not name the tuning.** `pnpm sim:runlog` replays both logs under their tunings. Its
   `<run>.report.md` header names difficulty, seed and content hash but not the tuning
   (`packages/sim/src/runlog-report.ts:66`). `summary.md` pools picks and win rates across loose and extra loose
   (`corpusOf`, `:236`), and those tunings have different card numbers and rarities. Only the human-runs reader
   (`:398`) names the tuning.

Already on a parent, one line each: the six other open items in variants.notes.md ("What is left") stand.
`loops/frames.extra-loose.jsonl` was not recorded again on the rulings' content (no loop reads it).

## Where a player would trip (not defects)

- **The fight bar marks extra loose with a lone "+" beside HARD** (`packages/client/src/shared/ui/RunBar.tsx:59`).
  By eye it reads as "HARD+", and "+" is also the upgraded-card mark. The name is only in the tooltip. V1 asked the
  owner to confirm this mark.
- **The wiki is loose's.** On extra loose, the peek's WIKI link and an enemy's "its wiki page" both open loose's
  numbers: Big Sal 50 (he is 72), the Ragman 180 (220), and rule 100's "3 rares".
- **The first Study look of a run opens with blank card pictures.** When the look first appeared, 6 of 12 sampled
  pictures were blank on extra loose and 5 on loose. They fill in a moment later. Later looks were whole.
- **Section Four (Act 2): Augie stands over the face of the trapped sandhog he digs out.** This is known.ts staging
  and outside these runs.
- The Study grid at about 1217 px goes from 6 columns to 5. Card faces keep their size (183 to 184 px wide), and
  the glide eases the move, so this is not a pop.

## (a) The merges against both parents

The merges into yard-join: 5d952be0, eaec7ac7, aa4be792, ff31f3e7, ab36434d, 302b9826, 682590df, 0244ee13,
28fe2248, 67f75e05. I computed each merge's conflicted files again with `git merge-tree`. For each conflicted file,
every line a side added since the merge base was looked up in the result, and every line the result holds more
often than either parent was listed. Each "lost" line was then read by eye. All were rewrites that carry both sides,
apart from those named below.

| merge | conflicted | read |
|---|---|---|
| 5d952be0 (core2 d4c8900f) | 33 | Bible: rules 85-87, 102, 140, 142, 145, 150 and 185 are the trunk's; 43, 53, 65, 75, 76, 96, 100, 101, 133 and 173 are the retune's; 90 and 110 are merged; change log 11.24 to 11.26 once each. rules.json matches. Rule 90 dropped core2's clause "a scry of 0 or less does nothing" (the trunk's one-panel wording replaces it). |
| eaec7ac7 (trunk 47025553) | 1 | soak.ts: both sides. |
| aa4be792 (core2 teeth) | 9 | Rule 90 is the trunk's plus teeth's sentence; scry.ts fires `scried` on an empty scry; wiki cases take the take line; the digests and the hand run were recorded again. |
| ff31f3e7, ab36434d, 302b9826 | 2, 0, 1 | soak.ts keeps `--tuning` beside the lock's slots; digests. |
| 682590df (core2 22981b76) | 1 | `site/tunings.ts` and its test left out, as the join chose (the trunk's site has no Tunings page). |
| 0244ee13 (trunk L1, D2) | 2 | soak.ts keeps `--tuning` and `--lab`; the fork meter runs Act 1. |
| 67f75e05 (trunk X1, Y1) | 7 | `--tuning`/`--variant` beside `--game` in frames, soak, coverage, trace, cli, play and session. In session.ts the verb list makes `turns` unreachable (defect 3). |

**Content at the head against both heads** (each game loaded and compared def by def):

- cards: 112, all the retune's. The six trunk cards that are gone are the retune's removals: Ahead of the Story,
  Cold Feet, Double Dealing, Elementary, Leap of Logic and Second Opinion.
- relics: 56, all the retune's.
- enemies: 40. Act 1's are the retune's. Acts 2 and 3's are the trunk's, except the Picket Captain, Benny Lusk and
  the Masked Guest, whose `upTo` went from 2 to 1 (step 1b).
- cases: 65. Ten differ from both sides, and each change is declared: six Act 2 and 3 elites gained the take
  (ruling 2), three Act 3 rooms took the Lamplighter wave, and the Long Stair and the Spur cap Hale's Shadow at 1.
- people, leads and flags: the trunk's.
- economy: the retune's, plus `powers`.
- exports: none lost. content-noir gained `eliteTake`. Core lost `scriedCard` and `scryOptions`, which the trunk's
  one-panel scry replaced.
- observation fields: none lost beyond the trunk's scry reshape and `hiddenPick`. The card choice gained `take`
  and the grant gained tier `power`.

**Tests.** I compared test titles three ways (`it`/`test`/`describe`, every test file) for every merge. No test
was lost and none doubled. The exceptions are two renames in 5d952be0 (the seed 16 hand run became seed 1, and the
Theory upgrade-face test was renamed) and the Tunings page test in 682590df (declared). No merge added a skip.

The join's own commits removed five titles, each replaced (1ffef0a3, deeff1a3, 7cfc7fd0, f7934ebf, d532c53f).
deeff1a3 also removed the client's take-title test; its file says the title is now the engine's field, which
`sim/test/elite-take.test.ts` holds. No client test checks that the title is drawn.

The skips at the head all depend on the environment (art present, LFS, platform, the revive skill). The one skipped
fast test is the sweep-tagged `lints.test.ts:99`, which belongs to the soak.

## (b) Every card's text is its mechanic, under both tunings

- **Every path extra loose sets, applied alone to loose** (153 paths: cards, relics, enemies, the loft's scene, the
  nine takes): each moves the printed text (card face, relic, intent), and each new number appears in it. None is
  silent. This is stricter than `content-noir/test/tunings.test.ts`, which I read: that test checks that each path
  exists and changes, and that each changed card's whole text differs.
- **Ten cards picked at random** (seeded) were played in the text game's own loop, the same parser, step,
  narration and screen that `pnpm play --example` uses. The setup was stated: the Ledger Cage, Hard, extra loose
  (Ragman 242). Each face showed extra loose's number and the engine did it:

| card | loose | the face on extra loose | the engine |
|---|---|---|---|
| Combination | 4 a card | "Deal 5 damage once for each card you played this turn"; after a Jab: "Deal 5 damage." | 5 |
| Case File+ | draw 2 | "Draw 3 cards." | drew 3 |
| The Long Con+ | 3 Bleeding | "apply 4 Bleeding to all enemies" | 4 on all three at turn 2 |
| Twist the Knife | 2, 4 + 2 each | "Apply 3 Bleeding. Deal 13 damage." | 3 Bleeding, 13 |
| Theory | 3 a hit | "Deal 4 damage 5 times." | 5 x 4 |
| Sucker Punch | 3 twice | "Apply 1 Exposed. Deal 4 damage 3 times." | 1 Exposed, 3 x 4 |
| Haymaker | 15 + 2 a Grit | after Knuckle Up ("Gain 3 Grit."): "Deal 27 damage." | 27 |
| Get Under His Skin+ | 3 and 2 | "Apply 4 Exposed and 2 Shaken." | 4 and 2 |
| Telegraphed+ | window 3 | "If your window holds 2 or more cards, deal 6 damage twice." (window 2) | 4 x 6 |
| Case Board | window 3 | "If your window holds 2 or more cards, your spend limit is 1 higher." | limit 2 to 3 |

- **In the client**, across both browser runs, the numbers of 1,445 hand and reward faces in the page were checked
  against the observation's face under the run's tuning: 0 mismatches. A right-click on extra loose shows extra
  loose's upgrade (Knuckle Up+ "Gain 3 → 4 Grit", Exhaust struck; Inside Man+ 7 → 10 Block). Study's look on extra
  loose shows the starters' bigger upgrades (Jab 6 → 12, Duck 5 → 10, Rough Up 9 → 14 and 1 → 3, Snoop scry 3 → 5
  and draw 2, Case File 2 → 3).

## (c) The owner's standing asks on the joined build

| ask | by test | by eye |
|---|---|---|
| One-panel scry that stacks | core scry tests; `scry.spec` (12) | The second scry shows the 2 placed cards and the 2 new ones at once, with the discard tray at 0 |
| Staged cards survive a scry | `scry.spec:385`; `staging-choices.test` | Jab and Duck stay staged through a scry and a topdeck choice |
| Rarity by frame | `rarity.spec` (4 sheets); `variants.test` (a moved rarity) | Uncommons in a blue frame with a diamond, the boss's rares in gold with a star, commons plain (extra loose's rewards) |
| Every enemy's pattern, on hover and in the wiki | `patterns.spec`; the wiki build's pattern check (in `pnpm game`) | Hovering the Gate Bull shows "REPEATS [shield] > [club]" and "its wiki page" |
| The just-in mark | `truth.test`, `plan.spec` | Big Sal comes in outlined, his chip grey with the hat, and the heart tag leaves him out |
| Graceful resizing | the resize sweep, 14 screens with 3 plants caught; `resize.spec` | Reward cards grow from 221 to 257 px wide in even 4 to 5 px steps from 1200 to 1280 px, then hold; Study faces are continuous |
| Look before you spend | `peek.spec` | Study opens "LOOKING" with BACK; the first upgrade takes the day ("DAY TAKEN") |
| Right-click shows the upgraded face, extra loose's under extra loose | `peek.spec` | Yes (see (b)) |
| The late notes' three faults | resize-sweep, pending-choice and words-at-rest-fight all pass in G4 | Reward and Study do not pop at 1280 (above); the Act 3 day-11 case file shows "Follow the ringed lead today." at rest at 1280 and 1024, and the closed FOLLOW is described by it; a topdeck choice over a hand of 8 at 1024x768 folds IN PLAY into "+1 MORE" |

## (d) The two builds, played to the end of Act 1 on Hard

I built the client with the final B art (471 real pictures, 0 stand-ins) and served it with the play server on port
4883. I played at 1440x900 in Chromium's GPU mode, starting at the game page, not the play page's variant link.
NEW RUN opened on LOOSE both times. For the second run I pressed EXTRA LOOSE, then HARD.

The expert bot (t2) chose each action from the page's save, and the driver pressed the real controls: the hand,
aim, spend and END TURN, the case file's FOLLOW, and Study and the Fence through their looks. There were no test
hooks, so the page recorded each run as a player's. One choice was mine: when a card reward offered one of the
five powers, the driver took it (a strong player's line, BRIEF 5.10). I read the screenshots by eye.

| | loose | extra loose |
|---|---|---|
| seed | 1130700159 | 909667439 |
| result | Act 2 reached, 68/70 | Act 2 reached, 66/70 |
| page title | Four Dollars · c49034db-dirty | Four Dollars · Extra loose · c49034db-dirty |
| page errors | none | none |
| Big Sal (day 10, forced) | 55 HP; 12 turns, -6 | 80 HP; 10 turns, -22 |
| powers offered | On the Payroll (rare) in Sal's card; The Long Con in his take | none in eight ordinary offers or the Fence; Dead to Rights [uncommon] first in Sal's take (the bot would have skipped it) |
| power played | The Long Con, boss turn 1 | Dead to Rights, boss turn 2 |
| the boss | Ragman 198; 8 turns, -10, best turn 43 | Ragman 242; 8 turns, -15, best turn 55 |
| the loft's interest | +1 Grit a turn after the 5-turn clock | +2 a turn after the clock |
| face checks | 633, 0 off | 812, 0 off |

**How it played against the retune's notes.**

- *Numbers on screen match.* Every face matched. The Ragman's 198 and 242, Big Sal's 55 and 80, and the loft's
  1 and 2 match tune-extra-loose's table with Hard's growth.
- *Extra loose's spike arrives through the take, as the ruling meant.* In this run no ordinary reward offered a
  power. The power first came on day 10 and was first drawn at the boss. That is one run on the side of the 33% of
  expert runs (notes: 67% play one before the boss) that do not play one first.
- *Loose was not tight in this pair.* Big Sal gave two powers on day 10, so loose's boss was as short as extra
  loose's (8 turns each). The notes' expert takes 11.5 turns on loose. One run cannot carry the claimed gap.
- *Extra loose's Studies are the felt difference.* Each upgrade doubles a starter. Big Sal at 80 HP is the one
  real cost (-22): he outlasted a fixer deck that had not spiked. That fits act1-tuned.md ("Elites are not a risk a
  strong player chooses").
- *Both runs were comfortable on Hard.* Neither went below 49/70. Ordinary cases cost 0 to 8 HP and closed in 2 to
  4 turns.

**Recorded and replays.** Four logs landed in the server's `--logs` folder (outside git): the two above and two
early tries that stopped on day 2, before the driver could follow a lead. The extra-loose header names
`setup.tuning: "extra-loose"` and content 585e4441. Loose names no tuning (the default, by design: tunings.test
"under the default writes nothing new") and content 6e7f6337. `pnpm sim:runlog <folder> --bot none`: 4 runs read,
389 decisions, 0 refused.

## (e) The loops at c49034db

- `pnpm game --workers 4`: green in 130 s. Fast tests: 188 files, 3,493 passed, 1 skipped (the sweep). Harness: 83.
  Shapes: 57. Intake: 60. Screen checks: 42. Story: 36 (1 skipped without the art run). Art check: 14 (10 skipped
  without the art). Play server: 7. Every tsc passes. `yard ledger check` is ok.
- The trace gate, loose (`node packages/sim/bin/trace.ts --workers 2`, no `--write`): 101 items, 0 differ (760 s).
  I did not run extra loose's gate, which takes about an hour.
- `pnpm gfx --workers 3` on 4883 with final/B: green in 335 s. 350 frames, 701 pictures, 0 failing. Facts: 1,750
  pages, 0 mismatches, 6 of 6 plants shown. Drawn: 20 passed. Client unit tests passed. 27 known.ts findings were
  not seen in any frame; the loop lists them to be cut if their causes are fixed.
- `pnpm gfx:input` on 4883: green in 266 s, 164 passed. The resize sweep is ok on 14 screens.
- `pnpm yard check --stage G4`: first-look and clipping fail (defect 2). I removed the verdict file the check wrote.
- origin/yard-trunk moved 3 commits since the join (90876505, 9a9be635 and da35a63b: delve's start and the
  harness's push guard). They are not merged here; the late notes leave that merge to the fix stage. yard-core2 is
  fully merged.
- Every browser and server I started is closed. The two audio files a build re-dates stay uncommitted, as before.
