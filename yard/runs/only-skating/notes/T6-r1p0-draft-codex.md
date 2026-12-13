# T6 r1 p0 draft-codex: notes

- 2026-12-13T14:09Z Started. No notes file existed. Lane: yard-trunk-lanes/only-skating/graphics (branch yard/only-skating/T6, clean). Scratch: yard-trunk-lanes/only-skating/scratch/T6/r1/p0/draft-codex.
- Late notes read at start: LN257-LN274 and LN281-LN283 (LN281 placed T6; LN282 T7; LN283 A4).
- Task: brief codex with the same task as mine, run it headless on the codex block's model, keep what it writes. Judge nothing.
- Template: last-train's T6 codex seat (same harness, same day): its brief shape, run wrapper and stream audit, with only-skating's rows, story and paths.
- Seat direction: the three seat briefs differ only in name and the operating paragraph; no seat is given a direction. draft-codex is the last seat: it takes its own, differing from the others in dominant hue and light.
- No open ask to graphics. No image batch running at start (pgrep empty). art-runs/yard-only-skating is in the sparse cone, not yet on disk.
- Model: the codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra; the operator's swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as T2's codex draft and last-train's, beast's and delve's T6 codex drafts did. codex-cli 0.177.1.
- The story the lane holds: docs/yard/only-skating/story/synthesis.md (5.2 three grounds and lights, 5.3 fifteen parties with glance cues, 5.4 kept light, 6.1 the zine's page, 6.4 home and the stash, 8 intro/seams/ending/loss, 9 screens, 12 "To T6, the look").
- Direction: no seat is given one. The others can see research look.md's five directions (A cold blue haze, B paper and one hot rose, C violet nave, D azure noon, E acid lime on grey concrete). Codex is told its dominant hue is none of those leads and its light none of theirs as written, and to say how it differs from each and from the five earlier kept looks (last-train's precedent). LN267's finish holds for every treatment; whether it also takes LN271's eighties line is codex's choice, stated at the top.
- Painted: the theme's kind is not made of blocks.
- LN281 (placed T6, maintainer, 14:08Z): the brief passes it word by word: the Unbending on a picture every run sees (the intro's first picture), none of the listed cues on any party. LN282 (T7) and LN283 (A4) named as later stages'; the brief says no screen prints the Cook's name, since LN282 renames him.
- Sandbox probe passed (gpt-6.2-sol low, same flags as last-train's run): scratch, ~/.codex and ~/.cache/yard writable; Pillow 12.1.1, numpy 2.4.4, pnpm 10.28.2, node 25.8.1; network 200; pgrep refused in the sandbox ("Cannot get process list"); a nested own-login session answered OK and its rollout declares image_gen. Lane git status clean after.
- Gate dry run before codex (--runs scratch/pregate): art.hue-spread and art.vibrancy-and-busyness fail examined 0 (no art block in game.json before the synthesis); art.public-paths pass examined 0. Expected before a style is picked.
- Late notes re-read: LN257-LN274, LN281-LN283; no new row.
- 2026-12-13T14:14:45Z Late notes re-read before launch: LN257-LN274, LN281-LN283; no new row. Brief written: scratch codex-brief.md (kept there, the file as sent). Launching run-codex.sh (gpt-6.2-sol, xhigh, workspace-write + network, --add-dir seat scratch, ~/.codex, ~/.cache/yard; TMPDIR=seat scratch codex-tmp; approval never). Events, stderr, last message, start/exit markers with codex's pid in the seat's scratch.
- The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Style for `only-skating`: draft-codex, round 1

You make one treatment for stage T6 (style) of the game `only-skating`, round 1. Three drafts work blind and at the
same time, each one treatment. Judges rank them, a referee reads them, and a synthesis picks one and writes the style
packet. You are `draft-codex`. Commit to one treatment. Do not hedge between several.

## Where you are

- Your working root (`.`) is the graphics lane's checkout of the repository. Every relative path below is from it.
  `pnpm` commands run in `./yard`.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/only-skating/`. Read it there, not
  in your working root: the copy under `./yard/runs/only-skating/` may be out of date.
- You write only these two paths in the repository, and make their folders:
  - `art-runs/yard-only-skating/style/draft-codex/`: everything the treatment makes (prompt blocks, job files,
    pictures, mattes, the parts drawn in code, the composing script, the composed screens and their masks, contact
    sheets).
  - `docs/yard/only-skating/style/draft-codex.md`: the treatment's document.
  Write nothing else in the repository: no game code, no `game.json`, no `style/poses.json`, no references file, no
  packet, no model under `yard/games/only-skating/art/`, no change to any tool.
- Your scratch folder is `~/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/scratch/T6/r1/p0/draft-codex/codex-work/`.
  Every scratch file goes there and nowhere else: a command's output, the art check's JSON, the gate's verdicts, a
  working copy. Other seats run at the same time and must not share a scratch file with you. `TMPDIR` is already set
  to a folder of this seat's own; leave it as it is (the image tool makes its work folders there). Run Python as
  `python3 -B` with `PYTHONDONTWRITEBYTECODE=1`.
- Keep `codex-work/NOTES.md` in that scratch folder as you go: one line at each step (what was made, what failed,
  what is next). If it exists when you start, read it first and carry on from it.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`, `ls-files`, `status`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, an image tool of your own
  session) and send no message to anyone. Start no browser and no server. Start no process that outlives your run:
  nothing in the background, no `nohup`, no `&`; wait for each command, a batch included, to end. Ask nobody
  anything: make each choice and say why in the document.
- The network is on for the image tool. Fetch no references from the web: the research has measured them.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path in your
  document, scripts, job files or notes. The image tool's provenance files (`<picture>.png.json`) are its own output:
  keep them as it writes them.

## Blind

The other two drafts write while you work, into `art-runs/yard-only-skating/style/draft-1/` and `draft-2/`,
`docs/yard/only-skating/style/draft-1.md` and `draft-2.md`, and `yard/games/only-skating/art/built/draft-1/` and
`draft-2/`. Open, list and search nothing in those paths, and exclude them from every repository-wide search and from
every `git status` (use a pathspec of your own two paths). Do not read `run/briefs/`, `run/notes/`, `run/judged/`,
`run/verdicts/` or anything under `run/results/T6/`. In `docs/yard/only-skating/story/` read only `synthesis.md`: it
replaced the drafts beside it.

## The game

The owner's theme, in their words (`theme` in `run/run.json`). It names a number, 720, which stays as it is:

> In the grim darkness of the far future there is only Skating: the Imperial Guard wants your booty, the Orks want to
> eat you, Trazyn wants you off his lawn, and you can choose the power of Chaos, which never ends well, unless you can
> do a 720.

`only-skating` is the working id. The story stage has run: the game is *Only Skating*
(`docs/yard/only-skating/story/synthesis.md`; the same story as data is `yard/games/only-skating/bible/story.ts`).
The places, cast, lights, run page and home you draw are that story's. Scuff, a small teenage skater, crosses a
cathedral city at war, then the front, then an ancient lord's dome, to skate the Deep End, the oldest pool there is.
The Levy (unpaid conscripts) want her loot, the Greedyguts (green brutes) want to eat her, Lord Alabaster (a tall
silver skeleton who lifts every great skating ground out of the world on chains) wants her off his ground, and
Velvet, the dark gods' salesman, sells her their power, which always costs later unless she lands a 720.

The theme names parties, a collector and a tagline that belong to another game. By LN266 and LN274 this game takes
none of that game's names, characters, designs, art, text or look. Every party is one of the theme's roles and wants,
with a name and a design of this game's own.

It is the yard's sixth game. The kept looks before it: Four Dollars and Her Mark (orange and red, painted, style B);
The King Below (indigo, violet and azure, block-built); Everybody Back In (cyan-led gloss with a bottle-green line and
the hero's pink); The Last Train Out of Hell (`docs/yard/last-train/style/packet-night-line.md`: a painted storybook
finish with a plum line, coloured nights of violet dusk, iron blue and bottle green, raspberry for its villain). Its
look is none of theirs.

`run/late-notes.md` holds the rows the owner and the maintainer added for this run. Read all of it now, and again
before you finish. Its rows outrank this brief where the two differ, and a row adds work and never narrows it. At this
brief's writing it holds LN257 to LN274 and LN281 to LN283:

- **This stage's own (placed T6).** LN281, the maintainer's, word by word: "The armoured knights (the Unbending) go
  onto a picture every run sees, as T2's referee asks (yard/runs/only-skating/results/T2/r1/p0/referee.md, finding
  4), and they keep a design of the game's own: big armoured zealots are a trope, and no picture or prompt draws them
  toward Warhammer 40,000's Space Marine (rows LN266 and LN274), so none carries its oversized rounded shoulder plates,
  its backpack power unit, a winged skull or two-headed eagle on the chest, chapter numerals or heraldry, its grilled
  or beaked helmet or its boxy rifle, and the same holds for every party: a party is known by its trope and its own
  joke, never by a cue that is that game's design." So the intro's first picture (*The city*, which every run sees)
  holds the Unbending on the walls or a bridge, known by the trope (giants in plate, a helmet that hides the face, a
  file that moves as one) and by their own joke (they cannot turn fast), with none of those cues. You may read that
  referee file's finding 4 and nothing else in `run/results/`.
