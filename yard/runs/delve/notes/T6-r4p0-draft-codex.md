# T6 r4 p0 draft-codex: notes

- Started 2026-12-10. No notes file existed. Lane: yard-trunk-lanes/graphics (clean, head 9f8f3fd5e, merged the trunk with T2 r3).
- Late notes read at start: LN1-LN59. The send-back row is LN48 (voxel figures as the asked step, the whole screen voxel-built as one beyond; LN9's box ban and word ban withdrawn; LN7 stays).
- Task: brief codex with the same task as mine (stage text harness/stages/T6.draft.md, as the brief gives it), run it headless on the codex block's model, keep what it writes. Judge nothing.
- Seat direction: the three seat briefs differ only in name; none is given a direction. draft-codex is the last seat, so it takes its own, differing from the others in dominant hue and light.
- Model: codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra; operator swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as rounds before did. codex-cli 0.170.0.
- No open asks to graphics in run/asks.jsonl. No image batch running at start (pgrep empty).
- The story the trunk holds now is T2 r3's: The King Below (docs/yard/delve/story/synthesis.md; sections 5.2, 5.3, 6.1, 6.2, 8 and 12 'The look' give places, lights, run layer, home, intro and the look by outline).
- Sizes: the stage text says the size grid's largest and smallest (SIZE_GRID in targets.ts: 2560x1440 and 1024x768); LN15 said 1440x900 and 1024x768. Brief asks for all three, so both readings are met.
- LN48: 'The style stage shows the asked step (voxel figures) and one beyond (the whole screen voxel-built).' Brief asks the treatment to show both as one look at two strengths, each as composed screens (as LN16 item 5 did for the print).
- Blind: brief points codex away from draft-1/draft-2 paths (art-runs style, docs style, art/built) and run/briefs, notes, judged, results/T6/r4. It may read what r3 merged (print, packet, synthesis, packet.md, packet-print.md) since that is what is replaced. Direction: no seat is given one; codex is told to differ in dominant hue and light from the two treatments the trunk holds (the print: deep blue inks, flat light; the tabletop: sea-glass teal, overcast), which are what the other seats can see.
- Sandbox probe passed (gpt-6.2-sol, workspace-write, network on, --add-dir ~/.codex): ~/.codex writable, network reachable, image lock at the shared per-user TMPDIR writable (YARD_IMAGE_LOCK set to it explicitly), pnpm, Pillow and numpy present.
- 2026-12-10T07:49:33Z Late notes re-read before launch: LN1-LN59, no new row. Brief written; codex run starting (gpt-6.2-sol, xhigh, workspace-write, network on, --add-dir ~/.codex, YARD_IMAGE_LOCK set). The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Style for `delve`: draft-codex, round 4

You make one treatment for stage T6 (style) of the game `delve`, round 4. Three drafts work blind and at the same
time, each one treatment. Judges rank them, a referee reads them, and a synthesis picks one and writes the style
packet. You are `draft-codex`. Commit to one treatment. Do not hedge between several.

This round runs because the owner played the game and sent the look back (late note LN48, below). It is a new round of
the whole stage, drafted fresh from his words. It is not a revision of the last round's style.

## Where you are

- Your working root (`.`) is the graphics lane's checkout of the repository. Every relative path below is from it.
  `pnpm` commands run in `./yard`.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/delve/`. Read it there, not in
  your working root: the copy under `./yard/runs/delve/` may be out of date.
- You write only these three paths, and make their folders:
  - `art-runs/yard-delve/style/draft-codex/`: everything the treatment makes (job files, pictures, mattes, renders,
    the parts drawn in code, the composing script, the composed screens, the measures, contact sheets, and your
    progress notes, `NOTES.md`).
  - `docs/yard/delve/style/draft-codex.md`: the treatment's document.
  - `yard/games/delve/art/built/draft-codex/`: your models, if your treatment is built (below).
  Write nothing else in the repository: no game code, no `game.json`, no `style/poses.json`, no references file, no
  packet, no change to any tool. Scratch files go under `$TMPDIR` and nowhere else.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`, `ls-files`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, an image tool of your own
  session) and send no message to anyone. Start no browser and no server. Ask nobody anything: make each choice and
  say why in the document.
