# Harness unit HV: games you can hear, previews that hold nothing, and your four complaints made checks

You want to one-shot these games and you do not playtest for defects. Against the five gaps, the harness now:
1. Plays a game's sound: its own effects in a fight and music under every page, from your first click, with sound
   and volume in the settings. A check plays the page and listens. Your second game, wired as its next stage is
   told, played every sound its own rules name through a whole first fight.
2. Never lets a preview hold a stage: `pnpm yard play` serves from outside every working folder and prints the line
   that stops it. One left in a stage's folder by hand holds that stage's end, names the line, and costs no round.
3. Checks what you said of the third game: every count on screen must show what it does, no two counts do one job,
   a core mechanic has its share of cards and trophies (counted from Slay the Spire), and waiting behind a wall
   costs. The slice you sent back fails all four where you said, and passes Hype. A first-time player who plays
   every card now finds soft locks: 6 fights of 8 on the build you played on 11 December.
4. Has a credits page in the game and its wiki, and checks that every source the story and music name is on both.
5. Answers 56 of the 111 asks to it; 8 are set aside, as they name the third game's old mechanic; 47 wait.

The check mended four faults in this work: a count that does nothing passed if seldom played; the sound check broke on
a game whose own sound rules break; hidden screen-reader words could read as cut; Hype's row could not be tied down.
Still not done: the text game names the hero over a narrator's line on a map; a credit need not say "shared alike";
neither live game declares its counts yet, so the new checks read them only when their next stages do.

---

## For the maintainer

