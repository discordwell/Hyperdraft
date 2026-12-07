# Screen look 5: the screens between fights, the new stage art and the known findings, looked at from frames (2026-12-05)

The goal is the owner's (BRIEF 5.4 and 5.6): combat read by eye, people where their action puts them, a person a step mentions in the picture and plainly out of the fight, no timer, few words, and a screen that shows exactly what the rules will do, because the owner will not playtest. This look checked what only its builders had seen: the screens between fights redrawn by eye (screen R4), the new art on the stage (screen A4), rows of up to nine, the elite's choice of two relics, closed days off and hollow pips, and the findings in `packages/client/gfx/known.ts`. Nothing was fixed.

Labels: **measured** (read off a frame, a page or a file named here), **inferred**, **guess**. Pictures are in `packages/client/shots/v2/look5/` (gitignored, like the rest of `shots/`). The tools are in `notes/screen-look-5-tools/`. The progress log is `notes/screen-look-5.notes.md`.

## How it was looked at

- At `fe383356` on `yard-screen` (the merge brought only `browser-guard.sh`), with `YARD_ART_OUT=…/B-frozen-1205c`. `pnpm game:frames` took 28.8 s and wrote 237 frames (339 of 349 items; 10 never seen in real play). `pnpm gfx` was green in 110.9 s: 271 frames, 478 pictures, 0 failing, 27 known findings shown, and 1 known finding shown by no frame. `pnpm gfx:input` was green: 69 passed in 61.1 s.
- Every 1440 by 900 frame was photographed a second time on a page that had just drawn another state (`reshoot.sh`), and the two sets were compared (`compare.py`). The rest of the look used the fresh set, because 22 of the loop's own photographs are wrong (defect 3).
- Each of the 27 cases was looked at frame by frame, beside what its observation tells the stage: the open steps' spots, poses and facing, the people, the waiting figures, the line and the casts (`stage.ts`). Per-case grids came from `grid.py`, and `tells.ts` lists every told wave and whether anyone stands for it.
- The run screens were opened from frames in a held page (`driver.ts` on 4839, serving 4831), never through a whole game. Four whole runs were recorded with `pnpm game:frames --every 1` for states the main file lacks: a board with hollow pips (newcomer 1056003, state 78), a day off closed by "two days running" (newcomer 1056017, state 141), and the elite's relic choice won from the fight's last state (expert hard 1056024, 149 to 150). One board save had relics added by hand (`relicboard.jsonl`, the Forged Library Card and the Pawnbroker's Loupe).
- By hand, on loaded states: hovering the symbols, turning a lead over, an upgrade, a purchase, a relic choice of two, a closed day off's tooltip, and long-press tooltips with touch at 1024 by 768 on a board and on a fight.

## Defects, worst first

**1. No tooltip ever draws on a screen between fights, so the meaning of every symbol there is out of reach.** Measured. The screen's.
- Frames: `run/expert/regular/1056003/34` (board), `run/newcomer/regular/1056017/141` (every day off closed), `run/expert/regular/1056003/55` (the Fence).
- Expected: the owner's "if you hover over it you get a tooltip" applies to these screens too (R4: "its facts as symbols with tooltips"; a closed tile "with its reason as the tooltip"; "need N more the tooltip").
- Saw: at 1440 with the mouse, a pointer held 900 ms on the snowflake (`board-hover-snowflake-1440.png`) or on a Fence relic the player cannot afford drew nothing. At 1024 with touch, a long press on a closed day off's padlock and on the days-off pips drew nothing (`board-closed-longpress-1024.png`). `[role=tooltip]` count was 0 and `#yard-tip` was absent. The elements carry `aria-describedby="yard-tip"`, but `TipLayer` is mounted only in `encounter/EncounterScreen.tsx`. On a fight, the same long press opens its tip (`fight-longpress-bite-1024.png`, `fight-longpress-tell-1024.png`).
- What that leaves out: R4 deleted the words these symbols replaced (OPEN TO, PAYS and IF COLD, "Uses the day and 1 off duty", NEED N MORE, "No days off are left"). A sighted player can no longer read what the snowflake, lemon, warning sign, gift, medal, link, runner, the dashed and hollow pips or the padlock mean. They cannot see which later case a consequence hits, why a day off is closed ("No day off two days running", "No day off until you have followed a lead this act"), how much more gold a ware needs, or that the days left allow fewer days off than remain. Turning a lead over shows only its story text (`board-lead-turned-1440.png`). Look 4 found this on 2026-12-05 and its notes were never reported. It still holds at this head.
- No check in either loop opens a tooltip on a run screen.

**2. The board guesses three numbers from the base economy, not the run's.** Measured for Study; inferred from the code for the other two. The screen's.
- Frame: `look5/board-library-card` (`run/expert/regular/1056003/70` with the Forged Library Card and the Pawnbroker's Loupe added).
- Expected: Study's tile shows the number Study will give.
- Saw: the STUDY tile says 2 (`Board.tsx:223`, `economy.studyUpgrades`). Study, opened from that board, shows 3 pips and `left: 3` (`library-card-board-2-study-3.png`).
- The same cause appears twice more. Every lead's gift says "Pick one of three" (`LeadCard.tsx:179`), but `offerSize` moves with the Loupe (+1) and the Retainer (-1). The days-off pips draw `economy.offDutyPerAct` (`Board.tsx:207`), which Late Hours lowers by 1. Late Hours is a boss relic, so that one matters only past Act 1.

**3. The graphics loop photographs a stale stage on 22 of its 254 fight photographs at 1440, and their checks pass.** Measured. The graphics loop's (`gfx/run.ts`).
- Frames: all 22 are listed in `notes/screen-look-5.notes.md`, for example `run/expert/regular/1056003/75`, `run/expert/regular/1056059/0` (Her Room's first turn), `run/expert/regular/1056003/68` and `ref/v2-boss`.
- Expected: the frame as a fresh load draws it.
- Saw: the stage is drawn about 1.25 times too large. The figures stand over their own plates and under the hand, and Her Room's window figure is off the picture (`stale-vs-fresh-*.png`, the loop's photograph on the left and a fresh one on the right). The mean pixel difference over the stage is 25 to 51 on those 22 and 0.00 on the other 232.
- Every one of the 22 follows a sampled frame's 1280 by 720 and 1024 by 768 jobs among the four jobs before it in the order `run.ts` hands its four pages. That holds for 103 of the 1440 jobs, and 22 of those 103 are bad (inferred: the one page that drew 1024 by 768 and then took the next 1440 job).
- A page frozen through 1280, 1024 and 1440 by hand did not reproduce it, and neither did a live resize, which redraws. So players never see it (inferred). The loop's sheets show the maintainer a wrong picture, though, and the frame's checks measured that stage.

**4. Who is coming is often drawn in front of, behind or over a fighter, or not at all.** Measured. The screen's (placement), and the staging's where a wave has no way.
- Told figures overlap a fighter:
  - The Gray Homburg `run/mid/regular/1056010/144`: two silhouettes stand over the Mugger and the second rat.
  - The Paddy Wagon `run/greedy/hard/1056668/51`: one stands behind the stoolie.
  - The Ragman's Cart `run/greedy/regular/1057459/79` and the Shell Game `run/greedy/regular/1056157/77`: the waiting pair stands behind the fourth fighter. On the Shell Game, the beat cop's silhouette has the same shape as the lantern Yard Bull who stands fighting.
  - Rats in the Coal Cellar `run/greedy/hard/1057928/11`: the heap's three told rats stand dark on the first fighting rat, with the tell chip over its Bite chip. The chute's told rat is a black blob at Augie's feet.
  - Chalk on the Water Tower `run/greedy/hard/1056612/99`: the told three are one small figure in the shed window under the Pickpocket's Block chip.
- Expected: "who shows at a way before coming in, and are they drawn there".
- Told with nobody in the picture: 17 of the 36 told waves have no way and no wait spot (`tells.ts`), so the tell is a chip of faces at the picture's right edge and nobody stands there. These are Ashworth wave 1, Big Sal 1, the Anchor 1, Coffee 0 and 1, the Trolley 0, Fulton 0 and 1, Night Court 0, Sorkin 0 and 1, the Vault 0, the Homburg 0, the Jungle 0, the Paddy Wagon 0, the School 1, Twelve Dollars 1 and Two Drunks 1. Examples: Coffee `run/greedy/hard/1057060/43` and Two Drunks `run/greedy/hard/1056248/67`. Which of these deserve a way is a staging call.

**5. Two people the story keeps apart are drawn as the same figure side by side.** Measured. The art's (no figure for them), and the staging's where a named person's own painting exists.
- Her Room beat 2 (`run/expert/regular/1056059/7`): the two "cousins" are identical Ragpickers.
- The Trolley (`run/expert/regular/1056003/98`): "the jostler" and "the lifter" are identical, and the row of six holds four identical green-coat Pickpockets.
- The School beat 1 (`run/newcomer/hard/1056024/142`): Stanley and the two lookouts are identical, although `char.debtor_stanley` is painted.
- Twelve Dollars: the two payday pickpockets are identical.
- The Anchor (`run/expert/regular/1056003/38`): Fritz Haller is the generic red-sweater Mugger, the same figure as Two Drunks' "big one", Big Sal's Mugger and the Shell Game's "muscle", although `char.debtor_haller` is painted. The two Pickpockets beside him are identical.
- The Debtors are now three different figures (the Vault, the Roofs, the Cage). That part works.

**6. Augie works at nothing where the step names a thing.** Measured from the pictures; the step's words are the content's. The staging's.
- Two Drunks, *Get between them* (`run/greedy/hard/1056248/60`): he stands to the left of both drunks, not between them.
- The Trolley, *Off at the car barn* (`run/expert/regular/1056003/98`): he holds the padlock pose facing a row of six, with no door or stop at his spot.
- The Paddy Wagon, *Get him clear* (`run/expert/regular/1056010/93`): he picks a padlock in the street at 0.18. The drifter stands between him and the wagon cop, and the wagon is at the far right.
- Ashworth, *The locked cabinet* (`run/mid/regular/1056094/87`): the key pose stands in front of the mantel, with no cabinet.
- The Vault, *The loft stairs* (`run/greedy/regular/1058362/131`): a boot at empty air.
- Steps still as look 3 left them: Tar Street, *Out the window* (lips to Lottie in her doorway, with the window above and to the left, `run/expert/regular/1056003/23`). Night Court, *Out before the lawyer* (a boot at air, `run/expert/regular/1056031/10`). Pier Nine, *Up the ladder* (at the sunk truck, with the ladder at the far left). The Cage, *Out the rag chute* (no chute).

**7. In the wine cellar's third beat, Augie is a small figure at the top of the stairs while his plate stays on the floor, and Bridget stands in the fighters' row.** Measured. The staging's and the screen's.
- Frames: `run/greedy/regular/1056227/89` (nine standing) and `run/mid/regular/1056059/124` (eight).
- Saw: *The locked door* puts Augie at 0.53 with lift 0.34, at the door at the top of the stairs. His HP plate, Block and statuses stay at the floor at the left, with no figure over them. Bridget at 0.42 stands among the Goons, at a fighter's height and size.
- Rows of seven to nine read as rows: each plate and intent is its own, and the rats' chips form one band (`run/newcomer/hard/1056024/189`, `run/expert/regular/1056059/147`). The nine-row's known findings (20 to 24) are real, and they are minor next to this.

**8. A hand of nine or ten cuts the cards' names and passes 30 words.** Measured. The screen's.
- Frames: `run/greedy/regular/1056850/81` (nine) and `encounter/greedy/7400013/10` (ten).
- Saw: the names are cut ("SNEAKY", "INDEX C", "TELEGR"). The IN PLAY panel prints The Fix Is In's whole 16-word sentence at rest, and the screen reaches 53 words. These are known findings 27 and 28. A hand of nine happens in real play.

**9. Study's struck old cost cannot be read.** Measured. The screen's.
- Frame: `run/expert/regular/1056003/26` (`study-1440.png`).
- Saw: Case File+'s and Rumor Mill+'s old cost is a small red digit on the slate name bar, at 1.6 to 1 (known 3). A cost change is the one change on those cards, so the change Study exists to show is the one that cannot be seen.

**10. The Rest beat looks unfinished.** Measured. The screen's.
- Frame: `run/newcomer/regular/1056003/78` (the board), with Rest clicked.
- Saw: a flat yellow triangle drawn in code under a lamp, with Doc's bust boxed inside it, laid over the board in a panel (`rest-beat-400.png`). The heal (+4) and Doc's line read correctly. Every other screen between fights uses painted art, so this one panel reads as a stand-in. Look 4 saw the same.

**11. The loop never draws a board's past days, the day's news or a summary's cases.** Measured. The graphics loop's.
- Frames: every `screen:board`, `screen:won` and `screen:lost` frame.
- Saw: a frame's save carries no client journal. Every board in the sheets has blank past days and no day's news, and the won summary (`run/expert/regular/1056003/130`) has no row of cases. In a page that played on, the news (struck titles with their mark) and the case row do draw (`rest-beat-1800.png`, `elite-reward-driven-1440.png`). Nothing in either loop checks them.

Smaller points, measured:
- The crouch in *The crates* (the Homburg) searches low while the crate on the plate sits high on a beam.
- Her Room's *Down the stairs* boots the doorway with his back to both cousins.
- Sorkin is wholly hidden behind the first fighter with five in the row (`run/greedy/hard/1056444/124`, known 12). That is a person the step names missing from the picture.

## The 27 cases, one line each

Facing, standing to look, crouching only to search low, who stands behind what, who shows at a way, faces on lines, identical people, and rows of seven to nine:

- **A Clean Pair of Hands**: the coat-lining crouch is at the slab and *Who he was* reads from a book. The told wave stands in the coal hatch, but behind the Mugger, with the tail across him. Doc's line has his face.
- **A Truck Off Pier Nine**: the cab door is forced, the driver's head shows in the cab window, and the belt crouch is at the window. *Up the ladder* talks to the driver on the truck, with the ladder untouched.
- **Ashworth Study**: the search crouch is at the hearth. The housekeeper's face is on her line. *The locked cabinet* has no cabinet (6).
- **Big Sal's Back Office**: Sal waits as a shadow behind his desk and speaks from it. The reverse shot stands him up. His Mugger is the generic figure.
- **Chalk on the Water Tower**: *The mark* is look.left at the chalk. The told three are one figure in the shed window under a Block chip (4).
- **Closing Time at the Anchor**: Haller is the generic Mugger and his two Pickpockets are identical (5). The tell has no figure.
- **Coffee in the Jungle**: Augie faces Tuesday left, and the bindle crouch is at the lean-tos. The tells have no figure (4).
- **Dips on the Trolley**: *Spot the dips* is a look. The told man shows at the trolley door. *Off at the car barn* works at nothing (6). Four identical dips (5).
- **Fulton Street at Dawn**: look, boot and lips all read. Augie's own line has his face. Neither tell has a figure.
- **Night Court**: *June's story* faces June on her bench. *Out before the lawyer* boots air (6).
- **Ninth Street Shakedown**: *What they took* is a look at the stand. The collector and his muscle wait by the pole as silhouettes, and with three standing they stand behind the Goon.
- **Rats in the Coal Cellar**: *Block the chute* is force.left. The told rats are drawn on the first rat and at Augie's feet (4). The super's line has his face.
- **Shell Game**: *Watch the shells* is a look. The waiting beat cop stands behind the fourth fighter and looks like the Yard Bull fighting there (4).
- **Smoke Over Tar Street**: the crouch is under the smoke and the jammed door is forced. *Out the window* talks to Lottie, away from the window (6).
- **Somebody's Been in Her Room**: the landlady is in her doorway with her face on her line, and *Who sent you* is lips. The two cousins are identical (5). The first wave stands in the window.
- **Sorkin Writes Everything Down**: the book pose works the tickets. Sorkin is hidden behind the first fighter with five or seven standing (known 12 and 13).
- **Sorkin's Vault**: the Debtors are three different figures (Leon, June, a yard man). *The loft stairs* boots air (6).
- **The Gray Homburg**: the padlock is worked at the door. The crates are searched with a low crouch (smaller points). The told wave overlaps the Mugger (4).
- **The Jungle Under the Viaduct**: *Not a bull* is lips, and Tuesday is at his fire. The bulls show small at the far arch, which is their way. Dot's bedroll is a crouch.
- **The Ledger Cage**: Haller is his own Debtor painting. The wire cage is the key pose and *Dot's page* is the book pose. *Out the rag chute* has no chute.
- **The Paddy Wagon**: Augie faces the drifter left. *Get him clear* picks a padlock in the street with the drifter in between (6). The tell figure is behind the stoolie (4).
- **The Ragman's Cart**: *Which cart* is a look at the heap. The waiting pair stands behind the fourth fighter (4).
- **The Roofs**: force over the lofts, and the Debtors are distinct. Reads.
- **The School on Cable Street**: Stanley and the lookouts are identical (5). The Professor's schoolroom reads.
- **Twelve Dollars and a Watch**: the crowd is a look, and the Peacoat waits rim-lit at the stair foot with his face on his line. The two pickpockets are identical.
- **Two Drunks Swinging**: *Get between them* stands outside them (6). A row of five reads.
- **Wine Cellar**: Augie faces Bridget left, and the bottle crouch is at the low rack. With eight or nine standing, Augie is at the top of the stairs and Bridget stands in the row (7).

Every line seen carries its speaker's face: the landlady, Tuesday, Doc, the housekeeper, the super, the motorman, Sal, the Ragman, the Professor, the Peacoat and Augie.

## The screens between fights

All counts below are measured on loaded states at 1440. The words are the screen's own, run bar included, with card and relic text counted apart.

- **The board** (87 words with five leads, against a target of 108; `run/expert/regular/1056003/34`). A new player can choose the lead from its picture, name, hook and FOLLOW, and see Rest, Study and the Fence with their numbers. The rest of what the choice turns on cannot be read (1), and the Study number can be wrong (2). Closed tiles are grey with a padlock and a dashed border, and the days off read as filled, dashed (left but no longer usable) and hollow (used) pips (`board-hollow-pips-day8-1440.png`, `board-closed-yesterday-day11-1440.png`). The engine's `offDutyUsable` and `offDutyNot` match what is drawn. What the dashed pip means is reachable only through a tooltip that never draws. Clicking a lead turns it over to its full text.
- **Study** (6 words; `run/expert/regular/1056003/26`). Each card shows its upgrade with the old value struck and the new one on yellow. A press upgrades the card, ticks it and moves it to the end, and a pip goes out (`study-after-upgrade-click.png`). Choosing at a glance works, except for a cost change (9).
- **The Fence** (20 words, 21 on Hard). The picture, Rosa's line, cards with prices and relic tiles all read. A ware the player cannot afford is greyed with a red price (`fence-poor-1440.png`), but how much more it needs cannot be read (1). A click buys: the slot becomes a dashed outline with a tick, and gold drops from 159 to 122 (`fence-after-buying-lucky-break.png`).
- **The reward** (5 words with SKIP; `run/expert/regular/1056003/11`) and **the relic choice** (4 or 5 words). One, two or three relic tiles sit centred. The elite's choice of two, reached by winning Big Sal from his last state, shows the receipt (CASE CLOSED, the name, heal +3, gold +30) and two tiles. A click takes the relic into the run bar, and the card reward follows (`elite-relic-two-with-receipt-1440.png`, `elite-card-after-relic-1440.png`). The frames alone show no receipt, because it is the client's.
- **Rest**: Doc's line and +4, in a panel that looks unfinished (10).
- **The title and new run**: photographed by the drawn suite (`gfx/out/shots/drawn/title-B-1440x900.png`, `new-run-B-…`). NEW RUN comes first, the guided cellar second, and the new run's facts are a heart 70, a coin 99 and the deck 10, read from the economy and the starter deck. R4 measured 14 and 38 words, and the drawn suite's check passes on both (inferred).
- **The summaries** (25 to 27 words). A lost run names the case and the day Augie went down and shows the case struck with its HP cost when played on (`elite-reward-driven-1440.png`). The deck is a row of names with symbols, and the relics are emblems. No turn number appears anywhere.
- **The palette** (measured with the pictures hidden): blue-slate takes 95 to 99.9% of the saturated pixels on every run screen, red at most 3.1%, yellow at most 4.2%, orange 0. Near-black is 18.5% on the board (its charcoal calendar and tiles) and under 1% elsewhere. On fights, blue-slate takes 67 to 75%, red 17 to 21%, yellow 4 to 17% and orange 0.2 to 0.3%. There is no orange-and-black drift.

## The 28 findings in known.ts

The file holds 28 entries, not 25. The numbers follow the file's order.

1. Fence price unaffordable in red, 2.65 to 1. **Real, the screen's, minor.** The red reads as "too dear" to the eye at 20 px, but sits under 3 to 1.
2. A cost the player cannot pay dims its yellow disc to 2.8 to 2.9. **Not a defect.** The dimming is the meaning, and the digit stays legible.
3. Study's struck old cost in red on the slate name bar, 1.6 to 1. **Real, the screen's** (defect 9).
4. A rider's status and the tell's hat at 10.4 px at 1024. **Real, the screen's, minor.**
5. A by-then mark at 15.6 px at 1024 on a row of five. **Real, the screen's, minor.**
6. A 0 by 0 hit chip on an enemy that falls before it acts. **Seen in no frame now.** It cannot be judged, so either cut it or find its state again.
7. The wine cellar's drain chip covers the rat waiting in the drain. **Real, the screen's.** The rat in the gap is a yellow squiggle under the chip (`run/expert/hard/1056024/41`, `/42`).
8. A Goon's face a fifth under a rat's plate with five standing. **Real, the staging's, minor.**
9. Skin A's scry tray "2 more to reveal" in ink on ink. **Real, the screen's (skin A).**
10. Skin A's arrival chip 0, 2.1 to 1. **Real, the screen's (skin A), minor.**
11. The Water Tower's told figures under the Pickpocket's Block chip. **Real, the screen's** (4).
12. Sorkin behind the first fighter. **Real, the staging's.** Sorkin's spot (0.47) is on the fighters' line, and with five standing he is wholly hidden.
13. Sorkin's face a quarter under a Junk chip with seven. **Real, the staging's, minor.**
14. The Paddy Wagon's tell silhouettes behind the Pickpocket. **Real, the screen's** (4).
15. The Homburg's coming wave in front of enemy 6. **Real, the screen's** (4).
16. The Ragman's Cart and the Shell Game: the waiting figure behind the fourth fighter. **Real, the staging's.** The wait spot (0.90 and 0.93) is where a fourth fighter stands (4).
17. The Coal Cellar: the third enemy's Bite chip over the told rats. **Real, the screen's** (4).
18. The Trolley's tell sentence over a fighter's chips. **Real, the screen's, minor.** The tell chip and its "+1" Rewrite chip butt against the lifter's Block chip and read as his.
19. The same with every spend staged. **Real**, the same as 18.
20. Nine standing: the room's chips in an enemy's column. **Real, the screen's.** The Drain's "→0" chip and its dashed tail stand among the two right Goons.
21. Nine standing: neighbours' chip rows touch. **Real, the screen's, minor.**
22. Nine standing: by-then marks at 13 to 18 px. **Real, the screen's, minor.**
23. Nine standing: the Drain's line in a fighter's column. **Real**, the same as 20.
24. The same staged. **Real**, the same as 20.
25. Skin A's Fence prices 250 and 300 in the colour behind them. **Real, the screen's (skin A).**
26. "Off at the car barn" as one block of five words. **Not a screen defect.** It is the step's own name, which is case text. The screen stays under 30 words there.
27. A hand of nine passes 30 words on names and types. **Real, the screen's** (defect 8: the names are also cut).
28. A hand of ten with The Fix Is In: IN PLAY prints the Habit's 16 words at rest, 53 words on the screen. **Real, the screen's** (defect 8).

## Unfinished looks

- **The Rest panel** (defect 10).
- **Drawn stand-ins**: the build has 322 real images and 27 drawn ones, all case scenes no art paints, and the loop's picture check fails on any case picture the real art lacks. None showed on a frame.
- **Debug looks and screens in another hand**: none seen. The run screens and the fight share the run bar, type and slate.
- **Orange and black**: none (see the palette above).
