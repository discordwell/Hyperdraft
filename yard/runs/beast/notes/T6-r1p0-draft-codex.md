# T6 r1 p0 draft-codex: notes

- 2026-12-10T10:31Z Started. No notes file existed. Lane: yard-trunk-lanes/graphics (branch yard/beast/T6, clean).
- Late notes read at start: LN6-LN16. LN16 (placed T6, added 10:30Z after the brief): per-seat scratch folder named beast-T6-r1-draft-codex; gate check with --runs set to it; no process outliving the seat; painted or built, say which and why it suits comedy in a horror place.
- Task: brief codex with the same task as mine (stage text, as the brief gives it), run it headless on the codex block's model, keep what it writes. Judge nothing.
- Seat direction: the three seat briefs differ only in name and the operating paragraph; none is given a direction. draft-codex is the last seat, so it takes its own, differing from the others in dominant hue and light.
- Model: the codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra; the operator's swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as the T2 codex draft and delve's T6 codex drafts did. codex-cli 0.170.0.
- No open ask to graphics that this stage must close (T1-credits is G1's). No image batch running at start (pgrep empty).
- The story the trunk holds: Everybody Back In (docs/yard/beast/story/synthesis.md; 5.2, 6.1, 6.2, 8, 9, 12 give places, lights, run layer, home, intro, screens and kinds).
- Direction: no seat is given one; look.md's five directions are what the other seats can see, so codex is told its dominant hue and light are none of the five as written, and to say how it differs from each and from the earlier games' kept styles.
- Painted or built: left to codex, as LN16 lets a seat choose; it must say which and why.
- Blind: codex is pointed away from draft-1/draft-2 paths (art-runs style, docs style, art/built) and run/briefs, notes, judged, verdicts, results/T6; told to read only the synthesis in docs/yard/beast/story/.
- Sandbox probe passed (gpt-6.2-sol, workspace-write, network on, --add-dir ~/.codex): codex's TMPDIR is the shared per-user one, $TMPDIR/beast-T6-r1-draft-codex writable, image lock writable with YARD_IMAGE_LOCK set to it explicitly, ~/.codex writable, network reachable, pnpm, node, Pillow and numpy present. The probe's own rm was refused by codex's rules; its one empty probe file sits in that seat folder.
- Scratch for this seat: the session scratchpad's beast-T6-r1-draft-codex folder (LN16). Codex's: $TMPDIR/beast-T6-r1-draft-codex.
- 2026-12-10T10:35:22Z Late notes re-read before launch: LN6-LN16, no new row. Brief written; codex run starting. The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Style for `beast`: draft-codex, round 1

You make one treatment for stage T6 (style) of the game `beast`, round 1. Three drafts work blind and at the same
time, each one treatment. Judges rank them, a referee reads them, and a synthesis picks one and writes the style
packet. You are `draft-codex`. Commit to one treatment. Do not hedge between several.

## Where you are

- Your working root (`.`) is the graphics lane's checkout of the repository. Every relative path below is from it.
  `pnpm` commands run in `./yard`.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/beast/`. Read it there, not in
  your working root: the copy under `./yard/runs/beast/` may be out of date.
- You write only these three paths, and make their folders:
  - `art-runs/yard-beast/style/draft-codex/`: everything the treatment makes (job files, pictures, mattes, renders,
    the parts drawn in code, the composing script, the composed screens, the measures, contact sheets, and your
    progress notes, `NOTES.md`).
  - `docs/yard/beast/style/draft-codex.md`: the treatment's document.
  - `yard/games/beast/art/built/draft-codex/`: your models, if your treatment is built (below).
  Write nothing else in the repository: no game code, no `game.json`, no `style/poses.json`, no references file, no
  packet, no change to any tool.
- Scratch files go in one folder and nowhere else: `$TMPDIR/beast-T6-r1-draft-codex/` (late note LN16: other seats
  run at the same time and must not share a scratch file with you). Run Python with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`, `ls-files`, `status`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, an image tool of your own
  session) and send no message to anyone. Start no browser and no server. Start no process that outlives your run:
  nothing in the background, no `nohup`, no `&`; wait for each command, a batch included, to end (LN16). Ask nobody
  anything: make each choice and say why in the document.
