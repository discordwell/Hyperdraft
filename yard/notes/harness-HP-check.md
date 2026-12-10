# HP, the check and the merge (2026-12-10)

The independent check of the three builders of harness unit HP and their merge, on branch `yard-hp-a`. HP-A built
the run on a map (a scene by row, a prize stop, fights dealt on entry, `content.map-made`, `content.route-gain`) and
read the routes measure's filler hand by hand; HP-B the shell's frame (`screen.dress`) and the art check's scenes;
HP-C the balance read of the owner's runs, the speakers on the stop page, `engine.promise-examples` and
`engine.text-from-data`. The progress log is `hp-check.notes.md`; scratch, outside every checkout, is
`yard-hp-scratch/check/`. The unit's report for the owner and the maintainer is `harness-HP.md`.

## The merge

`origin/yard-hp-b` (4d88949e1, merge ccfd10df9) and `origin/yard-hp-c` (a93bef76f, merge 8510778e2) into `yard-hp-a`.
`origin/yard-trunk` was d1fa4c423, already in all three; it moved once while the check ran (90611f7e9: the second
game's T5 round 6 records and LN71), merged at 0a84f17c7 with LN71 appended after HP's rows. One file was changed by
two builders: the ledger. A and B only appended rows (A: `B5.27-map-made`, `B5.27-route-matters`; B: `L61-dress`),
C rebound four (`L26`, `L42`, `L52`, `B5.23-balance-read`), and I rebound LN21 (below). The merged ledger holds every
other row of the trunk as the trunk left them, read row by row against each side: 265 rows. `pnpm yard ledger
check`: ok.

What each builder left for the merger, done in bbe32f7fa:

| From | Line | Where |
|---|---|---|
| A | the prize's leave control reads LEAVE and moves on | `harness/scaffold/client/views.tsx` |
| A | LN21's line names the scenes by row, the Stores room as a prize, dealing on entry, each piece's row and follow-ups, and the plan's worked example | `harness/ledger/rows.json`, by `yard note --bind` from a scratch copy of the runs |
| B | T6 records a kept style's scenes and carries the accepted scenes' line (391 words) | `harness/stages/T6.synthesis.md` |
| C | "He says he played": run `pnpm yard balance` at once and give him what it says | `.claude/skills/yard/SKILL.md` |
| C | `replayShellRun`'s `visit` | in C's merge; no other builder touched the shell's node side |

Not mine to make, so in `harness-HP.md` for the lanes or the session: the template drawing a row scene (A asked the
shell and the template to draw `observation.run.map.scenes`; nothing draws it yet, below), delve's `about` on the
course's fires (C), and the optional `LN24-controls` binding (B).

## Defects found and fixed here

Each with a test, red before and green after:

1. **Rules no run can meet passed `content.map-made` where no map shows them** (a5b6e6b6d). A scene on a row past the
   last fight or in an act the game has not, a follow-up whose first piece no stop deals or that stands in no kind
   dealt on entry, and a piece whose own row is past the last row each passed with 500 maps examined: none ever plays
   or stands. They fail now (`content.map-unmet`; `harness/test/map-made.test.ts`).
2. **The text game's map key said "Fight, 15 gold and a card" three times** (8406f9784). The settled plan words its
   spine rooms "Fight" as kinds of their own, and the key listed a kind, not a word. And a prize of one relic said
   "Take a relic, or leave them" and named the action "leave them". It names each thing once now, and a single relic
   is "Take it, or leave it" (`games/stub-map/test/map-words.test.ts`).
3. **The plant `content.map-kind-never-met` planted nothing on the map's fixture** (bc1298d8f). Its rest of weight 0
   stood before the last fight on 58% of runs: the default row before it takes every rest, and the generator falls
   back to it after a rest. The plant is a study of weight 0 now, and fails the check on both fixtures.
4. **A late note with no row, written again, was appended again** (a3160e985). HO made a row filed twice one row; a
   plain late note (a one-time step for a stage) filed twice was read twice by every running stage and carried twice by
   every pending brief, so the merge's note commands were not safe to run twice. Written again to the same stage in the
   same words, it is the note already there (`harness/intake/test/filed-twice.test.ts`).
5. **`yard balance` printed the maintainer's text, and the session gives the owner what it prints** (fd105f1ef). Each
   run's id and build, the targets' ids, the folders read, and the ledger's dagger on a target's line were in the
   owner's text. They print only with `--ids` now (`harness/stop/test/balance.test.ts`).
6. **END TURN's words in clear ink were read as said** (cbc5fa075). My break 2: the words left in the page with their
   ink made transparent, the play disc alone seen, passed every screen check: the walker counted any run in a control
   as its words, and the contrast check reads no ink under full strength. A run in clear ink, or ink nearly clear, is
   no longer said, and `screen.unsaid-control` stops it (`packages/shell/gfx/input/dress.spec.ts`, in the browser at
   both sizes, red before).

## 1. The map

My own reading of the third game's settled plan (synthesis section 6, with section 7.1's rows for each piece), written
as rules on the map fixture's pack apart from A's `plan.ts` (`check/map/beast-plan.ts`): rows 0 to 12 as the story
counts them, the cold open, midpoint and late rooms as kinds of their own on rows every path runs through, no Hard
fight, Rest or Shop on rows 2 and 3, a Rest row before the stair, Fight and Unknown dealt on entry, each pool piece's
own row, The Third Chair after Two Chairs, the hard rooms' flags held by the last fight, a Stores room (`prize`, one
relic), and the call, home and Shut Out scenes at the rows the bible plays them. Walked by my own code
(`check/map/walk.ts`), never by `mapFaults`:

