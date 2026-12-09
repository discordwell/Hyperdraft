# Harness HH-A: the HG check's list

2026-12-09. Branch `yard-hh-a`, cut from the trunk at `767f176e6`; HH-B works the shell's asks beside it on
`yard-hh-b` (the two merge with no conflict). The goal: close what the independent check of HG
(`harness-HG-check.md`) proved still wrong on the real path, so the second game's slice (T7) is gated on what it did
and nothing else. The harness names no game. Running notes: `harness-HH-a.notes.md`.

## For the checker

1. **The gate records again (finding 1).** Once this branch is on the trunk, a stage's gate builds the client from the
   lane's tree and makes again any frame facts, resize sweep or whole-game record that are not that tree's, before it
   reads them. T7's next gate will do this: the lane's records are of walker `57cd2312ceba` and HG's is `5ff0a7448fd2`.
   On the real records this took 2 min 28 s and every screen gate read 245 pages. No `--regate` is needed for it.
2. **A gate whose screen checks examined nothing opens no round.** It halts the run as the machine halt does, with the
   reason and the command `pnpm yard advance --game <id> --regate <stage> --why "<what mended the records>"`.
3. **Lines in files this unit does not own.**
   - The first game's voice page (`docs/yard/noir/words/VOICE.md`, on the words lane's `yard-words`) needs its
     `## Period and trade` section. The text calibrated here:
     ```
     ## Period and trade

     Harrow, a port city on a lake, in 1931: a private detective who was a policeman, among laundresses, landladies,
     hobos, railroad police, loan sharks, moneylenders and pawnbrokers.

     - yard bull, bull
     - fella
     - jungle
     - fence
     - flatfoot
     - on account
     - homburg
     - paddy wagon, wagon
     - dick
     - goon
     - the boys
     - road kid
     - gumshoe
     - bum
     ```
   - The second game has no voice page (`docs/yard/delve/words/VOICE.md`). Until it has one, its readers are told the
     game does not state its period, and its own words are held to no list. The cold read's route says so in its
     "not read" note, which shows on the stop page. File an ask to delve's words lane to write the page, with its
     `## Period and trade` section; T2.synthesis now asks for it, but delve's story stage is past.
4. **Asks.** HH-A answers none of the nine asks open to the harness. Those are the shell's asks, and HH-B answers
   them. `harness-HG.md`'s table now names each with its HH-B commit.

## What was built

### 1. The gate reads records of the tree it gates (finding 1)

**Reproduced first.** In a scratch worktree I used the lane's T7 r2 head `bee566043` with the trunk `767f176e6`
merged. I copied the lane's own records into it read-only: facts of walker `57cd2312ceba`, facts and sweep of build
`1f3da04e02cc`. Then I ran `yard check --stage T7 --game delve`. Every screen gate, `screen.truth` with them, failed
with "examined 0 ... the facts were read by walker 57cd2312ceba, the facts module is now 5ff0a7448fd2", and
`screen.resize-sweep` passed on the pre-merge build. This is the check's part 1.

**The mend, at the cause.**

- Each check now names the records it reads (`Check.reads`: `facts`, `resize`, `whole`). The registry refuses a
  `screen.*` check that names none, so a new screen check cannot slip past the gate's record step.
- `yard check --record` is what the lane's gate runs (`run/stage.ts gateInLane`), and `harness/run/records.ts`
  does the work:
  - It builds the client from the tree.
  - It holds each record the selected checks name to that build and to the tree's facts module.
  - It makes again each one that is not this tree's: facts without the walker's plants, then the sweep, then
    `loops/whole.ts`, using `loops/client.ts recordPlans`.
  - A failed step runs once more.
  - Its browser serves on a port that is free when the gate starts.
  - It says what it found and did in the gate's log.
- A client that does not build is the stage's own defect: a gate of its own, `run.records`.
- A check whose record still cannot be made is not run. Its verdict is "nothing examined: <why>"
  (`verdict.ts NOTHING_EXAMINED`), never "under its least". `state.ts afterGate` treats such a gate as no defect:
  - When it fails alone, the stage holds at its gate (`RECORDS_HOLD`) and the run halts as for the machine, with the
    regate line.
  - Beside a gate that found a defect, the fix round is for that defect alone.
- DESIGN 2.3, 2.6 and 2.8 say so.

**Proved.**

