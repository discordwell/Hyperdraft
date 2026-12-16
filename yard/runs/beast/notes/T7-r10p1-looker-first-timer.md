# T7 r10 p1 looker-first-timer notes

- Started 2026-12-15. Read worker.md, brief, late-notes.md (rows LN6..LN390, last LN390).
- Lane: the graphics lane (pnpm yard stage where T7 --game beast). Scratch: the seat's scratch (stage scratch T7 r10 p1).
- 14:40Z Built the lane's client (lane HEAD 5d98ae013 + the fixer's uncommitted work, build.json "5d98ae01-dirty") with `pnpm yard play --game beast --build`, run logs to my scratch. Server pid 63125 (kill at the end). Driver (driver.mjs in scratch) waits for the one browser slot behind another game's looker.
- Before-reading (LN185(3)): I have read the late notes and the p0 integrator/fixer reports (which name bars, push, hold door, burst), not the game's docs or tooltips. Say so in the reading.
- 16:28Z Got the slot once and lost it: my driver's playwright path was wrong (crashed). Fixed the path; queued again behind last-train's looker.
- 17:08Z Slot held; driver up on the build. Playing run 1 at 1280x720.
- Run 1, Regular, 1280x720. Title (3D Beast, "Like & shut the door", hook names "the Beast of YouTube": known ask T7-hook-site). New run page: Regular tip "Play at normal difficulty."; Hard tip "Harder fights, less healing after a boss, and a card in your deck that can't be played." Intro: 3 pictured screens (shots 003-005), clear: I'm the Beast, day 99 of 100, every door opened, "Right, everybody back in." The old porter holding the door is the only other person; nothing says he is the villain.
- After the intro the run goes straight into fight 1 (three moths) with no map shown first (shot 006).
- LN185(3) BEFORE (fight 1 at rest, no tooltip hovered; I had read the late notes and the p0 reports, not the game's docs):
  - bars: card "Put up 6 bars. Quiet."; plate under the cage "▥ 0 / →| 0". Guess: how strong the cage is. Nothing at rest says what bars are for or what "→|" is.
  - Fright: "Frighten a thing 5. Loud 1."; each moth has a "0/8" bar; Duck says "everything in it falls back to its nerve". Guess: fill a thing to 8 and something happens (it runs into the cage?). Nothing at rest says what 8 does.
  - Hype: the word is nowhere on the screen.
  - the pot: nowhere on the screen.
  - the days on the door: nowhere I can see. No tally on the screen at rest.
  - also unknown at rest: "Loud" (Hello, Everybody! reads only "Loud 4." with a speaker 4), the "✸4" over each moth and "✸12" under END TURN, the box "4" under each moth, the "↓5 / ↑0 / ⊠0" pile counts. No energy shown and no card costs.
- 17:40Z Run 1 so far (Regular 1280x720): F1 three moths won t2 (67/70); Nan's trophy page (took Old Padlock); F2 laundry moths won t2 (64); Unknown = The Tenant (1 moth) won t1; auto-sent to the Shop (D3's one way on), bought A Hundred Days (31 -> 1); F4 three guards won t3 (55) ending on A Hundred Days; F5 row 6 chair/hands/moth won t3 (54).
- Findings so far:
  (a) A card with one way to play (Put Up Bars, Duck, Hello, A Hundred Days, Surprise! on the last loose thing) cannot be played by click: a click outlines it and previews, a second click or a click on the cage/thing does nothing. Only a drag (or Enter) plays it. Tip says only "PLAY DUCK" with no how. Fight 1 turn 1, shots 007-009, 021-022. A mouse-only first-timer can play Surprise! and nothing else. (same as looker-screen (j))
  (b) Nan is named cold: the trophy page "NAN HAS KEPT THESE FOR SIXTY YEARS. TAKE ONE:" comes before the scene that says "This is Nan" and ends "I've kept these for sixty years. Take one." (shots 027-030): the offer is made before it is set up.
  (c) END TURN's tip says "The cell takes every bar" when the Old Padlock makes the first door take only what it needs (F2: 12 bars, push 4, 8 left; F5: 6, push 3, 3 left). The page says a different thing than the step does.
  (d) The Tenant: caption "This man's been in his cell for eleven years. He's reading the paper" and close "I've shut his door for him, and he waved." over a fight of one Hall Moth (shots 043, 047). No man drawn.
  (e) Caught things are drawn inconsistently: moths lying flat where they stood (F2), guards shrunk at their homes (F4), hands in the drain, only the chair in a cell box (F5). A first-timer reads a flat moth as dead. No "100 days" shown anywhere after A Hundred Days.
  (f) A Hundred Days ending a fight cuts to the reward page within 400 ms: nothing of the cell or its 100 days seen (shots 058-059).
  (g) Two caged things' intent chips overlap over the cage at 1280: "✸13 |x| ✸13 |x|2", the first's cut count hidden (shot 053).
  (h) Map cells' tip says the days are "for the video, and changes nothing in a fight" (LN207's kind of line, said of the days).
  (i) Shop words met cold: "A dare you win pays twice" (Double or Nothing), "A cell of two classes or more pays double" (Mixed Bag); no dare or class seen yet.
