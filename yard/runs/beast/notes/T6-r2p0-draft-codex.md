# T6 r2 p0 draft-codex: notes

- 2026-12-10T15:02Z Started. No notes file existed. Lane: yard-trunk-lanes/graphics. Seat scratch: yard-trunk-lanes/beast/scratch/T6/r2/p0/draft-codex (from `pnpm yard stage scratch`).
- Late notes read at start: LN6-LN24. New since r1: LN17 (play-button end turn, like-and-subscribe; placed T6), LN18 (screen framed as a video, the Beast its host), LN19 (eldritch SCPs scared of him), LN20 (harness), LN21-LN23 (branching Site map, kinds seen ahead, in-universe map; LN22 and LN23 placed T6), LN24 (video dress is a made-up site's own; no red rounded box with white triangle; play button ends the turn and says so; placed T6,T2).
- Open asks to graphics: T1-credits only (G1's, not this stage's).
- Late notes re-read 15:08Z: LN25 added 15:02Z (maintainer, placed T6): like-and-subscribe may be on the screen's own dress too (thumbs-up, bell, view count, the play button's label), not only in his mouth; every control still says what it does (LN24). Goes into the brief.
- Seat direction: none given (the three seat briefs differ only in name and the operating paragraph). draft-codex is last: its own direction, differing from the others in dominant hue and light. The others are unseen; what they can see is the kept style gloss (cyan-led tiled Site, flat shadowless overhead light, plum Beast with his own pink) and look.md's five directions. Codex is told its dominant hue and light are none of those.
- Model: codex block (pstack models.json on main): default/worker gpt-6.2-sol, strongest gpt-6.2-astra. A draft is not a judgment stage: gpt-6.2-sol at xhigh, as in r1 and T2 r4. codex-cli 0.170.0.
- The gate reads the kept style named by game.json (final/gloss), not a draft's folder (harness/checks/art/run.ts gameSource); codex is told so, runs it with --runs in its scratch and prints what it said.
- Round 1's draft-codex at the three paths (167 + 42 tracked files) is replaced whole, unread: codex removes its files with plain rm before writing (round 1 stays in git at the lane's HEAD). Decision, recorded for the report.
- Provenance files: codex_image.py writes absolute paths (ask T6-sidecar-paths open); codex rewrites its own to repo-root paths and ~, as the kept gloss ones are.
- Sandbox probe (codex sandbox, no model): workspace-write with network, writable roots ~/.codex and the seat scratch: scratch, TMPDIR, the shared image lock (free) and ~/.codex writable; the trunk's run folder denied (read-only, good); Pillow 12.1.1, numpy 2.4.4. Codex's TMPDIR is the shared per-user one, so the default image lock is the machine's.
- 2026-12-10T15:10:19Z Codex run started: thread 01a26081-5989-7012-8e2a-14cd0f4c31d5, process 61646 (gpt-6.2-sol, xhigh, workspace-write, network on, --add-dir ~/.codex and the seat scratch, YARD_IMAGE_LOCK set to the machine lock, YARD_SEAT_SCRATCH its work folder). Brief, launcher (run.sh), event stream, stderr, start/exit markers and last message are in the seat scratch folder. The brief as sent: brief.md there (copied below).

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Style for `beast`: draft-codex, round 2

You make one treatment for stage T6 (style) of the game `beast`, round 2. Three drafts work blind and at the same
time, each one treatment. Judges rank them, a referee reads them, and a synthesis picks one and writes the style
packet. You are `draft-codex`. Commit to one treatment. Do not hedge between several.

This round runs because the owner sent the style back (below). It is a new round of the whole stage, drafted fresh
from his words. It is not a revision of the last round.

## Where you are