- The network is on for the image tool. Fetch no references from the web: the research has them.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path in your
  document, scripts or notes. The image tool's provenance files (`<picture>.png.json`) are its own output: keep them
  as it writes them.
- Keep `art-runs/yard-delve/style/draft-codex/NOTES.md` as you go: one line at each step (what was made, what
  failed, what is next). If it exists when you start, read it first and carry on from it.

## Blind

The other two drafts write while you work, into `art-runs/yard-delve/style/draft-1/` and `draft-2/`,
`docs/yard/delve/style/draft-1.md` and `draft-2.md`, and `yard/games/delve/art/built/draft-1/` and `draft-2/`. Open,
list and search nothing in those paths, and exclude them from every repository-wide search. Do not read
`run/briefs/`, `run/notes/`, `run/judged/` or `run/results/T6/r4/`.

## Why this round runs

The owner played four runs of the built slice on Hard, then sent the run back to the story stage and this stage with
these words (LN48):

> Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual
> voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something.
> It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and
> chasing down the sun."

How they were read is LN48's rule in `run/late-notes.md`: the game is the block-world sandbox itself (gather, mine,
craft, build, last the night, go deeper for better ore). The figures and the world are voxel-built: models of cubes
rendered to pictures, not painted. LN9's rule against any creature built from boxes, and against the words blocky and
voxel, is withdrawn: a voxel look is a kind of game, and anyone's. LN7's line stays: nothing that is Minecraft's own
(its name, creatures, characters, textures, interface look, music, its own place and item names). **The style stage
shows the asked step (voxel figures) and one beyond (the whole screen voxel-built).** Show both in your one
treatment, as one look at two strengths: the asked step, and one step beyond it. Both are composed screens.

The story stage has gone round already. Its result is the game's story now: *The King Below*
(`docs/yard/delve/story/synthesis.md`). The places, cast, lights and run layer you draw are that story's.

What he did not fault:

- the mechanic: cards laid on a row of blocks and one Work that fires the row; he called it a decent roguelike;
- Act 1's curve on Hard: a first run in blind loses, and one who knows the game walks it;
- the mechanic stage's result: his words keep it, and it only follows;
- whatever in the last style his words do not name. Carry it over where the change allows. Say in the document what
  you carried, what you dropped, and why.

What this round replaces: the last round's result (`run/results/T6/r3/p0/revise.md` and `referee.md`, and
`run/verdicts/T6.json`, the stage's last gate) and what it merged, which the trunk holds now: the print
(`docs/yard/delve/style/packet.md`, `packet-print.md`, `art-runs/yard-delve/style/print/`, `style/packet/`,
`style/synthesis/`, `art-runs/yard-delve/final/print/`). Read it before you start. It is what is being replaced, not
your base. The slice the owner played was photographed in that look: `art-runs/yard-delve/final/print/screens/`
(for example `fell-1440x900.png`) shows where a fight stands its figures, the row of blocks, the Work button and the
hand.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> A block-world roguelike deckbuilder in three acts: dig, craft, survive the night and go deeper. The owner's words:
> themed around Minecraft. It is an original world in every name, creature and picture.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now, and again
before you finish. Its rows outrank this brief where the two differ. The rows that bear on this treatment:

- LN48, the send-back, above. It is why this round runs.
- LN7 (nothing that is the founder's, and nothing on the research's list "Belongs to one game"). It binds every
  name, prompt, model and picture. LN48 withdraws only the ban on a voxel look and on creatures built from boxes; the
  list's other rows stand, among them the founder's square-headed box figure, its 16-pixel block textures, its grass
  block's green top on dirt sides, its creatures, its interface look and its lettering.
- LN9, as LN48 leaves it: take each place's colour from sky, water, fog, stone and glow; print the share of red plus
  orange and of near-black for every picture and screen; a treatment led by them fails; terrain and item icons are
  drawn in code. Its bans on boxes and on the words are gone.
- LN15 and LN16, the earlier rounds' rulings that still hold where nothing later changes them: a world of blocks;
  each screen holds more than one hue, the cast taking colours its ground does not; the three places differ from each
  other in dominant hue; a warm accent is allowed as long as no screen is led by red plus orange; the composed screens
  are what the owner judges, so they are measured.
