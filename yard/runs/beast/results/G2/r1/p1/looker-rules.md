# G2 r1 p1: looker-rules

Lens: the rules and the owner's rows. Does the page do what they say? I looked at the graphics lane of `beast` at
`a66127700` plus the p0 fixer's uncommitted changes, on the lane's own build (`a6612770-dirty`, build
`714269dd6054`, newer than every source file in the lane). I served a copy of that build from this seat's scratch,
drove it with the mouse in the machine's browser slot at 1440x900 and 1024x768, and changed no code. Scratch: `pnpm
yard stage scratch G2 --game beast --round r1 --part p1 --seat looker-rules` (shots in `shots/`, the engine probe
`probe-order.mts`, every frame's words and tooltips in `facts-1440.txt`). Notes: `run/notes/G2-r1p1-looker-rules.md`.
Paths below are from the lane's root unless they start with `run/`.

**In one line.** The fight reads as the rules say. Every count says what raises it, the end controls say what each
end costs, and the map shows every stop's kind and pay ahead. But Ruth's page says one card where the game makes three
better. The draw and discard piles never open. And Nan offers her three things before the player has met her.

## What I ran

| What | Size | Result |
|---|---|---|
| Every scripted frame's words, controls and tooltips (title and line), from the gfx facts of this build | 1440x900 | Read against the screen list, the rules (`docs/yard/beast/mechanic/synthesis.md` 2, 5, 12) and the rows |
| The fight frame by mouse: figure, fallen body, intent and pile hovers, a click on each pile, a card played then the deck drawer, the map drawer and a raised face opened and shut, End turn | 1440x900 | Findings 2; L143 holds |
| The rest's choice, its stop, the block's cells, then Ruth's page, one card made better | 1440x900 | Findings 1, 6, 7 |
| The shop: a deck card picked for removal, read, unpicked; raised faces on shop and reward cards | 1440x900 | Finding 8; the take-out can be read and left |
| The first fight played out through the page's own actions, then the reward, the opening and the first row | 1440x900 | Finding 3 |
| Stops hovered and a course plotted on the plan | 1440x900 | LN22, LN23, B5.24 and L20 hold |
| A short cage resized from 1440 to 1024; the end controls hovered | 1024x768 | No blank or jump; both ends say their price |
| The rest's choice, the "You slept" page, the deck drawer, the map drawer, the lost ending, the pending choice | 1024x768 | Finding 5; the money stays in sight |
| The engine's own order after fight 1, seed 5, Regular (`probe-order.mts`) | headless | Finding 3 |

I did not run the gate. Its verdicts at this build are the p0 fixer's (`gate-1.log`): 20 of 23 pass, and
`screen.clipping`, `screen.glyphs` and `screen.installed-card-seen` fail on the faults their harness asks name.

## What holds

- **L74, LN172.** Intents are a glyph and a number. Statuses and marks are chips under their owner. Every count's hover
  says what raises it and what it does (Fright, push, bars, Loud, the piles, a dare, hits coming).
- **The standing affordances.** A figure's hover names its moves in order ("Its moves go in order: Batter, then Dive
  at the Light, then round again."). Right-click shows a card's better face in the hand, at the shop, on the reward
  and in the deck drawer. A card picked for removal can be read and unpicked with nothing changed. The pending choice
  leaves the hand in sight and puts its prompt where End turn stood.
- **L143.** A card played stays played through the deck drawer, the map drawer and a raised face (`here()` unchanged).
- **LN153, B5.29.** HOLD DOOR and END TURN each say what they cost and what follows ("take 16 ... Then they hit you
  for 8"; "the cage bursts (1 gets out) ... Then they hit you for 14"), and the numbers match the rules (2.6).
- **LN17, LN24, LN27, L61.** END TURN is the play triangle and keeps its plain words. LIKE & SUBSCRIBE stands beside
  it in his chalk. The dress is never a control.
- **LN22, LN23, L20, B5.24, B5.27.** Every stop's kind is drawn ahead with a key. Each Hard fight carries its trophy
  mark and says "Win a trophy and a card". A press on a stop ahead plots a course in chalk.
- **LN203 to LN207.** Fallen staff lie on the first rooms' floor. A hover says how many videos they liked and whether
  they subscribed, and no text says they do nothing.
- **LN294, B5.19, no timer.** The money is in sight under every drawer and on every run page looked at. New run offers
  Regular and Hard alone. No text is a clock.
- **Alive.** On End turn a thing steps in (`attack`) and he reacts (`hit`).

## Findings for the fixer

1. **Ruth's page makes three cards better, and the page says one (worst 3).**
   - **What shows.** The plan's Rest stop says "Ruth makes three of your cards better". At the stop, the choice says
     "Make a card better", and its tooltip says "Pick one card of your deck, and she makes it better." Ruth's page is
     headed "Make one card better". After one card is made better, the page stays, still headed "Make one card
     better", with 17 more cards to press. Its end button turns to SKIP, whose tooltip says "Leave without making a card
     better". A player who believes the page presses SKIP and throws away two of the three.
   - **See it.** Frame `run-11a`, press MAKE A CARD BETTER, press any card (shots `11-study-open`,
     `12-study-after-one`).
   - **Truth.** The pack gives three (`yard/games/beast/content/index.ts` `studyUpgrades: 3`; synthesis 7 and 12.6:
     "Ruth reads three cards their pages"). Core keeps the page open until three are made (`openStudy`, `studyAction`).
   - **Where.** `yard/games/beast/client/views.tsx` `offerWords` (the choice) and `Study` (the heading);
     `content/index.ts` `finishUpgrades` (SKIP's words after a card is made better).
   - **Rows.** B5.29-page-says. A regression test that makes one card better and reads the heading and the end
     button's words would hold it.
2. **The draw and discard piles never open (worst 2).**
   - **What shows.** A click on either pile does nothing. Its hover says only what the pile is. The deck button opens
     the whole deck, so a player can never see what is left to draw or what has gone by.
   - **See it.** Any fight frame. Click the pile counts at the band's left (shot `03-draw-pile-click`).
   - **Where.** `yard/games/beast/client/fight.tsx` `Pile` is a picture with a hover and no press.
   - **Rows.** The screen list's Combat line ("The piles open."). LN20: delve's piles open a drawer of their cards
     (`yard/games/delve/client/fight.tsx` `Pile`, its T7 r6 first-timer F10).
3. **Nan offers her three things before the player has met her (worst 2).**
   - **What shows.** After the first fight's card, the page says "Nan has kept these for sixty years. Take one:" over
     three trophies. Nothing has shown Nan yet. Only after the take does the row's scene play: "This is Nan. She's had
     Cell One for sixty years ..." and then "I've kept these for sixty years. Take one.", with the trophy already in the
     bar.
   - **See it.** Play the first fight from a new run, take or skip the card (shots `18-opening-live`,
     `19-after-opening`, `20-nan-take-one-after-take`). The engine gives the same order on seed 5: card reward, then the
     opening (`prizeRelic`), then the board with scene `a1-home`.
   - **Where.** The order is the pack's: the opening comes at the first fight's end (`content/index.ts` `opening`,
     LN125), and Cell One's scene plays on the first row he chooses on (`content/map.ts` `rowOf`). A mend in the pack is
     an ask to gameplay.
   - **Rows.** The screen list's Neow line ("At home after the first fight, Nan holds three things out through the
     bars of Cell One"), WORDS.md rule 3.
4. **The opening and the shop draw no one (worst 2).**
   - **What shows.** Nan's offer is three tiles on the bare page colour. The shop is a heading, cards and Leave on the
     same colour. No Nan, no bars of Cell One, no hatch or tray.
   - **See it.** Frames `opening`, `shop` and `shop-act2`, every size.
   - **Rows.** The screen list's Neow and Merchant lines, both marked changed ("Nan holds three things out through the
     bars of Cell One"; "the hatch of the tray lift ... Nan ... sends up what he buys on a tray"). Nan's painted figure
     is already drawn in her armchair in the home scene (`scene-a1-home-3`), so LN200 leaves no reason for a blank page.
5. **"You slept" is a page with one button and no health (worst 1).**
   - **What shows.** A Rest with one way on goes straight into the next room, under a full blank page that says "+2
     You slept." and holds one control, GO ON. The health it healed is not drawn anywhere on that page.
   - **See it.** Frame `rested`, both sizes (shot `25-rested-1024`).
   - **Rows.** WORDS.md rule 8, LN379, B5.24-harder-shown ("a page that offers one way is a page with one choice").
     Draw the heal on the fight's first frame, or in the bar, with no page of its own.
6. **The Rest stop he stands on says "Done." while its choice is open (worst 1).** Frame `run-11a`, hover the stop at
   row 11. The page still offers Sleep or Ruth's page. `yard/games/beast/client/grid.tsx` (the stop's line for a stop
   `taken`). Row B5.29-page-says.
7. **The days on a cell say how they rise, and not what they are for (worst 1).** A hover on a cell in LOCKED UP says
   "Locked up 10 days. You chalk a day on its door for each row of the plan you climb." It says nothing of what the days
   do, so the player still cannot say why he would want them higher. By the rules they are a record and pay nothing
   (synthesis 5). Frame `run-11a`, hover any cell (`grid.tsx`, the cell's line). Row LN171, a line this stage carries.
8. **A deck card at the shop does not say what a press on it does (worst 1).** Its tooltip is the card's own text
   ("Take Cover: Gain 8 Block. Quiet."). The press picks it to be taken out, which only TAKE A CARD OUT's tooltip says
   once a card is picked. Frame `shop`, hover any card under "Your deck". Row B5.4-tip-every-control.
9. **The Stores room offers two trophies, and the screen list says one (worst 1).** The page reads "The Stores: pick a
   trophy" over two, from the pack (`content/map.ts` stores `relics: 2`). The screen list's Treasure line says "One
   trophy, taken or left." The page and the engine agree. Either the pack or the line is to change: an ask to gameplay.

## The carried rows

- **LN399.** Starstruck is a chip under its owner with a hover ("Its hits next turn are a quarter softer.") and no
  count, as the game's words state it on or off. It stands on the harness ask `T7-onoff-starstruck`.
- **LN400.** `screen.hand-veiled` passes at this build. The picked card shows on `pick-hundred` and in play.
- **LN401.** The faults are on moment frames only. A card played by mouse lands in the played pile. It stands on
  `T7-moment-installed`.
- **LN402.** `screen.words-at-rest-fight` passes at this build. The two five-word names are still dealt (ask
  `T7-name-five`, gameplay).

## Open (each waits on a filed ask)

- The three failing gate checks: `screen.clipping` (`T7-name-slack`), `screen.glyphs` (`T7-onoff-starstruck`) and
  `screen.installed-card-seen` (`T7-moment-installed`).
- No seed on New run (`G2-seed`).
- A cell shut in an earlier act shows 0 days on the end card (`G2-cell-act`).
- An Unknown room is a fight, where the screen list's Event line asks for a room with nobody to fight
  (`A1-optional-steps`).
- The Site's book shows each thing's moves and no page in the file's voice (`G2-book-lines`).
- Two five-word card names are dealt (`T7-name-five`).

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| Finding 1 is worst 3 | Worst 2, a words fault | The page's words lead a player to SKIP away two of three upgrades on one of the four growth systems | Set it to 2 |
| The first fight was played through the page's own actions (`__yard.act`), and its pages read by eye | Every card by mouse | The order is the engine's (the headless probe gives the same), and the slot was short | Play fight 1 by mouse to the opening |
| "You slept" is counted as a page with one choice | A notice is no choice (LN379) | It is a whole page with one button, and it hides the health it healed | Accept GO ON as a notice |
| Finding 3 is reported as the pack's order with the client's heading | The client's alone | Core gives the order: `prizeRelic` at the first fight's end, the scene on the first row | Mend it in the client by playing the scene first |
| The gate was not run again | A gate run of my own | The fixer ran it on this build, `714269dd6054` | Run `pnpm yard check --stage G2 --game beast` |

## Done, and open

**Done:** I read every frame's words and tooltips at this build, and used the built page by mouse at 1440x900 and
1024x768 against the rules and the owner's rows. Nine findings are above. L143, LN153, LN17, LN22, LN23, LN24, LN27,
LN203 to LN207 and LN294 hold on this build. I filed no asks: a looker writes only its report and notes. Findings 3, 4
and 9 name the ask a fixer files.

**Open:** findings 1 to 9 for the fixer, and the items under Open. I did not play a whole act by mouse; the
first-timer does. Acts 2 and 3 were read from their frames, not played. Motion levels other than the default were not
looked at.
