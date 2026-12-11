# HR-C, the runner: a job you hear end, a scaler's words held to its card, a short balance read (2026-12-10)

For the owner. What a new game now gets:

- **The session hears when a measuring job ends.** It used to start one and hear nothing; now it waits on it in the
  background and is told the moment it ends, with the job's last lines and the next step.
- **A card's scaling is read against its own words.** What a card says it grows with ("for each ore dug this fight")
  is what the harness measures it by. The second game's checker broke that five ways and the old check caught one; on
  the same game the new check catches each of the other four.
- **Your play, read back in a dozen lines.** On your five runs of the second game: nine lines and 149 words, where it
  was 552 words at once. The rest is one step below it. A list cut short now says what it left out: "and Struck Lode
  as often".
- **"Deck manipulation used twice beats once" is said again** to the stages that write a mechanic and its examples. No
  check reads it yet, and it no longer passes for one that does.
- **A note the maintainer writes can't pass as yours.** It was written as yours unless it said otherwise; it must say
  whose it is now, or nothing is written.

Not yet for you: two of the maintainer's notes on the Beast's run already read as yours (below), and of the checks
still waiting, none in this unit's part could be built right for every game before the next stages (below).

Branch `yard-hr-c`, cut from the trunk at 1ef5f9e4e; the progress log is `harness-HR-c.notes.md`; scratch, outside
every checkout, is `yard-hr-scratch/c/`.

## 1. A job the session is told of

`pnpm yard wait --game <id>` (`harness/cmd/wait.ts`, 420826e1a) reads the run's launched jobs from their plans
(`run/job-start.ts` `launchedJobs`), waits until one's process has exited, and prints that job's last 20 log lines
and `then: pnpm yard advance --game <id>`. With several jobs running it exits at the first and names the others; with
none it exits at once ("no job of beast is running"). Exit 0 with a result written, 1 with none (advance launches it
again), 2 for usage. It starts and stops nothing.

The job's start line, the launch's `then:` and every later `advance` while it runs print: Run `pnpm yard wait --game
<id>` in the background: it exits when the job's process has, with the job's last lines and what to run next. The
yard skill's rows, for the session:

| It prints | You do |
|---|---|
| `launch <stage> ... pnpm yard advance --game <id> --launched <stage>=job` | Run it as printed, in the foreground: it starts the job in the stage's lane, records it and returns at once. Then run `pnpm yard wait --game <id>` in the background: you are told when it exits, which is when the job's process has, and it prints the job's last lines and what to run next. Never run a job's own command yourself. |
| `<stage>'s job runs (process N ...)` | Unless a `pnpm yard wait --game <id>` of yours is running in the background, start one. |

Tests: `harness/test/job-wait.test.ts` (stand-in jobs: it returns only once the process is gone, says a job with no
result is launched again, names a second job, exits at once with none, works as a command run in the background, reads
a long log's tail), and the dry run's `job-launch.test.ts` (the `then:`, the start line, and the line a later advance
prints). Set aside: a wait inside `advance` (a job runs for hours and advance is run any time), and a notice sent by the
job itself (a job killed mid-chunk sends nothing). DESIGN 2.1 has the paragraph.

## 2. What a scaling card states, read against the card

`mechanic.scales-said` (`harness/checks/mechanic/scales-said.check.ts`, f1b90c132), a new gate of T4, row
`B5.24-scales-said`. The plan gives, for each count the defining module's `scales` names, the words a card's text says
the card grows with it (`Plan.scalesSaid` in `harness/checks/types.ts`: a phrase in any case, or a pattern). At every
tier of every card that carries module data, it fails:

- `mechanic.scales-missed`: the card's words say a count and its statement does not name it;
- `mechanic.scales-stray`: the statement names a count its words never say, or one the plan gives no words for;
- `mechanic.scales-unsaid`: cards carry module data and a statement, and the plan gives no words at all.

A card stating another count than its words say fails both of the first two. A brief's gate line says what it reads
(its `needs`). Plants: `mechanic.scales-missed`,
`mechanic.scales-other-count`, `mechanic.scales-stray`, each on any game (`plants/mechanic/scales-card.ts`), each
caught on the first game, the stub and the contract's fixture by its own fault.

**Why a new gate and not `mechanic.scales` changed.** The second game's own `games/delve/test/scales.test.ts` pins
`mechanic.scales` passing its module, and every game's tests run in every lane's `pnpm game`: a fail there would refuse
every stage end of every game until that lane mends it. `mechanic.scales` reads what it read; the new gate reads the
agreement.

**Why the card's words.** They are the one reading of a module's data that is not the statement: the module words its
cards from their data (`engine.text-from-data` holds that), and a player reads them. Set aside: a table of what each of
the module's operations reads (a second statement by the same hand, which a module would derive from the first, so the
two agree by construction and the verifier's breaks pass), and reading it from play (each module would have to credit
its hits to a card and expose its counts, the cost of the routes measure itself).