- **The look's own rows, placed earlier and carried here.** LN267 (instruction, kept): the style's finish is that of
  the fan film Astartes, its weight, grit and cinematic light, on the game's own designs. The owner: "I want the style
  to be absolutely perfect, like that one fan film." LN271 (guideline, loose): the owner allows the style to be the
  1980s one, built as a style candidate drawn from the punk-gothic science-fiction illustration of 1980s Britain and
  its skate-zine ink, shown beside the fan-film finish at this stage, with no Games Workshop picture or design copied.
  LN272 (instruction, kept): the owner asked for Games Workshop's 1980s style to be copied; the session declined
  (BRIEF 5.39), so that decade's candidate draws on the wider 1980s British illustration and copies no Games Workshop
  picture or design. LN266 (guideline, loose, and declined the same way): none of Warhammer 40,000's names,
  characters, designs, art, text or look. LN269 (instruction, kept): the parties are the far future's well-understood
  tropes (armoured knights of a fanatic empire, its conscript infantry, skeletal metal undead, green brutes, dark gods
  who sell power), each known at a glance, each the game's own design. LN273: many parties, none of that game's
  factions. LN274: the theme's parties read as roles and wants, each with a name and design of the game's own. LN258:
  the grim dark far future, and what the player does there is skate. Read rows LN266 and LN272 in
  `yard/harness/ledger/rows.json` too.
