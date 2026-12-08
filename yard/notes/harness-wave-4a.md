# Wave 4a: X3 and M2 checked and integrated

2026-12-08. The integrator's record for two units of `docs/yard/harness/BUILD.md`: X3 (wave 3, words as data;
statuses and small sets from content) and M2 (wave 4, art from the game's tables; the audio picker), built side by
side in the worktree yard-w4 (branch `yard-w4`, cut from the trunk at b2d7cebd). Working notes:
`notes/harness-wave-4a.notes.md`. The builders' notes: `notes/harness-X3.notes.md`, `notes/harness-M2.notes.md`.

| Unit | Commits |
|---|---|
| X3, words and statuses as a game's data | ca7f37ee; the integrator's text digest and follow-ups cae1c499 |
| M2, art from a game's tables, the audio report and picker | 85fafe1f; the integrator's lines, `audio.report` and the ledger 141bd403, a78cd3bd, 4834d299 |
| The trunk's L2 and delve's T2 lane | merge 61ce742f |

Every changed path had a unit. `docs/yard/noir/style/packet-B.md` is M2's: the design branch's packet B (the Narrows
plate rains, the mine's plate, Dot Pruitt's skirt, top-up 4's legs and shoes), which the first game's art tables read.
`origin/yard-trunk` stood at b2d7cebd, this branch's base, through the units' checks. Before the finish it had moved
to 3fcf73ed (L2, `pnpm game` back inside its budget, and delve's T2 lane, which committed under `yard/games/delve` and
`docs/yard/delve`); it merged at 61ce742f with no conflict (git joined L2's timing line in `loops/game.ts` with this
wave's steps; nothing under delve's folders was touched here). L2 changed tests, the loops' notes and the manifest's
optional `hook`, no engine, content or bot, so the trace gate and the text digest were not run again after the merge.

## What exists

**X3.** A game states its statuses and its words beside its content, as it states its rules.

- `packages/core/src/statuses.ts`: a status is a row of the game's table: its id, one behaviour from core's fixed list
  (`hitBonus`, `takesMore`, `dealsLess`, `overTime`), how it ticks (`never`, `sideEnd`, `afterHurt`), `sparesFresh`
  (rule 76's exception), an optional cap, a name and an optional note. `statusTableFaults` refuses a table core
  cannot play. `CLASSIC_STATUSES` is the table of a game that states none (the anchor, the plant, a scaffold's pack).
- `packages/core/src/text/words.ts`: `Words`, the nouns and phrases core's and the text game's sentences put in (the
  hero; a fight, winning one, the log's lines as one begins, is won or is passed; the boss beaten; the days off and
  their actions; leaving the upgrade day and the shop; a day passed; the card that stays in play). `CHASSIS_WORDS`
  for a game that states none.
- Core's engine (damage, statuses, forecast, triggers, the operations), core's text and the text game
  (`packages/protocol`) read the two tables and name no status and none of these words. Observations carry both.
  No save, event, trace or content hash moved.
- Four Dollars states its own (`packages/content-noir/src/words.ts`). The probe states other names for the four and a
  fifth status, Rush, with no edit to core; `probeFive` is the one probe game that plays Rush.

**M2.** The art tool reads a game's tables through its manifest and names no game.

- `tools/art`: `packets.ts` (one packet format: packet B's headings; the stage line and closings optional for a game
  that draws its places in code), `jobs.ts` (the job engine; card and relic pictures; amendments; status from disk),
  `people.ts` (figures, faces, the pose rule), `scenes.ts` (places and panels), `catalog.ts` (the command, `GameArt`
  as data, `--plan`). `finals.ts`, `cuts.ts` and `hub.py` still serve the first game alone.
- `yard/games/four-dollars/art/`: the first game's tables (what `jobs.ts`'s switch held, and the design branch's data
  files as of art top-up 5), its older packets' readers, briefs and amendments, and its 70 tests (the client's two
  image-job tests among them).
- `tools/audio`: `report.ts` (the audio report of DESIGN 7.6 from a game's `yard/games/<id>/audio/table.ts`),
  `events.ts` (the engine's event kinds read from its `GameEvent` union), `pick.ts` (drafts a cue table).
  `yard/games/four-dollars/audio/table.ts` points the report at the client's cues, patches and beds.

**The integrator's.**

- `packages/sim/src/text-digest.ts`, `bin/text-digest.ts` (`pnpm sim:text-digest`), `test/text-digest.test.ts` with
  `test/text/digest.txt`: X3's check kept standing (below, Plants).
- `bin/digest.ts` and `bin/text-digest.ts` read `--tuning extra-loose` as every sim command does
  (`overrides.ts tuningFlags`); the behaviour digest's command took only `path=value`.
- `pnpm game` runs the art tool's catalog tests, the audio report's tests, both tools' types, and a game's own art and
  audio tables' tests and types where it has them (`loops/steps.ts gameTableSteps`: three steps for Four Dollars,
  none for the anchor and the probe). `tools/art/finals.test.ts` (about 60 s; it runs python) is not in it.
- `package.json`: `art:plan`, `audio:report`, `audio:pick`, `sim:text-digest`; `typecheck` adds `tools/audio` and Four
  Dollars' art and audio tables. No install was needed (`pnpm install --offline --frozen-lockfile`: up to date).
- The client's catalog test leaves the image jobs to `games/four-dollars/art/art.test.ts` and its facing test reads
  the rows there (`tsc -p packages/client`, a step of `pnpm game`, failed on both until then). M2 asked for Four
  Dollars' graphics lane to name its art and audio folders; every game's lane already holds them
  (`harness/run/lanes.ts`), so the manifest is as it was.
- `harness/checks/audio/report.check.ts` (`audio.report`, gate, stages G5 and J1) over `tools/audio/report.ts`'s
  verdict, with the plant `harness/plants/audio/silent-event.plant.ts` and `harness/test/audio-check.test.ts`.
- The scaffold's pack (`harness/scaffold/content/index.ts`) states the engine's stand-in statuses and words, where a
  new game states its own.

## The checks, as BUILD.md words them

| Unit | BUILD.md line | Result |
|---|---|---|
| X3 | The first game renders byte-equal text | Pass on loose, every item: the text digest (every screen in full and in brief, every note shown, the narration as told and as a log) of a base copy made by `git archive` and of the tree, 2 workers each (779 s and 931 s): identical on all 101 items, 89.5 million characters. My base equals the builder's. Extra loose was not run again in full (about 30 minutes on 2): the builder's run (266 million characters, identical) stands, and the sample's three items equal the builder's extra-loose lines. The wiki built at base and at the tree: 365 files, `diff -r` clean |
| X3 | The behaviour digest is unchanged | Pass on loose: each text line carries the same play's behaviour line, and all 101 are equal |
| X3 | `content-probe` gains a fifth status and other words with no edit to core | Pass: `content-probe/test/words.test.ts` (Rush adds to hits, ticks, stops at its cap, and is named and noted in the text game; the four keep their play under the probe's names; core's source names none of the probe's words) |
| M2 | The first game's catalog regenerates to the same keys | Pass: style B written to a scratch folder and compared by key with the design branch's catalog B at top-up 5 (7c1f19f8): 559 of its 565 keys, each equal in prompt, refs, out, size, transparency, file and kind; the 6 missing are the cards the retune removed; `hub.json` byte-equal |
| M2 | The art plan is counted from a game's tables | Pass: Four Dollars 559 pictures and 252 redos, 811; the anchor 367 and 168, none made; the probe 36 and 18; delve 0 ("the content is the scaffold's stand-in", no art run, no style, and never the first game's pictures in its place) |
| M2 | The audio report passes | Pass with the design worktree's built beds and downloads (`--beds`, `--sources`): 45 cues, 51 sounds, 136 effects, 11 beds; exit 0. In this checkout alone it fails every bed (nothing built here), exit 1. Registered as `audio.report`: `yard check --check audio.report` passes Four Dollars (examined 243, with those beds copied into the client's ignored folders) and fails delve, which has no audio table yet (examined 0) |

## Plants

Each was planted in a scratch copy of the tree (yard, docs/yard, art-runs), never in the worktree, and run there.

| Unit | Plant | Result |
|---|---|---|
| X3 | The narration writes the chassis's "Fight won" where it read the game's `fightWon` (Four Dollars says "Case closed") | **Green before the fix:** all 3,516 fast tests passed (192 files). X3's byte-equal check ran with a tool left in a scratch folder, so nothing standing read the text a player reads. Now red: `packages/sim/test/text-digest.test.ts` (both its tests: the sample differs from the record, and the play no longer moves with the game's words) |
| M2 | The job engine skips a game's amendments | Red: 4 of `games/four-dollars/art`'s 70 tests; the catalog against top-up 5 differs in 6 prompts |
| M2 | The engine gains an event kind no cue covers | Red: the audio report (`FAIL rumourSpread: no cue`, exit 1) and `tools/audio`'s test |

**The fix.** The tool is in the repository: `packages/sim/src/text-digest.ts` plays the behaviour digest's items and
hashes the text, `bin/text-digest.ts` runs every item (`--out`, `--against`, `--tuning`, `--sample`), and
`test/text-digest.test.ts` holds three greedy items (three acts, Hard, a sampled fight) to `test/text/digest.txt` in
`pnpm game`, about 1.5 s. When the first game's text changes on purpose the file is recorded again with
`node packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt`. Its three lines equal the
builder's base lines for the same items.

## Ledger rows

`pnpm yard ledger check` exits 0. Pending: 116, down from 121 (D1 36, Z2 22, Z1 12, Y1 9, X5 8, Q6 5, S2 5, N4b 4, Q4b
4, R1 2, T3 2, X4 2, E3 1, T0 1, T1 1, U0 1, V1 1). Held by prose alone: 10. No row was pending on X3.

| Row | Was pending on | Now | Why |
|---|---|---|---|
| L37 | M2 | default, `tools/art/codex_image.py` | every picture of a game's catalog is made by `codex_image.py batch` (a headless Codex session on the owner's login, three at a time); no tool calls an image API |
| P14 | M2 | default, `tools/art/codex_image.py` | the same tool is the art's one way to a picture; nothing holds an API key |
| L38 | M2 | default, `tools/art/jobs.ts` | every picture is marked real, generated, stand-in or drawn; `art:plan` lists what is drawn in code apart |
| L39 | M2 | default, `tools/art/people.ts` | one picture a pose, the poses by the content's role (`posesFor`) and the hero's from the game's tables |
| L47 | M2 | check `audio.report` | registered, gate at G5 and J1, red on `audio.silent-event` |

## The loops at the head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers, at the merged head 61ce742f | four-dollars ok in 158 s (load 50 as it started), anchor 80 s, probe 65 s, delve 65 s: 195 files, 3,516 tests, 22 sweeps skipped; the new steps each within 7 s |
| `pnpm game`, 4 workers, before the merge (141bd403) | four-dollars ok in 167 s, anchor 162 s, probe 286 s, delve 172 s, at a load of 11 to 27 with my 2-worker digests beside them |
| The soak's harness steps, at 4834d299, 2 workers each | dry run 28 pass (237 s), stage 25 (60 s), lanes-run 6 (36 s), machine 39 (42 s). The gameplay soak was not run |
| The trace gate on loose, 2 workers, at 141bd403 | identical: 101 items, 0 differ (803 s). Extra loose not run: X3 changed no path extra loose alone takes (a named tuning is a content patch, and nothing in core's text or the text game reads its name), and the builder's extra-loose trace and text were identical |
| `pnpm game:frames`, 2 workers | 285 frames cover 515 of 524 items, 0 needed missing; 27 of the places between cases (2,585 s; it waited on the machine's worker lock behind two other runs) |
| `pnpm gfx`, port 4885, the design worktree's final/B, 2 workers | green in 407 s: client typecheck, unit tests and build; 350 frames, 701 pictures, 0 failing; frame facts at 5 sizes, 1,750 pages, 0 mismatches, 6 of 6 plants shown; drawn 20 pass. `gfx:input` was not run (not this wave's) |
| The picture diff, base against head | clean: 350 pictures the same, 0 unsteady. Both builds by vite alone with the same synced art, sounds and music, the same frames, software rendering; the base's client in a `git archive` copy of b2d7cebd |
| `tools/art/finals.test.ts` (not in a loop) | 32 pass (74 s) |
| `pnpm yard ledger check` | exit 0, pending 116 |

Every browser and server these started closed with them; nothing listens on 4885.

## Open

- **Art top-up 6 is not ported.** The design branch's head (cd0d2f89, 01:08 today, after M2's port) adds the third
  story's ten rows (the stove, the desk's carbon, the gray glove, The Float, the blotter's prop, ...) to its own
  `tools/art`, and retires the old hook's (`relic/four_dollars`, `panel/intro/four_dollars`, `panel/intro/stairs`,
  `office/prop/dollars`). Against it, 4 keys are only there, 4 only here and 6 panels' prompts differ. When the design
  branch next merges, its `tools/art` meets M2's deletions: take this layout and port every row newer than top-up 5
  into `yard/games/four-dollars/art/` (with the third story's content, which names the new relic and panels).
- **The bots value the four classic ids only.** `packages/sim/src/eval.ts` (the leaf, lines 553 and 565) and
  `model.ts` (its state keys) read `grit`, `exposed`, `shaken` and `bleeding` by name: a fifth status is played by the
  engine and not valued by the bots, and a game that states the four under its own ids gives the leaf `undefined`
  (from the code; not run). Q4a's leaf, or X5, reads the table.
- From X3: the client's chips, stamps and cues and the wiki read the classic four by key, and an operation's and an
  event's `status` is typed as the classic four (`ownStatus` is the one door); the mechanics' words (Drunk, the
  spend and its limit, steps, held symbols, Hunch, the Floor, the meter, Paired, misses, dead symbols) and the rule
  numbers in the text game's sentences stay. Symbols stay the case track's data. These are X5's and X4's.
- From M2: `finals.ts`, `cuts.ts` and `hub.py` read the first game's tables; the CC0 downloader with its licence check
  (`packages/client/tools/audio/music.ts`) and the synth's patches are keyed to the first game's ids.
- `pnpm game` on Four Dollars took 158 s at the merged head against its 90 s budget, at a load of 50 as it started;
  the probe and delve took 65 s. The loop's length is its fast tests'; the steps added here run beside them and each
  ends within 7 s.

## For the second game

What delve, or any game after the first, can now do without naming Four Dollars, and what still waits.

**Its pack** (`yard/games/<id>/content/index.ts`, written at T3, T4 and A3).

- It states its statuses beside its content: `statuses: StatusTable`, any number, each a behaviour from core's list
  (`hitBonus` adds 1 a stack to each hit of its owner's attacks; `takesMore` and `dealsLess` multiply attack hits on
  and by its owner by the tuning's factors; `overTime` takes HP equal to its stacks as its owner's turn starts), how
  it ticks, whether it spares a fresh application, a cap, a name and a note. Core plays it with no edit (the probe's
  Rush is the proof), and `statusTableFaults` names what core cannot play. An operation that applies a status of the
  game's own id writes `status: ownStatus("<id>")`.
- It states the words it names differently: `words: Partial<Words>` (its hero, its word for a fight and for winning
  one, the log's lines, the boss beaten, its days off with their names and typed actions, leaving the upgrade day and
  the shop, a day let pass, its card that stays in play); the rest are the chassis's. The scaffold's pack now shows
  both slots, with the engine's stand-ins.
- Waits: the bots' leaf (`packages/sim/src/eval.ts`) and the state keys (`model.ts`) read the four classic ids. Until
  Q4a's leaf or X5 reads the table, a game keeps `grit`, `exposed`, `shaken` and `bleeding` as the ids of its four
  behaviours (named as it likes, as the probe does), and a fifth status is played by the engine but not valued by the
  bots. The three days off are fixed kinds (rest, study, fence): the words rename them and do not add one. The case
  track, Drunk, the spend and the symbols are the first game's mechanic: delve's own waits on X4.

**Its text game** (`pnpm play --game <id>`, and the model players, which read it).

- Every screen, note, action name and line of narration names the hero, a fight, the days off, the actions between
  fights, the powers and every status in the game's words; a status with no note has one written from its behaviour,
  its ticks and its cap. `pnpm sim:text-digest --game <id>` hashes a game's whole text, to prove a later refactor
  leaves it as it was.
- Waits on X4: the fight screen still prints the first game's mechanic (Drunk, the spend limit, the steps, held and
  dead symbols, Hunch, the Floor, the meter, Paired, misses) and its rule numbers. delve's first screen today reads
  "Fight:" over its steps (the chassis's word, as it states none) and "Drunk 0, Spend limit 2" on its own line.

**Its style stage and the graphics lane** (T6, G1, G3, G5; the lane already holds `yard/games/<id>/{art,audio,style,skin}/**`
and `art-runs/yard-<id>/**`).

- The art: `yard/games/<id>/art/tables.ts` exporting `art` (`GameArt`, data) or `artTables` (code), the briefs in
  `art/subjects/{cards,relics}.json`, amendments in `art/amendments.json`, and a packet
  `docs/yard/<id>/style/packet-<style>.md` in the one format (a game that draws its places in code leaves out the stage
  line and the closings). Once the manifest names `art.run` and `art.style`, `pnpm art:catalog --game <id>` writes the
  jobs `codex_image.py batch` makes, three at a time, and `pnpm art:plan --game <id>` counts the budget from the
  tables (delve today: 0, its content is the scaffold's). `pnpm game` runs the folder's own tests and types once it
  holds a `vitest.config.ts` or a `tsconfig.json`.
- The audio: `pnpm audio:pick --game <id> --from four-dollars` drafts a cue table for every engine event from the
  first game's library; the game keeps it in `yard/games/<id>/audio/table.ts`; `pnpm audio:report --game <id>` and the
  registered gate `audio.report` (G5, J1) judge it.
- Waits on X5: the client draws Four Dollars alone (`pnpm gfx`, frame facts, the screen checks and `pnpm full` refuse
  another game), its chips, stamps and cues read the classic four, and the wiki is the first game's. Still the first
  game's beside it: `finals.ts`, `cuts.ts` and `hub.py` (matting, drawn scale, the manifest of finished pictures), the
  synth's patches and the CC0 downloader, so a second game's own sounds and beds have no builder yet. `art check`'s
  references for a game are a check file (`tools/art/check/references/<id>.json`) that no theme stage may write
  (wave new's open).
