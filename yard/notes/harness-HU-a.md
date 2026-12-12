# Harness unit HU, builder A: a stop you can play and read in five minutes, and a screen stage that takes three rounds

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." He plays first and
reads second, by eye, and does not playtest for defects. The second game's screen stage took eleven rounds and 21.9
agent-hours against 8.9, and reached its stop with a page he could not play from and could not read quickly. What the
harness now does for any game:

- **The stop can be played from its page.** The stage before a stop builds the game where its lane holds everything
  the game needs, keeps that build for the stop, and the page says one command and one address:
  `pnpm yard play --game <id>`, then `http://127.0.0.1:4840/`. It works from the trunk's checkout whatever art it holds.
- **The page opens on what he needs.** How to play it, six pictures of the game as it plays now, what changed since he
  last looked, the five worst things still open in plain words, and what is his to decide; within 300 words. The rest
  (the whole story, the style's screens, every open item with its ids, the numbers) is folded below, each fold a plain
  sentence with a count. On the second game's stop: 283 words, six pictures, 13 folds.
- **A reason one line states costs no round.** A file that shrank with no reason is said at once with the line that
  states it, and a stage whose end asks only for that line waits for it instead of opening a round.
- **A gate never reads a record older code made as if it were new.** Each record says what code made it.
- **Three of the second game's asks**: the input loop takes free ports, a browser job holds the machine's browser
  slot, and the cold read's long speech is one a careful reader fails.

Why eleven rounds, and what is left: the table under item 6. With the harness as it now stands, that stage would have
taken about three rounds and the owner's send-back.

---

## For the maintainer

Branch `yard-hu-a` (cut from the trunk at HT's merge, `d3255c9a5`; `origin/yard-trunk` merged at the end,
`fc19c5854`, with no conflict). Notes: `yard/notes/harness-HU-a.notes.md`. Scratch (outside every checkout):
`yard-hu-scratch/a/` (`page/delve-1.html` and its screenshots, `probe/seat2.jsonl`).

### What was built, item by item

| Item | What | Commits |
|---|---|---|
| 1 | A stop's play copy: `harness/run/play-copy.ts` (new). The stage a stop's page needs (T7, J1, F7; read from graph.ts) builds the client in its lane at the commit its end merged, into `<git common dir>/yard/play/<game>/stop-<n>/`, with `play.json` (name, variants) and up to six of the lane's recorded frames; the record is `runs/<game>/stops/<n>/copy.json` (game, stop, stage, commit, lane kind, time, folder from the shared git folder, bytes, the folders outside `yard/` and `docs/yard/` its client imports). `yard play` serves the latest stop's copy (`--stop N`), builds only with `--build`, and refuses a checkout that lacks an import with the `git sparse-checkout add` line; `yard play --copy --out` is what a lane runs; `yard stage copy <stage>` makes it again. The play server imports no client code: a game's name from its manifest, its variants from its pack or from a copy's `play.json`. A client's imports are read from its module graph (`harness/run/modules.ts`, new) | `35640fcc4`, `2716cb1fa` |
| 2 | The page's first screen (`harness/stop/first.ts`, new; `read.ts`, `page.ts`): play line, pictures at 1440 by 900, what changed (at most six lines from the journal), the worst five open (the rule `PLAIN`: a finding's first sentence, its leading "S21 (looker-screen):" and every parenthesis out; an item still naming an id is folded only), what is his to decide. Everything else in 13 to 17 folds. The title, the hook and (at the theme) the villain stay under the title (BRIEF 5.17, LN12). `stop.page` (new gate at T8, J2, F8): links resolve, the first screen within `LIMITS["stop.first-screen-words"]` (300, from WORDS.md rules 5 and 6), the play copy serves (started on a free port and fetched); three plants. Row `B5.4-stop-page` | `35640fcc4` |
| 3 | A checkpoint says an unstated shrink as it commits, with `statesShrink`'s line; a result's `shrinks` field (brief/common.js, pasted into the nine shapes) is stated by the gate's checkpoint; the fixer's, the integrator's and the builder's duties name it; an end refused only for `STATED_FAULTS` holds the gate (`STATED_HOLD`), prints the line, and reads the end again once the lane holds only commits that change no file | `42908e24f` |
| 4 | Each record says what made it (`loops/made.ts`, new: the client build and a hash of the step's module graph); `loops/facts.ts`, `resize.ts` and `whole.ts` stamp theirs, the screens carry their tool's; `records.ts` makes again a record other code made; the records halt names the record and its command, never the checks it feeds | `27522b446` |
| 5 | `loops/ports.ts` (new): the graphics loops take a free span of eight ports, or say who holds YARD_GFX_PORT's. `packages/lock/src/browsers.ts` (new): `withBrowser`, the machine's browser slot (`slots.browsers`), held by `pnpm gfx`, `gfx:input`, `pnpm full` and a gate's records, covering what they start. The cold read's long speech is made of lines a person says, else the reference's | `8221a45d7` |
| tests | N5's recorded edit carries the page's repository; two tests read fixture games; the guarded list holds the records' code stamps | `1a15c2001` and the report's commit |

Data shapes named first, and what was set aside, are in the notes ("Item 1 design"). Set aside: a copy at every merge
(DESIGN 2.4's "latest": 62 MB and a build at every end, which no stop reads); the copy in git LFS (a public history of
every stop's build).

### Each item shown, and how

1. **Reproduced**: the page said "No play copy is recorded for this stop" and its command builds in the checkout
   (`yard play` before this unit), and the server loaded the client to learn the title (`serve.ts` imported
   `packages/shell/node/load.ts`). **Gone**: `harness/test/stage/play-copy.test.ts` (a scratch repository whose trunk
   checkout holds only `yard/` and `docs/yard/` and whose game's client imports a picture of its art run: T7's end
   builds the copy in the graphics lane, records it with no folder of the machine, the end's line says the trunk lacks
   `art-runs/yard-demo/final/print` and the command that adds it, `yard play --build` there refuses with that line,
   and `stage copy` remakes a removed copy); `harness/test/dryrun/stop-play.test.ts` (the dry run to stop 1, the probe
   game given such a client: the copy recorded at T7's merge commit, the page's first screen names the command and the
   address, and the real `yard play` started from the sparse trunk serves the game and its picture); the play server's
   module graph reaches no client (`tools/play-server/test/server.test.ts`, red before: it held `load.ts`). The
   second game's own client imports `art-runs/yard-delve/final/voxel`, which the trunk's checkout now holds (added by
   hand); with my rule the next game's T7 end says so before its stop.
2. **Reproduced**: the trunk's delve stop page read whole (it opened on the story, ten composed screens and 170 lines;
   its open list was in page.md only, a wall of ids). **Gone**: the page written from the trunk's run folder (read
   only, copied to scratch with its lane's recorded frames) is `yard-hu-scratch/a/page/delve-1.html`; read as he
   would: 283 first-screen words; "Play it: In yard/, run pnpm yard play --game delve, then open
   http://127.0.0.1:4840/"; six pictures (the opening, a fight, a reward, the way on, later in the run, the end); three
   lines of what changed ("Since you last looked, on 11 December, the mechanic, the mechanic in text, the probes and
   the slice were done again." "Since then, the slice took 4 rounds to pass." "Of your 31 notes, 30 are in the build
   and 1 waits for a later stage."); the five worst open, first "The run page shows only the next row, so no route
   through an act can be planned."; and "Nothing waits on your answer." Tests: `harness/stop/test/first.test.ts` (the
   plain rule on nine of delve's items word for word, three of them folded for their ids; the order and the budget
   with seven long items; the copy's pictures), `harness/test/stop-page.test.ts` (each plant caught by its own fault
   alone, a good stop passes).
3. **Reproduced** in the dry run: a slice that cut a file from 40 lines to 2 with no reason opened round 2 (before).
   **Gone**: `harness/test/dryrun/shrink.test.ts`: stated in the result, the slice ends at round 1; unstated, the gate
   holds with the line, the session runs it with the real `yard stage checkpoint`, and the next advance merges round 1
   with no round 2. Of guard.ts's other faults none is statable without changing a file (`STATED_FAULTS`' comment
   says why for each); of `stage end`'s own, a dirty lane, a lane off its branch, a process left (L83) and an unlisted
   late note need the stage's work or its agents, so they keep their round.
