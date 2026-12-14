# Harness unit HY: the plan (2026-12-14)

The owner wants to one-shot these games (BRIEF 5.27) and does not playtest for defects (5.9), so what a check passes
must be right, and a stage stopped by the harness is unblocked in the harness, never by doing the stage by hand (5.18,
5.20). Since HX merged, the session did four things by hand that the harness should have done; they are the gaps HY-1
to HY-4 below. This plan sorts those gaps, every open ask to the harness of the four live games, every ledger row
pending on the harness, and what HX left not held, into the three builders' files. It builds nothing.

## What was read

- Every open ask of the four games, listed with `pnpm yard ask --game <g> --list --runs <the trunk's yard/runs>` and
  read whole from `runs/<g>/asks.jsonl` at the trunk's `ab4cdf0ea`: **128 open** (delve 39, beast 44, last-train 22,
  only-skating 23). **85 are to the harness** (delve 25, beast 20, last-train 21, only-skating 19): HX's 80 left by id,
  and five only-skating filed since (T5-land-match, T5-fix-back, T5-strength-credit, T5-census-partners,
  T5-away-runs-live). The other 43 are to a game's own lanes or the owner; one of them, T4-wiki-rules-at, changes a
  file this unit holds (`packages/wiki`), so it has a row; the other 42 are listed at the end.
- The 33 ledger rows pending on the harness (`pnpm yard ledger check`: "pending: 95 (harness 33, ...)"). 30 are the
  same fault as an ask `LN<n>-holder` and share its row; L26, B5.14-office and B5.17-hook-swept have no ask.
- HX's plan, report and check (its "Not held" and the 80 it left), and what HX-a, HX-b and HX-c say they did not build.
- The four games' `STATUS.md` (all four gating on a measuring job: delve A3 r1 on `sim:cause`, beast T5 r7 on the
  census, last-train T5 r1 with no progress file yet, only-skating T5 r1 on `sim:cause`).
- For the gaps: commits `b48c6a116`, `5f2a584fa` and `ab4cdf0ea` with `harness/test/lanes-run/gate-measures.test.ts` and
  `harness/test/machine/job.test.ts`; `harness/jobs/gate.ts`, `harness/cmd/job.ts`, `harness/run/machines.ts`; BRIEF
  5.44 and 5.45; rows LN371, LN372, LN374 and LN375 in the games' late notes; the session's hand-made handoff script (in
  the scratch folder beside the checkouts) and its output `notes/last-train-art-handoff.json` and `.md`; only-skating's
  `results/T5/r1/p1/triage.md` and `fixer.md`; `games/only-skating/mechanics/debt/weigh.ts`.
