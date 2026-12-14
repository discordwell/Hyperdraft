# Block world's two lines: the harness's line, and where it meets Codex's

The trunk reader's report for the join of BRIEF 5.41 (row LN306). Written 2026-12-13 on branch `yard-combo`.

- **The harness's line**: `yard-trunk` at `f83252e9d`, 305 commits since the parting.
- **Codex's line**: `hyperdraft-yard-design-64a80661` at `a79c75b48`, 156 commits since the parting (main's own merges among them).
- **The parting**: `1a541e848` (2026-12-12 11:00 CST), the merge base of the two (`git merge-base` prints it).
- **The pool stage's line**: `yard/delve/A3` at `c4d8efaa1`, cut from `f364e58e6`, which is older than the parting.

`git diff --name-only 1a541e848 <line>` gives 443 paths on Codex's line and 2,142 on the trunk. 55 paths are on both.
Scratch records (the lists, the trial's output, the hash probe) are in
`yard-combo-scratch/trunk-reader/`, outside every checkout.

## What is true now, in short

1. **The money is on the trunk's bar and not on Codex's.** Codex's `games/delve/client/bar.tsx` is the parting's, and
   its header says "Gold is left off while the game has nothing to spend it on". The trunk's bar draws gold since G2's
   bar unit (`5192659f8`). `client/test/bar.test.tsx` holds it: "draws the gold the run holds once the trader can take
   it". Codex never touched `bar.tsx`, so the join brings the gold without a conflict.
2. **The map, the pilot and the rules stage are on both lines.** The kickoff says the trunk gave block world these
   since the parting. They predate it: the map is A1's run unit `24341748a`, A1 r2 is `5c04b00bd` and A2 r1, the
   pilot, is `e2544bb87`. Each is an ancestor of `1a541e848` (`git merge-base --is-ancestor`). What the trunk added since the
   parting is G2, the screens on fixtures, and G5, the audio. G2 draws the map better: down from the house, with the
   harder way marked. Codex removed the story's scenes from that map.
3. **Block world is silent on both lines.** G5 built 55 sounds, 49 cues and 6 CC0 beds, and the shell can now play a
   `GameAudio` (harness HV, `cce8a0d78`). But delve's client still gives the first shape:
   `export const audio: AudioTable = { beds: PAGE_BEDS, sound: beatSound }` (`client/index.tsx` line 74).
   `playable()` (`packages/shell/src/game.ts` line 991) reads that shape as no table, so `installAudio` returns null.
   The client also takes neither of HV's other answers to its own asks: `Slice.device`, so the first-time hints come
   back on every new run, and `words.credits`, so the shell draws no credits page.
4. **The trial join stops on 37 paths.** 23 are content conflicts. 13 are modify/delete in the Beast: the trunk deleted
   the pen, and Codex changed it. In `delve/client/intro.ts`, Codex deleted the file and the trunk changed it.
   `git merge-tree` gives the same 37. All four `release.json` in the trial equal Codex's byte for byte, and the trunk
   changed no pin since the parting.
5. **Codex's story removal breaks harness gates that are still ahead for block world.** With the intro, the act seams
   and the row scenes gone, `screen.intro-pictured` fails at G4, J1, F1 and F6, and so does `screen.intro-read`.
   `content.act-seams` (row B5.14-seam-shown) fails at A4, F1 and F6. The rows L109, B5.24-intro-pictured and B5.14
   are `scope: every-game` and `binding: kept` in `harness/ledger/rows.json`. The owner's ask to take the interruptions
   out shows in Codex's commits and in the maintainer's reading in BRIEF 5.41, but no ledger row records it, and no row
   excuses block world.
6. **Saves are kept on the join and broken by A3.** I computed delve's content hash on each tree
   (`trunk-reader/tools/hash.ts`). Codex's `migrateSave` maps `791f722418d71e91` to `5669ff00d7cf546b` and
   `31d4ef022bec6d89` to `25074b7df50055ca`. The joined tree hashes to `5669ff00d7cf546b` and `25074b7df50055ca`, so
   the pair still matches. With A3's pool the hash is `2506a6befbc5ae28` and `9f39559b937eef75`, so a run saved on the
   pinned build (`82c364ec4`, the same delve content as Codex's head) reads as stale once A3 lands.
7. **The Beast is two games.** On the trunk it is the cage: T3 r5 and T4 r2 passed, T5 is at round 7, and T7 waits.
   Codex's line holds v0.5, the pen with the T7 lane's rounds 1 to 7 and 3D staging. Codex added a 37-file
   `games/beast/client/`, and 14 of those files import `mechanics/pen`, which the trunk deleted. The served Beast is the
   pin `d6710594b`, so the shelf keeps v0.5 whatever the join does.

## 1. The harness's changes in those places

### 1a. Block world: game, client, audio, art and tests

The trunk changed `yard/games/delve/` in 50 files since the parting, all of them by two stages: G2 (screens on
fixtures, graphics lane) and G5 (audio). It changed nothing in `content/`, `mechanics/`, `test/` or `bible/`. Tests
are under `games/delve/client/test/` unless the row names another path. The stage's reports are
`yard/runs/delve/results/G2/r1/p0/*.md`, `G2/r1/p1/fixer.md`, `G2/r2/p0/fixer.md` and `G5/r1/p0/solo.md`.

| Change | What it does for a player or a builder | Stage, unit | The check or test that holds it |
|---|---|---|---|
| `983ee6ca2` | The client's contract for every new screen: fixtures, a card's peek, first-time hints, credits, run counts and 21 new frame ids (`client/shape.tsx`) | G2 r1, architect | `tsc` on the client; the frames that `test/facts.test.tsx` names |
| `65f90e7a3` | Keepsakes and a pool piece's opening line on fixtures (`client/fixtures.ts`), so their screens are built before A3 and A4 write them. The engine observes and steps through `gameOf(s)`. | G2 r1, unit-1-fixtures | `test/fixtures.test.tsx` (10), `test/engine.test.tsx` |
| `3d44cf3c6` | The fight: tooltips on the plates (LN158), a refused lay said as a whole sentence (A1-refusal-stop), three first-time hints in the run's first fight, a peek on hand cards, a fight's opening line on its stage, and a foe's hover listing its moves | G2 r1, unit-2-fight | `test/fight.test.tsx`, `test/hints.test.tsx`, `test/rendered.test.tsx` |
| `33d2e1f55` | The pages between fights. The map is drawn down from the house, with Wren's own mark, at 17 words at rest where it had 31. The forge lists every raise and greys the ones the ore cannot pay. The rest is the house's bunk. A keepsake has a Skip. The ending names what took Wren and how deep she got. A won run shows its counts, then the credits. | G2 r1, unit-3-pages | `test/run-page.test.tsx`, `test/map-run.test.tsx`, `test/between.test.tsx` |
| `5192659f8` | **The run bar: gold (the money the owner could not find)**, keepsakes, the keepers' things, the depth (act and row) and a statistics button. Also the statistics drawer, and the peek: a right-click or long press shows a card raised. | G2 r1, unit-4-bar | `test/bar.test.tsx` (9), `test/stats.test.tsx`, `test/peek.test.tsx` |
| `4972d378e` | 97 scripted frames, every screen line with a frame. `truth` gives act, row and counts. The facts state the act seam as a scene. The intro is cut to 9, 9 and 7 words plus the King's line. `parity.ts`. `game.json`: the gameplay lane gives up `client/**`, and the graphics lane gives up `mechanics/course/**` and `mechanics/types.ts`. | G2 r1, unit-5-frames | `test/screens.test.tsx`, `test/facts.test.tsx` (the seam regression), `test/tips.test.tsx`, `test/words.test.tsx`, `test/pages.test.tsx` |
| `0bb423239` | A card's frame drawn in its tier's metal (LN121); six glyphs; the house's picture with a stand-in drawn in code; keepsakes as their own objects; the screens tool composes home and meadow-piece (`art/screens.ts`) | G2 r1, unit-6-look | `test/look.test.tsx` (39) |
| `c651b940b`, `928d03e19`, `2b1c74f8a`, `a5f6a46ac`, `b63498bef` | A peek stays clear of Work and the controls. The trader's removal row is laid out by its count, so a resize does not move it. A forge tile's peek is card-sized. The card drawers wear their metal. Hint frames are saved as drawn. | G2 r1, integrator | `test/peek.test.tsx`; `test/map-run.test.tsx` "lays her removal row in lines set by its count"; `test/facts.test.tsx` |
| `15e061781` | The fixes for the lookers' 31 findings, 24 of them in the client. Among them: the reward draws the gold and the ore a fight gave; the trader's line counts only what the gold reaches; the bench shows Tansy and Keld; a removal is marked; the harder mark stands on one line; the lost ending names the fight; the save keeps how far the scenes were read; a dark foe says its next move; Work is drawn as a voxel block; each act stands on its own place. | G2 r1 p1, fixer | each with a regression test (fixer.md "Fixed"): `map-run`, `run-page`, `facts`, `rendered`, `peek`, `fight`, `fixtures`, `stats`, `look` |
| `c29624987` | The fixes for the lookers' 29 findings. With Names on, no fight page goes blank at 43 window sizes, since a card writes Width and tier as words and is laid out at its widest size. The foes no longer jump at Work. A peek stays clear of the plates. The forge prices a raise in a metal the act can dig. A bought card fades, and a card the gold cannot reach is dimmed. The lost ending names the foe that took Wren (`tookOf`). A rest is drawn as the house. The opening heading ends without a colon. The save keeps the fight's pay. | G2 r2, fixer | 25 new or changed tests, all red without their fixes (fixer.md): `between`, `map-run`, `run-page`, `rendered`, `fight`, `peek`; gate 21 of 21 |
| `8a63b3fb3` | The sound: a cue for each of 49 event kinds (`audio/cues.ts`), 55 synthesized patches (`patches.ts`), 6 CC0 beds pinned by sha256 (`beds.ts`, `build.ts`), credits made from the beds (`credits.ts`), and `client/index.tsx` `audio`. **Not heard**: see point 3 above. | G5 r1, solo | `audio/audio.test.ts` (16); `pnpm audio:report --game delve` PASS; the gate's `audio.report` |
| `yard/runs/delve/**` | The run's records: G2 and G5 results and verdicts, A3's briefs and notes, intake LN294 to LN307 | the harness | (records, not code) |

The harness answered these of block world's asks on the trunk, but the client has not taken the answers yet:

| Ask | Answer on the trunk | Delve's client on the trunk |
|---|---|---|
| G5-shell-plays, G5-shell-audio-shape | `cce8a0d78`: the shell plays a `GameAudio` (`packages/shell/src/audio/`) | still an `AudioTable`, so nothing plays |
| G5-shell-credits | `cce8a0d78`: the shell draws `words.credits` on its credits page and the wiki | gives no `words.credits` |
| G2-device-flags | `dfadb46ca`: `Slice.device`, kept under `yard.<ns>.device` | no `device` in `slice.tsx`, so the hints come back on every new run |
| G2-won-reload | `16bd7029f`: a won run's save is offered on the title | nothing to take (the shell's fix) |

### 1b. The shell, client, core, sim, wiki and harness files that both lines changed

These are the trunk's commits on files that Codex's line also changed (`git log 1a541e848..yard-trunk -- <path>`).
Appendix A lists every trunk commit in the same packages, with the files each shares with Codex.

| File | Trunk commits | What it does for a player or a builder | Unit | Test |
|---|---|---|---|---|
| `packages/shell/src/game.ts` | `cce8a0d78`, `dfadb46ca`, `16bd7029f`, `a34a022bf`, `95176e649` | `GameAudio` and `Credits` on the client; flags kept on a device; a won run's save offered (`Envelope.won`); a status drawn on or off, or as "+4"; `rarityRoom`; `DressItem.tip`; `words.hard` (the Hard line on the new-run page) | harness HV (builders B and C) | `shell/test/audio.test.ts`, `device-flags.test.ts`, `won-reload.test.ts`, `status-shown.test.ts`, `new-run-words.test.ts`, `dress.test.tsx`; `gfx/input/audio.spec.ts` |
| `packages/shell/src/session/session.ts` | `16bd7029f` | a won run's save reopens its ending | HV | `shell/test/won-reload.test.ts` |
| `packages/shell/node/load.ts`, `src/app/Title.tsx` | `cce8a0d78` | `load.ts` loads a third module in the client's graph (the `audio.heard` check's shell part); the title shows CREDITS for a game that has credits | HV | `harness/test/audio-heard.test.ts`, `credits-check.test.ts`; check `page.credits-shown` |
| `packages/wiki/src/site/pages.ts` | `cce8a0d78` | a Credits tile on a game's wiki | HV | `harness/test/credits-check.test.ts` |
| `packages/client/src/encounter/HandCard.tsx` | `c625b268c` | in Her Mark's ten-card hand, a choice's button spans only the visible part of its card | Her Mark's look | none in the commit |
| `packages/core/src/content.ts` | `e21cb2685`, `28ff59c47` (merges `6ed9085f7`, `5facb301e`) | narration told apart from the hero's speech (`narrated`); rule 182's returns grow while no step fills (Her Mark 5) | HV ask G2-narrated-line; Her Mark tuning wave | `core/test/run/narration.test.ts`, `core/test/engine/waves-182.test.ts` |
| `packages/sim/src/policy.ts`, `test/run-policy.test.ts` | `4db9f91c5`, `cd993a0f0` | the expert prices energy, a spend and a heal; it rests on a day off when hurt | Her Mark tuning wave | `sim/test/run-policy.test.ts` |
| `packages/sim/src/task.ts` | `8858810bd`, `d58c3b373`, `99332b64c` | the expert plays a boss's fight by C3; one helper builds the boss search; the checks the owner's play of the Beast asked for | Her Mark tuning wave; harness | `sim/test/boss-lookahead.soak.test.ts`; `harness/test/counts-checks.test.ts`, `safe-wait.test.ts` |
| `harness/checks/page/sweep.tsx` | `9b34c446f` | a control that changes the facts with no claim on its page fails `page.says-true` (A1-says-unclaimed) | HV | `harness/scaffold/client/test/unclaimed.test.tsx`, `harness/test/page-checks.test.ts` |
| `harness/stages/J1.md` | `f24d392eb`, `7e23657ee` | a stage the client follows holds the client and gates on it; a play preview never holds a lane | HV-a | `harness/test/stage/client-follows.test.ts`, `harness/brief/test/stage-texts.test.ts`, `harness/test/lanes-run/preview.test.ts` |
| `.gitignore` | `aea747962`, `91efb19ca` | last-train's and only-skating's pictures tracked in LFS, with their play builds ignored | `yard new` (T0) | `games/last-train/test/pack.test.ts`, `games/only-skating/test/pack.test.ts` |

