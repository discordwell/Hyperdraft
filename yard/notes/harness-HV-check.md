# HV check: the independent check of harness unit HV, and its merge (2026-12-12)

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." This seat built none of
HV-a, HV-b or HV-c. It merged them on `yard-hv-a`, made the changes each left for the checker, fixed the defects it
found (each with a test, red before and green after), and read the seven items on the fixture games, the dry run's
scratch repositories and scratch copies of the live games, read only. The unit's report is `yard/notes/harness-HV.md`.
The log, with each theory written before its run: `yard/notes/hv-check.notes.md`. Scratch:
`yard-hv-scratch/check/` (`hvck/` the tests run from a copy inside `harness/test`, `tools/` the browser specs and
scripts, `commands.txt` the maintainer's commands as run against copies).

## The merge

- `3ea5c6fc2` merged `origin/yard-hv-b` (`fd90d52c4`), `d307a7372` merged `origin/yard-hv-c` (`691d0a6c7`). The only file
  two builders touched is the ledger; git merged it hunk by hunk, and a script (scratch `tools/rows-diff.mjs`) read
  every row that any side changed against the merged file: A's LN135 and LN192, B's B5.19-elite-pay, LN154, LN172,
  LN174, LN177, LN180 and LN195, C's B5.26-licence and LN202, each as its side wrote it; 351 rows; no row changed that
  no side changed. `pnpm typecheck` 38 clean and `pnpm yard ledger check` ok at the merge.
- `origin/yard-trunk` stood at `34dd8a378`, every builder's base, from the start to the last fetch: nothing to merge.

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| A | G4's looker serves with `pnpm yard play --game <game> --build`; drop `G4.md` from `NOT_YET` | `f88fa902b`; the test now holds G4 and J1 to it (G4.md at 500 words of 500) |
| A | A1.md: a line that A1's architect gives one unit the client's new view | not done: the generated brief already says it in "The game's client" (read on delve's A4 brief), and A1.md stands at 496 of 500 words |
| A | B and C return `harnessUnread` where a check cannot read a declaration; A1-map-module-pay first | not needed there: C mended A1-map-module-pay outright (`stopPay` reads the modules' pay), so nothing is unreadable; no check emits the new verdict yet |
| A | head.md: an ask to the owner gives `plain` | `f88fa902b` |
| A | DESIGN.md 2.4: `yard play` returns, its server outside every checkout | `f88fa902b` |
| A, B, C | the ledger rows; B's `types.ts` and `targets.ts` | merged as written |
| B | C draws a narrated line with no name in `text.ts sceneLine` (A1-scene-narration) | not done: an unbuilt half of B's row, not a defect of the merge; listed as not answered |
| B | A reads a log on its own build (HU-NH9b) | not built; listed |
| C | G5.md: the client's `audio` as a `GameAudio`, a credit line a bed | `f88fa902b`, with A's `bedBuild` and the gate `audio.heard` (499 words) |
| C | W1.md: the wiki data's `credits` | `f88fa902b`, with the gate `page.credits-shown` (499 words) |
| C | the intake test's W1 lines lose `B5.26-licence` | `f88fa902b` |

## Defects this seat found and fixed

Each with its test, red before and green after (red read by restoring the file's merged text).

1. **A count nothing spends passed `content.counts-explained`** (`fcb2ad507`; found by my own plant, item 3). A count
   seen in fewer fights than the runs read was listed "seldom met" and passed, whatever it showed. The measuring player
   raises a count that does nothing only when it has nothing better, so the more useless the count, the surer it
   escaped: my coin, six cards raise it and nothing reads it, stood in 22 fights of 24 runs and showed what it does in
   none, and passed. A seldom-met count that showed nothing in every fight it stood in now fails
   `content.count-shows-nothing`. Test: `harness/test/counts-checks.test.ts`.
2. **`audio.heard` threw on a table rule that throws** (`d7a72b32d`; found wiring the second game's audio, item 1). The
   second game's `soundOf` throws on the game's own row event; the shell catches it and plays nothing for that cue, and
   the check threw with it ("threw: Cannot read properties of undefined"), examining nothing and naming nothing a lane
   could mend. The hearing driver now records each rule that throws, by the event or beat it was asked of, and the check
   fails it as `audio.rule-threw` and reads the rest. Test: `harness/test/audio-heard.test.ts`, on the new planted client
   `games/stub-frame/client/planted/event-throws.tsx`.
3. **Words kept unseen read as cut at a box's side** (`711b3b26b`; found looking at T7-narrow-fit, item 5). C's both-sides
   reading (`169ff63f9`, untested) read a text's line boxes against a box that clips it; the line boxes of words kept
   for a screen reader in a box a pixel square run on past it, so a clipping control holding such words read cut: the
   class the unseen rule (T7-unseen-cut) had mended. Such text is now skipped there too, by the box's drawn rect (my
   first rule, by `clientWidth`, skipped every word inside an inline span, whose `clientWidth` is 0; a spanned case
   caught it before the commit). New spec `packages/shell/gfx/input/cut-labels.spec.ts` (a narrow box past both sides, a
   label in inline spans, a wide box, unseen words): red on the merged walker, green now. It also answers T7-unseen-spec.
4. **LN175 could not be bound** (`4d8c383c9`). B listed LN175 ("Hype is understood as built") as read by
   `content.counts-explained`, but the row stayed pending and `yard note --bind LN175 --held
   check:content.counts-explained` was refused: the check held no game's rows. It sets `gameRows` now. Test:
   `counts-checks.test.ts` reads the ledger with LN175 so bound (red without `gameRows`, green with); the bind itself run
   on a copy of the ledger: rebound, the ledger check ok, the same when run twice.

## The seven items

### 1. Sound

- **The frame fixture in a browser, my own table** (scratch game `hvsound`: the frame fixture's client with a table of my
  own, nothing named by an event, a tick for a card's flight and a thud for a landed hit by their beats, a calm bed of
  3 s under every page but a fight and a tense one of 5 s under a fight; scratch spec `tools/hvck-sound.spec.ts`, which
  wraps the page's `AudioContext` before it loads, records every buffer source started and puts an analyser before the
  output). Theory: nothing before a press, then the loop and the take reach the output, and sound off zeroes it at once.
  Read: before the press 0 contexts and 0 sources while a fight step was taken (the shell's log: thud "locked"); after
  it the calm 3 s loop, output peak 0.076; a fight step started the 0.25 s thud from its beat, logged played, and the
  tense 5 s bed; with sound off, the first 100 ms after the press read 0.075 and every later window 0, on the title and
  on a fight, the next step's thud logged "off" and no source started. Wrong in one point: "at once" is within one
  100 ms window (my first run measured from just after the press and read the tail).
- **My own planted shells** (scratch `hvck/item1-node.test.ts`, each handed in as the shell under a planted root, as
  C's plant is): one that drops every sound a beat names fails `audio.cue-unheard` (card); one that makes its context
  as the page loads fails `audio.before-press`; one that lays the title's bed under every page fails `audio.bed-unlaid`.
- **The second game.** As the trunk holds it, its client gives the first shape of the table: `audio.heard` fails
  `audio.first-shape` and nothing is heard. Wired as C's note says (scratch game `hvdelve`: the patches drawn by the
  shared synth, the six built beds copied read only from the lane that built them, `soundOf`, `beatSound`, `bedFor`,
  the act read from the observation's `inner`), `soundOf` throws on the game's own row event (defect 2); with a rule
  that answers null for it first, `audio.heard` passes (15 steps voiced, 40 pages bedded). Its first fight played in a
  browser by the page's own controls (new run on Regular, 74 presses to the reward): 189 sounds played and none late,
  deduped, missing or cut; the act's bed (meadow) under it. Not heard, each by the game's own rules: the attack (12)
  and turn (11) beats; the row event (74), heard instead by its card beat as row.lay (44) and row.lift (25); damage to
  health (21), heard as the hit; Block taken off (5); intent (8), the turn's start (4) and a wave's arrival (1), silent
  by the table's choice; the course's snapped (7) and unfired (1) and the noise's never-came (1), null in its tables;
  two card moves no rule names.

### 2. The preview (scratch `hvck/item2.test.ts`, the dry run's scratch repositories)

Theory: run from the lane the copy was built in, `yard play` returns, and the next stage of that lane starts and ends
with no fault; my own server in the lane holds the end, names its kill line and opens no round. Read: the slice's end
built stop 1's copy in the graphics lane; `yard play` started in that lane's `yard/` printed the address, "works in
play/probe/stop-1 of the repository's shared git folder, outside every checkout", and `kill <pid>`; the run passed the
stop and G1 ran ready, started, result, its three cells pass, gate, merge, with no process fault in the journal and the
server still serving. My plant, the bundled `play-server.mjs` run by hand from the lane's `yard/` with a relative
`--dir` to the copy, started while G1 ran: halted for the machine at G1 round 1, `process.foreign`, "`kill <pid>` stops
it", "No fix round is opened", no round row; stopped, the regate read "G1 is done (passed), with no round spent". My
first plant gave `--dir=<path>`, which the server refuses: it exited and held nothing (not a defect; no server takes it).

### 3. The owner's four checks (scratch `hvck/item3.test.ts`)

My base: the scaffold's pack with a foe that hits harder each turn and the watch's heat (six cards make it, every foe
loses that much as a turn starts); it passes all four. My plants, each run through all four:

| Plant | Theory | Read |
|---|---|---|
| coin: six cards raise it, nothing reads it | fails counts-explained only | passed all four: defect 1; after it, fails counts-explained only (22 fights, shown in 0) |
| frost and chain: each raised by its own cards, each makes every foe lose its move at the turn's end, costing the hero 4 | fails count-twice only | count-twice only (each gives back the other on 57 of 57 and 66 of 66 steps). Wrong at first twice: a hero loss written straight to health is no event, so the waiter's cost did not show and safe-wait failed too; and my claimed gate was the foes' turn where play shows the turn's end |
| heat with three cards that make it | fails core-share only | core-share only (3 of 8 kinds, under 5 cards) |
| ward: cards raise it, every hit takes from it first, it stays | fails safe-wait only | safe-wait only (normal tier, the middle fight 0 over 4 waited turns). Wrong at first: at 10 a card the grown foe beat the waiter, and waiting cost 113 |

**The kept slice (tag `beast-v0.5`)**: B's scratch copy is the tag plus the counts declared and its id (diffed: only
`counts.ts`, two `counts:` members and `game.json` differ). Read at this head: `content.counts-explained` fails the days
on the door (stood in 32 fights, showed what it does in 0) and Everybody Back In (12 of 45), Hype passes (79 of 93);
`content.count-twice` fails the pot, given back by bars and Fright together on 38 of 61 steps; `content.core-share`
fails the days (4 cards) and the pot (3), and the pot's, Hype's and Fright's trophies; `fights.safe-wait` fails the
normal tier (the middle fight costs 3 over 4 waited turns; the waiter's line: hold the door, Lean on It, Surprise!,
Duck, Put Up Bars), the boss tier undecided. Against what he said (5.33): he could not say what the tally did (fails),
the pot played as bars (fails), the mechanic was thin (fails), he could wait in safety (fails), and he understood Hype
(passes). As B read it; my fix moves none of it. B's declared `dare.forfeit` reads "nothing raised it": the
declaration's, not the check's.

### 4. Credits (scratch `hvck/item4.test.ts`, `hvck/clients/`)

The frame fixture with a bible line under CC BY-SA 3.0 and an audio table naming one bed: credited on the shell's page
and the wiki's, it passes (2 sources, both pages read). Taken out of the client: `credits.page-missing`, for the line
and for the bed ("no line names Low Drone by A Maker"); out of the wiki: `credits.wiki-missing` for each. As said.

### 5. The asks

Every builder's test for the asks they answered passes at this head (harness 553, the shell 391, the template 17, the
art check 72 and 15 skipped, the protocol, wiki, core and sim tests of the asks 34). The fault itself, looked at once on
the fixture it was reproduced on, for 15 of the worst twenty: G5-shell-plays, G5-shell-audio-shape (item 1), G5-shell-credits
(item 4), LN172, LN174, LN177, LN180 (item 3), A1-client-follows (the second
game's A4 brief carries "The game's client"; `run.client-suite` at its gate), T7-narrow-fit (in a browser, defect 3),
T7-tips-parser (the parser on an svg leaf React closed), T7-hard-healing (the template's line against the economy: Hard
changes the healing after a fight and a boss, never a rest), LN154 and T7-abandoned-run (the taunt-lock plant: "from its
turn 2 the strongest player lost in 5 turns, and a player 5 times as wide lost in 5 turns; from the fight's start the
strongest player won in 3 turns", the run and seed named), A1-map-module-pay (a map stop's 3 ore read as its own pay),
LN175 (defect 4). Only their tests run, the code read: LN202 (`audio.bed-missing`), G2-narrated-line and G2-scene-narrated (the observation's line
and a scene panel's), A3-kept-verdict, G5-bed-build, T7-band-under-feet, A1-says-unclaimed, T5-status-count,
T7-shaken-count, T7-dress-tips and the rest of C's batch of shell and words asks, A's research tools (T1-cite-resolve,
T1-titles-nav, T1-belongs-owner, T1-browser-hold), A1-doc-forge-prop, LN135, LN192, LN195, T7-lost-cells,
T4-money-words.

An answer whose fault is still there is not answered: A1-scene-narration (B listed it as C's; `sceneLine` still names a
narrated line with the hero's name and quotes it), LN153 (no bind; set aside below) and LN175 (no bind until defect 4).

Answered, 56: the second game 22, the third 34 (each with its command in the unit's report). Set aside, 8, each naming
the third game's old mechanic, which is being designed again: T4-probe-held, LN152-holder, LN153-holder (a thing past
its nerve; its general fault, a fight no one can finish, is LN154, held), LN170-, LN171-, LN173-, LN176-, LN179-holder.
Not answered, 47, every one the harness's: the second game 35, the third 12 (listed in the unit's report).

### 6. Every new check on its plant, and what it would stop

| Check | Class, stages | Plant | Reads |
|---|---|---|---|
| content.counts-explained | band: T5 A2 A3 A4 A6 F1 | content.count-idle; my coin | fail; fail (after defect 1) |
| content.count-twice | band: same | content.count-twice; my frost and chain | fail; fail |
| content.core-share | band: A3 A4 A6 F1 | content.share-thin; my heat of three | fail; fail |
| fights.safe-wait | band: T5 A2 A4 A6 F1 | fights.wait-free; my ward | fail; fail |
| fights.every-fight-ends (soft lock) | gate: T5 A1 A3 A4 A6 A7 F1 F3 F4 F6 | fights.taunt-lock | fail |
| mechanic.contract (held state) | gate | mechanic.held-falls | fail |
| audio.heard | gate: G5 J1 | audio.shell-deaf; my three shells; event-throws | fail on each |
| audio.beds-under | advisory: G5 J1 | audio.bed-missing | listed |
| page.credits-shown | gate: T7 G4 W1 J1 F5 F6 | page.credit-missing; my four removals | fail on each |
| research.tags (two new plants) | gate: T1 | research.unknown-reader, research.missing-cited-file | fail |

Each builder's plant is asserted to fail in `harness/test` (553 of 553 at this head). What would stop a stage a live game
has passed: none; each new gate or band runs at stages both games have finished only in a later round they will not
run again (the second game passed G5 and T7; the third passed T1). What each meets next, and whether its mend is that
stage's lane:

- **The second game.** A3 (running, round 1, gameplay): counts-explained, count-twice and core-share fail on a game
  that declares no count; declaring them is its modules', in its own lane; right. A4 (gameplay): the client's suite at
  the gate, its lane holding the client; safe-wait. G4 (graphics): `page.credits-shown` on its beds, the client's
  credits; right. J1: `audio.heard`, which its first-shape client fails until a graphics stage gives a `GameAudio`
  (the note places it at G4, so J1 meets it done).
- **The third game.** T3 (running, round 5): no new check. T4: the contract's held-state walk. T5: counts-explained,
  count-twice, safe-wait and the first-time player's soft locks, each its own lane's (gameplay) to mend by declaring
  its counts and building its mechanic; right. T7: `page.credits-shown` on the bible's SCP-3125 line, its client's;
  right. A3: core-share.

### 7. The live games, read only (`yard-trunk/yard/runs/beast`, `.../delve`)

Old and new briefs were generated for each next stage (old from a sparse worktree of `34dd8a378` in scratch, removed
after; the runs a scratch copy). Every brief gains head.md's line on an ask to the owner, and its Paths line names a
sentence of `docs/yard/<game>/` that a finding made false. Beyond that: the second game's A3 brief gains the gates of
counts and share with what each needs, bold.spike-proved's `plan.kept` line, and its rows LN154, LN172, LN174 and
LN177 held, LN135 no longer told; A4 gains "The game's client" and `run.client-suite`, the checks of counts, share and
waiting; A6 the same checks; G4 `page.credits-shown` and the looker's `yard play --build`; W1 the credits line and
`page.credits-shown`; G3 nothing else. The third game's T3 brief has its rows held (its draft seats read T3.draft's new
paragraph on counts); T4 gains the CountDef paragraph; T7 `page.credits-shown` and `yard play`; G5 the `GameAudio`,
`bedBuild` and `audio.heard` lines. J1, T5 and T8 are measuring jobs with no brief; their gates gain the checks above.

By hand at the merge: nothing for a stage. The session runs the suites, then the commands in the unit's report (each
run twice against copies of both run folders and the ledger: 0 problems, the second run changes nothing).

## Suites at the final head

At most two workers, on a machine shared with five live runs (load 7 to 43 from outside), at `4d8c383c9` and its
report commits (no code after it):

- **The first game's trace gate** (`node packages/sim/bin/trace.ts --workers 2`, at `fcb2ad507`; nothing under core,
  sim, mechanics, content-noir, protocol, players or `games/four-dollars` changed after it): **101 items, 0 differ,
  identical** (1,736 s). Its text digest (`packages/sim/test/text-digest.test.ts`): 2 of 2, equal to the record. No
  record of the first game moved in this unit (its trace file, its digest file and its folder are the trunk's).
- **`pnpm game --game four-dollars --workers 2`**: ok in 995 s, 38 steps: fast tests 5,348 passed and 4 expected fail
  (as at the trunk), harness tests 553 (one file, `owner-runs.test.ts`, timed out at load 43 and passed run again alone,
  12 of 12), screen checks 258, briefs 93, intake and stop page 140, story checks 53 and 1 skipped, the wiki check 375
  pages, art check 72 and 15 skipped, audio report 15, play server 31, the ledger ok, every typecheck.
- `pnpm typecheck`: 38 projects clean. `pnpm yard ledger check`: ok (351 rows, 106 checks, 186 plants).
- The suites one after another: `harness/test` 553 of 553; `harness/brief/test` 93; `harness/checks/story/test` 53 and
  1 skipped; `harness/intake/test` 140; `harness/test/stage` 81; `harness/test/lanes-run` 31;
  `harness/checks/screen/test` 258; `harness/test/dryrun` 43 of 43 (726 s, one worker).
- The shell's suite 391 and its gfx unit tests 26; the client template's 17; the art check's 72 and 15 skipped; the
  asks' protocol, wiki, core and sim tests 34; in a browser, `cut-labels.spec.ts` and `contract.spec.ts` 2 of 2.

## Not held

1. **A1-scene-narration**: the text game says a map scene's narrated line as the hero's speech (`text.ts sceneLine`).
2. **A share-alike credit's second clause**: `page.credits-shown` holds the bible line's words and each bed's title,
   author and page; it does not hold that a share-alike source's credit says what is made from it is shared alike
   (`creditOf` says it; a game that copies its bible line as written does not).
3. **The exact narrow face**: my pages could not rebuild the third game's centred title whose scroll width equalled its
   width (its client is gone); the walker's both-sides reading is held on the cases I could build.
4. **No check emits `verdict.harness-unread`** yet (A's runner half of HU-NH8).
5. **A log of an older engine** is played loose, not on its own build (HU-NH9b): the owner's soft-locked run of
   2026-12-11 is not readable on today's engine; its class is found by the first-time player on that build.
6. **The asks not answered** (47) and the eight set aside, listed in the unit's report.
7. From the builders' own lists: a process older than its round is not counted foreign (A); the second and third games
   declare no counts, so the checks of counts read nothing of them until their stages declare them (B); names
   squeezing a card's picture, figures that clump, a seed and a run history, a card's amount now, an offer's gloss, the
   text game's intro, an old hook left after a story change (C).
