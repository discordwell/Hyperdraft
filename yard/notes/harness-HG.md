# Harness HG: the second game's slice asks, answered

2026-12-09. Branch `yard-hg-a`, the integrator's worktree. Three builders worked side by side: HG-A (the loops and the
gate, `harness-HG-a.md`), HG-B (the shell, the template and the contract, `harness-HG-b.md`) and HG-C (the words
standard as part of the harness, `harness-HG-c.md`). Their branches, `origin/yard-hf` and `origin/yard-trunk` are merged
here. The harness names no game. Running notes: `harness-HG.notes.md`.

## The asks, answered

Every ask addressed to the harness and open in `yard/runs/delve/asks.jsonl` at this unit's end (26), and, added by
HH-A from the HG check (its finding 6), the six it missed: five filed by T7 r2's lookers and one by its fixer while HG
ran (32 in all). Each line can be
quoted as the ask's answer, with the commits it names; "HG" alone is the integration's own change. The asks file is the
live run's; this unit wrote nothing under it, so each is closed by the session that merges this branch into the trunk.

| Ask | Answer | Commits |
|---|---|---|
| `T5-contract-members` | HG-B: X4-contract.md ("What HG added") names `HubOffer.gives`, `run.carried`, `hitWords`, `EndTurnPayloads.read`, `RejectReason.why`, `Words.eliteLead` and the run layer's three changes; `mechanic.contract` holds each module member with a plant, and the contract fixture's "HG 3" holds the run layer's. | `9dbe9ac82`, `11e59fbc7` |
| `T5-forecast-member` | HG-B: `EndTurnPayloads.forecast(es, payload)` lists what a turn's end would fire (`PayloadFire`: place, card, tier, times), run by core's `payloadForecast` on a public copy of the fight, null for a refused payload; X4-contract.md names it and `mechanic.contract` holds its shape. | `a5ae7b685`, `9dbe9ac82` |
| `T5-chassis-text` | HG-B and HG: the chassis says what a module told (`Mechanic.coming`), leads a foe's act by its screen name (`Words.actorLead`), gives totals as ", to 8" (`Words.totals`), words a lost move (`Words.hesitates`), prints no Scene for a game whose Scenes never act, says a tier raise and a hit a module takes whole in plain words; the model players' records leave out energy, Drunk, the spend and flags a game does not use. The first game states its own lines. Not built: listed below. | `11e59fbc7`, `57a40168f`, `c0bf4f176` |
| `T5-found-tier` | HG-B: X4-contract.md says a card found in a run starts at the starter's tier (`Tuning.starterTier`), one up where the act's chance upgrades it (core `foundTier`), held by the fixture's "HG 3". | `11e59fbc7` |
| `T5-test-timeout` | HG-A: in `pnpm game` and `game:soak`, a vitest step whose every failure is a timeout has those files run again alone, on one lock slot, after the other steps, and passes if they pass (`loops/steps.ts rerunTimeouts`); the graphics loop's vitest steps do the same. | `ebe94075d` |
| `T7-client-tests` | HG-A: for a shell game, `pnpm gfx` runs its client's `vitest.config.ts`, found by rule (`loops/client.ts gfxPlan`). | `16e1ba738` |
| `T7-delve-typecheck` | HG-A: `pnpm typecheck` (`loops/typecheck.ts`) checks the named projects and every `tsconfig.json` under `games/`, and `pnpm gfx` every one in a shell game's client folder. | `16e1ba738` |
| `T7-play-first-fight` | HG-A: the play spec plays the runs `loops/play-plan.ts` lists (seeds the sim's expert wins the first fight on, fewest actions first), plays the next when a run ends before every page kind is seen, and fails naming a kind no listed run reached. | `16e1ba738`, `458d7125b` |
| `T7-play-loses-first` | HG-A: the same plan; the spec no longer plays by the progress rule, which is deleted. | `16e1ba738`, `36778ae7c` |
| `T7-play-off-still` | HG-A: every settings press in the play spec waits for the page to be still. | `16e1ba738` |
| `T7-plants-no-choice` | HG-A: a shell plant names the page it needs; a kind the game never shows is carried by the fixture (`stub`), and the step prints per game which plants its own frames proved and which the fixture carried, and why. | `5ce19b036` |
| `T7-screen-truth` | HG-A and HG: `screen.truth` (gate at T7, G2, G4, J1, F1, F6) holds what a page draws to what the state holds: every held status under its figure with its count, every intent's numbers and chip glyphs, and no enabled control whose action is not legal; a shell game states its figures by `FactsTable.figures` (the template does), and a game that states none has its figures counted as not compared. | `458d7125b`, `d532cedc3` |
| `T7-stop-play` | HG-A and HG: `pnpm yard play --game ID [--variant NAME] [--text]` builds a game's client by its manifest and serves it; stop 1 names it, and stops 2 and 3 name the game as tuned and each other variant its pack lists, by its own name. | `50ed87feb`, `bcc98b615` |
| `T7-play-chooser` | HG-A: the play server opens a game not in tuning straight in, on its default variant; the others stay reachable by `?variant=`. | `50ed87feb` |
| `T7-template-beats` | HG-B: the template's cue table sets each attack on the start of its play or act, before its hits; a hit is `blocked` when Block and a module took it all; a felled foe's weight is read from the step's first observation (`Replay.before`, the cue's `at.before`). | `f2cb36093` |
| `T7-mech-about` | HG-B: `emitMech(es, by, ev, n, say?, about?)`: the mech event carries `about: { card?, block?, foe? }`, and so does what the risk module hears; an event given none is logged as before. | `a5ae7b685` |
| `T7-plate-guard` | HG-B: `GameWords.block: { word, line }` words the plate's shield and its tooltip; absent, Block. | `f2cb36093` |
| `T7-unread-chip` | HG-B: the unread stamp carries `data-chip-glyph="unread"` and no number, and draws the game's `unread` glyph where its glyph set has one. | `f2cb36093` |
| `T7-card-name-ink` | HG-B: the shell's card title box has a line box of 1.15 em and 0.15 em of room above and below its lines; the facts walker reads each run's ink past a box that clips it (`TextRun.inkCut`) and `screen.clipping` fails it (plant `screen.v2-ink-cut`). | `f2cb36093`, `635db4c29` |
| `T7-card-name-ink-2` | HG-B: the same box holds the ink at every step, one line or two (`gfx/input/ink.spec.ts` reads every step in four faces), and `screen.clipping` now fails any run whose ink a box cuts, a game's own boxes included. | `f2cb36093`, `635db4c29` |
| `T7-glyph-break` | HG: the shell's `RulesText` draws a glyph and the text touching it with no breaking space between (a no-break space does not break) as one `white-space: nowrap` run (`keywords.ts glyphGroups`). | `57504eb4e` |
| `T7-settings-tip` | HG: the run bar's settings button has its tooltip ("Settings: Replay speed, motion, names and recording runs."). | `3211e13ee` |
| `T7-title-pages` | HG: the title offers no CONTINUE for a run that has ended (its profile carries to the next run), each difficulty has its tooltip, and the new-run page says "Starting a new run gives up the run you have saved." when a run is saved. | `f714cdbea` |
| `T7-card-text-fill` | Not built (below). | |
| `T7-keyline-walk` | Not built (below). | |
| `T7-drag-resize` | Not built (below). | |
| `T7-play-flash-seed` | Missed by this table (filed by T7 r2's fixer while HG ran; HH-A, from the HG check's finding 6). Answered in effect by HG-A's play plan: the play spec plays the seeds `loops/play-plan.ts` lists, not a random one, so the motion step's flash is the same each run; seeds 15 and 14 passed it in the HG check. Closed in the live run by the session that merged HG. | `16e1ba738`, `458d7125b` |
| `T7-cover-wrapper` | Missed by this table (filed by T7 r2's lookers; HH-A, from the HG check's findings 2 and 6). Not answered by HG: `cover.ts liftOver` lifted the wrapper of a neighbouring card. Open until harness unit HH: HH-B's `liftOver` skips an element that holds any card in reach, with its plant (a fan in overlapping wrappers, each read as shown), on `yard-hh-b`. | HH-B `6b8949e72` |
| `T7-tip-nested` | Missed by this table (filed by T7 r2's lookers). Not answered by HG. Open until HH: HH-B's tooltips keep a stack of hovered anchors, so leaving an inner one opens the outer's again, on `yard-hh-b`. | HH-B `d79b80e79` |
| `T7-intro-keys` | Missed by this table (filed by T7 r2's lookers; the HG check confirmed `App.tsx onKey`). Not answered by HG. Open until HH: HH-B's key routing sends no game key and no undo under the intro, a drawer or a panel, on `yard-hh-b`. | HH-B `4a346bc03` |
| `T7-shell-words` | Missed by this table (filed by T7 r2's lookers). Not answered by HG. Open until HH: HH-B rewords the rarity tooltips by meaning, the settings drawer's last heading, and names a card face's glyphs, on `yard-hh-b`. | HH-B `ffb004782`, `ed50837a6` |
| `T7-off-pace` | Missed by this table (filed by T7 r2's lookers; it asked for the owner's call). Not answered by HG. Open until HH: HH-B makes a turn's replay brisker with motion off (no lead, no hit stop, each number held as long as it reads), on `yard-hh-b`. | HH-B `376a96f8a` |

`T5-wiki-hint` is addressed to the words lane; HG-B answered it too: the wiki's case facts read core's `caseHint` and draw
no hint for a case whose steps name none (`7abaeae6a`).

## Built without an ask

- **The cold read of a game's words** (HG-C; `harness-HG-c.md`). `node harness/readers/stage.ts --game <id> --question
  words`, the gate `words.cold-read` at F6, and the list `words.cold-read-list` at T7, A4, G4, J1, F1 and F5. Seventeen
  stage texts cite WORDS.md; the seams rule no longer holds a cutscene line to a word count; the ledger rows
  `B5.21-words` and `B5.22-period-talk`.
- **An advisory list's lines at the stop** (HG, from HG-C's item 1). The runner's page (`harness/cmd/advance.ts
  writePage`) prints each listed advisory's lines under it, and the stop page draws a "Listed, blocking nothing"
  section, both from the stage's verdict file (`harness/run/verdict.ts advisoryListsOf`). `9ad72dfc5`.
- **A control's words are a player's** (HG, from HG-C's item 2). Protocol `spokenName` names a legal action with no
  id, arrow or key; the client template's `engine.name` uses it. The text game keeps `actionNames`. `3b363ecfd`.
- **The shell's own words the cold read failed on the stub** (HG, from HG-C's item 2): MATCH SYSTEM SETTING, the
  motion and names notes, Regular's line, an intent chip that says its number once, a status chip named by its
  glyph's title and not its id, and the template's status lines. `127a022f6`.
- **A fixer names the ask an item waits on** (HG, from HG-A's item 2). The FIX duty says so, the briefs' `open` line
  names `ask`, and the nine shapes' `ITEMS` take an optional `ask`. `3e6719e61`.
- **A look-fix item waiting on a filed ask opens no round** (HG-A item 7). `6dc89e704`.
- **The mechanic gate reaches what a risk module owes** (HG-B item 7): a fifth walk and the room felled at each leaf.

## Not built

- **`T7-card-text-fill`** (a card's text tries larger sizes first), **`T7-keyline-walk`** (the keyline's copies follow
  the body in a walk) and **`T7-drag-resize`** (the drag ghost re-reads the box on a resize). Filed while this unit
  ran; each needs its measurement in the browser.
- **From `T5-chassis-text`:** "HP" beside "health" (about 20 sites say HP; the first game's word is HP); "Exhausted: N"
  counts what stands on the course (a module's member for what stands would say it); a lone foe's number (the parser
  reads it); Rise met in an intent before its note; the story's "No story yet: it starts when the first case closes"
  (the chassis has no word for when a game's story starts); the one-line end screen (the chassis prints a game's ending
  panels under it, and the second game has none yet).
- **The fixture's loud walk** is green: its random walks already reach the risk module's owed state (HG-B open 1).
- **What `screen.truth` cannot catch:** a control the client's own engine calls legal wrongly (the verifier's M04 passes
  it); the client's tests hold it.
- **The cold read's limits** (HG-C): the readers fail a line no newcomer follows more readily than one nobody would
  say; words painted on an earlier page; one dealt run; who speaks to whom is not graded.
- **The stub's hook**, "The shell's proof: the scaffold's pack, drawn.", is the fixture's own and stays.

## What delve's lanes must change to use it

**Graphics** (`yard/games/delve/client`):

- `facts.tsx`: state `figures(o)`, each figure's statuses from `o.inner.screen` and its intent's parts mapped to the
  glyphs `table.tsx intentOf` draws them with, `{ unread: true, chips: [] }` when hidden. Until then `screen.truth`
  counts delve's figures as not compared (its controls are compared). The template's `harness/scaffold/client/facts.tsx`
  is the pattern. This unit may not write the run's folder, so the ask to the graphics lane for it is not filed: the
  session that closes `T7-screen-truth` files it beside the answer.
- `index.tsx` and `fight.tsx`: `words.block = { word: "Guard", line: ... }`, then drop `GuardShield` and pass the plate
  its block.
- `table.tsx intentOf`: a hidden intent may be the shell's stamp again (`unread: true`), which draws delve's `unread`
  glyph.
- `beats.tsx`: may read `at.before` for a felled foe's weight in place of its boss rule.
- `test/`: `pnpm gfx` now runs `vitest.config.ts` and typechecks `test/tsconfig.json`; `pnpm typecheck` checks
  `games/delve/art` too.
- The hand at eight blocks and ten cards at 1024x768 (`hall-8`) fails `screen.hand-veiled` (HG-A). The layout is
  delve's.
- After the last client change: `node harness/readers/stage.ts --game delve --question words`, then commit
  `games/delve/readers/`. The list is advisory at T7 and shows at the stop.

**Gameplay** (`yard/games/delve/mechanics`, `yard/games/delve/content`):

- `mechanics/course/forecast.ts` and `index.ts`: give the course's `endTurn` its `forecast` (HG-B's report, item 1, has
  the code).
- `mechanics/course/port.ts emitAbout`: pass the About as `emitMech`'s sixth argument.
- `mechanics/noise/index.ts`: `coming: (_es, s) => s.told.length + (s.owed === null ? 0 : 1)`.
- `content/index.ts words`: `hesitates: "loses its next move"`.
- `bible`: `limits.panelWords` is no longer read by any rule.
- `variants/`: stops 2 and 3 now list each variant by its `title` (ask `T7-variant-titles`, the gameplay lane's own).

## The runs at the merged head

The code under test is `f714cdbea`; the later commits are documents. The runs used this loaded machine with at most
two workers and one browser at a time, the browser on port 4961.

- **Typecheck.** `pnpm typecheck` is clean on 27 projects.
- **The harness suites**, all green:

  | Suite | Tests |
  |---|---|
  | Unit (`harness/test`) | 233 |
  | Stage | 49 |
  | Lanes-run | 14 |
  | Machine | 42 |
  | Briefs and shapes | 73 |
  | Screen and readers | 167 |
  | Story | 42, 1 skipped |
  | Intake and stop page | 69 |
  | Shell | 237 |
  | Contract (`packages/sim/test/contract`) | 96 |
  | Loops (`loops/*.test.ts`) | 50 |
  | Play server | 29 |
  | Dry run | 28 of 28 (308 s) |

- **The fixture (`stub`):**
  - `pnpm gfx --game stub` is green in 59 s, with 24 of 24 plants on its own frames.
  - `screen.truth` on its facts: 155 pages, 285 figures and 645 action controls held to the state, no fault. At T7
    every screen gate passes; `screen.resize-sweep` reads nothing until `pnpm gfx:resize` runs, and the fixture has no
    art run and no readers' answers.
  - `pnpm gfx:input --game stub` is green, 14 of 14 (B's three ink specs among them). Seed 20 reached title, newRun,
    fight, reward, run, service and ending.
  - `pnpm full --game stub` is green: 4 runs won by gesture, each record replayed, and 3 plants caught.
- **The first game:** below.

The second game's slice was not built again at this head. Its lane takes the trunk at its next round, and its own gate
reads these changes there.

## How the first game was shown unchanged

- **Nothing it draws changed.** No file under `games/four-dollars` or `packages/client` changed. Its client is its
  own, so the shell's and the template's changes do not reach it. `pnpm gfx --dry-run` prints its plan as before.
- **Its text, whole.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, 100 items; the expert's Regular
  run 1063010 is skipped, as the trace record leaves it out) was played at the trunk `7be0fcdf0` and at this head. All
  100 lines are the same. That covers every screen in full and in brief, every note and every line of narration of
  each run, so HG-B's changes to core, protocol and the narration leave its text as it was. `content-noir/src/words.ts`
  states `actorLead: "kind"` and `totals: "brackets"` for this.
- **Its play.** The trace gate, played by the sim's own `traceLine` in two shards
  (`notes/x4c-check-tools/trace-shard.ts`) against its record: 100 items the same, 0 differ, in 426 s; the one item the
  record leaves out (the expert's Regular run 1063010) is named and not played.
- **Its loop.** `pnpm game --game four-dollars --workers 2` is ok, 38 of 38, in 233.5 s: fast tests 4015 (22 skipped;
  the text sample, the behaviour digest, the players', protocol's and the contract's tests among them), harness tests
  233, screen check tests 167, briefs 73, the wiki check's 360 pages, `yard ledger check` and the art check's 47. Its
  first run here failed only the art check tests, on the three accepted screens, which were git LFS pointer files in
  this worktree; they were pulled (`git lfs pull -I` on those three) and the whole loop run again.
- **The model players' records.** `packages/players/test/session.test.ts` still holds its turn record's `E3/3 D0` and
  "then: nothing placed". Its content has flags, so `show --all` still prints "Flags set".
- **Its typed names.** `actionNames` is unchanged; `spokenName` is a new function the text game does not call.
