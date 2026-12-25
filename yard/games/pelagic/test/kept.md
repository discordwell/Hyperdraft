# What the rules' tests are for

The real bugs, the owner's rulings and the game's promises that a test of Pelagic's rules, wiki and sound has to show, each with
its date and the test that shows it. `docs/yard/TESTS.md` says when a line belongs here. Bugs of one class share one test.

## Promises

- The page foretells what happens, for every end of a turn: `round-shown` "300 fights".
- It foretells what a card, an ink, a Rise or an Act does, on every card: `ahead` "over random plays", `every-card`.
- The same seed gives the same run, and a step changes nothing it was given: `pack` "the same run twice", `every-card`.
- Whole runs end, on Regular and on Hard, whoever the bosses are: `pack` "a whole run".
- Nobody outlasts a hunt by waiting, and no chain of cards is without end: `foes` "frenzy", `together` "ends", `fall` "99".
- A run saved before the acts had two bosses goes on: `pack` "a run begun before".
- What is offered is allowed, and each thing that is offered can be typed: `typed`, `every-card`, `payload` "every turn that is proposed".
- A hint or an answer of the wiki is true (the owner, 5.138): `wiki-hints`, `wiki-questions`, `wiki-foes`.

## Rulings of the owner

- 2026-12-21 Nothing strikes on the first turn: `foes`, `wiki-questions` "first-turn-safe".
- 2026-12-21 "It's like the game is choosing for me": the game asks who stays home, who makes room, whom a card means: `home`, `fall`, `together`.
- 2026-12-23 A keepsake is no one-trick pony, it does something with the cards she starts with: `keepsakes` "of use before".
- 5.111, 2026-12-23 A pair that breaks the game keeps its strength, and its halves are met far apart: `keepsakes` "second half", `pairs`.
- 2026-12-23 Offers lean to the colours she has taken: `lean`.
- 5.95 and 5.101 A card can be passed, for health and catch: `home` "a pass".
- 5.143 Every event is in the wiki with all its choices: `gang` "the wiki has every way".
- 5.143, 2026-12-24 A small + stands behind the name of what is upgraded: `observe` "+", `say` "+".
- 5.147 Regular is easier than Hard: `hunts` "Hard".
- 5.160, 2026-12-24 Nothing kept past a fight gets better by staying in one that is won: `cards` Greenland Shark, `keepsakes` Whale Tooth, `run` "deeds".
- 2026-12-23 "A blow has a wind-up, a contact and a consequence, in picture and in sound": `order` "a blow".

## Bugs: what is foretold is not what happens

- 2026-12-22 One Body and others were foretold to do something and did nothing, or the other way round: `ahead` "what says nothing".
- 2026-12-22 The order of a guard was dropped in the look ahead at a hunter who shows no strike: `ahead` "dark hunter".
- 2026-12-22 What comes past a card nobody has seen was not said, "try" stopped there: `told` "past a card nobody has seen".
- 2026-12-22 The line under the hand weighed a card by its print: `told` "who makes room".
- 2026-12-23 Who makes room for the fry of a trick was said wrong: `told` "is that fry".
- 2026-12-23 "54 damage will reach you" of 63, cut at the health she had: `told` "all that will reach her".
- 2026-12-22 The log said nothing, or too little, of what a card did: `told` first table.
- 2026-12-23 A card with a Rise that the Pulley makes cheaper said the wrong cost: `observe` "once it has risen".
- 2026-12-24 A Krill said 5/5 beside the Loneliest Whale and came as 3/3: `observe` "the one it comes as".
- 2026-12-24 Of two as big as each other nothing said which one a card means: `observe` "whom and what a card means".
- 2026-12-24 One card less is kept from Act 3 on, and nothing said so: `observe` "the limit".
- 2026-12-22 A hunter's plate said 12 and 5, and it struck for 13 and 6: `own` "Swallower", for all hunters `own` "words".
- 2026-12-22 and 23 Orders the game sets foretold a hunt that no order had woken: `own` "Hooded Seal".
- 2026-12-22 A plate went on stating a rule that was over: `own` "Carrier Crab".
- 2026-12-22 The food a hunter smells was told as what it had Grown: `own` "Rattails".
- 2026-12-23 A strike that the Wavers took all of was told by nothing: `own` "Wavers".
- 2026-12-23 A guard was told to stand, and the Beckon took it away first: `own` "Phantom Jelly".
- 2026-12-22 to 24 Broadbill's sword and Gloves' frenzy came unsaid: `own` "Broadbill", "Gloves".
- 2026-12-23 "Gloves is defeated", and then he hits: `own` "Gloves", "Lizardfish".
- 2026-12-22 Glim took somebody other than she said, and one that came out on to a full floor sank unsaid: `own` "Glim".
- 2026-12-23 Holdfast's squeeze took no hold, and nothing said that the fifth arm is a frenzy: `own` "Holdfast".
- 2026-12-22 The orders told a guard to stop the strike of Carmine, who eats it first: `own` "Carmine".
- 2026-12-24 The Flasher took no colour after a turn of ink with Blot, and the page said which: `own` "Flasher".
- 2026-12-23 An Isopod that came over lost its shell unsaid: `keepsakes` Scrap of Glim's Light.
- 2026-12-23 A ghost was said to have Gulp: `keepsakes` "Jawbone".
- 2026-12-23 A Sword Tip already used looked like one still to come: `keepsakes` "seen as spent".

