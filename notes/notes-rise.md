# Rise (lane "rise", ~/wt/rise, branch pelagic/rise, from pelagic/screen cbd2d5f5a, begun 18:45 UTC 2026-12-22)

## 18:47 What I read, and a third rule
- Engine: rising is order `r` of END TURN (payload.ts), done in round.ts step 6 by `lift`; `lift(..., off)` and memo.off already make a card cheaper.
- The bot's rough fight (value.ts playedOut) casts each card of the hand once and lets it stand: it cannot see that one that rises can be cast again. Must be mended before a number says anything.
- Rule B ("after the round it goes back") is the same as taking it back at the start of the next turn, but asked a turn too early and with a second order on the page. So my third, C: rising is done in her turn, at once, like an Act: "Once a turn it can go back to your hand, 1 cheaper." It gives up its strike, never its guard (new ones guard). No order at END TURN, nothing to forecast there; the card is in the hand with its new price as soon as it is let go of. New ones cannot rise (as they cannot strike, eat or Act), once a turn closes the loop of a Quick one at price 0.
## 18:48 BY HAND, as it is, fight 1: Broadbill, deck rise, seed 11 (~/play/hand/rise-base-boss): won turn 6, 80 -> 57
- T2 Lanternfish rose: the only thing it could do but die as a guard; a wash. T4 Nautilus could rise beside Pyrosome (4 cards next turn for 3 mana): not worth it, my hand already held more than my mana could pay. T5 not one rise worth its strike and its mana. T6 none.
- The one great turn (T6: False Bottom held, Undertow on Moray, an ink of two ghosts, Moray again for 1 mana: 28 health in one turn) used no Rise at all. What is fun is going up AND down inside one turn; the word does the first half and leaves the second for tomorrow at full price.
- So: hand is never short, mana is, and a body that is awake strikes. A riser pays with both.
## 18:49 BY HAND, as it is, fight 2: Long Legs (act 3, hard), deck rise-late, seed 21 (~/play/hand/rise-base-2): won turn 6, 80 -> 64
- Rising was the best play on T2, T3 and T4 (Lanternfish; Glass Shrimp; Snipe Eel), and it was fun: but only because False Bottom was held from T2 and Brass Pulley ("the first follower you take back each turn costs 1 less") made Lanternfish cost nothing. T5, T6: strike.
- So the discount is what makes a riser worth it, and something paid for joining is what makes it a deck. Each rise cost a guard: 5 health on T4.
## 18:52 BY HAND, rough code for four ways in one tree (env RISE=end0|end1|mine0|mine1, uncommitted)
- A (end1), Auntie Glim, deck rise, seed 5 (rise-A-boss): T1 Snipe Eel rises (left a fry), T3 Snipe Eel and Lanternfish rise, T4 FOUR joins for 5 mana (two at 0), 26 damage, T5 four again; hunter 108 -> 61 by the middle of T5, I at 57. Rising was the best play on every turn but T2. Fun: yes, from T4. What hurts: whoever rises leaves the floor empty in the hunt's turn (7 taken on T3, 8 on T4), so the forecast that must be read is "what am I open to".
- C (mine1), the same fight (rise-C-boss): T3 up, down for 1, Moray: 9 damage and all of it on guard after; T4 up, down for 0, Lanternfish twice, Shrimp: 5 joins, 17 damage, a full floor on guard. Taken by T4: 4 where A took 7 (A had 8 more on T4). The turn reads itself: the fish goes up, its card lies there with its new price, it comes down.
- B (mine0: as C, but the price never falls; the same as "after the round it goes back", decided a turn later), Broadbill, deck rise, seed 11 (rise-B-boss, to T5): Lanternfish could guard and still go up, better than as it is. But T5 asks 3 of my 5 mana to have Nautilus draw again with five cards in hand I cannot pay for. The same dead end as today: the word costs a card's mana each turn, and mana is what I am short of. B alone is no answer.
- So C, with the price falling. Next: the bot must see it (value.ts plays each card once and lets it stand), then numbers for all four.
- (The clock times above are the files' own, read back; I had guessed them at first.)
## 18:56 Measures begin
- The bot's rough fight now has those with Rise go up and come down (value.ts `up`, middling.ts Deeds `again`, `joined`: learned by doing it, no card named). Tools: ~/coordinator/rise-tools (go.sh runs ab.ts on a worker in a tree of its own; got.sh fetches and reads). r1 = 12 seeds, three points of a run, ways end0 end1 mine0 mine1 and mine1 with the bot liking a rise by 2 and 4 more, w2.
## 19:10 r1 read (20 fights a way, paired on seed, deck and fight; stopped there, enough to choose)
- Health lost a fight, Hard, the search player: as it was (end0) 22.2 +-5.2, one lost. A (end1) 20.9, against as it was -1.4 +-3.1: nothing. B (mine0) 15.8, -6.4 +-4.2. C (mine1) 13.2, -9.0 +-4.6. Liking a rise by 2 or 4 more changes nothing (-8.8): the bot sees what rising is worth by itself.
- So C, measured as well as by hand. 1.96 standard errors: a gain is likely, its size is not known.
## 19:10 C built in the rules (commits 6a9c5238e and after): an act 'rise:f3' like an Act, memo.rose on the card, once a turn by the card's uid. Gone: the order r at END TURN, the one-turn Rise mark, risers in the hand's limit.
- Cards: Moray, Feather Star, Cleaner Shrimp (plain; practised: 'and can still guard') have the word; Dim Water 'When you lay it, any follower can rise.'; The Night Rise 'all followers have Rise and join Quick', practised 2 less each rise.
- r2 (w1, seeds 1..14) and r2b (w2, 101..114): rise, bones, shoal, gulp, vent at three points, the rule as committed. The workers are crowded (load 35 to 50 on 8 cores).
## 19:19 The lead's count of rising turns (players, addendum 72), and what I take from it
- Asked: does "it strikes, then rises" (D) beat C, since half of the gains were paid for with a strike? Reckoned by the turns, not measured: over two turns D gives one strike and one joining, on guard in one hunt's turn; or two joinings and no guard. C gives one strike and one joining, on guard in one; or two joinings and on guard in both. So C has all that D has and one line more, the price falls the same, and D needs an order at END TURN. D is out.
- Asked: is there one worth rising a second time at two and three mana? Old pool: Lanternfish did 85 of 139 rises. Now Moray and Nautilus at three, Feather Star, Cleaner Shrimp, Glass Shrimp and Snipe Eel at two. The next measure counts rises by card.
## 19:36 The loop, the promise, the merge
- LONGEST TURN (rise-tools/long.ts, a beam over a turn's acts, inks left out). Rise alone with all the lead names at once (Nautilus+, Pyrosome+, False Bottom, The Night Rise+, Dim Water, price-0 fish, Brass Pulley): 16 acts on 8 mana, 22 on 20. It ends because a card rises once a turn by its uid.
- BUT with Undertow (costs 0), Comb Jelly and Nautilus+ a turn never ended: 89 acts and 1056 mana when the search was stopped, and the same on pelagic/screen before my rule (99 acts, 1240 mana). Not Rise's doing: the spent pile is shuffled back within the turn, so Undertow draws itself again.
- CLOSED BY A RULE: core has the switch `playedStaysOut` (beast plays with it): what is played this turn stays in the spent pile until the next. One line in content/index.ts. Now 34 acts for the same worst deck at 8 and at 20 mana; 36 random decks of the build: median 10, two above 20 (23, 31), all end. Said in words.ts, terms, wiki, rules.md; two tests in test/turn.test.ts (the first fails without the switch).
- Promise: client/test/promised.test.tsx now rises in its random fights (loose.ts left it out): what is told while the fish hangs over the hand is what comes, life, guards and plan.
- Hold of the fish over the hand: its card lies in the hand with the new price ringed; a hint once a browser. Shots ~/play/rise/w2.
- r2 + r2b, 57 to 59 fights a build, Hard, search player, three points of a run: rise 13.0 +-2.0 (59 of 59 won), shoal 14.2 +-2.1, gulp 16.8 +-2.9, bones 17.9 +-2.5, vent 35.6 +-3.6. Bosses 1/2/3: rise 5.2 / 29.4 / 14.3, bones 8.6 / 34.2 / 13.6, shoal 7.7 / 30.3 / 24.2 (5 to 10 fights each: only the first says anything). I ended r2 there.
- forced1: 30 whole runs on Hard, every card whose first build is Rise always taken (rise-tools/forced.sh), seeds dev from 240, w1, since 19:34. Its free pair is value's hard30 (152a02963) on the same seeds.
## 19:42 BY HAND, the final rule: Broadbill, deck rise, seed 5, Hard (~/play/hand/rise-D-boss): won turn 7
- T4: False Bottom held; Glass Shrimp and Lanternfish go up (Lanternfish grows by it), come down for 1 and 0: two joinings, hunter -2, Lanternfish 3/3 -> 7/7, both on guard, 14 damage stopped whole. The old rule had no such turn: up meant an open floor.
- T5: Nautilus joins (draws Undertow), Lanternfish up and down, Undertow and the Nautilus again for 1 (draws two more), second Lanternfish, Krill and its fry: 6 joinings, nothing reaches me.
- T6, the peak: the little Lanternfish up and down, Undertow on Krill, Krill and fry, Snipe Eel, Nautilus for the third time (draws 3), Comb Jelly for the seventh joining (+6 mana), Pyrosome, Glass Shrimp: ten joinings, the big Lanternfish 10/10 -> 21/21 and strikes for 21. T7 won.
- What I learned as a player: the big one strikes and stays, the small ones go up. A riser loses what False Bottom gave it (8/8 came back 4/4): I missed that on T5. On the page its card over the hand says 4/4 before it is let go.
- Found: Glass Shrimp (Glow and Drift) asked for Drift once it had risen, with only Glow left. Mended: a two-coloured cost that has lost one is paid with any mana (mana.ts `less`).
## 19:58 Before landing
- The held card on a phone was the desk's card cut off; now drawn as the phone's hand draws it (Card `brief` from the hand's own slot). Shots ~/play/rise/w4p. Desk ~/play/rise/w3.
- Merged pelagic/screen e0e221c53 (4cdb1e36f). Both suites on w4: rise-tools/suite.sh <worker>, read with suite.sh read rules|client <worker>.
- r3 (w1): rise as it is against Moray, Feather Star or Cleaner Shrimp without the word, 8 seeds a point, and rises by card. forced1 (w1): 30 whole runs, no row yet at 19:56, four processes.
- The lead: say the commit on the board once landed, then players play Rise forced on the same thirty starts.
## 20:04 LANDED: pelagic/screen 11537bdb7 (here and on origin), pelagic/rise the same
- Rules 1371 of 1371 on w4 at 4cdb1e36f. Client 384 of 385 there; the red one was UNDO's test, which did not know a rise by name; mended and green alone (f9f72e4ff). The merge on top (d8394fd98: lines, hunts' numbers) typechecks.
- Still to read: r3 (which cards rise, the three new Rise words), forced1, and players' thirty.
## 20:32 LANDED 668cd3165: the hand makes room while a riser is held
- The lead's picture (six cards, 1728 by 934): the coming card lay under the last one. Now fight.tsx lays one place more while one that may rise is held (water.tsx useRiser), the cards glide (left .16s), a row too long scrolls to its end and stays there for the card. water.browser.ts scene `room`: 1, 6, 8, 12 cards, desk and phone, all clear.
- Also landed: a risen card shows its new price from the first moment (handViewOf), a two-coloured cost, the phone's card.
## 20:37 LANDED b78f8c178: the bot's value no longer throws
- r3 ended by "Cannot read properties of null (reading 'again')": a Mimic Octopus that joined as a FRY has its card but the key "fry", and The Night Rise lets it rise. value.ts Body.deeds is never null now. Test in value.test.ts, red on the old code. Players told: rows in .bad on 11537bdb7 are to be played again.
- Free choice on cd46c2d15: 25 of 30 (addendum 81), so the aim for Rise forced is 17 of 30.
- r4 (w2, since now): bosses 1, 2, 3 for rise, bones, shoal, 16 seeds each from 301, Hard. Both suites on w4.