| Case | How |
|---|---|
| The real records, gated with `--record` | The gate built delve (`226bda76d305`), found the facts and the sweep of build `1f3da04e02cc`, and made them again (facts 98.7 s, sweep 87.3 s). Every screen gate passed on 245 pages, and the sweep on 6 screens. The second run, on a port the gate found free: 65.5 s and 79.0 s, 2 min 28 s in all. |
| A machine fault on the real path | My first try ran on a port another worker's graphics loop held. Both steps failed twice. Every screen gate read "nothing examined ... EADDRINUSE", and none read as a defect. That is why the gate now picks a free port. |
| Plants: older walker, build before the merge, fresh records, a step that fails once, one that fails twice, a client that does not build, no record named | `harness/test/records.test.ts`, on a scratch root for the fixture game, with the loops' steps stood in for. |
| `yard check` does not run a check on another walker's facts, and runs it on the tree's | The same file, through `main` with `--root`. |
| No fix round, the regate merges | The same file (`afterGate`), and `lanes-run/machine-halt.test.ts` through `advance`: a gate that examined nothing halts, and the regate merges with no round spent. A gate beside it that found a defect still opens its fix round. |
| A screen check that names no record | `harness/test/registry.test.ts`. |

**Found on the way.** The shell's build writes the commit into the bundle, with `-dirty` when the tree has changes
(`packages/shell/vite.config.ts buildCommit`). So every commit makes a new build id. This explains the check's open
note, where the same source gave `0b6e873ee930` and `e962c87c5f4c`: one tree was dirty and the other clean. It also
means a gate after any merge makes the records again, which costs about 2.5 min at T7. That is correct but slow. A
build id that leaves the commit out would let an unchanged client keep its records. This unit does not do that.

### 2. An open item waits on an ask only when it is about the ask (finding 5)

The rule (`state.ts waitsOf`):

- **Forms read.** An item names an ask:
  - in its `ask` field, which takes one id or a list (`ITEMS.ask` is a list in the nine shapes, from
    `brief/common.js`);
  - in its words, in the forms fixers write: "ask <id>", backticks, parentheses, a list, after "waiting on", or a
    bare id that is filed.
- **When it waits.** An item waits only when it is about its asks alone: the fixer put their ids in `ask`, or every
  part of its words (split at ";") names one. It waits while every ask it names is open. Once one is answered, the
  item goes round, since the stage can now act on it.
- **Never filed.** An id in `ask` or "ask <id>" that was never filed still fails the round.
- **The fixer's side.** The FIX duty and the brief's `open` line say: one defect an item, every id in `ask`, and
  nothing of the fixer's own in it.

**Held by** `harness/test/open-asks.test.ts`, on the fixers' own T7 items word for word:

- r1's waiting items wait and its own defects go round.
- r2's three waiting items are listed. The band item and the passing-mention case ("the holds in beats.tsx are long;
  the shell's share is `T7-off-pace`") open the round.
- The brief's three original cases are unchanged.