- LN22: the image tool runs on the owner's plan, recorded as ending 2026-12-12.
- LN43, LN46, LN47: the owner after playing. The run layer reads at a glance (you digging down, three ways on, the
  rock to either side shut; the harder way marked as harder and showing what it pays). The intro is a few pictured
  screens with no painted words. Hidden intent is kept.
- LN34: every word a player reads is held to `docs/yard/harness/WORDS.md`. A composed screen carries few words.
- The other rows belong to other stages. Your treatment must not contradict them.

The owner's taste, from the ledger: he loved the vibrancy of the first game's style B ("I love the vibrancy of B"),
disliked busy screens, and said of earlier work "all of your designs are primarily orange/black".

The owner's lines this stage carries:

- The picked art style exists before the mechanic is designed (L13-style). The mechanic exists now and stands; the
  style does not depend on how a turn plays.
- Art briefs name the existing tools in `yard/tools/art` and forbid new pipelines (P13).
- Each verb of the theme (digging, crafting, building, surviving) has its place in the story, the mechanic and the
  look, named in this world's own words and drawn from none of the founder's (LN4).
- Every real defect gets a regression test that fails without its fix (P7). You change no code, so you report a
  defect; you do not fix it.
- A report ends with what was done and what is open, and offers no follow-up automation (P17).

## Read