- Late notes re-read 17:40Z: 121 rows, LN6..LN390, none new.
- 18:25Z Run 1 WON (Regular 1280x720) at 8/70: Hard fight 7D two rat swarms won t3 (41) -> trophy Crowd Pleaser, Double Take; auto-travel D7 -> B8 (chair + 2 moths; caption names a coat rack), held the door for 2 to win; auto-travel -> A9 rats + moth won t2; row 10 Cell Nine (rats, hands, moth; Ruth "The Counting Man. Do not hide from it.") won t2 (34); Rest: slept +21 (55); boss The Counting Man + 2 moths: t1 caged a moth, t2 Found You! + Double Take 11 -> 45, t3 to 70/68 and held the door for 38 -> 8/70. Act close (Keter cold), "YOU WON THE RUN! LOCKED UP: 26, IN 20 CELLS".
- More findings:
  (j) After a won run the cover's main control is CONTINUE ("Go back to your saved run, where you left it") and it replays the ending scene and back to the cover, for ever (shots 117-119).
  (k) Double Take on the boss, Jump Scare, Surprise!: every card is click-dead whenever one loose thing is left (the boss turn): only drag (shot 110). Same as (a), worst on the boss.
  (l) Auto-travel: three times a stop with one way on took me into the next page with no map seen (Unknown -> Shop; Hard 7D -> fight 8B; 8B -> 9A). The page never says "you go on to ...".
  (m) Big noise (Air Horn's text) and dares (two trophies, a shop trophy) are named and never seen on any screen in a whole act; classes ("a cell of two classes") never explained.
  (n) Row 11: four Rest stops side by side, all one kind, all leading to the boss: a choice of four that are the same.
  (o) "YOU SLEPT. GO ON." is a whole-page button with no control drawn; nothing says click.
- LN185(3) AFTER the run (tooltips read in play):
  - bars: clear. Plate tip "Bar cards put them up. If they cover the push, the door shuts on everything in your cage for free; short, you pay health for each bar missing or the cage bursts." Want more: to cover a bigger push (the boss pushes 23).
  - Fright: clear. "Fright 0 of 8. Your scares and your noise fill it. Full, it runs into your cage". Past the nerve: "+4 ... It pushes harder for it ... Duck takes it off." Want it to exactly the nerve, not past.
  - Hype: the word is clear ("the cards that name it turn it into Fright, bars or Block") but in a whole act I held no card that names it (only Megaphone, in the shop). Turn It Up gave me 3 Hype in four fights; it never did anything. Want higher: only with a card I never had.
  - the pot: not in this build. No card, count or word of it anywhere.
  - the days on the door: only on the map's LOCKED UP panel: "You chalk a day on its door for each row of the plan you climb. It's for the video, and changes nothing in a fight." A Hundred Days writes 100 on a door. I can say what raises it; I have no reason to want it higher, and the page says so.
- Late notes re-read 18:25Z: 121 rows, LN6..LN390, none new.
- 18:50Z Run 2 (Hard 1024x768): fight 1 two guards won t4 (50/70) with a deliberate burst on t3 (guard out at 7/14 Cornered 1, caged t4: no lock, LN152 holds); Buffering card reads plainly; fallen body tip "Corporal Hardy, Night Shift. They liked 4 of your videos and were not a subscriber."; close line "That's two guards in one cell" after two doors (LOCKED UP shows two cells of 1); fight 2 the Tenant again (man/moth) won t2; Cool Down spent 3 Hype for 9 Block. Resize sweep 1100/1280/1440/1920/1180 on a fight page: only the stage's idle moved (2-3% of pixels, all inside the stage).
- Sources: click-dead card = client/fight.tsx 1135 `ActionButton keyboardOnly` + shell Button.tsx (event.detail !== 0); Padlock tip = client/cage.tsx 438, 498, index.tsx 71; days line = client/grid.tsx 1007; Nan = content/index.ts 224 + bible/story.ts 175; Tenant = bible/story.ts 242; close lines = bible/story.ts 162, 282; Continue = client/cover.tsx 33 + shell Title.tsx.
- Browser closed 18:55Z (slot released), play server stopped. Both run logs replay: 30 and 142 decisions, 0 refused.
- Report written: run/results/T7/r10/p1/looker-first-timer.md. Late notes re-read before finishing: 121 rows, LN6..LN390, none new.