- **As the bible says it, the plan cannot be met.** Section 6.3 keeps hard fights off rows 2 and 3 only, and section
  7.1 puts the hard pieces at rows 6 and 7. A hard room on row 4 or 5 then holds no piece: 26 of 500 maps break after
  the generator's forty tries, and a run walking into one stops with "4b is a fight with no case". `content.map-made`
  fails it, as it should; the beast's T3 and A1 must stand the hard rooms from row 7 or give rows 4 and 5 hard pieces
  (a note for its T3 is in `harness-HP.md`).
- **With the hard rooms from row 7**, seeds 10001 to 10500: no fault; 110,487 routes walked; every route meets at
  least 4 forks, never more than 4 rows without one; one stop on rows 1, 6 and 10, rests on row 11, the boss on 12; no
  hard fight, rest or shop on rows 2 and 3; no Fight or Unknown holds a case before entry; no piece below its row.
- **Played**: each of the 500 seeds' runs to its end (the expert's fights, a route of my own drawing): 337 won, 163
  lost, every one reaching the boss. Each scene showed once, at its row, on every run that reached it, and on no other
  step; a Stores room was entered in 418 runs, its relic offered with no fight and no health spent; The Third Chair was
  dealt 10 times, each after Two Chairs closed; the flags were exactly the hard rooms walked past. One alarm of mine
  was false (a rest on a one-way stop taken on the way into a Stores room).
- **Every route of ten maps**, each played to its end: 2,030 routes, 0 missed a scene.
- **A save on a scene**: 120 states with a scene showing (seeds 20001 to 20040), through JSON and `migrateSave`: 120
  reopened on the same screen with the scene on it and reached the same end.
- **The text game read by hand on five maps** (`check/map/text-5maps.txt`): the map reads as a plan, each stop's place,
  kind and ways on, the scene's line above the screen it lands on (the fight it starts, the board, a prize). Two
  defects, fixed (2 above). What it shows that the plan wants and cannot say: how many hard rooms a floor marks. Over
  the 500 maps a floor held 0 to 4, median 1, and 454 held fewer than the bible's three; the count is not declarable.
