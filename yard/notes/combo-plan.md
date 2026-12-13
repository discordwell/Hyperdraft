# Block world's two lines joined: the plan (2026-12-13)

The decision for BRIEF 5.41, row LN306: one game from Codex's line (`hyperdraft-yard-design-64a80661` at `a79c75b48`)
and the harness's line (`yard-trunk`, cut as `yard-combo`), parted at `1a541e848`. The readings are
`yard/notes/combo-codex.md` and `yard/notes/combo-trunk.md`. This page says what the joined tree keeps at every
collision and at every place one line took out what the other uses, then the order of work for the one who merges.

How each choice was made:

- A change the owner asked Codex for stands: 3D staging, the story's interruptions out, saved runs kept, deliberate
  drops, the simpler front door and wikis, the release pins. Where it took out something he did not ask to lose, the
  joined game has both.
- A harness fix or feature that a check or a test holds stands, drawn inside Codex's staging where both touch one page.
- Where both lines made the same thing two ways, the player decides. Where only the owner can tell, Codex's version is
  kept (his later word) and the item is listed in section 4.

## 1. What was measured for this plan

Each line names the command and what it printed. The scratch tools are in `yard-combo-scratch/decider/`.

- **The trial join.** `git merge-tree --write-tree --no-messages yard-combo hyperdraft-yard-design-64a80661` gives tree
  `842f1b70…` and stops on the same 37 paths both readers list. `git diff --name-status yard-combo <tree>` gives 441
  paths.
- **Codex's drafting rule does not reach Her Mark, block world or the Beast.** `usesDeckEngine` (`sim/src/deck-policy.ts`)
  needs `spendLimit === 0`:
  - Her Mark's economy has `spendLimit: 2` (`content-noir/src/economy.ts:55`).
  - Block world and the Beast have 0, but no card of theirs scales by plays, energy or exhausts. I copied the function
    into `decider/tools/deck-engine.ts` and ran it on the trunk's packs: it printed `delve spendLimit 0 scalers []` and
    `beast spendLimit 0 scalers []`.
  - `hardEffect` and `hardBaseHp` are set only in Mothlight's content. With neither field, `actionDef` and
    `effectiveCase` return what they returned before (read in `git diff 1a541e848 <codex> -- yard/packages/core/src`).
  - Codex changed no file under `packages/content-noir`, `packages/protocol` or `games/four-dollars` except that game's
    `cover.webp`, `game.json` hook and `release.json` (`git diff --stat`).
- **The pin format.** The trunk's own Her Mark pin is already `{commit, art, note}`. `harness/run/pin.ts` reads
  `{commit, yes, moved}`. That mismatch was there before the join; the join neither causes nor fixes it.
- **The Beast's 3D files.** On Codex's line, `client/skin/{cast,world,theatre}` import only `three` and the shell's
  `cinema/` (`git show`), so they are free of the pen. 14 other client files import `mechanics/pen`, `cover.tsx` among
  them.
- **The Beast's art.** Every picture under `art-runs/yard-beast` that the trial changes or adds was changed on Codex's
  side only (`git rev-list --count` per file: trunk 0, Codex 1 to 4). These are the pictures of the T7 lane, on the pen.
- **The intro, seam and scene checks.** `screen.intro-read`, `screen.intro-pictured` and `content.act-seams` fail a game
  with no intro and no seam scene. `screen.scene-shown` passes a page that plays no scene. The ledger has no field
  that excuses one game from an every-game row (`harness/ledger/schema.ts`).
- **Codex's opening words** are written straight into `client/views.tsx` as JSX. They are not in `words` or in a frame,
  so the page sweep and the words checks do not see them.
- **yard-moth-pool.** It has 21 commits on `b7823f0ca`. Against `yard-combo` it conflicts in `.gitignore`,
  `shell/src/ui/card/Card.tsx` and the Beast. Its Card.tsx change is the trunk's `1de3d3e6e` written a second time:
  the same `windowGap` measured at each step. Its own check says "a pass after my mends, with three things still not
  right", and that Mothlight's Hard moved from 53% to 41.5% for the strongest player.

