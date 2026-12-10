# T6 r2 p0 draft-codex: report

The seat ran one draft by another model family. It did not write the draft and does not judge it.

## The draft

- **Document:** `docs/yard/beast/style/draft-codex.md` (238 lines) in the graphics lane.
- **Art run:** `art-runs/yard-beast/style/draft-codex/`: 41 kept finals with raws and mattes, 12 composed screens
  with figure masks, 3 contact sheets, `compose.py`, measures, `NOTES.md`.
- **Models:** `yard/games/beast/art/built/draft-codex/`: `look.json`, `palette.vox`, figures, props and scenes.
- **Treatment, as the draft names it:** *Night Wash*. Its dominant hue is night blue. Its light is low white floor
  strips and wide, grazing floodlights, with a cool return off tile and wet concrete. The Beast keeps a pink chalk of
  his own.
- **Built, not painted.** Every picture comes from `pnpm art:build`. Pillow draws terrain, cages, card frames, icons,
  the video frame and its controls, and the floor's plan. The draft made no call to the image tool, so it used
  nothing from the image plan.
- **Screens,** each at 2560 x 1440 and 1024 x 768: a fight in the Deep Cells, the Offices and the Yard; the floor's
  plan; home; and a stairwell exchange with an old thing (LN19). As the draft reports, red plus orange is at most
  0.03% and near-black at most 0.54% on every screen. The dominant hue is yellow on the Deep Cells and the stairwell,
  blue on the Offices and the Yard, violet on the plan and emerald on home.
- **The owner's examples, as built:** the end-turn control is a plain play triangle that says End turn on its face,
  with a dated comment at `compose.py:426` (LN17). The frame wraps a watched video, with a dated comment at
  `compose.py:139` (LN18).
- **Carried from the kept style, as the draft lists it:** the big head with no horns, teal-adjacent room materials,
  his own pink chalk, the cage's broad opening, intents and health above and below the figures, rarity read by
  shape, comic shots far and dread close. **Dropped:** gloss's flat cyan ceiling light, the painted finish, the plum
  fur and sea-green suit, the third keepsake and the extra sample enemy. Its reasons are in its "Carried and dropped".
- **Gate:** the draft ran `pnpm yard check --stage T6 --game beast --runs` into its own scratch folder.
  `art.hue-spread` passed (examined 19) and `art.vibrancy-and-busyness` passed (examined 23). Both read the kept
  `gloss` finals that `game.json` names, not this draft. The draft's own `pnpm yard art check` passed on its finals
  and on all twelve screens, with all 26 figure outlines.

## How it ran

- `codex exec` on gpt-6.2-sol at xhigh, the `codex` block's default and worker. The sandbox was workspace-write with
  the network on, `~/.codex` and the seat's scratch folder writable, `YARD_IMAGE_LOCK` set to the machine's shared
  lock and `YARD_SEAT_SCRATCH` set to the seat's work folder. A sandbox probe (`codex sandbox`, no model) passed
  before launch.
- Thread `01a26081-5989-7012-8e2a-14cd0f4c31d5`, process 61646. It started at 15:10:19Z and ended on its own at
  15:32:00Z with exit 0. The exit marker carries that pid, and the thread's own stream ends in one
  `turn.completed`. One turn, 59 shell commands.
- The brief as sent is in `run/notes/T6-r2p0-draft-codex.md`. It is the stage text with the rows applied. It adds
  LN17 to LN25 and the round-4 story's frame, plan and fear. It names the kept `gloss` as what is replaced, not a
  base. It gives the direction rule for the last seat: neither gloss's hue and light nor one of `look.md`'s five.
- **Audit, from the stream:**
  - Codex wrote only in its three paths. With the sibling drafts excluded, the lane's status shows changes there
    alone. It removed round 1's 200 files with `rm`, as briefed; round 1 stays in git at the lane's HEAD.
  - It read no sibling draft. Its two `git status` runs passed exclusion pathspecs for them. It read no story draft,
    nothing in `run/briefs`, `notes`, `judged`, `verdicts` or `results/T6/r2`, and of `results/T6/r1` only
    `synthesis.md`.
  - Its git use was read-only. It ran no login, logout or `sr`, and started no image session, so it wrote no
    provenance files.
  - Nothing it wrote holds an absolute path or an account name, and no process of its run is left.
  - `belongs.py check` and `entries.py check` on the document, run again here: exit 0.
- This seat's scratch files (brief, launcher, probe, audit script, event stream, stderr, start and exit markers,
  last message, and codex's own work folder) are in the seat's scratch folder from `pnpm yard stage scratch`.

## Asks filed

None.

## Done

The brief was written and sent. The draft ran headless to its end, its record was audited, and its outputs were kept
where it wrote them. Nothing was judged.

## Open, worst first

1. As the draft reports: the art check's likeness part found no face on the built Beast or the Porter, so one face
   across pictures rests on shared model geometry and the contact sheets, not on the check.
2. The T6 gate reads the kept style that `game.json` names, so no gate reading covers this draft. Its own
   `pnpm yard art check` runs are its measures.
3. As the draft reports: the cast exceeds the advisory hue margin in six bands (lime, green, emerald, azure, blue and
   violet).
4. As the draft reports: cage timing and persistence on the live stage, accessible controls, and placement on the
   live hand and map are T7's to check.
5. As the draft reports: an opaque panel final from the build fills its auxiliary pass's alpha with black. The draft
   composed from the raw pass. This seat did not confirm it as a tool defect.
6. As the draft reports: the full roster, production animation and the credits are later work. This draft holds a
   sample.
