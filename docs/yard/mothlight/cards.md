# The cards

This is the pool for the round that began on 2026-12-22, on paper. It answers the part called "The cards" in [next.md](next.md). None of it is built yet.

There are 86 cards to find: 40 common, 29 uncommon and 17 rare. Beside them stand the four starting cards, the Firefly that other cards make, six starting lanterns, 24 relics to find and six from bosses. Of today's 82 cards, 57 stay and 25 go. Twenty-nine cards are new.

The numbers come from a small model of the rules ([what was tried on paper](#what-was-tried-on-paper)). They are a first setting. Tune them by self-play once the cards exist.

## How the cards are worded

A card says what happens and nothing else. The same words mean the same thing on every card.

| Words | Meaning |
| --- | --- |
| Burns | After you play it, the card is out of this fight. Today's cards say Exhaust. |
| Burn a card | Choose a card in your hand. It is out of this fight. |
| Burned this fight | The cards that are out of this fight, whatever burned them. |
| Stays | The card stays in your hand when your turn ends. Today's cards say Pocket. |
| With 1 energy left | You have 1 energy after you paid for the card. |
| The wick catches | Your energy has just become 1, or a card says that the wick catches. |
| Light, lit, dark | A light is one fight in a row won with 1 energy left. Your lantern is lit with one light or more, and dark with none. |
| Mark | Bleeding, Exposed and Shaken are marks. A card marks a foe when it puts one of them on it. |
| Next turn | It happens after your next draw. Until then it is a line in the Next turn list on the page. |
| The foe, every foe | The foe you played the card on, and all of them. |
| Power | The card stays in play and works until the fight ends. |

A card's damage takes Flame. So does damage that a card sets for next turn. Damage from a Power, a relic or Bleeding is exactly the number written.

In the tables, **Also** names the other plans that want the card. **Rules** lists the [new rules](#the-rules-the-engine-lacks) it needs. A plus after a number means that only the upgraded card needs that rule, and "small" points to the [small things](#small-things) after the rules. Where the cell is empty, the engine of 2026-12-22 can already do what the card says.

## The starting cards

Every run starts with three First Light, two Afterglow, four Cocoon and one Wing Dust, as today. Hard adds one Soot.

| Card | Cost | Text | Upgraded | Job |
| --- | --- | --- | --- | --- |
| **First Light** `beam` | 1 | Deal 4 damage, 3 more for each energy left. | Deal 4 damage, 5 more for each energy left. | First card of a turn |
| **Afterglow** `wake` | 1 | Deal 4 damage, 4 more for each card you played this turn. | Deal 4 damage, 6 more for each card you played this turn. | Last card of a turn |
| **Cocoon** `fold` | 1 | Gain 6 Block. | Gain 6 Block. With 1 energy left, gain 6 more. | Plain Block |
| **Wing Dust** `dust` | 0 | Gain 2 Block. Draw a card. Burns. | Gain 2 Block. Draw 2 cards. Burns. | A free play that burns |

Other cards make the Firefly, `firefly`. It costs 0 and says "Deal 3 damage. Burns." No page offers it, and it has no upgrade.

## The Wick

You hold one energy back. Landing on 1 pays in Flame, cards and damage, and some cards make the wick catch several times in a turn. The lights of a long streak are a second store, which you can spend on one fight.

- **Starts it.** Lantern Spark, Trim the Wick and Pilot Light.
- **Changes how you play.** Pilot Light at common, Burn Both Ends at uncommon, and Smoulder, Night Watch and Everburning Lamp at rare.
- **Pays off.** Spark Shower and White Flame.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Lantern Spark** `pilot` | 1 | common | Deal 8 damage. With 1 energy left, gain 2 Flame. | Deal 8 damage. Gain 2 Flame for each time the wick caught this turn. | Flame for landing on 1 |  | 2+ |
| **Trim the Wick** `trim` | 1 | common | Gain 5 Block. With 1 energy left, draw 2 cards. | Gain 5 Block. With 1 or 2 energy left, draw 2 cards. | Cards for landing on 1 | the Wall |  |
| **Candle Stub** `stump` | 1 | common | With 0 energy left, gain 1. The wick catches 2 more times. Burns. | With 0 energy left, gain 1. The wick catches again for each time it caught this turn. Burns. | Gets from 0 to 1, and sets off what waits for a catch |  | 2 |
| **Marsh Wisp** `wisp` | 0 | common | Gain 1 energy. Put 2 Shadows on top of your draw pile. Burns. | Stays. Gain 1 energy. Put 2 Shadows on top of your draw pile. Burns. | Energy now, paid with two empty draws | the Ash, the Wings | 4 |
| **Pilot Light** `pilotlight` (Power) | 1 | common | Whenever the wick catches, deal 8 damage to every foe. | Whenever the wick catches, deal 8 damage to every foe, 1 more for each Flame you have. | Makes you cross 1 more than once a turn |  | 2 |
| **Cover the Lamp** `cover` | 1 | common | Gain 4 Block. However you win this fight, your lantern stays lit. Burns. | Gain 4 Block. However you win this fight, your lantern gains a light. Burns. | Protects the streak for a card and an energy | the Wall | 1 |
| **Strike a Match** `match` | 0 | common | Gain 1 Flame, or 5 while your lantern is dark. Burns. | Gain 1 Flame, or 5 Flame and 1 energy while your lantern is dark. Burns. | Flame once the streak is broken | the Wings | 1 |
| **Spark Shower** `spark` | 1 | uncommon | Deal 4 damage, and again for each time the wick caught this turn. | Deal 4 damage to every foe, and again for each time the wick caught this turn. | Payoff: hits for catches |  | 2 |
| **Pour the Oil** `pour` | 0 | uncommon | Spend all but 1 energy. For each, gain 4 Flame. Burns. | Spend all but 1 energy. For each, gain 4 Flame and draw a card. Burns. | A whole turn turned into Flame |  | 3 |
| **Burn Both Ends** `ends` | 0 | uncommon | Put out a light in your lantern. Gain 1 energy and draw 2 cards. Burns. | Put out a light, or lose 5 health in the dark. Gain 1 energy and draw 2 cards. Burns. | A light for energy and cards | the Wings | 1, 14 |
| **Night Watch** `vigil` (Power) | 1 | rare | End your turn with 1 energy: next turn, gain 1 energy and draw 3 cards. | End your turn with 1 energy: next turn, draw 3 cards and gain 1 energy, 1 more each time. | One energy kept makes the next turn big | the Tide | small+ |
| **Smoulder** `smoulder` (Power) | 1 | rare | 0 energy counts as 1. | 0 energy and 2 energy both count as 1. | Changes the one number everything reads |  | 2 |
| **Everburning Lamp** `everlamp` (Power) | 3 | rare | Whenever the wick catches, burn the top card of your draw pile and gain 1 energy. | Whenever the wick catches, burn the top card of your draw pile and gain its cost in energy, at least 1. | Burns the draw pile for energy | the Ash | 2, 5 |
| **White Flame** `furnace` | 1 | rare | Double your Flame. Put out every light in your lantern. Burns. | Double your Flame. Put out every light in your lantern and draw a card for each. Burns. | Payoff: the whole streak for one fight |  | 1, 14 |

## The Wall

You stand behind Block and strike with it. Block is gone when your next turn starts, so each turn asks what to do with it. You can carry it over, double it, or give it all up in one blow.

- **Starts it.** Shellback, Breakwater and Life Raft.
- **Changes how you play.** Life Raft and Turn the Wave at common, Spray, Anchor Light and Twin Stars at uncommon, and Sea Wall at rare.
- **Pays off.** Breakwater, Breakers and Mirror Bay.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Shellback** `shellback` | 1 | common | Stays. Deal 7 damage plus your Block. | Stays. Deal 7 damage plus your Block. With 15 or more Block, costs nothing. | Payoff that waits for the Block |  | 6+ |
| **Breakwater** `jetty` | 2 | common | Gain 8 Block. Deal damage equal to your Block. | Gain 8 Block. Deal damage equal to your Block to every foe. | Block and blow in one |  |  |
| **Reef Knot** `reef` | 1 | common | Gain 5 Block. With 12 or more Block, gain 1 energy. Burns. | Gain 5 Block. Gain 1 energy for every 12 Block you have. Burns. | Energy for Block |  | 11+ |
| **Life Raft** `raft` | 1 | common | Gain 7 Block. Your Block stays for your next turn. | Gain 7 Block. Your Block stays for your next 2 turns. | Carries Block over a turn | the Tide | 9 |
| **Turn the Wave** `wave` | 1 | common | Gain 5 Block. Until your next turn, foes take the damage your Block stops. | Gain 5 Block. Until your next turn, foes take twice the damage your Block stops. | Blocked blows hit back |  | 9 |
| **Cupped Hands** `cupped` | 0 | common | Spend all but 1 energy. For each, gain 6 Block. | Spend all but 1 energy. For each, gain 6 Block and draw a card. | Lands on 1 from any energy | the Wick | 3 |
| **Lightkeeper** `keeper` | 2 | uncommon | Gain 3 Block for each light in your lantern. | Gain 3 Block for each light in your lantern and 1 for each Flame. | The streak as Block | the Wick | 1 |
| **Anchor Light** `anchor` (Power) | 1 | uncommon | Whenever you gain Flame, gain 5 Block. | Whenever you gain Flame, gain 3 Block for each Flame gained. | Flame as Block | the Wick | 12+ |
| **Sea Glass** `glass` | 1 | uncommon | Double your Block. Burns. | Double your Block. | Doubles the Block you have |  |  |
| **Breakers** `breakers` | 0 | uncommon | Lose all your Block. Deal 3 times that much damage to every foe. | Lose all your Block. Deal 3 times that much damage to every foe. Next turn, gain it back. | Payoff: gives up the wall |  | 8+, 14 |
| **Spray** `spray` (Power) | 1 | uncommon | Gain 5 Block. Whenever a card gives you Block, deal 4 damage to every foe. | Gain 5 Block. Whenever you gain Block, deal 4 damage to every foe. | Rewards many small Blocks | the Wings | 12 |
| **Twin Stars** `twins` | 1 | uncommon | Your next card this turn happens twice. | Your next 2 cards this turn happen twice. | Doubles the best card you hold | the Tide | 10 |
| **Sea Wall** `wall` (Power) | 2 | rare | Gain 6 Block. When your turn ends, deal damage equal to your Block to every foe. | Gain 6 Block. When your turn ends, deal damage equal to your Block to every foe twice. | All your Block strikes, every turn |  |  |
| **Mirror Bay** `mirror` | 2 | rare | Stays. Deal damage equal to your Block 3 times. | Stays. Deal damage equal to your Block 3 times. Costs 1 less for each turn it stayed. | Payoff: Block and Flame in the same blow | the Wick | 6+, 7+ |

## The Ash

A burned card is out of the fight, and it raises every card that counts what has burned. Some cards are worth more burned than played. The deck gets thinner as the fight goes on, so its good cards come back sooner.

- **Starts it.** Kindling, Moult, Live Ember and Sootfall.
- **Changes how you play.** Sootfall at common, Tinderbox at uncommon, and Burn the Boats at rare.
- **Pays off.** Live Ember, Flying Cinders and Daybreak.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Kindling** `kindling` | 0 | common | Burn a card. Draw a card. Burns. | Burn up to 3 cards. Draw as many. Burns. | Two cards burned for no energy | the Wings | 5 |
| **Moult** `moult` | 1 | common | Burn a card. Gain 2 Block for each card burned this fight. | Burn up to 3 cards. Gain 2 Block for each card burned this fight. | Block that grows with the pile | the Wall | 5 |
| **Live Ember** `ember` | 1 | common | Deal 4 damage, 5 more for each card burned this fight. | You may burn a card. Deal 4 damage, 5 more for each card burned this fight. | Payoff: one great blow |  |  |
| **Paper Boat** `boat` | 1 | common | Gain 6 Block. When this burns, draw 2 cards. | Gain 6 Block. When this burns, draw 2 cards and gain 6 Block. | Fuel that pays in cards | the Wall | 5 |
| **Driftwood** `driftwood` | 1 | common | Deal 8 damage. When this burns, gain 1 energy. | Deal 8 damage. When this burns, gain 1 energy and deal 8 damage to every foe. | Fuel that pays in energy |  | 5 |
| **Feed the Wick** `feed` | 0 | common | Burn a card. With 1 energy left, gain 2 Flame. | Burn up to 2 cards. With 1 energy left, gain 2 Flame for each. | Burns a card each time it comes | the Wick | 5 |
| **Sootfall** `sootfall` | 1 | common | Burn the top 3 cards of your draw pile. Deal 5 damage to every foe. | Burn the top 3 cards of your draw pile. Deal 3 damage to every foe for each card burned this fight. | Burns three at once, unseen |  | 5 |
| **Tinderbox** `tinder` (Power) | 2 | uncommon | Whenever a card burns, draw a card. Burn a card now. | Whenever a card burns, draw a card. Burn up to 3 cards now. | Every burn draws a card back | the Wings | 5 |
| **Salt Kiln** `kiln` | 1 | uncommon | Burn up to 2 cards. Gain 1 Flame for each card burned this fight. Burns. | Burn any number of cards. Gain 1 Flame for each card burned this fight. Burns. | The pile as Flame | the Wick |  |
| **Flying Cinders** `cinders` | 2 | uncommon | Deal 4 damage, and again for each card burned this fight. | Deal 4 damage to every foe, and again for each card burned this fight. | Payoff: many small hits | the Wick |  |
| **Letters Home** `letters` | none | uncommon | Stays. Cannot be played. When this burns, gain 3 Flame and draw 2 cards. | Stays. Cannot be played. When this burns, gain 3 Flame and 1 energy, and draw 2 cards. | A dead card until something burns it | the Wick | 5, small |
| **Ash Moths** `ashmoths` | 1 | uncommon | Burn up to 3 cards. For each, put a Firefly in your hand. | Burn any number of cards. For each, put a Firefly in your hand. | Dead cards into free plays | the Wings | 4, 5 |
| **Daybreak** `sunrise` | 2 | rare | Deal 8 damage to every foe, 10 more for each card burned this fight. | Deal 8 damage to every foe, 10 more for each card burned this fight. Costs 1 less for every 3 burned. | Payoff: everyone at once |  | 6+ |
| **Burn the Boats** `boats` (Power) | 2 | rare | Your cards cost nothing. Every card you play burns. | Draw 3 cards. Your cards cost nothing. Every card you play burns. | The fight must end before the deck does | the Wings | 5, 6 |
| **Beach Fire** `bonfire` | 1 | rare | Burn your hand. Draw as many cards. Burns. | Burn your hand. Draw as many cards and gain 1 energy. Burns. | A second hand |  | 5 |

## The Brine

Bleeding does its damage as the foe's turn comes, so you mark early and wait. Cards that count marks turn the wait into one blow. This plan needs no Flame and no light, so a broken streak costs it the least.

- **Starts it.** Salt Spray, Fishhook, Rust Water and Ink Cloud.
- **Changes how you play.** Red Buoy at common, Feeding Frenzy and Sea Sparkle at uncommon, and Red Tide at rare.
- **Pays off.** Rust Water, Urchin Spines and Blood Moon.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Salt Spray** `salt` | 1 | common | Apply 5 Bleeding. With 1 energy left, apply 5 more. | Apply 5 Bleeding to every foe. With 1 energy left, apply 5 more. | The most Bleeding for one energy | the Wick |  |
| **Fishhook** `barb` | 0 | common | Apply 2 Bleeding. The foe bleeds at once. Burns. | Apply 2 Bleeding to every foe. They bleed at once. Burns. | A free mark that hurts at once | the Wings | 13 |
| **Rust Water** `rust` | 1 | common | Deal 5 damage, 2 more for each Bleeding on the foe. | Deal 5 damage, 2 more for each Bleeding on the foe. Then it bleeds at once. | Payoff: one blow by its Bleeding |  | 13+ |
| **Ink Cloud** `squid` | 1 | common | Apply 1 Shaken, and 1 Bleeding for each card in your hand. | Apply 1 Shaken to every foe, and 1 Bleeding for each card in your hand. | Best with a full hand |  | 11 |
| **Red Buoy** `buoy` | 1 | common | Apply 2 Exposed. Draw a card for each kind of mark on the foe. | Apply 2 Exposed. Draw a card and gain 1 Flame for each kind of mark on the foe. | Cards for different marks |  |  |
| **Drift Net** `drift` | 1 | common | Gain 5 Block. Move every mark on you to a foe. | Gain 5 Block. Move every mark on you to every foe. | Gives their marks back | the Wall | 13 |
| **Prism** `prism` | 1 | uncommon | Apply 2 Exposed. Every other foe gets all the marks this one has. | Apply 2 Exposed and 3 Bleeding. Every other foe gets all the marks this one has. | One foe's marks to all |  | 13 |
| **Urchin Spines** `spines` | 1 | uncommon | Apply 3 Bleeding. Deal damage equal to its Bleeding, once for each kind of mark on it. | Apply 3 Bleeding. Deal damage equal to its Bleeding, once for each kind of mark on it and once more. | Payoff: Bleeding times marks | the Wick |  |
| **Razor Shells** `shells` | 1 | uncommon | Apply 3 Bleeding. Gain Block equal to the foe's Bleeding. | Apply 3 Bleeding. Gain Block equal to the Bleeding on every foe. | Bleeding as Block | the Wall | 11+ |
| **Feeding Frenzy** `shoal` (Power) | 1 | uncommon | Apply 2 Bleeding to every foe. Whenever a card marks a foe, deal 10 damage to it. | Apply 2 Bleeding to every foe. Whenever a card marks a foe, deal it 10 damage plus its Bleeding. | Every mark is a hit |  | 13 |
| **Nettle Sting** `sting` | 2 | uncommon | Deal 6 damage. Apply Bleeding equal to the damage done. Burns. | Deal 6 damage to every foe. Apply Bleeding equal to the damage done. Burns. | One great blow becomes Bleeding | the Wick | 13 |
| **Sea Sparkle** `sparkle` | 0 | uncommon | Gain 1 energy for each kind of mark on a foe. Burns. | Gain 1 energy and draw a card for each kind of mark on a foe. Burns. | Energy for different marks | the Wings |  |
| **Red Tide** `red` (Power) | 1 | rare | Apply 3 Bleeding to every foe. Your hits do 1 more damage for each Bleeding on the foe. | Each turn, apply 3 Bleeding to every foe. Your hits do 1 more damage for each Bleeding on the foe. | Bleeding adds to every hit | the Wings | 13 |
| **Blood Moon** `shark` | 1 | rare | Apply 3 Bleeding. Then double its Bleeding. Burns. | Apply 3 Bleeding. Then triple its Bleeding. Burns. | Payoff: doubles what is there |  |  |

## The Tide

You give up part of this turn for a larger next one. What you have set stands in a list on the page, and some cards count its lines.

- **Starts it.** Dusk Oil, Signal Flare, Ripples and Mooring Line.
- **Changes how you play.** Undertow at common, Comet Tail and Groundswell at uncommon, and High Water and Spring Tide at rare.
- **Pays off.** Undertow, Open the Sluice and Comet Tail.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Dusk Oil** `dusk` | 1 | common | Next turn, gain 2 energy. Burns. | Next turn, gain 2 energy and draw 2 cards. Burns. | Energy for a turn's wait |  |  |
| **Signal Flare** `flare` | 1 | common | Deal 7 damage. Next turn, draw 2 cards. | Deal 7 damage. Next turn, draw 2 cards and gain 1 energy. | Cards for a turn's wait |  |  |
| **Ripples** `ripples` | 1 | common | Next turn, deal 15 damage to every foe. | Each of your next 2 turns, deal 15 damage to every foe. | Damage for a turn's wait |  | 8+ |
| **Mooring Line** `mooring` | 1 | common | Gain 5 Block. Next turn, gain 4 Block. | Gain 5 Block. Each of your next 2 turns, gain 4 Block. | Block now and Block later | the Wall | 8+ |
| **Soundings** `soundings` | 1 | common | Draw 3 cards. Put one from your hand on top of your draw pile. | Draw 4 cards. Put 2 from your hand on top of your draw pile. | Chooses what comes next | the Ash |  |
| **Long Swell** `swell` | 1 | common | Stays. Deal 5 damage, 6 more for each turn it stayed. | Stays. Deal 6 damage, doubled for each turn it stayed. | Grows while you hold it |  | 7 |
| **Undertow** `under` | 1 | common | Deal 6 damage, 9 more for each thing set for next turn. | Deal 6 damage, 9 more for each thing set for next turn. Next turn, deal it again. | Payoff: counts what is coming |  | 8 |
| **Low Water** `low` | 1 | common | Deal 4 damage, 1 more for each card in your draw pile. Costs nothing while that pile is empty. | Deal 4 damage, 1 more for each card in your draw pile. While it is empty, costs nothing and hits twice. | Reads the size of the deck | the Ash, the Wings | 6, 11 |
| **Open the Sluice** `sluice` | 0 | uncommon | Spend all but 1 energy. For each, deal 7 damage to every foe. | Spend all but 1 energy. For each, deal 7 damage to every foe. Next turn, do it again. | Payoff: a turn of saved energy | the Wick | 3, 8+ |
| **Moonrise** `tonight` | 1 | uncommon | Next turn, gain 6 Flame. Burns. | Each of your next 2 turns, gain 6 Flame. Burns. | Flame for a turn's wait | the Wick | 8+ |
| **Comet Tail** `comet` | 2 | uncommon | Next turn, deal 8 damage to every foe, once for each card you play this turn. | Stays. Next turn, deal 8 damage to every foe, once for each card you play this turn. | This turn's plays strike next turn | the Wings | 8 |
| **Groundswell** `groundswell` | 3 | uncommon | Stays. Costs 1 less for each turn it stayed. Deal 16 damage to every foe. | Stays. Costs 1 less for each turn it stayed. Deal 7 damage to every foe 3 times. | Free if you can wait |  | 6, 7 |
| **Hush** `hush` | 3 | uncommon | A foe loses its next move. Costs 1 less for each thing set for next turn. Burns. | A foe loses its next move. Draw 2 cards. Costs 1 less for each thing set for next turn. Burns. | Stops one foe for a turn, cheap once you wait for something |  | 6, 8 |
| **Dead Calm** `still` | 3, 2 upgraded | rare | No foe moves this turn. Your hand and your Block stay for your next turn. Burns. | No foe moves this turn. Your hand and your Block stay for your next turn. Burns. | A turn in which nothing is lost | the Wall | 9 |
| **Spring Tide** `spring` | 1 | rare | Everything set for next turn happens now, and again next turn. Burns. | Stays. Everything set for next turn happens now, and again next turn. Burns. | Payoff: what is set happens now and again |  | 8 |
| **High Water** `highwater` (Power) | 1 | rare | Next turn, draw a card. Whatever you set for next turn happens twice. | Next turn, draw a card. Whatever you set for next turn happens 3 times. | Waiting pays double |  | 8 |

## The Wings

You play many cheap cards. Fireflies are plays that cost nothing, and a few cards give back energy or cards once the turn is long. The order of the cards matters more here than in any other plan.

- **Starts it.** Open the Jar, Sea Foam and Cast Off.
- **Changes how you play.** Open the Jar and Cast Off at common, Moth Dance at uncommon, and Every Third Wave and Dawn Chorus at rare.
- **Pays off.** Slipstream and Echo Chamber.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Open the Jar** `openjar` | 1 | common | Put 2 Fireflies in your hand. | Put 2 Fireflies in your hand, or 4 with 1 energy left. | Two plays more for one energy | the Ash | 4 |
| **Sea Foam** `foam` | 1 | common | Gain 3 Block for each card you played this turn. | Gain 3 Block for each card you played this turn. After 4 cards, costs nothing. | Plays as Block | the Wall | 6+ |
| **Cast Off** `launch` | 1 | common | Gain 2 Block. If this is your first card this turn, gain 1 energy. | Gain 2 Block. If this is your first card this turn, gain 1 energy and a Firefly. | A free start to a turn |  | 4+ |
| **Low Flight** `swoop` | 1 | common | Deal 6 damage. With 0 energy left, hit again. | Deal 6 damage. With 0 energy left, hit again for each card you played this turn. | Pays you to let go of the last energy | the Wick |  |
| **Leave the Nest** `nest` | 1 | common | Deal 8 damage. After 4 other cards this turn, gain 2 energy. Burns. | Deal 8 damage. After 4 other cards this turn, hit again and gain 2 energy. Burns. | Energy in the middle of a long turn |  |  |
| **Kingfisher** `diver` | 1 | common | Deal 9 damage. If it fells the foe, gain 1 energy and draw 2 cards. | Deal 9 damage. If it fells the foe, gain 1 energy, draw 2 cards and take this card back. | Asks whom to finish first |  | small+ |
| **Slipstream** `stream` | 4 | uncommon | Deal 7 damage twice. Costs 1 less for each card you played this turn. | Deal 7 damage 3 times. Costs 1 less for each card you played this turn. | Payoff: free after a long turn | the Wick | 6 |
| **Moth Dance** `dance` (Power) | 1 | uncommon | Put a Firefly in your hand. Whenever you play a card that costs nothing, deal 5 damage to every foe. | Each turn, put a Firefly in your hand. Whenever you play a card that costs nothing, deal 5 damage to every foe. | Free cards strike everyone | the Ash | 4, 12 |
| **Updraft** `updraft` | 0 | uncommon | Lose 3 Flame. Draw 2 cards. | Lose 3 Flame. Draw until you hold 5 cards. | Flame into cards | the Wick | 11+, 14 |
| **Moth Swarm** `swarm` | 1 | uncommon | Put a Firefly in your hand for each card you played this turn. | Put a Firefly in your hand for each card you played this turn. Your Fireflies do 2 more damage this fight. | A long turn makes a longer one | the Ash | 4 |
| **Echo Chamber** `echo` | 1 | rare | Deal 3 damage, once for each card you played this turn. | Deal 3 damage to every foe, once for each card you played this turn. | Payoff: plays times Flame | the Wick |  |
| **Dawn Chorus** `chorus` (Power) | 1 | rare | Draw 2 cards. Each card you draw after the first 5 in a turn deals 8 damage to every foe. | Draw 2 cards. Each card you draw after the first 5 in a turn deals 8 damage, plus your Flame, to every foe. | Drawing is the attack | the Tide, the Ash | 11, 12 |
| **Every Third Wave** `third` (Power) | 2 | rare | Every third card you play in a turn happens twice. | Every third card you play happens twice, counted on from turn to turn. | Makes the order of cards matter | the Wall | 10 |

## Starting lanterns

A run offers three of the six. Each asks for a different deck.

| Name | Text | What it asks for | Plans | Rules |
| --- | --- | --- | --- | --- |
| **Twin Flint** `flint` | Whenever the wick catches, draw a card. | Cross 1 often | the Wick | 2 |
| **Storm Lantern** `storm` | When you end your turn with 1 energy, gain 5 Block. | The energy you keep protects you | the Wick, the Tide |  |
| **Hot Coals** `coal` | Once 2 cards have burned in a fight, gain 1 more energy each turn. | Burn early | the Ash |  |
| **Dark Lantern** `dark` | Gain 1 more energy each turn. Your lantern never stays lit. | A deck whose blows do not need Flame | the Brine, the Wall | 1 |
| **Oil Jar** `jar` | Energy you do not spend stays for your next turn. | Save for one great turn | the Tide |  |
| **Paper Lantern** `paper` | The fifth card you play each turn gives 1 energy. | Cheap cards, many of them | the Wings | 12 |

## Relics to find

A relic changes what is worth playing. None of them is only a number at the start of a fight.

| Name | Rarity | Text | What it asks for | Plans | Rules |
| --- | --- | --- | --- | --- | --- |
| **Lamplighter's Fee** `fee` | common | When your lantern would go out, pay 15 gold and it stays lit. | Gold for the streak | the Wick | 1 |
| **Owl Feather** `owl` | common | While your lantern is dark, draw 1 more card each turn. | Comfort in the dark, or a reason to stay there | the Brine, the Wings | 1 |
| **Warm Stone** `stone` | common | Resting puts 2 lights in your lantern. | A reason to rest while unhurt | the Wick, the Wall | 1 |
| **Limpet** `shell` | common | Block you have when you win is there when the next fight starts. | The last card of a fight may be Block | the Wall | 9 |
| **Ash Pan** `ashpan` | common | When you draw Soot or a Shadow, it burns and you draw a card. | Bad cards become fuel | the Ash | 5 |
| **Charred Rope** `rope` | common | Whenever a card burns, gain 2 Block. | Block for burning | the Ash, the Wall | 5 |
| **Gaff Hook** `gaff` | common | When a foe falls, its marks go to another foe. | Bleeding is never wasted | the Brine | 13 |
| **Lantern Hook** `hook` | common | When your turn ends, the leftmost card in your hand stays. | Keep one card for the right turn | the Tide, the Wick |  |
| **Paper Kite** `kite` | common | The first card you play each turn that costs nothing draws a card. | Makes one free card a turn worth having | the Wings, the Ash | 12 |
| **Porch Lamp** `porch` | uncommon | While your lantern is lit, your first card each turn costs 1 less. | First play the dear one | the Wick, the Wall | 1, 6 |
| **Blue Flame** `flame` | uncommon | Winning with 0 energy keeps your lantern lit, but adds no light. | Half a miss | the Wick, the Wings | 1 |
| **Ground Lens** `lens` | uncommon | First Light hits every foe. | The first card of a run stays worth playing | the Wick, the Tide | small |
| **Whalebone** `whale` | uncommon | When your Block stops a whole attack, gain 2 Flame. | Block to the last point | the Wall, the Wick | 9 |
| **Warm Nest** `warmnest` | uncommon | Whenever you play a Cocoon, put a Firefly in your hand. | Keep the Cocoons | the Wings, the Wall | 4 |
| **Glass Float** `tide` | uncommon | After a turn of 2 cards or fewer, gain 1 more energy. | Dear cards, or a turn let go | the Tide, the Wall | small |
| **Tide Table** `table` | uncommon | When your turn ends, gain 5 Block for each thing set for next turn. | Safe while you wait | the Tide | 8 |
| **Wind Chime** `chime` | uncommon | When your turn ends, deal 2 damage to every foe for each card you played. | Every play counts, Block too | the Wings |  |
| **Salt Lamp** `lamp` | uncommon | Whenever you gain Flame, every foe gets 2 Bleeding. | Flame cards mark as well | the Brine, the Wick |  |
| **Double Wick** `wick` | rare | 2 energy counts as 1. | Two chances to land | the Wick | 2 |
| **Reading Lamp** `reading` | rare | Cards you take while your lantern is lit come upgraded. | The streak shapes the deck | the Wick | 1 |
| **Sounding Line** `line` | rare | Whenever a card marks a foe, gain 1 Flame. | Many small marks | the Brine, the Wick | 13 |
| **Moon Dial** `dial` | rare | The first thing you set for next turn in a fight comes again every turn. | Choose the first one well | the Tide | 8 |
| **Firefly Jar** `fireflyjar` | rare | Each turn starts with a Firefly in your hand. | One free play every turn | the Wings, the Ash | 4 |
| **Plimsoll Line** `plimsoll` | rare | With fewer than 15 cards in your deck, 1 more energy each turn. With more than 25, draw 2 more cards. | Go thin or go thick | the Ash, the Tide | 11 |

Lantern Hook, Wind Chime, Sounding Line, Tide Clock and Glass Float (there called Slack Water) come from the branch `yard-moth-pool`, where their code can be read.

## Relics from bosses

Each gives something every turn and takes something for it.

| Name | Text | What it asks for | Plans | Rules |
| --- | --- | --- | --- | --- |
| **North Star** `star` | 1 more energy each turn. Your lantern holds no more than 3 lights. | Energy for the long streak | the Wall, the Brine, the Tide | 1 |
| **Star Chart** `chart` | Draw 2 more cards each turn. Every fight you win puts a Soot in your deck. | More cards, and more bad ones | the Ash, the Wings | small |
| **Tide Clock** `clock` | 2 more energy each turn. Draw 2 fewer cards each turn. | Dear cards, few of them | the Tide, the Wall |  |
| **Black Candle** `candle` | The card that brings you to 1 energy happens twice. End a turn on any other number and lose 3 health. | Every turn has one right last card | the Wick | 2, 10, 14 |
| **Coral Crown** `crown` | Marks never fade, on foes or on you. | One mark is enough, theirs too | the Brine | 13 |
| **Storm Glass** `coat` | Your hand stays when your turn ends. Draw 2 fewer cards each turn. | Build the turn you want | the Tide, the Wick |  |

## The rules the engine lacks

There are 14 of them, and each serves at least three cards or relics. A fault in today's game comes first, because several of the new cards make it common.

### The fault: a win after your turn has ended

A fight can be won after your turn ends, by Bleeding or by a blow set for next turn. By then your unused energy is gone, or the new turn's energy has come. So the lantern goes out although you ended the turn on 1. The engine does this today: a foe that Bleeding fells after a turn ended on 1 energy puts the lantern out, unless you hold the Oil Jar.

Keep the energy you ended your turn on. A win between that moment and your next play reads the kept number. The mend needs a test of its own, and it can land before any of the cards.

### 1. Lights

Used by Cover the Lamp, Strike a Match, Burn Both Ends, White Flame, Lightkeeper, Dark Lantern, Lamplighter's Fee, Owl Feather, Warm Stone, Porch Lamp, Blue Flame, Reading Lamp and North Star.

- The streak becomes a number in the fight that cards read, spend and add to. It starts as the run's streak.
- Each light gives 2 Flame as a fight starts, as today. A light put out later does not take that Flame back.
- Burn Both Ends and White Flame put lights out at once. What a card puts out stays out, whatever protects the lantern.
- When you win, the table below sets the lights for the next fight. Take the first row that applies. The North Star then lowers the number to 3.
- Strike a Match and Porch Lamp read the lights at the moment they are used. Owl Feather reads them as your turn starts.
- Reading Lamp upgrades every card that joins your deck while a light burns, from a reward, a shop or a choice on the road. The page shows the card upgraded before you take it.
- A run with the Dark Lantern is not offered the cards and relics that would do nothing or cost nothing there. They are Cover the Lamp, Burn Both Ends, Lightkeeper, Lamplighter's Fee, Warm Stone, Porch Lamp, Blue Flame, Reading Lamp and North Star.

| How you win | Lights for the next fight |
| --- | --- |
| You hold the Dark Lantern | None |
| Your energy counts as 1, or you played an upgraded Cover the Lamp | One more than you have now |
| You played Cover the Lamp, or you hold the Blue Flame and have 0 energy | As many as you have now |
| You hold Lamplighter's Fee, have a light and have 15 gold | As many as you have now, and you pay the 15 gold |
| None of these | None |

This belongs in `mechanics/wick.ts`, whose `close` already decides the streak. `offerWeight` can hold back cards. Relics have no such step yet.

### 2. The wick catches

Used by Candle Stub, Pilot Light, Spark Shower, Smoulder, Everburning Lamp, Twin Flint, Double Wick and Black Candle, and by the upgraded Lantern Spark.

- An energy of 1 counts as 1. With Smoulder, 0 counts too. With Double Wick or an upgraded Smoulder, 2 counts too.
- Everything that asks for 1 energy asks this one question. That is every card with "With 1 energy left", Night Watch, Storm Lantern, the Flame at your turn's end, the win, and Black Candle.
- The number itself does not change. A card that asks for 0 energy still finds 0.
- The wick catches when your energy changes, during your turn, to a number that counts as 1. Paying, gaining and spending down can all do it. So with Smoulder, going from 1 to 0 is another catch.
- The energy you get as a turn starts does not count.
- Candle Stub makes the wick catch without a change of energy. Each of those catches is like any other, and your energy stays as it is. The upgraded one counts this turn's catches after its own energy has come.
- The number of catches this turn goes up at once, so a card counts the catch that paying for it made. The number starts again each turn.
- What a catch sets off waits until the card's own words are done. If the card has won the fight, nothing more happens, so your energy stays where it is.
- What a catch sets off can make the wick catch again. Those catches wait in order.

The engine has no hook for a change of energy. Add one that says the old number and the new one.

### 3. Spend all but 1

Used by Pour the Oil, Cupped Hands and Open the Sluice.

- Your energy becomes 1, and "for each" counts what you spent. The wick catches once.
- You cannot play the card with 1 energy or less.
- The card costs 0, so it is also a card that costs nothing.
- When the card happens twice, you spend once and both times count what you spent.

### 4. Cards made in a fight

Used by Marsh Wisp, Ash Moths, Open the Jar, Moth Dance, Moth Swarm, Warm Nest and Firefly Jar, and by the upgraded Cast Off.

- A Firefly goes to your hand. When your hand is full, it is not made.
- A Firefly lives only in your hand. When your turn ends, or when anything would move it to a pile, it is gone. That is not burning.
- A Firefly you play burns. It counts as a card burned and as a card played.
- This keeps a turn finite. If a Firefly could reach the draw pile, Everburning Lamp and Tinderbox could run on it for ever.
- An upgraded Moth Swarm adds 2 damage to every Firefly for the rest of the fight, those in your hand included.
- The Shadows of Marsh Wisp are the ones foes already give. They are gone after the fight.

Cards may not use `addCard` or `addJunk` today. Allow both in `OPS_ALLOWED_IN.card`, and give a card a way to be gone when it leaves the hand.

### 5. Burning

Used by Everburning Lamp, Kindling, Moult, Paper Boat, Driftwood, Feed the Wick, Sootfall, Tinderbox, Letters Home, Ash Moths, Burn the Boats, Beach Fire, Ash Pan and Charred Rope.

- "Burn a card" makes you choose one while you hold one. "Up to" and "any number" let you stop at none. If you hold none, the rest of the card still happens.
- "As many" and "for each" count the cards that this card burned.
- Burning from the draw pile takes its top cards, unseen, as many as there are. The discard pile is not shuffled in for it. With an empty draw pile Everburning Lamp does nothing and gives no energy.
- "When this burns" and "whenever a card burns" answer every way of burning: chosen, taken from the draw pile, or played.
- For each card that burns, the count goes up first. Then the card's own words happen, then relics, then Powers.
- When a card burns several, they are fixed first. Cards drawn on the way are not among them.
- A Power stays in play and does not burn, also with Burn the Boats.
- Ash Pan burns a Soot or a Shadow as you draw it, and you draw another card in its place.

The count exists (`exhausted`), and `exhaustFromHand` already asks for "up to" some cards. A choice you must make and a hook for a card that reaches that pile do not exist.

### 6. Costs that change

Used by Burn the Boats, Low Water, Groundswell, Hush, Slipstream and Porch Lamp, and by the upgraded Shellback, Mirror Bay, Daybreak and Sea Foam.

- The card shows what it costs now, never less than 0.
- "Costs nothing" means that you paid 0 for the card, whatever lowered it. Moth Dance and Paper Kite read what you paid.
- The card's own words come first, then Porch Lamp. Burn the Boats sets the cost to 0.
- Hush costs 1 less for each line in the Next turn list ([rule 8](#8-what-is-set-for-next-turn)).

`costLess` does this.

### 7. Turns a card stayed

Used by Long Swell and Groundswell, and by the upgraded Mirror Bay.

- A card in your hand counts the ends of your turns it has been there for. It starts at 0 and goes back to 0 when it leaves your hand.
- It counts whatever kept it: its own word, Lantern Hook, Dead Calm or Storm Glass.
- The card shows the number its words come to now.

### 8. What is set for next turn

Used by Undertow, Comet Tail, Hush, Spring Tide, High Water, Tide Table and Moon Dial, and by the upgraded Breakers, Ripples, Mooring Line, Open the Sluice and Moonrise.

- A card that sets something adds one line to the Next turn list, also when the line holds two results. One line is one thing.
- Night Watch adds its line as your turn ends, before Tide Table counts the lines.
- The lines happen after your draw, in the order they were set. Then they are gone. "Each of your next 2 turns" puts the line back once.
- The number in a line is fixed when it is set. Flame and marks are read when the blow lands. Today's engine reads every count when the line happens, so Undertow, Open the Sluice and Breakers need this.
- Comet Tail's number is fixed as your turn ends. It counts every card you played that turn, itself included.
- A blow set for one foe goes to the foe with the most health if the first has fallen.
- With High Water each line happens twice, or three times when it is upgraded. It is still one line.
- Spring Tide does every line now, in order, and leaves the list as it was. Comet Tail then counts the cards played so far. You cannot play Spring Tide while the list is empty.
- Moon Dial puts the first line of a fight back each time it has happened.
- Block that stays, cards that stay and a foe's lost move are not on the list.

Core keeps the list already (`enc.delayed`).

### 9. Block that stays, and what Block stops

Used by Life Raft, Turn the Wave, Dead Calm, Limpet and Whalebone.

- With Life Raft or Dead Calm all your Block is still there after your next turn starts. The upgraded Life Raft does it twice. Two of them do not add up.
- Limpet's Block is there on the first turn of the next fight and goes as the second turn starts.
- With Turn the Wave, each hit gives the foe that made it as much damage as your Block stopped. Two of them each give it back.
- Whalebone pays when a foe's attack is over and none of its hits cost you health.

`keepsBlock` does the first. `afterHit` has to say which foe hit and how much Block stopped.

### 10. Happens twice

Used by Twin Stars, Every Third Wave and Black Candle.

- The card's words are done twice, one time after the other. You pay once, it is one card played, and it burns once.
- A card happens twice at most, whatever asks for it.
- The second time goes to the same foe. If that foe has fallen, it goes to the one with the most health. If the fight is won, there is no second time.
- "With 1 energy left" is read again the second time.
- A Power leaves a second copy of itself in play for this fight.
- Every Third Wave counts the cards you played this turn before it came into play. The upgraded one goes on counting from turn to turn.
- Black Candle doubles a card whose cost or words bring your energy to 1. Its 3 health can end the run, so the page's forecast has to show the loss.

`playedEffect` in `engine/encounter.ts` is where core already adds to what a played card does.

### 11. New counts

Used by Ink Cloud, Low Water, Dawn Chorus and Plimsoll Line, and by the upgraded Reef Knot, Razor Shells and Updraft.

- The other cards in your hand, for Ink Cloud.
- The cards in your draw pile, for Low Water.
- The cards you drew this turn, the first five included, for Dawn Chorus.
- The cards in your deck as the fight starts, for Plimsoll Line. Cards made in the fight do not count.
- The Bleeding on all foes together, for the upgraded Razor Shells.
- Every 12 Block, for the upgraded Reef Knot.
- How many cards your hand lacks to hold 5, for the upgraded Updraft.

### 12. What watches your plays

Used by Spray, Moth Dance, Dawn Chorus, Paper Lantern and Paper Kite, and by the upgraded Anchor Light.

- A Power or a relic answers after the card's words are done.
- A Power does not see what its own card did before the word "Whenever".
- Spray answers each time a card gives you Block, and Cupped Hands gives its Block once for each energy. Block from a Power or a relic does not count until Spray is upgraded.
- The upgraded Anchor Light reads how much Flame came.
- Paper Lantern answers the fifth card you play each turn.

The round's new foes bring a hook, `cardPlayed`, that serves this rule. `blockGained` has to say what gave the Block.

### 13. Marks

Used by Fishhook, Drift Net, Prism, Feeding Frenzy, Nettle Sting, Red Tide, Gaff Hook, Sounding Line and Coral Crown, and by the upgraded Rust Water.

- A card marks a foe once for each kind of mark it puts on it. What a Power or a relic puts on a foe is not a card's mark.
- That last part prevents an endless loop. Salt Lamp turns Flame into marks and Sounding Line turns marks into Flame. The engine's `statusApplied` trigger takes `by: "enemy"` today and needs `by: "card"`, and `triggerFeeds` has to know it.
- A foe that bleeds at once loses health equal to its Bleeding. Block does not stop it. Then its Bleeding falls by 1.
- Drift Net moves every mark on you, with its full number, to the foe.
- Prism gives every other foe as much of each mark as the first foe has, on top of its own.
- Gaff Hook moves the marks of a foe that fell to the foe with the most health.
- Red Tide adds to a hit beside Flame, before Exposed raises it. The hook `foeHit`, which also comes with the new foes, runs after Exposed. So this needs a step before it.
- Nettle Sting counts the health the hit took, so what Block stopped does not count.
- With Coral Crown no mark falls by itself, and Bleeding stays as it is when it hurts. The static `enemyStatusesStay` does part of this, for foes only.

### 14. Prices other than energy

Used by Burn Both Ends, White Flame, Breakers, Updraft and Black Candle.

- You cannot play a card whose price you cannot pay. Updraft needs 3 Flame, Breakers needs Block, and Burn Both Ends needs a light.
- The upgraded Burn Both Ends takes 5 health only while the lantern is dark, and not when you have 5 or less.
- White Flame can be played with no light. It then only doubles your Flame.

### Small things

- The upgraded Night Watch remembers how often it has paid in this fight.
- The upgraded Kingfisher comes back to your hand (`playedTo`).
- Letters Home is a card like any other, but it refuses to be played (`canPlay`).
- With Ground Lens, First Light needs no foe chosen.
- Glass Float reads the cards you played as your turn ends and pays as the next one starts. It adds no line to the list.
- Star Chart's Soot joins the deck after the fight is won.

## What was tried on paper

Three runs were played card by card in the text game on Hard. One was won. Two were left in Act 2.

The rest comes from a model of the rules above. It is about 300 lines long and is not in the repository. It plays a deck through four fights of about Act 2's size: two foes (125 and 58 health), one foe (130), three foes (48 each) and a boss (300). It searches the orders of play and keeps the best one it finds.

The **cost** of a deck is the health it loses in the four fights, plus 2 for each turn and 8 for each light it loses. A lower cost is better.

The model has limits.

- It knows its next draws, so its lines are better than a person's.
- Its foes only hit, so Block looks better than it is.
- It undervalues waiting, drawing and Powers.
- It plays Burn the Boats and the Oil Jar badly.
- Its figures compare cards with each other. They say nothing about how often a person wins.

### A deck for each plan

Each deck is the Hard starting deck without one Cocoon, and eight commons of the plan. The second line takes two of those commons out and puts two rares in. There are no upgrades and no relics, and each fight starts with 4 lights. The figures are means over 300 shuffles.

| Plan | The deck | Cost | Ordinary fight: turns, health lost | Boss: turns, health lost | Damage on turns 1, 2 and 3 |
| --- | --- | --- | --- | --- | --- |
| The Wick | Two Lantern Spark, two Trim the Wick, Marsh Wisp, Candle Stub, Pilot Light, Cover the Lamp | 152 | 3.6, 18 | 6.5, 64 | 40, 46, 43 |
|  | Smoulder and Everburning Lamp for one Lantern Spark and Marsh Wisp | 126 | 3.3, 18 | 5.0, 41 | 22, 60, 59 |
| The Wall | Two Shellback, two Life Raft, Breakwater, Turn the Wave, Reef Knot, Cupped Hands | 139 | 5.1, 10 | 11.0, 56 | 29, 32, 34 |
|  | Sea Wall and Mirror Bay for one Shellback and one Life Raft | 126 | 4.6, 12 | 9.5, 44 | 29, 34, 37 |
| The Ash | Two Live Ember, Driftwood, Paper Boat, Feed the Wick, Sootfall, Moult, Kindling | 116 | 3.5, 15 | 5.5, 40 | 43, 52, 46 |
|  | Beach Fire and Daybreak for Feed the Wick and Kindling | 113 | 3.2, 15 | 5.1, 38 | 47, 58, 45 |
| The Brine | Two Salt Spray, two Rust Water, Ink Cloud, Red Buoy, Fishhook, Drift Net | 138 | 3.9, 20 | 4.9, 45 | 36, 50, 52 |
|  | Red Tide and Blood Moon for one Rust Water and Drift Net | 131 | 3.5, 21 | 3.8, 40 | 35, 62, 65 |
| The Tide | Two Ripples, Dusk Oil, Signal Flare, Mooring Line, Undertow, Long Swell, Soundings | 167 | 3.5, 22 | 6.7, 67 | 23, 56, 47 |
|  | High Water and Spring Tide for one Ripples and Soundings | 142 | 3.5, 21 | 5.7, 47 | 27, 52, 50 |
| The Wings | Two Open the Jar, two Low Flight, Sea Foam, Cast Off, Leave the Nest, Kingfisher | 152 | 3.7, 17 | 6.9, 67 | 50, 48, 42 |
|  | Echo Chamber and Every Third Wave for one Low Flight and Kingfisher | 138 | 3.7, 18 | 6.0, 52 | 46, 49, 44 |

The Tide is the weakest plan here and the Ash is the strongest. The Wall is the slowest and loses the least health in an ordinary fight. Only the Ash with rares won on turn 1, in 4 of 100 fights against the three foes.

### Turn 1 and turn 3

These are the lines the model chose for one shuffle against the two foes. Damage is the sum over both.

| Deck | Turn 1 | Turn 3 |
| --- | --- | --- |
| Wick | Pilot Light, Lantern Spark, Candle Stub, First Light. 90 damage. | First Light, Trim the Wick, Cocoon. 30 damage and 11 Block. |
| Wick with rares | First Light, Smoulder, Lantern Spark. 34 damage. | First Light, Trim the Wick, Candle Stub, Cocoon, Wing Dust. 72 damage and 13 Block. |
| Wall | Cocoon, Cupped Hands, Reef Knot, Shellback. 32 damage and 17 Block. | Life Raft, Breakwater. 23 damage and 15 Block. |
| Wall with rares | Sea Wall, Cocoon. 24 damage and 12 Block. | Life Raft, Turn the Wave, Cocoon. 30 damage and 18 Block. |
| Ash | First Light, Sootfall, Live Ember. 71 damage. | Kindling, Live Ember, First Light, Wing Dust, Moult, First Light. 64 damage and 16 Block. |
| Ash with rares | Beach Fire, Sootfall, Cocoon, Afterglow. 50 damage and 6 Block. | The fight is over. Daybreak won it on turn 2 with 133 damage. |
| Brine | Red Buoy, Salt Spray, Fishhook, Afterglow. 59 damage. | Cocoon, Salt Spray, Rust Water, Wing Dust. 43 damage and 8 Block. |
| Brine with rares | Red Tide, Salt Spray, Cocoon, Fishhook. 32 damage and 6 Block. | First Light, Wing Dust, First Light. 53 damage. Bleeding then wins the fight as the foes' turn comes. |
| Tide | First Light, Dusk Oil, Undertow. 41 damage. | Ripples, Cocoon, Ripples. 10 Block. The fight is won on turn 4. |
| Tide with rares | High Water, Dusk Oil, Cocoon. 6 Block. | The fight is won as the turn starts, by the blows that turn 2 set. |
| Wings | Open the Jar, Cocoon, two Fireflies, Leave the Nest, First Light, Kingfisher, Afterglow. 109 damage and 6 Block. | Cast Off, Wing Dust, First Light, Open the Jar, Firefly, Low Flight, Firefly. 68 damage and 4 Block. |
| Wings with rares | Open the Jar, Firefly, Echo Chamber, Firefly, Leave the Nest, Cocoon. 58 damage, 6 Block and 1 energy left. | Cast Off, First Light, Cocoon, Open the Jar, two Fireflies. 46 damage and 8 Block. |

### What a card without a partner costs

The next tests use twelve finished decks with 5 lights. Each plan has two: one of commons only, and one with uncommon and rare cards. A test adds one card to a deck, or takes one out, and compares the costs.

- "Deal 8 damage" for 1 energy raises the cost by 5. "Gain 7 Block" for 1 energy lowers it by 2.
- 68 of the 86 cards raise the cost of decks outside their own plan and the plans in their **Also** column. The median card raises it by 1.7.
- Cards that find nothing to work with raise it by 5 to 6, which is about 1.5 health a fight. Rust Water, Blood Moon and Spring Tide are examples.
- 77 of the 86 cards lower the cost of at least one deck of their own plan or of a plan in their **Also** column.

Passing on a card pays nothing, so these costs are what makes passing a choice.

### Cards that every deck took

Each of these helped the decks of all plans at first. It then got a price, or another job, until its own plan wanted it most.

| Card | First | Now |
| --- | --- | --- |
| Everburning Lamp | 2 energy | 3 energy |
| Moult | Burn 2 cards, 3 Block for each | Burn one card, 2 Block for each |
| Lightkeeper | 1 energy | 2 energy |
| Burn Both Ends | Two lights for 2 energy and 2 cards | One light for 1 energy and 2 cards |
| Mooring Line | 6 Block and 6 more | 5 Block and 4 more |
| Nettle Sting | Used every time it came | Burns |
| Hush | 1 energy, Stays, draws a card | 3 energy, 1 less for each thing set for next turn |
| Candle Stub | A blow that cost no energy in the end | No blow, and two more catches |

Block is what still helps other plans. Mooring Line lowers their cost by 4, Lightkeeper by 3 to 4, and Life Raft, Spray, Reef Knot and Sea Foam by 2 to 3.

### Cards that no deck took

These were changed.

- Breakers now costs 0.
- Dawn Chorus now counts from the sixth card of a turn, with four times the damage.
- Red Tide now adds to each hit.
- Comet Tail now counts the cards of the turn. In earlier test runs of the game today's Comet Tail helped nobody.
- Leave the Nest drew three cards when no energy was left to play them. It now gives the energy.
- Twin Stars doubled cheap cards in the Wings. It moved to the Wall, whose cards cost more.

Nine cards still lower the cost of no deck of their plan.

- Lantern Spark helps the starting deck as much as almost any common does, and is the first card a finished Wick deck can drop. That is right for a card that starts a plan.
- White Flame and Pour the Oil are for a last boss.
- Drift Net needs foes that put marks on you. The model has none, and 16 of the new foes do it.
- Soundings, Daybreak, Prism and Dead Calm miss by about 2 at most.
- Burn the Boats needs a person to judge it.

### Thin and thick decks

Put the common and the rare deck of a plan together and you have 28 cards. In every plan that deck costs no more than the better of the two. Take three First Light, one Cocoon and the Soot out of the rare deck and you have 15 cards. That deck costs the least in every plan. So both sizes work on paper, and a thin deck is the stronger one once a run has paid for it.

Low Water, Everburning Lamp and Plimsoll Line read the size of a deck.

### The lanterns

The figure is how much a lantern lowers the cost, as a mean over the twelve decks.

| Lantern | Mean | Where it stands out |
| --- | --- | --- |
| Hot Coals | 13 | The Wall 19 to 34, the Wings 20 to 27 |
| Storm Lantern | 13 | The Wick 16 to 22, and at least 6 for every deck |
| Twin Flint | 13 | The Wick 20 to 36, the Ash up to 24 |
| Paper Lantern | 7 | The Wings, 26 to 27 |
| Dark Lantern | 5 | The Wall 39 to 40, the Brine 13 to 27. It raises the cost of the Wings by 6 to 38. |
| Oil Jar | 2 | The Wings, 4 to 8 |

Storm Lantern first gave 2 Block for each catch. It was then among the best three for every deck and asked for nothing. Now it asks you each turn whether to keep an energy.

### A last boss

These decks met one foe of 540 health, without upgrades or relics. A light is worth nothing here, because no fight follows. White Flame, Every Third Wave, Smoulder, Burn Both Ends, Everburning Lamp and Nettle Sting lower the cost most. White Flame helps ten of the twelve decks here and none of them in the four fights before, because its price is the streak.

The Brine with rares wins in 4 turns, and the Wick and the Ash with rares in 5. The Wall with rares needs 12. With commons alone the Wall does not win in 12.

### The streak

| Lights as the fight starts | Turns | Health lost | Fights in 100 won on turn 1 |
| --- | --- | --- | --- |
| 0 | 4.5 | 24 | 0.7 |
| 4 | 3.5 | 17 | 0.5 |
| 8 | 2.8 | 13 | 1.3 |
| 13 | 2.4 | 10 | 4.0 |

These are means over the ordinary fights of the twelve decks. So `carry` can stay at 2. If too many fights end on turn 1 in play, try 2 Flame for each of the first five lights and 1 for each light after them. With 13 lights that gives 2.7 turns, 12 health lost and 2 fights in 100 won on turn 1.

A light helps the Wings most and the Brine least.

### The endless turn

None was found. The search played one long turn with each of 12,000 random decks. A deck had 4 to 13 cards, up to four Powers already in play, up to three relics and 4 energy. The longest turn had 77 cards, and 106 decks reached 30 or more. The twelve longest all have Tinderbox in play and a card that makes Fireflies.

They end because energy only comes back for something that runs out: a card burned, a light, health, a foe felled, or the first or fifth card of the turn. If turns grow too long in play, change Tinderbox first, so that it answers only cards of your deck.

The pack's test calls `loopsIn`, which reads the operations written on cards and relics. It cannot see Fireflies, catches or costs that fall, so those need a search of their own.

## What becomes of today's cards

- **31 keep their job** and get new numbers. They are Lantern Spark, Trim the Wick, Night Watch, Dusk Oil, Anchor Light, Shellback, Breakwater, Reef Knot, Sea Glass, Sea Wall, Mirror Bay, Live Ember, Daybreak, Moult, Kindling, Salt Kiln, Fireflies, Salt Spray, Fishhook, Rust Water, Razor Shells, Feeding Frenzy, Blood Moon, Soundings, Signal Flare, Hush, Moonrise, Sea Foam, Kingfisher, Cast Off and Low Flight.
- **26 keep their name and do something else.** They are Candle Stub, Marsh Wisp, Spark Shower, Lightkeeper, White Flame, Life Raft, Breakers, Sootfall, Tinderbox, Beach Fire, Prism, Nettle Sting, Drift Net, Red Buoy, Ink Cloud, Urchin Spines, Red Tide, Mooring Line, Ripples, Comet Tail, Dead Calm, Twin Stars, Slipstream, Moth Swarm, Echo Chamber and Dawn Chorus.
- **25 go.** They are Mist Veil, Fan the Wick, Sun Fleck, Fresnel Lens, Match Safe, Wing Beats, Gale Lantern, Spun Silk, Hard to Port, Cinder Coat, Hollow Hull, Charcoal, Lamp Shavings, Kelp Forest, Fog Horn, Bell Buoy, Shallows, Flood Tide, Flashbulb, Skim, Searchlight, Arc Lamp, Bottle Shard, Hailstorm and Full Sail. Most were a number and a keyword, or drew cards for a price every deck could pay.
- **Fireflies becomes Flying Cinders**, `cinders`, because a Firefly is now a card of its own. High Water takes the key `highwater` from Flood Tide.
- **Dusk Oil** moves to the Tide's file. **Lightkeeper**, **Anchor Light** and **Twin Stars** move to the Wall's.
- **Relics.** Oil Jar and Hot Coals stay as they are. Dry Wick and Rip Tide go, and their keys and pictures serve Double Wick and Glass Float. The others of today keep their names and do something else.

## How to build it

1. Mend the fault first. It needs none of the cards.
2. Write the cards whose Rules cell is empty, and the unupgraded side of those that only have a plus. That is 18 cards to find and 15 more. Three lanterns and five relics need nothing new either.
3. Add rules 1, 2, 5, 6, 8 and 13. They serve the most cards and relics.
4. Add rules 4, 7, 11, 12, 9, 14 and 3, and rule 10 last.
5. Put each card in the file of its plan, under `content/cards/`. The Wick is `glow.ts`, the Wall is `guard.ts`, the Wings are `wing.ts`, and the others carry their own names. Take the `also` list of `content/deck-kinds.ts` from the **Also** column. `test/deck-kinds.test.ts` then holds.

If time runs short, leave rule 10 out with Twin Stars, Every Third Wave and Black Candle. After that, leave out rule 7 with Long Swell and Groundswell, and give Mirror Bay another upgrade.

Watch these in self-play.

- The Tide is weakest on paper. If it stays behind, raise its numbers before you change its cards.
- The Oil Jar is the weakest lantern on paper, and the model plays it badly. Judge it in play.
- Lightkeeper gives nothing in the dark. If that feels like a punishment, give it 4 Block to start from.
- `playsPerTurn` in `content/economy.ts` allows 30 plays a turn. The long turns above would meet that limit. No endless turn was found, so raise it to 99.
- Six new rares deal no damage, so no blow shows that they are at work. They are Everburning Lamp, Smoulder, Burn the Boats, Spring Tide, High Water and Every Third Wave. Each needs a sign of its own on the page.
