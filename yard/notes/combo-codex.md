# Codex's line, read for the join (2026-12-13)

The owner wants block world's two lines joined into one game that keeps the better of each and plays whole (BRIEF
5.41, LN306). This note reads Codex's line: the branch `hyperdraft-yard-design-64a80661`, head `a79c75b48`, since it
parted from the trunk at `1a541e848`. It lists every change Codex made, by area, and what the join must watch. The
harness's side is `yard/notes/combo-trunk.md`.

Everything below was read with `git log`, `git show` and `git diff` on the branch, or measured by the commands named.
A line marked *inferred* comes from reading code, not from a run.

## Whose commits these are

`git log 1a541e848..hyperdraft-yard-design-64a80661` holds 156 commits. They are of three kinds (counted with
`git rev-list` against `origin/main` and the Beast lane's head):

| Kind | Count | How to tell |
| --- | --- | --- |
| Codex's own | 25 | Not on `origin/main`, plain English titles ("Build Mothlight, ..."). 18 carry a diff of their own; 7 are merges. |
| The harness's Beast T7 lane | 48 | `checkpoint(beast T7)`, `fix(beast T7)`, `merge(beast T7)`. Codex merged them in `adb5fb128`. They are on neither the trunk nor main. |
| Main's line | 83 | On `origin/main`: 38 merges of the trunk into main and 45 others (process scripts, BRIEF 5.21 to 5.26, a few site fixes). The harness's work, not Codex's. |

Codex's own commits, oldest first: `1dc2b7f5e`, `ab9eeb968` (merge of `origin/main`), `adb5fb128` (merge of the Beast
lane), `df33ed6a1`, `272a173ab`*, `86550348a` (merge), `82a0b799b`, `8cc6be4ce`, `350c388e2`, `39a04c2cd`, `9a978c4b6`*,
`3332eaeda` (merge), `02e2bd0d8`, `06ba57cf1`, `95cb27d4f`*, `fca9d3868` (merge), `5efae18db`, `ce99a7eac`,
`87f5b8530`*, `d6710594b` (merge), `b7823f0ca`, `6664a59af`, `6add46fc4`*, `82c364ec4` (merge), `a79c75b48`.

