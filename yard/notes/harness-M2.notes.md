# M2 notes: art from the game's tables; the audio picker

2026-12-07. Builder's working notes for BUILD.md wave 4, row M2. Appended as I go.

## Start

- Read: worker.md, BUILD.md 0 and the wave tables (M2's row), DESIGN 7.1 to 7.3 and 7.6 (and 8.1's tools/art row),
  design-generic A.4 (the game folder's `art/` and `audio/`), wave records 1a, 2a, 3a to 3d and new, the owner's late
  notes (art top-up 4's items 5 and 6: unknown pose names and keys no content names must not break the catalog),
  art-topup-4.notes.md and art-topup-5.notes.md on the design branch, delve's look.md and research findings 7 and 13.
- Paths: tools/art/{catalog,scenes,people,packets,jobs}.ts and their tests, tools/audio/**.
- Pending on M2 in rows.json: L37, L38, L39, P14 (defaults) and L47 (`check:gate:audio.report`).

## Baseline

- The trunk's `pnpm art:catalog B` throws before writing anything: `amendments.json: card/elementary is no image this
  catalog makes`. The retune dropped six cards from content (ahead_of_the_story, cold_feet, double_dealing, elementary,
  leap_of_logic, second_opinion) and the catalog refuses any amendment it cannot place. A real bug: a gameplay change
  breaks the art lane's tool. Regression test to come.
- The design branch's tools/art is a strict superset of the trunk's copy: skins.ts (own skins, contact, guard, stagger,
  defeat, recover poses, ENEMY_NAMES), story v2's panels, people and pieces, top-up 4 and 5's rows in acts, people,
  scenes, rows, hub, cuts, finals, amendments and subjects/cards.json.
- Proof set-up (scratchpad, nothing in the worktree): the design copy of tools/art run against the trunk's packages
  (symlinks), with the stale-amendment throw turned into a skip, writes `design-on-w4`. Against catalog/B as it stands:
  565 keys there, 561 here; only in B the six dropped cards, person/old_sandhog and person/trapped_sandhog (the trunk's
  client derives them from the Sandhog's idle, DRAWN_AS_ENEMY); only here sheet/benny_lusk and char/benny_lusk/{idle,
  attack,hit} (the trunk's client has ART_OF empty, so the art would paint Benny Lusk a second face, against top-up 4's
  ENEMY_NAMES); 24 hub keys change kind to the client's "hub".

## Built

- The tool (tools/art), naming no game: `packets.ts` the one packet format (packet B's headings, act lists read from
  them, stage lines and picture closings optional for a game that draws places in code); `jobs.ts` the engine (a
  game's tables give `Picture`s and `Skip`s; it adds status, out paths, refs, amendments) and the card and relic
  grammar; `people.ts` the cast and people grammar (sheet-first and idle-first figures, busts, figures from a face,
  the pose rule); `scenes.ts` places and panels; `catalog.ts` the command, the manifest reads, `GameArt` (a game's
  tables as data) and `tablesFromData`, and `--plan`.
- The first game's tables moved to `yard/games/four-dollars/art/` (tables.ts holds what jobs.ts's switch held; the
  design branch's data files as they stand; the older packets A, C, D's readers; its subjects and amendments).
  finals.ts and finals.test.ts take the design branch's versions with their imports moved; cuts.ts the design's.
- Three row rules for a client that lags the art (rows.ts): the sandhogs' own figures, Benny Lusk shown from Benny
  (ENEMY_NAMES), the hub's own kinds.
- Stale amendments are listed, not fatal (the regression).
- Audio: tools/audio/{events,report,pick}.ts and a table for the first game at yard/games/four-dollars/audio/table.ts.

## Proof

- New tool, style B, the trunk's packages, against catalog/B as it stands: 559 of its 565 keys, each with the same
  prompt, refs, out, size, transparency and file (status aside); the 6 missing are the cards the retune dropped.
  hub.json byte for byte. Styles A, C, D: identical to the design tool run on the trunk's packages but for the three
  row rules.
- Plans: four-dollars 559 pictures (made 559), redo 252, budget 811; delve: scaffold, budget 0, no fallback; anchor
  and probe: content only, every picture waiting for words.
- Audio report on four-dollars: 45 cues, 51 sounds, 136 effect variants rendered and measured in memory, 11 beds
  (sources' hashes and built files' loudness read from the design worktree's build: this checkout has none). PASS.
- Plants, each caught then restored: ENEMY_NAMES rule removed (5 noir tests fail); the old stale-amendment throw
  (1 tool test); the plan counting the scaffold (2); the catalog importing content-noir (2).
- Tests: tools/art 46 (catalog 14, finals 32), games/four-dollars/art 70, tools/audio 9, tools/art/check 14 + 10
  skipped. tsc: tools/art, tools/audio, games/four-dollars/art, games/four-dollars/audio, tools/art/check, harness.
- Baseline at the trunk's head: tools/art's catalog.test.ts failed to load (card/elementary) and finals.test.ts had 1
  failure (heights: benny_lusk); both green now.

## For the integrator

- Scripts: `art:plan` (node tools/art/catalog.ts --plan), `audio:report` (node tools/audio/report.ts), `audio:pick`
  (node tools/audio/pick.ts). `art:catalog` keeps its line; it now takes `--game <id>` and the style is optional.
- typecheck: add `tsc -p tools/audio && tsc -p games/four-dollars/art && tsc -p games/four-dollars/audio`.
- `pnpm game` steps, all under 1.5 s: vitest `--config tools/art/vitest.config.ts catalog.test.ts`, `--config
  games/four-dollars/art/vitest.config.ts`, `--config tools/audio/vitest.config.ts`, and the three tsc lines.
- packages/client (X5's): `test/assets/catalog.test.ts` drops its six tools/art imports and its "the image jobs"
  describe (moved to games/four-dollars/art/art.test.ts); `test/stage/facing.test.ts` imports
  `../../../../games/four-dollars/art/rows.ts`. Until then `tsc -p packages/client` fails on those two files.
- games/four-dollars/game.json: lanes.graphics gains `yard/games/four-dollars/art/**` and `yard/games/four-dollars/audio/**`.
- The ledger: L37 and P14 default at tools/art/codex_image.py, L38 at tools/art/jobs.ts, L39 at tools/art/people.ts,
  L47 check audio.report (with harness/checks/audio/report.check.ts and harness/plants/audio/silent-event.plant.ts,
  each a few lines over tools/audio/report.ts's `audioVerdict`, `AudioCtx.audio` for the plant).
- The design branch's tools/art meets deletions at its next merge: take the trunk's layout and port any rows newer
  than top-up 5 into games/four-dollars/art/. Art top-ups write there from now on.
