# T6 r1 p0 draft-codex: report

The seat ran one style draft by another model family, headless, and kept what it wrote. Nothing here judges it.

## The draft

- **Document:** `docs/yard/only-skating/style/draft-codex.md` (348 lines), in the graphics lane.
- **Art run:** `art-runs/yard-only-skating/style/draft-codex/`: 31 painted pictures with provenance, 15 mattes, 3
  code-drawn fight grounds, 40 prompt files, five job files, `compose.py`, 10 composed screens with their masks, 4
  contact sheets (123 MB).
- **Treatment:** *Counterlight*. Lead hue silvered yellow; light a low reflected sidelight, yellow bounce on wet stone,
  iron and brass, under each act's cold haze. Painted, with the fan film's finish (LN267). The eighties (LN271) are kept
  to the zine's hand ink; the fights are painted. The gods' sign is a black-purple fracture with a thin violet edge.
- **Painted:** Scuff (model sheet, idle, attack, hit), Velvet (model sheet, on the rail), the Levy, a Greedygut and an
  Attendant in idle, attack and hit, Wheels, five tricks, two board parts, the intro's city with the Unbending on a
  bridge (LN281), the Cook's sale and the dome seam.
- **Drawn in code:** fight grounds, rails, coping, stash props, the zine's marks, card frames with rarity cuts, plates,
  intents, a wheel-bearing energy meter and a rail-stop end-turn control.
- **Screens** (red plus orange / near-black / dominant hue, as the draft prints them):

| Screen | 1024 x 768 | 2560 x 1440 |
|---|---|---|
| Fight, Holy Ground | 0.2% / 3.2% / yellow | 0.2% / 4.0% / yellow |
| Fight, No Man's Land | 0.4% / 4.3% / yellow | 0.3% / 4.9% / yellow |
| Fight, The Deep End | 0.3% / 3.4% / yellow | 0.2% / 4.2% / yellow |
| The zine, Holy Ground | 0.1% / 0.1% / grey (yellow peak) | 0.1% / 0.2% / grey (yellow peak) |
| Home, the stash | 0.1% / 1.7% / yellow | 0.2% / 2.2% / yellow |

- **Its art check** (fallback references `yard/tools/art/check/references/only-skating.json`): hue spread pass (cast red
  plus orange 4.2%; the cast's top band is orange at 2.7%, yellow 2.2%); vibrancy undecided (chroma 7.7, no floor
  recorded); busyness, screens and outline undecided (no accepted line recorded); consistency pass. The raw batch
  verdict was fail, with three labels outside the catalogue's names; the draft reads them by name in scratch.
- **Likeness:** Scuff's pairs 0.82 to 0.95; Velvet's pairs 0.11 to 0.27.
- **Pictures:** 33 jobs, 2 failed calls (image moderation declined the first two Greedygut motion requests; replaced
  by a ladle striking a pot and a recoil), 5 redos.

## The run

- **Model:** `gpt-6.2-sol` at xhigh. The `codex` block of pstack's `models.json` names `gpt-6.2-sol` as default and
  worker; the operator's swap under an Opus parent maps `gpt-6.2-astra` to `gpt-6.2-sol` at xhigh. codex-cli 0.177.1.
- **Brief:** the stage text with this run's rows applied (LN281 word by word), kept as sent in the seat's scratch
  folder (`codex-brief.md`) and copied into `run/notes/T6-r1p0-draft-codex.md`. It gave codex no seat direction beyond
  the stage's rule for the last seat: its dominant hue none of the research's five directions' leads and its light none
  of theirs, and its look none of the five earlier kept looks. It named the tools (P13), the blind rules on the
  sibling seats' paths, and a scratch folder of its own.
- **Sandbox:** workspace-write rooted at the lane, network on, the seat's scratch, `~/.codex` and the image lock's
  folder writable, `TMPDIR` in the seat's scratch, approval never. A probe before launch passed: a nested own-login
  session answered and declared the image tool.
- **Finish:** thread `01a26fc1-9a35-71c3-afe4-fd238aa99434`, the stream's one thread; `turn.completed` on it, and exit
  0 in a marker carrying the wrapper's own pid (86073). 14:14:48Z to 15:06:54Z, one turn, 106 commands, 40.0 M input
  tokens (39.7 M cached), 100.7 k output. Event stream, error stream, last message and markers are in the seat's
  scratch.