\* On a side branch cut from `b1635c508` (Her Mark's one-tuning release). That side branch is the live Her Mark build
the shelf serves. Codex joined it to the line five times with merges that keep the first parent's tree whole.
`git diff <merge>^1 <merge>` is empty for `86550348a`, `3332eaeda`, `fca9d3868`, `d6710594b` and `82c364ec4`. So the
side branch's content never enters the line's tree; the merges only keep its commits reachable, because the release
pins name them.

Of the 7 merges, one resolves anything. `adb5fb128` differs from `git merge-tree` of its parents in two files only:
`yard/games/beast/mechanics/pen/index.ts` and `words.ts` keep Codex's `pressView` fix over the lane's code.

## The shell (`yard/packages/shell`)

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| Deliberate card drops (`82a0b799b`) | A dragged card lands where it is let go, measured at release. Letting go over the hand cancels. Only the pointer that started the drag counts, and losing window focus cancels. `ActionButton` takes `keyboardOnly`: a mouse click does nothing and Enter still plays. | Commit: "require deliberate card drops across the shell". `gfx/input/drag.spec.ts` now asserts "release back in hand cancels the last valid hover". | `src/ui/drag.ts`, `src/ui/Button.tsx`, `gfx/input/{drag,hand,play}.spec.ts` | The old hand spec, where a second touch on a hand card played it. The trunk has not changed `drag.ts` or `Button.tsx` since the parting. |
| A game may draw its own stage, in 3D (`82a0b799b`, `39a04c2cd`) | `StageTable.renderer?` replaces the standard stage when a game names one. `src/cinema/scene.tsx` and `stage.tsx` build a three.js title and fight stage from the stage driver's rigs. They fall back to the standard stage when WebGL2 is missing or the page has `?nowebgl`. | Commits: "Render Mothlight's coasts and cast in 3D"; "Give Everybody Back In, The King Below and Her Mark animated 3D stages, casts and shelf covers". | `src/game.ts`, `src/stage/Stage.tsx`, `src/cinema/{scene,stage}.tsx`, `package.json` (three 0.180.0), `vite.config.ts` and `node/load.ts` (dedupe three) | Nothing. |
| A save survives a content change (`6664a59af`) | `Engine.migrateSave?` and `EnvelopeExpect.migrateSave?`. When a save's content hash differs, `openEnvelope` asks the game to migrate the state and the undo base before calling it stale. | Commit: "preserve runs". | `src/engine.ts`, `src/game.ts`, `src/session/session.ts` | Nothing; a game with no `migrateSave` behaves as before. |
| A refund card's cost is checked by what was paid (`1dc2b7f5e`) | `FactsTable.paid?` reads the payment from the step's log. The harness's page sweep uses it for a `costs` claim. | `docs/yard/mothlight/README.md`: "The page sweep compared printed cost to net energy, falsely rejecting refund cards." | `src/game.ts`, `yard/harness/checks/page/sweep.tsx` | Nothing. |
| A hook's `*word*` is drawn in italics (`ce99a7eac`) | The shell's title renders `*somebody*` as `<em>`. | Block world's new hook uses it. | `src/app/Title.tsx` | Nothing. |

## Block world (`yard/games/delve`)

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| 3D title and fight stage (`39a04c2cd`) | The title is a 3D voxel night scene with Wren beside the menu. The fight's figures are voxel models built in code (`skin/cast.ts`), lit, with the place's picture behind them. | Commit, as above. | `client/skin/{cast,world,theatre}.ts(x)`, `client/art.tsx` (`renderer: Theatre`), `client/views.tsx` (`title` view), `client/vitest.config.ts`, `cover.webp`, `game.json` (`cover`) | Nothing. The voxel pictures stay for cards, the map and as the stage's fallback. |
| The story's interruptions taken out (`6664a59af`) | No intro. No scene as the map reaches a row. No cutscene at an act's seam or at the ending. The first page is "Choose a starting card", with two teaching lines: "The King sent his miners to tear down your house. Work activates cards from left to right. Put a pick on the last block to mine ore." A boss's opening line is now fixed text in `content/told.ts`. | Commit: "Remove The King Below story interruptions". New tests: "starts with a choice instead of a story overlay", "accepts Work immediately without a cutscene", "advances acts and ends the run without cutscenes". | `client/intro.ts` (deleted), `client/{engine,shape,slice,views,facts,index}.tsx`, `content/{acts,map,told,index,words}.ts`, the client's and pack's tests | `client/intro.ts` (the trunk edited it since). `FRAME.rowScene`, `FRAME.ending`, `playedNow`, `DelveState.seam`, `Local.scene`, the `scene` message, `words.storyStarts`, the content's `PEOPLE`, `told.ts`'s `sceneOf`, `panelsOf` and `cutscene`, and `map.ts`'s `SCENES`. The trunk's `client/facts.tsx` frames, `test/between.test.tsx` and `test/map-run.test.tsx` use them. |
| Saved runs kept across that change (`6664a59af`) | `engine.migrateSave` takes a save of content `791f722418d71e91` to `5669ff00d7cf546b` (and `31d4ef022bec6d89` to `25074b7df50055ca` for the variant), dropping `run.map.scenes`. Any other hash is still stale. | Commit: "preserve runs". New test: "resumes a saved fight and undo history without replaying old scenes". | `client/engine.tsx` | Nothing. Measured: the trunk's head hashes are exactly the two "from" hashes (see Risks). |
| "King's Folk" are "King's Miners" (`6664a59af`) | The Old Country's regulars, the King's call ("Call a Miner"), fight 15 ("The Miners"), the horn's meaning, the art table's name and kind, and the bible's facts and lines say miners. | Commit message gives none; the diff is the rename. | `content/{foes,fights,kit}.ts`, `art/tables.ts`, `bible/story.ts`, `mechanics/noise/index.ts` (`oneOf` loses its "one of the King's Folk" case) | The trunk's text and tests still say Folk. |
| Shorter words (`6664a59af`) | Keyword tooltips rewritten (for example Width: "The number of blocks a card needs. There's no energy cost."). The ending says "Your house is still standing." or "The King's miners got through." | Commit: "simplify". | `client/index.tsx`, `client/views.tsx`, `content/words.ts` | The trunk's lines and the tests that read them. |
| Shelf hook and cover (`39a04c2cd`, `ce99a7eac`) | "Night one: You built a house but *somebody* keeps sending monsters to blow it up. Dig deep in this mining and card positioning roguelike." | Commit: "revise the Beast and King Below blurbs". | `game.json`, `cover.webp` | The old hook. |

Not changed by Codex: the map, the forge, the trader, the cards' numbers. The map is older than the parting
(`content/map.ts` holds `MapRules` at `1a541e848`), so both lines have it. The trunk's G2 (the bar's gold, keepsakes,
peek and stats) and G5 (sound and credits) came after the parting and are not on Codex's line.

