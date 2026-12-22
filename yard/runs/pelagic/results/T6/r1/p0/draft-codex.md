# T6 r1 p0: draft-codex

This draft was made by another model family, run headless with `codex exec`. This seat wrote the brief, ran it, opened
every render and sent the faults it saw back once (LN2037). It did not judge the treatment against the other drafts.

## The draft

- **Direction:** rose mother-of-pearl. The figures have ivory highlights, cool mint rims and pink light reflected from
  below. Each depth has its own ground: The Blue is emerald-led water with falling sun, The Sparks is a violet column
  lit by mint and pink jellies, and The Bottom is pale grey-lilac silt with sulphur-yellow chimney light. Maren stays
  rose in every depth. Codex chose this direction. The brief said A (lime) and E (engraved grey) were taken, and
  barred any look led by blue, cyan, azure, orange or near-black.
- **Code:** `yard/games/pelagic/art/look/draft-codex/`. There are nine TypeScript files and a `tsconfig.json`, 66 kB, all
  text. The code is a three.js 0.180.0 cast and world built for the shell's cinema route (`makeStage`, `makeTitle`).
  Marks, frames, icons and chips are drawn in code. It contains no binary, texture, font or model file.
- **Renders:** 88 PNGs under `art-runs/yard-pelagic/style/draft-codex/`, each with a JSON sidecar that holds root
  paths only. `.gitignore` keeps the PNGs out of the repository. The renders are:
  - 12 figures, each in idle, attack, hit, recover and defeat; the dead whale has only sink and rest.
  - Five card pictures, at least one for each depth, and the glass bottle.
  - The bare ground of each act.
  - Two scenes: the intro's first picture and *Lights All the Way Down*.
  - Ten composed screens with figure masks, at 1024 x 768 and 2560 x 1440: a fight in each act, the slope page and
    The Gang as home.
- **One command,** run from `yard/`: `node games/pelagic/art/look/draft-codex/render.ts`. It runs headless Chromium
  with software GL and takes one browser slot. Codex reports that three runs gave byte-identical PNGs.
- **Document:** `docs/yard/pelagic/style/draft-codex.md`, 551 lines. Its headings follow the brief in order, and a
  "Round 2" section says what each fault changed.
- **Its readings** (the document's numbers, from the art tools):
  - The ten screens lead rose at 43.6% of saturated pixels, with red plus orange 0.45%, near-black 3.2% and chroma
    23.9.
  - With the top bar and hand masked out, the fights lead emerald (The Blue), violet (The Sparks) and yellow (The
    Bottom).
  - The nearest yard look is The King Below's print at 0.56 for the whole screens. For the fights' world alone it is
    Last Train at 0.38 to 0.41. Both are above the 0.29 of LN2037.
  - A fight under software GL takes 36.5 ms a frame at 1024 x 768 and 54.2 ms at 2560 x 1440.
  - Codex estimates the full catalog of 479 to 489 pictures at about 51 s of rendering.
- **Uncommitted** in the graphics lane. The integrator or the stage's end commits it.

## The run

- **Model:** `gpt-6.3-astra` at reasoning effort `xhigh`, Codex CLI 0.179.0, as LN2036 says. It is the `strongest`
  of the `codex` block in the installed pstack `models.json`.
- **Sandbox:** `workspace-write`, rooted at the lane, with network on and approval never. Two writable roots were
  added: this seat's scratch and the machine's worker-lock folder, where the browser slot of
  `yard/packages/lock/src/browsers.ts` lives.
- **Smoke test** at effort low with the same flags, before the run:
  - WebGL2 rendered on SwiftShader under the slot.
  - `pnpm yard art check --game pelagic` ran.
  - A write under the art run worked and was removed.
- **Round 1:** thread `01a28dec-7903-77e3-9816-82e2e70ca0e1`, 10:50 to 11:26 UTC. It ended on its own with exit 0.
  The exit marker carries the run's own process id, and the stream ends with the thread's `turn.completed`. It ran 153
  commands. Two scratch scripts exited 1 and were rerun.
- **Round 2:** the same thread, resumed, 11:29 to 11:45 UTC, with exit 0. It ran 76 commands, none with a nonzero exit.
- **Error streams:** empty in both rounds.
- **Records:** the brief as sent is in `run/notes/T6-r1p0-draft-codex.md`, with this machine's folders as placeholders.
  The event streams, error streams, last messages and markers are in this seat's scratch folder, outside every
  checkout.

## What the transcript shows

- **Writes:** only the three paths the brief gave, plus this seat's scratch. `git status` shows nothing else of this
  draft's. No git command changed anything.
- **Blind:** no command opened, listed or searched the folders of draft-1 or draft-2. No command read `run/briefs/`,
  `run/notes/`, `run/results/T6/` or `run/verdicts/`.
- **No image tool:** neither `codex_image.py` nor any image route was called, and nothing was downloaded.
- **Checks it ran:**
  - `tsc --noEmit` over its folder: passed.
  - `paths.py fix` on both folders.
  - `pnpm yard art check` on the figures, the screens and the scenes.
- **Cleanup:** no browser or server was left running.

## What this seat saw, and sent back

Every round-1 render was opened: the ten screens at both sizes, the 60 figure poses on contact sheets, the cards, the
bottle, the grounds and the scenes. These faults went back as round 2:

1. The run page was a lattice of round badges across open water, not the slope's wall, and row 1 held an Unknown.
   Synthesis 6.1 to 6.3 asks for the wall, and for three fights in row 1.
2. The whale swam, with attack and hit poses. The story's whale is dead and still. The gang stood on the ledge, not in
   a crevice.
3. Glim's head was the gulper's head.
4. Agnes lost her silhouette in hit and defeat, and Maren's defeat hid her face.
5. Hollis read as a hunting shark.
6. L58: in The Sparks and The Bottom, magenta and rose were both the ground's light and Maren's skin.
7. Part of the screens' rose lead was the bars and hand panel that the shell draws in the game.

Every round-2 render was opened again, and each of the seven was mended as described in the document's "Round 2". The
seat stopped at two of the three rounds: what was still to be seen is a matter of taste, not a fault against the story
or the rows. That is the same pink fans at the margins of every depth, and one sample hand in every fight.

## The art check, as run here

`pnpm yard art check ../art-runs/yard-pelagic/style/draft-codex/screens --game pelagic` printed FAIL:

- **Screens:** UNDECIDED. Pelagic's references record no accepted composed screens.
- **Outline:** UNDECIDED. No outline line is recorded. The weakest figure outline is 29.9, on the home screen.
- **Scenes:** FAIL. No scene readings are recorded.

All three are lines that the pick records (`record.ts`). The harness's fallback references are in use because the
manifest names no style yet. Read whole, the Bottom fight is rose-led (63.6%), because the panels and Maren are in the
reading.

## Done

- Wrote Codex a brief with this seat's task: the stage text with LN2033, LN2037, LN2040, LN2044 and LN2047 applied,
  the stage's rows and lines, the paths, and the blind and browser rules.
- Ran it on the model LN2036 names. Opened every render of both rounds and sent one round of faults back.
- Kept what it wrote as the draft, not edited by this seat.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
- The screen, outline and scene lines wait for the pick to record them.
- The panel colours the screens assume are a proposal for the pick and T7. The shell takes a game's colours as skin
  tokens (`ShellTokens`), so no ask was filed.
