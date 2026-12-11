# HP-C: the balance read after you play, and the checks the next stages wait on (2026-12-10)

For the owner. You said: "I'm curious to see what you find from the balance." When you play a stop's build, the play
server records your runs. Now the harness reads them for you:

- **The moment you say you played**, `pnpm yard balance --game <id>` reads your runs, and the next stop page draws the
  same reading under "Your play". It says, in plain words and few numbers: how far each run got and where it ended;
  the cards and choices you took most and never; the one line of play that did most of your damage, with its share;
  how often a foe's move was hidden when you ended your turn, and whether you showed one again; how you did against
  the harness's reference player on your own starts; what departs from the targets. It is a reading, never a gate.
- **Your runs are read on the build you played**, even after the game has changed since. A run that no build can
  replay is said so, with what its record says of itself. Nothing is guessed.
- **The story on every stop page names every speaker.** Her Mark's page read "Someone" for 34 lines and quoted workshop
  ids like "road_kid" under the box. Each speaker is now shown by the game's own words for them ("The landlady", "The
  shift boss", "Honoria Vail"). Where the game gives none, they are shown by where they first speak ("A voice", later
  "The voice from Chalk on the Water Tower"). The ids are in a part for the maintainer, folded shut.
- **Two more of your remarks are now held by checks, not told**: an example for every promise (row L26) and text that
  says what the game does (row L52). Your remark that death restarts the run (L42) is built into the engine.

Branch `yard-hp-c`, from the trunk at 75c425f2b, with `origin/yard-trunk` merged twice (507ba8764, then d1fa4c423). The progress log is
`harness-HP-c.notes.md`.

## 1. The balance read

### What it says on your five runs of the second game

`pnpm yard balance --game delve --from <the main checkout>/yard/playtests/runlogs`, at this branch's head (after the
trunk's merge, whose content no longer replays your runs, so each run was read on the build you played: 2e351b61 for
four runs, 3842eef2 for the last; 23 s). The text as printed:

```
How far each run got
  Run 5, 2026-12-10 02:16, Hard: won.
  Run 4, 2026-12-10 01:20, Hard: won.
  Run 3, 2026-12-10 00:47, Hard: lost in Act 3 at Two Cage-Tenders, after 14 fights won.
  Run 2, 2026-12-10 00:21, Hard: lost in Act 2 at Watch on the Shelf, after nine fights won.
  Run 1, 2026-12-10 00:00, Hard: lost in Act 1 at The Great Tor, after five fights won.

What you took
  Cards you took most: Set a Prop (in four of five runs), Read the Grain (in four of five runs), Struck Lode (in four of five runs).
  Cards offered and never taken: Muffle (offered 24 times), Topple (offered 24 times), Pick (offered 20 times), Lampstone (offered 20 times).
  Between fights you chose: Forge 82 of the 111 times it was offered; an ordinary fight 33 of the 81 times it was offered;
  skip the card 24 of the 108 times it was offered; a harder fight 12 of the 19 times it was offered.

Where your damage came from
  Drive Home dealt 48% of all your damage, and 63% in run 1. The next was Struck Lode, 14%.

Moves hidden from you
  A foe's move was hidden when you ended 38% of your turns (93 of 244). Most in Two Cage-Tenders (100%), The Heat-Hungry (100%), The Kept Rooms (100%).
  A step of yours showed a move hidden before it 21 times: 20 of them as a foe fell (the order of play).

Against the reference player, on your own starts
  On the starts of your five runs, the harness's reference player won none; you went further on three, as far on one and less far on one.

Where it departs from the targets
  The first foe turn took more than 10% of your health in 26 of your 65 fights, most at Wolves at the Fold (3 of 5),
  Maren on the Salt Stair (3 of 3), The Household (3 of 3) and 8 more; the first-turn check lists a fight where 25% of its opening hands lose that much.
  51% of your 45 ordinary fights cost no health; the target: 15 to 40% of ordinary fights.
  You lost Watch on the Shelf, an ordinary fight entered above 60% health: 1 of 39 such fights; the target: at most 1%†.
  The reference player won none of the five starts of your runs on Hard, too few starts to measure and read as a sign; the target: 25% or more.
```

What it shows for the maintainer: your complaint was one card. Drive Home dealt 48% of your damage over the five runs,
63% in your first and 60% in the run with your worked-out strategy (before the merge, on this tree's build of the same
content, the reading was the same). You never took Lampstone, the game's light: 20 of the 21 times a hidden move was
shown again, a foe had fallen. The harness's reference player (the ladder's `search` rung; the second game has no
fitted run policy) lost on every one of your starts, three in Act 1. So its numbers are not yet trusted (L129).