- **Every shipped player finishes**: expert, mid, newcomer, careless, greedy and random each finished four runs. A model
  player's batch that skips the cold open's card and names a way on stops on the home scene ("a scene played"), 20 of
  20 seeds (`check/map/batch.ts`).
- **Rules that cannot be met fail the check**; stub-map and A's plan pass it (500 maps each). One stop a row fails on
  every map; a midpoint whose piece never fits its row fails; and, after defect 1, a scene no run reaches, a scene in an
  act the game has not and a follow-up whose first piece no stop deals.

## 2. The routes measure

- **One verdict over twenty seeds, on a model lab of my own** (`check/routes/model.ts`, twelve commons): `some`
  (either of two commons starts it, about four hands in ten), `one` (one common starts it, a quarter of hands),
  `needs` (both of two named commons) and `self` (grows alone). Seeds 1 to 20: some pool-fed 20, one pool-fed 20,
  needs arranged 20, self self-starting 20. `bold.spike-proved` on each result: fail 20 of 20, on `self` and the two
  pool-fed; with `needs` alone it passes 20 of 20, with `some` alone it fails 20 of 20.
- Found, older than HP: the partner search names a third partner that adds nothing at 10 of 20 seeds (k4 twice, k2,
  k9, k3), each candidate tried at 95% with about twelve tried. It does not move a verdict; it pads a route's partners.
- **The second game's lane**, its pack and module as the trunk holds them (the same as A read, 507ba8764), read at
  seeds 7, 9 and 12 (A read 1 to 6), output to scratch: Drive Home pool-fed at each, alone 2.07, 2.01, 2.02; the hands
  pooled 3.25, 2.44, 2.28; 15 of 24 (63%), 15 of 48 (31%) and 23 of 96 (24%) hands start it.
- **Against the referee's table** (`runs/delve/results/T3/r4/p0/referee.md` finding 1): it agrees. Alone, the referee
  read 2.01 to 2.12 at every seed and so does this; among one draw of four hands the referee read 1.56 to 3.61 and four
  of twelve seeds self-starting; the hands pooled read 2.28 to 3.25 now, round the mean of the referee's twelve (2.33),
  and the verdict is the same at every seed: its partners are the pool's own cards. That is the referee's "Why" (the
  pool's filler holds Drive Home's partners) and the first of its two remedies (pooled over more draws).
- Not held: the share's spread over seeds is wider than its own interval says (seed 7: 63%, 46% to 77%; seed 12: 24%).
  The interval counts the hands' draw and not the quick fights' draw. Drive Home sits far from the fifth either way; a
  scaler whose share sits near a fifth could still read by the seed.

## 3. The route band

My own runs (`check/routegain/gain.ts`, the sim's measure, 100 Hard seeds, the t2 player, paired by seed) on my plan:

| Map | Won, planned / random | Health at the last fight | `content.route-gain` |
|---|---|---|---|
| Flat (two kinds that do the same; a rest row), fights as they are | 100% / 100% | 60.0 / 60.0, gain 0.0 [0.0, 0.0] | fail |
| Flat, fights that hit twice as hard | 2% / 2% | 59.0 / 59.0, gain 0.0 [-0.5, 0.5] | fail |
| The plan, fights that hit twice as hard | 0% / 0% | 56.9 / 47.7, gain 9.3 [6.2, 12.3] | pass |
| The plan, fights as they are | 48% / 72%, gain -24.0 [-33.3, -14.7] | 60.0 / 60.0 | fail |

A flat map fails, and a map whose fights hurt passes. But the line reads the reference player's plan as much as the
map: on the plan as it is, the route matters a great deal (24 points of runs won), and the planned route is the worse
one. The planner (`packages/sim/src/policy.ts` `routeFeatures`) scores the stops a route takes and nothing it walks
past, so it routes round the hard rooms, and on this plan each hard room walked past is one more enemy at the boss. On
the third game, whose hard rooms climb to the gate, `content.route-gain` at A6 fails a map whose choices matter most,
and its fix text sends the fixer to the map. Not fixed here: the planner needs a stop walked past scored, with a
weight the run policy has not been fitted for. So the line is one a real game can meet, and a flat one cannot, only
where every cost of a route lands on the route itself.

## 4. The frame

**The fixture in a real browser.** `pnpm gfx --game stub-frame`: green, 33 frames at five sizes, 0 failing, 26 of 26
plants of the walker shown (75 s). `pnpm gfx:input --game stub-frame`: 41 passed, B's four dress specs among them (at
1024 by 768 and 1440 by 900, dressed loudly it passes `screen.dress`, one step past it fails on each step). T7's
checks on its facts: `screen.dress`, clipping, glyphs, contrast, text size, truth, words at rest, intro pictured, each
pass on 165 pages. I read the photographs: the host's face ringed at the bar's left, "214 watching", "1 liked", "0
kept" (the engine's relics), the act as the chapter, the Route line of three parts under the bar, every page in a
rounded window on a pale page, the foe's line at the stage's top clear of its intent, END TURN under a play disc; the
intro's three screens drawn in the window, picture over its line, SKIP and CONTINUE under them. The one scene drawn in
the window is the intro's: no client draws a row's scene (`harness-HP.md`, Not built).

