# T6 r3 p0 draft-codex: report

The seat ran one style draft by another model family, headless, and kept what it wrote. By LN526 (3) it opened every
render and sent the draft back with the faults it saw, three times. It ranks nothing.

## The draft

- **Document:** `docs/yard/only-skating/style/draft-codex.md` (346 lines), in the graphics lane. It replaces round 1's
  document at that path.
- **Code:** `yard/games/only-skating/look/draft-codex/` (17 text files, 160 KB): three.js 0.180.0 from the checkout,
  plain ES modules, a page, `shots.json` (the render list) and `render.mjs` (the renderer beside the treatment).
- **Renders:** `art-runs/yard-only-skating/style/draft-codex/r3/` (70 pictures, 66 MB): 10 composed screens (three
  fights, the run page, the home, each at 1024x768 and 2560x1440) with 10 masks, 4 scenes (the intro's city and an
  Act 3 still with Velvet, both sizes), 31 figures on alpha, 8 cards, 3 relics, 4 contact sheets. Round 1's painted
  pictures stay tracked in `style/draft-codex/` outside `r3/`.
- **Treatment:** *Bell Brass*. Lead hue tarnished yellow brass; light a low brass reflection thrown up through smoke
  under each place's cold light. Three dimensions: figures, weapons, boards, parts, terrain and buildings. Canvas:
  atmosphere, weather, shadows, the map's inks. SVG and HTML: plates, intents, cards, controls, lettering.
- **Built:** Scuff in idle, roll, pop, spin, grab, grind, land, hit and attack; one figure of each trope LN526 names
  in idle, attack and hit (the Unbending, with a fourth "watch" pose for the intro's wall; the Levy; the Attendants
  and Lord Alabaster; the Greedyguts; the Bailiffs); Velvet standing and seated; Nibs as the bystander; eight trick
  and gift cards; three board parts.
- **Screens, as the draft prints them** (red plus orange / near-black / lead):

| Screen | 1024 x 768 | 2560 x 1440 |
|---|---|---|
| Fight, Holy Ground | 0.73% / 36.4% / yellow | 0.53% / 30.3% / yellow |
| Fight, No Man's Land | 1.87% / 39.3% / yellow | 1.87% / 32.8% / yellow |
| Fight, The Deep End | 0.41% / 33.9% / yellow | 0.25% / 28.9% / yellow |
| Home | 0.83% / 42.2% / yellow | 0.68% / 40.1% / yellow |
| Run page | 0.97% / 28.1% / yellow | 0.96% / 28.9% / yellow |

- **Its art check:** against the game's current references (round 1's `hot-rose`), all ten screens, four scenes and
  24 figure outlines pass; weakest outline median 27.8. Against T1's references
  (`yard/tools/art/check/references/only-skating.json`), the screen, scene and outline parts are undecided: that file
  holds no accepted line for them. Folder batches fail coverage, which asks each folder for the whole game.
- **Nearness to the yard's looks:** the draft's own measure (total variation between hue-band shares), since no
  harness tool has one: delve to the Beast 0.2479; the draft's nearest screen distance 0.4486.
- **What was carried and dropped from round 1:** the document's section of that name. Kept: the cast, three grounds,
  the zine's hand on the run page, rarity marks, a wheel for Energy and a board-shaped End turn. Dropped: the pale
  ground and the hot rose, painted outlines, and the soft tools that read as household things.

## The run

- **Model:** `gpt-6.3-astra` at xhigh, as LN526 (3) names it. The `codex` block of pstack's `models.json` names it
  `strongest` (default and worker `gpt-6.2-sol`); late notes outrank the brief. A low-effort probe confirmed the route
  serves it. codex-cli 0.177.4.
- **Brief:** kept as sent in the seat's scratch folder (`codex-brief.md`). It carries LN526, LN281 and LN553 word by
  word, LN518 to LN520 with the owner's words, the story's places, cast and parties (synthesis 4, 5.2 to 5.4, 6.1,
  6.4, 8.1, 12), the research's look findings, the stage text's parts, the blind rules, and the direction for the last
  seat: a lead hue none of the research's five leads and never orange or red, a light none of theirs as written.
- **Sandbox:** workspace-write rooted at the lane, the seat's scratch and the yard lock folder writable, network off,
  image generation, browser, computer use and apps disabled, approval never.
- **Rendering:** Chromium aborts at launch inside Codex's sandbox (probed in both headless modes), and the sandbox
  refuses a listening socket. So the seat ran a render service outside it (`render-service.mjs` in its scratch),
  after the design-v2 precedent: Codex wrote request files; the service rendered only pages from the code folder or
  Codex's work folder, served only that folder, three.js and the yard's fonts from a fake origin, aborted every other
  request, wrote only under `r3/` or the work folder, used the SOFTWARE flags of `yard/loops/picture-diff.ts`
  (checked against that file at start), and held the machine's browser slot only while a request rendered. Smoke
  test before launch: a render, a transparent render, a blocked remote URL and a refused out path. Stopped at the end.
