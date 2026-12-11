# T7 r9 p0: verifier

Stage T7 (the slice) of `delve` (*The King Below*), round 9, after the owner's send-back (LN44, LN48, LN70). Lane:
graphics, at `yard-trunk-lanes/words`, branch `yard/delve/T7`, head `3bf9d80f3` (clean). I changed no code. Every
break below was made on a clone of the lane's `yard/` folder in my scratch folder and put back after its run. Paths
are from the lane's `yard/` folder unless they start with `docs/` or `art-runs/`.

## Verdict

The slice holds what the builders say it holds, with one gate failing and three holes in its tests.

- **The gate at head fails on one gate, `screen.harder-way`, and on content only.** I ran
  `pnpm yard check --stage T7 --game delve` at `3bf9d80f3`. Every other gate passes, and the result matches the
  integrator's.
- **The client is sound at head.** `tsc -p games/delve/client` and `tsc -p games/delve/client/test` report 0 errors.
  The client suite passes 343 of 343 tests in 10 files (272 s).
- **The tests catch 32 of 35 deliberate breaks.** That includes LN114's claims: the template's page sweep fails a
  wrong cost on 108,928 claims and a false "stays" on 264.
- **Holes in the tests.** Three breaks pass every client test: Work's tooltip removed, two Tempers both counted, and
  Work's word replaced by a glyph. The gate holds the last one. Nothing holds the first two.

## The gate at head

`pnpm yard check --stage T7 --game delve`, run in the lane with no `--record`. It read the records of this tree
(client build `c102c52aa6cb`, 59 frames at 5 sizes). The verdicts are in
`yard-trunk-lanes/delve/scratch/checks/delve/verdicts/T7.json`.

| Check | Class | Result |
|---|---|---|
| `art.screens` | band | pass, 40 examined |
| `page.every-card-renders`, `page.says-true` (LN114) | gate | pass, 9,760 pages and 108,970 claims |
| `screen.clipping`, `dress`, `figure-size`, `glyphs`, `hand-veiled`, `intro-pictured`, `pending-choice`, `resize-sweep`, `text-contrast`, `text-size`, `truth`, `words-at-rest-fight` | gate | pass |
| `screen.harder-way` | gate | **fail**: the harder way The Ice Cave pays nothing beyond a plain way that a word could draw, on `run-elite` at all 5 sizes |
| `screen.map-shows-ahead`, `screen.scene-shown` | gate | pass, 0 examined: delve declares no map and no scene |
| `page.look-alike`, `words.cold-read-list` | advisory | fail (187 pairs open "Width N."; the cold read read 0 lines) |

