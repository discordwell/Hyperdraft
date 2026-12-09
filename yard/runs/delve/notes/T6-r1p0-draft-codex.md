# T6 r1 p0 draft-codex: notes

- Started. Lane folder: yard-trunk-lanes/graphics. No notes file before this one. Late notes LN1-LN15 read at start.
- Task: write codex a brief stating the style draft task (LN15 defines it; draft-codex takes its own treatment, differing from draft-1 (B, deep blue print) and draft-2 (A, sea-glass and stone tabletop) in dominant hue and light), run `codex exec` headless on the model the codex block of pstack models.json names, keep its output as the draft. Judge nothing.
- One open ask to graphics: T1-art-poses (art check's coverage should count idle, attack, hit for delve). It is about yard/tools/art/check (the harness-adjacent tool), not this draft's paths; LN15 already asks the draft for idle, attack and hit.
- Late notes re-read: LN1-LN15, unchanged.
- Model: codex block of pstack models.json names default/worker gpt-6.2-sol, strongest gpt-6.2-astra; the operator's swap under an Opus parent maps astra to sol @xhigh. Chose gpt-6.2-sol at xhigh, as T2's draft-codex did. Smoke test through the pool answered.
- The image tool runs `codex local exec` (the owner's own login) as a child. Under Codex's workspace-write seatbelt that child needs the network and a writable ~/.codex. Checked with `codex sandbox`: ~/.codex is blocked by default and writable with it added; a nested own-login session under that sandbox answered and declared the image tool. So the run uses workspace-write + network + --add-dir ~/.codex, not the bypass flag.
- The lane's run/ copy is stale (5 late notes): the brief points Codex at the trunk's run folder.
- Paths for the draft (LN15 outranks the brief's path rule): lane art-runs/yard-delve/style/draft-codex/ and docs/yard/delve/style/draft-codex.md. Neither folder existed at start. art-runs/yard-delve is in the lane's sparse cone and under LFS in .gitattributes.
- LN15 item 4 is read as: a fight in each act's place (three), the cross-section, and one home screen, each at both sizes (the inclusive reading).
- 2026-12-08T09:23:48Z Brief written; codex run 1 starting. The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Style for `delve`: draft-codex

You make one treatment for stage T6 (style) of the game `delve`, round 1. The game is *The Buried Sun*. Three
drafts work at the same time, each a different treatment; judges rank them; a synthesis picks one and writes the
style packet. You are `draft-codex`. Commit to one treatment. Do not hedge between several.

## Where you are

- Your working root (`.`) is the graphics lane's checkout of the repository. Every relative path below is from it.
  Commands run in `./yard` when they are `pnpm` commands.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/delve/`. Read it there, not in
  your working root: the copy under `./yard/runs/delve/` is out of date.
- You write only these two paths, and make their folders:
  - `art-runs/yard-delve/style/draft-codex/`: everything the treatment makes (job files, pictures, mattes, the
    parts drawn in code, the composing script, the composed screens, the measures, contact sheets).
  - `docs/yard/delve/style/draft-codex.md`: the treatment's document.
  Write nothing else in the repository: no game code, no `game.json`, no references file under
  `yard/tools/art/check/references/` (that is the synthesis's and the harness's), no change to any tool. Scratch
  files go under `$TMPDIR` and nowhere else.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, push). Reading with
  git (`log`, `show`, `grep`, `ls-files`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser) and send no message to
  anyone. Ask nobody anything: make each choice and say why in the document.
- The network is on for the image tool. Fetch no new references from the web: the references are measured.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path in your
  document or scripts. The image tool's own provenance files (`<picture>.png.json`) are the tool's output: keep them
  as the tool writes them.

## Blind

The other two drafts write into `art-runs/yard-delve/style/` and `docs/yard/delve/style/` while you work. Open,
list and search nothing there but your own folder and file, and exclude both folders from every repository-wide
search. Do not read `run/briefs/`, `run/notes/`, `run/results/T6/`, `run/judged/` or `run/verdicts/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> A block-world roguelike deckbuilder in three acts: dig, craft, survive the night and go deeper. The owner's
> words: themed around Minecraft. It is an original world in every name, creature and picture.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now and again
before you finish. Its rows outrank this brief where the two differ. Rows placed `T6` are this stage's own: LN9 and
LN15. LN15 is the stage text: it says what a style draft is, and it is your task. LN7 (nothing of the founder's
look) binds every picture. The other rows frame the game or belong to other stages.

The owner's line this stage carries: the picked art style exists before the mechanic is designed. The mechanic
(stage T3) is not designed yet, so the treatment must not depend on how a turn plays.

Owner lines the art rows rest on (from the ledger): the owner loved the vibrancy of the first game's style B ("I
love the vibrancy of B"), disliked busy screens, and said of earlier work "all of your designs are primarily
orange/black".

## Read

- `run/late-notes.md`, every row. LN9 and LN15 word by word.
- `docs/yard/delve/story/synthesis.md`: section "On one page", 3 (Stowe), 4 (the cast), 5 (the world: 5.2 gives each
  place's ground and light, 5.3 the dark and the lights; there is no flame anywhere, and the sun's own gold is an
  accent the story needs, never the lead), 6.1 and 6.2 (the run as a cross-section of tunnels the player digs, and
  the home, the Hanging House), 7.4 (the collectible), 8 (the seams and the ending). `yard/games/delve/bible/story.ts`
  is the same story as data.
- `docs/yard/delve/research/research.md`: findings 7, 13 and 18 in section 1; section 4.2 (the five look
  directions); the list "Belongs to one game" at its end, which every name, prompt and picture is checked against.
- `docs/yard/delve/research/look.md`: all of it. It holds the measured references, the five directions, what an
  image model does with block subjects, and the picture counts.
- `docs/yard/delve/research/references/references.json` (each reference's measures, tagged by direction) and
  `sources.json` beside it.
- `docs/yard/harness/DESIGN.md`: the T6 row of the stage graph (search `| T6 style`), section 7.1 to 7.3 (the art
  checks), and rows L57 and L58.
- `yard/harness/targets.ts`: `art.hue-spread`, `art.hue-margin`, `art.vibrancy`, `art.busyness`. A target's number
  lives there and nowhere else: quote it from there; never write it as your own.
- The first game's style work, as a model of a treatment and of what the image tool does:
  `docs/yard/noir/style/PROBE.md` (transparency, keys, identity across poses, the recipe) and
  `docs/yard/noir/style/packet-B.md` (the style the owner loved; its look is not yours).
- The tools you use, below, from their own help text.

## The tools (use these; build no other pipeline)

- **Pictures:** `python3 yard/tools/art/codex_image.py` only. `gen --prompt ... --out ... [--ref ...]
  [--transparent]` for one; `batch JOBS.json -j 3` for a list. `matte` turns a flat key into alpha. Model sheets
  passed as `--ref` keep one figure the same across poses (PROBE.md). No other image generator, no image tool of
  your own session, no drawing a face in code.
  - The three drafts share this tool and its slots. Before every batch or gen call, run `pgrep -fl codex_image.py`;
    if another draft's job is running, wait until it is not, then run yours.
  - It spends the owner's own ChatGPT plan. Make about twenty-five pictures and redo only what fails to read.
  - A usage limit, or a session with no image tool, is reported in the document and in your last message. Do not
    loop on it.
  - Never run `codex login` or `codex logout`, and never run `sr`.
- **Measures:** `python3 yard/tools/art/check/measure.py measure JOBS.json` (kinds `picture`, `plate`, `figure`,
  `sheet`; read its header) and `measure.py likeness FACES.json` for one face one person. Measure with it
  unchanged.
- **Composing:** one small script of your own, inside your art-run folder, that lays out the screens from your
  pictures and your drawn parts with Pillow. It draws and places; it does not generate or measure.
- A defect you find in a shared tool is written in the document's open list. You do not fix it.

## The task

LN15, in its order. Work it out whole under `art-runs/yard-delve/style/draft-codex/`, with its document at
`docs/yard/delve/style/draft-codex.md`.

**Your treatment.** Draft-1 takes direction B (a print: deep blue inks on cool paper, flat, no cast light). Draft-2
takes direction A (a painted tabletop of sea-glass teal and cyan on lilac-grey stone, soft overcast light). You take
your own: one that differs from both in dominant hue and in light. It may be one of research.md's other directions
or one of your own. It must not be led by orange or by near-black, and the sun's gold stays a small accent. All three
drafts stage the run between fights as direction E's cross-section, since the player digs their own tunnels down.
Name the treatment, its dominant hue and its light in two lines at the top of the document, and say why.

The treatment holds:

1. **The style paragraph and the prompt blocks**, written so the image tool returns one look across pictures. No
   word that pulls one game's look: never blocky, voxel, cube or pixel in a prompt. Creatures by silhouette, never
   by cube counts, and none built from boxes (LN9).
2. **About twenty-five pictures**, all through `codex_image.py`: Wren in idle, attack and hit; Stowe; one enemy for
   each act in idle, attack and hit; a bystander; four card pictures across the three places; two relics; the
   intro's well with the splinter; one cutscene panel. Model sheets for Wren, Stowe and the enemies count toward
   the twenty-five. Keep every job file, so each picture can be made again.
3. **Drawn in code, not generated:** terrain, ground, item icons, card frames, intent tokens and status chips.
4. **Composed screens**, built by your script from the pictures and the drawn parts, each at 1440x900 and at
   1024x768: a fight in each act's place (three), with figures standing where a fight stands them, intents as a
   symbol and a number, and a hand of cards with a rarity convention on the frame; the run's cross-section; and one
   screen of the home.
5. **Measures** for every picture and each composed screen, with `measure.py`: red plus orange (and brown, tan and
   vivid orange beside it), near-black, dominant hue, chroma, and edge share in the figure band. Print them beside
   your treatment's own references from `references.json` (name which references are yours and why), and beside the
   first game's two discarded palettes as research finding 18 gives them. A treatment led by orange or by
   near-black fails, and so does one whose figures lose their outline on their ground.
6. **One face, one person:** Wren and Stowe recognisable across their pictures, with `measure.py likeness` run on
   them and its result printed.
7. **The pose plan for motion** from the start: idle, attack with a contact frame where a weapon is raised, hit,
   recover, defeat. Say how each pose is made and kept on model.
8. **Cost:** what the treatment costs at the full count of pictures (look.md's counts), from the time and redos
   this batch took, and what the image tool did badly.

Open every picture with your image viewer and look at it. A prompt is not evidence. Put contact sheets in your
art-run folder so a judge sees the whole batch at once.

The judges rank by eye first (does it look like its own game and like no existing one; would the owner, who loved
vibrancy and disliked busy and orange-on-black, want to play it), then by the measures, then by cost.

## The document

`docs/yard/delve/style/draft-codex.md`, with headings for the eight parts above in that order. Then a section
**Decided in your seat**: each choice you made where the owner might have been asked, with the alternative. Then
**Open**, worst first. Link pictures and screens by their paths in the art-run folder.

## Writing

Write plainly: short sentences, the result and not the story of finding it.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the document's path and
the art-run folder; the treatment, its dominant hue and its light; pictures made, failed and redone; the composed
screens' red plus orange, near-black and dominant hue; every late-note row id with how your treatment takes it or
why it is not the treatment's; and what you leave open, worst first.
````
- 2026-12-08T09:23:56Z Codex run 1 thread 01a254f7-6c21-7432-b2c2-4d89535cacb2 started (gpt-6.2-sol, xhigh, workspace-write + network + ~/.codex writable). Event stream and last message kept in the session scratchpad, outside the repo.
- 2026-12-08T09:24:40Z The harness demanded this seat's result while run 1 was still reading inputs (15 commands, no picture, document: none). Report written as not done; the run stops with this seat. Late notes re-read: LN1-LN15.
