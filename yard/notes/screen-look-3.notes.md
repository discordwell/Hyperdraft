# screen-look-3: notes (append as I go; continue from here if it exists)

Goal: an independent look at all 27 Act 1 cases on the encounter screen, without trusting the builders. Fix nothing.
Report: notes/screen-look-3.md; shots in packages/client/shots/v2/look3/; tools in notes/screen-look-3-tools/.

## Log
- 2026-12-04: started at 17bc774c. No notes existed. Ports: 4831 the build (mine), driver control on 4835 (4832/4833 taken).
- Built with the frozen art (B-frozen-1205), 283 real. Tools in notes/screen-look-3-tools/: driver.mjs (look 2's held
  page, control on 4835, shots to look3/), brain.ts (Node copy on 4836: firstTurn start as the fixture builds it,
  lockstep sync, the bot's or a fight-only player's next action, the real end of turn for every legal spend, now also
  a wave's arrivals outside any actor), w3.js (words: the audit rule and a raw count; old-rule words; geometry check),
  play3.py (one case by real input: mouse drags, touch drags/taps, or keys; a still, words, geometry and the sweep at
  each turn start and before the spend), batch.sh (27 cracked, 9 a size; 8 fought).
- Trials: the first case at 1440 (tell check fixed: a wave's arrivals sit outside enemyAct), Fulton by keys (my
  harness pressed a target key after P had already played on the only enemy; fixed), Two Drunks by touch at 1024:
  32 words at rest on turns 2 and 4 (a sixth card, Sneaky Pete, TEMPORARY). First case: the waiting picker stands
  on the wall below the window, not in it.
- Batch started.
- Batch so far: room (clean), cellar (the drain's "2 come in" chip covered by the tell's "1" chip on turn 3: the 2 is
  hidden; the drain chip still on the drain rat), Big Sal (died turn 8; sweep t8 "differ" is the death cap: tag −35
  with 28 HP; not a defect). Room 9 says "on turn 8" (client run/Room9.tsx:43): a turn number on a run screen.
- Cage (starter deck): died turn 11 after reaching Dot's page + the Ragman; mirrored cage reads right. Night Court:
  clean; turn 3 "Out before the lawyer" = Augie force pose at 0.1 charging the Pickpocket, back foot cut by the left
  edge, no gate in the rail. Bosses/elites with the starter deck die: grown.ts builds a save from sim's greedy run
  (day 8 after 4 cases for elites, day 12 at the boss for bosses), to be resumed by CONTINUE (out/saves/).
- Sneaky Pete (the pour's card) is drawn, not painted, in the frozen art (status.json: card.sneaky_pete not real).
- spots.py: in every still so far Augie's drawn spot and pose equal stage.augie, and people/waiting counts equal the
  observation's. The screen draws the observation; staging problems are the content's or core's.
- Vault (starter): died t16 (3 HP; sweep "differ" = death cap). From t5 to t16 Augie stands at 0.3 in the lips pose
  talking to the Ragman: Read the debts filled, only the Defeat open (content gives it 0.36 boot), stage.augie stays
  on the filled talk step. Same in the cage: book pose at the shelves t5-t11 while only the Defeat is open.
- Candidate C1 (to recheck in the browser): Jungle t2 with Not a bull staged, the road kid's shield-for-the-Buzzard
  chip stays though both flee before the enemy turn; does the screen say the Yard Bull comes now?
- Anchor, tower, coffee, shell, homburg, study, fulton: read right; 0 sweep differences.
- Crowding (crowd.py, feet gaps): with four enemies the first slot comes within 0.14 of Augie, and his boot pose's
  fist is in the first enemy's face (Ninth Street t4 at 1280, Twelve Dollars t6). Coal cellar t3: the coal heap's tell
  "→ rat 3" stands on the first rat's bite chip (the cellar's drain chip on its rat, again). Twelve Dollars died t8
  (death cap), by-then marks now sit beside riders, readable. Cart, coal, Ninth, tower, anchor: read right.
- Roofs (starter, 1024 touch): died t15; from t5 Augie in the lips pose at 0.3 for ten turns with only the Defeat open
  (same as the vault). Foreclose with no Debtors drawn dashed "0" (rule 155: right). Held tray small at 1024.
- Hands, Tar Street, Sorkin Writes: read right. Tar t3: the force pose at 0.7 aims at Lottie in her doorway, not at the
  window above (subject the window at lift 0.4): reads as barging into her (staging, partly).
- SCHOOL (1024 touch, cracked with the starter deck, HP 34, 9 turns): from turn 3 (beat 2, place
  bg/case/the_school_on_cable_street) to the close the picture is BLACK: figures on a dark void. The probe says the
  plate key is the school's at full size; the webp is in dist and fine (a lamp, a coat on a hook, a blackboard, a
  bench). To reproduce at 1440 by mouse. Screen's.