**On the second game as the trunk holds it** (read only, `yard-hr-scratch/c/scales/delve.ts`):

| Its statement | `mechanic.scales` | `mechanic.scales-said` |
|---|---|---|
| as built, the plan as it stands | pass | fail: `scales-unsaid` (its plan gives no words) |
| as built, with words read off its cards | pass | pass: 22 cards, 7 state a count |
| S01, Topple missed | pass | fail: `scales-missed` on Topple |
| S03, the ore dug for every count | pass | fail: `scales-stray` on Light the Room and Struck Lode |
| S04, the standing word changed | pass | fail: `scales-missed` and `scales-stray` on Drive Home |
| S05, the spikes' turns dropped | pass | fail: `scales-missed` on Temper, Raise the Fold, Light the Room, Struck Lode |

The words that pass on its cards today: `"course:things standing on the course": "things standing on the course"`,
`"course:ore dug this fight": "for each ore dug this fight"`, `"course:health of the walls to its left": /wall to the
left: hit .* for their health/`, `turns: "each time it fires, with no limit"`.

Not read: a card that grows and whose words never say so (its words are wrong, and nothing here reads that), and a word
changed in the statement and the plan alike (they still agree; what is stale then is the last routes result, A3's).

Found on the way, fixed with a test (red at the base, green after): `pnpm yard note --held check:<a new check>` refused
to write the row the new check names, since the registry refuses a check until its row exists. It writes the row a
check waits for alone now (`intake/apply.ts` `holderRefusal`; `intake/test/bind.test.ts`). The new rows were written by
the note tool.

## 3. The balance read

`pnpm yard balance` and the stop page's "Your play" open on a first screen (`stop/balance.ts` `balanceGlance`,
010da3c18) of at most twelve short lines: how far, what did the work and its share, what was never taken, what was
hidden, where it departs from the targets. The rest is below a rule (`---- The rest, run by run ----`) in the command
and folded on the page. Every cut list says what the cut left (`cut`, `cutWords`): a tie as "and Struck Lode as
often", the rest as "and seven more cards". The three phrases are gone: the first-turn line reads "a fight should do
that in fewer than a quarter of its starts" and, short, "11 fights took over 10% of your health on the first foe turn in
a quarter of their starts or more (target: none)"; "(the order of play)" is dropped; "too few starts to measure and read
as a sign" is "five starts are too few to be sure". "A reading, not a gate." and "the harness's" are gone from his text.

