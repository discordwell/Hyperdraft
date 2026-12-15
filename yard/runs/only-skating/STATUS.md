# only-skating: waiting

Play now: the text game, `pnpm yard play --game only-skating --text`; the screen comes with the slice (T7).

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-14T00:10:40.707Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 18.3 of 250 agent-hours planned; 96 model runs (not planned); most: T5 4.8 of 8.9, T3 4.2 of 8.9, T4 3.3 of 8.9, T6 2.7 of 8.9, T1 2 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 53 rows; 46 taken, 7 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics held by T7, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 1 | first |  |  | - Late notes re-read before finishing: 18 rows, unchanged. |
| T2 | done, passed | 1 | first |  |  | - Done. Open: the four asks; the referee's and the cold read's hearing of the lines. |
| T6 | done, passed | 1 | first |  |  | - Not run: pnpm gfx and pnpm game (the stage's end runs them). |
| T3 | done, passed | 2 | revise |  |  | - Open, worst first: one route carries the probe's runs; an Act 1 let-off still marks the run; 5 of  |
| T4 | done, passed | 1 | first |  |  | - Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 51 rows (LN369 new, T7' |
| T5 | gating | 3 | look-fix | 4.1 h | its gate's measures: a job makes them before its checks read them | - Report written: run/results/T5/r3/p0/looker-screen.md (11 findings S1..S11). Lane clean at 75273ad |
| T7 | running | 1 | first | 4.1 h (over 3 h) |  | - Report written: run/results/T7/r1/p0/verifier.md. M22 counted as a real gap (page obs vs newest le |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | pending | 1 | first |  | needs T8 |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |
| G5 | pending | 1 | first |  | needs A1 |  |
| W1 | pending | 1 | first |  | needs A4 |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |
| J2 | pending | 1 | first |  | needs J1 |  |
| F1 | pending | 1 | first |  | needs J2 |  |
| F2 | pending | 1 | first |  | needs F1 |  |
| F3 | pending | 1 | first |  | needs F2 |  |
| F4 | pending | 1 | first |  | needs F3 |  |
| F5 | pending | 1 | first |  | needs F3 |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |
| F7 | pending | 1 | first |  | needs F6 |  |
| F8 | pending | 1 | first |  | needs F7 |  |

## Measures running

- T5's gate's measures (round 3) (process 97578, since 2026-12-15T04:27:32.072Z; its log jobs/T5/r3/gate/c98243db3d48.log)
  job:T5: 5 of 8 chunks done; FAILED: 5 of 8 chunks done when this start ended
    discover:growth: 184 of 200 chunks done; oldest running census 184 (strongest:live:5, seeds 1000283 to 1000346) for 37 s
      a chunk is stuck past 60 s (the fence over 184 finished chunks, Q3 11 s), and stopped past 10 min

## Open asks: 22 to the harness, 0 a stage must close, 6 with no stage named, 2 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-session-clock (to owner, about docs/yard/only-skating/research/what-binds.md): The skating kind's founder times each session: two minutes in Tony Hawk's Pro Skater 1 + 2, a timer its makers removed
- T6-finish-pick (to owner, about docs/yard/only-skating/style/packet-hot-rose.md): Which finish the game keeps. Two of the owner's rows name two finishes and no row says which wins: LN267, the fan film

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T2-party-mark (to harness, about yard/packages/core/src/run/map.ts): Two marks on a fight stop of the map, shown before the stop is chosen: the party whose fight it is (its face) and the shape of the 
- T2-tip (to harness, about yard/packages/core/src/content.ts): An optional step's pay that is a tip: it marks a hard fight on the next row of the map, which pays more if it is taken next and is gone if
- T2-ending-by-fact (to harness, about yard/packages/shell): The ending cutscene shows one of two pictures by a fact of the run that a module holds: whether a landed 720 let the skater off a debt to the
- T3-hub-at-stop (to harness, about yard/packages/core/src/mechanic.ts): only-skating's risk module (the dark gods, T3 draft-2 section 5.1) makes its offer through `hub`, but only at a Rest stop of the 
- T3-line-goal (to harness, about yard/packages/core/src/content.ts): Each fight's optional trick in only-skating (bible `optional`: 'Clear the whole stair in one', 'Jump the gap', 'Get high enough to h
- T3-cans (to harness, about yard/packages/core/src/wiki.ts): A carried one-use thing, the reference's potion: only-skating's story sells cans at the Shop, pays one as a fight's reward and counts them o
- T4-pick-shown (to harness, about yard/games/only-skating/mechanics/line/cardop.ts): A pick of the player's own among cards a module shows: only-skating's Scout the Spot reads 'Look at the top 3 of you
- T4-follow-marks (to harness, about yard/packages/core/src/run/map.ts): A follow-up (`MapRules.follows`) stands only on a kind dealt as the player enters (core run/map.ts `mapFaults`), so the map canno
- T5-boss-elites (to harness, about yard/packages/sim/src/case-bench.ts): The boss reading never harvests a map game's hard fight. harvestBoards (packages/sim/src/case-bench.ts) keeps a case's board onl
- T5-card-worth-check (to harness, about yard/harness/checks/mechanic/contract.check.ts): No check holds beast's ask T5-run-blind for the next game: a game whose cards act through module operations and 
- T5-target-names (to harness, about yard/packages/protocol/src/names.ts): A card played at a foe names the foe by its kind and board number in the action list and its refusals ('play Carve #9 -> Sergea
- T5-intent-words (to harness, about yard/packages/protocol/src/text.ts): Three lines core's and protocol's text says on only-skating's fight screen that the game cannot word itself (T5 r3 looker-screen
- T7-hard-junk (to harness, about yard/harness/scaffold/client/hard.ts): The client template's HARD line (yard/harness/scaffold/client/hard.ts hardLine) reads only the healing: it says 'Harder fights.' 
- T7-frame-twice (to harness, about yard/harness/scaffold/client/facts.tsx): The client template's frames (yard/harness/scaffold/client/facts.tsx scripted, the board branch) push a frame `run-map-<act>-
- T7-onoff-count (to harness, about yard/harness/checks/screen/glyphs.check.ts): screen.glyphs fails every status chip the shell draws by its glyph alone as 'shows no count'. Harness HV-c (a34a022bf, as
- T7-faces (to harness, about yard/packages/shell/src/ui/fonts.ts): Only Skating's style packet sets its cut letters in League Gothic and its typed lines in Courier Prime (packet section 4), faces the y
- T7-cost-slot (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The packet draws a card's cost in a rose ring (section 4). A game's own cost mark is the skin's CardSlots.cost(face), which i
- T7-map-face (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The kept style draws the run's map as the zine's page (packet section 5; B5.27-run-page): each fight its party's face in an inked
- T7-sample-from (to harness, about yard/packages/shell/bin/stage-sample.ts): stage-sample.ts starts from the first scripted fight frame only. Only Skating's first fight (three troopers) has no foe whos
- T7-name-fit-scale (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card steps a name down while scrollWidth > clientWidth + 1 (CSS px, packages/shell/src/ui/card/Card.tsx), bu
- T7-stage-warmup (to harness, about yard/packages/shell/gfx/input/stage-contract.spec.ts): gfx:input's stage-contract spec ('a replay draws the same twice') fails on Only Skating at frame 0 every run. 
- T7-tip-cut (to harness, about yard/harness/readers/stage.ts): words.cold-read-list asks to cut what row B5.4-tip-every-control requires, and to plain what row B5.22-period-talk keeps. (1) 96 of its 18

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T6-belongs-giant (to words, about docs/yard/only-skating/research/belongs/xenos.json): A row in the research's belongs lists for the comic-book green giant: a huge green muscle man with a mop of black
- T7-story-ids (to gameplay, about yard/games/only-skating/mechanics/debt/observe.ts): LN282 (T2 referee finding 8): the identifiers that carry a cast name or a word of the hook and reach past the bible
- T7-cook-name (to words, about docs/yard/only-skating/words/VOICE.md): The voice page names Act 2's boss by his old name: 'Gristle the Cook and the Greedyguts talk about food' (section 'The people'). T
- T7-hold-word (to gameplay, about yard/games/only-skating/mechanics/line/words.ts): Three cards' words say 'hold' in a sense other than the line's Hold: Wind Up 'If the line holds a spin trick when it 
- T7-lookalike-fixture (to gameplay, about yard/games/only-skating/test/words.test.ts): words.test.ts's two page.look-alike tests run lookAlike.run(fixture, ctx) with ctx.root the yard folder. Since T7 
- T7-cold-words (to gameplay, about yard/games/only-skating/mechanics/line/foes.ts): The slice's cold read (words.cold-read-list, run/results/T7/r1/p0/fixer.md) lists words the pack and the bible write,
