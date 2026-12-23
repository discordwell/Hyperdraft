# The pool, designed from the turn (cards-engine)

The pool is `cards-engine.json`: 88 reward cards (39 common, 32 uncommon, 17 rare), the four starters, the Mayfly (made by other cards, never offered), 6 lanterns, 25 relics to find, 6 from bosses. 36 of today's reward cards stay (most with a new upgrade, a few with a number moved), 27 are changed, 25 are new, 19 of today's go.

To check it, from `yard/`: `python3 tools/pool/check_pool.py ~/moth-notes/cards-engine.json --keywords=waits,burns --given=one-left,lantern,thin,thick`

## The turn

Some numbers fall as you play and some rise, and every card reads one of them.

- **Falling:** your energy, the cards in your hand, the cards in your draw pile.
- **Rising:** the cards you played, the cards you drew, your Block, the cards burned, the marks on the foe.
- **To hit exactly:** 1 energy left, an empty hand, an empty draw pile, the first card of the turn, the last three cards.

So a hand has an early card (First Light, Mist Veil, Deep Water, Hold Fast), a late card (Afterglow, Arc Lamp, Skim), and a moment to land on. The new idea that ties it to the wick: **the wick catches each time your energy becomes exactly 1.** It can happen many times in a turn. Fuel lifts you to 2, a card that costs 1 brings you back, and it catches again. That is the sound worth making.

Two sorts of card make the engine. **Fuel** (energy, or more cards than it cost) burns when played. **Work** (blows, Block, marks) stays in the deck. So the fuel leaves and the work stays, and the second time through your deck you meet every fair card you ever took.

## The six plans

**The wick.** Hover at one energy: up with fuel, down with a card that costs 1, and each landing pays (Pilot Light, Spark Shower, Twin Flint). It breaks on a card that costs 2, or when the fuel is gone.
*How a run comes to it:* Twin Flint, or an early Trim the Wick, Lantern Spark or Pilot Light; then every Marsh Wisp and Fan the Wick is worth more than a blow. The Everburning Lamp turns it inside out.

**The harbour wall.** Raise Block early in the turn, then hit with it: hold the blow (Shellback, Mirror Bay), or throw the whole wall and stand bare (Breakers). It is the heavy plan: fewer cards, dearer ones, little damage taken. It breaks when the first hand has no Block in it.
*How:* Harbour Lamp, or Breakwater and Shellback in the first three fights; Ballast, Sea Wall and Sluice Gate decide whether it is slow and safe or one big turn.

**The ash.** Burn the wrong card for the right one; everything burned makes the rest hit harder. Some cards want to be burned, not played. It breaks when there is nothing left to burn, or when you burned what you needed.
*How:* Hot Coals, or Kindling and Moult, which also deal with Soot. A dark choice that puts Soot in the deck becomes a gift. Wildfire is the whole plan in one card.

**The brine.** Mark first, then cash: Red Buoy draws a card for each different mark, Sea Sparkle gives an energy for each, Salt the Wound makes the Bleeding hurt once for each. It breaks when the foe falls too soon and takes the marks with it.
*How:* Red Glass, or Nettle Sting and Ink Cloud; Feeding Frenzy makes three small marks better than one big one, and Red Tide makes any card with many hits a brine card.

**The tide.** Do less today for a turn that should not be possible tomorrow; hold a card while it grows (Long Swell, Match Safe). It breaks on the turn you wait, when the big hit comes.
*How:* Oil Jar, or Dusk Oil and Long Swell. It is also where deck size is played: Deep Water and Sea Chest want a thick deck, Turning Tide, Low Ebb and Rip Tide a thin one.

**The wings.** Many small plays, Mayflies, and the hand emptied to the last card. It breaks on one card you cannot play: Soot, or the 2-cost you took because it was fair.
*How:* Paper Lantern, or Hatch and Leave the Nest; Moth Swarm and Murmuration make the length of the turn its own reward.