4. **Reproduced on the third game, read only, and it is not what the task's text says.** Beast's regate failed
   `screen.truth` on the `burst` frame (`moment:endTurn:hold`) in facts the regate made again (build a0150cdbe89b, the
   gate log's records lines): the record was fresh. HT's T7-moment-truth fix exempted a moment frame only in the frames
   pass's own problem list (`packages/shell/gfx/run.ts frameProblems`), never in the check the gate reads
   (`harness/checks/screen/truth.ts truthProblems`): a line for the checker, below. The class the task names is real
   for code outside the client build and the walker (the facts step itself, the sweep, the whole-game test, a screens
   tool): `harness/test/records.test.ts` "makes again a record of this build that other code made" (red before: no
   stamp was read), and the dry run's records halt (`harness/test/lanes-run/machine-halt.test.ts`) now names the
   record and its command and not the check.
5. Each ask, below; tests `loops/ports.test.ts`, `packages/lock/test/browsers.test.ts`,
   `harness/readers/test/words.test.ts`.

**The measure (item 5c), theory first.** Theory: on a copy of the slice's opening, the old speech plant is passed by
two or three of claude-opus, codex and claude-sonnet, and the new one (the reference's lines) failed by all three.
Read (`yard-hu-scratch/a/probe/seat2.jsonl`, 9 calls): the new plant failed by 3 of 3, as said. The old plant was also
failed by 3 of 3 on my six-line copy, in the King's mouth and in "one of the people on the screen"'s: I was wrong
there. Delve's `games/delve/readers/calibration.json` records the three passing it on the real route in three runs
running (12-09, 12-10, 12-11); what my copy lacked is the real route's context (its pages before the opening and their
pictures told in words). So the old pass is reproduced from the record and not by my probe, and the new plant's 3 of 3
is on the reference's own route, as the stage lays it.

### Each ask, answered in one sentence

- delve **T8-play-sparse**: the stage before a stop builds its play copy in its lane, recorded in the stop's folder,
  `pnpm yard play --game <id>` serves it from any checkout and builds only with `--build`, the play server imports no
  client code, and the page names the command and `http://127.0.0.1:4840/`.
- delve **T7-shrink-early**: a checkpoint says an unstated shrink as it commits with the line that states it, a
  round's result states its shrinks, the duties name it, and an end refused for that alone holds its gate and opens no
  round.
- delve **T7-input-port**: `pnpm gfx` and `pnpm gfx:input` take a span of eight free ports, or say which port of
  YARD_GFX_PORT's span is held and by what.
- delve **T7-browser-slot**: `withBrowser` in packages/lock holds the machine's browser slot, taken by the graphics
  loops, `pnpm full` and a gate's records and covering what they start; `launch()` taking it is the checker's line.
- delve **T7-cold-read-seat-2**: the long speech is made of lines a person says, and a story told rather than spoken
  lays it on the reference's lines, which all three trusted readers failed.

The commands, from `yard/` on the trunk after the merge:

```
pnpm yard ask --game delve --answer T8-play-sparse --by "harness HU" --how "harness HU-a (35640fcc4, 2716cb1fa): the stage before a stop builds its play copy in its lane at its end, recorded in stops/<n>/copy.json; pnpm yard play --game <id> serves it from any checkout and builds only with --build; the play server reads a game's name from its manifest and its variants from its pack or the copy; the stop page names the command and http://127.0.0.1:4840/"
pnpm yard ask --game delve --answer T7-shrink-early --by "harness HU" --how "harness HU-a (42908e24f): a checkpoint says an unstated shrink as it commits with the line that states it; a result's shrinks are stated by the round's checkpoint; the fixer's, integrator's and builder's duties name it; an end refused for an unstated shrink alone holds its gate and prints the line, with no round"
pnpm yard ask --game delve --answer T7-input-port --by "harness HU" --how "harness HU-a (8221a45d7, loops/ports.ts): pnpm gfx and gfx:input take a span of eight free ports when YARD_GFX_PORT is unset, and with it set say which port of its span is held and by what"
pnpm yard ask --game delve --answer T7-browser-slot --by "harness HU" --how "harness HU-a (8221a45d7, packages/lock/src/browsers.ts): withBrowser holds the machine's browser slot (slots.browsers) for pnpm gfx, gfx:input, pnpm full and a gate's records, covering what they start"
pnpm yard ask --game delve --answer T7-cold-read-seat-2 --by "harness HU" --how "harness HU-a (8221a45d7): the long speech is made of lines a person says; a story told rather than spoken lays it on the reference's lines, which claude-opus, codex and claude-sonnet each failed"
```

### What the checker must merge or change in another builder's files

1. `harness/checks/screen/truth.ts` `truthProblems`: a frame tagged `moment:` is not held to its figures' last
   statuses and intents, as `packages/shell/gfx/run.ts frameProblems` already does (`atMoment`). This is the cause of
   the third game's regate failing `screen.truth` again; its ask T7-moment-truth was answered by HT with the wrong
   reader mended. Needs a test with a moment frame's facts.
2. `packages/shell/gfx/browser.ts` `launch()`: take the browser slot (`withBrowser` from `packages/lock`) and give it
   back on the browser's `disconnected`, unless `YARD_BROWSER_COVER` is set, so every browser tool (a game's screens
   tool, the pilot, the facts step run alone) holds it, not only the loops that wrap it.
