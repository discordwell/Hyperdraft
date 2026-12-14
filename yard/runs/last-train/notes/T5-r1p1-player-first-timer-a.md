# T5 r1 p1 player-first-timer-a notes

- Started 2026-12-14. Late notes read: 47 rows (LN209..LN371). Placed on T5: LN287, LN288, LN289.
- Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T5/r1/p1/player-first-timer-a.
- Plan: play whole runs on Hard through `pnpm play:session` reading only what the game shows (lens: first-timer, front page only).
  Run 1 seed 1001480 (dev pool index 211), default build. Read forks.json only after the blind run, to map play to forks.

## Run 1 (seed 1001480, Hard, default build)
- Front page: none in the text game. `new` drops straight into fight 1; `story` says "No story yet." The only front-page words a player has are game.json's title and hook. Nothing explains Couple/lay, Heat, Drag, highball, Standing, Cinder, fitting.
- [0] start: 80 HP, 5 Headbutt (6 dmg / couple 2), 5 Brace (5 Block / couple 2), Ear Tag (Hard curse, unplayable but layable), 3 flatcars, 3 energy.
- [4] surprise: "lay" is only an end-of-turn action and costs the card's energy; the action list offered "End turn: lay Brace" with no cost shown, rejected at 0 energy.
- [7] coupled Headbutt fires the moment it is coupled ("Headbutt couples on flatcar 1. ... Car 1 fires: 2 damage.") and then at the start of each of my turns after the draw.
- [7] surprise: "Flatcar 1: Headbutt. Sits out: Drag." Drag (laid by Yard Bull "Shut the Gate") stops cars firing. Never explained; I learned it from the car line.
- [7..] "Standing: 1" in the piles line means cards in cars; "Beat the 1 standing" means enemies. One word, two meanings.
- [10] "End turn and highball" appears once Drag>0; no text says what it does; rejected at 0 energy: "a highball costs 2 energy".
- Yard Gate (Yard Bull 44, +1 Str a turn): won turn 4, 80->67 (+3 heal). Took Steam Hammer [14] (all three offers needed Heat or extra draw; starter makes neither).
- [14] "New lead: lead_a1_heelers" internal id shown. Day 2 one way on, straight to fight (fine).
- [17] Nip the Heels hits "your rear car" = rearmost FILLED car (flatcar 1 while 2 and 3 empty). [21] "Headbutt is knocked loose from flatcar 1." card back to the deck. "Heeler hits for 9: 9 taken before Block, and you take nothing." reads wrong.
- Heelers: won turn 3, 70->68 (+3). [25] skipped Steam Hammer / Runaway Boiler / Spark Shower: still no Heat or Cinder source seen.
- Day 3 board says "Leads", "a fitting" (show --all calls them Relics), "It never goes cold, but on day 4 it must be followed."
- [26] shop: Coal Shovel (first Heat source seen, day 3 shop only) + Cowcatcher. Buying took the day; day 4 forced The Brand Inspector, day 5 forced Rustlers, day 6 the boss: the one free day in Act 1 was day 3, and choosing the shop cost the water tower. Board never shows the act's days ahead.
- [31] Brand Inspector "boards your front car" = frontmost FILLED car (my only car, flatcar 3). Boarded car "Sits out: a foe stands on it"; [37] Brand the Car 16 knocks it loose; boarder then gone.
- [42]/[46] Brand the Car / Rustler "Pry the Coupling" intents read "(on the car it stands on)" when it stands on none; Incoming shows the hit coming to me. Intent text wrong.
- [39] highball = 2 energy: "the whole train runs again ... the Drag is gone. 2 Cinders will land on your next draw." Cinder: unplayable, burns 2 if held at end of turn, can be laid for 1 as "a dead car". Cost me ~13 HP net and a flatcar; never worth it with 2 small cars and no Drag.
- [42] laid a Cinder: it filled my last flatcar, so Steam Hammer could never be coupled that fight. Laying a dead card is a trap a first-timer walks into.
- Brand Inspector (hard): won turn 8, 71->20 (+3). Paid 30 scrip, fitting choice (Flying Switch / Pressure Gauge "three paints": paints never shown anywhere), card (took Dead Man's Switch). DMS text says "carriage ... destroyed"; the game says "car ... knocked loose".
- [61] Rustler pry on Ear Tag car: "Rustler hits for 9: 2 taken before Block, 7 into Block". Heeler "Nip the Heels (on your rear car)" then hit ME for 9 though Brace sat on flatcar 1 (intent's car gone before it acted). Car-hit rules not readable from the screen.
- [66] play Coal Shovel: no line says Heat was gained; Coal Shovel car fires print "Car 1 fires." with no amount.
- Rustlers: won turn 4, 23->14 (+3). Took Salvage Crew [69].
- Boss The Hangman Express (83) + Hook Car (28), day 6 at 17 HP. Hook Car intent at turn 1 read "does nothing now: it would change nothing", then after my lay [73] it hooked my Brace and the boss went Str +1 -> +4. [81] fed it Ear Tag as decoy: Str +6 -> +9. [82] killing the Hook Car dropped the boss to Str +3 and returned both cards. Strong mechanic once found, but the +3 Strength per hook is not on any intent.
- Lost turn 12 at the boss, boss at 21/83. Boss gains Str every turn plus Stoke Up 6 Block every other turn soaking my 2-damage cars. My deck never scaled: one Steam Hammer, one Coal Shovel, never both coupled.
- Run 1 result: lost, Act 1 day 6 (boss), 117 lines, 2 rejected commands (both "lay/highball costs energy" surprises).
- After run 1, read bible/forks.json (ids and arms only) to map play to forks. Run 2: seed 1001487 (dev index 212), default build, played with run 1's lessons (a second-run first-timer).

## Run 2 (seed 1001487, Hard, default build)
- Yard Gate again (same cold open both seeds): won turn 4, 80->72 (+3). Took Scalding Jet.
- [15] day 2 board: "No day off until you have followed a lead after the cold open." ("cold open" is a production word.) Leads name properly here (run 1 printed lead_a1_heelers / lead_a1_rustlers when a lead was the one way or announced on a later day).
- Brand Inspector day 2 at 75: laid Ear Tag as its boarding decoy [19] (lay cost 1, shown nowhere on Ear Tag). Brand the Car hit Ear Tag: "14 taken before Block, 2 into Block" [25]: my Block is spent first on a hit aimed at a car, the car takes the rest. Won turn 7, 75->38 (+3). Hard fight costs about half a bar on Hard with the starter.
- Fitting Third Berth [40]; berth choice offered inside the next card reward, then gone; no screen ever says which card is berthed (show --all prints only the fitting's text). Berthed Scalding Jet on flatcar 3.
- [44] shop: Dining Car + Steam Hammer. Day 4 "No day off two days running." Water tower listed but not takeable. Took Rustlers day 4 so day 5 could be water.
- Third Berth puts the card on flatcar 3 = the rear car: Rustler boarded it [50], the Hook Car hooked it [64] on turn 1 of the boss. The berth is the rear-car attacks' standing target.
- [54] Played no Block on a turn whose only hit was on a car: "9 taken before Block, and you take nothing". Learned rule from run 1.
- Rustlers won turn 3, 40->40 (+3). Took Steam Hammer #2. Day 5 water +26 -> 69. "Leads (1 stops left)" both day 4 and day 5.
- Boss: killed the Hook Car turn 2 [68] (Coal Shovel play into Steam Hammer 12 + Headbutt). Strength fell +4 -> +1, Scalding Jet back. Then Coal Shovel car 1 + Steam Hammer car 2 = 12 a turn. Train killed the boss at the start of turn 8 [89] (car 2 fires: 11). Won 69->39 (+3). +100 scrip.
- Run 2 Act 1 cleared. Act 1 is 6 days, 3 fights plus boss, 1 to 2 free days.
- Run 2 Act 2: Rail Gang (forced cold open) won t5 76->52 (+3); [102]-[104] Boiler + highball onto a Drag-stalled heat train: 18 dmg, Drag cleared, 3 Cinders (one per car); second highball finished it. Steering Committee (one way on, lead_a2_committee) won t4 55->47. Day 3 no leads: shop (Cowcatcher, remove Headbutt), auto-advanced into Repossession (one way on, lead_a2_repo) won t5 50->39. Day 5 water 42->68.
- Company Town (132) day 6: models 16,22,28,34,40,46 (+6 each); Town shells me 8 + rear car 8 when 2 stand, models Crush the Back Car 7. Three rear-car hits a turn knocked SJ [162], Coal [166], Bellows [171] loose in 3 turns; one lay a turn cannot keep up; train dealt 0 after turn 6. Lost turn 10, Town at 25/132. Firebox + Boiler drawn together on the last turn with Heat 0.
- Act 2 board: no day offered two fights; no harder fight offered at all (days 2, 4 one way on; 3, 5 no lead).
- Filed asks T5-lead-id and T5-standing-word (harness). Late notes re-read: 47 rows, unchanged.
- Counts: 77 turns, 201 plays, 29 lays (Headbutt 8, Brace 7, Steam Hammer 4, Coal Shovel 4, Ear Tag 3, Bellows+ 2, Cinder 1), 3 highballs; 12 lays knocked loose by foes. Plays-itself state never reached.
- Final late-notes read: 47 rows. Report written: results/T5/r1/p1/player-first-timer-a.md.
