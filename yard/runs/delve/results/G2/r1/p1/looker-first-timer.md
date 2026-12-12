# G2 r1 p1: looker, first-timer

Stage G2 (screens on fixtures) of `delve`, round 1. Lens: a first-time player who has read nothing: what is unclear,
what is hidden. I changed no code. Paths are from the graphics lane's `yard/` folder (`yard-trunk-lanes/words`, branch
`yard/delve/G2`, `b63498bef` plus the p0 fixer's uncommitted work). `sc/` is my scratch folder,
`yard-trunk-lanes/delve/scratch/G2/r1/p1/looker-first-timer/`. Pictures are in `sc/shots/`, page dumps in `sc/dumps/`,
batch logs in `sc/logs/`.

**In one line.** The fight reads well by eye and every control has a tooltip, and the run page shows the whole act
ahead. A newcomer is lost elsewhere: the ending does not say the boss killed you, one press at the trader takes a card
out of the deck with no way back, the bench's heading lists the cards under it, and the story's scenes show an empty
meadow while the lines talk about people the player never sees.

## What I played

The build `packages/shell/dist/delve` (`b63498be-dirty`, built 09:21, after the fixer's last client edit). I played a
copy in `sc/build`, served by `node tools/play-server/serve.ts --dir sc/build --game delve --logs sc/logs`. I drove one
headless Chromium by mouse (`sc/tools/drive.ts`). It holds the browser slot for one batch at a time. The page was opened
with `?hooks=1&seed=N`. Every action was a real mouse gesture: a drag of a card onto a block, or a click. I chose the
first card, the bench and the trader myself. The sim's expert chose the other plays, from a copy of the run that the
driver stepped in time with the page (`__yard.gesture` gave the selectors). I hovered every control on each new page.

- **Hard, 1440x900, seed 7005.** Title, the new-run page, the three-screen intro, the first choice (Drive Home), Wolves at
  the Door, the reward, the run page, the bench (Cairn), The Ice Cave (harder), Walking Rocks with its scene, Marl's
  two scenes, the trader, the rest passed on the way, and The Great Tor with its scene. Lost to the Great Tor at 1 · 7.
  On the way: a peek, the draw pile's drawer, a lay refused onto a taken block, and a card lifted.
- **Regular, 1024x768, seed 7001.** The first choice (Temper), Wolves at the Door, the run page, the trader, Walking
  Rocks, Marl's scenes, the bench, The Great Tor. Lost at 1 · 7.
- **Frames on the live page** (`__yard.frames()`, `loadSave`, `place`), at 1024x768 and 1280x720: names-faces, fight,
  run, rest, trader, bench, reward, hall-8, boss-keepsakes, cache, deck-run, forge-all and ending-lost. The same frames
  again with Names on, for LN168. On the trader frame I pressed a card of the deck row once.
- I also read the gfx loop's 113 shots of this build (`packages/shell/gfx/out/delve/shots`), for the pages a lost run
  never reaches.

The expert loses on both difficulties within 2 to 5 fights on seeds 7001 to 7006 (`sc/tools/nodecheck.ts`). So Act 2,
Act 3, the act's seam and the won ending were read on frames only.

## Findings

Worst runs from 1 to 4, higher is worse. No finding stops a player from going on.

### F1. The lost ending against a boss does not say what killed Wren (worst 2)

- **Where.** Both live runs, on the ending after the Great Tor. It shows "You fall, and his things go on to your door."
  over "1 · 7" and Back to the title, and nothing else (`l-panel-ending-109-0.png` at 1440, `m-panel-ending-143-0.png`
  at 1024). The frame `ending-lost` (a loss in Wolves at the Door) does name its fight.
- **Rule.** `bible/screens.json`, Death and victory: "Death names what took Wren and the depth she reached." Also Death
  and respawn: "the screen names what took Wren".
- **Cause.** `client/views.tsx` `tookWren` reads the name of the map's stop at `map.at`. The boss's stop has no name,
  even after its fight is taken. I replayed the Hard run on the engine (`sc/tools/endcheck.ts`) and got
  `{"id":"7a","kind":"last","row":6,"been":"taken","says":"100 gold and a card"}`, with no `name`. So every run that
  dies to an act's boss ends with no fight named, and those are the runs most players lose.
- **Again.** Lose any run at the Great Tor, or load a save that ends in the boss fight.
- **Regression test.** A run lost in an act's boss fight draws that boss's fight name in `[data-took]` on the ending.

### F2. One press at the trader takes a card out of the deck, and nothing says which (worst 2)

- **Where.** The trader, live at both sizes (`l-75-service.png`, `m01-trader.png`) and on the frame `trader`. Under the
  three cards for sale, the deck's cards stand in two rows. They are the same cards as the shop's, a little smaller, with
  the same gold mark and "75" under each. Only the heading and each card's tooltip ("Take it out of your deck for 75
  gold") say that these rows are the deck and not more stock.
- **What one press does.** On the frame I pressed the first Pick of the deck row once
  (`g-trader-after-removal.png`). At once the deck went from 11 to 10 cards and the gold from 114 to 39. The deck rows
  were gone, and the only legal action left was `leaveFence`. No word says which card went. The heading changed to "Buy
  a card with gold." over three cards whose prices are all out of reach, so the page now offers one way on.
- **Why a newcomer gets this wrong.** A first-timer who wants a Pick sees a Pick at 75 and presses it. That takes a Pick
  out of the deck.
- **Rule.** The stage text, Standing affordances: "A scarce action can be opened, read and left with nothing changed."
  The heading over an unaffordable stock breaks WORDS.md rule 8 and `B5.24-harder-shown`: "a page that offers one way is
  a page with one choice".
- **Mend.** Mark the deck rows as the deck at rest, for example with a remove mark on each price, not with a label that
  names what is shown. Make the removal open first and take on a second press, with a way back that changes nothing.
  Once a card is taken out, say which one, and leave a heading that does not ask for a purchase that cannot happen.
- **Regression test.** Press a card of the trader's deck row once: the deck keeps its count and `removeCard` is not
  taken. Leaving from there changes nothing.

### F3. The story's scenes show an empty meadow, and Marl speaks with no face (worst 2)

- **Where.** Every row scene, live at both sizes:
  - Walking Rocks: "Your pick breaks into an old tunnel. An old man stands in it with a lamp, and the rocks have him
    cornered." (`j00-resume.png`).
  - Marl's two pages after it ("Fifty years I've dug under this meadow..."; `j-over-scene_1-74-0.png`).
  - The Great Tor's scene: "At the bottom of the hole, rocks stand in a ring round something much bigger."
    (`l-over-scene_1-77-0.png`). It is drawn by day for a night fight.

  Every one of them draws the same picture: a blue sky, a green block with a door, and a lamp post. It shows no old man,
  no rocks, no Marl and no Wren. The fight that follows the old man's scene has only a Risen Stone on its stage.
- **Rule.** `B5.14-scene-shown`: "A scene ... is drawn on the screen, its picture and its lines, before the player goes
  on." The lines are there, but the picture shows nothing they name. WORDS.md rule 3: a newcomer meets "MARL" as a
  speaker tab with no face, and has no way to know who he is.
- **Cause.** In `client/art.tsx`, `standIn` sends every `scene/<id>` key to `panelStandIn`, one generic meadow. The art
  run has Marl's bust and figure (`final/voxel/bust.surveyor.webp`, ask G1-story-pictures), but no picture names them
  for a scene. The shell's `ScenePanel` draws no picture for a speaker.
- **Mend.** At least let each scene with a speaker show that person: Marl's bust for his lines, from the art run's
  finals. The picture of each scene's place and people is the art stages' work. If the scene panel has to draw a
  speaker's bust beside the lines, that is an ask to the harness for `ScenePanel` (`packages/shell/src/ui/Frame.tsx`).
- **Regression test.** A row scene whose lines are spoken by a person draws that person's picture, not the generic
  panel stand-in.

### F4. The bench's heading lists the cards it shows and never says take one (worst 2)

- **Where.** Live, Hard at 1440 (`h01-bench.png`), Regular at 1024, and on the frame `bench`. It reads "BENCH: A CAIRN, A
  DRYSTONE WALL OR A HONE." over three cards named Cairn, Drystone Wall and Hone.
- **Rule.** `L60`: no label names what the screen already shows. WORDS.md rule 5. The reward page says "Take a card." The
  bench never says what to do.
- **Cause.** `client/views.tsx` `prizeWords` builds the heading from the map's word for the stop and the stop's `says`.
  On the map that list is useful, because the cards cannot be seen there; the stop's tooltip uses it. On the bench page
  the cards are under it.
- **Regression test.** The bench page's heading names none of the cards drawn under it and says to take one.

### F5. A scene plays again after a reload (worst 1)

- **Where.** Hard run. I read the Walking Rocks scene and Marl's two pages, then reopened the run with Continue. Each time
  the page opened under the same scene again (`over: scene:1` on resume in `sc/logs/s11.log`, `s12.log` and
  `s14.log`).
- **Why it matters.** A newcomer who reloads cannot tell a new scene from one already read.
- **Regression test.** After a scene is read and the run is continued from the title, the page opens with no scene over
  it.

### F6. A line Wren speaks in a scene is drawn as narration (worst 1)

- **Where.** The Great Tor's scene, live at both sizes (`l-over-scene_1-77-0.png`). The second line, "I can hear it
  breathing.", has no speaker tab and stands under a narrated line, so it reads as the narrator saying "I". In
  `bible/story.ts` the line is `a1.late` `close: say("player", ...)`, which is Wren's. Marl's lines in the same panel
  keep their tabs.
- **Cause.** Core marks every one of the hero's lines on a scene panel as `narrated` (`packages/core/src/run/rewards.ts`,
  `EndingPanel`). Delve's `content/told.ts` gives the narrator and the player one speaker. Asks G2-narrated-line and
  G2-piece-narrated are about the fight's stage line. This is the same fault on the scene panel, so those asks should
  name it too.