3. `docs/yard/harness/WORDS.md`, the long speech's paragraph: "The speech is the game's own spoken story (lines a
   person says) ... a game whose story is told rather than spoken has it laid on the reference's lines."
4. `docs/yard/harness/DESIGN.md` 1.3 (the page opens on the first screen; everything else folded, each heading a plain
   sentence with a count; the title, hook and, at the theme, villain under the title) and 2.4 (the stop's play copy:
   where it is built and kept, `copy.json`, `yard play`).
5. Shared files I changed additively: `harness/targets.ts` (LIMITS `stop.first-screen-words`), `harness/ledger/rows.json`
   (row `B5.4-stop-page`, after `B5.29-fights-end`), `harness/check-files.txt` (`loops/made.ts`, `harness/run/modules.ts`
   beside `records.ts`), `harness/checks/stop/` and `harness/plants/stop/` (new group). Touched no other row.

### What moved for the first game

Nothing. No file that plays it or records its trace changed (core, sim, protocol, its content and its client are
untouched); the facts step, the sweep and the whole-game test only add a stamp file beside their records, and the cold
read's long speech changes only which lines a reader is seated on, never a verdict on a line of the game. The text
digest's sample at the final head: the suites line below.

### What is not built

1. A first screen for page.md, the runner's own page: it still lists every open item with its ids (the owner reads
   index.html).