- Checked at this head by reading the code, for every row below: one open ask is already mended on the trunk
  (T4-cage-words, set aside with its commits); the rest still stand. What moved since HX: core has `rulesOf` (`5445c06a9`, only-skating's T4), so T4-wiki-rules-at no longer waits; the wiki still
  reads `m.rules` (`packages/wiki/src/pack.ts` line 83). Still open as filed: `advance.ts` line 1511 returns "go" after
  two failed starts and the checks make the measures in line (the `measures-gave-up` row); `jobs/gate.ts` prices every
  tool at 1,800 thread-seconds; `run/machines.ts` holds `workers` and no speed or job count; 223 files under `yard/runs`
  on main and the trunk name the account's home folder (250 name some absolute folder; the session counted 544 with its
  own pattern); `harness/test/machine/away-runs.test.ts` lines 11 to 19 name beast and last-train in code, which
  `harness/test/live-games.test.ts` fails; `narrate.ts` line 114 still names an unseen card `card #<uid>`; core has no
  `FenceView.kept` or `keptWhy` (beast's T5 lane holds them) and no `HubAt` (only-skating's T5 lane holds it, its
  fixer's finding 15).

## Where the live games stand

- **last-train** gates T5 round 1 (its job: the census first, then the forks). Its slice, T7, comes next, then stop 1.
  Its art is already with the other model (LN374, LN375: 139 finals on the trunk by the content's keys).
- **only-skating** gates T5 round 1, after its play round and fix (the triage and fixer above). Then T7 and stop 1.
- **delve** gates A3 round 1, its pool stage (46 hours; `balance.pool-seen` fails its trunk pool until its pool lane's
  wider pool lands; `balance.no-cruise` names Temper).
- **beast** gates T5 round 7, its probes stage (the census at 1,472 of 2,040 chunks).
- The first game's trace (101 items, 0 differ) and text digest must not move; mothlight is outside the stages.

## How a row is read

- **Bad**: 4 stops a stage or blanks a page; 3 a player is misled; 2 a defect a player meets; 1 polish. As in HV to HX,
  a check that passes what is wrong or fails what is right is 3, and a check not yet written is scored by the worst
  fault it lets through. The session's gaps are 4.
- **Order**: worst first. Within one score: what last-train meets first (its T5 gate, then T7 and stop 1), then
  only-skating (the same), then delve's A3 and beast's T5 at their next round, then the rest by the nearest stage that
  needs the row (**needed by**).
- **Other part** names the second builder's piece, for the checker. Folders no builder holds (`harness/checks/story`,
  `docs/yard/harness`) are taken by the builder named.
- **Switch**: a chassis word or rule a game needs different is a field of the game's data, absent meaning what the first
  game does today. Every row in core, sim, discover, players or protocol runs the first game's trace and text digest
  before it is done.
- **Binding**: a new check is bound to the ledger row it holds as HW and HX bound theirs (`holder: { kind: "check", id
  }` in `harness/ledger/rows.json`, `gameRows: true` where a game's own row binds to it); no other row is touched.
- **Closing an ask** (for every game, as HX did): each builder writes `notes/harness-HY-<a|b|c>.commands.sh`, one
  `pnpm yard ask --game <g> --answer <id> --by "harness HY" --how "<what holds it now, and its test>"` a game, and the
  `pnpm yard note --game <g> --bind <row> --held "..."` lines its rows need; the checker runs them twice on copies of
  the four run folders (the second changes nothing) and folds them into `notes/harness-HY.commands.sh`.
- **The machine**: on the Mac one test file at a time, one worker, under the worker lock. Every suite, measure and loop
  runs on the second machine through the helper in the scratch folder beside the checkouts (at most 2 workers a call,
  one call at a time a builder); a test that reads a picture's pixels cannot run there, and its builder says so.
- **Ids that are not asks**: `HY-<n>` (this unit's gaps), `HX-NH<n>` (the HX report's "Not built, or not held" item n),
  `HW-NH<n>`, `HV-NH<n>` and `HU-NH<n>` (older checks' items still not held), `combo-*` (`notes/combo.md` "Open"), and
  the three pending rows with no ask.

## Gap 4 decided: the census is the harness's, the weigher is the game's

Only-skating's play round found two faults in its measures (triage findings 14 and 5, fixer items 14 and 5):

- **The dud census names Ask Them and Borrowed Air duds** (-4.12, -3.78) where five of six seats played them among their
  strongest spin cards. Cause (a): the census adds each card to the bare starter (`packages/discover/src/census.ts`),
  where no 720 is possible, so a card whose pay lives behind the route reads as a trap; the same reading names
  last-train's Coal Shovel, Runaway Boiler, Bellows, Whistle Stop and Spark Shower, and the selective drafter's lift
  table comes from the same arms. **This is the harness's**, for every game: HY-4 (builder B), joined with both games'
  T5-census-partners. Cause (b), the measuring player playing Ask Them into Bailiffs it cannot meet, is the game's leaf
  price (`weigh.ts` `bailiff`), which its fixer already changed.
- **The weigher steps wrongly at five half turns** (`p` 0.6 at five or more, `pBlind` 0.05 below). The weigher is
  `games/only-skating/mechanics/debt/weigh.ts`, the game's own module: the harness's players call a module's own worth
  (core `HubActs.leave.worth`, the module's `value`) and the lookahead's rollouts, which HX's T3-hub-refuse built and
  which read nothing of half turns. **This is the game's**, left to its T5 fix round; its fixer has already moved `p`
  to a chance a fight (`perFight` 0.14), on its lane.

## Builder A: the runner and the machines

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| T5-away-runs-live | only-skating (every lane's stage end) | `harness/test/machine/away-runs.test.ts` names fixture games, not live ones, in its paths, so `live-games.test.ts` passes and `pnpm game` is green again at every lane's base. | | 4 | last-train's and only-skating's T5 stage ends, every stage end |
| HY-1a | every game | A long measure is never made in line: where `measuresFirst` (`cmd/advance.ts`) today logs `measures-gave-up` after two failed starts and lets the checks make what they lack inside `pnpm yard advance` (a 1,200-chunk census ran five hours there, printing nothing, unseen by `pnpm yard status`, with no clean stop), the gate holds with the reason and the job's own log named, the session is told the one command that starts the job again, and no round is spent; a plant of two failed starts holds and makes nothing. | B: `checks/content/lab-result.ts` `readOrMake`, `bold/strength-make.ts` and `fights/every-fight-ends.check.ts` `makeEnds` make nothing inside `advance` (a flag the runner sets) and read `verdict.harness-unread`, so no other path makes a measure in line | 4 | delve A3, beast T5, last-train T5, only-skating T5 (all four gate on a job now) |
| HY-1b | every game | A job's estimate comes from the last finished run of the same tool for the same game where one exists (its chunks and thread-seconds in the lab), said with its source ("from the census of <date>: 2,040 chunks, 37 s at Q3"); the flat 1,800 thread-seconds a tool (`jobs/gate.ts`) stands only where none exists, said so; a start's wall budget is taken from that estimate; a test reads a planted lab timing back into the bill and the budget. | B: every lab tool (census, pool-seen, growth, boss, strength, strength-tiers, `sim:cause`, `sim:ends`) writes its timing in its result file from the times its progress already keeps | 4 | every gate's job (block world's gate said 0.9 h of wall time; its first chunk ran 85 min) |
| HY-1c, HX-NH2 | every game | The machines file carries each machine's measured speed a worker (this one included) and how many jobs it takes at once; the estimate and the wall budget use them; every job (a gate's, T5's, the ladder at A5 and F2, the forks and the `sim` tools, which HX left here) says before it starts which machine would finish first by the estimate and runs there; a job the file would send to a full machine runs here, said; the speed is measured by one command, not typed. | | 4 | every job (three jobs sent to the box at once ran slower than one here) |
| HY-2 | every game | What the runner and the seats write into a run's records (stage results, reports, briefs, verdicts, notes, state under `yard/runs/<game>/`) names a path from the repository's root, or from the lane's root said as such; every reader takes both forms and the old absolute one; a check at the commit of run records refuses a new absolute path, a host name or an address (a plant proves it); one command rewrites the committed records, changing only those prefixes and nothing on a second run, written into the commands file for the session to run when no advance is in flight (never on the live runs). | B: a check that reads a path out of a run record (`checks/content/lab-result.ts`, a fixer's items) takes both forms | 4 | every run record (the repository is public) |

## Builder B: content, rules and measures

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| HY-4, T5-census-partners (last-train), T5-census-partners (only-skating) | every game (only-skating, last-train) | The dud census reads a card meant for a route in that route's deck (the game's route decks in `players/decks.ts`, or partners a module states) beside the bare starter, calls a card a dud only where it fails in both, says "unread: no route deck" for a route card with none, and feeds the drafter's lift table from the route arm; a fixture pair card reads a dud on the bare starter today and lifts in its route deck after. The weigher's step is the game's (above). | A: the gate's and T5's job lists run the route arm (`harness/jobs`) | 4 | only-skating T5, last-train T5 (both gating) |
| T5-cause-run-policy | every game (last-train) | `content.player-cause` reads the run policy as a cause: a second arm with a drafter that takes cards (the census table's), or a verdict of blind when both search widths win nothing, so a player that skipped all 14 card rewards of a run is named the cause, not "trusted". | | 3 | last-train T5 (gating) |
| T1-train-growth-reading | every game (last-train) | The bold checks say how they read an installed card that fires every turn (whether installing is a route, what counts as arranged for a carriage), with a fixture that installs. | | 3 | last-train T5 (`bold.far-stronger` gates it), A2, A3 |
| T5-strength-credit | every game (only-skating) | The strength measure credits a module's own damage (only-skating's landing) to the cards that made it, by their share of the count the module names on its event or by a credit rule the module states, so `bold.far-stronger`'s "a card does the starter's work" reads cards instead of passing on 0% for every card. | A: `harness/stop/balance.ts` `walkStep` reads the module's credit | 3 | only-skating T5 (gating) |
| HV-NH4 | every game | A check that meets a shape it cannot read (every card credited 0%, a table with nothing read) returns `verdict.harness-unread` and examines nothing, so the gate holds instead of passing; T5-strength-credit is a live case it would have caught, so it rises from 2 to 3. | C: its own checks | 3 | every gate |
| LN323, LN324 | every game (only-skating) | An advisory census names a measuring player that takes every offer it may leave as untrusted (LN323, `content.players-weigh-an-offer-census`), and a band reads taking everything as no better than judging (LN324, `balance.taking-everything-loses`), from take-all, never and judging arms of the measuring player; each row bound to its check. | A: the job list makes the arms | 3 | only-skating T5 (its offer fork reads weighed 163, never 170, always 6) |
| T5-fix-back | every game (only-skating) | At a Rest, the fix list keeps a way back to the Rest's choices until a card is fixed (core `run/off-duty.ts`), so a player who opens it to look does not lose both the fix and the rest. | C: the shell's rest page draws the way back | 3 | only-skating T7, stop 1 |
| LN136, LN137, LN223, LN224, HX-NH4 | every game (delve, last-train) | The cruise reading also reads what HX left: the share of later turns, in the run's last act and with an engine running, whose best play beats the next best by a margin (LN137 and LN224: something still to decide), names a card that makes every fight free from the first (today listed as not read), and reads LN223's engine as wanted when rare, late and earned; LN136 (delve's Cairns) as a game row. Each row bound to its check. | A: the gate's job list | 3 | last-train T5 and A2, delve A3 |
| A3-scaler-as-run-plays | every game (delve) | Every reading of a scaler (routes, strength, census, far-stronger) plays it in decks grown as the measuring player grows them by each act's boss, a module's acts between fights included, and says which act's deck it read, with a fixture scaler that counts raises and reads dead today. | | 3 | delve A3 (gating) |
| LN138, LN139, LN146, LN147, LN295, LN297 | every game (delve's rows) | An advisory census prices a power-up or scaler by what holding it costs and what it counts: a large lift on what the deck starts with or would take anyway, keeping no place, is listed (Temper, LN138, LN295; its idea kept, LN146; priced against a Cairn with the Cairn's place counted, LN147). LN295 may bind to `balance.no-cruise`, which already names Temper: B reads whether that reading holds the verdict before building. | rests on A3-scaler-as-run-plays | 3 | delve A3 |
| A1-route-carry | every game (delve) | The run policy's worth of a fight stop counts what the fight carries into the run (the defining module's value at `runWorth`, or its pays), so the measuring player weighs a fight's ore against a rest and stops skipping fights (1,092 fights against the board's 2,316). | | 3 | delve A3's bands |
| A3-fit-partner | every game (delve) | The run policy's take weight is conditioned on the partner held, so a card worth only beside its partner (Drive Home, fitted at -13.6 and never taken in 229 offers) is taken and read in the decks it is for. | | 3 | delve A3 |
| T5-census-smith | every game (delve) | The dud census reads each road on a population inside its range (a cap or a harder setting) and says where a road has none. | shares HY-4's arms | 3 | delve A3, A6 |
| A3-relic-words | every game (delve) | A relic's words come from typed data as a card's do (its module effect as data, its words written by the module), and `engine.text-from-data` reads them. | C: `core/src/text/render.ts` | 3 | delve A3 |
| T3-refill-line | every game (beast) | `routes.line` is read on controls in the refill shape a caging game is measured in, or a line is stated for that shape. | | 3 | beast A3 |
| T7-pen-source | every game (beast) | A module's own effect has a source of its own (core's `EffectSource` gains a module kind with its id and words), which the narration names ("loses 1 to the cage"). | C: the narration's line | 3 | beast T7, A1 |
| T2-trouble-mark, T2-party-mark, T4-follow-marks | every game (last-train, only-skating) | A fight stop on the map carries its case's own marks before it is chosen (`MapStopView.marks`, read from the case); a stop dealt as it is entered shows the marks every case it may deal shares, or a follow-up is dealt as the map is made on stops only roads through its first piece reach. | C: RunMap and the text game say the marks | 2 | last-train T7, only-skating T7 |
| T2-scene-stop, T2-tip | every game (last-train, only-skating) | A map stop can be a scene with one optional step that pays at once: money, a heal, a card, or a tip (a harder fight marked on the next row that pays more if taken next and is gone if not). | C: the shell and the text game draw it | 2 | last-train T7, only-skating T7 |
| T2-herd-count | every game (last-train) | A run count a stop can raise outside a fight, shown on the top bar. | C: the top bar | 2 | last-train T7 |
| T5-typed-whistle-name | every game (last-train) | The session logs and prints a typed payload that is not one of the listed actions by the module's name for it (`players/src/session.ts`), never its key. | | 2 | last-train T7's text seats |
| T3-hub-at-stop | every game (only-skating) | A module's offers between fights are listed on a map's stop screens (a Rest's choice, a prize stop), with the stop the run stands on readable by the menu. Only-skating's T5 lane adds core `HubAt` (its fixer's finding 15): B builds on it once merged, or merges with it. | C: the stop page lists them | 2 | only-skating T7 |
| T4-pick-shown | every game (only-skating) | A pause a module's card operation can reach that shows n cards and takes k into the hand, listed as actions and read by the searching players. | C: the shell draws the pause | 2 | only-skating T7 |
| T3-cans | every game (only-skating) | A carried one-use thing (the reference's potion): run state with a limit, an action on the player's turn whose effect is a card face's operations, its place in rewards and the shop, its count on the observation's top bar. | C: the shell's row in a fight, the top bar | 2 | only-skating T7 |
| T3-line-goal | every game (only-skating) | An optional step whose goal the defining module states in words and marks met, so the step line shows it and its pay lands at once. | C: the step line | 2 | only-skating T7 |
| LN214, LN215, LN218, LN262, LN263 | last-train, only-skating (every engine game) | An owner's rule of a game's mechanic is held by a promise of the plan that names the row with an example the game's tests play (`engine.promise-examples` exists), and a check at T4 lists an owner's rule no promise names. | | 2 | last-train and only-skating A1, every T4 |
| LN140, LN141 | every game (delve's row) | A card that turns defence into offence while it still defends is measured as a scaler is, in the decks built for it, before its numbers move. | rests on A3-fit-partner | 2 | delve A3 |
| LN237, LN238 | every game | An advisory census reads whether a card added to a pool works with the cards there (its lift beside them over alone), and the share of measured synergies no keyword or card text names. | rests on A3-fit-partner | 2 | every A3 |
| LN298 | every game (delve's row) | An advisory census lists a card close to required to win (the measuring player's wins fall far in runs without it) with what its runs share. | | 2 | delve A3, A4 |
| A3-run-keepsakes, A3-bench-keepsakes | every game (delve) | A relic can change more of the run than the five statics: a rare after a harder fight, a free removal an act, a rest that mends more, cheaper prices, more or better cards at a prize stop. | | 2 | delve A3 (four keepsakes held out) |
| T4-nan-order | every game (beast) | The run's first choice can be placed after the scene that follows the first fight. Switch. | | 2 | beast A1 |
| HX-NH3, HW-NH2 | every game | Every measure names a hang: `sim:ends`, `sim-runs`, the forks and the in-gate fight readings write a progress file, and a measure with few chunks played (a warm cache: today a hang is stopped only past 3 h) names a chunk far past its fellows. | A: a job draws a fence over its own chunks (`harness/jobs`, `cmd/job.ts`) | 2 | every gate (delve's `sim:cause` now: "no stop yet, 6 of 10") |
| HV-NH5 | every game | A recorded run of another build is replayed on its own build (`run/on-build.ts` needs nothing new; the rest is in `harness/checks/fights`). | C: the protocol's replay takes a client's header as sim's `shellLog` does | 2 | any reading of recorded runs |
| HU-NH9c | delve | A run a session tool drives (delve's `drive.ts`) is written as a run log where the readings find it. | | 2 | delve A4 |
| A3-offer-lean | every game (delve) | An economy field leans one card of each offer toward the run's first choice. Switch. | | 1 | delve A3 |
| LN240 | delve (every game's pools) | Bind the row to `balance.pool-seen` (band at A3 and A6), which reads every pool since HX; improving the three pools is each game's own pool stage (delve A3, beast A3, mothlight's pool program). | | 1 | delve A3 |
| T4-map-act-leads | every game (beast) | An act's midpoint, elite and street leads are optional on a game whose run is on a map. | | 1 | beast A1 |
| HX-NH5 | every game | The pool census finds named slots inside an offer, a relic shown once gone for the run is a game's switch, and Her Mark's census is read on 300 runs, not 6. | | 1 | every A3, A6 |
| L26 | every game | A band reads that a second use of deck manipulation pays more than the first (`stack.second-use`). | | 1 | any A3 |
| B5.14-office | every game | `content.services-at-home` lists each act's services and where they are, so the row's brief has its observation. | | 1 | any T4 |

## Builder C: the shell, the words, the screen, the art and research tools

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| HY-3 | every game (last-train, only-skating) | A harness tool writes a game's art handoff from its content and its art lines (the session's hand-made script and `notes/last-train-art-handoff.*` are what it replaces): every art key the content names with what it is (a card, a relic or fitting, a foe's pose, a scene, a panel, a logo), its subject line, the style packet, the size and format the art checks read, where a final goes so the checks read it, and which keys have a final and which stand on a stand-in; run again, it prints what changed since the last handoff (keys added, dropped, renamed); proved on a fixture game; it generates no image. | A: `T7.md` says it is written at T7's start and that the slice's report names it beside `stage-sample.json`; B: one line each in `A1.md`, `A3.*.md` and `A4.md` to run it again where content keys change | 4 | last-train T7 (a hand-made handoff stands, and LN375's 139 finals), only-skating T7 |
| HX-NH1 | every game (last-train, only-skating) | A registry check at T7's gate reads the 3D stage's contract record (today only `pnpm gfx:input`, run in the head job at J1, F4 and F6, reads it), so a stage built elsewhere that moves a figure from game state or draws no fallback fails the slice. The goal line from `fellToWin` stays a game's T7 client's (HX check). | A: T7's gate list and `T7.md` | 3 | last-train T7, only-skating T7 |
| T5-standing-word | every game (last-train) | The fight's piles line takes the game's word for its count of cards laid (a `Words` hook, "In cars: 3"), never "Standing", which the line above uses for foes. | B: `play:session show --all` heads the relics list with the game's word ("Fittings:") | 3 | last-train T7 |
| T5-nothing-now-lay | every game (last-train) | An intent's "does nothing now" note is left out, or says it holds only while nothing is laid, where an end-of-turn lay can bring it into play (an intent that names a car). | | 3 | last-train T7 |
| T5-car-took-words | every game (last-train) | The hit line says whose a module's `beforeBlock` share was, by a `Words` hook ("16: 5 into Block, 11 into the Coal Shovel car"), never "taken before Block". | | 3 | last-train T7 |
| T5-land-match | every game (only-skating) | A typed action whose number differs from the listed one's, or that names a foe not standing, is refused with the listed actions, as an unknown command is (`protocol/src/names.ts`). | | 3 | only-skating T7 |
| T4-wiki-rules-at (filed to only-skating's words lane) | every game | The wiki's rule book reads `rulesOf(game, m)` (in core since `5445c06a9`), so a wiki built on a tuned game says that game's rules. | | 3 | only-skating W1, any module with `rulesAt` |
| T2-away-span | every game (last-train) | A scene has a last row, or a person a span away; the sampler deals a row's stop after that row's scene; `story.pieces-read-as-intended` fails a piece where an away person speaks, with a plant of each. | (`harness/checks/story` is no builder's) | 3 | every T2, the story gates of A1 and A4 |
| T4-incoming-hold | every game (beast) | While the end-turn control offers a second payload, Incoming and the intents' notes are said for each payload ("15 if the cage bursts, 0 if you hold the door"). | B: the observation's forecast for each named payload | 3 | beast A1 |
| T6-train-stage (its rest) | every game (last-train) | The 2D stage sends a blow from a foe on the ground up to a car on the line, and a car's blow down to a foe (riders, slides, marks and brackets are built; the train's fit is the game's own T7 client layout). | | 2 | last-train T7 |
| T6-moving-ground | every game (last-train) | A backdrop can move in layers at two speeds behind a still rail, and a figure can idle in frames. | | 2 | last-train T7 |
| T5-lead-id | every game (last-train) | The narration names a lead by its name every time, also when the day goes straight to it ("New lead: Heelers", never `lead_a1_heelers`). | | 2 | last-train T7 |
| T5-cinder-name | every game (last-train) | The narration names a card a step made and spent by its name (`narrate.ts` reads the step's own created cards), never `card #20`. | | 2 | last-train T7 |
| T6-pose-lift | every game (only-skating) | A painted pose's own height off its figure's baseline, in the game's art tables and the finals' manifest, which `pnpm art:finals` keeps and the stage adds above the baseline, the shadow kept on the floor. | | 2 | only-skating T7 |
| T6-map-shut | every game (only-skating) | `MapFacts` holds a road a party has closed and a stop the lord has lifted, so the run page draws both. | B: the module's facts on the observation, if core has no field for them | 2 | only-skating T7 |
| combo-one-way-page | every game | A buy that leaves one way on is named on the page the run comes to, and the map's move into that way is drawn first (a rest and a removal already say what they did). | | 2 | every map game's T7 |
| T7-step-clump | every game (beast) | Figures that strike in turn go back before the next steps out, or strike from their own lane. | | 2 | every T7 |
| HV-NH7c | every game | A fight page's count anchors a tooltip with its `CountDef.says`. | | 2 | every T7 |
| T5-card-now | every game (beast) | A card whose number reads a count shows its amount now, in the hand and the text game ("(15 now)"). | B: a module member that gives the amount | 2 | beast T7 |
| T5-offer-gloss | every game (beast) | A card offer glosses, once, a module term its cards name that no screen has shown yet. | | 2 | beast T7 |
| T5-kept-page | every game (beast) | The shell's shop page draws `FenceView.kept` and `Words.keptWhy` beside the take-out price (waits on beast's T5 lane bringing `kept` to the trunk). | | 2 | beast T7 |
| T5-boss-map-pay | every game (beast) | On the last act the map's line for the boss says what its stop gives: the run's end, not a card. | B: `MapStopView`'s pays, if core states a card there | 2 | beast A1 |
| T5-target-slot | every game (beast) | A thing has one name on every line of a fight's text, the action list's included, or the bare name is taken when it names one thing on the board. | | 2 | beast A1 |
| T2-ending-by-fact | every game (only-skating) | A cutscene step is chosen by a module's run fact, and the end screen has a place for a module's list. | B: the run fact on the observation | 2 | only-skating A4 |
| G2-names-art | every game (delve) | With Names on, the card fit keeps the picture at a least height and drops or shrinks names first. | | 2 | delve G4 |
| T1-questions-answered | every game (beast) | A T3 check lists each question id in the research's questions section that the mechanic's synthesis neither answers nor declines (its T1 half is done). | | 2 | every T3 |
| HV-NH7d | every game | A tool composes a style's screens on the shell's own page in the style's tokens, as T6's text asks. | | 2 | every T6 |
| B5.17-hook-swept | every game | `story.hook-swept` finds an old hook's or title's words left in the content, the client and the wiki after the story changes them. | (`harness/checks/story` is no builder's) | 2 | any T2 rerun |
| G2-seed | every game (delve) | The new-run page takes an optional seed carried to the engine, and a game's view reads the run's seed. | B: the seed on the run view | 1 | delve G4 |
| G2-run-history | every game (delve) | A page from the title lists the runs played on this device, each with its end, difficulty, reach and a replay. | | 1 | delve G4 |
| HV-NH3 | beast | The narrow face's centred title whose scroll width equals its width is read by the walker's both-sides rule. | | 1 | any graphics gate |
| HU-NH5 | every game | The client template scripts a frame on a step that ends an act. | | 1 | each new game's T7 |
| combo-boss-line | every game (delve) | A fight's opening line stands beside its speaker on the 3D stage too (the caption takes the widest stretch free of figures). | | 1 | any 3D stage |

## Set aside

| Id | Game | Why | Where its general fault is |
|---|---|---|---|
| LN152-holder | beast | Names a mechanic the game no longer has: the pen burst every turn while the bars start from none (the cage replaced the pen, BRIEF 5.34, 5.35). | held since HV by `fights.every-fight-ends` (LN154) |
| LN153-holder | beast | Names a mechanic the game no longer has: a thing past its nerve in the pen. | LN154, held |
| LN170-holder | beast | A verdict on the old mechanic as a whole. | held since HV by LN172, LN174, LN177, LN180 |
| LN171-holder | beast | Names a mechanic the game no longer has: the tally of days on the door (T3-cage-screen: "no longer drawn"). | `content.counts-explained` (LN172) |
| LN173-holder | beast | Names a mechanic the game no longer has: the pot. | `content.count-twice` (LN174) |
| LN176-holder | beast | Names a mechanic the game no longer has: the pen, the pot and the tally. | `content.core-share` (LN177) |
| LN179-holder | beast | Names a mechanic the game no longer has: the held door. | `fights.safe-wait` (LN180) |
| T1-rendered-route | last-train | The owner's: whether a painted finish meets LN221's "a fully rendered side-on locomotive" (asked of him at stop 1; the art is painted by the other model, LN375). Its second half, a rendered route, HX-7 answered. | |
| T4-cage-words | beast | Mended on the trunk for the game that filed it: `b81bbda9f` gave core `Words.outFirst` for this ask, beast's pack sets "it is shut in first" (`62b0183ef`), `protocol/src/text.ts` line 149 says it in place of "it will not live to act", and `games/beast/test/pack.test.ts` line 232 holds the word; its other half (a reason that tells a cage from a fall) only a game that does both would need, and none does. Builder C closes it in its commands file with that line. | |
| combo-gfx-skin | four-dollars | The first game's own client: the "skin A" sample is scheduled in `packages/client/gfx/run.ts`, which no builder of this unit may edit; its graphics loop drops the sample or draws skin A. | |

The seven old-mechanic rows stay open for the session to retire with `pnpm yard note --bind`; none is a builder's row.
One ask is set aside as already mended (T4-cage-words, above); every other was checked against the code at this head
("What was read") and still stands.

**Asks to a game's own lanes or the owner, not the harness's** (42; open, not counted in the rows):

- delve, its gameplay lane at A4: T5-king-idles, A1-bread, A3-arrivals-long. With no stage named (G4 is their nearest):
  T7-temper-counts, G1-story-pictures, G2-house, G2-keepsakes, G2-dug-count, G2-neow-words, G2-run-counts (core's
  `RunView`, which the gameplay lane may write), G2-piece-lines, G2-piece-narrated, G2-after-scene, G2-opening-colon.
- beast, its gameplay lane: T5-walked-hard, T5-gus-early, T5-barricade-close, T5-room-story, T5-block-job (A4);
  T5-second-route (A3); T5-larger-deck, T7-act1-wall (A2); T7-tenant-moth, T7-close-true, T7-ruth-cold,
  T7-cell-nine-line (A1); T7-loss-report, T7-room-lines, T7-won-speaker, T6-smudge-shape (no stage named). Its graphics
  lane: T1-credits (G1), T3-cage-screen, T3-noise-count (T7), T2-credit-3125, T4-cage-marks, T5-chalk-shown. Its words
  lane: T2-credit-wiki. The owner: T1-notice (which licence; his next stop page).
- last-train, its words lane: T3-act3-marks (its own story's Act 3 pool, A1).
- only-skating, its words lane: T6-belongs-giant (a row of its research's belongs lists). The owner: T1-session-clock
  and T6-finish-pick (each on his next stop page).

## Shapes to name first (each builder's to change, said in its report)

- **A long measure held, not made (HY-1a, A).** `measuresFirst` gains a fourth end, `held-measures`: `st.hold =
  { kind: "measures-failed", stage, round, key, starts, log: <the job's log, from the run folder>, command: <the one
  line that starts it again> }`, journal row `measures-held|<stage>|r<n>|<key>|<starts>`, no round counted, read again
  at the next `advance`. The checks run inside `advance` with `YARD_NO_INLINE_MEASURE=1` (B's readers honour it and
  read `verdict.harness-unread`). Set aside: making it in line with a progress file (it still blocks the session and has
  no clean stop); failing the gate (spends a round on the machine's fault).
- **A tool's timing (HY-1b, B then A).** Each lab result file gains `timing: { chunks, threadSeconds, wallSeconds,
  workers, machine, at }`, from the chunk times its progress already keeps. A job's bill reads `estimateOf(game, tool)
  -> { threadSeconds, source: "<lab file> of <date>" } | { threadSeconds: 1800, source: "no earlier run" }`, scaled by
  the chunks asked against the chunks timed; a start's wall budget is that estimate over the machine's workers and
  speed, times a margin, under `job.start-hours`. Set aside: reading the caches' per-entry `ms` (only some tools write
  it, and a warm cache's entries are not this run's time).
- **A machine's speed and room (HY-1c, A).** The machines file gains `here: { speed: 1, jobs: <n> }` and, for each
  machine, `speed: { perWorker: <against here>, measured: <date>, by: <tool and game> }` and `jobs: <at once>`;
  `pnpm yard machines --measure` plays one census chunk of a fixture game on each and writes the speed. A job prints
  `where: here 1.2 h, box 4.4 h: here` before its first chunk; a machine with `jobs` running there already counts as
  full. Nothing committed names the machine.
- **A record's path (HY-2, A).** A path in a run record is `yard/...` (from the repository's root) or `lane:yard/...`
  (from the lane's root, said as such); `recordPath(p, { repo, lane })` reads both and the old absolute form (any prefix
  up to the checkout's folder). The commit of run records (`run/records.ts`, `run/push.ts`) runs `records.no-machine`
  over the staged run files: an absolute folder (`/Users/`, `/home/`, `/private/`, `/tmp/`, `/var/`, `/opt/`, a drive
  letter), this machine's host name and every machine file's `ssh`, an IPv4 or IPv6 address; plant
  `harness/plants/records/machine-path.plant.md`. `pnpm yard records --relative [--game <g>]` rewrites, prints what it
  changed, and changes nothing on a second run. Seats are briefed with paths from the lane's root, and start in it. Set
  aside: a git filter (it leaves the history and runs on every checkout); rewriting at read time only (the public files
  keep the paths).
- **The art handoff (HY-3, C).** `pnpm art:handoff --game <id> [--out <folder>]` writes `art-handoff.json` and
  `art-handoff.md` (in the game's run folder's notes): `{ game, commit, style, packet, finals: <folder the checks
  read>, keys: [{ key, kind: "card" | "relic" | "pose" | "scene" | "panel" | "logo" | "place", subject, size: { w, h },
  format, final: <path> | null, standIn: <path> | null }], since: { commit, added, dropped, renamed: [{ from, to }] }
  }`. Kinds and keys come from the content and the game's art tables (the same reading `pnpm art:finals` and the art
  checks use, so a key there is a key here); a rename is an id gone and one added with the same name or subject. When:
  first at T7's start, once T5 has closed the numbers and forks (T5's rounds still add, rename and drop cards; T7 is
  the first stage whose screen reads pictures by key), then again at the end of each later round or stage that changes
  content keys (T7's fix rounds, A1 to A4), each printing its change list into that stage's report. Set aside: listing
  the finals folder (misses every key with no final); the art catalog as the source (it lists what was painted, not
  what the content names).
- **A route card in the census (HY-4, B).** `census` gains an arm a route: `{ arm: "route:<id>", deck: <the route's
  deck>, card }`, read beside `starter`; a card's verdict is `dud` only when both read below, `route-only` when only the
  route lifts it, `unread: no route deck` when its route has none; `lab/lift.json` keys the route arm for route cards.
  Set aside: reading the card in the measuring player's drafted decks (confounds the card with the drafter).
- **The other new readings.** `content.player-cause` adds `{ arm: "drafts", verdict: "blind" | "trusted" | "cause" }`
  (T5-cause-run-policy); a module states `Mechanic.credit?: (event) => { card, share }[]` for damage it lands
  (T5-strength-credit); the offer arms are `take-all`, `never` and `judge` (LN323, LN324); the stage contract's record
  is read by `screen.stage-contract` (HX-NH1).

## What each builder can finish in one sitting

- **A**: all five, worst first: T5-away-runs-live (small), HY-1a, HY-1b (on B's timing block, which B lands first), then
  HY-1c and HY-2, the two largest (HY-2's rewrite proved twice on copies of the four run folders, never on the live
  runs). With them A takes its parts of others' rows: `T7.md` for HY-3 and HX-NH1, `walkStep` for T5-strength-credit,
  the job lists for HY-4 and the cruise arms. **5 of 5.**
- **B**: HY-4, then the 3s that last-train's and only-skating's T5 gates read now: T5-cause-run-policy,
  T1-train-growth-reading, T5-strength-credit with HV-NH4, LN323 and LN324, and T5-fix-back; with them B's parts of
  HY-1a (`readOrMake` inside advance) and HY-1b (each tool's timing), which A waits on. **7 of 39.** Left: 9 at 3 (the
  cruise row and delve's A3 rows first, since delve gates A3 now; then beast's T3-refill-line and T7-pen-source), 17 at
  2, 6 at 1. B holds the most and the heaviest again; a second sitting on delve's A3 rows would serve its pool stage.
- **C**: HY-3, then the slice's 3s: HX-NH1, T5-standing-word, T5-nothing-now-lay, T5-car-took-words, T5-land-match and
  T4-wiki-rules-at; then, if the sitting allows, T5-lead-id and T5-cinder-name (small, last-train's slice). **7 of 33**
  (9 with the two). Left: T2-away-span and T4-incoming-hold (waits on B's forecast) at 3, 19 at 2 (or 17), 5 at 1.

## What each live game meets once HY lands (one sentence each, for its next stage)

- **last-train (T5 gate, then T7)**: its gate holds instead of measuring in line, its census reads its route cards in
  their route decks once `players/decks.ts` names them, and T7 writes the art handoff with the tool and reads the change
  list against the hand-made one.
- **only-skating (T5 gate, then T7)**: its census reads Ask Them and Borrowed Air in the seven-twenty deck, its strength
  credit needs the line module to name its tricks on its landed event, and its weigher's step stays its own T5 fix's.
- **delve (A3)**: its gate holds instead of measuring in line and its estimate comes from its last `sim:cause` run.
- **beast (T5 r7)**: the same at its gate; nothing it plays changes.
- **Every game**: its committed run records are rewritten once by the session's command, and the commit of new records
  refuses a machine's path.

## Counts

128 open asks: 85 to the harness (delve 25, beast 20, last-train 21, only-skating 19), 1 to a words lane in this unit's
files, 42 to the games' own lanes and the owner. With the 33 rows pending on the harness (30 the same fault as a holder
ask), 4 gaps (HY-1 split in three) and 15 other ids still not held (HX's report, the older checks, `combo.md`), sorted
into 77 rows: A 5 (1 ask; 5 at 4), B 39 (52 asks; 1 at 4, 15 at 3, 17 at 2, 6 at 1), C 33 (23 asks and the words
lane's one; 1 at 4, 8 at 3, 19 at 2, 5 at 1). Set aside: 9 asks (7 that name the third game's old mechanic, 1 the
owner's, 1 mended on the trunk) and 1 id not an ask (the first game's own client).
