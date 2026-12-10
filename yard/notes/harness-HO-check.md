# HO, the check and the merge (2026-12-10)

The independent check of the three builders of harness unit HO and their merge, on branch `yard-ho-a`. HO-A built the
runner's part (a kept remark told to the next game at once, the story at every stop, the slice's pictured intro, the
job launch), HO-B the tools (a game's own wiki, the image tool, the art checks, the defeat look, the titles list), HO-C
the map of branching paths. The progress log is `ho-check.notes.md`; scratch, outside every checkout, is
`yard-ho-scratch/check/`. The unit's report for the owner and the maintainer is `harness-HO.md`.

## The merge

`origin/yard-ho-b` (e4434ab63) and `origin/yard-ho-c` (516f83452) into `yard-ho-a`, then `origin/yard-trunk` twice
(396d5787f, and d2a5b05fe at the end). All three were cut from the trunk at 7884fe9c8. No file was changed by two builders,
so every merge was clean as text. What each left for the merger is in 927d9b8b2:

| From | Line | Where |
|---|---|---|
| A | `screen.intro-pictured` gates T7 too | `harness/checks/screen/intro-pictured.check.ts` |
| A | the job's launch row, intake's stages, a harness gap waits for the harness's fix | `.claude/skills/yard/SKILL.md` (in the merge, so the session reads them from the trunk at once) |
| B | the generator builds a game's wiki from what it declares; rules pages from its modules | `harness/stages/W1.md` (500 words: "must build to the same pages", one word cut) |
| B | `titles.py fill` | `harness/stages/T1.architect.md` (500 words: "a series" cut from the examples) |
| B | the kept screens' floor of strong colour, `record.ts --style-screens` | `harness/stages/T6.synthesis.md` |
| C | LN21's line carried to T2, T6, T3, T4, A1 and T7 | `ledger/rows.json`, `intake/carry.json`, by `yard note --bind` from a scratch copy of the runs |
| C | the map's line | `harness/stages/T3.draft.md` (348 words) |
| C | the lab names a way on a map by its stop's kind | `packages/discover/src/harvest.ts kindOf`, its test `games/stub-map/test/lab-kind.test.ts` (red before: `travel:1a`) |

Not mine to make, so in `harness-HO.md` for the lanes: delve's `movesShown`, the beast's content `map`.

A found, and restored, six HN rows the trunk's LN25 note had put back from a stale ledger (LN22, L20, L54, L103, L110,
B5.14-office). The trunk's later notes (LN26 to LN28, and delve's LN63 to LN66) only append; after each merge the six
read as HN left them and `yard ledger check` says ok.

## Defects found and fixed here

Each with a test, red before and green after:

1. **The same remark filed twice was two rows** (7f3358d42). Intake given the same message again, or `yard note` run
   again, wrote a second row, and every seat of every later game read the rule twice in its brief. A row now holds a
   remark in the same words, rule and scope once; the second filing writes nothing and names the row
   (`intake/apply.ts filedAs`, `cli.ts`, `cmd/note.ts`; `intake/test/filed-twice.test.ts`).
2. **The story at a stop printed lines with no words** (3dc29a2fd). The first game's bible closes some scenes on an
   empty line; its page showed eleven speakers with nothing after the colon and counted them
   (`stop/story.ts`; `stop/test/told-empty.test.ts`).
3. **A map drawn in a game's own markup passed the golden rule** (027490356). A game whose content declares its map,
   with a client that draws it without the page's declaration, was read as a run with no map and asked nothing. It
   fails now (`screen.map-undeclared`); one hidden path and a stop drawn with no kind were already caught, and are held
   by the same test (`checks/screen/map-shows-ahead.check.ts`; `checks/screen/test/map-golden-ho.test.ts`).