- **Audit, from the stream and the lane:** writes only in its two paths and the seat's scratch; no read of the sibling
  seats' paths, story drafts, `run/briefs`, `notes`, `judged`, `verdicts` or `results/T6`; its run-folder reads were
  `late-notes.md`, `run.json` and the T2 referee's lines 96 to 125 (finding 4 is 102 to 113; codex says so); git only
  `status` on its own pathspecs; no web, no login, logout or `sr`; every batch in the foreground; no process of this
  seat left. `pgrep` was refused inside codex's sandbox, so the machine's image lock ordered its batches.
- **Lane:** `git status` shows only its two paths, untracked. Two git-ignored `.pyc` files under `yard/tools/` appeared
  during the run; codex ran Python with `-B`, and the lane is shared with the other two seats, so they are
  unattributed. Left in place.
- **Rerun here, as facts:** `belongs.py check` on the document, exit 0, no output. No absolute home path or account
  name in the document or the art run's text, JSON and script files.

## The gate

`pnpm yard check --stage T6 --game only-skating`, run with `--runs` in the seat's scratch:

- `art.public-paths` (gate): pass, examined 132 (every seat's JSON under the art run).
- `art.hue-spread` (band): fail, examined 0.
- `art.vibrancy-and-busyness` (band): fail, examined 0.

Both bands read "only-skating names no art run yet: yard/games/only-skating/game.json has no art block, which the
style stage (T6) writes at its synthesis". They read the same before codex started.

## Late notes

As the file stood at the last read: LN257 to LN274 and LN281 to LN283.

| Row | | How |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | Scuff on her board in every picture, on skate ground in all three wartime places |
| LN259 | taken | The Levy drawn with empty sacks |
| LN260 | taken | The Greedyguts drawn with bib, fork and pot; nobody shown eaten |
| LN261 | taken | Chain lifts and roped exhibits for the collector's ground |
| LN262 | taken | The wrapped DON'T offer at the stash, the sold cleaver, the fracture as the debt |
| LN263 | not mine | T3's rule; the fight screens leave a strip for the trick line and the spin toward a 720 |
| LN264 | taken | The 720's motion plan; the owner's line kept to the event |
| LN265 | not mine | The owner's verdict on the setting's maker; given as no reason |
| LN266 | taken | Prompts held to the belongs lists; `belongs.py check` exit 0 on the document, prompts and job files |
| LN267 | taken | The brief carried it as an instruction; the draft states the finish in a still |
| LN268 | taken | No notice on any screen |
| LN269 | taken | A glance cue for each of the fifteen parties; four painted |
| LN270 | taken | Lord Alabaster designed as his own figure, not painted in this batch |
| LN271 | taken | The brief left the choice to the seat; the draft keeps the eighties to the zine's ink |
| LN272 | taken | No Games Workshop picture or design; no artist named in a prompt |
| LN273 | taken | Fifteen party designs listed |
| LN274 | taken | Roles and wants under the game's own names |
| LN281 | taken | The Unbending on the intro's bridge, with none of the listed cues in brief or prompts |
| LN282 | not mine | T7's renaming; the brief kept the Cook's name off every composed screen |
| LN283 | not mine | A4's; Scuff is drawn on her board |

## Done

The seat briefed codex with the stage's task, ran it once, and kept its document and art run in the graphics lane.
It audited the run and wrote notes. It changed no code and judged nothing.

## Open, worst first

1. The cast's top saturated band is orange (2.7%), while every composed screen is yellow-led. The draft names this
   first in its Open list.
2. The cast's mean chroma is 7.7, near the low end of the references' band, with 7.0% strong colour; the owner asked
   for vibrancy. No floor is recorded yet.
3. Velvet's likeness scores are weak (0.11 to 0.27) across his three pictures.
4. The city's large Levy has the weakest outline on its ground; the zine page has party faces at four stops only; two
   pictures touch the canvas edge.
5. Recover and defeat poses, the moving 720, Lord Alabaster, eleven of the fifteen parties and most story pictures are
   not made (later stages).
6. `art.hue-spread` and `art.vibrancy-and-busyness` read nothing until the synthesis writes the game's art block.