| Plan | Changes how you play: common | uncommon | rare | Payoff |
| --- | --- | --- | --- | --- |
| Wick | Pilot Light | Break the Lamp | Everburning Lamp | White Flame, Fresnel Lens |
| Harbour | Shellback | Breakers, Ballast | Sluice Gate, Sea Wall | Mirror Bay |
| Ash | Paper Boat, Driftwood | Tinderbox, Fireflies | Wildfire, Relight | Daybreak, Live Ember |
| Brine | Red Buoy | Feeding Frenzy | Red Tide | Salt the Wound, Blood Moon |
| Tide | Long Swell, Deep Water | Turning Tide | High Water, Spring Tide | Comet Tail, Long Swell |
| Wings | Hatch, Leave the Nest | Moth Swarm, Updraft | Murmuration, Dawn Chorus | Arc Lamp, Skim |

## The ten I am proudest of

1. **Everburning Lamp** (rare, 2). When the wick catches, burn the top card of your draw pile and gain 1 energy. Every card that costs 1 is free and your own deck is the oil. You cannot rest on 1 while there is a card to burn, so the lantern goes out, unless you burn the pile to the bottom. Soundings can put Soot on top for it to eat, and Driftwood pays twice.
2. **Pilot Light** (common, 1). When the wick catches, deal 4 damage to every foe. One common, and you count your energy differently for the rest of the run.
3. **Break the Lamp** (uncommon, 0). Your lantern goes out. Gain 1 energy for each fight it stayed lit. The streak is a bank, and this is the day you rob it. Dead when the lantern is out.
4. **Fresnel Lens** (rare, 1). Damage equal to your energy, once for each card you played. One number falls and one rises; the player looks for the top of the hill. Flame rides on every hit.
5. **Bank the Fire** (uncommon, 1). Lose all your Flame, gain 4 Block for each, and it comes back next turn. It makes the streak worth something to a wall. With High Water the Flame comes back twice, and nobody will say so.
6. **Fireflies** (uncommon, 1). Burn up to 3 cards from your hand and add 2 Mayflies for each. The dead cards become the turn, Soot first.
7. **Tinderbox** (uncommon, 2). When a card burns, draw 1 card and lose 1 health. The strongest engine under a rare, and it asks each turn how much you want it.
8. **Red Tide** (rare, 2). When a card hits a Bleeding foe, its Bleeding hurts it too. Four small hits become four deep ones, and a Mayfly is suddenly a weapon.
9. **Leave the Nest** (common, 1). Deal 9 damage. If your hand is empty, draw 2 cards. Every card you ever consider taking now has to be one you can play.
10. **Murmuration** (rare, 2). Play your last 3 cards again. The order of the three cards before it is the whole puzzle.

## The bridges

Every plan shares cards with all five others. The ones that matter:

- wick and harbour: Trim the Wick, Mist Veil, Reef Knot; Hard to Port (Block to Flame), Anchor Light and Bank the Fire (Flame to Block)
- wick and wings: Fan the Wick, Wing Beats, Fresnel Lens, Full Sail, Updraft (Flame to cards)
- wick and tide: Match Safe, Night Watch, Dusk Oil, Slack Water
- wick and ash: Driftwood, Salt Kiln, Everburning Lamp
- wick and brine: Nettle Sting, Sea Sparkle; the relics Sounding Line and Blue Flame
- harbour and tide: Mirror Bay, Ballast, Hold Fast, Flood Tide; the relic Tide Table
- harbour and ash: Moult, Paper Boat
- harbour and wings: Sea Foam, Spun Silk, Sluice Gate
- harbour and brine: Razor Shells
- ash and wings: Hatch, Fireflies, Moth Swarm, Tinderbox, Wildfire
- ash and brine: Charcoal
- tide and wings: Skim, Dawn Chorus, Soundings, Low Ebb
- brine and wings: Fishhook, Red Tide, Bottle Shard

## What the engine must gain