- Your working root (`.`) is the graphics lane's checkout of the repository. Every relative path below is from it.
  `pnpm` commands run in `./yard`.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/beast/`. Read it there, not in
  your working root: the copy under `./yard/runs/beast/` may be out of date. You cannot write there.
- You write only these three paths, and make their folders:
  - `art-runs/yard-beast/style/draft-codex/`: everything the treatment makes (job files, pictures, mattes, renders,
    the parts drawn in code, the composing script, the composed screens and their masks, the measures, contact
    sheets, and your progress notes, `NOTES.md`).
  - `docs/yard/beast/style/draft-codex.md`: the treatment's document.
  - `yard/games/beast/art/built/draft-codex/`: your models, if any of your treatment is built (below).
  Write nothing else in the repository: no game code, no `game.json`, no `yard/games/beast/style/poses.json`, no
  `yard/games/beast/art/tables.ts`, no references file, no packet, no change to any tool.
- **Your three paths hold round 1's draft-codex.** It is replaced whole, and you do not read it. Before you write
  anything, remove every file under those three paths with plain `rm` (git keeps round 1; use no git command for
  it). If a removal is refused, say so in `NOTES.md` and in your last message, name what is left, and write over it.
- Scratch files go in one folder and nowhere else: `$YARD_SEAT_SCRATCH` (set in your environment; it is this seat's
  own, and no other run writes there). That means every log, every measure's JSON, every working copy and the gate's
  verdicts. Never `/tmp` or the lane's tree. Run Python with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, rm, mv, stash, reset, clean, rebase, checkout, restore,
  push). Reading with git (`log`, `show`, `grep`, `ls-files`, `status`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, an image tool of your own
  session) and send no message to anyone. Start no browser and no server. Start no process that outlives your run:
  nothing in the background, no `nohup`, no `&`. Wait for each command, a batch included, to end. Ask nobody
  anything: make each choice and say why in the document.
- The network is on for the image tool. Fetch no references from the web: the research has them.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path in your
  document, scripts, notes or job files.
- Keep `art-runs/yard-beast/style/draft-codex/NOTES.md` as you go: one line at each step (what was made, what
  failed, what is next). If it exists after your removal step, it is yours from this run: read it and carry on.

## Blind

The other two drafts write while you work, into `art-runs/yard-beast/style/draft-1/` and `draft-2/`,
`docs/yard/beast/style/draft-1.md` and `draft-2.md`, and `yard/games/beast/art/built/draft-1/` and `draft-2/`. Those
paths also hold round 1's drafts. Open, list and search nothing in them, and exclude them from every repository-wide
search and every `git status` (pass the paths to exclude). Do not read `run/briefs/`, `run/notes/`, `run/judged/`,
`run/verdicts/` or `run/results/T6/r2/`. Of `run/results/T6/r1/` read only `synthesis.md`. In
`docs/yard/beast/story/` read only `synthesis.md`: the drafts there were replaced by it.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> You are the Beast, a reference to MrBeast, and you are an SCP who lives to put things into cages. SCPs are
> breaching and so are you, but more important than escaping is locking up all the other SCPs and the Foundation:
> lock everything into containment. MrBeast meets SCP, comedy meets horror; your abilities are YouTube MrBeast
> references.

`beast` is the working id. The game is *Everybody Back In*. The story stage ran again before you, on the same
send-back: its round 4 is `docs/yard/beast/story/synthesis.md` (as data, `yard/games/beast/bible/story.ts`; the
screen marks, `yard/games/beast/bible/screens.json`; the voice page, `docs/yard/beast/words/VOICE.md`). The places,
cast, lights, run layer, frame and home you draw are that story's. It is the third game of this yard, after Four
Dollars (orange and red, painted) and delve (block-built). Its look is neither of theirs.

## Sent back: why this round runs

The owner sent the run back to the story (T2) and the style (T6) with these words. They outrank the last result:

- LN17: "You could make the next turn button look like a YouTube play, with references to like and subscribe." Read
  as: the end-turn control is drawn as a video player's play button, and the screen makes like-and-subscribe jokes.
- LN18: "You could make it look like a video and your protagonist is the beast of YouTube." Read as: the game's
  screen is framed as a video being watched, and the Beast is that video's host.
- LN19: the eldritch horrors among the SCPs are scared of the Beast, shown in exchanges between them and him.
- LN21: "Also this one should have a more normal map where it has branching paths in some sort of map of an SCP
  facility."
- LN22: "Remember the golden rule for branching paths is that you can see roughly what's ahead. You can see normal
  encounter, elite encounter, shop?, whatever your encounter types are. You can see that in advance and you can see
  the paths in advance so you can basically plot your way out through the act."
- LN23: "I want you to add a little extra style. This should look like an in-universe map of the SCP facility that
  you're plotting your course out on."
- LN24 (maintainer, on LN17 and LN18 within LN12 (1)): the video dress is a made-up video site's own. No real site's
  name, logo, mark (no red rounded box with a white triangle), page layout or type is copied; a plain play triangle,
  a progress bar, a thumbs-up, a bell, a view count and the words "like and subscribe" are anyone's. The frame is a
  joke the screen is in on, never a cost to reading the fight: every control still says what it does (the play
  button ends the turn and says so).
- LN25 (maintainer, this stage's): the story's sentence that like-and-subscribe is in the Beast's mouth only (story
  5.4) does not bind the style. By LN17 the screen's own dress may joke too (the thumbs-up, the bell, the view count,
  the play button's label), while every control still says plainly what it does (LN24).

The story answered them in round 4: his own camera, carried all night by the rule on his page, and his video watched
by the whole Site (5.4); the old things afraid of him, in exchanges (5.5); each floor's plan off its guard post's
wall, every room's kind marked ahead in the guards' grease pencil, his route chalked on it (6.1 to 6.3).

**What this round replaces.** The last round's kept style, `gloss`, which the trunk holds now: its packet
`docs/yard/beast/style/packet-gloss.md`, its finals `art-runs/yard-beast/final/gloss/`, its screens
`art-runs/yard-beast/style/gloss/screens/`, its pose plan `yard/games/beast/style/poses.json`, its references
`docs/yard/beast/style/references.json`, the `art` block of `yard/games/beast/game.json`, and the synthesis's report
`run/results/T6/r1/p0/synthesis.md` (what it took, dropped and decided). Read it and look at its pictures and
screens before you start. It is what is being replaced, not your base.

**What the owner did not fault:** whatever in the last result his words do not name. Carry it over where your
treatment allows. In the document, say what you carried, what you dropped, and why.

## Late notes

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now, at each
step you note, and before you finish. Its rows outrank this brief where the two differ. At this brief's writing it
holds LN6 to LN25:

- LN17, LN18, LN19, LN21 to LN25: above.
- LN16 binds this stage. Keep every scratch file in your scratch folder (`$YARD_SEAT_SCRATCH`). Run the gate's
  check with `--runs` set to it, so no verdict file is left in the lane. Start no process that outlives your run.
  The treatment may be **painted** (the image tool, one batch at a time across all seats, at most three images at
  once) or **built** from models with `pnpm art:build` (it spends nothing from the image plan; the second game's
  kept style is built). Say which, and why it suits a comedy set in a horror place.
- LN12 binds every stage: (1) a send-up, not a likeness: no real man's name, face, voice, logo, channel art or
  brands, no real product or company names; the jokes are about video formats, which are anyone's; (2) SCP material
  only under the SCP Wiki's licence, and no entry whose picture or likeness is not under it; the story uses no real
  entry at all (story 5.6); (3) the goal is to cage, not to kill; (4) horror is the place and the things in it,
  comedy is how the Beast sees them, and nothing real is mocked.
- LN6 to LN11 frame the game (the Beast, the cage compulsion and the hundred days, the breach in which he locks
  everything up, MrBeast meets SCP, abilities as video references, comedy against horror). The story holds them;
  draw that story.
- LN13, LN14, LN15 and LN20 belong to other stages or to the harness. Your treatment must not contradict them.

The owner's taste, from the targets and the research: "I love the vibrancy of B" (`art.vibrancy` in
`yard/harness/targets.ts`); "I just wish it weren't so busy" (`art.busyness`); and of earlier work, "all of your
designs are primarily orange/black" (`docs/yard/beast/research/look.md`, reference R46).

## The owner's rows for this stage, and the lines it carries

- L13-style: the picked art style exists before the mechanic is designed. The mechanic stage comes after you; the
  style does not depend on how a turn plays.
- L57: the art direction is picked from candidates shown side by side on composed game screens, vibrant and not
  busy (held by the check `art.vibrancy-and-busyness`).
- L58: the art matches real examples of the named style, and no one hue carries both the light and the clothes
  (held by the check `art.hue-spread`).
- L61: the controls a player touches most (end turn, energy) are drawn in this game's own character, the style's or
  the theme's, and keep their plain meaning; panels stay flat.
- LN17 and LN18 are the owner's examples: build each first exactly as given, with a dated comment naming its row in
  your composing script where the play-button end turn and the video frame are drawn (for example
  `# 2026-12-10 LN17: ...`). Their details may move on evidence; a move heads the document's change list with its
  cause.