- `run/late-notes.md`, every row; LN48 word by word.
- `yard/harness/stages/T6.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/delve/brief.md` and `yard/games/delve/game.json`.
- `docs/yard/delve/story/synthesis.md`: "On one page"; 4 (the cast); 5.1 to 5.4 (the world: each place's ground and
  light, the dark and the lights, the genre's moments and how each is this game's own); 6.1 and 6.2 (the run as a
  cross-section of blocks you dig, and the house); 8 (the intro's pictures, the seams and the ending); 12, "The foes,
  kind for kind" and "The look". `yard/games/delve/bible/story.ts` is the same story as data.
- `docs/yard/delve/research/research.md`: section 1's findings 7, 13 and 18; section 4.2 (the look directions); the
  list "Belongs to one game" at its end.
- `docs/yard/delve/research/look.md`: all of it (the measured references, the directions, what an image model does
  with block subjects, the picture counts).
- `docs/yard/delve/research/references/references.json` and `sources.json`; `docs/yard/delve/style/references.json`
  (the game's references, which the art check reads).
- `docs/yard/harness/DESIGN.md`: the T6 row of the stage graph (search `| T6 style`) and sections 7.1 to 7.3 (what
  is made for each game, the built route, the art checks).
- `yard/harness/targets.ts`: `art.hue-spread`, `art.hue-margin`, `art.vibrancy`, `art.busyness`, and `SIZE_GRID`. A
  target's number lives there and nowhere else: quote it from there; never write it as your own.
- What the last round did, as a model of a treatment and of what the tools do: `docs/yard/delve/style/packet.md` and
  `run/results/T6/r3/p0/revise.md`; the first game's `docs/yard/noir/style/PROBE.md` (identity across poses with model
  sheets, transparency, keys) and `docs/yard/noir/style/packet-B.md` (the style the owner loved; its look is not
  yours).
- The tools, from their own headers and help text, below.

## The tools (use these; build no other pipeline)

- **Built pictures:** `pnpm art:build` (`yard/tools/art/built/build.ts`). Models are text, in the formats at the head
  of `yard/tools/art/built/model.ts` (a model: colours, parts, boxes, balls, carving, terrain, poses) and
  `yard/tools/art/built/look.ts` (the style's one look: camera, light, keyline; and scenes: a place, a card, a relic,
  a bust, a panel). A worked example is `yard/tools/art/built/example/`. Your models go in
  `yard/games/delve/art/built/draft-codex/`; render them into your folder with
  `pnpm art:build --game delve draft-codex --raw <your folder>/raw --out <your folder>/final` (paths as the command
  takes them from `./yard`). A built picture spends nothing from the image plan.
- **Painted pictures:** `python3 yard/tools/art/codex_image.py` only. `gen --prompt ... --out ... [--ref ...]
  [--transparent]` for one; `batch JOBS.json -j 3` for a list; `matte` turns a flat key into alpha. A render of your
  own models passed as `--ref` holds a painted picture to your built look. No other image generator, and no face
  drawn in code.
  - The three drafts share this tool. It holds the machine's image lock and runs one batch at a time. Before every
    batch or gen call, also run `pgrep -fl codex_image.py`; if another draft's job is running, wait for it to end,
    then run yours.
  - It spends the owner's own plan. Paint what needs painting, and redo only what fails to read.
  - A usage limit, or a session with no image tool, is reported in the document and in your last message. Do not
    loop on it.
  - Never run `codex login` or `codex logout`, and never run `sr`.
- **Measures:** `pnpm yard art check <folder> --game delve` (`yard/harness/cmd/art.ts`; its header lists the parts:
  hue, vibrancy, busyness, consistency, likeness and more). Run it on your pictures and on your screens, unchanged.
- **Composing:** one small script of your own, inside your art-run folder, that lays out the screens from your
  pictures and your drawn parts with Pillow. It draws and places; it does not generate or measure.
- A defect you find in a shared tool goes in the document's Open list, with what you ran and what it did. You do not
  fix it.

## The task

Work one treatment out whole under `art-runs/yard-delve/style/draft-codex/`, with its document at
`docs/yard/delve/style/draft-codex.md`.

**Your direction.** The seats are given no direction this round. You are the last seat: you take your own, differing
from the others in dominant hue and in light. You cannot see the others. The treatments they can see are the two the
trunk holds: the print (deep blue inks on cool paper, flat light, no cast light) and the painted tabletop (sea-glass
teal and cyan on lilac-grey stone, soft overcast light). Differ from both in dominant hue and in light. Take each
place's colour from the story's own ground, dark and light (synthesis 5.2 and 5.3: the Long Meadow green by day and
blue at night, the caves teal with blue-green moss light, the Old Country violet and indigo under ore-stars), and from
sky, water, fog and stone. Never let it drift to orange on black; the forge's warm glow is small. Name the treatment,
its dominant hue and its light in two lines at the top of the document, and say why it differs.

**Built.** The theme's kind of game is made of blocks, and the owner asked for voxel figures. Figures and ground may
be models of cubes, rendered; LN48 says they are. Write at least the hero, an enemy and a fight's ground as models;
build more where it serves. The document says what is built, what is painted, and what is drawn in code. Each figure
of yours has its own outline: no square-headed box person, no creature of the founder's.

A treatment holds:

1. **The style paragraph and the prompt blocks**, written so the image tool returns one look across pictures and
   matches your renders, with no word that pulls one existing game's look. Describe creatures by silhouette (the
   story's section 12 gives each kind by outline).
2. **The pictures**, built or made through `codex_image.py`: the hero, Wren, in idle, attack and hit; the villain, the
   King; an enemy of each act in idle, attack and hit; a bystander; four card pictures across the three places; two
   relics; the intro's first picture (synthesis section 8, picture 1); one cutscene panel (one of section 8's). Keep
   every model, scene and job file, so each picture can be made again.
3. **Drawn in code, not generated:** terrain, ground, item icons, card frames, intent tokens and status chips. (A
   built scene of your models counts as code.)
4. **Composed screens**, built by your script from the pictures and the drawn parts, in
   `art-runs/yard-delve/style/draft-codex/screens/`, each at the size grid's largest and smallest sizes
   (`SIZE_GRID` in `targets.ts`: 2560x1440 and 1024x768) and at 1440x900: a fight in each act's place (three), with
   figures where a fight stands them, intents as a symbol and a number, and a hand with a rarity mark on each card's
   frame; the run between fights (the cross-section of synthesis 6.1, read at a glance as LN46 asks: Wren digging
   down, three ways on, the rock to either side shut, the harder way marked and showing its pay); and the home (the
   house of 6.2). Make these at both strengths: the asked step (voxel figures) and one step beyond (the whole screen
   voxel-built). Name each file for what it shows and its strength.
5. **Measures** of every picture and screen with `pnpm yard art check <folder> --game delve`: red plus orange,
   near-black, dominant hue, chroma, and edges where figures stand, beside the game's references. Print them in the
   document. A treatment led by orange or by near-black fails; so does one whose figures lose their outline on their
   ground.
6. **One face, one person:** Wren and the King recognisable across their pictures, with the check's likeness part
   run on them and its result printed.