On his five recorded runs of the second game (`--from` the owner's run logs, read only):

```
Five runs on Hard: two won, three lost in Acts 3, 2 and 1.
Drive Home did 48% of your damage (63% in run 1); next, Struck Lode with 14%.
Never taken: Muffle (offered 24 times), Topple (24), Lampstone (20), Pick (20), and seven more cards.
A foe's move was hidden at 38% of your turn ends; one came into view 21 times, 20 of them as a foe fell.
Off the targets:
  11 fights took over 10% of your health on the first foe turn in a quarter of their starts or more (target: none).
  51% of your ordinary fights cost no health (target: 15 to 40% of ordinary fights).
  You lost 1 of 39 ordinary fights entered above 60% health (target: at most 1%).
  The reference player won none of your five starts on Hard (target: 25% or more; five starts are too few to be sure).
```

Below the rule: "Cards you took most: Pail of Daylight (in four of five runs), Read the Grain (in four of five runs),
Set a Prop (in four of five runs), and Struck Lode as often." The first game is not drawn by the shell and is read by
`yard owner-runs`, as before; the stub has no run of his. The skill's row "He says he played" gives him the first
screen, and the rest when he asks. Tests: `stop/test/balance-glance.test.ts` (a read built as his five runs read: at
most twelve lines of at most 120 characters, under half the words of the rest, none of the phrases, the tie said;
twelve lines held with nine targets departing), and `balance.test.ts` (the page's first screen and its fold).

## 4. L26

L26 ("Using deck manipulation twice is better than using it once.") is told while it waits on the band that measures a
second use against the first (`stack.second-use`, targets.ts), carried to T3, T4 and A1 (817ae50f0): the Beast's T4
brief, made from a scratch copy of its run, says it "told until the check `stack.second-use` is built". Why told: no
check reads that a second use of a game's deck manipulation adds to the first; a module's manipulation is the module's
data, and the lab band is not built. For scry, the core's own, it holds (below). `engine.promise-examples` holds a row
of its own, `L52-examples` ("Every promise a game's plan makes has an example among its tests that plays it and names
it", L52's quote), so its gate still holds an owner's row.

## 5. The waiting checks

Rows bound to what holds them (f721b70df): L141 ("A choice among several cards shows them all at once") and L142 ("A
second scry shows the cards the first one placed together with the new ones") are held by the core's scry
(`packages/core/src/engine/scry.ts`, rules 86 and 87), each with its example in `packages/core/test/scry.test.ts`, the
second the owner's own ("scry 3, keep two, scry 3 again shows five cards"). Their checks would have read core behaviour
that is the same for every game, which the core's tests already hold in every `pnpm game`.

Pending every-game rows now 68 (69 at the base, with L26 added back to the waiting). Those at the stages the live games
reach next, and why each stays:

| Row | Waits on | Next at | Why it stays |
|---|---|---|---|
| L89 | `run.job-bill` | T5 | A job's bill already records its cost (`yard job`: the bill before it runs, the thread-hours measured); its noise is each measure's own (a fit's split-half agreement, a reading's interval), which no runner reads for every job. |
| LN70 | `content.one-ability-far-stronger-census` | T5, A3 | HQ's, building now. |
| L61, L118, L119, L143, B5.14-rarity-shown | the shell's skin, `screen.input`, `screen.affordances` | T7, G2 | The screen checks' and the shell's, not this unit's. |
| L21, L25, L27, L28, B5.14-rarity, B5.14-rarity-guidelines | content censuses | T3, A3 | `checks/content`, not this unit's. |
| L34, L116 | `balance.always-picks`, `balance.no-dead-status` | A3 | `checks/balance`, not this unit's. |

Further off, in this unit's part: L84 and L112 (the wiki's, W1), L129 (`players.go-line`, A5), L30 and L105 (model
players' surprises), B5.17-hook-swept (`story.hook-swept`, A4: it needs the story's old hook words, which no game keeps
as data), B5.26-licence (`research.credits`, W1).

Found on the way, fixed with a test: binding a told row to a default left its carry entry, which the stage binding of
brief lines refuses (`intake/test/apply.test.ts`); the binding drops it now (`intake/apply.ts`, `carry.ts`;
`bind.test.ts`).

## 6. The two the session met at the last merges

- **A note with no `--by`** (9e4ee3bbd). `--by` defaulted to `owner`, so `harness-HP.md`'s command list wrote two
  maintainer's steps as the owner's words. There is no default now: such a note is refused, nothing is written, and
  the command is printed back whole with `--by maintainer`. Without `--mark` and `--held` a note has no row, and the
  command says so and how to give it one, as before. `yard go`'s line for an unanswered question says `--by owner`.
- **`yard back` on a maintainer's note.** The refusal now names the owner's notes placed at the stages it was asked to
  move, with the command that gives them (`--dry`), or, with none, says to take his words in through intake first. On a
  scratch copy of the Beast's run, `--to T2 --note LN32` names LN8, LN11, LN18, LN19 and LN21.

Tests red at the base and green after: `intake/test/bind.test.ts` (the refusal, the command made whole, nothing
written), `test/back.test.ts` (both refusals' words).

## For the checker

- `docs/yard/harness/X4-contract.md`, "What HJ added", after its first bullet (not this unit's file): "`mechanic.scales-said`
  (T4's gate, harness unit HR-C) reads each card's statement against its own words at every tier, by the words the
  game's plan gives each count (`Plan.scalesSaid`): a card whose words say a count states it, and states no other."
- The ledger (`harness/ledger/rows.json`): appended `B5.24-scales-said` and `L52-examples`; rebound `L26` (pending
  harness, told), `L141` and `L142` (default `packages/core/src/engine/scry.ts`). Every row by `pnpm yard note`; no
  other row touched. `harness/intake/carry.json`: L26 carried to T3, T4, A1; L141 and L142 dropped.
- `.claude/skills/yard/SKILL.md`: the job rows (section 1) and "He says he played" (section 3).

## Not built

- A check that a growing card's words say it grows (`mechanic.scales-said` reads only what the words say).
- `stack.second-use`, the band L26 waits on.
- A way to set who wrote a late note already written: the Beast's late notes hold HP's two maintainer's steps (the hard
  rooms for T3, the scenes' readings for T7, written 22:15:49) as the owner's.
- None of the open asks to the harness is in this unit's files (the core, the protocol, the routes measure, the sim, the
  worker lock): beast T3-caged, T3-zero-say, T3-card-mech, T3-routes-shape, T3-card-aim, T3-plan-about, T3-map-rules,
  T3-routes-size, T3-hand-fan, T3-played-out; delve T5-chassis-words-r6, LN70-holder, T5-moves-first-turn,
  T3-lock-sandbox, T3-filler-partners, T3-greedy-turn.

## What each live game meets

- **The second game**: its T4, after the T3 round now running, meets `mechanic.scales-said`, and fails `scales-unsaid`
  until its plan gives `scalesSaid`; the words above pass on its cards today. Its T4 brief tells it (T4.md, the gate's
  line). L26 is told at its T4 and A1; L141 and L142 are no longer told at A1 (held).
- **The Beast**: its T4 meets the same gate once its cards carry module data, and its T4 brief says L26.
- **Her Mark**: nothing it plays or prints changed; its balance read is `yard owner-runs`', as before.

## The commands, on the trunk after the merge

From the trunk checkout's `yard/`, each safe to run twice:

1. `git fetch origin`, then `git merge --no-ff origin/yard-hr-c`.
2. `pnpm typecheck`: clean but `games/delve/client` and its test, as at the trunk.
3. `pnpm yard ledger check`: `ok`.
4. Optional, to hand the second game's T4 the words that pass on its cards today:
   `pnpm yard note --game delve --by maintainer --placed T4 "The plan's scalesSaid, read off the cards as they stand: course:things standing on the course is said by 'things standing on the course', course:ore dug this fight by 'for each ore dug this fight', course:health of the walls to its left by /wall to the left: hit .* for their health/, and turns by 'each time it fires, with no limit' (yard/notes/harness-HR-c.md, section 2)."`

## Runs at the end

From `yard/`, at fb194ce2c (the trunk merged: it had not moved since 1ef5f9e4e), at 2 workers, `TMPDIR` in the scratch.
The machine's load stood between 18 and 200 (other sessions); the times are under it. Logs: `yard-hr-scratch/c/logs/`.

| Command | Result |
|---|---|
| `pnpm typecheck` | clean but `games/delve/client` and its test (`table.tsx` still draws the op `follow`), as at the trunk |
| `pnpm yard ledger check` | ok: 269 rows, 81 checks, 143 plants; 68 pending, 10 of them told |
| `vitest --config harness/test/vitest.config.ts` | 397 passed (380 at the base, `job-wait` 6, `mechanic-scales-said` 11) |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped (a first run under a load of 144 failed one file's setup; alone it passed) |
| `vitest --config harness/intake/test/vitest.config.ts` (with the stop page's) | 127 passed |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed (936 s) |
| `vitest --config harness/test/lanes-run/vitest.config.ts lanes-run.test` | 6 passed |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (1,795 s) |
| `pnpm game --workers 2 --game four-dollars` | ok in 446 s (fast tests 4,259 passed, 22 skipped; wiki check 360 pages; harness tests 397) |
| `pnpm game --workers 2 --game stub` | ok in 557 s |
| `pnpm game --workers 2 --game stub-map` | ok in 448 s |