- **The story stage's, already in the synthesis.** LN259 to LN262, LN264, LN268, LN270. Draw them as the synthesis
  does. LN265 is the owner's verdict on the setting's maker; it is never a reason in your document. LN257 is T0's.
- **Later stages'.** LN263 is the mechanic's (T3): your screens leave room for a line of tricks and the spin toward a
  720 and decide none of its rules. LN282 is T7's: it renames the Act 2 boss, the Cook, so no composed screen prints
  his name; draw him as the Cook. LN283 is A4's (Act 2's home and Act 3's order); nothing in the look settles it, and
  Scuff is drawn on her board.

The owner's taste, from the targets and the research: "I love the vibrancy of B" (`art.vibrancy` in
`yard/harness/targets.ts`); "I just wish it weren't so busy" (`art.busyness`); and of earlier work, "all of your
designs are primarily orange/black" (`docs/yard/only-skating/research/look.md`, finding 1 and section 9).

The owner's rows for this stage:

- The picked art style exists before the mechanic is designed (L13-style). The style does not depend on how a turn
  plays.
- The art direction is picked from candidates shown side by side on composed game screens, vibrant and not busy (L57;
  held by the check `art.vibrancy-and-busyness`).
- The art matches real examples of the named style, and no one hue carries both the light and the clothes (L58; held
  by the check `art.hue-spread`).

Lines this stage carries:

- The controls a player touches most (end turn, energy) are drawn in this game's own character, the style's or the
  theme's, and keep their plain meaning; panels stay flat (L61).
- Art briefs name the existing tools in `yard/tools/art` and forbid new pipelines (P13).
- A report ends with what was done and what is open, and offers no follow-up automation (P17).
- The run page between fights is drawn as a thing of this game's world (a map of its place, with the way taken, the
  ways open and the ways shut), so a glance says where the player is and what is being chosen (B5.27-run-page). Here
  it is the old skaters' zine, one double page an act (synthesis 6.1).
- When the theme names a game or a genre, this game is unmistakably of that kind in its verbs, its run and its look,
  and takes nothing that is that game's own (B5.25-kind). The kinds are skating and the roguelike deckbuilder of Slay
  the Spire's sort: a hand below, foes with intents over them, plates under the figures, and a skater on a board in
  every picture, on stairs, rails, ledges, bowls and pools.
