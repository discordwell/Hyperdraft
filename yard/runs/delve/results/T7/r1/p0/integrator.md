# T7 r1 p0: integrator

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1. Lane: graphics (`yard-trunk-lanes/graphics`), branch
`yard/delve/T7`, from 1158de378 to 7737df31d. Paths are from the lane's `yard/` folder unless they start with `docs/`
or `art-runs/`.

**In one line.** The nine units are joined and committed. Every gate of the stage passes on one build. The band check
`art.screens` fails: four of the composed fights are too busy with the full course in the figure band, the Hall at eight
blocks holds too few hues, and two figures lose their outline on the Fell. The drawing loop fails only on plants that
need a pending choice, which delve does not have. The input loop fails only on one step of the play spec, which clicks
during a replay. Both of those are harness asks.

## The build to play

From the lane's `yard/` folder:

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

The build in `packages/shell/dist/delve/` is the one the loops, the screens and the gate read (commit 10efc1b14). `/`
links the two variants (`as-decided`, `ring-and-a-half`). Run logs go to `~/.yard/runlogs/`. Read them with
`pnpm sim:runlog ~/.yard/runlogs`.

## What was done

**Joined.** I committed a checkpoint for the architect's contract and one for each unit, naming its paths
(aef2dfdf1, 41ecdb33c to 5a35b7c85). The tree had two blockers, and I fixed both:

- The client's typecheck failed on 57 errors from Node modules that the tests import. The tests now have their own
  project (`games/delve/client/test/tsconfig.json`, with Node's types), and the client's project leaves them out.
- One test file could not load React. `vitest.config.ts` now aliases React to the shell's package, as the pages unit
  found.

All 71 unit tests passed after the join. There are 80 now.

**Defects found by the loops and by looking, each fixed with a test that fails without its fix:**

| Defect | Fix | Test |
|---|---|---|
| Every foe stood at a person's height. The two wolves, each twice as wide as tall, overlapped into one beast at every size. | `art.tsx` `figureAspect` (each kept final's measured idle; each stand-in's box). `table.tsx` `fightLayout` sizes a foe to its place and spreads foes across the room. | `fight.test.tsx` "stands two or three wolves apart at <size>" (5), `look.test.tsx` "has a measured aspect for every kept figure's idle" |
| As foes walked in at a fight's start, the first wolf stood alone in the middle, then slid aside. Its plate was already at its last place (gfx:input start spec, motion off, both sizes). | `layoutOfModel` lays out every foe of the page's fight from the first frame. A foe not yet in is not drawn. | `fight.test.tsx` "keeps each foe's place while the others walk in" |
| A laid card that was discarded and then drawn again in the same Work came back to its block until the replay settled (the motion unit's finding 1). | `rowShown` draws nothing laid once the Work's turn has ended. | `fight.test.tsx` "draws no laid card on its block once the Work's turn has ended" |
| Control names carried ids and the first game's words: "take Sledge+", "Forge Mattock #3 to bluesilver", "let the day pass". They reach aria-labels and the live region (WORDS.md rule 7). | `engine.tsx` `innerName`: "Take Sledge", "Forge Mattock to bluesilver, for 3 bluesilver ore", "Dig on", a lead by its title. | `engine.test.tsx` "names every action of a run with no card number, tier mark or key" |
| A hidden intent was the shell's stamp, which carries no glyph, so `screen.glyphs` failed 150 pages. | `intentOf` draws it as one chip with the print's dashed `unread` glyph and no number. | the hidden-intent case in `fight.test.tsx`, and `screen.glyphs` |
| The aim's hidden "Block N" words counted as words cut inside a control (`screen.clipping`, 20 faults). | The words are removed. The button's name is the lay's aria-label. | `screen.clipping` on `fight-aim` |
| Deck drawer cards ran past the window with no visible end to the scroller (`screen.clipping`, 20 faults). | The drawer's cards scroll in a box of their own that ends above the window's foot. | `screen.clipping` on `fight-deck` |
| Every composed screen was led by the night-blue furniture: 1.2 to 2.8 hues against the accepted 3.83 (LN16 (2)). | The page ground and the hand's band are now the night's slate (C* 17.5 and 17.7, under the strong-colour line). The households wear sea-glass. The splinter's light rings Wren on the Fell. | `art.screens` (Fell 4.3, Salt 5.0, Hall at 6 blocks 4.1 to 4.2) |

**Integrator steps from the units' reports.**

- The wolf's rows are in `keep.py`, and `keep.py --check` and `test_screens.py` pass.
- The screens tool has its own project, `games/delve/art/tsconfig.json`.
- `toldFigure`'s index is now stated in `shape.tsx`.

**The loops, on one build (10efc1b14):**

- `pnpm gfx --game delve`:
  - typechecks, the shell's tests, the build and 49 frames (61 pictures, 0 failing) all pass;
  - the facts read 245 pages;
  - it fails because 6 of 16 plants are shown: the other 10 need a fight with a pending choice (ask
    `T7-plants-no-choice`).
- `YARD_GFX_PORT=4951 pnpm gfx:input --game delve`:
  - the resize sweep passes, and so do `contract`, `resize`, all six `start` runs, the cards' flow and play part two
    (the run recorded and sent);
  - play part one fails on its last motion step (ask `T7-play-off-still`). The motion samples before that step passed:
    LIGHT breathes, LIVELY breathes more, OFF is still, and an attacker steps in and flashes its target.
  - The first run clashed with a play server on 4838. Hence the moved range.
- `node games/delve/art/screens.ts`: 20 screens (four fights at five sizes) with masks, in
  `art-runs/yard-delve/final/print/screens/` (7737df31d).
- `pnpm yard check --stage T7 --game delve`: every gate passes, and so does every advisory: `screen.clipping`,
  `screen.glyphs`, `screen.hand-veiled`, `screen.pending-choice`, `screen.text-size` and `screen.words-at-rest-fight`
  (245 pages each), and `screen.resize-sweep` (6 page kinds). `art.screens` (band) fails 16 of 20.
- **Recorded.** I played a scripted run on the served build: four Works with nothing laid, then lost. The page sent its
  log. `pnpm sim:runlog` replayed it through the engine: 1 run, 4 decisions, 0 refused. The engine's tests replay a
  whole greedy run's keys to the same state, on Regular and on Hard.

**Asks.**

- Answered: `T3-course-screen` and `T3-course-screen-r2`, with each screen's figure band and hues.
- Filed to harness:
  - `T7-plants-no-choice`: the facts loop.
  - `T7-play-off-still`: play.spec.
  - `T7-unread-chip`: the shell's unread stamp.
  - `T7-delve-typecheck`: the typecheck script.

## The composed fights (art.screens)

Figure band (edges) against the accepted screens' line at each width, and hues against the least 3.83:

| Screen | 1024 | 1280 | 1440 | 1920 | 2560 | Hues |
|---|---|---|---|---|---|---|
| Fell, 4 blocks | **13.0** / 12.1 | 10.9 / 11.4 | 10.1 / 11.2 | 9.8 / 10.5 | 9.9 / 10.7 | 4.27 to 4.40 |
| Salt, 5 blocks | **17.2** | **14.1** | **13.4** | **12.3** | **12.2** | 4.91 to 5.10 |
| Hall, 6 blocks | **16.3** | **13.4** | **12.7** | **11.6** | **11.5** | 4.03 to 4.23 |
| Hall, 8 blocks, 10 cards | 7.5 | 7.1 | 6.5 | 5.9 | 5.9 | **3.57 to 3.76** |

- Red plus orange is 0.0% to 0.1% on every screen, and near-black 0.1% to 0.2%.
- Every screen is led by blue, at 30% to 47% of its saturated pixels. LN16 wants the Hall led by a white noon.
- Outline: 13 of 59 figures fail.
  - On the Fell, the two wolves touch, so the check reads them as one figure. The wolf in the dark, printed past the
    light, holds 19.7% to 46.4% of their edge under the line.
  - Wren holds 15.5% to 20.3% at 1440, 1920 and 2560.
  - The Hall's stand-ins fail at 2560.

## Found

1. **The course makes the figure band busy** (worst 3). With five or six cards laid, the Salt and the Hall are over the
   line at every width. Each laid card is a full card face with its picture, standing in the figure band. The row was
   never measured before, and T3's asks asked for this number.
2. **The Hall at eight blocks holds 3.57 to 3.76 hues** (worst 2). Every screen is led by blue: the Work button, the
   card frames and the Fell's sky.
3. **The Fell's figures lose their outline** (worst 2): the dark wolf against the slate wall, and Wren at the larger
   sizes even inside the splinter's light.
4. **The card face is hard to read cold** (worst 2). The fight unit flagged it. Width, tier and numbers are a line of
   glyphs about 11 px high, with arrows (→, →→, ←) and "far" for reach. The lookers judge whether a first-timer reads
   the Pick's face. The turn that shows it is the first one: every card has the same small line.
5. **A Work's replay is long** (worst 1). With three wolves it runs 2.8 to 3.8 s at Normal, and the time is the same
   with motion off. Twelve card flights are about 1.3 s of that.
6. **The run page holds 2.4 to 2.6 hues** (worst 1). It is no longer a composed screen (see the decisions). It is the
   chassis's board until A1.

## Open

1. `art.screens` fails 16 of 20: findings 1 to 3. The band round takes them.
2. `pnpm gfx` stays red on the 10 plants that need a pending choice until `T7-plants-no-choice` lands.
3. `pnpm gfx:input` stays red on play.spec's OFF step until `T7-play-off-still` lands.
4. Lookers: no one has played the slice by mouse at 1440x900 and 1024x768. Only scripted runs and the specs have.

## Left

- The run layer as the story has it: the tunnels, the Hanging House, food, noise per act (A1, LN28).
- The cast and bosses without a final: 12 foes stand in as organic silhouettes in the packet's inks (bear, crawler,
  household, Maren, noonman, serpent, shell-beast, tender ×2, thaw, Great Tor, watch). They are G1's (LN22).
- The intro's model readers (`screen.intro-read` is G4's).
- Harness asks still open from the units: `T7-client-tests`, `T7-play-first-fight`, `T7-stop-play`,
  `T7-template-beats`, `T7-mech-about` and `T7-plate-guard`. Also `T4-tier-word`: the narration and the live region
  still say "Pick+", and the turns of the replayed run show it.
