# Two holds

**You split your cargo in two. The enemy takes the half it wants more and turns it on you; you use what is left.**

## Four questions

1. *What can I always do?* Split. Every card dealt lies in one of her holds, and a press or a drag moves it to another. Nothing costs anything to play.
2. *What does it cost?* A card's price is how much the foe wants it. To keep a thing she must give away things worth more, and what she gives is gone until the foe dies.
3. *Why build round it?* Gifts can bite from inside, hatch, or feed a Fuse. A Tarp halves how good a hold looks, so that she keeps more. One Jaw alone in a hold hits for 20.
4. *How do I read a foe?* The picture in its eye is what it looks at. Its beam lies on the hold it will take, and the cards there turn to their black side. All numbers are the real end of the turn, played on a copy.

## The turn

1. Five cards are dealt into her holds: one hold more than there are foes. She moves them as she likes. With two foes she also picks her target.
2. END TURN. Each foe in turn takes the hold that looks best to it. If its best two look the same, it takes nothing and bites for its teeth: 12, and 4 more each time.
3. Gifts act: a Crate feeds it 6, Stowaways bite it, an Egg hatches, Swimmers come home.
4. She uses every hold that is left, once. Shells last for this turn. Those cards go to the used pile and come round again.
5. Each foe still alive uses everything it holds, this turn's catch too, and does so every turn. On turn one nothing it holds fires.
6. A dead foe gives back all it took. What it brought itself is hers as well.

She has 40 health. Every card's two sides and prices are the table `CARDS` in `rules.mjs`: 21 cards, 3 of them brought by foes.

## Foes

| | health | takes | brings | asks |
|---|---|---|---|---|
| Toll cutter | 60 | the richer hold | Siege gun, 2 harder each turn | what is worth its price? |
| Locust | 50 | the fuller hold | Maw, 1 for each piece it holds | which two do I keep? |
| Cutter and Locust | 31 each | richer, then fuller | Plate; Maw | three holds, two tastes |
| Collector | 62 | the hold with the finest piece | Plate, Siege gun | what if my best thing always goes? |
| Dreadnaught | 58 | richer, fuller, finest, in turn, shown ahead | Siege gun, Plate | what do I hold for its next taste? |

## Players, wins in 40 fights each

AHEAD samples the deals to come. HIT: most damage. HIDE: least hurt. EVEN: even piles whenever it can. HOARD: gives the fewest cards. SUM: the best turn by the numbers on the screen.

| deck, fight | AHEAD | HIT | HIDE | EVEN | HOARD | SUM |
|---|---|---|---|---|---|---|
| Merchant (plain), Toll cutter | 70% | 48 | 33 | 50 | 23 | 50 |
| Locust | 68% | 15 | 53 | 23 | 25 | 23 |
| Cutter and Locust | 73% | 18 | 15 | 20 | 18 | 28 |
| Collector | 50% | 15 | 38 | 15 | 0 | 25 |
| Dreadnaught | 20% | 8 | 8 | 8 | 10 | 8 |
| One mouth (strong), Toll cutter | 100% | 38 | 28 | 60 | 63 | 43 |
| Locust | 100% | 38 | 68 | 70 | 63 | 68 |
| Cutter and Locust | 100% | 78 | 78 | 83 | 75 | 90 |
| Collector | 100% | 45 | 35 | 55 | 65 | 60 |
| Dreadnaught | 78% | 33 | 15 | 53 | 58 | 48 |

Foe health was tuned on these same 40 deals, by hand over several rounds, so read the gaps and not the exact figures.
**Not proven:** a third deck, Gifts, is too kind to dull play (SUM wins 55 to 100%, HIT 100% against the Locust), and One mouth is too kind against the pair.
With the plain deck AHEAD split evenly in most turns where it could; that was last counted before the final numbers.

## Six hearts, five killed

- **Slow nerves:** an order takes three turns to reach her tail. Killed: a plan three turns deep is a sum done on turn one.
- **Quick foes:** they act between her cards. Killed: a time track, which exists.
- **Parliament:** her people vote on each card. Killed: the game would choose for him.
- **Going home:** her people leave and are human again. Killed: it is the deck as her health.
- **She eats what she beats:** her last meal is her weapon. Killed: a reward, not a decision each turn.
- **Cut and choose:** built. She is a merchant, and a siege takes its share.

Cut on the way: harmless Crates (keeping the best and giving junk was one and the same move), a bite of 6 (even piles were nearly always right), foes with nothing of their own (a harmless deck was never hurt), a Hook that stole a foe's own gun.

## The whole game

*None of this is built or tested.* The tension: **everything she owns, somebody gets.** One rule runs all of it: one side cuts, the other chooses.

- **A fight pays** the wreck in two heaps, cut by Viviston. She takes one whole, bad pieces too; the city arms itself with the other, and that shows in the last siege.
- **A card joins her** as part of a heap, so she cannot take only the good one. Leaving both arms the city twice.
- **Growing and healing:** she lays cards out in two holds at a growing yard. The yard keeps the richer; the price of the other comes back as health, or as a new growth.
- **An artifact** is a foe's organ. It comes only if she kills the foe while it holds a card she names before the fight.
- **A shop** is a dealer with a foe's eye. His goods are dealt among her cards, she splits the lot, he takes the richer hold. There is no money.
- **The map:** she sends a decoy down one of two roads. The blockade goes to the richer-looking one; she travels the other.
- **An upgrade** changes one side of a card or its price, never both sides.

**25 more cards.** Ransom: comes back when the foe is under half. Twin: counts as two pieces. Ballast: price 9, does nothing. Mimic: takes the price of its dearest neighbour. Leech: moves its health to her while held. Anchor: cannot be moved once dealt. Whisper: next turn's taste comes now. Mirror: swaps the two holds after the choice. Tithe: price falls by 1 each turn. Bloom: hits for the price given this turn. Undertow: pulls one given card back at once. Choir: hits for each Folk she has used. Splinter: becomes two halves when given. Lure: the second foe wants it too. Quarantine: the foe cannot use the card beside it. Old Debt: hits for every bite she has taken. Molt: throws off a growth for a big shell. Beacon: shows the next deal. Ferry: carries one card to next turn. Glutton: a fed foe skips its next choice. Seal: this hold cannot be read, so it looks like 5. Rib: one more hold this turn. Census: hits for the difference between the holds. Parasite: gives its holder's shells to her. Homecoming: every card given this fight hits once as it returns.

**8 artifacts.** Scales: even piles bite half. Second Belly: six cards a turn. Black Ledger: prices of kept cards rise by 1. Open Door: gifts act twice on the turn they are given. Bone Keel: her first shell stays. Forged Seal: once a fight, choose for the foe. Long Memory: returned cards hit 2 harder. Empty Hold: an empty hold counts as 6.

**Three bosses.** The Twin takes both holds when they are even. The Auditor takes the poorer hold. The Mother of Locusts gives one of her holds to a new Locust each third turn.