- **Regression test.** The Great Tor scene's line "I can hear it breathing." carries Wren's tab.

### F7. The keepsakes' words use terms the player has never seen (worst 1)

- **Where.** The frames `cache` and `boss-keepsakes`. These are G2's own stand-ins (`client/fixtures.ts`
  `KEEPSAKE_DEFS`).
  - Fleece Wrap: "Spikes' rings never go on to the act's count." In Act 1 the player has not been shown a spike's ring or
    an act's count.
  - Bluesilver Band: "Your first stone edge each fight counts as worked." No card or tooltip calls anything a "stone
    edge", and "worked" is not a state the fight shows.
  - Waymark Stone draws CAIRN as a linked keyword, in small capitals with a dotted underline. Waller's Line leaves
    "Drystone Wall" plain, though both name a card.
  - The find's page (`cache`) has no heading since the p0 fixer's change. It shows a yellow panel and Skip, and nothing
    at rest says this is something found that can be taken. Only the panel's tooltip says so ("Take Fleece Wrap / It
    works for the rest of the run"). Its Skip says "Take none of them." over a single keepsake (`client/views.tsx`
    `leaveTip`) (`sc/logs/s17.log`).
- **Rule.** WORDS.md rule 3 (understood cold), LN34.

### F8. A hand card's peek stands on an empty block and looks like a card laid there (worst 1)

