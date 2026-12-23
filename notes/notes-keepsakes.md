# Keepsakes: notes of the builder (lane ~/wt/keepsakes, branch pelagic/keepsakes)
## 04:00 What is dead, read off value's own ks-2-mid (no new measure)
- Beside Mussel Shell (which does nothing in one fight) the bot's 40 fights are the very same in: Driftwood, Kettle, Moon Snail Collar, Mooring Rope, Rent Book, Whale Rib 98%, Pumice 95, Sea Glass 92, Brass Pulley, Egg Case, Jawbone, Lantern Shard 90, Gizzard Stone, Jar of Stings 82, Ash Tray 78, Warm Stone 75, Mermaid's Purse 72, Rib Cage 62 (saves 0.6).
- Alive though I doubted them: Inkwell 2% the same (saves 6.7: every deck inks with spare sources, so its sentence stays), Twin Pearl 25% (dead in the starter: nothing costs 5), Full Net 50, Cork 32, Diver's Weight, Grave Goods.
- So 19 change: those 18 and Twin Pearl. Whale Tooth cannot be seen in one fight; any deck can eat; left.
## Plan (sentence, line)
- 20 keepsakes changed, 3 of the pool wait for Act 2 (Hollow Stone, Inkwell, Lantern Shard). Sentences: content/keepsakes.ts. Engine: event `plays` (n = which card of the turn), fight count `joins`, statics big_gulp, big_shoal, big_strikes, guard_tough, first_rise, third_grown; name inkedsources; verb fromhome(hand,spent). Gone: kettle, third_pup, fries, homebones, sourceback.
- Test that holds the owner's rule: keepsakes.test.ts, each has a row with only the starter's cards that comes out otherwise without it.
## 04:15 First commit on the lane; 14 test files green (1043), typecheck clean. Next: full suite on a worker, three fights by hand, the page.