## Her Mark (`four-dollars`; its client is `yard/packages/client`)

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| Deliberate drops (`df33ed6a1`; live: `272a173ab`) | A hand card plays only by a drag onto the stage or its enemy. The card's PLAY buttons answer the keyboard only and read "P: PLAY ▲" and "P: PLAY ON <NAME>". Letting go over the hand cancels. The browser drivers drag through a new `e2e/drag-play.ts`. | Commit: "Require intentional drops in Her Mark and update browser play drivers". New spec: "Duck blocks only after a drag out of hand, not a click or a release back in hand". | `src/encounter/{HandCard.tsx,drag.ts}`, `src/shared/ui/Button.tsx`, `e2e/{drag-play,drive}.ts`, `gfx/input/{scry,table}.spec.ts`, `test/encounter/drag.test.ts`, `yard/notes/site-check-tools/visitor.ts`, `yard/tools/play-server/first-fight.ts` | Click-to-select and click PLAY. The trunk changed `HandCard.tsx` since the parting; it merges without conflict. |
| 3D Harrow (`39a04c2cd`; live: `9a978c4b6`) | A 3D skyline on the title and a 3D city behind the fight. The fighters are drawn as 3D figures when WebGL is there. | Commit, as above; "Restore Her Mark's 3D presentation". | `src/shared/theme/harrow.ts`, `src/stage/{cinema,noir-cast}.ts`, `src/stage/{StageCanvas.tsx,app.ts}`, `src/run/Title.tsx`, `package.json`, `cover.webp` | Nothing. |
| A 2D "inked" edition, then taken back (`06ba57cf1`, `ce99a7eac`; live: `95cb27d4f`, `87f5b8530`) | Net: no art edition setting. The restore also took out the LOOK setting (skin A or B), the `?skin=` override and `chooseSkin`; the client now always draws skin B. | Commits: "Lead Her Mark with inked 2D art, remember art editions", then "Restore Her Mark's 3D presentation". | `src/run/Settings.tsx`, `src/shared/theme/skin.ts`, `src/shared/session/save.ts`, `test/shared/theme.test.ts` | The trunk still uses the skin choice: `yard/packages/client/README.md`, `e2e/palette.ts`, `gfx/input/skins.spec.ts` and `gfx/serve.ts` (`YARD_E2E_SKIN`). |
| Shelf hook (`06ba57cf1`) | "Harrow, 1931. You're a hard-drinking private eye with a missing girl to find. Play your cards to crack skulls or pitch them to crack the case." | Commit: "foreground game mechanics on the shelf". | `yard/games/four-dollars/game.json` | The old hook. |

The live side branch also carries `6add46fc4`, the wiki changes below, on top of the old build.

