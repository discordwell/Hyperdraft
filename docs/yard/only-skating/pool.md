# Only Skating: the rest of the pool

Two builders work from this page, one on the cards and one on the parts. It holds 85 new cards and 40 new parts in the order to build them, and it decides every hard edge. `pool.json` beside it holds the whole pool as data, today's cards and parts included.

**How many.** The game offers 75 cards today. Its table has 103, but 7 are the starter and 21 are out of the offers. The first plan was 55 more, which makes 130. So this page has two shelves. The first shelf is 55 cards, landings 1 to 5. The second is 30 cards, landings 6 to 8, and it brings the game to 160. The second shelf needs one word that the first does not have. With the 40 parts the game offers 53, because Spare Pads leaves the offers. Toe Caps gives the same thing every turn.

**What a newcomer's first offer holds.** After the first fight of somebody's very first run she is offered only cards that put kinds and points on the line, give Block, draw a card or give energy, which is all that fight has shown (`mechanics/line/first-offer.ts` reads it off the card's data). From the second offer on, and in every later run from the first, it is every card.

| Offered at 160 | Spin | Grind | Hands | Flip | No kind | Common | Uncommon | Rare |
|---|---|---|---|---|---|---|---|---|
| Today | 18 | 16 | 18 | 14 | 9 | 32 | 32 | 11 |
| New | 10 | 15 | 14 | 19 | 27 | 31 | 40 | 14 |

## What the pool answers

I played on Hard with the mouse before I chose: Act 1 twice, and Act 2 to its third stop twice. At each reward I wrote down what I wished had been there.

| What I wished for | What answers it |
|---|---|
| A first pick that is a plan | Slam Section, Energy Drink, Hung Up, Show Off, Getting Warmer |
| Coin that does something in a fight. I died with 162 unspent | Energy Drink, Put Money on It, Hush Money, Bail Money, The Strongbox |
| A use for the cards I could not pay for | Show Off, Blindside, Curl Up, Call It a Night, Not Yet |
| A use for the three Ollies | Razor Tail, Locals Only, Stencil |
| A defence that is not Block | Chicken, Did You See That?, Hush Money, The Provost's Whistle |
| A card that reads the room | Tough Crowd, Barricade, Crowd Surf, Dominoes, Cannonball |
| A reason for a second Style and a third | Steeze, Encore, Pro Model |
| Cards that are weak in one landing and strong in three | Getting Warmer, On a Roll, Broken Record, The Cleaver |
| A price that is not energy | Health, coin, Grip, Block, the hand, the bar, a fall, a Bailiff |
| A first stash that changes the run | The run list, under "The parts" |
| A reason to skip a card | Second Wind, Muscle Memory, Shopping Cart, Dumpster Key |
| Rares I had not already seen | 14 more. Two runs showed me the same three |

The best turn made something, spent it and repeated it: Hang On's Grip, White Knuckles, then Déjà Vu. In the best shop I counted my coin twice, because my deck had a plan and the shelf had its card. I held each card here to those two moments.

## The names

A name is changed when it points the wrong way, or when hardly anybody knows the word and the picture does not show the thing either; for no other reason. It is no rules text: it shows an object, a deed or a joke. The real words of skating and of the street stay (the owner's rule, 24 December 2026). These changed that day, each because a reader who was shown only the name and the picture expected something else. Ids did not change, so a save and a record still load, and the drafts under `mechanic/` keep the old names.

- **Cards:** Owe It → Count Your Blessings; Red Mist → Who's Next?; Victory Lap → Second Wind; Yank → Disarm; Sparks → Hot to the Touch; Money Talks → Big Spender; Bail Out → Tuck and Roll; Bank It → All In; Drop In → Learn the Hard Way; Say Yes → The More the Merrier.
- **Parts:** Crossed Ledger → Hit List; Sponsor's Sticker → Pay to Play; Wire Pads → Spare Pads; Pit Pass → Mosh Pit Pass.
- **A gift and the marks:** Foresight → On Guard; Yanked → Disarmed; Marked → Off Balance; Firmer Each Time → Louder Each Time; Reloads → Better Aim Each Time; Unbending → Harder Each Time.

## Before you build

1. One table is one landing. One check and one mend, then it goes up.
2. Bring a new word with the first card that uses it. "The new words" says which landing that is.
3. The parts' first landing needs nothing from the cards. It brings `flinch`, which Chicken uses later. From its second landing on, merge the main branch first, because Double Set needs `land` and Bolts needs `stays`.
4. With the first landing of cards, change how a hand trick is said. "A Hands." is not English. `KIND_WORD.hands` in `mechanics/line/say.ts` becomes "hand trick" and "hand tricks". The counts in `effects.ts` that say "Hands on the bar" follow it, and so does the term's popout. Hands stays the name of the kind.
5. Draw each new card with `node games/only-skating/client/skin/render/cards.ts <key>` from `yard/`, with one line of framing. Today's cards keep their pictures.
6. Name the new kinds of deck in `content/deck-kinds.ts` as their words arrive. Read them off the words, as the file does today:

| Kind of deck | A card is in it when it has |
|---|---|
| the Slam | `wipe` or `wipeOut` |
| the Purse | the price in coin, or `coin` |
| the Full Hand | `inHand`, or the hand as its price |
| the Small Deck | `shuffle`, or it Snaps a card from the hand |
| Quickfire | `land`, or it counts `landings` |
| the Burner | `shed` or `clear` |
| the Crowd | `foes`, `coming` or `flinch` |
| the Endless Trick | `stays` or `times`, or it reads the trick before it |
| the Blood Deck | it costs health, or it hears health lost |

## The new words

Rows of `mechanics/line/effects.ts`. `stays` takes the place of Kinetic's `keepSpins`.

| Word | On a card | What it is | First in |
|---|---|---|---|
| `wipeOut` | When you wipe out, | A moment. Every fall, from a ride or from a card | cards 1 |
| `wipe` | Wipe out. | An act. You fall now: lose 4 health, keep the line, and have 1 energy less next turn | cards 1 |
| `land` | Land the line now. Your turn goes on. | An act. A whole landing inside a turn | cards 1 |
| `stays` | This stays in the line when you land. | A thing that is so. What a landing or a ride leaves alone | cards 1 |
| `mult` | add 1 to the multiplier | An act. Its own part of the sum on the screen | cards 1 |
| `inHand` | for each card left in your hand | A count. A Pebble counts. The card itself does not | cards 1 |
| `foes` | for each foe standing | A count. Bailiffs count | cards 1 |
| `coming` | what is coming at you this turn | A count. The Incoming number on the screen | cards 1 |
| `shuffle` | When you shuffle your deck, | A moment. Each time the discard pile becomes the draw pile | cards 2 |
| `coin` | gain 10 coin | An act | cards 3 |
| `shed` | When you lose a symbol from the bar, | A moment, once for each symbol. Decay, a flip spent to save another, Powerslide, Push, All In | cards 4 |
| `flinch` | it loses its next turn | An act. Core's `hesitate` | parts 1 |
| `ridden` | for each ride on this line | A count. Every ride with a card in the line, hurt or not. A landing starts it again | cards 4 |
| `holdBar` | nothing comes off the bar | A thing that is so. A ride, Push and Powerslide leave the bar as it is | cards 4 |
| `noFall` | you can't wipe out | A thing that is so. A ride asks no Grip either | cards 4 |
| `end` | Ride or land: | A moment. Her turn's end, whichever it is | cards 5 |
| `blockPoints` | Block you would gain goes into the line as points instead | A thing that is so. Core asks how much of the Block is hers before she has it (`blockComing`) | cards 5 |
| `styles` | for each Style you have in play | A count. The Style that asks counts itself | cards 6 |

**One price, five purses.** A clause's `spend` takes Grip today. It also takes coin ("Pay 10 coin to"), the hand ("Discard your hand to"), all your Block, or all your energy. `spent` counts what was paid.

**Rows that learn a little.** These are not new words.

- `put` says its count. `again` repeats as often as its number says, and `fill` puts as many as its number says.
- `become` turns everything on the bar into one kind, for Ledge Hog. `suits` puts up the kinds the spot favours, for When in Rome.
- `shave` is `clear` for one of each kind, for Push once it is fixed.
- `hand` works at once when the moment is `play`, for Primo.
- `cheaper` can count kinds, symbols, tricks played this turn, tricks in the line, and blessings.
- A count can go by steps. "1 card for every 5 Block" rounds down.

Core already has the rest: `exhaustFromHand` for Sweep the Spot, `addCard` for Do a Kickflip!, `heal` for Salad Grind, and the debt's `call` for The More the Merrier. Two are the line's own. Core's Pebble never leaves the deck, so Nightmare Flip's (`pebble`) is made for the fight. Not Yet pays as each card is picked (`later`, on core's `handChoice`).

A clause that counts the bar at a landing counts the bar that was landed. What a card does once a fight (Cover Shot, Whiplash Claim, One of These Days) is once for that card, wherever it lies: in her hand it is faint from then on, and so is a Style in play.

## The cards

"Says" is the card's own sentence after its points, its print and its Block. "Fixed" is what the fix changes. `pool.json` has both sentences whole, under `text` and `upgrade`. Every trick that prints a grind gives Block, and every Style costs 1 or less, as before.

### Landing 1: the twelve a player notices most

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Show Off** | Hands | common | 1, a hand trick, +3 | +3 to the line, plus 4 for each card left in your hand. | and 2 Block for each | The cards you cannot pay for are points. | `inHand` |
| **Energy Drink** | none | common | 0, joins no line | Pay 10 coin to gain 2 energy and draw 1 card. | Pocket | Coin buys a bigger turn. | the price in coin |
| **Hospital Flip** | flip | common | 0, two flips, +12 | Wipe out. | Land: this is back in your hand next turn. | A big free trick that the next turn pays for. | `wipe` |
| **Learn the Hard Way** | none | common | 0, joins no line | Draw 3 cards. Wipe out. | and gain 1 energy | Cards now for a fall now. | `wipe` |
| **Let It Ride** | Hands | common | 1, a hand trick, +8 | Ride: add 1 to the multiplier for each ride on this line. | two hand tricks | Every turn she stays up is worth more. | `mult` |
| **Tough Crowd** | spin | common | 1, a spin | Put a spin on the bar and add 5 to the line for each foe standing. | 9 for each | Reads the room. Three of them are a 720 on one card. | `foes` |
| **Hung Up** | grind | common | 1, a grind, +4, Block 4 | This stays in the line when you land. | this and the trick before it stay | A landing no longer starts you from nothing. | `stays` |
| **Slam Section** | none | uncommon | Style, 1 | When you wipe out, draw 2 cards and gain 1 energy. | and the fall takes no health | Falling is how the deck draws. | `wipeOut` |
| **Stomp** | none | uncommon | 0, joins no line | Land the line now. Your turn goes on. | and draw 2 cards | A landing in the middle of a turn. | `land` |
| **Put Money on It** | none | uncommon | 0, joins no line | Pay all your coin to add 1 to the multiplier for every 10. | for every 5 | Every shop to come against this landing. | `mult`, the price in coin |
| **Come At Me** | flip | uncommon | 1, a flip, +0 | Add what is coming at you this turn to the line. | Pocket | Makes their best turn yours. | `coming` |
| **Cannonball** | Hands | rare | 2, three hand tricks | Land the line on every foe. Your turn goes on. | costs 1 | The one landing that hits everyone in full. | `land` |

### Landing 2

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Primo** | flip | rare | 0, a flip, +2 | Lose 1 health for each other flip this turn. This is back in your hand. Never stale. | two flips | One more? |  |
| **Getting Warmer** | none | common | Style, 1 | When you land, your next line starts with 3 points for each landing this fight. | 5 points | Each landing makes the next one bigger. |  |
| **Barricade** | grind | common | 1, a grind, +3 | Gain 6 Block for each foe standing. | Ride: gain it again. | A wall as wide as the room. | `foes` |
| **Call It a Night** | none | common | 0, joins no line | Discard your hand to draw that many more cards and gain 1 more energy next turn. | 1 more card and 1 more energy for each card | Gives up this turn for the next. | the price in hand |
| **Blindside** | spin | uncommon | 1, a spin, +3 | Discard your hand to put a spin on the bar for each card. | costs 0 | Throws the rest of the hand at a 720. | the price in hand |
| **Second Wind** | none | uncommon | Style, 1 | The first time you shuffle your deck each turn, gain 2 energy. | and draw 2 cards | Every card you take makes the lap longer. | `shuffle` |
| **Noise Complaint** | none | uncommon | Style, 1 | When you ride on, every foe loses health equal to half the points in your line. | all of them | A long line hurts them while it is still up. | `linePoints` |
| **Do a Kickflip!** | flip | common | 0, joins no line | Put a Kickflip in your hand for this fight. | two Kickflips | What everybody shouts at a skater. The deck fills with Kickflips as the fight goes on. |  |
| **Hush Money** | none | uncommon | 0, joins no line | Pay 10 coin to halve what every foe deals until your next turn. | Pocket | Coin gets you out of one bad turn. | the price in coin |
| **Hair Trigger** | flip | rare | Style, 1 | Every third trick in a turn adds 2 to the multiplier and lands the line. Your turn goes on. | costs 0 | A turn becomes a burst of landings. | `land` |

### Landing 3

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Curl Up** | Hands | common | 0, a hand trick | Discard your hand to gain 6 Block for each card. | and your Block lasts through your next turn | Gives up the turn and lives. | the price in hand |
| **Loose Board** | none | uncommon | Style, 1 | When you wipe out, the foe with the least health takes 8 for each trick in the line. | every foe does | The board goes flying, and it hits somebody. | `wipeOut` |
| **Lunch Money** | flip | common | 1, a flip, +6 | When this fells a foe, gain 20 coin. | and this is back in hand next turn | Lands for the last blow, not the biggest. | `coin` |
| **Crowd Surf** | Hands | rare | Style, 1 | At the start of your turn, put a hand trick on the bar for each foe standing. | and add 3 to the line for each | Being outnumbered is the engine. | `foes` |
| **Rail Burn** | grind | common | 1, a grind, +4, Block 4 | Ride: lose 2 health and put two grinds on the bar. | and a hand trick | The rail gets longer while she stands on it. |  |
| **Look, No Hands** | flip | common | 0, a flip, +3 | Spend 1 Grip to gain 1 energy. | Spend all your Grip, 1 energy for each. | Safety for speed. |  |
| **Layback** | grind | common | 1, a grind and a hand trick, +3, Block 4 | In the line: when you spend a Grip, gain 6 Block. | two hand tricks | Spending Grip stops costing safety. |  |
| **Tre Flip** | flip | common | 1, a flip, +5 | In the line: every third trick in a turn puts two spins on the bar. | a spin for each flip on the bar | The third trick of a turn is the one you play for. |  |
| **Run It Back** | Hands | rare | 2, a hand trick, +4 | Land: everything but this stays in the line. | costs 1 | Lands the same line twice. | `stays` |
| **Muscle Memory** | none | rare | Style, 1 | The first time you shuffle your deck each turn, double everything on the bar. | costs 0 | A deck of twelve goes round twice in a turn. | `shuffle` |
| **Photo Incentive** | none | common | 1, plain, +6, Snap | Gain 8 coin for each kind on the bar. | 14 coin for each kind | A sponsor pays for a mixed line. | `coin` |

### Landing 4: the long ride, the grinds and the hands

Forced to one kind of deck, the test player won 5 to 11 runs in 40 with spins, the mix and flips, and 0 to 2 with these three. Each of them had cards that make more of its thing and few that pay more the more of it she has. So these fourteen came before the rest of the page, and seven of them changed on the way: Caveman is a grind now, Roast Beef and Break a Leg count hand tricks, and Bomb the Hill and Axle Stall count rides. "Each ride on this line" counts every ride, hurt or not. It used to count only those that cost a Grip or a fall, which paid Long Way Round for being hit.

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Hurricane** | grind | uncommon | 2, two grinds and a spin, Block 10 | Ride: put a spin on the bar for each grind on it. | three grinds | Sitting on the rail winds up the spin. |  |
| **Axle Stall** | grind | common | 1, a grind, +3, Block 5 | Ride: gain 6 Block for each ride on this line. | two grinds | Block that keeps up with closing in. | `ridden` |
| **Caveman** | grind | uncommon | 1, a grind, +4, Block 4 | Spend all your Block to add 1 to the multiplier for every 6. | costs 0 | The wall becomes the multiplier. This is the grinds' own. | the price in Block |
| **Timber** | grind | uncommon | 1, a grind, +3, Block 6 | Spend all your Block. Every foe loses that much health. | 1.5 times that much | Drops the wall on everyone and keeps the line. | the price in Block |
| **It's All a Ledge** | grind | uncommon | Style, 1 | When you gain Block, put a grind on the bar. | costs 0 | Makes a trick of every Brace. |  |
| **Jersey Barrier** | grind | uncommon | 1, a grind, +2, Block 3 | Double your Block. | and your Block does not fall next turn | Pays more the more you hold. |  |
| **Method** | Hands | uncommon | 1, a hand trick, +0 | Spend all your Grip to put a spin on the bar for each one. | and add 3 to the line for each | Grip becomes a 720. |  |
| **Break a Leg** | Hands | uncommon | 0, a hand trick | Lose 3 health. Add 1 to the multiplier for each hand trick on the bar. | two hand tricks | A bet on this line, better with every hand trick in it. | `mult` |
| **Roast Beef** | Hands | common | 1, a hand trick, +5 | Gain 1 Grip for each hand trick on the bar. | for each symbol on the bar | Grip that grows with the hands. |  |
| **Kick Out** | Hands | uncommon | 1, two hand tricks | Ride: when a foe hits you, land on it. | Land: this is back in hand next turn. | Riding on is an attack too. | `land` |
| **Chicken** | Hands | rare | 1, a hand trick, +4 | Ride: spend 2 Grip to make every foe lose its turn. | two hand tricks, and 1 Grip | They blink first, for as long as the Grip lasts. | `flinch` |
| **Stunt Double** | none | rare | Style, 1 | When a foe hits you, the last trick in your line happens again. | costs 0 | They play your best trick for you. |  |
| **No Comply** | flip | uncommon | 1, a flip | In the line: you can't wipe out and nothing leaves the bar. | Ride: put a flip on the bar | She rides hurt and stays up. | `holdBar`, `noFall` |
| **Bomb the Hill** | none | uncommon | 1, plain, +5 | Ride: gain 1 energy next turn for each ride on this line. | and draw 1 card for each | The longer she rides, the bigger the turn after. | `ridden` |

### Landing 5, the end of the first shelf

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Push** | none | uncommon | 0, joins no line | Gain 1 energy for each kind on the bar and empty the bar. | lose one of each, not all | The bar is money. |  |
| **Shrapnel** | grind | uncommon | Style, 1 | When you lose a symbol from the bar, the foe with the least health takes 8. | every foe does | The bar is ammunition. | `shed` |
| **Easy Come** | flip | uncommon | Style, 1 | When you lose a symbol from the bar, draw 1 more card next turn. | costs 0 | What the bar loses, the hand gets. | `shed` |
| **Pop Out** | flip | common | 1, a flip, +4 | Draw 1 card for every 5 Block you hold. | every 3 Block | A wall turns into a hand of cards. |  |
| **Seeing Stars** | spin | rare | Style, 1 | When you lose health, put two spins on the bar. | costs 0 | Every separate wound is a spin. |  |
| **No Pads** | grind | rare | Style, 1 | Block you would gain goes into the line as points instead, twice over. | costs 0 | Gives up defence for the fight. |  |
| **Sweep the Spot** | grind | common | 1, a grind, +3, Block 5 | Snap a card from your hand. | Snap up to three | A thinner deck for this fight. |  |
| **Dominoes** | flip | uncommon | 1, a flip, +5 | When this fells a foe, the others lose the health it started with. | twice that health | The first to fall takes the rest with it. | `felled` |
| **Hold My Drink** | Hands | uncommon | 1, a hand trick, +3 | In the line: each card left in hand adds 1 to the multiplier. | adds 2 | Every card you play is one less to hold. | `handTimes` |
| **The More the Merrier** | none | uncommon | 0, joins no line, Snap | Gain 2 energy and draw 2 cards. Two of the Catch's Bailiffs walk in for this fight. | each yes brings two more (it does not Snap) | A boss alone is a crowd now, and their hits double every turn they stand. |  |
| **Sleep When You're Dead** | none | uncommon | Style, 1 | At the start of your turn, lose 3 health and gain 2 energy. | and draw 1 card | Health buys every turn a little more. |  |
| **Too Easy** | none | rare | Style, 1 | At the start of your turn, if nothing got through to you last turn, put one of each kind you are missing on the bar. | two of each | A turn blocked whole is a full bar. |  |
| **Full Send** | spin | uncommon | 0, a spin | Spend all your energy to put a spin on the bar and add 6 to the line for each. | two spins for each | What spare energy is for. | the price in energy |

### Landing 6, the second shelf, with 7 and 8

The last three tables went in as one landing.

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Disaster** | spin | common | 1, two spins, +8 | Ride: wipe out. | Ride: wipe out and add 15 to the line. | A dare to land now. | `wipe` |
| **Juggling Act** | flip | rare | 1, a flip, +6 | Put a flip on the bar for each card left in your hand. | two flips for each | A full hand is a full bar. | `inHand` |
| **Duck!** | none | common | 1, joins no line | Snap. Gain Block equal to what is coming at you this turn. Draw 1 card. | no Snap | A small card on a small turn, a wall on a bad one. | `coming` |
| **Steeze** | flip | uncommon | Style, 1 | Each Style in play adds 1 to the multiplier. | adds 2 | A reason for the third Style. | `styleTimes` |
| **Encore** | flip | rare | 1, a flip, +2 | Do the trick before it again for each Style you have in play. | costs 1 | What all those Styles were for. | `styles` |
| **Fingerflip** | flip | uncommon | 0, a flip, +0 | Spend 2 Grip to do the trick before it again. | Spend all your Grip, again for every 2. | Grip buys a second go. |  |
| **Cover Shot** | spin | uncommon | 1, a spin, +5 | Once a fight, when you land a 720, gain 30 coin. | 60 coin | A small quest that pays. | `coin` |
| **Too Cool** | none | common | Style, 1 | When you land, gain 3 Block for each card left in your hand. | when you land or ride on | The cards she did not need keep her safe. | `inHand` |
| **All In** | none | common | 0, joins no line | +5 to the line for each symbol on the bar, and empty the bar. | 7 points | Points never decay. It wants another turn. |  |

### Landing 7

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Where Am I?** | spin | uncommon | 1, a spin, +2 | Draw 1 card for every two spins on the bar. | for each spin | The more she turns, the more she draws. |  |
| **On a Roll** | spin | uncommon | 0, a spin | Put one more spin on the bar for each landing this fight. | two spins for each | Small landings add up to a 720. |  |
| **Broken Record** | spin | rare | 1, a spin, +3 | This stays in the line when you land. Land: double its points. | Land: triple its points. | Every landing leaves it bigger. | `stays` |
| **Ledge Hog** | grind | uncommon | 1, a grind, Block 6 | Turn the bar into grinds, each adding 1 to the multiplier. | costs 0 | A mixed bar becomes one long row of grinds, and the multiplier counts them. |  |
| **Eat It** | Hands | common | 1, a hand trick, +4 | In the line: when you lose health, draw 2 more cards next turn. | and gain 1 Grip | A bad turn deals a big hand. |  |
| **Gazelle Flip** | flip | uncommon | 4, two flips and a spin, +14 | Costs 1 less for each kind on the bar. | for each symbol on the bar | A big trick that mixing pays for. |  |
| **Impossible** | flip | rare | 4, two flips, +20 | Costs 1 less for each trick in the line. | costs 3 | The trick that comes last in a long turn. |  |

### Landing 8

| Card | Kind | | Cost, print, points | Says | Fixed | Its one job | New word |
|---|---|---|---|---|---|---|---|
| **Did You See That?** | spin | uncommon | Style, 1 | When you land a 720, halve what every foe deals until your next turn. | costs 0 | Spin's own shield. |  |
| **Whiplash Claim** | none | uncommon | Style, 1 | Once a fight, when you lose health, gain 20 coin. | 30 coin | Somebody is paying for this. | `coin` |
| **Big Spender** | none | uncommon | Style, 1 | When you spend coin, +1 to the line for each. | 2 for each | What a drink costs is points now, and the last bet is the whole line. | `paid` |
| **Salad Grind** | grind | uncommon | 1, a grind, +3, Block 4, Snap | Heal 4 health. | 3 health for each kind on the bar | The one card that mends. Salad is good for you. |  |
| **Bluntslide** | grind | uncommon | 1, a grind, +2, Block 3 | Gain Block equal to the points of the trick before it. | twice the points | A flip's points become a wall. |  |
| **Nightmare Flip** | flip | common | 1, two flips, +12 | A Pebble goes on top of your draw pile for this fight. | in your discard pile | Power now for a stone in the next hand. |  |
| **Manual** | none | common | 0, joins no line | Draw 1 card for each kind on the bar. | scry 2 for each kind first | A mixed bar into cards. |  |
| **Say Your Prayers** | Hands | uncommon | 3, a spin, a grind, a hand trick and a flip, +10, Block 4 | Costs 1 less for each blessing awake. | two of each kind | The gods pay for it. |  |
| **When in Rome** | none | common | 1, plain, +5 | Put one of each kind this spot favours on the bar. | two of each | Does what the place does. |  |
| **Not Yet** | none | common | 0, joins no line | Put a card from your hand on top of your draw pile to gain 2 energy. | up to two cards, 2 energy apiece | A card for later is energy now. |  |

## The parts

A part is an event. A run gives about nine: one after the first fight, one from every hard fight and every boss, and what the shops sell. Each comes as a choice of three, one taken. Under one whose own words name a kind of card stands her deck as a strip of small cards, those of that kind lit and counted ("12 of 18"); under one that goes by coin, debts or how small the deck is, what it would do now. A card or a gift that names a kind has the count too, wherever she chooses. What else a piece goes with no page says (BRIEF 5.237): the kinds are a closed list, `mechanics/line/names.ts`. One of a hard fight's three, a boss's three and a shop's three is picked to suit her deck (`mechanics/line/fit.ts`), and the rest are whatever comes. It is as rare as any other part: its rarity is drawn first, then one of that rarity that suits, or any of it where none does.

A Stash gives no part. It holds three unlike things of these five, one taken: a rare card, one card taken out, two cards fixed, one card doubled, 120 coin (`content/map.ts` `STASH`).

Every part is good by itself in most decks, and far better in one. The owner, 2026-12-23: "artifacts can have downsides they generally shouldn't be one-trick-combo-ponies". So a part has a use of its own, said in the same breath as what it does for the deck it suits: a kind of trick, dear cards, few cards, long rides, Styles, falling, debt, coin. The use of its own is the same idea, smaller: the Slate Tape gives any deck 2 Grip, and a deck of hands more. How well a part suits a deck is read by one function, which the offer shows, the shop's and the bosses' dealing uses and the test player prices by.

Two that break the game together stay as strong as they are, and each is rare or asks something. **Nothing waits for a later act.** The owner, 2026-12-27 (BRIEF 5.236): "if you find a combo enabler early you can build your run around it. ... it's totally fine to allow a skilled player to just get lucky! Combo pieces that *only* come in lategame are generally kinda meh". What each part and each gift is worth alone, which two are the strongest together and where each half is found: [pairs.md](pairs.md).

Where a part comes from is half of what it does.

- **The run list** is Dumpster Key, Locals Only, Long Ride Home, Training Wheels, Bald Grip Tape, Heavy Wheels and Worn-In Deck. The first stash draws its three from this list, so it takes the place of `FIRST_PARTS` in `content/index.ts`. They are still three at random, as the owner asked on 2026-12-19. Those she is not given can turn up later like any other part.
- **The shop's list** is Bail Money, Pay to Play, Shopping Cart, Stencil and Hat on the Ground. One of a shop's three parts is always from it, and nothing else in the run gives them. Core's part rarity `fence` is sold only at a shop.
- **A hard foe's own part** is always one of the three he offers. The Provost has the Whistle, the Unbending Captain the Unbending Plate, and Old No the No Skating Sign. The Walking Cathedral, the Huntsman and The Teeming, Grown each give a part that is dealt elsewhere too, from the first act on: Organ Trucks, the Notched Deck and the Wood Chipper. The Teeming, Grown has two of its own on the table, the Wood Chipper and No Brakes, and she takes one of the three: what makes a deck small, or what goes round in one. No Brakes lies at the Private View as well, since 29 December ([round.md](round.md)).
- **A boss's own part** is always one of the three offered. The Pay Wagon has The Strongbox and the Cook has The Cleaver. The other boss parts can come from any boss.
- **The rest** can turn up at any shop or hard fight. For each time a rare one is drawn an uncommon one is twice and a common one three times (`relicOdds` in `content/index.ts`). A shop asks 200 coin for a common part, 300 for an uncommon and 400 for a rare.
- **A find.** The bosses' parts a whole deck is built round can be met before a boss as well, seldom: Flat Bar, Razor Tail, Twin Tail, Double Set, Blood Tape, Cargo Shorts, Bell-Metal Bearings, Grip Tape Halo, the Dark God's Wheels and The Cleaver. Each act has one of them, drawn as the run is dealt, and it lies on a hard fight's table alone. A run meets one before the first boss about one time in five, and never two. A shop never has one: in Act 1 nobody has the coin a shop would ask for it, and what is seen and can't be had is no luck. Trench Wheels, Thin Soles, Loose Trucks and The Strongbox stay with the bosses: they are good for any deck, so none is built round them.
- **A boss** also takes a card out of her deck, one she picks.
- **The Undercity** holds one of its own three a run, past Old No, and nobody else has it: the part that is somebody (below).

A list with nothing left to give deals an ordinary part.

A part that waits for something she can still find is offered all the same, and says so under its words: Pro Model how many Styles she has, Cracked Deck and the Dark God's Wheels that without a blessing they do nothing. Only the Worn-In Deck, for a deck of 15 cards or fewer, is not offered to a deck it is not for. One card is not offered in Act 1, On the Nose, which keeps out whoever is next in: on that act's road nobody is.

### Landing 1: the eight a player notices most

| Part | | Says | Comes from | What it does to a run | New word |
|---|---|---|---|---|---|
| **Flat Bar** | boss | Whatever a card costs, you pay 1. | any boss, seldom the road | Dear cards are cheap and free cards are not. The whole draft turns over. |  |
| **Razor Tail** | boss | Your plain cards cost 0 and Snap. On the first turn of a fight your other cards cost 1 less. | any boss, seldom the road | The three Ollies go away by being played, and a fight opens cheap. |  |
| **The Strongbox** | boss | The landing that wins a fight pays you 15 coin. Every landing deals 1 more for each 2 coin you hold over 150. | the Pay Wagon's own | A run that buys nothing. Every fight won is 15 coin nearer; at 300 it is 75 a landing. |  |
| **Wood Chipper** | rare | Once a fight you can feed it a card from your hand, but not one you started with. Three copies come out, each good for one free play. The card is gone from your deck for good. | The Teeming, Grown's own, and dealt anywhere | Every fight she can turn a card she took into three free plays, and never has it again: a card taken for this, or her best one to win this fight. |  |
| **The Provost's Whistle** | common | When a line rides on a second time, every foe loses its turn, and nobody closes in. | the Provost's own | A free turn for whoever has paid for one: the first ride costs what it costs, the second nothing. |  |
| **Shopping Cart** | uncommon | You take every card of a reward, or none. | the shop's list | Three cards at once, so skipping is a real question. |  |
| **Bail Money** | uncommon | When you would die, pay all your coin and get 1 health for every 3. Until your next turn, only what you pay yourself hurts you, and that can kill you. | the shop's list | All her coin is a second life, and the more she kept the more of it there is. Without the second sentence the next foe in the same turn killed her at once. |  |
| **Stencil** | common | When you fix a card, every copy of it is fixed. | the shop's list | A second copy is worth drafting. |  |

### Landing 2

| Part | | Says | Comes from | What it does to a run | New word |
|---|---|---|---|---|---|
| **Double Set** | boss | Your first landing each turn does not end it. | any boss, seldom the road | Two landings a turn, for the whole run. | `land` |
| **Locals Only** | common | Your plain cards are tricks of this spot's kind, and every trick of that kind has 5 more points. | the run list | An Ollie at a rail is a grind, and the multiplier takes it. The spot's own kind lands harder in any deck. |  |
| **Long Ride Home** | rare | Win after turn 1: the bar of your first line that could win starts the next fight. | the run list | The line that wins a fight pays twice, and what it brings to the next one is there from the first card. |  |
| **Cargo Shorts** | boss | The cards left in your hand stay there. Draw 3 more on the first turn of a fight, and 1 fewer on every other. | any boss, seldom the road | The hand is a pocket, and it fills. The first one is full already. |  |
| **Blood Tape** | boss | Out of energy, you can still play cards, for 3 health for each energy you are short. | any boss, seldom the road | Health is the fourth energy. |  |
| **Bolts** | rare | When you land, your last trick stays in the line with twice its points. | dealt anywhere | Every landing leaves a start for the next, and a biggest trick last leaves a big one. | `stays` |
| **Training Wheels** | rare | You can't wipe out, and each ride on this line adds 1 to your multiplier. Your multiplier stops at 6, plus 5 for each ride. | the run list | Safety, a multiplier for the asking, and a ceiling that a long ride lifts. |  |
| **Dumpster Key** | uncommon | When you skip a card, you can pay 30 coin to throw one of yours away. | the run list | For this run a page with nothing on it is still worth walking to, and coin has a second use. |  |
| **Pay to Play** | uncommon | Each fight takes 25 coin from you and gives 2 more energy every turn. | the shop's list | Twenty-five coin a fight for a fourth and a fifth energy. | the price in coin |
| **Knee Pads** | common | When you lose health, gain twice that much Block. | dealt anywhere | No Block of your own: the first hit of a turn is the wall for the rest. |  |

### Landing 3

| Part | | Says | Comes from | What it does to a run | New word |
|---|---|---|---|---|---|
| **The Cleaver** | boss | Each landing in a fight deals 15 more than the one before it. | the Cook's own, seldom the road | Small landings first. |  |
| **Grip Tape Halo** | boss | Each kind on the bar counts as one more than you have. | any boss, seldom the road | Three spins are a 720, and two kinds are worth having. |  |
| **Thin Soles** | boss | Draw 2 more cards every turn. Lose 25 of your most health. | any boss | A third of her health for a hand that is always full. |  |
| **Bald Grip Tape** | uncommon | Draw 2 cards for every Grip you spend. Every ride spends one, hurt or not, or 3 health in its place. | the run list | Turns Grip into cards, and riding into a cost. Without Grip, health is the price and the cards still come. |  |
| **Best Trick Medal** | uncommon | When you land, your biggest trick counts twice. “The trick before it” means your biggest trick. | dealt anywhere | One enormous trick is a deck. Backspin, Bluntslide and Fingerflip stop caring about order. |  |
| **Mosh Pit Pass** | uncommon | When a foe hits you, it takes 4. When they close in, every foe takes four times the hit. | dealt anywhere | The ride's clock runs for them too, and much faster. Until then whoever hits her pays for it. |  |
| **Swellbow** | common | Gain 20 Block when you wipe out, and on the turn after you are first hurt in a fight. | dealt anywhere | Falling on purpose is a wall, and the first hit of a fight is answered by one. | `wipeOut` |
| **No Skating Sign** | common | You are only offered the kind you hold most of, and cards of no kind. | Old No's own | Every page is about what you already do most. |  |
| **Heavy Wheels** | common | Your tricks have 2 more points, or 15 more if their printed cost is 2 or more. | the run list | Every trick lands a little harder; fewer, bigger ones much harder: the 540, the Madonna, the Laser Flip. |  |
| **Kicker** | common | What carries on past a foe you fell is multiplied by 3. | dealt anywhere | Aim at the smallest first. |  |

### Landing 4

| Part | | Says | Comes from | What it does to a run | New word |
|---|---|---|---|---|---|
| **Loose Trucks** | boss | 1 more energy every turn. Each fight starts with a wipe-out. | any boss | An energy for 4 health a fight, unless falling is the plan. | `wipe` |
| **Twin Tail** | boss | Your tricks that cost 0 happen twice. | any boss, seldom the road | A deck of free tricks, and the plain ones too with Razor Tail and Locals Only. |  |
| **Sawdust** | common | When you lose a symbol from the bar, +8 to the line. When you land, your next line starts with 2 points for each symbol on the bar. | dealt anywhere | Decay pays. A landing with a full bar starts the next line. | `shed` |
| **Pro Model** | rare | Each fight starts with all your Styles in play. | dealt anywhere | Every Style she drafts is in play from the first turn, and none of them is ever a dead draw. |  |
| **Hit List** | rare | What a foe hits you for, it owes you. Your next landing on it deals that much more. | dealt anywhere | Let the big one swing first, and land on him. |  |
| **Worn-In Deck** | rare | On your first shuffle each turn, put two spins, two grinds, two hand tricks and two flips on the bar. | the run list, for a deck of 15 or fewer | A deck small enough to go round starts every bar full. | `shuffle` |
| **Two-Tone Deck** | rare | A bar of exactly two kinds adds 2 to the multiplier, not 0.5. | dealt anywhere | Any two kinds, and no third. |  |
| **Notched Deck** | rare | On turn 1, the last trick of a landing that fells a foe has 12 more points, for good. | the Huntsman's own, and dealt anywhere | One trick grows all run long, for whoever fells one of them at once. |  |

### Landing 5

| Part | | Says | Comes from | What it does to a run | New word |
|---|---|---|---|---|---|
| **Hat on the Ground** | rare | Fights pay no coin. The landing that wins one pays you 60. | the shop's list | Sixty for every fight, and no more for showing off. |  |
| **Unbending Plate** | rare | Start each fight with 10 Block. Your Block stays from turn to turn. | the Unbending Captain's own | A wall that is never taken down, begun before the first turn. |  |
| **Bolt Cutters** | uncommon | On the map, you can go to any stop on the next row. | dealt anywhere | Every shop and every hard fight is in reach. |  |
| **All-Nighter** | uncommon | At a Rest you fix two cards. You can't sleep there any more. | dealt anywhere | Health is not coming back, so be better. |  |
| **No Brakes** | rare | The kind of trick you start a turn with doesn't go stale that turn. The second of that kind counts twice, the third three times, and so on. | The Teeming, Grown's and the Private View's own, and dealt anywhere | Any deck starts its turn with the kind it holds most of. A small one with two or three free tricks that draw goes round and round, each time for more ([round.md](round.md)). |  |
| **Velvet Rope** | uncommon | The first time you ride on in a fight, nobody closes in, and the foe in front does nothing. | the rope round the bitten stair, Act 2 (spots.md) | The first ride of a fight is on the house. |  |

### Good for anybody

The owner, 2026-12-28 (BRIEF 5.237): more pieces whose sentence is plain and whose combinations nobody tells her. Each is worth having in any deck, comes from any shop or hard fight from the first act on, and names no kind of card. What else it is good with stands on no page of the game: the offer says nothing about her deck, and the wiki gives the sentence and the odd case.

| Part | | Says | The rule, where the sentence leaves it open |
|---|---|---|---|
| **Jammed Scoreboard** | rare | No card in your line has fewer points than the first. | The first is the leftmost card that counts. Whenever a card joins, grows or leaves, every card with fewer points is raised to it, before the multiplier; a plain card stays plain. A card done so often that it counts for nothing is not raised and is never the first. Nothing sinks when the first leaves. |
| **Magazine Shin Guards** | uncommon | Block you lose is added to the line. | A point each, on the last trick that counts, and multiplied as that one's are; with none in the line they lie there without a card. Lost is what a hit eats, a closing-in hit's too, what falls off as her turn starts, and what a foe rots or takes. What she spends on a card of her own is not. Block that stays pays when it is hit, and what goes while a line is landing is on the next one. |
| **Tow Rope** | uncommon | The last foe you felled takes the next hit for you. | One hit, whole and before her Block, and he is gone; of a blow in three hits it is the first, and a closing-in hit is one too. The next to fall takes his place, never more than one, and he stays for the next room of a fight, not for the next fight. However he fell, he counts; one who left or is up again does not. For her it is no hit: nothing answers it and no coin goes. |
| **Hand-Me-Downs** | rare | When you land, the symbols in your hand count too. | A landing reads them as if they lay on the bar: the multiplier, a 720, an Ultimate, what the gods ask for a debt. They never lie there, so they give no Grip, a ride keeps none, and a card that reads the bar as it is played doesn't see them. |

### Who comes up from the Undercity

One of the Management has had enough and quits: it waits past Old No, large, on the map from the run's first stop, and whoever beats Old No takes it along beside what he pays. It is one of the ones met on the way down, and it does in every fight after it, for him, what it did down there to him. It stands behind him in every fight and has its count over its head. Each takes hold of another moment of a turn, so each asks for another deck (`mechanics/line/company.ts`; `content/map.ts` `detours.holds`).

| Part | Who | Says | What it does to a run |
|---|---|---|---|
| **Can of Worms** | a handful of Brother Many | It eats the first card you play each fight, for good. Every line starts with its last three meals on the bar. | A pick is food. A 540 fed is three spins on every landing till three more meals have pushed it out, so it asks for a good card each fight, and a poor one costs him a good one. The deck gets smaller, the bar does not get longer. |
| **Finders Keepers** | Lost Property (only on a road he stands on) | Each fight, it holds the dearest card you leave, till you play it. Then you have it every turn of that fight, and it goes off once more for each turn it waited, five at most. Coin, health and a Fix come once. | Holding back. This turn, or a later one with more of it? After five turns it is wound up all the way (its sign lights), and waiting longer brings nothing. Played, it is there for all three rooms of a hard fight, for a dear card's energy each time. It lets go with the fight, and what a card's own words pay in coin or health comes once, so a won fight winds nothing up (`staying.md`). |
| **Stamp of Approval** | the Inspector (only on a road he stands on) | As turn 1 ends, the first two cards of your line turn into copies of its last trick, for good. They're in your next hand. The last five copies are free. | What to begin on, what to end on, and whether turn 1 stays open for one trick more. What she begins on is what she is rid of, and what she ends on is what she wants nine of: the deck stays the size it is, gets sharper, and the five he made last cost nothing. Whether she lands or rides on is all one to him, and after turn 1 he does nothing (`staying.md`). His sign says which cards turn into which, and the two are marked in the line. A trick that is that trick already is only made free, and keeps the points it has learned. | |

Put aside for these two: every card ever kept in every first hand (the same first turn every fight); one card that doubles each turn (carried through two acts it fells anybody); a held card used up by one landing (in a fight of three rooms it was spent on the first); no landing smaller than the best (one Ollie a turn wins the run); every fight opening with the best landing (ordinary fights are over before he plays); a card more for each best (the deck went from 20 cards to 38, and the trick he wanted came once a fight); the last trick worth double for each best (one card wins the run, and nothing else ever beats it); the best landing of the whole run as the one to beat (one freak landing in Act 2 and he never lifts the stamp again); a copy that is free only until it is played (a strong player lost as often as with nobody).

Put aside: a card no page above shows (in a fight of two or three turns it is in hand half the time, so half the nights he paid for it, it is not there) and a door in Act 2 (nothing changes for the eight stops until then).

### The parts from before

| Part | | Says | For |
|---|---|---|---|
| **Bell-Metal Bearings** | boss | The second trick of a kind you play in a turn puts one more symbol of that kind on the bar. | A deck of one kind, two tricks a turn: 540s and 720s. |
| **Folded Deck** | uncommon | When you ride on, nothing comes off the bar, and what you have most of gets one more. When you land, one of it stays. | A deck that rides on. One that lands every turn keeps a symbol of its best kind. |
| **Slate Tape** | common | Start each fight with 2 Grip, and 1 more for every three hand tricks in your deck. | Every deck: 2 Grip are two rides hurt and still standing. Six hand tricks make it 4. |
| **Organ Trucks** | common | Gain 4 Block for each grind you put on the bar. | Grinds. |
| **The Dark God's Wheels** | boss | Every landing deals a tenth more for each blessing you hold. | Whoever serves many gods. |
| **Cracked Deck** | rare | Every trick adds 1 more to the line for each blessing you hold. | Whoever serves many gods and plays many small tricks. |
| **Spare Pads** | common | If you end your turn with no Block, gain 10. | A deck with no Block in it. |
| **Shrine Nose** | common | Your first trick each turn adds 6 more to the line for each energy of its printed cost. | Dear tricks, played first. |
| **Brass Kicktail** | uncommon | Gain 3 Block for each spin you put on the bar. | Spins. |
| **Toe Caps** | common | Each turn, gain 1 Block for every card your deck is short of 20. | A small deck: 12 cards are 8 Block a turn. |
| **Night Wheels** | uncommon | Draw 3 more cards on the first turn of a fight, and after every ride. | Every deck: a first hand of eight. One that rides on gets three more after each ride. |
| **Marble Bearings** | uncommon | Gain 20 Block for each Ultimate you land. | Ultimates. Found in Act 1, it waits for the first one. |
| **Patchwork Deck** | rare | Gain 15 Block when you land three kinds, and 40 when you land all four. | A deck of all four kinds. |
| **Trench Wheels** | boss | Every landing deals 10 more, and 20 more for each ride on this line. | Every deck, 10 a landing; a line held for three or four rides. |

## Made, spent, heard

Each thing a deck can run on has cards that make it, cards that spend it, and cards that hear it spent. Today's cards are here too.

| | Made by | Spent by | Heard or counted by |
|---|---|---|---|
| Grip | Hang On, Death Grip, Roast Beef, Crowd Surf | White Knuckles, Let Go, Method, Fingerflip, and Look, No Hands | Grudge, Layback, Bald Grip Tape |
| Block | every grind, Curl Up, Jersey Barrier, Bluntslide | Timber, Caveman | Gravel Rash, It's All a Ledge, No Pads, Pop Out, Dead Weight |
| The bar | every trick, Kitchen Sink, Too Easy | every ride, Powerslide, Push, All In | Shrapnel, Easy Come, Sawdust |
| Coin | Lunch Money, Photo Incentive, Cover Shot, Whiplash Claim | Energy Drink, Put Money on It, Hush Money, Pay to Play, Bail Money | Big Spender, The Strongbox |
| The hand | Easy Come, Eat It, Cargo Shorts, Thin Soles | Blindside, Curl Up, Call It a Night, Not Yet | Show Off, Hold My Drink, Juggling Act, Too Cool |
| Health | Salad Grind | Primo, Break a Leg, Rail Burn, Sleep When You're Dead, Blood Tape | Seeing Stars, Take the Hit, Crash Test, Eat It, Whiplash Claim, Knee Pads |
| Falls | Hospital Flip, Learn the Hard Way, Disaster, a ride with no Grip | | Slam Section, Loose Board, Swellbow |
| Landings | Stomp, Cannonball, Hair Trigger, Kick Out, Double Set | | Getting Warmer, On a Roll, Big Spin, Broken Record, The Cleaver |
| Shuffles | every card that draws, Sweep the Spot, Wood Chipper, Razor Tail | | Second Wind, Muscle Memory, Worn-In Deck |

**Every pair of kinds has a reason.** Two-Tone Deck pays any of the six.

| | Grind | Hands | Flip |
|---|---|---|---|
| **Spin** | Hurricane, Smith | Method | Tre Flip, Gazelle Flip, Revert |
| **Grind** | | Layback, Body Armour, Caveman | Bluntslide, Pop Out |
| **Hands** | | | Fingerflip, Nosebone, and Look, No Hands |

## Nine decks, as a player tells them

None is named for a kind of trick. The sums are the game's own, at a spot that favours neither spin nor grind.

**The slam deck.** "I fall on purpose. Slam Section and Loose Board are out. Hospital Flip is 12 points and a fall, and the fall hands me two cards and an energy. Learn the Hard Way is three cards and another fall. Then a second Hospital Flip and two Kickflips. That's three falls for 12 health. I drew nine cards, Loose Board did 32, the Swellbow gave me 30 Block, and I landed 105 with 4 energy left. I start the next turn with none, so there had better not be one."
Cards: Slam Section, Loose Board, Hospital Flip, Learn the Hard Way, Disaster, Crash Test, Take the Hit, Handplant. Parts: Swellbow, Knee Pads, Loose Trucks.

**The purse.** "150 coin, and Big Spender goes out first. An Energy Drink pays for a Double Flip and a Kickflip, and that's a landing of 61. Then Put Money on It, and I put on all I have, 140. Every coin is a point and every ten is one more on the multiplier. It lands for 2,756. I haven't a coin left, so I walk straight past the shop."
Cards: Big Spender, Energy Drink, Put Money on It, Hush Money, Lunch Money, Photo Incentive, Cover Shot, Whiplash Claim. Parts: Bail Money, Pay to Play, Hat on the Ground, and The Strongbox, which wants you to keep it.

**The full hand.** "Nine cards and 3 energy, and I like it that way. Show Off with eight left is 35 points. Juggling Act with seven left is eight flips, and that would land for 153. Hold My Drink with six left, and it lands for 440. With Cargo Shorts those six are still there next turn."
Cards: Show Off, Juggling Act, Hold My Drink, Blindside, Call It a Night, Curl Up, Too Cool, Easy Come, Eat It. Parts: Cargo Shorts, Thin Soles, Shopping Cart.

**The deck of twelve.** "Two Styles down, ten cards going round. Overrotate puts up two spins. Scout finds the pile empty, so the deck goes round: 2 energy, and two spins are four. Long Game, White Knuckles, Switch Up, and it goes round again: 2 more energy, and everything on the bar doubles. A 360 on top and I land 192 with 4 energy left. Offer me a card. Go on."
Cards: Second Wind, Muscle Memory, Scout, Long Game, White Knuckles, Switch Up, Sweep the Spot, Manual. Parts: Wood Chipper, Dumpster Key, Razor Tail, Worn-In Deck.

**Quickfire.** "Hair Trigger and Getting Warmer. Pop Shove-It, Frontside 180, Blur, and the third one lands them for 52. Big Spin is cheaper now. One Foot, Kickflip, and that lands for 142 with The Cleaver. Then a Rail Ride on its own, and that's 30 more. Three foes, one turn."
Cards: Hair Trigger, Getting Warmer, Stomp, Cannonball, Big Spin, On a Roll, Broken Record, Kinetic, Kick Out. Parts: The Cleaver, Double Set, The Strongbox.

**The trick that never ends.** "A fixed No Comply, Slow Grind, and I sit on it for two turns. Third turn I play a fixed Hung Up and land 209, and the Slow Grind is still there, worth 36. I ride once more and it's 108. Fifth turn, a Kickflip, then Backspin, which adds the trick before it. With the Best Trick Medal that's the 108 again. I land 1,011."
Cards: Slow Grind, Hung Up, No Comply, Backspin, Run It Back, Broken Record, Bluntslide, Stunt Double. Parts: Best Trick Medal, Bolts, Long Ride Home, Notched Deck.

**The burner.** "The bar is there to be burnt. Shrapnel and Easy Come are out. Kitchen Sink puts up all four kinds and Push turns them into 4 energy. That's 32 damage. Overrotate, Hang On, Rail Ride, and Powerslide burns those five for Block. I did 72 damage and never landed. I hold 28 Block and 4 energy, and I draw nine more cards next turn."
Cards: Push, Shrapnel, Easy Come, Powerslide, All In, Kitchen Sink, Too Easy, It's All a Ledge. Part: Sawdust.

**The one that never lands.** "Three foes. Noise Complaint and Rot are out, then Hangtime, and I only play the rest to stay up. My third ride takes 78 off each of them. My fourth takes 138. By then the line would land for 3,311, and I still have no reason to land it."
Cards: Noise Complaint, Rot, Rail Burn, Axle Stall, Hurricane, Shrapnel, Ledge Hog, Let It Ride, Hangtime. Parts: Mosh Pit Pass, The Provost's Whistle, Training Wheels, Long Ride Home.

**The crowd.** "Suet stands there alone, and that's no good to me. The More the Merrier: two Bailiffs walk in, and I have 2 more energy and two cards. Crowd Surf, Tough Crowd, Dominoes, Barricade for 18 Block, and I ride. Now a Kickflip, and Cannonball lands the lot on all three. Both Bailiffs go down, and Dominoes takes what each of them started with off Suet as well. That's 429 off him on my second turn."
Cards: The More the Merrier, Crowd Surf, Tough Crowd, Barricade, Dominoes, Cannonball, Come At Me, Chicken. Parts: Hit List, which has every one of them owe you for its hits, and Mosh Pit Pass.

Two more are there to be found. **The blood deck** is Seeing Stars, Primo, Break a Leg, Sleep When You're Dead, Knee Pads and Blood Tape. **The Styles deck** is any three Styles with Steeze, Encore and Pro Model.

## Hard edges, decided

**In general**

- A Style or a part never answers itself. The grind that It's All a Ledge puts up can earn Block from Organ Trucks or a grind spot, and that Block puts up no further grind.
- A price you cannot pay skips its clause, and the card still plays. White Knuckles works this way today.
- The line speaks first, then the parts, then the Styles in the order played. Worn-In Deck fills the bar before Muscle Memory doubles it.
- What a Style gives the line goes to the last trick in it. With no trick there, it goes to the line itself.
- What pays "next turn" still pays next turn after a landing in the middle of one. Who's Next?, Blur and Sticky Feet come no sooner.
- A copy counts as a trick played this turn. A copy made in the foes' turn holds its cards and its energy until yours. Today a copy adds the trick's points as printed, however far they have grown. Keep that.
- Anything that hears symbols hears every symbol put on the bar. Today Brass Kicktail misses Vertigo's spins, because `putMore` in `effects.ts` never gives their Block. That is a bug. Fix it with the first card that puts symbols on the bar, and write the regression test.
- A card added for the fight is gone after it: Do a Kickflip!'s Kickflips and Nightmare Flip's Pebble.
- `tricksInLine` adds one for a card that is not in the line yet. For a Style that is one too many. Loose Board counts the tricks that are there.

**Falls**

- A fall that a card causes takes its energy through `next.energy`, since the start of a turn clears `wipedOut`. Two falls cost two. Energy never goes under 0.
- A fall's 4 health counts as health lost, so Seeing Stars, Take the Hit and Crash Test hear it.
- Grip does not stop a card that says "Wipe out."
- Handplant's free fall is still a fall, and `wipeOut` fires. Under Training Wheels or No Comply nobody falls and nothing fires. The rest of the card still works.
- What a fall gives comes at once in your own turn. When a ride causes the fall, it comes with the next draw.

**Landing inside a turn**

- It is a landing in full. Land clauses, a 720, the gods' feats and the golden hand all count, and closing in starts again.
- Your hand, your energy and your Block stay. The count of tricks played this turn goes on.
- If you then end the turn on an empty line, that is a ride, as today.
- It lands on the foe you aim at. A foe who has grabbed you is the only one Stomp can land on. Cannonball hits everyone anyway. To ride on out of a grab you tear loose, for 2 Grip or a wipe-out.
- Cannonball gives each foe the whole landing, against that foe's own Block. Nothing carries on. It is one landing, and each foe it fells counts.
- Hair Trigger lands once the third trick has done all it says. `third` fires before a card's own words today, so the landing has to wait for them.
- Kick Out lands in the foes' turn. The line is gone, so the rest of that turn takes no Grip and causes no fall.

**Done again** (`line/stale.ts`)

- The very same card again in one line counts half, then a quarter, then for nothing: its points, its symbols, its Block, the cards it draws, the energy it gives and what its words give. Halves round up, so one symbol is laid twice and one card is drawn twice. What it takes off the bar stays whole until the card counts for nothing: then it takes nothing.
- It goes by the card and not by its name: a first deck has five Ollies, and each is a trick of its own. So the picture says which one is used: its edge is worn, tape holds its corner and it is scraped, more at a quarter and most at nothing (`client/scuffed.tsx`). Pointed at, it lights where it lies in the line. The page shows a stamp and the share; the reason is under the pointer (`againLine`).
- What happens again counts as its play did and uses nothing up. For Double Take, Fingerflip, Encore, Ghost Ride and Stunt Double that is the trick before, or the last one, at what that one counted for.
- For Twin Tail, One-Trick Pony and Déjà Vu it is the card she played, all it does: under Twin Tail a Double Take is there twice, and does the trick before it twice. One that counts for nothing happens for nothing twice.
- A card pays for nothing it has nothing left of: at a quarter Fingerflip does no trick again, and takes no Grip.
- Everything is fresh with the next line. A line ridden on is the same line, and a landing in the middle of a turn freshens nothing until the turn is over.
- A trick past its last step is no trick: it counts for no golden hand, no third trick and nothing that counts tricks.
- Under **No Brakes** the kind of trick she starts a turn with counts up instead, once more with each: all that goes stale does, but for coin, health and a Fix. What stays a yes or a no, and what doubles the card's own points, stays as printed ([round.md](round.md)).
- Only Primo is never stale by itself. Its price grows by a health each time, over a landing in the middle of the turn too (Hair Trigger lands every third trick), so it ends by itself. A card like it needs a price no loop gives back; energy and cards are none, and neither is what Bail Money forgives, so she pays what her own cards ask with it too, and it pays once a turn: Whiplash Claim turns health into coin, and coin into more health than she paid.
- So without No Brakes no turn goes on for ever: each card has only so many cards and so much energy in it, and a deck of a few cards goes round about twice before its draws run out. Somebody who wants to go on lands, or rides and is hit for it. `pnpm sim:loops --game only-skating` looks for a turn that goes on and still adds, with every card, Style and part. It finds none but with No Brakes ([round.md](round.md)). The few turns it says go on for nothing are only long: played on, each ended by itself, after 56 moves at the most.

**What stays**

- A card that stays keeps its points and its own symbols that are still on the bar. It counts as a trick in the line, and not as one played this turn.
- Its Land words happen first. Broken Record doubles, then stays.
- The golden hand counts only tricks that joined since the last landing, or Run It Back would earn coin for nothing.
- Run It Back keeps everything: points, symbols and what was added to the multiplier. Hung Up, Bolts and Broken Record keep their own points and symbols only.
- No Comply also stops a card that empties the bar. Push, Powerslide and All In still pay, and the bar stays full. This is wanted. Nothing is lost, so `shed` does not fire. A landing takes No Comply off with the rest of the line.

**The multiplier**

- What `mult` adds outlasts every ride. A landing clears it.
- Training Wheels add 1 to the multiplier for each ride first. Their limit, 6 and 5 more for each ride, is applied last, to the whole of it.
- Grip Tape Halo and Two-Tone Deck go through the one function that reads the bar for a landing. Decay reads the real bar, and Grip counts real hand tricks.
- The Strongbox and The Cleaver add after the multiplier, as Trench Wheels do. The Cleaver gives nothing on the first landing, 10 on the second and 20 on the third.

**What is coming, and who is standing**

- `coming` is the Incoming number the screen shows, before your Block and without the closing-in hit. Use the one function for both. A hidden move counts as nothing. The forecast plays the turn ahead, so it needs a guard against asking itself.
- Dominoes takes the most health the fallen foe had, not what was left of it. A foe who gets back up has not fallen yet. A foe felled by the dominoes sets them off again.
- Chicken's foes lose the move they show, and it is only put off. Nobody closes in on that ride either, until they have had enough. What they would have closed in for goes on doubling, and so does a Bailiff's hit.
- The More the Merrier brings the Bailiffs that Sign Here brings, at the act's size. They are no debt and pay nothing. There is room for six, and past that the card cannot be played.

**Coin**

- Coin earned by the landing that wins the fight must be paid. Clauses stop once a fight has its outcome, so Lunch Money and Cover Shot need the way the golden hand's coin takes.
- "All your coin" is all of it. Put Money on It counts tens: 147 is fourteen of them, and the last 7 go too. Big Spender counts every one.

**Cards, one at a time**

- **No Pads** gains no Block, so nothing that hears Block hears it. The points join the last trick, and the multiplier takes them.
- **Push** never draws. With a draw it would go round for ever.
- **Second Wind** and **Muscle Memory** do not hear the shuffle that opens a fight. Core counts shuffles in `enc.shuffles`, and the line has to be told.
- **All In** adds its points to the last trick in the line.
- **When in Rome** puts up both kinds at a spot that favours two.
- **Impossible** and **Gazelle Flip** never cost less than 0.

**Parts, one at a time**

- **Flat Bar** sets the printed cost to 1, free cards included. What makes a card cheaper still counts after that.
- **Razor Tail** and **Locals Only** together make plain cards free tricks that Snap.
- **Locals Only** takes the first kind the spot favours, the one its shape gives.
- **Wood Chipper** and **Dumpster Key** never take your last card that adds to a line, as the shop's removal never does. A copy out of the Chipper is a first card like any other to the Can of Worms: it eats the copy, and the deck loses only the card that was fed. A skipped card still pays nothing. The key is a part you chose.
- **What a thin deck costs.** Neither gives one for nothing. The key stands on the first page of parts, after the first fight. A throw with the key is 30 coin (a shop's is 75, and 25 more each time). She comes to the last fight of Act 1 with about 225 coin if she buys nothing, and five throws on the way are 150 of it: a thin deck, or a part at the shop, not both. The Chipper eats no card she started with. It asks for one she could have kept, and makes her deck no thinner than the ten she began with. Both used to be free, and a run with the key that passed every card had two to eight left at the end of Act 1.
- **Why the Chipper is rare, and not on the first page of parts.** Three free plays of whatever card the first fight gave win the second one by turn 2 with 15 of the 21 cards a newcomer's first offer can hold, and none of them does without it. The next reward is the next meal, all act long. Whoever finds it at the first hard fight has found something, about one run in thirty before the first boss; whoever is handed it after the first fight has not.
- **What a deck of seven meets.** It goes round less than twice in a line, and a line she rides on keeps what is used, so it has to land early. Toe Caps gives it Block every turn. Against it stand the Critic, who hits for each trick past the sixth in a turn and cuts cards out of the next hand, Lost Property, who eats what she leaves in hand, and More Attendants, where a trick that has no Fix is thrown out for good. The last fights ask for one large landing. Few cards are no strength by themselves: of twelve decks of six and seven from counted runs one fell at the lord, and eight at the Last Park.
- **Bail Money** pays once a turn, every time you hold the coin. The rest of that turn cannot hurt her.
- **The Provost's Whistle** is blown by the ride: a foe shows its move until she rides, since she may land instead, and then it makes it. Nobody closes in on that ride either, so it takes nothing. A line's first ride is never free, and an empty line's never blows it. A foe only just in has no turn to lose. What a place takes for riding on it takes all the same.
- **Pay to Play** asks nothing. With under 15 coin it takes nothing and gives nothing.
- **Swellbow**'s Block for being hurt comes once a fight, as her next turn starts, so it stands against their next move.
- **Loose Trucks'** fall is before the first turn, so that turn has the usual 3 energy.
- **Pro Model**'s Style is in play before the first turn starts, so Vertigo pays on turn 1. The run's seed picks it.
- **Long Ride Home** keeps the bar of her first line that could have won the fight, as it lay at that turn's end, and no points or cards. Who lands it keeps that; who rides on with it keeps the same and no more (staying.md). A fight won on its first turn keeps nothing. It used to, and what she began a fight with was there again for the next with this landing's symbols on top: from the third or fourth fight on most of Act 1 was won on turn 1 for no health. To keep only what the fight just won put up was tried and did not mend it: three to five symbols are enough for the next win on turn 1 (pairs.md, "Between two fights"). Closing in starts again. The multiplier takes the kept symbols, and Grip does not come with them.
- **Double Set**, and a card that lands in the middle of a turn: a turn she has landed in is not one they close in on, and it does not count up.
- **Blood Tape** never takes her last health: a card that would is not played. Block does not stop the price, and Knee Pads and Seeing Stars hear it.
- **Bald Grip Tape** makes nobody fall: with no Grip to take, a ride takes 3 health and draws all the same. With 3 health or less it takes nothing, and a ride that hurt is a fall as without it. A Grip spent in the middle of your turn draws at once.
- **Mosh Pit Pass** hits after they do, through the foes' Block, and also where the closing-in hit is held or goes into the line.
- **Heavy Wheels** puts its points on every trick's face. A plain card under Locals Only is a trick, so it has them too.
- **No Skating Sign** goes by the cards filed under each kind, Styles too. Where two tie for fewest it is the first of them, in the order spin, grind, hand tricks, flip, and the reward page says which.
- **Hit List** writes down the whole of a foe's hit, what her Block stopped of it too. A small ledger beside the foe says how much it owes. Her next landing on it takes the lot, and what is over carries on past it as any landing does.
- **Kicker** multiplies again each time the landing carries on. The forecast and the blow use one function.
- **Best Trick Medal** goes by points as they stand, and never picks a copy card or the card that asks. It holds for every card that says "the trick before it", and the card then says "the biggest trick in the line".
- **Twin Tail**'s second go counts as a trick, so the next third trick is two away.
- **Notched Deck** adds its points once a landing on turn 1, and none after it, so nobody waits for the trick they want to end on (`staying.md`). They go to that very card and not to its copies, and the card's face says the new number. A card that is yours for one fight takes none.
- **Hat on the Ground** pays as the last foe falls, and the page shows the coin then. The Undercity's double pay is fights' pay too, so it goes. It pays the same however big the landing is: 10 more for each time it could have won the whole fight was the most any one thing paid for staying in it (`staying.md`).
- **Unbending Plate** puts its 10 Block up before the first turn, and nothing is taken off her Block between turns.
- **Bolt Cutters** draws a path to every stop of the next row, and keeps the ones you have walked.
- **All-Nighter**: with nothing to choose, a Rest opens on the cards to fix.
- **Sawdust** hears a symbol that decay takes and one that a card sells, each on its own. What it leaves on the next line counts the bar as it stood when she landed.

## Left out, and why

**Cards that were close**

- **Bag of Tricks, Whole Crew, Backpack** (a fat deck). They make every card worth taking, and then adding one is no choice.
- **Hold the Line, Crowd Noise.** Both need the line's own total as a count. All In does the job without it.
- **The Good Board, One Last Time.** Another word for a card that leaves for good. Wood Chipper has the job.
- **Shimmy, Commit, Speed Wobble, Acid Drop, Send It, Bounce, Warm-Up, Scrape By.** Each needs a word that only it would use.
- **1080** is Big Spin again, **Coin Flip** is Double Take, **Walk It Off** is Salad Grind, **Wall Stall** is a bigger Duck!, and **Shinner** is Learn the Hard Way at another price.
- **Take the Bag** and **Bribe.** Hush Money is the one a person would say aloud.
- **Swear on It.** No card opens a debt.
- The riding **Chicken** that added what is coming on every ride. Come At Me has that job, so Chicken became the ride that makes them blink.

**Parts that were close**

- **Tip Jar, Busker's Cap.** They pay you to stall.
- **Cracked Helmet.** It wins fights on the first turn. Three of mine already ended there.
- **Rent Money** is Pay to Play. **Old School Deck** is Locals Only. **Wanted Poster** is The More the Merrier.
- **Rain Check, Receipts, Skate Mag.** They pay everyone to skip.
- **Big Coat, Fast Trucks, Soft Wheels, Fresh Bearings, Splinters, Boom Box, Crash Pads, Team Jacket, Gods' Stickers, Rear-View Mirror.** More of something you had already. They change no choice.

## What to watch in play

- **Does choosing pay?** Over 424 runs before this pool, a card added blindly did nothing, and choosing well won 8 of 80 against 9 of 73 at random. Take both numbers again after landings 3 and 5. The pool has worked when choosing wins clearly more often and a blind card costs something.
- **Come At Me** may be the best uncommon, since a Bailiff's hit doubles. If it is picked every time, let it count only what gets past your Block.
- **Energy Drink** and **Let It Ride** are commons that any deck could want. If they go in every deck, the drink costs 15, and Let It Ride becomes uncommon.
- **No Comply with Push** pays 4 energy a play and keeps the bar. The limit of 30 plays a turn ends it. It should feel like a find.
- **Broken Record,** fixed, is worth 3, 9, 27 and then 81. With Double Set the fourth landing comes on the second turn.
- **Lunch Money** against a foe that calls Crawlers is a coin farm. The Gorged Crawler's bite grows, so it should end by itself.
- **Grind** never made me build it. Spin carried one of my runs and Hands the other. Compare the four kinds at the first boss.
- **The Strongbox** in a purse deck should make you count twice. If nobody ever spends again, it is too strong.

**Left alone.** `check_pool.py` finds nine near-copies in the whole pool, and all nine are today's plain cards, such as the 360, the 540 and the 900. They stay, because a first draft reads them at a glance. It also finds that 40 of today's 75 fixes say only that the card costs less. Of the 85 new ones, 9 do. When the pool is in, give the old ones a sentence too. Twice the points for Backspin, twice the Block for Dead Weight, and the first two tricks for Déjà Vu need no new word.
