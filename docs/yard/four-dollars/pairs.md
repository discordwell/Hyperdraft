# Harrow, 1931: relics alone and in pairs

The owner, 2026-12-23: "IMO artifacts can have downsides they generally shouldn't be one-trick-combo-ponies", and "a few combos that are just good are fine, it's a roguelike, it feels good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of fights and it's like okay that run is locked".

So two rules, for relics and for what works like one:

1. **Each is good by itself in most decks.** What it does with one certain card is on top of that.
2. **A pair that breaks the game stays as strong as it is.** Nothing waits for a later act: how rare a half is, that there is one of it, and what it asks are its price.

Rule 2 is the owner's of 2026-12-27: "It's completely different in a run if you find a great item early vs. late; if you find a combo enabler early you can build your run around it. I mean you still have to earn that dead branch or ice cream win; it's totally fine to allow a skilled player to just get lucky!"

`yard/tools/pairs/` counts both. The commands are at the end.

## Each relic alone

Decks out of whole runs, from early in Act 1, the end of Act 1, the middle of Act 2 and the middle of Act 3. Each played an ordinary fight of its act twice, dealt alike: once with the relic, once with an idle one in its place. The relic **does something** where the two fights differ in anything at all.

Of 79 relics, 21 did nothing in two decks of three. Each has a use of its own now, that belongs to the same idea. Eight more were changed the same way: Switchblade, Prize Belt, Flashlight, Bar Mirror, Sap Gloves and Index Box, which were near it, and Pocket Loupe and Old Badge, which were only for a deck that scries. What each does with its other half is as it was. The words are in [the bible's section 8](../noir/bible/04-cards-and-relics.md).

| Relic | Decks | Does something: before | after | Health a fight: before | after | Turns saved: before | after |
|---|---|---|---|---|---|---|---|
| Mouthguard | 24 | 0% | 54% | 0.0 | -1.9 | 0.00 | 0.21 |
| Dime Novel | 24 | 0% | 0% | 0.0 | 0.0 | 0.00 | 0.00 |
| Police Gazette | 24 | 4% | 67% | 0.0 | 0.8 | 0.00 | 0.25 |
| Smelling Salts | 24 | 4% | 83% | 0.0 | -1.6 | 0.00 | 0.13 |
| Ashtray | 24 | 8% | 79% | 0.0 | -1.6 | 0.04 | 0.00 |
| Loaded Dice | 24 | 8% | 79% | 0.1 | -0.1 | 0.00 | 0.38 |
| Range Finder | 24 | 13% | 88% | 0.3 | 1.1 | -0.04 | 0.04 |
| Breath Mints | 24 | 13% | 63% | 0.0 | 0.8 | 0.00 | -0.04 |
| Rap Sheet | 24 | 17% | 83% | -0.6 | 1.3 | 0.13 | 0.29 |
| Reading Glasses | 24 | 17% | 58% | 0.1 | 1.0 | 0.00 | -0.08 |
| Ink Blotter | 24 | 17% | 71% | -0.4 | -0.9 | -0.04 | -0.21 |
| Bar Napkin | 24 | 17% | 96% | -1.3 | -1.0 | 0.08 | 0.50 |
| Hair of the Dog | 24 | 17% | 100% | -0.7 | 4.4 | -0.04 | -0.08 |
| Dossier | 24 | 21% | 83% | -3.1 | -1.5 | 0.00 | 0.13 |
| Iron Liver | 24 | 21% | 17% | -0.1 | -0.1 | 0.04 | 0.08 |
| Bootlegger's Truck | 24 | 21% | 100% | -0.1 | -0.5 | 0.04 | 0.25 |
| Open Tab | 24 | 25% | 100% | 1.1 | -1.3 | 0.00 | 0.29 |
| Rabbit's Foot | 24 | 25% | 42% | 1.0 | 0.5 | -0.13 | -0.08 |
| Switchblade | 24 | 33% | 83% | 0.5 | -0.9 | -0.08 | 0.13 |
| Hip Flask | 24 | 33% | 100% | 0.1 | 1.1 | 0.08 | 0.13 |
| Shot Glass | 24 | 33% | 96% | 0.3 | 0.0 | 0.00 | 0.33 |
| Getaway Car | 24 | 33% | 67% | 0.4 | -0.3 | -0.04 | 0.04 |
| Prize Belt | 24 | 42% | 67% | -3.4 | -2.1 | 0.04 | 0.33 |
| Flashlight | 24 | 42% | 96% | 0.2 | -2.3 | 0.04 | 0.00 |
| Bar Mirror | 24 | 42% | 92% | 1.1 | 0.5 | 0.04 | 0.29 |
| Index Box | 24 | 58% | 88% | 0.1 | 0.6 | 0.33 | 0.46 |
| Sap Gloves | 24 | 58% | 88% | -0.1 | 0.0 | -0.13 | 0.08 |
| Pocket Loupe | 24 | 79% | 96% | 0.4 | 0.9 | -0.17 | 0.33 |
| Old Badge | 24 | 96% | 100% | -1.0 | 0.2 | -0.08 | 0.21 |

Health is what the relic kept of a fight at full health, and one fight of a kind differs from the next by about 5: a figure under 2 says nothing. The share that does something is the count to read.

Hair of the Dog's second figure is from decks that start at seven tenths of his health, for at full health a heal is nothing. Two more work where this count cannot see. Dime Novel heals 2 after every closed case, and the count ends with the fight. Iron Liver gives 8 more health, and the count starts every fight at full health.

Left as they were:

- Pawnbroker's Loupe, Forged Library Card, Wanted Poster, Shoeshine Kit and Pullman Ticket do nothing in a fight. They work between fights, in every run.
- Rubber Stamp (37%), Gossip Column (51%), Fountain Pen (56%) and Telephone Slug (58%) wait for something any deck does.
- What somebody owes you, and what a morning's caller gives: each does its work in any deck.

**Habits** are counted the same way, put in play before the first turn (18 decks each). Three did nothing in two decks of three, and one was near it. Each now starts its own work as it lands:

| Habit | Does something before | What it does as it lands now |
|---|---|---|
| Up in Smoke | 11% | Exhausts up to 2 cards of the hand, which burn from the next turn |
| Hard-Boiled | 15% | 3 Grit of the 5 it asks for; upgraded, all 5 |
| The Big Picture | 28% | A Hunch, and its 10 damage for it |
| Mean Streak | 39% | 2 Grit, and its 2 Bleeding for it |

## The boss relics

Each alone on the same 45 fights of Act 2 (ordinary cases, hard ones and bosses by turns, at 200 health), against the same fight with none. **Together** is the health kept, and 4 for each turn saved; every figure is give or take 2.5.

| Relic | Health | Turns saved | Together | |
|---|---|---|---|---|
| Late Hours, Retainer, Smoked Glasses | 2.9 | 0.4 | 4.5 | One count for the three: their price is paid outside the fight, or in what you see |
| Head Start | 2.6 | 0.3 | 4.0 | |
| Revolver | 3.7 | 0.0 | 3.8 | |
| Gin Mill | -0.1 | 0.4 | 1.4 | The first two turns pay for it |
| Old Badge | 1.1 | 0.0 | 1.0 | More in a deck that scries |
| Desk Sergeant's Ledger | -1.2 | 0.2 | -0.2 | |
| Violin Case | 3.0 | -0.8 | -0.4 | Slower and safer |
| Blank Check | -2.0 | 0.2 | -1.0 | Good in ordinary cases (8), poor against a boss (-8) |
| Lamp Pin | 1.3 | -0.9 | -2.4 | A turn longer |
| Desk Drawer, as it was | -1.7 | 0.0 | -1.7 | One card fewer every turn |
| **Desk Drawer, now** | 0.9 | 0.0 | 1.1 | |

- **Desk Drawer is changed**: it no longer draws one card fewer. A hand that stays has its own price, for Junk stays too and a hand stops at 10. On the same fights that is 2.2 better, give or take 2.1. The test player's search puts a card off for ever when the hand is kept, and lost 24 a fight with it, so here it played as if the hand were thrown away. A person who plans with the hand gets more than this.
- **Old Badge, Desk Sergeant's Ledger and Gin Mill stay.** They look bad and are not: they stand among their neighbours. Two with the lost card taken once, on the first turn, came out the same (Old Badge 1.0, the Ledger -0.8 in 40 fights).
- **Lamp Pin stays.** The test player takes it every time it is offered, and the fights do not agree: it is the last of these. What a boss lays down holds no one right answer; the player's list of prices does.

## The pairs

A pair is worth nothing in a deck that does not feed it, so 80 relics, Habits and cards were weighed in decks built for them: eight sorts of deck (drinks, scries, Grit, statuses, Paired cards, different symbols, Block and energy, steps), each half there or not by lot, against hard cases and bosses. 1,090 fights, about 32 a pair. **Of it for the pair** is what the two did in a turn beyond what each does without the other, in health: damage, Block and healing, and what a card, an energy or a symbol is taken to be worth.

After the change the first fifteen played some of the same fights again, dealt alike, with both halves in the deck (how many, in brackets). There the two columns are all the pair did in a turn. They stand to show that no pair has lost its strength, not to rank them: 15.6 a turn before, over the fifteen, and 15.9 after. The held columns are the share of sixty runs, in per cent, that had both halves by the third fight, the end of Act 1, the end of Act 2, and ever.

| | Pair | Of it for the pair | Both a turn, the same fights: before | after | Where the first is met | Where the second is met | Held by the 3rd fight / Act 1 / Act 2 / ever: before | after | Read by hand |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Mind Palace + The Dirt on Him | 8.3 +-2.3 | 22.0 (6) | 20.0 | rare card | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Three different symbols are in nearly every spend, so each turn puts 2 Exposed on everybody. The test player spends for the case and takes the Hunch as it comes. |
| 2 | Two-Headed Coin + Con Artist | 8.2 +-2.8 | 22.5 (8) | 23.6 | relic, 150 gold, any act | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Every Paired card drawn is 5 damage to everybody before he plays one. Master Plan makes that five times a turn. |
| 3 | Mind Palace + The Big Picture | 6.8 +-2.0 | 17.2 (7) | 18.3 | rare card | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 10 to everybody each turn for the spend he makes anyway. |
| 4 | Rainy Day Fund + Late Hours | 6.0 +-2.0 | 9.3 (6) | 9.5 | uncommon card | a boss's | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 2 | 4 energy kept is 12 Block. A person sees that a dear hand can be sat out; the test player plays it. |
| 5 | Range Finder + Dead to Rights | 6.0 +-1.4 | 10.3 (6) | 9.0 | relic, 250 gold, any act, and always on Soldier Dace's table in Act 2 | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Each scry is Grit, and each gain of Grit hits everybody for what the scry left in the window. |
| 6 | Revolver + Switchblade | 5.9 +-2.1 | 9.2 (6) | 10.7 | a boss's, or on the road | relic, 150 gold, any act, and always on Nobody Move's table in Act 2 | 0 / 0 / 0 / 0 | 0 / 0 / 3 / 3 | No link: chance. |
| 7 | Swizzle Stick + Words Cut Deep | 5.8 +-1.4 | 8.3 (7) | 10.5 | relic, 150 gold, any act | uncommon card | 0 / 0 / 0 / 2 | 0 / 0 / 0 / 5 | A Drink costs nothing and is 4 Bleeding on everybody. |
| 8 | Switchblade + Working Stiff | 5.5 +-2.3 | 18.4 (6) | 16.9 | relic, 150 gold, any act, and always on Nobody Move's table in Act 2 | uncommon card | 0 / 0 / 3 / 3 | 0 / 0 / 2 / 3 | No link: chance. |
| 9 | Matchbook + Master Plan | 5.3 +-1.6 | 15.8 (6) | 16.7 | relic, 250 gold, any act | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Every card drawn is 2 Block: drawing is defence. |
| 10 | Swizzle Stick + Con Artist | 5.0 +-2.3 | 11.1 (6) | 12.3 | relic, 150 gold, any act | rare card | 0 / 0 / 2 / 2 | 0 / 0 / 0 / 0 | A Drink costs nothing and is 5 damage to everybody. |
| 11 | Police Gazette + The Big Picture | 5.0 +-2.3 | 15.8 (6) | 18.0 | relic, 300 gold, any act, and always on Yes or No, Mr. Sloane's table in Act 2 | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 8 / 15 | One Hunch pays twice, and the case opens with one. |
| 12 | Master Plan + Connections | 4.9 +-1.7 | 23.9 (6) | 23.5 | rare card | uncommon card | 0 / 0 / 2 / 2 | 0 / 0 / 3 / 3 | Every card drawn is 3 damage to everybody. |
| 13 | Lamp Pin + Connections | 4.9 +-1.5 | 25.7 (6) | 25.0 | a boss's, or on the road | uncommon card | 0 / 10 / 15 / 20 | 0 / 10 / 17 / 23 | Two more cards a turn, each a chance to be Paired. |
| 14 | Master Plan + Con Artist | 4.8 +-3.1 | 18.0 (7) | 18.5 | rare card | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Only with something that puts a status on for a pair: Two-Headed Coin is the third piece. |
| 15 | Corner Booth + Long Way Round | 4.7 +-0.6 | 5.8 (6) | 5.4 | relic, 250 gold, any act | rare card (was: uncommon card) | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Worth far more in a person's hands. Drinks cost nothing, so with these two each one is a card: a thin deck goes round in one turn. The test player stops at two Drinks for the hangover. |
| 16 | Con Artist + Mean Streak | 4.5 +-2.4 |  |  | rare card | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Each gain of Grit is 5 damage and 2 Bleeding on everybody. |
| 17 | Range Finder + Hothead | 4.1 +-2.5 |  |  | relic, 250 gold, any act, and always on Soldier Dace's table in Act 2 | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 22 / 22 | Two that wait for the same gain of Grit. |
| 18 | Train of Thought + Eureka | 3.8 +-2.3 |  |  | uncommon card | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | A Hunch closes a step and pays for the next turn. |
| 19 | Two-Headed Coin + Switchblade | 3.7 +-1.1 |  |  | relic, 150 gold, any act | relic, 150 gold, any act, and always on Nobody Move's table in Act 2 | 0 / 2 / 2 / 2 | 0 / 0 / 2 / 3 | 3 damage to everybody for each Paired card drawn. |
| 20 | Mind Palace + Train of Thought | 3.6 +-2.2 |  |  | rare card | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | One more energy and one more card in every turn. |
| 21 | Flashlight + Range Finder | 3.5 +-1.6 |  |  | relic, 250 gold, any act | relic, 250 gold, any act, and always on Soldier Dace's table in Act 2 | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | The window is full as the case opens, and it is what Range Finder counts. |
| 22 | Matchbook + Last Man Standing | 3.4 +-2.4 |  |  | relic, 250 gold, any act | rare card | 0 / 0 / 2 / 5 | 0 / 0 / 0 / 0 | Block for each pair, and the Block is the damage. |
| 23 | Range Finder + Mean Drunk | 3.4 +-1.2 |  |  | relic, 250 gold, any act, and always on Soldier Dace's table in Act 2 | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 2 / 2 | Each Drink is a gain of Grit and so a hit on everybody. |
| 24 | Sap Gloves + Night Shift | 3.4 +-1.2 |  |  | relic, 250 gold, any act | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Block that stays makes Sap Gloves go off every turn. The test player lets the Block run out. |
| 25 | Thermos + Rainy Day Fund | 3.3 +-2.0 |  |  | relic, 300 gold, any act, and always on Coyle's Furnace's table in Act 2 | uncommon card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Energy kept is Block now and energy later: nothing is ever lost by waiting. |
| 26 | Connections + On the Payroll | 3.3 +-1.7 |  |  | uncommon card | uncommon card | 0 / 0 / 7 / 12 | 0 / 0 / 2 / 5 | Pairs draw cards, and the cards drawn are pairs that hit. |
| 27 | Ward Boss's Card + Words Cut Deep | 3.1 +-1.7 |  |  | relic, 250 gold, any act | uncommon card | 0 / 0 / 3 / 3 | 0 / 0 / 0 / 0 | No link: chance. |
| 28 | The Big Picture + Eureka | 3.1 +-2.3 |  |  | uncommon card | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | Two that wait for the same Hunch. |
| 29 | Pawn Ticket + Old Partner | 3.0 +-1.9 |  |  | relic, 150 gold, any act | rare card | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | One energy left over is a symbol on the case. |
| 30 | Old Partner + Late Hours | 3.0 +-1.9 |  |  | rare card | a boss's | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | The same, every turn. |

What such a count could not tell, and a person finds in an evening:

- **Corner Booth with anything that pays for a scry.** Drinks cost nothing. Long Way Round, Bar Tab or Bar Mirror make each one a card, and the deck goes round in a turn. The test player stops at two Drinks.
- **Two-Headed Coin, Con Artist and Master Plan** together do 25 damage to everybody before a card is played.
- **Gin Mill and Dutch Courage**: the case opens at 5 Drunk, so one card is 12 Grit.

### Where the halves are met

- Every relic that is no boss's is dealt and sold from the first day, a common one three times as often as a rare one and an uncommon one twice as often (`relicOdds` in `packages/content-noir/src/economy.ts`).
- Field Glasses, Bar Mirror, Range Finder, Switchblade, Dossier, Police Gazette and Thermos lie on the table of one hard fight of Act 2 each time besides (`relics/tables.ts` there).
- Gin Mill, Desk Drawer, Lamp Pin, Old Badge and Revolver want a deck built round them. One of the five in each act may lie on a hard fight's table, or among the relics a caller lets you choose from (`finds`; the pair at Feld's Shelf in Act 1). The other seven boss relics make any deck stronger as they come, and never lie there.
- Bosses leave three of all twelve to choose from, and any of them can be under the shop's counter for 350 gold, in every act.