Branch `yard-hv-a`: builder A's commits, builder B's (merged `3ea5c6fc2`), builder C's (`d307a7372`), the checker's lines
and mends, and `origin/yard-trunk` at `34dd8a378` (every builder's base; it did not move before the end). The
independent check, each reading with its theory: `yard/notes/harness-HV-check.md` (log `hv-check.notes.md`). The
builders' reports: `harness-HV-a.md`, `harness-HV-b.md`, `harness-HV-c.md`; the plan: `harness-HV-plan.md`.

### What was built, with its commits

| Gap | What | Commits |
|---|---|---|
| 1 | The shell plays a game's `GameAudio` (`packages/shell/src/audio`): its sounds drawn by its own synth and levelled as the report levels them, a bed a page chosen by the page, the act and a boss's fight, crossfaded; nothing before the first press; sound and volumes in the settings; `audio.heard` (gate, G5 and J1) and `audio.beds-under` (advisory, LN202) | C `cce8a0d78`; check `d7a72b32d` (`audio.rule-threw`) |
| 1 | `audio.report` builds a game's beds where it reads them (`bedBuild`), or holds and names the command; `yard play --copy` builds them first | A `3de26368e` |
| 2 | `yard play` bundles the play server and runs it detached outside every worktree, printing the address and `kill <pid>`; a play server working in a lane is `process.foreign`: the end holds with the kill line and opens no round (`PROCESS_HOLD`); park and drop say the same; G4, T7 and J1 name `yard play` | A `7e23657ee`, `6738e3a67`; check `f88fa902b` (G4) |
| 3 | Core `Mechanic.counts` (`CountDef`); `content.counts-explained` (LN172), `content.count-twice` (LN174), `content.core-share` (LN177), `fights.safe-wait` (LN180); the first-time player; the stage texts T3 and T4 | B `99332b64c`, `07184886a`, `7eda67ab7`, `a9a8ea0d5`; check `fcb2ad507` (a seldom-met count that shows nothing fails), `4d8c383c9` (a game's own row on a count) |
| 3 | The soft lock: `fights.every-fight-ends` plays on a recorded run that stops inside a fight and the first-time player's fights from turn 2 (LN154) | B `740dc78a3` |
| 4 | `CreditLine`, `creditOf`; the shell's credits drawer from the title and the settings; the wiki's `credits.html`; `page.credits-shown` (gate, B5.26-licence) | C `cce8a0d78` |
| 5 | The runner: the client followed (T4, T5, A1, A4), the client's imports in every lane, a gate that cannot read holds, a stop's question in plain words, kept parts guarded, a verdict asked again, documents amended by a named finding, the browser slot from the command line, data tables in P11, three research tools | A `f24d392eb`, `14eb39df2`, `9aa3e50b3`, `8cf612bb6`, `102618dc1`, `e5be4f6d4`, `c447d5f26`, `c700abfd4`, `0291cdf57`, `456dc9925` |
| 5 | Content and rules: a kept card read apart, narration told apart, a lost fight's close, the boss reading's trust, the contract's held state, the money and relic words, two rows to their briefs | B `985ce2ebc`, `e21cb2685`, `1ce2555e2`, `6201314e3`, `667ab7575`, `233c76e6d`, `16358e089` |
| 5 | The shell and its words: the figure band in two parts, dress tooltips, Hard's line, a drawer inert, focus returned quietly, the map's key, plot, direction and marks, a title's room and alignment, a keyword's number, captions, the tips parser, the narration's words, a map stop's module pay, a control with no claim, status counts, a won run's reload, device flags, the last blow held, the walker's both sides, a tooltip kept clear, a hit said once, a drawer that scrolls | C `f7384e48c`, `95176e649`, `b9bf1817b`, `844706bb2`, `9b34c446f`, `a34a022bf`, `16bd7029f`, `dfadb46ca`, `e0a898fec`, `f8b411d33`, `169ff63f9`, `6643029c5`, `726b9ec18`, `71a0a705a`; check `711b3b26b` (unseen words, `cut-labels.spec.ts`) |
| | The lines each builder left: G4's `yard play --build`, G5's `GameAudio` and `bedBuild`, W1's credits, head.md's plain owner question, DESIGN 2.4, the intake test's W1 lines | check `f88fa902b` |

### Each ask, answered by id (each answer's words are in its command below)

The second game (`--game delve`), 22: A1-client-follows, G5-bed-build, A1-doc-forge-prop, LN135-holder, A3-kept-verdict,
G2-narrated-line, G2-scene-narrated, G5-shell-plays, G5-shell-audio-shape, G5-shell-credits, A1-says-unclaimed,
A1-map-module-pay, A1-foe-hit-words, A1-map-marks, G2-drawer-inert, G2-won-reload, G2-device-flags, G2-tip-escape,
G2-plot-tip, G2-map-key-order, G2-map-key, G2-map-down.

The third game (`--game beast`), 34: T1-browser-hold, T1-cite-resolve, T1-titles-nav, T1-belongs-owner, LN192-holder,
LN154-holder, T7-abandoned-run, LN172-holder, LN174-holder, LN177-holder, LN180-holder, LN175-holder (with its bind),
LN195-holder, T7-lost-cells, T4-money-words, LN202-holder, T7-band-under-feet, T5-status-count, T7-shaken-count,
T7-dress-tips, T7-hard-healing, T7-narrow-fit, T7-tips-parser, T7-unknown-ahead, T5-close-speaker, T7-last-blow-hold,
T7-rarity-pin, T7-keyword-break, T7-health-forms, T7-relic-word, T7-caption-wrap, T7-tip-clear, T7-title-align,
T7-unseen-spec.

Items that are no ask, answered by commit above: S-play-lane, HU-NH1, HU-NH2, HU-NH3, HU-NH4, HU-NH8 (the runner's
half), HU-NH9a (the boss reading), HU-NH11, G-probe-held, B5.19-elite-pay.

### Each ask set aside, and why

The third game, 8, each naming its old mechanic (the pen, the bars, the pot, the days, the tallies, a thing's nerve),
which T3 is designing again; each general fault is held by a check of this unit: T4-probe-held (the held state:
`mechanic.contract`'s walk), LN152-holder and LN153-holder (a burst every turn, a thing past its nerve: the soft lock,
LN154), LN170-holder (the old mechanic felt janky: LN172, LN174, LN177, LN180), LN171-holder (the tally: LN172),
LN173-holder (the pot: LN174), LN176-holder (more cards for the pen and its counts: LN177), LN179-holder (the held door:
LN180). None asks for a game's own content alone. They stay open for the session to close once T3's mechanic stands.

### Not answered, every one the harness's

- The second game, 35: T3-routes-tier, T5-census-smith, LN136- to LN141-holder, LN146-holder, LN147-holder (the
  censuses of power and repetition), A1-loops-blind, A1-forecast-words, A1-story-command, A1-text-intro,
  A1-forecast-bounds, A1-route-carry, A1-scene-narration (C's half of B's row: `text.ts sceneLine`),
  A1-fence-one-choice, G2-seed, G2-run-history, G2-keepsake-leave, A3-block-strip, A3-move-foe, A3-seeds,
  A3-offer-lean, A3-run-keepsakes, A3-relic-words, A3-tick-credit, A3-fit-partner, A3-bench-keepsakes, A3-guard-stays,
  G2-after-raise, G2-names-art, G2-fence-one-way, G2-fence-buy.
- The third game, 12: T4-map-act-leads, T4-cage-words, T5-trophy-leave, T5-card-now, T5-offer-gloss, T5-relic-value,
  T5-search-order, T7-rest-seen, T7-pen-source, T7-step-clump, T1-questions-answered, T3-refill-line.

### What is not built

The check's "Not held" (`harness-HV-check.md`) is the list: the text game's narrated scene line; a share-alike credit's
second clause; the third game's exact narrow title; no check emits `verdict.harness-unread` yet; a log of an older engine
played loose (HU-NH9b); a process older than its round not counted foreign; no counts declared by either live game; and
the asks above.

### What each live game's next stages meet, and must change

- **The second game** (A3 running, round 1; G5 done; A4, G3, G4, W1, J1 next). A3's gate adds `content.counts-explained`,
  `content.count-twice` and `content.core-share`, which fail on a game that declares no count, and reads Struck Lode
  apart once the plan names it in `kept`; its modules declare their counts (note, A3). A4 holds the client and runs its
  suite at the gate, adds `fights.safe-wait`, and states `narration` and `hitOnce` (note, A4). G4 adds
  `page.credits-shown` and gives the client its sound as a `GameAudio`, with a rule that answers its own row event
  before `soundOf` throws on it (note, G4); J1 then reads `audio.heard`, which its client in the old shape fails today.
- **The third game** (T3 running, round 5; T4, T5, T7, T8 next). T3's plan names each count and core mechanic (note, T3).
  T4 declares the counts and closes a lost fight (note, T4); its gate adds the contract's held-state walk. T5 meets the
  checks of counts, waiting and the soft lock. T7 credits the SCP-3125 line on the game's page (note, T7), W1 in the
  wiki (note, W1). The session may record the owner's words that the story stands with `yard back --keep` (LN192); with
  the pictures to be redone in 3D, which parts to keep is the session's call, so no line for it is below.
- **The first game.** Nothing changes: the trace gate reads 101 items, 0 differ, and `pnpm game --game four-dollars
  --workers 2` is ok at the final head, its text digest the trunk's (the check's suites).

### The commands, from `yard/` on the trunk after the merge, in order

This branch holds the trunk at `34dd8a378`, so it merges onto the trunk as it stands. Then:

- `node_modules/.bin/vitest run --config harness/test/vitest.config.ts --maxWorkers=2`
- `node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts --maxWorkers=1`
- `pnpm typecheck`
- `pnpm yard ledger check`
- `pnpm game --game four-dollars --workers 2`
- `pnpm yard note --game beast --bind LN175 --held "check:content.counts-explained"`
- `pnpm yard ask --game delve --answer A1-client-follows --by "harness HV" --how "harness HV-a (f24d392eb): graph.ts clientFollows marks T4, T5, A1 and A4; while the game has a client the shell draws, such a stage holds the client's folder beside its lane's paths (guard.ts declaredPaths), its brief says from round 1 that one unit brings the client to the new view with the shell's parts, its look left to the next screen stage, and its gate runs the client's typecheck and suite as the gate run.client-suite (stage.ts clientAtGate), as its end does"`
- `pnpm yard ask --game delve --answer G5-bed-build --by "harness HV" --how "harness HV-a (3de26368e): an audio table names its bed build (bedBuild: offline from the kept downloads, online against the pinned hashes); audio.report builds the beds not built where it runs, and where neither builds there it examines nothing, names the command and holds the gate with no round; a table with no bedBuild fails a missing bed naming the field; yard play --copy builds missing beds before a stop's copy"`
- `pnpm yard ask --game delve --answer A1-doc-forge-prop --by "harness HV" --how "harness HV-a (c700abfd4): every stage after the theme phase with a lane holds docs/yard/<game>/, and its end holds each changed file until a checkpoint names the finding it follows (pnpm yard stage checkpoint <stage> --game <id> --unit reasons --path <p> --amends <p>=\"<finding>\"); the brief's paths line says so"`
- `pnpm yard ask --game delve --answer LN135-holder --by "harness HV" --how "harness HV-a (102618dc1): LN135 is held by the stop's questions: each stop after a kept verdict of the game asks it again in plain words, its default 'it still is' (stop/read.ts verdictQuestions); no check reads fun"`
- `pnpm yard ask --game delve --answer A3-kept-verdict --by "harness HV" --how "harness HV-b (985ce2ebc): a card the plan names in kept with an owner's kept row of the game (games/<id>/bible/plan.ts, kept: { <card id>: 'LN80' }) is read apart by bold.far-stronger and bold.spike-proved, which list its faults with the row's words and fail only on the others; a row that is loose or another game's holds nothing and is a fault itself (bold.kept-unheld)"`
- `pnpm yard ask --game delve --answer G2-narrated-line --by "harness HV" --how "harness HV-b (e21cb2685): core Line takes narrated: true, a narrator's line; the observation's stage line carries narrated, so a page draws a fight's narrated opening with no speaker's name"`
- `pnpm yard ask --game delve --answer G2-scene-narrated --by "harness HV" --how "harness HV-b (e21cb2685): a content that states narration: 'marked' has only its marked lines narrated on a scene's panel and in its ending, so the hero's own words keep the hero's name; absent, every hero's line is narration as before"`
- `pnpm yard ask --game delve --answer G5-shell-plays --by "harness HV" --how "harness HV-c (cce8a0d78): packages/shell/src/audio plays a game's GameAudio: each cue's sound as the replay lays it, each page's bed with a crossfade, sound on or off and the music and effects volumes in the settings, nothing before the first press; audio.heard (G5, J1) fails a page that does not play its table, audio.beds-under lists a page with no bed (LN202)"`
- `pnpm yard ask --game delve --answer G5-shell-audio-shape --by "harness HV" --how "harness HV-c (cce8a0d78): GameAudio hands event(e) the cue's event, beat(b) each beat where the event names none, at(obs) the act and a boss's fight and bed(page, at) the bed, so cues.ts soundOf, beatSound and bedFor are given as they are; sounds are drawn in the page by the game's synth and levelled as renderPatch levels them; a rule that throws on an event fails audio.heard as audio.rule-threw (the HV check, d7a72b32d)"`
- `pnpm yard ask --game delve --answer G5-shell-credits --by "harness HV" --how "harness HV-c (cce8a0d78): GameWords.credits is drawn on the shell's credits page, reached from the title and the settings, and WikiGame.credits on the wiki's credits.html; page.credits-shown holds every bed of the audio table and every credits/ string of the bible to both"`
- `pnpm yard ask --game delve --answer A1-says-unclaimed --by "harness HV" --how "harness HV-c (9b34c446f): page.says-true fails a scripted frame's control whose own action changes a truth field or a where place that no claim on its page names"`
- `pnpm yard ask --game delve --answer A1-map-module-pay --by "harness HV" --how "harness HV-c (844706bb2): MapStopFacts.modules carries a stop's module pay and screen.harder-way counts it as the stop's own pay"`
- `pnpm yard ask --game delve --answer A1-foe-hit-words --by "harness HV" --how "harness HV-c (b9bf1817b, 726b9ec18): where a game's words state hitOnce, a hit nothing stopped is said once in the reached form"`
- `pnpm yard ask --game delve --answer A1-map-marks --by "harness HV" --how "harness HV-c (95176e649): mapGeometry says where each stop stands, and RunMap's under draws a game's own marks under a stop"`
- `pnpm yard ask --game delve --answer G2-drawer-inert --by "harness HV" --how "harness HV-c (95176e649): the page, its stage and a panel are inert under an open drawer"`
- `pnpm yard ask --game delve --answer G2-won-reload --by "harness HV" --how "harness HV-c (16bd7029f): a won run's save is offered on the title and CONTINUE opens its ending"`
- `pnpm yard ask --game delve --answer G2-device-flags --by "harness HV" --how "harness HV-c (dfadb46ca): Slice.device keeps flags across runs on a device, under yard.<ns>.device"`
- `pnpm yard ask --game delve --answer G2-tip-escape --by "harness HV" --how "harness HV-c (95176e649): a closing drawer gives focus back quietly (focusQuietly), opening no tooltip"`
- `pnpm yard ask --game delve --answer G2-plot-tip --by "harness HV" --how "harness HV-c (95176e649): a stop ahead says a press marks it on the way planned, and a marked one that a press takes it off"`
- `pnpm yard ask --game delve --answer G2-map-key-order --by "harness HV" --how "harness HV-c (95176e649): the map's key keeps the content's order of its kinds on every page"`
- `pnpm yard ask --game delve --answer G2-map-key --by "harness HV" --how "harness HV-c (95176e649): RunMap takes legend: false, each stop keeping its kind in its label and tooltip"`
- `pnpm yard ask --game delve --answer G2-map-down --by "harness HV" --how "harness HV-c (95176e649): RunMap takes direction: 'down', its first row at the top"`
- `pnpm yard ask --game beast --answer T1-browser-hold --by "harness HV" --how "harness HV-a (0291cdf57): node packages/lock/bin/lock.ts --browser \"<what>\" -- <command> waits for the browser slot, runs the command with the slot's cover and gives the slot back with the command's exit code; a child of the slot's holder never waits on it"`
- `pnpm yard ask --game beast --answer T1-cite-resolve --by "harness HV" --how "harness HV-a (456dc9925): tags.py lists a name in a reader's place that research.md's table lacks (a reader file's stem names its reader; from, also and the tag words are no reader) and a repository path cited with no id whose file does not exist (run/ read as the game's run folder); plants research.unknown-reader and research.missing-cited-file beside research.unresolved-citation"`
- `pnpm yard ask --game beast --answer T1-titles-nav --by "harness HV" --how "harness HV-a (456dc9925): titles.py fill leaves out a work that is a page's own title, a slug beginning with a page's slug, and an item more than half the pages list alike; on the eleven saved series pages 15 rows go (3 hub links, 12 Tales Edition links) and every entry stays; the lane refills with the same command"`
- `pnpm yard ask --game beast --answer T1-belongs-owner --by "harness HV" --how "harness HV-a (456dc9925): belongs.py lint lists a match string held by two rows of one owner, and one work under two owner strings that read alike (a copy with ' Inc.' added); tests in yard/tools/research/test_tools.py"`
- `pnpm yard ask --game beast --answer LN192-holder --by "harness HV" --how "harness HV-a (102618dc1, e5be4f6d4): pnpm yard back --game <id> --keep <stages> --note <row> with no --to records the owner's words that those results stand; a kept stage's end holds each file of its result it changes until a checkpoint names the finding that made it false (--kept), as a shrink states its reason; row LN192 is held by harness/run/guard.ts"`
- `pnpm yard ask --game beast --answer LN154-holder --by "harness HV" --how "harness HV-b (740dc78a3): row LN154 is held by fights.every-fight-ends: a recorded run that stops inside a fight is played on from where it stops, and a first-time player (every card it can play) has each fight it does not win played on from its second turn, by the strongest player and one five times as wide; a fight neither wins, or that both lose with the board repeating, fails the gate with the run named"`
- `pnpm yard ask --game beast --answer T7-abandoned-run --by "harness HV" --how "harness HV-b (740dc78a3): fights.every-fight-ends plays a recorded run that stops inside a fight on from where it stops, and a measuring arm plays as a first-time person does; on the build of 2026-12-11 that arm's first turn left 6 fights of 8 that no player wins from, though the searching player wins each from its start; a log of an older engine is played loose"`
- `pnpm yard ask --game beast --answer LN172-holder --by "harness HV" --how "harness HV-b (99332b64c, 07184886a) and the HV check (fcb2ad507): row LN172 is held by content.counts-explained (T5, A2, A3, A4, A6, F1): a module declares each count it shows (core CountDef: its sentence and what it claims), and the check takes each away on a copy of the fight and fails a count nothing raises, one that shows what it does in too few fights however seldom it is met, and one whose sentence play contradicts"`
- `pnpm yard ask --game beast --answer LN174-holder --by "harness HV" --how "harness HV-b (99332b64c): row LN174 is held by content.count-twice (T5, A2, A3, A4, A6, F1): a count that another, or two together, gives back on half or more of the steps where taking it away moves something fails, named with the other"`
- `pnpm yard ask --game beast --answer LN177-holder --by "harness HV" --how "harness HV-b (99332b64c): row LN177 is held by content.core-share (A3, A4, A6, F1): for each core mechanic the cards that make or pay it, its trophies and all core mechanics together, against the floors section 8 of docs/yard/research/reference-mechanic-share.md proposes; a game sets a floor apart in plan.shareFloors with its reason"`
- `pnpm yard ask --game beast --answer LN180-holder --by "harness HV" --how "harness HV-b (99332b64c, 7eda67ab7): row LN180 is held by fights.safe-wait (T5, A2, A4, A6, F1): a waiter that holds back every step that ends anything for four turns must lose at least one health a waited turn more than the plain player in each tier's middle fight"`
- `pnpm yard ask --game beast --answer LN175-holder --by "harness HV" --how "the HV check (4d8c383c9): content.counts-explained holds a game's own rows, and LN175 is bound to it (pnpm yard note --bind LN175 --held check:content.counts-explained), so Hype, declared as a count, is held to be explained by play"`
- `pnpm yard ask --game beast --answer LN195-holder --by "harness HV" --how "harness HV-b (16358e089): row LN195 is held by its brief line at T3, that the mechanic may go as far as a plain fight in which a beaten thing goes into a box; no check reads a permission"`
- `pnpm yard ask --game beast --answer T7-lost-cells --by "harness HV" --how "harness HV-b (1ce2555e2): each module's run close runs on a lost fight too, so a lost ending reads the lost fight's state"`
- `pnpm yard ask --game beast --answer T4-money-words --by "harness HV" --how "harness HV-b (233c76e6d): the map's prize, shop and study lines and a fight's pay say Words.money and Words.relic, and one card bettered is one card; a game with no such words reads as before"`
- `pnpm yard ask --game beast --answer LN202-holder --by "harness HV" --how "harness HV-c (cce8a0d78): row LN202 is held by audio.beds-under (G5, J1), which lists every page a run reaches with no bed under it; audio.heard gates the bed the table names under each page"`
- `pnpm yard ask --game beast --answer T7-band-under-feet --by "harness HV" --how "harness HV-c (f7384e48c): art.screens reads the figures' band in two parts at the lowest figure's feet, where they stand and under their feet, and a band fault names both in points; T6's style screens lay the shell's furniture under the figures"`
- `pnpm yard ask --game beast --answer T5-status-count --by "harness HV" --how "harness HV-c (a34a022bf): Words.statusCounts says and draws a state with no count by its name alone, in its row, the narration and the intent's clause, and a hit bonus by what it adds, +N"`
- `pnpm yard ask --game beast --answer T7-shaken-count --by "harness HV" --how "harness HV-c (a34a022bf): the status row draws a state that Words.statusCounts names as having no count by its name alone"`
- `pnpm yard ask --game beast --answer T7-dress-tips --by "harness HV" --how "harness HV-c (95176e649): DressItem.tip gives a dressed count a tooltip, drawn as a bar item's, still no control"`
- `pnpm yard ask --game beast --answer T7-hard-healing --by "harness HV" --how "harness HV-c (95176e649): the new-run page's Hard line is GameWords.hard, which the client template says from its pack's economy (hard.ts hardLine); absent, the shell's line"`
- `pnpm yard ask --game beast --answer T7-narrow-fit --by "harness HV" --how "harness HV-c (95176e649, 169ff63f9) and the HV check (711b3b26b): every title on a face takes one alignment, so a long name overruns at its right where the card's fit sees it, and the facts walker reads a label's and a card name's words past both sides of their box, words kept unseen apart (packages/shell/gfx/input/cut-labels.spec.ts)"`
- `pnpm yard ask --game beast --answer T7-tips-parser --by "harness HV" --how "harness HV-c (95176e649): the client template's tips test pops nothing on the close of a void tag, so a part after an svg leaf stays inside the control that holds it"`
- `pnpm yard ask --game beast --answer T7-unknown-ahead --by "harness HV" --how "harness HV-c (b9bf1817b): Words.unknownHolds says what an Unknown stop may hold on the text game's Ahead line, and Words.ahead and Words.harderMark say a lead board's days ahead and mark a harder lead; absent, today's text"`
- `pnpm yard ask --game beast --answer T5-close-speaker --by "harness HV" --how "harness HV-c (b9bf1817b): where the words state toldBy 'hero', a case's closing line names its speaker as the way-in line does"`
- `pnpm yard ask --game beast --answer T7-last-blow-hold --by "harness HV" --how "harness HV-c (e0a898fec, f8b411d33): the step that ends a fight holds its last blow a beat before the page turns, at every motion level, unless a felled figure's going runs past it"`
- `pnpm yard ask --game beast --answer T7-rarity-pin --by "harness HV" --how "harness HV-c (95176e649): CardSlots.rarityRoom keeps a card's title box clear of its rarity tag"`
- `pnpm yard ask --game beast --answer T7-keyword-break --by "harness HV" --how "harness HV-c (95176e649): a keyword and the number it takes are joined by a no-break space"`
- `pnpm yard ask --game beast --answer T7-health-forms --by "harness HV" --how "harness HV-c (b9bf1817b): Words.healthLost gives the noun the loses-N sentences say; absent, the health word"`
- `pnpm yard ask --game beast --answer T7-relic-word --by "harness HV" --how "harness HV-c (b9bf1817b): the narration's relic line says Words.relic"`
- `pnpm yard ask --game beast --answer T7-caption-wrap --by "harness HV" --how "harness HV-c (95176e649): a wrapped caption sets its lines from the speaker's side, so the label and the words read as one line said"`
- `pnpm yard ask --game beast --answer T7-tip-clear --by "harness HV" --how "harness HV-c (6643029c5): placeTip keeps a tooltip off the parts of the page a game marks data-tip-clear"`
- `pnpm yard ask --game beast --answer T7-title-align --by "harness HV" --how "harness HV-c (95176e649): every title on a face is set left whatever its line count"`
- `pnpm yard ask --game beast --answer T7-unseen-spec --by "harness HV" --how "the HV check (711b3b26b): packages/shell/gfx/input/cut-labels.spec.ts holds the facts walker in a browser: words kept for a screen reader in a box a pixel square are no words cut, a centred label past both sides of its clipping box and words in inline spans read cut, and the same words in a box wide enough do not"`
- `pnpm yard ask --game beast --owner T1-notice --plain "Which licence do you offer this game's SCP text and pictures under: CC BY-SA 3.0, or 4.0?"`
- `pnpm yard note --game delve --by maintainer --placed A3 "Each of the game's modules declares every count a fight shows in counts (core CountDef: how to read and set it, the sentence a player would say of it, what it claims, and the core mechanic it belongs to), which content.counts-explained, content.count-twice and content.core-share now read at A3's gate, and the plan names Struck Lode in kept with LN80, so the bold checks read it apart (harness HV-b 99332b64c, 985ce2ebc). This adds to the round's work; every other finding of the round is still the round's."`
- `pnpm yard note --game delve --by maintainer --placed A4 "The stage brings the client along in the same round (its lane holds games/delve/client and its gate runs the client's suite); the content states narration 'marked' and marks the narrator's lines narrated, so Wren's own words keep her name; and the words state hitOnce, with the probe test's line taken from games/delve/test/probes-r3.test.ts (asks A1-client-follows, G2-narrated-line, G2-scene-narrated, A1-foe-hit-words; harness HV-a f24d392eb, HV-b e21cb2685, HV-c 726b9ec18)."`
- `pnpm yard note --game delve --by maintainer --placed G4 "The client gives audio as the shell's GameAudio (sounds from PATCHES drawn by the shared Synth seeded as renderPatch seeds them, beds from audio/built, event answering null for the game's own row event before soundOf, which throws on it, beat beatSound, at read from the observation's inner, bed bedFor), its words.credits from audio/credits.ts with each bed's page, which page.credits-shown gates at G4; the audio table states bedBuild (offline: node games/delve/audio/build.ts --offline, online: node games/delve/audio/build.ts); its own map copies give way to RunMap's direction, legend, under and mapGeometry, its hints to Slice.device, and its fight's opening and scene lines read narrated (harness HV-a 3de26368e; HV-c cce8a0d78, 95176e649, dfadb46ca; the HV check d7a72b32d)."`
- `pnpm yard note --game beast --by maintainer --placed T3 "The plan section names each count a fight will show, with the sentence a player would say of it, what raises and lowers it and what it does, and each core mechanic with the counts it is made of; T5 now reads them in play (content.counts-explained, content.count-twice, fights.safe-wait, and the first-time player's soft locks in fights.every-fight-ends) and A3 each core mechanic's share of the pool (content.core-share) (harness HV-b 99332b64c, 740dc78a3). This adds to the round's work; every other finding of the round is still the round's."`
- `pnpm yard note --game beast --by maintainer --placed T4 "Each module declares every count it shows in counts (core CountDef) with the plan's sentence, its claims and its core mechanic, and each module's run close reads a lost fight's state, as it now runs on a loss; the words state statusCounts for a state with no count and for a hit bonus, healthLost for what a thing loses, toldBy 'hero' and unknownHolds (harness HV-b 99332b64c, 1ce2555e2; HV-c a34a022bf, b9bf1817b)."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The client gives words.credits with the bible's credits/entries/scp-3125 line as written, which page.credits-shown gates at T7, words.hard from the template's hardLine, a rarityRoom for its rarity tag, DressItem.tip on its bar's counts and data-tip-clear on the counts a card changes (harness HV-c cce8a0d78, 95176e649, 6643029c5)."`
- `pnpm yard note --game beast --by maintainer --placed W1 "The wiki data gives credits, the client's own list, which page.credits-shown gates at W1 (harness HV-c cce8a0d78)."`
