# T7 r6 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 6, part 0. Lane: graphics (`yard-trunk-lanes/graphics`), at
ef8e30b5a (round 5's checkpoint with the trunk and harness unit HH merged in). My changes are uncommitted, for the
stage's end. Paths are from the lane's `yard/` folder unless they start with `art-runs/`. `fx6/` is the session
scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx6/`.

**In one line.** Every finding of the three lookers that lies in delve's client is fixed at its cause, each with a test
that fails without its fix. The six that lie in the shell, the harness's checks or the gameplay lane's module are filed
as asks. Both loops are green on one build, the composed screens are made again from this tree, and every gate of the
stage passes. `art.screens` (band) is out on 15 of 20, and the cold read seats no reader (ask `T7-cold-read-seat`).

## The build to play

From the lane's `yard/` folder (the loops built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| Rules 1 (worst 2): a card's width glyph drew two blocks, so a Pick showed two and a Sledge six | The glyph is one block under its span (`glyphs.tsx`); a face still repeats it once per block | fight "draws as many blocks for its width as the card is wide" |
| Rules 2 (worst 2): a foe just in showed a move it would not make this turn | Its intent is one chip, a new glyph "Just in", whose words say it does nothing when the foes act and give its next move (`intentOf`, `justInLine`). Its after tag and its hover say the same, and a light's lost move is "after that too" (`afterLine`). The after tag's label now carries its words | rendered "a foe just in" |
| First-timer F1 (worst 2): a Work that left Wren to a killing hit carried no mark | The forecast holds what the foes' shown hits take past her Guard and walls (core `endTurnPlan` afterBlock; a hidden move counts for nothing). When that fells her, her tag shows the hit and says "Then the foes act, and their hits take 18, so you fall." (`heroFalls`) | rendered "a Work that leaves Wren to the foes' hits" |
| Rules 3 (worst 1): the dig chip said "instead of hitting" when the card's second fire hit | `digFires` counts the fires that find the seam dry or too soft; the chip says "Its other fire hits, as its words say." (`digWords`) | rendered "a digging card fired twice, whose first fire empties the seam" |
| First-timer F2 (worst 1): before the Great Tor, taking a card began the boss and the raise was lost | The reward names a fight its choice opens at once: "The Great Tor starts as soon as you take a card or skip. Use the forge before that." (`DelveObs.next`, engine `nextFight`; `nextWords`) | rendered "a reward whose choice opens the next fight at once" |
| First-timer F4 (worst 1): Burst the Vein's count was never shown | A laid Burst reads what it strikes for ("3 all" with 3 ore dug, in place of "1× ore all", `CourseTurn.counted`); with nothing dug its block says "Changes nothing" (idle `empty`); its words add "So far you have dug 3 ore in this fight." | rendered "a card that hits for the ore dug this fight" |
| First-timer F5 (worst 1): the wall's chip named Guard in the first fight | "A foe's hit strikes it before it reaches you. It gains health at each Work." (`WALL_LINE`) | rendered "a wall standing in the first fight" |
| First-timer F8 (worst 1): a light laid this Work left the dark foes dark until the next turn | From the light's fire on, the foes stand lit (`lightFired` in `sceneOf`) and a move it brings to view shows (`Outcome.foes[].seen`). Before Work the dark mark says "The light on your course lights it when it fires." | fight "a light laid in the Work being replayed" |
| First-timer F9 (worst 1): the Pail on one foe was a walk and a pick blow | A fire that turns its foe to stone is thrown from where Wren stands (`wrensBlow`) | beats "throws a fire that turns its one foe to stone from where Wren stands" |
| First-timer F10 (worst 1): the heal was unsaid | The reward says "You get back 12 health." (`healedOf` in the slice) | rendered "the reward after a fight that healed Wren" |
| First-timer F10: the screen reader named the Chisel's picture "Passes walls" and Topple's "Batters walls" | Two glyphs of the card's own, "Farthest foe" and "Topple"; Burst wears the ore | fight "wears no foe's intent glyph in its picture window" |
| First-timer F10: the draw and discard piles showed only a count | A press on either opens a drawer of its cards, the draw pile's by name (`DrawPile`, `DiscardPile`; frames `fight-draw`, `fell-discard`) | rendered "the draw and discard piles" |
| Screen 4 (worst 1): `art.screens` measured screens made before HH | `node games/delve/art/screens.ts` made the 20 again from this tree (build 051d153853ca) | none: the check's blind spot is ask `T7-screens-build` |

Each fix was mutated out in turn on a copy of the client, and its test failed: 17 of 17 (`fx6/mutate.py`,
`fx6/mutate.log`). The client's tests: 250 pass (238 before). `tsc -p games/delve/client` and
`tsc -p games/delve/client/test` are clean.

## The loops and the gate, on one build

- `pnpm gfx --game delve` (`fx6/gfx.log`): green. 52 frames, 64 pictures, 0 failing. Facts read 260 pages; 24 of 24
  plants shown.
- `YARD_GFX_PORT=4993 pnpm gfx:input --game delve` (`fx6/gfx-input.log`): green. The resize sweep passes (6 page kinds,
  3 plants caught), and 20 of 20 specs pass. `play.spec` played listed seed 11 from the title to the ending.
- `node games/delve/art/screens.ts` (`fx6/screens.log`): 20 screens to `art-runs/yard-delve/final/print/screens/`.
  15 of 20 out of the band (the looker measured 16 on this tree before my changes). Outline: 12 of 65 figures out, as
  round 5. Red plus orange 0.0 to 0.1%, near-black 0.1 to 0.2%.
- `pnpm yard check --stage T7 --game delve --runs fx6/runs` (`fx6/gate.log`): every gate passes on 260 pages, and so do
  `screen.covered` and `screen.words-at-rest`. `art.screens` (band) is out on 15 of 20. `words.cold-read-list`
  examined 0.
- `node harness/readers/stage.ts --game delve --question words` (`fx6/coldread.log`): no reader seated. All four
  (claude-opus, codex, claude-sonnet, claude-haiku) pass the 66-word speech plant; in round 5 claude-sonnet was seated.

## Asks filed

- To the harness: `T7-tip-on-open` (a tooltip opens when a page changes under a still pointer), `T7-rest-walk` (rest is
  reported before the last walk ends, so walked foes stand bare), `T7-wide-card-words` (the card's picture window is
  half its width), `T7-names-card-size` (card names at 6.82 px with Names on, and the gate reads Names off),
  `T7-screens-build` (`art.screens` never compares its screens' build with the tree).
- To the gameplay lane: `T7-forge-one-piece` (the forge raises a second card in one visit, against synthesis 4.2).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A foe just in shows one "Just in" chip, its next move in words | Its next move drawn after a just-in mark, as the first game does | Looker-rules 2: a wall laid against a hit that never comes | `intentOf` in `table.tsx` |
| A foe just in and hidden shows the "Just in" chip, not the unread stamp | The unread stamp | Its coming turn is known: it does nothing; `justIn` is public | the first line of `intentOf` |
| Wren's killing-turn mark counts only the shown hits | The real step's result | The real step would tell a hidden move's hit | `outcomeOf` in `turn.tsx` |
| Wren's tag shows the foes' hits only when they fell her | On every turn, as an incoming count | First-timer F1 names the killing turn; the fight's words at rest have a budget | `heroFalls` in `fight.tsx` |
| The reward says the next fight starts and to use the forge first | Keep the forge on the next page, or show the run page | The run page between fights is A1's (LN28) | `nextWords` in `views.tsx` |
| The piles open drawers of their cards | Leave them as counts | First-timer F10 | `open` on `Pile` in `fight.tsx` |
| The Pail's daylight is thrown | Walked to and struck | First-timer F9 | `wrensBlow` in `beats.tsx` |
| `useGlide` stays in `fight.tsx` | Remove it (LN39 (2): it "can go") | Looker-screen saw no harm from it: the parts it glides are hidden while they move | delete `useGlide` |

## Open, worst first

1. **A tooltip opens by itself when a fight opens** (worst 2, looker-screen 1): about 50 words over the act and boss
   openings at half the fight starts at 1024. Waits on `T7-tip-on-open`.
2. **The cold read seats no reader** (worst 2): `words.cold-read-list` examined 0. Waits on `T7-cold-read-seat`.
3. **`art.screens` (band): 15 of 20 out**, and 12 of 65 figures lose their outline (worst 2). The band round's work.
4. **The foes that walked show no numbers for 0.15 to 0.22 s after rest** (worst 1, looker-screen 2). Waits on
   `T7-rest-walk`.
5. **A laid card two or three blocks wide has the smallest words on the screen** (worst 1, looker-screen 3,
   first-timer F7). Waits on `T7-wide-card-words`.
6. **With Names on, card names are 6.82 px** (worst 1, first-timer F6). Waits on `T7-names-card-size`.
7. **`art.screens` can measure screens of another tree** (worst 1, looker-screen 4). Waits on `T7-screens-build`.
8. **The forge raises two cards in one visit** (worst 1, looker-rules 4). Waits on `T7-forge-one-piece`.
9. **With Names on, the unread stamp prints no name** (worst 1, looker-screen 5). Waits on `T7-unread-name`.
10. **At Lively a hard knock can carry Wren past the edge** (worst 1). Waits on `T7-knock-edge`.
11. **The hand card's words say a too-soft Pick digs, and the Lampstone names the Fell** (worst 1). Waits on
    `T7-dig-words`, `T7-lamp-place`.
12. **Struck Lode's face is five glyph groups** (worst 1). Waits on `T7-spike-words`.

## Left

- Routed to the harness, still open: `T7-narrate-felled`, `T7-undo-start`, `T7-shield-digits`, `T7-fall-cut`.
- Routed to the gameplay lane (LN40): `T7-lamp-words`, `T7-sleep-words`, `T7-variant-titles`, `T7-prop-on-fell`; the
  ending panels for the one-line ending.
- First-timer F3 (a run page with one choice), the run page's "day", "lead" and "goes cold", the gold with no use, and
  the seam after the act's boss are A1's (LN28, LN40).
- The Fell on Hard is easy (looker-rules Left) is A3's (LN30). The stand-in foes are G1's and G3's (LN22). The voice page
  is A4's (LN41).
- Two told arrivals at the rim stand half a figure apart by design (round 3's fix, so two read as two); I left them.
- I did not play whole runs by mouse. I looked at the frames of the new parts at 1024 and 1440.

## Late notes

I read LN1 to LN41 at the start, at each append to my notes, and before finishing. No row was added while I worked.

- Taken: LN7 and LN9 (no new name or picture; the three new glyphs are drawn in code in the packet's inks; the
  composed screens hold 0.0 to 0.1% red plus orange and 0.1 to 0.2% near-black), LN25 (`marks` and `opening`
  unchanged), LN31 (a card's width is now drawn as its blocks; the course's words for a dig are true; no ask to
  graphics is open), LN33 (the intro unchanged; `screen.text-size` and `screen.hand-veiled` pass), LN34 (every new line
  is a whole sentence a person would say, with no Guard before it is shown; the cold read ran and seated no reader),
  LN37 (items 1 to 5 hold; `pnpm gfx` ran before the gate), LN39 (item 1 holds; item 2: `useGlide` kept, see
  Decisions; item 3: the gate read records of this tree; item 4: screens composed again after HH before the band).
- Not mine: every other row, each placed at another stage (T0 to T6, T8, A1 to A4, G3) or about the first game (LN5).

## What was done, and what is open

Done: every finding in delve's client fixed, each with the test named in the table; both loops, the composed screens
and the gate on one build of the final tree; six asks filed. Open: the tooltip on a page's open, the cold read, the
band, and nine worst-1 items that wait on asks.