## The Beast (`beast`)

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| The T7 lane taken in (`adb5fb128`) | Brings the harness's screen-stage lane at round 7 (48 commits, head `7464bbf61`): a whole client on the pen mechanic. That head is an ancestor of the tag `beast-v0.5`. | Commit: "Integrate Beast T7 and retain Indoor Voice forecast fix". | `yard/games/beast/client/**`, `mechanics/pen/**`, `art/**`, `readers/**`, tests | Nothing taken out, but the trunk went the other way: BRIEF 5.34 kept the pen build as v0.5 and sent the game back to research and mechanic. The trunk deleted `mechanics/pen` and builds a cage mechanic, with no client yet. |
| Shut allowed when Indoor Voice's last point brings a moth in (`1dc2b7f5e`) | The door's menu and its refusal read one `pressView`. Shut is offered when something is in the pen or runs in at the press. | Commit: "fix Beast press choices". Regression test in `test/probes-r3.test.ts`. | `mechanics/pen/{index,words}.ts` | `shortAtPress` and `burstsAtPress`. The trunk deleted the whole file. |
| Cards only by drag (`82a0b799b`) | Every play is a drag onto a thing or the stage; a click on a one-play card no longer plays it. | Commit, as for the shell. | `client/{fight,gestures}.tsx`, `client/test/fight.test.tsx` | Nothing on the trunk (no client). |
| 3D stage, title and cover (`39a04c2cd`) | As for block world, with the Site's look. | Commit, as above. | `client/skin/{cast,world,theatre}.ts(x)`, `client/{art,cover}.tsx`, `cover.webp`, `game.json` | Nothing. |
| Shelf hook (`ce99a7eac`) | "You're SCP-9538, the Beast of YouTube. A mass containment breach just ruined day 99 of "100 Days Inside a Top-Secret Facility."" | Commit: "revise the Beast ... blurbs". | `game.json` | The old hook. |

## Mothlight (`mothlight`, a fifth game, new on this line)

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| The game (`1dc2b7f5e`) | Three coasts, a moth called Pip and a Wick rule: "End your turn with exactly 1 energy to gain 2 Grit". Hard runs at intensity 2 (more HP and damage by act). Built on the harness's scaffold, engine, shell and sim, outside its stages: the README says the `yard new` workflow was not run, and the game has no audio and no wiki. | Commit: "Build Mothlight, tune Hard". | `yard/games/mothlight/**`, `docs/yard/mothlight/README.md` | Nothing. |
| 3D coasts and cast (`82a0b799b`, `39a04c2cd`) | The crossing's stage and Pip in 3D, on the shell's cinema module. | Commit: "Render Mothlight's coasts and cast in 3D". | `client/crossing.tsx`, `client/skin/{coast,foes,pip,harbour}.ts`, `cover.webp` | Nothing. |
| Shelf hook (`06ba57cf1`) | "Light three beacons to guide the night ferry home. Chain your cards in the right order and save one energy to keep your wick lit." | Commit: "foreground game mechanics on the shelf". | `game.json` | Nothing. |

## The front door, the shelf and the wikis (`frontend/`, `yard/packages/wiki`)

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| Front door (`6664a59af`) | "Choose a game mode", two plates: Draft ("Pick a deck and play a card game against a bot.") and Roguelike ("Build your deck as you progress through a solo run."), each with an action (Choose game, Play, Continue, Browse games). | Commit: "simplify the front door". Test: "explains both game modes without promotional copy". | `frontend/src/pages/FrontDoor.tsx` and its test | The cabinet copy ("What are we playing tonight?", "open shelf · no signup", "Door 01"). |
| Shelf (`06ba57cf1`, `ce99a7eac`, `6664a59af`) | "Roguelike deckbuilders"; hooks with italics; "Continue →"; "No games available." when the list is empty. | Commits: "foreground game mechanics on the shelf", "simplify". | `frontend/src/pages/Shelf.tsx`, `frontend/src/roguelike/games.ts` | `screenLine` (the minimum window line) and the line "Plays in your browser · saves on this device · runs recorded without a name", which the trunk's `Shelf.tsx` still draws. |
| Lab landing (`6664a59af`) | "Choose a card game"; the version chip, the sleepover copy and the footer are gone. | Commit: "simplify". | `frontend/src/pages/Home.tsx` and its test | The brand copy. |
| Wikis (`6664a59af`; live: `6add46fc4`) | "How this game differs" becomes "Quick start", led by a game's own `quickStart` line. "Keywords and statuses" becomes "Glossary". "Only in <game>" is gone from tooltips. Shorter ledes and tiles. Examples join the nav. Her Mark's own lines are rewritten. | Commits: "simplify the ... wiki", "Tighten the Her Mark wiki". | `yard/packages/wiki/src/{glossary,own,noir/own}.ts`, `src/site/{html,pages}.ts`, tests | `familiarLine(t, game)` becomes `familiarLine(t)`; the trunk's `pages.ts` and `glossary.test.ts` call the old form. The trunk added the credits page in `pages.ts` (`cce8a0d78`). |

