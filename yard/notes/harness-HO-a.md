# HO-A: the runner (2026-12-10)

For the owner, BRIEF 5.27: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." HN left one hole open: what you say during the
next game reached the game after it only once a harness unit built a check for it. This unit closes that, shows you
the story plainly at every stop, holds your first play to a pictured intro, makes the runner wait for its own jobs,
and tells every stage what 5.18 asked. Branch `yard-ho-a`, with `origin/yard-trunk` merged at 7884fe9c8. Progress log:
`harness-HO-a.notes.md`.

## What changes for you

- **What you say now reaches the next game at once.** A remark of yours that is every game's is told, in its sentence
  and with your words, in the briefs of the stages it bears on, from the next stage launched, in this game and every
  later one, until a check holds it. The check it waits for is still named, so the harness still knows what is
  unbuilt. Twelve of your earlier remarks that waited untold are told now where they are decided.
- **The story, as it is told, on every stop's page.** The hook, each act under its own card's words, every line in the
  order a run plays it with who says it, and each ending, in a box you can write over. A line you worded is marked as
  yours. A game with no lines yet says so in one sentence.
- **Your first play opens on a pictured intro.** The slice's intro is two or three pictured screens; a picture not made
  yet is drawn as its stand-in there, and the theme page names each one. This needs one line in a check that is not
  this unit's (below).
- **A job runs and is read by the runner.** No round is spent again on the job's own launcher shell.
- **5.18 is told to every seat**: a gap in the harness that holds up a stage is an ask to the harness, never done by
  hand. The balance read you asked for after playing (5.23) is told to the tuning stages until the stop page writes it.
- **The trunk's ledger had lost six of HN's bindings** while this unit ran: a note's row written from a stale copy put
  LN22, L20, L54, L103, L110 and B5.14-office back as they were before HN. They are restored, and the ledger check now
  fails a row put back to waiting on the check that holds it.

## 1. A kept remark is told to the next game at once

**The cause** (HN check, named-not-fixed 1). `intake/rules.ts bind()` held every mark but an example and a direction
pending on a check not yet written, and a brief prints no such row. Reproduced first as a test,
`intake/test/next-game.test.ts`: an every-game remark filed for scratch game `alpha` through `pnpm yard note apply` was
in none of scratch game `beta`'s G2 and T7 briefs (red, 3 of 4 failing at 8f2387e13^).

**The data shape.** A row that waits and is told meanwhile is still a pending row; its holder carries the line:

```ts
| { readonly kind: "pending"; readonly unit: string; readonly then: string; readonly told?: string }
```

`carry.json` says which stages' briefs carry it, as for a brief line. Every reader of a pending row (the ledger check,
its asks to the harness, `ready`, the census of what a new game is not told, the marks page) is unchanged, so the
check it waits for stays named and listed. Set aside, in DESIGN 1.5 "Told while it waits": a brief holder whose
observation names the census (drops off the pending list), a pending holder whose `then` is the line (loses the
check), a new holder kind (a second spelling of "waits on a check" in every reader), and the rule marked told only by
its `carry.json` entry (a missing entry means every stage for a brief line).

**What does what now.**

- Intake (`rules.ts`) writes `told` as the remark's rule and carries it to the reading's stages. A reading that names
  no stage for a remark that tells (every mark but a direction and a question) is refused at the boundary
  (`judge.ts parseReading`) with the list of stages to give; the judge's prompt says why. Inferring stages from the
  mark was set aside: a mark says how strongly a remark binds, not where its work is.
- `yard note` (`apply.ts bindRow`, `toldWhileWaiting`, `carryOf`) tells a new row held pending on a check or a default
  its rule, carried to `--carry`, else to the stage `--placed` names; with neither it is refused before the note is
  written. `--held "pending:<unit> | then:<what> | told:<line>"` gives a line of its own (`ledger/held.ts`).
- The brief (`brief/generate.ts`) reads `carry.json` through its index and prints the line with what it waits for
  and your words, or where they are when they hold a number. A row the stage's checks print already is not said again
  (`brief/test/carried.test.ts` holds that no brief names a row twice). Once a check is bound, its stages print the row
  as they print every checked row, and the line stays where it was carried and the check does not run, naming the check.