- Pier Nine t3 "Up the ladder": Augie force at 0.08 (back foot cut by the edge) and the driver at 0.14 drawn into
  him: the driver's head over Augie's shoulder, one tangled figure. Staging. Cab door beat reads right.
- Wagon: "Get him clear" key at 0.16 with the drifter at 0.06 half behind Augie's coat, Augie's back to him (art).
  Dips: the car barn's rewrite chip (yellow pencil, no number) floats on the brick wall above the trolley (the Scene
  has no spot); its tooltip "The car barn · Rewrite"; the step then renames to "Off at the car barn", 4 → 5. It fires
  at the end of turn 3 before the motorman's friend boards (ruling 27 is the retuning run's, not built here).
- Added to the tools: SPEED/SOUND/NOSWEEP switches; a "drink" policy (brain) that drinks every drink, plays a
  miss-marked Attack at the toughest enemy, Blocks and spends nothing while HP holds; drinkread() records the Drunk
  chip, every card's marks (observation and page) and which cards any legal spend can hold.
- Batch done: 34 plays, 0 sweep differences outside the death cap; the eight fights all passed by fighting (CASE
  PASSED). Over 30 words: Two Drunks (32, t2/t4) and Coffee in the Jungle fought (32, t5/t7): six cards with Sneaky
  Pete's "TEMPORARY"; the Jungle and Coffee cracked at 30.
- SCHOOL black plate reproduced at 1440 (by hook to beat 2): the page fetched bg.case.the_school_on_cable_street.webp,
  the probe says it is drawn at x 0 w 1440, the picture is blank. The same state resumed from a save (CONTINUE) draws
  the plate (shots school-plate-1440.png vs school-plate-resumed-1440.png): the in-play cut from the mirrored Flats to
  the unmirrored school plate never draws the new plate. Screen's.
- Jungle Not a bull staged (deterministic replay, real drags): the Yard Bull's arrival chip (shield, bull face, 8)
  stands at the arch (0.8, lift 0.35) right over the road kid, who leaves: it reads as the kid's. No bull figure.
  Same family as the cellar drain and the coal heap: a way's chip in a fighter's column.
- Grown Big Sal (day 8 deck, resumed by CONTINUE, 1440 mouse): closed, 7 turns, HP 42; sweep 152 staged 0 differ.
  But the first-run teaching notes (run/teach/Teach.tsx, margin notes) open in the stage's left margin on settled
  turns: "Only the lit step takes symbols...", "Exposed adds half again, rounded down.", "Two spends that place
  nothing still earn one wild...", "An intent shows the hit as it will land...", "Place each revealed card in your
  window...", each with RULE n and SEE THE EXAMPLE: 35 to 45 words at rest, a yellow dotted pointer line crossing
  the stage. The 27-case batch never saw them (fixture sessions do not teach). A real new player meets them. Screen's.
- Fights (Shell, Cart at 1024 touch): the beat cop and the yard bull wait dark/rim-lit at the right edge, come in
  where they stood. Cart: "The good coat" two-way tile settles (burst ticked) when the picker falls. Reads right.
- Grown Twelve Dollars (1280 mouse): closed in 11 turns at 11 HP; 241 staged, 0 differ. "Who paid him" filled t3;
  then 8 turns of Augie in the boot pose at 0.34 kicking at air toward the Peacoat (Defeat open only) and the
  teaching notes at 41 to 44 words (t1, t2, t3 staged, t6).
- Queued batch3.sh (after batch2): drinking in Two Drunks and the Jungle with drinks added (drinks.ts) and Two Drunks
  as dealt; sound at normal speed (cellar, grown Sal); motion.py (bystanders sampled 1.6 s); the two whole runs.
- Grown bosses: cage closed t13 (HP 61), vault t17 (61), Roofs t13 (61); 945 staged, 0 differ. Every one spends
  8 to 12 turns with only the Defeat open and Augie frozen in the last filled step's pose (cage: reading the shelves
  with his back half to the Ragman; vault and Roofs: lips, talking to him), while 4 to 10 held symbols wait in the
  tray. Teaching notes push the grown runs to 41 to 49 words (vault t1 49, Roofs t2 49).
