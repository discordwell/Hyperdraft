# Harness unit HV: the plan (2026-12-12)

The owner wants to one-shot these games (BRIEF 5.27) and does not playtest for defects (5.9), so what a check passes
must be right, and a stage stopped by the harness is unblocked in the harness (5.18, 5.20). This plan sorts what the
live games met into the three builders' files. It builds nothing.

## What was read

- The 111 open asks to the harness on the trunk (`origin/yard-trunk` at `150fc8542`, brief 5.36): delve 57, beast 54,
  listed with `pnpm yard ask --game <g> --list --runs <trunk>/yard/runs` and read whole from `runs/<game>/asks.jsonl`,
  with the findings they cite where one line did not make them plain (delve's `results/G5/r1/p0/solo.md` among them).
- The 30 ledger rows pending on the harness (`pnpm yard ledger check`). 25 of them are the same fault as an ask
  `LN<n>-holder`, and share its row here.
- Both games' `STATUS.md`; BRIEF 5.30 to 5.36; `docs/yard/research/reference-mechanic-share.md` sections 2 and 8;
  `harness-HU.md` "What is not built", `harness-HU-check.md` "Not held", and HU-a's and HU-b's lists.
- The session's gap 2 (a play preview held a lane), which no ask names: the journals of 2026-12-12 and
  `harness/run/stage.ts processesUnder`.

Where the live games stand: delve runs A3 (its pool) and G5 (audio); A4, G3, G4, W1 and J1 follow. beast runs T3
round 4 (its mechanic drafted fresh); T4, T5, T7 and T8 (stop 1) follow, then A1 and G1. The four general checks the
owner's words of 5.33 ask for (rows LN172, LN174, LN177, LN180) and the soft lock (LN154) must stand before beast's T4.

## How a row is read

- **Bad** is how bad the fault is for a player or a stage: 4 stops a stage or blanks a page; 3 a player is misled;
  2 a defect a player meets; 1 polish. A check that passes what is wrong, or fails what is right, is scored 3: to an
  owner who does not playtest it misleads as a wrong screen does. A check not yet written is scored by the worst fault
  it lets reach the owner; the four 5.33 rows are 3, since each is a reason he sent the third game back.
- Rows are ordered worst first; within one score, by the nearest live stage that needs them (**needed by**).
- **Other part** names the second builder's piece, for the checker. Folders no builder holds are said where a row needs
  one (`harness/checks/research`, `story`, `engine`, `tools/research`, `tools/words`); the builder named takes it.
- A chassis word or rule a game needs different becomes a field of the game's data, absent meaning what the first game
  does today, so its trace and text digest do not move (rows marked "switch").
- Ids that are not asks: `S-play-lane` (the session's gap 2), `HU-NH<n>` (the HU check's "Not held" item n), and
  `G-probe-held` (the general fault of a set-aside ask).

## Builder A: the runner

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| A1-client-follows | delve | A gameplay stage whose work changes what a game's client reads holds the client's paths, carries a unit that brings the client to the new view with the shell's parts (its look left to G2), says so in its first round's brief, and runs the client's suite at its gate, not only at its end. | B: the line in `stages/A1.md` | 4 | every gameplay stage that changes the view: delve A4, beast T4 to A1 |
| S-play-lane | both | A stop's play preview never holds a lane: the copy is served from outside every lane, and a stage's end and park do not count the play server (`stage.ts` exempts only `wip_autobackup`, while `reap.ts` already protects `PLAY_COPY`). Seen 2026-12-12: beast's style stage "is not parked"; delve's G2, every gate check passing, failed its end on `process.left` and was given a third look round. | | 4 | every preview the session serves |
| G5-bed-build | delve | A game's music beds are built from their pinned downloads wherever they are read (the loop before `audio.report`, and the stop's play copy), so the gate reads the same beds in every checkout and the copy carries them. | C: `audio.report` names the build line when a bed is missing | 4 | delve J1, delve's stop 2 copy |
| HU-NH1 | both | A graphics lane holds every path its client imports, read from the client's imports, so the stop's play copy builds; a missing path is named before the stop, not at it. | | 3 | beast T7's end (stop 1's copy) |
| HU-NH8 | both | A gate check that cannot read a game's own declaration says "nothing examined" and the gate holds, rather than failing into a fix round no lane can mend (HU-a's class E). | B, C: each such check reports unread; `A1-map-module-pay` is one | 3 | delve G4, J1 |
| HU-NH3 | both | A stop page's question to decide is said in plain words inside the budget: beast's licence question still carries "licence.md section 4" and "(forks F1, F2)" at 285 words of 300. | | 2 | beast T8 (stop 1) |
| LN192 | beast | Parts the owner said stand (beast's story, style and look as on 2026-12-12) stay through a send-back: `yard back` records them, and a stage that changes one names the finding that made it false, as a shrink is stated. | | 2 | beast T7, G1 |
| LN135 | delve | The verdict that the block world is fun is held by the next stop, which asks the owner whether it still is (a `stop` holder, part "Your play"); no check reads fun. | | 2 | delve stop 2 |
| A1-doc-forge-prop | delve | A later stage's finding can amend the game's design document under `docs/yard/<game>`, naming the finding, so the document says what the game does. | | 2 | delve A4 |
| T1-browser-hold | beast | An agent can take the machine's browser slot from the command line, wait its turn and give it back (`node packages/lock/bin/lock.ts --browser "<what>" -- <command>`). | | 2 | any research or look round |
| T1-cite-resolve | beast | `research.tags` lists a citation whose reader name the reader table lacks, and a path citation whose file does not exist. | (`tools/research` is no builder's; A holds T1) | 2 | the next game's T1 |
| HU-NH2 | both | A data table (`.json`) shrunk by more than half is said at its checkpoint as a source file is (P11). | | 2 | any stage |
| T1-titles-nav | beast | `titles.py fill` keeps only the entries' own titles, never a page's navigation links. | (`tools/research`) | 1 | the next game's T1 |
| T1-belongs-owner | beast | `belongs.py lint` lists a match string held twice and a work held under two owner strings. | (`tools/research`) | 1 | the next game's T1 |
| HU-NH11 | both | A process that holds the browser slot and starts a child that opens a browser does not wait on itself. | | 1 | none today |

## Builder B: content and rules

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| A3-kept-verdict | delve | A band check (`bold.spike-proved`, `bold.far-stronger`) reads a card that a kept owner's row holds as built (Struck Lode, LN80) apart, naming the row, and fails only on the others. | | 4 | delve A3 (running) |
| LN154, LN153, T7-abandoned-run | every game (LN153 beast's) | The harness finds a soft lock before a person does: a recorded run that stops inside a fight is played on by the strongest player and a wider one; a measuring arm plays as a first-time person does (every card that looks good); a fight neither can win or leave, or whose board repeats, fails the gate with the run named. LN153's "a means every deck holds" is read as a game row. | (core `CardCommon.kept`, `b2fa0ba08`, marks the card every deck keeps) | 4 | beast T4, T5 |
| G2-narrated-line, G2-scene-narrated, A1-scene-narration | delve | A line can be narration: the core tells narration apart from the hero's speech on a fight's opening line, a scene's panel and an ending, and the observation carries it, so no page draws the hero's name over the narrator or the narrator over the hero. | C: the text game prints a narrated line plain (`text.ts sceneLine`), the shell draws it with no name | 4 | delve G4 (cannot wire A4's pieces without it) |
| A1-route-carry, T5-relic-value | both | The run policy weighs what a module values: what a fight stop carries into the run on a map (delve's ore, `MapStopView.modules`) and a relic a module reads by its id (beast's trophies), so the measuring player neither skips fights nor leaves every relic. | | 3 | delve A3's bands (now), beast T5 |
| LN172, LN175 | every game (LN175 beast's) | Every count a fight keeps on screen is one a first-time player can explain after a run: the module declares each count with what raises it and what it does for the player, the first-time looker is asked to explain each after play, and an advisory census lists a count nobody explains. Hype is read as a game row. | A: the reader seat that asks and grades the answer (`harness/readers`); C: a fight page's count anchors a tooltip saying both | 3 | beast T4, T5 |
| LN177 | every game | A band check counts, for each core mechanic a game declares, the share of its cards and relics that act on it (makes, pays, bears, leans) against the floors of the share document's section 8: strict at least 6.7% and 5 cards, wide 12%, 3 relics with 1 that makes or pays; all core mechanics together 14.7% strict and 24% wide. | | 3 | beast T4 (the draft's planned pool), A3; delve A3 |
| LN180 | every game | A player arm looks for each game's safest slow line (a state that stops the threat without ending the fight, held), and an advisory census reports what it wins, what it risks, and whether holding it costs more the longer it is held. | | 3 | beast T5 |
| LN174 | every game | An advisory census reads whether two counts of one mechanic ask different decisions, and lists a count whose job another already does (the same plays raise both, and both stop the same threat). | | 3 | beast T4, T5 |
| G-probe-held | every game | `mechanic.contract`'s probe walks a module state held across a turn and then released, so a rule that breaks only there fails the probe (the general fault of T4-probe-held, set aside). | | 3 | beast T4 |
| T3-refill-line | beast | `routes.line` is read on controls in the shape a caging game is measured in (things that stay at 0, the room refilled as it clears), or a line is stated for that shape. | | 3 | beast T3 (running) |
| A3-fit-partner | delve | The run policy's take weight is conditioned on the partner already held, so a card worth something only beside its partner (Drive Home, Capstone, Light the Room) is taken, and read in the decks it is for. | | 3 | delve A3 |
| T3-routes-tier | delve | The routes measure reads a deck at the tiers a run reaches (raises through the module's hub, or decks sampled from whole runs), so a road whose count is a tier, and a forged scaler at its size, are read. | | 3 | delve A3, A6 |
| T5-census-smith | delve | The census reads each road on a population inside its range (worked edges capped, or a harder setting) and says where a road has none. | | 3 | delve A3, A6 |
| A1-loops-blind | delve | `sim:loops` lays a deck through the defining module's turn (its end payloads), so a game whose turn is one payload is read for loops and not passed at 0 by construction. | | 3 | delve A3, and each stage that adds a card that moves a pile |
| A1-forecast-bounds | delve | `mechanic.contract`'s forecast clause takes a fire beside the course (-1, where the module says what it is) and a tier above the top a run starts with, as the core's fire type allows. | | 3 | delve A3, A4 |
| A3-tick-credit, T7-pen-source | both | Every loss names its cause: a status tick credits the card or relic that put its stacks on (shared by stacks), and a module's own effect has a source of its own that the narration names ("loses 1 to the pen", not "to Bleeding"). | C: the narration names a module's source | 3 | delve A3 (the quarry's routes) |
| A1-fence-one-choice, G2-fence-one-way, G2-fence-buy, G2-after-raise, T7-rest-seen | both | After any step that leaves one way on (a buy or a removal at the trader, a raise at a rest), the run goes on as `startDay` does, and the page it comes to shows what the step did (the heal, the card bought or removed, the move on the map): no page offers one choice, and no chosen stop happens unseen. Switch. | C: the shell draws the step's result and the map's move before the next page | 3 | delve A4, beast A1 |
| A3-relic-words | delve | A relic's words come from typed data as a card's do (its module effect carried as data, its words written by the module), and `engine.text-from-data` reads them. | C: `core/src/text/render.ts`; `harness/checks/engine` is no builder's | 3 | delve A3 |
| T5-search-order | every game | The reference player's turn search grows a line through more than one order of the same cards. Switch. Reproduce on a plain deck or a fixture: beast's pot deck is being designed again. | | 3 | beast T5, every measure |
| HU-NH9a | both | `content.boss-threatens` and `bold.far-stronger`'s tiers say a reading is untrusted where the measuring player wins fewer than `measure.least-wins` runs, as the census does. | | 3 | delve A3, A4 |
| G2-keepsake-leave, T5-trophy-leave | both | Every relic choice can be left, a boss's and a harder fight's, and the text game says so. Switch. | C: the text line and the shell's "or none" | 2 | delve G4, beast A1 |
| LN139, LN138, LN146, LN147 | every game (delve's rows) | An advisory census prices a power-up with what holding it costs: the lift a card gives the deck it joins, against whether it keeps a place (a Cairn) or none (Temper); a large lift that keeps no place is listed. Delve's rows are read as game rows, Temper's idea kept (LN146). | | 2 | delve A3, A6 |
| LN141, LN140 | every game (delve's rows) | A card that turns defense into offense while still defending is measured as a scaling card is, in the decks built for it, before its numbers move (Raise the Fold). | (rests on A3-fit-partner) | 2 | delve A3 |
| LN137, LN136 | every game (delve's rows) | An advisory census reads how many different decisions a route's winning runs make and whether any is left late in a run, and lists a route that repeats one thing (Cairn stacking). | | 2 | delve A3, A6 |
| A3-run-keepsakes, A3-bench-keepsakes | delve | A relic can change more of the run than the five statics allow: a rare in the next offer after a harder fight, a free removal an act, a rest that mends more, cheaper prices, more cards or a higher tier at a prize stop. | | 2 | delve A3 |
| A3-guard-stays | delve | A module can keep the player's Block through the next turn's start (a member read before rule 13 drops it). | | 2 | delve A3 |
| A3-block-strip | delve | A core verb takes Block off a unit, a foe's or the hero's. | | 2 | delve A3 |
| A3-move-foe | delve | A core verb moves a foe in the line (the farthest to the front). | | 2 | delve A3 |
| T7-lost-cells | every game | On a loss, each module's run close still runs, so the lost ending reads the lost fight's state. | | 2 | beast A1 |
| A1-forecast-words | delve | The text game's forecast line says health and foes in the game's own words, not "HP" and numbers the game does not use. | | 2 | delve A4 |
| A1-story-command | delve | The text game's `story` command reprints the last scene or panels a map game showed. | | 2 | delve A4 |
| T4-money-words | beast | The map's stop lines say the game's money word and the count's own plural (`core/src/run/map.ts`: "40 gold", "make 1 cards better", "spend gold on cards"). The rest is mended (`ca10a9c3b`, `b81bbda9f`: the run line, the shop, a gain of none). | (uses C's `moneyWord`, `pluralOf`) | 2 | beast T4 |
| T1-questions-answered | beast | A T3 check lists each question id in the research's questions section that the synthesis neither answers nor declines. | A: the id match at T1 inside `research.tags` (`tools/research`) | 2 | beast T3 (running) |
| B5.19-elite-pay | every game | A ceiling on what a harder fight pays, so taking it stays a choice; until then the row is bound to its brief with `fights.harder-pays` (built at HU) as its observation. | | 2 | any T5 |
| HU-NH9b | both | A recorded run of another build is replayed on its own build, as `yard runs` does in a scratch copy, not listed unread. | | 2 | any reading of recorded runs |
| HU-NH9c | delve | The session driver's own runs (delve's `drive.ts`) are written as run logs where the readings find them. | | 2 | delve A4 |
| T4-map-act-leads | beast | A game whose run is on a map gives no stand-in leads: an act's midpoint, elites and street are optional there. | C: the wiki and the scaffold's client read them; `tools/words` is no builder's | 1 | beast T4 |
| A3-seeds | delve | The run's first choice can draw three cards by the run's key from a longer list. Switch. | | 1 | delve A3 |
| A3-offer-lean | delve | An economy field leans one card of each offer toward the archetype of the run's first choice. Switch. | | 1 | delve A3 |
| B5.14-office | every game | `content.services-at-home` lists each act's services and where they are, so the row's brief has its observation. | | 1 | any T4 |
| L26 | every game | A band check reads that a second use of deck manipulation pays more than the first (`stack.second-use`). | | 1 | any A3 |
| LN195 | beast | The row is bound to a brief at T3 (the mechanic may go as far as a plain fight in which a beaten thing goes into a box); no check reads a permission. | | 1 | beast T3 |

## Builder C: the shell and the words

| Id | Game | What is wanted | Other part | Bad | Needed by |
|---|---|---|---|---|---|
| G5-shell-credits, B5.26-licence | both | The shell draws a credits page read from the game's client (each line what it is, by whom, its licence, the page that states it) and the wiki draws the same lines; `research.credits` holds each usable entry's credit in both. It lets beast's lanes close T1-credits (to graphics, for G1, whose end it blocks today), T2-credit-3125 and T2-credit-wiki: the shell gives a game's lane no page to draw credits on. | (`harness/checks/research` is no builder's) | 4 | beast G1, delve G4 |
| T7-band-under-feet | every shell game | `art.screens` reads the figures' band in two parts (the rows where the figures stand, from the slice's recorded stage box, and the rows under their feet), and the style stage composes its screens on the shell's page in the style's tokens. Beast's 25 slice screens all failed on the page's furniture. | | 4 | beast T7 |
| G5-shell-audio-shape | delve | The shell's audio table names a bed by the page and the run (its act, a boss's fight) and hands `sound` the cue's event beside its beat. | | 3 | delve J1 |
| G5-shell-plays, LN202 | every game | The shell plays each beat's sound as the replay lays it and each page's bed with a crossfade, with mute and volume in the settings, and `audio.report` holds LN202 for every game: no page a run reaches is left without a bed under it. Nothing in `packages/shell` reads `client.audio` today. | | 3 | delve J1, delve's stop 2, beast G5 |
| A1-says-unclaimed | delve | `page.says-true` fails a scripted frame's control whose step changes a field the facts' truth gives when no claim on that page names that action. | | 3 | delve G4, J1 |
| A1-map-module-pay | delve | On a map run, `screen.harder-way` counts what a module pays at a stop (`MapStopFacts.modules`, from `MapStopView.modules`) as the harder way's own pay. | A: HU-NH8 | 3 | delve G4 |
| T5-status-count, T7-shaken-count | every game | A status can be on or off with no count: its row, chip, narration and intent clause show its name alone, and a hit bonus shows what it adds ("+4"). | B: the flag on `StatusDef` (`core/src/statuses.ts`) | 3 | beast T5, T7 |
| T7-dress-tips | beast | A dressed count on the bar takes an optional tooltip, drawn as a bar item's is, still not a control. | | 3 | beast T7 |
| T7-hard-healing | beast | The new-run page's line for Hard comes from the game (absent: today's line), so it never says "less healing" for a game whose rests heal the same. | | 3 | beast T7 |
| T7-narrow-fit | beast | The narrow face keeps its name and lines inside the frame's inset, and `screen.clipping` fails a centred line that overruns its box on both sides. | | 3 | beast T7 |
| T7-tips-parser | every game | The client template's tips test ignores a void element's closing tag, so every new game's copy reads the page's tree as drawn. | | 3 | each new game's T7 |
| G2-drawer-inert | delve | The page under an open drawer is inert (no press, drag or key but the drawer's own), as under a panel. | | 2 | delve G4 |
| G2-won-reload | delve | A save on a won run's ending is offered, and Continue opens the ending where it was. | | 2 | delve G4 |
| G2-names-art | delve | With Names on, the card fit keeps the picture at a least height and sets names smaller or drops them before squeezing it. | | 2 | delve G4 |
| G2-device-flags | delve | A game keeps flags across runs on a device (hints done), read as a slice starts and written as they change. | | 2 | delve G4 |
| G2-tip-escape | delve | Focus given back by a closing drawer opens no tooltip, or the tooltip closes once the pointer moves. | | 2 | delve G4 |
| G2-plot-tip | delve | A stop that a press marks on the planned way says so in its tooltip, and a marked one says a press unmarks it. | | 2 | delve G4 |
| G2-map-key-order | delve | The map's key keeps one order of a game's kinds on every page of a run. | | 2 | delve G4 |
| G2-map-key | delve | The run map can draw no key, or the game's own, each stop keeping its kind in its label and tooltip. | | 2 | delve G4 |
| T7-unknown-ahead, HU-NH4 | every game | The text game's Ahead line names what an Unknown stop may hold, and on a lead board says what lies ahead and marks a harder lead, each by a game word (absent: today's text). | | 2 | beast T4, T5 |
| A1-foe-hit-words | delve | Where a game says hits as "reached", a hit nothing stopped is said once ("Starving Wolf 1 takes 5."). | | 2 | delve A4 |
| A1-text-intro | delve | The text game prints a game's intro at a new run, read from where the shell reads it. | B: the intro as data a pack exports | 2 | delve A4 |
| T5-close-speaker | beast | A case's closing line names its speaker as the way-in line does. | | 2 | beast T5 |
| T5-card-now | beast | A card whose number reads a count shows its amount now, in the hand and in the text game ("(15 now)"). | B: a module member that gives the amount | 2 | beast T5, T7 |
| T5-offer-gloss | beast | A card offered as a reward or in a shop glosses, once, a module's term that no screen has shown yet. | | 2 | beast T5, T7 |
| T7-last-blow-hold | beast | The shell holds the last frame of a step that ends a fight for a beat at every motion level before it turns the page. | | 2 | beast T7 |
| T7-rarity-pin | beast | A card's title box ends before the rarity pin on a narrow face. | | 2 | beast T7 |
| T7-keyword-break | beast | Rules text keeps a keyword and the number it takes on one line. | | 2 | beast T7 |
| T7-health-forms | beast | A words field gives the noun the "loses N" sentences say (absent: the health word), so a game can say "loses 5 nerve". | | 2 | beast T7 |
| T7-relic-word | beast | The narration's relic line says the game's word for a relic (`narrate.ts` line 583 still says "Relic:"). | | 2 | beast T7 |
| T7-caption-wrap | beast | A wrapped caption's box shrinks to its balanced lines, so the speaker's label and the words read as one line said. | | 2 | beast T7 |
| T7-tip-clear | beast | A game can keep a tooltip clear of named parts of the page, so a hovered card's forecast stays readable. | | 2 | beast T7 |
| T7-step-clump | beast | Figures that strike in turn do not stand in one clump: each goes back before the next steps out, or strikes from its own place. | | 2 | beast T7 |
| B5.17-hook-swept | every game | `story.hook-swept` finds an old hook's or title's words left in the content, the client and the wiki after the story changes them. | (`harness/checks/story` is no builder's) | 2 | any T2 rerun |
| G2-map-down | delve | The run map can be laid out downward (the first row at the top). | | 1 | delve G4 |
| A1-map-marks | delve | The run map takes a game's own marks per stop, or exports where it stands each stop, so no game copies its layout. | | 1 | delve G4 |
| G2-seed | delve | The new-run page takes an optional seed, carried to the engine, and a game's view can read the run's seed to share it. | B: the seed on the core's run view | 1 | delve G4 |
| G2-run-history | delve | A page from the title lists the runs played on this device, each with how it ended, its difficulty, how far it reached, and a replay. | | 1 | delve G4 |
| T7-title-align | beast | Every title on a face takes one alignment, whatever its line count. | | 1 | beast T7 |
| T7-unseen-spec | beast | A browser spec on the contract page reads no cut label on a thing offered, and one where its name is cut for real (the rule mended in `52c5e845c` has only fabricated facts behind it). | | 1 | any graphics gate |
| T4-cage-words | every game | The forecast's reason tells a cage from a fall in a game that does both. The game's own word is mended (`b81bbda9f`, `Words.outFirst`; `protocol/test/chassis-lines.test.ts` passes, 13 tests). | | 1 | no game does both today |
| HU-NH5 | every game | The client template scripts a frame on a step that ends an act, for a game of several acts. | | 1 | each new game's T7 |

## Set aside

| Id | Game | Why | Where its general fault went |
|---|---|---|---|
| T4-probe-held | beast | Names the third game's old mechanic, which is being designed again: the pen's held door, the bars and the burst. | B, `G-probe-held` |
| LN152-holder (row LN152) | beast | Names the old mechanic: the pen and the bars (a burst every turn while the bars start from none). | B, LN154 |
| LN170-holder (row LN170) | beast | A verdict on the old mechanic as a whole: the pen, the bars, the pot, the days and the tallies. | B: LN172, LN174, LN177, LN180 |
| LN171-holder (row LN171) | beast | Names the old mechanic: the tally of days on the pen's door. | B, LN172 |
| LN173-holder (row LN173) | beast | Names the old mechanic: the pot. | B, LN174 |
| LN176-holder (row LN176) | beast | Names the old mechanic: the pen, the bars, the pot and the tally. | B, LN177 |
| LN179-holder (row LN179) | beast | Names the old mechanic: the bars and the held door. | B, LN180 |
| HU-NH7 | delve | Already mended on the trunk: `377217d73` gives every lane the finals a game's own client draws from (ask A1-page-art, closed). Seen by its test, which passes alone: `harness/test/stage/game-lanes.test.ts`, "a lane that is not the graphics lane holds the finals its game's own client draws from". | |
| HU-NH10 | four-dollars | The first game's own board fails the lead-board rule, but its client (`packages/client`) is not edited by this unit, it runs no harness stage now, and its records must not move. | |

No ask asked for a game's own content or tuning alone. The delve rows about its own cards (LN136, LN138, LN140, LN146,
LN147) ask the harness for a holder; each is read as a game row by the general check beside it, and the cards
themselves stay delve's A3 and A6 to change.

Asks kept although they name the third game's old mechanic, because what they want is general: T7-pen-source (a
module's own effect has no source), T7-lost-cells (no module closes on a loss), T5-search-order (the search's order),
T5-card-now and T5-offer-gloss (a count's value and a term's gloss). Each builder reproduces on a fixture, not on
beast's old pack.

## Shapes to name first (a start; the builder's to change)

- Audio (C): the table hands `sound` the event beside the beat and chooses a bed from the page and the run (its act,
  whether the fight is a boss's); delve's `audio/cues.ts` already holds `soundOf(event)` and `bedFor(page, { act, boss })`.
- Credits (C): the client gives a list of lines, each what it is (an entry, a bed, a face, the synthesized effects), by
  whom, its licence and the page that states it; delve's `audio/credits.ts` and beast's bible string
  `credits/entries/scp-3125` are both lists of that shape. The wiki reads the same list.
- Beds (A): the game's manifest names its bed build, the loop runs it offline from its cache when a bed is missing, and
  the play copy carries what it built.
- Counts (B): the module declares each count it shows, with what raises it and what it does for the player; LN172's
  census, LN174's and C's tooltip check read that one list.
- Share (B): each card's and relic's role on each core mechanic (makes, pays, bears, leans), counted from its data where
  the data says it and by a reader where it is a judgement, as the share document counted the reference.

## Counts

111 asks (delve 57, beast 54) and 30 pending rows (25 of them the same fault as a holder ask) sorted into 99 rows:
builder A 15 rows (9 asks, 2 pending rows), builder B 42 rows (53 asks, 19 pending rows), builder C 42 rows (42 asks,
3 pending rows). 12 ids in those rows are not asks: the session's gap 2, ten of the HU check's "Not held" items, and
one set-aside ask's general fault. Set aside: 7 asks (6 of them holder asks of pending rows), each naming the third
game's old mechanic, and 2 items that are not asks (one mended, one the first game's). Mended in part on the trunk and
kept for the rest: T4-money-words, T4-cage-words. By how bad: A 3 rows at 4, B 3, C 2.