- `pnpm yard ledger check` prints how many pending rows are told meanwhile, and fails a told row that `carry.json`
  carries nowhere. The stop page's Not measured counts told rows beside the rows held by prose alone.

**Proof, as tests that stay** (`intake/test/next-game.test.ts`): through intake and through `pnpm yard note`, a remark
filed for `alpha` is in every seat's brief of `beta`'s G2 and T7 first rounds, rule and quote, and in none of A3's; a
remark with its reason (alone) is in none of `beta`'s briefs; a remark naming no stage is refused through both, with
the ledger byte for byte as it was.

**The migration** (`yard/notes/ho-a/told.ts`, run twice, the second changed nothing; `--check` exits 0): HN's 48
every-game rows that waited, each read against the texts of the stages that decide it.

| Rows | What became of them |
|---|---|
| L26 (T3), L34 (A3), L42 (T2 T3), L43 (F3), L75 (T2 T3), L76 (T3), L84 (W1), L112 (W1), L116 (A3), L141 (A1), L142 (A1), L143 (G2 G4) | Told now, at the stages named: no text of a stage that decides them says them. The script's table gives each one's reason and the stages whose text says it already (left out, so no brief says it twice). |
| L19, L22, L29, L30, L35, L44, L49, L52, L65, L67, L68, L69, L71, L73, L77, L78, L79, L89, L105, L114, L118, L119, L122, L123, L125, L129, L132, L134, L135, P3, B5.14-rarity, B5.14-rarity-shown, B5.15-patterns | Said already by the texts of the stages that decide them (A3.draft, A4, A6, F3, G2, W1, A1, A2, A5, T3.draft, T5, A7). Left as they are. |
| L46, B5.15-rl | No stage decides them: the cast (a model family) and a study. Left waiting. |
| B5.22-story-shown | Bound (part 2). |