- A send-up of a real person, company, product or site takes none of their names, face, voice, logos, layout or trade
  dress (B5.26-send-up). No real skater, skate brand, deck graphic, park or slogan is drawn.

## Read

- `run/late-notes.md`, every row; LN281 word by word. `run/run.json`.
- `yard/harness/stages/T6.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/only-skating/brief.md` and `yard/games/only-skating/game.json`.
- `docs/yard/only-skating/story/synthesis.md`, all of it, and closely: "On one page"; 3.1 and 3.2 (Velvet and the dark
  gods); 4 (the cast, who they are in a line each); 5.1 to 5.4 (how the far future works; the three acts' grounds and
  lights; the fifteen parties and each one's cue at a glance; what is kept light and left out: nobody shown eaten, no
  shoulder badges, chest eagles, wax seals, cog-and-skull, death's-head caps, ankhs or green-lit pyramids, no four
  gods, numbers, god colours, marks or star, and the brutes take none of the setting's fungus, accent, teeth-money or
  red paint); 6.1 (the zine's page, the run page); 6.2 to 6.6 (the stops, home and the stash, the gods' offer and the
  cracks of dark light in her board, what she carries); 8 (the intro's three pictures, the seams, the ending, the
  loss); 9 (the screen list); 12 (the built things of a fight and where a foe stands, the light and dark of each place,
  what is made from what, and "To T6, the look").
- `docs/yard/only-skating/research/look.md`: all of it (the measured references, grim without orange on black, the two
  candidates measured, the five look directions, the copy checks, what it means for T6).