7. **The pose plan for motion**, from the start: idle, attack with a contact frame, hit, recover, defeat. Say how
   each pose is made and kept on model (a built figure's poses are the model's).
8. **Cost:** what the treatment costs at the full count of pictures (look.md's counts and the game's catalog), from
   the time and redos this batch took, built and painted apart; and what the image tool and the build route did badly.

**What belongs to the founder.** A kind of look is anyone's; one game's own creatures, characters, textures,
interface, music and names are not. From the research, list in the document what belongs to the game the look is of
(the founder, and any other block game your look comes near), and hold every prompt and model to that list.

**Open every picture and look at it.** A prompt or a model is not evidence. Put contact sheets in your art-run folder
so a judge sees the whole batch at once.

The judges rank by eye first (does it look like its own game and like no existing one; would the owner, who loved
vibrancy and disliked busy and orange-on-black, and who asked for a voxel look, want to play it), then by the
measures, then by cost.

## The document

`docs/yard/delve/style/draft-codex.md`, with headings for the eight parts above in that order, then:

- **Belongs to the founder**: the list, and how every prompt and model was held to it.
- **Carried and dropped**: what of the last round's style you carried, what you dropped, and why (LN48).
- **Decided in your seat**: each choice you made where the owner might have been asked, with the alternative and how
  to overrule it.
- **Open**, worst first.

Link pictures and screens by their paths in the art-run folder.

## Writing

Write plainly: short sentences, the result and not the story of finding it.

## When you finish

You get no second turn: finish the whole treatment in this run. Re-read `run/late-notes.md`; if a row was added,
follow it. Your last message, a line each: the document's path and the art-run folder; the treatment, its dominant hue
and its light; what is built, what is painted and what is drawn in code; pictures made, failed and redone; each
composed screen's red plus orange, near-black and dominant hue; every late-note row id with how your treatment takes
it or why it is not the treatment's; and what you leave open, worst first.
````
- 2026-12-10T07:50:34Z Codex run started: thread 01a25eed-e209-7233-ae09-27b88e58c6c4 (gpt-6.2-sol, xhigh). Event stream, stderr and last message kept in the session scratchpad, outside the repo.
- 2026-12-10T07:58:44Z The session scratchpad is shared with other agents of this workflow: a beast T2 draft-codex wrote the same file names (codex-events.jsonl, codex-last.md, codex-exit.txt) at the same time, so those files are not this run's record. This run's record is its codex rollout (thread 01a25eed-e209-7233-ae09-27b88e58c6c4 in the codex sessions folder) and pid 97001. The run is unaffected: it is working (its NOTES.md at step 02, models written).
- 2026-12-10T08:18:24Z LN60 (added 07:59Z, placed T6, for this seat): the scratch collision above. Taken: the run's end read only from pid 97001 and its own rollout's task_complete (08:16:36Z); this seat's scratch folder renamed to the prefix delve-T6-r4-.
- Codex run ended on its own: task_complete in its rollout at 08:16:36Z, 27 min after start, 72 shell calls. Treatment 'Fernlight' (fern green by day, hard raking light). Everything built with pnpm art:build: 46 pictures, 30 composed screens (5 screens x 3 sizes x 2 strengths). Image tool called zero times (it read only its help). Doc docs/yard/delve/style/draft-codex.md, 372 lines.
- Audit: writes only in its three paths (art-runs style/draft-codex, docs style/draft-codex.md, games/delve/art/built/draft-codex); no read of draft-1/draft-2 paths, run/briefs, run/notes, run/judged or results/T6/r4; only git status; no web; no login/logout/sr; no home path or address in what it wrote. Opened one contact sheet only to confirm the files are this game's pictures; judged nothing.
- Filed ask T6-built-skip to harness: art:build skips a scene whose name has no finish (rowOfFile returns null) with no message; confirmed by reading build.ts 228-231 and 149-154. The draft's second report (art check ENOENT on a stale stamp mid-build) is in the ask as reported, not reproduced.
- Late notes re-read before finishing: LN1-LN60.
- 2026-12-10T08:18:59Z Report written: run/results/T6/r4/p0/draft-codex.md. Late notes at last read: LN1-LN60. Done.