**Room.** No stage text is over 500 words (T7 at 499). The first-round briefs of a scratch new game, the longest seat
of each stage, at the base (b6362b032) and at the head, by `yard-ho-scratch/a/tools/briefs.ts` (HN's tool). Every
brief grew two lines for head.md's new Asks sentence (part 5); the rest is the told lines.

| Stage | Lines | Owner rows | Carried lines | | Stage | Lines | Owner rows | Carried lines |
|---|---|---|---|---|---|---|---|---|
| T1 | 121 → 123 | 3 → 3 | 6 → 6 | | A6 | 162 → 165 | 15 → 15 | 11 → 12 |
| T2 | 137 → 141 | 13 → 13 | 11 → 13 | | A7 | 135 → 137 | 8 → 8 | 3 → 3 |
| T6 | 128 → 130 | 3 → 3 | 6 → 6 | | G1 | 134 → 136 | 3 → 3 | 2 → 2 |
| T3 | 125 → 131 | 3 → 3 | 12 → 16 | | G2 | 145 → 148 | 12 → 12 | 5 → 6 |
| T4 | 112 → 114 | 4 → 4 | 2 → 2 | | G3 | 144 → 146 | 6 → 6 | 2 → 2 |
| T5 | 111 → 113 | 1 → 1 | 1 → 1 | | G4 | 156 → 159 | 16 → 16 | 5 → 6 |
| T7 | 139 → 141 | 13 → 13 | 4 → 4 | | G5 | 118 → 120 | 1 → 1 | 1 → 1 |
| A1 | 131 → 135 | 3 → 3 | 2 → 4 | | W1 | 141 → 145 | 5 → 5 | 3 → 5 |
| A2 | 120 → 122 | 1 → 1 | 2 → 2 | | J1 | 158 → 160 | 21 → 21 | 1 → 1 |
| A3 | 153 → 157 | 7 → 7 | 11 → 13 | | F1 | 184 → 186 | 36 → 36 | 10 → 10 |
| A4 | 158 → 160 | 22 → 22 | 13 → 13 | | F2, F3 | 123 → 125, 155 → 159 | 2 → 2, 17 → 17 | 2 → 2, 10 → 12 |
| A5 | 129 → 131 | 3 → 3 | 2 → 2 | | F4 to F7 | 122 → 124, 137 → 139, 153 → 155, 124 → 126 | unchanged | unchanged |

## 2. The story, shown plainly (BRIEF 5.22)

`harness/stop/story.ts` `toldOf` tells the story from what every game declares: the manifest's title and hook, the
bible (`yard/games/<id>/bible/story.ts`: its cast, scenes and seams) and the lines you worded
(`bible/owner-words.json`, WORDS.md rule 10). Each act opens on its card's words ("Act Two: The Offices"); its scenes
follow in the order a run plays them, each line with the speaker's name (the narration plain), and a scene a run may
not see says so in plain words: "one of three a run sees", "if you take it", "on Hard", "after <the scene it follows>".
Then how it ends. No key, slot or workshop word is in it; a line by someone the cast does not name is written
"Someone" and said under the box. The page (`stop/page.ts`) gives it as a text box at every stop, after the story's
head, the one page, the screens and the marks page, under "Write over any line you want worded another way. A line you
word is yours, and it stays." (the first game's page, `docs/yard/noir/words/owner-lines.md`). Read on the third game's
live bible, read only, it tells the Beast's Act 1 from "Ninety-Nine" on in its own words.

`B5.22-story-shown` is bound: `default:harness/stop/story.ts`, proved by `stop/test/told.test.ts` on a planted bible
(two acts and a card between them, a scene of two a run sees one of, one taken or not, one on Hard, a line you worded,
a line by someone the cast does not name, an ending): every line in order with its speaker, nothing of the workshop,
the stranger said apart, the box on stops 1 and 2, and one sentence for a game with no bible and for one with no lines.
DESIGN 1.3 says it.

## 3. The slice is held to its pictured intro

- **T7's text** (`stages/T7.md`, 499 words) now says the intro is two or three screens (`Intro.screens`), each a
  picture and a line or two, and that a picture not made yet is drawn as its stand-in, which the stop page names. Its
  guarded words ("this game's own documents and never from another game's", "checked before use") are kept.
- **The stop page names the stand-ins** (`stop/read.ts introOf`, from the recorded frames' intro facts): "The intro's 3
  screens draw one picture not made yet as a stand-in: screen 2 (panel/town)." or "... are drawn with the game's own
  pictures." `stop/test/intro.test.ts`, on the stub's facts planted with and without a stand-in.
- **The gate itself is one line in a file not mine**, for the checker: in
  `yard/harness/checks/screen/intro-pictured.check.ts`, `stages: ["G4", "J1", "F1", "F6"]` becomes
  `stages: ["T7", "G4", "J1", "F1", "F6"]`. It reads the number of screens only, never their pictures, so a slice of
  stand-ins passes it; each picture stays `screen.intro-read`'s from G4. T7's brief then prints the check's `needs` in
  its gate part. DESIGN 7.4's table has the row.

## 4. Who waits for a job (delve's ask T6-job-launcher)

**Picked: the runner.** The launch step writes the job's plan beside its result file
(`results/<stage>/r<n>/p<part>.job.json`: the lane's `yard/` folder, the lane's own `harness/bin/yard.ts job ...`, the
result, the log). The launch line is now `pnpm yard advance --game <id> --launched <stage>=job`; that command starts
the job itself (`cmd/advance.ts startJobs`, `run/job-start.ts`), with no shell, in a process group of its own that
outlives it, and records its process id in the plan. Run twice while the job runs, it starts nothing. `advance` reads
the result only once that process has exited (waiting up to 15 seconds for one finishing), so nothing of the job is in
the lane when the stage is gated; a job whose process ended with no result is put back to ready, with a journal row
naming its log, and launched again (it continues from its chunks). A run id given for a job's part is refused, as
`=job` already is for a workflow's (kept, with its dry-run test). Set aside: `advance` blocking until the job ends (a
job runs for hours); recording the launcher's process for the end to leave alone (it trusts the session to start the
job the one right way). This is what cannot be done wrong: there is no job command for the session to run, and a launch
cannot be recorded without the job behind it. DESIGN 2.1 says it.

Tests: `harness/test/job-start.test.ts` (a stand-in job that writes its result and lingers: while it lingers the stage's
L83 scan finds it in the lane and the job reads `finishing`, not `done`; once gone, `done` and nothing in the lane; no
shell in its command; started once; ended with no result is said so and planned again).
`harness/test/dryrun/job-launch.test.ts` on the dry run: the line, the plan in the lane, the refused run id, a job that
dies is launched again, a running job is not read and is read once it has exited.