- LN21 and LN23, and B5.27-run-page: the run page between fights is drawn as a thing of this game's world, a map of
  its place with the way taken, the ways open and the ways shut, so a glance says where the player is and what is
  being chosen. Here that is the floor's plan of story 6.1. LN22's golden rule holds on it: the paths and every
  stop's kind are seen before choosing.
- B5.25-kind: when the theme names a game or a genre, this game is unmistakably of that kind in its verbs, its run
  and its look, and takes nothing that is that game's own.
- B5.26-send-up: a send-up of a real person, company, product or site takes none of their names, face, voice,
  logos, layout or trade dress and puts no words in their mouth as theirs. The research's belongs list names them.
- P13: art briefs name the existing tools in `yard/tools/art` and forbid new pipelines.
- P7: every real defect gets a regression test that fails without its fix. You change no code, so you report a
  defect; you do not fix it.
- P17: a report ends with what was done and what is open, and offers no follow-up automation.

## Read

- `run/late-notes.md`, every row; LN12, LN16, LN24 and LN25 word by word.
- `yard/harness/stages/T6.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/beast/brief.md` and `yard/games/beast/game.json`.
- `docs/yard/beast/story/synthesis.md`, all of it, and closely: "On one page"; 3 (the Porter); 4 (the cast; "The
  Beast": no human face, no mark on his clothes, his number blacked out; the book); 5.1 to 5.6 (the Site; the three
  floors with each one's ground and light; the Beast's one colour, which is T6's; "comic shots far, dread close";
  the voices; the video, whose camera, who watches, what the frame is and is not; who is afraid of him; what is left
  out); 6.1 to 6.5 (the plan of each floor, its key and the guards' marks, the hard rooms left behind, the shape of
  a floor, home and the services, trophies not keepsakes); 8 (the intro's three pictures, the seams' cutscenes, the
  ending, the loss); 9 (the screen list); 10 ("Looks, held by eye"); 12 (the built things of a fight, the run's
  things, the video, each place's light and dark, the kinds by act).
- The last round, as listed under "What this round replaces".
- `docs/yard/beast/research/look.md`: all of it (the measured references, the clash in pictures, the five look
  directions, what it means for T6).
- `docs/yard/beast/research/research.md`: section 4.3 (the look directions), section 7 (what the findings mean for
  T6), and the list "Belongs to one work" at its end; `docs/yard/beast/research/belongs/look.json`,
  `belongs/format.json` and `belongs/genre.json`.
- `docs/yard/beast/research/references/references.json` and `sources.json` (the measured references).
- `docs/yard/harness/DESIGN.md`: the T6 row of the stage graph (search `| T6 style`) and sections 7.1 to 7.3 (what
  is made for each game, the built route, the art checks).
- `docs/yard/harness/WORDS.md`: every word a player reads on a composed screen is held to it.
- `yard/harness/targets.ts`: `art.hue-spread`, `art.hue-margin`, `art.vibrancy`, `art.busyness`, `art.outline`,
  `slots.image-jobs`, and `SIZE_GRID`. A target's number lives there and nowhere else: quote it from there; never
  write it as your own.
- Models of a treatment and of what the tools do (their looks are not yours): the first game's
  `docs/yard/noir/style/PROBE.md` (identity across poses with model sheets, transparency, keys) and
  `docs/yard/noir/style/packet-B.md` (the style the owner loved for its vibrancy); delve's kept style,
  `docs/yard/delve/style/packet.md` and `packet-voxel.md` (the built route).
- The tools, from their own headers and help text, below.

## The tools (use these; build no other pipeline)

- **Painted pictures:** `python3 yard/tools/art/codex_image.py` only. `gen --prompt ... --out ... [--ref ...]
  [--transparent]` for one; `batch JOBS.json -j 3` for a list; `matte` turns a flat key into alpha. Model sheets
  passed as `--ref` keep one figure the same across poses (PROBE.md). No other image generator, and no face drawn
  in code.
  - The three drafts share this tool. It holds the machine's image lock (`YARD_IMAGE_LOCK`, set in your
    environment; leave it as it is) and runs one batch at a time. Before every batch or gen call, also run
    `pgrep -fl codex_image.py`; if another draft's job is running, let the lock make you wait.
  - Never stop a batch part way: a stopped batch leaves its image sessions running (ask `T6-batch-orphans`).
  - It spends the owner's own plan. Paint what needs painting, and redo only what fails to read.
  - A usage limit, or a session with no image tool, is reported in the document and in your last message. Do not
    loop on it.
  - Each picture's provenance file (`<picture>.png.json`) is written with absolute paths (ask `T6-sidecar-paths`,
    open). After each batch, rewrite the paths in your own provenance files as the kept style's are: `out` and
    `refs` from the repository's root, `session_rollout` and `raw_saved_path` with the home folder as `~`. Change
    nothing else in them.
  - Never run `codex login` or `codex logout`, and never run `sr`.
