# value lane: notes
- 06:38 plain value.ts committed (f4947aab0), told on the board.
- The search in packages/sim is the players' lead's (origin/players/moves). Until his change lands I run with an UNCOMMITTED overlay in my worktree
  (packages/sim/src/model.ts, turn-search.ts: `how` passed on, acts searched, enc.mech in the keys), kept as ~/coordinator/value-search-overlay.patch. Never commit it.
- players/: nothing outside players/ imports decks/record/measures; package tools read only games/<id>/players/{run-policy,search,strategy}.json and census.ts, which Pelagic has not.

## 07:30, second entry (after the merge of pelagic/engine)
- Design of the value: leaf = health she is likely to end the fight with, from a rough playout of the rest (value.ts `playedOut`, 10 turns, three prices of damage, best taken, mean of two "lots" so that small gains do not tip it), plus a small plain sum of what lies on the floor. What a card does is learned by playing it once on the real engine in a middling fight (mechanics/fall/middling.ts, new, mine): no card names, no table of verbs.
- Tools: ~/coordinator/value-on-worker.sh "<cmd>" runs on the worker with my uncommitted diff; players/cal.ts (scratch) = 9 pairs, N fights each, 6 processes, sum of 720; /tmp/mono.ts = does +1 power, +1 source, -1 health of the hunter raise the value, over 46 real positions.
- Plain value, old search, Hard, starter, n=30, all won: stragglers 79.0, threads 78.0, fangs 79.5, long 69.1, shark 60.4, biggest 70.0, boss-1 42.9 (+-1.3). Act 2 n=12: bones fangtooth 62.1 red 70.5 giant 38.4 boss-2 11/12 48.5; rise fangtooth 55.7 red 64.4 giant 11/12 23.8 boss-2 38.4.
- cal 5 with the first good value 601 of 720 (starter boss-1 61.6, shark 73.2).
- Smoothing: the playout was not monotone (+1 source lowered it by up to 8.5 in 18% of positions); two lots and 0.3 of the plain sum bring it to 10% and 3.

## 07:35
- Value committed (f4207fd6e). Constants: HAD .75, PER_TURN 1, PATIENCE .4, COUNTED .3, two LOTS. cal 6: 609 of 720, all 54 won (without the smoothing 601, with a hungrier rough fight 588: all within noise; the smooth one kept).
- One decision may cost 15,000 steps (was 50,000): a wide floor in Act 2 took minutes a fight.
- Measures queued on the worker, results in ~/results/v-*.json there: hard-1, hard-3, reg-1, reg-3, builds, act2.
- Watched: r1 starter/a1-shark 21 (73 left), r2 rise/a2-fangtooth 22 (76 left), r3 starter/boss-3 31 (won, 41 left).

## 07:58
- Carmine's second body is in the value (30c0892ec): the rough fight goes on into it, the kin flee, none comes after; `fallProgress` is halved over the two bodies so that it never falls. Rise won seeds 31 and 32 against him with it (80 to 2, 80 to 11); without it it lost both.
- 6,000 steps a decision (5ddc2b429): rise/bones against boss-2 end where they did with 15,000.
- All 876 tests of games/pelagic pass. Running: w-hard-3, w-reg-1, w-reg-3, w-act2, w-builds, w-hard-2.
- Starter, Hard, Act 1, n=16 each (07:39, before the second body): all won; stragglers 79.8, threads 79.8, fangs 79.7, long 77.9, shark 64.6 +-2.8, biggest 77.3, boss-1 51.7 +-1.7.