**My own breaks**, each a temporary game of its own (`yard/games/zz-check-1` to `-5`, never committed, removed), the
fixture's dress broken one way, through `pnpm gfx` and T7's checks on the facts:

| Break | Stopped by |
|---|---|
| 1. A dress item that is no button but is drawn as one: a hand over it, a control's fill and frame ("Share") | `screen.dress` (`screen.dress-pressable`: the pointer turns to a hand over it), 145 pages |
| 2. END TURN's words left in the page in clear ink, its play disc alone seen | nothing: every screen check passed. Fixed (defect 6); now `screen.dress` (`screen.unsaid-control`) |
| 3. The line said over the stage moved onto the hand and END TURN | `screen.dress` (`screen.caption-over`: covers card 3, 6, 10 and their play controls), 90 pages |
| 4. The window shrunk to 40% of the box, the stage and pages drawn in it | `pnpm gfx` red (the Fence's cards and LEAVE stand off the window), `screen.clipping`, `screen.pending-choice` (the hand covered during a choice), `screen.dress` (the caption over both plates) |
| 5. END TURN's words in the ink of its own fill | `screen.text-contrast` ("END TURN" at 1:1), 85 pages |

What is not held: a window that shrinks the stage's figures while every word, card and control still fits. No check
reads a figure's height on the stage (at 40% the figures stood a few pixels tall, and only the rest of the page's
faults stopped it).

**Every existing game's loops.** At the head with the walker fix, one browser at a time: the stub's
`pnpm gfx` green (33 frames, 0 failing, 26 of 26 plants) and `pnpm gfx:input` 37 passed, 6 skipped (the dress specs:
no frame); the map fixture's the same, green and 37 passed, 6 skipped, and T7's checks on its facts all pass
(`screen.map-shows-ahead` 40 pages, `screen.harder-way` 35, as HO left them). HO and HP-B read the same counts. B
compared the markup of every scripted frame at the base and at its branch for the stub, the map fixture, the bench and
the second game, none differing; I read the code paths instead: a bar with no dress returns the old markup, and the
app draws no page, line or clip without a frame. The second game's loop is red at the trunk itself: its client does not
typecheck (`table.tsx` still draws the course's op `follow`), and two fight frames throw "Cannot read properties of
undefined (reading 'replaceAll')"; its own fight tests fail the same three at a scratch copy of the trunk (d1fa4c423).
Its facts were written all the same, and `screen.dress` passes them (260 pages). The stub fails `screen.harder-way` on
its lead board ("a page with one choice"), as at the trunk; not HP's.

## 5. Scenes

Painted my own (`check/scenes/paint.py`): a calm scene of eight hues, a busy one (the calm one under thousands of small
marks), a grey one (two greys and a brown), each at 1024 by 768 and 1440 by 900, and a `screens` folder with a
`scenes` folder beside it. Against the first game's references (accepted scenes 22.2% at 1024, 26.7% at 1440; the
style's least hues 1.76):

- a `screens` folder brings the `scenes` beside it: both scenes read on the scenes part (5.43 and 5.40 hues, 0.4% and
  0.8% figure band), so a scene moved out of the screens is read;
- the busy scene fails at both sizes (50.2% and 41.7%); a lighter one failed at 1024 alone (22.9%);
- the grey scene fails at both sizes on its hues (1.00 under 1.76);
- the calm scene passes;
- the calm scene against references with no reading for scenes fails ("a scene read against no line"), and so does the
  screens folder that brings it.

On the third game's kept Act 1 close (the graphics lane's art, read only), with scene readings recorded into a scratch
copy of its references: 24.6% at 1024 against 22.2%, a fail; at 2560 it passes. Against its live references, which
record no reading for scenes, both sizes fail. B's numbers, exactly.