2. "What changed" says what the stages did, not what the game does differently: no result carries a line a player
   would say about the change. A result field for it, written by the fixer, is the next step.
3. The stop's pictures come from a shell game's frames pass; a client with its own build (the first game's) carries
   none into its copy.
4. `launch()` and screens tools take the browser slot only through the loops and the gate (checker's line 2).
5. The old speech plant's pass on delve's real route is from its record, not reproduced by my probe.
6. Class E of the table: a gate that fails on what the harness cannot read (T7-pay-module) still fails, not holds.

### 6. Why eleven rounds (the second game's T7: journal, results r1 to r11, STATUS.md's bill)

| Round | Agent-hours | What sent it round | Knowable before the round? | Class | Mended by |
|---|---|---|---|---|---|
| r1 | 4.4 (build, look-fix) | 7 screen gates "examined 0": facts written before the gate's trunk merge | yes: the records were of another tree | A, records | HH-A (records made at the gate); HU-a item 4 for code-made records |
| r2 | 1.4 | 6 items open, half harness asks (T7-plants-no-choice, T7-play-off-still, shell asks), and the art.screens band | yes: the items named asks and a band | C, another's mend; B, band in a look round | HH (an item's `ask` waits; `band` goes to the band round) |
| r3 | 1.8 | "examined 0" again, after HG's merge | yes | A | as r1 |
| r4 | 1.5 | art.screens band, and a foe's walk the shell's presence answers | yes | B, C | HH |
| r5 | 1.5 | the same band; the same shell item | yes | B, C | HH |
| r6 | 1.3 | the same band; look ceiling | yes | B | HH |
| r7 | 1.4 | band round: merged, listed | (passed) | none | |
| r8 | 0 | the owner sent T2 and T6 back (LN48); never launched | no: the owner's words | G, owner | (not a fault) |
| r9 | 5.1 (build, look-fix) | the owner sent T3 to T5 back (LN44, LN70); its gate failed `screen.harder-way` on content's pay and the core's forced days | yes: the gate's input is held by no stage before T7 (premise P1) | D, a gate on another stage's content | builder B's item 2 (gap 4) |
| r10 | 1.1 (premise) | twice the plan in agent-hours: a premise attack, which found P1 to P3; still failed on a pay the harness cannot read | partly | D, and E: a reading the harness cannot make | B's item 2; E open |
| r11 | 2.2 | passed; its end refused one unstated shrink, which opened r12 | yes: the checkpoint that committed it could have said so | F, a line to state | HU-a item 3 |

Classes: A records of another tree or other code (r1, r3); B a band worked in look rounds (r2, r4 to r6); C an item
only another lane or the harness can mend (r2, r4, r5); D a gate reading content no earlier stage is held to (r9,
r10); E a gate that fails on what the harness cannot read (r10); F a reason one line states (r11); G the owner's
send-backs (r8, r9). A, B, C and F are mended (HH, HH-A, this unit); D is builder B's item 2; G is the owner's and
right. **E is not mended by anything here**: what would is a check that cannot read a game's own declaration (a
module's own pay) reporting "nothing examined" (the records hold's path: the harness's to mend, no round) rather than
"fail". With A to F mended the stage would have been: r1 build and look, r2 look, r3 band round, merged; the owner's
send-back; one round of build and look, ended at once: three rounds before the stop and one after his words.

### What each live game must change, one sentence each, for its next stage

- **The second game (delve)**: nothing in its files; to play stop 1 from its page the session runs
  `pnpm yard stage copy T7 --game delve` and writes the page again (`pnpm yard stop 1 --game delve`), and its next
  graphics gate makes its frame facts, sweep and composed screens once more to stamp them.
- **The third game (beast)**: its T7 lane's manifest must name its client before T7 ends, so the end builds stop 1's
  copy; its next gate makes its records once more to stamp them; its fixer names any file it shrinks in `shrinks`; and
  its `screen.truth` faults on moment frames stay until the checker's line 1 lands.
- **The first game (four-dollars)**: nothing.

### Suites at the final head

At `ff5274617`, two workers, with the machine's load at 16 to
130 from other runs: `pnpm typecheck` 37 projects clean; `harness/test` 496 of 496 (61 files); `harness/brief/test`
91; `harness/intake/test` 135 (it runs `harness/stop/test`); `harness/test/stage` 71; `harness/test/lanes-run` 25;
`harness/test/dryrun` 43 of 43 (1,059 s); `harness/checks/screen/test` with the readers' tests 235; the lock's tests
39; the play server's 31; `loops/ports.test.ts` 3; `pnpm yard ledger check` ok; the first game's text digest's sample
"the same text as packages/sim/test/text/digest.txt" (3 items).

After merging the trunk (`fc19c5854`: delve's run record, notes and its intake change `harness/intake/apply.ts`): `pnpm
typecheck` clean, `pnpm yard ledger check` ok, `harness/intake/test` 136 of 136, the ledger, live-games and stop-page
tests 36 of 36.

On a first run `harness/test` read one red file, `live-games.test.ts`: two of my tests named the second game in code;
they read fixture games now (`1a15c2001`). `harness/intake/test` read N5's recorded edit of `advance.ts` stale after I
gave the page its repository; the record is mended in the same commit.
