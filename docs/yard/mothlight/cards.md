# The cards

What a run of Mothlight can find, card by card, and the rules behind them. The words in the tables are the game's own.

There are 98 cards to find: 45 common, 35 uncommon and 18 rare. Beside them stand the four starting cards, the Firefly that other cards make, six starting lanterns, 30 relics to find and seven from bosses. Each plan has a file of its own under `content/cards/`: the Wick is `glow.ts`, the Wall `guard.ts`, the Wings `wing.ts`, and the others carry their own names.

## How the cards are worded

A card says what happens and nothing else. The same words mean the same thing on every card.

| Words | Meaning |
| --- | --- |
| Burns | After you play it, the card is out of this fight. |
| Burn a card | Choose a card in your hand. It is out of this fight. |
| Burned this fight | The cards that are out of this fight, whatever burned them. |
| Stays | The card stays in your hand when your turn ends. |
| With 1 energy left | You have 1 energy after you paid for the card. |
| You come to 1 energy | Your energy has just become 1, or a card says that it counts as that. |
| Light, lit, dark | A light is one fight in a row won with 1 energy left. Your lantern is lit with one light or more, and dark with none. |
| Mark | Bleeding, Exposed and Shaken are marks. A card marks a foe when it puts one of them on it. |
| Next turn | It happens after your next draw. Until then it is a line in the Next turn list on the page. |
| The foe, every foe | The foe you played the card on, and all of them. |
| Power | The card stays in play and works until the fight ends. |

In your hand a card says what its numbers come to now. A count that comes to nothing yet is said as its rule.

A card's damage takes Flame. So does damage that a card sets for next turn. Damage from a Power, a relic or Bleeding is exactly the number written.