## 08:00 to 09:15, the hunts' numbers (I own content/foes.ts now)
- The search in packages/sim is the players' lead's; mine is gone. The value stays mine.
- Frenzy: every strike of a frenzied hunter goes Through (`frenzied` in content/foes.ts). Table value-tables/1-through.txt.
- Numbers: value-tables/2-fit2..fit4.txt are the steps, 2-hunts.txt the last. The pattern: two light strikes on most turns from turn 2, the second small; a heavy one with a small one beside it; so there is one strike more than she has guards.
- The rules' tests now play against a hunter of their own (test/helpers/water.ts HUNTS: lone, twice, eater), so tuning breaks none. pack.test.ts: hunters of at most 40 health in the walk, else a random player with a million health never ends a frenzied fight.
- players/decks.ts: a drafted deck of each build for Acts 2 and 3. measure.ts: `--deck first|drafted|late`, `+keepsake`, `:card>card`, `--keepsakes all`, `--shown` (her turns end on the orders the screen proposes).
- Swap runs: value-tables/4-swap.txt. Keepsakes: value-tables/3-keepsakes*.txt.
- Tools: /tmp/setf.py (rewrites a hunter's line), /tmp/p34.sh (one measured run on the worker, output in /tmp/<name>.txt, JSON in ~/results there).

## 09:15 to 10:30, real decks (read this first if you take over)
- players/run-decks.json: 36 decks out of 24 bold runs on 789fdb226, `--deck mid-1|end-1|mid-2|end-2|mid-3|end-3`. Make them anew after big changes (scripts in ~/coordinator/value-tools: snap.ts, mkdecks.py).
- Before (value-tables/5-bold-runs-1.txt): 17 of 24 won, Act 3 cost 2 a fight. What carries (6-what-carries.txt): the keepsakes (Long Legs 4 with, 40 without), then the drafted cards, then Coelacanth; practised cards hardly at all; the kit was worth 40 against the new Carmine.
- One keepsake on a starter deck in Act 1 (3-keepsakes-act1.txt): Barnacles saved 23 of 25, Loose Spine 18, ten more over 10.
- Numbers in short words: ~/coordinator/value-tools/real.py and n2.txt ("L6 L3 / H12gt L2 / ... fr ..."). Targets of the lead (09:50): Act 2 plain 8 to 12, hard 18 to 25, Glim 30; Act 3 plain 12 to 18, hard 25 to 30, Carmine 40 to 45 with the usual kit; under 15% of fights for nothing; plain fights at most 8 turns, bosses 12; bold wins about half.
- No keepsake may save more than a third of a boss fight; Hollow Stone's sentence is the owner's and stays as it is. List those that save under 2, do not mend them.
- First step pushed: 070135222.

## 10:50
- 49b0c7db0 pushed: hunters whose heavy strike a body stops whole, by act: Act 1 most; Act 2 Fangtooth, Cold Squid (turn 3), Giant Isopod; Act 3 frozen pack (turns 3 and 5), Shells (turn 5), Carmine (turn 3).
- Kit alone against Carmine (n=12 each, out2, cost 58 with none, half of the fights lost): unfed saves 32, pigs 18, first 11, freed 11, deserter 11, deserter-late 7, sparks 4. Smaller bodies are being tried (value-tools/kits.sh, kits.py ways A and B, /tmp/kits1.txt).
- One card more on Act 1 decks (n=12, noisy to 8): with Broadbill Bone Worm saves 21, Grenadier 18, Coelacanth 13, the other sixteen between -19 (Ventworm) and 5. To measure again with n=36.
- sim-runs refuses the policy table before pelagic/main a283ff782.
- Queue: kits1, then bold2 (24 bold runs on 49b0c7db0, /tmp/bold2-read.txt), then keepsakes in Acts 2 and 3.

## 11:20, the act's sum is the target (the lead agreed 11:18; it replaces 09:50's prices a fight)
- 24 bold runs on 49b0c7db0: 1 won (value-tables/7-bold-runs-2.txt); on 789fdb226: 17. Nothing heals inside an act for the bold player (rests only under 20% health), so an act's 7 to 9 fights share about 80 health; a sum of 62 in Act 1 already ends 4 to 8 of 24.
- Targets on live runs, Hard: Act 1 as it is; Act 2 plain 6, hard 10 to 11, Glim 16 to 18; Act 3 plain 5, hard 11, Carmine 28 in 9 to 12 turns on the usual kit. 9 to 14 of 24 bold runs won; a third of the lost runs in Act 3, Carmine the likeliest place there. Fights for nothing under 20%.
- NO new healing. When the collection comes in, passing a card heals 4: then the hunts get those 15 to 25 health an act back.
- Way back: value-tools/n7.txt. If it lands outside 9 to 14, interpolate between the states measured; a state to stand by is wanted by about 12:45 (first build for the owner about 13:00 UTC).
- Kit: unfed 1/3 Gulp 1, pigs two 1/2 Gulp 1, first two 1/1 without Gulp, freed and fed deserter 1/2 (value-tables/8-kit.txt).

## 11:38
- After that: keepsakes in Acts 2 and 3, those under 2, Coelacanth, Bone Worm, Grenadier.

## 11:55
- 48d5004ee (n9): 5 of 24 (value-tables/10-bold-runs-4.txt): Act 1 4 fell, Act 2 6 of 20, Act 3 9 of 14. Prices a fight were near the targets, so an act's sum must be nearer 50 to 55 than 62. Cost follows the turns: plain fights of Acts 2 and 3 cost 4 in 5 turns, 7 in 6, 13 in 7; hard ones 8 in 6, 14 in 7, 28 in 8.
- Running: n10.txt (5 to 10% less health in Acts 2 and 3, softer frenzy, Carmine 165 + 95), /tmp/bold5-read.txt, due about 12:12. pelagic/main 07d0ee45f is merged in.

## 12:11
- 3ed2065d0 (n10, pelagic/main merged): 9 of 24, sent to the lead as the first build's state; stop tuning wins. Table 11-bold-runs-5.txt.
- Running in one chain on the worker: /tmp/strong5-read.txt, fresh5-read.txt (bold, --from 24, seeds never tuned on), bones5-read.txt, rise5-read.txt (bold with --prefer of the cards whose first build is Bones or Rise, /tmp/builds.ts, copied to value-tools).
- Next: run-decks.json anew from bold5 and fresh5; keepsakes in Acts 2 and 3; those under 2; Coelacanth, Bone Worm, Grenadier. Open: plain fights that cost nothing, 22 to 34%.

## 12:23
- The lead: 3ed2065d0 is in the first build (pelagic/main adfd14cc4). Bones and Rise leaning are the players' lead's now. Next: plain fights that cost nothing (22, 34, 33%) under 20% with each act's sum and the wins as they are. Then the sha with the held-out seeds' number (fresh5) beside it. The second build (42 cards, collection, a pass heals 4) only when the lead says the branches are merged.
- value-tools/byturn.ts: health lost by turn of each hunt. On the heavy turns (3 and 5) almost nothing came: the heavy one is stopped whole and the light 2 beside it does nothing against a guard. n11.txt: the light one beside a heavy strike 4 or 5, turn 2 a little harder, 3 to 5% less health, softer frenzy. bold6 = 24 runs on it.
- Worker queue: strong5, fresh5 (on 5274ef2b9), bold6 (n11). Then /tmp/ks.sh (keepsakes and cards on the new run-decks.json).

## 12:35
- What the value knows of a card is learned in the second turn of the first hunt that brings kin (middling.ts: the Stragglers): change that turn's strikes and value.test.ts may fail by small margins. Left at L2 L2.

## 13:02
- the worker is the value lane's alone (`export WORKER=the worker` before the tools); release it (`touch RELEASE` in its home) when no run is left to do. w1 is crowded by tests.
- 8ad7d57d5 (n11, the free fights spread) is pushed but NOT to be merged before its numbers: fresh6 (dev --from 24) and bold6 (dev 0 to 23) on w2. fresh5 (the first build's hunts on the fresh seeds) runs on w1. ahead.test.ts passes on w2.

## 13:16, the lead's order now
- Fresh seeds only from now on (a block of seeds is used once for tuning): dev 0 to 23 tuned on; 24 to 47 seen by fresh5/fresh6; 24 to 71 first48 (the first link's hunts); 72 to 119 ease1 (n12); 120 to 143 bones12, rise12 (bold player that always takes cards whose first build is Bones or Rise).
- n11 (8ad7d57d5) is dropped: 3 of 24 on fresh seeds. The first link goes out on 3ed2065d0's hunts, called too hard on Hard.
- (n12 was never played; n13 took its place at 13:26, runs ease2, bones13, rise13: Act 1 with its boss and Act 3 eased by 10 to 13% of the health and 1 to 2 a strike, no Through in the plain hunts of Act 3)
- n12.txt on n10: Act 1 eased by a tenth of the health and 1 on the heavies (the lead: a bold player falls there under 1 in 10, its boss may take a run), Act 3 before Carmine a little. The second link has the pass that heals 4 (15 to 25 an act): leave room for it in Acts 2 and 3, not in Act 1.
- Then: why forced Bones and Rise decks fall (value-tools/why.ts; TREE=/tmp/first-tree/yard/ plays logs of an older build), then mend a handful of those builds' cards, commons first.

## 13:40
- first48 (3ed2065d0's hunts, 48 fresh seeds): 13 won, 27% (value-tables/14). n13 on the old base: 9 of the first 22 fresh seeds (15). d3d614280 = pelagic/screen 3fb2b9cb6 (collection, a pass heals 4, 41 cards) + n13: sent for the second link.
- value-tools/part.sh <name> <first seed place>: a set under way read in the order of its seeds (a place k is seed 1000003 + 7k), so that short lost runs do not weigh more.
- Runs on d3d614280: ease3 (places 120 to 167), bones14 and rise14 (168 to 191).

## 14:06, a mistake and its mend
- first48 and ease2 were NOT the hunts I named: both were 8ad7d57d5 (a killed run left cal.ts in w2's checkout, and my uncommitted changes then did not go on). The tables 14 and 15 are of 8ad7d57d5: 22 of 70 fresh runs won. Told to the lead.
- What stands on fresh seeds: d3d614280 8 of 24 (table 16; Act 1 1 fell, Act 2 10 of 23, Act 3 5 of 13); 8ad7d57d5 3 of 24 on places 24 to 47 (31% over 70).
- Now value-tools/runs.sh plays only a clean COMMIT, refuses otherwise, and names it in its table's first line; readruns.py and part.sh refuse a log of another build. value-on-worker.sh (single fights with what is uncommitted) puts the checkout back first and refuses when the hunts there are not those here. drop.sh takes my own sets off w2.
- The bot under a pass that pays 4 and 15: takes 2 cards a run and passes 13 (5 and 12 before). passzero (--run take=-4.5, as if the pass paid nothing) and takemore (--run take=4) on the seeds of ease3, d3d614280.
- Steps' lane: notes-steps.md, /tmp/steps/drafts.ts (random decks of a build, a ridge over the cards): use it with --build bones,rise. Vent is theirs.

## 14:20
- The pass (value-tables/17-pass.txt, d3d614280, the same 24 seeds): 2.2 cards taken a run 8 won, 4.9 taken (take=-4.5) 10, 11.4 taken (take=4) 9: not to be told apart. An average offered card is worth about a pass. Next: the policy table's take to -4.5 after n14; then the cards.

## 14:46
- 88c83a84c is the third link's (told; the lead has joined it to pelagic/screen). f4611f601 against d3d614280 on the same 24 fresh seeds (192 to 215): 9 won for 7, 2 won that the other lost and none the other way, 1.3 +-0.5 more fights a run; fell in Acts 1, 2, 3: 3, 5, 7 (table 19). Nothing further is eased.
- Bones forced (bones15, places 216 to 239, f4611f601): 8 of 24 won, 7 cards taken a run; same floor by turn as the free runs, 10 of its 16 losses in Act 2, 6 of them at Glim (table 20). So a forced Bones deck does not fall behind with my player on the eased Act 2.
- rise15 is PAUSED on w2 (kill -STOP on its node process; `pkill -CONT -f "^node packages/sim/bin/sim-runs.ts .*rise15-log"` lets it go on). drafts1 waits behind it.
- value-tools/swap.ts + swapread.py (needs numpy: /tmp/venv/np/bin/python): two copies each of two commons that share a build in the place of four starter cards. On w2 as ~/results/swap/a1-K.jsonl, a2-K.jsonl (225 fights each, K 0 to 2), of 88c83a84c. --steps 4 or --rarity rare for the lead's next question (step 4's 25 on pelagic/screen, the 29 rares on pelagic/steps 4ceff9b04).
- The lead wants a first list of the clear ones by about 15:20, and the lifted cards in the third link if they are ready.

## 15:26
- The commons against starter cards, whole (value-tables/21; 675 fights an act): worth nothing: Hatchetfish, Tripod Fish, Sinking, Undertow, Stir the Silt, Punch, Grab. Act 1 only: Light Up, Change Colour, Jet, Hot Light. Old Bones and Carry Stones save 1 in Act 1 and 3 in Act 2: under the average, not nothing (I had them among the nine at 14:56 on fewer fights).
- lifts.ts, two ways each on the same decks and seeds (Act 2 / Act 1, a copy): Hatchetfish 2/2 -5.3 / -5.8 (for 1 mana as 2/1: +0.5 / -4.7). Tripod Fish 1/3 -4.1 / -2.9, 2/2 -12 / -17. Old Bones drawing a card -2.7 / -5.9, at 1 mana -2.0 / -1.8. Punch without the damage -4.1 / +1.0. Feel Around one card more -6 / +0.7. Grab, Carry Stones, Stir the Silt, Light Up: nothing told apart. SINKING AND UNDERTOW: no way helped (more cards drawn, 0 mana), though they were then cast twice as often.
- nudge.ts (random Bones and Rise decks, the bot made to like every cast of the card by 8 more): none gets cheaper for being cast: Sinking +1.1 +-2.1, Old Bones -0.9 +-1.3, Barrel Shrimp +1.3 +-0.7, Carve the Marrow +2.3 +-0.8, Down They Go +2.1 +-1.2, Cannonball +2.3 +-1.2, The Bones Rise 0; Undertow, Follow the Light, Argonaut, Octopus Squid no better either. So the bot does not leave them in its hand by mistake; to sink or lift one of her own costs more than it pays.
- In the code, uncommitted: Hatchetfish 2/2, Tripod Fish 1/3, tests with them. tries.ts runs on w2 now (Undertow, Sinking, Old Bones, more ways, in decks of their own build). Then rise15 goes on.
- Cold Squid and A Little Lamp (the players' lead, on da4a68b15): on f4611f601 they end 2 of 60 and 1 of 58 fights and cost 7.2 and 4.8, Teeth 0 of 54 and 5.4: they no longer stand out. d3d614280: 10.6 and 8.8.

## 15:48
- b1482fb57 sent for the third link: Undertow costs nothing (none.ts now), Sinking brings two fry, Hatchetfish 2/2, Tripod Fish 1/3 (reasons and numbers in the message; tries.ts and lifts.ts results in /tmp/tr.jsonl, tb.jsonl, ts.jsonl: Undertow free -6.2 +-3.2; Sinking one fry -2.7 +-0.9, two fry -5.0 +-1.6; Old Bones' ways +0.6 to +1.4 +-0.8 in Bones decks: left alone).
- On w2: swap-l (all 45 commons again on b1482fb57, seeds 5001 on, ~/results/swap-l), beside rise15 (going on again).
- Next: Stir the Silt, Punch, Grab; Act 2 of Light Up, Change Colour, Jet, Hot Light; then step 4's 25 cards and the 29 rares by the same script (--steps 4, --rarity rare). The bot inks rares it does not understand (steps' lane, notes-steps 14:42): read them with nudge.ts too.

## 16:05
- rise15 (f4611f601, places 216 to 239): 4 of 24; fell 2, 8 of 22, 10 of 14 by act (table 22). Its floor on turn 4 of Act 3: as many bodies as a free deck (5.1), 15.5/21.6 for 20.5/26.6; mana and hand the same. So Rise's payoffs are small. In whole runs it casts Undertow 0.07, Follow the Light 0.07, Argonaut 0.11, False Bottom 0.11, Octopus Squid 0.14 a fight and inks them two or three times as often. Told to the lead.
- Commons again on b1482fb57 (table 23): Sinking -2.2 / -8.0, Hatchetfish -2.1 / -6.9, Undertow +1.2 / -2.1, Tripod Fish +2.2 / -3.1.
- The third link (pelagic/main) has b1482fb57. pelagic/screen has steps 4 and 5 ON (STEPS_IN 2 to 5): merge it before measuring them.
- w2 now: job5 = ~/results/unc-a2.jsonl (uncommons of steps 2 and 3 for starter cards, Act 2, seeds 8001 on), tries-gulp.jsonl, tries-ink.jsonl (lifts of Stir the Silt, Punch, Grab, Light Up, Change Colour, Jet). drafts1 dropped (old cards).

## 16:46
- MY BOT DID NOT RISE: 44 rises in the 24 forced Rise runs. riser.ts: made to like each rise by 3 more, 80 random Rise decks cost 2.0 +-1.1 less (6 more: 1.1 +-1.5). Option in the build: --tuning mech.fall.likes.rise=3 (beeb4ed6f). mknudge.sh builds the tree the nudges run in.
- False Bottom (said before: "For the rest of the fight, when a follower joins, the hunter takes 1." / practised "... for each that joined this turn."): now also grows her biggest follower by 1 (069547872). Two copies in Rise decks: -9.1 +-2.1, with the rising bot -8.2 +-2.0. "Biggest grows 1 for each that joined this turn" -11.0 / -10.6; damage for each -3.1. Sea Lily growing herself -19: too much, left alone.
- Uncommons for starter cards, 204 fights only (/tmp/unc.jsonl, +-2.5): worst Same Again +6.4, Cannonball +4.8, Barreleye +4.0, Snapping Shrimp +3.5; best Herring Ball, Coelacanth, Orange Roughy, Bone Worm about -10.
- Being tried in decks of their own build (two copies): Punch "grows 1, then strikes now" -4.9 +-2.7; Grab at any foe -3.5 +-2.8 (tried as the biggest striking now); Stir the Silt one food more -3.8 +-2.0; Light Up drawing a card -10.5 +-4.1; Change Colour drawing a card -7.6 +-3.3; Jet 4 damage -8.3 +-3.2.
- Whole suites and measures on w2 only (the lead, 16:42); here single test files with --maxWorkers=2. Land on pelagic/screen by 17:10.

## 16:50 four commons with another sentence (58a7cc5b3)
What they said before, plain / practised, and what the tries showed (two copies in random Act 2 decks of their build, paired, health a fight):
- Light Up: "This turn, all followers have +1 power for each trick you have played, this one too." / "... for each card ...". Now also "Draw a card." -10.6 +-2.9 (41 pairs); one more power -2.1 +-1.8; cheaper by 1 +0.1.
- Change Colour: "Gain 1 mana of any colour, or 2 if you inked this turn." / "Gain 1 mana of any colour. When you ink, this comes back to your hand." Now "Gain 1 mana of any colour. If you inked this turn, gain 1 more and draw a card." / "... or 2 if you inked this turn. When you ink, this comes back". A card always: -10.5 +-3.0 on one set of seeds and -1.3 +-3.8 on another; the card after ink alone -3.3 +-2.5. I took the second: a free card that always replaces itself goes into every deck. 2 mana always: -0.3.
- Jet: 3 damage before, 4 now (both tiers). -4.9 +-1.8; at 1 Heat in place of 1 and 1 Heat -3.8 +-2.4.
- Stir the Silt: "Drop 1 food for each card you have played this turn, this one too." / "... played or drawn ...". Now also "Your biggest follower gulps 2." -3.4 +-2.1; one food more and gulps 3 -6.5 +-3.0; one food more alone +0.9 +-1.1 (the -3.8 of the first set did not come again).
Settle and Hot Light: being tried on w2 (tries-settle, tries-vent).

## 17:36 Act 1 for the player by looks (93a263b51, landed as ea3e544a8)
- Tools: mkfoes.sh <commit> (tree /tmp/foes-tree here and on w2, whose foes take what FOES says), act1.ts (whole Act 1s by looks or bold, several ways on the same seeds), act1read.py. Files /tmp/a1, w2 ~/results/a1.
- As it was (ecad85755), Hard, seeds 1-400: 110 past Act 1. Plain fights cost 15.2, hard 21.7, Broadbill 28.3. Six tenths of a plain fight's cost fell on frenzied turns (from turn 6; its fights last 7.3 turns, it tells 2.4 to guard and 1 to strike). Turn 2 took 2.3 to 4.6, turn 3 0.5.
- Ways, seeds 1-200 (55 past): one strike on turn 2 in place of two 51; frenzy a turn later 101; frenzy of two strikes 76; a seventh less health 76. Seeds 201-400 (55): later in all six 111, in the plain three alone 83.
- After (all six): plain 9.7, hard 14, Broadbill 31 to the looks player: inside the aims at the head of foes.ts.
- The bold player, 24 seeds: 23 past for 21; plain fights cost 1.7 for 3.9 and are free 59% for 40%, hard 2.7 for 6.6. Lowest on the way 61 for 50. So whoever knows pays less still.
- Settle on w2 (45 pairs): a card always -7.0 +-3.6, the other ways about -3 +-3. Hot Light: nothing helps (-0.7, +0.2). Cannonball in Vent decks: nothing (cheap -1.2 +-1.2).

## 17:55 Act 1 on the new deal (d53258c74): the bite for who knows, not for who looks
Ways of act1.sh (w2, /tmp/a1/s1-*, s2-*), looks 200 runs from seed 401, bold 24 from 2000001. Cost of a plain / a hard fight; past Act 1:
- as landed: looks 57%, 9.6 / 15.1; bold 2.1 (60% free) / 4.4 (44% free).
- a strike more every turn from 3 on: looks 18%, 19.6 / 25.7; bold 7.1 (20% free) / 11.8 (5% free).
- a kin a turn sooner: looks 42%, 12.9 / 19.2; bold 3.4 (47%) / 7.5 (30%). A sooner kin alone does next to nothing in Stragglers and Threads; the rise is the strikes given to Fangs and the Shark.
- Whatever bites the bold costs the looks player about twice as much, except a third strike on turn 4 (Fangs: bold +2.8, looks +3.3; the Shark on turn 6 +3.0 and +2.2). On turn 3 it is 1 to 2.5.
- So next: the third strike on turn 4 (hard: 4 and 6) alone, with a frenzy of two strikes, with the frenzy a turn later still.
- 18:09, same seeds: a third strike on turn 4 (hard: 4 and 6): looks 43%, 12.8 / 20.8; bold 3.3 (40% free) / 8.9 (12% free). With a frenzy of two strikes: looks 52%, 10.7 / 18.3; bold 2.9 (51%) / 6.7 (20%). With the frenzy at turn 8 and 9: looks 57%, 9.5 / 17.0; bold 2.6 (58%) / 5.8 (25%).
- The bold bot's search IS the trunk's present one: a167d8d9e, 581a83b79, 3c02d38ef, 6e404d104 are all in ecad85755 and d53258c74.
- Running s3: three strikes on turns 4 and 5 (hard: 4, 5, 6) with each of those reliefs.
- Next lot, Rise (the lead: more turns on which a rise is possible, no more strength): tries.ts has giant_larvacean, feather_star, bomber_worm and moray with Rise, some with 1 less body or cost.
- 18:23, same seeds: three strikes on turns 4 and 5 (hard 4, 5, 6): with a frenzy of two, looks 36%, bold 4.0 (41% free) / 7.9 (20%); with the frenzy at 8 and 9, looks 44%, bold 3.8 (43%) / 7.9 (25%).
- WHERE THE FREE FIGHTS ARE: the bold bot pays 4.2 at stop 1 (8% free), 2.1 at stop 2, 2.6 at 3 to 5 and 0.9 at 6 to 11 (80% free): the same three hunts meet a deck that has grown. So a hunt with more bite belongs late in the act (core's map rules have `caseRows`: the lowest row a case may stand on), not in the first three stops. Running s4: late hunts from stop 5 with a strike more each turn from 3 on.
- The bosses are another lane's from 18:20 (workflow bosses): boss-1, boss-2, boss-3 not to be touched.

## How to measure live runs (for the bosses' builder)
All in ~/coordinator/value-tools; whole measures go to w2 (mine) or w1, never to the shared machine.
1. One fight, a fixed deck: in yard/, `node games/pelagic/players/measure.ts --deck late --fight boss-3 --n 40 --procs 6` (the searching bot; health it costs, wins, turns; `--deck` names stand in players/decks.ts).
3. Two builds against each other: the same seeds for both and `pair.py`; about 24 runs tell 10 health of a boss, no less.
4. A whole act with foes tried without a commit: `mkfoes.sh <commit>`, then `act1.sh <name> <ways.json> 200 401 24 2000001`; ways.json lays turns, health and frenzy over a hunter ("boss-1": {"turns": "G1 | L4 L2 | ..."}); `act1read.py /tmp/a1/<name>-bold.jsonl --short`.
5. Which turn took what: `byturn.ts <log dir>` on whole runs, or act1read.py without --short.

## 18:46 Act 1, the setting that holds (b2e6381ff)
- Three strikes on turns 4 and 5 (hard 4, 5, 6), the frenzy on turn 8 (hard 9) and of two strikes. Fresh seeds: looks 143 of 300 past Act 1 (48%; 175, 58%, with what was landed at 17:39), 11.1 / 19.4 a fight; bold 24 from 2000101: 3.0 (51% free) / 7.0 (19% free), before 1.9 (67%) / 3.5 (40%).
- Tried and left: hunts with more bite only from stop 5 on (looks 38%, bold 3.5): no better than the same bite all through, so `caseRows` is no way out.
- The aims (bold 4 to 6 and a third free, looks 45 to 60) cannot both be had by numbers of today's three: 1 health more for the bold in a plain fight costs about 10 looks players of 100.
- RISE is another lane's from 18:45 (~/wt/rise). For it: tries.ts has giant_larvacean, feather_star, bomber_worm and moray with Rise, --likes 3 makes the bot like a rise, and it counts the turns on which a rise was possible; never run on more than two fights.

## 19:02 Coelacanth, and what is under way on w2
- Coelacanth said before: "When four followers have sunk in a fight, it joins free, from wherever it is." / practised "Each time four followers have sunk in a fight, it joins free, from wherever it is, or a copy does." Now (f1603b4bf, not landed until measured): "For every four followers that sink in a fight, one Coelacanth joins free, from wherever it is." / practised "For every three ...". The rule: joinfree(me,n) lets one of a name join for each n.
- strong.sh <name> <place> <runs> (30 Hard runs of the players' strongest on 152a02963, places 240 to 269, rows ~/results/strong/hard30.jsonl), strongread.py, holdread.py (which cards decks hold). That player is `--bot p4 --max-steps 50000 --probes 1 --distinct 1`, not my bold bot.
- Queued behind it: coel.ts (none to three copies, rule before and after; coelread.py), then tries of Grab at any foe (cost 1, cost 2, cost 2 and a card), Punch (grows 1), Cannonball (twice, two fry, home, draw, food) in ~/results/tries-gp.jsonl and tries-cb.jsonl.

## 19:28 Coelacanth landed (862b9103e)
- coel1 (decks end-1, a2-first-teeth, a2-red, a2-first-cold, a2-fangtooth, 60 paired, seeds from 3100): none 22.3; one 16.3 before, 14.3 now (-2.0 +-1.1: a copy that sank comes back at the eighth); two 7.8, 11.2 (+3.4 +-0.9); three 4.8, 11.6 (+6.8 +-1.1). coel2 (end-2 decks, Act 3) running.
- CORRECTION: the players' strongest is bounded by steps (--max-steps 50000), not by the clock: load on the worker makes it slower and changes no result. (I had written that it is clock-based.)
- hard30: places 240 to 254 on w2 (hard30.jsonl), 255 to 269 on w4 (hard30b.jsonl); /tmp/a1/watch30.sh ends the w2 run at its 15 and joins both to /tmp/hard30.jsonl.
- strong.sh takes P='--prefer x ...' to force the strongest player's hand.
- VENT (the lead, 19:19): why does a forced Vent deck lose: 2 of 13 (Bones 8 of 17, free 23 of 29 on cef0a348d)? Ends in Act 1 2, Act 2 6, Act 3 3, no one fight. Queued on w2 in /tmp/a1/gjob.sh: the five drafted decks in Act 2's and the five -late decks in Act 3's fights; ventB (the strongest player, only the six cards that carry Vent forced, places 240 to 254, to hold against hard30's same places); then grab, punch, cannonball; then ventA (every Vent card forced). Players bring the followers that stood by turn at about 19:45. No Vent card is changed before a line to the lead.

## 19:56 Coelacanth in Act 3 too; Vent handed on
- coel2 (end-2 decks, a3-first-shells, a3-unfed, a3-first-frozen, a3-spider, 60 paired, seeds from 3200): none 22.2 (2 lost); one 14.6 before, 14.3 now; two 8.1, 11.5; three 6.0, 10.3. The same picture as Act 2.
- Vent has a lane of its own since 19:46 (notes-vent.md): my measures of it go there. deckwhy.ts (new in value-tools): the same fights for several decks, floor and burns by turn. /tmp/a1/pjob.sh: dw3, dw2, then the tries of grab, punch, cannonball on w2.

## 20:21 Punch, Grab, Cannonball landed (71e2e2d2d)
- Before: Punch "A follower takes 1 damage, then strikes now." / practised "..., and nothing blocks it."; Grab "Hold a kin still: your biggest follower strikes it and is not struck back." / practised "Hold a kin still: your biggest follower and each that has grown strike it, and none is struck back." (verb fight_grown, deleted); Cannonball the same sentences without the two fry.
- Ways tried (seeds from 2100, 50 pairs, two copies): Grab at any foe -6.2 +-2.5 (cost 2: -5.6 +-2.9; cost 2 and a card -10.5 +-3.2); Punch grows -4.3 +-2.9 (grows and is hurt -2.0 +-2.8); Cannonball two fry -4.4 +-2.0, twice the damage -1.6 +-1.2, food 0.0, home +1.2, draw +1.7. Again on fresh seeds (from 4000, 60 pairs): Grab -6.0 +-2.3, Punch -3.4 +-2.1, Cannonball -6.6 +-1.5.
- The tests' rows sink a follower with `let-go` (helpers/fight.ts), not with Cannonball.
- hard30: 240 to 254 on w2 whole, 255 on on w4, 263 to 269 on w2 (hard30c).

## 20:26 A table thrown away: swap.ts --steps
- swap.ts named its filter of cards `--steps`, and players/search.ts reads the same flag as the most engine steps a decision may take. `--steps 4` left the bot four steps: 1332 of 1344 fights lost, 1 to 4 cards cast in ten turns. The first s4-a1 and s4-a2 (20:22) are worthless; nothing was reported from them. The filter is `--of-steps` now; the same three seeds with it: 3 of 3 won. What gave it away: 1344 fights in a minute.
- unc-a2 (16:25, `--steps 2,3`) ran with no bound at all (NaN) and played as it should: 9.6 cards a fight, 10 of 205 lost.
- Rule for a new tool: no flag called beam, nodes or steps; and read lost, turns and cards cast before the table.

## 20:48 The strong player's 30 Hard runs (152a02963, value-tables/24): 22 of 29 won
- Place 267 has no row: the search answered a look differently once its steps were spent and then played a card it had not taken. No fault of the game (its list did not offer the card). Mended by players in a7b351c10, in pelagic/screen since 0d3ac68fd.
- Health lost by act: 32% in Act 1, 38% in Act 2, 30% in Act 3; plain fights 55%, hard 9%, bosses 36%. She takes a hard fight 0.9 times a run.
- What is lost is healed again: she comes to a boss at 76 to 80. Four of seven losses began at 55 to 80 with no wearing down before (Carmine, Broadbill, Hagfish from 80; Mind the Tail from 55).
- Coelacanth stands in 9 of 25 decks at the end of Act 3 (4 with one, 4 with two, 1 with three), 7 of 27 at the end of Act 2, 4 of 29 at the end of Act 1. The 28 of 36 was run-decks.json: my bold bot's decks, older and drawn from a smaller pool. No card stands in more than half: Snipe Eel, Giant Squid, Tripod Fish 40%.
- run-decks.json must be made anew from these before the next measure on decks of runs.

## 21:15 Step 4's 25 cards
- In the place of a starter card (71e2e2d2d; ~/coordinator/value-tables/25-step4-for-starter.txt; 672 fights an act; below 0 saves health; Act 1 / Act 2): Alarm Jelly -3.2 / -9.1, Mirrorbelly -3.1 / -7.2, Sea Nettle -0.5 / -7.1, Megamouth -0.7 / -6.5, Mauve Stinger -1.6 / -6.1, Numb -2.3 / -5.9, Pilotfish -2.4 / -4.8, Scaly Snail -2.2 / -4.7, Mussel Bed -2.3 / -4.0, Fire Urchin -3.1 / -3.3; about nothing: Hoff Crab, Tongue Louse, Blanket Octopus, Remora, Leatherback, Warm Shallows, Boxer Crab, Trailing Threads, Sixgill, Viperfish; it costs health: Cloak Anemone -2.1 / +3.5, Angler's Mate -1.1 / +2.9, Mantis Shrimp +0.8 / +1.7, Pearlfish -0.8 / +4.6, JELLY BLOOM +4.9 / +8.7.
- In decks of its own build (tries.ts --starter: two copies against two Rockfish in their place, Act 2's three plain hunts and A Red Light, 40 pairs, seeds from 7000; decks from mkbuild.ts <build> 60 7). Sting, saved by the pair: Mussel Bed 11.4 +-2.7, Scaly Snail 7.8, Alarm Jelly 6.5, Warm Shallows 6.5, Fire Urchin 6.1, Mirrorbelly 4.7, Sea Nettle 4.1, Hoff Crab 3.5, Boxer Crab 2.7, Mauve Stinger 2.4, Leatherback 1.7, Numb 0.5, Blanket Octopus 0.4, Trailing Threads -1.8, Viperfish -2.2, Cloak Anemone -5.4 +-3.6, JELLY BLOOM -11.9 +-3.4 (at 35 pairs). The two that are sources add a source to the deck too, so theirs is more than the card.

## 22:14 Step 4's weak cards: ways tried, sent to the lead, none written
Two copies against two Rockfish in their place, random Act 2 decks of the card's own build (mkbuild.ts), Hard, three plain hunts and A Red Light, 48 pairs, a22e5265b, seeds from 9000 (second set from 10000); below 0 the card is better than a Rockfish:
- Jelly Bloom as it is +9.7 +-2.0; foes Stung 3 +2.3; foes 3 and yours 1 +2.0; that and a card -1.2 +-1.0 (this last on one set of seeds only).
- Cloak Anemone as it is +4.5, second set +2.8; draws a card +0.5, -2.7; draws two -5.9 (one set); costs nothing and draws -2.9; 1/3 and draws -0.8.
- Trailing Threads as it is +6.0, +4.1; and a card +1.6, -1.4; costs 1 +3.7; costs 1 and a card -2.9; each foe and a card -1.5.
- Angler's Mate as it is +6.7 +-3.0; a card as it joins -4.4 +-2.3. Pearlfish as it is +4.7 +-3.0; host grows 1 +1.4; host grows 1 and a card as the host goes -0.4; a card alone +2.1.
- Bodies: Mantis Shrimp 2/3 +1.6, 3/4 -1.3; Viperfish 3/2 +5.0, 3/4 +1.5; Blanket Octopus 2/4 +1.9, 3/5 -1.3.
- Left: Sixgill, Numb, Remora, Tongue Louse, Leatherback: within 2 of a Rockfish either way.
- starter.sh plays THE STARTER ALONE (scratch copy with no card at shop or Unknown, --draft none); play-build's --draft none alone lets cards in by the shop (a run with it bought three, took a Beaked Whale, and won: thrown away). First start tried (seed 1001893): lost in Act 2 to A Sea Serpent.
- buildread.py: what each build pays in an act (a deck's build is the one most of its taken cards name).

## 22:20 The starter alone on 2871a0047 (the new bosses), and the eight cards
- Starter alone: starter.sh from ~/wt/value-base (detached on 2871a0047), places 240 to 269 on Hard as alone-240 (w1), alone-250 (w2), alone-260 (w3), Regular 240 to 249 as alone-reg (w4). Rows /tmp/alone-*.jsonl, also ~/results/strong on the workers. Never edit starter.sh while one runs: bash reads the script as it goes, and starter2's last lines were lost by it (its row was whole).
- starter2 (a22e5265b, the OLD bosses, Hard): place 270 lost in Act 2 to A Sea Serpent; place 271 WON the run with the starter alone, no card came in (Broadbill 14 lost, Glim 32, Carmine 25).
- What the eight cards said before (966990e04):
  - Jelly Bloom 1H "Everything on both sides is Stung 2, yours too." / "... The hunter is Stung 1 more for each follower you have."; `sting(everything,2)`, the word `everything` gone, `followers` in its place.
  - Trailing Threads 1G "A foe is Stung 1 for each follower you have." / "Each foe ...", no card.
  - Mantis Shrimp 2/3, Blanket Octopus 2/4, Viperfish 3/2.
  - Cloak Anemone 0H 0/2 "Guest. When its host would sink, this sinks instead." / "..., and goes back to your hand."
  - Angler's Mate 0G 0/1 "Guest. When its host strikes, a fry joins." / "... joins and strikes with it."
  - Pearlfish 0D 1/1 "Guest. When its host leaves or sinks, this keeps all the host had grown." / "... and moves into your biggest other follower."
- New words of a rule: event `guards` (a follower told to guard, once the strikers have struck, whether or not a strike meets it), static `ward_grows`.

## 23:08 The starter alone on 2871a0047, whole (value-tables/26-starter-alone.txt)
- 30 Hard runs, places 240 to 269: Act 1 won 30 of 30; 21 came to Auntie Glim, 5 won (24%); 9 ended before her (How Much Bigger? 4 of 4 meetings); 3 came to Carmine, 1 won: place 246 (seed 1001746) won the whole run with the starter and eleven keepsakes. With 80 health or more at Glim 4 of 8, with less 1 of 13. Ordinary fights 5.0 / 12.6 / 16.3 health by act.
- Regular, 3 runs (the rest ended by me, the worker goes): 1 won.
- The lead leaves Glim as she is (drafted decks pay 27 to her).
- The run of tries.ts needs lifts.ts beside it in /tmp on the worker.
- Pearlfish's third idea (the lead's): "Whenever its host grows, this grows as much." Rule `grows host if it==host: grow(me,n)`; the condition is needed: a guest's own growth is the creature's, and it would hear itself without end.
- Queue: now30, now30b (fa97a8f35, w2 and w3, the cards' measure); soft30a.. (ac9b985da, softer Carmine, Broadbill's third strike 2, keepsakes may be left), same places.
- Pearlfish's third idea measured (gulp decks, seeds 9000 and 11000, 48 pairs each, against two Rockfish, minus is better): +3.1, -0.4 (together +1.4 +-1.8); with the move +1.8 +-1.8; as it stands +0.8 +-1.4. Not landed.

## 23:40 Immortal Jelly and the two pairs of boss's keepsakes, on 2224914ad
- soft30 (ac9b985da) stopped at the lead's word: the players' thirty there are in. w4 is given back: never call it, and no WORKER=least while it stands in workers.conf (it asks every host).
- slot.ts / slot.sh / slotread.py: one place of real decks, several cards or keepsakes in it, on the same decks and seeds. carmdecks.py: the decks of 41 real runs as they came to Carmine (hard30, now30), without the cards at home; the slot is their Immortal Jelly (12 decks) or a Rockfish or the weakest. actdecks.py: decks of the middle and the boss of an act (what stood at home is known at the run's end only: half of it is taken away in Act 2).
- Running: jelly-boss (w2: boss-3, 123 pairs, seeds 20000), jelly-two (w1: a3-wavers and a3-phantom, 82 each); then pairs.sh on w2: sail-mid, sail-boss (22000, 23000), rod-mid, rod-boss (24000, 25000). Rows /tmp/<name>.jsonl.

## 00:05 (23 Dec) A table thrown away: decks with their sources twice
- players/decks.ts `deckOf` lays the plain sources of a deck itself (plainSources). carmdecks, actdecks and holddecks gave it the run's cards WITH the seven plain sources, so every deck drew 14 of 29: jelly-boss, jelly-two and jelly-boss5/6 of 23:30 to 23:58 are worthless (Carmine cost 55 and won 44%); nothing was reported from them. What gave it away: the same decks lost to him 24% in their own runs. Checked since: 46 of 46 decks are the run's own, card for card.
- The search is as fast at 6000 steps a decision as at 50000 in these fights: the cap is seldom met. slot.sh runs with --steps 50000 from here on (the strongest player's).

## 00:41 Immortal Jelly (value-tables/28), pairs begun
- 55c9bdaca: against Carmine -3.9 +-3.0 for a Rockfish, -6.1 +-2.6 for Sea Pigs (131 pairs); Four Ribbons -2.5 +-2.5; They're Not Waving -0.1. In my own sixty runs 12 of 41 winners held it and 1 of 9 who fell in Act 3: the same leaning as the players', and it is mostly who drafts it. No change proposed.
- pairsA (w3): sail-boss 23000, sail-mid 22000. pairsB (w1): rod-boss 25000, rod-mid 24000. Commit 7c8025904. Then Ventworm: /tmp/worm2.jsonl and worm3.jsonl (21 decks each that held it, 18 and 20 practised), --practised, ways as-it-is, rockfish, spawn-and-die; a2-blackfish, a2-fangtooth, boss-3.

## 02:06 The Rod, the Seal, and the bot's blind spot for the Chip
- Rod against Scrap (7c8025904): ordinary hunts of Act 3 +2.8 +-1.0 (140 pairs), Carmine +1.5 +-3.2 (98): 13.7 +-5.3 over the act. Table 29.
- Sail against Chip, Chip +2: tables 29, 30 (board 01:29, 01:55).
- The Seal: with +2 the bot woke it sooner in 5 of 7 pairs (T3 or T4 for T5, most often by ink on purpose), in the other two on the same turn and still lost 7 and 9 more. mechanics/fall/value.ts never read `firststriker` in the fight played out: `leads` (e6f06e317, local on pelagic/value) does. /tmp/a1/seal.mjs, seal2.mjs, seal3.mjs.
- Still not in the outlook: Torn Sail, Glim's Rod, Scrap of Glim's Light (all act each turn; what they do now is seen, what they will do is not).
- Running on w2: chipold-boss (fd66a6655, the bot before), then chipnew-boss and chipnew-mid (e6f06e317), seeds 23000 and 22000. On w1 worm-two, on w3 worm-boss (862be7e29).

## 02:13 Landed: the bot sees the Chip coming. Ventworm measured.
- pelagic/screen 9cce3388f (mine: value.ts `leads`, one case in value.test.ts, 1488 of 1488).
- Ventworm: table 31. Average card, not the reason runs are lost; drop 2 for drop 1 is the one change I would name.
- Lead, 02:07: the Rod is to be within about 4 health of the Scrap over Act 3 and not above. Two trials in slot.ts KEEP["glims-rod"]: two, hit. Running rod2-mid1/2 (w1, seeds 24000, 24020), rod2-boss1/2 (w3, 25000, 25098) on 9cce3388f with scrap, rod, two, hit; /tmp/a1/rod2m.sh, rod2b.sh. Decks act3-mid, act3-boss.
- The Chip again: chipold-boss (fd66a6655) 23.2 at Glim; chipnew-boss, chipnew-mid (9cce3388f, Chip and Sail) on w2, /tmp/a1/chip2.sh.
- A queue made of `while pgrep -f "bash x.sh"` finds itself and waits for ever: use a file's being there, not pgrep.

## 02:22 The bot's blind spots for keepsakes that act every turn
- The fight played out in value.ts knew none of them. The Chip: `leads` (landed). Against Glim it was worth 4.8 (+-1.5) health a fight: Chip 18.4, Sail 20.4 (104 pairs, 9cce3388f); four hunts of Act 2 Chip 5.7, Sail 3.5 (80 pairs; Blackfish and Oarfish are its two worst).
- On pelagic/value, not landed: `dazzles` (Rod: a Dazzled kin does nothing and blocks nothing) and `sails`/`back` (Sail). Both read statics no rule reads (dazzles_kin, dazzles_fill, dazzles_hit, sails), so nothing changes till the keepsake's rule in content/keepsakes.ts has them; slot.ts KEEP has the ways glims-rod=asis|two|hit, torn-sail=seen.
- Running: rod2-boss1 (w3, blind Rod in all three ways and the Scrap, 25000), then rod3-boss1 and rod3-boss2; rod3-mid1 (w1, 24000); sailseen-boss, sailseen-mid, then rod3-mid2 (w2, 24020). Scripts /tmp/a1/rod3.sh, rod3m.sh, sail3.sh.

## 02:52 The Rod, half of Carmine in
- d27b24cda, bot foresees the Dazzle. Beside the Scrap (minus is better for the Rod). Hunts, 280 pairs: as it is +1.8 +-0.5, two +0.4 +-0.4, hit +1.0 +-0.4. Carmine, 98 pairs: as it is -3.6 +-3.4, two -1.8 +-3.5, hit -7.6 +-3.2. Act (4.4 hunts and Carmine): +4.2 +-4.1, 0.0 +-3.8, -3.3 +-3.7. Seeing against blind at Carmine: as it is -5.7 +-3.2, two +0.6, hit -5.2.
- rod3-boss2 (98 more seeds from 25098, w3) running; /tmp/a1/rodread.py reads all.
- Keepsakes one by one: /tmp/a1/ks.sh <worker> <act> <mid|boss>; ks-2-mid on w2 (58 ways, 4 hunts, 10 seeds from 28200).

## 02:57 The hand players' runs beside the bot (the lead's question)
- Landed 6283df731: foresight for Rod and Sail. The Rod stays as it is.
- The four runs replayed to the letter from the orders in the players' transcripts: /tmp/a1/hand/ (parse.py, replay.mjs, fights.mjs, cut.mjs; copies in value-tools/hand). /tmp/handfights.json has the 81 fights with their start states; handfight.ts/hand.sh give them to the bot (seed 0 the hand's own draws).
- ~/wt/value-base is now a scratch commit: fd66a6655 (their rules) with value.ts and keepsakes.ts of 6283df731.
- Running: hand-exact (all 81), hand-ten (Glim, Carmine, four hunts of Act 3, ten shuffles) on w3; ks-2-mid on w2.

## 03:15 Hand beside bot: it is the decks
- Same start, same draws, 81 fights: hand 4.7 turns 7.7 health, bot 6.1 turns 5.9 (lost 2: 5101's Lizardfish, 5104's Humpback). Ten other shuffles: Glim 6.0 health 6.2 turns (hand 3.2, 4.8), Carmine 13.3 (hand 26), none of 80 lost. The bot's own decks: Glim 22, 7.8 turns. handread.py /tmp/hand-exact.jsonl --all, /tmp/hand-ten.jsonl.
- One deck it plays far worse than the hand: 5101 (two practised Vampire Squids, Shape in the Ink, Inkwell, The Shoal Turns): Glim 14.3 against 0, Lizardfish 44.8 against 0, Brisinga 24 against 0.
- Keepsakes at Glim: hand 4, 8, 6, 9; bot 3.0. At Carmine 10, 12, 8, 11; bot 5.4. Hard hunts a run: hand 4, 4, 5, 6; bot 1.0. Rests spent on practising: hand about half; bot 1 in 4.
- Keepsakes of Act 2 one by one, ks-2-mid: ksread.py. Those that do nothing at all still "save" 2.8 beside none (the search guesses otherwise once a keepsake is there), so read against those: 17 of 57 never fire in the bot's decks.

## 03:29 Glim with the hands' decks; the ink engine begun
- Glim, 8053f23db7, hand-2.1..4, seeds 35000-35009: 116 (light 58) 9.8 +-1.7, 140 (light 70) 13.9 +-2.3 (1 of 40 lost). By deck 21.8/2.8/4.9/9.8 and 29.5/7.5/7.4/11.1. /tmp/glim-value.json, /tmp/glim-value-g140.json. Told the lead.
- Swap at Glim, 48 seeds: hand's cards and keepsakes 5.5, hand's cards with as few keepsakes as the bot 16.0, unpractised 6.6, bot's cards with hand's keepsakes 4.7, bot's both 20.6.
- /tmp/a1/glim.sh (w2: Glim twice, then Carmine to /tmp/carm-value.json), then /tmp/a1/road-own.sh (w2, waits for /tmp/glim.done) from ~/wt/value-road at 6283df731. x.sh stopped after xr3-H; xr3-B/-Bkeep/-Hfew/-Hplain not run.
- Ink: middling.ts learns what a card or keepsake does as she inks (Deeds.inks), value.ts plays inks out (twice, fewer, Inkwell's three clouds). Uncommitted in ~/wt/value, scratch commit in ~/wt/value-ink. First try on hand-2.1: 21.8 to 15.6 (10 seeds). Trial tool /tmp/a1/m.sh <w> <worktree> <out> <measure flags>.

## 03:48 Carmine, ink 2 and 3, the roads
- Carmine 8053f23db7, hand-3.1..4, seeds 36000-36009: 18.0 +-3.1; by deck 43/5/7/17; none lost. /tmp/carm-value.json.
- Ink cause: Shape in the Ink was worth 0 in the hand (its deeds as a kept trick are nothing), so the outlook counted it as a card to ink away. Now: worth of what it does as she inks, kept tricks from the hand take hold in the rough fight, Squid's twice and one fewer, Inkwell's three clouds, sources kept for ink from 3 laid on (RICH_MANA).
- ink2 (value-ink 21df2a558c): hand-2.1 at Glim 21.8 to 16.2 on the same ten, 11.9 on 20; hand-3.1 at Carmine 43 to 27.4 on the same ten, Lizardfish 3.6. ink3 = RICH_MANA 3 instead of 4. Queue /tmp/a1/inkq.sh on w1, log /tmp/inkq.out (ink3, ink0, ink0c, ink3c, ink3m, ink0m).
- Roads: road-bold w3 (272 to 301), road-bold2 w2 (287 to 301, the same arm from the other end; stop road-bold once it reaches 287), road-own w2 (272 to 301), all 6283df731. The lock hands out 4 slots a machine: SLOTS=8 in front of strong.sh. The first four bold runs: 4 won, lowest health 46 to 69.
- diag.ts: a hand's fight turn by turn beside the bot's choice with what the leaf says of each.

## 03:59 By the lead's word: no whole runs till he names the next build; 4 processes at most
- road-own stopped with 5 rows (/tmp/road-own.jsonl, 5 won); road-bold2 stopped (0); road-bold (w3) stops itself at 8 Carmines by /tmp/a1/boldstop.sh (out /tmp/boldstop.out). The players measured both roads on 8053f23db7: bold 21 of 22, own 15 of the same 22.
- ~/coordinator/boss-tools/mkdecksbold.py writes decksbold.json. Found: decksmix/decksall/decks30 had the sim kit's hash as "kit", so no allies at Carmine (the lead has mended his files).
- Ink: on pelagic/value (merged with screen 9d7ffec078), not landed, not pushed. ink3 at Glim, hand-2.1: 7.5 +-2.1 on 20. Queue /tmp/a1/inkq3.sh on w2 with 4 processes, /tmp/inkq3.out: ink0, ink0c, ink3c, ink3m, ink0m. Then the suite, then land.
- ~/wt/value-old = 8053f23db7 (the bot before), ~/wt/value-ink = the same rules with the ink mend.

## 04:15 Ink mend ready, not landed
- pelagic/value 149bbe57ac (pushed), merged with pelagic/screen 3af6d322, rules' tests 1503 of 1503 on w2. A landing on pelagic/screen is a fast-forward as of now; asked the lead, waits for his word.
- Numbers in value-tables/32-hand-and-bot.txt; pairs with value-tools/mpair.py <before.json> <after.json>.
- The bold road is on the strongest player already (0e600ba33f, 28 of 30 against 20): nothing to land there.
- Left open: worthOf (the draft) does not price inks; INKS counts only for a card in the hand.
- Rules for the workers since 04:01: 4 processes a lane, one job at a time, --steps 6000, no whole runs.
- Next: ks.sh at the bosses with 4 processes; read against the inert ones (2.8).

## 04:45 The two last bosses' numbers (the lead's sets), with the mended bot
- Landed on pelagic/screen 1dd919b2fc: the ink mend. Then the lead's Carmine rule e9d4812222 (nothing hurts him for the rest of the turn he falls in).
- Tools: num.sh (sets by FOES on ~/wt/value-num = 2d6f91db59 for Glim, ~/wt/value-num2 = e9d4812222 for Carmine, each with the lead's two scratch commits), numread.py <sets>, bosswatch.ts (one fight told). Rows /tmp/num. road-bold stopped at 6 runs; bold.json = those six decks without hp.
- So far (cost, lost): Glim hands 5.3/10.6/9.7, bold 8.1/16.8/19.8 for G0/G1/G2, none lost. Carmine hands 12.0 (1)/19.6 (1), bold 26.3 (5 of 24)/31.8 (6), common 38.2 (6 of 25)/42.0 (9) for C0/C1: the rule alone brings the common deck to the aim; C2 not needed.
- Losses at Carmine: he eats the engine once the small ones are gone, and its power goes on each of three strikes (Ventworm 18/21: 54 more in a turn).
- Running num4.sh: C3 = second health 95, 20 more for each kin eaten (instead of 115 and 10), all groups; then Glim's three sets on the common decks.

## 05:25 The bosses closed; keepsakes begun
- Lead: Carmine C0 stays, Glim stays as she is (G0), no rule for either. Unused local branches: pelagic/value-carmine (C5: each he eats on one strike), pelagic/value-glim (nothing hurts her for the rest of the turn her light goes out; merged with c167835cb9, 1672 of 1672). Never landed, never to be landed without his word.
- Results in value-tables/33; C4 bold 7.7 common 23.8; C5 bold 5.0 common 29.4; G4 15.9/37.0; G5 8.5/16.2; G7 13.7/15.2.
- The bot and the keepsakes' new words: pelagic/value 797928e2dd (not pushed): middling.ts keepsakeRound (what a keepsake adds to a round, learned) goes into `arms`; value.ts plays out guard_tough, third_grown, big_strikes and the Pulley's 1 itself (PLAYED_OUT lists what is not learned).
- Proof: /tmp/a1/kbot.sh on w2 (/tmp/num/kbot.out), ks0 = c167835cb9 (tree value-ks0), ks1 = ~/wt/value; rows /tmp/kbot-ks0-2.jsonl, /tmp/num/Kks0-hand.jsonl and so on.
- Then: land, ks.sh one by one, tell the lead what nobody would take and which pair locks a run.

## 05:58 The bot that foresees keepsakes plays WORSE: not landed
- Same decks and seeds (Act 2's Teeth, Seal, Cookiecutters; one keepsake alone; twobots.py): before 36.7 (63 of 288 lost), after 39.5 (66): -2.7 +-1.2. Cookiecutters -8.5 +-2.2. Kettle -8.0 +-3.1, Mermaid's Purse -8.4 +-2.7, Warm Stone -12.9 +-5.3; Rent Book the same in 24 of 24, Pulley the same in 20 of 24 (+1.3 +-1.8).
- Whole boss decks at Carmine: hands 10.4 before, 9.8 after; bold 21.9 (3 lost) before, 24.9 (4 lost) after.
- Why, by the turns: the fights get longer (5 to 9, 5 to 11). What comes by itself each round makes waiting look cheap, and the rough fight prices a turn more at 1 health (PER_TURN). Trying 2.5 and 4: /tmp/a1/pt.sh on w2, rows /tmp/pt2.5.jsonl, /tmp/pt4.jsonl, tree value-pt.
- A mistake on the way: `spare` (mana) was carried from the end of one round into the next; mended in 69872464a0. With no keepsake the two bots now play every fight the same.
- Branches: pelagic/value 69872464a0 (not pushed, NOT to be landed as it is), pelagic/value-land = the same merged with pelagic/screen 3b7b34e177.

## 06:10 Keepsakes one by one, running
- The lead has the result about the foresight. Branch pelagic/value-foresight (69872464a0) keeps it; on pelagic/value the three commits are reverted and pelagic/screen bec5a90cdd is merged (ce2f004a8b, same tree as screen, not pushed).
- /tmp/a1/one.sh on w2 (tree value-one = bec5a90cdd, log /tmp/num/one.out, ends "one done"): rows /tmp/one-2h, one-3h, one-2b, one-3b .jsonl; read with value-tools/ksread.py. 12 pairs a keepsake in each. slot.ts now takes keep:a&b for pairs.
- Next: pairs (keep:a&b) at the same hunts and seeds as one-2h, one-3h; list of what nobody would take, list of locks.

## 06:50 action economy (table 34)
- tools: value-tools/acts.ts (per card, keepsake and cloud: draws, mana, bodies, strikes, meals, returns, kin Dazzled/gone, off the events), acts.sh, mkways.ts (random decks of the 8 ways, every card in 8+ decks), actsread.py; marks by hand from the texts in /tmp/a1/marks.txt, kmarks.txt.
- /tmp/a1/then.sh runs on w2, log /tmp/num/one.out: after one-3h: acts-ways (160 decks x2), acts-real3, acts-real2, then one-2b, one-3b.
- first look (101 fights at 800 steps): a round = 2.1 cards drawn, 1 cast, 0.4 lays, 1.0 inked; 2 mana left, 4 cards left in hand. So mana left over, cards are the scarce act; the ink pays cards, not mana.
- 07:32 table 34 stands and is told (board, message). Waiting for yes or no on its lines 6 to 10. w2: one-2b runs, then one-3b (/tmp/a1/then3.sh, log /tmp/num/one.out), then pairs (two2.sh, adapt its wait).
- 07:35 two2.sh waits behind the singles (log /tmp/num/two2.out). 35 cards stand as '-' in table 34 (my message said 34).
- 07:40 lead: yes to Spout, Vent Skate, Change Colour (land myself if Vent's fights come down toward 24 and nothing becomes always right), no to the Whale (mended c1ae88d0dc, measure once), yes to the ink's prices (first 2; later ones dearer; none on turn 1). Branch pelagic/value-cards in ~/wt/value (1fc2fd95bd). Trees: value-old = head 7067469ac1, value-road = d555e0eba7 with INK. Queue /tmp/a1/then4.sh, log /tmp/num/one.out; one-2b goes on from seed 48402 (first two seeds in /tmp/one-2b-a.jsonl).
- 08:18 landed e81d0ec45d (three cards). Queue /tmp/a1/then7.sh, log /tmp/num/one.out: ink-now, first2, later, not1 (-3, -2, -h), then one-2b-b, one-3b, "one done", then two2.sh (pairs) by itself.
- 08:52 ink prices measured and told (table 34's end). Left: one-2b-b (from 48402), one-3b, then two2.sh pairs; then read both and the lane is done (final report as the kickoff asks). Known weakness of the bot: it inks on turn 1 in 119 of 126 fights, worth -0.2 +-1.0.
- 08:58 NEXT JOB (lead): two or three PAIRS that ask to be found, by changing dull ones; proposals with numbers to him before anything lands. My three on paper: (1) Kettle (common keepsake) "As your turn ends, Vent the whole fall." + Warm Stone (rare, from Act 2) "Each food you Vent deals 1 more than the one before it this turn"; (2) Nine Brains (un trick; practised: each foe takes 1) + Ambergris (from Act 2) "each time the hunter takes exactly 1, draw a card"; (3) Boxer Crab "Stung 1, then its Sting doubles" + Jar of Stings (rare, from Act 2) "first foe a follower hurts each turn is Stung 1. Sting on foes no longer falls". Branch pelagic/value-pairs in ~/wt/value, from origin/pelagic/screen 8be399e921.
- 09:05 value-tools/two.ts, two.sh (WAYS=...), tworead.py: halves and both on the same decks and seeds. Branch pelagic/value-pairs 7e1aba474f. The bosses' singles on w2 are PAUSED (kill -STOP of my four slot.ts processes and their parents, pids in `pgrep -f "slot.ts --decks /tmp/act2-boss"`; resume with kill -CONT). First reading, 12 Act 2 hunts: Kettle alone +0.6+-3.1 but 1.4 turns shorter, Warm Stone alone -9.6+-5.4 (its forced Vent at a source burns food her fish wanted), both 93% of the hunter's health by turn 4, cost 3.1 for 8.4.
- 09:16 PAIRS now (value-pairs eb31bfd3d7, local): (1) Kettle + Warm Stone ("When you lay a source, drop 2 food. Each food you Vent deals 1 more..."), (2) Nine Brains (practised: each foe) + Ambergris ("When the hunter takes exactly 1, draw a card."; new event `bleeds`), (3) Pelican Eel + Crossed Spines ("When a follower grows, the hunter takes as much."); second halves rare and fromActTwo. Boxer Crab + Jar of Stings tried and dropped (too slow: +4 to +8 damage by turn 4). Tests written, green. Queue on w2: /tmp/a1/p1.sh, p2.sh, p3.sh (logs /tmp/num/p1-3.out), rows p1a p2a p4a (act2-mid decks), p1b p4b p2b (decks built for it), alone-2 (each half alone, 36 hunts).
- 09:33 decks built for each: Kettle+Warm Stone cost 8.2 for 53.3 without (89% of the hunter by turn 4); Nine Brains+Ambergris 9.3 for 55.5 (54%, at most 68); Pelican Eel+Crossed Spines 35.5 = the Eel alone (36.5): NO pair, dropped. Third now: Coffinfish + Rent Book ("Your biggest follower strikes once more for each 2 mana you leave unspent."), d14a3186c8. Queue: p3.sh alone-2, then p5.sh (p5b, p5a), then p4.sh (ends: worst decks for an endless turn). Nine Brains costs 1 on trial.
- 09:50 alone, 36 Act 2 hunts (alone-2, HEAD 2471253b36): Kettle +4.6+-2.4, Warm Stone +3.4+-1.7, Ambergris +6.2+-1.8, Crossed Spines +0.8+-1.4, Nine Brains at 1 mana -3.2+-1.6 (so now it draws a card too), Pelican Eel -1.6+-1.9. Coffinfish + Rent Book is no pair either (put back). Third on trial: Pelican Eel / Ocean Sunfish + Sunken Log ("A follower told to eat eats the whole fall."). Queue: p6.sh (p6b, p2c, alone-2c), then p4.sh (ends).
- 09:56 Nine Brains now 1 mana, "For the rest of the fight, when you draw a card, the hunter takes 1. Draw a card." With Ambergris 6.3 health for 55.5, 79% by turn 4, best 42 on turn 1 (p2c). Kettle+Warm Stone best 53 on turn 1 (settle, a source, the seal). Sunken Log + Crossed Spines: 11% by turn 4, no pair. On trial next: Message in a Bottle "costs nothing and happens twice" with The Bloom / Shoal Turns / Hatching, and Orange Roughy + Lantern Shard as they stand (p7b); act1 = Kettle, Cracked Jar, both, Nine Brains, Message in Act 1. Queue p6 -> p4 (ends) -> p7 -> p8.
- 10:14 p7b: Message in a Bottle (free and twice) + The Bloom saves 25.5+-7.4 where the halves save 0.6 and 2.2; 17% by turn 4, at best 44 of 60 (six fry on turn 1): the third, weaker. Orange Roughy + Lantern Shard 19.4 for 6.6 and 7.2: nearly the sum. Shoal Turns, Hatching with the bottle: nothing. Worst decks (ends): at most 11 plays a turn, 139 events of one act, none endless. Next: p8 act1b, p9 a3p and b2p; then the message to the lead.
- 10:36 PROPOSALS ready: table value-tables/35-pairs.txt, branch pelagic/value-pairs c89e5641b0 (local, rules 1714 of 1715 on da1abf41e1, the one red mended after; merges into the present screen with a conflict in mechanics/fall/block.ts). Nothing lands before the lead's yes. Bosses' singles run again on w2 (one-2b-b, one-3b, then two2.sh).
- 10:35 pelagic/value-pairs merged with the screen 4a35482cf2 = 8e388fcf4b (local, typecheck clean, keepsakes/told green; own.test.ts red on the screen itself, on the board). Waiting for the lead's yes on pairs 1, 2, 3; ~/wt/value-old now stands at 4a35482cf2. Then: one-2b, one-3b, two-2h, two-3h to read (old Kettle, Warm Stone, Ambergris in them).
- 10:4x LEAD SAYS YES to all three pairs. Before pair 1 lands: play Carmine (20 food at the start) with Kettle + Warm Stone, three decks: second bar whole, a real turn after it, at least three more turns. Runs over -> mend and say. Ends by turn 2 -> tell him before landing; never cap the Stone myself. Then settle block.ts (keep `sized: true` at line 299), wiki lines, tests, typecheck, land on pelagic/screen, one board line in a player's words. After landing the tables run on the NEW rules (stop the old singles). Look again at Ambergris at Act 2's bosses.

## 10:39 LANDED 9a2e49880d on pelagic/screen: the three pairs (branch pelagic/value-pairs = same). Suite on 1cda12210b 1720/1721 (own.test a1-barracudinas red on the screen itself); after the last merge (skin/client only) keepsakes, told, wiki-cards 400/400 and typecheck.
- Carmine check (value-tools/carmine-burn.ts, Kettle + Warm Stone, decks 0-2 of act3-boss, seeds 71800-2, 3000 steps): the burn of turn 1 ends his first bar, he rises whole at 115 (135 when he ate his two kin), strikes for 18 to 27 a turn from turn 2, the fight lasts to turn 5-6: rule stands. BUT the bot LOST all three with the pair, won all three without (34, 34, 22 left): the burn wakes his second body on turn 2 with her floor empty and the food gone. Kettle alone: lost 1 of 3.
- Table of it running on w2: carmine-pairs (12 decks x 7 ways) -> /tmp/carmine-pairs.jsonl, out /tmp/carmine-pairs.out
- Old jobs of mine on the old rules (one-2b-b, then8.sh, two2.sh) stopped; w2 ~/results/old-rules-one-2b-b.jsonl keeps 212 rows.
- NEXT: singles at boss-2 and boss-3 and keepsake pairs on the landed commit; table 36.
- 10:49 Carmine table added to 35-pairs.txt: Kettle -14.1±8.0 (lost 4/12), Kettle+Warm Stone -18.2±5.6 (5/12), none 0/12 cost 45.3, Warm Stone +11.3±7.3, Ambergris +16.9±5.9, Nine Brains -9.1±7.9, NB+Ambergris +36.2±5.6. Told the lead, recommended to leave Kettle; Carmine's numbers are his.
- RUNNING: /tmp/a1/new.sh (log /tmp/num/new.out, ends "new done"), tree value-one = 9a2e49880d on w2: new-2b, new-3b (singles at bosses, 12 each), new-2h, new-3h (halves + 34 pairs). Read: ksread.py. Then table 36.
- 10:50 LEAD: Kettle changes to 'As your turn ends, Vent the food that fell this turn.' (not more than is left). Then: 12 decks at Carmine (Kettle, Kettle+Warm Stone), built decks at Act 2 hunts (pair still ends one by turn 4-5?). If Kettle alone loses <=1 of 12 and the pair still sings: land without asking. Rest stays, Carmine too. own.test is mended on the trunk by harness.

## 10:58 LANDED 90fa825828: Kettle "As your turn ends, Vent the food that fell this turn." (ledger count `fell`). Suite 1723/1723 on 0367352f64, then only client files merged.
- Carmine 12 decks: none 0 lost 45.3; Kettle 1 lost 39.0; pair 0 lost 35.2 (8.2 turns). Built decks Act 2 hunts: none 52.1 (2 lost, 8.9 turns), Kettle 39.8 (7.0), pair 8.4 (3.8 turns, 89% by turn 4). Real decks: 8.5 / 8.4 / 2.6 (3.5 turns). In 35-pairs.txt.
- Running: new.sh: new-2b on 9a2e49880d (old Kettle), new-3b, new-2h, new-3h on value-one = 90fa825828; then kettle-2b.sh (new-2b-kettle). Then table 36.
- 10:58 the '5 now' in my board line and message was wrong (keepsakes show no count); corrected in both; dead row in words.ts removed locally, lands with the next landing.
- 11:38 LEAD: NEW ORDER before more tables: when a run holds one half of a pair, the other comes up more often from the NEXT act on (rewards, treasure, shop; cards and keepsakes), pairs as data in one place in content/, a tunable weight. Aim: of 30 bold runs that take one half ~1/3 are shown the other in time. Same seed and choices -> same offer; offers never say why; plate never names partner. Tests: weight works; nothing else moved for a run with no half. If core cannot weight by what the run holds: tell him one line for harness. Kettle accepted, no count needed.
- 11:40 LEAD: yes to all of pairs' offers (when a half counts, the list, relicSuits until the hook); harness has the ask. CHECK: does Kettle + Black Smoker still do anything for each other? if not it does not call. Land without the hook as soon as it plays; he wants 30 bold runs on it.
- 12:07 LEAD: hook landed on yard-trunk 0a23a5d534: Mechanic.likelier(game, run, thing) 1..1000, for every relic draw and both shop shelves; page cards keep offerWeight; rollRelics(game, run, key, pool, count, start). Merge origin/yard-trunk, one weight for everything, NAME HIM THE SHA AT ONCE (60 runs wait). AFTER: (1) Barnacles' face must say what they save (agree the text with lane letters; ADDENDUM-174). (2) Act 3 hard hunts: one or two get an act that can be stopped otherwise than by sinking (by ink, a guard of a kind, striking the right place): PROPOSE in five lines before building.
- Black Smoker + Kettle / + Warm Stone in Act 2 hunts (sm-2h): the two = the keepsake alone (21.0 v 21.2, 13.6 v 13.6): no pair by measure.
- 12:20 LEAD: Barnacles stays (10±18, not 21); its face saying what it saves is welcome, nothing else. PAIRS FIRST: land via likelier when typecheck + content tests clean, sha on the board in one line (60 runs wait). PUSH what I have to origin/pelagic/value now, also half done: machine may stop at 13:00 UTC.
- 12:22 LANDED PAIRS 26ad2f3ed8 (weight 3; also origin/pelagic/value 26ad2f3ed8). Suite 1727/1727 on de55fbbabe (weight 4, before merging 62 commits); full suite on 26ad2f3ed8 running: /tmp/num/suite-land.out
- 12:29 suite on 26ad2f3ed8 1726/1727; ahead.test timing red is load (12x each: 8.6 v 9.4 ms). new-3b resumed on w2.
- 12:30 Barnacles' sentence proposed to letters on the board: "The first follower to join each turn grows 1." (letters edits the file).
- ACT 3 HARD HUNTS: all five have kin {} ; acts.ts counts a hunter's whole turn as ONE act, denied only if no strike reaches Maren or it is dead: a lone hunter killed on turn 6-7 gives ~14/100 by itself. Proposed to lead: Phantom Jelly (no new arm on a turn she inks), Goosebeak (a guard that lives through its heaviest strike costs it a breath). Wait for his word before building.

## 12:31 LEAD: YES TO BOTH ACT 3 HARD HUNTS. Build on pelagic/value, WHAT IS SEEN FIRST:
- Phantom Jelly: holds its next arm on a turn she inks. The arm that would come down next HANGS IN SIGHT and curls up again as the ink spreads, before END TURN too (preview = the fight).
- Goosebeak: a guard that lives through its heaviest strike costs it a breath. Breaths counted where they are; one goes with a bubble as the guard holds, also in the preview.
- One short sentence on the plate each, no new word. Give each something back in its strikes: aim 15-18 health a hunt for the bot (12.2 now), 2 to 5 of 100 ended; 2-3 sets, paired runs, I pick.
- 14-in-100 number dropped. Barnacles' sentence: yes as written (letters puts it in). Pairs are in link 36 (1b71ca6532).
- Machine may stop 13:00 UTC: push half-done to origin/pelagic/value every ten minutes, keep this file current.
## 12:41 The two hunts: rule and forecast are in (95e0597c38 on origin/pelagic/value), the seen part is being built (own.ts, scene.ts, beats.tsx, cues.ts, hunters_bottom.ts)
- new.sh's four slot.ts children on w2 (1510744 45 46 49) are STOPPED by me (kill -STOP) while the hunts are measured: resume with kill -CONT.
- Measuring: /tmp/h3/set.sh NAME WORKTREE PROCS N FROM (both hunts, act3-mid decks as they are, seeds 61000 on); read with python3 /tmp/h3/read.py h3-old h3-a ...  h3-old = fe6ba2f1e5 (value-old), h3-a = new rules, old numbers.
- Page to look at: pnpm yard play --live on (the local page) (mine, kill 1094994); stills: node /tmp/h3/look.ts URL OUTDIR.
- "first strike", not "heaviest": the first is the heaviest in every turn, and stays the same one when Dazzled. Plate is 12 words at most (rules.md).
- 12:56 seen part, tests, wiki, rules.md, text game: on origin/pelagic/value 20fb5ec592 (merged with screen). Sets by H3 json on scratch ~/wt/value-num2 (c07571bebd): /tmp/h3/sets.sh NAME JSON N mid|boss FROM.
- Both decks, 24 each, cost: Phantom old rule 36.0/31.8 (3 of 48 lost), new rule old numbers 3.5/4.3, set B 17.9/13.8 (1 of 48 lost). Goosebeak 26.0/24.2, 9.6/7.5, B 19.2/14.5 (0 lost, but nearly always turn 5: a guard holds too easily; set C raises its first strikes).
- B = Phantom l9 h10 l7b h13p; Goosebeak l9 l9 / h15 l11 / l9 l9 l8 / h16 l11 l8, frenzy h14 l10 l9 l6 / h17 l11 l10 l7. My decks cost the old hunts 30 where players' runs said 12: asked for players' own decks (lead has asked them).
## 12:56 LEAD'S NEW ORDER (replaces 15 to 18): decks in ~/coordinator/reference/bold719/ (28 hard hunts of Act 3)
1. Phantom, Goosebeak: new rules, give back just enough that each costs about what it costs now, 17 to 21 on those decks. 2. Brisinga, The One That Hasn't Eaten, Long Legs: raise what they do until each costs 17 to 21 on those decks, by the thing each is about, not health alone (more arms sent where she sends many; more taken where somebody sank; more asked where she is small); one line each on what I turned. 3. All five on the 28 decks, each deck against each hunt, paired; look at the spread: most between 8 and 30 wanted, not many at 0-5 and a few at 50. No clock.
- /tmp/bold719.jsonl = those decks for two.ts (health as they came; plain sources left out, deckOf adds them). /tmp/h3/five.sh NAME WORKTREE H3JSON [fights] [n] [from]: 140 fights, seeds 70000 on; copy in value-tools/five.sh, five-read.py.
- 13:20 set D (28 decks, f-old -> f-D, hits): phantom 18.2 -> 7.0 (21 of 28 at 0-3), goosebeak 15.2 -> 15.1, brisinga 14.0 -> 11.5 (each 5 with bases -1: she sends fewer, so it is weaker), unfed 14.8 -> 23.2, spider 23.8 -> 17.8 (4/4/14/4/2: STANDS). So Phantom now has TWO of its four arms down from the start (`from: 2` in its rule; uncommitted in ~/wt/value until numbers stand; scratch in value-num2). Set E running: /tmp/h3/E.json, rows /tmp/f-E.jsonl, five.sh takes [from] [only].
- 13:26 set E: phantom (from 2) 16.2 but 14 at 0-3 and 4 at 46+; goosebeak 18.4 (3 lost, 5 at 46+); BRISINGA 19.2 (6/3/11/6/2) STANDS: each 5, `l11 l8 / h17 l9 / l13 l11 / h18 l11 / l15 l12`, frenzy `l15 l12 / h18 l11`; unfed 25.8 (each 9, too high). Set F running: phantom with more in the light arms and less in the heavy, goosebeak lighter at the end, unfed old strikes with each 10. Tests, wiki, rules.md for `from: 2` written in ~/wt/value (uncommitted).
- 13:33 set F: GOOSEBEAK 17.2 (6/6/11/2/3, 0 lost, 5.0 turns) STANDS: `l12 l11 / h17 l13 / l12 l11 l9 / h18 l12 l10`, frenzy `h15 l10 l9 l7 / h18 l11 l10 l8`. Phantom 16.4 (13 at 0-3), unfed 15.9 (each 10, old strikes). Set G: phantom `l9 l8b h9 h10p` (two Through arms first, so ink does not leave the harmless two), unfed each 10 with E's strikes. Stills: desk /tmp/h3/desk2, phone /tmp/h3/phone, both looked at and good.
- 13:57 set H: PHANTOM `l9 l8b h7 h8p` from 2: 18.6 (7/3/12/3/3, 1 lost) and UNFED each 9, 100 health, `h8p l6 l4 / h11p l7 l5 / h9p h8p l7 / h13p l8 l5 / h10p h9p l6`, frenzy `h12p l7 l5`: 19.3 (5/2/16/3/2) STAND. All five chosen (/tmp/h3/pick.json) and in content/foes.ts, committed and pushed on pelagic/value. Confirming on fresh seeds 80000 (N=280, each deck twice a hunt): f-new (value), then f-old8 (value-old). Then CONT the four slot.ts, suite on w2, merge screen, message to lead.
- 14:08 FRESH seeds (80000, 56 fights each, 354e1df26e): phantom 17.2 (18/5/23/3/7, 4 lost), goosebeak 18.3 (12/8/28/3/5, 3 lost), spider 20.1 (10/7/27/6/6, 2 lost), unfed 21.5 (9/6/27/5/9, 5 lost), BRISINGA 23.6 (13/5/20/8/10, 8 lost: too much). Next: Brisinga half a step down (each 5, `l10 l7 / h16 l8 / l12 l10 / h17 l10 / l14 l11`, frenzy `l14 l11 / h17 l10`), unfed a hair (`..l6..`, frenzy `h12p l7 l4`); confirm both at seeds 90000. f-old8 (old rules, same seeds) running. Goosebeak's bubble filmed and good; pushed 23ef04cd57 on pelagic/value (merged with screen 5b02797aa9).
- 14:36 ALL FIVE STAND, fresh seeds, 56 fights each: phantom 17.2 and goosebeak 18.3 and spider 20.1 (354e1df26e, seeds 80000), brisinga 17.8 (13207a7408, 90000), unfed 17.6 (251ca9c78e, 95000, each 8). Together 14 lost of 280 (5%), mean 18.2; old rules same decks 16.5. Head 251ca9c78e pushed on pelagic/value. The four slot.ts of the keepsake tables run again. Next: suites on w2, table 37, message to lead with stills (~/coordinator/stills/value-*.jpg; take phantom anew with the new numbers).
- 15:00 HUNTS DONE: pelagic/value 64ce8c0d32, told the lead (table 36-act3-hard-hunts.txt); waits for his word to land on pelagic/screen (merge, both suites, push). The Unfed 20.8 over 112 fights at the last numbers (each 8, frenzy not softer than turn 6). Rules suite 1733/1734 on 0ac4463efd (the one red mended), client 684/684 on 64ce8c0d32. slot.ts on w2 run again (new.sh goes on: new-3b, new-2h, new-3h). NEXT: keepsake table 37 when new.out says "new done".
- 15:05 LANDED c8e76ae2a3 on pelagic/screen: the five hard hunts. LEAD'S ORDER NOW: (1) Brisinga against decks of only small ones: 2-3 decks, 20 fights; if they lose whatever they do, arm 4 and the missing health back from its own strikes; say the number. (2) Hairy Crab (a3-wavers) to 12-14 health on the 28 decks by its blows from turn 4 on, not its health, wavers stay (board 13:53: 21.7 now, most in turn 6, ended 3 of 15). players' second thirty waits for both. (3) keepsakes one by one, no pairs, on w2 (slot.ts STOPPED now, new-3b at 49+ of 696; CONT later). One board line with sha each.
- 15:18 Brisinga against three decks of only small ones (/tmp/small3.jsonl; /tmp/h3/small.sh, smallread.py; seeds 60000, 21 fights each): arm 5 as landed 48.5, lost 10; old arm 3 50.3, lost 8; arm 4 with own strikes +1 53.3, lost 12. Same decks lose 53-58 to Phantom, Long Legs, Unfed, 21 to Goosebeak: weak decks, not the arm. STAYS at 5, nothing to land. Now the Hairy Crab: baseline w-old on value, sets W1, W2 by H3 on value-num2 (fight a3-wavers, 28 decks x2, seeds 62000).
- 15:21 MACHINES: only the worker now; w2 and w3 deleted 15:45 UTC. w2 ~/results saved in ~/coordinator/value-results-w2/w2-results.tgz. The keepsake table one by one is DROPPED by the lead; new.sh, kettle-2b.sh, slot.ts and live.ts 4841 stopped. Twenty runs before a hundred; at most three heavy things on w1 (on-worker.sh waits by itself). Whole suites are the lead's, once a link: I run only the tests of what I touch. LEFT: tell the lead on Brisinga (stays 5), the Hairy Crab to 12-14 (wav.sh, wavread.py in /tmp/h3), final report.
- 15:58 LANDED d2c0b98094: Hairy Crab turn 4 l6 l3, turn 5 h9 l4, frenzy l6 h8 l2, grows 2. 14 decks that met it (/tmp/wav14.jsonl, copy in value-tools): 20.6 ±4.1 before (seeds 63000), 14.4 ±4.0 now (64000); 28 hard-hunt decks 13.3 ±1.8 (62000) and 9.6 ±2.1 (64000). Told on the board and by message. Nothing of mine runs. Left: final report.
## 16:50 LEAD'S NEW TASK: a rule to be tried, TWO SOURCES ON TURN 1 (whole order in the transcript; do NOT land)
- `fallTuning.lays = { first: 2, later: 1 }`; words in tip, wiki, terms, bible from the numbers; rules.md 2 and 9. Lesson needs no change. MANGANESE HEART ("on your first turn one more") is nearly swallowed by the rule: tell the lead. Cairn's sentence now "You can lay one more source each turn."
- Fights: /tmp/flow/fights.sh (new, then old), then /tmp/flow/two2.sh = a third arm, one source on turn 1 but never more than two sources in the first hand (`mech.fall.draw.sources=[2,2]`). Read: python3 ~/coordinator/value-tools/flowread.py start act1 act2 (rows /tmp/flow/f-SET-{flow,flow-old,deal}.jsonl).
- Client tests of flow (lesson hand tips turn undo offered words end): 111/111.
- 17:55 FIGHTS (old -> new, paired): starter 21 fights: health 5.4 -> 2.2 (-3.1 ±1.0), turns 6.8 -> 6.3; 20 Act 1 decks 40 fights: 6.8 -> 4.1 (-2.7 ±1.8), 8.0 -> 7.1; 10 Act 2 decks 30 fights: 15.6 -> 15.4, 6.7 -> 6.1. Sources held as turn 1 ends 1.3/1.65/1.4 -> 0.6/0.75/0.5, turn 2 0.5/1.0/0.7 -> 0.4/0.5/0.2. Ways on turn 1 2.05/1.65/2.4 -> 3.1/2.2/2.7; turn 2 3.2/2.25/2.4 -> 2.6/1.8/2.1: the choice moves from turn 2 to turn 1, by turn 3 the hand and not the mana is the limit (all played by the end of turn 3: 24/38/60% -> 43/57/70%). Turn 1 with nothing played (Act 1 decks) 42% -> 12%.
## 18:2x LEAD DECIDED: TWO SOURCES STAY. In this order: (1) land pelagic/flow on pelagic/screen (merge screen first; tc.sh; tests of what I touch; look by mouse at 1728x934 and a phone that after the first source on turn 1 the others stay lit and the source's place still asks). (2) MANGANESE HEART: "Each fight starts with a source from your deck laid." random by the run's dice, commonest colour where there is a tie to break, leaves the draw pile, hand as large as before; a test. (3) pool every meeting of Four Ribbons and Eleven Arms (players' thirty and my forty): turn one only outside 14 to 24. (4) `pnpm sim:loops --game pelagic` when yard-trunk brings it. Then ONE board line with the sha for 1 and 2. fl-flow-old-strongest stopped.
- 18:50 LEAD, AFTER THE LIST: ~/coordinator/briefs/stranger1.md last section. Count ONCE, twenty fights a hunt with the strongest decks at hand: in how many fights each of Act 3's ORDINARY hunts' own rule did anything before the end. Under half: let the rule speak from the first turn by the ORDER OF ITS MOVES, not more health, and keep what the hunt costs. (offer: strikers and eaters will act in the order they are told, not in which they joined; the bot writes orders by follower, no change.) FIRST LAND the two sources and the Manganese Heart: the next link waits for them.
- pelagic/flow ad09a61c05 = c3901f8e9c (Heart: `fight: laynext()`, lays the next source of the shuffled deck) merged with screen 7d63c4a7aa; tc clean; desk pictures by mouse good (/tmp/flow/desk). One client test (beats, a look nobody is asked) needed two cards left in the deck: mended, uncommitted at 18:50.
- LANDED 8ad4a8d0fe on pelagic/screen (two sources, Manganese Heart). Table 38. NEXT: (a) Act 3 ordinary hunts' rule count (briefs/stranger1.md), (b) `pnpm sim:loops --game pelagic` when yard-trunk has it.
- 19:10 sim:loops on f11d820411 (pelagic/flow = screen 8ad4a8d0fe + yard-trunk): 1 told: Mermaid's Purse & White Glove (boss relic) & Splitting Star+ & two basic sources, cards go on, 17 damage every 10 moves at the turn's end. Not from two sources (to be said to the lead; not mine to change).
- Count of Act 3's ordinary hunts' rules: value-tools/spoke.ts, spokeread.py; decks /tmp/strong20.jsonl (the 20 of the bold 28 that lose least to the five hard hunts); /tmp/flow/spoke.sh NAME [fights] [from] [worktree] on w1; rows /tmp/flow/sp-NAME.jsonl. base running.
- 19:2x sim:loops: the lead ran it, stays. On the old rule 4 seeds do not show that chain, on two sources 2 of 4 do (cost 1+Drift is payable on turn 1 now); the lead has decided.
- LEAD, AS SOON AS THE COUNT OF RULES HAS ENDED (before turning any hunt): WHAT DO TURNS 3 TO 8 ASK OF HER? flow.ts for every turn to the eighth: cards she could pay for, ways, cards played beside sources, mana unspent, cards in hand as it ends. Arm 1 the present rule, arm 2 draw.perTurn 3 from turn 2 (opening six and hand limit as they are). 20 Act 1 decks, 10 Act 2, 10 strong Act 3, one fight each, same seeds. One table, health a hunt, three sentences: is the late turn thin; does the third card make decks more different or only stronger; what would Acts 2 and 3 hunts need so Hard stays. A cheaper cure as a third arm if under ten minutes. LAND NOTHING, he decides. (Owner 22 Dec: "I kind of want more capacity to do interesting decks in Pelagic.")
- 19:12 COUNT OF RULES (20 strong decks a hunt, f11d820411, seeds 88000; the rule did something before the end): Carrier 19, Frozen Squid 14, Giant Isopod 12, HAGFISH 9, Lizardfish 20, Rattails 17, Wavers 20 of 20. Only the Hagfish Knot is under half. Not turned yet: the lead wants the late turns first.
- LATE TURNS: value-tools/late.ts, lateread.py, /tmp/flow/late.sh ARM [rule]; rows /tmp/flow/late-SET-ARM.jsonl. base and draw3 (perTurn 3) done, 'less' (sources 5 and 6 in place of 6 and 7) done on w1. Base: turn 3 to 5 70 to 84% of turns have at most one way, mana unspent 1.4, 2.2, 2.4, hand 0.5 cards. draw3: ways 2.4, 2.1, 2.1; health 7.8 -> 3.0 a hunt (-4.8 ±1.1).
- 19:35 LATE TURNS MEASURED, table 39 (base, draw3, from4 = third card from turn 4, spare2 = one more after 2+ mana unspent, less = a source fewer). Told the lead; he decides, nothing landed. My word: three a turn answers the wish, but it is mostly strength (7.8 -> 3.0 a hunt), Act 2 needs about 9 a hunt back and Act 3 about 4, by strikes; twenty whole runs first.
- NEXT, by his earlier order: the HAGFISH KNOT (9 of 20) speaks from its first turn by the order of its moves, same cost. Others are over half: left.
1. First three hunts of a run as they are, Act 1 may stay easy. Act 2 and 3 ordinary and hard hunts back to what each cost before, by what they DO (a strike bigger, one strike or kin more, own rule a turn sooner); health only where a hunt ends before its rule has spoken. HAGFISH KNOT gets its rule from turn 1.
2. Bosses: Broadbill 16-20, Auntie Glim 26-32, Carmine 35-42 (add nothing else to Carmine). Starter alone wins Act 1, loses about half with Auntie Glim, never beats Carmine.
4. Words by the tuning's number (rules, terms, wiki, bible, rules.md). sim:loops again: three pieces stay, two are told.
5. No switches (from, spare are only on scratch). Rules tests, client tests that hold a hand, one look by mouse at turns 2 to 5.
LAND draw + first raise as soon as step 2 holds, BEFORE the twenty runs. One board line with old against new by act. If my counts speak against something: say so on the board and take the better way.
### 20:40 three cards + first raise: built and measured on ~/wt/flow (pelagic/flow), NOT YET LANDED
- Tools: value-tools/raise.ts (hunt costs, --rule, --spec to write strikes over without a commit), raiseread.py OLD NEW; /tmp/flow/raise.sh, c2.sh (all hunts of Acts 2, 3 on w1), boss.sh NAME SPEC n from "1 2 3 s t u" (bosses here, s t u = starter alone with the keepsakes of the runs).
- Fresh seeds 92000, 10 fights a hunt, old (two a turn) against new: Act 2 ordinary 12.0 -> 9.9, hard 17.6 -> 17.7; Act 3 ordinary 9.1 -> 8.0, hard 16.1 -> 17.8. Bosses on 93000: Broadbill 15.8, Gloves 15.4, Glim 35.9 (30.8 on 91000), Holdfast 28.2, Carmine 39.1. Starter alone: Act 1 24 of 24 won, Glim 6 of 12 lost, Holdfast 0 of 12, Carmine 12 of 12 lost.
- Hagfish: "Your strikers and guards come back slimed: half power until they eat." Guards slimed too (own.ts, value.ts): slimed before the last turn in 10 of 10 (6 of 10 old).
- sim:loops: one chain as before (Mermaid's Purse + White Glove + Splitting Star+), no chain of two.
- Found on the way: the text game said strikers out of their order (payload.ts nameOf); mended with a test.
- A made-up hunt of the tests draws two (test/helpers/hunt.ts withHunt), so card rows do not move with the tuning.
### 21:35 LANDED c8622c5720 (three a turn, first raise, Hagfish's guards). Table 40, rows in 40/. Board 21:29 and a correction (hunts.test.tsx Goosebeak never seen green; the lead said no second run after the merge).
- Left over: phone look only at turn 2; Phantom Jelly and Brisinga a little cheap (9, 7), The Unfed dear (31), single hunts are 10 fights each.
### 21:53 sparks.test red in the lead's suite: a test's shortcut past the spend step (hand of nine), no fault of the page. Mended with blows.test, landed 5a460fc9c4. The runs go on (c8622c5720; same rules and numbers).
## 22:40 WHAT THREE CARDS A TURN CHANGES IN WORTH (reading and small counts; table 41, build 5a460fc9c4; NOTHING CHANGED)
Counted on 32 fights an arm, same build with two and with three a turn. Small: trust the counts of cards, not the health. The bot inks more readily than a person.

**Where the third card goes: into the ink.** Cards seen a fight +2.2 / +5.5 / +2.5 (Act 1 / 2 / 3), of which inked +1.1 / +3.1 / +2.3 and played +0.4 / +1.7 / 0. Turns with an ink 39 -> 50%, 47 -> 60%, 44 -> 67%. Ink on three turns running: 3 of 32 fights -> 16 of 32.
**The hand's limit hardly bites:** over it in one fight of 32, the Nine Brains and Ambergris pair (22 cards in a turn). Seven in Act 3 can stay.
**The spent pile is not fuller**, but Act 1's small decks run dry: fewer than two cards left to draw as turn 4 opens, 0 of 12 -> 5 of 12. In Acts 2 and 3: 1 of 16.
**Fights are shorter** (table 40: Act 2 ordinary 5.9 -> 5.1 turns, Act 3 5.2 -> 4.5): whatever waits for turn 4 or grows by the turn pays less.
**Chains.** Within a turn I found none that sim:loops does not show; by reading only, no proof. The one that goes round by TURNS is the ink: an ink every turn costs 1, 2, 3.. cards, and five of them (15) did not fit in the 14 cards two a turn give and do fit in 18. With Vampire Squid practised (one card fewer) seven turns of ink cost 22 of 24 cards. I would leave it: every card in the cloud is one not played. It is the first thing to look at if a player says ink is always right.

WHAT I WOULD CHANGE, in this order (seven). 1 to 3 were tried once, 10 fights each, and belong to the "one more correction by act" if players' numbers ask for one. 4 to 7 are untried.
1. PHANTOM JELLY: its rule is bought off with ink now (an arm held up 25 times in 66 turns -> 33 in 53), 16.9 -> 9.1 health in spite of the raise. `from: 3` for 2, all four ribbons written on turn 2; the sentence stays. Tried: 20.3, two of ten lost, so a little too much: with it take 1 off each ribbon (that is not tried).
2. THE UNFED: my raise overshot, 20.6 -> 31.2: a fourth strike sinks one more, and each one sunk feeds it. Take the fourth strike away again, keep the +2. Tried: 19.9 (one of ten lost, as on the old rule).
3. GOOSEBEAK: overshot too, 12.5 -> 21.3. Take away the strikes added on turns 3 and 5, keep the +2 and the frenzy. Tried: 14.2.
4. TIDE TABLE: "On your THIRD turn of each fight, draw two more cards." On turn 4 five of twelve Act 1 decks have not two cards left, and three of ten Act 3 fights are over. This is the one whose reason went away.
5. BLACK WATER, practised: "The hunter takes 2 for each card you inked with this fight", for 3. Cards inked by the end of turn 5 in Act 2: 5.7 -> 7.8, so 17 -> 23 damage for 2 mana; at 2 it is 16, what it was. The plain one stays.
6. STRAWBERRY SQUID: price 4 for 3 (Glow and 3). It counts the turn's own draw, so it strikes three times every turn by itself: Frilled Shark's whole sentence for a mana less, and more with each card drawn or, practised, played.
7. BARRELEYE: its whole offer is a card at every third strike, 0.8 cards a cast before (table 34), and a card is worth less now. Plain "Every second strike of yours in a turn draws you a card."; practised the same "and it grows 1".

LOOKED AT AND LEFT. Nine Brains (3 a turn for 2, but fights are a turn shorter: about 9 -> 10 damage from turn 2). Stir the Silt practised (one food more). Rib Cage (19 health in table 34, the strongest of its kind; a turn less of it is no harm). Moon Snail Collar (three plays in a turn 24 -> 35%, 23 -> 27, 44 -> 51), Cork (four joins 1 -> 6%, 8 -> 7, 8 -> 20), Full Net (no room 2 -> 12%, 10 -> 12, 14 -> 27), Squid Pen, Squirt, Cuttlebone: all better, all were middling or weak. Everything She Knows: the deck does not come round soon enough to take its place. Cairn, Flapjack Octopus: more sources wait in hand in Act 1 only. Brisinga (7.0) and Blackfish (8.8) are cheap on ten fights: wait for players' meetings.
## 23:50 (began 22:38) THE LEAD'S CORRECTION AFTER THE PLAYERS' FORTY (build 00042733ba; in progress, branch pelagic/flow, not landed yet)
- **New measure**: ~/coordinator/value-tools/arrive.ts replays run rows by keys and writes the state at every fight's door (doors-00042733ba.jsonl, 778 fights, all equal to the rows); door.ts fights any hunt from any door; doorread.py reads. On the build as it is, 110 boss doors with new dice against what the runs paid: Broadbill 7.4 / 9.4, Gloves 5.7 / 7.4, Glim 16.6 / 18.2, Holdfast 13.3 / 10.9, Carmine 23.4 / 21.5; all 14.0 / 13.8 (+0.3 +-1.4).
- Changed, by strikes: Act 1 from turn 3 on, Broadbill, Glim, Carmine, three hard hunts of Act 3; Tide Table turn 3, Barreleye every second strike. Specs in content/foes.ts, commits 17a5051040 .. on pelagic/flow.
### 00:05 (24 Dec) LANDED 8b10f77060. Table 42, rows in 42/. Board 00:04. players may play the same twenty starts.
- On fresh dice Act 1's ordinary hunts come to 2.5, not 4 (they were set on seeds 98000: 3.5). Not corrected again: one round, and players' runs decide.
- plan.test timed out at 300 s here under load; on the worker both parts take 48 s and 27 s, green.
- Page tests that play on many turns now give her 400 health (sparks, water); hunts.test's Phantom from turn 1, Broadbill's lobster +12.
- If players' numbers ask for more: ordinary hunts of Act 1 are the first place (Jelly 0.6, Pack Squid 1.5, Tiger 1.6), then Broadbill (15 at the low edge). Carmine is right at full health and ends 8 of 20 because they come to him with 55.