## 2. What the joined game keeps

Each row: where it is, what the join keeps, why, and what it costs.

### Block world (`yard/games/delve`)

| Where | Keep | Why | Cost |
|---|---|---|---|
| `client/bar.tsx` and the run bar | The trunk's G2 bar, with gold on every run page. It merges with no conflict. | The owner could not see his money (LN294), and `test/bar.test.tsx` holds the bar. | A new test is needed (order step 5a): one that fails if any run page draws no gold. Today's test reads the bar alone. |
| `client/intro.ts` (modify/delete) | Deleted, with `words.intro` and every intro frame. | The owner asked, through Codex, to take the story's interruptions out. | The intro gates fail for block world at G4, J1, F1 and F6 until the harness learns the owner's row (see "The story checks" below). G2's 9-9-7 cut is lost. |
| `client/engine.tsx` (5 hunks) | Codex's removal of the seam (`seamOf`, the seam in `packed`) and its `migrateSave`, plus the trunk's fixtures through `gameOf(s)` and `took`/`fellIn`. | Saved runs kept is the owner's ask. Fixtures and the lost-run ending are G2's, and its tests hold them. | None beyond the hunks. |
| `client/facts.tsx` (8 hunks) | The trunk's 97 frames, minus every intro, seam, row-scene and ending-picture frame and the `scene:<n>` tags. One frame is added for Codex's opening lines on `page:opening`. | G2's frames are what the screen checks read. A line no frame holds is unchecked. | One new frame. `test/facts.test.tsx` loses the seam regression. |
| `client/shape.tsx` (8 hunks) | The trunk's contract (`fixture`, `took`, `fell`, `narrated`, `gained`, the `peek` and `credits` messages, `HintId`, `RunCounts`, the new `FRAME` ids) without `seam`, `scene`, the `scene` message, `rowScene` or `ending`. | Both lines' intent: G2's screens, with Codex's removals. | None. |
| `client/slice.tsx` (5 hunks) | The trunk's slice without `scene` and `pictureOf`. `hintsDone` moves from `kept` to `Slice.device`. | The shell answered ask G2-device-flags (`dfadb46ca`) and the client never took it, so the hints come back on every new run. | One small change and its test (step 5d). |
| `client/views.tsx` (3 hunks) | The trunk's pages, imports (`forgeMenu`, `HAND_WIDEST`) and map; Codex's 3D `title` view and `over: () => null`; Codex's two opening lines, read from the client's words. The header comment loses its seam and scene sentences. `veiled` is dropped, since nothing sets `shell.intro` now. | G2's pages are the tested screens. The title and the empty `over` are the owner's asks. | `pictureOf` is no longer imported. |
| The ending | Codex's lines ("Your house is still standing." / "The King's miners got through.") with the trunk's `Took`, the depth, the counts and the credits. | They do not collide: Codex reworded the line, and G2 named what took Wren and how deep she got. | None. |
| The opening's teaching | Both: Codex's two lines on the opening page, and the trunk's three first-fight hints ("Drag cards onto blocks.", "Then press Work.", "Dig with a Pick."). | The page lines say the rule before the first choice; the hints point at the control at the moment of play. Codex's own `G4.wire.md` asks for both: teach up front, and keep a reminder beside the control. | The opening page's words at rest must stay within the 30-word budget. If `screen.words-at-rest` fails, the rule sentence moves beside Work as its reminder, and that is listed for the owner. |
| `test/{facts,map-run,words}.test.tsx` (7 hunks) | The trunk's tests that are not about scenes or the intro, plus Codex's tests: the save test, "starts with a choice instead of a story overlay", "accepts Work immediately" and "advances acts and ends the run without cutscenes". | Each side's tests hold what that side keeps. | The trunk tests that read "King's Folk" or the old lines take Codex's words. |
| Trunk-only files that use what Codex removed | Take the story out of each: `parity.ts` (`FRAME.ending`), `test/between.test.tsx` (the seam and row scenes), `test/tips.test.tsx` (`INTRO_TAG`), `test/look.test.tsx` (the `intro-1` job), `test/{bar,stats}.test.tsx` (`scene: 0`), `art/screens.ts` (`.scenes`), and `art.tsx` `SCENE_CAST`. | Each refers to something that no longer plays. | The intro and scene pictures stay on disk, unread. No picture changes. |
| `content/`, `mechanics/noise`, `bible/story.ts`, `art/tables.ts`, `test/` | Codex's, as they are: King's Miners, no `SCENES`, no `PEOPLE`, a fixed boss opening. The art keys are unchanged (`household`). | The trunk changed nothing there since the parting, and they are the owner's ask. | The content hash becomes `5669ff00d7cf546b` (`25074b7df50055ca` for the variant). |
| `client/art.tsx` | Codex's `renderer: Theatre` (3D voxel figures built in code), with the trunk's 2D poses as the fallback for no WebGL2 or `?nowebgl`. | 3D staging is the owner's ask. | The screen checks that read the stage (`screen.wired`, the staging reader) have not seen a 3D stage. If one reads the 3D figures as stand-ins, the check learns the renderer; the 3D stays. |
| Sound (`client/index.tsx` `audio`) | Wired: a `GameAudio` built from `audio/cues.ts` (`soundOf`, `beatSound`, `bedFor`) and the built beds, as `harness/scaffold/client/audio.ts` does. | G5 built 55 sounds and 6 beds, but the client still hands over the old `AudioTable`, so `installAudio` returns null and nothing plays on either line. | One file, plus a test that fails today (step 5b). |
| Credits | `words.credits` from `audio/credits.ts`, so CREDITS shows on Codex's 3D title (it draws the shell's `Title`) and on the wiki. | Ask G5-shell-credits; check `page.credits-shown`. | One line and its check. |
| Saves | Codex's `migrateSave` (791f… to 5669ff…, 31d4… to 2507…). The opening lines go into the client's words, not `content/words.ts`. | The joined content hash is `5669ff…` only if no content changes (trunk-reader's hash probe), and the pinned build's saves carry `5669ff…`. | A test that fails when the head's content hash is not one the saves already reach (step 5f). It is the guard A3 will trip. |
| `game.json` | The trunk's lanes, plus Codex's `cover` and hook. | Independent; it merges clean. | None. |
| `release.json` | Codex's, byte for byte. | The rule for every pin. | The shelf keeps serving `82c364ec4`, which has no gold. See section 4. |

### The story checks and the ledger

| Where | Keep | Why | Cost |
|---|---|---|---|
| Rows L109, B5.24-intro-pictured, B5.14-scene-shown and B5.14-seam-shown against the owner's ask through Codex | Block world has no intro, no seam scenes and no row scenes. The owner's ask becomes a `game:delve` kept row, filed through intake (`pnpm yard note`), not typed into `rows.json`. One ask in the run's `asks.jsonl` goes to the harness unit: the four checks must read that row. | The ask is the owner's later word, but no row records it, and the ledger cannot excuse one game from an every-game row. | Until the harness builds that, `screen.intro-read`, `screen.intro-pictured` and `content.act-seams` fail block world at G4, J1, F1 and F6. No gate runs in this join. Whether the ask holds for every game is in section 4. |

### The shell, the wiki, the front door

| Where | Keep | Why | Cost |
|---|---|---|---|
| `shell/src/ui/{drag.ts,Button.tsx}`, `gfx/input/{drag,hand,play}.spec.ts` | Codex's deliberate drops. `keyboardOnly` ignores a pointer click (`detail !== 0`) but still answers a `.click()`, which harness drivers use. | The owner's ask. The trunk did not touch these files. | Any trunk test that plays block world by a click is rewritten as a drag. |
| `shell/src/cinema/*`, `StageTable.renderer`, `Stage.tsx`, three 0.180.0 | Codex's. | The owner's ask. | `pnpm install --frozen-lockfile` before any test, because yard-combo's `node_modules` lack `three`. |
| `shell/src/game.ts` `openEnvelope`, `session.ts` | Both: Codex's `migrateSave`, and the trunk's `won` flag with its CONTINUE into the ending. | Each has its own test, but no test runs both together. | A joined test: a won save of the old hash opens `ok`, with `won` kept (step 5g). |
| `shell/src/app/Title.tsx`, `node/load.ts` | Both: Codex's `*word*` italics and three dedupe; the trunk's CREDITS and audio module. | Independent. | None. |
| `wiki/src/site/pages.ts` (1 hunk) | Codex's plainer tile lines, plus the trunk's Credits tile. `familiarLine(t)` takes Codex's form, and the trunk's callers follow it. | Codex's line is the simpler wiki the owner asked for; `harness/test/credits-check.test.ts` holds the tile. | None. |
| `frontend/` (the door, the shelf, the landing) | Codex's. | The owner's ask. Codex's test asserts that "runs recorded without a name" is gone. | The shelf's `screenLine` (the minimum window) goes too. |

### Her Mark (`four-dollars`, `packages/client`)

| Where | Keep | Why | Cost |
|---|---|---|---|
| `encounter/HandCard.tsx` | Both: Codex's drag-only play with keyboard-only "P: PLAY", and the trunk's `c625b268c` button that spans only the card's visible part. | They merge clean and are independent. | `pnpm gfx:input` for Her Mark. |
| 3D Harrow, cover, hook | Codex's. | The owner's ask. | None. |
| The LOOK setting (skin A or B), `?skin=`, `chooseSkin` | Gone, as on Codex's line. The trunk's `gfx/input/skins.spec.ts` LOOK test goes. `README.md`, `e2e/palette.ts` and `gfx/serve.ts` `YARD_E2E_SKIN` stop naming a skin choice. Both palettes stay as data under the theme lint. | It went with "Restore the 3D-only presentation" (`87f5b8530`, `ce99a7eac`). Only the owner can say whether he meant the palette choice to go too, so his later word is kept. | One spec and three files. Listed in section 4. |
| `packages/sim/test/trace`, `test/text` (Her Mark's recorded trace and text digest) | Unchanged, and neither may move. No rule Codex changed reaches Her Mark (section 1). | The digests belong to the harness. | If either moves on the joined tree, the join has a fault to find. It is not re-recorded. |

### The sim, the core, the stage texts

| Where | Keep | Why | Cost |
|---|---|---|---|
| `core` `hardEffect`, `hardBaseHp`; `sim` strategic drafting | Codex's. | Measured: they reach only Mothlight (section 1). | None for the other games. |
| `sim/src/{policy,task}.ts`, `test/run-policy.test.ts` | Both: the trunk's heal pricing and C3 boss search, and Codex's `deckOverrides` and difficulty-aware `caseHp`. | No shared names. | The sim suite. |
| `harness/stages/{A2,G4.wire,T5,J1}.md` | Codex's new lessons (draft with the strongest pilot; teach an unusual rule up front, with a reminder by its control; the first-timer predicts the rule; tune Hard against well-built decks) and the trunk's J1 additions. Where a brief test pins a sentence that Codex's shorter text dropped, that sentence goes back beside the lesson. | The lessons come from the owner's Mothlight play. The pinned sentences are what the harness reads. | `harness/brief` tests decide. |

### The Beast (`beast`)

| Where | Keep | Why | Cost |
|---|---|---|---|
| `mechanics/`, `content/`, `test/`, `docs/yard/beast/mechanic/synthesis.md`, `game.json` lanes (the 25 conflicted paths and every pen file) | The trunk's cage, whole. `mechanics/pen/**`, the T7 lane's tests (`pen`, `press`, `probes-*`, `soft-lock`, `fight-ends.soak`, `helpers/t7-boards.ts`), `readers/` and `art/{screens.ts,art.test.ts,vitest.config.ts}` are not taken. | The owner sent the Beast back to research and the mechanic (5.34, 5.35). The cage is what the harness builds. | Codex's Indoor Voice press fix and its regression test go with the pen. The cage has no press. |
| `client/**` (37 files) | Not taken: 14 of them import the deleted pen. `game.json` names no client, as on the trunk. | It cannot compile on the cage. | The v0.5 client lives in the pinned build `d6710594b`, which the join makes an ancestor of the trunk. |
| What of Codex's Beast work the cage carries | **Now:** the shell's `cinema/` module, the game-agnostic part of the 3D stage; the hook ("You're SCP-9538, the Beast of YouTube…"); `cover.webp`; `release.json`. **At the cage's T7:** `client/skin/world.ts` (the Site's look), `skin/cast.ts` (figures built in code) and `skin/theatre.tsx` (the glue). These three are free of the pen; T7 reads them with `git show d6710594b:yard/games/beast/client/skin/<file>`. | The story and style stand (5.35), so the cast, the Site and the hook carry. The figures do not depend on the mechanic. | For the Beast's own picture stage, which the owner wants redone fully in 3D by Astra: real 3D models of the cast to replace the code-built figures; the cage's own objects on the stage, where v0.5 had the pen's discs; the cards, things and map in 3D; and a cover redrawn for the cage game. |
| `art-runs/yard-beast/**` | As the trunk has it. The T7 lane's 93 new finals and 13 changed files are not taken. | The pin's art is staged from the pinned commit (`build-yard.sh`), so the shelf does not need them. The picture stage redoes them. | The pictures stay reachable at `d6710594b`. |

### Mothlight, and everything else

| Where | Keep | Why | Cost |
|---|---|---|---|
| `yard/games/mothlight/**`, `docs/yard/mothlight/README.md`, its pin | As Codex's line has them. | The kickoff says so. | The harness never ran it: no ledger, no audio, no wiki. |
| `yard-moth-pool` | Taken after the join, as a merge of its own: Card.tsx takes the trunk's (the same fix), both tests stay (`card-fit.test.ts`, `card-fit-steady.test.ts`), and `.gitignore` keeps both. | The pool has nothing to do with block world. In the same merge it would make a failing suite ambiguous. Its own check leaves three items open and moves Mothlight's Hard. Mothlight's pin does not move either way. | One more merge after the join. |
| `.gitignore` (1 hunk) | Both blocks. | Independent. | None. |
| Main's own commits (process scripts, `build-yard.sh` art staging, the door's retired-tuning Continue, the art seed) | Taken as they merge. | Clean, and the shelf needs them. | None. |
| A3 (`yard/delve/A3`) | It lands after the join and owes the joined trunk at most `client/{facts,index,shape,table}.tsx`, its client tests and `content/words.ts`. When A3 lands, `migrateSave` maps every released hash (791f…, 5669ff…) to the head's hash. Step 5f's test enforces that. | A3's pool moves the hash to `2506a6befbc5ae28`. Today's two hard-coded pairs would leave the shelf's runs stale. | A3's integrator adds the pairs. |

