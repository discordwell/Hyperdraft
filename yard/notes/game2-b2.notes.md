# game2-b2: batch B2, ten cases by hand

**Goal.** Finish encounter v2 as a game for ten Act 1 cases: Night Court, Fulton Street at Dawn, the Jungle under the Viaduct, Closing Time at the Anchor, the Ashworth Study, Chalk on the Water Tower, the Gray Homburg, A Clean Pair of Hands, Ninth Street Shakedown, Sorkin Writes Everything Down. Each written by hand from encounter-v2 6.6 in the pattern of the five proof cases, played in the text game as an expert cracking and fighting through, and measured expert first.

Labels: measured, inferred, guess.

## Progress

- (start) Read worker.md, BRIEF 1.4/5.2-5.4, rulings 1-15, encounter-v2 2-4 and 6, audit 5.2, core2-check, act1-rulings.
- Base at 0e907705: typecheck clean; test 162 files, 2927 passed, 1 expected fail (measured).
- Plates read (main line art-runs/yard-noir/final/B): the Water Tower plate now exists (tower 0.18-0.50 with the chalk mark on a leg at 0.29, yard office 0.6-0.88 top right, fence 0.55-1.0); the Ashworth study has no writing desk (window left, fireplace centre, bookcase right); Sorkin's ticket drawers 0.43-0.74 and desk 0.20-0.51; the morgue's coat at the slab's right end 0.62-0.75, coal hatch bottom left; the warehouse's open crate of mirrors at top right 0.78-0.97, padlocked door at left; the Narrows' door 0.51-0.73.

## Design (before building)

Constraints found by reading the lints and enemies (inferred, then measured by the lints):
- Lint 8's ceiling for a wave alone is 12. A Goon's Grab puts Exposed on you, so a Goon beside any hitter of 4 or more reaches 13 to 15 (Goon+Pickpocket 7+6 on the turn after a grab, Goon+Mugger 7+6, Goon+bull 8+5). Two Goons 14, two bulls 16. So encounter v2's "Goon and a Pickpocket" (Night Court, Ninth Street), "Yard Bull and a Goon" (Water Tower), "two Goons" (the Anchor) and "two Yard Bulls" (the Jungle) all break lint 8 as written. Pairs that fit: two Muggers (0, 8, 8), bull and Mugger (0, 12, 4: the clubs and swings line up on their second turn), two Ragpickers (10, 0, 10), Mack and Mugger (5, 4, 9), Mugger and Pickpocket (4, 4, 8).
- Lint 16: the Jungle Buzzard opens with Swig and the Yard Bull with Lantern Up, so a first wave of only those is quiet on enemy turn 1. Changing either enemy breaks a B4 street case's band (Coffee in the Jungle, the Paddy Wagon, the Ragman's Cart), so each case gets a first-wave partner who acts on turn 1 instead.
- The fire_unanswered Goon cannot share a wave with a bull (13+) nor join the first wave (9+), so it is its own wave with no turn, between the two bulls.
- An enemy speaker is named by its type ("Goon"), so Haller's opening needs a speaker by cast: a small core change (Speaker gains `cast`).

## Step 1 done: 713596f3 (the ten cases, staged)

Gates at 713596f3 (measured): typecheck clean; test 163 files, 2957 passed, 1 expected fail; lint 20 passed; wiki:check all ok (58 of 58 examples, 166 of 184 rules covered, manual 11,809 words); client:build ok.

