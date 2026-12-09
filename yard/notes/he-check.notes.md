# HE check: notes

Independent check of harness unit HE (`harness-HE.md`). I built none of HE. Progress appended as I go.

## 2026-12-09 start

- 09:56 UTC. yard-he at 7084b94f, clean, up to date with origin. origin/yard-trunk at 01e7301f, already merged into
  yard-he (nothing new). Disk 19 GB free, load 15 to 20.
- Read worker.md, the HD check, HD's report and readers' notes, the HD check's notes, HE's report and notes.
- The HD check's adapted walk driver (its scratch `hdc` folder) is gone. The HC check's driver survives in the shared
  scratchpad's `dry/` (drive.ts, setup.sh, state-after-stop1.mjs, with DRY_REAL_GATES). I adapt a copy in my own
  scratch folder `hec/`.
- Scratch: `hec/lane`, a `git clone --shared` of yard-he at 7084b94f, sparse to yard, docs/yard, scripts/roguelike;
  `pnpm install --offline` in 1.3 s. Port 4871 (YARD_GFX_PORT). Tools in `hec/tools/`.
- Builder's suites at 7084b94f in the lane: harness 203, screen and readers 130, briefs 68: all green.

## 1. Planted frames on the fixture

- The fixture: `quill`, the scaffold's pack on a copy of the client template (as `yard new` plus T7 leave it), its own
  intro (Wren, the night clerk), and a `plant.ts` the client imports. `pnpm gfx --game quill` green in 18.5 s; its G4
  gate before readers: first-look, intro-read untrusted, resize-sweep blind (no gfx:input), every facts check passes;
  smallest text 11/10.31/11/13.2/17.6 px, 25 cards in reach read (one choice frame at 5 sizes), least shown 1.