- **Where.** Hard, 1440, first fight (`d04-hand-peek.png`). I right-clicked the Chisel in the hand. Its raised face
  (tier 2, "8 far") stood exactly over block 3, the size of a laid card. Nothing on the face says it is the raised face;
  only its tooltip does ("Chisel, raised to bluesilver").
- **Rule.** The stage text's "Any card anywhere shows its upgraded face". A newcomer reads this one as a second Chisel
  laid on the course.
- **Mend.** Mark the raised face at rest, or keep the peek off the course's blocks.

### F9. The fight's reward names the heal but not the gold and ore it paid (worst 1)

- **Where.** Live after Wolves at the Door (`f10-after-fight1.png`). The page says "YOU WON THE FIGHT. ♥+7", while the
  bar's gold went from 99 to 114 and its ore from 0 to 4 with no word. A harder fight's reward names its +3 ore and not
  the ore dug.
- **Rule.** `bible/screens.json`, Combat rewards: "Coin, ore, bread, a keepsake and a card reward". A newcomer cannot
  tell where the gold came from.

### F10. The run page's key changes its order between visits (worst 1)

- **Where.** Within one run: "Fight Bench Trader Hard fight Rest Boss" on day 2 (`f11-run.png`), then "Fight Hard fight
  Trader Rest Boss Bench" on day 5 (`j-74-run.png`). The frames `run` and `run-elite` differ the same way.