**What it cannot tell.** An own defect written as its own sentence inside an item that names an ask, with no ";"
between, is read as waiting. Elaborating sentences ("Browsers break around an inline svg ... Waiting on ask
T7-glyph-break.") look the same to a rule. The field and the duty's "one defect an item" carry the rest.

### 3. The guards the trim took (finding 4)

| Text | Back, within 500 words |
|---|---|
| F6 | "Nothing new is built."; "A fix that would move a band is not made: it is listed"; the frozen seeds "never drawn again" (lost to the same trim, not in the check's list); "Your results fire one way only" (the same) |
| J1 | "It builds nothing new." |
| T7 | "never from another game's"; a picture "checked before use" (the same) |
| W1 | "one page of every card with its picture and text" (the same) |
| F5 | "the all-cards page" (the same) |
| A4 | draft numbers "marked draft" (the same) |

I read every text HG changed against `7be0fcdf0`. The rest of the cuts are rewordings, or HG-C's deliberate removal
of word budgets (BRIEF 5.21). `brief/test/stage-texts.test.ts` holds each guard. Every text is 500 words or fewer
and passes the briefs suite (74).

### 4. The cold read keeps a game's own way of talking (finding 3)

- **A game's voice page.** It lives at `<docs>/words/VOICE.md`, and its section `## Period and trade` says the
  period and the trades in a sentence and lists their words (`readers/voice.ts`). WORDS.md describes it, and
  T2.synthesis writes it.
- **The readers.** Each reader is told the period and trade. Questions 1 and 2 say that period or trade talk in what
  a person says or in a name is no fault when the sentence around it is one a person would say, and that such a word
  is not one the reader must know first. Question 3 is unchanged.
- **The grading.** `gradeLine` never counts a voice word against a story line or a name. A reader who cannot tell
  what the line means still fails it.
- **The game's own words.** Every line is read; the one-in-three label sample is gone. The rule comes first
  (`ruleFault`): a button, label, note or hover that holds a voice word fails, and no reader is asked it.
  - A name the line quotes keeps its word: "The Jungle Under the Viaduct gets one more enemy." passes.
  - A label that is only a period word fails, whether "THE FENCE" or "Yard Bull".
- **Names on the route.** Every `name` and `title` in the content, and the story's people and scenes, are names. A
  page's words that are a name are read as a name, so an enemy's plate is no longer a label held to the rule, and the
  plate teaches the word to later lines. Calibration's census route reads enemy, step, room, relic, person and intent
  names.
- **Seating.** "The yard bull ran him off the freight, so he walked the rest." is now a known-good line. Every reader
  must pass it to be seated. `words-known.md` carries the reference's period and trade.
- **Plant.** `words.cold-read-period-button`: "Yard Bull" as a button fails by rule, and the enemy named Yard Bull
  and the man's line beside it pass. More tests are in `readers/test/words.test.ts`. The screen and readers suite
  passes (173).

**Calibrated again.** I used `harness/readers/words-calibrate.ts` on `origin/yard-words` at `b0e154d41`, with its
period names restored: census, `words.json`, and the opening before and after. I used seed 7 and 30 pairs, as the
check did, with the voice section above. Seated: opus, codex (gpt-6.2-sol) and sonnet. Each passed the yard-bull
known-good line and failed the three plants.

| | HG-C | HG check | HH-A |
|---|---|---|---|
| Opening before: lines failed | 11 of 30 | 8 of 30 | 12 of 33 |
| Opening after | 1 of 20 | 1 of 20 | 1 of 23 |
| Pairs before | 14 of 60 | 9 of 30 | 11 of 30 |
| Pairs after | 5 of 60 | 5 of 30 | 4 of 30 |
| Before failed and after read / both read / both failed / before read and after failed | 10 / 45 / 4 / 1 | 7 / 18 / 2 / 3 | 10 / 16 / 1 / 3 |

The opening has three more lines on each side because names are now on the route.

The check's three cases, as plants, read by the panel:

| Case | Expected | Result |
|---|---|---|
| The yard-bull line in Augie's mouth, mid Act 1 | reads | Reads, 3 of 3. No reader named "yard bull" as unknown. The check saw 2 of 3 fail it. |
| "Yard Bull" as a button's label | fails | Fails by rule, and every reader also says nobody would put it that way. The check saw 2 of 3 pass it. |
| "Yard Bull" as an enemy's name | reads | Reads, 3 of 3. Two readers named it unknown, and the grading excuses a period word in a name. |

**What the failed lines are.** In 357 answers outside calibration, no reader named a period word as unknown in a
story line. The new side's failures are these:

- On the ear: "One lead or one day off a day."
- On meaning: "Hold still, Sloane. That's so you come back out." and "A League lamp was lit on your landing. ...".
- On "spend": "Drag a card here to spend it instead of playing it."
- On "Ambrose Hale": the route showed only "Hale". This is the check's known false fault, which this unit leaves.

**What F5 and F6 now tell a fixer.** A line fails because a person would not say it or a newcomer cannot follow it,
never for a period or trade word alone. A failed line is said again as its speaker would, keeping those words, or it
is cut. The owner's lines stay. WORDS.md "How a line is judged" says the same, and so does its table of stages.

### 5. HG's table (finding 6)

`harness-HG.md` names the six asks its table missed. `T7-play-flash-seed` was answered in effect by HG's play plan.
The five shell asks HG did not answer: HH-B answers each on `yard-hh-b`, and the table names the commit.

## Runs at the head

Two workers at most, one browser at a time, on ports 4893 and free ephemeral ones.

| Suite | Result |
|---|---|
| `tsc -p harness`; `pnpm typecheck` | Clean; 27 projects clean |
| Unit (`harness/test`) | 251 |
| Stage | 49 |
| Lanes-run | 15 |
| Machine | 42 |
| Briefs and shapes | 74 |
| Screen and readers | 173 |
| Shell | 237 |
| Contract | 96 |
| Dry run | 28 of 28 |
| `pnpm full --game stub` | Green: 4 runs won by gesture, each record replayed, 3 plants caught, 104 s |

## The first game

No file under `yard/packages`, `yard/games` or `yard/tools` changed (`git diff 767f176e6..HEAD` on those paths is
empty), so its text, its play and what it draws come from the same code as before. The text digest and the trace gate
were not run again for that reason; they would show the same 100 lines HG showed.

`pnpm game --game four-dollars --workers 2` first ran with 2 of 38 steps failing:

- The harness tests, on a test of mine that named a live game. Fixed.
- The art check tests, on the three accepted screens, which were LFS pointer files in this worktree. Pulled.

The second run passed all 38 steps in 282 s. It included the fast tests (4015, with 22 skipped), the harness tests
(251), the screen check tests (173), the briefs (74), the wiki check's 360 pages, the ledger and the art check tests
(47).

## Open

- **Builds after a merge.** The build id changes with every commit, so a gate after a merge always makes the
  records again (above).
- **Ask forms.** A rule over an item's words cannot split an own defect that a fixer wrote as its own sentence beside
  an ask's (2, above).
- **The second game's voice page** does not exist yet (For the checker, 3).
- **Names the route does not hold.** A name the route shows only in part ("Hale" before "Ambrose Hale") still fails
  as unknown.
