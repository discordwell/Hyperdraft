# T6 r1 p0 draft-codex: notes

- 2026-12-19: started. Lane is the graphics lane of pelagic (branch yard/pelagic/T6). Scratch made by `pnpm yard stage scratch`.
- Late notes read at start: LN2001..LN2047 (47 rows). Mine: LN2018 (lesson), LN2033, LN2034, LN2037, LN2040, LN2044, LN2047, LN2036 (how to run Codex). LN2019..LN2021 not mine (LN2022).
- Plan: write Codex a brief (direction of its own, differing from A lime and E engraved grey; not led by blue/cyan/azure, orange or near-black), run `codex exec` with gpt-6.3-astra at xhigh headless, code under yard/games/pelagic/art/look/draft-codex/, renders to art-runs/yard-pelagic/style/draft-codex/, doc at docs/yard/pelagic/style/draft-codex.md. Open every render, send faults back, at most three rounds (LN2037).
- Model per LN2036: gpt-6.3-astra at effort xhigh (the codex block's `strongest` in the installed pstack models.json), codex-cli 0.179.0, `--skip-git-repo-check`. Sandbox workspace-write rooted at the lane, network on, approval never; writable roots added: this seat's codex-work scratch and the machine's worker-lock folder (the browser slot of packages/lock/src/browsers.ts lives there).
- Smoke test at effort low, same flags (thread 01a28de9-5d23-78f3-a406-bc63e9272472, exit 0): headless Chromium with picture-diff.ts's SOFTWARE flags gave WebGL2 on SwiftShader under the browser slot; `pnpm yard art check --game pelagic` ran (references: the harness's fallback, yard/tools/art/check/references/pelagic.json); a write under art-runs/yard-pelagic/style/draft-codex worked and was removed. Lane clean after.
- Yard looks' full band shares (T1's measures behind look.md table Y) copied from T1's look unit scratch into this seat's codex-work, with T1's distance script, so Codex can give its distance to the nearest yard look by T1's method.
- Late notes re-read: LN2001..LN2047, no new row.
- 2026-12-19T10:50:14Z Round 1 started: brief written; codex pid 404049 (gpt-6.3-astra, effort xhigh). Every output (brief, event stream, error stream, last message, start and exit markers carrying codex's pid) is in this seat's own scratch folder, r1/. The brief as sent, with this machine's folders written as <worker-skill>, <run>, <scratch> and <t1-look-scratch>:

````markdown
Read <worker-skill>/worker.md before anything else.

# The style of `pelagic`, one treatment: draft-codex

You write one draft of stage T6 (the style) of the game `pelagic`, round 1. Three drafts are made at the same time;
judges rank them by eye first (does it look like its own game and like no existing one; would the owner, who asked for
vibrancy and disliked busy screens and orange on black, want to play it), then by the measures `pnpm yard art check`
prints, then by cost. A referee reads the result against the stage's rows. You are `draft-codex`, the last draft: you
take a direction of your own. Commit to one look. Do not hedge between several.

The seat that runs you will open every render you make and may send you back, with the faults it sees, up to two more
times in this thread.

## Where you are

- Your working root (`.`) is the graphics lane's checkout of the repository. Every relative path below is from it.
  Commands run in its `yard/` folder unless a step says otherwise.
- `run/` means the run folder `<run>/`. Read it there, not in your working root:
  the copy under `./yard/runs/pelagic/` can fall out of date.
- You write only these paths:
  1. `yard/games/pelagic/art/look/draft-codex/`: the treatment's code, and the script that renders it. Text files
     only. It is committed later by the stage's integrator, not by you.
  2. `art-runs/yard-pelagic/style/draft-codex/`: the renders and their JSON sidecars. `.gitignore` holds Pelagic's
     pictures out of the repository; they are never committed, and any machine makes them again by your script.
  3. `docs/yard/pelagic/style/draft-codex.md`: the treatment's document.
  4. Any scratch file (a bundle, a log, a working copy, a tool's output) goes in
     `<scratch>/codex-work/` and nowhere else: not the OS
     temp folder, not the lane's tree.
  Write nothing else: not `game.json`, not `yard/games/pelagic/skin/`, `style/`, `client/`, the shell, the harness,
  any other game's folder, or any other seat's folder. Run Python as `python3 -B` with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`, `ls-files`) is fine.
- Use no connector or app tool and no image generation of any kind: not `yard/tools/art/codex_image.py`, not an image
  tool, not a downloaded texture, model, font or picture. Every shape, colour and letter on screen is made by your
  code. Send no message to anyone. Ask nobody anything: make each choice and say why.
- **One browser at a time.** The machine has one browser slot (`slots.browsers` in `yard/harness/targets.ts`). Every
  browser you open is opened inside `withBrowser` from `yard/packages/lock/src/browsers.ts`, which waits for the slot
  and gives it back. Close every browser and every server you start before your turn ends. Start no pool of sim
  workers.
- The repository is public. Write no hostname, address, key, account name or home-folder path into anything in the
  repository. A JSON sidecar names a file by its path from the repository's root; run
  `python3 -B yard/tools/art/paths.py fix art-runs/yard-pelagic/style/draft-codex` and
  `python3 -B yard/tools/art/paths.py fix yard/games/pelagic/art/look/draft-codex` when you are done (the gate
  `art.public-paths` reads every JSON file under both).

## Blind

Two other drafts write while you work: `draft-1` and `draft-2`, in `yard/games/pelagic/art/look/draft-1/` and
`draft-2/`, `art-runs/yard-pelagic/style/draft-1/` and `draft-2/`, and `docs/yard/pelagic/style/draft-1.md` and
`draft-2.md`. Open, list and search nothing of theirs, and exclude those paths from every repository-wide search. Do
not read `run/briefs/`, `run/notes/`, `run/results/T6/` or `run/verdicts/`.

## The game

The owner's theme, in his words (`theme` in `run/run.json`):

> It's a game about fighting through teh deep sea but it plays like MTG.

The title is Pelagic (LN2001). The story is decided: `docs/yard/pelagic/story/synthesis.md` (read section 4, the
cast; section 5, the world, above all 5.2's grounds and lights of each depth; section 6, the run between fights:
6.1 the run page, 6.2 the stops, 6.4 the den, 6.5 what she carries; section 8, the intro, seams and ending; section
14, "The built things of a fight" and "To T6, the look"), the story as data `yard/games/pelagic/bible/story.ts`, and the
screen marks `yard/games/pelagic/bible/screens.json`.

In short: a dead whale sinks to the bottom of the sea with every hunter in the sea after it, and Maren, an octopus
with a gang of fish, fights her way down to lay her eggs where it lands. Three acts are three depths: *The Blue* (the
twilight under the shelf, the sun's last light fading from above), *The Sparks* (no sun; every light is alive) and
*The Bottom* (a pale plain under falling snow, warm chimneys at its edge, the whale lying on it). The intro starts at
the shelf's edge, pale sand under bright water. There is no craft, no diver and no person: light comes from the
surface far above, from animals, and from the whale (LN2047). The fights play like Magic: The Gathering (LN2003): the
player's followers stay on her side of the table and attack and block; the deck holds sources of three colours of
mana, Glow, Drift and Heat (synthesis 5.3).

**The cast to draw** (LN2047, synthesis 14):

- The hero, **Maren** the octopus: eight arms until Auntie Glim's fight closes, seven after.
- The villain, **Carmine**, leader of a squid pack: red and white are his small accent.
- An enemy of each act: a squid of Carmine's pack (The Blue); a gulper, or a lure with jaws under it (The Sparks); a
  giant isopod (The Bottom).
- The bystander, **Old Hollis**, a huge, grey, half-blind, very slow sleeper shark.
- The rest of the story's cast, for the document's silhouettes and as many renders as you can carry: **Bosun** the
  grouper (his tail torn from Act 1's late scene), **Whisk** the goatfish, **Broadbill** the swordfish (Act 1's
  boss), **Auntie Glim** the anglerfish (Act 2's boss, a warm yellow-green lure), **Agnes** the vampire squid, and
  **the whale**.
- A relic: the glass bottle. The intro's first picture: the shelf's edge with the whale sinking past it. A cutscene
  panel: *Lights All the Way Down* (synthesis 8.2).

Every figure is a real animal and reads by its silhouette.

## Your direction

Read `docs/yard/pelagic/research/look.md` whole: its findings (1), the measures (3), the yard's looks (5, table Y),
the deep without the yard's blue (6), the deep without orange on black (7), the five directions (8), the copy checks
(9), what it means for T6 (10) and its questions (11). Also `docs/yard/pelagic/research/research.md` section 6 and
9.4.

- **Taken by the other drafts** (LN2047): draft-1 takes A, the lime mat (the floor where life feeds, one light from
  above on a pool of lit ground, deep green beyond it and never black). draft-2 takes E, the engraved deep with one
  living glow (grey line and wash at mid key, drawn in three dimensions by the code's own shading, and only living
  light coloured). Your look differs from both A and E **in its dominant hue and in its light**.
- **No look is led by the water's blue, cyan or azure.** That is the lead of this yard's other looks (look.md
  sections 5 and 6), and a look that comes out like theirs is not taken (LN2018, LN2034).
- **No look is led by orange or by near-black, and nothing is orange on black** (LN2018, L58; look.md section 7).
- **One look holds all three depths, each with a ground of its own.** Say how *The Blue* is the open sea without being
  led by blue, and how *The Sparks* stays dark without being led by near-black (Q-look-2). Take each place's colour
  from the story's own ground, dark and light (synthesis 5.2), and from sky, water, fog and stone; never let it drift to
  orange on black.
- **A look of its own** (LN2018, LN2034): it is compared with T1's real references of deep-sea games and art and with
  the looks of this repository's other YARD games before it is taken. Its distance to the nearest yard look must be
  more than delve's voxel look's distance to beast's (0.29); look.md section 8 says how far each direction sits.
  The yard's own screens, which T1 measured, are in
  `<t1-look-scratch>/yard-looks/` (read only) and its contact sheet
  `yard-sheet.png` beside that folder: look at them.
- **Vibrant and not busy** (L57): the owner asked for vibrancy and dislikes busy screens. Keep thickets, stipple and
  hatching out of the band where figures stand (look.md section 10).

Choose your direction, one of look.md's B, C or D or one of your own, within these lines. Put it in two lines at the
top of the document, with why.

## What a treatment is, for Pelagic

Pelagic makes no flat picture with an image tool and commits no binary (LN2033). Its look is a three.js scene drawn
in code (LN2037, LN2040). This stands in place of the stage's usual pictures made by an image tool and of its route of
cube models; the rest of the stage's task stands. The stage's own text is `yard/harness/stages/T6.draft.md` and how
it is judged is `yard/harness/stages/T6.judge.md`: read both.

### 1. The code

- A three.js scene, on the version the shell holds (`three` 0.180.0, `yard/packages/shell/package.json`), that draws a
  fight in each act's place: the water, the light, the ground, the hero, the villain, an enemy of each act in idle,
  attack and hit, and the bystander. Each figure is a form in three dimensions made in code and read by its
  silhouette.
- Drawn in code too: card pictures across the places (at least one card picture for each act's depth), the relic,
  the intro's first picture and the cutscene panel; and terrain, ground, item icons, card frames, intent tokens and
  status chips.
- The code lives under `yard/games/pelagic/art/look/draft-codex/`. Shape it so that, if it is picked, it moves whole to
  `yard/games/pelagic/skin/` and the game's client imports it as its stage: the shell's 3D route takes a style through
  `makeStage` and `makeTitle` (`yard/packages/shell/src/cinema/stage.tsx` and `scene.tsx`, the `Cinema` type), and
  the shell's stage props and table are in `yard/packages/shell/src/game.ts`. `yard/games/delve/client/skin/` and
  `yard/games/beast/client/skin/` show the contract filled; read them for the contract only and take nothing of
  their look. The code must compile under the repository's TypeScript settings (`yard/tsconfig.base.json`); prove it
  with a `tsc --noEmit` over your folder, its config in your folder or in scratch.
- Where the shell draws without WebGL2, the slice draws the same figures flat in code (LN2038, placed T7). You need
  not build that, but write the forms so that a flat drawing of them could follow (say how in the document).
- Every move made in code: idle, attack with a contact frame, hit, recover, defeat, for every figure you build (the
  pose plan). One leaving move for each family of foe (synthesis 6.2's families; LN2044, the build judge's ask).

### 2. The renders

A script beside the treatment, run by one command you give in the document, renders everything through headless
Chromium with software GL (the `SOFTWARE` launch flags of `yard/loops/picture-diff.ts`; launch Playwright's Chromium
as `yard/packages/shell/gfx/browser.ts` does) under one browser slot, into `art-runs/yard-pelagic/style/draft-codex/`.
The art check reads a picture's kind from its file name (`yard/tools/art/check/batch.ts`, `parseName`, `KIND`,
`SCREENS_FOLDER`, `SCENES_FOLDER`, `maskOf`): name the renders so it reads them as what they are.

- **Each figure alone in each pose**, on a plain ground: `char.<id>.<pose>.png` (for example `char.maren.idle.png`,
  `char.maren.attack.png`, `char.maren.hit.png`), for the hero, the villain, each act's enemy and the bystander, in
  idle, attack and hit at the least.
- **Card pictures, the relic**: `card.<id>.png`, `relic.<id>.png`.
- **Scenes** (the intro's first picture, the cutscene panel), in `scenes/`.
- **Composed screens** in `screens/`, at the size grid's largest and smallest sizes (`SIZE_GRID` in
  `yard/harness/targets.ts`; read the sizes there): a fight in each act's place, with the figures where a fight
  stands them and the shell's plates and hand laid under their feet (`yard/packages/shell/src/layout/screens.ts` and
  `yard/packages/shell/src/ui/` say where the shell puts them), intents as a symbol and a number, and a hand with a
  rarity mark on each card frame; the run between fights; and the home. For each composed screen, a figure mask of the
  same file name in `screens/masks/` (the figures white on black), so the outline part can read whether the figures
  keep their outline on their ground.
- **The run between fights** is drawn as a thing of this game's world: a map of its place, with the way taken, the ways
  open and the ways shut, so a glance says where the player is and what is being chosen (B5.27-run-page). Here that is
  the slope, side-on, going down, one page a depth, with the whale's shape below (synthesis 6.1 and 6.2).
- **The home** is the screen the player comes back to between fights; take what it is from the story (6.4, 6.5) and
  `screens.json`, and say which screen you drew as it.
- **The controls a player touches most** (end turn, and the mana the turn spends) are drawn in this game's own
  character, keep their plain meaning, and the panels stay flat (L61).
- Pelagic's card frame, mana marks and rest mark are its own (LN2027): nothing of Magic's frames, mana symbols or tap
  symbol (research section 5; `docs/yard/pelagic/research/belongs/owned.json`).
- Measure the frame time of a fight under software GL and give it.

### 3. The measures

Run `pnpm yard art check <folder> --game pelagic` (from `yard/`) on your renders: the figures and things, the screens
folder and the scenes folder. Give in the document, beside the game's references (look.md sections 3 and 10): red plus
orange, near-black, the dominant hue, chroma, the edges where figures stand, and the outline. Then give the
treatment's distance to the nearest yard look by look.md section 2's method: half the summed absolute difference of
the twelve hue bands' shares of the saturated pixels, your composed screens' mean against each yard look's `shares` in
`<scratch>/codex-work/yard-looks.agg.json` (T1's measures
behind table Y; T1's script `t1-dist.py` beside it shows the method). A treatment led by orange or by near-black, or
nearer a yard look than 0.29, is not taken; so is one whose figures lose their outline on their ground.

Every number of a target lives in `yard/harness/targets.ts`; read it there and write none into code or the document as
your own.

### 4. Look at it

Open every render and look at it. A prompt or a line of code is not evidence. Hero and villain are recognisable across
all their renders: one face, one person. Fix what you see, render again, and look again, until each render is right.

### 5. What it costs

Say what the treatment costs at the full count of pictures the game needs (every figure in every pose, every card
picture, every relic, every scene and the bible's pictured lines: count the lines of `bible/story.ts` whose `when` says
a picture carries them): render time a picture and in all, and what is drawn by hand in code a figure. Say what the
route (three.js, software GL, your code) did badly.

## The document

`docs/yard/pelagic/style/draft-codex.md`, with these headings in this order:

1. **The direction**: two lines (which and why), then the style paragraph: one look across every render, no word
   pulling one existing game's look, creatures described by silhouette.
2. **The places**: the shelf's edge, The Blue, The Sparks, The Bottom: each one's ground, water, light, fog and stone,
   its dark and its light, and how The Blue is the open sea without being led by blue and The Sparks dark without being
   led by near-black.
3. **The cast**: each figure, how it is built in code, what makes its silhouette read, and how hero and villain stay one
   face across their renders.
4. **What is drawn in three dimensions and what flat** (as SVG or a 2D canvas), and how a flat drawing of the figures
   would follow.
5. **The pose plan**: idle, attack with its contact frame, hit, recover, defeat, a figure; one leaving move a family.
6. **The renders**: every file, by path from the repository's root, and the one command that makes them all again.
7. **The measures**: the art check's readings beside the references, the distance to every yard look and the nearest,
   and the frame time.
8. **What belongs to one game**: from the research's "Belongs to one work" list (end of
   `docs/yard/pelagic/research/research.md`; `docs/yard/pelagic/research/belongs/look.json` and `owned.json`), what
   belongs to the games this look is near, and how the code is held to that list.
9. **What it costs, and what the route did badly.**
10. **Late notes**: every row id of `run/late-notes.md`, each taken (how) or not this draft's (why).
11. **Open**: what is left, worst first.

## The rows

- The owner's rows for this stage: the picked art style exists before the mechanic is designed (L13-style); the art
  direction is picked from candidates shown side by side on composed game screens, vibrant and not busy (L57); the
  art matches real examples of the named style, and no one hue carries both the light and the clothes (L58).
- Lines this stage carries: L61, B5.27-run-page, B5.25-kind (the game is unmistakably of its kind, a card game that
  plays like Magic and a roguelike deckbuilder, in its look, and takes nothing that is one game's own), B5.26-send-up
  (no real person, company, product or site, nor their trade dress), P13 (use the existing tools in `yard/tools/art`
  to measure and fix paths; build no new pipeline beyond the one render script this brief asks for), P17 (end with what
  was done and what is open; offer no follow-up automation), LN2002 (Pelagic is about fighting through the deep sea)
  and LN2018 (a game's look is its own).
- `run/late-notes.md` holds the rows the owner and the maintainer added for this run. Read all of it now, and again
  before you finish. Its rows outrank this brief where the two differ, and a row adds work and never narrows it. This
  stage's own: LN2018, LN2033, LN2034, LN2037, LN2040, LN2044 and LN2047, with LN2038 and LN2035 (T7's) to keep in
  view. LN2019 to LN2021 name faults in another game and are not Pelagic's (LN2022).

## Writing

Write plainly: short sentences, the result and not the story of finding it.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Check that every browser and server you started is closed.
Your last message, a line each: the paths you wrote; your direction in one line; the dominant hue, red plus orange,
near-black and chroma of the composed screens; the distance to the nearest yard look and which; the frame time; the
command that renders everything; every late-note row id with how your draft takes it or why it is not the draft's; and
what you leave open, worst first.
````
- Late notes re-read at launch: LN2001..LN2047, no new row.
- Round 1 ended on its own: exit 0, marker carries pid 404049, 10:50:14Z to 11:25:58Z; stream ends with turn.completed on thread 01a28dec-7903-77e3-9816-82e2e70ca0e1. 153 commands, 2 nonzero exits (render retries), no blind-path touch, no git write. Wrote only: yard/games/pelagic/art/look/draft-codex/ (9 .ts files and a tsconfig, text only, 66 kB), art-runs/yard-pelagic/style/draft-codex/ (91 PNG renders with a JSON sidecar each), docs/yard/pelagic/style/draft-codex.md (486 lines). No browser or server left running.
- Its direction: rose mother-of-pearl (ivory highlights, mint rims, pink reflected light). Its own readings of the screens: rose leads 40.6% of saturated pixels, red plus orange 0.5%, near-black 1.9%, chroma 24.4; nearest yard look Her Mark's backgrounds 0.43, Only Skating 0.62. Render command from yard/: `node games/pelagic/art/look/draft-codex/render.ts`.
- Next: open every render, then send round 2 with the faults seen (LN2037, three rounds at most).
- Opened every round-1 render (ten screens at both sizes, 60 figure poses on contact sheets, five cards, the bottle, three grounds, two scenes). Faults sent back in round 2 (resumed the same thread at 11:29:22Z, pid 445206, gpt-6.3-astra xhigh): (1) run page is a lattice of round badges in open water, not the slope's wall with stops drawn as 6.2 says, and row 1 holds an Unknown, not three fights; (2) the whale swims (spread flippers, raised flukes, attack and hit poses) where the story's whale is dead, still and sinking; gang on top of the ledge, not in a crevice; (3) Glim's head is the gulper's; (4) Agnes loses her silhouette in hit and defeat, Maren's defeat hides her face; (5) Hollis reads as a hunting shark; (6) L58: in The Sparks and The Bottom the ground's magenta/rose and Maren's rose skin; (7) the screens' rose lead rests partly on the bars and hand panel the script draws, which the shell owns: measure the world alone. Also seen and not sent: Maren seven-armed and Bosun's tail torn in the Bottom fight, as the story says; JSON sidecars hold root paths only.
- Round 2 ended on its own: exit 0, marker carries pid 445206, 11:29:22Z to 11:45:05Z; turn.completed on the same thread. 76 commands, none nonzero; no blind-path touch, no git write. 88 renders now (the whale's five poses replaced by sink and rest); doc 551 lines with a "Round 2" section; code still text only. No browser left running.
- Opened every round-2 render (both sizes of all ten screens, the reworked figures, scenes, grounds, cards). All seven faults mended as seen: the slope is a basalt wall with crevices, row 1 is three marked fights, the whale is dead belly-up and a dark shape on the page, the gang sits in a crevice, Glim is a round anglerfish with an upturned mouth, Agnes keeps her web in hit and defeat, Maren keeps her face, Hollis is a low-finned sleeper shark, The Sparks' ground leads violet and The Bottom's yellow (Maren stays rose). Codex: fight worlds alone are nearest Last Train at 0.38 to 0.41; full screens nearest The King Below's print at 0.56.
- Stopped after two of three rounds: what is still to be seen (the same pink fans at every depth's margins, one sample hand in every fight) is a taste call, not a fault against the story or the rows.
- Art check run here on the screens folder: screens and outline UNDECIDED (pelagic's references record no accepted screens or outline line), scenes FAIL (no scene readings recorded): both wait for the pick's record.ts. Bottom fight reads rose-led 63.6% whole; Codex's masked readings give its world yellow-led.
- Late notes re-read: LN2001..LN2047, no new row. Report next.
- Report written: run/results/T6/r1/p0/draft-codex.md. Late notes at last read: LN2001..LN2047 (47 rows). Done.