- **Built pictures:** `pnpm art:build` (`yard/tools/art/built/build.ts`). Models are text, in the formats at the
  head of `yard/tools/art/built/model.ts` and `yard/tools/art/built/look.ts`. A worked example is
  `yard/tools/art/built/example/`. Your models go in `yard/games/beast/art/built/draft-codex/`; render them with
  `pnpm art:build --game beast draft-codex --raw <your folder>/raw --out <your folder>/final` (paths as the command
  takes them from `./yard`). A built picture spends nothing from the image plan. A render of your own models may be
  passed to the image tool as `--ref`.
- **Measures:** `pnpm yard art check <folder> --game beast --workers 2` (`yard/harness/cmd/art.ts`; its header
  lists the parts: hue, vibrancy, busyness, consistency, likeness and more). It reads the game's references, the
  file `game.json`'s art names (the kept style's); it says which file it read. A composed screen's figure mask is
  `masks/<the screen's file name>` beside it, and the outline part reads it. Run the check on your pictures and on
  your screens, unchanged, with `--json` into your scratch folder.
- **The gate:** `pnpm yard check --stage T6 --game beast --runs "$YARD_SEAT_SCRATCH"`. It runs the stage's
  registered checks (`art.hue-spread`, `art.vibrancy-and-busyness`) on the kept style that `game.json` names
  (`final/gloss`), not on your folder. Run it once and print what it said, with that caveat.