| Rule | In the player's words | Who wants it |
| --- | --- | --- |
| The wick catches (a trigger, and a count this turn) | The wick catches each time your energy becomes exactly 1. | Pilot Light, Spark Shower, Everburning Lamp, Twin Flint, Double Wick; the upgrades of Fan the Wick, Lantern Spark, Candle Stub |
| Cards touch the lantern: read the streak, put it out, hold it | Your lantern goes out. / won't go out after this fight. | Break the Lamp, White Flame, Lightkeeper, Storm Shutter, Snuffer, Keeper's Log, North Star |
| Turns waited (the keyword Pocket, said "Waits.") | It stays in your hand until you play it. | Match Safe, Long Swell, Mirror Bay, Long Fuse, Hush's upgrade |
| When burned | This happens whenever the card burns, by any fire. | Paper Boat, Driftwood, Charcoal |
| Mayflies: a card may add cards to the hand | A Mayfly costs 0: deal 3 damage. Burns. | Hatch, Fireflies, Moth Swarm, Mayfly Jar |
| A trigger when a card burns | | Tinderbox, Charred Rope, Ash Urn |
| More counts: hand, draw pile, cards drawn this turn, deck | | Hold Fast, Leave the Nest, Bell Buoy, Paper Kite; Deep Water, Low Ebb; Skim, Dawn Chorus, Plumb Line; Sea Chest, Slim Volume |
| "For every N" in an amount | | Moth Swarm, Sluice Gate, Paper Lantern and six upgrades |
| Losing Flame or Block as a price | You need the Flame to play it. | Bank the Fire, Updraft, Glass Chimney, Breakers |
| Burning from the draw pile | | Everburning Lamp, Sootfall, Turning Tide |
| What waits for next turn: now, twice, or counted | | Spring Tide, High Water, Tide Table |
| Bleeding hurts now | It hurts for its number and falls by 1, as on the foe's turn. | Salt the Wound, Red Tide (which also needs a trigger on a hit), Rust Water's upgrade |
| Play again | | Murmuration, Conch, Hailstorm's upgrade |
| Take back from the ash | | Relight, Ash Urn, Wildfire's upgrade |
| The draw pile refills (a trigger) | | Turning Tide, Rip Tide. Only two; the weakest claim here |

Exact points: a card played again never plays others again. The Everburning Lamp gives nothing when the draw pile is empty. Sluice Gate counts the highest ten reached this turn, so losing Block and gaining it back does not count twice. Block kept between turns, "costs less", and marks that do not fade are in the engine already as hooks.

## What makes a middling card cost something

1. **Fuel leaves, work stays.** By the second time through the deck, a fair card is a larger share of it.
2. **A card you cannot use holds the hand open.** Leave the Nest, Bell Buoy, Paper Kite and Updraft's upgrade pay for an empty hand.
3. **The pile takes longer to come round.** Low Ebb, Turning Tide, Rip Tide and Slim Volume pay a thin deck.
4. **Drawing is bought:** a card burned, health (Tinderbox), Flame (Updraft), Block (Sluice Gate), or landing on 1.

I put the pool in a small model on paper: one foe that never falls, three turns, 60 shuffles for each deck, a search that plays each turn well. "Fair" is *deal 9 for 1* or *gain 8 Block for 1*. What adding fair cards does to the damage of three turns, no Flame at the start:

| Finished deck of 18 or 19 | Damage in turns 1, 2, 3 | Plays in its longest turn: middle, best | 1 fair card | 4 | 8 |
| --- | --- | --- | --- | --- | --- |
| Wick, with the Everburning Lamp | 276, 110, 63 | 15, 20 | +5% | +14% | +33% |
| Harbour | 131, 129, 96 | 7, 10 | -4% | -12% | -21% |
| Ash | 96, 209, 228 | 9, 17 | -3% | -14% | -25% |
| Brine | 129, 215, 299 | 10, 12 | -8% | -23% | -43% |
| Tide | 55, 205, 443 | 12, 21 | -5% | -31% | -59% |
| Wings | 217, 120, 116 | 11, 17 | -6% | -10% | -20% |

The starting deck goes the other way: one fair blow adds about 6%. So early on you take the fair card, and later you pass. The Everburning Lamp is the exception on purpose: it burns the fair cards.

The order matters. The same turn-1 hands played in any legal order do 18% to 34% of the damage of the best order found.

## Endless turns, and the price that ends each

One rule holds the pool together: **an energy that comes back again and again always takes something that does not.** Only one card costs 0 and does not burn (Updraft), and it eats Flame.

| The turn that will not end | What it costs |
| --- | --- |
| Everburning Lamp with cards that replace themselves (Red Buoy, Soundings, Twin Flint) | A card of your deck for each energy. It stops when the pile is gone, and next turn you have what is left. |
| Relight with any fuel, best with Paper Kite or Twin Flint | 4 health each time round |
| Tinderbox with Mayflies and fuel | 1 health a card |
| Updraft with Flame makers | 3 Flame each, and making Flame costs energy |
| Turning Tide in a tiny deck | A card each time round |
| Wildfire | Every card goes once |