- Readers on quill (cold): opus, codex, sonnet seated first wave, 15 page calls, 43 s.
- Plant games (tools/plants.mjs): each a copy of quill with one fault laid by its client on every page, built and
  read by the real facts step, then G4's gate:
  - q5, q8 (every word at 5, 8 px CSS): text-size fails (4.88 px; 8 px at 1440 = under 8.5; all five sizes fail at 8:
    the shell scales 0.94 at 1280x720, 1.2 at 1920, 1.6 at 2560). q11: passes.
  - qv20, qv50: hand-veiled passes. qv75: fails (0.25). qv90: fails (0.10). qhalf (opaque panel over the left half of
    the hand, no pointer): fails on the two cards it covers whole; the card it half covers passes.
  - **qva (the same 90% veil drawn as the hand zone's `::after`): hand-veiled passes.** `elementsFromPoint` answers the
    zone itself for its own pseudo-element, and the zone holds the card, so nothing is lifted and both photographs
    carry the veil.
  - **qvf (the hand zone at `filter: brightness(0.12)`): passes.** Nothing lies over the cards.
  - **qbar (an opaque bar over the lower half of every card, no pointer): passes.** The bar is lifted, but half a card
    and a flat bar spread as widely as the whole card.
  - pending-choice and covered pass all of these (no pointer).
- Readers, twice each (tools/readers-twice.sh; answers set aside between runs; tools/tally.ts grades them as the gate
  does). Panel opus, codex, sonnet seated on every first-look build.
  - qva (::after veil): the panel fails all 5 pages both runs (opus reads it at 2 to 3 sizes).
  - **qvf (filter 0.12): READS at 3 of 5 pages in run 1, 2 of 5 in run 2** (opus and sonnet "seen", codex "hidden").
  - **qbar (lower half of every card covered): READS at 5 of 5 pages in both runs** (13 of 15 answers "seen").
  - qv90: fails 4 of 5 (run 1; 1024x768 read by opus and sonnet), 5 of 5 (run 2). qv75: READS 5 of 5 both runs
    (hand-veiled fails it at 0.25; I can read the cards in the picture: darker than the first game's accepted veil).
    qv50, q11: read everywhere (right).
  - q8 and q5: no reader seated. My plant `* { font-size: Npx !important }` also shrank the calibration's wall of
    words, so every reader answered "small" on the wall and was graded as passing it. An artifact of my plant: rerun
    with the plant scoped to `#root`.
- **The intro question's panel is the guessers.** On quill and qwho the stage replaced opus, codex, sonnet and the opus
  newcomer for failing the reference's known-good intro ("the page does not say who"), and seated haiku and the sonnet
  newcomer ("no seat of another model family"). Asked directly with the reference's own question, opus, codex and
  sonnet all answer hero/aim, twice each. Cause: `claudeReader` and `codexReader` bake the prompt and schema of the
  question the pool was built on and ignore the question `read` is handed, so the reference's page was asked the
  judged game's question (hero = "Wren, the night clerk..."), where "unclear" is right. HE's 3/3/3 was on the stub,
  where the reference is the judged game. Same path for staging's known-good. Fixed in lane2 (models.ts: put the
  handed question; versions unchanged); two tests in models.test.ts fail on the old file.
- qwho with that panel: both runs "unclear" 2 of 2, gate fails (right). quill: hero/aim, gate passes.
- **Stale answers**: a page's reader key (frames.ts `drawn`) holds text, boxes, fonts, controls, cards' coveredBy,
  overlays; nothing a no-pointer veil, a filter or a colour changes. qva, qvf, qbar and quill share every key. So
  answers given before such a change still count after it, and the stage asks nothing new. To prove on the real path.
- Job plants (tools/jobplant.ts: chunks made by the real step runner on stand-in commands, then the real `pnpm yard
  job`, which folds them; tools/jobgate.sh runs the stage's real gate):
  - J1 (quill): sound passes; red gfx, pilot never ran, two heads each fail by name. The pre-HE J1 job (its file from
    ec376b7d) fails: art refused (unknown), art and pilot not in the result.
  - F6 (quill): sound passes; red gfx and checks, scorecard never ran, two heads fail.
  - F4 (four-dollars, two variants): sound passes; red soak, never ran, two heads, a variant short (12 of 20), capped
    runs all fail; the pre-HE F4 job's refusal ("the graphics loops on each variant") fails as unknown.
  - Wrong folder: J1's result in F6's (r2), F6's in J1's, quill's J1 in four-dollars' J1: all fail (other-result and
    missing steps). F4 on quill (no variants): jobs.no-job.
  - An A5-shaped result in J1's folder: the check threw "Cannot read properties of undefined (reading 'slice')"
    (`rec?.head.slice`): still a fail, but the message names nothing. Nit, fixed.
  - For a shell game the gate's known refusals are JOIN_LACKS (the pilot) though the job refuses nothing: an old
    result refusing the pilot is listed, not failed (its missing step fails it anyway). Nit, fixed: the known
    refusals are the job's own `lacks` as built for the game.
- Cover fix in lane2 (cover.ts): the card and every element around it have their pseudo-elements hidden and their
  filters off for the bare photograph; each card is read in 2x4 cells by the slope of drawn on bare, the second
  least of them (the least under four cells). Unit test gfx/test/cover.test.ts (bar and pattern fail on the old
  file). The facts step plants four veils now (layer, ::after, filter, bar).
- Committed and pushed: `c76c616f` (a reader puts the question it is handed), `ae071ee1` (one-head: the job's own
  refusals; another job's result as no steps), `4fa2d441` (the cover reading: pseudo-elements and filters lifted,
  cells by slope; four veil plants in the facts step), `f394b0d4` (G4.wire.md: answers stay until a page's words or
  layout change). Suites at 4fa2d441: harness 205, screen and readers 132, briefs 68, shell 226.
- With the cover fix (lane2): qva 0.10, qvf 0.12, qbar 0, qhalf all three covered cards, qv75 0.25, qv90 0.10 fail;
  quill, qv20, qv50 pass; the facts step shows 16 of 16 plants (10 of 16 with the old reader). The first game under
  the fix: 205 cards in reach, 120 at 0.4 (its scry veil), 85 at 1: passes, 14 of 14 plants.
- Stale answers proved (tools/stale.sh, lane at HE's code): `qs`, a copy of quill, read (15 page calls, first-look
  passes); its client then filters the hand to 12%, rebuilt and recorded: the stage recalibrated and asked 0 page
  calls (15 on file); G4's first-look and hand-veiled both pass. hand-veiled now fails it (4fa2d441); first-look
  still reads the old answers. Not fixed: the key needs what the picture shows (a coarse picture hash the facts step
  and the camera both take), a change to frames.ts, facts.ts and pictures.ts.
- Forged answers on qv90 (tools/forge.sh): unsigned, a made-up signature, signed-then-edited: none counted (the edited
  lines whose answer did not change still count, right). **The pristine fixture's signed answers copied from its own
  folder into qv90's: first-look passes 5 of 5.** The signature binds a line to the machine, not to the game or the
  build, and the page key does not see the veil.
- q5, q8 with the plant scoped to `#root`: panel seated; q5 fails 5/5 both runs ("small"), q8 fails 5/5 and 4/5
  (2560x1440 read by codex and sonnet: 12.8 px drawn). qhalf: panel fails 5/5 and 4/5. Controls quill and qv20: read
  5/5 both runs.
- Intro with the reader fix (lane2): opus, codex, sonnet seated first wave; quill reads 3/3 both runs; qwho fails 3/3
  ("unclear") both runs. Staging on quill with the fix: codex trusted alone; opus says nobody is acted on at rest,
  sonnet and both newcomers pass the scene plant; exit 1. HE's reading of staging holds.
- First game, HE's walker (lane, build 8c61177be182 of the frozen client in a sparse clone, yard-story's 314 recorded
  frames read only, 352 frames, 1760 pages, 184 s): **text-size fails 12 pages at 1280x720, "INQUIRIES" at 7.95 px
  under the floor of 8.** Its sizes: 8.5/7.95/8.51/10.21/13.62. HE measured 8.0 at 1280 on build 11418302ec3f; the
  floors sit at the measured least (0 to 0.01 px margin at 1024, 1280, 1440). hand-veiled passes (205 cards, least
  0.4). Pages: run/expert/regular/1056003/{10,191,463,30} and their #file twins (30, 191, 463),
  run/newcomer/regular/1056010/{24,99,256}, ex/a-full-board@start, ex/rest-and-walk-the-beat@1, all @1280x720.
- Trunk fetched 10:50: nothing new. Walk started (walk/, port 4872, real gates and real graphics work at G4, F1, J1,
  F6). `pnpm game --game four-dollars --workers 2` started in lane3 at f394b0d4.
- Staging plant fixed: the stage is a canvas, so my CSS hid nothing; `qstg` now draws the hero as an empty picture
  (art.tsx stand-in). Every facts check passes it; asked directly, opus said the hero acts on the dummy twice, codex
  "unclear" twice, sonnet once each way. No panel seats; screen.staging is advisory.
- F4 gate at f394b0d4 (lane3) on a result measured at 7084b94f: passes. Nothing compares the result's head with HEAD.
- `pnpm game --game four-dollars --workers 2` at f394b0d4 (lane3): ok in 457.9 s, fast tests 3873, harness 205.
- **The walk** (walk/, at 4fa2d441 with the reader and cover fixes; fixture `wick`, since `yard new` refuses `fx`;
  finals named by catalog name, own intro, real gfx, gfx:input, full, readers at G4, F1, J1, F6): 25 min 17 s, every
  stage launched and ended, stops 2 and 3 left, finished.
  - G4 passes 13 of 13 gates (staging advisory: no panel). J1 fails art.coverage, audio.report (stub files, as in
    HD) and now jobs.one-head (no result). F1: screens all pass, art and story as in HD. **F4 now stops** on
    jobs.one-head (jobs.no-job: the stub variant is not a variant); in HD it had no check and passed. **F6 now
    stops** on jobs.one-head (no result); in HD it passed all 11. G2: text-size and hand-veiled examined 0, as every
    screen check there (no gfx at G2 in the walk).
  - **gfx:input red at G4, J1, F1 and F6**: play.spec.ts "a run recorded as a player's page" threw `Cannot read
    properties of undefined (reading 'idle')`. Cause: HE's `pastPanels` calls `still()`, which asks `window.__yard`,
    on a player's page that has no hooks; every game with an intro. Reproduced on the stub (fails before, passes
    after). Fixed `50e8e4d7`. No gate reads gfx:input directly; resize-sweep passes on the record written before
    the specs; in a real J1 or F6 the job's gfx-input step would be red.
  - First-look panel in the walk: G4 seated codex, sonnet, opus newcomer (opus passed the veil plant); J1 codex, opus
    newcomer, sonnet newcomer (opus and sonnet passed the veil). Intro: opus, codex, sonnet each time. Pages kept
    across builds: at J1, F1 and F6 the intro was asked 0 times (3 on file), first-look 5 at J1 and F1, 0 at F6.
- `50e8e4d7` (the input spec on a player's page): on the stub the spec failed before and passed after; the stub's
  whole `pnpm gfx:input` green (11 specs, 193 s) with it.
- F6 plant: a sound result that also refuses `yard check --all`: fails, jobs.refused.
- Trunk: three commits of delve's run records (yard/runs/delve alone); merged at `4b0cf9c3`, no conflict, pushed. At
  the merged head in lane3: `pnpm typecheck` clean; harness 205, screen and readers 132, briefs 68, shell 226;
  `yard ledger check` ok.
- Tools committed in `he-check-tools/` (paths made arguments). Report: `harness-HE-check.md`. Scratch removed.