- The network is on for the image tool. Fetch no references from the web: the research has them.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path in your
  document, scripts or notes. The image tool's provenance files (`<picture>.png.json`) are its own output: keep them
  as it writes them.
- Keep `art-runs/yard-beast/style/draft-codex/NOTES.md` as you go: one line at each step (what was made, what
  failed, what is next). If it exists when you start, read it first and carry on from it.

## Blind

The other two drafts write while you work, into `art-runs/yard-beast/style/draft-1/` and `draft-2/`,
`docs/yard/beast/style/draft-1.md` and `draft-2.md`, and `yard/games/beast/art/built/draft-1/` and `draft-2/`. Open,
list and search nothing in those paths, and exclude them from every repository-wide search. Do not read
`run/briefs/`, `run/notes/`, `run/judged/`, `run/verdicts/` or anything under `run/results/T6/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> You are the Beast, a reference to MrBeast, and you are an SCP who lives to put things into cages. SCPs are
> breaching and so are you, but more important than escaping is locking up all the other SCPs and the Foundation:
> lock everything into containment. MrBeast meets SCP, comedy meets horror; your abilities are YouTube MrBeast
> references.

`beast` is the working id. The story stage has run: the game is *Everybody Back In*
(`docs/yard/beast/story/synthesis.md`; the same story as data is `yard/games/beast/bible/story.ts`). The places,
cast, lights, run layer and home you draw are that story's. It is the third game of this yard, after Four Dollars
(orange and red, painted) and delve (block-built, voxel). Its look is neither of theirs.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now, and again
before you finish. Its rows outrank this brief where the two differ. At this brief's writing it holds LN6 to LN16:

- LN16 is this stage's own. Keep every scratch file in `$TMPDIR/beast-T6-r1-draft-codex/`. Run the gate's check with
  `--runs` set to that folder, so no verdict file is left in the lane. Start no process that outlives your run. The
  treatment may be **painted** (the image tool, one batch at a time across all seats, at most three images at once)
  or **built** from models with `pnpm art:build` (it spends nothing from the image plan; the second game's kept style
  is built). Say which, and why it suits a comedy set in a horror place.
- LN12 binds every stage, this one included: (1) a send-up, not a likeness: no real man's name, face, voice, logo,
  channel art or brands, no real product or company names; the jokes are about video formats, which are anyone's;
  (2) SCP material only under the SCP Wiki's licence, and no entry whose picture or likeness is not under it; the
  story uses no real entry at all (synthesis 5.4); (3) the goal is to cage, not to kill; (4) horror is the place and
  the things in it, comedy is how the Beast sees them, and nothing real is mocked.
- LN6, LN7, LN8, LN9, LN10 and LN11 frame the game (the Beast, the cage compulsion and the hundred days, the breach
  in which he locks everything up, MrBeast meets SCP, abilities as video references, comedy against horror). The
  story already holds them; draw that story.
- LN13, LN14 and LN15 belong to other stages. Your treatment must not contradict them.

The owner's taste, from the targets and the research: "I love the vibrancy of B" (`art.vibrancy` in
`yard/harness/targets.ts`); "I just wish it weren't so busy" (`art.busyness`); and of earlier work, "all of your
designs are primarily orange/black" (`docs/yard/beast/research/look.md`, reference R46).

The owner's row for this stage:

- The picked art style exists before the mechanic is designed (L13-style). The mechanic stage comes after you; the
  style does not depend on how a turn plays.

Lines this stage carries:

- Art briefs name the existing tools in `yard/tools/art` and forbid new pipelines (P13).
- Every real defect gets a regression test that fails without its fix (P7). You change no code, so you report a
  defect; you do not fix it.
- A report ends with what was done and what is open, and offers no follow-up automation (P17).

## Read

- `run/late-notes.md`, every row; LN12 and LN16 word by word.
- `yard/harness/stages/T6.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/beast/brief.md` and `yard/games/beast/game.json`.
- `docs/yard/beast/story/synthesis.md`, all of it, and closely: "On one page"; 3 (the Porter); 4 (the cast, and "The
  Beast": no human face, his number blacked out); 5.1 to 5.4 (the Site, the three floors with each one's ground and
  light, the Beast's one bright colour, "comic shots far, dread close", the two voices, what is left out); 6.1 and
  6.2 (the floor's fire plan between fights, and his own block as the home); 8 (the intro's three pictures, the
  seams' cutscenes, the ending, the loss); 9 (the screen list: no screen is drawn through a camera; no viewfinder,
  recording mark or camera feed anywhere); 12 (the built things of a fight, each place's light and dark, the kinds by
  act). Read no other file in `docs/yard/beast/story/`: the synthesis replaced them.
- `docs/yard/beast/research/look.md`: all of it (the measured references, the clash in pictures, the five look
  directions, what it means for T6).
- `docs/yard/beast/research/research.md`: section 4.3 (the look directions), section 7 (what the findings mean for
  T6), and the list "Belongs to one work" at its end; `docs/yard/beast/research/belongs/look.json` and
  `belongs/format.json`.
- `docs/yard/beast/research/references/references.json` and `sources.json` (the measured references).
- `docs/yard/harness/DESIGN.md`: the T6 row of the stage graph (search `| T6 style`) and sections 7.1 to 7.3 (what
  is made for each game, the built route, the art checks).
- `yard/harness/targets.ts`: `art.hue-spread`, `art.hue-margin`, `art.vibrancy`, `art.busyness`, `art.outline`,
  `slots.image-jobs`, and `SIZE_GRID`. A target's number lives there and nowhere else: quote it from there; never
  write it as your own.
- Models of a treatment and of what the tools do (their looks are not yours): delve's kept style,
  `docs/yard/delve/style/packet.md` and `packet-voxel.md`; the first game's `docs/yard/noir/style/PROBE.md`
  (identity across poses with model sheets, transparency, keys) and `docs/yard/noir/style/packet-B.md` (the style the
  owner loved for its vibrancy).
- The tools, from their own headers and help text, below.

## The tools (use these; build no other pipeline)

- **Painted pictures:** `python3 yard/tools/art/codex_image.py` only. `gen --prompt ... --out ... [--ref ...]
  [--transparent]` for one; `batch JOBS.json -j 3` for a list; `matte` turns a flat key into alpha. No other image
  generator, and no face drawn in code.
  - The three drafts share this tool. It holds the machine's image lock (`YARD_IMAGE_LOCK`, already set in your
    environment; leave it as it is) and runs one batch at a time. Before every batch or gen call, also run
    `pgrep -fl codex_image.py`; if another draft's job is running, wait for it to end, then run yours.
  - It spends the owner's own plan. Paint what needs painting, and redo only what fails to read.
  - A usage limit, or a session with no image tool, is reported in the document and in your last message. Do not
    loop on it.
  - Never run `codex login` or `codex logout`, and never run `sr`.
- **Built pictures:** `pnpm art:build` (`yard/tools/art/built/build.ts`). Models are text, in the formats at the
  head of `yard/tools/art/built/model.ts` (a model: colours, parts, boxes, balls, carving, terrain, poses) and
  `yard/tools/art/built/look.ts` (the style's one look: camera, light, keyline; and scenes: a place, a card, a relic,
  a bust, a panel). A worked example is `yard/tools/art/built/example/`. Your models go in
  `yard/games/beast/art/built/draft-codex/`; render them into your folder with
  `pnpm art:build --game beast draft-codex --raw <your folder>/raw --out <your folder>/final` (paths as the command
  takes them from `./yard`). A built picture spends nothing from the image plan. A render of your own models may be
  passed to the image tool as `--ref` to hold a painted picture to a built look.
- **Measures:** `pnpm yard art check <folder> --game beast` (`yard/harness/cmd/art.ts`; its header lists the parts:
  hue, vibrancy, busyness, consistency, likeness and more). The game has no picked style yet, so the check reads the
  harness's fallback references for `beast`; it says which file it read. Run it on your pictures and on your
  screens, unchanged.
- **The gate:** `pnpm yard check --stage T6 --game beast --runs "$TMPDIR/beast-T6-r1-draft-codex"`. It runs the
  stage's registered checks (`art.hue-spread`, `art.vibrancy-and-busyness`). The game names no kept style yet, so it
  may not reach your folder; print what it said either way.
- **Names:** `python3 docs/yard/beast/research/tools/belongs.py check FILE...` on your document and on every prompt
  and job file. Run no other subcommand of it.
- **Composing:** one small script of your own, inside your art-run folder, that lays out the screens from your
  pictures and your drawn parts with Pillow. It draws and places; it does not generate or measure.
- A defect you find in a shared tool goes in the document's Open list, with what you ran and what it did. You do not
  fix it.

## The task

Work one treatment out whole under `art-runs/yard-beast/style/draft-codex/`, with its document at
`docs/yard/beast/style/draft-codex.md`.

**Your direction.** The seats are given no direction. You are the last seat: you take your own, differing from the
others in dominant hue and in light. You cannot see them. What they can see is the research's five look directions
(`look.md`, "Five look directions": studio cyan, institutional green, prize yellow, show rose, the Beast's own camera
in lime), so your dominant hue and your light are not one of those five as written. Name the treatment, its dominant
hue and its light in two lines at the top of the document, and say how it differs from each of the five and from
the two earlier games' kept styles. Take each place's colour from the story's own ground, dark and light (synthesis
5.2 and 12: the Deep Cells' pale green walls and deep green dark under floor strips and stuttering tubes; the
Offices' cream, grey-blue and paper under flat strip light, the brightest act; the Yard's wet concrete and night
blue under white floodlights in rain, pale at first light), and from sky, water, fog and stone. Never let it drift to
orange on black. The Beast's one bright colour is on his things only, never on the ground; the story leaves it to
you, and a lemon yellow must not drift to gold.

**Painted or built.** Choose one, and say in the document why it suits a comedy set in a horror place (LN16). If
built, write at least the hero, an enemy and a fight's ground as models, and say what is built, what is painted and
what is drawn in code. Either way each figure has its own outline, read by silhouette.

A treatment holds:

1. **The style paragraph and the prompt blocks** (or the look and the models, if built), written so the tool returns
   one look across pictures, with no word that pulls one existing game's look. Describe creatures by silhouette.
2. **The pictures**: the hero, the Beast, in idle, attack and hit; the villain, the Porter; an enemy of each act in
   idle, attack and hit (synthesis 12, "The kinds, by act"); a bystander (one of the story's people: Ruth, Nan or
   Gus); card pictures across the three places, at least one in each; two relics (keepsakes); the intro's first
   picture (synthesis 8, picture 1); one cutscene panel (one of section 8's). Keep every prompt, job file, model and
   scene, so each picture can be made again.
3. **Drawn in code, not generated:** terrain, ground, item icons, card frames, intent tokens and status chips. (A
   built scene of your models counts as code.)
4. **Composed screens**, built by your script from the pictures and the drawn parts, in
   `art-runs/yard-beast/style/draft-codex/screens/`, each at the size grid's largest and smallest sizes (`SIZE_GRID`
   in `targets.ts`): a fight in each act's place (three), with figures where a fight stands them, intents as a symbol
   and a number, statuses as chips, and a hand with a rarity mark on each card's frame; the run between fights (the
   floor's fire plan of synthesis 6.1: the doors in reach, each showing what is behind it, a red lamp over a worse
   door, a chalk mark on every shut door, an empty doorway where he walked past); and the home (his own block, 6.2).
   A cage is a frame and a few thick bars, with no mesh where figures stand. Name each file for what it shows and
   its size. A composed screen carries few words; every word a player reads is held to `docs/yard/harness/WORDS.md`.
5. **Measures** of every picture and screen with `pnpm yard art check <folder> --game beast`: red plus orange,
   near-black, dominant hue, chroma, and edges where figures stand, beside the game's references. Print them in the
   document, and the gate's output. A treatment led by orange or by near-black fails; so does one whose figures lose
   their outline on their ground.
6. **One face, one person:** the Beast and the Porter recognisable across their pictures, with the check's likeness
   part run on them and its result printed.
7. **The pose plan for motion**, from the start: idle, attack with a contact frame, hit, recover, defeat. Say how
   each pose is made and kept on model.
8. **Cost:** what the treatment costs at the full count of pictures (count them from the story's cast, kinds, cards,
   keepsakes, intro, seams and ending), from the time and redos this batch took, built and painted apart; and what
   the image tool (or the build route) did badly.

**What belongs to one work.** A kind of look is anyone's; one game's own creatures, characters, textures, interface,
music and names are not. From the research (its "Belongs to one work" list, `belongs/look.json` and
`belongs/format.json`), list in the document what belongs to the games and works your look comes near, and what
belongs to the real man (LN12 (1)), and hold every prompt and model to that list.

**Open every picture and look at it.** A prompt or a model is not evidence. Put contact sheets in your art-run folder
so a judge sees the whole batch at once.

The judges rank by eye first (does it look like its own game and like no existing one; would the owner, who loved
vibrancy and disliked busy screens and orange on black, want to play it; does the comedy sit on a place that stays
frightening), then by the measures, then by cost.

## The document

`docs/yard/beast/style/draft-codex.md`, with the two lines at the top, then headings for the eight parts above in
that order, then:

- **Painted or built**: which, and why it suits a comedy set in a horror place.
- **Belongs to one work**: the list, and how every prompt and model was held to it, with what `belongs.py check`
  printed.
- **Decided in your seat**: each choice you made where the owner might have been asked, with the alternative and how
  to overrule it.
- **Open**, worst first.

Link pictures and screens by their paths in the art-run folder.

## Writing

Write plainly: short sentences, the result and not the story of finding it.

## When you finish

You get no second turn: finish the whole treatment in this run. Re-read `run/late-notes.md`; if a row was added,
follow it. Run `git status --short` and check that only your three paths changed. Your last message, a line each:
the document's path and the art-run folder; the treatment, its dominant hue and its light; painted or built, and what
is drawn in code; pictures made, failed and redone; each composed screen's red plus orange, near-black and dominant
hue; the gate's result; every late-note row id with how your treatment takes it or why it is not the treatment's;
and what you leave open, worst first.
````
- 2026-12-10T10:35:29Z Codex run started: thread 01a25f85-bcb8-73e0-8eac-dd4f1742773c, wrapper pid 68414 (gpt-6.2-sol, xhigh). Event stream, stderr, pid and last message in this seat's scratch folder (beast-T6-r1-draft-codex). The stream's two warnings (deprecated multi_agent flag, hook-trust bypass) come from the machine's codex config, not this command.
- Codex run ended on its own: exit 0 at 10:54:26Z, read from pid 68414's own wrapper and the rollout's task_complete (thread 01a25f85-bcb8-73e0-8eac-dd4f1742773c); 19 min, one turn, 52 tool calls, 7.2 M input tokens (7.0 M cached), 49 k output. Treatment 'Cold Porcelain' (cobalt blue; white light reflected off tile, fog and wet concrete; lemon on the Beast's things). Built with pnpm art:build: 46 finals (140 rerenders), 10 composed screens (5 screens x 2 sizes) with masks, 4 contact sheets. Image tool called zero times. Doc docs/yard/beast/style/draft-codex.md, 280 lines.
- Audit, from the rollout: writes only in its three paths (lane git status, sibling paths excluded); no read of draft-1/draft-2 files, story drafts, run/briefs, notes, judged, verdicts or results/T6; scratch and the gate's verdict only in $TMPDIR/beast-T6-r1-draft-codex; git status only; no login/logout/sr, no web; no absolute path in what it wrote; no process left. One lapse: one unfiltered git status --untracked-files=all listed the siblings' file names (no contents); codex says so in its last message and reran with the siblings excluded. belongs.py check on the doc rerun here: exit 0. Nothing judged.
- Gate (codex's run, --runs in its scratch): art.hue-spread and art.vibrancy-and-busyness fail, examined 0, 'beast has no art run on disk (set YARD_ART_RUNS to its folder)': game.json names no art run until the synthesis. Confirmed by reading code that the YARD_ART_RUNS hint cannot work then (tools/art/check/game.ts artRuns returns null before reading it). Filed ask T6-art-hint to harness.
- Late notes re-read before finishing: LN6-LN16, no new row.
- 2026-12-10T10:56:18Z Report written: run/results/T6/r1/p0/draft-codex.md. Late notes at last read: LN6-LN16. Done.