## The sim, the core and the players

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| A Hard-only effect and Hard base HP (`1dc2b7f5e`) | `ActionDef.hardEffect` and `EnemyDef.hardBaseHp`. `actionDef` takes the run's difficulty; the enemy turn, the forecast and the plan pass it. Elite and boss HP on Hard multiply the Hard base. Only Mothlight's content uses them. | Commit: "tune Hard". | `core/src/{content,plan}.ts`, `core/src/engine/{enemy-turn,forecast,intents}.ts`, `core/src/run/difficulty.ts` | Nothing. |
| Strategic drafting (`1dc2b7f5e`) | On a reward, the Fence or a study, the default policy scores cards in the deck's context when the game "uses a deck engine": no spend limit, and a card that scales with plays, energy or exhausts. Route scoring reads Hard base HP. Other games and fitted tables keep their scores (a test says so). | Commit: "add strategic drafting". README: the contextual policy won 31 of 32 Hard confirm seeds against 23. | `sim/src/{deck-policy,policy,run-policy,task}.ts`, `sim/test/{deck-policy,run-policy}.test.ts` | Nothing. |
| Stage texts (`1dc2b7f5e`) | A2: use the strongest pilot, teach it drafting, never weaken it for a target. G4.wire: teach an unusual rule up front, with a reminder by its control. J1: the first-timer predicts that rule before the first choice it touches. T5: tune Hard against well-built decks, keep spectacular wins. Each text is also shortened. | The Mothlight README's first human Hard run ("liked learning the Wick rule without stopping to read a wiki"). | `yard/harness/stages/{A2,G4.wire,J1,T5}.md` | Longer wording of the same stages. The trunk edited `J1.md` since; it merges without conflict. |

## The build scripts, the Makefile and the lock file

| Change | What it does | Why | Files | What it took out that the trunk still uses |
| --- | --- | --- | --- | --- |
| The shelf build stages a pin's art (`350c388e2`) | For each pin with an `art` folder, `build-yard.sh` copies that folder from the pinned commit beside the game, so a client's Vite image imports resolve. It refuses a path outside `art-runs/` and pictures still in LFS pointer form. | Commit: "Stage pinned art for shell games with Vite image globs and manifest imports". | `scripts/roguelike/build-yard.sh` | Nothing. |
| three.js in the lock (`82a0b799b`, `39a04c2cd`) | `three` 0.180.0 and `@types/three` for the shell and the first game's client. | The 3D stages. | `yard/pnpm-lock.yaml`, `yard/packages/{shell,client}/package.json` | Nothing. The trunk has not changed the lock since the parting. |

The Makefile is unchanged. `scripts/roguelike/seed-yard-art.sh` differs from the trunk, but by main's `f0c52261a`, not
by Codex.

## The release pins (`yard/games/<id>/release.json`)

Each pin is `{commit, art, note}`; every note is "Early access, still being tuned". They end as:

| Game | Pinned commit | Art | Its values on this line, in order |
| --- | --- | --- | --- |
| delve | `82c364ec4` (the tree of `6664a59af`) | `art-runs/yard-delve/final/voxel` | `82a0b799b`, `3332eaeda`, `fca9d3868`, `d6710594b`, `82c364ec4` |
| beast | `d6710594b` | `art-runs/yard-beast/final/gloss` | `82a0b799b`, `3332eaeda`, `fca9d3868`, `d6710594b` |
| four-dollars | `6add46fc4` (live side branch) | `art-runs/yard-noir/final/B-frozen-story3` | `b1635c508` (main), then `272a173ab`, `9a978c4b6`, `95cb27d4f`, `87f5b8530`, `6add46fc4` |
| mothlight | `fca9d3868` | none | `82a0b799b`, `3332eaeda`, `fca9d3868` |