- **Names:** `python3 docs/yard/beast/research/tools/belongs.py check FILE...` and
  `python3 docs/yard/beast/research/entries/entries.py check FILE...` on your document and on every prompt and job
  file. Run no other subcommand of either.
- **Composing:** one small script of your own, inside your art-run folder, that lays out the screens from your
  pictures and your drawn parts with Pillow. It draws and places; it does not generate or measure.
- A defect you find in a shared tool goes in the document's Open list, with what you ran and what it did. You do
  not fix it.

## The task

Work one treatment out whole under `art-runs/yard-beast/style/draft-codex/`, with its document at
`docs/yard/beast/style/draft-codex.md`.

**Your direction.** The seats are given no direction. You are the last seat: you take your own, differing from the
others in dominant hue and in light. You cannot see them. What they can see is the kept style `gloss` (a cyan-led
tiled Site under flat, shadowless light from straight above, a plum Beast with a hot pink of his own) and the
research's five look directions (`look.md`, "Five look directions": studio cyan, institutional green, prize yellow,
show rose, the Beast's own camera in lime). So your dominant hue and your light are neither gloss's nor one of those
five as written. Name the treatment, its dominant hue and its light in two lines at the top of the document, and say
how it differs from gloss, from each of the five, and from the two earlier games' kept styles. Take each place's
colour from the story's own ground, dark and light (story 5.2 and 12: the Deep Cells' washable wall tile, cream floor
tile and grey concrete, lit by emergency floor strips and stuttering white tubes, the dark between them deep but
never black; the Offices' cream tile, grey-blue carpet and paper under every strip light on full, flat and
shadowless, the brightest act, with smoke; the Yard's wet concrete, chain-link and night-sky blue under white
floodlights in rain, pale and cool at first light), and from sky, water, fog and stone. Never let it drift to orange
on black. The Beast's one bright colour is on his things only (his chalk, his cage tags, his route on every plan),
never on the ground. Gloss gave him a pink; whether you keep it is yours to say.

**Painted or built.** Choose one, and say in the document why it suits a comedy set in a horror place (LN16). The
last round's synthesis chose painted and dropped built figures for this game, and says why: weigh that. If built,
write at least the hero, an enemy and a fight's ground as models, and say what is built, what is painted and what is
drawn in code. Either way each figure has its own outline, read by silhouette.

A treatment holds:

1. **The style paragraph and the prompt blocks** (or the look and the models, if built), written so the tool returns
   one look across pictures, with no word that pulls one existing game's look. Describe creatures by silhouette.