### 1c. The Beast

Every trunk commit on a Beast path that Codex also changed rebuilds the mechanic as a cage (BRIEF 5.34 and 5.35). The
rows, with tests, are in Appendix B.

- **T3 r4 and r5** (`e4bba0b9d`, `fcaf2c26c`): the cage's synthesis (`docs/yard/beast/mechanic/synthesis.md`).
- **T4** (`e41fc52ed` architect, then units 2, 3, 5, 6, 7, 8 and 10, the integrator, and r2 `edd19527a`): deletes
  `mechanics/pen/*` and its tests, and adds `mechanics/cage/*` with `test/cage.test.ts`, `counts.test.ts`,
  `rules.test.ts` and `cage-check.test.ts`.
- **T6 r3** (`66ac975dc`): adds the style packet's 102 lines (`docs/yard/beast/style/packet-gloss.md`).

## 2. The trial join

I ran it in a sparse scratch worktree, detached at `yard-trunk`, with `GIT_LFS_SKIP_SMUDGE=1`:
`git merge --no-commit --no-ff hyperdraft-yard-design-64a80661`. It exited 1: "Automatic merge failed". The status
was 297 A, 108 M, 23 UU, 13 DU and 1 UD. Then `git merge --abort` and `git worktree remove`: `git worktree list` shows
no trunk-reader tree. `git merge-tree --write-tree --name-only yard-trunk hyperdraft-yard-design-64a80661` lists the
same 37 paths (`diff` printed nothing).