### What was built

- `harness/stop/balance.ts`, the data shape first (`RunRead`, `FightRead`, `Offer`, `Choice`, `Reach`, `Refused`,
  `Departure`, `BalanceRead`). Each person's run of a game the shell draws is replayed through the game's engine. A new
  `visit` hook on `packages/shell/node/replay.ts` gives the reader each step's states and whole log.
- **Where the runs are**: the play server's default folder (`~/.yard/runlogs`), `playtests/runlogs` and the folders
  `yard owner-runs` reads. A run in two folders counts once, as its longest record. Only runs whose header says a person
  played are read.
- **How far, and what he took**: each fight from the core's state (its case, tier, act, health in and out, the turn it
  ended, the first foe turn's loss). Each decision between fights from the core's legal actions: the cards and relics
  offered and taken, and each choice in the game's words where it has them (a map stop's kind word, a module act's
  first word, "a harder fight" for an elite lead).
- **Damage by source**, as the log says it: a hit inside a card's play is that card's. A hit after a module's event
  about a card is that card's: the event's `about.card`, else the card its own words name (the second game's course
  says "Block 4: Pick fires" and gives no `about`). A trigger's hit is its relic's or card's, and a status's tick is the
  status's.
- **Hidden moves**: at each of his turn ends, whether a foe's intent was hidden (`EnemyView.intentHidden`). A step of
  his "showed one again" when a foe hidden before it is shown after it, still in the fight. Such a step is counted as
  the order of play when a foe fell in it. A card is named as his answer only when it was in at least half of the other
  such steps, and half again as often as in his turns at large: a card in every turn is never named.
- **The reference on his starts**: the ladder's reference rung, else its search (`harness/jobs/ladder.ts`), plays from
  each run's own start state, taken from the record (seed, difficulty, variant and profile).
- **Departures from the targets**, each in a sentence with its line: the first foe turn (`fights.first-turn-health`
  with `fights.first-turn-hands`), one-turn closes, median turns, the clean share, the dear end of a fight's cost, a
  healthy run's loss in one ordinary fight, and the reference's wins on his starts (`hard.beatable`, "too few starts to
  measure" under ten).
- **Read on the build that wrote it.** A run this tree cannot replay is read on a scratch copy of its commit
  (`run/on-build.ts copyBuild`, split out of `runOnBuild`). This tree's reading drives that build's own engine, pack,
  core, sim and ladder (`buildAt`). The copy is removed after.
- `pnpm yard balance --game <id> [--from DIR]... [--since ISO] [--no-reference] [--json]`.
- The stop page: "Your play" after "Play", in the owner's words with no id. "For the maintainer", folded shut at the
  end of the page, holds each run's id, file, build and seed, the targets by id and the folders read. Stop n reads the
  runs started since stop n-1 was reached; stop 1 reads every run. DESIGN 1.3 has both parts.
- The row B5.23-balance-read is held by the stop page's part "Your play" (`STOP_PARTS` gained it). Its carry entry is
  dropped: a stop part is not carried.

Tests: `harness/stop/test/balance.test.ts` (11). They cover scratch-game runs recorded as the shell records them,
where each ended, a run that took no card credited all to Strike, picks and shares, the reference, a planted
Blindfold game whose hidden moves are counted with none shown again, the stop page's parts, a run read on its own
build (a scratch copy of the head) and a made-up commit refused with its record's words. Also covered: damage credited
by `about`, by a module's words and by what came before, and the words for a lifted move.

Set aside:
- The first game's runs: `yard owner-runs` reads them; the balance read is for games the shell draws.
- What lifting a hidden move costs: that needs the game's own knowledge of its light. The read names the order of play,
  or a card tied to the lifts.
- A share that credits a scaler's feeders: the share is what each card's own hits dealt.
- `humanRunFolders` (owner-runs, the fight checks) does not list the play server's default folder or
  `playtests/runlogs`. The balance read lists both. Adding them to the checks would make a gate read machine-local
  runs, so they are left out there.

## 2. The speakers on the first game's page

Before (red, `harness/stop/test/speakers.test.ts`): the first game's telling had 34 lines by "Someone" (HO counted 36
before its fix for empty lines), and a note quoting ids. After: none.

A speaker the cast does not name is shown, in order of preference, by:

1. a line's own words for its speaker ("the dock boss" is written as words);
2. the scene's words over a picture of them (`shows[].as`, or the picture's `members`);
3. the game's name for them in its content (`Content.people`, `Content.enemies`);
4. else by where they first speak ("A voice", "Another voice", later "The voice from <that scene>").