What two thousand dealt runs hold in which somebody takes hard cases first and wants nothing but these pairs, on 28 December. It is the most anybody can be dealt, not what players get:

| | 3rd fight | End of Act 1 | End of Act 2 |
|---|---|---|---|
| both halves of a pair of the first ten, while nine relics waited for Act 2 | 0% | 18% | 76% |
| now | 1% | 33% | 83% |
| pairs he has just one half of, before | 0.3 | 2.6 | 4.6 |
| now | 0.4 | 3.1 | 4.8 |

One of the five finds lies on a table before the first boss in 18 of his 100 runs, and he gets it in 12; with a road taken at random in 11, and got in 4.

Two common halves end no fight by themselves: with Switchblade and Two-Headed Coin from the third fight on, 28 of 100 fights of Act 1 are over by turn 2 (15 without them) and cost 4.8 health (7.7).

Whole runs on the same seeds before and after (28 December), by the quick search, half of them careful, half with a person's habits; twenty seeds each on Hard and on Regular:

| | Before | After |
|---|---|---|
| Won, Hard | 5 of 40 | 4 of 40 |
| Won, Regular | 28 of 40 | 26 of 40 |
| Past Act 1; past Act 2 | 79; 57 of 80 | 80; 56 of 80 |
| Health as the first boss comes | 58 | 61 |
| Health lost in a fight of Act 1 | 2.9 | 2.1 |
| Turns a fight of Act 1 | 3.5 | 3.5 |
| Both halves of a pair of the first ten: 3rd fight, end of Act 1, of Act 2 | 0%, 0%, 9% | 0%, 3%, 8% |
| of the first thirty | 0%, 3%, 36% | 0%, 18%, 43% |