Codex's commits that moved them: `8cc6be4ce` (the first three pins, Her Mark's moved), `02e2bd0d8`, `5efae18db`,
`b7823f0ca` and `a79c75b48`. Each names a commit before it, most often its own parent, so a pinned build never holds
its own pin.

The trunk has only Her Mark's pin, at `41eae9bc9` (2026-12-08), unchanged since the parting; Codex's version wins
the merge without a conflict. Every pinned commit is on `origin/hyperdraft-yard-design-64a80661`
(`git branch -r --contains`).

## Docs

Codex wrote `docs/yard/mothlight/README.md` and nothing else under `docs/`. The brief sections on this line (5.21 to
5.26) are main's, and the trunk holds the same sections: a trial merge has no heading twice.

## Not Codex's, but it comes with the join

Main's own commits that the trunk lacks: `db00090ed` (with one game on the shelf, the Roguelike door opens it),
`246c3ef99` (the door says Continue over a run of a retired tuning: `retired` in `frontend/src/roguelike/visit.ts`),
`f0c52261a` (the art seed works on a host that is not a checkout), `2bb77b2fb` (Her Mark's pin to `b1635c50`), three
`.gitignore` chores, and the workflow scripts under `docs/yard/harness/process/`.

## Codex's block world, played

Played once at `a79c75b48`. A detached sparse worktree (yard and `art-runs/yard-delve/final/voxel`, pictures from the
local LFS store, `GIT_LFS_SKIP_SMUDGE=1`), `pnpm install`, then
`pnpm yard play --game delve --build --port 4977 --logs <scratch>`. The page ran in Playwright's Chromium with WebGL
(SwiftShader), opened at `index.html?hooks&seed=1`, on Regular. NEW RUN, REGULAR and START were clicked. The sim's
expert chose on a headless copy of the engine; each of its 29 keys was made on the page by the game's own gesture
(cards dragged to blocks, Work clicked). The run reached the second fight, "A HARDER FIGHT: THE ICE CAVE", with no
page error (`__yard.errors()` empty). The server and the worktree were removed after.

What a player sees there that the trunk's line does not have:

- A 3D title: the night valley, a castle, Wren with a pick and a lantern.
- A 3D fight: voxel wolves and the Ice Cave's beast, lit, with the fight's name on a banner.
- No story before or between fights. The first page is "CHOOSE A STARTING CARD", with the two teaching lines.
- "THE KING'S MINERS GOT THROUGH." when a run is lost (seen with a weaker driver that lost the first fight).

What is missing:

- **The money.** The bar shows health, ore and the deck count, and nothing else. The trader says "Buy a card with
  gold, or pay to take one out of your deck." and prices each card at 50 or 75, with no balance anywhere on the page.
  The run held 99 gold at the start, 114 after the first fight and 39 after the expert paid 75 to remove a card
  (read headlessly along the same keys). Codex's `client/bar.tsx` still says "Gold is left off while the game has
  nothing to spend it on (LN28)". The trunk's G2 bar draws it, with the line "Spend it at the Trader."
- **Sound.** No `yard/games/delve/audio` and no audio table in the client. The trunk's G5 has both.
- **Credits.** No credits on the ending. The trunk has `CREDITS` on the ending and in the wiki.
- The bar's keepsakes, the peek and the stats of the trunk's G2.

What both lines have: the branching map, drawn as a dug section of the meadow with a legend (Fight, Trader, Bench,
Hard fight, Rest, Boss) and "Harder +3" ore on the harder fights; the forge's raise on the reward page; the trader.

## A trial merge

`git merge-tree --write-tree yard-combo hyperdraft-yard-design-64a80661` (in memory, nothing checked out) stops on 37
files:

- `.gitignore`: main's chores against the trunk's lines for the new games. Keep both.
- 25 Beast files: the trunk deleted `mechanics/pen` and its tests for the cage; Codex's line changed them (the lane and
  the fix).
- 9 block world client files: `engine.tsx`, `facts.tsx`, `intro.ts` (deleted by Codex, changed by the trunk),
  `shape.tsx`, `slice.tsx`, `views.tsx`, and `test/{facts,map-run,words}.test.tsx`.