Not part of the join: on the shelf, a save that `migrateSave` would load may show "Play", not "Continue", because the
shelf build writes no migratable hashes. This is Codex's reader's guess (*inferred*). It is on Codex's line today, and
no pin moves here.

## 3. The order of work for the one who merges

Set `GIT_LFS_SKIP_SMUDGE=1` for every git command. Work in `yard-combo`. Serve on a port outside 4832 to 4926, 5273 and
8130 (4981 was free at writing). Run at most 2 workers. Rerun a timeout alone before calling it a failure.

1. **Start the merge.** `git merge --no-ff --no-commit hyperdraft-yard-design-64a80661`. First check
   `cmp <(git show hyperdraft-yard-design-64a80661:yard/games/$g/release.json) yard/games/$g/release.json` for beast,
   delve, four-dollars and mothlight. All four must be equal.
2. **The plain conflicts.** `.gitignore` (both blocks) and `wiki/src/site/pages.ts` (Codex's lines and the Credits tile).
3. **The Beast, whole.** Take `yard-combo`'s side for every Beast path and every pen file (`git checkout yard-combo --
   <paths>`, then `git rm` the files that exist only on Codex's side, listed in
   `yard-combo-scratch/decider/beast-merge-adds.txt`). Keep `cover.webp` and `release.json`, and put Codex's `cover`
   and hook in `game.json`. Restore `art-runs/yard-beast/**` to the trunk's. Then run
   `pnpm vitest run games/beast` and `tsc -p games/beast`.
4. **Block world's 9 files, then the trunk-only files that use what Codex removed**, as section 2 says. Then run, in
   this order:
   - `pnpm install --frozen-lockfile`
   - `pnpm typecheck`
   - the delve client and pack suites (`games/delve/client`, `games/delve/test`, `games/delve/audio`)
   - the shell suite and `pnpm gfx:input`
   - the wiki, core and sim fast suites (the text digest is among them)
   - `harness/brief` and `harness/test`
   - the frontend page tests
   - Her Mark's client suite

   Then trunk-reader's hash probe: `node yard-combo-scratch/trunk-reader/tools/hash.ts <root>` must print
   `5669ff00d7cf546b` and `25074b7df50055ca`. Commit the join as one merge commit.
5. **Make it play whole.** Each fix is its own commit, with a test that fails without it:
   - (a) gold on every run page (opening, map, fight, reward, trader, rest, bench, ending), equal to `obs.run.gold`;
   - (b) the sound: a `GameAudio` table, held by `audio.heard` and a client test that `playable()` accepts it;
   - (c) `words.credits`, held by `page.credits-shown`;
   - (d) `hintsDone` on `Slice.device`: a hint done in one run is gone in the next;
   - (e) the opening lines in the client's words, with their frame;
   - (f) the head's content hash is one `migrateSave` reaches or the pinned build's;
   - (g) a won save of the old hash opens with `won` kept;
   - (h) Her Mark's LOOK spec taken out, and the skin choice taken out of the README, palette and gfx server.
6. **The owner's row.** File the story ask through intake as a `game:delve` kept row, and ask the harness for the four
   checks to read it.
7. **The gates.** Run `pnpm game --game delve`, then `four-dollars`, then `mothlight`. Last, run the trace soak
   (`packages/sim/test/trace.soak.test.ts`) alone on 2 workers. If either digest moves, that is a fault of the join.
8. **The browser check.** Run `pnpm yard play --game delve --build --port 4981`, with one browser and the mouse only.
   Look at:
   - the 3D title, with CREDITS;
   - NEW RUN going straight to "Choose a starting card" and its two lines, with no story panel;
   - the gold on the bar on every page, matching the engine, and the trader showing the balance beside its 50 and 75
     prices;
   - sound and a bed on each kind of page;
   - the three first-fight hints, and that none returns on a second run;
   - a card dragged onto a block, and a release over the hand that cancels;
   - Work;
   - the 3D fight figures with the bar, the peek, a foe's hover listing its moves, and the last blow held a beat;
   - the map's paths and stop kinds seen ahead;
   - the forge's raise, and the trader's removal;
   - the lost ending with Codex's line and what took Wren, and a won run's counts and credits (driven by the sim's
     expert);
   - a reload mid-fight that resumes, and a save of `791f722418d71e91` that resumes;
   - `?nowebgl`, which draws the 2D stage;
   - 1024 by 768 with Names on, with no blank page;
   - whether the King's Miner's picture still reads as the name says (a guess to check).

   Then smoke Her Mark (drag-only, 3D) and Mothlight (loads and plays a fight). Close every server started.
9. **After the join.** Merge `yard-moth-pool` (section 2), then A3.

## 4. For the owner

1. **The story's interruptions.** They are out of block world, as you asked through Codex. Your earlier rules ask every
   game for an intro (L109, B5.24) and a scene at every act seam (B5.14). Should the other games lose theirs too, or
   only block world? Until you say, only block world does.
2. **Her Mark's LOOK setting.** The setting that switched between Pulp Cover and Ink and Paper went away with Codex's
   3D-only restore. It stays gone unless you want it back.
3. **The money on the shelf.** The join puts the money on block world's bar, but the shelf serves the pinned build
   `82c364ec4`, which has none. You will see it on the site only when you say block world's pin may move.
4. **The Beast.** The head keeps the new cage mechanic. Codex's 3D Beast, made on the old pen, stays playable on the
   shelf through its pin. Its code-built figures and Site set are where the cage's 3D stage starts, until Astra's
   models replace them.
5. **Mothlight's wider pool** comes after the join. Its own check says Hard got harder: the strongest player now wins
   41.5% of Hard runs, against 53% before. It leaves three things not right.
6. **Block world's first page.** It keeps Codex's two lines, and the first fight keeps the harness's three hints. If
   the page is over its word budget, the line about Work moves next to the Work button.

## Decided at the join

Collisions and consequences the plan did not foresee, decided by its rules at the merge (2026-12-13, the joiner).

| Where | Decided | Why |
|---|---|---|
| `docs/yard/beast/style/{packet-gloss.md,references.json}` | The trunk's. | The T7 lane's mends there describe the pen's pictures; the Beast is the trunk's, whole. |
| `games/beast/test/story.test.ts` "the hook's home" | Reads the hook as whole sentences (`/^[A-Z].*[.!?][”"]?$/`), not one. | Codex's hook, the owner's, is two sentences ending on a quoted title. The test fails on Codex's line as well. |
| `games/delve/client/facts.tsx` "the ending, won" moment | Dropped. A won run's ending is the walked run's `FRAME.summary` and `FRAME.credits`. `test/map-run.test.tsx` reads `FRAME.summary` where Codex's test read `ending-won`. | With no pictures over it, that frame drew a won ending for a run put straight into the King's fight, "0 rows down": the trunk's regression (G2 r1 p1, looker-screen 8). |
| `FRAME.seam` | Kept, as Codex kept it: the next act's first fight, with nothing played over it. | Codex's tests read it. |
| `test/between.test.tsx` "the first choice under the run's introduction" | Becomes "the run's first choice": its heading, its next fight and every control drawn, nothing hidden. | No intro stands over the choice; `veiled` is gone. |
| `client/art.tsx` scene stand-ins (`SCENE_CAST`, `INLINE`, `sceneStandIn`) | Removed. | No scene plays; `INLINE` bundled 13 pictures as data for them. |
| `art/screens.ts`, `test/look.test.tsx`'s `intro-1` job | Kept. | The screens tool composes `intro-screen` frames only when a game draws them; block world draws none, and both pass. |
| `test/tips.test.tsx` | Reads the title, settings, new-run and pause pages, and holds that no `intro` frame exists. | The intro frames went with the intro. |
| `wiki/src/site/pages.ts` Credits tile | The trunk's tile line, word for word, beside Codex's plainer lines. | Nothing pins it; the line is the trunk's tested tile. |
| The 3D stage under the harness's stage specs (`gfx/input/rest.spec.ts`, `resize.spec.ts`) | Fixed after the merge: the resize recorder reads a canvas sized by a share; the rest spec's watch begins at rest; the 3D stage's buffer follows the design box's scale (`9aeb698d1`, `cc8756642`). | Both failed on the merged tree. The recorder read "100%" as 100 pixels. The rest spec counted the first frame it read as a rest, which the first save's load raced with the figures walking in (3 of 3 on the 3D stage, 1 of 2 on the 2D one). At 1920 by 1080 the 3D stage drew 1440 pixels across where 1728 show. |
| The first page's teaching lines (step 5e) | Both lines stay on the first page, named in `views.tsx` and drawn as the shell's word kinds: the King's line as story, the Work line as rules text. | Bare, they counted as 27 of the page's 43 words at rest (budget 30). Moving the rule beside Work, the plan's fallback, would undo the owner's "teach up front"; rules text is what a card's own text is counted as, read when wanted. The page reads 16 at rest. Listed for the owner. |
| The frame for the opening lines (step 5e) | `FRAME.opening`, which draws the first page, holds them; no new frame id. | One frame per page is what the screen checks read. |
| The beds | Named in the GameAudio only where `audio/build.ts` built them in the checkout; a checkout with none plays none and names none. | The built files are ignored by git; naming an unbuilt bed is an audio error on every page. |