I ran random small decks (2 to 7 cards, 1 to 3 powers or relics) through the model, looking for a turn of 45 plays or more. It found a real fault: Updraft's upgrade gave its Flame back, and with High Water and Spring Tide it ran away. I changed that upgrade and ran 290,000 more. Every long turn then cost health, except one of 52 plays that stopped by itself when the Lamp had eaten the deck. The model holds every card as it is offered but only some of the upgrades, so whoever builds the pool should run the search again in the real game.

`economy.ts` stops a turn at 30 plays. With Mayflies an honest turn can reach that. I would raise it to 60: the prices do the work.

## What the checker still shows, and why it stays

- **3 pairs with one effect.** Cocoon and Anchor Light: a starter is plain Block. Marsh Wisp and Low Ebb: the tool matches the word "Burns". Twin Flint and Paper Kite: both draw 1, one for landing on 1, one for having nothing left; they pull a deck two ways.
- **3 cards of one plain effect.** Ink Cloud is the clean start of the brine (two kinds of mark, for the cards that count kinds; its upgrade adds the third). Hatch and Spring Tide only look plain: one makes three cards, the other moves a turn.
- **1 want that few supply.** "On top of the draw pile" is wanted by the Everburning Lamp alone, and Soundings, Slack Water and Lantern Hook supply it. It is a thing to find, not a plan.
- **11 upgrades of a number.** In 8 the number is what the card multiplies by. Murmuration repeats 5 cards and not 3. Tinderbox and High Water cost 1 less, which is a whole turn earlier.
- **4 upgrades with a stock line.** Three gain "Waits." on cards whose whole question is when. Ballast loses its price.

## From playing today's game

I played three runs by hand in text on Hard: one won through the Act 2 boss (Oil Jar), one through the Act 1 boss (Twin Flint), one through its first hard fight (Hot Coals). I did not finish any of the three.

- The best moment was a first turn in which Cocoon had to come before First Light, so that both foes fell and one energy was left. The puzzle works when the order decides it.
- Landing on exactly 1 is too easy while there is a Cocoon to throw in. Dearer cards, cards that cost 0 and cards that give energy make it a question again.
- With ten Flame or more every card is "deal ten", and the number of hits is all that counts. So this pool gives Flame other uses (Block, cards, energy, Bleeding).
- White Flame on a long streak ended a two-foe fight on turn 1. Its price here is the streak.
- I put out a lantern worth 18 Flame by forgetting one card. It hurt in a good way. Snuffer and Storm Shutter are for that.

## What goes

Life Raft, Cinder Coat, Hollow Hull, Beach Fire, Sun Fleck, Gale Lantern, Prism, Salt Spray, Drift Net, Flashbulb, Searchlight, Echo Chamber, Low Flight, Twin Stars, Fog Horn, Mooring Line, Signal Flare, Shallows, Moonrise. Each was a number and a keyword, or did another card's job. Prism is the one I would miss: Red Buoy and Bottle Shard have its job, but not its two turns of Exposed.

## What I doubt

- **Too many new things to learn?** Six new words (the wick catches, Waits, Burns, When burned, Mayfly, mark) and some fifteen rules. If it must shrink, cut first: the refill trigger, "play again", then Mayflies with four pieces at once.
- **The sizes are from a model, not the game.** It has one foe, no hits taken, and the search sees its draws. Trust the comparisons more than the numbers.
- **The Everburning Lamp with Spark Shower and White Flame** did over 800 on turn 1 with 8 Flame at the start. It takes two rares and burns the deck, and I would let it live, but the last boss (567 health) falls to it.
- **The harbour is the plainest plan.** It plays 7 cards and not 15. I think a heavy plan is right beside five quick ones; someone may call it slow.
- **Sea Chest** pays for 25 cards, which a careless run holds by Act 3 anyway. It may want 30.
- **Long streaks.** At 20 Flame and more, any card with many hits beats every other plan. That is a number in `wick.ts` and not in the cards; I would look at 2, then 1 for each win after the fifth.