So an early find makes the first act a little kinder and settles no run. The wins differ by less than chance. These players build nothing round a relic, so how far a deck built round one goes stands with who plays by hand: Bar Mirror in hand from the second fight on, with Corner Booth and Dead to Rights, had Captain Royce down on his first turn, on Hard.

## Whole runs

Sixty before and sixty after: Hard, the same thirty seeds for a careful player and for one who plays habits, both by the quick search.

| | Before | After |
|---|---|---|
| Won, careful | 9 of 30 | 12 of 30 |
| Won, habits | 13 of 30 | 16 of 30 |
| Won, both | 22 of 60 | 28 of 60 |
| Past Act 1 | 59 | 60 |
| Past Act 2 | 37 | 44 |
| Relics a run | 9.3 | 10.8 |

Of the seeds, 12 turned to a win and 6 to a loss. That can still be chance, and it leans the player's way.

| Share of runs holding | 3rd fight | End of Act 1 | End of Act 2 | Ever |
|---|---|---|---|---|
| both halves of a pair of the first ten, before | 0% | 0% | 5% | 7% |
| after | 0% | 0% | 5% | 13% |
| both halves of a pair of the first thirty, before | 0% | 12% | 30% | 37% |
| after | 0% | 10% | 45% | 50% |

| Pairs a run has just one half of | 3rd fight | End of Act 1 | End of Act 2 | Ever |
|---|---|---|---|---|
| of the first ten, before | 0.1 | 0.6 | 1.3 | 1.6 |
| after | 0.1 | 0.7 | 2.1 | 2.5 |
| of the first thirty, before | 0.4 | 2.5 | 4.3 | 5.1 |
| after | 0.6 | 3.2 | 7.0 | 8.3 |