## Bugs: a card or an order is lost, or the game chooses

- 2026-12-22 to 24 A card let go on nothing was gone with its mana (Carry Stones, a source, nobody): `cards` three rows.
- 2026-12-24 One Body and its like did nothing and were spent: `together` "as few as it can".
- 2026-12-23 The Cleaner Shrimp took the biggest without a word: `together` "has named which".
- 2026-12-23 On a full floor the game chose who goes: `fall` "whose place".
- 2026-12-24 What she brings pushed out her own young, not a fry or a ghost: `fall` "own arrivals".
- 2026-12-24 Two cards in the ink for two ghosts, and one came: `fall` "each place that differs".
- 2026-12-24 She let a card go on one, and another was gone: `fall` "whose place".
- 2026-12-23 Strikers struck and guards guarded in the order they had joined, not in hers: `round` "in the order", `block` "in the order".
- 2026-12-23 Orders typed for 1, 2 and 3 came back as 1, 3 and 2: `payload` "said in order".
- 2026-12-23 A copy of Shape in the Ink took a guard's order as the turn ended: `payload` "leaves".
- 2026-12-23 A hand that goes over its limit as the turn plays out was cut without asking: `payload` "a hand that goes over".
- 2026-12-24 Dazzle halved a strike that a guard stops anyway: `block` "of a Dazzled hunter".
- 2026-12-22 to 24 A cost took the mana that the rest of the hand needs: `fall` "any mana pays".
- 2026-12-23 The game itself picked who stays at home: `home` "a card taken in a run played by hand".
- 2026-12-23 Who was put back by hand was sent home again: `home` "put it back herself".
- 2026-12-22 A Coelacanth was sent home, which she had chosen: `home` "never sends home a card she chose".
- 2026-12-23 The Whale grew up on its meal, and one told to eat lost its own: `cards` Loneliest Whale.

## Bugs: a rule is not kept

- 2026-12-24 On Hard a Silt came up beside two sources: `fall` "with a stone for Act 2".
- 2026-12-23 The Cork's mana was gone before her first turn: `fall` "to spend".
- 2026-12-24 A young one, a stopped striker or a shuffled pile was not seen by a card: `cards` rows of 2026-12-22 (King Crab, Remora, Cannot find, One Body, Rise).
- 2026-12-22 Quick came when nobody could strike any more, or to one that had been there: `cards` two rows.
- 2026-12-22 A leatherback took the Sting that no longer wears off: `cards` Lion's Mane.
- 2026-12-22 A Change Colour, which costs nothing, had it: `cards` row.
- 2026-12-23 Whale Ribs gave a turn late: `cards` row.
- 2026-12-24 A source that sinks was not "anything": `together` "something that sank".
- 2026-12-23 A Siphonophore was not Quick beside one that is: `together` row.
- 2026-12-23 The Pen counted what a card had cost before it rose: `together` row.
- 2026-12-23 A Moray and a Beaked Whale called each other without end: `together` "ends".
- 2026-12-23 Kettle burned the food that a boss opens with: `keepsakes` Kettle.
- 2026-12-23 Blot did not keep Carmine from eating: `keepsakes` Blot.
- 2026-12-23 The trick just inked came back at once: `keepsakes` Cuttlebone.
- 2026-12-23 The Sword Tip paid on each of many strikes: `keepsakes` Sword Tip.
- 2026-12-24 The Bloom's fry, grown as they joined, sank four that stood there: `keepsakes` White Glove.
- 2026-12-22 A Lancetfish with everybody inside had no end: `own` "Lancetfish".
- 2026-12-23 A hunter's own rule was not felt, or was got round (Cold Squid, Loosejaw, Pram Bug, Sponge, Unfed, Lizardfish, Glim, Carmine): `own`.
- 2026-12-23 Sting went into the Wavers unseen: `own` "Wavers".

## Bugs between the fights

- 2026-12-24 On Harrow a deed was paid to who stands there as the fight is won: `run` "each pay".
- 2026-12-24 A Tiger Shark that swam away lay dead in the sand: `run` "alive".
- 2026-12-22 A page of Act 1 had no card of her colours on it: `lean` "before she has taken one".
- 2026-12-24 "Another way always leads past it", and on 447 of 600 maps none did: `map` "a hard fight".
- 2026-12-22 to 24 At an Unknown a way was offered at a price that left her at 1, or there was no way on: `gang` "every way has a price".
- 2026-12-22 A card practised was the one that had stayed home: `gang` "a copy that goes down".

## The wiki

- 2026-12-22 Every card, foe and keepsake there was an empty dark frame: `wiki-look`.
- 5.138 No page names a thing the game does not have, and every link leads somewhere: `terms`, `wiki-hints` "names nothing".
- 5.138 What a hunter does turn by turn is what it does in the water: `wiki-foes`.

## Sound

- 2026-12-23 A bed took 5 s and more to be heard: `audio` "is under way".
- 2026-12-23 17 of her 60 and 32 of her 43 were one sound: `order` "that is bigger is heavier".
- 2026-12-23 Everything came out 15 dB softer, and a blow was bent flat: `touch` "as loud as the mix says".
- 2026-12-23 A press was heard only as it was let go: `touch` "gives as a button goes down".
- Nothing sounds while the page is out of sight: `murmurs`.
