# T6 r4 p0 draft-codex: report

I ran the draft but did not write it. I wrote codex a brief for the same task as mine, ran it once headless, and kept
what it wrote. I judged nothing.

## The draft

- **Document:** `docs/yard/delve/style/draft-codex.md` in the graphics lane. It has 372 lines: the eight parts in the
  stage's order, then "Belongs to the founder", "Carried and dropped", "Decided in your seat" and "Open".
- **Art run:** `art-runs/yard-delve/style/draft-codex/`. It holds `raw/`, `final/`, `matte/`, `screens/` with masks,
  `compose.py`, seven contact sheets, the check's report (`check.txt`, `check.json`), the measures
  (`raw-measures.jsonl`, `final-measures.jsonl`, `screen-measures.jsonl`, `likeness.json`) and `NOTES.md`.
- **Models:** `yard/games/delve/art/built/draft-codex/` (39 files).
- Nothing is committed.
- **Run:** `codex exec` on model `gpt-6.2-sol` at reasoning `xhigh`, with sandbox `workspace-write`, network on and
  the codex home writable for the image tool. It ran once with no follow-up turn: 27 minutes and 72 shell calls,
  ending with its thread's own `task_complete` (thread `01a25eed-e209-7233-ae09-27b88e58c6c4`).
- **Brief:** the full text is in `run/notes/T6-r4p0-draft-codex.md`. It quotes LN48 and its rule. It lists what the
  owner did not fault and points at the story the trunk holds now (*The King Below*). It asks for the asked step and
  one step beyond as one look at two strengths. It names the stage's tools (`art:build`, `codex_image.py`,
  `pnpm yard art check`) and forbids new pipelines. It gives the stage text's eight parts.

Here is what the draft says it made, in its own words:

- **Treatment:** *Fernlight*, "fern green in daylight, with hard raking light on stepped faces and a cooler fill in
  the shadows". Its last message also says: "The measured cast leads blue. The three fights lead blue, cyan and
  violet."
- **Built:** the cast and its poses, the grounds, the house, four card pictures, two relics and two wordless panels.
  **Painted:** none; it called the image tool zero times. **Drawn in code:** the shaft, item glyphs, card frames,
  intent tokens, status chips and the screen furniture.
- **Count:** 46 pictures and 30 composed screens. That is five screens (the three fights, the shaft and the house),
  each at 1024x768, 1440x900 and 2560x1440, at both strengths ("voxel-figures" and "voxel-built"). It made nine
  build passes. It reports none failed, and it redid two clipped portraits, a clipped card and two recover poses.
- **Screens, as it measured them:** red plus orange 0.00% on every screen. Near-black 0.01% to 0.26%. The dominant
  hue is blue for the Long Meadow, cyan for the King's Stair, violet for the Old Country, and emerald for the shaft
  and the house.

## Audit of the run

- **Writes.** Codex wrote only in its three paths. Every other change in the lane is under `style/draft-1/` or
  `style/draft-2/`, and no codex command touched those paths.
- **Blind.** Codex read nothing of draft-1's or draft-2's, and nothing in `run/briefs/`, `run/notes/`, `run/judged/`
  or `run/results/T6/r4/`.
- **Git.** It ran only `git status`.
- **Tools.** It used `pnpm art:build`, `pnpm yard art check` and `measure.py` (`measure` and `likeness`), unchanged.
  It read `codex_image.py` but never ran it. It ran no `codex login`, `codex logout` or `sr`, and fetched nothing
  from the web.
- **Public repository.** I searched every text file it wrote for a home path or an address and found none.
- **Looked at.** I opened one contact sheet only to confirm that the files are this game's pictures. I made no
  judgment of them.
- **Scratch collision (LN60).** Another game's codex draft wrote the same scratch file names in the shared session
  scratchpad at the same time. I took this run's end only from its own process and its own rollout, as LN60 says,
  and renamed my scratch folder to the prefix `delve-T6-r4-`. The draft speaks only of delve.

## Asks filed

- `T6-built-skip` (to harness): `pnpm art:build` skips, without a message, a scene whose name has no finish
  (`rowOfFile` returns null; `tools/art/built/build.ts` lines 149 to 154 and 228 to 231). The draft met it with
  `map.house.scene`. I confirmed it by reading the code. The ask also carries the draft's second report as reported:
  the art check threw ENOENT on a stale stamp while a build replaced a renamed model. I did not reproduce that one.