- `docs/yard/only-skating/research/style.md`: all of it (the finish's sources and the eighties' sources, in words; where
  each candidate's palette falls; its copy checks).
- `docs/yard/only-skating/research/research.md`: section 4.3 (what the game takes nothing of), section 5 (the look),
  section 7 (copy checks), section 8.4 (the sixteen questions whose first stage is T6) and the T6 questions of 8.1
  (Q-skate-12, Q-genre-12, Q-grimdark-2, Q-xenos-6, Q-house-7, Q-skate-5), and the list "Belongs to one work" at its
  end; `docs/yard/only-skating/research/belongs/look.json`, `belongs/style.json`, `belongs/grimdark.json`,
  `belongs/xenos.json`, `belongs/skate.json`, `belongs/founder.json`, and `belongs/own.txt` (the owner's own words,
  which no check treats as a match).
- `docs/yard/only-skating/research/references/references.json` and `sources.json` (the measured references).
- `docs/yard/harness/DESIGN.md`: the T6 row of the stage graph (search `| T6 style`) and sections 7.1 to 7.3 (what is
  made for each game, the order and budget, the art checks).
- `docs/yard/harness/WORDS.md` and `docs/yard/only-skating/words/VOICE.md`: every word a player reads on a composed
  screen is held to them.
- `yard/harness/targets.ts`: `art.hue-spread`, `art.hue-margin`, `art.vibrancy`, `art.busyness`, `art.outline`,
  `slots.image-jobs`, and `SIZE_GRID`. A target's number lives there and nowhere else: quote it from there; never
  write it as your own.
- `yard/packages/shell/src/ui/plate/Plate.tsx`, `PlateParts.tsx` and `IntentChips.tsx`: the shell's plate under a
  figure (health as numbers and a bar, Block's shield, the status row) and its intents, and
  `yard/packages/shell/src/ui/hand.ts`: the hand.
- Models of a treatment and of what the tools do (their looks are not yours): `docs/yard/noir/style/PROBE.md`
  (identity across poses with model sheets passed as references, transparency, keys) and
  `docs/yard/noir/style/packet-B.md` (the style the owner loved for its vibrancy); `docs/yard/beast/style/packet-gloss.md`,
  `docs/yard/delve/style/packet.md` and `docs/yard/last-train/style/packet-night-line.md` (kept packets). Read no
  draft of another game.
- The tools, from their own headers and help text, below.

## The tools (use these; build no other pipeline)

- **Pictures:** `python3 -B yard/tools/art/codex_image.py` only. `gen --prompt ... --out ... [--ref ...]
  [--transparent]` for one; `batch JOBS.json -j 3` for a list (at most `slots.image-jobs` at once); `matte` turns a
  flat key into alpha. Model sheets passed as `--ref` keep one figure the same across poses (PROBE.md). No other image
  generator, and no face or figure drawn in code.
  - The three drafts share this tool. It holds the machine's image lock and runs one batch at a time; leave
    `YARD_IMAGE_LOCK` unset. Before every batch or gen call, also run `pgrep -fl codex_image.py`; if another draft's
    job is running, wait for it to end, then run yours. If your sandbox refuses `pgrep`, say so in your notes and let
    the lock order the batches.
  - It spends the owner's own plan. DESIGN 7.2 budgets about 80 pictures for the whole stage, so make about a third
    of that, and redo only what fails to read.
  - A usage limit, or a session with no image tool, is reported in the document and in your last message. Do not loop
    on it: the batch stops itself after three failures in a row.
  - Never run `codex login` or `codex logout`, and never run `sr`.
  - Name no artist, living or dead, in a prompt: describe the look. The belongs rows name the artists and works no
    prompt may name.
- **Measures:** `pnpm yard art check <folder> --game only-skating` (`yard/harness/cmd/art.ts`; its header lists the
  parts: hue, vibrancy, busyness, consistency, likeness and more). The game has no picked style yet, so the check reads
  the harness's fallback references, `yard/tools/art/check/references/only-skating.json`; it says which file it read.
  Run it on your pictures and on your screens, unchanged; write its `--json` into your scratch folder.
- **The gate:** `pnpm yard check --stage T6 --game only-skating --runs <your scratch folder>/gate-runs`. It runs the
  stage's registered checks: `art.hue-spread` (band), `art.public-paths` (gate), `art.vibrancy-and-busyness` (band).
  The game's manifest names no art run until the synthesis, so the two bands may read nothing of yours; print what it
  said either way. `art.public-paths` reads every JSON file under `art-runs/yard-only-skating/`: every path in them is
  from the repository's root, the home folder as `~`. `python3 -B yard/tools/art/paths.py fix <folder>` mends a file
  written otherwise.
- **Names:** `python3 -B yard/tools/research/belongs.py check --dir docs/yard/only-skating/research FILE...` on your
  document and on every prompt and job file. Run no other subcommand of it.
- **Composing:** one small script of your own, inside your art-run folder, that lays out the screens from your
  pictures and your drawn parts with Pillow. It draws and places; it does not generate or measure.
- A defect you find in a shared tool goes in the document's Open list, with what you ran and what it did. You do not
  fix it.

## The task

Work one treatment out whole under `art-runs/yard-only-skating/style/draft-codex/`, with its document at
`docs/yard/only-skating/style/draft-codex.md`.

**Your direction.** The seats are given no direction. You are the last seat: you take your own, differing from the
others in dominant hue and in light. You cannot see them. What they can see is the research's five look directions
(`look.md` section 7: A a cold blue haze with azure beside it, lit from behind, the finish; B a paper-white ground at
high key with one hot rose, the eighties; C a violet nave at night lit from inside by violet and magenta lamps; D
azure noon in the bowl, flat light with short hard shadows; E acid lime on grey concrete under a white overcast). So
your dominant hue is none of those five's leads (blue, azure or cyan, rose, violet or magenta, lime), and your light
is none of theirs as written. Name the treatment, its dominant hue and its light in two lines at the top of the
document, and say how it differs from each of the five and from the five earlier kept looks.

**The finish and the decade.** LN267 is an instruction for the style, so your treatment carries the fan film's
finish: weight, grit and cinematic light, on the game's own designs. The research reads that finish in words only
(`style.md` 2.1: weight, silence, a cold grounded eye; 2.2 and 4: backlight and smoke, coloured practical light
through haze); no frame of the film was fetched, and you fetch none. LN271 allows the eighties candidate (black line,
cut lettering, one loud flat spot colour off red, on a pale ground). Choose whether your treatment also takes the
eighties' line and lettering on its own hue, or keeps the finish alone; say which in the top two lines and why.

**Colour.** Take each place's colour from the story's own ground, dark and light (synthesis 5.2 and 12: *Holy
Ground*, the cathedral city's wet grey slate and black marble under a cold haze and searchlights through smoke, violet
through the naves' tall windows, dark the deep stone between lamps; *No Man's Land*, pale grey concrete and dried grey
mud under a flat white overcast and white flares, the cooking fires the only warm points, dark the trench floor, so
the brutes' green is the loudest thing in it; *The Deep End*, sun-bleached pale concrete under the dome's painted
noon, even and shadowless, dark only the cracks of the gods' light and the lord's coat), and from sky, water, fog and
stone. The synthesis gives the light; the style decides the colour, and none of the places is led by orange or by
near-black. Never let it drift to orange on black: fire and sparks are the smallest hot things on a coloured ground
(`look.md` section 5); the near-black comes from silhouettes, never from the sky. The gods' light is the same in every
act (a crack of dark light in her board, the wagon's armour, the cleaver, the Oathless's plate, the pool floor,
Velvet's board): choose its colour and keep it the one sign of the gods. The brutes' green must keep its outline on
its ground (research 9.2, Q-look-4, Q-xenos-9); say how your hue does that.

**Painted.** The stage text allows a built treatment (models of cubes) only where the theme's kind of game is made of
blocks. This one is not, so the treatment is painted.

A treatment holds:

1. **The style paragraph and the prompt blocks**, written so the image tool returns one look across pictures, with no
   word that pulls one existing game's look. Describe creatures by silhouette.
2. **The pictures**, all through `codex_image.py`. Keep every prompt and job file, so each picture can be made again.
   - **The hero.** Scuff (synthesis 4): a small teenage girl, scabbed at both elbows, in a patched coat with a bag
     across her back and the zine in it; cheerful and stubborn; on a skateboard in every picture, its parts shown and,
     when she owes, cracks of dark light in it. Idle, attack (a trick that lands on a foe or a spot) and hit (a bail
     or a blow), and her model sheet, so she is one face across pictures.
   - **The villain.** Velvet (synthesis 3.1): tall and thin, a young face and old eyes, a long coat of black velvet worn
     shiny at the elbows, an old beautifully kept board whose wheels spin a finger's width above the ground; he leaves
     no tracks and never hurries. A model sheet, and one picture of him (on the rail over the stash, Act 1's home), so
     he is one face across his pictures.
   - **An enemy of each act in idle, attack and hit**, from the act's parties (synthesis 5.3; the spine's are the Levy
     in Act 1, the Greedyguts in Act 2 and the Attendants in Act 3), standing where a fight stands them (synthesis
     12: on the stair above or below, on the rail ahead, in the nave; along the trench, on the rim, in the air,
     underfoot; on the exhibit with her, at the coping, behind her polishing). Each read as its trope at a glance by
     its cue in synthesis 5.3, in a design of the game's own (LN269, LN281).
   - **A bystander**: one of the story's people (Wheels, Nibs or Sergeant Tolley; synthesis 4).
   - **Card pictures** across the three places, at least one in each: tricks, in skating's common words (synthesis 12,
     "To A3"; no trick named for a person).
   - **Relics**: two board parts (synthesis 6.6: wheels, bearings, trucks, griptape, a better deck), each from a place.
   - **The intro's first picture** (synthesis 8.1, picture 1, *The city*, with the Unbending in it by LN281) and **one
     cutscene panel** (one of section 8's seams or the ending).
3. **Drawn in code, not generated:** terrain, ground, the spot's built things where a figure stands, item icons, card
   frames, intent tokens, status chips, the plates, the controls (end turn and energy, L61), and the zine page's marks.
4. **Composed screens**, built by your script from the pictures and the drawn parts, in
   `art-runs/yard-only-skating/style/draft-codex/screens/`, each at the size grid's largest and smallest sizes
   (`SIZE_GRID` in `targets.ts`):
   - **A fight in each act's place** (three). Scuff on her board and the foes where a fight stands them, on the act's
     own skating ground (stairs, rails and marble; trench walls and crater rims; plinths, ropes and pool coping);
     intents over the foes as a symbol and a number; the shell's plates (health as numbers and a bar, Block, the status
     chips) and the hand laid under the figures' feet, with a rarity mark on each card's frame; the end-turn and energy
     controls drawn in this game's own character with their plain meaning, on flat panels (L61). Answer research
     Q-look-7 and Q-genre-12 on these screens: the fight reads as skating (a board under the hero, a line of tricks,
     the spin toward a 720) as well as a deckbuilder, and the figures, the ground and the hand share the screen without
     clutter (Q-look-6).
   - **The run between fights**: the zine's double page for one act (synthesis 6.1): a hand-drawn map of the act's
     place in many skaters' inks, Scuff's own pen line solid behind her, her little figure at the stop she is on, the
     ways open in dotted pencil with every stop drawn by its kind, the ways shut scribbled over or with BUST across
     them, a lifted spot as a square hole with a chain drawn up from it, the boss drawn big at the far edge, and the key
     along the bottom margin in plain words (Fight, Hard fight, Stash, Rest, Shop, Boss). Its blots of black ink with
     DON'T over them mark where the gods wait. It is a prop of the world under your finish (synthesis 6.1, last
     paragraph).
   - **The home**: Act 1's home, under the oldest rail in the city (synthesis 6.4): the stash of two things left by
     earlier skaters and a third wrapped in a page with DON'T on it, and Velvet on the rail.
   Name each file for what it shows and its size. Write each screen's figure mask beside it as
   `screens/masks/<the screen's file name>` (figures over 127), so the check reads each figure's outline on its
   ground. A composed screen carries few words; every word a player reads is held to `docs/yard/harness/WORDS.md`.
5. **Measures** of every picture and screen with `pnpm yard art check <folder> --game only-skating`: red plus orange,
   near-black, dominant hue, chroma, and edges where figures stand, beside the game's references. Print them in the
   document, with the gate's output. A treatment led by orange or by near-black fails; so does one whose figures lose
   their outline on their ground. Say where the treatment sits against the references' chroma band (Q-look-5).
6. **One face, one person:** Scuff and Velvet recognisable across their pictures, with the check's likeness part run
   on them and its result printed.
7. **The pose plan for motion**, from the start: idle, attack with a contact frame, hit, recover, defeat, for Scuff
   and for the foes. Say how each pose is made and kept on model, and how a landed 720 reads (synthesis 12: two full
   turns in view, four wheels ringing the ground; Q-skate-5).
8. **Cost:** what the treatment costs at the full count of pictures (count them from the story's cast, the fifteen
   parties, cards, board parts, intro, seams, ending and losses), from the time and redos this batch took; and what
   the image tool did badly.

**What belongs to one work.** A kind of look is anyone's; one game's own creatures, characters, textures, interface,
music and names are not. From the research (its "Belongs to one work" list, `belongs/look.json`, `belongs/style.json`
and the copy checks of `look.md` section 8, `style.md` section 5 and research section 7), list in the document what
belongs to the works your look comes near (among them Warhammer 40,000 and Games Workshop's own looks, the fan film,
the skating kind's founder, Skate Story, Rollerdrome, Bomb Rush Cyberfunk, Jet Set Radio, 2000 AD and the American
skate-deck marks), and hold every prompt to that list, with LN281's cues and synthesis 5.4's among them.

**Open every picture and look at it.** A prompt is not evidence. Put contact sheets in your art-run folder so a judge
sees the whole batch at once.

The judges rank by eye first (does it look like its own game and like no existing one; does it carry the fan film's
weight, grit and cinematic light; would the owner, who loved vibrancy and disliked busy screens and orange on black,
want to play it; does every party read as its trope at a glance in a design of the game's own; is it unmistakably a
skating game), then by the measures, then by cost.

## The document

`docs/yard/only-skating/style/draft-codex.md`, with the two lines at the top, then headings for the eight parts above
in that order, then:

- **The finish and the decade**: how the painted finish meets LN267 in a still picture (Q-style-1), and whether and
  how it takes LN271's eighties (Q-style-2), off Games Workshop's look (LN272, Q-style-5).
- **The parties at a glance**: how each of the fifteen parties of synthesis 5.3 is told apart on your ground (by
  silhouette, its own colour or its light; Q-look-4, Q-grimdark-2, Q-style-6), with the Unbending's design under
  LN281, and which you painted.
- **The research's questions**: each of the sixteen T6 questions of research 8.4 (Q-style-1 to Q-style-6, Q-look-1 to
  Q-look-7, Q-founder-8, Q-grimdark-11, Q-xenos-9) and the six of 8.1 that name T6 (Q-skate-12, Q-genre-12,
  Q-grimdark-2, Q-xenos-6, Q-house-7, Q-skate-5), answered in a line as your treatment settles it, or left open with a
  reason.