2. **The pictures**: the hero, the Beast, in idle, attack and hit; the villain, the Porter; an enemy of each act in
   idle, attack and hit (story 12, "The kinds, by act"); a bystander (one of Ruth, Nan or Gus); card pictures across
   the three places, at least one in each; two relics, which this game calls trophies (story 6.5: a host's shelf of
   things taken from a hard room's or a boss's own room, never a platform's plaque); the intro's first picture
   (story 8, picture 1, with the camera on its bracket and the Beast grinning up at it); one cutscene panel (one of
   section 8's; one that holds an exchange of 5.5 shows LN19's fear). Hold the looks of story 10 ("Looks, held by
   eye"). Keep every prompt, job file, model and scene, so each picture can be made again.
3. **Drawn in code, not generated:** terrain, ground, item icons, card frames, intent tokens, status chips, the
   video frame and its controls, and the floor's plan with its marks. (A built scene of your models counts as
   code.) Words on screen are type, never painted.
4. **Composed screens**, built by your script from the pictures and the drawn parts, in
   `art-runs/yard-beast/style/draft-codex/screens/`, each at the size grid's largest and smallest sizes (`SIZE_GRID`
   in `targets.ts`), each with its figure mask in `screens/masks/`. Name each file for what it shows and its size.
   - **The frame, on every screen** (LN18, LN17, LN24, LN25; story 5.4 and 9): the screen is his video as it is
     watched, on a video site of the game's own with no name. A player frame round the picture, never a viewfinder
     laid over it (no recording dot, battery mark, focus corners or grid of feeds). The top bar is the video's own
     bar: health, prize money, trophies, the deck, the plan, a count of the hard fights loose ahead, and a bar
     labelled Route that shows how far up the night he has got in three parts and is no clock. A thumbs-up, a bell
     and a view count are dress, never a resource or a control, and may make the like-and-subscribe jokes (LN25).
     No red rounded box with a white triangle, no red progress bar, no scrubber, no real site's name, logo, layout
     or type. The frame sits round the fight and never on an intent, a number or a card.
   - **A fight in each act's place** (three), with figures where a fight stands them, intents as a symbol and a
     number, statuses as chips, an energy counter, and a hand with a rarity mark on each card's frame. The end-turn
     control is a plain play triangle that says End turn on its face (LN17, LN24). End turn and energy are drawn in
     this game's own character and keep their plain meaning; panels stay flat (L61). A cage is a frame and a few
     thick bars, with no mesh where figures stand. His camera is set down somewhere in the room (story 12). Comic
     shots far, dread close.
   - **The run between fights: the floor's plan** (story 6.1 to 6.3; LN21 to LN23; B5.27-run-page). The Site's own
     drawing of one floor, seen from above, as paper taken off the guard post's wall: the guard post at the bottom,
     the stair at the top with the boss's page pinned beside it, corridors that branch and join, the spine rooms
     every route crosses (rows 6 and 10), the Rest row under the stair. Every room shows its kind before it is
     chosen, by the guards' grease-pencil mark (a cross; a cross ringed in red for a Hard fight; a question mark; a
     crate; two bunks; the tray lift's hatch; the stair), with a key in the corner in the story's plain words (Fight,
     Hard fight, Unknown, Stores, Rest, Shop, Boss). His chalk route in his colour, a chalk mark on every room he
     cleared and every door behind him shut, the rooms in reach plainly open, the rest plainly out of reach, and a
     Hard fight left behind arrowed up the sheet. A glance says where he is and what he is choosing. Not a handheld
     screen of square rooms and not a building cut away into lit rooms (story 5.6).
   - **The home**: his own block (story 6.4), a scene with lines over a picture, with Cell One and Nan, the block
     filling, chalk on the shut doors, and the camera's bracket in his cell.
   A composed screen carries few words; every word a player reads is held to `docs/yard/harness/WORDS.md`.
5. **Measures** of every picture and screen with `pnpm yard art check <folder> --game beast`: red plus orange,
   near-black, dominant hue, chroma, busyness, and edges where figures stand, beside the game's references. Print
   them in the document, and the gate's output. A treatment led by orange or by near-black fails; so does one whose
   figures lose their outline on their ground.
6. **One face, one person:** the Beast and the Porter recognisable across their pictures, with the check's likeness
   part run on them and its result printed.
