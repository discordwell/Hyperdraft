# Keepsakes: notes of the builder (lane ~/wt/keepsakes, branch pelagic/keepsakes)
## 03:55 What is dead, read off value's own ks-2-mid (no new measure)
- Beside Mussel Shell (which does nothing in one fight) the bot's 40 fights are the very same in: Driftwood, Kettle, Moon Snail Collar, Mooring Rope, Rent Book, Whale Rib 98%, Pumice 95, Sea Glass 92, Brass Pulley, Egg Case, Jawbone, Lantern Shard 90, Gizzard Stone, Jar of Stings 82, Ash Tray 78, Warm Stone 75, Mermaid's Purse 72, Rib Cage 62 (saves 0.6).
- Alive though I doubted them: Inkwell 2% the same (saves 6.7: every deck inks with spare sources, so its sentence stays), Twin Pearl 25% (dead in the starter: nothing costs 5), Full Net 50, Cork 32, Diver's Weight, Grave Goods.
- So 19 change: those 18 and Twin Pearl. Whale Tooth cannot be seen in one fight; any deck can eat; left.
## Plan (sentence, line)
- 20 keepsakes changed, 3 of the pool wait for Act 2 (Hollow Stone, Inkwell, Lantern Shard). Sentences: content/keepsakes.ts. Engine: event `plays` (n = which card of the turn), fight count `joins`, statics big_gulp, big_shoal, big_strikes, guard_tough, first_rise, third_grown; name inkedsources; verb fromhome(hand,spent). Gone: kettle, third_pup, fries, homebones, sourceback.
- Test that holds the owner's rule: keepsakes.test.ts, each has a row with only the starter's cards that comes out otherwise without it.
## 04:03 First commit on the lane; 14 test files green (1043), typecheck clean. Next: full suite on a worker, three fights by hand, the page.
## 04:24 Played, looked, merged
- By hand, starter deck, Hard: Brass Pulley at I Counted Six (won on turn 6, a whole Wreckfish on turn 2, later a free one a turn), Driftwood and Pumice at Stragglers (won on turn 5, 9 lost; two sources inked on turn 3 gave Bosun and a Wreckfish), Rent Book, Kettle and Mooring Rope at A Curtain of Threads (won on turn 5; Bosun struck twice each turn, 9 of the 20 were the Book's). Glad of all six. Found and mended: a riser's price left the Pulley's 1 out; the Rope was told as "+0 power".
- On the page at 1728 by 934: twenty tooltips and the nine longest tiles read well, none cut.
- Table running on w3: Act 1's 10 middling decks, 4 hunts, 19 keepsakes beside none and Mussel Shell (/tmp/ksp-keeps/ks1.jsonl there).
## 05:05 The table, the second pass, landed (pelagic/screen c167835cb9)
- One table (w3, Act 1's 10 middling decks, 4 hunts, 40 fights each, Hard, 6000 steps), beside Mussel Shell. Fights the same / health saved / turns shorter: Mermaid's Purse 0%/2.2/1.0, Driftwood 0/2.1/1.1, Mooring Rope 8/1.9/0.3, Rib Cage 8/1.5/1.2, Gizzard Stone 22/1.4/0.2, Warm Stone 8/1.1/0.9, Kettle 12/1.0/0.7, Jar of Stings 10/0.8/0.8, Rent Book 18/0.8/0.7, Twin Pearl 22/0.6/0, Jawbone 20/0.6/0.4, Brass Pulley 22/0.5/-0.3, Lantern Shard 20/0.4/0.9, Ash Tray 0/0.3/0.5, Egg Case 0/0.2/0.2, Pumice 50/-0.7/0.1. A plain fight there costs only 3.0, so the health saved is small and mostly inside the noise: the first number is the one to read.
- Still dead in it: Moon Snail Collar at the fourth card (92% the same), Sea Glass at three strikers (95%). So the Collar asks for the third card (2 mana) and Sea Glass for two strikers. NOT measured again. By hand, starter deck, Hard: the Collar fired on turns 2, 3 and 4 at Stragglers (four cards on turn 2, 8 health lost, about to win on turn 5); Sea Glass let two Wreckfish past two Threads for 10 at A Curtain of Threads (15 lost, about to win on turn 6).
- Whale Rib cannot show there: those decks have nothing at home.
- Sea Glass does nothing in a hunt where nothing waits to block.
