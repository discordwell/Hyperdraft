# T7 r4 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 4, part 0. Lane: graphics (`yard-trunk-lanes/graphics`), at
8052d0be5 (round 3's checkpoint with the trunk's HG merged in). My changes are uncommitted, for the stage's end. Paths
are from the lane's `yard/` folder unless they start with `art-runs/`. `fx4/` is the session scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx4/`.

**In one line.** Every finding of the three lookers that lies in delve's client is fixed at its cause, with a test that
fails without its fix, and LN37's client changes are in. Both loops are green on one build, and every gate of the stage
passes on it. The cold read could not seat its panel (ask `T7-cold-read-seat`), and `art.screens` (band) is out on 14
of 20 screens.

## The build to play

From the lane's `yard/` folder (the loops built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| LN37 (1), rules 3, screen 3 (worst 2): `screen.truth` compared no figure | `facts.figures` states each figure's statuses and its intent as the chips the page draws (`table.tsx figuresOf`). The gate now holds 565 figures and 485 controls to the state | facts.test "state each figure of a fight: its statuses, and its intent as the chips the page draws, or unread while hidden" |
| LN37 (2): delve's own Guard shield | `words.block = { word: "Guard", ... }`; the shell's plate draws the shield inside the plate. `GuardShield`, `guardSize` and `GUARD_ROOM` are gone, and a plate's scale counts the shield | rendered "Guard on a plate: is the shell's shield in the plate, titled Guard" |
| LN37 (3): delve's own unread chip | A hidden intent is the shell's unread stamp (`unread: true`), drawing delve's glyph | fight.test "stamps a hidden intent unread, and on the Fell says beside it that only a wall stops its hits" |
| Rules 1 (worst 2): a light in the Salt showed two bites of 6 as one hit of 12 | `Outcome.foes[].hit` is the move's hit parts (`turn.tsx hitsOf`). The after tag draws "2×6", and its words say "hits you 2 times for 6" | rendered "a light that changes a move of several hits: forecasts each hit as the intent draws it"; fight.test "an after tag's words" |
| Rules 2, LN37 (5) (worst 2): ten cards at 1024 overlapped by 5 px | `handSlots` lays cards side by side, never over each other. The hand stands 6 px from each pile, so ten cards at 1024 are 80 px | fight.test "a full hand: lays no card over its neighbour" (5 sizes) |
| Screen 1, rules 6, first-timer F6 (worst 2): the opening card covered the front foe's intent | `openingRoom` and `openingBox` stand the card across the stage, under every foe's intent, over every plate and clear of the rim, sized to fit. Live: no intent or plate met, at 5 sizes, for the Salt and the Tor (`fx4/opening/`) | fight.test "a fight's opening: stands under every foe's intent and over every plate, clear of the rim" (5 sizes, Names on and off, 1 to 4 foes, 0 to 3 told) |
| Screen 2 (worst 2): the seam's chip lay over a standing wall's after tag | Under a thing that stands, the seam's chip stands at the face's foot (`seamRowPlace`). A new frame, `fell-face-wall`, holds this state for the checks | rendered "a wall standing on the seam's face: draws the seam's chip at the foot of the face" |
| First-timer F1 (worst 2): a night thing's mark promised a lost move that the row's order cancels | The mark states the condition ("while it is still in the dark") and, with a light laid, what the row does: "The light in your row does that." or "won't do that." | rendered "a night thing's mark, with a light laid in the row"; fight.test "a night thing's words on the Fell, with a light in the row" |
| First-timer F3 (worst 2): the last foe never fell on screen before the reward | The cue table holds a fight's last fall 900 ms (`HOLD.lastFall`). Live at Off, Light and Lively: the wolf's going ends about 500 ms before the cut (`fx4/fall/`) | beats.test "holds the fight's page through its last foe's fall, and holds no other fall" |
| Rules 5: a winning row said "The foes act after that." | Wren's tag and a wall's chips say "Your row ends the fight." or nothing | rendered "a row that ends the fight: never says the foes act after it" |
| Screen 4: with a card held, a laid card said why only on a press | The refusal over a laid card has its tooltip. Live: "Pick is already on block 1" on hover at 1024, 1280 and 2560 (`fx4/held/`) | rendered "a card held over a card laid" (extended) |
| First-timer F5: words not shown yet | The marks speak of no Guard, "hits back" for a snap, a light "ends that" for Ravenous. A `course` keyword, and Work's tooltip says "Everything on the course fires" | fight.test "words every mark in what a newcomer has been shown" |
| First-timer F8: the forge's cap was unsaid | The forge's tooltip says "Here the forge raises a card as high as bluesilver." (the place's metal) | rendered "the forge: says how high it raises a card here" |
| Rules 8: two "Changes nothing" lines | "Nothing is in the next block, so what this card gives it goes to waste." | a tiny fix: no test |

The client's tests: 222 pass (207 before). `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.

## The loops and the gate, on one build

- `pnpm gfx --game delve`: green. 50 frames, 62 pictures, 0 failing. Facts read 250 pages; 24 of 24 plants shown.
- `YARD_GFX_PORT=4991 pnpm gfx:input --game delve`: green. The resize sweep passes (6 page kinds, 3 plants caught), and 14 of 14 specs pass. `play.spec` played seed 11 from the title to the ending.
- `node games/delve/art/screens.ts` wrote 20 screens to `art-runs/yard-delve/final/print/screens/`.
- `pnpm yard check --stage T7 --game delve --runs fx4/runs` (`fx4/gate-2.log`): every gate passes, and so does `screen.covered`. `art.screens` (band) is out on 14 of 20. `words.cold-read-list` examined 0.
- `node harness/readers/stage.ts --game delve --question words`, run twice (the second with `--recalibrate`): one reader seated of the two that must decide (`fx4/coldread-1.log`, `fx4/coldread-2.log`).

## Asks filed

- To the harness: `T7-narrate-felled` (narrate.ts names a felled foe as the one that bites), `T7-undo-start` (Undo's words at a fight's start), `T7-shield-digits` (the shell's shield does not size its number by digits), `T7-fall-cut` (a cut lands while a foe is still going), `T7-cold-read-seat` (the long-speech plant on delve's narration seats one reader).
- To the gameplay lane: `T7-lamp-words` (the light cards promise a lost move with no condition), `T7-spike-words` (the spike cards' clause chains), `T7-sleep-words` ("puts it back to sleep" in the Salt's rule text).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The opening card stands across the stage's middle, over the figures' bodies, between the intents and the plates | Over the stage's top, or in the gap between Wren and the foes | The top has no room at 1280x720 or with Names on; a pack of four at 1024 leaves no gap | `openingRoom` in `fight.tsx` |
| A hand of ten draws 80 px cards side by side | Cards over their neighbour's frame (round 2), with `T7-cover-wrapper` changing the measure | LN37 (5) and looker-rules 2 | `handSlots`, `HAND_GAP` |
| The shell's shield and unread stamp, as LN37 says | Keep delve's own | The plate's numbers now move right when Guard comes. A Guard of 100 or more overruns the shield (`T7-shield-digits`). The dashed stamp adds edges: `art.screens` 14 of 20 out against 13 | LN37 (2) and (3) |
| The last fall holds 900 ms in delve's cue table, at every motion level | Wait for the shell (`T7-fall-cut`) | Without it the cut's dip fell on the foe's going | `HOLD.lastFall` in `beats.tsx` |
| The client calls the row of blocks "course", as the cards do, and the keyword explains it | Call it "row" everywhere | The cards' words are the gameplay lane's | `words.keywords.course` in `index.tsx` |

## Open, worst first

1. **The cold read asks no line** (worst 2). Three of four readers pass the long-speech plant made of delve's intro, so the panel does not seat. Waits on `T7-cold-read-seat`.
2. **`art.screens` (band): 14 of 20 out** (worst 2). The band round's work. The figure band is over at 1024 on the Fell, the Hall and the Salt. Hall-8 holds too few hues at every size.
3. **The last foe's walk to the centre ends after rest** (worst 1, looker-screen 5). The layout centres the foes still standing, so the foe left walks once a felled foe leaves the page. Keeping places would strand a lone foe off-centre. Re-centring during the replay drops the falling figure's place mid-going. It needs a measured design.

## Left

- Routed to the harness: `T7-narrate-felled`, `T7-undo-start`, `T7-shield-digits`, `T7-fall-cut`; still open from earlier rounds: `T7-tip-nested`, `T7-card-text-fill`, `T7-keyline-walk`, `T7-drag-resize`, `T7-off-pace`, `T7-presence-walk`, `T7-undo-said`, `T7-shell-words`, `T7-intro-keys`, `T7-cover-wrapper`.
- Routed to the gameplay lane: `T7-lamp-words`, `T7-spike-words`, `T7-sleep-words`, `T7-variant-titles`, `T7-prop-on-fell`.
- First-timer F7 (the run page with one lead) is the chassis's board, which A1 replaces (LN28). The board's words in the narration are A1's too.
- First-timer F2 (the Fell solved by one raise) is A3's (LN30).
- The stand-in foes and the cards that share a glyph are G1's and G3's (LN22). One-line endings: HG did not build them.
- `pnpm game --game delve` was not run. No file outside `client/` changed.
- I did not play whole runs by mouse. I checked the opening, the last fall and the held refusal live, on the served build.

## Late notes

I read LN1 to LN38 at the start, at each append to my notes, and before finishing. The file did not change.

- Taken: LN7 and LN9 (no new picture or name; the composed screens hold 0.0 to 0.1% red plus orange and 0.1 to 0.2% near-black), LN17 (each harness gap is an ask), LN25 (`marks` and `opening` unchanged), LN31 (no ask to graphics is open; the checklist holds), LN33 (the intro unchanged; `screen.text-size` and `screen.hand-veiled` pass), LN34 (every new line is a whole sentence; the cold read was run and could not seat), LN37 (items 1, 2, 3 and 5 done; 4 holds; 6: `pnpm gfx` ran before the gate).
- Not mine: every other row, each placed at another stage (T0 to T6, T8, A1 to A3, G3).