No stage text tells a seat how a job is launched, so none changed. **The skill's sentence**, for the maintainer to put
in `.claude/skills/yard/SKILL.md` in place of the row `launch <stage> ... pnpm yard job ...`:

```
| `launch <stage> ... pnpm yard advance --game <id> --launched <stage>=job` | Run it as printed, in the foreground: it starts the job in the stage's lane, records it and returns at once. Never run a job's own command yourself; advance reads the job's result once its process has exited. |
```

And under "What the owner says during a run", after the intake command: "Your reading names the stages each remark
bears on: their briefs carry it, in this game and every later one, until its check is built, and a remark with none,
but a direction or a question, is refused."

## 5. Partly met in HN's check

- **5.18, a harness gap fixed in the harness, not by hand.** Held now by a line in head.md, in every brief's Asks rule:
  a gap in the harness that holds up a seat's work (a check that cannot read it, a tool missing or wrong) is an ask to
  `harness`, named in its report, and never done by hand. New every-game row `B5.18-harness-gap` (instruction, kept),
  held by `default:harness/head.md`. For the session, a sentence the maintainer may add to the skill's "Never asked,
  always confirmed": "A stage held up by a gap in the harness waits for the harness's fix; never do its work by hand."
- **The balance read after the owner plays (5.23).** `yard owner-runs` and the stop page's Spoilers and Changes hold
  its parts; nothing composes them into the read you asked for. Its holder is a stop part, larger than a line: a new
  every-game row `B5.23-balance-read` waits on the harness for `harness/stop/read.ts` to write it, and is told
  meanwhile to A6 and F3, the stages that tune after you play (part 1's mechanism).

## For the checker

- **The line in another builder's file**: `screen.intro-pictured`'s stages gain `T7` (part 3). With it, a dry run's
  scripted T7 is unaffected (its checks are scripted); a live T7 gate reads the slice's frame facts.
- **The skill's sentences** (part 4 and part 5), for the maintainer.
- **The census** `content.iterations-carried-census` still lists a told row as waiting, which is true (its check is
  not built). Its evidence line could count the told ones; not needed for anything here.
- **The trunk's stale ledger.** Commit 7884fe9c8 on the trunk (`ledger(beast): LN25`, written by `yard note` in the
  trunk's checkout) changed six rows besides adding LN25, all back to their state before HN; `git show
  7884fe9c8^:yard/harness/ledger/rows.json` holds HN's. The cause is not in this branch's code: `bindRow` reads and
  writes the file in one call, and the trunk's reflog shows the HN merge and a fast-forward in that checkout before the
  note. The six are restored here (8e1893c6b), and `yard ledger check` now fails a row that waits on a registered check
  naming it (`intake/test/bind.test.ts`, red on the old check). A note written on the trunk after this merge with the
  same stale copy fails `pnpm game`'s ledger check at once.

## Runs at the end (from `yard/`, at d2855eff0, the trunk merged; nothing new on it since)

| Command | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| `vitest --config harness/test/vitest.config.ts` | 356 passed (351 at the base, and `job-start.test.ts`'s five) |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed (83, and `carried.test.ts`'s told rows) |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` (with the stop page's) | 95 passed |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 30 passed (29, and `job-launch.test.ts`), 396 s |
| `pnpm yard ledger check` | ok: 247 rows, 74 checks, 126 plants, 72 pending, 13 of them told meanwhile, nothing ready to bind |
| `pnpm game --workers 2 --game four-dollars` | ok in 262.2 s |
| `pnpm game --workers 2 --game stub` | ok in 271.1 s |
| the trace gate, `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (698 s on 2 workers) |
| the text digest's sample, `--against packages/sim/test/text/digest.txt` | the same text |

No file the first game plays or prints changed: outside the harness and the notes, this branch changes only DESIGN.md.
The first `pnpm game` run here failed two steps that were not this branch's: the art check read the first game's
accepted screens as Git LFS pointers (this checkout had not pulled them; `git lfs pull` of
`art-runs/yard-noir/review/b-quiet/img/` mended it), and `yard status`'s test saw HEAD move under it because a commit
landed mid-run. Both passed on the run above. Every test ran with `TMPDIR` in the unit's scratch folder.
