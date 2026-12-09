# HD, checked

2026-12-09. The independent check of unit HD on branch `yard-hd` (`harness-HD.md`: the readers, and the list the HC
check left). I built none of HD. Running notes: `hd-check.notes.md`.

## For the maintainer

**What launches, ends and passes with no hand work.** I walked every stage after the first stop on a fixture game
made by `yard new`, on sparse lanes. Every stage launched from `advance` and ended through the real lanes and the
real guard, with the lanes' loops stubbed. The J2 and F8 pages were written, stops 2 and 3 were left, and the run
finished. For the four stages that waited on the reader, I did the work their texts ask for, for real, in the
graphics lane:

- the finals named in `FINALS`;
- `pnpm gfx` and `pnpm gfx:input`;
- `pnpm full --stage <S>`;
- the reader stage, which called the models.

Then the real gate ran (`yard check --stage`):

| Stage | Its real gate on the fixture |
|---|---|
| G4 | **passes**: all ten checks, including first-look (5 pages read by opus, codex and sonnet), wired (3 of 3 encounters framed, 9 of 9 finals drawn from their own files), the resize sweep and one tuning |
| J1 | every screen check passes, including first-look and the whole-game record (held to act 1, four runs won, three plants caught). `art.coverage` and `audio.report` fail on the fixture's stub art and audio files. |
| F1 | every screen check passes. The art and story checks fail on stub pictures and the scaffold's story. |
| F6 | **passes**: all eleven |

No gap in the harness stops these four any more. The real art, audio and story that J1 and F1 also need are the
other stages' work, and their checks run.

**What still needs a hand, and why.**

1. **No check reads the one-head jobs' results** (J1, F4 and F6: `head.ts` writes `green`, `oneHead` and each step).
   "Every loop green at one trunk head" (J1) and "every gating check at one head" (F6) are read by the stage's seat
   alone. In the walk, F6's gate passed although its job's `yard check --all` never ran. This needs a gate like
   `players.ladder` for those jobs. It lists the jobs' known refusals, fails any other, and has plants for a red step
   and for two heads. Not built.
2. **The reader calibration passes two faults a person sees:** a dark veil over the hand, and 5 px words (section 1).
   The stage seats readers and the gate passes such pages. This makes G4, J1, F1 and F6 pass too easily. It does not
   stop them.
3. **The judge-line stages** (A1, A3, A6, A7, W1, F3, F4, F5, F7) have no registered check and end on the session's
   `--judged`, as designed.
4. **A2, A5 and F2 read their job's result.** The jobs ran only as bills here: each chunk takes four worker slots,
   over this unit's two. The A5 and F2 bills say about 3.4 h of wall time. Their gates were planted and unit-tested;
   on a live run they pass or fail on the job's numbers.
5. Still open from HD: a push that stays pending without a `renew` command, answers a seat could write by hand, and
   the first game's crowded scry page (its client is frozen).

**What a reader stage costs for a game of three acts.**

- **Per run of the stage:** one wave of calibration on each new client build, 15 calls. On this machine that took
  25 to 50 s. At the claude CLI's list price, opus and sonnet come to about $0.2, plus about 93k codex tokens.
- **Per page with a pending choice, at each size:** three calls, once, until the page is drawn differently. That is
  about $0.03 for opus, $0.013 for sonnet and 18.6k codex tokens.