- **Turns,** each on thread `01a28fc8-45c2-7ac2-8202-8dc0969aaae5`, the stream's one thread, ended by `turn.completed`
  and by an exit marker carrying codex's own pid:

| Turn | Brief | Ran | Commands | Input (cached) | Output |
|---|---|---|---|---|---|
| 0 | `codex-brief.md` | 19:29:55Z to 20:07:21Z | 123 | 17.3 M (16.7 M) | 75 k |
| 1 | `sendback-1.md` | 20:12:19Z to 20:37:22Z | 133 | 32.6 M (31.7 M) | 122 k |
| 2 | `sendback-2.md` | 20:45:30Z to 21:01:02Z | 75 | 39.9 M (38.8 M) | 144 k |
| 3 | `sendback-3.md` | 21:08:31Z to 21:27:17Z | 41 | 44.6 M (43.4 M) | 158 k |

- **Audit of each stream** (`audit-0.txt` to `audit-3.txt` in the scratch folder): no read of the sibling seats' paths,
  story drafts, `run/briefs`, `run/notes`, `run/judged` or `run/results/T6/r3`; git only `status` on its own
  pathspecs; no web host; no login or logout; nothing in the background. In the lane, nothing changed outside its
  three paths and the sibling seats' own.

## The send-backs

Every render was opened before each send-back: the screens and scenes one by one, and the figures, cards, relics and
masks through montages the seat built from the files themselves.

1. **After turn 0 (11 faults):** a bright toy cartoon, not grimdark (plastic figures, glitter for grit, front light,
   a yellow halo round every figure, pastel skies, bright yellow controls, saturated card panels); one yellow for coat,
   board, floor glow, halos and controls (L58); a bristle fan on every Levy that read as a broom (LN520); knights no
   taller than the Levy, a storybook silver knight (LN553, LN519); comic brute, lord and Velvet; poses that barely
   differed; every fight a row on a flat floor (synthesis 12); unlit Attendant blades; a gift and a Velvet that were
   not sinister (LN577); a run page of icons, not a map of the city; one card picture eight times.
2. **After turn 1 (7 faults):** knights in blue plate with gold trim and boxy shoulder blocks, near LN281's cues and
   research rows grimdark-11 and chaos-44; the whole cast in one blue; stray colour washes on the floor, run page and
   home; Velvet's face a corpse's against "a young face and old eyes"; Scuff's eyes glowing in the cutscene; the
   lord's monocle a cartoon eye; the intro's knights a tangle mid-swing, not pillars.
3. **After turn 2 (4 faults, the last round):** `render.mjs` did not run (`playwright` does not resolve from the
   client package; the seat checked) and held no browser slot; Velvet's coat wine red against the story's black
   velvet; the Levy's coat at about hue 65 beside the floor glow's 60 (L58); violet roads on the run page spending the
   gods' one sign.

Turn 3 mended all four. The seat then read `render.mjs` and ran it from the lane's root: exit 0 in 107 s, and all 70
pictures it wrote are identical, pixel for pixel, to the service's (`render-compare.txt` in the scratch folder).

## Checks the seat ran

- **Gate:** `pnpm yard check --stage T6 --game only-skating --runs <scratch>/postgate`: ok, exit 0.
  `art.public-paths` pass, 197 examined. The base already fails both bands: `art.hue-spread` and
  `art.vibrancy-and-busyness` read round 1's kept finals (`final/hot-rose`), 18 and 22 pictures against the 27 the
  plan now asks for; no draft changes those finals.
- **Names:** `belongs.py check` on the document and every code file: exit 0, no output.
- **Public record:** no home path, account name or machine folder in the document, the code or the render folder.

## Asks

- `T6-look-near` (to harness, filed): LN526 (5) holds out a look nearer another yard game's than delve's is to the
  Beast's, and no tool measures how near two looks are. The draft's distance table is its own proxy until then.

## Done, and open

Done: one code treatment, drafted by Codex on gpt-6.3-astra and sent back three times, with its document, its code,
70 renders, a renderer that reproduces them, and the gate's public paths passing.

Open:

- No harness measure of how near two looks are (`T6-look-near`).
- The stage's two art bands read round 1's kept finals and fail on their count; the pick replaces those finals.
- T1's references hold no accepted screen, scene or outline line, so those parts read undecided against them.
- LN526 (4) says renders are not committed; `art-runs/yard-only-skating/style/draft-codex/r3/` (66 MB) is untracked
  and not git-ignored, so the stage's end decides.
- Motion past the stills (blends, recover, defeat) is a plan in the document, not rendered; nine of the fifteen
  parties are not built.
