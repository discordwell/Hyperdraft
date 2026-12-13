# Harness unit HW: the plan (2026-12-13)

The owner wants to one-shot these games (BRIEF 5.27) and does not playtest for defects (5.9), so what a check passes
must be right, and a stage stopped by the harness is unblocked in the harness, never by doing the stage by hand (5.18,
5.20). This plan sorts the session's seven gaps, every open ask to the harness of the four live games and every ledger
row pending on the harness into the three builders' files. It builds nothing.

## What was read

- Every open ask to the harness, listed with `pnpm yard ask --game <g> --list --runs <the trunk's yard/runs>` and read
  whole from `runs/<g>/asks.jsonl`: **156** (delve 48, beast 40, last-train 39, only-skating 29), with the finding an
  ask cites where one line did not make it plain (beast's `results/T5/r6/p0/fix.md` whole; last-train's `research.md`
  4.5). 149 stood at `de94abfe5`; the trunk's `56a764e4a` and `b0d1dcb29` (BRIEF 5.40, the owner on the second game
  played whole: money shown nowhere, Temper, Set a Prop) added delve's LN294- to LN298-holder, A3-scaler-as-run-plays
  and A3-no-cruise, merged here before the plan's last commit.
- The 59 ledger rows pending on the harness (`pnpm yard ledger check`: "pending: 121 (harness 59, ...)"; the other 62
  wait on older units and are not this plan's). 56 of them are the same fault as an ask `LN<n>-holder` and share its
  row here; L26, B5.14-office and B5.17-hook-swept have no ask.
- The four games' `STATUS.md`; `harness-HV.md`, `harness-HV-check.md` ("Not held") and HV-a's, HV-b's and HV-c's lists
  of what they did not build; the late notes the session wrote for referee findings by hand (last-train LN275 to LN279,
  only-skating LN281 to LN283).
- The session's fixes since HV, read and not redone: `97191afda` (a busy git index is waited for), `c69ec3dc5` (a
  rollout's fight cut at 100 turns), `d138258b5` (the first game's screen anchors carry the current hash), and
  `dee96fd63` (the intake test's W1 list gains LN238).
- Checked at this head: `harness/intake/test/apply.test.ts` passes alone (14 of 14), so T1-loop-w1-ln238's own failure
  is gone, but the test still pins W1's lines by hand. `screenMethod()` reads `f4b8a687cfa3`; the first game's four
  blocks carry it; delve's `references.json` holds 5 blocks at `07185bdac267`, beast's 2, last-train's 2 (and 3
  current). No `afterDraw` is on the trunk (last-train's T4 lane has it, unmerged).

Where the live games stand: delve runs A3 (its gate's long measures), and its owner has just met Temper cruising (and
his money shown nowhere, in a build pinned before its bar drew it); beast is held at T5 with round 7 offered, a band round it cannot
pass; last-train runs T4; only-skating runs T6. Beast's T5 needs HW-1 and the counts asks first; delve's A3 needs the
scaler read as a run grows it and the cruise band.

## How a row is read

- **Bad**: 4 stops a stage or blanks a page; 3 a player is misled; 2 a defect a player meets; 1 polish. As in HV, a
  check that passes what is wrong or fails what is right is 3 (to an owner who does not playtest it misleads as a wrong
  screen does), and a check not yet written is scored by the worst fault it lets reach him. The session's gaps are 4,
  and so is every ask a gap names.
- Rows are worst first; within one score, by the nearest live stage that needs them (**needed by**).
- **Other part** names the second builder's piece, for the checker. Folders no builder holds are named where a row
  needs one (`harness/reference`, `harness/checks/story`, `harness/checks/registry.ts`, `docs/yard/harness`); the
  builder named takes it.
- **Switch**: a chassis word or rule a game needs different is a field of the game's data, absent meaning what the
  first game does today, so its trace (101 items, 0 differ) and text digest do not move. Every row in core, sim,
  players or protocol runs both before it is done.
- A new check is bound to the ledger row it holds, as HU and HV bound theirs (`holder: { kind: "check", id }`, and
  `gameRows` set where a game's own row binds to it, the HV check's defect 4); no other row is touched.
- Ids that are not asks: `HW-<n>` (the session's gap n), `HW-intake` (the general fault behind 17 holder asks),
  `HV-NH<n>` (the HV check's "Not held" item n; 7a from A's list in its item 7, 7c and 7d from HV-c's "What is not
  built"), `HU-NH<n>` (HU's, not yet held), and the three pending rows with no ask.

## Builder A: the runner

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| HW-1 | every game (beast) | The runner never opens a round for a band whose only open items wait on asks to the harness: it holds the stage as a harness hold (no round spent), names the asks on `yard status`, `STATUS.md` and the stop page, and regates by itself at the first `advance` after the last of them is answered (today any failed band opens a band round in `state.ts`, whatever its items wait on, so beast's T5 is offered round 7). | B answers the asks (below) | 4 | beast T5, now |
| HW-2b | every game | `pnpm yard status` and `STATUS.md` show each running lab tool's and job's progress file (chunks done of how many, the oldest running chunk with its arm, seeds and age, a chunk named stuck with its replay command), and a gate's long measures start as a job the runner waits on (`pnpm yard wait`, as T5's job is), so `advance` returns at once, says what it waits for, and the other games go on. | B: HW-2a writes the file; each long measure a gate check makes can run alone in the job and be read from its cache by the check | 4 | delve A3 (its gate stood 9 h on 2026-12-13), every gate |
| HW-3 | every game (last-train, only-skating) | Every stage of the several shape (T2, T6, T3, A3) ends by its referee's lists: a finding of the gate's own words opens a fix part with a fixer seat in the lane (a test where one can hold it), confirmed by the referee or a second reader; a finding of tuning is carried as a ledger row with a holder to the stage the referee names; the readings it lists for the owner go on the next stop's page; anything dropped carries a line saying why. | the stage texts T3.*.md (B) and T6.*.md (C) say the referee's `of` and `stage` | 4 | only-skating T6 (running), T3; delve A3 |
| HW-5, T1-loop-w1-ln238 | every game (last-train) | A stage's end tells a failing test of the harness or of another game (its file outside this game's folders and the lane's declared paths) from one of this game, holds the stage naming the test with no round spent, and `harness/intake/test/apply.test.ts` reads each stage's expected brief lines from the ledger and `carry.json` instead of a list pinned by hand (the one failure the ask names is gone since `dee96fd63`; the pinning is not, and was edited by hand again for G4 in `56a764e4a` the same day). | | 4 | every stage end |
| HW-intake | last-train, only-skating, every new game | Intake never leaves a row pending on a check no unit will write: a theme, story or look row is bound as it is made to the judges and referees of the stages that decide it (kind `none` with its proxy, as HL bound beast's LN6 to LN11), a verdict to the stop's questions (as LN135), a direction to the code that does it, and a statement for the session to its proxy; only a row a measure can read waits on a check; this work binds the 17 rows listed here: LN209, LN210, LN211, LN219, LN220, LN221, LN225, LN257, LN258, LN259, LN260, LN261, LN265, LN267, LN269, LN271, LN273 (each the same holder ask). | | 2 | every new game's T0 |
| HV-NH5 (HU-NH9b) | every game | A recorded run of another build is replayed on its own build (`run/on-build.ts`, as `yard runs` does in a scratch copy), and the protocol's replay takes a client's header as sim's `shellLog` does. | C: the protocol replay's header | 2 | any reading of recorded runs |
| HV-NH7a | every game | A process older than its round is counted foreign by its start time against the round's, not by the run's given clock, so a leftover does not hold a later round's end. | | 2 | any stage end |

## Builder B: content and rules

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| T5-count-money | every game (beast) | The counts reading has a move for the run's money a step pays or spends (a `CountMove` read at its gate as the hero's health is, with its sentence in `MOVE_SAID`), so a count whose job is to pay is read by what it pays, with a test that a dare won at a turn's end shows a move. | | 4 | beast T5, now |
| T5-noise-order | every game (beast) | The counts reading's plain player plays a reader of a this-turn count after the cards that raise it, as a person does (change the reading's player in `counts-read.ts`, not G1, so no record moves), or the reading names its player as the cause for such a count, as `content.player-cause` does for the measures. | | 4 | beast T5, now |
| T5-search-order, T5-end-turn-full-hand, T5-leaf-after-end | every game (beast) | The reference turn search grows a line through more than one order of the same cards and never drops every card line below ending the turn, and the leaf contract says where a module's value is read (or that it prices only the state after the foes' turn), so the player-cause reading is trusted at some beam and the dud census, growth and boss readings can move cards. Switch. | | 4 | beast T5 (three bands untrusted), every measure |
| HW-2a | every game | Both lab pools (`packages/discover/src/pool.ts`, `packages/sim/src/pool.ts`) write a progress file while they run; a chunk past a fence over the finished chunks' times is named stuck with the command that plays it alone, and past a harder bound the measure stops with that as its fault, never a pass or a silent wait; the session's `missing.ts`, `one.ts` and `trace.ts` become one lab tool (a cache's missing chunks, one chunk played alone, a player's decisions timed). | A: HW-2b reads the file | 4 | delve A3, beast T5, every gate's lab readings |
| HW-4, T4-cleared-stays, T4-held-falls-masked | every game (beast) | On a game whose beaten things stay (`atZero: "stays"`), `mechanic.contract` fells a room as its module would (core `defeatEnemies`, or off the board) before the cleared say runs, so its walks run; and the `mechanic.held-falls` plant's progress is the held count alone, so it reads the probe's power on a game whose own progress rises every turn; the dare fixture's stub cage is the plant (T4-probe-held, set aside, was its first form). | | 4 | beast (its dare's `cleared` waits), any caging game |
| T5-loss-read-as-lock, T5-lock-healthy | every game (beast) | `fights.every-fight-ends` calls a fight a soft lock only where neither player wins or loses from its board: a count a module empties at every turn's end by rule (said in `CountDef`) is not work undone, and "healthy" is read against the hero's most health, with a test on a fight begun at 13 of 70 and lost in two turns. | | 4 | any T5 (it stopped beast's T5 gate at round 5) |
| T3-routes-tier, A3-scaler-as-run-plays | every game (delve) | Every reading of a scaler (routes, strength, census, far-stronger) plays it in decks grown as the measuring player grows them by each act's boss, a module's acts between fights included (raises through the hub), and says which act's deck it read, with a fixture scaler that counts raises and reads dead today (Temper read dead while the owner found it the strongest thing in the game). | | 3 | delve A3, now; A6 |
| A3-no-cruise, LN296 | every game (delve) | A band reads, for each first choice and each arranged route of the measuring player on Hard, the health a fight costs by act once the route is online against before and its share of runs won against the other routes' and the band, failing with the route named when later fights cost a small share of earlier ones and it wins far over the band, untrusted with its reason where the player cannot reach the route (last-train's LN223, a train that now and then plays itself, is read as that game's own row). | | 3 | delve A3, now; every T5 and A3 |
| LN138, LN139, LN146, LN147, LN295, LN297 | every game (delve's rows) | An advisory census prices a power-up or scaler by what it costs to hold and what it counts: a large lift on what the deck starts with or would take anyway (the starter's attacks and their raises), keeping no place, is listed (Temper, LN138 and LN295 read as delve's rows); Temper's idea is kept (LN146). | rests on A3-scaler-as-run-plays | 3 | delve A3, A6 |
| T5-growth-table | every game (beast) | At a gate the census is made before the growth measure (or `balance.growth-pays` makes it first when stale), so the growth table's arm reads the tree the gate reads. | `harness/checks/registry.ts` if the order is there | 3 | beast T5 |
| T4-count-same-step | every game (beast) | A count raised in a step is read for what it does in the rest of that step (the step taken again with the raise undone), so a count spent in the turn it is made is read. | | 3 | beast T5's counts band |
| T4-gated-makers | every game (beast) | A count's maker is probed with the count's payers in the deck, so a count drawn only beside its reader is read in a deck that holds both. | | 3 | beast T5's counts band |
| A1-route-carry, T5-relic-value | delve, beast | The run policy weighs what a module values: what a fight carries into the run (`MapStopView.modules`, at `runWorth`) and a relic a module reads by its id (a contract member beside `value`, or a measured worth), so the measuring player neither skips fights nor leaves every trophy. | | 3 | delve A3's bands, beast T5 |
| A3-fit-partner | delve | The run policy's take weight is conditioned on the partner held, so a card worth only beside its partner is taken and read in the decks it is for. | | 3 | delve A3 |
| T5-census-smith | delve | The dud census reads each road on a population inside its range (a cap, or a harder setting) and says where a road has none. | | 3 | delve A3, A6 |
| A1-loops-blind | delve | `sim:loops` lays a deck through the defining module's payloads, so a game whose turn is one end payload is read for loops and not passed at 0 by construction. | | 3 | delve A3, every stage that adds a pile card |
| A1-forecast-bounds | delve | `mechanic.contract`'s forecast clause takes a fire at -1 where the module says what -1 is, and any tier from 0. | | 3 | delve A3, A4 |
| A3-relic-words | delve | A relic's words come from typed data as a card's do (its module effect as data, its words written by the module), and `engine.text-from-data` reads them. | C: `core/src/text/render.ts` | 3 | delve A3 |
| A3-tick-credit, T7-pen-source | delve, beast | Every loss names its cause: a status tick credits the card or relic that put its stacks on (shared by stacks), and a module's own effect has a source of its own that the narration names ("loses 1 to the pen"). Switch for the words. | C: the narration's line | 3 | delve A3, beast A1 |
| T3-refill-line | every game (beast) | `routes.line` is read on controls in the refill shape a caging game is measured in, or a line is stated for that shape. | | 3 | beast A3's routes |
| A1-text-intro, T5-text-intro | delve, beast | A pack exports its intro as data and the text game prints it (its lines, picture by picture) before the first screen, so a text-game seat never meets the story cold. | C: `protocol/bin/play.ts` and the client template read the same data | 3 | beast's text-game seats now, delve A4 |
| A1-fence-one-choice, G2-fence-one-way, G2-fence-buy, G2-after-raise, T7-rest-seen | delve, beast | After any step that leaves one way on (a buy or a removal at the trader, a raise, a rest), the run goes on as `startDay` does and the page it comes to shows what the step did: no page offers one choice, and no chosen stop happens unseen. Switch. | C: the shell draws the step's result and the map's move first | 3 | delve A4, beast A1 |
| T1-threat-loot | every game (only-skating) | The boss measure reads gold (and any run resource a module names in its pays or carry) taken by a foe's turn as a threat, with a plant of a boss whose every turn takes gold. | | 3 | only-skating T5 |
| T1-train-growth-reading | every game (last-train) | The bold checks say how they read an installed card that fires every turn (whether installing is a route, what counts as arranged for a carriage), with a fixture that installs. | | 3 | last-train A2 |
| A3-block-strip | delve | A core verb takes Block off a unit, a foe's or the hero's. | | 2 | delve A3 (two cards wait) |
| A3-move-foe | delve | A core verb moves a foe in the line (the farthest to the front). | | 2 | delve A3 |
| A3-guard-stays | delve | A module can keep the hero's Block through the next turn's start (a member read before rule 13 drops it). | | 2 | delve A3 |
| A3-run-keepsakes, A3-bench-keepsakes | delve | A relic can change more of the run than the five statics: a rare after a harder fight, a free removal an act, a rest that mends more, cheaper prices, more or better cards at a prize stop. | | 2 | delve A3 |
| G2-keepsake-leave, T5-trophy-leave | delve, beast | Every relic choice can be left, a boss's and a harder fight's, and the text game says so. Switch. | C: the text line and the shell's "or none" | 2 | delve G4, beast A1 |
| LN136, LN137 | every game (delve's row) | An advisory census reads how many decisions a route's winning runs make and whether any is left late, and lists a route that repeats one thing (Cairn stacking); delve's row read as a game row. | | 2 | delve A3, A6 |
| LN298 | every game (delve's row) | An advisory census lists a card close to required to win (the measuring player's wins fall far in runs without it) with what its runs share, so its cause is read before its numbers move; delve's Set a Prop read as a game row (its cause, the deck's scaling against the course's width, is delve's A3 and A4). | | 2 | delve A3, A4 |
| LN140, LN141 | every game (delve's row) | A card that turns defence into offence while still defending is measured as a scaler is, in the decks built for it, before its numbers move. | rests on A3-fit-partner | 2 | delve A3 |
| LN233, LN234, LN235 | every game (delve's row) | An advisory census reads how alike a game's runs are (the cards taken and played across runs of one player) against the reference's, and lists a pool whose runs repeat; delve's "too small" read as a game row. | | 2 | every A3 |
| LN237, LN238 | every game | An advisory census reads whether a card added to a pool works with the cards there (its lift beside them over alone) and the share of measured synergies no keyword or card text names. | rests on A3-fit-partner | 2 | every A3 |
| LN214, LN215, LN218, LN262, LN263 | last-train, only-skating | An owner's rule of a game's mechanic is held by a promise of the plan that names the row with an example the game's tests play, and a check at T4 lists an owner rule no promise names (the T3 referee and T4 verifier read them today). | | 2 | last-train T4 (running), only-skating T3 |
| LN212, LN223, LN224 | last-train (every engine game) | An advisory census reports LN280's four numbers on the searching player: the turn an install has paid back, how often a train reaches a state where ending the turn wins, the share of later turns where the best play is not nothing, and the cost spread between a full train and a half one. | | 2 | last-train T5, A2 |
| T3-run-after-draw, T4-after-draw | every game (last-train) | Once last-train's T4 merges `Mechanic.hooks.afterDraw`, the contract page (`docs/yard/harness/X4-contract.md`) and `mechanic.contract` name it, and T3-run-after-draw is answered by it. | | 2 | last-train T4's merge |
| T3-drawn-this-turn | last-train | A member called as a card is drawn, with the count drawn this turn after the opening draw. | | 2 | last-train T4 |
| T3-lose-for-run | last-train | A verb a module calls in a fight that takes a card out of the run's deck, logged as a removal. | | 2 | last-train T4 |
| T2-scene-stop, T2-tip | last-train, only-skating | A map stop can be a scene with one optional step that pays at once (money, a heal, a card, or a tip: a harder fight marked on the next row that pays more if taken next). | C: the shell and the text game draw it | 2 | last-train A1, only-skating T3 |
| T2-herd-count | last-train | A run count a stop can raise outside a fight, shown on the top bar. | C: the top bar | 2 | last-train A1 |
| T2-trouble-mark, T2-party-mark | last-train, only-skating | A fight stop on the map carries its case's own marks, shown before it is chosen. | C: RunMap and the text game say them | 2 | last-train A1, only-skating A1 |
| T4-nan-order | beast | The run's first choice can be placed after the scene that follows the first fight. Switch. | | 2 | beast A1 |
| A1-forecast-words | delve | The text game's forecast line says health and foes in the game's own words. Switch. | | 2 | delve A4 |
| A1-story-command | delve | The text game's `story` reprints the last scene or panels a map game showed. | | 2 | delve A4 |
| HV-NH4 (HU-NH8) | every game | A check that meets a shape it cannot read (a payload-named turn end, a room that stays) returns `verdict.harness-unread` and examines nothing, so the gate holds rather than failing or passing on nothing. | C: its own checks (T4-look-alike-fate is one) | 2 | any gate |
| HU-NH9c | delve | A run a session tool drives (delve's `drive.ts`) is written as a run log where the readings find it. | | 2 | delve A4 |
| T4-map-act-leads | beast | An act's midpoint, elite and street leads are optional on a game whose run is on a map. | | 1 | beast A1 |
| A3-seeds | delve | The run's first choice can draw three cards by the run's key from a longer list. Switch. | | 1 | delve A3 |
| A3-offer-lean | delve | An economy field leans one card of each offer toward the run's first choice. Switch. | | 1 | delve A3 |
| L26 | every game | A band check reads that a second use of deck manipulation pays more than the first (`stack.second-use`). | | 1 | any A3 |
| B5.14-office | every game | `content.services-at-home` lists each act's services and where they are, so the row's brief has its observation. | | 1 | any T4 |

## Builder C: the shell, the words and the research tools

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| HW-6, T6-stale-anchors | every game | A test that needs no picture compares every recorded `method` (the references files and each game's `style/references.json`) to the measure's current one; a tool measures a game's recorded blocks again where its pictures exist and writes the new hash only when every other number is the same, else names what moved (the session's `restamp.ts`); and the hash moves only when what is measured can move, if that can be shown safely. | | 4 | delve's and beast's next art check (STALE now) |
| T1-refs-tool | every game (gap 7) | One reference script in `yard/tools/research` taking `--dir` and `--cache` (no temp default), its families from the game's `sources.json`, its tests in the harness, its output the shape `record.ts` reads; the four game copies retire. | | 4 | the next game's T1 |
| T1-sources-address, T1-data-address | every game (gap 7) | `research.tags` searches every `.json` and `.txt` under a research folder for addresses, with a plant in `references/sources.json`, a belongs row and a nested folder. | | 4 | the next game's T1 |
| T1-tags-bare | every game (gap 7) | `tags.py` lists a bare `[counted]`, `[read]` or `[inferred]` unless the file's head defines it, with a plant. | | 4 | the next game's T1 |
| T1-lint-common-word | every game (gap 7) | `belongs.py lint` refuses a one-word match string that is a dictionary word (stems included) unless the row says why, with a plant on "train". | | 4 | the next game's T1 |
| T1-lint-owner | every game (gap 7) | `belongs.py lint` refuses an owner string off the research contract's formats, with a plant. | | 4 | the next game's T1 |
| T1-titles-table | every game (gap 7) | `titles.py fill` reads a table's column (or a page's plain list items) as titles with one `of` given, leaving sources and navigation out, tested on a saved table page. | | 4 | the next game's T1 |
| T1-parity-empty | every game (gap 7) | The parity reader (`harness/reference/parity.ts tableOf`) refuses an empty affordance list and a blank affordance, with a plant beside `parity.screen-list`. | (`harness/reference` is no builder's) | 4 | the next game's T1 |
| HW-7 | every game (gap 7) | A name the research or the story proposes (a working title, a place, a character) is searched against existing works, its row in a table of proposed names with what each search found, and `research.tags` (T1) and `research.names` (T2) fail a proposed name with no row; a tool runs the five searches last-train's fixer ran by hand (its `research.md` 4.5), one request at a time (the T2 referees found "Bob Wire" and "Gristle the Cook" by hand, LN276, LN282). | A: T2.*.md says it | 4 | only-skating T3's and every later naming stage |
| LN294 | every game (delve) | A gate check reads that every page of a run draws the run's money where the run holds any, with a plant of a page that hides it (delve's bar draws it on the trunk; the owner met a build without it). | | 3 | delve G4 (its brief carries LN294), every graphics gate |
| T4-zero-pay | every game (beast) | A stop whose tier pays no money says no money in any money word, with a test on a game that states `Words.money`. | | 3 | beast A1 |
| T4-incoming-hold | every game (beast) | While the end-turn control offers a second payload, Incoming and the intents' notes are said for each payload ("15 if the cage bursts, 0 if you hold the door"). | B: core's forecast of a named payload | 3 | beast A1 |
| T4-look-alike-fate | every game (beast) | `page.look-alike` ends the turn with the module's own none payload and reads the game's own word for what leaves beside FATE, so it reads a game whose turn ends are named. | | 3 | beast T7 |
| T2-names-parity-row (last-train), T2-names-parity-row (only-skating) | every game | The names checks leave the `screen` field of `bible/screens.json` out (its `why` still read), with a plant. | | 3 | last-train and only-skating F6; T2's list now |
| T2-away-span | every game (last-train) | A scene has a last row or a person a span away; the sampler deals a row's stop after that row's scene, and `story.pieces-read-as-intended` fails a piece where an away person speaks, with a plant of each. | | 3 | only-skating T3's story checks, every T2 |
| LN222 | last-train (every game) | A gate check reads that every card a module holds on the board is drawn on the fight page where the observation places it (an installed card in its carriage). | | 3 | last-train T7 |
| T6-train-figure, T6-train-stage | last-train | The fight stage stands a figure on another and moves it with it, sends a blow between the ground and a car, slides a beaten or uncoupled figure off one edge and couples one on, fits a row of cars to the width, and puts a plate, an order number and brackets under a car. | | 3 | last-train T7 |
| T6-foe-ahead-facing | every game (last-train) | The art check reads an enemy's facing from the game's art table where it gives one, with a plant. | | 3 | last-train G1 |
| T6-car-coverage | last-train | The art check's coverage asks each card for the pictures the game's art table names for it (a car and its fire), with a plant that drops one. | | 3 | last-train G1 |
| T1-cite-carry | every game | A segment that opens a new tag and names no reader or path cites the citing file's own table, or `tags.py` lists it as ambiguous, with a plant. | | 3 | the next game's T1 |
| T1-refs-seal | every game | The one reference script writes a seal, and `research.tags` fails a `references.json` whose seal is missing or does not match, with a plant of a hand-edited value. | rests on T1-refs-tool | 3 | the next game's T1 |
| T4-hero-lost | every game (beast) | `Words.healthLost` is the foes' noun only; the hero's loss says `heroHealth`, with a test of a game stating both. | | 2 | beast A1 |
| T4-row-counts | every game (beast) | The text game's enemy row says each status as `statusSaid` does. | | 2 | beast A1 |
| T5-target-slot | every game (beast) | A thing has one name on every line of a fight's text, or the bare name is taken when it names one thing on the board. | | 2 | beast A1 |
| T5-kept-page | beast | The shell's shop page draws `FenceView.kept` and `Words.keptWhy`. | | 2 | beast T7 |
| T5-card-now | every game (beast) | A card whose number reads a count shows its amount now, in the hand and the text game ("(15 now)"). | B: a module member that gives the amount | 2 | beast T7 |
| T5-offer-gloss | every game (beast) | A card offer glosses once a module term no screen has shown yet. | | 2 | beast T7 |
| T7-step-clump | every game (beast) | Figures that strike in turn go back before the next steps out, or strike from their own place. | | 2 | beast T7 |
| A1-scene-narration | delve | The text game prints a narrated scene line plain, as `endingLine` does. | | 2 | delve A4 |
| G2-names-art | delve | With Names on, the card fit keeps the picture at a least height and drops or shrinks names first. | | 2 | delve G4 |
| T2-ending-by-fact | only-skating | A cutscene step is chosen by a module's run fact, and the end screen has a place for a module's list. | B: the run fact on the observation | 2 | only-skating A4 |
| T6-screen-readings | every game | The art check prints each screen's readings, deciding nothing, before a game has an accepted line, as it does for scenes. | A: `harness/cmd/art.ts` prints them | 2 | only-skating T6 (running) |
| T6-moving-ground | last-train | A backdrop can move in layers at two speeds behind a still rail, and a figure can idle in frames. | | 2 | last-train T7 |
| HV-NH7d | every game | A tool composes a style's screens on the shell's own page in the style's tokens, as T6's text asks. | | 2 | only-skating T6 (running) |
| T1-questions-answered | every game (beast) | A check lists each question id in the research's questions section that the mechanic's synthesis neither answers nor declines, and `research.tags` matches the ids at T1. | | 2 | only-skating T3 |
| T1-titles-name-left | every game (only-skating) | A `titles.py fill` mode takes the left side as the title and leaves out an item whose left side is a date or a source. | | 2 | the next game's T1 |
| T1-refs-batch | every game | The one reference script takes last-train's three changes (Commons asked 50 titles a request, the tie rule's red, a per-picture printer), each tested. | rests on T1-refs-tool | 2 | the next game's T1 |
| T1-tags-no-map | every game | `tags.py` with no reader map lists a word-before-id citation that is neither a path nor a bare id. | | 2 | the next game's T1 |
| T1-ln274-holder, LN266, LN268, LN270, LN272 | only-skating | `research.names` holds a game's own rows (`gameRows`), so LN274's and LN270's names halves bind to it (124 Warhammer 40,000 rows, 4 Games Workshop rows), and the look halves stay the T6 and G judges'. | | 2 | only-skating T3 |
| B5.17-hook-swept | every game | `story.hook-swept` finds an old hook's or title's words left in the content, the client and the wiki after the story changes them. | (`harness/checks/story` is no builder's) | 2 | any T2 rerun |
| HV-NH2 | every game | `page.credits-shown` holds that a share-alike source's credit says what is made from it is shared alike. | | 2 | beast T7 |
| HV-NH7c | every game | A fight page's count anchors a tooltip with its `CountDef.says` (LN172's tooltip part). | | 2 | beast T7 |
| T4-cage-words | every game (beast) | The forecast's reason tells a cage from a fall in a game that does both (the game's own word is mended, `b81bbda9f`). | | 1 | no game does both today |
| G2-seed | delve | The new-run page takes an optional seed carried to the engine, and a game's view can read the run's seed. | B: the seed on the run view | 1 | delve G4 |
| G2-run-history | delve | A page from the title lists the runs played on this device, each with its end, difficulty, reach and a replay. | | 1 | delve G4 |
| HV-NH3 | beast | The narrow face's centred title whose scroll width equals its width is read by the walker's both-sides rule. | | 1 | any graphics gate |
| HU-NH5 | every game | The client template scripts a frame on a step that ends an act, for a game of several acts. | | 1 | each new game's T7 |

## Set aside

| Id | Game | Why | Where its general fault is |
|---|---|---|---|
| T4-probe-held | beast | Names the old mechanic: a pen with someone held behind its door. | B, HW-4 (the probe on a game whose things stay) |
| LN152-holder (row LN152) | beast | Names the old mechanic: the pen burst every turn while the bars start from none. | held since HV by `fights.every-fight-ends` (LN154) |
| LN153-holder (row LN153) | beast | Names the old mechanic: a thing past its nerve in the pen. | LN154, held; every deck's answer is core `CardCommon.kept` (Nan's kept cards, beast's own content) |
| LN170-holder (row LN170) | beast | A verdict on the old mechanic as a whole. | held since HV by LN172, LN174, LN177, LN180 |
| LN171-holder (row LN171) | beast | Names the old mechanic: the tally of days on the door. | `content.counts-explained` (LN172) |
| LN173-holder (row LN173) | beast | Names the old mechanic: the pot. | `content.count-twice` (LN174) |
| LN176-holder (row LN176) | beast | Names the old mechanic: the pen, the bars, the pot and the tally. | `content.core-share` (LN177) |
| LN179-holder (row LN179) | beast | Names the old mechanic: the bars and the held door. | `fights.safe-wait` (LN180) |
| LN240-holder (row LN240) | delve | A game's own content: improve the pools of the block world, the Beast and the moth game now (delve A3, running; beast A3; the moth game's pool program). | the censuses of LN233 to LN238 (B) |
| T1-rendered-route | last-train | The owner's to answer, at last-train's stop 1: "Does a painted finish meet 'a fully rendered side-on locomotive', or must the train be built from 3D models?" A T6 route for a train of models waits on his answer. | |
| HV-NH7b | delve, beast | No ask: each live game declares its counts in its own stage (delve A3, running; beast declared them at T4). | |

The seven old-mechanic rows stay open for the session to retire with `pnpm yard note --bind`; none is a builder's row
to touch. No ask is set aside as already mended: T1-loop-w1-ln238 and T6-stale-anchors were mended only in their one
case (`dee96fd63`, `d138258b5`) and join HW-5 and HW-6 for the rest. The late notes LN275 to LN279 and LN281 to LN283
are the games' own work at the stages they are placed at; HW-3 keeps the next ones from being carried by hand.

## Shapes to name first (a start; each builder's to change, said in its report)

- **The hold on asks (HW-1, A)**: an open item may name a failed band beside the asks to the harness it waits on (today
  `placeOpen` calls that `wrong`, "one defect an item"); before `reading.bands` opens a band round, a failed band whose
  every item is such holds instead. A stage so held is `held-asks { band, asks, since }`: no round, its line on status and the stop page
  ("T5 waits on the harness: content.counts-explained, asks T5-count-money, T5-noise-order"), and the first `advance`
  after the last ask closes runs the regate. A band whose items also name the lane's own fault stays a band round.
- **Progress (HW-2, B writes, A reads)**: `<measure out dir>/progress.json`, rewritten whole (temporary file and
  rename) as each chunk starts and ends: `{ tool, game, pid, started, updated, total, done, running: [{ key, arm,
  seeds: [first, last], started }], times: [seconds of each finished chunk], fence: { q3, iqr, stuck, stop } | null,
  stuck: [{ key, arm, seeds, age, replay }], stopped: { why, key, replay } | null }`. A job's plan lists its progress
  files. The proposed rule: stuck past Tukey's far-out fence Q3 + 3 IQR of the finished chunks' times once 10 have
  finished (no fence before, and the file says so); stopped past Q3 + 10 IQR, a fault named `lab.chunk-stuck`.
- **The referee's lists (HW-3, A)**: a referee's `found` item is `{ what, worst, of: "gate" | "tuning" | "owner",
  stage?, reading? }`; the end turns `gate` into a fix part `{ finding, fixer, test?, confirmedBy }`, `tuning` into a
  late-note row placed at `stage` with its holder, `owner` into the next stop page's readings, and anything left into
  `dropped: [{ what, why }]` on the stage's record.
- **Whose test failed (HW-5, A)**: a failing test file is the game's when it lies under `yard/games/<id>/`,
  `docs/yard/<id>/` or the lane's declared paths; any other is `harness.test-failing { file, test }`, a hold.
- **Money (T5-count-money, B)**: `CountMove` gains `"pays"` (the run's gold a step pays or spends), read at its gate.
- **Proposed names (HW-7, C)**: a table `| Name | What exists | Taken as |` with its search date and sources in the
  caption (last-train's `research.md` 4.5), the names it lists read by `research.tags` and `research.names`.

## What each builder can finish in one sitting

- **A**: the four rows at 4 (HW-1, HW-2b, HW-3, HW-5), the two largest being the job for a gate's long measures and
  the referee's lists, then HW-intake. Left: HV-NH5, HV-NH7a. **5 of 7.**
- **B**: the six rows at 4, two of them measures (the search switch with the first game's trace at 0 differ; the stuck
  fence on a planted chunk that never ends), then the first three 3s, which share discover's readings: the scaler read
  as a run grows it, the cruise band and the power census. B holds the most and the heaviest; a second sitting is
  needed. Left: 15 rows at 3 (beast T5's counts and growth rows T5-growth-table, T4-count-same-step and T4-gated-makers
  first), 23 at 2 and 5 at 1. **9 of 52.**
- **C**: the nine rows at 4 (small tool changes, each with its plant), then nine 3s: LN294, T4-zero-pay,
  T4-look-alike-fate, T2-names-parity-row, T2-away-span, T6-foe-ahead-facing, T6-car-coverage, T1-cite-carry,
  T1-refs-seal. Left: T4-incoming-hold, LN222, T6-train-figure and T6-train-stage, 21 at 2 and 5 at 1. **18 of 47.**

## Counts

156 open asks to the harness (delve 48, beast 40, last-train 39, only-skating 29) and 59 rows pending on the harness
(56 the same fault as a holder ask) sorted into 106 rows: A 7 (18 asks; 4 at 4, 3 at 2), B 52 (81 asks; 6 at 4, 18 at
3, 23 at 2, 5 at 1), C 47 (47 asks; 9 at 4, 12 at 3, 21 at 2, 5 at 1). Ids in those rows that are no ask: the
session's 8 gap rows (HW-1, HW-2a, HW-2b, HW-3, HW-4, HW-5, HW-6, HW-7, with gap 7's eight named asks in rows of their
own), HW-intake, 9 from the HV and HU checks, and 3 pending rows with no ask. Set aside: 10 asks (8 old-mechanic, 1 a
game's content, 1 the owner's) and 1 item that is no ask.