7. **The pose plan for motion**, from the start: idle, attack with a contact frame, hit, recover, defeat (a defeat
   is a cage, never a death). Say how each pose is made and kept on model.
8. **Cost:** what the treatment costs at the full count of pictures (count them from the story's cast and voices,
   kinds by act, cards, trophies, intro, seams, ending, loss and end card), from the time and redos this batch took,
   built and painted apart; and what the image tool (or the build route) did badly.

**What belongs to one work.** A kind of look is anyone's; one game's own creatures, characters, textures, interface,
music and names are not, and neither is a real video site's dress. From the research (its "Belongs to one work"
list, `belongs/look.json`, `belongs/format.json` and `belongs/genre.json`), list in the document what belongs to the
games, works and sites your look comes near, and what belongs to the real man (LN12 (1)), and hold every prompt,
model and drawn part to that list.

**Open every picture and every screen and look at it.** A prompt or a model is not evidence. Put contact sheets in
your art-run folder so a judge sees the whole batch at once.

The judges rank by eye first (does it look like its own game and like no existing one; is it unmistakably an SCP
site and a challenge video at once; would the owner, who loved vibrancy and disliked busy screens and orange on
black, want to play it; does the comedy sit on a place that stays frightening; does the plan read at a glance), then
by the measures, then by cost.

## The document

`docs/yard/beast/style/draft-codex.md`, with the two lines at the top, then headings for the eight parts above in
that order, then:

- **Painted or built**: which, and why it suits a comedy set in a horror place.
- **Carried and dropped**: what you carried from the last round's kept style, what you dropped, and why.
- **Belongs to one work**: the list, and how every prompt, model and drawn part was held to it, with what
  `belongs.py check` and `entries.py check` printed.
- **Decided in your seat**: each choice you made where the owner might have been asked, with the alternative and how
  to overrule it.
- **Open**, worst first.

Link pictures and screens by their paths in the art-run folder.

## Writing

Write plainly: short sentences, the result and not the story of finding it.

## When you finish

You get no second turn: finish the whole treatment in this run. Re-read `run/late-notes.md`; if a row was added,
follow it. Run `git status --short` on your three paths and on the repository with the sibling drafts' paths
excluded, and check that only your three paths changed. Your last message, a line each: the document's path and the
art-run folder; the treatment, its dominant hue and its light; painted or built, and what is drawn in code; pictures
made, failed and redone; each composed screen's red plus orange, near-black and dominant hue; the gate's result;
every late-note row id with how your treatment takes it or why it is not the treatment's; and what you leave open,
worst first.
````
- 2026-12-10T15:32:00Z Codex ended on its own: exit 0 in the wrapper's exit file with pid 61646, and one turn.completed in its own thread (01a26081-5989-7012-8e2a-14cd0f4c31d5). 22 min, 59 shell commands, 11.1 M input (10.9 M cached), 52.5 k output. Treatment 'Night Wash' (night blue; low white strips and wide grazing floodlights, a cool return off tile and wet concrete). Built with pnpm art:build: 41 kept finals (4 builds, 110 render events, 69 rerenders, 0 failed), 12 composed screens (6 screens x 2 sizes: three fights, the floor plan, home, a stairwell exchange) with masks, 3 contact sheets. Image tool called zero times. Doc 238 lines.
- Audit from the stream (audit.py in the seat scratch): wrote only in its three paths (lane status with siblings excluded: 310 entries under its art run, its doc, 66 under its models; 200 round-1 files removed, as briefed); no read of draft-1/draft-2 paths (its two git status runs passed exclusion pathspecs), story drafts, run/briefs, notes, judged, verdicts, results/T6/r2; of results/T6/r1 only synthesis.md; git read-only; no login/logout/sr; no image tool, so no provenance files; no absolute path or account name in what it wrote (grep here: none); no process left (pgrep). Dated comments: compose.py:139 (LN18), :426 (LN17). belongs.py and entries.py check on the doc rerun here: exit 0. Gate (its run, --runs in its scratch): art.hue-spread pass (examined 19), art.vibrancy-and-busyness pass (examined 23), both on the kept gloss finals, not on this draft. Nothing judged.
- Late notes re-read before finishing: LN6-LN25 (20 rows), no new row since LN25.
- 2026-12-10T15:33:33Z Report written: run/results/T6/r2/p0/draft-codex.md. Late notes at last read: LN6-LN25. No ask filed. Done.