- Course numbers (wall health, the seam) change when the step settles, not cue by cue (`T7-mech-about`).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The page ground and the hand's band are the night's slate (`#303D57`, `#2A3650`), not night blue | Keep night blue and reach the hues another way | Night blue (C* 41.6) led every screen: 1.2 to 2.8 hues. Under the slate, the Fell reads 4.3, the Salt 5.0 and the Hall at 6 blocks 4.1. | `skin.tsx`: `ground: INK.night`, `band: INK.key` |
| The run layer is not a composed screen | Keep `compose:run` | The art check's fix asks for "a fight in each place". The run page is the chassis's board until A1, and it reads 2.4 hues with no figure. | Add `"run"` back to `COMPOSED` in `shape.tsx` and its tag in `facts.tsx` |
| A foe is sized to its place: at a person's height unless too wide, then up to 15% wider than its place | Every foe at one height, or a height share per kind | The wolves overlapped by most of a wolf. With this sizing they stand apart at every size. | `FOE_SPREAD` and `FOE_SLOT_MAX` in `table.tsx` |
| Every foe of the fight keeps its place from the first frame | Lay out only the foes standing | The start spec failed at motion off when a foe slid aside | `layoutOfModel` in `table.tsx` |
| The hidden intent is delve's own dashed `unread` chip | Wait for the shell's stamp to carry a glyph | `screen.glyphs` failed 150 pages, and the stamp is the shell's (ask `T7-unread-chip`) | `intentOf` in `table.tsx` |
| The splinter's light rings Wren on the Fell | No light round her | Her keyline fell under the outline line on the bare slate. The style's accepted Fell screen stands her in a light. | The `splinter` block in `art.tsx` `room` |
| Households wear sea-glass | Lilac, as the look unit drew them | Three lilac people on the Hall's white and violet held 3.6 hues | `FOE_LOOK.delve_household` in `art.tsx` |
| The way on is named "Dig on", and a lead by its title | The protocol's "let the day pass" and "follow <title>" | WORDS.md; the grid's own words for the cell | `innerName` in `engine.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.
