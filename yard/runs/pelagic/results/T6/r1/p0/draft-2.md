# T6 r1 p0, draft-2: the engraved deep with one living glow

The treatment is done: direction E (LN2047), drawn in three.js code by Codex (gpt-6.3-astra, reasoning effort xhigh)
in three rounds, each round's renders opened by this seat and sent back with faults (LN2037). No picture tool ran and
nothing was downloaded into it (LN2033).

- Document: `docs/yard/pelagic/style/draft-2.md` (graphics lane).
- Code: `yard/games/pelagic/art/look/draft-2/` (LN2040): 29 TypeScript files; strict `tsc -p` passes.
- Renders: `art-runs/yard-pelagic/style/draft-2/` (63 pictures and 13 masks; pictures ignored by git, `renders.json`
  with repo-root paths).
- The one command, from `yard/`: `node games/pelagic/art/look/draft-2/render.ts --time`.

## What the look is

Grey line and wash at a middle key, every animal a form in three dimensions lit by the code, and only living light
coloured: one lime glow with a yellow-white core and a green edge. Carmine's pack carries the only other colour, madder
flecks. The Blue is sea-glass grey under the sun's last beams, open sea told by space and light, not hue. The Sparks is
violet-grey cut with white line, its darkest pixel L* 26. The Bottom is pale lilac silt under snow, the dead whale and
two old skeletons lit by mats. The interface is flat paper and ink: Glow, Drift and Heat marks, a whorled End turn
roundel, an arched card frame, keepsakes shown as things.

## The measures (the seat's runs on the final renders)

| What | Reading |
|---|---|
| Art check, `final/` (47) | UNDECIDED: hue spread pass (red plus orange 0.5% against the references' 5.5%; lime leads at 13.0%); chroma 10.8 in the references' 4.8 to 25.8; coverage and consistency pass; vibrancy and busyness wait on the pick's line |
| Art check, `screens/` (13) | UNDECIDED (no accepted screens): fights strong colour 6.7 to 8.8%, 1.58 to 1.74 hues, figure band 7.8 to 11.6%; run page 8.6 to 10.6%; home 11.9 to 14.3%; near-black at most 0.16% |
| Art check, `scenes/` (2) | FAIL, only "a scene read against no line": no scene line exists before the pick |
| Stage gate `pnpm yard check --stage T6 --game pelagic` | `art.public-paths` pass (93 files); `art.hue-spread` and `art.vibrancy-and-busyness` examine nothing until the synthesis writes `game.json`'s art block |
| Nearest yard look (hue-share distance; line 0.29) | Last Train 0.82; by eye Only Skating's grey ink, 0.96 |
| Words at rest on a fight | 15 to 17 (owner's gate in `targets.ts`) |
| Frame time, live Blue fight, 1920 x 1080, software GL | 38.3 ms (round 1: 88.4) |

## The rounds

1. Built the look: places, cast, poses, tableaux, interface, 58 pictures. Faults: too little light (2% strong
   colour), a busy figure band (15 to 18.5%), Bosun too small, the injuries invisible, the gulper a dragonfish, the
   whale alive, the run page a node graph (B5.27), Cold a snowflake (Magic's snow mark).
2. Fixed the light, the calm, the words at rest, scale, the gulper, the run page as the slope's face, Cold. Faults left:
   the whale still alive, Maren's stump, the trail and open ways alike, the figures not engraved (L58).
3. Fixed those, added the engraver's radiating lines and ruled water after the seat compared three real engraved plates,
   gave the chimneys their faint sulphur shimmer, and built the three silhouettes the story still asked for (Agnes,
   the giant squid, the hairy crab).

## Asks filed

- `T6-codex-browser` to harness: Codex's sandbox cannot start Chromium and the art check cannot run inside it. The
  seat wrote the render driver (`render.ts`, hash-pinned) and ran a watcher outside the sandbox that ran only that
  driver on Codex's requests.

## Done

Every part the brief names is in the document: the style and its brief blocks, the pictures, terrain, ground, icons,
frames, intents and status chips in code, the composed screens at 2560 x 1440 and 1024 x 768, the art check's measures,
one face and one person for hero and villain, the pose plan with a leaving move a family and tableaux for the 90 story
pictures, the cost and what the tools did badly, and the belongs rows with how each is held. Every render was opened.
The watcher is stopped and no browser is running.

## Open

- The pick's lines: vibrancy, busyness, screens, outline and scenes wait on the stage's synthesis.
- The sinking whale on `home` and `intro.1` is upside down, limp and slack-jawed but keeps a swimmer's curve; a looker
  may read it alive.
- The intent chip over a foe's head is Slay the Spire's device (look-14); T7 can carry it as the hunter's flash.
- No card back is drawn (owned-8). Card names and text are stand-ins. Agnes is wine-grey, not the story's dark red.
- `home` at 1024 reads a band of 14.3% and `intro.1` 13.2%, above the fights' 12%.