### 2a. Every conflicted path

| Path (hunks) | The trunk did | Codex did | Taking both, as I read it |
|---|---|---|---|
| `.gitignore` (1) | tracked last-train's and only-skating's art folders | ignored block world's review copies (`built-prototypes`, `voxel-style-*`) | keep both blocks |
| `games/delve/client/engine.tsx` (5) | G2: fixtures through `gameOf`; `packed` keeps the fixture and the act seam; `tookOf` records the foe that took Wren | took out the act seam (`seamOf`, `packed`); added `migrateSave` with the two hash pairs | Codex's removal of the seam and its `migrateSave`; the trunk's fixture and `took` |
| `games/delve/client/facts.tsx` (8) | G2's 97 frames (keepsakes, piece, peek, hints, credits, counts), the seam stated as a scene, the intro's frames, `scene:<n>` | took out the intro, the seam, the row scene and the ending's pictures from the frames and `facts.scenes` | the trunk's frames, less every intro, seam, row-scene and ending-picture frame |
| `games/delve/client/intro.ts` (modify/delete) | cut the screens to fit the reward budget | deleted it, with `words.intro` | delete (the owner's ask, through Codex); the intro gates then fail (section 4) |
| `games/delve/client/shape.tsx` (8) | G2's contract: `fixture`, `took`, `fell`, `narrated`, `gained`, the `peek` and `credits` Msgs, `HintId`, `RunCounts`, the new `FRAME` ids | took out `seam`, `scene`, the `scene` Msg, and the `rowScene` and `ending` frames | the trunk's additions, without Codex's removals |
| `games/delve/client/slice.tsx` (5) | peek, hints done, credits, gained and removed in the model; `kept` saves the hints, the scenes read and the fight's pay | took out `scene`, `pictureOf` and the staging rule | the trunk's slice without `scene`; move the hints done to `Slice.device` |
| `games/delve/client/views.tsx` (3) | the header, imports (`forgeMenu`, `HAND_WIDEST`, `pictureOf`), the next fight veiled under the intro | added two sentences to the opening page in the intro's place ("The King sent his miners to tear down your house. Work activates cards from left to right. Put a pick on the last block to mine ore.") | the trunk's page; Codex's opening words read against WORDS.md and the reward budget of 30 words at rest |
| `games/delve/client/test/facts.test.tsx` (2), `map-run.test.tsx` (3), `words.test.tsx` (2) | G2's tests: the frames, the seam's regression, scenes read over a reload, the intro within half the reward budget | tests that the scenes are gone, that a save of the old hash opens (`openEnvelope`, `expectOf`), and the new-run words | keep the trunk's tests that are not about scenes or the intro; keep Codex's save and scene-free tests |
| `packages/wiki/src/site/pages.ts` (1) | a Credits tile on the wiki's front page | plainer tile lines ("Compare cards and upgrades", "Glossary", "Manual") | Codex's lines plus the trunk's tile |
| `docs/yard/beast/mechanic/synthesis.md` (5) | the cage's synthesis (T3 r4 and r5; T4 docs) | T7 r1's LN43 mends to the pen | the trunk's text (the mechanic it builds); Codex's is v0.5's |
| `games/beast/content/{index,relics,statuses}.ts`, `mechanics/dare/index.ts`, `mechanics/types.ts` (1, 1, 2, 6, 5) | rebuilt for the cage (T4 units 2 to 8, r2) | T7 rounds 1 to 7 on the pen: LN43, LN115, Last to Leave's stakes, the Indoor Voice forecast fix (`adb5fb128`), the press choices (`1dc2b7f5e`) | see section 3 |
| `games/beast/mechanics/pen/{cards,index,port,press,tuning,value,words}.ts` (modify/delete) | deleted (T4 architect `e41fc52ed`) | changed by T7 and Codex | see section 3 |
| `games/beast/test/{pen,press,probes-findings,probes-r2,probes-r3,probes-r4}.test.ts` (modify/delete) | deleted with the pen | changed by T7 | see section 3 |
| `games/beast/test/{cards,dare,map,scales,variants,words}.test.ts`, `test/helpers/fake-room.ts` (1, 3, 1, 1, 1, 3, 3) | the cage's tests | the pen's tests after T7 | see section 3 |

### 2b. Joined without a conflict, and possibly wrong

The first rows are the 18 paths changed on both lines that merged cleanly (`trunk-reader/clean-both.txt`). The last
rows are paths changed on one line only that break against the other. I read these; no test was run on a joined tree.

| Path | Why the join may be wrong | What proves it |
|---|---|---|
| `packages/shell/src/game.ts` `openEnvelope` | The trunk's `won` flag sits on the return line, and Codex's migration runs above it. Read together they are right. The migration rewrites `state` and `undo.base`, but not `kept` or `rec`. A run's record replays from its setup and keys, so on new content it could replay differently (a guess). | a joined test: a won save of hash `791f722418d71e91` opens `ok`, with `won` kept |
| `packages/shell/src/session/session.ts` | the trunk reopens a won run, and Codex passes `migrateSave` through `expectOf`; independent lines | `shell/test/won-reload.test.ts` and delve's `map-run.test.tsx` save test, on one tree |
| `games/delve/client/index.tsx` | Merged: no intro, `drawers.stats`, and the old-shape `audio`. Silent (point 3). | `audio.heard` (gates G5 and J1) |
| `games/delve/client/art.tsx` | Codex's `renderer: Theatre` (3D) beside the trunk's 2D poses. The trunk's `SCENE_CAST` stand-ins draw scenes that no longer play. | `test/look.test.tsx`; a browser look at the fight |
| `games/delve/client/test/rendered.test.tsx`, `run-page.test.tsx` | Codex dropped `scene: 0` from `modelOf` and rewrote the intro-key test as "accepts Work immediately"; the trunk's G2 rounds changed the same files | the client suite on the joined tree |
| `games/delve/game.json` | trunk: the lanes; Codex: `cover` and the hook. Independent. | `pnpm yard check` reads the lanes |
| `packages/client/src/encounter/HandCard.tsx` | trunk: the button spans only the card's visible part; Codex: PLAY is keyboard-only and reads "P: PLAY". Both edit the hand's choice buttons. | `pnpm gfx:input` for Her Mark |
| `packages/core/src/content.ts` | trunk: `narrated`; Codex: `hardEffect`, `hardBaseHp` (Mothlight). Types only. | `tsc` |
| `packages/sim/src/{policy,task}.ts`, `test/run-policy.test.ts` | trunk: heal pricing and C3 boss search; Codex: `deckOverrides`, `caseHp(…, difficulty)`. No shared names that I found. | the sim suite |
| `harness/checks/page/sweep.tsx`, `harness/stages/J1.md` | sweep: separate lines. Codex also reworded A2, G4.wire, T5 and J1. The trunk's stage-text tests pin phrases, and J1 keeps "It builds nothing new." | `harness/brief/test/{stage-texts,words-texts,briefs}.test.ts` |
| `packages/shell/node/load.ts`, `src/app/Title.tsx` | Codex: `three` deduped, and `*word*` in a hook drawn as emphasis. Independent of the trunk's audio and credits. | the shell suite |
| `games/beast/content/map.ts`, `docs/yard/beast/style/packet-gloss.md` | a mix of the cage's map (T4 unit-8) and v0.5's | section 3 |
| Trunk-only: `games/delve/client/parity.ts`, `test/between.test.tsx`, `test/tips.test.tsx`, `test/look.test.tsx`, `test/bar.test.tsx`, `test/stats.test.tsx`, `art/screens.ts` | No conflict, but they use what Codex removed: `FRAME.ending` (parity), the seam and row scenes (`between`), `INTRO_TAG` (`tips`), an `intro-1` job (`look`), `scene: 0` in a `Local` (`bar`, `stats`), `.scenes` (`screens.ts`) | `tsc` and the client suite on the joined tree |
| Codex-only: `games/beast/client/**` (37 files) | Added cleanly, but 14 of them import `mechanics/pen`, which the trunk deleted. Beast's `game.json` names the client. | `tsc -p games/beast/client` |
| `yard/pnpm-lock.yaml` | Only Codex changed it (adds `three` 0.180.0 and `@types/three` to client and shell). It joins cleanly, but `yard-combo`'s installed `node_modules` are the trunk's and lack `three`. | `pnpm install --frozen-lockfile` in `yard-combo/yard` before any test |
| Registries | Nothing lists the games by hand. `build-yard.sh` builds only the games that have a `release.json`, so last-train and only-skating, which have none, stay off the shelf. `shell/test/no-game.test.ts` reads every `game.json`, Mothlight's among them, and Codex's `shell/src/cinema/*` names no game. | `shell/test/no-game.test.ts` |

### 2c. The release pins in the trial

Codex's line has four pins: `beast` (`d6710594b`), `delve` (`82c364ec4`), `four-dollars` (`6add46fc4`) and
`mothlight` (`fca9d3868`). In the trial each equalled Codex's byte for byte (`cmp`). The trunk changed no
`release.json` since the parting, and it has only `four-dollars`'s.

## 3. The Beast in the join (a decision for the joiner)

- **Trunk**: the cage. T3 r5 and T4 r2 passed, T5 is ready at round 7, and T7 is pending
  (`yard/runs/beast/STATUS.md`). It has no client.
- **Codex**: v0.5, the pen. It has the T7 lane's rounds 1 to 7 (in Codex's line as `adb5fb128`, "Integrate Beast T7"),
  a 37-file client, 3D cast and staging, a cover and a new hook. Its pin is `d6710594b`. The tag `beast-v0.5`
  (`dc11ed96e`) is not in Codex's line. The two meet at `493b7051d`, and the tag's one commit past that point holds
  r8's records and screen pictures, with no code under `yard/games/beast` (`git diff --stat 493b7051d dc11ed96e --
  yard/games/beast` prints nothing).
- **The owner said** (5.34, 5.35): keep v0.5, and go back to research and the mechanic. The story and style stand, the
  boxes stay, and the pictures go fully 3D, made by Astra.

A join that builds keeps the trunk's cage under `mechanics/` and `test/`. Codex's 3D cast and skin
(`client/skin/*`, the 3D parts of `packages/shell/src/cinema/`) are what T7 of the cage starts from. The v0.5 client
cannot stay where it is without the pen. The pin keeps the live Beast on v0.5 whatever the join holds.

## 4. Where block world's join must change the harness, not only the game

| What | Why | Where |
|---|---|---|
| The intro, act-seam and scene rows for block world | Codex removed all three at the owner's ask. Each row is a gate on a stage still ahead: `screen.intro-pictured` at T7, G4, J1, F1 and F6; `screen.intro-read` at G4, J1, F1 and F6; `content.act-seams` at T5, A4, F1 and F6; `screen.scene-shown` at T7, G2, G4, J1, F1 and F6. | `harness/ledger/rows.json` (L109, B5.24-intro-pictured, B5.14-scene-shown, B5.14-seam-shown); a row for the owner's ask, which BRIEF 5.41 reads but no row holds |
| Block world heard | The client gives the first shape of the table | `games/delve/client/index.tsx`: a `GameAudio` from `audio/cues.ts` (`soundOf`, `beatSound`, `bedFor`) and the built beds |
| Credits and device flags | HV answered both asks; the client took neither | `client/index.tsx` `words.credits` from `audio/credits.ts`; `client/slice.tsx` `device` for `hintsDone` |
| Saves across A3 | `migrateSave` knows only two hash pairs, and A3 changes both | `client/engine.tsx` `migrateSave`, once A3's pool is in |

## 5. The pool stage's line (`yard/delve/A3`)

A3 is cut from `f364e58e6`, before the parting and before G2. `git diff --name-only yard-trunk...yard/delve/A3` lists
123 paths. 14 of them are also changed on Codex's line:

| File | A3 did | Codex did |
|---|---|---|
| `games/delve/content/index.ts` | real keepsakes (`content/keepsakes/`), no hand or play cap, a fence of 3 cards and 2 keepsakes, rare pity, offers a tier up in Acts 2 and 3, a harder fight's keepsake, `drawPerFound` | `people: {}`, dropping `told.ts`'s `PEOPLE` |
| `games/delve/content/map.ts` | the bench is Cairn, Wall and Lampstone (Hone becomes a reward's) | took out `SCENES` and `scenes` |
| `games/delve/content/words.ts` | `relic: "keepsake"`, beside `opening` | `opening: "Choose a starting card"`; took out `storyStarts` |
| `games/delve/mechanics/noise/index.ts`, `test/noise.test.ts` | noise rewritten (283 lines): arrivals, rings, `workNoise`, `towardNext` | `oneOf` without "one of the King's Folk"; the King's Folk become the King's Miners |
| `games/delve/test/{map,pack}.test.ts` | the pool's tests | the miners' names, no scenes |
| `games/delve/client/{facts,index,shape}.tsx`, `test/{facts,map-run,rendered,words}.test.tsx` | the pool's cards said and drawn (`client/ops/*`, the starter's tiers kept) | the story's removal (section 2a) |

`git merge-tree` of A3 with each line:

- with Codex's line: conflicts in `client/facts.tsx`, `client/index.tsx`, `client/test/words.test.tsx` and
  `content/words.ts`;
- with the trunk: conflicts in `client/facts.tsx`, `client/index.tsx`, `client/table.tsx`, `client/test/facts.test.tsx`,
  `client/test/fight.test.tsx` and `client/test/map-run.test.tsx`.

A3 still holds `client/**` while G2's `game.json` gives the client to graphics. A3's keepsakes replace G2's keepsakes
fixture. A3's pool moves the content hash to `2506a6befbc5ae28`.

**So the stage can take the join**: Codex's edits to `content/`, `mechanics/` and `test/` merge with A3's cleanly,
except `content/words.ts`, where Codex's `opening` and A3's `relic` are neighbouring lines. Take those files as Codex has
them and change nothing else there, so A3's own work stays the only change. In the client, `facts.tsx` and `index.tsx`
conflict with both lines. Resolve section 2a's union in one join commit, so that A3's integrator meets those two files
once, against the joined result. A3 then owes the joined trunk at most the union of its two lists: 7 client files and
`content/words.ts`.

## 6. Risks

- The 3D stage (`renderer: Theatre`) has not been played with the trunk's bar, peek, hints and G2's layout. Codex's
  `makeStage` reports a `StageProbe`, so the screen checks can read it; whether the trunk's last-blow hold
  (`stage/timeline.ts`, `e0a898fec`, `f8b411d33`) holds there is unread. To be played in a browser.
- Codex's opening words ("Work activates cards from left to right…"), its keywords and its hook were never read by
  `docs/yard/harness/WORDS.md` or the trunk's words checks. The opening page's budget is 30 words at rest. A guess:
  `screen.words-at-rest` may fail on `opening`.
- Codex reworded stage texts that the trunk's brief tests pin (`A2.md`, `G4.wire.md`, `T5.md`, `J1.md`). This is
  unread against `stage-texts.test.ts` and `words-texts.test.ts`.
- `migrateSave` hard-codes two hash pairs. It holds on the join (probe: `5669ff00d7cf546b`) and fails once A3 lands, or
  once any later content change does.

## Appendix A. Trunk commits in the packages Codex also changed

`yard/packages/{shell,client,core,sim,wiki,protocol}`, `yard/tools/play-server`, `harness/stages/J1.md`,
`harness/checks/page/sweep.tsx`; merges left out. "Both" names the files the commit shares with Codex's line. Made by
`yard-combo-scratch/trunk-reader/tools/rows-both.sh <repo> both-files.txt <those paths>`.

| Commit | What it does (its subject) | Both | Tests and checks in the commit |
|---|---|---|---|
| `ab6809933` | fix(yard sim): a rollout's fight that cannot end is cut at 100 turns, not at 20,000 actions | - | packages/sim/test/rollout-fight-turns.test.ts |
| `e01e119c3` | test(yard sim): rewrap the drinking test's comment | - | packages/sim/test/fight-log-runs.soak.test.ts |
| `97aed8d62` | test(yard sim): the fight log's drinking test has two minutes for its two runs | - | packages/sim/test/fight-log-runs.soak.test.ts |
| `874b95172` | fix(yard sim): C3 stops a candidate plan where a rollout sample cannot make its play | - | packages/sim/test/boss-lookahead.soak.test.ts, packages/sim/test/fixtures/hale-confirm-2001088-t5.json |
| `5e0f1d2dc` | trace(yard sim): the trace re-recorded on the expert's boss search, rule 182's first return and the words (101 items, 1,451.6 s on two workers at load 15 to 23) | - | packages/sim/test/trace/digest.txt |
| `88619148d` | fix(yard client): the stage's look draws nothing once torn down | - | none in the commit |
| `d58c3b373` | refactor(yard sim): one helper builds the boss search around T2, watched or not | packages/sim/src/task.ts | none in the commit |
| `18ff7d89f` | trace(yard sim): the text digest's sample re-recorded (the defeat triggers' words; the play the same) | - | packages/sim/test/text/digest.txt |
| `f2127ca13` | test(yard sim): the expert's label names its boss search | - | packages/sim/test/game-arg.test.ts |
| `f5d284473` | test(yard sim): the skill table's expert plays a boss's fight by C3 | - | packages/sim/test/skills.test.ts |
| `f55f9be74` | fix(yard client): the optional step's FIRST toggle is ringed while the staged spend holds a symbol it takes | - | packages/client/test/shared/optional-first-wanted.test.ts |
| `8858810bd` | feat(yard sim): the expert plays a boss's fight by C3, the one-turn leaf's blind turn seen | packages/sim/src/task.ts | packages/sim/test/boss-lookahead.soak.test.ts, packages/sim/test/fixtures/hale-confirm-2000367.json, packages/sim/test/fixtures/hale-confirm-2000409.json |
| `8df756c96` | test(yard sim): the fight log's drinking reads two runs, inside its minute again | - | packages/sim/test/fight-log-runs.soak.test.ts |
| `c625b268c` | fix(yard client): a hand choice's button spans only the part of the card the next card leaves showing | packages/client/src/encounter/HandCard.tsx | none in the commit |
| `31328e954` | fix(yard client): the run's account finds every day's picture; the LOG keeps no empty line | - | packages/client/test/run/over-tiles.test.ts |
| `e46b32e85` | fix(yard case): a closing spend says what the open optional step would have taken | - | packages/protocol/test/tier2-pilot-1.test.ts |
| `cd269f272` | fix(yard noir): a trigger that watches for a defeat says a flee counts | - | packages/content-noir/test/cards-bruiser-grifter.test.ts, packages/content-noir/test/relics-a.test.ts, packages/content-noir/test/verify-4a/rares.test.ts, packages/content-noir/test/verify-4a/relics.test.ts |
| `28dc6eecf` | fix(yard core): rule 182's first return grows when no step has filled since the wave first came | - | packages/content-noir/test/verify/waves.test.ts, packages/core/test/engine/waves-182.test.ts |
| `01dad1f2f` | test(yard sim): the player's Bleeding priced by what it will still take, held by a leaf test | - | packages/sim/test/leaf.test.ts |
| `711b3b26b` | fix(yard shell gfx): words kept unseen are no words cut at a box's side; the walker's cut reading held by a spec | - | packages/shell/gfx/input/cut-labels.spec.ts |
| `71a0a705a` | fix(yard shell): a drawer scrolls under its title and says so while more is below | - | none in the commit |
| `726b9ec18` | fix(yard text): a hit said once is a word a game states (Words.hitOnce), and T6's text fits its page | - | packages/protocol/test/chassis-lines.test.ts |
| `233c76e6d` | fix(yard core): the map's stops and a fight's pay say the game's money and relic words (ask T4-money-words) | - | packages/core/test/run/map-money-words.test.ts |
| `1ce2555e2` | fix(yard core): a lost fight's module state reaches the run (ask T7-lost-cells) | - | packages/core/test/run/lost-close.test.ts |
| `7eda67ab7` | fix(yard harness): safe-wait reads the middle fight, and a plain game's waiter holds back its blows | - | harness/checks/fights/safe-wait.check.ts |
| `e21cb2685` | feat(yard core): narration told apart from the hero's speech (asks G2-narrated-line, G2-scene-narrated) | packages/core/src/content.ts | packages/core/test/run/narration.test.ts |
| `6643029c5` | feat(yard shell): a tooltip keeps clear of the parts a game names (ask T7-tip-clear) | - | packages/shell/test/tip-clear.test.ts |
| `985ce2ebc` | fix(yard harness): a card an owner's kept row holds as built is read apart by the bold checks (ask A3-kept-verdict) | - | harness/checks/bold/far-stronger.check.ts, harness/checks/bold/spike-proved.check.ts, harness/test/bold-far-stronger.test.ts |
| `169ff63f9` | fix(yard shell gfx): the facts walker reads a label's and a card name's words past both sides of their box (ask T7-narrow-fit) | - | none in the commit |
| `740dc78a3` | feat(yard harness): a soft lock is found before a person meets it (LN154; ask T7-abandoned-run) | - | harness/checks/fights/every-fight-ends.check.ts, harness/test/fight-ends.test.ts, packages/sim/test/soft-lock.test.ts |
| `f8b411d33` | fix(yard shell): the last blow's hold gives way to a felled figure's going, which is that beat (ask T7-last-blow-hold, after T7-fall-cut) | - | packages/shell/test/stage/fall-cut.test.ts |
| `e0a898fec` | fix(yard shell): a fight's last blow is held a beat before the page turns, at every motion level (ask T7-last-blow-hold) | - | packages/shell/test/stage/timeline.test.ts |
| `dfadb46ca` | feat(yard shell): a game keeps flags on a device across runs (ask G2-device-flags) | packages/shell/src/game.ts | packages/shell/test/device-flags.test.ts |
| `16bd7029f` | fix(yard shell): a won run's save is offered on the title, and CONTINUE opens its ending (ask G2-won-reload) | packages/shell/src/game.ts, packages/shell/src/session/session.ts | packages/shell/test/won-reload.test.ts |
| `a34a022bf` | fix(yard text, shell): a status's count as the game says it: a state on or off by its name, a hit's bonus by what it adds (asks T5-status-count, T7-shaken-count) | packages/shell/src/game.ts | packages/protocol/test/chassis-lines.test.ts, packages/shell/test/status-shown.test.ts |
| `9b34c446f` | fix(yard page checks): a control whose action changes what the facts give, with no claim on its page, fails page.says-true (ask A1-says-unclaimed) | harness/checks/page/sweep.tsx | harness/checks/page/says-true.check.ts, harness/scaffold/client/test/unclaimed.test.tsx, harness/test/page-checks.test.ts |
| `844706bb2` | fix(yard screen checks): a map stop's pay counts what its modules pay (ask A1-map-module-pay) | - | harness/checks/screen/harder-way.check.ts, harness/checks/screen/test/harder-way-own-pay.test.ts |
| `b9bf1817b` | fix(yard text): the narration and the text game in a game's own words: a relic, what a thing loses, a hit said once, the close's speaker, an unknown stop, the days ahead and a harder lead | - | packages/protocol/test/chassis-lines.test.ts |
| `07184886a` | fix(yard harness): stand-ins read where a step leaves the fight; the first-time player joins the reading of counts | - | harness/checks/content/count-twice.check.ts, harness/test/counts-checks.test.ts |
| `95176e649` | fix(yard shell): dress tooltips, the game's Hard line, the page inert under a drawer, focus given back quietly, the map's key and plot, a title's room and alignment, a keyword's number, captions and the tips parser | packages/shell/src/game.ts | harness/checks/screen/dress.check.ts, harness/scaffold/client/test/tips.test.tsx, packages/shell/test/dress.test.tsx, packages/shell/test/inert.test.ts |
| `99332b64c` | feat(yard harness): the checks the owner's play of the third game asked for | packages/sim/src/task.ts | harness/checks/content/core-share.check.ts, harness/checks/content/count-twice.check.ts, harness/checks/content/counts-explained.check.ts, harness/checks/fights/safe-wait.check.ts |
| `cce8a0d78` | feat(yard shell): the shell plays a game's sound and draws its credits, on its page and its wiki (asks G5-shell-plays, G5-shell-audio-shape, G5-shell-credits; rows LN202, B5.26-licence) | packages/shell/node/load.ts, packages/shell/src/app/Title.tsx, packages/shell/src/game.ts, packages/wiki/src/site/pages.ts | harness/checks/audio/beds-under.check.ts, harness/checks/audio/heard.check.ts, harness/checks/page/credits-shown.check.ts, harness/test/audio-heard.test.ts |
| `f24d392eb` | feat(yard harness): a stage the game's client follows holds the client and gates on it (ask A1-client-follows) | harness/stages/J1.md | harness/brief/test/briefs.test.ts, harness/test/stage/client-follows.test.ts |
| `7e23657ee` | fix(yard harness): a play preview never holds a lane | harness/stages/J1.md | harness/brief/test/stage-texts.test.ts, harness/test/dryrun/stop-play.test.ts, harness/test/lanes-run/preview.test.ts |
| `8a63b3fb3` | checkpoint(delve G5): G5 r1 | games/delve/client/index.tsx | games/delve/audio/audio.test.ts |
| `1de3d3e6e` | fix(yard shell): the card fit measures each picture step with the gap it is drawn with | - | packages/shell/test/card-fit.test.ts |
| `30128ffa2` | perf(yard core): a hook returns at once when no relic, Habit or enemy in play listens on it | - | none in the commit |
| `616f6e016` | perf(yard): every static lookup answered at once when nothing held has that kind; a card face's worth kept once read | - | none in the commit |
| `261d8d536` | test(yard wiki): the Chorister's swapped Hymnal says 11 (Act 3's hits a quarter more, 26053ac6d) | - | packages/wiki/test/behaviour.test.ts |
| `f561b02c3` | trace(her mark 5, the whole run): the trace re-recorded on the final game and player (101 items, 969 s on two workers at load 30 to 78); the text digest's sample | - | packages/sim/test/text/digest.txt, packages/sim/test/trace/digest.txt |
| `2da8fb656` | perf(yard): wild symbols answered at once when nothing held can make one wild; a scry answer reads the unseen pile's average once | - | none in the commit |
| `f3093ab11` | perf(yard sim): the trace gate's bench plays the build of its expert run in that run's job, not the run again | - | packages/sim/test/trace.soak.test.ts |
| `4db9f91c5` | fix(yard sim): the expert prices an energy, a spend and a heal; a relic that sets the heal after a case is read against the heal it replaces | packages/sim/src/policy.ts, packages/sim/test/run-policy.test.ts | packages/sim/test/run-policy.test.ts |
| `482848c13` | perf(yard core): a hook passes over another hook's triggers before building their sources; the spend payload read by a pattern; the consequence leads read once a content | - | none in the commit |
| `5ba87c0f9` | client(her mark 5): the receipt names the exhibit a fight gave, by its name, its meaning a tooltip | - | packages/client/test/run/receipt-exhibit.test.ts |
| `02a86607a` | trace(her mark 5, act 3): the trace re-recorded on the Act 3 step's game and player (101 items in 665 s on two workers, was 1,467); the text digest's sample; rule 182's bound read on the Mirrors, the house now bleeds out a deck that only fights | - | packages/core/test/engine/waves-182.test.ts, packages/sim/test/text/digest.txt, packages/sim/test/trace/digest.txt |
| `fb2a7ee30` | notes(her mark 5, act 3): the confirm read, the house in every form, content.boss-threatens on the house; the changes table's Act 3 rows; the behaviour digest's sampled decisions 9 to 11 | - | packages/sim/test/behaviour-digest.test.ts |
| `f08bf2990` | fix(yard sim): the player's Bleeding priced by what it will still take | - | packages/sim/test/opens-the-beat.soak.test.ts |
| `28ff59c47` | tune(her mark 5, act 3): the expert opens the beat it can win; rule 182's returns grow while no step fills | packages/core/src/content.ts | packages/content-noir/test/verify/tuning.test.ts, packages/core/test/engine/waves-182.test.ts, packages/sim/test/opens-the-beat.soak.test.ts, packages/wiki/test/cases.test.ts |
| `432a3185b` | tune(her mark 5, act 2): Down Number Nine's first wave one Deep Shift and the Miner, two more last | - | packages/content-noir/test/acts-2-3.test.ts, packages/content-noir/test/lints.test.ts, packages/sim/test/text/digest.txt, packages/sim/test/trace/digest.txt |
| `cd993a0f0` | fix(yard sim): the expert rests on a day off when hurt (Her Mark 5's read) | packages/sim/test/run-policy.test.ts | packages/sim/test/run-policy.test.ts, packages/sim/test/text/digest.txt, packages/sim/test/trace/digest.txt |

## Appendix B. Trunk commits on the Beast and .gitignore paths Codex also changed

Made by `trunk-reader/tools/rows.sh` over the shared paths. "Files" lists the shared files the commit changed.

| Commit | What it does (its subject) | Files | Tests and checks in the commit |
|---|---|---|---|
| `91efb19ca` | yard(only-skating): start the game (T0, yard new) | .gitignore | games/only-skating/test/pack.test.ts |
| `edd19527a` | checkpoint(beast T4): T4 r2 | docs/yard/beast/mechanic/synthesis.md, games/beast/mechanics/dare/index.ts, games/beast/mechanics/types.ts, games/beast/test/dare.test.ts, games/beast/test/words.test.ts | games/beast/test/cage.test.ts, games/beast/test/counts.test.ts, games/beast/test/dare.test.ts, games/beast/test/forks.test.ts, games/beast/test/game.test.ts |
| `6e996a13d` | checkpoint(beast T4): integrator docs | docs/yard/beast/mechanic/synthesis.md | none in the commit |
| `e7e0cb807` | checkpoint(beast T4): integrator join | games/beast/mechanics/types.ts, games/beast/test/scales.test.ts, games/beast/test/words.test.ts | games/beast/test/game.soak.test.ts, games/beast/test/game.test.ts, games/beast/test/scales.test.ts, games/beast/test/words.test.ts |
| `72f7a5c45` | checkpoint(beast T4): unit-10-docs | docs/yard/beast/mechanic/synthesis.md | none in the commit |
| `62b0183ef` | checkpoint(beast T4): unit-7-pack | games/beast/content/index.ts, games/beast/content/relics.ts, games/beast/content/statuses.ts, games/beast/test/variants.test.ts | games/beast/test/game.soak.test.ts, games/beast/test/game.test.ts, games/beast/test/pack.test.ts, games/beast/test/pair.test.ts, games/beast/test/plan.test.ts |
| `0c712c4b6` | checkpoint(beast T4): unit-8-map | games/beast/content/map.ts, games/beast/test/map.test.ts | games/beast/test/map.test.ts |
| `ca211da82` | checkpoint(beast T4): unit-6-dare | games/beast/mechanics/dare/index.ts, games/beast/test/dare.test.ts | games/beast/test/dare.test.ts, games/beast/test/helpers/dare-fixture.ts |
| `df795a15d` | checkpoint(beast T4): unit-3-cage | games/beast/test/cards.test.ts | games/beast/test/cage-check.test.ts, games/beast/test/cage.test.ts, games/beast/test/cards.test.ts, games/beast/test/helpers/cage-fixture.ts |
| `c6b21e739` | checkpoint(beast T4): unit-5-words | games/beast/test/scales.test.ts, games/beast/test/words.test.ts | games/beast/test/scales.test.ts, games/beast/test/words.test.ts |
| `7d904990e` | checkpoint(beast T4): unit-2-rules | games/beast/test/helpers/fake-room.ts | games/beast/test/helpers/fake-room.ts, games/beast/test/rules.test.ts |
| `e41fc52ed` | checkpoint(beast T4): architect | games/beast/mechanics/pen/cards.ts, games/beast/mechanics/pen/index.ts, games/beast/mechanics/pen/port.ts, games/beast/mechanics/pen/press.ts, games/beast/mechanics/pen/tuning.ts, games/beast/mechanics/pen/value.ts (+8) | games/beast/test/hand.test.ts, games/beast/test/helpers/pen-fixture.ts, games/beast/test/pen-check.test.ts, games/beast/test/pen.test.ts, games/beast/test/press.test.ts |
| `fcaf2c26c` | checkpoint(beast T3): T3 r5 | docs/yard/beast/mechanic/synthesis.md | none in the commit |
| `aea747962` | yard(last-train): start the game (T0, yard new) | .gitignore | games/last-train/test/pack.test.ts |
| `e4bba0b9d` | checkpoint(beast T3): T3 r4 | docs/yard/beast/mechanic/synthesis.md | none in the commit |
| `66ac975dc` | checkpoint(beast T6): T6 r3 | docs/yard/beast/style/packet-gloss.md | none in the commit |

## How to run this again

- The shared paths: `comm -12 <(git diff --name-only 1a541e848 hyperdraft-yard-design-64a80661 | sort) <(git diff --name-only 1a541e848 yard-trunk | sort)`.
- The conflicts, with no worktree: `git merge-tree --write-tree --name-only --no-messages yard-trunk hyperdraft-yard-design-64a80661`, and the same with `yard/delve/A3` against each line.
- The content hash of a tree laid out as `<root>/yard/...`: `node yard-combo-scratch/trunk-reader/tools/hash.ts <root>` (it needs `<root>/yard/node_modules/@yard/{core,lint,mechanics,protocol}` linked to the packages).
