# G2 r2 p0: looker-rules

Lens: the rules and the owner's rows. Does the page do what they say? I looked at the graphics lane of delve
(`yard-trunk-lanes/words`, branch `yard/delve/G2`) at `be5a05be4`, clean. The lane now holds the trunk's card fit
(623728783). I used the build `packages/shell/dist/delve` (stamp `be5a05be`, the lane's head), served on a port of my
own and driven by mouse in the machine's browser slot. I changed no code. Scratch:
`yard-trunk-lanes/delve/scratch/G2/r2/p0/looker-rules/` (drivers `d1.ts` to `d7.ts`, logs `out-*.txt`, shots in
`out/`). Notes: `run/notes/G2-r2p0-looker-rules.md`. Paths are from the lane's `yard/games/delve/` unless they start
with `run/` or `yard/`.

## What I ran

| What | Size | Result |
|---|---|---|
| A Hard run from the title by mouse, a plain row (`d1.ts`) | 1440x900 | Title, New run, the intro's three pictures, the opening choice, two fights, the map, the bench. Died at the Ice Cave. L143, B5.15 and the tips held. |
| A Regular run from the title, the row planned by laying and lifting, every card laid by its drag (`d5.ts`) | 1440x900 | Act 1 whole: opening, five fights, the trader (a card bought), the bench, the row 3 and row 5 scenes, the Great Tor's opening line. Died to the Great Tor. Findings 1, 4. |
| The same at 1024x768, Hard then Regular (`d5.ts`, `d7.ts`) | 1024x768 | Hard died in the first fight. Regular went through the opening, a fight, its reward, the map and the trader (a Chisel bought), then died on day 3. Finding 1 again. |
| 44 frames used by mouse: every card right-clicked, every foe hovered, words, legal actions, untipped controls (`d3.ts`) | 1440x900 | Findings 3, 5, 6. Raised faces on every card that has a next tier. |
| Names on, every frame (`d4b.ts`) | 1024x768 and 1280x720 | Finding 2: the picture of every hand and laid face is cut. |
| A fight frame loaded after another (`d6.ts`) | 1440x900 | Plates and intents wait for their figure and are whole by 1.5 s. No finding. |

I did not run the gate. Its verdicts at this head (`run/verdicts/G2.json`, 19:11Z) pass all 21 checks.
`screen.clipping` now passes, as LN191 says.

## What holds

- **L143.** With two cards laid, opening and closing the draw pile, the discard pile, the deck, "This run", the
  settings and a hand card's peek left `here()` unchanged.
- **B5.15.** The draw pile, the discard pile and the deck drawers list cards by name after a shuffle, with no mark.
- **B5.19, B5.23, no timer.** New run offers Regular and Hard only. Undo is there and unused by my drivers. No clock.
- **B5.4, LN158, LN191 (3).** No control without a tooltip in four runs, 44 frames and three sizes. A tooltip closes when
  the pointer leaves its anchor (a hand card, a figure, Work) and after each drag lays its card.
- **L74, L57, alive.** Intents are a glyph and a number. Statuses are chips under the plate, and the sentences are in
  the hovers. Every foe that stands in the fight names its pattern in its hover (but see finding 3). A frame loaded
  after another walks its foes in, and their plates and intents wait for them (`d6`).
- **LN22, L20, B5.24, B5.27.** Every stop's kind is drawn ahead. Each stop's tooltip says what it pays. The harder
  ways carry "Harder" and their ore. The bench's "Next: The Ice Cave" carries the same marks. Taken ways are drawn
  bold, shut ways faded. In Act 3 the map stands on the Old Country's own place.
- **B5.14.** The row 3, row 4 and row 5 scenes play over the page, each with a picture and its lines (see finding 4).
- **LN123, LN47.** The run opens on the opening choice under its own title, before the first fight, after three
  pictured intro screens.
- **The round 1 fixes I met hold.** The bench reads "Take a card." with Keld's bust. Tansy stands at her row. A won
  fight's reward draws the heal and the gold ("+18 +15"). A Mender in the dark says "Next is Hammer. In the dark you
  can't see what it does." The trader says nothing about buying when the gold reaches no card. Work is drawn as a
  block.

## Findings for a fixer

1. **A bought card stays in Tansy's row at its price, as if it were still for sale (worst 2).** After a purchase, the
   card stays in the row with its price under it. It looks the same as a card the gold does not reach. Only its hover
   says "Sold.". The engine marks it `sold`.
   - See it: a run to the trader, buy False Dawn for 75 of 114 gold (`d5.ts` at 1440x900:
     `out/d5-regular-1440/08-service-1@1440x900.png`, then `09-service-2@1440x900.png`). False Dawn still stands
     first in the row at 75. At 1024x768 (`d7.ts`, `out/d7-regular-1024/09-service-2@1024x768.png`) a bought Chisel
     stands faded at 50 beside a Lampstone at 50 in full colour, with 64 gold. The page seems to say that the same
     price is in reach for one card and out of reach for the other.
   - Code: `client/views.tsx` `Trader` and `TradeCard` (a sold card gets `k=null`, the line "Sold." and the faded
     price of a card out of reach). No frame draws the trader after a purchase.
   - Rows: B5.29-page-says (the page shows a price for a card that cannot be bought), L74 (read by eye, not by hover).
   - Mend: draw a sold card as sold at rest (take it from the row, or put a sold mark in place of its price), and add
     a frame of the trader after a purchase.
2. **With Names on at 1024 by 768 and 1280 by 720, every hand and laid card loses part of its picture (worst 2;
   LN191 (2)).** The fit gives each face's words the picture's height. This happens on every fight frame, not only on
   `names-faces`. The picture window measures 43 px whole on a 96 px hand face, 40 px on a 90 px one.
   - Cut to 74%: Pick, Brace, Lampstone and Read the Grain, in hand and laid.
   - Cut to about half: Drystone Wall, Swing Through and Burst the Vein, and a two-block Mattock laid.
   - Cut to a quarter: Chisel, Mattock in hand, Cairn, Hone, Sledge and Set a Prop laid.
   - Cut to nothing (2 px): Drive Home, Temper and Raise the Fold on `names-faces`, and Drive Home and Set a Prop in
     an eight-card hand (80 px faces).
   - Reward, bench and opening faces (152 px) keep their pictures whole.
   - See it: frame `fight` with Names on at 1024 (`out/d4b-names/01-fight-names-1024@1024x768.png`: Mattock's picture
     is a strip). The whole table is `out/d4b-names/faces.tsv`, and each cut line is in `out-d4b.txt`.
   - Cause, at the face: every face carries "Width" and "Tier" under the two glyphs every card has, and a two-block
     card carries "Width Width". On top of that, every glyph of its rule has its name under it. On a 96 px face that
     is three or four lines more.
   - Rows: LN191 (2) ("keep the picture whole"), LN168. The shell's side is ask G2-names-art. LN191 makes the face's
     share this lane's: drop the names of the glyphs every card has, and put no names where they cannot stand.
3. **A foe still waiting past the light does not show its pattern in its hover (worst 1).** The hover says "It waits
   past the light. It comes in next turn or the turn after, with 16 health." It does not give the moves. The stage
   text says "Every enemy's hover shows its pattern".
   - See it: frames `fell-told`, `tor-stood`, `hint-fight` and `beside`. Hover the small figure at the right.
   - Code: `client/fight.tsx` `Rim`, where the arrival's `FigureTip` reads `It waits past the light. ${line}`.
   - Mend: add the same `movesLine` that the foes in the fight get.
4. **The scene after the middle fight still shows the rocks cornering Marl (worst 1).** At row 4 the scene says
   Marl's thanks after the Walking Rocks fight, which the player has just won. Its picture has both rocks still
   standing over him.
   - See it: a run to row 4 (`out/d5-regular-1440/14-panel-scene1@1440x900.png`).
   - Cause: `content/map.ts` makes the after scene with `scene(\`${mid.key}.after\`, ..., mid.key)`, so it reuses the
     before scene's picture. The client's stand-in (`client/art.tsx` `SCENE_CAST["a1.mid"]`) then draws the two
     stones. A painted final would show the same moment.
   - Mend: give the after scene a picture key of its own. The cause is in content, so this needs an ask to gameplay.
     Then give the key a cast with no foes.
   - Row: B5.14-scene-shown (the scene's picture and its lines).
5. **The death page names the fight, not what took Wren (worst 1).** The screen list's "Death and victory" line says
   "Death names what took Wren and the depth she reached." The Thaw's hit ended my Hard run, and the page reads
   "THE ICE CAVE · 1 · 3". The tooltip says "The fight you fell in." Three of the twenty fights are named for a place
   and name no foe: Under the Floor, The Ice Cave and Out of the Lake. For those fights the page says nothing of what
   took her.
   - See it: `out/d1-hard-1440/16-ending-1@1440x900.png`, after "The Thaw hits for 23 ... You go down." in the log.
   - Code: `client/views.tsx` `tookWren` and `Took` (`DelveObs.fell`, the run's last fight).
   - Mend: name the foe whose hit ended the run, with its glyph or picture, and put the fight's name in the tooltip.
6. **On the run page, the rest is drawn as a stop down in the rock (worst 1).** The screen list says "Rest is the
   house's bunk ... None is a place in the ground". The content's own comment for `bunk` says "Up to the house". The
   map draws the rest as a heart at row 3 and row 6, deep in the rock, and its tooltip reads "Rest: heal 21 at most".
   The page that follows is the house above ground. Nothing on the map says the rest is a climb back home.
   - See it: frame `run` or `run-elite` (`out/d3-1440/16-run-elite@1440x900.png`).
   - Rows: B5.27-run-page (a glance says what is being chosen), the screen list's Rest site line.
   - Mend: draw the bunk stop with the house's glyph, with "Up to the house" in its tooltip.
7. **The opening's title ends on a colon (worst 1).** The page's heading reads "TAKE ONE BEFORE THEY REACH YOUR
   DOOR:". The next line is "Next: Wolves at the Door". The colon introduces the text game's list of cards, and on
   the page it introduces nothing.
   - See it: frame `opening`, any size.
   - Source: `content/words.ts` `opening`, held by `test/words.test.ts`. This is the gameplay lane's word, and the
     page draws it as it is.
   - Row: WORDS.md (LN34): a line a person would say.
   - Mend: an ask to gameplay for a title without the colon, or the page drops a trailing colon from a title.

## Open (each waits on a filed ask)

- After a purchase or a removal that leaves the gold short of every card, Tansy's page offers Leave alone. I met it
  live after buying False Dawn (`ONE-CHOICE service 2`, `out-d5-1440.txt`). Ask G2-fence-one-way names only the
  removal. The core keeps the fence open after `buyCard` in the same way.
- "This run" shows only the depth that the bar already shows. Asks G2-run-counts, G2-dug-count.
- The map has a key of its kinds (G2-map-key), and the key's order changes within a run: "Fight Bench Trader Hard
  fight Rest Boss" on day 2, then "Fight Hard fight Bench Rest Boss Trader" on day 5 (G2-map-key-order).
- A boss's keepsakes, and a harder fight's, have no "none" (G2-keepsake-leave). The pack holds no keepsakes, so they
  are met in fixtures only (G2-keepsakes).
- Wren's "I can hear it breathing." is drawn as narration (G2-scene-narrated).
- There is no seed on New run (G2-seed), no run history (G2-run-history) and no device-wide hints (G2-device-flags).
- No house is built on the rest page or the ending (G2-house). The screen list's Neow line is out of date
  (G2-neow-words). A pool piece's narrated opening still waits (G2-narrated-line, G2-piece-narrated, G2-piece-lines).
- A raise taken on the rest page can leave one way on (G2-after-raise). The fight is live under a drawer
  (G2-drawer-inert). A plotted stop's tooltip does not say that a press marks it (G2-plot-tip). I did not probe these
  three again.

## Left

- LN191 (1), reading `fill.spec` and `names.spec` again on the merged lane, is the fixer's. I did not run
  `pnpm gfx:input`.
- My players do not reach Act 2 live. I read Acts 2 and 3 on frames only: the run pages, the Mason, the Watch, the
  Menders, the Hall and the ending.
- I filed no asks, since a looker writes only its report and notes. Findings 2, 4 and 7 name the ask a fixer files.
  So does the first open item, which needs G2-fence-one-way widened to cover a purchase.

## Decisions

1. **I counted Names-on pictures on every frame, not only on `names-faces`.**
   - Not chosen: reading `names-faces` and the Names-on fight alone, as LN168 named them.
   - Why: LN191 (2) asks which pictures are cut on every Names-on face. The plain starter faces are cut too.
   - Overrule: read `names-faces` only, and drop the rest of finding 2.
2. **The plates that wait after a frame load are not a finding.** Round 1's decision 5 says the same.
   - Not chosen: listing the missing front plate seen at 300 ms.
   - Why: `d6` shows the plates and intents whole by 1.5 s, and a player meets this only on a reload.
   - Overrule: list it as a pop-in under "Alive".
3. **Finding 5 is a finding and not a judgment left to the screen list.**
   - Not chosen: accepting the fight's name as "what took Wren".
   - Why: three fight names are places that name no foe, and the screen list asks for what took her.
   - Overrule: keep `tookWren` as it is, and change the screen list's words.
4. **I played with a row planned by laying and lifting through the test hooks, then laid each card by its drag.**
   - Not chosen: a fixed order of cards, which lost the first fight on Regular.
   - Why: a person tries a card and lifts it. The owner lifted about one lay in three (LN42), and only the gestures
     reach the page.
   - Overrule: replay `d5.ts` with the planner off.

## Done, and open

**Done:** I played the merged build by mouse at 1440x900 and 1024x768 and read 44 frames by mouse. I counted the
Names-on pictures at 1024x768 and 1280x720. There are 7 findings above: two at worst 2 and five at worst 1. L143,
B5.15, B5.19, B5.4, LN158, LN191 (3), LN22, B5.24 and B5.27 hold on this build.

**Open:** findings 1 to 7 for the fixer, and the items under Open, which wait on their asks.