- **Belongs to one work**: the list, and how every prompt was held to it, with what `belongs.py check` printed.
- **Decided in your seat**: each choice you made where the owner might have been asked, with the alternative and how
  to overrule it.
- **Open**, worst first.

Link pictures and screens by their paths in the art-run folder.

## Writing

Write plainly: short sentences, the result and not the story of finding it.

## When you finish

You get no second turn: finish the whole treatment in this run. Re-read `run/late-notes.md`; if a row was added,
follow it. Run `git status --short -- art-runs/yard-only-skating/style/draft-codex docs/yard/only-skating/style/draft-codex.md`
and `git status --short -- . ':!art-runs/yard-only-skating/style' ':!docs/yard/only-skating/style' ':!yard/games/only-skating/art'`
and check that only your two paths changed. Your last message, a line each: the document's path and the art-run
folder; the treatment, its dominant hue and its light; whether it takes the eighties; what is painted and what is
drawn in code; pictures made, failed and redone; each composed screen's red plus orange, near-black and dominant hue;
the gate's result; every late-note row id with how your treatment takes it or why it is not the treatment's; and what
you leave open, worst first.
````
- 2026-12-13T14:14:48Z Codex run started: wrapper pid 86073, thread 01a26fc1-9a35-71c3-afe4-fd238aa99434 (gpt-6.2-sol, xhigh). First stream items are the machine config's deprecated multi_agent and hook-trust notices; stderr holds only the figma MCP sign-in warnings. At 14:53Z still running (167 commands, art-run folder has jobs, raw, matte, parts, screens, compose.py). Late notes re-read: no new row.
- Codex run ended on its own: exit 0 at 15:06:54Z, from wrapper pid 86073's own marker, and turn.completed on thread 01a26fc1-9a35-71c3-afe4-fd238aa99434 (the stream's one thread). 52 min, one turn, 106 commands, 40.0 M input tokens (39.7 M cached), 100.7 k output (42.4 k reasoning).
- What it wrote: treatment "Counterlight" (lead silvered yellow; light a low reflected sidelight, yellow bounce on wet material, under cold haze). Painted; the eighties kept to the zine's hand ink only. 31 pictures from 33 jobs in five batches through codex_image.py, 2 failed calls (image moderation declined the first two Greedygut motion requests, replaced by a ladle-on-pot attack and a recoil), 5 redos; 15 mattes; 3 code-drawn fight grounds; 10 composed screens (3 fights, the zine page, the stash home x 1024x768 and 2560x1440) with masks; 4 contact sheets; compose.py; 40 prompt files. Doc docs/yard/only-skating/style/draft-codex.md, 348 lines. Art run 123 MB.
- Audit from the stream (audit.py, scratch audit.txt): no command touched draft-1/draft-2 paths, story drafts, run/briefs, notes, judged, verdicts or results/T6; run-folder reads were late-notes.md, run.json and referee.md lines 96-125 (finding 4 is 102-113; codex's last message says the first read took adjacent text); git only `status --short` with its own pathspecs; no web host; no login/logout/sr; no background process; writes only to its art-run folder, its doc and the seat's codex-work. pgrep refused inside the sandbox again; the image lock ordered its batches. No codex_image process left.
- Lane: git status shows only its two paths, untracked. Files newer than launch outside the seats' paths: two git-ignored .pyc files (yard/tools/research/__pycache__/readers, yard/tools/art/check/__pycache__/measure, 14:15:25Z and 14:27:30Z). Codex ran Python with -B and PYTHONDONTWRITEBYTECODE; the lane is shared with draft-1 and draft-2, so they are unattributed. Left in place (ignored, not this seat's).
- Rerun here: belongs.py check on the doc, exit 0, no output; no absolute home path or account name in the doc or the art run's md/json/txt/py files; gate (--runs scratch/postgate): art.hue-spread and art.vibrancy-and-busyness fail examined 0 (no art block before the synthesis), art.public-paths pass examined 132 (codex's own run: 131; the count includes every seat's JSON under the art run). Nothing judged.
- Late notes re-read before finishing: LN257-LN274, LN281-LN283; no new row. No asks to graphics.
- 2026-12-13T15:09:01Z Report written: run/results/T6/r1/p0/draft-codex.md. Late notes at last read: LN257-LN274, LN281-LN283. Done.