So a run is no more likely to be settled by its first fights, starts Act 2 with three halves in hand, and more often finds the other one there. Most of the rise from 30% to 45% is Range Finder, which everybody who beats Soldier Dace has, beside Hothead. These runs were played before Hair of the Dog's heal and Desk Drawer's change.

## To count again

In `yard/`:

```
node tools/pairs/runs.ts careful 700 30 careful.boards > careful.rows     # and habits
node tools/pairs/alone.ts play 6 0/1 *.boards > alone.rows && node tools/pairs/alone.ts sum alone.rows
node tools/pairs/pairs.ts built 0 600 *.boards > built.rows && node tools/pairs/pairs.ts weigh built built.rows > pairs.list
node tools/pairs/held.ts pairs.list careful.rows habits.rows
node tools/pairs/alone.ts bosses 45 0/1 *.boards > bosses.rows && node tools/pairs/alone.ts sum bosses.rows
node tools/pairs/dealt.ts goes 0 1000 2 pairs.list > goes.rows && node tools/pairs/held.ts pairs.list goes.rows     # what somebody who goes for a pair is dealt
node tools/pairs/early.ts play 0 24 none revolver bar_mirror > early.rows && node tools/pairs/early.ts sum early.rows     # Act 1 with one of them from its second fight on
```

`HURT=1` starts `alone.ts` at seven tenths of his health, for what heals. `AT=3,17,41` before `pairs.ts built 0 0` plays those fights alone, for the same ones before a change and after it.

Both players fight by a quick search (`fight.ts`): the strongest one takes ten minutes a run. A pair that asks for patience or a long turn is worth more than it says here.