In the tables, **Also** names the other plans that want the card. **Rules** lists the [rules](#the-rules) it uses. A plus after a number means that only the upgraded card needs that rule, and "small" points to the [small things](#small-things) after the rules. An empty cell means plain damage, Block, draw or energy.

## The starting cards

Every run starts with three First Light, two Afterglow, four Cocoon and one Wing Dust. Hard adds one Soot.

| Card | Cost | Text | Upgraded | Job |
| --- | --- | --- | --- | --- |
| **First Light** `beam` | 1 | Deal 4 damage, 3 more for each energy left. | Deal 4 damage, 5 more for each energy left. | First card of a turn |
| **Afterglow** `wake` | 1 | Deal 4 damage, 4 more for each card you play first. | Deal 4 damage, 6 more for each card you play first. | Last card of a turn |
| **Cocoon** `fold` | 1 | Gain 6 Block. | Gain 6 Block. With 1 energy left, gain 6 more. | Plain Block |
| **Wing Dust** `dust` | 0 | Draw a card. With 1 energy left, draw another. Burns. | Draw 2 cards. With 1 energy left, draw another. Burns. | A free play that burns |

Other cards make the Firefly, `firefly`. It costs 0 and says "Deal 4 damage. Burns. Gone when your turn ends." No page offers it, and it has no upgrade.

## The Wick

You hold one energy back. Landing on 1 pays in Flame, cards and damage, and some cards count as landing there several times in a turn. The lights of a long streak are a second store, which you can spend on one fight.

- **Starts it.** Lantern Spark, Trim the Wick and Pilot Light.
- **Changes how you play.** Pilot Light at common, Burn Both Ends at uncommon, and Smoulder, Night Watch and Everburning Lamp at rare.
- **Pays off.** Spark Shower and White Flame.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Lantern Spark** `pilot` | 1 | common | Deal 14 damage. With 1 energy left, gain 4 Flame. | Deal 14 damage. Gain 4 Flame for each time you came to 1 energy this turn. | Flame for landing on 1 |  | 2+ |
| **Trim the Wick** `trim` | 1 | common | Gain 10 Block. With 1 energy left, draw 2 cards. | Gain 10 Block. With 1 or 2 energy left, draw 2 cards. | Cards for landing on 1 | the Wall |  |
| **Moth to a Flame** `toflame` | 1 | common | Take all the Flame a foe has. Then deal 13 damage. | Take all the Flame every foe has. Then deal 13 damage to every foe. | Takes the Flame a foe has and strikes with it |  | small |
| **Candle Stub** `stump` | 0 | common | With 0 energy left, gain 1. Counts as coming to 1 energy 2 more times. Burns. | Stays. With 0 energy left, gain 1. Counts as coming to 1 energy 2 more times. Burns. | Gets from 0 to 1, and sets off what waits for a catch |  | 2 |
| **Leave a Light On** `leftlight` | 1 | common | Stays. Gain 10 Block. Win holding this, and each energy left is 2 Flame in your next fight. | Stays. Gain 10 Block. Win holding this: any energy left keeps your lantern lit, and each is 2 Flame in your next fight. | Block now, or held to the end as Flame for the next fight | the Wall | 1+, small |
| **Marsh Wisp** `wisp` | 0 | common | Gain 1 energy. Put a Shadow on top of your draw pile. Burns. | Stays. Gain 1 energy. Put a Shadow on top of your draw pile. Burns. | Energy now, paid with an empty draw | the Ash, the Wings | 4 |
| **Pilot Light** `pilotlight` (Power) | 1 | common | Gain 7 Block. Each time you come to 1 energy, deal 6 damage to every foe. | Gain 7 Block. Each time you come to 1 energy, deal 6 damage to every foe, 1 more for each Flame you have. | Makes you cross 1 more than once a turn |  | 2 |
| **Strike a Match** `match` | 0 | common | Gain 2 Flame, or 6 while your lantern is dark. Burns. | Gain 2 Flame, or 6 Flame and 1 energy while your lantern is dark. Burns. | Flame once the streak is broken | the Wings | 1 |
| **Spark Shower** `spark` | 1 | uncommon | Deal 11 damage, and again for each time you came to 1 energy this turn. | Deal 11 damage to every foe, and again for each time you came to 1 energy this turn. | Payoff: hits for catches |  | 2 |
| **Pour the Oil** `pour` | 0 | uncommon | Spend all but 1 energy. For each, gain 3 Flame and 5 Block. Burns. | Spend all but 1 energy. For each, gain 3 Flame and 5 Block, and draw a card. Burns. | A whole turn turned into Flame |  | 3 |
| **Burn Both Ends** `ends` | 0 | uncommon | Draw 2 cards. While your lantern is lit, put out a light and gain 1 energy. Burns. | Draw 3 cards. While your lantern is lit, put out a light and gain 1 energy. Burns. | A light for energy and cards | the Wings | 1, 14 |
| **Look Over There** `lookthere` | 1 | uncommon | Give a foe 5 Flame. Until your next turn, foes hit whoever has the most Flame: you or one of them. Burns. | Give a foe 10 Flame. Until your next turn, foes hit whoever has the most Flame: you or one of them. Burns. | Foes hit one of their own |  | small |
| **Drink the Lamp Dry** `drink` | 0 | uncommon | Lose 2 Flame, 1 more each time you drink this turn. Gain 1 energy. Take this card back. | Lose 2 Flame, 1 more each time you drink this turn. Gain 1 energy. Take this card back now, and the Flame next turn. | Flame into energy, dearer with each drink | the Wings | 14 |
| **Blow Out the Lamp** `blowout` | 0 | rare | Put out every light in your lantern. For each, the next hit on you misses. Burns. | Put out every light in your lantern. For each, the next hit on you misses, and you gain 3 Flame as it does. Burns. | The lights of a streak, spent on one fight's safety | the Wall | 1, 14 |
| **Night Watch** `vigil` (Power) | 1 | rare | Gain 6 Block. End your turn with 1 energy: next turn, gain 1 energy and draw 2 cards. | Gain 6 Block. End your turn with 1 energy: next turn, gain 2 energy and draw 2 cards. | One energy kept makes the next turn big | the Tide | small+ |
| **Smoulder** `smoulder` (Power) | 0 | rare | 0 energy counts as 1, but not as you win. Each time you come to 0, put a Shadow on top of your draw pile. | 0 energy counts as 1, but not as you win. | Changes the one number everything reads |  | 2 |
| **Everburning Lamp** `everlamp` (Power) | 2 | rare | Gain 3 Flame. The first time you come to 1 energy each turn, burn the top card of your draw pile for 1 energy. | Gain 3 Flame. Each time you come to 1 energy, burn the top card of your draw pile for 1 energy. | Burns the draw pile for energy | the Ash | 2, 5 |
| **White Flame** `furnace` | 1 | rare | Put out every light in your lantern. Gain 5 Flame, 4 more for each light put out. Burns. | Put out every light in your lantern. Gain 5 Flame, 5 more for each light put out. Burns. | Payoff: the whole streak for one fight |  | 1, 14 |

## The Wall

You stand behind Block and strike with it. Block is gone when your next turn starts, so each turn asks what to do with it. You can carry it over, double it, or give it all up in one blow.

- **Starts it.** Shellback, Breakwater and Life Raft.
- **Changes how you play.** Life Raft and Turn the Wave at common, Spray, Anchor Light and Twin Stars at uncommon, and Sea Wall at rare.
- **Pays off.** Breakwater, Breakers and Mirror Bay.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Shellback** `shellback` | 1 | common | Stays. Deal 11 damage plus your Block. | Stays. Deal 11 damage plus your Block. With 15 or more Block, costs nothing. | Payoff that waits for the Block |  | 6+ |
| **Breakwater** `jetty` | 2 | common | Gain 12 Block. Deal damage equal to your Block. | Gain 12 Block. Deal damage equal to your Block to every foe. | Block and blow in one |  |  |
| **Reef Knot** `reef` | 1 | common | Gain 5 Block. With 12 or more Block, gain 1 energy. | Gain 8 Block. With 12 or more Block, gain 1 energy. | Energy for Block |  | 11+ |
| **Life Raft** `raft` | 1 | common | Gain 8 Block. Your Block stays for your next turn. | Gain 8 Block. Your Block stays for your next 2 turns. | Carries Block over a turn | the Tide | 9 |
| **Turn the Wave** `wave` | 1 | common | Gain 8 Block. Until your next turn, foes take the damage your Block stops. | Gain 8 Block. Until your next turn, foes take twice the damage your Block stops. | Blocked blows hit back |  | 9 |
| **Cupped Hands** `cupped` | 0 | common | Spend all but 1 energy. For each, gain 9 Block. | Spend all but 1 energy. For each, gain 9 Block and draw a card. | Lands on 1 from any energy | the Wick | 3 |
| **Lightkeeper** `keeper` | 1 | uncommon | Gain 6 Block, 4 more for each light in your lantern. | Gain 6 Block, 4 more for each light in your lantern and 1 for each Flame. | The streak as Block | the Wick | 1 |
| **Anchor Light** `anchor` (Power) | 2 | uncommon | Whenever you gain Flame, gain 5 Block. Gain 3 Flame now. | Whenever you gain Flame, gain 3 Block for each Flame gained. Gain 3 Flame now. | Flame as Block | the Wick | 12+ |
| **Sea Glass** `glass` | 1 | uncommon | Gain 4 Block. Then double your Block. Burns. | Gain 4 Block. Then double your Block. | Doubles the Block you have |  |  |
| **Moth-Eaten** `eaten` | 0 | uncommon | Stays. Eat all of a foe's Block. It is yours now. If it has none, apply 1 Exposed. | Stays. Eat the Block of every foe. It is yours now. Each foe with none gets 1 Exposed. | A foe's Block becomes yours |  | small |
| **Keelhaul** `keelhaul` | 1 | uncommon | Gain 6 Block. Apply Bleeding equal to half your Block. | Gain 6 Block. Apply Bleeding equal to half your Block to every foe. | Block as Bleeding | the Brine | 13 |
| **Breakers** `breakers` | 1 | uncommon | Lose all your Block. Deal 12 damage to every foe, 2 more for each Block lost. | Lose all your Block. Deal 12 damage to every foe, 2 more for each Block lost. Next turn, gain it back. | Payoff: gives up the wall |  | 8+, 14 |
| **Spray** `spray` (Power) | 1 | uncommon | Gain 5 Block. Whenever a card gives you Block, deal 4 damage to every foe. | Gain 5 Block. Whenever you gain Block, deal 4 damage to every foe. | Rewards many small Blocks | the Wings | 12 |
| **Twin Stars** `twins` | 0 | uncommon | Your next card this turn happens twice. Burns. | Your next 2 cards this turn happen twice. Burns. | Doubles the best card you hold | the Tide | 10 |
| **Sea Wall** `wall` (Power) | 1 | rare | Gain 12 Block. When your turn starts, the Block you have left hits every foe. | Gain 12 Block. When your turn starts, the Block you have left hits every foe twice. | All your Block strikes, every turn |  |  |
| **Mirror Bay** `mirror` | 2 | rare | Stays. Deal 7 damage plus your Block twice. | Stays. Deal 7 damage plus your Block twice. Costs 1 less for each turn it stayed. | Payoff: Block and Flame in the same blow | the Wick | 6+, 7+ |

## The Ash

A burned card is out of the fight, and it raises every card that counts what has burned. Some cards are worth more burned than played. The deck gets thinner as the fight goes on, so its good cards come back sooner.

- **Starts it.** Kindling, Moult, Live Ember and Sootfall.
- **Changes how you play.** Sootfall at common, Tinderbox at uncommon, and Burn the Boats at rare.
- **Pays off.** Live Ember, Flying Cinders and Daybreak.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Kindling** `kindling` | 0 | common | Burn a card. Draw 3 cards. Burns. | Burn up to 3 cards. Draw 3 cards. Burns. | Two cards burned for no energy | the Wings | 5 |
| **Moult** `moult` | 1 | common | Burn a card to gain 5 Block, 1 more for each card burned this fight. | Burn up to 3 cards to gain 5 Block, 1 more for each card burned this fight. | Block that grows with the pile | the Wall | 5 |
| **Live Ember** `ember` | 1 | common | Deal 11 damage, 4 more for each card burned this fight. | You may burn a card. Deal 11 damage, 4 more for each card burned this fight. | Payoff: one great blow |  |  |
| **Paper Boat** `boat` | 1 | common | Gain 10 Block. When this burns, draw 2 cards. | Gain 10 Block. When this burns, draw 2 cards and gain 6 Block. | Fuel that pays in cards | the Wall | 5 |
| **Driftwood** `driftwood` | 1 | common | Deal 14 damage. When this burns, gain 1 energy and deal 10 damage to every foe. | Deal 14 damage. When this burns, gain 2 energy and deal 14 damage to every foe. | Fuel that pays in energy |  | 5 |
| **Feed the Wick** `feed` | 0 | common | Burn a card. Gain 4 Flame, or 6 with 1 energy left. | Burn up to 2 cards. For each, gain 4 Flame, or 6 with 1 energy left. | Burns a card each time it comes | the Wick | 5 |
| **Sootfall** `sootfall` | 1 | common | Burn the top 2 cards of your draw pile. Deal 15 damage to every foe. | Burn the top 2 cards of your draw pile. Deal 15 damage to every foe, 3 more for each card burned this fight. | Burns two at once, unseen |  | 5 |
| **Rock Salt** `rocksalt` | 1 | common | Deal 10 damage. Apply 8 Bleeding. When this burns, apply 9 Bleeding to every foe. | Deal 10 damage. Apply 8 Bleeding. When this burns, apply 9 Bleeding to every foe, 2 more Bleeding for each card burned this fight. | Fuel that pays in Bleeding | the Brine | 5 |
| **Tinderbox** `tinder` (Power) | 1 | uncommon | Whenever a card other than a Firefly burns, draw a card. Burn a card now. | Whenever a card other than a Firefly burns, draw a card. Burn up to 3 cards now. | Every burn draws a card back | the Wings | 5 |
| **Salt Kiln** `kiln` | 1 | uncommon | Gain 6 Block. Burn up to 2 cards. Gain 1 Flame for each card burned this fight. Burns. | Gain 6 Block. Burn any number of cards. Gain 1 Flame for each card burned this fight. Burns. | The pile as Flame | the Wick |  |
| **Flying Cinders** `cinders` | 2 | uncommon | Burn a card. Deal 9 damage, and again for each card burned this turn. | Burn a card. Deal 9 damage to every foe, and again for each card burned this turn. | Payoff: many small hits | the Wick |  |
| **Letters Home** `letters` | 1 | uncommon | Stays. When this burns, gain 3 Flame and draw a card. Burns. | Stays. When this burns, gain 3 Flame and 1 energy, and draw a card. Burns. | Pays for a card that asks you to burn one | the Wick | 5, small |
| **St. Elmo's Fire** `elmo` | 1 | uncommon | Deal 10 damage. With 1 energy left, it burns. When this burns, deal 14 damage to every foe. Next turn, take it back. | Deal 10 damage. With 1 or 2 energy left, it burns. When this burns, deal 18 damage to every foe. Next turn, take it back. | Fuel that comes back each turn | the Tide | 5, 9 |
| **Ash Moths** `ashmoths` | 1 | uncommon | Burn up to 2 cards. For each, put 2 Fireflies in your hand. | Burn up to 2 cards. For each, put 3 Fireflies in your hand. | Dead cards into free plays | the Wings | 4, 5 |
| **Daybreak** `sunrise` | 2 | rare | Burn up to 2 cards. Deal 12 damage to every foe, 5 more for each card burned this fight. | Burn up to 2 cards. Deal 12 damage to every foe, 5 more for each card burned this fight. Costs 1 less for every 3 burned. | Payoff: everyone at once |  | 6+ |
| **Burn the Boats** `boats` (Power) | 2 | rare | You start each turn with no energy. Your cards cost nothing, and all but Powers burn. When a card burns, deal 6 damage to every foe. | You start each turn with no energy. Your cards cost nothing, and all but Powers burn. When a card burns, deal 8 damage to every foe. | The fight must end before the deck does | the Wings | 5, 6 |
| **Beach Fire** `bonfire` | 0 | rare | Burn your hand. Draw as many cards and one more. Burns. | Burn your hand. Draw as many cards and one more. Gain 1 energy. Burns. | A second hand |  | 5 |

## The Brine

Bleeding does its damage as the foe's turn comes, so you mark early and wait. Cards that count marks turn the wait into one blow. This plan needs no Flame and no light, so a broken streak costs it the least.

- **Starts it.** Salt Spray, Fishhook, Blood in the Water and Ink Cloud.
- **Changes how you play.** Red Buoy at common, Feeding Frenzy and Sea Sparkle at uncommon, and Red Tide at rare.
- **Pays off.** Blood in the Water, Urchin Spines and Blood Moon.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Salt Spray** `salt` | 1 | common | Apply 11 Bleeding. With 1 energy left, apply 5 more. | Apply 11 Bleeding to every foe. With 1 energy left, apply 5 more. | The most Bleeding for one energy | the Wick |  |
| **Fishhook** `barb` | 0 | common | Apply 5 Bleeding. The foe bleeds at once. Burns. | Apply 5 Bleeding to every foe. They bleed at once. Burns. | A free mark that hurts at once | the Wings | 13 |
| **Blood in the Water** `rust` | 1 | common | Deal 11 damage, 2 more for each Bleeding on the foe. | Deal 11 damage, 2 more for each Bleeding on the foe. Then it bleeds at once. | Payoff: one blow by its Bleeding |  | 13+ |
| **Ink Cloud** `squid` | 1 | common | Apply 1 Shaken and 5 Bleeding, 1 more Bleeding for each card in your hand. | Apply 1 Shaken and 5 Bleeding to every foe, 1 more Bleeding for each card in your hand. | Best with a full hand |  | 11 |
| **Red Buoy** `buoy` | 1 | common | Apply 2 Exposed and 5 Bleeding. Draw a card for each kind of mark on the foe. | Apply 2 Exposed and 5 Bleeding. Draw a card and gain 1 Flame for each kind of mark on the foe. | Cards for different marks |  |  |
| **Drift Net** `drift` | 1 | common | Gain 9 Block. Move every mark on you to every foe. | Gain 9 Block. Move every mark on you to every foe, twice over. | Gives their marks back | the Wall | 13 |
| **Prism** `prism` | 1 | uncommon | Apply 2 Exposed and 6 Bleeding. Every other foe gains all the marks this one has. | Apply 2 Exposed and 9 Bleeding. Every other foe gains all the marks this one has. | One foe's marks to all |  | 13 |
| **Urchin Spines** `spines` | 1 | uncommon | Apply 5 Bleeding. Deal damage equal to its Bleeding, once for each kind of mark on it. | Apply 7 Bleeding. Deal damage equal to its Bleeding, and again for each kind of mark on it. | Payoff: Bleeding times marks | the Wick |  |
| **Razor Shells** `shells` | 1 | uncommon | Apply 3 Bleeding. Gain Block equal to the foe's Bleeding. | Apply 3 Bleeding. Gain Block equal to the Bleeding on every foe. | Bleeding as Block | the Wall | 11+ |
| **Feeding Frenzy** `shoal` (Power) | 1 | uncommon | Apply 4 Bleeding to every foe. For each kind of mark a card puts on a foe, deal 12 damage to it. | Apply 4 Bleeding to every foe. For each kind of mark a card puts on a foe, deal it 8 damage plus its Bleeding. | Every mark is a hit |  | 13 |
| **Nettle Sting** `sting` | 1 | uncommon | Deal 18 damage. Apply Bleeding equal to half the damage done. Burns. | Deal 18 damage to every foe. Apply Bleeding equal to half the damage done. Burns. | One great blow becomes Bleeding | the Wick | 13 |
| **Sea Sparkle** `sparkle` | 0 | uncommon | Apply 5 Bleeding. Gain 1 energy for each kind of mark on it. Burns. | Apply 5 Bleeding. Gain 1 energy and draw a card for each kind of mark on it. Burns. | Energy for different marks | the Wings |  |
| **Red Tide** `red` (Power) | 1 | rare | Apply 4 Bleeding to every foe. Your hits do 1 more damage for each Bleeding on the foe. | Each turn, apply 4 Bleeding to every foe. Your hits do 1 more damage for each Bleeding on the foe. | Bleeding adds to every hit | the Wings | 13 |
| **Blood Moon** `shark` | 1 | rare | Apply 5 Bleeding. Then double its Bleeding. Burns. | Apply 5 Bleeding. Then triple its Bleeding. Burns. | Payoff: doubles what is there |  |  |

## The Tide

You give up part of this turn for a larger next one. What you have set stands in a list on the page, and some cards count its lines.

- **Starts it.** Dusk Oil, Ripples and Mooring Line.
- **Changes how you play.** Undertow at common, Comet Tail and Groundswell at uncommon, and High Water and Spring Tide at rare.
- **Pays off.** Undertow, Open the Sluice and Comet Tail.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Dusk Oil** `dusk` | 1 | common | Gain 7 Block. Next turn, gain 2 energy. Burns. | Gain 7 Block. Next turn, gain 2 energy and draw 2 cards. Burns. | Energy for a turn's wait |  |  |
| **Bow Wave** `bow` | 1 | common | Deal 14 damage. If that wins the fight, what is left over hits every foe as your next fight starts. | Deal 14 damage. If that wins the fight, twice what is left over hits every foe as your next fight starts. | What the last blow does too much starts the next fight |  | small |
| **Owe the Ferryman** `owe` | 0 | common | Gain 2 energy. Your next turn starts with only 1 energy. Burns. | Double your energy. Your next turn starts with only 1 energy. Burns. | Two energy now, for two of the next turn | the Wick | 8 |
| **Ripples** `ripples` | 1 | common | Deal 12 damage to every foe. Next turn, deal 12 damage again. | Deal 12 damage to every foe. Each of your next 2 turns, deal 12 damage again. | The same blow now and next turn |  | 8+ |
| **Mooring Line** `mooring` | 1 | common | Gain 5 Block. Next turn, gain 7 Block. | Gain 5 Block. Each of your next 2 turns, gain 7 Block. | Block now and Block later | the Wall | 8+ |
| **Soundings** `soundings` | 1 | common | Draw 3 cards and gain 7 Block. Put one from your hand on top of your draw pile. | Draw 4 cards and gain 7 Block. Put 2 from your hand on top of your draw pile. | Chooses what comes next | the Ash |  |
| **Long Swell** `swell` | 1 | common | Stays. Deal 12 damage, 8 more for each turn it stayed. | Stays. Deal 12 damage, doubled for each turn it stayed. | Grows while you hold it |  | 7 |
| **Undertow** `under` | 1 | common | Deal 14 damage, 10 more for each thing set for next turn. | Deal 14 damage, 10 more for each thing set for next turn. Next turn, deal it again. | Payoff: counts what is coming |  | 8 |
| **Sandbar** `sandbar` | 1 | common | Gain 7 Block, 6 more for each thing set for next turn. Next turn, gain 5 Block. | Gain 7 Block, 9 more for each thing set for next turn. Next turn, gain 5 Block. | Block for what you have set | the Wall | 9 |
| **Cold Current** `current` | 1 | common | Apply 7 Bleeding to every foe. Next turn, every foe bleeds at once. | Apply 7 Bleeding to every foe. Each of your next 2 turns, every foe bleeds at once. | Every foe bleeds once more | the Brine | 9, 13 |
| **Open the Sluice** `sluice` | 0 | uncommon | Spend all your energy. Deal 16 damage to every foe for each energy spent. | Spend all your energy. Deal 16 damage to every foe for each energy spent. Next turn, deal it again. | Payoff: a turn of saved energy | the Wick | 3, 8+ |
| **Moonrise** `tonight` | 1 | uncommon | Gain 6 Block. Next turn, gain 7 Flame. Burns. | Gain 6 Block. Each of your next 2 turns, gain 7 Flame. Burns. | Flame for a turn's wait | the Wick | 8+ |
| **Comet Tail** `comet` | 1 | uncommon | Gain 9 Block. Next turn, deal 7 damage to every foe for each card you play this turn. Burns. | Stays. Gain 9 Block. Next turn, deal 7 damage to every foe for each card you play this turn. Burns. | This turn's plays strike next turn, once a fight | the Wings | 8 |
| **Groundswell** `groundswell` | 3 | uncommon | Stays. Costs 1 less for each turn it stayed. Deal 30 damage to every foe. | Stays. Costs 1 less for each turn it stayed. Deal 18 damage to every foe twice. | Free if you can wait |  | 6, 7 |
| **Hush** `hush` | 2 | uncommon | A foe loses its next move. Costs 1 less for each thing set for next turn. Burns. | A foe loses its next move. Draw 2 cards. Costs 1 less for each thing set for next turn. Burns. | Stops one foe for a turn, cheap once you wait for something |  | 6, 8 |
| **Dead Calm** `still` | 3 | rare | Gain 9 Block. No foe moves this turn, and each gains 3 Flame. Your hand and Block stay. Burns. | Stays. Gain 9 Block. No foe moves this turn, and each gains 3 Flame. Your hand and Block stay. Burns. | A turn in which nothing is lost | the Wall | 9 |
| **Spring Tide** `spring` | 0 | rare | Draw 2 cards. Everything set for next turn happens now, and again next turn. Burns. | Stays. Draw 2 cards. Everything set for next turn happens now, and again next turn. Burns. | Two cards, and what is set happens now and again |  | 8 |
| **High Water** `highwater` (Power) | 1 | rare | Gain 6 Block. Next turn, draw a card. Everything set for next turn happens twice. | Gain 6 Block. Next turn, draw a card. Everything set for next turn happens 3 times. | Waiting pays double |  | 8 |

## The Wings

You play many cheap cards. Fireflies are plays that cost nothing, and a few cards give back energy or cards once the turn is long. The order of the cards matters more here than in any other plan.

- **Starts it.** Open the Jar, Sea Foam and Cast Off.
- **Changes how you play.** Open the Jar and Cast Off at common, Moth Dance at uncommon, and Every Third Wave and Dawn Chorus at rare.
- **Pays off.** Slipstream and Echo Chamber.

| Card | Cost | Rarity | Text | Upgraded | Job | Also | Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Open the Jar** `openjar` | 1 | common | Gain 4 Block. Put 3 Fireflies in your hand. | Gain 4 Block. Put 3 Fireflies in your hand, or 5 with 1 energy left. | Two plays more for one energy | the Ash | 4 |
| **Sea Foam** `foam` | 1 | common | Gain 4 Block, 4 more for each card you play first. | Gain 4 Block, 4 more for each card you play first. After 4 cards, costs nothing. | Plays as Block | the Wall | 6+ |
| **Cast Off** `launch` | 1 | common | Gain 7 Block. If this is your first card this turn, gain 1 energy. | Gain 7 Block. If this is your first card this turn, gain 1 energy and a Firefly. | A free start to a turn |  | 4+ |
| **Low Flight** `swoop` | 1 | common | Deal 12 damage. With 0 energy left, hit again. | Deal 12 damage. With 0 energy left, hit again for each card you play first. | Pays you to let go of the last energy | the Wick |  |
| **Leave the Nest** `nest` | 1 | common | Deal 18 damage. After 4 other cards this turn, gain 2 energy. Burns. | Deal 18 damage. After 4 other cards this turn, hit again and gain 2 energy. Burns. | Energy in the middle of a long turn |  |  |
| **Kingfisher** `diver` | 1 | common | Deal 16 damage. If it fells the foe, gain 1 energy and draw 2 cards. | Deal 16 damage. If it fells the foe, gain 1 energy, draw 2 cards and take this card back. | Asks whom to finish first |  | small+ |
| **Sandflies** `sandflies` | 1 | common | Apply 6 Bleeding, 3 more Bleeding for each card you play first. Draw a card. | Apply 6 Bleeding, 4 more Bleeding for each card you play first. Draw a card. | Bleeding by the cards before it | the Brine |  |
| **Round the Lamp** `round` | 1 | uncommon | Put 3 Fireflies in your hand. Fireflies deal 3 more this fight, or 5 more with 1 energy left. | Put 3 Fireflies in your hand. Fireflies deal 4 more this fight, or 7 more with 1 energy left. | Fireflies that grow for the fight | the Wick | 4 |
| **Slipstream** `stream` | 4 | uncommon | Deal 12 damage twice. Costs 1 less for each card you played this turn. | Deal 12 damage 3 times. Costs 1 less for each card you played this turn. | Payoff: free after a long turn | the Wick | 6 |
| **Moth Dance** `dance` (Power) | 2 | uncommon | Put 2 Fireflies in your hand. Whenever you play a card that costs nothing, deal 5 damage to every foe. | Put 2 Fireflies in your hand. Whenever you play a card that costs nothing, deal 8 damage to every foe. | Free cards strike everyone | the Ash | 4, 12 |
| **Updraft** `updraft` | 0 | uncommon | Lose 1 Flame. Draw 2 cards. | Lose 1 Flame. Draw until you hold 6 cards. | Flame into cards | the Wick | 11+, 14 |
| **Round She Goes** `goesround` (Power) | 1 | uncommon | Put 2 Fireflies in your hand. With 1 energy left, what you aim at one foe reaches every foe. | Put 2 Fireflies in your hand. With 1 or 2 energy left, what you aim at one foe reaches every foe. | One energy left turns every blow into a sweep | the Wick, the Brine |  |
| **Echo Chamber** `echo` | 1 | rare | Deal 10 damage, once for each card you play first. | Deal 10 damage to every foe, once for each card you play first. | Payoff: plays times Flame | the Wick |  |
| **Dawn Chorus** `chorus` (Power) | 1 | rare | Draw 2 cards. From then on, each card you draw after your first play of a turn deals 9 damage to every foe. | Draw 2 cards. From then on, each card you draw after your first play of a turn deals 13 damage to every foe. | Drawing is the attack | the Tide, the Ash | 11, 12 |
| **Every Third Wave** `third` (Power) | 2 | rare | Draw a card. Every third card you play in a turn happens twice. | Draw a card. Every third card you play happens twice, counted on from turn to turn. | Makes the order of cards matter | the Wall | 10 |

## Starting lanterns

A run offers three of the eight. Twin Flint asks for nothing. Each of the others asks for a different deck.

| Name | Text | What it asks for | Plans | Rules |
| --- | --- | --- | --- | --- |
| **Twin Flint** `flint` | On turn 1, gain 1 energy and draw a card. | A strong first turn | all six |  |
| **Storm Lantern** `storm` | When you end your turn with 1 energy, gain 8 Block. | The energy you keep protects you | the Wick, the Tide |  |
| **Hot Coals** `coal` | Once a card has burned in a fight, gain 1 more energy and draw 1 more card each turn. | Burn early | the Ash |  |
| **Oil Jar** `jar` | Energy you do not spend stays for your next turn. | Save for one great turn | the Tide |  |
| **Paper Lantern** `paper` | The fourth card you play each turn gives 1 energy. | Cheap cards, many of them | the Wings | 12 |
| **Red Lantern** `port` | Each time you come to 1 energy, apply 2 Bleeding to every foe. | Go down to 1, and come back up to it | the Brine, the Wings |  |
| **Turning Lamp** `turning` | Every third turn, gain 2 energy and draw a card. | Set things up for turn 3 | the Tide, the Wall |  |
| **Bullseye Lantern** `bullseye` | On turn 1, gain 2 Flame. With 1 energy left, Flame counts twice in your hits. | Grow Flame, then play free cards on 1 | the Wick, the Wings |  |

## Relics to find

About a third of the relics give something in every fight and ask for nothing. The others change what is worth playing.

| Name | Rarity | Text | What it asks for | Plans | Rules |
| --- | --- | --- | --- | --- | --- |
| **Lamplighter's Fee** `fee` | common | When your lantern would go out, pay 1 button and it stays lit. | Money for the streak | the Wick | 1 |
| **Owl Feather** `owl` | common | After a turn you end with no energy, draw 1 more card. | Comfort in the dark, or a reason to stay there | the Brine, the Wings | 1 |
| **Warm Stone** `stone` | common | Resting puts 3 lights in your lantern. | A reason to rest while unhurt | the Wick, the Wall | 1 |
| **Limpet** `shell` | common | On turn 1, gain 10 Block. | Nothing | all six |  |
| **Paper Kite** `kite` | common | On turn 1, draw 2 cards. | Nothing | all six |  |
| **Dry Wick** `wick` | common | On turn 1, gain 1 energy. | Nothing | all six |  |
| **Spyglass** `spyglass` | common | On turn 1, apply 2 Exposed to every foe. | Nothing | all six |  |
| **Ash Pan** `ashpan` | common | When you draw Soot or a Shadow, it burns and you draw a card. | Bad cards become fuel | the Ash | 5 |
| **Charred Rope** `rope` | common | Whenever a card burns, gain 2 Block. | Block for burning | the Ash, the Wall | 5 |
| **Hungry Leech** `gaff` | common | On turn 1, apply 2 Bleeding to every foe. When a foe falls, twice its marks go to another foe. | The first to fall takes the next one with it | the Brine | 13 |
| **Clothes Peg** `hook` | common | When your turn ends, the leftmost card in your hand stays. | Keep one card for the right turn | the Tide, the Wick |  |
| **Weather Vane** `vane` | common | On turn 1, put a Firefly in your hand. The first card you play each turn that costs nothing draws a card. | Makes one free card a turn worth having | the Wings, the Ash | 12 |
| **Porch Lamp** `porch` | uncommon | While your lantern is lit, your first card each turn costs 1 less. | First play the dear one | the Wick, the Wall | 1, 6 |
| **Blue Flame** `flame` | uncommon | On turn 1, gain 2 Flame. | Nothing | all six |  |
| **Rip Tide** `tide` | uncommon | On turn 1, deal 9 damage to every foe. | Nothing | all six |  |
| **Honey Pot** `honey` | uncommon | When you win a fight, heal 3. | Nothing | all six |  |
| **Wick Trimmer** `trimmer` | uncommon | Each time you come to 1 energy, draw a card. | Cross 1 often | the Wick | 2 |
| **Ground Lens** `lens` | uncommon | First Light and Afterglow hit every foe. | The first card of a run stays worth playing | the Wick, the Tide | small |
| **Whalebone** `whale` | uncommon | When your Block stops a whole attack, gain 2 Flame. | Block to the last point | the Wall, the Wick | 9 |
| **Warm Nest** `warmnest` | uncommon | Whenever you play a Cocoon, put a Firefly in your hand. | Keep the Cocoons | the Wings, the Wall | 4 |
| **Glass Float** `float` | uncommon | After a turn of 3 cards or fewer, gain 1 more energy. After a longer one, gain 5 Block. | Dear cards, or a turn let go | the Tide, the Wall | small |
| **Tide Table** `table` | uncommon | When your turn ends, gain 4 Block, and 4 more for each thing set for next turn. | Safe while you wait | the Tide | 8 |
| **Wind Chime** `chime` | uncommon | When your turn ends, deal 2 damage to every foe for each card you played. | Every play counts, Block too | the Wings |  |
| **Salt Lamp** `lamp` | uncommon | Whenever you gain Flame, every foe gets 3 Bleeding. | Flame cards mark as well | the Brine, the Wick |  |
| **Double Wick** `doublewick` | rare | 2 energy counts as 1, but not as you win. Each time you come to 1 or 2 energy, gain 3 Block. | Two chances to land | the Wick | 2 |
| **Reading Lamp** `reading` | rare | Cards you take while your lantern is lit come upgraded. | The streak shapes the deck | the Wick | 1 |
| **Sounding Line** `line` | rare | On turn 1, apply 1 Shaken to every foe. For each kind of mark a card puts on a foe, gain 2 Flame. | Many small marks | the Brine, the Wick | 13 |
| **Moon Dial** `dial` | rare | On turns 1 and 2, gain 1 energy. Each turn, the first thing you set for next turn happens now as well. | Set something every turn | the Tide | 8 |
| **Firefly Jar** `fireflyjar` | rare | Each turn starts with a Firefly in your hand. | One free play every turn | the Wings, the Ash | 4 |
| **Plimsoll Line** `plimsoll` | rare | With fewer than 15 cards in your deck, 1 more energy each turn. With more than 24, draw 2 more cards. | Go thin or go thick | the Ash, the Tide | 11 |


## Relics from bosses

Five of the thirteen give energy, so four offers in five hold one: with no fourth energy a run on Hard was nearly lost (7 of 12 won with the North Star as Act 3 began, 1 of 12 without, 2026-12-22). Each takes something else for it.

| Name | Text | What it asks for | Plans | Rules |
| --- | --- | --- | --- | --- |
| **North Star** `star` | 1 more energy each turn. Your lantern holds only 1 light. | Energy, for a lantern that never grows | the Wall, the Brine, the Tide | 1 |
| **Star Chart** `chart` | Draw 2 more cards each turn. Every fight you win puts a Soot in your deck. | More cards, and more bad ones | the Ash, the Wings | small |
| **Tide Clock** `clock` | 2 more energy each turn. Draw 1 fewer card each turn. | Dear cards, few of them | the Tide, the Wall |  |
| **Black Candle** `candle` | The first card each turn that brings you to 1 energy happens twice, then burns. Powers do not count. | Every turn has one right last card | the Wick | 2, 10, 14 |
| **Coral Crown** `crown` | 1 more energy each turn. On turn 1, every foe gains 2 Flame. | Block, or short fights | all six |  |
| **Drowned Bell** `bell` | On turn 1, apply 3 Bleeding to every foe. Marks on foes never fade. | Every mark stays | the Brine | 13 |
| **Storm Glass** `coat` | Your hand stays when your turn ends. | Build the turn you want | the Tide, the Wick |  |
| **Ballast Stone** `ballast` | 1 more energy each turn. Cards that cost nothing cost 1. | Energy, for a deck with few free cards | the Wall, the Tide, against Fireflies |  |
| **Ember Grate** `grate` | Cards left in your hand when your turn ends burn. For each, gain 1 Flame. | What you hold back burns for you | the Ash, the Wick |  |
| **Burning Glass** `glass` | Whenever a card gives you Block, gain 1 more for each Flame you have. When your turn starts, lose half your Flame. | Makes Flame a shield that does not last | the Guard, the Wick |  |
| **Wrecker's Lamp** `wreck` | Foes come with a fifth of their health gone. Fights pay no buttons. | Trades every shop to come for shorter fights | any deck that has what it needs |  |
| **Anchor Chain** `chain` | Your Block stays from turn to turn. You cannot rest. | Lets Block grow, and makes every wound count | the Guard |  |
| **Dark Lantern** `dark` | Gain 1 more energy and draw 1 more card each turn. Your lantern never stays lit, but in a fight the dark costs you nothing. | A deck whose blows do not need Flame | the Brine, the Wall | 1 |

## The rules

Fourteen rules go past what a line of damage or Block needs. `mechanics/wick.ts` keeps them, and `test/rules.test.ts` tests them under these numbers.

A fight can be won after your turn ends, by Bleeding or by a blow set for next turn. The win then reads the energy you ended your turn on, until your next play.

### 1. Lights

Used by the upgraded Leave a Light On, by Strike a Match, Burn Both Ends, White Flame, Blow Out the Lamp, Lightkeeper, Dark Lantern, Lamplighter's Fee, Warm Stone, Porch Lamp, Reading Lamp and North Star.

- The streak becomes a number in the fight that cards read, spend and add to. It starts as the run's streak.
- The first light gives 2 Flame as a fight starts, and each after it 1 more. A light put out later does not take that Flame back.
- Burn Both Ends, White Flame and Blow Out the Lamp put lights out at once. What a card puts out stays out, whatever protects the lantern.
- When you win, the table below sets the lights for the next fight. Take the first row that applies. The North Star then lowers the number to 3.
- Strike a Match and Porch Lamp read the lights at the moment they are used. Owl Feather reads the energy your turn ended on, lit or dark.
- Reading Lamp upgrades every card that joins your deck while a light burns, from a reward, a shop or a choice on the road. The page shows the card upgraded before you take it.
- A run with the Dark Lantern is not offered the cards and relics that would do nothing or cost nothing there. They are Blow Out the Lamp, Lightkeeper, Lamplighter's Fee, Warm Stone, Porch Lamp, Reading Lamp and North Star.

| How you win | Lights for the next fight |
| --- | --- |
| You hold the Dark Lantern | None |
| Your energy counts as 1, or you hold an upgraded Leave a Light On and have energy left | One more than you have now |
| A Bow Wave wins the fight as it starts | As many as you have now |
| You hold Lamplighter's Fee, have a light and have a button | As many as you have now, and you pay 1 button |
| None of these | None |

A win at the beacon of Act 1 or 2 gives 2 max health for each light that this table would have kept, and leaves one of them. Win there on any other energy and the next act begins dark.

A win that puts the lights out heals you 3 for each, up to your most health. A card or a stop that puts them out heals nothing, and a lantern that is kept has none to give.

### 2. Coming to 1 energy

Used by Candle Stub, Pilot Light, Spark Shower, Smoulder, Everburning Lamp, Wick Trimmer, Double Wick and Black Candle, and by the upgraded Lantern Spark.

- An energy of 1 counts as 1. With Smoulder, 0 counts too. With Double Wick, 2 counts too.
- Everything that asks for 1 energy asks this one question. That is every card with "With 1 energy left", Night Watch, Storm Lantern, the Flame at your turn's end, the win, and Black Candle.
- The number itself does not change. A card that asks for 0 energy still finds 0.
- You come to 1 energy when your energy changes, during your turn, to a number that counts as 1. Paying, gaining and spending down can all do it. So with Smoulder, going from 1 to 0 counts again.
- Smoulder asks a price for it until it is upgraded. Each time your energy comes to 0 during your turn, a Shadow goes on top of your draw pile. It comes before what answers that, so Everburning Lamp burns that Shadow.
- The energy you get as a turn starts does not count.
- Candle Stub counts as coming to 1 energy without a change of energy. Each of those times is like any other, and your energy stays as it is. The upgraded one waits in your hand for the turn that wants it.
- The number of times this turn goes up at once, so a card counts the one that paying for it made. The number starts again each turn.
- What it sets off waits until the card's own words are done. If the card has won the fight, nothing more happens, so your energy stays where it is.
- What it sets off can bring you to 1 energy again. Those times wait in order.

### 3. Spend all but 1

Used by Pour the Oil and Cupped Hands. Open the Sluice spends the last energy too.

- Your energy becomes 1, and "for each" counts what you spent. You come to 1 energy once.
- You cannot play the card with 1 energy or less.
- The card costs 0, so it is also a card that costs nothing.
- When the card happens twice, there is nothing left to spend the second time, so the second time gives nothing. The Black Candle leaves such a card alone and waits for the next.
- Open the Sluice needs 1 energy, leaves 0, and is one blow, so Flame counts once.

### 4. Cards made in a fight

Used by Marsh Wisp, Ash Moths, Open the Jar, Moth Dance, Round She Goes, Warm Nest and Firefly Jar, and by the upgraded Cast Off.

- A Firefly goes to your hand. When your hand is full, it is not made.
- A Firefly lives only in your hand. When your turn ends, or when anything would move it to a pile, it is gone. That is not burning.
- A Firefly you play burns. It counts as a card burned and as a card played.
- This keeps a turn finite. If a Firefly could reach the draw pile, Everburning Lamp and Tinderbox could run on it for ever.
- When every card that can hurt a foe has burned, by damage or by Bleeding, each turn starts with a Firefly in your hand. A Power in play that deals damage counts as such a card. Without this a deck that had burned all its blows and kept its Block could neither win nor lose.
- The Shadows of Marsh Wisp are the ones foes already give. They are gone after the fight.

### 5. Burning

Used by Everburning Lamp, Kindling, Moult, Paper Boat, Driftwood, Feed the Wick, Sootfall, Daybreak, Tinderbox, Letters Home, Ash Moths, Burn the Boats, Beach Fire, Ash Pan and Charred Rope.

- "Burn a card" makes you choose one while you hold one. "Up to" and "any number" let you stop at none. If you hold none, the rest of the card still happens.
- "As many" and "for each" count the cards that this card burned.
- Burning from the draw pile takes its top cards, unseen, as many as there are. The discard pile is not shuffled in for it. With an empty draw pile Everburning Lamp does nothing and gives no energy.
- "When this burns" and "whenever a card burns" answer every way of burning: chosen, taken from the draw pile, or played.
- For each card that burns, the count goes up first. Then the card's own words happen, then relics, then Powers.
- When a card burns several, they are fixed first. Cards drawn on the way are not among them.
- A Power stays in play and does not burn, also with Burn the Boats.
- Ash Pan burns a Soot or a Shadow as you draw it, and you draw another card in its place.

### 6. Costs that change

Used by Burn the Boats, Groundswell, Hush, Slipstream and Porch Lamp, and by the upgraded Shellback, Mirror Bay, Daybreak and Sea Foam.

- The card shows what it costs now, never less than 0.
- "Costs nothing" means that you paid 0 for the card, whatever lowered it. Moth Dance and Weather Vane read what you paid.
- The card's own words come first, then Porch Lamp. Burn the Boats sets the cost to 0.
- Burn the Boats takes your energy: all of it as you play the Power, and all of it as each turn starts, after the draw. Your turn can still end on 1, if a card of yours gives you 1.
- Hush costs 1 less for each line in the Next turn list ([rule 8](#8-what-is-set-for-next-turn)).

### 7. Turns a card stayed

Used by Long Swell and Groundswell, and by the upgraded Mirror Bay.

- A card in your hand counts the ends of your turns it has been there for. It starts at 0 and goes back to 0 when it leaves your hand.
- It counts whatever kept it: its own word, Clothes Peg, Dead Calm or Storm Glass.
- The card shows the number its words come to now.

### 8. What is set for next turn

Used by Owe the Ferryman, Undertow, Comet Tail, Hush, Spring Tide, High Water, Tide Table and Moon Dial, and by the upgraded Breakers, Ripples, Mooring Line, Open the Sluice and Moonrise.

- A card that sets something adds one line to the Next turn list, also when the line holds two results. One line is one thing.
- What you owe the Ferryman is a line too. It is paid before every other line: your energy goes down to 1, and what the others give comes on top. Two of them are paid as one.
- Night Watch adds its line as your turn ends, before Tide Table counts the lines.
- The lines happen after your draw, in the order they were set. Then they are gone. "Each of your next 2 turns" puts the line back once.
- The number in a line is fixed when it is set. Flame and marks are read when the blow lands.
- Comet Tail's number is fixed as your turn ends. It counts every card you played that turn, itself included.
- A blow set for one foe goes to the foe with the most health if the first has fallen.
- With High Water each line happens twice, or three times when it is upgraded. It is still one line.
- Spring Tide does every line now, in order, and leaves the list as it was. Comet Tail then counts the cards played so far. With an empty list Spring Tide only draws.
- Moon Dial does the first line a card of yours sets each turn at once, and leaves it on the list. What Night Watch sets as the turn ends is no such line.
- Block that stays, cards that stay and a foe's lost move are not on the list.

### 9. Block that stays, and what Block stops

Used by Life Raft, Turn the Wave, Dead Calm and Whalebone.

- With Life Raft or Dead Calm all your Block is still there after your next turn starts. The upgraded Life Raft does it twice. Two of them do not add up.
- With Turn the Wave, each hit gives the foe that made it as much damage as your Block stopped. Two of them each give it back.
- Whalebone pays when a foe's attack is over and none of its hits cost you health.

### 10. Happens twice

Used by Twin Stars, Every Third Wave and Black Candle.

- The card's words are done twice, one time after the other. You pay once, it is one card played, and it burns once.
- A card happens twice at most, whatever asks for it. Twin Stars waits for a card that would not happen twice without it.
- The second time goes to the same foe. If that foe has fallen, it goes to the one with the most health. If the fight is won, there is no second time.
- "With 1 energy left" is read again the second time.
- A Power leaves a second copy of itself in play for this fight.
- Every Third Wave counts the cards you played this turn before it came into play. The upgraded one goes on counting from turn to turn.
- Black Candle doubles a card whose cost or words bring your energy to 1, one card a turn, and burns it. It leaves a card that Every Third Wave doubles alone, and a Power.

### 11. New counts

Used by Ink Cloud, Dawn Chorus and Plimsoll Line, and by the upgraded Reef Knot, Razor Shells and Updraft.

- The other cards in your hand, for Ink Cloud.
- The cards you drew this turn, the first five included, for Dawn Chorus, or the first four once it is upgraded. Each card is counted as it is drawn.
- The cards in your deck as the fight starts, for Plimsoll Line. Cards made in the fight do not count.
- The Bleeding on all foes together, for the upgraded Razor Shells.
- Every 12 Block, for the upgraded Reef Knot.
- How many cards your hand lacks to hold 6, for the upgraded Updraft.

### 12. What watches your plays

Used by Spray, Moth Dance, Dawn Chorus, Paper Lantern and Weather Vane, and by the upgraded Anchor Light.

- A Power or a relic answers after the card's words are done.
- A Power does not see what its own card did before the word "Whenever".
- Spray answers each time a card gives you Block, and Cupped Hands gives its Block once for each energy. Block from a Power or a relic does not count until Spray is upgraded.
- The upgraded Anchor Light reads how much Flame came.
- Paper Lantern answers the fourth card you play each turn.

### 13. Marks

Used by Fishhook, Drift Net, Red Buoy, Urchin Spines, Sea Sparkle, Prism, Feeding Frenzy, Nettle Sting, Red Tide, Hungry Leech, Sounding Line and Drowned Bell, and by the upgraded Blood in the Water.

- Red Buoy, Urchin Spines and Sea Sparkle count the kinds of mark on a foe, three at most. Flame is no mark, also on a foe that has some.
- A card marks a foe once for each kind of mark it puts on it. What a Power or a relic puts on a foe is not a card's mark.
- That last part prevents an endless loop. Salt Lamp turns Flame into marks and Sounding Line turns marks into Flame.
- A foe that bleeds at once loses health equal to its Bleeding. Block does not stop it. Then its Bleeding falls by 1.
- Drift Net moves every mark on you, with its full number, to the foe.
- Prism gives every other foe as much of each mark as the first foe has, on top of its own.
- Hungry Leech puts twice the marks of a foe that fell on the foe with the most health.
- Red Tide adds to a hit beside Flame, before Exposed raises it.
- Nettle Sting counts the health the hit took, so what Block stopped does not count.
- With Drowned Bell no mark on a foe falls by itself, and its Bleeding stays as it is when it hurts. Yours fade as ever.

### 14. Prices other than energy

Used by Burn Both Ends, White Flame, Blow Out the Lamp, Drink the Lamp Dry, Breakers, Updraft and Black Candle.

- You cannot play a card whose price you cannot pay. Updraft needs a Flame, Drink the Lamp Dry the Flame it asks for, and Blow Out the Lamp a light.
- Each drink in a turn costs 1 Flame more than the one before, whichever copy you drink from. The price starts again each turn.
- Burn Both Ends, White Flame and Breakers can be played with nothing to give up. They then do the rest of what they say.

### Small things

- The upgraded Kingfisher comes back to your hand.
- Letters Home burns as it is played, so it pays the same played or burned by another card.
- With Ground Lens, First Light needs no foe chosen.
- Moth to a Flame takes the Flame before it strikes, so its own damage has it already. Afterwards the foe has none.
- Leave a Light On counts the energy you win on, 2 Flame for each, while the card is in your hand. Two of them count as one. The page says at the lamps what would come along.
- With Look Over There the foes choose as each of them strikes. With the same Flame on both sides they hit you. A ring on the water shows whom they would hit now.
- What a Bow Wave has left over is the damage past the foe's Block and health, with Flame and Exposed in it already. It hits each foe once, before your first hand. A wave that wins that fight leaves your lantern as it was.
- Moth-Eaten looks at each foe as it finds it: one with Block loses it to you, one without gets the Exposed.
- With Round She Goes a card counts the energy left once it is paid for. The part that goes to the foe aimed at goes to every foe, and each foe's own marks and Block are read for it. What the card gives you comes once. Prism stays as it is: it already hands one foe's marks to all.
- A foe with spines pricks for a card's own hits. A prick that lands on a foe, through Look Over There or Turn the Wave, is not answered by another.
- After Blow Out the Lamp, hits miss in the order they come, however hard they are. A foe that hits three times uses three. A miss takes nothing off your Block, and what is not used waits for the turn after.
- Shelter the Lamp, Deep Water and Signal Flare are found no more. A run that has one keeps it.
- Glass Float reads the cards you played as your turn ends and pays as the next one starts. It adds no line to the list.
- Star Chart's Soot joins the deck after the fight is won.

## What was measured

The test player drafts by `mechanics/measured.ts`: what each card and relic saves in the fights of Act 2, in a deck with no plan and in a deck of its own kind. `players/worth.ts` writes that table. Run it again after a change to a card, a relic or a foe.

All of what follows is from 22 December, on Hard. The foes changed between the rows, so each row holds for its own build.

| Build | Runs won | Ordinary fights that a card of turn 1 ended, Acts 2 and 3 |
|---|---|---|
| Before beacons took the lights, with the old Open the Sluice | 49 of 60 | about 30 in 100 |
| Foes of Acts 2 and 3 with about half more health | 16 of 19 | 16 and 17 in 100 |
| The same, with Letters Home, Burn the Boats and Daybreak weaker | 21 of 30 | 11 and 15 in 100 |
| Those three weaker, most lone foes with twice the health, hard fights with 30 to 40 in 100 more | 17 of 25 | 11 and 11 in 100 |
| Beacons take the lights; Comet Tail, Breakers and Open the Sluice strike once; foes hit 1.2 and 1.25 times as hard | 18 of 30 | 6 and 11 in 100 |
| Common cards nearer to the starting ones; Burn the Boats and Smoulder have a price; foes start with Flame while the lantern is dark; the cards that double are weaker | 32 of 120 | 10 and 10 in 100 |
| That build with the carried Flame switched off | 14 of 120 | not read |

On Regular the build of 32 in 120 won 38 of 60. More health makes a fight last, and does not make it cost more. The README has the numbers after foes hit harder on Hard.

**A middling card costs little to add.** Four trials, each on the build of its hour:

- The decks that 16 runs brought to their bosses fought the same 30 fights again. Three Soot more cost 0.8 health a fight, give or take 1.5. One or three of the cards that the test player nearly always leaves cost nothing that can be told.
- The test player passes no card, and ends a run with about 38. Made to pass what saves less than 4 health a fight, it passed two cards a run and won 9 of 40, against 7 of 40.
- With the common cards almost at the numbers of the starting ones it won 20 of 80, and took as many cards.
- With each starting card a point stronger it won 37 of 120, against 32 of 120, and 42 in 100 of Act 1's ordinary fights ended on turn 1, against 35. So the starting cards have their old numbers.

A fight is over in two to four turns, and a deck of 38 still holds its ten starting cards, so a new card nearly always takes the place of a worse one. A number on a card does not change that. A smaller deck would: more ways to lose a starting card, or fewer cards offered.