4. **The image lock followed TMPDIR** (b3ad1ebd6; the beast's ask T6-image-lock, filed while HO ran). A seat that
   points TMPDIR at its scratch held a lock of its own, so two seats ran six image jobs. The lock lies at
   `~/.cache/yard/codex-image.lock`, beside the worker lock, unless `YARD_IMAGE_LOCK` names one
   (`tools/art/codex_image.py lock_path`; `test_codex_image.py LockPath`).
5. **The lab's forced arms named a stop by its place**, `travel:1b`, a place on one seed's map (927d9b8b2, C's line).

## 1. Intake: a remark reaches the next game

On a copy of the harness (`check/h`) with scratch runs `alpha` and `beta`:

- Through intake, an every-game remark for alpha naming G2 and T7 (LN63): in every seat's brief of beta's G2 (5) and
  T7 (5), rule and quote, "told until the check `screen.owed-on-screen-census` is built"; in none of A3's or F1's.
- Through `yard note`, one carried to A4 and G4 (LN64): in beta's A4 (5 seats) and G4 (its one brief).
- With a reason, through both (LN65, LN66): in none of beta's G2, T7 and G5 briefs. Alpha's pending stages carry them,
  as its late notes.
- Bound to a check (a scratch `content.owed-census` at A3): beta's G2 and T7 now say "held by the check
  `content.owed-census` at A3"; A3 prints it as a checked row. The owner's quote is no longer printed once a check holds
  the row, as for every checked row.
- My breaks. A remark naming no stage: refused through intake (exit 1) and `yard note` (exit 2), with the list of
  stages; the ledger, the late notes and the inbox unchanged. A stage already done (alpha's T2 marked done): written,
  with "bears on stages already done: T2 ... pnpm yard back --game alpha --to T2 --note LN67"; beta's T2 carries it.
  The same remark filed twice: two rows, each told (LN68, LN69; LN70, LN71). Fixed, defect 1.

Every-game rows a new game meets nowhere (not held by a check, a default, an edge or a stop part, not a judge's, and
named in no first-round brief of a game with no rows of its own; `check/tools/met.ts`):

| Where | Not met |
|---|---|
| HN (b6362b032) and the trunk HO started on (7884fe9c8) | 45 |
| This head | 32 |

The 13 now met: L26, L34, L42, L43, L75, L76, L84, L112, L116, L141, L142, L143 (told at the stages that decide them)
and B5.22-story-shown (bound to the stop page). The 32 still met nowhere: L19, L22, L29, L30, L35, L44, L46, L49, L52,
L65, L67, L68, L69, L71, L73, L77, L79, L89, L105, L114, L118, L119, L123, L125, L132, L134, L135, P3, B5.14-rarity,
B5.14-rarity-shown, B5.15-patterns, B5.15-rl. A says 30 of them are said in the words of the stage texts that decide
them; I read five and found each said (L22 in A3.draft and A4, L132 in F3, L118 and L119 in G2, L125 in A3's texts). L46
(another model family plays) and B5.15-rl (a trained player) are decided by no stage.

## 2. The story at a stop

The first game's page, built from a scratch run on its files as they are: the title, the hook, then "Act One", "ACT
TWO", "ACT THREE" under their cards, every scene in play order with "(one of three a run sees)", "(if you take it)",
"(on Hard; if you take it)", "(after Down in the Wine Cellar)", then "How it ends". It reads as the story in the game's
own words. Two faults: the empty lines (fixed, defect 2); and 36 lines spoken by people the first game's cast does not
name show as "Someone", with a note under the box that quotes each speaker's id ("road_kid", "harbor_cop"). That note
holds the workshop's ids; it appears only for a game whose cast leaves a speaker out, and the beast's (231 lines) and
the second game's (170 lines) leave none out. Named, not changed: the cast of the first game is its own.

A scratch game with a small bible (`tide`, through `yard stop 2`): its six lines in order with their speakers, the act
card, the ending, the owner's line marked "(your words)". An act with only its ending prints its card with nothing
under it. A planted line taken out of the telling fails `told.test.ts` (two tests).

## 3. The slice's intro

`stop/test/intro-t7.test.ts` (52b587e91): `screen.intro-pictured` is registered at T7 and `screen.intro-read` is not;
an intro of one page of words fails; two screens, the second its stand-in, pass, and the stop page says "The intro's 2
screens draw one picture not made yet as a stand-in: screen 2 (panel/town)." Red with T7 taken out of the stages. T7's
brief now lists the gate with what it reads.

## 4. The job launch

`test/dryrun/job-wrong.test.ts` (763d6dcf7), on the dry run with a stand-in job: a workflow round recorded as a job is
refused; a job's part given a run id is refused; a stage not ready launched as a job is refused and starts nothing; the
launch recorded, then run again while the job runs, keeps one process and one record; advanced while it runs, the job
is not read; once it exits it is read and the stage ends, with nothing of it left running. The stages whose first round
is a job: T6, T5, A2, A5, J1, F2, F4, F6. The job's own command run by hand beside the runner's is refused by its
`job.lock`.

## 5. The map

- **The generator's promises on my seeds**: 500 seeds of my own for each of 7 rule sets (the four of C's test, the
  beast's settled plan written as rules, 4 rows and 3 to 6 wide, 16 rows, 2 wide), walked by my own code: no fault,
  every stop reached and reaching the last fight, no crossing as the shell places stops, every route meets a fork every
  three rows and a fork between kinds, the spacing held. About 900,000 routes walked.
- **Ten maps from the text game** (`check/maps10.txt`): a route can be planned from the text alone. One line a row,
  each stop's place, kind and where its paths lead, the pay of each kind. Typed `1b`, `go 2c`, `3c`, `5b` on seed 1000:
  each taken; a stop with one way on goes straight on, and a way typed that is no longer open says "no path leads there
  from where you stand (go to 5a, 5b, 5c, 5d)".
- **Saved mid-act and resumed**: 40 seeds, saved on row 3 or later, put through JSON and `migrateSave`, played on by the
  same choices: 40 of 40 the same end.
- **The first two games untouched**: content hash, save schema (13) and a digest of whole runs' states and text, at the
  trunk and here: the second game's, the first game's and the stub's identical. The trace gate and the text digest are
  in the runs below.
- **Every player finishes a map run** on the fixture: expert, mid, newcomer, careless and greedy 6 of 6 won, random 0 of
  6 (it finishes, and loses its fights).
- **The route measure**: `pnpm sim:route-gain --game stub-map` gives 0.0, as C says (a rest row before the last fight).
  On a copy whose foes hit for 12, on Hard, 100 seeds: planned 56%, random 25%, a gain of 31.0 points [20.0, 42.0], and
  5.8 [3.5, 8.0] more health at the last fight. C's numbers, exactly.
- **A real browser** (the fixture built and served on port 4911, stopped after): a whole act at 1024 by 768 and at 1440
  by 900, once by the keyboard (Tab to the stop, Enter) and once by touch (a tap) at each size, each run won. At every
  map page the stop the player stands on carried the mark and "You", and the stops open were exactly the engine's ways
  on, drawn as buttons. No page error. The place's picture under the map is the fixture's stand-in; the walked way is
  solid, the stops passed faded, the ways open hot with their paths dashed.
- **`screen.map-shows-ahead`**: fails one hidden path, a stop drawn with no kind, and (after defect 3) a map drawn in the
  game's own markup with the declaration missing.

## 6. The tools

- **The wiki**: the first game's, built at the trunk and here, 365 files, `diff -r` empty. The stub's is its own: 22
  pages, "You play the hero", the scaffold's cards; `wiki.no-differ` would fail its front page, as it should.
- **Provenance paths**: `art.public-paths` fails a file with an absolute path and prints the home folder as ~; the
  image tool, run against the stand-in, writes none (B's tests). Read on the live art runs, read only: the beast's 104
  files pass; the second game's fail 64 of 157; the first game's fail 1,319 of 1,765.
- **A stopped batch**, beside a session of another run: its own three sessions stopped, the other left running, the
  lock released, exit 143 and `{"stopped_by": "SIGTERM", "sessions_stopped": [three], "lock": "released"}`.
- **The art hint**: B's test; a game with no art block is told so, with what T6 does.
- **Strong colour on composed screens**: the second game's kept screens record a floor of 71.0% (into a scratch copy of
  its references). Its round-4 draft screens: 20 of 20 under it (20.4% to 63.3%); its kept screens: 0 of 20. With its
  live references, which record no floor yet, the part is undecided and prints the least (14.5%). The first game's
  floor is recorded (39.1%). The plant `art.dull-screen` is caught (`screens.test.ts`).
- **The defeat look that stays**: the figure lies in its defeat pose for the rest of the fight at reduced, light and
  lively motion, a save opened mid-fight draws it down, a cut waits only until it lies still (`stays-down.test.ts`, 8).
- **The titles command**, on two small saved pages: 5 titles with where and when read, the same bytes on a second run,
  lint clean.

## 7. The first game

In the runs below: the text digest's sample, the trace gate, `pnpm game` at 2 workers, its wiki byte for byte. Nothing
the first game plays or prints changed.

## 8. The live games (read only)

The beast has passed T0, T1, T2 and T6 and runs T3 round 1; the second game has passed T0 to T3 and T6 and runs T4
round 3. Their next briefs, generated from copies of their runs by the trunk's harness and by this
merge:

| Stage | The beast gains | The second game gains |
|---|---|---|
| T3 (a round after this one) | L26, L42, L75, L76 told; LN21's map line; B5.14-office as HN worded it | the same, without LN21 |
| T4 | LN21's map line | nothing |
| T7 | the gate `screen.intro-pictured`; L20 and LN22 held by `screen.map-shows-ahead` again; LN21's line | the gate; L20, LN22 |
| A1 | L141, L142 told; LN21 | L141, L142 |
| A3 | L34, L116 told | the same |
| A4 | B5.14-office as HN worded it | the same |
| G2, G4 | L143 told; L20, LN22 | the same |
| W1 | L84, L112 told; L54, L103 held by `wiki.pages` again | the same |

Every brief's head also gains the harness-gap sentence (B5.18-harness-gap).

No new gate sits at a stage either game has passed:

- `art.public-paths` gates T6, G1, G3 and F1. Both passed T6. The beast's art passes it; the second game's would fail
  at G1 on its 64 files, which is right (they name the account in a public repository): its graphics lane runs
  `paths.py fix` before then.
- `screen.intro-pictured` at T7: neither has passed T7 (the second game went back to T3). The second game's intro is
  one page of words (`games/delve/client/intro.ts`), so its T7 fails until it writes `Intro.screens`: right, by 5.24.
- `art.screens` holds strong colour from T7: the second game's references record no floor yet, so its T7 reads
  undecided and fails until its lane records the floor (one command, in `harness-HO.md`).
- `screen.map-shows-ahead` on a game whose content declares a map: the beast's content declares none before A1.
- The stages running now (the beast's T3, the second game's T4) keep their briefs, and no check was added at either.

What the session does by hand at the merge: nothing beyond `harness-HO.md`'s commands. Its eleven answer lines, run
twice on a copy of the live runs: the first closes each ask, the second changes nothing; T2-plan-settled, T6-scene-line
and T6-video-bar stay open. The beast's running T3 keeps
the brief it started with.

## Runs at the end (from `yard/`, at the pushed head)

At 396d5787f (the three builders, the fixes above and the trunk's first merge), every test with `TMPDIR` in the
check's scratch folder:

| Command | Result |
|---|---|
| `pnpm typecheck` | 33 projects clean |
| `pnpm yard ledger check` | ok: 250 rows, 75 checks, 128 plants, 72 pending, 13 of them told meanwhile |
| `vitest --config harness/test/vitest.config.ts` | 363 passed (351 at HN, A's 5, B's 7) |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` (with the stop page's) | 103 passed (A's 95; filed-twice 3, told-empty 2, intro-t7 3) |
| `vitest --config harness/checks/screen/test/vitest.config.ts` | 211 passed (C's 207; map-golden-ho 4) |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed (A's job-launch, my job-wrong), 505 s |
| `vitest --config packages/shell/vitest.config.ts` | 309 passed |
| `vitest run packages/wiki/test` | 128 passed |
| `vitest --config tools/art/check/vitest.config.ts`, `tools/art/vitest.config.ts` | 61 passed and 12 skipped; 74 passed |
| `python3 -m unittest discover -s tools/art -p 'test_*.py'`; `python3 tools/research/test_tools.py` | 9 passed (B's 7, LockPath 2); 47 passed |
| `pnpm game --workers 2 --game four-dollars` | ok in 269.6 s (fast tests 4,184 passed, 22 skipped; wiki check 360 pages) |
| `pnpm game --workers 2 --game stub`, `--game stub-map` | ok in 274.1 s and 283.3 s |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (701.7 s) |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| the first game's wiki against the trunk's | 365 files, `diff -r` empty |

Then the trunk merged again (the second game's T3 round 4 and its records, its LN63 to LN66, appended): `pnpm
typecheck` 33 clean, `pnpm yard ledger check` ok at 254 rows with the six HN rows as HN left them, the brief suite 84
and the intake suite 103 passed.