## 6. The balance read

`pnpm yard balance --game delve`, reading the owner's five runs (copied out of the checkout that holds them) and two
records I made from one of them: one built with uncommitted changes, one whose commit is in no repository. Each
of the five was read on the build that played it (2e351b61, 3842eef2); the two old records are each said not to be
read, "its record says it was lost after 109 actions", with the reason in the maintainer's text. 16 s.

Three sentences checked by hand, on the runs' own builds' run-log reader (scratch copies of 2e351b61 and 3842eef2,
which predate the balance read and share none of its code):

1. "Run 1, 2026-12-10 00:00, Hard: lost in Act 1 at The Great Tor, after five fights won." True: five "Fight won."
   lines, then "You go down" in The Great Tor.
2. "Cards you took most: Set a Prop (in four of five runs), Read the Grain (in four of five runs), Struck Lode (in four
   of five runs)." True, but not whole: Pail of Daylight, a card, was taken in four of five runs too, and the list cuts
   ties at three.
3. "Drive Home dealt 48% of all your damage, and 63% in run 1." True as health taken off foes: in run 1 Drive Home took
   292 of 464 (Pick 57, Chisel 32 and Pail of Daylight 10 match the log's hits exactly; Mattock 73 of its 78). By the
   size of each hit, its overkill counted, Drive Home's share of run 1 is 74%. "Damage" read as health taken is the
   plainer reading; the sentence does not say which.

Plain and short: plain but not short. The owner's text is 606 words. Three phrases a person would stop on: "the
first-turn check lists a fight where 25% of its opening hands lose that much", "(the order of play)", and "too few
starts to measure and read as a sign". Before defect 5 the printed text also carried every run's id and build, each
target's id in brackets, the folders and a dagger. Listed for the next unit, not changed: the words are C's and are
read by no check.

## 7. The new checks

Every plant of the checks HP added or changed, run through the registry against its check, not by the builders'
tests (`check/plants/plants.ts`):

| Check | Plant | Verdict |
|---|---|---|
| `content.map-made` | `content.map-cannot-be-met` | fail (map-fault, no-choice, kind-rare) |
| `content.map-made` | `content.map-kind-never-met` | passed on the map fixture before defect 3; fail after |
| `content.route-gain` | `content.route-idle` | fail |
| `screen.dress` | `screen.dress-pressable`, `dress-uncounted`, `caption-over`, `unsaid-end-turn` | fail, each on its own code |
| `engine.promise-examples` | `engine.promise-unshown` | fail |
| `engine.text-from-data` | `engine.card-text-authored` | fail |
| `bold.spike-proved` | `bold.self-starting-scaler`, `bold.starts-on-some-hands` | fail (self-starting; pool-fed) |
| `art.screens` | `art.busy-scene`, `art.scene-no-line` | fail, on my own painted scenes (section 5); through the registry on the stub they read nothing, the stub having no art |

Each run on the first game, the fixtures and the live games (`pnpm yard check --check <id> --game <id>`, verdicts to
scratch):

| | four-dollars | stub | stub-map | stub-frame | delve | beast |
|---|---|---|---|---|---|---|
| `content.map-made` | pass, no map | pass, no map | pass, 500 maps | pass, no map | pass, no map | pass, no map yet |
| `engine.promise-examples` | blind | blind | blind | blind | pass, 27 promises | blind (no plan yet) |
| `engine.text-from-data` | pass, 208 | pass, 7 | pass, 7 | pass, 7 | pass, 40 | pass, 7 |
| `content.route-gain` | pass, no map | pass, no map | fail, no result | pass, no map | pass, no map | pass, no map yet |
| `screen.dress` | its own client: no frame facts, not read | pass, 165 pages | pass, 165 pages | pass, 165 pages | pass, 260 pages | no client yet |

A blind gate blocks. `engine.promise-examples` reads blind on a game with no plan (`bible/plan.ts`), which the first
game, the fixtures and the beast (before T4 writes one) are; none of them runs T4, A1 or A3 again.

Would any stop a stage a live game has passed? No. The second game has passed T4, and the one new gate there,
`engine.promise-examples`, passes it (27 promises, each named by a test); `content.map-made` asks nothing of a run with
no map. Every other new or changed gate sits at a stage neither game has passed: `screen.dress` (T7 on), `art.screens`
with scenes (T7, G1, G3, F1), `engine.text-from-data` (A1, A3), `bold.spike-proved` with pool-fed (A3, A6),
`content.route-gain` (A6, F3). The second game's A3 will fail `bold.spike-proved` on Drive Home (pool-fed), and the
beast's T7 `art.screens` on its Act 1 close at 1024; both are right, by the owner's words they hold.

## 8. The first game

At the head, with every fix of this check in:

- `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt`: the same text.
- `node packages/sim/bin/trace.ts --workers 2 --game four-dollars`: 101 items, 0 differ, identical (2,670 s, most of it
  queued behind the machine's worker lock, which other sessions' labs held whole, and under a load of 60 to 160).
- `pnpm game --workers 2 --game four-dollars`: ok in 457 s; fast tests 4,259 passed, 22 skipped; the wiki check 360
  pages; the harness, intake, screen and story suites inside it green.

Nothing the first game plays or prints changed. HP's core changes are a map's (scenes on a map's day, a prize kind,
dealing on entry), each read only where the content declares a map; the text game's changes are a map's key and a
prize's words; the shell's are behind a frame or a dress the first game's own client never declares. Its stop page
names its 26 speakers now (HP-C), the one change it shows.

## 9. The live games (read only)

The beast runs T3 round 2 (its gameplay lane); the second game runs T5 round 6. Their next briefs, generated from
copies of their runs (taken at the check's start) by the trunk's harness (d1fa4c423, a scratch copy) and by this
merge (`pnpm yard brief <stage> --game <id> --runs <copy>`), compared line by line:

| Stage | The beast gains | The second game gains |
|---|---|---|
| T3 (a round after this one) | L26 held by `engine.promise-examples` (no longer told with the owner's quote); L42 no longer told (the core's default); LN21's new line | L26 held; L42 no longer told |
| T4 | gates `content.map-made` and `engine.promise-examples`, each with what it reads; rows B5.27-map-made and L26; LN21 | the same gates and rows (passed already) |
| T7 | gate `screen.dress` and row L61-dress; `art.screens` says it reads scenes beside the screens; LN21 | `screen.dress`, L61-dress, the scenes line |
| A1, A3 | gates `content.map-made`, `engine.promise-examples`, `engine.text-from-data`; rows B5.27-map-made, L26, L52 | the same |
| A4, F1, F6 | `content.map-made` | the same |
| A6, F3 | band `content.route-gain`, row B5.27-route-matters | the same |
| G1 | `art.screens`' scenes line | the same |
| G2, G4 | `screen.dress`, L61-dress | the same |

The running stages keep their briefs. What the session does by hand at the merge is in `harness-HP.md`'s commands:
the three answers, two late notes for the beast (its T3: hard rooms from row 7, or the map breaks; its T7: record the
scenes' readings) and the optional `LN24-controls` binding. Each was run twice on copies of the live runs and the
ledger: the second run changes nothing (the late notes only after defect 4).

Open to the harness and not answered by HP, all filed while it ran: the beast's T3-caged, T3-zero-say, T3-card-mech
and T3-routes-shape (committed on the trunk at 28d3a70fa), and the second game's T5-chassis-words-r6,
T5-moves-first-turn, LN70-holder and T3-lock-sandbox (in the trunk checkout's working tree, not yet committed).

## Still not held for a new game

- A row's scene on screen: no client draws one, and no check reads that a game's screen does.
- A stage whose figures shrink in a small window while its words, cards and controls fit: no check reads a figure's
  height.
- How many hard rooms (or any kind) a floor marks: placed by weight, not declarable.
- A route's cost that lands after the route (a hard room walked past met at the boss): the reference planner does not
  score it, so `content.route-gain` reads such a map as one whose choices do not matter.
- The routes measure's share of hands moves with the seed more than its interval says (63% and 24% at two seeds).
- `L26` is bound to `engine.promise-examples`, which reads that each promise of the plan has a test naming it. It does
  not read that deck manipulation used twice beats once: a plan with no stacking promise passes, and the brief says it
  in the check's needs line, not as the owner's rule told.
- The owner's balance read: plain, but 606 words on the second game, three phrases a person stops on, and a tie cut
  silently at three.
- Older than HP and named only: the template draws a relic choice as buttons named TAKERELIC; the partner search pads
  a route with a partner that adds nothing at about half of seeds; a weight-0 rest kind stands before the last fight
  when the default row lists every rest.

## Runs at the end

From `yard/`, at the head with every fix in and the trunk merged twice (the second time 0a84f17c7, the second
game's T5 round 6 records and LN71), one at a time at 2 workers, `TMPDIR` in the check's scratch. The machine's load
stood between 20 and 41 throughout (other sessions); the times are under it. Logs: `yard-hp-scratch/check/logs/`.

| Command | Result |
|---|---|
| `pnpm typecheck` | 34 projects, all clean but `games/delve/client` and its test (the trunk's own `table.tsx`, above). My first run also failed `games/stub-map` on my own map-words test (an index read), mended in 0b58624a7 |
| `pnpm yard ledger check` | ok: 265 rows, 80 checks, 140 plants; 69 pending, 11 of them told |
| `vitest --config harness/test/vitest.config.ts` | 380 passed (371 A, 8 C, map-made's new case) |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` (with the stop page's) | 118 passed (C's 116, filed-twice's late note, the balance command) |
| `vitest --config harness/checks/screen/test/vitest.config.ts` | 215 passed |
| `vitest --config packages/shell/vitest.config.ts` | 313 passed |
| `vitest --config tools/art/check/vitest.config.ts`, `tools/art/vitest.config.ts` | 68 passed and 14 skipped (the first game's art is not in this checkout); 74 passed |
| `vitest run games/stub-map/test packages/protocol/test packages/discover/test/routes-hands.test.ts routes.test.ts` | 274 passed |
| `pnpm gfx`, `pnpm gfx:input` on the frame fixture | green; 43 passed (B's 41 and the clear-ink spec at two sizes) |
| `pnpm gfx`, `pnpm gfx:input` on the stub and on the map fixture | green; 37 passed, 6 skipped, each |
| `pnpm game --workers 2 --game four-dollars` | ok in 457 s (fast tests 4,259 passed, 22 skipped; wiki check 360 pages) |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (2,670 s, queued behind the worker lock) |
| `pnpm game --workers 2 --game stub-map`, `--game stub` | ok in 332 s and 324 s (fast tests 4,259 passed, 22 skipped, each) |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed (496 s) |