## Late notes (LN1 to LN60, as the file stood at my last read)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | The treatment came through the stage's brief and the harness's art tools. |
| LN2 | not mine | The turn belongs to T3. |
| LN3 | not mine | The defining mechanic belongs to T3. |
| LN4 | taken | The brief carried the verbs row, and the screens show digging (the shaft), building (the house) and the fights. |
| LN5 | not mine | It is about Four Dollars' animation. |
| LN6 | taken | The brief pointed codex at the research and forbade new web references, and it fetched none. |
| LN7 | taken | The brief held every prompt and model to "Belongs to one game", and the draft's section "Belongs to the founder" lists it. |
| LN8 | not mine | It is the story's, at T2. |
| LN9 | taken | This is the row as LN48 leaves it: colour from sky, water, stone and glow, red plus orange and near-black printed, and terrain drawn in code. |
| LN10 | not mine | It is T3's. |
| LN11 | not mine | It is T1's. |
| LN12 | not mine | It is T2's. The treatment draws T2 r3's story. |
| LN13 | not mine | It is T2's. |
| LN14 | not mine | It is T2's round 2, and T2 r3 replaced it. |
| LN15 | taken | The earlier stage text's parts were kept where the stage text is silent: 1440x900 beside the grid's sizes, contact sheets, and the measures beside the references. |
| LN16 | taken | The brief carried a world of blocks, more than one hue a screen, places differing in hue, a warm accent only and measured screens. Item 4's placeholder rule is gone, because the mechanic exists now. Item 5's third treatment is this seat's. |
| LN17 | taken | The stage ran through the harness's brief and tools, headless. |
| LN18 | not mine | It is the synthesis's: game.json, poses.json, plants and the stop page's screens. |
| LN19 | not mine | It is T3's. |
| LN20 | not mine | It is T3's. |
| LN21 | taken | Codex made each choice itself, and its "Decided in your seat" says how to overrule each one. |
| LN22 | taken | The brief named the plan's end. The draft spent nothing from the image plan. |
| LN23 | not mine | It is T4's. |
| LN24 | not mine | It is T4's. |
| LN25 | not mine | It is T7's. |
| LN26 | not mine | It is T4's. |
| LN27 | not mine | It is T5's. |
| LN28 | not mine | A1 builds the run layer. The run screen is drawn from the story's. |
| LN29 | not mine | It is A2's. |
| LN30 | not mine | It is A3's. |
| LN31 | not mine | It is T7's. |
| LN32 | not mine | It is T5's. |
| LN33 | not mine | It is T7's. |
| LN34 | taken | The brief held the screens' words to WORDS.md, and the screens carry few words. |
| LN35 | not mine | It is T5's. |
| LN36 | not mine | It is A1's. |
| LN37 | not mine | It is T7's client work. |
| LN38 | not mine | It is A1's. |
| LN39 | not mine | It is T7's. |
| LN40 | not mine | It is A1's. |
| LN41 | not mine | It is A4's. |
| LN42 | not mine | It is A2's. |
| LN43 | not mine | It is A2's. The screens keep an unread intent. |
| LN44 | not mine | It is A3's. |
| LN45 | not mine | It is A4's. |
| LN46 | taken | The rule is A1's. For the look, the run screen shows three ways on, the shut rock and a harder way marked with its pay, as the brief asked. |
| LN47 | not mine | Painting the intro is G1's. The stage's two panels are wordless. |
| LN48 | taken | It is why this round runs. The figures and the world are built of cubes, at the asked step and one beyond. |
| LN49 | not mine | It is T7's. |
| LN50 | not mine | It is T3's. |
| LN51 | not mine | It is T3's and A3's. |
| LN52 | not mine | It is T3's and A2's. |
| LN53 | not mine | It is T3's and A1's. |
| LN54 | not mine | It is A4's. |
| LN55 | not mine | It is A1's. |
| LN56 | not mine | It is A2's. |
| LN57 | not mine | It is T4's. |
| LN58 | not mine | It is A3's. |
| LN59 | not mine | It is A2's. |
| LN60 | taken | I read the run's end from its own process and rollout only, and my scratch files carry the prefix `delve-T6-r4-`. |

## Done

- I wrote the brief and ran codex once. It produced one complete treatment, *Fernlight*: a document, 46 built
  pictures, 30 composed screens at two strengths and three sizes, its measures and its models.
- I audited the run's writes, blindness, git use, tool use and public-repository hygiene, and found no breach.
- I filed ask `T6-built-skip` to the harness.

## Open

- These are the draft's Open list, in its own order. I judged none of them:
  1. The check's full-catalog coverage reports 59 enemy-pose and place keys missing. The draft calls its T6 set
     complete.
  2. The likeness detector finds no face box for the King.
  3. The build skips unnamed scenes, and the check can throw on a stale stamp (ask `T6-built-skip`).
  4. Live skin wiring, animation playback and the eight-block, ten-card layout.
- The draft painted no pictures, so its prompt blocks are untested with the image tool. That is a fact for the
  judges, not a finding.