- **Cause.** The shell's `RunMap` puts the kinds still ahead first and the kinds passed after them
  (`packages/shell/src/ui/RunMap.tsx`, `order`). This is the harness's, an ask beside G2-map-key.

### F11. The depth chip's second number is not explained on the first page (worst 1)

- **Where.** The first choice, at both sizes. The chip reads "1 · 0", and its tooltip says "Act one: The Long Meadow /
  Where you are in the run." From the first fight on, the tooltip says "You're 1 row down. The boss is 7 rows down."
  The first page leaves the "0" unexplained.

### F12. With Names on at small sizes the card pictures shrink to a strip (worst 1)

- **Where.** Names on at 1024x768 (`n-names-fight@1024.png`, `g-names-faces@1024.png`). The pictures of Mattock, Hone,
  Cairn, Sledge, Temper and Read the Grain are squeezed to a strip a few pixels high. A newcomer who turns Names on to
  read the cards loses the pictures that tell them apart.
- **LN168's own case does not reproduce on this build.** With Names on, checked by "Width" being drawn, I loaded fight,
  hall-8, fight-hard, trader, reward, deck-run, bench and names-faces at 1024x768 and 1280x720. No element of any card
  stands past the card's box (`sc/logs/s16.log`, `s09.log`).

## Seen, owned by another lane

- **The first choice's card words.** On the first page, before any fight, the cards' tooltips run to 45 words (Drive
  Home), 80 (Temper) and 90 (Raise the Fold). They lean on terms the player has not met: Work, block, tier, bluesilver,
  the face, noise, "lies flat". The Pick's own words say "if it is no more than one metal softer than the seam". This is
  LN159's, placed at A3, and I add nothing to it.
- **The boss's keepsakes cannot be left** (frame `boss-keepsakes`, no Skip). This waits on ask G2-keepsake-leave.
- **The statistics drawer** ("This run") holds only the depth, which the bar already shows. This waits on asks
  G2-run-counts and G2-dug-count.

## What reads well

- Every control I hovered on every page has a tooltip, and the plates' chips say what they mean ("The front foe",
  "Lit", "In the dark", "Snaps back 6"). Each foe's hover gives its moves ("It picks its move at random from Bite, Tear
  and Howl"). Wren's forecast says what will happen and why ("You can't see what the 2 in the dark will do").
- A refused lay says why in plain words ("Chisel is already on block 1."). Undo says when it cannot help ("You can't take
  back your last move, because it showed you something you hadn't seen.").
- The run page shows every stop of the act ahead with its kind and pay on hover ("Hard fight: 30 gold, a card and 3
  bluesilver ore"). The harder way is marked "Harder +3" on the map and on the reward before it. A stop passed says
  "Walked past." or "Done.". The bench's single path to the harder fight is drawn before it is chosen.
- A day with one way on goes straight on and says so first ("Next: The Ice Cave", "Last fight: The Great Tor").

## Done, and open

**Done.** I played two live runs by mouse at 1440x900 (Hard) and 1024x768 (Regular), each to its loss at the Act 1 boss.
I read every page they reach, and the rest on frames on the live page at 1024x768 and 1280x720. I read LN168's case
with Names on at both sizes. Findings F1 to F12 are above. Browser and server are closed.

**Open.** Every finding above is open for the fixer. F3's speaker picture and F10's key order may need asks to the
harness; F6 needs the existing narration asks to name scene panels. I did not reach Act 2, Act 3 or the won ending live,
because the expert loses in Act 1, so those were read on frames only.
