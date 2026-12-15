# Harness unit IA, builder B (what holds a stage; a playable game stays playable)

Rows LN385 (the checks' side), LN386. Builder A: `yard/notes/harness-IA-a.md` in the `yard-ia-a` worktree.

## Interfaces with builder A (B's answer to A's proposal; A follows this)

### 1. Whether a failing check holds a stage (LN385)

**A, read this first (2026-12-15, after reading origin/yard-ia-a 2a6013e15):** `holdsStageOf(check)` in your run/verdict.ts
reads `holds.stage` alone. Six checks hold only on named fault codes (`holds.only`: jobs.one-head on `jobs.red`,
stop.page on `stop.no-copy`/`stop.copy`, audio.report on `audio.bed-licence`, content.fire-census on
`content.census-crash`, fights.every-fight-ends on `fights.never-ends`/`fights.soft-lock`, screen.recording-replays on
`screen.whole-run`), so the holding is per verdict: in cmd/check.ts write
`holds: Object.fromEntries(verdicts.map((v) => [v.check, holdsStage(registry.checks.get(v.check)!, v)]))` (import
`holdsStage` from checks/registry.ts; a check the registry lacks, such as records.unbuilt, keeps your `true`). Your
fallback for a file with no map (a gate holds) stands.


- `Check` (checks/types.ts) gets one required field, `holds: Holds`:
  ```ts
  export type HoldsFor = "loop" | "fight-ends" | "way-on" | "run-ends" | "screen-loads" | "control" | "secret" | "maker" | "licence" | "pin";
  export type Holds =
    | { readonly stage: true; readonly for: HoldsFor; readonly why: string; readonly only?: readonly string[] }
    | { readonly stage: false; readonly why: string };
  ```
  A holding check names which clause of LN385 it is (`for`), so nothing holds on a looser reason. `only`: the fault
  codes whose failure holds, for a check that reads a holding thing beside others (`stop.page` holds only on a play
  copy that does not serve; `content.fire-census` only on a run that crashed or never ended). The registry
  refuses a check without `holds` (registry test: a check that states no holding fact is refused).
- B exports from `checks/registry.ts`: `holdsStage(check: Check, verdict: Verdict): boolean`, whether this verdict, a
  failure, holds its stage (false for a pass). A's `cmd/check.ts` writes `holds: Record<CheckId, boolean>` into the
  verdict file beside `classes`, one entry a verdict, from `holdsStage(check, v)`.
- The test fixtures that write check files: B took A's versions of `test/toy.ts` (`CheckSpec.holds?: boolean | null`)
  and `test/dryrun/registry.ts` (`ExtraCheck.holds?: boolean`) byte for byte, so the two branches agree on them.

### 2. The play side (LN386)

- As built (changed from the first answer, so A's advance.ts keeps compiling until the checker merges): `latestCopy`
  stays the stops' copies (a stop page reads it). The newest playable copy of every kind is
  `newestPlayable(runDir): Playable | null` (run/play-copy.ts), newest `built` first: a stage end's stop copy
  (`stops/<n>/copy.json`, `made: "stage-end"`), a copy registered from a commit or a tag, a copy kept before a send-back
  (both `runs/<game>/copies/<commit12>.json`, `made: "registered" | "kept"`).
- B owns the whole "Play now" line: `playNowLine(dir: string, repo: string, game: string, now: string): string` from
  run/play-copy.ts (it names the copy, its kind, its commit and how old it is, and says when its build is not on this
  machine). Checker: advance.ts deletes its own `playNowLine`, imports B's and passes `now` (writeStatus has it);
  `test/hz-play-now.test.ts` then imports it from run/play-copy.ts with a `now`.
- `keepPlayable(a: { repo: string; game: string; runDir: string; why: string; now: string }): Promise<{ copy: Playable | null; lines: readonly string[] }>`
  from run/play-copy.ts: the newest copy with no build when one is on this machine; else, when the trunk's head holds a
  client, a copy of it built in a scratch checkout beside the game's lanes (never a lane) and kept; else none, with a
  line. A calls it from cmd/back.ts and where the runner itself steps back over a stage that holds a client, and prints
  `lines`. It can take minutes (an install and a build) when it builds.

## Progress

- (start) Read brief 5.46/5.47, HZ notes, carry.ts, measured.ts, state.ts afterGate/endCarried, verdict.ts,
  registry.ts, types.ts, play-copy.ts, cmd/play.ts, stage.ts copyInLane, advance.ts playNowLine. Interfaces answered.
- (holding fact, commits 2ad01fce4..) Every check states `holds`; the registry refuses one that does not, or that holds
  for a clause LN385 does not name. 64 gates held a stage before; 12 checks hold now, 6 only on named fault codes
  (255 stage-check pairs to 44). New plants: audio.bed-not-cc0, content.census-crash, screen.whole-no-ending.
  `content.map-made` holds nothing: core's map walk joins every stop by construction, and no rules can plant a stranded
  stop, so a holding fact on it could not be shown by a plant. Tests green on the box: ia-holds, registry, audio-check,
  one-head, fight-ends, stop-page, verdict, fire-census, card-words; harness typecheck clean.
- (play side, commits up to the kept copy's scratch fix) `newestPlayable`, `playNowLine`, `keepCopy`, `keepPlayable` in
  run/play-copy.ts; `pnpm yard play --game <id> --register <ref>`; `yard play` serves the newest copy without reading
  the trunk's manifest; the stop page check reads a recorded copy whatever the trunk holds. test/stage/ia-play.test.ts
  5 of 5 on the box. A scratch checkout goes by its folder and `git worktree prune`: the runner's git refuses
  `worktree remove --force`.
- Next: ledger check and suites on the box, merge origin/yard-trunk, `pnpm game --game four-dollars`, the trace gate.

## Rows (proposed to A and the checker)

Bound at the merge as HZ bound its rows (`pnpm yard note --game <any> --bind <row> --held "..."`, once, from the
trunk's yard/). B proposes, A says if it wants LN385 on its own file instead:
- LN385: `default:harness/checks/registry.ts | example:every check states whether its failure holds a stage, read from the registry, and a holding one names the clause of LN385 it falls under (12 of 114 hold); a failure that holds opens fix rounds as before, every other gets one fix round and is carried to the stage that owns it (harness/test/ia-holds.test.ts, harness/test/ia-rounds.test.ts)`
- LN386: `default:harness/run/play-copy.ts | example:a game's newest playable copy (a stop's, one registered from a commit or a tag, one kept before a send-back) is served by pnpm yard play and named first on STATUS.md with which build it is and how old, whatever the trunk holds (harness/test/stage/ia-play.test.ts)`
- LN384: A's.

# Report (builder B)

## What holds a stage now (LN385, the checks' side)

Data shape: one required field a check, `holds: Holds` (checks/types.ts), read from the registry.
`{ stage: true, for: HoldsFor, why, only? } | { stage: false, why }`, where `HoldsFor` names the clause of LN385 the
failure falls under (loop, fight-ends, way-on, run-ends, screen-loads, control, secret, maker, licence, pin) and
`only` names the fault codes that hold, for a check that reads a holding thing beside others. `holdsStage(check,
verdict)` (checks/registry.ts) says whether one verdict, a failure, holds. The registry refuses a check with no
holding fact, one that holds for a clause LN385 does not name, and one that names a clause while holding nothing.

Rule applied: a check holds only when its failure means a person cannot build, start or play the game through, or
must never reach the public repository or a player; unsure means it does not hold. Before this unit every gate held:
64 checks, 255 stage-check pairs. Now 12 checks hold, 6 of them only on named faults: 44 stage-check pairs.

| Stage | Held before (gates) | Hold now | Which hold now |
|---|---|---|---|
| T1 | 1 | 0 | none |
| T2 | 5 | 1 | research.names-searched |
| T6 | 1 | 1 | art.public-paths |
| T4 | 6 | 0 | none |
| T5 | 5 | 1 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock) |
| T7 | 21 | 2 | page.credits-shown; page.every-card-renders |
| T8 | 1 | 1 | stop.page (on stop.no-copy, stop.copy) |
| A1 | 9 | 2 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock); page.every-card-renders |
| A2 | 1 | 0 | none |
| A3 | 10 | 3 | content.fire-census (on content.census-crash); fights.every-fight-ends (on fights.never-ends, fights.soft-lock); page.every-card-renders |
| A4 | 12 | 1 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock) |
| A5 | 2 | 1 | content.fire-census (on content.census-crash) |
| A6 | 3 | 1 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock) |
| A7 | 2 | 1 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock) |
| G1 | 4 | 1 | art.public-paths |
| G2 | 21 | 1 | page.every-card-renders |
| G3 | 5 | 1 | art.public-paths |
| G4 | 25 | 2 | page.credits-shown; page.every-card-renders |
| G5 | 2 | 1 | audio.report (on audio.bed-licence) |
| W1 | 2 | 1 | page.credits-shown |
| J1 | 30 | 5 | audio.report (on audio.bed-licence); jobs.one-head (on jobs.red); page.credits-shown; page.every-card-renders; screen.recording-replays (on screen.whole-run) |
| J2 | 1 | 1 | stop.page (on stop.no-copy, stop.copy) |
| F1 | 40 | 4 | art.public-paths; content.fire-census (on content.census-crash); fights.every-fight-ends (on fights.never-ends, fights.soft-lock); page.every-card-renders |
| F2 | 1 | 0 | none |
| F3 | 5 | 1 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock) |
| F4 | 2 | 2 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock); jobs.one-head (on jobs.red) |
| F5 | 3 | 1 | page.credits-shown |
| F6 | 34 | 7 | fights.every-fight-ends (on fights.never-ends, fights.soft-lock); jobs.one-head (on jobs.red); page.credits-shown; page.every-card-renders; research.entries; research.names; screen.recording-replays (on screen.whole-run) |
| F8 | 1 | 1 | stop.page (on stop.no-copy, stop.copy) |