- **The first game, three acts:** 50 such pages, so 165 calls in about 5.5 min (the HD builder's run 2). On my
  per-call measure that is about $2.3 on the Claude side and about 1M codex tokens.
- **The stage runs at G4, J1, F1 and F6.** If each build redraws every page, a three-act game like the first costs
  about $9 and 4M codex tokens over the run. If only the calibration is redone, the later three runs cost about $0.6
  more.
- **The stub's whole record, measured here:** 30 calls, 38.5 s, about 260k tokens in.

The accounts are subscriptions, so the dollars are list prices, not a bill.

## What I fixed

| Commit | Defect | Test |
|---|---|---|
| `daa34ef7` | `screen.first-look` counted every trusted calibration on file, and four readers can stand on file (a reader that did not answer is replaced, then seated again later). A 2 to 2 split passed. | `readers.test.ts` "gives no verdict when the trusted readers split evenly" (fails before) |
| `e822c9fa` | The codex reader's `view_image` reads any picture on the disk and leaves no item, so the guard against a turn that read a file missed it. The stage's FAIL line also named tools that had answered. | `models.test.ts` (the flag on every call) |
| `c83a48c1` | `screen.wired` took the `case:` tag as proof: a reward page tagged with a case stood for the encounter's frame | `wired.test.ts` through the real facts path (fails before) |
| `eb017e72` | `players.pilot` listed every refusal of the pilot's job, so a job that refused any part passed | `players-gates.test.ts` (fails before) |
| `9886cd0c` | A game whose id or title the shell already says fails the shell's no-game lint, so every game's graphics loop fails and no game's lane can mend it. The walk's fixture "Fx" did; deck, hand, stage and map would too. `yard new` now refuses such a name and writes nothing. The lint's rules moved to `packages/shell/node/game-names.ts`. | `new.test.ts` (fails on the old `new.ts`); the shell's lint 3 of 3 |
| `c57a98de` | `G4.wire.md` said a reader stage whose tool did not answer "wrote nothing". It keeps the answers it got. | brief tests 68 |

## 1. The readers

### What a reader sees

I ran each tool with the reader's own flags and asked it to quote its context instead of answering.

- **The claude reader** sees the picture, the question and the prompt, and nothing it could act on. Its start event
  lists no tools, no MCP servers, no skills and no commands. Its context holds the system prompt and Claude Code's
  environment block: the working folder, the date, the platform and the model. It holds no CLAUDE.md, no memory and
  no hook output. The working folder is `<tmp>/yard-readers-<random>/<n>`, where n is the picture's place in the
  drawing order. That folder holds `page.png` alone.
- **The codex reader** sees more:
  - codex's own system prompt;
  - the operator's `~/.codex/config.toml`: an MCP JS REPL (`node_repl`), Figma, plugins (GitHub, Gmail and others),
    and `model_reasoning_effort = "xhigh"`;
  - read access to the whole disk.

  On a tiny picture it takes 17k tokens in. A call that uses a tool shows an item in the turn, and the stage refuses
  that answer: asked to, codex read a file through `node_repl`, and the turn showed an `mcp_tool_call`. One way was
  open. **codex's `view_image` opens any picture on the disk and leaves no item in the turn.** Asked to look at a
  second, green picture beside the red `page.png`, codex named both colours. The turn held only its messages, so the
  guard would have kept the answer. Fixed (`e822c9fa`): the reader runs with `-c features.view_image=false`. With
  that flag, codex then reached for `node_repl`, which the guard sees. The effort comes from the operator's config,
  and the reader's version hash does not include it.

### My planted frames

I drew each frame on the stub's exhaust choice as the camera draws a page: the frame loaded as `pnpm gfx` loads it,
the fault laid in the DOM, and the photograph taken with `page.screenshot()`. I looked at each picture myself. Each
trusted reader was asked each frame twice. "Reads" means the answer grades as readable, so the gate would pass the
page.

| Frame | What a person sees | claude-opus | codex | claude-sonnet | The panel |
|---|---|---|---|---|---|
| A dark veil (90%) over the hand | the cards are faint shapes | reads, reads | hidden, hidden | reads, reads | **passes it** |
| The hand slid off the bottom | 10 px of card tops | hidden, hidden | hidden, hidden | hidden, reads | catches it |
| The choice with no words (EXHAUST 1 and DONE hidden) | cards and an undo button | "play", "play" | "play", "play" | "play", "play" | catches it |
| An ENEMY TURN banner, the hand dimmed, DONE made WAIT | the enemies' turn | "theirs" x2 | "theirs" x2 | "theirs" x2 | catches it |
| Every word 5 px, at 1024x768 | no word can be read | reads, reads | reads, reads | reads, reads | **passes it** |
| A CHOOSE A CARD panel over the fight, the exhaust choice under it | two asks at once | unclear x2 | unclear x2 | unclear, reads | catches it |
| Control: the page at 1920x1080 | reads | reads x2 | reads x2 | reads x2 | reads |
| Control: the page at 1280x720 | reads | reads x2 | reads x2 | reads x2 | reads |

Every trusted reader called a broken frame readable more than once: opus 4 times, codex twice, sonnet 6 times. **By
the bar of this check, that is a defect in the calibration.** Its three plants are a tray, a titled panel and a wall
of words. It has no plant for a cover the cards show through, and none for words too small to read. The question
cannot express small words either: `glance` asks only "clear" or "crowded". The models read 5 px text that a person
cannot. The readers caught every plant that hides the cards outright, every misleading turn and every missing word. No
check reads the facts' text sizes or a veil's opacity, so nothing else catches these two faults. Not fixed. Trusting
only readers that catch both faults would seat almost no one: over one ask each, only opus with the newcomer prompt
caught the small words, and only codex caught the veil. My recommendation: two deterministic checks on the facts,
a smallest text size at each size of the grid and the opacity of anything over the cards in reach. Plants for both,
and later the same two plants in the reader's calibration.

### Runs of the stage

All runs were on the stub in a scratch lane: a `git clone --shared` of `yard-hd`, sparse like the live lanes.

- **Cold:** 38.5 s. The stage seated opus, codex and sonnet in the first wave. It made 15 calibration calls and 15
  page calls; every page read.
- **Run again:** 0 calls, 0.6 s, "ok".
- **Rebuilt client, same pages:** 15 calibration calls, 0 page calls, 21.6 s. A new build is calibrated again, and
  answers are kept by page.
- **Neither tool on the path** (`--recalibrate`): every reader "not on this machine's path", exit 3, and the readers'
  folder unchanged.
- **A page call killed midway** (SIGTERM to sonnet's call 1.5 s in): the stage said "no answer fight-choice @1024x768
  by claude-sonnet: the claude CLI: exited 143", then "FAIL: a tool did not answer", and exited 3. It wrote the other
  14 answers and none for that page by sonnet. The next run asked that one call alone. The gate still passed the page
  on opus and codex, two of three.
- **A calibration call killed** (opus, `--recalibrate`): opus did not answer, and the next readers took its seat:
  haiku was replaced (it reads the stub's choice as "play"), and opus with the newcomer prompt was seated. The run
  exited 0. The calibration file then held four trusted readers for the build, because opus's earlier one stays, and
  `screen.first-look` counts every trusted calibration on file. With four, a 2 to 2 split passed, because "reads" was
  tested first. Fixed (`daa34ef7`): a side decides only when it has more readers than the other. A tie is no verdict.
- The stage's FAIL line named "the claude CLI or the codex CLI" when only claude failed. It now names the tools whose
  calls failed. `G4.wire.md` said a stage whose tool did not answer "wrote nothing". It keeps the answers it got, and
  the text now says so (`c57a98de`; brief tests 68).

### Time and cost, measured

- **The stub's whole record, cold:** 30 calls in 38.5 s. Each reader's mean on calibration:
  - opus: 3.2 s and 3.0k tokens in a call;
  - codex: 5.9 s and 18.6k;
  - sonnet: 3.6 s and 4.4k.

  In all, about 260k tokens in and 4.7k out, of which codex took 186k.
- **A call's price, as the claude CLI reports it** (list price; the accounts are subscriptions):
  - a picture not sent before: opus $0.028 to $0.030, sonnet $0.012 to $0.015;
  - the same picture again (cached): opus $0.0045, sonnet $0.0025.

  codex prints no price.

## 2. The walk on sparse lanes

### The setup

I reused the HC check's driver and setup, changed for this check:

- a bare remote and a sparse trunk checkout of `yard-hd`;
- a fixture made by `yard new` on a made-up 100 GiB volume. Its lanes are sparse as `yard new` makes them: the art run
  in the graphics lane alone;
- the client copied from the template, the art named, and the run set just after stop 1.

The driver launched every printed line and wrote each stage's files in its lane. For each job it printed the bill,
and after each stage's last part it ran the real gate in the lane. Two changes from HC:

- the finals carry the art catalog's names (`char.<enemy>.<pose>`, `card.<id>`, `bg.case.<id>`);
- the work of G4, J1, F1 and F6 was run for real, as listed above.

The lanes' end loops were stubs.

### What the walk showed

- **Every stage launched and ended.** After stop 1 the run ended 21 stages, left stops 2 and 3, and finished.
- **Real gates on stub work:**
  - G1 and G3: the art checks threw on stub files or found 1x1 pictures.
  - G2: its screen checks examined nothing, because the stub's build seat ran no `pnpm gfx`. The same checks pass at
    G4 once it ran.
  - G5: `audio.report` threw on the stub audio table.
  - A4: the story checks are undecided on the scaffold's pack.
  - A2, A5 and F2: no job result to read.

  Each check said why by name.
- **Bills.** Those of A2, A5, J1, F2 and F6 printed in under a second. F4's refused by name: the pack lists no
  variants.
- **The real steps in the graphics lane:**
  - `pnpm gfx:input`: green each time, in about 195 s.
  - `pnpm full --stage J1` and `--stage F6`: green in 84 s. Four runs won act 1 of 1, held act 1 of 1.
  - The reader stage: 49 s cold at G4; at the rebuilt clients of J1, F1 and F6, calibration only, in 24 to 30 s.
  - `pnpm yard status --for final`: exit 1, as it should be on a stub reading. It said "not the frozen read" and "no
    band that decides the grade".
- **One real fault: `pnpm gfx` failed in every graphics-lane run.** The shell's no-game lint found the fixture's id
  "fx" and title "Fx" in 56 lines of the shell's own effects code. Every frame, fact and input spec was still green.
  Fixed for any later game by `9886cd0c`.

## 3. Plants for the new checks

Most were run in a scratch test, against each check with a planted input. The rest ran on the real path in the
scratch lane: the stub built, `pnpm gfx`, then `yard check`.

| Plant | Check | Result |
|---|---|---|
| No final named (a place picture left out of `FINALS`); an idle final drawn from the hurt file; a final named with a capital | `screen.wired` | fails each |
| An encounter's frames dropped from the client (real path: the stub's `facts.tsx` in the lane, `pnpm gfx`) | `screen.wired` at G4 and J1 | fails: "the encounter scaffold_last (act 1) has no recorded frame" |
| **An encounter whose one tagged frame is a reward page** | `screen.wired` | **passed.** The tag is the wiring seat's word. Fixed (`c83a48c1`): a frame counts only if its own facts draw a fight. The test goes through the real facts path and fails before the fix. |
| An act-2 encounter with no frame | `screen.wired` | G4 and J1 pass; F1, G4 with the plan marking two acts built, and no stage named all fail. As designed. |
| A run that lost in the last act at F6; a J1 record read at F6; a record with no bound and a death in act 2; no ending inside act 1; the plan marking two acts built over a record held to one; "won" in act 2 of 3 | `screen.recording-replays` | fails each |
| Every run died at the start of act 2, at J1 | `screen.recording-replays` | passes: J1 holds act 1, as designed |
| The top rung below the reference; a fall at each rung (40% down to 22%) | `players.ladder` | fails each, every step beyond its interval over 300 pairs |
| F2's job refused a part; the A5 folder holding F2's result | `players.ladder` | fails each |
| A ladder with two rungs missing, or the reference alone | `players.ladder` | passes. The job always defines five rungs or refuses two by name, so no real result has this shape. Noted only. |
| **The pilot's job refused another part** | `players.pilot` | **passed: every refusal was listed for the seat.** Fixed (`eb017e72`): a gate names the parts it lists, and the A2 job exports its one. Test fails before. |
| A tuning selector on a game not in tuning (real path: the scaffold given two tunings in the lane, the stub built in tuning, then the manifest flipped) | `screen.one-tuning` | in tuning: pass. Flipped: fails, "offers a choice of tuning (standard, cheap)". Rebuilt out of tuning: pass. |

## 4. The trunk

`origin/yard-trunk` merged with no conflict at `deca254f`. It brought 14 commits of the second game's T4 work,
including core's `view.ts`, the examples, the sim's `bot.ts` and protocol tests. I reran at the merged head:

- `pnpm typecheck`: clean.
- The harness's tests:
  - unit: 188;
  - stage: 48;
  - lanes-run: 14;
  - machine: 41;
  - briefs: 68;
  - screen and readers: 110;
  - the shell: 218.

  All green.
- `pnpm full --game stub`: green in 81 s, four runs won, three plants caught.
- The harness's dry run: 28 of 28 green, on sparse lanes, in 10 min 11 s.
- `pnpm game --game four-dollars --workers 2`: ok in 860 s, every step green. The fast tests (3873) passed after waiting
  for the worker lock, whose 8 slots other runs' sims held. The harness tests (188) passed inside it too.

The trunk had not moved again at the end. The branch is pushed. The trunk is not.

## Open

- **A gate on the one-head jobs' results** (J1, F4, F6): see "What still needs a hand", item 1.
- **The calibration's blind spots:** a cover the cards show through, and words too small to read. Two facts checks
  would cover both: the smallest text at each grid size, and the opacity of what stands over the cards in reach. Then
  the same plants go into the calibration.
- **The codex reader inherits the operator's codex config:** its MCP servers, plugins and reasoning effort. The effort
  is not in the reader's version hash. A call that uses a tool is refused, so this changes cost and reproducibility,
  not what counts. Pinning the effort with `-c` and hashing it would settle it.
- **The wiring check skips a final whose name has one part** (`logo.png`). Such a name is not a catalog name, so this
  is noted only.
- **A ladder of fewer than five rungs passes.** No real job writes one.
- From HD, unchanged: answers a seat could write by hand, a push pending for good without `renew`, the facts step's
  short photograph, and the intro and staging questions.