**The harder way's failure is the content's.** I probed `packages/sim/src/fight-pay.ts` on the pack at head
(`scratch/.../verifier/pay-probe.ts`). In Acts 1 and 2, every fight, plain or elite, pays one card choice and nothing
else a player sees. Gold is not spendable. The bosses of Acts 1 and 2 add a relic choice. In Act 3 the elite and three of
the plain fights pay a named thing each. The gate fails only on the Act 1 frame `run-elite`, where the page draws
"Harder" and has no pay to draw beside it. The page is not at fault (ask T7-elite-pay, A4's; LN45 (3)).

**The two reads of 0 are the checks' own rule, not a gap in this stage.** `screen.map-shows-ahead` says that a game
whose run pages declare no map and draw none has no such map, and the rule asks nothing of it. Delve's run page is
the dig section the owner asked for in LN46: three ways on, the rock to either side shut, and the harder way marked.
No row of delve asks it to show the rows below. Whether delve's run layer becomes a map that can be planned ahead
(LN22) is A1's to decide (LN28).

## Deliberate breaks

I made 35 breaks, each one change to the client that a rule or an owner's row forbids, and ran the client tests that
should catch it. A break counts as caught only by a test that does not fail on the clone's baseline. On the clone, one
test of `look.test.tsx` fails because `art-runs/` is a symlink there ("names every final the art run keeps"), so that
test is left out of the tally. The tool is `scratch/.../verifier/breaks.py`, with its tally in `tally.py` and each
run's log beside it.

| Break | What it holds | Caught by |
|---|---|---|
| The face's cover from a rule of the page's own (`onFace` ignored) | LN106 | `light-leaves` (6 tests), `rendered` (2) |
| Drive Home's line drops "× Cairns"; laid, it shows its base hit | LN107, T4-drive-op | `fight` |
| Light the Room built, or laid, as the Lampstone | LN108 | `fight`, `rendered` |
| Fire marks keyed by place, not by uid | T5-beside-marks | `fight` (2) |
| "Harder" not drawn; the elite mark not set | B5.24-harder-shown | `run-page` |
| Shut faces not drawn | B5.27-run-page, LN46 | `run-page` |
| The way taken not drawn | B5.27-run-page | `run-page` |
| The intro cut to two screens | B5.24-intro-pictured | `words` |
| Both Folds counted | T5-fold-chip | `engine`, `rendered` |
| `alone` with no cards to its right | T5-alone-line | `engine` |
| A foe that picks at random not said; moves listed backwards; the wrong next move | T3-moves-order, LN53, LN67 | `rendered`, `fight` |
| Whole rings only | T5-ring-half | `rendered` |
| Struck Lode's ore chip gone; its beat gone | T5-loosed-beat | `rendered`; `beats` |
| No floor on a row of marks | `screen.text-size` | `rendered` (2) |
| A fight's backdrop key wrong | every fight on its plate | `look` |
| Count and beside numbers missing from `truth` | `screen.truth` | `facts` (3; 2) |
| At OFF a blow's hold kept | LN39 (1) | `beats` |
| "three King's Folks" | T4-pack-names | `run-page` |
| Every figure under a third of the room | L57-figure-size | `fight` (14) |
| Pressing a laid card fires Work in place of lifting it | LN43 (lift until Work) | `rendered` (4) |
| An intent's number dropped | L74 | `fight`, `rendered` |
| A hidden intent shown | LN43, LN53 | `fight`, `rendered` |
| A foe's statuses dropped from under it | L74 | `fight`, `rendered` |
| The same face break, read by the page sweep: the face's chip claims a leaving light "stays" | LN114 (`page.says-true`), LN106 | `pages` (264 claims wrong) |
| A hand card's cost claim one block wider than its width | LN114 (`page.says-true`) | `pages` (108,928 claims wrong) |
| **Work's tooltip removed** | the T7 text: "a tooltip on everything" | **nothing** |
| **Every Temper counted** (`counts: true`) | T5 roads: of two Tempers only one counts | **nothing** |
| **Work's word replaced by a glyph** | L61, L61-dress | **no client test**; the gate's `screen.dress` reads a control's visible words, so it holds it at the gate (not rerun with the break) |

## Findings

Worst first. The fixer takes them. None is in another lane's paths except where an ask is named.

1. **`screen.harder-way` fails the gate** (worst 4). The Ice Cave pays nothing beyond a plain way. This is content:
   ask T7-elite-pay (A4, LN45 (3)). The page draws whatever `payWords` gives, and the break table shows its tests
   hold the mark and the word "Harder".
2. **No test or check holds "a tooltip on everything"** (worst 2). With Work's `tip` removed, every client test
   passes, and no screen check reads whether a control has a tooltip. Wanted: a client test that every control on
   every scripted frame anchors a tooltip, and an ask to the harness for a check that does the same for every game.
3. **Two Tempers are never tested** (worst 2). With `counts: true` for every Temper, `engine`, `fight` and `rendered`
   pass: no test lays two. Ask T7-temper-counts (gameplay) says the module cannot yet name the Temper it counts, so a
   row with two Tempers can mark both as counted today. Wanted: a test with two Tempers that holds exactly one as
   counted, failing until T7-temper-counts lands, and marked as waiting on it.
4. **The input loop is not green** (worst 2). `pnpm gfx:input` passed 36 of 37 in the integrator's last run
   (`integrator/gfx-input-6.log`). `play.spec` stops at its flash check on a first Work where no blow lands (ask
   T7-flash-turn, harness), so in that run the rest of the play spec (save and continue, the ending, the recorded run)
   is shown only by the integrator's scratch copy (`integrator/play-probe.log`: 2 passed, "flashed false").
5. **The cold read read no line** (worst 2). `words.cold-read-list` examined 0, because one reader was seated (ask
   T7-cold-read-seat-2, harness). The new intro and every new tooltip of this round (the roads' counts, beside the
   course, the moves in order, the run page) have not been read cold (B5.21-words, LN34).
6. **Work's plain word is held only by the gate** (worst 1). The client's tests pass with "WORK" replaced by a
   glyph. `screen.dress` would fail it, but only after `--record` remakes the records.
7. **`page.look-alike` (advisory) reads 187 pairs** (worst 1). Every card's words open "Width N." (ask
   T7-width-opening, gameplay).