T3 has no registered check (its gate is a judge).

The whole table, every check:

| Check | Class | Holds a stage | Why |
|---|---|---|---|
| art.built | gate | no | a figure's stance or pose; the game plays |
| art.consistency | gate | no | a matte or a facing; the game plays |
| art.coverage | gate | no | a picture missing or shared; the game plays |
| art.hue-spread | band | no | a measure of colour |
| art.likeness | advisory | no | a list for a reader |
| art.outline | band | no | a measure of outline |
| art.public-paths | gate | holds: secret | a machine path in a public record |
| art.screens | band | no | a measure of composed screens |
| art.vibrancy-and-busyness | band | no | a measure of colour and busyness |
| art.weather | advisory | no | a census |
| audio.beds-under | advisory | no | a list of beds under pages |
| audio.heard | gate | no | a sound not heard; the game plays |
| audio.report | gate | holds: licence (on audio.bed-licence) | a music bed without its licence |
| balance.growth-pays | band | no | a balance measure; tuning takes it |
| balance.hard-beatable | band | no | a balance measure; tuning takes it |
| balance.no-cruise | band | no | a balance measure; tuning takes it |
| balance.pool-seen | band | no | a balance measure; tuning takes it |
| balance.proposal-gate | gate | no | a tuning change's record; tuning takes it |
| balance.taking-everything-loses | band | no | a balance measure; tuning takes it |
| bold.far-stronger | advisory | no | a reading of card strength |
| bold.one-route | band | no | a measure of routes; tuning takes it |
| bold.routes | band | no | a measure of routes; tuning takes it |
| bold.spike-proved | band | no | a measure of power spikes; tuning takes it |
| content.act-seams | gate | no | a scene missing between acts; the run goes on |
| content.board-ways | gate | no | a harder fight not offered; a way on remains |
| content.boss-threatens | band | no | a boss that idles; the fight still ends |
| content.card-words | band | no | card words past the count; they read |
| content.core-share | band | no | a pool's share of its mechanic |
| content.count-twice | band | no | a count said twice; the game plays |
| content.counts-explained | band | no | a count unexplained; the game plays |
| content.dud-census | band | no | a weak card; tuning takes it |
| content.fire-census | gate | holds: run-ends (on content.census-crash) | a run that crashes or never ends |
| content.iterations-carried-census | advisory | no | a census |
| content.map-made | gate | no | the map's shape; core's walk joins every stop |
| content.owner-numbers | gate | no | an owner's number unmarked; the game plays |
| content.player-cause | advisory | no | a census |
| content.players-weigh-an-offer-census | advisory | no | a census |
| content.pool-seen-census | advisory | no | a census |
| content.rare-pity | advisory | no | a census |
| content.route-gain | band | no | a measure of routes; tuning takes it |
| content.summons-census | advisory | no | a census |
| engine.player-text-words | gate | no | workshop words in play text; the game plays |
| engine.promise-examples | gate | no | a promise without its example |
| engine.text-from-data | gate | no | rules text written beside its effect |
| fights.boss-acts | gate | no | a boss that idles; the fight still ends |
| fights.every-fight-ends | gate | holds: fight-ends (on fights.never-ends, fights.soft-lock) | a fight that cannot end |
| fights.first-turn | advisory | no | a census of first turns |
| fights.harder-pays | gate | no | a harder fight's pay; the run goes on |
| fights.safe-wait | band | no | a safe wait; the fight still ends |
| jobs.one-head | gate | holds: loop (on jobs.red) | a loop red at one head of the trunk |
| mechanic.contract | gate | no | the mechanic's shape the measures read |
| mechanic.scales | gate | no | what the measures read of a card |
| mechanic.scales-said | gate | no | what the measures read of a card |
| page.credits-shown | gate | holds: licence | what the game takes, uncredited |
| page.every-card-renders | gate | holds: screen-loads | a page that throws or draws nothing |
| page.look-alike | advisory | no | a list of look-alike cards |
| page.says-true | gate | no | a page's claim against the engine; the game plays |
| parity.screen-list | gate | no | a parity mark |
| players.c0 | advisory | no | a list |
| players.growth-use | advisory | no | a list |
| players.ladder | gate | no | the harness's players, not the game |
| players.pilot | gate | no | the harness's pilot, not the game |
| players.wins-through | gate | no | the measuring player loses; a person may win |
| research.entries | gate | holds: licence | a share-alike entry not settled usable |
| research.entries-list | advisory | no | a list; research.entries holds it at the end |
| research.names | gate | holds: maker | another work's name or title |
| research.names-list | advisory | no | a list; research.names holds it at the end |
| research.names-searched | gate | holds: maker | a name not searched against other works |
| research.tags | gate | no | the research's tags and sources |
| screen.clipping | gate | no | a control cut at an edge; the browser run holds one never reached |
| screen.covered | advisory | no | a list of layers over cards |
| screen.dress | gate | no | a dressed control's meaning; the game plays |
| screen.figure-size | gate | no | figures drawn small; the fight reads |
| screen.first-look | gate | no | a reader's first look |
| screen.glyphs | gate | no | an intent or status drawn as words; the fight reads |
| screen.hand-veiled | gate | no | a layer over the hand; the cards are pressed |
| screen.harder-way | gate | no | the harder way unmarked; the run goes on |
| screen.installed-card-seen | gate | no | a standing card not drawn; the game plays |
| screen.intro-pictured | gate | no | an intro of words; the run starts |
| screen.intro-read | gate | no | a reader's reading of the intro |
| screen.map-shows-ahead | gate | no | a map that hides what is ahead; the run goes on |
| screen.money-always-shown | gate | no | money not drawn; the game plays |
| screen.one-tuning | gate | no | a tuning control shown; the game plays |
| screen.pending-choice | gate | no | a choice's prompt or cause unseen; it is pressed |
| screen.recording-replays | gate | holds: run-ends (on screen.whole-run) | a browser run that cannot reach an ending |
| screen.resize-sweep | gate | no | a layout that jumps on resize |
| screen.scene-shown | gate | no | a scene not drawn; the run goes on |
| screen.staging | advisory | no | a list of staging |
| screen.text-contrast | gate | no | faint words; they read |
| screen.text-size | gate | no | small words; they read |
| screen.tip-every-control | gate | no | a control without its tooltip |
| screen.truth | gate | no | a drawn state against the engine's; the game plays |
| screen.wired | gate | no | an encounter's frames not recorded |
| screen.words-at-rest | advisory | no | a list of words at rest |
| screen.words-at-rest-fight | gate | no | too many words at rest |
| stop.page | gate | holds: screen-loads (on stop.no-copy, stop.copy) | the stop's play copy does not serve |
| story.boss-reason-felt | advisory | no | the story's words and pictures; the game plays |
| story.cast-wants | advisory | no | the story's words and pictures; the game plays |
| story.collectible | advisory | no | the story's words and pictures; the game plays |
| story.dates-agree | gate | no | the story's words and pictures; the game plays |
| story.hook-object | advisory | no | the story's words and pictures; the game plays |
| story.no-text-says-no-effect | gate | no | the story's words and pictures; the game plays |
| story.one-face-one-person | gate | no | the story's words and pictures; the game plays |
| story.optional-step-pays | advisory | no | the story's words and pictures; the game plays |
| story.pieces-read-as-intended | gate | no | the story's words and pictures; the game plays |
| story.refrains | advisory | no | the story's words and pictures; the game plays |
| story.seams | advisory | no | the story's words and pictures; the game plays |
| story.spine-must | gate | no | the story's words and pictures; the game plays |
| story.turn-on-spine | advisory | no | the story's words and pictures; the game plays |
| story.turn-teased | advisory | no | the story's words and pictures; the game plays |
| story.villain-graph | advisory | no | the story's words and pictures; the game plays |
| wiki.pages | gate | no | the wiki, not the game |
| words.cold-read | gate | no | a reader's reading of the words |
| words.cold-read-list | advisory | no | a list for readers |