- `yard/packages/wiki/src/site/pages.ts`: Codex's renames against the trunk's credits page.

The shell, the core, the sim, the front door, the lock and the pins merge without a conflict.

## Risks of the join

1. **The join does not put the money on the shelf.** The shelf builds each game from its pinned commit
   (`build-yard.sh` archives `COMMIT`). Block world's pin stays `82c364ec4`, which has no gold on its bar. The owner
   sees the money only after a pin moves, which is his call.
2. **Save hashes.** Measured with each head's engine: Codex's block world content is `5669ff00d7cf546b`
   (`ring-and-a-half` `25074b7df50055ca`); the trunk's is `791f722418d71e91` (`31d4ef022bec6d89`), exactly the pair
   Codex's `migrateSave` reads as "from". Runs saved on the shelf build carry `5669ff…`. A join that keeps the story
   scenes, or changes any content, gets a new hash, and those runs go stale unless `migrateSave` learns it. A join
   that keeps Codex's content, with the trunk's client-only G2 and G5 on top, may keep `5669ff…` (*inferred*: check
   the joined hash before calling it so).
3. **The shelf's Continue misses a migrated save** (*inferred*). The site's `continuable()` matches a save's hash to
   `save-format.json` or its `retired` list. The shell build writes no `retired`, so a save that `migrateSave` would
   load shows "Play", not "Continue", on the door and the shelf.
4. **The story or no story.** Codex took out the intro, the row scenes and the seam cutscenes at the owner's ask. The
   trunk's block world and its tests (`FRAME.rowScene`, `playedNow`) expect them, and `G4.wire` asks every game for an
   `intro.ts` and a frame tagged `intro`, which `screen.intro-read` reads. A block world with no intro will likely fail
   those checks until they learn a game may have none (*inferred*; not run).
5. **Two pin formats.** The harness's `run/pin.ts` reads a pin as `{commit, yes: {said, at}, moved}`, and F7 writes
   that. The shelf's `build-yard.sh` and `pinned-art.sh` read `{commit, art, note}`, which every pin on both lines
   uses. The next F7 would drop `art` and `note`, and with them the art staging of `350c388e2`. And `pinFaults`
   faults `pin.moved` for any stage but F7 whose diff touches a pin, so a lane whose diff carries Codex's pins may be
   refused at its stage end (*inferred*; not run).
6. **The Beast cannot be joined file by file.** Codex's Beast is the v0.5 pen game with a client, 3D and a pin. The
   trunk's is a cage mechanic with no client. Taking both trees breaks one of them. The shelf keeps serving
   `d6710594b` whatever the head holds, so the head may take the trunk's cage and leave Codex's client to the pinned
   commit. That leaves the cage without the 3D stage Codex built, which BRIEF 5.35 asks for.
7. **A 3D stage under the harness's screen checks.** With `renderer` set, the fight's figures are three.js models, not
   the art run's finals. Checks that read the stage (`screen.wired`, the staging reader, `__yard.stage()`) were built
   on the standard stage (*inferred*; not run).
8. **Her Mark's skin choice.** Codex took out the LOOK setting and `?skin=`; the client now always draws skin B.
   The trunk's `gfx/input/skins.spec.ts` ("the LOOK setting switches the skin and keeps it across a reload"), the
   README, `e2e/palette.ts` and the gfx server's `YARD_E2E_SKIN` still use them, so that spec will fail after the join
   unless one side gives way (*inferred*; not run).
9. **Her Mark's tuning stays off the shelf.** Its pin `6add46fc4` is the old one-tuning build with Codex's
   presentation on top. The trunk's later Her Mark tuning reaches players only when the pin moves.
10. **Words.** Codex's player-facing lines (the keyword tooltips, "Choose a starting card", the endings, the King's
    Miners) were written on Codex's line at the owner's ask. The trunk's block world words tests hold the old lines
    (`test/words.test.tsx` conflicts), and the joined lines still have to pass `docs/yard/harness/WORDS.md`.
11. **Mothlight joins as a fifth game the harness never ran.** No ledger, no stages, no audio, no wiki. Its
    README notes two `harness/test/runs.test.ts` assertions that failed on extra local recordings.