## The owner's rows, read on the build

- **L57, L58, LN48 (the voxel look).** I looked at the meadow, the Stair and the Old Country at 1440 and 1024, the
  widest course at 1024, and the run page at 1440 and 1024. Wren, the wolves, the crawlers and the King's Folk are
  built cube figures on built plates. Each place has its own lead hue (night green and blue, the Stair's teal, the Old
  Country's violet and rose), with no orange lead. `art.screens` passes its band. The one foe of `old-country-8` is a
  stand-in, and it reads flatter than the built figures beside it. The integrator's report lists it among the stand-ins.
- **B5.24-intro-pictured, LN47.** I looked at the three intro scenes at 1440. Each is one picture with one line, and
  the third has the King's one line. They say who the player is (Wren) and why the first fight comes to her door. The
  hook on the title page says why she digs down.
- **B5.27-run-page, LN46.** The run page is the dig section: the way taken, Wren in the last row dug, three ways on,
  the rest of the row marked shut, and the boss at the foot. The harder way is ringed in rose and says "Harder", with
  no pay beside it (finding 1).
- **L74, L100, L140, B5.13-resize, L60, L108, L61-dress, L57-figure-size.** Their gates pass at head, and the breaks
  above show the client tests hold an intent's number, statuses, a hidden intent and the figures' size.
- **B5.26-send-up, LN7.** A search of the client, the content and the modules for the research's list "Belongs to one
  game" found no name from it.
- **LN31 (2).** Every ask addressed to graphics is closed (all 14 by T7), and none is open.

## What I kept from the base, and why

My base is the r7 seat's work, which held no verifier. I kept the r9 integrator's build and records: I did not rerun
`pnpm gfx` or `pnpm gfx:input`. A rebuild at head stamps a new commit into the build, so the records the gate and the
lookers read would no longer be of the build on disk. The gate at head read the integrator's records and found them
of this tree.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Breaks made on a clone in my scratch, never in the lane | Break the lane's files and restore them | The brief: I change no code. A clone (`cp -c`) costs no disk and leaves the lane as the integrator left it | Rerun `breaks.py` against the lane |
| The browser loops are not rerun | Rerun `gfx` and `gfx:input` at head | A rebuild restamps the build and desyncs the records from the build the lookers play. The gate at head read records of this tree | Run both and then the gate with `--record` |
| The map and scene checks' reads of 0 are not findings | Call the golden rule unchecked | The check's own rule asks nothing of a game that declares no map. The owner's LN46 asks for three ways on, not a map to plan on | A1 declares a map, and the check reads it |
| A break the gate holds and the client tests miss scores 1 | Score it as a missed break | `screen.dress` reads visible words on the control that moves the fight on | Score it with findings 2 and 3 |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing: LN1 to LN114. LN112 to
LN114 were there when I started (after the brief's launch list). No row came after. Each row is in the result.

## Open

1. `screen.harder-way` fails on content (ask T7-elite-pay, A4).
2. No test or check holds a tooltip on every control (finding 2).
3. Two Tempers are untested, and the module cannot yet name the one it counts (finding 3; ask T7-temper-counts).
4. The input loop's play spec stops at its flash check (ask T7-flash-turn).
5. The cold read reads no line (ask T7-cold-read-seat-2).
6. Work's plain word is held only at the gate (finding 6).
7. `page.look-alike` (advisory; ask T7-width-opening).

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768, and a dull turn reported as a finding.
- The browser loops at head, which I did not rerun (above).
- The cast beyond the built batch (G1's), drawn as stand-ins until then.
- The run layer as a map that can be planned ahead, if A1 makes one (LN22, LN28).