On the first game, 26 speakers: 15 by the game's words and 11 by place. The second and third games have no such
speaker. The ids, how each is shown and where it is first heard are in "For the maintainer". The box carries one plain
sentence when someone is shown by place. `told.test.ts` was changed to match: a planted stranger reads "A voice".
DESIGN 1.3 is updated.

## 3. The checks the next stages wait on

At the base: 72 rows waiting, 13 of them told. Now: 69 waiting, 11 told (`pnpm yard ledger check`). This unit closed
four (three of them told). The trunk added LN70, told: "a harness check finds any one ability that is much more powerful
than the game's other abilities", pending `content.one-ability-far-stronger-census`. That is content's group, so it is
not built here. The balance read reads the same thing on his runs: Drive Home's share.

Closed here:

| Row | Decided at | Now held by | Plant | Read on |
|---|---|---|---|---|
| L26 (told) | T4, A1, A3 | `engine.promise-examples`, gate T4 A1 A3: every promise of the plan named by a test of the game; a plan with none, a promise with no test and a test naming a promise not made fail; no plan is blind | `engine.promise-unshown` | second game pass (26 promises; 27 after the trunk's T4 r3); first game, stub, map fixture, third game blind (no plan) |
| L52 | A1, A3 | `engine.text-from-data`, gate A1 A3: no card, relic or foe's move carries rules text written beside its effect | `engine.card-text-authored` | first game (208), second (40), third, stub, map fixture: pass |
| L42 (told) | A1 | the core's default (`packages/core/src/engine/encounter.ts`): a lost fight ends the run on the over screen; nothing a game declares makes a checkpoint. Its carry entry is dropped, as intake's own test asks of a row no brief or check holds | none: built in | |
| B5.23-balance-read (told) | the stop page | the stop page's part "Your play" | | part 1 |

T4's brief now prints what `engine.promise-examples` needs: the plan's promises in order, each named by its number in
a test of the game. The third game meets it at its T4.

The rows left, ordered by the next stage of a live game that decides them. Each line says why it is left and whether
it is told.

- **T4** L114 (`bold.goes-off`): not told. It is read on the reference's whole runs, per boss or elite fight, against
  `GOES_OFF`'s growth and best-turn lines, which the routes measure (another builder's) makes. T4's `mechanic.scales`
  holds what T4 can read.
- **T5** L30 (`players.first-timer-surprises`): not told; T5.md says it in its words. A first-timer's surprises are
  prose in its report. Counting them needs the report as data, a change to the play round that both live games' next
  T5 would meet mid-run.
- **T5** L46: decided by no stage (below).
- **T7** L61 (a brief line and an observation of the skin's own end-turn and energy entries): not told. The
  observation reads a game's client skin, the screen group's.
- **A1** L72: the first game's own row; its stages are done.
- **A1** L141 (`engine.one-panel-choice`): told. A choice among cards is one panel in the core by construction (the
  reward, the scry, the shop). What a game can break is how its screen draws the choice, the screen group's
  `screen.input`.
- **A1** L142 (`engine.scry-property`): told. The core holds it (`engine/scry.ts`). A check that plays two scries in a
  row needs each game's own way to play a card (a play, a row's Work), so no one check is right for every game.
- **A2** L89 (`run.job-bill`): not told. A job's result records its measured thread-hours (`bill.measuredThreadHours`)
  but no measured noise. A split-half needs each job to name its headline number, a change to every job spec.
- **A3**: B5.14-rarity, L29, L73, L35 and L44 are `content.*` checks, another builder's group; not told. B5.13-weak-caller,
  B5.14-rarity-guidelines, L21, L25, L27 and L28 are brief lines that wait on a census of the content (`content.*`);
  not told, and A3's own words say each. L34 (told) and L116 (told) are bands on the reference's whole runs with their
  picks and statuses: the ladder's records come at A5 and A6, not at A3. P3 and L122 are bands on whole runs; not
  told. L125 waits on the cap census (E3, content); not told.
- **A4**: L19, L22, L78 and L79 are `content.*`; not told. L75 (told) and L76 (told) are `content.no-clock` and
  `content.ways-through`, content's. L65, L67, L68, L69, L77 and L123 are bands on the reference's whole runs (A5, A6);
  not told. B5.14-office, B5.17-hook-swept, B5.19-elite-pay, L7 and L23 are brief lines whose observation is another
  check's print (`fights.harder-pays` prints B5.19's pay already); not told. L24 and L75-turn are the first game's.
