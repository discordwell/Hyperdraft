# Screen look 3: all of Act 1 on the screen, an independent look (2026-12-05)

The goal is the owner's (BRIEF 5.4): combat read by eye, with an intent as a symbol and a number, statuses under each character, people where their action puts them, a bystander moving slightly and plainly out of the fight, no timer, a background that changes when it should, and a screen that shows exactly what the rules will do, because the owner will not playtest. Screen M3 put all 27 Act 1 cases on the screen and photographed their first turns. This look plays every case from its first turn to its end in a real browser, without trusting its builders. Nothing was fixed.

Labels: **measured** (read off a run or a file named here), **inferred**, **guess**. Shots are in `packages/client/shots/v2/look3/` (gitignored, like the rest of `shots/`). The tools, the raw logs of every play and the saves are in `notes/screen-look-3-tools/`.

## How it was tested

- Built at `17bc774c` with `YARD_ART_OUT=…/final/B-frozen-1205` (283 real images, 36 drawn), served by `e2e/serve.ts` on 4831. One Chromium page held open behind look 2's driver (moved to port 4835; 4832 and 4833 are taken).
- `brain.ts`, a Node copy of the game in one process: it starts a case exactly as the page's `{ firstTurn }` fixture does, or from any state; after every action it finds the legal action that takes it to the page's observation (lockstep); it chooses the next action (sim's greedy bot for cracking, a fight-only player of this look's own, or a drinker); and for every legal end of turn it steps the real engine with its event log (look 2's `outcome.ts`, extended to count a wave's arrivals, which happen outside any actor).
- `play3.py` plays a case by real input: mouse drags of a card onto an enemy or the stage and into a spend slot, then a click on END TURN; touch drags and taps by CDP; or number keys, P, S and E. At every turn start and again before the spend it takes a still, counts words (the audit rule, and a raw count that trusts no tag), runs a geometry check (chips, the line, plates and heads against each other and the edges), and runs **the sweep**: every legal spend staged in the page, the page read from its visible text (look 2's `look2.js`), compared with the real end of turn (every hit before Block, the statuses each actor puts on you, who it brings in, the Scene's hits and arrivals, the heart tag against the HP past Block, END TURN's CLOSE THE CASE, and now the tell's count against the wave that really comes, and any wave that comes untold).
- Bosses and elites with the starter deck die (they are sized for a grown deck). Each was played twice: from its `{ firstTurn }` fixture to a death, and from a **grown deck** (`grown.ts`: sim's greedy bot plays a whole regular run from seed 1 in Node; the run is taken after its fourth case for an elite, day 8, deck 13, or as it reaches its boss, day 12, deck 17), written as the page's own save and resumed by a press on CONTINUE.
- Sizes and input: nine cases cracked at 1440 by mouse, nine at 1280 (seven by mouse, two by keys), nine at 1024 by touch; eight ordinary cases passed by fighting at mixed sizes; the five grown elites and bosses; three drinking games; two sound games at Normal speed.

## Defects, worst first

**1. The School on Cable Street: from the second beat to the end the picture is black.** Measured. The screen's.
- Did: the School at 1024 by touch, then again at 1440. *The cellar door* filled on turn 2; beat 2 cuts from the mirrored Flats plate to `bg/case/the_school_on_cable_street`.
- Expected: the cellar school (a lamp, the coat on its hook, a blackboard, a bench), unmirrored.
- Happened: turns 3 to 9, the whole elite fight with the Professor, on a black void (`school-1024t-05-t3-start.png` to `-17-t9-start.png`, `school-plate-1440.png`). The page fetched the webp, the stage's probe says the plate is drawn at x 0 and full width, and no console error. The same moment resumed from a save (CONTINUE) draws the plate (`school-plate-resumed-1440.png`).
- Cause (inferred from the code, checked against Pixi's source): `stage/app.ts fitPlate` sets `plate.scale.x` negative for a reverse shot and never sets it positive again; Pixi 8's `setSize` keeps the sign of `scale.x` (`measureMixin._setWidth`), so an unmirrored plate after a mirrored one is drawn flipped about its left edge, off screen. The School is the one Act 1 case that cuts from a mirrored plate to an unmirrored one inside an encounter; every other cut goes to a mirrored plate, and a new encounter starts a new stage.
- Why no test caught it: m3-cases photographs first turns only; no spec plays into the School's second beat.

**2. The first-run teaching notes put 35 to 49 words on settled encounter screens.** Measured. The screen's.
- Did: every game started from a real save (a grown elite or boss, a drinking game) rather than a fixture.
- Expected: at most 30 words at rest.
- Happened: a margin note opens in the stage's left margin on settled turns ("Two spends that place nothing still earn one wild. Four different symbols in one turn's spends earn a wild too. RULES 26, 29 SEE THE EXAMPLE ↗", "Exposed adds half again, rounded down.", "An intent shows the hit as it will land if you end your turn now.", "A drink costs nothing this turn. From Drunk 3, next turn's Attacks may miss and cards may lose their symbols. Drunk drops by 1 each turn."), with a yellow dotted pointer across the stage to the spend slots. Worst at rest: Sorkin's Vault turn 1, 49; the Roofs turn 2, 49; the Ledger Cage turn 2, 46; Big Sal turn 3 staged, 45; Twelve Dollars turn 3 staged, 44 (`vault-grown-1280-01-t1-start.png`, `sal-grown-1440-06-t3-staged.png`, `drunks-drink-1440-08-t4-staged.png`). The notes carry no `data-words` tag, so the audit rule counts them as screen words.
- Why no test caught it: fixture sessions (every e2e state, M3's 27 first turns) never teach. A new player's first run is where they all show.

**3. A way's chip stands in a fighter's column or on another way's chip, so the number of who comes is unreadable or reads as someone else's.** Measured. The screen's (placement).
- The wine cellar, turn 3 at 1440: the drain's Scene chip "→ rat 2" (two come up the drain) lies under the wave's tell "→ rat 1" (one more, up to six): 846 px² of overlap, the 2 hidden (`cellar-1440-05-t3-start.png`). The sweep agrees with the engine on both numbers; the player cannot read them.
- The coal cellar, turn 3 at 1280: the coal heap's tell "→ rat 3" stands directly over the first rat's "bite 1" chip, so it reads as that rat's (`coal-1280-05-t3-start.png`).
- The Jungle, turn 2 with *Not a bull* staged at 1280: the Yard Bull's arrival chip (shield, his face, 8) stands at the arch, over the road kid, who leaves at that end of turn. No bull figure is drawn (`jungle-notabull-staged-1280.png`). Read without the face disc, it is the kid's Block.

**4. With only a Defeat left open, Augie stays frozen for 8 to 12 turns in the pose of the last step he worked.** Measured. The staging's (core).
- Every boss with a grown deck and Twelve Dollars: the cage, Augie reads the ledger shelves at 0.12 with his back half to the Ragman while 4 to 6 held symbols wait (turns 5 to 13, `cage-grown-1440-19-t10-start.png`); Sorkin's Vault and the Roofs, he stands in the lips pose talking to the Ragman for ten turns (`vault-grown-1280-11-t6-start.png`, `roofs-grown-1024t-21-t11-start.png`); Twelve Dollars, the boot pose kicking at air beside the Peacoat for eight turns.
- The content gives each Defeat step its own spot and pose ("Defeat the Ragman" 0.36 boot, "Defeat the Peacoat" 0.38 boot, "Defeat Big Sal"), but `stage.augie` follows the last step that took symbols, and a Defeat step never takes symbols, so those spots are never drawn (inferred from the observation: `stage.augie.step` stays on the filled step in every still; `spots.py` shows the client draws exactly that).

**5. Room 9 names a turn: "You say you went down in Big Sal's Back Office on turn 8, Mr. Sloane."** Measured. The screen's (`run/Room9.tsx:43`). Every death shows it (`sal-1440-18-tx-end.png`).

**6. A sixth card puts 32 words at rest.** Measured. The screen's. Two Drunks turns 2 and 4, Coffee in the Jungle fought turns 5 and 7: the pour's Sneaky Pete is a sixth card and its type line reads "SKILL TEMPORARY" (`drunks-touch-1024-03-t2-start.png`, `coffee-fight-1280-09-t5-start.png`).

**7. Steps staged where the picture has nothing to work, or two figures drawn into one.** Measured. The staging's, and the art's where noted.
- Night Court, *Out before the lawyer*: Augie in the force pose at 0.1 shoulders empty air toward the Pickpocket; the rail runs unbroken, no gate at 0.13 (`court-1440-05-t3-start.png`). Staging, or art if a gate is wanted.
- A Truck Off Pier Nine, *Up the ladder*: Augie at 0.08 and the driver at 0.14 are drawn into one figure, the driver's head over Augie's shoulder (`pier-1024t-05-t3-start.png`).
- Smoke Over Tar Street, *Out the window*: Augie's force pose at 0.7 shoves at Lottie in her doorway; the window it names is above and right (`tar-1024t-05-t3-start.png`).
- The Paddy Wagon, *Get him clear*: the drifter at 0.06 stands half behind Augie's coat, Augie's back to him (`wagon-1024t-05-t3-start.png`).
- Still as screen M3 left them, art: eleven steps face left with no left-facing pose painted (Calm her, Ask Tuesday about him, The drifter's story, Get him clear, Get her out…), so Augie talks to the rats, the Buzzard or the wagon cop with his back to the person he is talking to (`coffee-1440-03-t2-start.png`); *Down the stairs* boots the wallpaper (`room-1440-03-t2-start.png`).

**8. Four in a row puts the first enemy in Augie's reach.** Measured. The screen's (layout). With four enemies the first slot stands 0.14 of the plate from Augie; his boot or jab pose lands in that enemy's face, and the two read as one grapple (Ninth Street turn 4, `ninth-1280k-07-t4-start.png`; Twelve Dollars turn 6, `twelve-1280-11-t6-start.png`).

**9. The car barn's rewrite chip floats on the brick wall and does not say what it rewrites.** Measured. Dips on the Trolley, turn 3: a yellow pencil chip with no number above the trolley (the Scene has no spot); its tooltip is "The car barn · Rewrite". At the end of the turn *Before the next stop* becomes *Off at the car barn* and goes from 4 to 5 (`dips-1024t-05-t3-start.png`). The screen's (placement), staging's (no spot).

**10. Small things.** Measured unless marked.
- Every turn starts with a clock tick (`audio/cues.ts`: `turnStarted → clock.tick`). Nothing on screen counts, but the owner said "I don't want a timer", and a tick each turn is the sound of one (guess at how he hears it).
- Sneaky Pete, the card the Jungle and Two Drunks pour, is a drawn stand-in, not a painted card (`dist/art/B/status.json`). Art.
- The first-encounter guard ("BACK / END ANYWAY" when nothing is staged and a card would place) is met by any save-started run; as designed.
- Big Sal waits with his legs over the desk, the landlady and Bridget stand in front of the bed and the barrels: no occluders in the frozen manifest (screen-art-asks item 2). Art.

## 1. The 27 cases, one line each

Played to the end by my choices (the bot's for cracking, mine for fighting and drinking), each at one size: nine at 1440 (mouse), nine at 1280 (mouse, Fulton and Ninth Street by keys), nine at 1024 (touch). "Worst" is the most words at rest on a settled screen, screen plus cards, the opening line apart (audit 5.6); in brackets, the same case with a real save, where the teaching notes show. Every case read without a tooltip for what hits and for how much; the exceptions are named.

| Case | Played | The picture, beat by beat | Worst | Shot |
|---|---|---|---|---|
| Somebody's Been in Her Room | 1440 mouse, cracked in 3 | The landlady speaks from the left wall; Augie leans to the picker; the second picker waits dark under the window's door chip, on the wall below the glass, not in it. Beat 2: *Down the stairs* boots the wallpaper at 0.12 facing right, no doorway (art). Hook 5, −5 and "→ 1" read at a glance. | 30 (56 in a real run, a teaching note over the landlady) | `room-1440-03-t2-start.png`, `run-mouse-1440-003-enc-somebodys_be-t1.png` |
| Night Court | 1440 mouse, cracked in 3 | June on her bench at Augie's right, he leans to her: right. Beat 2: the force pose at 0.1 shoulders empty air toward the Pickpocket; the rail has no gate (defect 7). | 27 | `court-1440-05-t3-start.png` |
| Fulton Street at Dawn | 1280 keys, cracked in 3; 1440 mouse, passed by fighting in 8 | Augie crouched over the line, then the boot pose cornering the Mugger. Fought: the last two Muggers come on turn 4 told a turn ahead, the fist lights, the last blow's tag is the passed folder. | 29 | `fulton-fight-1440-07-t4-start.png` |
| The Jungle Under the Viaduct | 1280 mouse, cracked in 3; drinking at 1280 | Tuesday at his oil drum speaks; Augie talks to the Buzzard and the road kid. *Not a bull* staged: the Yard Bull's arrival chip stands at the arch over the road kid (defect 3), no bull figure. Beat 2: Tuesday's line, the bedroll and the way out together. | 30 | `jungle-notabull-staged-1280.png` |
| Sorkin's Vault | 1280 mouse: starter, died turn 16; grown deck, closed in 17 | Key pose at the vault door at 0.3, clear of three Debtors and a rat; the tickets; the Ragman down the ladder with his line. Then twelve turns of Augie in the lips pose talking to him (defect 4). | 28 (49) | `vault-grown-1280-11-t6-start.png` |
| The Roofs | 1024 touch: starter, died turn 15; grown deck, closed in 13 | Rain; the force pose toward the pigeon loft; the reverse shot. Foreclose with no Debtor shows a dashed hook 0, right (rule 155). Then ten turns frozen in the lips pose (defect 4). | 30 (49) | `roofs-grown-1024t-21-t11-start.png` |
| The Ledger Cage | 1440 mouse: starter, died turn 11; grown deck, closed in 13 | Augie talks to the Debtor and the Ragman; the reverse shot into the cage; Dot's page; then eight turns reading the shelves with his back half to the Ragman (defect 4). Six held symbols fill the chute the moment he falls; the aim tag says so. | 27 (46) | `cage-grown-1440-19-t10-start.png` |
| Down in the Wine Cellar | 1440 mouse, cracked in 3 | Bridget among the barrels speaks; *Calm her* is played with his back to her (no left-facing lips, art); the rack; up the stairs with her behind him. Turn 3: the drain's "2" under the tell's "1" (defect 3). | 27 | `cellar-1440-05-t3-start.png` |
| Closing Time at the Anchor | 1280 mouse, cracked in 4; 1440 mouse, passed by fighting in 6 | Haller under the anchor with his line, Augie squared up; his two friends at closing. Killing Haller (the two-way step) shows "→ 2" with their faces, and two come in. | 28 | `anchor-1280-07-t4-start.png` |
| The Ashworth Study | 1440 mouse, cracked in 3 | The housekeeper's voice; Augie crouched searching; the Butler's advance chip and his face on the meter; the reverse shot onto the cabinet. | 28 | `study-1440-03-t2-start.png` |
| Chalk on the Water Tower | 1280 mouse, cracked in 2 | The brakeman's voice; Augie crouched under the chalked leg; the gate bull falls on turn 1 and the two-way fence settles to its ticked burst; the reverse shot onto the fence. | 28 | `tower-1280-03-t2-start.png` |
| The Gray Homburg | 1440 mouse, cracked in 3 | Key at the padlock on the pier wall; the cut into the warehouse; *The bill of lading* faces the crates at his left but is drawn facing right (art). | 28 | `homburg-1440-05-t3-start.png` |
| A Clean Pair of Hands | 1024 touch, cracked in 4 | Doc's voice; Augie crouched at the slab; the coal hatch's door chip at the right; reading at the drawers. Reads. | 28 | `hands-1024t-05-t3-start.png` |
| Ninth Street Shakedown | 1280 keys, cracked in 4; 1024 touch, passed by fighting in 10 | Crouched by the kiosk; the collector and his Mugger wait rim-lit by the pole under their tell. Turn 4 has four in a row and Augie's boot pose lands in the first Mugger's face (defect 8). | 27 | `ninth-1280k-07-t4-start.png` |
| Smoke Over Tar Street | 1024 touch, cracked in 3 | Low at the stair head under the flame chip on the burnt wall; the force pose at the jammed door; Lottie in her doorway; *Out the window* shoves at Lottie, not the window (defect 7). | 27 | `tar-1024t-05-t3-start.png` |
| Sorkin Writes Everything Down | 1024 touch, cracked in 3 | Sorkin at his desk speaks, clear of the Ragpicker; the runner's advance chip and the meter with his face; Augie reads tickets. Reads. | 28 | `sorkin-1024t-03-t2-start.png` |
| Big Sal's Back Office | 1440 mouse: starter, died turn 8; grown deck, closed in 7 | Sal dark behind his desk (legs over it, no occluder, art); *Talk terms* brings him with his line; the office turns; the collectors told a turn ahead. Death: Room 9 says "turn 8" (defect 5). | 27 (45) | `sal-grown-1440-06-t3-staged.png`, `sal-1440-18-tx-end.png` |
| Twelve Dollars and a Watch | 1280 mouse: starter, died turn 8; grown deck, closed in 11 at 11 HP | The Peacoat laughs rim-lit on the steps under his line; four in a row on turn 6 (defect 8); eight turns of the boot pose at air (defect 4). The by-then marks sit beside the riders now. | 28 (44) | `twelve-1280-11-t6-start.png` |
| The School on Cable Street | 1024 touch, cracked in 9 (HP 34); 1440 repro | The mirrored Flats, Stanley and the lookouts, the Professor's door chip at the area steps. From beat 2: black (defect 1). | 27 | `school-1024t-05-t3-start.png`, `school-plate-1440.png` |
| The Shell Game | 1440 mouse, cracked in 3; 1024 touch, passed by fighting in 8 | The shell man speaks, the muscle stands by; the beat cop waits dark at the lamp post at the right end and comes in where he stood. Reads. | 27 | `shell-fight-1024t-05-t3-start.png` |
| Rats in the Coal Cellar | 1280 mouse, cracked in 5 | The super's voice; Augie shoulders right at 0.15 though *Block the chute* faces the chute on his left (art); the heap's tell over the first rat's bite chip (defect 3). | 27 | `coal-1280-05-t3-start.png` |
| A Truck Off Pier Nine | 1024 touch, cracked in 3 | Rain; the force pose at the cab door; no driver until it opens; the water chip by the hull. *Up the ladder*: the driver drawn into Augie (defect 7). | 28 | `pier-1024t-05-t3-start.png` |
| Two Drunks Swinging | 1024 touch, cracked in 4; 1280 mouse, passed by fighting in 6; drinking at 1440 and 1024 | The big one speaks; the crowd pours Sneaky Pete every other turn; the champion comes on turn 4. Six cards in hand: 32 words (defect 6). | 32 | `drunks-touch-1024-03-t2-start.png` |
| The Paddy Wagon | 1024 touch, cracked in 4 | The drifter shouts from the left; the wagon cop and the stoolie; *Get him clear*: the drifter half behind Augie's coat, Augie's back to him (defect 7). | 28 | `wagon-1024t-05-t3-start.png` |
| The Ragman's Cart | 1280 mouse, cracked in 3; 1024 touch, passed by fighting in 10 | The picker speaks; the Debtor; the yard bull waits dark at the right and lights with his tell; the two-way coat settles when the picker falls. Reads. | 27 | `cart-1280-05-t3-start.png` |
| Coffee in the Jungle | 1440 mouse, cracked in 3; 1280 mouse, passed by fighting in 7 | Tuesday at his fire speaks; *Ask Tuesday about him* is asked with Augie's back to him (art); the rat's tell; the reverse shot for *Off his bindle*. Six cards: 32 words. | 30 (32 fought) | `coffee-fight-1280-09-t5-start.png` |
| Dips on the Trolley | 1024 touch, cracked in 4; 1440 mouse, passed by fighting in 5 | The motorman's voice; Augie crouched spotting; the car barn's pencil chip floats on the wall (defect 9); the friend boards told a turn ahead. | 30 | `dips-1024t-05-t3-start.png` |

Across all 41 plays: 619 settled encounter screens photographed; `spots.py` found Augie at his step's spot in its pose on every one, and the people and waiting figures drawn equal to the observation's. The geometry check found no line over a chip, plate or face, no chip off screen or under the band, and no plate over another, outside defect 3's two chip overlaps.

## 2. The plan against what happens

Measured. At every turn start and again before the spend, every legal spend staged in the page and compared with the engine's real end of turn (`play3.py` against `brain.ts`):

| | Plays | Turns | Spends staged | Differ |
|---|---|---|---|---|
| 27 cases cracked (starter deck) | 27 | 137 | 3,756 | 0, but 96 on the three turns that killed me |
| 8 ordinary cases passed by fighting | 8 | 60 | 1,333 | 0 |
| 5 elites and bosses with a grown deck | 5 | 61 | 1,338 | 0 |
| Drinking (two cases that pour) | 3 | 46 | 670 | 0, but 10 on two turns whose tag already said they kill |
| **All** | **43** | **304** | **7,097** | **0** |

Compared on each: every hit of every acting enemy and arrival (before Block), the statuses each puts on you, who each brings in, the Scene's hits and arrivals, the heart tag against the HP past Block, no tag when the case closes first, END TURN reading CLOSE THE CASE exactly when it closes, and new in this look, the tell's count against the wave that really comes (and any wave that comes with no tell). No wave came untold and no tell missed its count, including the coal chute's capped count. The 106 rows set apart are each a turn where the heart tag already said the turn kills me (THIS KILLS YOU); after the killing hit the later enemies never act, so their chips "differ" from what lands. I checked all 106: the tag was at least my HP every time.

The aim tag, held by mouse over 10 killing blows in 8 plays (`aim3.py`): the 9 on the last one standing were right every time (the passed folder 6 times; "→ 2" with two faces when Haller fell and two Muggers came; "→ 1" when the lifter fell and the motorman's friend came; "cracked" over the Ragman when six held symbols filled the chute and closed the case, look 2's defect 1, fixed). Big Sal's killing blow, with three others standing, closes the case and shows no tag, by design (`sal-grown-1440-aim-01.png`).

PLACEHOLDER_RUNS

## 4. Drinking in the cases that pour

Measured, by mouse at 1440 and 1280 and by touch at 1024. The drinker (`brain.ts drinkNext`) drinks every drink it holds, plays an Attack the draw marked to miss at the toughest enemy, Blocks, and spends nothing while HP is above 30, then cracks the case. Two Drunks and the Jungle were played as dealt (the crowd's and the Buzzard's Sneaky Pete only) and with five to seven drink cards added to the starter (`drinks.ts`, a save resumed by CONTINUE), so the count could reach ten inside the case.

- **The chip.** Two Drunks as dealt: none at 0, then "2" (slate, no chances), "3 20% 0%", "4 20% 20%", "5 40% 20%", "6 40% 40%", "8 60% 60%", "9 80% 60%". Both numbers show from 3, as BRIEF 5.3 asks. The chip gives the chances the count now will roll at the next turn start (its tooltip says so), so the hand in front of you was rolled one step higher: the Jungle's turn 2 hand was rolled at the 6 read (40% dead) and shows 4 of 5 cards dead while the chip reads "5 40% 20%" (`jungle-drink-1280-03-t2-start.png`). True, but a player comparing the chip with the hand will think the hand is unlucky.
- **The marks against what the cards do.** 24 Attacks the draw marked to miss were played at an enemy across the three games: every one did no damage (19 → 19, 26 → 26 and so on). Every one of the 18 unmarked damage plays hit (19 → 10, 16 → 10). At every turn start, no card with dead symbols was in any legal spend, and every card the observation marked carried the mark on the page (the miss stamp on the picture, the struck socket in the band, and "Miss", "Symbols: none" in its label).
- **The refusal at ten.** With drinks in hand, the count reached 10 mid-turn on most turns from turn 4: the chip became the refused glass, "10 80% 80%", and every drink left in hand wore the refused stamp and could not be played (`drunks-drink-1440-08-t4-staged.png`). It dropped to 9 at each turn start, so a heavy drinker sits at 9 and 10 for the rest of the case.
- **Words.** The drinking teaching note ("A drink costs nothing this turn. From Drunk 3, next turn's Attacks may miss…") put that screen at 52 words (defect 2).

## 5. The owner's sentences (BRIEF 5.4), across the 27 cases

| The owner | Verdict | Where it fails |
|---|---|---|
| "I don't want a timer." | Yes on the encounter screen: no turn number, countdown or Heat on 619 settled screens, the LOG, the Casebook, the deck drawer, the menu or a receipt. | Room 9 says "on turn 8" (defect 5). Every turn starts with a clock tick (guess at how it lands). Dips on the Trolley's car barn rewrites a step at the end of turn 3 (ruling 27 is the retuning run's). |
| "You gain nothing by continuing to fight enemies … Maybe around turn 5, more or harder enemies show up." | Yes in 27 of 27. Every last wave came told one turn ahead with its exact count; no wave came untold in 7,097 staged spends. | None. |
| "you can pass just by fighting." | Yes: 8 of 8 ordinary cases passed by fighting (CASE PASSED); the fist lights once the last wave is in; the last blow's aim tag is the passed folder. | Not tried in the 13 other ordinary cases. |
| "the characters will need to change their positions relative to what they're doing." | Partly. Augie stood at his step's spot in its pose on every screen, and most steps read (leaning to the picker, crouched at the slab, key at the padlock, shoulder at the cab door). | Room (*Down the stairs* at the wallpaper), the cellar and Coffee (talking with his back to the person, art), Night Court (no gate), the coal cellar (facing away from the chute, art), Pier Nine (the driver drawn into him), Tar Street (shoving Lottie), the Paddy Wagon (the drifter behind his coat), and every Defeat-only beat: the Vault, the Roofs, the Cage, Twelve Dollars (defect 4). |
| "someone's mentioned in the background … slight animation … not interactable with." | Yes. The landlady, Bridget, June, Tuesday (twice), Sorkin, the drifter, Lottie and the driver have no plate, are 14% darker and breathe 1.7 to 3.2 px; waiting figures are dark with a rim. | The bystanders breathe as much as the fighters (0.6 to 4 px), so the motion does not set them apart; the landlady and Bridget stand in front of the bed and the barrels and Sal over his desk (no occluders, art); the drifter and the driver overlap Augie. |
| "start the confrontation afterwards … sweet-talk her." | Yes. The landlady's line opens the case; she is not a step. | In a real first run a teaching note covers her lower half (`run-mouse-1440-003-enc-somebodys_be-t1.png`). |
| "often this might mean changing the background." | Yes in the Study, the Water Tower, the Gray Homburg, the Roofs, the Ledger Cage, Coffee in the Jungle, Big Sal's office. | The School: the change goes to black (defect 1). |
| "whether the actions need to be done concurrently or … in parallel." | Yes: "+" inside a tray (the first case, the Jungle's beat 2, every Defeat with its step), chevrons between beats, the slanted "or" on two-way steps (the Cart, the Anchor, the Tower, the School). | None. |
| "Oh yeah there are way too many words." | Partly. Fixture-started screens: 30 or fewer at rest on 600 of 619. | Six-card hands, 32 (Two Drunks, Coffee); any real run, 35 to 56 with the teaching notes (defect 2). |
| "Damage can be indicated by a symbol and then you can show if they're going to inflict a debuff." | Yes in 27 of 27: chips, riders and the heart tag equal the engine's end of turn in 7,097 staged spends. | None. |
| "a bullet symbol and then 2x10" | Yes: the Peacoat's "2×16" and "2×19", the Ragman's "2×8". | None. |
| "different symbols to represent what they're doing" | Yes: fist, hook, bottle, knife, club, bite, flame, water seen in play. | Not re-tested at 15 px (look 2 section 6). |
| "the symbol that shows the status condition that they're going to inflict." | Yes: the Grab's Exposed 2, the Yard Bull's Shaken 2, the Mack's Bleeding 2 riders, and by-then marks beside them, not on them. | None. |
| "Street Fighter style … status conditions under your character." | Yes, under Augie (Exposed, Shaken, Drunk) and under every enemy (Grit, Exposed, Shaken, Bleeding). | None. |
| "Mostly they decay by one per turn so it shows how long … or the amount." | Yes: the count, and the tooltip says which. | None. |
| "Then you can hover over and it gives a slight tooltip." | Yes (read on chips, the tell, the heart tag, the Drunk chip). | None. |
| "I want the combat to be visual. I don't want to read a bunch of language if I don't have to." | Partly. | The teaching notes, and the board's lead cards (section 3). |

## 6. Sound and motion

Measured at Normal speed with the sound on (the wine cellar cracked, Big Sal with a grown deck), and from the drain of every other play at Fast. `__yardAudio.drain()` after each action:

| Event | Sound | Moves |
|---|---|---|
| A hit | `hit.attack` (each hit), `body.fall` on a kill | the lunge and the hurt pose |
| A block | `block.gain` when gained, `hit.blocked` when it takes a hit | the shield on the plate |
| A step filled | `case.place` per symbol, `case.stamp` on the fill | pips fill, the tile stamps |
| A wave in | `step.scurry` (rats), `step.foot` (people) | figures walk in from their way |
| A case closed | `case.closed`, then `heal` and `coins` | the receipt |
| A drink | `drink.pour` (20 and 21 in the two drinking games) | the Drunk chip ticks up |
| A status | `status.exposed`, `status.shaken`, `status.grit` | the row chip |
| Turn start | `clock.tick` | the hand draws |

Silent by design (`audio/cues.ts`): symbols held for a later beat, and a card's drinking marks as they are rolled. Across all 43 plays the audio log holds 8,357 sounds played, 1,157 deduped and 3 dropped for too many voices; none missing, silent, late or locked. No play logged a console error.

Bystanders move slightly: sampled over 1.6 s at Normal, every bystander's box breathes 1.7 to 3.2 px (the landlady 3.2, June 2.5, Tuesday 2.3 to 2.5, Bridget 2.4, the drifter 2.1, Sorkin 1.7) and every waiting figure 0.4 to 1.5 px; nothing sways sideways or turns. The fighters breathe as much (0.6 to 4.1 px).

## Tools

`notes/screen-look-3-tools/`: `driver.mjs` (look 2's held page, control on 4835, shots to `look3/`), `brain.ts` (the Node copy: firstTurn or any state, lockstep `sync`, `next` for the bot, the fighter and the drinker, `outcomes` for every legal end of turn, `peek`, `envelope`), `play3.py` (one case by real input with stills, words, geometry and the sweep; `SPEED`, `SOUND`, `NOSWEEP`), `fullrun.py` (a whole run from the title), `aim3.py` (the aim tag held over every killing blow), `grown.ts` (an elite or boss with the deck a real run brings), `drinks.ts` (a pouring case with drinks added), `drawers.py`, `motion.py`, `w3.js` (words and geometry), `look.js` and `look2.js` (look 1's and 2's reads), `sheet.py`, `summary.py`, `spots.py`, `crowd.py`, `words.py`, `drinklog.py`, and `batch*.sh`. The raw log of every play is `out/<play>.jsonl`; the saves are `out/saves/`. Run from that folder with the build served on 4831, `node driver.mjs` and `node brain.ts` started.
