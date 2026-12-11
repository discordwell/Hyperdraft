# T7 r9 p1: looker-rules

Stage T7 (the slice) of `delve` (*The King Below*), round 9, part 1. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`, sections 2, 3 and 12.1), the story's seams
(`docs/yard/delve/story/synthesis.md`, sections 3 and 8), the owner's rows this brief lists, and the late notes placed at
T7. I changed no code. Paths are from the graphics lane's `yard/` folder (`yard-trunk-lanes/words/yard`) unless they
start with `docs/`. `<scratch>` is my seat's scratch folder, `yard-trunk-lanes/delve/scratch/T7/r9/p1/looker-rules`:
the screenshots are in `<scratch>/shots/`, the run logs in `<scratch>/logs/`, the probes in `<scratch>/probe/`.

**The build I played.** The lane's `packages/shell/dist/delve`, which the fixer's gate built at 10:13 from
`3bf9d80f-dirty` (the fixer's uncommitted tooltip and test work). I cloned it into `<scratch>/dist` so no later build
could change it under me, served it with the play server on its own port, and drove one headless browser with real
mouse moves, drags and clicks (and the W key once). No hooks.

**In one line.** The fight does what the rules say, Work after Work, and every forecast held; what fails is around the
fight. The harder way pays nothing more (the gate's one failure). A run page offers one way and the gate never sees it.
The act seam, the boss's opening line and the map ahead are absent.

## What I did

- **Hard, by mouse, recorded** (seed 2765752351, run `r-e836bc59`).
  - At 1440 by 900: the title, the three intro screens, and Wolves at the Door, won on turn 7 at 68 of 70 health.
  - Then at 1024 by 768:
    - The Ice Cave (the harder way), won on turn 11 at 11 health.
    - Under the Floor, Walking Rocks, and Bear in the Hill (the only way on).
    - The Great Tor, won.
    - Into Act 2: Out of the Lake (Lake Eels).
  - I lost the eels fight on purpose with empty Works, to see the loss ending.
  - I forged the Mattock, the Drystone Wall, Raise the Fold and Drive Home. I took Read the Grain, Raise the Fold, the
    Cairn, Drive Home, Temper and Light the Room.
- **Regular, by mouse** (run `r-28025284`): 10 cards and no Rubble, and the intro again.
  - I resized 1440 → 1280 → 1920 → 1024 during the first Work, and 1024 → 1280 → 1440 at rest, with shots at 0 to 500
    ms (`91-rs-sheet.png`, `94-rest-sheet.png`).
  - I reloaded mid-fight and continued.
- **The records.** `pnpm sim:runlog <scratch>/logs` read 2 runs and 158 decisions, with 0 refused.
- **The gate at this build.** I did not run it. I read the fixer's verdicts at this build
  (`scratch/T7/r9/p0/fixer/runs/delve/verdicts/T7.json`).
  - `blocking` holds only `screen.harder-way`, which examined 10 pages: `run` and `run-elite` at five sizes.
  - `screen.map-shows-ahead` and `screen.scene-shown` examined 0.
  - `words.cold-read-list` examined 0.
- **Two probes, each a tested theory** (`<scratch>/probe/thaw.ts`, `rng.ts`).
  - The Thaw used Breath of Rime on turns 1 to 5 of the Ice Cave. At Hard that left one free block a turn, beside a
    standing wall.
  - I replayed my log through the engine. The engine's own weighted roll for each turn's key gives those five moves.
  - Over 20,000 seeds the roll is independent from turn to turn: five alike came 0.275% of the time against 0.243%
    expected.
  - So it was luck, and I report no defect.

## Findings, worst first

### 1. The harder way pays nothing more, so the gate fails (worst 4)

The rows are B5.24-harder-shown and LN45 (3): a harder fight pays more, and the pay is drawn before it is chosen.

**How to see it.** Hard, Act 1 day 2. The Ice Cave is ringed and says "Harder". Its tooltip says only "A harder fight.
The Thaw."

| | Health back | Card choice | Gold (log only) |
|---|---|---|---|
| The Ice Cave, won (`43-ice-reward.png`) | 12 | one choice of three | +30 |
| Under the Floor, a plain fight, won | 12 | one choice of three | +15 |

Gold is drawn nowhere and buys nothing. Content has no relics at all (`content/index.ts`: `relics: {}`,
`eliteRelicOffer: 0`). So the verifier's note that the Act 1 and Act 2 bosses add a relic choice did not hold in play:
the Great Tor paid a choice of rare cards and +100 gold.

**Where.** Content, and ask `T7-elite-pay` (A4). The page draws whatever `payWords` gives.

### 2. A run page offers one way, and the gate never reads such a page (worst 3)

The rows are WORDS.md rule 8 (no page or step with one choice), LN46 ("No page with one choice") and the last clause of
B5.24-harder-shown ("a page that offers one way is a page with one choice").

**How to see it.** Hard, seed 2765752351, Act 1 day 5, after Walking Rocks, at 1024 (`58-run4.png`). The only way on is
Bear in the Hill. Nothing else on the page is legal, because the forge needs 3 ore and Wren holds 2. Every other cell
of the row is shut rock.

**Why the gate passes.** `screen.harder-way` fails exactly this page (`screen.one-way`), but the slice records only two
run pages: `run`, the first run page (`client/facts.tsx` line 376), and `run-elite` (line 388). Neither is an act's last
day. The page the owner meets is never photographed.

**Wanted.**
- In this lane: a frame of the act's last run page, so the gate holds the rule.
- An ask to gameplay (A1): the leads offer at least two ways or go straight on. The mechanic's 12.1 map gives two to
  three stops a row. No ask exists for this.

**The regression test.** A scripted frame of a run page on the act's last day, read by `screen.harder-way`. It fails
today.

### 3. The act seam is played by the engine and drawn by nobody (worst 2)

The rows are LN47 ("each act's end gets a picture"), B5.14-scene-shown, and the story's seam order (story section 8:
the boss's close, the rewards, a closing picture, a heal, an act card, an opening picture, then the house).

**How to see it.** Win the Great Tor and take a card (`76-after-tor.png`, then `77-seam.png`).
- The next page is Act 2's first fight.
- The engine's own log of that step says "ACT TWO: THE KING'S STAIR." (`<scratch>/logs/report/r-e836bc59-….turns.md`
  line 811). Nothing on screen shows it.
- There is no closing picture, no act card, no opening, and no house.
- `screen.scene-shown` examined 0, because delve declares no scenes.

The integrator's report lists "the act-seam pictures" among the stand-ins waiting on G1. No seam is drawn, so nothing
stands in.

**Wanted.**
- In this lane: draw the act card the engine plays, with a stand-in picture in the packet's palette.
- An ask to gameplay (A1): the seam's scenes in content.
- An ask to G1: their pictures.

**The regression test.** A frame of the step that ends Act 1 shows the act card, and `screen.scene-shown` reads it.

### 4. The boss fight opens with no line of its own (worst 2)

The row is LN46 ("the boss's day goes straight to its fight with its own opening"). Story section 3 gives the Great
Tor's: "The Great Tor fills the hole." and Wren: "You're not walking over my house."

**How to see it.** Take the card after Bear in the Hill. The reward page says "The Great Tor, the last fight of this
act, starts as soon as you take a card or skip." The fight then opens with nothing said (`65-tor.png`).

**Where.**
- `content/fights.ts` line 91 sets `opening: null` for every case.
- `bible/story.ts` lines 139 and 140 hold the boss's opening and Wren's line.
- This is gameplay's content, so it needs an ask. None exists.

### 5. The map shows nothing ahead, and its check reads nothing (worst 2)

The rows are LN22 as this brief lists it (the owner's golden rule: the paths and the kind of every stop ahead are seen
before choosing; not late note LN22, which is about the image plan) and L20.

**How to see it.** Any run page (`25-after-reward.png`, `44-run2.png`).
- Only the row being dug shows its ways.
- The rows below are plain rock down to the boss at the bottom, so no route through the act can be planned.
- The ways are the first game's leads. The live line says "New lead: The Ice Cave, open until day 4". A way not taken
  comes back in the next row: Walking Rocks and Three Wolves came back twice.

**Why the gate passes.** Delve declares no `map`, so `screen.map-shows-ahead` examined 0 and passes.

**Wanted.** The mechanic's section 12.1 already writes the map (`MapRules`: hollows, veins, the bunk, Keld's bench and
the door, two to three stops a row) for A1 to build. No ask carries it. Until it lands, the owner's golden rule fails on
screen and no check says so.

### 6. The way taken jumps across columns (worst 1, this lane)

The rows are B5.27-run-page ("the way taken, the ways open and the ways shut") and story 6.1 (Wren digs one cell next
to a tunnel she has dug).

**How to see it.** Hard, Act 1 day 5 (`58-run4.png`). The dug cells run down columns 4, 3, 5 and 3, and the cells in
rows 2 to 4 do not touch.

**Where.** `client/grid.tsx`, `cellsOf`. It centres the ways in the layer (`start = floor((width - ways) / 2)`) whatever
column Wren stands in.

**Wanted.** The ways stand at Wren's column and its two neighbours, held inside the layer.

**The regression test.** Every dug cell of a layer touches the one above it.

### 7. A refused lay advises a lay that does not fit (worst 1, gameplay's words)

The rows are B5.21-words and LN31 (3) ("a refused row says why").

**How to see it.** The Ice Cave, turn 2, at 1024. Blocks 3 and 4 are frozen and the wall stands on block 2. Hold the
Mattock (width 2) over block 1 (`30-mattock-refused.png`). The block says "Mattock is 2 blocks wide, and Drystone Wall is
on block 2, so lay Mattock on the free block (1)". That advises the very lay being refused, and the sentence has no full
stop.

**Where.** `mechanics/course/data.ts`, `rowWords.holds`. It lists every free block without asking whether the card fits
there. This is an ask to gameplay.

**The regression test.** A card two wide with one free block is never told to go there.

### 8. The intro's SKIP and CONTINUE have no tooltip, and nothing reads them (worst 1)

The slice's text asks for "a tooltip on everything". In the live page, the intro's `intro-skip` and `intro-continue`
carry no `data-tip`.

**Where.**
- The intro is the shell's.
- `test/tips.test.tsx` renders `Page` only (its `rendered`), so it never reads the intro's controls.
- Ask `T7-tip-every-control` names the title and new-run pages, not the intro.

**Wanted.** Add the intro to that ask, and the intro to the sweep.

### 9. A foe's plate says only its health (worst 1)

Rule `light.order` (synthesis 2.11) says "a foe's plate lists its moves in order, lit or not".
- The order is in the figure's tooltip, for example the Great Tor's: "Its moves go in order: Slam, then Gather, then
  Batter, then Hail, then round again. Next is Slam."
- The plate's tooltip says only the name and the health, for example "The Thaw. Health 77 of 77", and the plate is
  where the foe's marks are.
- A player who hovers the plate never reads the order. That matters most against the unread foes of LN53.

**Where.** `client/table.tsx` `movesLine` (line 1283) feeds the figure's hover only; the plate's tooltip carries the
name and health.

**The regression test.** The plate's tooltip of a foe that repeats its moves names them in order.

### 10. The run page's forge says what the bar already shows (worst 1, advisory)

The row is L60. The forge panel on the run page reads "A raise here takes 3 bluesilver ore. You have 2.", beside the
bar's own 2 bluesilver ore.

## What holds

- **The first minute.**
  - The title and the hook come from `game.json`.
  - The intro is three pictured screens, each a picture and one line, the third with the King's line, all voxel-built
    (B5.24-intro-pictured, LN47, LN48).
  - It plays on each difficulty.
- **The turn, by its own gestures.**
  - Cards are laid by drag, several to a turn, and lifted by a press.
  - Work is pressed by mouse or by W.
  - A full course lets a laid card cover a built thing and says so: "The course is full, so a card laid here sends it
    to the discard pile."
- **The rules, as played.** Every Work matched its forecast:
  - snaps turned by a wall to the left, and a snap shown on Wren's tag when the Chisel was laid left of the wall;
  - the shy from a light laid, and from a light standing when an arrival comes in;
  - "Comes to nothing" on a foe that will fall (round 7's finding 4 is fixed);
  - the Fold dealt first with a wall; a wall built while the Fold stands, hitting at once;
  - the Cairn's tiers;
  - Drive Home at 2M with one Cairn (LN107: it renders in the hand, laid, and in its count chip);
  - Temper's 2, 6 and 12, which match the module's `temperPer: 2`;
  - the too-soft Pick on the lake-iron face;
  - Ravenous ended by Light the Room's light (2×9 became 2×6 in the forecast);
  - battering on the Tor's intent, and rime on the Thaw's;
  - the act's count carried into the Bear with a tell, and "never comes" when the course ends the fight;
  - the first move marked on an unread Digger (LN94).
- **Words.** Round 7's findings 1 to 5 are fixed. The hover sentences have verbs, a just-in foe's next move is drawn as
  chips, the wall's words say it gains at each fire, and Rubble shows no width.
- **LN108.** Light the Room beside the course is drawn apart from the Lampstone and from Temper's anvil.
- **L74, L100, L140, L61-dress, L57-figure-size.**
  - Intents are a symbol and a number, statuses are chips under their owner, and sentences sit behind a hover.
  - There is no pending choice.
  - Nothing was cut off at 1440 or 1024.
  - WORK keeps its word.
  - The figures read large at 1024.
- **B5.13-resize.**
  - At rest, no frame jumped or went blank.
  - During a Work the foes' plates fade, but they do the same at 1440 with no resize. That is the replay's own fade.
- **Recorded, and save and continue.** A reload offered CONTINUE and returned to the same fight. Both runs replay with
  0 refused.
- **The loss ending** says "You fall, and his things go on to your door." Its BACK TO THE TITLE control has a tooltip.
- **LN25, LN31 (2), LN49.**
  - `engine.tsx` states `marks` and `opening`.
  - No ask to graphics is open.
  - `game.json` names the screens tool.

## What I kept from my base, and why

My base is the round 7 looker's report. Its five findings are rechecked above, and all five are fixed. I kept its
routing of the live line's first-game words and of the one-line endings to A1 (LN28, LN40), because they did not change.
I raised one item it routed, the run page with one choice, to finding 2: the gate's one-way clause exists now, and the
slice's frames hide the page from it.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a clone of the lane's build in my scratch | Play the lane's `dist` | A rebuild by another seat would change the build under me mid-run. The clone is byte for byte the fixer's | Serve `packages/shell/dist/delve` |
| I ran one browser beside the other lookers | Wait for `slots.browsers` (1) | No code holds the slot (ask `T7-browser-slot`), and each looker closes its own | Run the lookers one after another |
| The Thaw's five rimes in a row are not a finding | Report the Ice Cave as dull play | My probe shows the engine's roll honest and independent: luck at 0.24% | Make it a finding for A3 |
| Findings 3, 4 and 5 are findings, not only "left" | Route them to A1 and G1 silently, as earlier rounds did | No ask carries any of them, and each owner's row fails on screen while its check reads 0 | Move them to `left` |
| I did not run the gate | Run `pnpm yard check --stage T7 --game delve` | The fixer's gate at this exact build is on disk, and a rerun takes the browser slot from the other lookers | Run it with `--runs` set to a scratch folder |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held LN1 to LN114 each
time, and no row came while I worked. Each row is in the result.

## Done and open

**Done.** A Hard run by mouse at 1440 and 1024: from the title through Act 1 and its boss, into Act 2, ending in a
loss. A Regular start with resizes during a Work and at rest, and a reload and continue. Both records replayed. Two
probes, one theory tested and dropped. Ten findings for the fixer.

**Open, worst first.**
1. `screen.harder-way` fails: the harder way pays nothing more (ask `T7-elite-pay`, A4).
2. A run page with one way, which no recorded frame shows to the gate (no ask yet).
3. The act seam is not drawn (no ask yet: A1 for content, G1 for pictures).
4. The boss's opening line is not shown (no ask yet: gameplay's content).
5. LN22: nothing ahead on the map, and its check reads 0 (no ask yet: A1, per mechanic 12.1).
6. The way taken jumps across columns (this lane, `client/grid.tsx`).
7. A refusal advises a lay that does not fit (no ask yet: gameplay's `data.ts`).
8. The intro's controls have no tooltip (extend `T7-tip-every-control`).
9. A plate's tooltip lacks the moves in order (this lane).
10. The forge's "You have 2" (advisory, this lane).
11. The cold read reads no line (ask `T7-cold-read-seat-2`), so my reading of the words is the only one this round.

## Left

- **Routed, seen again this round:**
  - The live line (screen readers only) says "HP", "Act 1, day 2", "New lead: …, open until day 4" and "+15 gold, 114
    in all": A1 (LN28, LN40).
  - Gold has no use and is drawn nowhere: A1 (LN28).
  - The endings are one line: A1 (LN40).
  - "Out of the fight" counts the wall standing on the course and the Lampstone beside it: A1 (LN40).
  - The Pick's card words promise a dig with no condition: `T7-dig-words` (A1).
  - The cast beyond the built batch is flat stand-ins: the Digger, the Risen Stone, the bear and the eels (G1).
- **The first morning's choice of a road's seed** is not built (`content/seeds.ts` says it is A1's run layer). Every
  road's scaler comes only as a reward.
- **A fight that grows without end (LN55, A1).** With Light the Room and the Fold standing, a heavier eel came every
  three Works (65, 80, 95, 110, 125, 140, 155 health). I lost that fight on purpose, so I have no reading of whether it
  ends.
- **Document drift (T3's).** The mechanic synthesis, sections 3 and 8, still says Temper lifts three times the rise.
  The module and the card say two times since T5 round 8 (`tuning.ts` line 57).
- **The cold read.** `node harness/readers/stage.ts --game delve --question words` seats one reader (ask
  `T7-cold-read-seat-2`), so the round's new lines have not been read cold.
