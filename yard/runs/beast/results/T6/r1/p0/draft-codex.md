# T6 r1 p0 draft-codex: report

The seat ran one draft by another model family. It did not write the draft and does not judge it.

## The draft

- **Document:** `docs/yard/beast/style/draft-codex.md` (280 lines) in the graphics lane.
- **Art run:** `art-runs/yard-beast/style/draft-codex/`: 46 finals with mattes and raws, 10 composed screens with
  figure masks, 4 contact sheets, `compose.py`, measures, `NOTES.md`.
- **Models:** `yard/games/beast/art/built/draft-codex/`: `look.json`, `palette.vox`, 7 figures and 21 props.
- **Treatment, as the draft names it:** *Cold Porcelain*. Its dominant hue is cobalt blue. Its light is white light
  reflected sideways off tile, fog and wet concrete. Lemon is on the Beast's chalk and props only.
- **Built, not painted.** All pictures come from `pnpm art:build`. Pillow draws the fire plan, home furnishings, item
  icons, card frames, intents, status chips and light spill. The draft made no call to the image tool, so it used
  nothing from the image plan.
- **Screens:** three fights (Deep Cells, Offices, Yard), the run's fire plan and the home, each at 1024x768 and
  2560x1440. As the draft reports, every screen has 0.0% red plus orange and 0.0% near-black. Its dominant hue is
  azure on the fights in the Deep Cells and the Offices and on the fire plan, and blue on the Yard fight and the home.
- **Gate:** the draft ran `pnpm yard check --stage T6 --game beast --runs` into its own scratch folder.
  `art.hue-spread` and `art.vibrancy-and-busyness` both fail with 0 examined: "beast has no art run on disk".
  `game.json` names no art run until the synthesis, so this gate cannot read any draft yet.

## How it ran

- `codex exec` on gpt-6.2-sol at xhigh, the `codex` block's default and worker. The workspace-write sandbox had the
  network on, `~/.codex` writable and `YARD_IMAGE_LOCK` set to the machine's shared lock. A sandbox probe passed
  before launch. Thread `01a25f85-bcb8-73e0-8eac-dd4f1742773c`. It started at 10:35:29Z and ended on its own at
  10:54:26Z with exit 0: one turn, 52 tool calls.
- The brief as sent is in `run/notes/T6-r1p0-draft-codex.md`. It is the stage text with the rows applied: LN16's
  scratch folder, `--runs`, no lasting process, and the choice between painted and built with its reason; LN12's
  lines; the story's places, cast and screens.
- **Audit, from the rollout:**
  - Codex wrote only in its three paths.
  - It read no sibling draft, no story draft, nothing in `run/briefs`, `notes`, `judged` or `verdicts`, and nothing
    under `results/T6`.
  - Its scratch and its gate verdict stayed in `$TMPDIR/beast-T6-r1-draft-codex`.
  - Its only git command was `status`. It ran no login, logout or `sr`, and read nothing from the web.
  - Nothing it wrote holds an absolute path, and no process of its run was left.
  - One lapse: one unfiltered `git status --untracked-files=all` listed the sibling seats' file names, but not their
    contents. Codex said so in its last message and ran the command again with the siblings excluded.
  - `belongs.py check` on the document, run again here: exit 0.
- This seat's scratch files (brief, launcher, event stream, last message, command list) are in the session
  scratchpad's `beast-T6-r1-draft-codex` folder (LN16).

## Asks filed

- `T6-art-hint` (to harness, `yard/harness/checks/art/run.ts`): with no art block in the manifest, the gate says to
  set `YARD_ART_RUNS`. That cannot help, because `artRuns()` in `tools/art/check/game.ts` returns null before it
  reads the variable. Confirmed by reading the code.

## Done

The brief was written and sent. The draft ran headless to its end, its record was audited, and its outputs were kept
where it wrote them. Nothing was judged.

## Open, worst first

1. No gate reading of this draft: the T6 band checks examined 0 pictures, because `game.json` names no art run until
   the synthesis. The draft's own `pnpm yard art check` runs are its only measures.
2. As the draft reports: the fallback references have no accepted vibrancy, busyness or outline line, so those parts
   read undecided. This is by design until M1 records them on the picked style.
3. As the draft reports: the likeness part found no face on the built Beast or the Porter, so the check does not
   prove one face across pictures.
4. As the draft reports: the full cast, cards, keepsakes and later panels are production work, not made here.