Set aside:
- `content.map-made` holds nothing. Its stranded-stop fault would be "a board with no way on", but core's map walk
  joins every stop by construction (packages/core/src/run/map.ts `attemptMap`), and no map rules can plant a stranded
  stop, so no plant could show the hold. A board with no way on reaches the census as a run that never ends
  (`content.census-crash`, which holds).
- `screen.clipping`, `screen.pending-choice`, `screen.hand-veiled`, `screen.text-size`, `screen.text-contrast`:
  each fails on a control cut, covered, faint or small, not on one that cannot be reached or read at all. The browser
  run (`screen.recording-replays` on `screen.whole-run`) holds a control a player needs and never reaches, at J1 and
  F6. Before J1 a screen that does not load at all holds by `page.every-card-renders`, the records gate (the client
  does not build) and an unexamined record (A's runner).
- `engine.player-text-words` (workshop words in play text) does not hold: LN385's list of what must never reach a
  player names secrets, machine paths, another maker's work and licences, not workshop words.
- `players.wins-through` does not hold: fewer than five wins in 200 runs by the measuring player is not "a run that
  cannot be won at all".
- No check reads a release pin moved without the owner (`pin`): the release pin is guarded by the runner
  (run/pin.ts), not a check.
- `audio.report` names a bed whose licence is not CC0, or that has no licence page, apart (`audio.bed-licence`, in
  the check's own file): that alone holds. A bed's level or hash, a cue and a patch are carried.

## Plants

- Each holding check still fails its plant, and the planted failure holds: `audio.bed-not-cc0` (new),
  `content.census-crash` (new), `screen.whole-no-ending` (new) in harness/test/ia-holds.test.ts; `jobs.one-head-red`
  and `jobs.one-head-variant-stalls` (one-head.test.ts), the fight that cannot end (fight-ends.test.ts),
  `stop.copy-gone` (stop-page.test.ts). A plant of a holding check on a code it does not hold on fails and is carried
  (`audio.silent-event`, `content.card-never-fired`, `screen.whole-diverged`, `jobs.one-head-unrun` and the rest,
  `stop.wordy-first-screen`, `stop.link-out`). The holding checks with no `only` (art.public-paths,
  page.credits-shown, page.every-card-renders, research.entries, research.names, research.names-searched) hold on any
  failure, and their own tests still fail their plants.
- Three checks that no longer hold, a planted fault reported and holding no stage (ia-holds.test.ts): a screen check
  (`screen.text-size`, plant `screen.text-tiny`), a content band (`content.card-words`, plant
  `content.card-words-long`), a judge-style check (`words.cold-read`, the trusted readers' answers, plant
  `words.cold-read-owner-line`). Carried by the runner (A's run/state.ts): shown on the merged tree.

## A playable game stays playable (LN386)

Data shape (run/play-copy.ts): beside a stop's copy (`stops/<n>/copy.json`, made at a stage's end, as before) a run
keeps `KeptCopy` records, `runs/<game>/copies/<commit12>.json`: `{ game, made: "registered" | "kept", from (the ref
named, or what sent the game back), commit, committed (the commit's date), built, folder, bytes, imports }`, the build
at `<git common dir>/yard/play/<game>/kept-<commit12>/`. `Playable` is either kind; `newestPlayable(runDir)` is the
one built last.

- The newest playable copy is kept until a newer one is made, and `pnpm yard play --game <id>` serves it without reading
  the trunk's manifest, so it serves while a rework has taken the client off the trunk. It says which build and how old
  (`the copy registered from beast-v0.5 (dc11ed96e907), of 2026-12-12, 3 days old`).
- `playNowLine(dir, repo, game, now)` names it first on STATUS.md, with which build, how old, and whether the trunk
  holds a client now; a copy recorded and not on this machine says how to build it again.
- `pnpm yard play --game <id> --register <commit or tag>` builds that commit in a scratch checkout beside the game's
  lanes (`<lanes' folder>/<game>/scratch/play/<commit12>`: never a lane, never the trunk's checkout; sparse as a
  graphics lane, with what its client draws from and imports; installed from its lockfile), runs the commit's own
  `yard play --copy`, keeps the copy as the newest, removes the scratch checkout (its folder, then `git worktree
  prune`: the runner's git refuses `worktree remove --force`) and serves it. Named again, it builds nothing and is the
  newest again.
- `keepPlayable({ repo, game, runDir, why, now })`, which the runner and `yard back` call before a send-back that will
  remove or rebuild the client: the newest copy when one is on this machine; else, when the trunk's head holds a
  client, a copy of it kept (`made: "kept"`); else nothing, and it says the trunk holds no client.
- The stop page check reads a recorded copy whatever the trunk holds (it said "no client yet: the stop plays the text
  game" for a stop whose copy was recorded once the trunk lost its client).

Reproduced first (test/stage/ia-play.test.ts, the first case): a game played on a screen at a tag, whose trunk then
lost its client, with nothing keeping the build, says "Play now: the text game". That is the Beast's case: its v0.5
was never a stop's copy (its slice never ended), so a stop's copy kept by today's code would not have helped; today's
line already names a stop's copy that exists. After: the tag registered, the line names it, `yard play` serves it.

### The Beast's v0.5, as commands (for the commands file)

```bash
# From the trunk's yard/, once yard-ia-b is merged there. Builds the tag beast-v0.5 (dc11ed96e) in a scratch checkout
# beside beast's lanes (its packages installed from its lockfile, a few minutes on a loaded machine), keeps it as beast's
# newest playable copy (runs/beast/copies/dc11ed96e907.json, committed with the run's next record) and serves it: the
# line prints the address and `kill <pid>`.
pnpm yard play --game beast --register beast-v0.5
# From then on, the owner or any session: the newest playable copy (v0.5 until T7's end builds stop 1's copy).
pnpm yard play --game beast
# The hand-built worktree can then go: stop the server the session started from it (by its own pid), then
git worktree remove ../../yard-beast-v05
```

## For the checker (lines in A's files, and merge notes)

1. `cmd/check.ts` (A): write the verdict file's `holds` per verdict with B's `holdsStage(check, verdict)` from
   checks/registry.ts, not A's `holdsStageOf(check)` (run/verdict.ts), which reads `holds.stage` alone and so holds
   the six checks with `holds.only` on every failure (jobs.one-head on a job not run, stop.page on a wordy page,
   audio.report on a missing cue, content.fire-census on a card never fired, fights.every-fight-ends on a missing
   reading, screen.recording-replays on a page out of step). `records.unbuilt` keeps `true`. `holdsStageOf` can go, or
   stay as the fallback for a check the registry no longer has.
2. `cmd/advance.ts` (A): delete its own `playNowLine`; import `playNowLine` from run/play-copy.ts and pass `now`
   (`writeStatus` has it). Its imports of `latestCopy`, `newestCopyStop`, `readCopy`, `hasClient` may then be unused.
   A's dynamic `keepPlayable` lookup can import B's statically.
3. `test/hz-play-now.test.ts`: import `playNowLine` from run/play-copy.ts and pass a `now`; its last two expectations
   become `serves the copy T7's end built at aaaaaaaaaaaa, of 2026-12-14, <n> hours old; ...` (B's
   test/stage/ia-play.test.ts holds the new line).
4. `test/toy.ts` and `test/dryrun/registry.ts`: B's are A's byte for byte (taken from origin/yard-ia-a 6474577c6).
5. `test/verdict.test.ts`: B added `holds` to its check fixture, a line the required field forces.
6. `stop/read.ts` (neither's, optional): the stop page's first screen names a stop's own copy only; with none it could
   name `newestPlayable(dir)` (a copy registered or kept), which `pnpm yard play --game <id>` serves anyway.
7. Rows: bind LN385 and LN386 as in "Rows" above (LN384 is A's).
8. The Beast's commands above go in the commands file.

## What ran (on the box, two workers, one call at a time; nothing but git and an editor on the Mac)

- Typecheck: `pnpm typecheck` 45 projects clean at the merged head (origin/yard-trunk 656a68683 merged).
- `pnpm yard ledger check`: ok (430 rows, 114 checks, 210 plants).
- harness/test: 659 of 666; the 7 reds are research.test.ts, the research tools' Python on the box (no PIL), the base's.
- harness/checks/screen/test 265 of 265; harness/checks/story/test 56 of 56 (1 skipped); tools/play-server 31 of 31;
  harness/test/dryrun 43 of 43; harness/test/lanes-run 66 of 66 once preview.test.ts read the new serve line.
- harness/test/stage: 100 of 102; the two reds are stage.test.ts's bench before the loop ("the machine loaded from
  outside"), red on every run there and the same alone: the bench reads the shared box's load. This unit changes no
  file of run/ but play-copy.ts.
- harness/intake: 141 of 142; the red is stop/test/story.test.ts's composed screens, an art run's pictures (LFS
  pointers on the box), the base's.
- `pnpm game --game four-dollars --workers 2` at 6e8fbb6bd (the merged head): the reds were load timeouts (screen,
  story and art tool tests passed run again alone), the pixel-reading art check tests, intake's story test above, the
  harness tests above (research.test.ts alone when run again), and the fast tests: run again on two workers, 6,514 of
  6,516, the reds packages/lock/test/lock.test.ts ("a folder it cannot write": the box's permissions) and
  packages/sim/test/runlog-read.test.ts (a 60 s test past its time under the shared load), neither a file this unit or
  the trunk's merge into it touched in the harness.
- Not run on the box: a test that reads a picture's pixels (the art checks, the art tool's finals, intake's composed
  screens); this unit changed none of them.
