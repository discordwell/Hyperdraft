# T7 r5 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 5, part 0. Lane: graphics (`yard-trunk-lanes/graphics`), at
2e351b611 (round 4's checkpoint with the trunk merged in, before harness unit HH). My changes are uncommitted, for the
stage's end. Paths are from the lane's `yard/` folder unless they start with `art-runs/`. `fx5/` is the session
scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx5/`.

**In one line.** Every finding of the three lookers that lies in delve's client is fixed at its cause, each with a test
that fails without its fix. LN39 (1) is in, written to hold on this lane and on the trunk with HH. Both loops are green
on one build, and every gate of the stage passes on it. The cold read still seats one reader (ask `T7-cold-read-seat`),
and `art.screens` (band) is out on 14 of 20 screens, as in round 4.

## The build to play

From the lane's `yard/` folder (the loops built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| Rules 1 (worst 2): a winning row's rim and face said its noise wakes a wolf that "comes in a turn or two" | `wakesOf` (table.tsx) gives nothing to wake on a row that ends the fight; the rim and the face both read it | rendered "a row that wins the fight while its noise wakes something" |
| Rules 2, first-timer F1 (worst 2): in the Salt the face promised a slate Pick a dig, and it hit | The free face says which tier digs where the starter's cannot ("if it fires at bluesilver or higher", `faceWords`, `digFloor`). A digging card laid there too soft for the seam makes the face's chip dashed, and the face and the laid card say "Pick fires at slate, too soft to dig salt-iron, so it hits instead." (`faceSoft`, `softWords`, `laidWords`) | rendered "a digging card laid on a face its tier cannot dig" |
| Rules 3, first-timer F2 (worst 2): Salt-Eels' third eel came in with nothing on screen | `wavesComing` reads the chassis's `ifCleared` when no tell names the wave: the wave waits past the light from the first page, "It comes in once every foe in the room has fallen." Its place is kept, and the last foe's tag says "It falls, and more come in." | rendered "a wave that waits for the cleared room" |
| Rules 4 (worst 1): a night thing the light shied, then felled, was marked "won't" | The forecast reads a lost move from the Work's log (`turn.tsx`), felled after or not | rendered "a night thing the light reaches, felled later in the same Work" |
| Rules 5 (worst 1): an arrival this fight's dig woke gave the act's noise as its reason | `Waiting.carried`: only the arrival told at the level the fight opened at says so | rendered "arrivals told in a fight the act's noise opened on" |
| Rules 6 (worst 1): a wall laid and fired twice showed 10 +5, and stood with 15 | Over its block, "→15" with its words (`laidWalls`), drawn only when it differs from the face | rendered "a wall laid now and fired twice" |
| Screen 1 (worst 1): the lower half of every foe plate had no tooltip | The status line takes no pointer, and its chips do. Live at 1024: 0 of 12 points without a tooltip on every plate of `fight`, `fell-told` and `salt-row` (was 3 to 6) | rendered "a foe's status line" |
| Screen 2 (worst 1): at 1024 Wren's hit pose left the window | `hitRoom` stands her far enough in for her hit pose (0.52 of her height behind her feet, measured from `char.player.hit.png`) and three blows' knock at Light: x 183 at 1024 (was 133), 229 at 1440 (was 187). Live, seed 39's Work 134 at 1024: her frame never left of x 33 (was -17) | fight "Wren hit hard" (5 sizes) |
| First-timer F4 (worst 1): for a fire that struck the pack, Wren walked among the wolves | A fire that strikes more than one foe is a sweep from where she stands | beats "sweeps a fire that strikes more than one foe" |
| First-timer F5 (worst 1): the win, the forge's absence and the noise's three healths were unsaid | The reward page opens with "You won the fight." The forge stands on the run and reward pages and says why it offers nothing ("A raise here takes 3 bluesilver ore. You have none."). When the Work closes the rings, their words say the one they name comes next, heavier | rendered "the page after a fight won", "the rings on the face" |
| First-timer F6 (worst 1): with Names on, "Noise" lay on the sky band and the heather | With Names on, the rim's and the told arrivals' chips stand on a plate in the tooltip's inks | rendered "a chip's name on the stage, with Names on" |
| First-timer F8: "your row" on the tags, "the course" on Work | The tags say "Once the course fires", "This Work ends the fight", "The light on your course does that" | tests updated: fight "a waiting figure's words", "an after tag's words"; rendered "snap back" |
| LN39 (1): with motion off a strike's hold is 0 | `mechBeats` reads `at.level` where the shell gives it (`"level" in at`); the two pace tests take `>=` | On a scratch copy of the trunk with HH and this client: 238 pass; with the old hold, the two pace tests fail there |

Each fix was mutated out in turn, and its test failed (`fx5/mut/mutate.py`). The client's tests: 238 pass (223 before).
`tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean, on the lane and on the trunk copy.

## The loops and the gate, on one build

- `pnpm gfx --game delve`: green. 50 frames, 62 pictures, 0 failing. Facts read 250 pages; 24 of 24 plants shown.
- `YARD_GFX_PORT=4993 pnpm gfx:input --game delve`: green. The resize sweep passes (6 page kinds, 3 plants caught), and
  14 of 14 specs pass. `play.spec` played seed 11 from the title to the ending.
- `node games/delve/art/screens.ts`: 20 screens to `art-runs/yard-delve/final/print/screens/`. 14 of 20 out of the band,
  as round 4. Outline: 12 of 65 figures out (round 4: 11 of 60). The 5 new figures are the Salt's waiting eel. Wren at
  her new place is out at `fell-1024` and no longer out at `fell-1440`.
- `pnpm yard check --stage T7 --game delve --runs fx5/runs` (`fx5/gate-2.log`): every gate passes, and so does
  `screen.covered`. `art.screens` (band) is out on 14 of 20. `words.cold-read-list` examined 0.
- `node harness/readers/stage.ts --game delve --question words` (`fx5/coldread.log`): one reader seated of the two that
  must decide.

## Asks filed

- To the harness: `T7-unread-name` (the unread stamp prints no name with Names on), `T7-knock-edge` (a knocked figure can
  leave the stage; at Lively Wren's room is not enough).
- To the gameplay lane: `T7-dig-words` (the Pick's and Mattock's text state no tier for the dig), `T7-lamp-place` (the
  Lampstone names "the Fell" before any page shows it).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Wren stands further in, room for three blows at Light | Leave her and wait for the shell (`T7-knock-edge`) | Her pick left the window in 3 of 42 Works at 1024. Four foes at 1024 now stand in 147 px places (was 160) | `hitRoom` in `table.tsx` |
| A fire that strikes several foes is a sweep where she stands | A throw at the first foe, or the walk | The walk stood her on the front wolf | `wrensBlow` in `beats.tsx` |
| A winning row shows no wake chip | Show it with "it never comes" | Nothing it wakes reaches the fight; the told chips already say "never comes in" | `wakesOf` |
| The forge stands on every page after a fight, with why it offers nothing | Hide it when it offers nothing | First-timer F5 | `forgeShort` in `views.tsx` |
| The reward says "You won the fight." | Say it on the fight page as the last foe falls | The fight's page cuts 900 ms after the fall | `Reward` in `views.tsx` |
| Struck Lode's face keeps all five glyph groups | Drop some from the face | Each group is a rule of the card; its words are the gameplay lane's (`T7-spike-words`) | `faceLine` |

## Open, worst first

1. **The cold read asks no line** (worst 2). One reader seats. Waits on `T7-cold-read-seat`.
2. **`art.screens` (band): 14 of 20 out**, and 12 of 65 figures lose their outline (worst 2). The band round's work.
3. **At Lively a hard knock can still carry Wren past the edge** (worst 1). Waits on `T7-knock-edge`.
4. **The unread stamp has no name with Names on** (worst 1, looker-screen 3). Waits on `T7-unread-name`.
5. **The hand card's words still say a too-soft Pick digs**, and the Lampstone names the Fell (worst 1). The client says
   the truth once laid. Waits on `T7-dig-words`, `T7-lamp-place`.
6. **Struck Lode's face is five glyph groups** (worst 1, first-timer F7). Waits on `T7-spike-words`.
7. **The last foe's walk ends after rest** (worst 1, looker-screen 4). HH answers `T7-presence-walk` on the trunk.

## Left

- LN39 (2) to (4): once the lane holds the trunk with HH, `useGlide` can go, the gate remakes records itself, and the hand
  and a blow are looked at again before the band. The lane does not hold HH yet.
- Routed to the harness, still open: `T7-narrate-felled`, `T7-undo-start`, `T7-shield-digits`, `T7-fall-cut`. HH answers
  `T7-tip-nested`, `T7-card-text-fill`, `T7-keyline-walk`, `T7-drag-resize`, `T7-off-pace`, `T7-presence-walk`,
  `T7-undo-said`, `T7-shell-words`, `T7-intro-keys`, `T7-cover-wrapper` on the trunk.
- Routed to the gameplay lane (LN40): `T7-lamp-words`, `T7-spike-words`, `T7-sleep-words`, `T7-variant-titles`,
  `T7-prop-on-fell`, `T7-dig-words`, `T7-lamp-place`; the ending panels for the one-line ending.
- First-timer F3 (Act 1 on Hard solved by one raise) is A3's (LN30). The seam's line and the boss's lines are A1's.
- The voice page for the cold read is A4's (LN41).
- The stand-in foes and shared glyphs are G1's and G3's (LN22).
- I did not play whole runs by mouse. I checked the plates and Wren's recoil live, on the served build.
- `pnpm game --game delve` was not run: no file outside `client/` changed.

## Late notes

I read LN1 to LN38 at the start and LN39 to LN41 when they came, and all 41 before finishing.

- Taken: LN5 (the hit reaction stays in the window; a sweep in place of the walk), LN7 and LN9 (no new name or picture;
  the composed screens hold 0.0 to 0.1% red plus orange and 0.1 to 0.2% near-black), LN17 (each harness gap is an ask),
  LN25 (`marks` and `opening` unchanged), LN31 (no ask to graphics is open; a dig refused by its tier now says why),
  LN33 (the intro unchanged; `screen.text-size` and `screen.hand-veiled` pass), LN34 (every new line is a whole
  sentence; the cold read ran and could not seat), LN37 (items 1 to 3 and 5 hold; `pnpm gfx` ran before the gate),
  LN39 (item 1 done; 2 to 4 wait for the lane to take the trunk).
- Not mine: every other row, each placed at another stage (T0 to T6, T8, A1 to A4, G3).

## What was done, and what is open

Done: every finding in delve's client fixed, each with the test named in the table, LN39 (1), both loops and the gate on
one build of the final tree, four asks filed. Open: the cold read, the band, and five worst-1 items that wait on asks.