- **A5**: L129 (`players.go-line`): not told. The go line is read against a person's run of the game, which a new
  game has at its first stop, not at A5. L120 and L130 are the first game's.
- **A6**: L49, L71, L134 and L135 are bands and lists on the ladder's whole runs, decided at A6 and F3 with those
  runs; not told. L80 (a reference read for its reasons) is a brief line with the research's tags; not told.
- **A7**: L105 (`players.front-page-surprises`): not told; as L30, for A7's first-timers.
- **G2**: B5.14-rarity-shown, L118, L119 and L143 (told) are `screen.*`, another builder's. B5.15-patterns is
  `content.affordance-census`, content's. L5 is a brief line with the parity table's lines, which `parity.screen-list`
  reads. All but L143 are not told.
- **W1**: L84 (told) and L112 (told) are `wiki.*`. The generic manual already lists the starting deck ("You start
  with"), so L112's check is one read of the built wiki; left for this unit's time. B5.26-licence waits on
  `research.credits` (T1); not told.
- **F3**: L43 (told; the newcomer on Regular over confirm seeds) and L132 (`balance.regular-generated`) are read on the
  tuned whole run. L121 is the first game's.
- **F4**: B5.11-swingier is the first game's.
- **No stage**: L16 and L41 are the first game's; B5.15-rl is below.

The two rows no stage decides:

- **L46, another model family plays** ("Codex also plays the game"). It would be held by a default in
  `harness/brief/cast.ts`: one player seat of T5, A7 and F6 is another family's. A check would read each play round's
  seats and fail a round with none, as `players.pilot` reads its pilot. The cost: building it, a seat runner that gives
  a Codex session the text game's tools (`pnpm play:session`); each round, one more player seat on the ChatGPT plan's
  quota.
- **B5.15-rl, a trained player**: whether reinforcement learning can train a model to play is "a studied question, and
  no game waits on it". It would be held by a pilot, a study rather than a check. A policy trained on the deterministic
  engine (thousands of runs a minute on the chassis) against the reference, with its learning curve measured, enters
  the ladder only after its pilot. The cost: days of building, and compute per content change (the GPU host is nearly
  idle).

## 4. The session's instruction

`.claude/skills/yard/SKILL.md` is not this unit's file. The checker merges one row into its "He says" table:

| He says he played | Run `pnpm yard balance --game <id>` at once and give him what it says, in its words: how far each run got, what he took and never took, the line of play that did most of his damage and its share, the moves hidden from him, the reference player on his own starts, what departs from the targets. It is a reading, never a gate; the next stop page draws it under "Your play". |

## For the checker

- The SKILL.md row above.
- `packages/shell/node/replay.ts`: `replayShellRun` gained an optional fourth parameter, `visit`. This counts as "what
  reads a recorded run". If the shell is another builder's in this unit, merge it with theirs.
- `games/delve/mechanics/course/port.ts`, `fired` (the second game's gameplay lane, as an ask): pass
  `about: { card, block: at }` to `emitMech`. The read then credits each fire by the card's uid, not by its words. The
  read is right without it.
- The trunk at 507ba8764 fails `pnpm typecheck` in `games/delve/client` (`table.tsx` 931 to 937). The course's op
  `follow` went in delve's T4 r3, and the client still draws it. That is the second game's graphics lane's, not this
  unit's.

## Runs at the end

From `yard/`, with TMPDIR in this unit's scratch folder, after the trunk's merge (507ba8764). The suites a fix touched
were run again after it.

| Command | Result |
|---|---|
| `pnpm typecheck` | 31 of 33 projects clean. `games/delve/client` and its test fail on the trunk itself (`table.tsx` draws the op `follow`, gone in delve's T4 r3); untouched here |
| `pnpm yard ledger check` | ok: 261 rows, 77 checks, 130 plants; 69 pending, 11 of them told |
| `vitest --config harness/test/vitest.config.ts` | 371 passed (363 at the base; promise-examples 5, text-from-data 3). After the trunk's second merge, `marks.test.ts` failed on its LN70, which carries another reading; the test now reads every row's, and passes |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed (after the `needs` fix; it failed "restates no number" before) |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` (with the stop page's) | 116 passed (balance 11, speakers 2) |
| `vitest --config packages/shell/vitest.config.ts` | 309 passed |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed, 599 s |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `pnpm game --workers 2 --game four-dollars` | ok in 352 s (fast tests 4,239 passed, 22 skipped; wiki check 360 pages) |
| `pnpm game --workers 2 --game stub`, `--game stub-map` | ok in 366 s and 392 s |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (736 s) |