- Also: the cage's held boot/key symbols for Out the rag chute fill it the moment the Ragman falls: no pickers come
  (look 2's defect 1, now right: the aim tag is checked in the sweep only as the heart tag; not re-tested by aim).
- Drinking, Two Drunks with drinks added (1440 mouse): Drunk 0 → 1 → 4 (chip "4 20% 20%") → 9 ("9 80% 60%") and
  held at 9 at every turn start from t4 to t15, because each turn's drinks take it to 10 and it drops by 1. At 10 the
  chip is the refused glass "10 80% 80%" and every drink in hand wears the refused stamp (t4 staged shot). Every
  Attack the draw marked to miss and played at the toughest enemy did no damage (19 → 19 eight times; 26 → 19 for an
  unmarked Needle Beer); marked cards' labels say "Miss" and dead symbols, and no legal spend includes a dead card
  (spendable lists). My page-mark read was wrong (data-misses sits on the card's select button), not the page.
  The "END TURN did nothing" notes were the first-encounter "ask" guard (BACK / END ANYWAY) that a save-loaded run
  meets; harness now presses END ANYWAY and records it.
- Jungle with drinks (1280): 0 → 6 read (chip 5 40% 20%) → 9 pinned (refused at 10 mid-turn); 4/5 cards dead on t2
  (rolled at the 6 read: 40%, plausible); every miss-marked Attack did nothing (11 plays), unmarked ones hit; no dead
  card in any legal spend. Two Drunks as dealt (1024 touch, Sneaky Pete only): 0 → 2 → 3 "20% 0%" → 4 "20% 20%" → 9;
  6 miss-marked Attacks did nothing. Sweep differences in the drink runs (10) are the death cap again.
- Gates (load average 25 to 45): typecheck 0, lint 0, wiki:check ok (342 pages, 15,593 links); pnpm test 3118 of
  3122 with 4 timeouts (players cli 5 s, sim hidden 60 s, act1-leads lint 8 5 s, upgrades R19 5 s); the four files
  alone: 295 passed.
- Sound (Normal speed, cellar and grown Sal): every kind sounds: hit.attack, hit.blocked/block.gain, case.place and
  case.stamp (a step filled), step.scurry/step.foot (a wave in), case.closed, drink.pour (drink runs, 20+ each),
  body.fall (a kill), status.*; silent by design: held symbols, the drinking marks. Every turn starts with clock.tick.
- Motion (motion.py, 1.6 s at Normal): every figure's box height breathes 0.4 to 4 px; bystanders 1.7 to 3.2 px, as
  much as fighters; waiting figures 0.4 to 1.5 px; no sway in x or rotation.
- Aim tag held over 11 killing blows by mouse (aim3.py): 9 on the last one standing, every one right (passed folder
  7, "next" with faces and count 2: Haller's kill brings 2 Muggers, the lifter's 1 Goon; the cage's Ragman with 6
  held symbols reads "cracked" and the case closes: look 2's defect 1 holds fixed). Big Sal's killing blow with three
  others standing closes the case and shows no tag (by design: only the last one standing gets one).
- Drawers mid-case (grown Sal): LOG 197 words, CASEBOOK 55, DECK 93, menu 122; no turn number or old rule.
- Whole runs (fullrun.py, the page's own random run from the title): mouse at 1440 won (8 cases, the Ledger Cage
  boss), touch at 1024 won (8 cases, Sorkin's Vault boss in 20 turns). Skin B everywhere; no turn number or old rule
  on any run screen; the board 253 to 376 words, the Study 152 to 229; the first encounter screen of a new run 56
  (1440) and 57 (1024) words with a teaching note over the landlady. The Study at 1024 scrolls by a swipe (my first
  tap went below the fold).
- Report written: notes/screen-look-3.md (defects worst first; the 27 cases; the sweep 7,097 staged, 0 differ outside
  the death cap; the runs; drinking; the owner's sentences; sound and motion; the builders' claims).
- Finish: pnpm client:build with the frozen art 0 (283 real, 36 drawn); typecheck 0; lint 0; wiki:check ok; pnpm test
  3118 of 3122 under load 25 to 45, the 4 timeouts passed alone (295 of 295).