What each case is now (spots are shares of the plate's width; L = lint-driven change from encounter v2 6.6, D = a departure for the scene):
- **Night Court**: opening, the desk sergeant (voice). June at 0.34 behind the rail, gone in beat 2. Nightbird + Pickpocket; the Nightbird whistles Leon in and Whistles Again on her third action (a Mack only if none stands). In order: June's story 3 lens/lips (0.26 lips), Out before the lawyer 3 boot/book (0.10 force). Last wave [4,5]: the lawyer's man (Mugger) + Pickpocket (L: Goon+Pickpocket shows 13).
- **Fulton Street**: opening, Augie. Pickpocket + Mugger. In order: Which one has it 2 lens/lips (0.22 lens), Corner him 3 boot/key (0.36 jab), What Dot took 2 lips/book (0.30 lips). Last wave [4,5]: two Muggers, larger than the first.
- **The Jungle**: opening, Old Tuesday (at 0.06). Buzzard + the road kid (Pickpocket; L: lint 16). Not a bull 2 lips (0.30 lips) sends both off; the room clears and bull 1 comes through the arch at once. Beat 2 together, Tuesday's line "Hers is the third roll from the fire.": Dot's bedroll 2 lens/book (0.18 lens), Out past the bulls 3 lips/key (0.36 lips; D: renamed from Out before dark). Waves: bull (cleared), Goon with fire_unanswered (cleared), bull [4,5] (L: two bulls at once show 16).
- **The Anchor**: opening, Haller (a cast speaker, new in core). Haller alone. In order: Corner Haller (Defeat Haller, or 3 boot/lips; 0.46 jab), Who wants the letter 3 boot/lips (0.40 lips). Last wave [4,5]: two stevedores (Muggers; L: two Goons show 14).
- **The Ashworth Study**: opening, the housekeeper (voice). Butler + the footman (Goon). The Butler: Feeds the Fire, Turns Down the Lamps (Advance 1 and Rewrite the search to 4 of lens), then Feeds (D: the room did it on turn 2). Meter 4. In order: Search the study 4 lens/key (0.26 lens), The locked cabinet 2 key on the reverse shot (0.14 key; D: the plate has no desk). Last wave [4,5]: the Alderman's driver (Mugger, harder than the footman).
- **The Water Tower**: own plate. Opening, the brakeman (voice). The gate bull (Yard Bull) + Ragpicker (L: lint 16). In order: The mark, by matchlight 3 lens/book (0.30 lens), Over the fence (Defeat the gate bull, or 3 boot/key) on the reverse shot (0.30 force). Last wave [4,5] from the yard office: Yard Bull + the yard boss (Mugger; L: bull+Goon shows 13); their club and swing line up for 12.
- **The Gray Homburg**: beat 1 on the Narrows mirrored (the padlock, 0.36 key), then the warehouse mirrored: The crates 3 lens/book (0.16 lens), The bill of lading 2 book (0.24 book; D: no one to talk to). Rats 1 a turn up to 4. Last wave [4,5] by the warehouse door: the Packard's driver (Goon).
- **A Clean Pair of Hands**: morgue mirrored. Opening, Doc (voice). Ragpicker; a second by the coal hatch on turn 2; last wave two more [4,5] (hooks together for 10). In order: The coat lining 2 lens (0.30), Who he was 4 lips/book (0.20 book). Hint now lens.
- **Ninth Street**: own plate. Mugger + Pickpocket. In order: What they took 2 boot/lens (0.24 lens; D: lens or boot keeps the hint boot), Run them off 4 boot/lips (0.34 jab). Last wave [4,5]: their collector (Mack) + a Mugger, waiting by the pole at 0.93 (L: Goon+Pickpocket shows 13).
- **Sorkin**: pawnshop mirrored. Opening, Sorkin (at 0.54). Ragpicker + the runner (meter 3); a Pickpocket on turn 2; last wave two Ragpickers [4,5]. In order: Twenty-eight years of tickets 3 book (0.30 book), The silver buyer 3 lens/book (0.36 lens).

Readers migrated: lints lists, act1-enemies-spine, act1-leads (stated incomings, boards, hints), content (6.4, 6.5, the docks route, the midpoint's Goon), query, verify samples/break, verify-4a enemy sentences, upgrades (kept the Ashworth meter at 4 so Cold Feet's and Beat Him to It's upgrades still differ: at 3 they never did, measured by lint 13), protocol onfill and the study screen, sim leaf/new-content arms (stated on the Jungle they were written on), sim drunk tests (on a stated old Ninth Street), sim waves coin test, wiki examples (both-and-pocket, optional-rival-rewrite, spent-and-paired, spend-limit-this-turn, fill-and-wild-books, on-fill-and-swap, cast-names, rival-defeated, rival-meter-fills), wiki case tests, the client's cast table and the viaduct fixture, the seed 18 hand run (re-recorded; still meets every check).

## Step 2 done: 9b75fc93 (measured, reshaped, a narration defect fixed)

### The plays in the text game (measured; scratch tools in the session scratchpad's `b2/`: play.ts replays typed commands, botplay.ts narrates the expert bot, fighter.ts fights through without spending)

Starts: Night Court and Fulton Street from the starter on day 1 (seeds 1, 2); the rest from expert runs' entering states (dev runs 1000010 to 1000052, day 6, 12 to 13 cards, 70 HP).
1. **Night Court, cracked by hand: 3 turns, 0 HP.** T1: two Jabs put the Nightbird down before her whistle (a decision: silence the caller or spend), Duck blocked the Jostle, Shot of Rye and Case File put 2 on June's story and held the book. T2: kept the Pickpocket alive (killing him brings the lawyer's men), June's story filled and "Next: Out before the lawyer." with the held book placed; "Not in the fight: June Lacey" gone from the screen. T3: the tell "then 1 Mugger and 1 Pickpocket come in at the end of the enemy turn"; a Jab closed it first.
2. **Night Court, fought through (fighter): passed on turn 6, 8 HP** (62 before the heal of 5). Killing the Pickpocket: "The room is cleared: more come in. The lawyer's man arrives (HP 26)." **Defect found**: the enemy turn said "Mugger: you take 4." while the screen listed "the lawyer's man 3". Fixed in protocol narrate.ts (an enemy's act is named as the screen names it) with a regression test on the Anchor's Haller.
3. **Fulton Street, cracked by hand: 3 turns, 0 HP.** Gumshoe + Snoop filled Which one has it and put the key on Corner him; T2 killed the Pickpocket and filled the corner; T3 Snoop's scry kept Case File on top for What Dot took. The tell "2 Muggers come in" showed on turn 3, closed before them.
4. **Fulton Street, fought through: passed on turn 9, 12 HP.** Four of the crew against the starter: the long way, as the model means.
5. **The Jungle, cracked by hand: 3 turns, 8 HP.** T1 talked in with Get Under His Skin+ and Cheap Shot+'s wild: "Not a bull is filled. Jungle Buzzard 1 flees. The road kid 2 flees. The room is cleared: more come in. Yard Bull 3 arrives (HP 16). Next: Dot's bedroll + Out past the bulls. Old Tuesday: “Hers is the third roll from the fire.”" T2 put the bull at 3 HP and took his Club 8 (kept him up: killing him brings the second bull), filling the bedroll; T3 closed. Decision on most turns: when to talk in, whether to finish the bull.
6. **The Jungle, fought through: passed on turn 7, 7 HP.** The bulls' Lantern Up every other turn makes it a slow grind; the second bull came on turn 5 by its own turn ("More come in. Yard Bull 4 arrives").
7. **The Anchor, expert bot: closed in 1 turn** before the reshaping: Rough Up+ and Jab+ put Haller down ("Corner Haller is filled ... The room is cleared: more come in. Mugger 2 arrives"), and Shot of Rye + Bar Brawl+ asked his friends at once. This is the "over in a turn before anything has happened" the task names; measured at 21% of expert fights, fixed by Who wants the letter asking 4 (now 6%).
8. **The Anchor, fought through: passed on turn 4, 8 HP**, *letter_found* set.
9. **The Ashworth Study, expert bot: 3 turns, 0 HP.** The Butler's turn-2 intent "Turns Down the Lamps: Advance 1 and Rewrite step 1 to 4 of lens"; the search filled first, so the Rewrite did nothing (rule 45); "Next: The locked cabinet. The picture changes."; the cufflink taken optional-first.
10. **The Ashworth Study, fought through: passed on turn 5, 0 HP**; "Search the study is Rewritten to 4 of lens." when the lamps went down; *letter_found* set (the Butler died before the meter filled).
11. **The Water Tower, expert bot: 2 turns, 0 HP** (after the mark went to 4): the Ragpicker and then the gate bull put down, which brought the yard bull and the yard boss at once; the mark filled, "Next: Over the fence. The picture changes. Over the fence is filled. Case closed on turn 2." The last wave came and never acted.
12. **The Water Tower, fought through: passed on turn 7, 7 HP.**
13. **The Gray Homburg, expert bot: closed on turn 4**; "Next: The crates. The picture changes."; rats one a turn; the driver came on turn 4 as told.
14. **The Gray Homburg, fought through: not finished in 15 turns** (the fighter kills the weakest, a rat, every turn while the Scene refills them): as the wine cellar's, the fight path wants a sweep.
15. **A Clean Pair of Hands, expert bot: 3 turns, 5 HP**, *joe_named*; the tell "2 Ragpickers come in" on turn 3, closed first. Fought through: passed on turn 5, 5 HP (the heal capped at 70).
16. **Ninth Street, expert bot: 3 turns, 0 HP.** Fought through: passed on turn 6, 8 HP ("Their collector arrives (HP 12). Mugger 4 arrives").
17. **Sorkin, expert bot: 3 turns, 0 HP**; the runner killed on turn 1, so the meter never moved. Fought through: passed on turn 7, 14 HP, *sorkin_tickets* set, no *ragman_warned*.

Against cracking, the fight path cost more HP in six of the nine finished, the same in two (the study, the Clean Pair) and less in one (the Jungle, where the crack took the bull's Club on purpose), and it took 4 to 9 turns against 1 to 4 (these are single plays, so read them as the logs, not as rates). Read as a player, the logs say what the screen said: every tell came on the turn it showed, every on-fill did what its line said, every "The picture changes." fell on a beat with a new place. Not narrated (as B1 found): a bystander leaving, Augie's spot and pose.

### Numbers (measured; tables in `game2-b2.fights.txt`)

Expert, 200 fights each (turns median / one-turn %; HP clean(0-1) %, median, mean, P90, 11+ %; deaths 0 everywhere):
- Night Court 3 / 0; 85, 0, 0.6, 4, 0. Fulton 3 / 0; 63, 0, 1.3, 4, 0. The Jungle 3 / 1; 87, 0, 0.6, 3, 0. The Anchor 4 / 6; 69, 0, 1.3, 5, 0. The Ashworth Study 3 / 0; 83, 0, 0.7, 3, 0. The Water Tower 3 / 2; 76, 0, 1.0, 3, 0. The Gray Homburg 4 / 0; 67, 1, 1.2, 3, 0. A Clean Pair 3 / 0; 55, 0, 2.3, 5, 1. Ninth Street 3 / 0; 77, 0, 0.8, 4, 0. Sorkin 4 / 0; 65, 0, 1.8, 5, 2.
- Damage by source is the cases' own: the Ragpicker's Hook in Clean Pair and Sorkin, the Mugger's Swing in Fulton, the Goon's Punch in the Anchor and the study, the Yard Bull's Club in the Jungle, the rats in the Gray Homburg. Later waves cost the expert little (0 to 2.2 HP a fight), since he closes before most of them come: the last wave came in 6 to 46% of fights, mostly pulled by a cleared room.
- Cracked against passed: the expert passes 0 to 8% (Ashworth 16 of 200, Sorkin 13, Clean Pair 10, the Jungle 9).
- Lethal left standing at 11 to 73% of turn ends (the Anchor 73%: Haller kept up while the corner is talked, since putting him down brings his friends). Ruling 9 set 15% as the line to look again; it is over in every case but Fulton. Inferred, as core2-check found: it measures one-at-a-time staging, and here it is also the right play (keeping the last one up holds the next wave off).
- Mid minus expert on the same starts, HP: +0.9 to +2.0 a fight, every interval above 0. Careless (its own runs' starts): means 2.2 to 4.2, P90 5 to 10. Skill pays in every case.
- Reshaping, paired on the same starts (after minus before, expert): the Water Tower +0.90 turns [0.78, 1.02], one-turn 22% to 2%; the Anchor +0.95 [0.86, 1.04], 21% to 6%; the Gray Homburg +0.26 [0.15, 0.37], one-turn (all passes) 6% to 0%.

### What is off (reported, not sized)

1. **Ordinary cases cost the expert too little**: means 0.6 to 2.3 HP, P90 3 to 5, almost nothing at 11+, against the rulings' mean of about 4, P90 near 11 and 1 in 10 at 11+. The shape is there and the numbers are not: as a probe only, with every regular enemy's HP and hits doubled (model-pace's tough C), the same expert on the same starts lands at clean 13 to 44%, medians 3 to 7, means 3.4 to 8.3, P90 8 to 21 and 2 to 34% at 11+, with turns unchanged (medians 3 to 4) and no deaths. At that size the Clean Pair, the Water Tower and Sorkin are heavy (means 8.0 to 8.3) and the study, the Gray Homburg and Ninth Street light (3.4 to 4.5). The two tiers are the retuning's (encounter v2 decision 5).
2. **The cold opens cost nothing for the expert** (Night Court 0.6, Fulton 1.3 mean), as Spire's easy pool does; left at the starter's numbers on purpose.
3. **The last wave rarely touches the expert**, who closes in a median of 3 to 4 turns and keeps one enemy up so the cleared room does not pull it in: it comes in 6 to 46% of fights and costs 0 to 2.2 HP a fight. It is the tail for a slow hand, as the model means, and the fight path's end.
4. **Two fight paths are grinds**: the Gray Homburg's rats refill every turn (the scripted fighter never finished it), and the Jungle's bulls Lantern Up every other turn. Both as designed (a sweep deck passes the Homburg, as it passes the cellar), noted for the retuning.
5. **Lint 8's 12 for a wave alone shaped five last waves away from encounter v2** (above); with the Goon's Exposed, no wave can hold a Goon beside a 4-damage hitter.
6. **The Anchor still closes in one turn 6% of the time** (Haller is a 14-HP Goon on his own); a sturdier Haller is the retuning's.

## Final gates and commits

Gates at the last commit (measured): typecheck clean; test 163 files, 2958 passed, 1 expected fail; lint 20 passed; wiki:check all ok (184 rules, 166 covered, 58 of 58 examples, manual 11,809 words); client:build ok; `pnpm --filter @yard/wiki rules` unchanged (no rule's sentence changed).

- 713596f3 feat: the ten cases staged by hand; a speaker by cast; the fist ignores a wave its flags leave empty; every reader migrated; 28 behaviour tests (`content-noir/test/act1-b2-cases.test.ts`).
- 9b75fc93 fix: the mark asks 4, Who wants the letter 4, the Packard's driver a Mugger (measured one-turn closes); the text game names an acting enemy by its cast (regression test).
- (this commit) docs: these notes, `game2-b2.fights.txt`, a stale doc comment.

Departures from encounter v2 6.6, each in the code's comments: the Goon pairs and the Jungle's two bulls at once (lint 8's 12 for a wave alone); the road kid and the Ragpicker in two first waves (lint 16); the Butler's lamps (no turn count); *Out past the bulls*, *the locked cabinet*, Ninth Street's lens or boot, the Gray Homburg's book-only bill (the scene, the hint); the mark at 4, Who wants the letter at 4, a Mugger driver (measured).

Wider checks at bda3033d (measured): `pnpm sim 1500 100` 0 problems; rule 129's probe at `YARD_PROBE_SEEDS=40` and the hidden-information twins at `YARD_TWIN_SEEDS=10 YARD_TWIN_ENCOUNTERS=200` pass.
