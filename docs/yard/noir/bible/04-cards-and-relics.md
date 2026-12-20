# Design bible, part 4: cards and relics

The full reward set of the noir game: 100 reward cards, 3 Junk cards and 56 relics, as the content plan of `01-mechanics.md` §5 splits them. Where this file disagrees with part 1 on a rule, part 1 wins; where it disagrees on a card, relic or number in this set, this file wins. Names follow `02-story.md` §11 where it has one.

Revised once, 2026-12-03, after three critics (`notes/04-critic-sameness.md`, `04-critic-balance.md`, `04-critic-buildable.md`). §15 lists what was declined and why. Revised again the same day for the maintainer's loop ruling (§0, last item), a third time for the bill, the owner's drinking direction, and a fourth for the bill's three critics (both in §16), and on 2026-12-04 for drinking's third design (§17).

## 0. How to read this file

- **Text is engine text.** Every card's text and upgraded text is what `core/src/text/render.ts` prints from the card's data, in the grammar of part 1 §6: "Both." and "Pocket." first, then the effect, then "Spent:" text, then Habit passives, then "Exhaust." last. An upgrade that changes the cost starts "Costs N.". A count of 1 per unit with no base prints "equal to" ("Gain energy equal to ..."), as `grammar.ts` does today. Wording that needs a new count, condition, operation, hook or static is tagged with its entry in §10, as **(V8)**.
- **Symbols** are listed in rule 1's order, wild last.
- **Role:** E enabler, P payoff, U utility, B bridge. A card that is both is written E/P.
- **Skip when** says when a sensible player passes the card. Every card has one, so none is an auto-pick on paper.
- **Rares** carry the sentence a player says on picking one up, in quotes.
- **Loops** (the maintainer's ruling of 2026-12-03). A thin deck whose plays draw each other back can play for ever. Part 1's lint 12 fails any set of 3 or fewer distinct cards and relics whose plays, repeated, give back more energy and more cards than they use, and rule 160 stops every turn at 30 plays. The loop finder (`pnpm sim:loops`) found two kinds that pay: Under the Table on its own (two copies: 1 energy and 1 card a play), and Black Coffee with any drink that gives energy (Shot of Rye, Bourbon, Needle Beer, Coffee Royale, Applejack, Rotgut, Bathtub Gin, or Absinthe with the first Hair of the Dog, which gave 1 energy a drink), since it set Drunk back to 0 and drew the drink again. Both cards now Exhaust, and nothing else changed. The free draw cards that only break even (Pick the Lock, Night Owl, Ace in the Hole, Tip-Off, Lateral Thinking, and the upgraded Loose Thread and Case File) still loop, so a thin deck with Combination still has a big turn, and rule 160 bounds it.
- **Samples.** The 25 sample cards and 10 sample relics of part 1 §6 keep their text, with two exceptions found by the balance critic: Grease Palm's upgrade (cost 0 made a free spend that draws) and Gin Mill (its drawback cost a non-drinking deck nothing). The bill (§16) changed a third, Iron Liver, whose old text was a spend penalty number. Two notes for the owner, neither a defect: Every Angle counts Grit, which Heat gave every enemy in a long fight until encounter v2 took Heat out (2026-12-04), so the card is a little weaker past turn 5 and no change is proposed; and Bathtub Gin's upgrade, which drops Exhaust, makes a playable 3-energy drink every turn, so it is watched in §13.
- **Part 1 edits this set needed**, all made on 2026-12-03 (part 1 §11.6): §6.2 Grease Palm upgraded to "Your spend limit is 1 higher this turn. Draw 2 cards."; §6.3 Gin Mill to "your Drunk becomes 4" and its note to "turn 1 starts at Drunk 3"; rule 6 gains "or is Exhausted from your hand by an effect"; rule 10 gains "except its Spent: text"; rule 13 gains "and then effects stored for this turn happen" at its end; rule 21 takes the order in §10's preamble; rule 38 gains the exception in V15; rule 156 gains ", unless it names an enemy"; and three new rules, now 162 to 164: "Effects that happen next turn are shown until they happen.", "A spent card counts as Paired if it was Paired when it left your hand.", and "'Cards you played this turn' never counts the card that reads it." The bill (§16, part 1 §11.8) later rewrote §6.3's Iron Liver and Gin Mill note and rule 13 again.

## 1. Bruiser (boot)

Wins Defeat cases by killing, and closes symbol steps with boots late. Grit is the engine; multi-hit cards, Exposed from anyone and kill triggers are the payoffs. It drinks for the turn that kills, often ending the fight before the next turn reads it, and spends a punch marked to miss rather than throw it. Bootlegger's Truck makes a miss hit every enemy, and Iron Liver lets the big punch land for an energy.

| Card | Rarity | Cost | Type | Symbols | Text | Upgraded | Role | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|---|
| Flurry | Common | 1 | Attack | boot, key | Deal 3 damage 4 times. | Deal 4 damage 4 times. | P | No Grit or Exposed source yet and the deck already deals enough damage. | Sample. Grit and Exposed pay on every hit without the card naming them. |
| Haymaker | Common | 2 | Attack | boot | Deal 15 damage, plus 3 for each Grit you have. Spent: gain 1 Grit. **(V3, V18)** | Deal 20 damage, plus 5 for each Grit you have. Spent: gain 1 Grit. | P | The deck has no Grit and needs its energy for Block. | Sample, reworked 2026-12-06 (BRIEF 5.10): Spire's Heavy Blade, so Grit counts three times on it (five upgraded) with rule 65's own; spent, it banks the Grit the next one counts, Spit on Your Hands' model. Hit now or bank. |
| Spit on Your Hands | Common | 1 | Attack | boot, key | Deal 7 damage. Spent: gain 1 Grit. **(V18)** | Deal 10 damage. Spent: gain 1 Grit. | E | The deck has its 1-cost Attacks and its cases rarely ask for boot or key. | The Bruiser's one dual-use card: played, it hits now; spent, it places a boot or key and keeps 1 Grit for the fight. |
| Sucker Punch | Common | 1 | Attack | boot, lens | Apply 1 Exposed. Deal 3 damage 3 times. | Apply 2 Exposed. Deal 3 damage 3 times. | E | The deck already applies Exposed every turn. | Exposed before the hits, so the card proves its own order: 4 + 4 from 3 + 3. The 2-stack upgrade carries Exposed into the next turn. |
| Knuckle Up | Uncommon | 1 | Skill | boot | Gain 3 Grit. Exhaust. | Gain 4 Grit. | E | The deck has fewer than four Attacks. | Sample. |
| Combination | Uncommon | 1 | Attack | boot | Deal 5 damage once for each card you played this turn. **(V2, V10)** | Deal 6 damage once for each card you played this turn. | P | The deck has few 0- and 1-cost cards, so it is played second at best. | Game-changing: it wants to be the last card of a long turn, which turns drinks and cheap draw into hits, and Grit pays on every one. In combat the text shows the number: "Deal 4 damage 3 times." |
| Iron Jaw | Uncommon | 1 | Skill | key | Gain 4 Block, plus 3 for each Grit you have. **(V3)** | Gain 6 Block, plus 4 for each Grit you have. | P | The deck has no Grit source. | Grit as defence, so a Bruiser outlasts an elite that grows. Its key is spend fodder for a mixed case. |
| Mean Drunk | Uncommon | 1 | Habit | lips | Whenever you play a Drink card, gain 2 Grit. **(V23)** | Costs 0. Whenever you play a Drink card, gain 2 Grit. | P | The deck holds two or fewer Drink cards. | Game-changing: every drink becomes Grit for the rest of the fight, with no top (2026-12-06, BRIEF 5.10: the owner named its old stop at 4), and each drink still pays its bill from Drunk 3. The Grit comes after the drink's own text (rule 173), so Needle Beer's hits do not take it. |
| Low Blow | Uncommon | 1 | Attack | lens, lips | Deal 6 damage. Apply Exposed equal to your Grit. **(V3)** | Deal 9 damage. Apply Exposed equal to your Grit. | E/P | The deck has fewer than two Grit sources. | Grit sets up the Exposed it then multiplies, so a Bruiser turn has an order: Grit first, Low Blow second, multi-hit last. Off-home symbols on purpose: a lens-and-lips case wants it spent. |
| Throw Him Out | Uncommon | 2 | Attack | boot, wild | Deal 14 damage. If this defeats the target, deal 10 damage to all enemies and Fill 1. **(V9)** | Deal 18 damage. If this defeats the target, deal 14 damage to all enemies and Fill 1. | P | The act's cases left are single enemies with no step after a kill. | Game-changing: the kill that clears the room brings the next wave in just in (rules 54, 180), and the splash lands on them as they come (rule 68), Grit on each hit; the kill also cracks a step. Whom to throw is the turn's plan. |
| Dutch Courage | Rare | 1 | Skill | boot | Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust. **(V3)** | Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Gain 1 energy. Exhaust. | P | The deck has few Attacks to carry Grit. | Sample, reworked 2026-12-06 (BRIEF 5.10): last call, once a fight. Sober it is 2 Grit for nothing; after two drinks and a Knuckle Up it is 14. Under Gin Mill it is 12 on turn 1. "Now I want to drink before I throw the big one." |
| Bad Temper | Uncommon | 2 | Habit | boot, key | At the start of your turn, gain 3 Grit. | At the start of your turn, gain 4 Grit. | P | The deck wins its fights by turn 3 and takes no elites. | The Bruiser's Demon Form (2026-12-06, BRIEF 5.10): nothing the turn it lands, more every turn after, so it is a card for elites and bosses. Once it is in, Flurry is a better pick than a second rare. "Now I want the long fights." |
| Back Alley Rules | Rare | 1 | Habit | book | Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card. **(V25)** | Costs 0. Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card. | P | Most of the act's leads left are single-enemy cases. | A swarm becomes fuel: the wine cellar's rats pay for themselves, and kill order becomes the turn's plan. The book symbol makes a Scholar want it spent. "Now I want to fight the swarms and kill the small ones first." |

Bruiser symbols: 19 in all, 9 boot (47%), 1 wild.

## 2. Legwork (lens)

Builds a long known window, then draws or spends exactly what the case needs. Scry is the engine; the window's size is the payoff quantity. Because triggers may not scry (`DESIGN.md` §5.8), every scry is on a card. The passives read the window at the end of the turn, when it holds what the player built, never at the start, when the draw has just taken it.

| Card | Rarity | Cost | Type | Symbols | Text | Upgraded | Role | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|---|
| Canvass | Common | 1 | Skill | lens, lips | Scry 4. | Scry 6. | E | The deck has no window payoff and already holds Snoop and another scry. | Sample. |
| Shoe Leather | Common | 1 | Attack | lens | Deal 7 damage. Scry 2. | Deal 9 damage. Scry 3. | E | The deck needs bigger hits more than a longer window. | The one scry that fights, so Legwork has a turn-1 play in a Defeat case. |
| Peephole | Common | 0 | Skill | wild | Scry 2. | Scry 3. | E | Nothing in the deck reads the window. | Free to play, and its wild is what any case asks for, so it is often worth more spent than played. |
| Stakeout | Common | 1 | Skill | lens | Gain 4 Block, plus 2 for each card in your window. | Gain 5 Block, plus 3 for each card in your window. | P | The window is usually 2 or fewer cards when you need Block. | The small payoff: a known window is also a wall. |
| Paper Trail | Uncommon | 1 | Attack | lens, book | Deal 3 damage, plus 2 for each card you have scried this encounter. | Deal 3 damage, plus 3 for each card you have scried this encounter. | P | The deck scries under 3 cards a turn. | Sample, reworked 2026-12-06 (BRIEF 5.10): it grows with every card the deck has dug through this fight, about 4 a turn in a Legwork deck. On the window it was a dead end. |
| Follow the Trail | Uncommon | 2 | Skill | lens | Draw cards equal to the number of cards in your window. | Costs 1. Draw cards equal to the number of cards in your window. | P | The window rarely holds 3 or more. | Game-changing: build the window one turn, take all of it the next, and choose your 2 spends from 9 cards. |
| Tip-Off | Uncommon | 0 | Skill | lips, key | Draw 2 cards. Put 2 cards from your hand on top of your draw pile. **(V12)** | Draw 3 cards. Put 2 cards from your hand on top of your draw pile. | E | The deck has no use for knowing its next hand. | Digs now and sets the front of the window for the next hand, so it builds pairs (rule 91) without saying so. |
| Dragnet | Uncommon | 2 | Attack | lens | Deal 5 damage to all enemies. Scry 3. | Deal 7 damage to all enemies. Scry 4. | U | The act's cases left have one enemy each. | Swarm answer for a deck that does not punch. |
| Long Way Round | Uncommon | 1 | Habit | book, wild | Whenever you scry, draw 1 card. **(V24)** | Costs 0. Whenever you scry, draw 1 card. | P | The deck plays fewer than three scry cards, or its window payoffs want the window kept. | Game-changing: every scry card replaces itself, and the scry chooses the card it draws. It pulls against Paper Trail and Case Board, which want the window left alone. The wild makes a case-cracker want it spent instead. |
| Eyes Open | Uncommon | 1 | Skill | lips | Scry 3. If your window holds 2 or more cards, gain 1 energy. **(V8)** | Scry 4. If your window holds 2 or more cards, gain 1 energy. | E/P | The deck scries only once a turn. | Its own Scry 3 opens it on an empty window, so it is free in any scry deck. The upgrade asked 5 and was worse than the base in a window of 4 (act1-rulings 15). |
| Dead to Rights | Uncommon | 1 | Habit | lens | Whenever you scry, gain 2 Grit. | Costs 0. Whenever you scry, gain 2 Grit. | P | The deck scries less than once a turn. | Legwork's Demon Form (2026-12-06, BRIEF 5.10), fed by the deck's own action: every Peephole, Snoop and Canvass is Grit for the fight, and Telegraphed and Dragnet carry it. "Now I want to dig every turn." |
| Crime Scene | Rare | 1 | Skill | key, book | Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust. **(V12)** | Costs 0. Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust. | E | The deck has no use for a rebuilt hand. | Legwork's mulligan: choose 5 of up to 9 known cards and their order, and so their pairs (rule 91); the other 4 front next turn's window. "Now I throw back a bad hand and build the one the case asks for." |
| Case Board | Rare | 2 | Habit | lens, book | If your window holds 2 or more cards, your spend limit is 1 higher. **(V33, V8)** | Costs 1. If your window holds 2 or more cards, your spend limit is 1 higher. | P | The deck scries under 3 a turn. | Rule change: the spend Legwork always promised. The window is read as you choose your spends, so a turn's scry pays that turn. 3, which Snoop opens, not 4 (2026-12-06, BRIEF 5.10). "Now I scry every turn, leave it, and spend three." |
| Keep an Eye Out | Common | 1 | Habit | wild | Whenever you scry, gain 3 Block. | Scry 2. Whenever you scry, gain 3 Block. | P | The deck scries less than once a turn, or needs damage more than Block. | Doubled pool (2026-12-19): Legwork's defence, every scry also 3 Block, where Long Way Round makes it a card. Upgraded it scries as it lands, and that scry pays (F5). Its wild is what any case asks for. |
| Police Whistle | Common | 1 | Skill | lens | Scry 2. If your window holds 2 or more cards, apply 2 Exposed to all enemies. | Scry 2. Apply 2 Exposed to all enemies. If your window holds 2 or more cards, apply 2 Shaken to all enemies. | E | The deck has few Attacks to use Exposed. | Doubled pool: keep the 2 it scries and every enemy is Exposed; discard them and nothing. Upgraded the Exposed comes either way and the window buys Shaken. Legwork into the Grifter's statuses. |
| Plant a Tail | Common | 1 | Skill | lens, key | Scry 2. Next turn, draw 2 cards. | Scry 2. Next turn, draw 2 cards. Spent: next turn, draw 1 card. | E | The deck already draws 3 or more a turn. | Doubled pool: set the window now and draw it next turn, so the 2 drawn are the 2 left in front: pairs and a Hunch can be set up. Upgraded it has a use spent. Legwork into the Fixer. |
| Tail Him | Common | 1 | Attack | boot, lens | Deal 9 damage. If this defeats the target, scry 4. | Deal 12 damage. If this defeats the target, gain 1 energy. Scry 4. | E | The act's cases left are single big enemies. | Doubled pool: a kill that scries 4, so the kill taken early sets the window for the rest of the turn. Upgraded the scry always comes and the kill pays an energy; the kill is read before the scry stops for its choice. The Bruiser into Legwork. |
| Casing the Joint | Uncommon | 1 | Habit | lens, key | At the end of your turn, deal 3 damage to all enemies for each card in your window. | Scry 3. At the end of your turn, deal 3 damage to all enemies for each card in your window. | P | The deck draws its window every turn. | Doubled pool: Legwork's second power (`economy.powers`). A long window kept is damage to every enemy every turn; not an attack (rule 64). Field Glasses pays for each scry, this for the window still there as the turn ends, so it pulls against Follow the Trail and Long Way Round. Upgraded it scries 3 as it lands. "Now I build the window and leave it." |
| Every Move He Makes | Uncommon | 1 | Habit | lens | Whenever you scry, apply 1 Exposed to all enemies. | Apply 2 Exposed to all enemies. Whenever you scry, apply 1 Exposed to all enemies. | P | The deck has few Attacks. | Doubled pool: every scry puts 1 Exposed on every enemy, so a Legwork deck gains from a few Attacks. Dead to Rights turns a scry into Grit, Field Glasses into damage. Upgraded it puts 2 Exposed on every enemy as it lands. |
| Legman | Uncommon | 1 | Habit | key, wild | The front card of your window may be one of the cards you spend. | Scry 1. The front card of your window may be one of the cards you spend. Whenever you scry, scry 1 more. | U | The deck scries less than once a turn. | Doubled pool, V34a: the window joins the spend, so a scry finds the symbol a step needs and the hand stays for the fight. It raises no limit (T3). Upgraded it scries 1 as it lands, and its own rider makes that 2 (F5): the plan's upgrade, the rider alone, was told from the base in no state lint 13 reaches. |
| Sweat Him | Uncommon | 1 | Skill | lens | Apply 1 Shaken. Scry 2, plus 1 for each Shaken on the target. | Apply 2 Shaken to all enemies. Scry 2, plus 1 for each Shaken on the target. | E | The deck applies no Shaken. | Doubled pool: the Shaken on the target sets how far it scries. Upgraded every enemy gets 2 Shaken. The Grifter into Legwork. |
| Second Look | Uncommon | 1 | Skill | lens | Scry 2. Scry 2. | Scry 2. Scry 2. Scry 2. | E | Nothing in the deck watches for a scry. | Doubled pool: two scries in one card, so whatever watches for a scry fires twice (Dead to Rights, Long Way Round, Field Glasses, Pocket Loupe), and lint 12 counts each (T5). It names none of them. |
| Throw Out the Duds | Uncommon | 1 | Skill | lens, wild | Exhaust up to 2 cards from your hand. Scry 5. | Exhaust up to 2 cards from your hand. Scry 5, plus 1 for each card Exhausted this encounter. | E | The deck has no card it would rather lose. | Doubled pool: Exhaust the cards you do not want, then scry 5 for the ones you do. Upgraded it scries further for every card Exhausted this encounter, its own two included. |
| Read His Moves | Uncommon | 1 | Skill | lips, book | Scry 3. If your window holds 3 or more cards, change an enemy's intent to Hesitate. Exhaust. | Scry 3. If your window holds 3 or more cards, change an enemy's intent to Hesitate and apply 3 Shaken. Exhaust. | U | Most cases left have no big intent to stop. | Doubled pool: a window of 3 buys a Hesitate, once a fight: Legwork's answer to a big intent. Exhaust on both faces (T2). Upgraded the target is weakened the turn after too. |
| Caught Red-Handed | Rare | 2 | Attack | boot, lens | Deal 3 damage once for each card you have scried this encounter. Exhaust. | Deal 3 damage once for each card you have scried this encounter. | P | The deck scries under 3 cards a turn. | Doubled pool: the scry deck's finisher. Each card scried this encounter is a hit, so Grit and Exposed multiply it, and a hit aimed at a target that is gone lands on the next enemy (F0). Upgraded it does not Exhaust. "Now every card I dig is a punch." |
| Same Time Tomorrow | Rare | 2 | Habit | lens | At the end of your turn, the cards left in your hand go on top of your draw pile instead of to your discard pile. | At the end of your turn, the cards left in your hand go on top of your draw pile instead of to your discard pile. Draw 1 more card each turn. | P | The deck plays its whole hand most turns. | Doubled pool, V31 to the draw pile: the hand not played comes back next turn in the order left, so pairs and window payoffs can be set up. Upgraded it draws 1 more each turn. "Now I keep my hand and build it over two turns." |

Legwork symbols: 39 in all, 18 lens (46%), 5 wild.

## 3. Grifter (lips)

Weakens and stalls enemies while the case is cracked. Statuses are the engine; different statuses on one target, stacks of one status, and stalled intents are the payoffs. A rival's Advance is just another intent to talk down, and a mark with enough Shaken talks: Twist the Knife turns stacked Shaken into case progress.

| Card | Rarity | Cost | Type | Symbols | Text | Upgraded | Role | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|---|
| Bluff | Common | 1 | Skill | lips, lips | Change an enemy's intent to Hesitate. Exhaust. | Costs 0. Change an enemy's intent to Hesitate. Exhaust. | E | The deck already has two Bluffs, or the act's leads have no rival. | Sample. Two lips: spending it is often better than playing it. |
| Get Under His Skin | Common | 1 | Skill | lips | Apply 3 Exposed and 1 Shaken. | Apply 4 Exposed and 2 Shaken. | E | The deck already applies two statuses a turn. | Two statuses on one card for Every Angle and Con Artist. |
| Cheap Shot | Common | 1 | Attack | boot, wild | Deal 6 damage. Apply 3 Bleeding. | Deal 9 damage. Apply 4 Bleeding. | E | The deck needs neither damage nor Bleeding. | Grifter's opener in a Defeat case; Bleeding ignores Block. |
| Talk Him Down | Common | 1 | Skill | key | Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target. **(V3)** | Apply 2 Shaken. Gain 2 Block, plus 2 for each Shaken on the target. | P | The deck has plenty of Block and no other Shaken. | Alone it is 4 Block and a Shaken; after Sweet Talk it is 8. Shaken stacks are turns of weakness, so stacking them is real, and this pays for it now. |
| Size Him Up | Uncommon | 1 | Skill | lips, key | Apply 5 Bleeding. | Apply 8 Bleeding. | E | The deck has Bleeding already and no Bleeding payoff. | Sample. |
| Every Angle | Uncommon | 1 | Attack | lens, lips | Deal 5 damage, plus 5 for each different status on the target. | Deal 6 damage, plus 6 for each different status on the target. | P | The deck applies one status at most. | Sample. |
| Rub Salt In | Uncommon | 1 | Skill | lips | Apply 3 Bleeding. Double the target's Bleeding. Exhaust. **(V3)** | Apply 3 Bleeding to all enemies. Double each enemy's Bleeding. Exhaust. | P | The deck has no other Bleeding. | Spire's Catalyst (2026-12-06, BRIEF 5.10). Its floor is 4 Bleeding; after The Long Con or a Size Him Up it doubles the stack. Once a fight, so when to double is the decision. In Cold Feet's slot (merged into Beat Him to It, act1-rulings 16-17). |
| Twist the Knife | Uncommon | 1 | Attack | boot | Apply 3 Bleeding. Deal 4 damage, plus 3 for each Bleeding on the target. **(V3)** | Apply 4 Bleeding. Deal 4 damage, plus 4 for each Bleeding on the target. | P | The deck has no other Bleeding. | The Bleeding cash-in (2026-12-06, BRIEF 5.10): an Attack, so Grit and Exposed count, and the stack keeps ticking. Cash now or after one more Size Him Up. |
| Mutual Friend | Uncommon | 1 | Skill | book | Apply 2 Exposed, 1 Shaken and 2 Bleeding. | Apply 3 Exposed, 2 Shaken and 3 Bleeding. | E | The deck has no status payoff. | Three statuses on one card: three Con Artist triggers and Rap Sheet alone. An off-home book keeps it honest. |
| Loose Lips | Uncommon | 0 | Skill | wild | Apply 1 Shaken to all enemies. | Apply 2 Shaken to all enemies. | U | The deck closes its cases easily and has its Shaken. | The dual-use test: a free fog, or a wild for the case. Playing it costs the card, so the choice is real. |
| Con Artist | Rare | 1 | Habit | lips | Whenever you apply a status to an enemy, deal 5 damage to it. | Costs 0. Whenever you apply a status to an enemy, deal 5 damage to it. | P | The deck applies under 3 statuses a fight. | Sample, at Spire's Sadistic Nature's size since 2026-12-06 (it was 2 energy for 3). "Now every status card is an Attack, and all-enemy statuses clear swarms." With The Long Con it is 4 to every enemy every turn. |
| The Long Con | Uncommon | 1 | Habit | lips, key | At the start of your turn, apply 4 Bleeding to all enemies. | Costs 0. At the start of your turn, apply 4 Bleeding to all enemies. | P | The deck ends its fights by turn 3. | The Grifter's Demon Form (2026-12-06, BRIEF 5.10), Spire's Noxious Fumes: with rule 77's decay of 1 every enemy's stack grows by 2 a turn, and each application is one Con Artist and Switchblade read. "Now I want them all in the room." |
| Everybody Freeze | Rare | 1 | Skill | lips, book | Change every enemy's intent to Hesitate. Exhaust. **(V17)** | Costs 0. Change every enemy's intent to Hesitate. Exhaust. | U | Most cases left are one enemy with no rival. | A free turn once a fight: no enemy attacks, arrivals called by enemies or enemy Advances. The Scene still acts (rule 49). "Now I can plan one greedy all-in turn each fight." |

Grifter symbols: 19 in all, 9 lips (47%), 2 wild.

## 4. Fixer (key)

Controls the hand: pairs, held cards, extra spends, energy kept back. Hand order is the engine (new cards arrive on the right, rule 14, and a Pocket card waits on the left); Paired cards, the spend limit and energy left are the payoffs. All four Pocket slots of lint 9 are here (Blackjack took the last, 2026-12-19).

| Card | Rarity | Cost | Type | Symbols | Text | Upgraded | Role | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|---|
| Pick the Lock | Common | 0 | Skill | key | Draw 1 card. Paired: draw 2 cards instead. | Draw 2 cards. Paired: draw 3 cards instead. | E | The deck already draws 3 or more a turn. | Sample. |
| Inside Man | Common | 1 | Skill | lens, key | Gain 7 Block. Paired: gain 1 energy. | Gain 10 Block. Paired: gain 1 energy. | E/P | The deck has fewer than six cards that share symbols. | Sample. |
| Sleeve Card | Common | 1 | Skill | key, book | Pocket. Gain 5 Block. Paired: gain 8 Block instead. | Pocket. Gain 7 Block. Paired: gain 11 Block instead. | E | The deck needs no Block, or already holds two Pocket cards. | A Pocket card sits on the left of the next hand and pairs with the first card drawn; this one is cheap enough to wait. |
| Jimmy | Common | 1 | Attack | wild | Deal 3 damage twice, plus once for each Paired card in your hand. **(V5, V10)** | Deal 4 damage twice, plus once for each Paired card in your hand. | P | The deck has under four cards sharing a symbol. | The Fixer's first Attack (2026-12-06, BRIEF 5.10): paid for the Paired hand it holds and then spends. Read after it leaves the hand, so its own Pairing does not count; the wild pairs with anything. |
| Grease Palm | Uncommon | 1 | Skill | lips, key | Your spend limit is 1 higher this turn. Draw 1 card. | Your spend limit is 1 higher this turn. Draw 2 cards. | E | The deck's cases are mostly Defeat steps. | Sample, upgrade changed: at cost 0 two copies matched the rare Double Shift for nothing. Energy now gates every extra spend. |
| Ace in the Hole | Uncommon | 0 | Skill | lips, key | Pocket. Paired: draw 2 cards. | Pocket. Paired: draw 3 cards. | P | The deck has under six cards showing key or lips. | Sample. |
| Inside Job | Uncommon | 1 | Skill | book | The next card you play this turn has Both. Draw 1 card. **(V16)** | The next card you play this turn has Both. Draw 2 cards. | E | The deck has no card worth both playing and spending. | Game-changing: the best card in hand is played and its symbols still reach the case, outside the spend limit. The screen shows "Your next card has Both" until it is used. |
| Under the Table | Uncommon | 1 | Skill | lips | Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards. Exhaust. | Your spend limit is 1 lower this turn. Gain 2 energy. Draw 3 cards. Exhaust. | E | The act's cases need both spends every turn. | Game-changing: sells a spend for tempo, the reverse of Grease Palm. It declares a fight turn and feeds Rainy Day Fund and Old Partner, which pay for energy left over. Exhaust, from the loop ruling (§0): two copies gave 1 energy and 1 card a play and drew each other back for ever. |
| Rainy Day Fund | Uncommon | 1 | Habit | key | At the end of your turn, gain 3 Block for each energy you have. **(V1, V20)** | Costs 0. At the end of your turn, gain 3 Block for each energy you have. | P | The deck spends all 3 energy every turn and wants to. | Game-changing: an unplayed card is now Block, so spending two cards and playing one is a good turn. |
| Marked Bill | Uncommon | 0 | Skill | key, wild | Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust. **(V18, V11)** | Pocket. Paired: gain 2 energy. Spent: next turn, draw 1 card. Exhaust. | U | The deck closes its cases and has three Pocket cards. | Its wild pairs with everything, so "Paired:" is nearly always true; Exhaust makes the played energy once a fight. Spent, it goes to the discard pile and comes back, so it stays better spent than played. |
| Master Plan | Rare | 2 | Habit | key, key | Each card you draw is Paired. | Costs 1. Each card you draw is Paired. | E | The deck holds under three "Paired:" cards. | Sample. "Now every Paired card is live, and I take every Paired payoff I see." |
| On the Payroll | Uncommon | 1 | Habit | key | At the start of your turn, draw cards equal to the number of Paired cards in your hand. **(V5)** | Costs 0. At the start of your turn, draw cards equal to the number of Paired cards in your hand. | P | The deck pairs less than one card a turn. | The Fixer's Demon Form (2026-12-06, BRIEF 5.10): more cards every turn for the pairs it holds, and a card a start-of-turn effect draws is never marked (rule 169). "Now I keep my pairs and play my whole hand." |
| The Fix Is In | Rare | 2 | Habit | lips, book | At the end of your turn, Paired cards left in your hand stay in your hand. **(V31)** | Costs 1. At the end of your turn, Paired cards left in your hand stay in your hand. | P | The deck pairs under one card a hand. | Rule change: Pocket for every pair. It pulls against Double Dealing: spend a pair for a Fill now, or keep it and grow next turn's hand. "Now I keep my pairs and build a hand over two turns." |
| Palm a Card | Common | 1 | Skill | lens, key | Put 2 cards from your hand on top of your draw pile. Draw 3 cards. | Put 2 cards from your hand on top of your draw pile. Draw 3 cards. Paired: gain 1 energy. | E | The deck has few cards that share a symbol. | Doubled pool: a common pair maker. Two cards put back that share a symbol come back side by side, both Paired. Tip-Off draws then puts back; this puts back then draws. Upgraded a Paired play pays an energy. |
| Pass the Hat | Common | 1 | Skill | lips, key | Gain 6 Block. Paired: your spend limit is 1 higher this turn. | Gain 6 Block. Your spend limit is 1 higher this turn. Paired: gain 1 energy. | E | The deck's cases are mostly Defeat steps. | Doubled pool: Block now, and Paired a third spend this turn. Upgraded the raise needs no pair and a pair pays an energy. The Fixer into the Scholar. |
| Two Fingers | Common | 0 | Skill | key | Gain 1 energy. Paired: gain 2 energy and draw 1 card instead. Drink. | Gain 1 energy. Paired: gain 2 energy and draw 1 card instead. Drink. Spent: next turn, gain 1 energy. | E | The deck holds no pairs to drink on and already drinks enough. | Doubled pool: a Fixer card that drinks, 2 energy and a card when Paired. Cards kept in the hand are never marked by Drunk, so the Fixer drinks most safely. Upgraded it has a use spent. |
| Blackjack | Common | 1 | Attack | boot, key | Pocket. Deal 5 damage. Paired: deal 5 damage 3 times instead. | Pocket. Deal 5 damage. Paired: deal 5 damage 4 times instead. | P | The deck pairs rarely, or holds two Pocket cards already. | Doubled pool: lint 9's fourth and last Pocket. It waits in the hand for its pair, then hits three times, each with Grit; a hit aimed at a target that is gone lands on the next enemy (F0). Double Cross hits twice the turn it is drawn. |
| Connections | Uncommon | 1 | Habit | wild | Whenever a card you draw becomes Paired, deal 3 damage to all enemies. | Draw 1 more card each turn. Whenever a card you draw becomes Paired, deal 3 damage to all enemies. | P | The deck pairs less than one card a turn. | Doubled pool: the Fixer's second power (`economy.powers`). Each card drawn that becomes Paired is 3 damage to every enemy; Matchbook gives Block for a pair. Upgraded it draws a card more each turn, which makes more pairs. "Now every pair I draw hits the room." |
| Kickback | Uncommon | 1 | Habit | key | At the start of your turn, if 2 or more cards in your hand are Paired, gain 1 energy and draw 1 card. | At the start of your turn, if 2 or more cards in your hand are Paired, gain 2 energy and draw 1 card. | P | The deck pairs less than one card a hand. | Doubled pool: a threshold on pairs that pays energy, where On the Payroll scales in cards. Upgraded a second energy every turn. |
| Cut Me In | Uncommon | 1 | Habit | lips, key | Whenever you spend a Paired card, deal 6 damage to all enemies. | Deal 6 damage to all enemies. Whenever you spend a Paired card, deal 6 damage to all enemies. | P | The deck spends its pairs rarely. | Doubled pool: the pairs given to the case still hit, 6 to every enemy for each Paired card spent; not an attack (rule 64). Upgraded it hits every enemy as it lands. The Fixer into the Scholar. |
| Hush Money | Uncommon | 1 | Skill | lips, key | Gain 9 Block. Paired: change an enemy's intent to Hesitate. Exhaust. | Gain 9 Block. Paired: change an enemy's intent to Hesitate and apply 2 Exposed. Exhaust. | U | The deck needs no Block and has its Hesitate. | Doubled pool: a Block card first, and a Hesitate when Paired: the Fixer's answer to a big intent. Exhaust on both faces (T2). Upgraded the stalled target is Exposed too. |
| Spare No Expense | Uncommon | 0 | Attack | boot, key | Deal 3 damage once for each energy you have. | Deal 3 damage once, plus once for each energy you have. | P | The deck spends its energy before it attacks. | Doubled pool: energy into hits, free; played first it is 3 hits, after a Bourbon 5, and Grit pays on each; a hit aimed at a target that is gone lands on the next enemy (F0). Combination counts cards played and is played last; this counts energy and is played first. Upgraded one more hit, and no energy back (lint 12, beside Pick the Lock). |
| Dot the I's | Uncommon | 1 | Skill | key, book | Draw 1 card. Paired: Fill 1. Exhaust. | Draw 1 card. Paired: Fill 1. | U | The deck pairs less than one card a hand. | Doubled pool: pairs into the case. Paired it fills a step, and it draws a card either way; Deduce fills for 1 once. Upgraded it does not Exhaust. |
| Payday | Uncommon | 0 | Skill | wild | Gain energy equal to the number of Paired cards in your hand. Exhaust. | Draw 2 cards. Gain energy equal to the number of Paired cards in your hand. Exhaust. | P | The deck holds under three Paired cards in a hand. | Doubled pool: the big turn a Paired hand has built, once a fight. Upgraded it draws 2 first, and a pair they make counts. |
| Friends in Low Places | Rare | 2 | Habit | lips, key | Whenever you spend a Paired card, apply 2 Exposed and 2 Shaken to all enemies. | Apply 2 Exposed and 2 Shaken to all enemies. Whenever you spend a Paired card, apply 2 Exposed and 2 Shaken to all enemies. | P | The deck has no use for Exposed or Shaken. | Doubled pool: a Fixer's spending turned into Exposed and Shaken on every enemy. Upgraded it puts them on as it lands. "Now my pairs open every enemy up." |
| Two-Timer | Rare | 2 | Habit | key, book | At the start of your turn, the next card you play this turn has Both. | The next card you play this turn has Both. At the start of your turn, the next card you play this turn has Both. | P | The deck has no card worth both playing and spending. | Doubled pool. Rule change: every turn one card is played and spent as well. One of T3's seven spends that last past the turn, at the premium rarity. Upgraded the turn it lands too. "Now the best card in my hand is played and works the case." |

Fixer symbols: 42 in all, 21 key (50%), 4 wild.

## 5. Scholar (book)

Spends varied symbols for Hunch wilds. Different symbols in hand, in the window and among spent cards are the engine; Hunch itself is the payoff. Scholar wants a little of every archetype, so its own cards carry the most symbols, and its strong effects carry few.

| Card | Rarity | Cost | Type | Symbols | Text | Upgraded | Role | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|---|
| Cross-Reference | Common | 1 | Skill | lens, key, book | Draw 2 cards. | Draw 3 cards. | E | The deck already has the three symbols it shows in plenty. | Sample. |
| Deduce | Common | 1 | Skill | book | Fill 1. Exhaust. | Fill 2. Exhaust. | U | The deck's cases are mostly Defeat steps. | Sample. |
| Index Cards | Common | 1 | Skill | boot, lips, book | Gain 6 Block. Spent: gain 2 Block. **(V18)** | Gain 9 Block. Spent: gain 3 Block. | E | The deck has enough Block and its spends are already varied. | Played, it is a full Block card; spent, three symbols for Hunch and a little Block. Both halves are worth having, so the choice is real. |
| Make the Connection | Common | 1 | Skill | lips | Draw 1 card, plus 1 for each filled step. | Draw 2 cards, plus 1 for each filled step. | P | The deck plays mostly one-step fights. | The late-case dig that finds the fourth symbol: it grows as the case closes. |
| Lateral Thinking | Uncommon | 1 | Skill | book, wild | Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy. **(V6, V8)** | Draw 3 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy. | E/P | The deck runs on two symbols. | Draws toward a Hunch hand and pays when it has one. |
| Process of Elimination | Uncommon | 1 | Skill | lens, book | Exhaust up to 2 cards from your hand. Draw 2 cards. **(V13)** | Exhaust up to 3 cards from your hand. Draw 2 cards. | E | The deck is thin and has no Junk to clear. | Game-changing: clears Bruise, Hangover and duplicate symbols for the fight, so the next hands are varied. |
| Train of Thought | Uncommon | 1 | Habit | book | Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card. **(V21, V11)** | Costs 0. Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card. | P | The deck Hunches under once a fight. | Game-changing: a Hunch turn funds the next one, so the Scholar plans spends two turns ahead. |
| Loose Thread | Uncommon | 1 | Skill | boot, lips, key | Draw 1 card. Spent: next turn, draw 2 cards. **(V18, V11)** | Costs 0. Draw 1 card. Spent: next turn, draw 2 cards. | E | The deck needs no variety and has its draw. | Weak to play and built to be spent: three symbols that are not book, and two cards next turn. |
| Method | Uncommon | 1 | Habit | wild | Whenever you get a Hunch, gain 3 Grit. **(V21)** | Costs 0. Whenever you get a Hunch, gain 3 Grit. | P | The deck shows three symbols or fewer. | The case's spends become the fight's Grit (2026-12-06, BRIEF 5.10): Spit on Your Hands' trick as a deck's plan. In Second Opinion's slot (merged into Off the Books, act1-rulings 16-17). |
| Throw the Book at Him | Uncommon | 1 | Attack | book | Exhaust up to 4 cards from your hand. Deal 6 damage once, plus once for each card Exhausted this encounter. Exhaust. **(V7, V10, V13)** | Exhaust up to 4 cards from your hand. Deal 8 damage once, plus once for each card Exhausted this encounter. | P | The deck Exhausts nothing and needs every spend. | Spire's Fiend Fire in the Scholar's voice (2026-12-06, BRIEF 5.8: "a big chunk of damage very quickly"). Exhausted cards come back after the fight (rule 97), so the cost is this fight's spends. In Elementary's slot (merged into Theory, act1-rulings 16-17). |
| Eureka | Rare | 1 | Habit | book, book | Each Hunch gives you 1 more wild. | Costs 0. Each Hunch gives you 1 more wild. | P | The deck Hunches under once a fight. | Sample. "Now every spend turn is a Hunch hunt." |
| Airtight Case | Uncommon | 2 | Habit | book | At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step. | Costs 1. At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step. | P | The deck wins its fights before it fills steps. | The Scholar's Demon Form (2026-12-06, BRIEF 5.10): the case's progress becomes damage to the room every turn. Not an attack (rule 64), so Block takes it and Grit does not. "Now every step I fill hits them too." |
| Mind Palace | Rare | 2 | Habit | book, wild | Hunch needs 3 different symbols, not 4. **(V29)** | Costs 1. Hunch needs 3 different symbols, not 4. | P | The deck shows two symbols at most. | Two spent two-symbol cards that share nothing now Hunch every turn. "Now I want two-symbol cards that share nothing." |

Scholar symbols: 23 in all, 11 book (48%), 3 wild.

## 6. Bridges (10 uncommons, one per pair)

Each carries both home symbols and does something both decks want, without naming either.

| Card | Pair | Cost | Type | Symbols | Text | Upgraded | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|
| Telegraphed | Bruiser, Legwork | 2 | Attack | boot, lens | Deal 5 damage twice. If your window holds 2 or more cards, deal 5 damage twice. **(V8)** | Deal 6 damage twice. If your window holds 2 or more cards, deal 6 damage twice. | The deck holds neither Grit nor a scry. | A threshold, not a scale: four hits once the window holds 3, which Snoop's Scry 3 opens (2026-12-06, BRIEF 5.10), each carrying Grit. |
| Bar Brawl | Bruiser, Grifter | 2 | Attack | boot, lips | Deal 4 damage to all enemies 3 times. | Deal 5 damage to all enemies 3 times. | The act's cases left have one enemy each. | Sample. Grit and all-enemy Exposed both pay on every hit. |
| Double Cross | Bruiser, Fixer | 1 | Attack | boot, key | Deal 8 damage. Paired: deal 8 damage again. | Deal 11 damage. Paired: deal 11 damage again. | The deck pairs rarely and has better 1-cost Attacks. | Sample. |
| Theory | Bruiser, Scholar | 1 | Attack | boot, book | Deal 4 damage once, plus once for each different symbol among the other cards in your hand. **(V6, V10)** | Deal 5 damage once, plus once for each different symbol among the other cards in your hand. | The deck runs on two symbols. | Sample, reworked 2026-12-06 (BRIEF 5.10): hits, not one hit, so every one carries Grit. Elementary, the same card read from the window, merged into it (act1-rulings 16-17). |
| Dig Up Dirt | Legwork, Grifter | 1 | Skill | lens, lips | Scry 2. Apply Shaken equal to the number of cards in your window. | Scry 3. Apply Shaken equal to the number of cards in your window. | No window and Shaken enough already. | Game-changing: Shaken stacks are turns, so a 6-card window is a fight-long cut of a third. |
| Stack the Deck | Legwork, Fixer | 1 | Skill | lens, key | Scry 3. Put a card from your hand on top of your draw pile. **(V12)** | Scry 4. Put a card from your hand on top of your draw pile. | The deck has no use for next turn's order. | Game-changing: the card put back is drawn first next turn, on the left, so it chooses the first pair of the hand. |
| Cross-Check | Legwork, Scholar | 1 | Skill | lens, book | Scry 3. If your window shows 3 or more different symbols, draw 2 cards. **(V6, V8)** | Scry 4. If your window shows 3 or more different symbols, draw 2 cards. | The deck's window is one or two symbols deep. | Legwork orders the window, and the Scholar takes a varied hand from it now. 3, not 4 (2026-12-06, BRIEF 5.10). |
| Squeeze | Grifter, Fixer | 1 | Skill | lips, key | Apply 2 Exposed. Paired: apply 2 Shaken. | Apply 3 Exposed. Paired: apply 3 Shaken. | The deck pairs rarely and has its statuses. | A Paired Squeeze is two statuses: two Con Artist hits and an Every Angle step. |
| Rumor Mill | Grifter, Scholar | 2 | Skill | lips, book | Apply 2 Shaken and 2 Exposed to all enemies. | Costs 1. Apply 2 Shaken and 2 Exposed to all enemies. | One-enemy cases only. | Sample. |
| Filing System | Fixer, Scholar | 1 | Habit | key, book | Whenever you spend a card, gain 2 Block. **(V19)** | Costs 0. Whenever you spend a card, gain 2 Block. | The deck spends under 2 a turn. | Game-changing: both archetypes spend most, and extra spends become a wall too. |

Bridge symbols: 20, all on their two home symbols.

## 7. Neutral (25: 10 common, 10 uncommon, 5 rare; 8 drinks)

Drinks, plain damage and Block, symbol fixers, and the support for optional steps, rivals, Junk, Exhaust and the end of the turn.

| Card | Rarity | Cost | Type | Symbols | Text | Upgraded | Role | Skip when | Design note |
|---|---|---|---|---|---|---|---|---|---|
| Bourbon | Common, drink | 0 | Skill | lips | Gain 2 energy. Drink. | Gain 2 energy. Draw 1 card. Drink. | E | The deck's hands seldom need more than 3 energy, and it has no drinking relic. | Sample. One drink a turn is never read, since Drunk 1 or 2 does nothing and drops back; a second on a turn makes the next turn read 3, where an Attack card misses on 20%. |
| Needle Beer | Common, drink | 0 | Attack | boot | Deal 4 damage twice, plus once for each Drunk you have. Drink. **(V10)** | Deal 5 damage twice, plus once for each Drunk you have. Drink. | E/P | The deck closes its cases with symbols and seldom needs a burst. | The burst drink (2026-12-06, BRIEF 5.10): the drunker, the more swings, each carrying Grit; the Drunk is read as the hits start, before its own Drink. An Attack, so Combination counts it; marked to miss it loses only its damage, and its Drink still happens (rule 167). |
| Coffee Royale | Common, drink | 0 | Skill | lens | Gain 1 energy. Scry 3. Draw 1 card. Drink. | Gain 1 energy. Scry 5. Draw 1 card. Drink. | E | The deck does not read its window. | Legwork's drink: it draws the card its scry chose, so it replaces itself with the best of three and an energy. As a scry and an energy the expert took it on 2% of offers (2026-12-04). One a turn is never read. |
| Applejack | Common, drink | 0 | Skill | key | Gain 7 Block. Drink. | Gain 10 Block. Drink. | E | Block is plentiful. | The defensive drink, and no energy: a free 7 Block for the turn a big intent has to be held, a Duck and an energy's worth for one Drunk. |
| Rotgut | Common, drink | 0 | Skill | wild | Gain 2 energy. If your Drunk is 3 or more, gain 2 energy. Drink 2. | Gain 3 energy. If your Drunk is 3 or more, gain 2 energy. Drink 2. | E/P | The deck holds no other drink. | The binge's drink: 2 energy sober, 4 once you are past the free line, read before its own Drink 2, so it pays the player already drinking and takes him two steps deeper. Its old "plus 1 for each Drunk you have" paid up to 10 energy once the cap went from 4 to 10, and at 1 energy sober the expert took it on 11% of offers (2026-12-04). |
| Black Coffee | Common | 1 | Skill | key | Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust. | Costs 0. Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust. | E/P | The deck holds two drinks or fewer. | The binge's last play (its new job, 2026-12-06, ruling 21): drink for the energy, then the coffee for the cards to spend it on, and no bill next turn. The cards it draws are never marked (rule 169). Exhaust, from the loop ruling (§0): repeated, any energy drink paid for it and it drew the drink back. |
| Walk It Off | Common | 1 | Skill | book | Gain 8 Block. | Gain 11 Block. | U | The deck has three Block cards already. | Plain Block on a book: a filler a Scholar would rather spend. |
| Brass Tacks | Common | 1 | Attack | lips | Deal 10 damage. If this defeats the target, draw 1 card. **(V9)** | Deal 13 damage. If this defeats the target, draw 1 card. | U | The deck has its 1-cost Attacks. | Plain damage on a talker's symbol. |
| Off the Books | Common | 0 | Skill | wild | Fill 1 on the optional step. Exhaust. **(V15)** | Fill 1 on the optional step. | U | The deck already has two wilds or optional fillers. | Dead without an optional step and then a wild to spend, so never dead. |
| Fire Escape | Common | 1 | Skill | boot | Gain 5 Block. Next turn, gain 5 Block. **(V11)** | Gain 7 Block. Next turn, gain 7 Block. | U | The deck closes cases in 3 turns. | Block that survives rule 13, so a spend-heavy next turn is still safe. |
| Bathtub Gin | Uncommon, drink | 0 | Skill | wild | Gain 3 energy. Drink 2. Exhaust. | Gain 3 energy. Drink 2. | E | The deck has no turn that needs 3 more energy. | Sample. Free from Drunk 0; from Drunk 1 or 2 the next turn reads 3 or 4, so it is the burst drink for the turn that ends the fight or holds off the big hit. |
| Sacramental Wine | Uncommon, drink | 0 | Skill | book | Gain 1 energy. Fill 2. Drink. Exhaust. | Gain 2 energy. Fill 2. Drink. Exhaust. | E | The deck already drinks to 2 most turns. | Game-changing: two wilds now for Drunk later. Fill 1 made it a wild and an energy for Drink 2, under a plain card of its cost, and the bots took it 3% of the times it was offered (drunk verify, finding 11); Fill 2 is a turn's two spends from one free card. At Drink 2 its bill at the boss outweighed it (the maintainer's ruling 21: in the expert's starting deck, +1.3 HP an act, all at the boss), so Drink 1 (tune-rules, 2026-12-04). Free up to Drunk 1, read next turn from Drunk 2, and never read when its Fill closes the case (rules 39, 83). |
| Absinthe | Uncommon, drink | 0 | Skill | lips, book | Draw 3 cards. Drink 2. | Draw 4 cards. Drink 2. | E | The deck draws enough, or already drinks to 2 most turns. | Draw now, read next turn from Drunk 1 on: the fighter's dig for the turn that has to hit or hold. The cards it draws are never marked (rule 169), so on a drunk turn it digs past the misses. |
| Burned Bridges | Uncommon | 1 | Attack | book | Deal 4 damage, plus 4 for each card Exhausted this encounter. **(V7)** | Deal 5 damage, plus 5 for each card Exhausted this encounter. | P | The deck has under four Exhaust cards. | Exhaust's damage payoff: Bluff, Knuckle Up, Deduce, drinks and Process of Elimination all feed it. |
| Clear Your Head | Uncommon | 1 | Skill | wild | Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust. **(V13, V7)** | Costs 0. Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust. | P | The deck is thin, the act adds no Junk, and it Exhausts little. | Game-changing: Exhaust's energy payoff. The count is read after the choice, so the two cards just Exhausted count. Early it is a Junk answer that pays for itself; late in an Exhaust deck it is a 5-energy turn once a fight. |
| Lucky Break | Uncommon | 1 | Skill | wild, wild | Draw 1 card. | Draw 2 cards. | U | The deck closes its cases without help. | Game-changing: built to be spent, two wilds and a weak play, so it turns a hand's worst card into a sure symbol. |
| Beat Him to It | Uncommon | 1 | Skill | lens | Take 2 boxes off the rival's meter. Draw 2 cards. **(V14)** | Take 3 boxes off the rival's meter. Draw 2 cards. | U | No rival case left in the act and the deck draws enough. | Rivals' answer outside Grifter, and a fair draw where there is no rival, so it is never dead. |
| Closing In | Uncommon | 1 | Attack | lips | Deal 5 damage, plus 5 for each filled step. | Deal 6 damage, plus 6 for each filled step. | P | The deck fights mostly one-step Defeat cases. | Steps filled as a damage quantity; the boss's Defeat step comes late, when it is biggest. |
| Night Owl | Uncommon | 0 | Skill | wild | Draw 1 card. Spent: next turn, gain 1 energy. **(V18, V11)** | Draw 1 card. Spent: next turn, gain 1 energy and draw 1 card. | U | The deck spends its two slots on better symbols. | Game-changing: rewards being spent. A free cantrip with no payload, so it feeds no loop. |
| Crowd Control | Uncommon | 1 | Skill | key | Gain 3 Block for each enemy on the board. **(V4)** | Gain 4 Block for each enemy on the board. | P | The act's cases are single enemies. | Enemies on board as Block: the swarm case's defence. |
| Smoking Gun | Rare | 1 | Attack | boot, lens | Both. Deal 8 damage. | Both. Deal 12 damage. | P | Neither boot nor lens steps are left in the act's leads. | Sample. "Now I play my best card and spend it too." |
| Double Shift | Rare | 1 | Skill | wild | Your spend limit is 2 higher this turn. Exhaust. | Costs 0. Your spend limit is 2 higher this turn. Exhaust. | U | The deck can't hold four useful cards to spend. | A four-spend turn once a fight. "Now I hold my symbols for one turn that closes two steps." |
| Snap Judgment | Rare | 1 | Skill | lens | Gain energy equal to the number of cards you played this turn. Exhaust. **(V2)** | Costs 0. Gain energy equal to the number of cards you played this turn. Exhaust. | E | The deck plays two cards a turn. | Moves the turn's middle: cheap cards first, then this, then the expensive ones. Combination stays the finisher. "Now I play my cheap cards first and my big ones after." |
| Old Partner | Rare | 2 | Habit | lips, key | At the end of your turn, if you have 1 or more energy, Fill 1. **(V1, V8, V20)** | Costs 1. At the end of your turn, if you have 1 or more energy, Fill 1. | P | The deck is energy-starved. | A wild a turn for one unspent energy, placed with the turn's spends (V15). "Now I end every turn with one energy left." |
| Night Shift | Rare | 1 | Habit | boot | Draw 1 more card each turn. Your spend limit is 1 lower. | Costs 0. Draw 1 more card each turn. Your spend limit is 1 lower. | U | The deck needs both spends. | Existing statics, Desk Sergeant's Ledger inverted. "Now I fight every case and let the Floor and Defeat steps do the rest." |

Neutral symbols: 29 in all, 8 wild.

## 8. Relics

56 relics: 23 common (18 common and 5 Fence-only, which `DESIGN.md` §5.1 prices as commons), 15 uncommon, 8 rare and 10 boss. By job: 20 archetype (4 each), 8 drinking, 13 case and neutral, 5 Fence-only, 10 boss. A relic should change a rule or open a line; where one only adds a number, the note says what line it opens. Relic text lists statics before triggers (`render.ts`).

### 8.1 Archetype relics (20)

| Relic | Rarity | Job | Text | Design note |
|---|---|---|---|---|
| Brass Knuckles | Common | Bruiser | Start each encounter with 2 Grit. | Sample. |
| Mouthguard | Common | Bruiser | Whenever an enemy applies a status to you, gain 3 Block. **(V28)** | Grabs and Distracts now cost the enemy a turn; your own Grit never triggers it. Pairs with Bad Temper. |
| Lead Pipe | Uncommon | Bruiser | Whenever an enemy is defeated or flees on your turn, gain 2 Grit. **(V25)** | Swarm cases ramp you, with no top (2026-12-06, BRIEF 5.10: its stop at 4 was safety only). Grit dies with the fight (rule 97), so kills pay only inside it, by ending it sooner. |
| Prize Belt | Rare | Bruiser | Whenever an enemy is defeated or flees on your turn, if your spend limit is 2 or less, your spend limit is 1 higher this turn. **(V25)** | Rule change: a kill becomes a case spend, the "closes symbol steps late" half of Bruiser that only Throw Him Out served before; one a turn at the usual limit (the maintainer's ruling 13, 2026-12-04). |
| Pocket Loupe | Common | Legwork | Whenever you scry, scry 1 more. | Sample. |
| Field Glasses | Common | Legwork | Whenever you scry, deal 3 damage to all enemies. **(V24)** | Not an attack (rule 64), so no status changes it; scry cards now clear rats. |
| Flashlight | Uncommon | Legwork | At the end of your turn, if your window holds 2 or more cards, next turn, gain 1 energy. **(V20, V8, V11)** | Read at the end of the turn, before the draw takes the window: a window left standing becomes next turn's energy. |
| Bellboy's Tip | Rare | Legwork | At the start of your turn, if it is turn 1, draw 2 cards. | A fuller first hand: the opening spend and the first block both come sooner. Reworked by tune-fights (2026-12-06): putting the rightmost card back on the draw pile was worth -1.7 a STAND-IN bench fight. |
| Calling Card | Common | Grifter | At the start of each encounter, apply 2 Exposed to all enemies. | Exposed lasts your turn 1, so the first turn is a hitting turn. |
| Switchblade | Common | Grifter | Whenever you apply Bleeding to an enemy, deal 3 damage to it. **(V28)** | A narrow Con Artist; damage, not a status, so no loop. |
| Rap Sheet | Uncommon | Grifter | At the start of your turn, if Exposed and Bleeding are each on at least one enemy, gain 1 energy. | Sample. The two statuses that pay in damage, not all three (2026-12-06, BRIEF 5.10: the narrowest condition in the game). |
| Forged Warrant | Rare | Grifter | At the start of your turn, if it is turn 1, change every enemy's intent to Hesitate. **(V17)** | Rule change: every fight opens with a free turn. Turn 1, not the encounter start, because rule 95 shows intents after start-of-encounter effects. |
| Matchbook | Common | Fixer | Whenever a card you draw becomes Paired, gain 2 Block. | Sample. |
| Skeleton Key | Common | Fixer | At the start of your turn, if it is turn 1, your spend limit is 2 higher this turn. | Four spends on turn 1 crack a first step before the enemies have hit (2 higher since tune-fights, 2026-12-06: at 1 it was worth nothing measurable). |
| Marked Deck | Uncommon | Fixer | Whenever you spend a Paired card, next turn, draw 1 card. **(V19, V11)** | A Paired Pick the Lock now asks a real question: play it for 2 cards now, or spend it for its key and a card next turn. |
| Sleeve Holdout | Rare | Fixer | At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand. **(V31)** | Pocket for any card: the left card waits and pairs with the first card drawn. |
| Reading Glasses | Common | Scholar | Whenever you get a Hunch, gain 4 Block. **(V21)** | Block arrives before the enemy turn, so a Hunch turn is a safe turn. |
| Fountain Pen | Common | Scholar | Whenever the Floor gives you a wild, next turn, draw 1 card. **(V22, V11)** | Strand's pen. A turn with nothing to place still pays forward. |
| Index Box | Uncommon | Scholar | At the start of your turn, if your hand shows all 5 symbols, the next card you play this turn has Both. **(V6, V8, V16)** | A fully varied hand plays its best card and spends it too. All 5, not 4, because 4 shows on most hands of any deck. |
| Little Black Book | Rare | Scholar | Your book symbols are wild. | Sample. |

### 8.2 Drinking relics (8)

| Relic | Rarity | Job | Text | Design note |
|---|---|---|---|---|
| Hip Flask | Common | Drinking | The first Drink card you play in each encounter adds no Drunk. | Sample. One drink a fight is never read, so the opening burst costs nothing later. |
| Swizzle Stick | Common | Drinking | Whenever you play a Drink card, apply 1 Exposed to all enemies. **(V23)** | Drinking becomes the fighter's setup: drink, then hit. The Exposed also feeds Con Artist and Rap Sheet. |
| Bar Tab | Common | Drinking | Whenever you play a Drink card, draw 1 card. **(V23)** | Drinks replace themselves, so a drink deck is not a short hand. The card drawn is never marked (rule 169), so on a drunk turn a drink digs past the misses. |
| Breath Mints | Common | Drinking | At the end of your turn, if you played no Drink card this turn, your Drunk drops by 1. **(V20, V8, V2)** | Rule change: a dry turn burns off a second drink, so a binge to 5 reads 5, then 3, then 1 if you stop. The turn after the binge still reads it whole, and a player who drinks every turn gets nothing. |
| Iron Liver | Uncommon | Drinking | Attack cards that will miss cost 1 more energy and hit. **(V34d)** | Sample, changed for the bill and again for the third design (2026-12-04). Rule change: the miss is paid in energy, which the drinks themselves give, so its finder drinks more and still lands the punch. It leaves dead symbols alone; Rosa's Tab and Hair of the Dog are those. |
| Hair of the Dog | Uncommon | Drinking | Whenever you play a Drink card, the leftmost card in your hand with dead symbols gets them back. **(V23, V36)** | Rule change: a drink clears the head, one card a drink, so on a turn with dead symbols the drink goes before the spend. Each cure is another drink, read the next turn, so the binge rolls on until the player stops; it never touches a miss. The old Reeling cure, and before it a Hair that stopped the drop and locked every case under Gin Mill (pilot 1), are gone. |
| Rosa's Tab | Uncommon | Drinking | Cards with dead symbols can be spent, and each shows 1 wild. **(V34c)** | Dead symbols made an upside: a card whose symbols are dead still tells the case something, and a wild fits any step. A case deck that finds it drinks to 6 or more on purpose, since 2 cards in 5 come up dead there and become its wild spends. The price: the misses rise with them, a wild adds no kind to a Hunch (rule 2), and a two-symbol card spends as one. |
| Bootlegger's Truck | Rare | Drinking | Whenever an Attack card misses, deal 5 damage to all enemies. **(V35)** | The miss made an upside: you swing at air and the load behind you comes down on all of them. A miss loses its punch on one enemy and gives 5 to each, so a fighter facing two or more enemies drinks on purpose. It fires once for each card that misses, so its finder plays cheap Attacks while drunk. Relic damage, not an attack (rule 64), so Grit and Exposed do not change it, while the missed punch loses its Grit. |

### 8.3 Case and neutral relics (13)

| Relic | Rarity | Job | Text | Design note |
|---|---|---|---|---|
| Pawn Ticket | Common | Case | At the start of your turn, if it is turn 1, gain 1 energy. | Ready money: every fight opens with 4 energy. Reworked by tune-fights (2026-12-06): 10 gold a case was worth nothing in a fight and -1.3 HP over Act 1. |
| Rabbit's Foot | Common | Case | Whenever the Floor gives you a wild, gain 5 Block. **(V22)** | A dead spend turn is now a defensive one. |
| Umbrella | Common | Neutral | At the start of each encounter, gain 8 Block. | Encounter-start Block lasts through turn 1 (rule 13). |
| Ashtray | Common | Neutral | At the start of your turn, if 3 or more cards are Exhausted this encounter, gain 1 energy. **(V7, V8)** | Exhaust support: burning cards early buys energy late. |
| Press Card | Uncommon | Case | At the start of each encounter, Fill 1. | Sample. |
| Telephone Slug | Uncommon | Case | Whenever a step fills, next turn, gain 1 energy. **(V26, V11)** | Filling a step is tempo, so splitting symbols to fill a small step now pays. |
| Ward Boss's Card | Uncommon | Case | At the start of each encounter, apply 2 Shaken to all enemies. | The first two enemy turns hit a third softer. Reworked by tune-fights (2026-12-06): two boxes off a rival's meter mattered in two cases of the act and was worth nothing measurable. |
| Dime Novel | Uncommon | Case | Whenever the optional step fills, heal 6. **(V26)** | Optional steps now pay in HP too. |
| Rubber Stamp | Uncommon | Case | The Floor gives you 2 wilds, not 1, if you spent 2 or more cards. **(V30)** | Rule change: a turn of wrong symbols is now a good turn. The clause keeps it from stacking with Loaded Dice into 2 wilds for one card. |
| Getaway Car | Uncommon | Case | Whenever a step fills, apply 1 Shaken to all enemies. **(V26)** | A case-cracker's progress softens the coming enemy turn, and the Shaken feeds the Grifter's payoffs. |
| Union Card | Uncommon | Neutral | At the start of your turn, if 3 or more enemies are on the board, draw 1 card. **(V4, V8)** | Crowds draw you cards. |
| Thermos | Rare | Neutral | Unused energy carries over to your next turn, up to 10. **(V34e)** | Rule change: rule 17 off, up to 10, the printed top a meter needs (2026-12-06, BRIEF 5.10: 3 was safety). Two quiet turns buy a big one. |
| Typewriter | Rare | Case | If you played 1 or fewer cards this turn, your spend limit is 1 higher. **(V33, V8, V2)** | Rule change: a turn of one play is a 3-spend turn. Read live, so the second card played takes the spend back. |

### 8.4 Fence-only relics (5)

Sold only at the Fence, at the common price.

| Relic | Rarity | Job | Text | Design note |
|---|---|---|---|---|
| Loaded Dice | Fence | Case | The Floor needs only 1 spent card. **(V30)** | One wrong card still places a wild. |
| Pawnbroker's Loupe | Fence | Run | Card rewards offer 1 more card. **(V32)** | More choice, the only relic that touches offers upward. |
| Forged Library Card | Fence | Run | Study upgrades 3 cards, not 2. **(V32)** | Makes Study a real rival to Rest. |
| Wanted Poster | Fence | Run | Leads stay open 1 day longer. **(V32)** | Routing slack; fewer leads go cold. Leads already on the board gain the day too. |
| Shoeshine Kit | Fence | Run | When you close a case, heal 3. **(V27)** | 24 HP a run for the attrition deck. |

### 8.5 Boss relics (10)

Most share Spire's pattern: the same upside, a different drawback, so the drawback is what changes the run.

| Relic | Rarity | Job | Text | "Now I want to ..." |
|---|---|---|---|---|
| Gin Mill | Boss | Drinking | Gain 1 more energy each turn. At the start of each encounter, your Drunk becomes 5. | Sample, changed twice: at 3 the drawback cost a non-drinking deck nothing under the old spend penalty, and at 4 it cost two light turns under the third design. At 5, turn 1 reads 40% miss and 20% dead symbols, turn 2 20% and 20% and turn 3 20% and 0%, unless Black Coffee or Breath Mints clears it, so every deck pays and the drinker most. "Now I want long fights, and cheap punches to spend on turn 1." |
| Desk Sergeant's Ledger | Boss | Case | Your spend limit is 1 higher. Draw 1 fewer card each turn. | Sample. "Now I want cheap draw and two-symbol cards, and I play fewer cards." |
| Smoked Glasses | Boss | Neutral | Gain 1 more energy each turn. You cannot see enemy intents. **(V34f)** | "Now I want Block and Bluffs over precise kills, because I guess." |
| Desk Drawer | Boss | Fixer | Your hand is not discarded at the end of your turn. Draw 1 fewer card each turn. **(V31)** | "Now I want to hold my best cards for the turn the case needs them." |
| Retainer | Boss | Run | Gain 1 more energy each turn. Card rewards offer 1 fewer card. **(V32)** | "Now I take the deck I have and win with it." |
| Late Hours | Boss | Run | Gain 1 more energy each turn. You may take 1 fewer off-duty action in each act. **(V32)** | "Now I follow every lead and Rest less." |
| Violin Case | Boss | Neutral | Gain 1 more energy each turn. Your spend limit is 1 lower. | "Now I'm a fighter, and I take Defeat cases and the Floor." |
| Blank Check | Boss | Case | Your spend limit is 1 higher. At the start of each encounter, apply 1 Grit to all enemies. | "Now I close cases fast before the enemies' Grit adds up." |
| Lamp Pin | Boss | Neutral | Draw 2 more cards each turn. Your spend limit is 1 lower. Hunch never happens. **(V29)** | Strand's brass lamp. The spend cost makes every case deck feel it, not only the Scholar. "Now I fight, build two-symbol decks and forget variety." |
| The Float | Boss | Case | You heal no HP when you close a case. At the start of each encounter, Fill 2. **(V32)** | The game's one money object, with no line (story v3 2.6; id `float`). "Now every case is short, and I have to find HP at Rest and on relics." |

## 9. Junk (3)

Junk shows no symbols and cannot be played or spent (rule 9), so it breaks a pair on either side of it (rule 92) and is a dead slot in the hand. Its text is rendered from `leaves`. Its answers in the set: scry may discard it from the window (rule 86), and Process of Elimination and Clear Your Head Exhaust it. Sleeve Holdout and Bellboy's Tip skip Junk, so they never keep it, and Desk Drawer keeps it with the rest of the hand.

| Card | Added by | Text | Design note |
|---|---|---|---|
| Bruise | The Ragpicker's Rags (discard), the Precinct Dick's Book Him and the flood's payroll sack (top of the draw pile) | Leaves your deck when the encounter ends. | The small tax: one dead card in a five-card hand. On top of the draw pile it is the front of your window, so Legwork sees it coming and scries past it. |
| Hangover | Rule 135, Hard only, in the starting deck | Can never be removed. | Clogs about every other hand. Exhaust answers it for one fight, never for the run. |
| Chalked Palm | The Lamplighter's Chalk Your Palm (discard) and the Recorder's Enter It in the Book (top of the draw pile), Act 3 | Leaves your deck when the act's boss case closes. | Builds up over Act 3, so the decks that thin or filter (Legwork, Scholar) carry it best. |

## 10. Vocabulary additions

Thirty-six numbered entries and one retired, in the order a builder meets them: counts, conditions, operations, the Spent: text, hooks, statics, and then the ones drinking added (V35, V36; V37 retired). Each gives its shape in `ops.ts` terms, what it does, its parameters, its text template, where it sits in the turn, and its users. Counts slot into `Amount` (`base + per × count`) and so get both of `grammar.ts`'s phrases: the "for each" phrase and the "equal to" phrase; each count also gives the phrase it takes inside a V8 condition. Every entry serves at least two cards or relics except four card pieces (V5 Jimmy, V10 Combination, V34a Ahead of the Story, V34b The Long Con; the plan allows 5) and six relic pieces (V34c to V34f, V35, V36).

**The turn with these entries in place.** Rule 13 runs: Block removed; Bleeding; Drunk is read (part 1 rule 165); Drunk drops by 1; energy set to 3 (gained under V34e); draw 5 plus `drawPerTurn`, each card that is not Junk rolled for a miss and for dead symbols as it joins the hand (rule 166); start-of-turn relics, then Habits; then stored effects (V11) in the order stored. Cards that start-of-turn effects and stored effects draw come after the rolls and are never marked (rule 169). A trigger on a played card (V23) runs after the card's text has finished (rule 173). Rule 21 runs: (1) you choose your spends and whether the optional step goes first; these ride on the `endTurn` action, so the spend limit is read here and nothing later changes this turn's spend, and a card with dead symbols is a choice only under V34c; (2) `turnEnd` triggers (V20); (3) Hunch is checked, then `hunch` triggers (V21); (4) symbols are placed, with every wild from steps 2 and 3 (V15); (5) the Floor is checked, then `floor` triggers (V22); (6) each spent card's Spent: text (V18), each followed by that card's `cardSpent` triggers (V19); (7) the rest of the hand is discarded, except Pocket cards and cards that V31 keeps; (8) your Exposed and Shaken drop by 1. Then the hand's misses and dead symbols end (rule 171), so a card kept in hand is clear next turn.

### Counts

1. **V1 `{ count: "energy" }`.** The energy you have now. Each: "energy you have". Equal: "your energy". Condition: "if you have N or more energy". Read at rule 21 step 2 it still holds the turn's energy, since rule 17 empties it later. Users: Rainy Day Fund, Old Partner.
2. **V2 `{ count: "playedThisTurn" }`.** Cards whose play has finished this turn: the card's text is done, as `encounter.finishCardPlay` marks it. Habits and Exhaust cards count; the card reading it never does, since its own play has not finished. Each: "card you played this turn". Equal: "the number of cards you played this turn". Condition (with `atMost`): "if you played N or fewer cards this turn". A card that missed counts, since it is still played (rule 170). **Drink filter (2026-12-03):** `{ count: "playedThisTurn"; only: "drink" }` counts only cards with a `drink` operation, Hip Flask's free one included. Each: "Drink card you played this turn". Equal: "the number of Drink cards you played this turn". Condition: "if you played N or fewer Drink cards this turn", and N of 0 reads "if you played no Drink card this turn". Users: Combination, Snap Judgment, Typewriter; Breath Mints (drink filter).
3. **V3 `{ count: "statusStacks"; status: StatusId; target: SelOf<"chosen" | "player" | "subject"> }`.** Stacks of one status on one unit, read when the operation runs (rule 68). Each: "<Status> on the target", "<Status> you have". Equal: "the target's <Status>", "your <Status>". Condition: "if the target has N or more <Status>", "if you have N or more <Status>". Users: Iron Jaw, Talk Him Down, Twist the Knife, Low Blow.
4. **V4 `{ count: "enemies" }`.** Enemies on the board now, of any type; the general form of `enemiesNamed`. Each: "enemy on the board". Equal: "the number of enemies on the board". Condition: "if N or more enemies are on the board". Users: Crowd Control, Union Card.
5. **V5 `{ count: "pairedInHand" }`.** Paired cards in your hand (rule 93). A played card has left the hand, so it is not counted. Each: "Paired card in your hand". Equal: "the number of Paired cards in your hand". Condition: "if N or more cards in your hand are Paired". Users: Jimmy.
6. **V6 `{ count: "differentSymbols"; in: "otherCards" | "hand" | "window" }`.** Replaces `differentSymbolsInOtherCards`, which becomes `in: "otherCards"` with its text unchanged. `otherCards` and `hand` read the same cards, the hand as it is now; `otherCards` is the phrase for a card's own text, since the card has left the hand (rule 16), and `hand` the phrase for a passive. Wilds, and symbols a static makes wild, count as no symbol (rules 2, 151). Each: "different symbol among the other cards in your hand", "different symbol in your hand", "different symbol in your window". Equal: "the number of different symbols among the other cards in your hand", "... in your hand", "... in your window". Condition: "if the other cards in your hand show N or more different symbols", "if your hand shows N or more different symbols", "if your window shows N or more different symbols"; N of 5 reads "shows all 5 symbols". Users: Theory and Leap of Logic (existing), Lateral Thinking, Elementary, Cross-Check, Index Box.
7. **V7 `{ count: "exhausted" }`.** Cards in `piles.exhausted`: cards Exhausted this encounter, by playing an Exhaust card or by V13. Each: "card Exhausted this encounter". Equal: "the number of cards Exhausted this encounter". Condition: "if N or more cards are Exhausted this encounter". Users: Burned Bridges, Ashtray, Clear Your Head.

### Conditions

8. **V8 `{ cond: "compare"; of: Count; atLeast: number } | { cond: "compare"; of: Count; atMost: number }`.** True when the count, read when the `if` is reached, is at least or at most the number. Its text is the count's condition phrase (V1 to V7), and for existing counts: `windowSize` "if your window holds N or more cards", `drunk` "if your Drunk is N or more". `turn` stays with `turnIs`. Users: Eyes Open, Lateral Thinking, Twist the Knife, Telegraphed, Cross-Check, Case Board, Old Partner, Flashlight, Index Box, Breath Mints, Ashtray, Union Card, Typewriter.
9. **V9 `{ cond: "targetDefeated" }`.** True when the card's chosen target is no longer on the board (rule 70) after an earlier operation of the same effect; fleeing counts (rule 58). Text: "If this defeats the target, <clauses>." If that kill closes the case, nothing after it happens (rule 39). Users: Throw Him Out, Brass Tacks.

### Operations

10. **V10 `DamageOp.times: number | Amount`.** The number of hits may scale with a count. It is read once, as the operation starts; 0 hits deals nothing. Each hit is worked out separately (rule 67). Text: a constant as now ("3 times"); a count reads "once for each <each phrase>", as "Deal 4 damage once for each card you played this turn."; in combat, where the count is known, `damage.ts` prints the number ("Deal 4 damage 3 times."). Users: Combination.
11. **V11 `{ op: "delay"; effect: Effect }`.** Stores the effect in `EncounterState.delayed: { effect, source }[]`. It runs at the end of rule 13, after relics and Habits, in the order stored, and is lost if the encounter ends first. The stored effect takes passive operations only, never a pause. The observation lists pending effects as "Next turn: gain 5 Block; draw 1 card", rendered by the same `clauses()`, until they happen. Text: "Next turn, <clauses>."; in Spent: text, "Spent: next turn, <clauses>."; inside a trigger, "<lead>, next turn, <clauses>." Allowed in card, passive and Spent: slots. Users: Fire Escape, Loose Thread, Marked Bill, Night Owl, Train of Thought, Fountain Pen, Telephone Slug, Flashlight, Marked Deck.
12. **V12 `{ op: "topdeck"; n: number }`.** Card slot only; pauses like scry. You choose one card per action, n times (all of them if your hand holds fewer); each goes on top of your draw pile and joins the front of your window (rule 89), so the last one chosen is drawn first. Junk may be chosen. Text: "Put a card from your hand on top of your draw pile." / "Put N cards from your hand on top of your draw pile." Users: Tip-Off, Stack the Deck, Crime Scene.
13. **V13 `{ op: "exhaustFromHand"; n: number }`.** Card slot only; pauses. You choose one card per action, up to n, and a "done" action ends the choice early. Each chosen card is Exhausted (rule 6, which gains "or is Exhausted from your hand by an effect") and returns when the encounter ends (rule 97), Hangover included. Junk may be chosen. Text: "Exhaust up to N cards from your hand." Users: Process of Elimination, Clear Your Head.
14. **V14 `{ op: "meter"; n: number }`.** Takes n boxes off the case's rival meter, never below 0, and does nothing with no meter. A full meter goes down too, and its result, which has already happened, never happens again (rule 61). Card and passive slots, and a Scene's actions (rule 60's drain). Text: "Take 1 box off the rival's meter." / "Take N boxes off the rival's meter." Users: Cold Feet, Beat Him to It, Ward Boss's Card; Sluice Gate Nine's water.
15. **V15 `FillOp.on?: "case" | "optional"`, default `"case"`, and Fill's text.** With `"optional"` it puts N wilds on the optional step, up to its size, and a filled optional step gives its reward at once (rule 43); nothing happens with no open optional step. Text: "Fill N on the optional step." **Placement:** a Fill that happens in rule 21 before symbols are placed (steps 2 and 3) adds its wilds to the turn's symbols, which rule 27 places together; every other Fill places at once (rule 38, which gains this exception). **Scaled text:** `fill.ts` prints a scaled Fill as raw data today; it gains the shared phrases, with Fill's own wording for a per of 1: base 0 reads "Fill P for each <each phrase>", and a base reads "Fill N, plus P for each <each phrase>". Users: Second Opinion, Off the Books; the placement rule serves Old Partner; the scaled text serves Leap of Logic.
16. **V16 `{ op: "giveBoth" }`.** Sets `turnState.nextPlayHasBoth`. The next card you play this turn has Both (rule 7) for that play: its symbols are spent at the end of the turn outside the spend limit. The marker lapses at the end of the turn; two in a row still mark only the next card. The observation shows "Your next card has Both" while it is set. Card and passive slots. Text: "The next card you play this turn has Both." Users: Inside Job, Index Box.
17. **V17 `ChangeIntentOp.target: SelOf<"chosen" | "allEnemies">`,** and `changeIntent` joins the passive slot. Rule 56 applies to each enemy; the Scene's intent is untouched (rule 49). Text: "Change every enemy's intent to Hesitate." Users: Everybody Freeze, Forged Warrant.

### Spent: text

18. **V18 `CardFace.spent?: Effect`.** A card's Spent: text. Rule 10 becomes: "Spending a card never does what its text says, except its Spent: text." It runs at rule 21 step 6, after the Floor and before the discard: cards spent from the hand left to right, then Both cards in the order played, then the window card of V34a. It takes passive operations and V11, never a pause. Text: "Spent: <clauses>.", after the effect and before Habit passives and "Exhaust.". Users: Spit on Your Hands, Index Cards, Loose Thread, Marked Bill, Night Owl.

### Hooks for relics and Habits

Each is a `Trigger` `{ on, when, effect }` with passive operations and V11. Several triggers on one hook run as rule 13 orders start-of-turn effects: relics in the order you got them, then Habits in the order you played them. Trigger bodies of two or more clauses join with `andList` ("gain 1 energy and draw 1 card"), never the comma form `clauses()` keeps for rival results.

19. **V19 `cardSpent`.** Subject: the spent card. Once per spent card, at rule 21 step 6, right after that card's Spent: text. A `paired` condition reads whether the card was Paired as it left your hand to be spent, recorded by `endTurnSpend` before `toDiscard` (new rule: "A spent card counts as Paired if it was Paired when it left your hand."). A Both card fires it with the Paired state it had when played; the window card of V34a is never Paired. Text: "Whenever you spend a card, ..."; with `paired`, "Whenever you spend a Paired card, ...". Users: Filing System, Double Dealing, Marked Deck.
20. **V20 `turnEnd`.** Rule 21 step 2: when you end your turn, after your spends are chosen and before Hunch is checked. Your energy is still there. A spend-limit change here never affects this turn's spend. Text: "At the end of your turn, ...". Users: Rainy Day Fund, Old Partner, Flashlight, Breath Mints.
21. **V21 `hunch`.** Rule 21 step 3, after the Hunch check gives its wilds and before symbols are placed. Text: "Whenever you get a Hunch, ...". Users: Train of Thought, Reading Glasses.
22. **V22 `floor`.** Rule 21 step 5, right after the Floor's wild is placed (rule 29). Text: "Whenever the Floor gives you a wild, ...". Users: Fountain Pen, Rabbit's Foot.
23. **V23 `drinkPlayed`.** Subject: the card. After a played card with a `drink` operation has finished its text (rules 16 and 173), even when Hip Flask made it add no Drunk. Text: "Whenever you play a Drink card, ...". Users: Mean Drunk, Swizzle Stick, Bar Tab, Hair of the Dog.
24. **V24 `scried`.** After a `scry` operation has placed its last card, once per operation, a scry bonus included; it fires only when the scry revealed at least one card (rule 90). Text: "Whenever you scry, ...". Users: Long Way Round, Field Glasses.
25. **V25 `enemyDefeated`.** Fires only on your turn, which lasts until rule 21 ends: after rule 69 removes the defeated enemy (fleeing counts, rule 58), fills Defeat steps, checks for victory and checks whether the room is cleared (rule 180), so a wave the kill brings in is already on the board; a won encounter, a case passed by fighting included, fires nothing. Once per enemy. Enemies defeated in the enemy turn (Bleeding, flees) fire nothing. One defeated as your turn ends (rule 21: a step's fill that sends enemies running, a Spent: text) fires it then, so an energy or a card it gives there goes with the rest of the turn's (rules 17, 21). Text: "Whenever an enemy is defeated or flees on your turn, ..." (Her Mark's words, `Words.defeated`; the look, 2026-12-12, found the flee unsaid). Users: Back Alley Rules, Lead Pipe, Prize Belt.
26. **V26 `{ on: "playerStepFilled"; optional: boolean }`.** Named apart from `Hook`'s `stepFilled`, which is a step's own on-fill effect. With `optional: false`, after a case step's own on-fill effect and the enemies' `anyStepFilled` reactions (rules 138, 140), never for the last step, since victory comes first (rule 39). With `optional: true`, after the optional step's reward (rule 43). `heal` joins the passive slot for it. Text: "Whenever a step fills, ..." / "Whenever the optional step fills, ...". Users: Telephone Slug, Getaway Car, Dime Novel.
27. **V27 `caseClosed`.** A run hook in rule 96, after the heal and before the gold. Its effect takes `heal` and `reward` (gold) only. Text: "When you close a case, ...". Users: Shoeshine Kit (Pawn Ticket until tune-fights, 2026-12-06).
28. **V28 `statusApplied` filters: `status?: StatusId` and `by?: "enemy"`.** `status` narrows the hook to one status; `by: "enemy"` on `to: "player"` counts only statuses an enemy's intent applies, so Grit and statuses you give yourself never fire it. Rule 156 gains ", unless it names an enemy". Text: "Whenever you apply <Status> to an enemy, ..." and "Whenever an enemy applies a status to you, ...". A content lint fails any trigger whose effect can fire its own hook without such a filter (Bad Temper unfiltered looped forever: `gainGrit` fires `statusApplied` on the player), and a Tier 0 regression test plays Bad Temper with Knuckle Up and asserts the turn ends. Users: Switchblade, Bad Temper, Mouthguard.

### Static modifiers

29. **V29 `{ mod: "hunchThreshold"; n: number }`.** Rule 26's "4 different symbols" becomes n. n of 4 or less moves the 1-wild threshold, and all 5 still give 2 wilds; n of 6 or more turns Hunch off, the 5-symbol bonus included. With several in force, the largest wins. Text: n of 4 or less, "Hunch needs N different symbols, not 4."; n of 6 or more, "Hunch never happens." Users: Mind Palace (3), Lamp Pin (6).
30. **V30 `{ mod: "floorRule"; minSpent?: number; wilds?: number }`.** `minSpent` changes rule 29's "2 or more"; `wilds` changes its "1 wild", and counts only on a turn you spent 2 or more cards. Text: "The Floor needs only N spent card(s)." / "The Floor gives you N wilds, not 1, if you spent 2 or more cards." Users: Loaded Dice, Rubber Stamp.
31. **V31 `{ mod: "endOfTurnKeep"; which: "leftmost" | "rightmost" | "paired" | "all"; to: "hand" | "drawTop" }`.** At rule 21 step 7, the named cards among those that would be discarded are not: `leftmost` and `rightmost` name the leftmost or rightmost such card that is not Junk; `paired` names every Paired one; `all` names every one, Junk included. Pocket cards are not candidates, since they stay anyway. `hand` keeps them in place and Paired, as Pocket does; `drawTop` puts them on top of the draw pile, the front of the window. Several such statics pick in turn, relics in the order you got them and then Habits in the order played, each from the cards not yet kept. Text: "At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand.", "At the end of your turn, the rightmost card left in your hand that is not Junk goes on top of your draw pile instead of to your discard pile.", "At the end of your turn, Paired cards left in your hand stay in your hand.", "Your hand is not discarded at the end of your turn." Users: Sleeve Holdout, Bellboy's Tip, The Fix Is In, Desk Drawer.
32. **V32 `{ mod: "economy"; field: "offerSize" | "studyUpgrades" | "leadLifespan" | "offDutyPerAct" | "healAfterCase"; delta?: number; set?: number }`.** `Content` stays immutable: the run layer reads `economyValue(run, field)`, the content number plus the deltas of owned relics, a `set` replacing it, never below 0, and `rewards.ts`, `leads.ts` and `off-duty.ts` call it in place of reading `content.economy`. `healAfterCase` with `set: 0` stops every heal while a case closes, as its text says: Regular's 5 and Hard's 3, rule 101's heal after a boss, and `caseClosed` heals (V27), so The Float's HP comes from Rest and from relics that heal at other times, such as Dime Novel. Scope: `offerSize` applies to every card reward, the boss's rares included, never the Fence; `leadLifespan` is read live, so it also extends leads already open, and adds before Hard's −1. Text by field: "Card rewards offer 1 more card." (or "N fewer cards"; said as the change, since an elite's one choice is its take's two and the offer size more, rule 100), "Study upgrades N cards, not 2.", "Leads stay open N day(s) longer.", "You may take N fewer off-duty action(s) in each act.", "You heal no HP when you close a case." Users: Pawnbroker's Loupe, Forged Library Card, Wanted Poster, Retainer, Late Hours, The Float.
33. **V33 `spendLimitAlways.when?: Condition`.** The existing static, made conditional. `caseTrack.spendLimit` evaluates the condition live, so the legal spend sets at rule 21 step 1 include the extra spend while it holds and drop it once it fails; it is read before any spent card moves. Text: "<Condition>, your spend limit is N higher." Users: Typewriter (V2 at most 1), Case Board (`windowSize` at least 4).
34. **V34, six one-rule statics,** each switching one numbered rule.
    - a `spendFromWindow` (Ahead of the Story until 2026-12-06; no card uses it now): at rule 21 step 1, the front card of your window is one more card you may choose to spend. It counts toward the spend limit, Hunch and the Floor, is never Paired, goes to the discard pile, and its Spent: text runs last (V18). Text: "The front card of your window may be one of the cards you spend."
    - b `enemyStatusesStay` (The Long Con until 2026-12-06; no card uses it now): rule 53's drop skips Exposed and Shaken on enemies. Text: "Exposed and Shaken on enemies do not drop."
    - c `deadSpendWild` (Rosa's Tab; replaced `blurredSpendWild` on 2026-12-04): rule 168's "it cannot be spent" is off. At rule 21 step 1 a card with dead symbols is one more card you may choose to spend, within the spend limit. From step 1, as it is spent, it shows 1 wild, so Hunch (step 3) reads no kind from it (rule 2) and step 4 places it as a wild; it counts for the Floor as a spent card, its Spent: text and `cardSpent` triggers run as usual, and a Paired one counts as Paired (rule 163). A Both card played with dead symbols is spent as 1 wild too. Text: "Cards with dead symbols can be spent, and each shows 1 wild."
    - d `missPaid { extraCost: number }` (Iron Liver, 1; replaced `blurPlayable` on 2026-12-04): an Attack card marked to miss (rule 167) costs its cost plus `extraCost`, and the hand card shows that cost and says it will hit; played, it hits, so nothing that watches for a miss (V35) happens. It does not touch dead symbols. Text: "Attack cards that will miss cost N more energy and hit."
    - e `energyCarry { cap: number }` (Thermos, cap 3): at rule 17, up to `cap` energy is kept; rule 13's "your energy is set to 3" becomes "you gain 3 energy", with per-turn bonuses as usual. The observation shows carried energy. Text: "Unused energy carries over to your next turn, up to N."
    - f `hideIntents` (Smoked Glasses): the observation shows each enemy's intent as unknown and leaves it out of incoming damage; the Scene's intent still shows. Part 3's Tier 1 turn search then needs an intent prior from each pattern's public odds (rule 48). Text: "You cannot see enemy intents."

### Added for drinking (2026-12-03, rewritten 2026-12-04)

Numbered after V34 so that no earlier number moves.

35. **V35 `cardMissed`.** A hook. Subject: the card that missed, and its chosen target if it has one. It fires after an Attack card marked to miss has finished its text (rules 16, 167), once for each card that misses; a won encounter fires nothing. Its effect takes passive operations and V11, and cards it draws are never marked (rule 169). Text: "Whenever an Attack card misses, ...". Users: Bootlegger's Truck.
36. **V36 `{ op: "restoreSymbols" }`.** Passive slot. The leftmost card in your hand whose symbols are dead this turn has them again (rule 168's "an effect may give its symbols back"), so it can be spent; its pair is not checked again (rule 91 pairs only as a card is drawn); nothing with no such card. Text: "the leftmost card in your hand with dead symbols gets them back". Users: Hair of the Dog, on V23. (2026-12-03 to 2026-12-04 it was `endReeling`.)
37. **V37** (Retired 2026-12-04 with Reeling: it was `{ cond: "reeling" }`.)

**Existing pieces used in new places, unchanged.** `spendLimit` with a negative delta in a card (Under the Table) and in a passive (Skeleton Key, Prize Belt); `setDrunk` in a card (Black Coffee); `addDrunk` (part 1 rule 143) in a passive with a negative n, text "your Drunk drops by N", never below 0 (Breath Mints); `drunk` and `filledSteps` as `Amount` counts (Dutch Courage, Make the Connection); `applyStatus` Grit on all enemies from a relic (Blank Check).

**Supporting engine changes, not vocabulary.**
- `clauses()` takes an `orders` option; only the rival result and the optional reward (`observe.ts`) pass it and keep ", and". Trigger, `if`, `delay` and Spent: bodies use `andList`.
- `OPS_ALLOWED_IN.passive` gains `delay`, `giveBoth`, `changeIntent`, `meter` and `heal`; a `spent` slot equals the passive slot; a `run` slot holds `heal` and `reward` for V27.
- Part 3's Tier 1 leaf value scores pending delayed effects (V11) with the per-operation weights it uses for effects that happen now, discounted one turn, and adds terms for window size, carried energy (V34e), kept cards (V31) and the Both marker (V16). Without them a one-turn search scores these cards at zero, and Tier 1 would blame the card for the policy's blind spot. Drunk is the same blind spot the other way round: the leaf scores every turn the Drunk at the leaf will be read above 2, each turn's expected misses and dead symbols on the deck's draw, each later turn discounted, or a one-turn search sees every drink past 2 as free.

## 11. Pairings: synergy without naming

Each pairing is two cards whose texts never mention each other; they combine through a game quantity or a rule.

**Bruiser**
1. **Flurry + Low Blow.** With 2 Grit, Low Blow applies 2 Exposed, and rule 65 applies Grit and Exposed to each hit, so Flurry's 3 + 3 + 3 becomes 7 + 7 + 7.
2. **Combination + Needle Beer.** A 0-cost drink is a played card that pays for itself, so it raises Combination's hit count for free, and every hit takes Grit.
3. **Back Alley Rules + Bar Brawl.** Two all-enemy hits kill a row of rats or Debtors; each kill gives 1 energy and 1 card, which pays for the next attack.
4. **Telegraphed + Knuckle Up.** Grit adds to every hit: a window of 3 and 2 Grit is 24 damage.
6. **Bad Temper + Haymaker** (2026-12-06). Haymaker counts Grit three times: on turn 5 of a fight with Bad Temper in from turn 1 (8 Grit) it hits 39, and spent it banks one more.
5. **Iron Jaw + Knuckle Up.** The Grit an attacker gains is also Block, so the Bruiser holds a long fight without Block cards.

**Legwork**
1. **Long Way Round + Canvass.** Canvass orders 4 cards, and Long Way Round draws the one placed in front: the scry picks its own draw.
2. **Follow the Trail + Grease Palm.** Draw the whole known window, then spend 3 of 8 cards: the case gets exactly the symbols it asked for.
3. **Tip-Off + Pick the Lock.** Put back two cards that share a symbol; next turn they are drawn side by side and Paired (rule 91), so Pick the Lock draws 2.
4. **Dead to Rights + Peephole** (2026-12-06). A 0-cost scry is a free Grit every time it is drawn, and every hit after it carries the Grit for the fight.
5. **Paper Trail + Canvass** (2026-12-06). Canvass reveals 4 cards and Paper Trail counts every card scried this encounter, so each Canvass is 4 more damage on every later Paper Trail.

**Grifter**
1. **Con Artist + Mutual Friend.** Three statuses are three applications (rule 79), so 9 damage from a Skill.
2. **Every Angle + Get Under His Skin.** Two statuses on the target make Every Angle a 12 before Exposed, and the 2 Exposed make it 18 for 1 energy (rule 65).
3. **The Long Con + Twist the Knife** (2026-12-06). The stack grows by 2 a turn, so by turn 6 Twist the Knife hits 4 + 2 x 13 = 30, 45 on an Exposed target, and leaves the Bleeding ticking.
4. **Rub Salt In + Size Him Up** (2026-12-06; the card was Mark until story v3). Its 4 doubled with Rub Salt In's own 2 is 12 Bleeding from 2 energy: 78 HP over the turns it ticks.
6. **Dig Up Dirt + Talk Him Down.** The window becomes Shaken stacks, and Talk Him Down counts them as Block.
5. **Everybody Freeze + Double Shift.** A turn with no enemy actions to answer, so every card left after the two goes to the case: 3 spends from a 5-card hand, and the fourth spend needs a draw.

**Fixer**
1. **Master Plan + The Fix Is In.** Every drawn card is Paired, so every unspent card stays, and each turn draws 5 more beside them up to the 10-card cap (rule 18).
2. **On the Payroll + Master Plan** (2026-12-06). Every drawn card is Paired, so each turn draws a card for every card held, up to the 10-card cap (rule 18).
3. **Sleeve Card + Double Cross.** The Pocket card waits on the left; Double Cross shares its key, so a drawn Double Cross is Paired and hits twice.
4. **Rainy Day Fund + Under the Table.** Under the Table trades a spend for 1 net energy and 2 cards, and every energy left at the end of the turn is 3 Block, so the fight turn it declares is also a safe one.
5. **Inside Job + Haymaker.** 15 damage, and its boot still reaches the case outside the spend limit.

**Scholar**
1. **Mind Palace + Index Cards.** Index Cards shows three symbols, so spending it alone is a Hunch.
2. **Airtight Case + Deduce** (2026-12-06). Every Fill is a filled step sooner, and every filled step is 2 more to every enemy every turn.
3. **Train of Thought + Loose Thread.** Loose Thread's three symbols plus one lens or book card make the Hunch, and both pay next turn: two cards from Spent:, and energy and a card from the Hunch.
4. **Eureka + Smoking Gun.** A Both card's symbols count toward Hunch outside the spend limit (rule 26), so three cards' symbols chase a Hunch worth 2 or 3 wilds.
5. **Method + Theory** (2026-12-06). The varied hand that makes a Hunch is the one Theory hits most from, and each Hunch is 2 Grit on every one of its hits.
6. **Throw the Book at Him + Process of Elimination** (2026-12-06). Every card Exhausted this encounter is one more hit.

**Drinking** (the third design, 2026-12-04)
1. **Rosa's Tab + Bathtub Gin.** Two Gins take you to 4; next turn about 1 card in 5 has dead symbols, and it is the wild spend the case wanted.
2. **Iron Liver + Bourbon.** On a drunk turn Bourbon's 2 energy pays Iron Liver's extra on two Attack cards marked to miss, so they land and the misses have cost a drink.
3. **Bootlegger's Truck + Needle Beer.** Needle Beer marked to miss keeps its energy and its Drink (rule 167), and the miss deals 5 to every enemy.
4. **Hair of the Dog + Absinthe.** On a turn with dead symbols the drink goes before the spend: it draws 3 clear cards and gives the dead card's symbols back.
5. **Dutch Courage + Gin Mill.** Gin Mill's 5 drops to 4 as turn 1 starts, so Dutch Courage gives 10 Grit on the turn the misses bite hardest (2026-12-06: 1 plus the Drunk, doubled).
6. **Black Coffee after a binge** (2026-12-06). Drink for the energy, then the coffee for a card a Drunk and no bill next turn.

**Across archetypes**
- **Burned Bridges + Process of Elimination.** Exhausting two cards from hand is two more for the count.
- **Snap Judgment + Combination.** Cheap cards first, Snap Judgment pays for the big ones, and Combination last counts them all.
- **Swizzle Stick + Con Artist.** Each drink applies Exposed to every enemy, which is 3 damage to each.

## 12. Game-changing cards and hook support

**Uncommons that change how a turn is played (21 of 50, over the third the plan asks for).** Combination, Mean Drunk, Throw Him Out (Bruiser); Follow the Trail, Tip-Off, Long Way Round (Legwork); Twist the Knife (Grifter); Grease Palm, Ace in the Hole, Inside Job, Under the Table, Rainy Day Fund (Fixer); Process of Elimination, Train of Thought (Scholar); Dig Up Dirt, Stack the Deck, Filing System (bridges); Sacramental Wine, Clear Your Head, Lucky Break, Night Owl (neutral). Each changes what you play, what you spend or what you keep, not only a number. Every rare carries its "now I want to ..." sentence in its table.

**Hook support.** Every hook of part 1 has enablers and payoffs in cards and relics.

| Hook | Enablers | Payoffs and rule-benders |
|---|---|---|
| Grit | Knuckle Up, Spit on Your Hands, Haymaker (spent), Dutch Courage, Mean Drunk, Bad Temper, Dead to Rights, Method, Brass Knuckles, Lead Pipe | Flurry, Haymaker, Combination, Iron Jaw, Low Blow, Telegraphed, Bar Brawl, Theory, Jimmy, Needle Beer, Throw the Book at Him |
| Statuses | Get Under His Skin, Size Him Up, Mutual Friend, Loose Lips, The Long Con, Rub Salt In, Cheap Shot, Squeeze, Rumor Mill, Dig Up Dirt, Calling Card, Swizzle Stick, Getaway Car | Every Angle, Con Artist, Talk Him Down, Twist the Knife, Rub Salt In, Rap Sheet, Switchblade |
| Drinks and Drunk | 8 drinks; Absinthe, Bathtub Gin and Rotgut take 2 Drunk | Dutch Courage, Mean Drunk, Needle Beer, Rotgut, Black Coffee, Hip Flask, Swizzle Stick, Bar Tab, Breath Mints, Hair of the Dog, Gin Mill |
| Misses and dead symbols | Drinking past 2, Gin Mill, an enemy's pour (part 1 rule 143) | Iron Liver (a miss paid in energy), Bootlegger's Truck (a miss), Rosa's Tab (dead symbols spent as a wild), Hair of the Dog (a drink gives dead symbols back), Breath Mints and Black Coffee (a shorter night), Needle Beer (the miss that costs least); cards drawn later are never marked (rule 169), so Bar Tab, Absinthe and Crime Scene dig past the marks; and Pocket and the relics that keep cards in hand (Sleeve Holdout, The Fix Is In, Desk Drawer) hold cards the next turn's marks cannot touch |
| The scry window | Canvass, Shoe Leather, Peephole, Coffee Royale, Dragnet, Eyes Open, Crime Scene, Dig Up Dirt, Stack the Deck, Cross-Check, Tip-Off | Paper Trail, Dead to Rights, Stakeout, Follow the Trail, Case Board, Telegraphed, Cross-Check, Long Way Round, Pocket Loupe, Field Glasses, Flashlight, Bellboy's Tip |
| Pairs | Tip-Off, Stack the Deck, Crime Scene, Sleeve Card, Master Plan, Jimmy's and Marked Bill's wilds, Sleeve Holdout, Bellboy's Tip, The Fix Is In | Pick the Lock, Inside Man, Ace in the Hole, Double Cross, Squeeze, Jimmy, On the Payroll, Marked Deck, Matchbook |
| Hunch | Cross-Reference, Index Cards, Loose Thread, Lateral Thinking, the three-symbol commons | Eureka, Mind Palace, Train of Thought, Method, Reading Glasses, Index Box, Lamp Pin (its enemy) |
| The Floor | any off-symbol spend | Fountain Pen, Rabbit's Foot, Rubber Stamp, Loaded Dice |
| Pocket | Sleeve Card, Ace in the Hole, Marked Bill (3 of lint 9's 4) | Sleeve Holdout, The Fix Is In and Desk Drawer keep other cards |
| Both | Smoking Gun | Inside Job, Index Box (V16) |
| Exhaust | Knuckle Up, Dutch Courage, Bluff, Everybody Freeze, Deduce, Rub Salt In, Throw the Book at Him, Crime Scene, Marked Bill, Under the Table, Bathtub Gin, Sacramental Wine, Black Coffee, Off the Books, Double Shift, Snap Judgment, Process of Elimination, Clear Your Head | Burned Bridges, Throw the Book at Him, Clear Your Head, Ashtray |
| Habits | 18 Habits across every archetype and neutral | Habits pay by staying: Con Artist, Master Plan and Rainy Day Fund are each a fight-long rule |
| Case progress from fighting | Any kill | Throw Him Out, Prize Belt, Back Alley Rules; and the other way, Airtight Case turns case progress into damage |
| Optional steps | Off the Books | Dime Novel |
| Rivals | Bluff, Everybody Freeze, Beat Him to It | Ward Boss's Card, Forged Warrant |
| Spent and the end of the turn | Spit on Your Hands, Index Cards, Loose Thread, Marked Bill, Night Owl (Spent:) | Filing System, Marked Deck, Rainy Day Fund, Old Partner, Flashlight, Breath Mints, The Fix Is In, Typewriter, Thermos |
| Junk | Bruise, Hangover, Chalked Palm | Process of Elimination, Clear Your Head, any scry (rule 86) |

## 13. Risk flags

**Most likely auto-picks.**
1. **Smoking Gun.** Both is good in every deck, and boot and lens are common case symbols. Shipped because it is rare (about 0.4 offers a run) and its symbols fix it to boot and lens cases; skip it when the act's leads ask for lips, key and book.
2. **Bathtub Gin.** Its upgrade, without Exhaust, is 3 energy every time it is drawn. Shipped because Drink 2 from Drunk 1 or more is read next turn, and played every turn it climbs 1 a turn into the misses and dead symbols, and its wild is often worth more spent. Tier 1's forced take or skip watches the upgraded copy separately.
3. **Lucky Break.** Two wilds solve any step. Shipped because a spend is the scarcest thing in the game, and two wilds are still one spend; a deck that closes cases on its own wants a play. If Tier 1 shows it above 0.85 pick rate in every context, it drops to one wild.
4. **Inside Job.** A spend outside the limit on the best card of the hand. Shipped because it costs 1 energy, needs a card worth both playing and spending, and a Defeat-case deck has nothing to spend it on.
5. **Case Board.** A third spend whenever the window holds 3 (2026-12-06; it was 4 and taken on 0 of 64 offers). Shipped because it is a rare 2-cost Habit; if Legwork decks close cases a turn faster than the band, the threshold rises again.

**Most likely dead.**
1. **Off the Books.** Needs an optional step. Shipped because it is a 0-cost wild, so it is never wasted. (Second Opinion, the same card at 1, merged into it on 2026-12-06.)
2. **Twist the Knife and Rub Salt In without Bleeding.** Each has a floor (Bleeding of its own), so in a deck with no other source it is a small card, not a blank.
3. **Low Blow.** 4 damage for 1 energy without Grit. Shipped because Bruiser has five Grit sources and its upgrade is 7, so it is dead only in a deck that should not take it.

**Others to watch.**
- **Master Plan + The Fix Is In** keeps the whole hand; the 10-card cap (rule 18) and the unchanged 3 energy and 2 spends are the brakes.
- **Master Plan + On the Payroll** draws a card for every card held, every turn; both rare, both Habits that cost energy, and the hand stops at 10 (rule 18).
- **Gin Mill + Dutch Courage** is Grit 10 to 18 on turn 1 of every fight (the burst design): rare and boss relic together, about 4% of runs; read as a named build in Acts 2 and 3, not capped.
- **The Long Con + Con Artist + Switchblade** is 3 Bleeding, 4 and 2 damage to every enemy every turn: three rares and a common relic.
- **Prize Belt** in a swarm case is a spend per kill, bounded by the cards left in hand.
- **Clear Your Head** late in an Exhaust deck is a big energy turn once a fight.
- **Thermos + Rainy Day Fund** banks up to 10 energy, 30 Block, on turns that play nothing (2026-12-06: Thermos carries up to 10).
- **Rosa's Tab in a case deck** may sit at Drunk 6 or more: 2 cards in 5 come up dead there and spend as wilds. Its prices are the misses, which rise with it, and a two-symbol card spent as one. If Tier 1 shows case decks above 5 on most turns, a dead card spends with one of its own symbols, not a wild.
- **Iron Liver + Rosa's Tab** covers both marks, each at a price: every miss costs an energy and every dead card is one wild. Two uncommons; watched for a drinking deck that never drops below 5.
- **Bootlegger's Truck** pays 5 to every enemy for each Attack that misses, so it is strongest against swarms and in long fights at a high Drunk; against one enemy it costs more than it pays. If Tier 1 shows Truck decks at 7 or more on most turns of single-enemy fights, it pays 3.
- **Hair of the Dog + Rosa's Tab** pull against each other: Hair gives dead symbols back, Rosa's Tab wants them dead. Neither switches the other off; the player picks the order each turn.
- **Desk Drawer and drinking:** a card kept to the next turn is clear then (rule 171), so under Desk Drawer a mark delays a card a turn instead of losing it. The brakes are its 1 fewer card a turn, the 10-card hand (rule 18) and 3 energy.
- **Gin Mill + Breath Mints:** a dry turn 1 takes Drunk from 4 to 3, so turn 2 reads 3 and turn 3 reads 1, but turn 1 still reads the full 5, so Gin Mill keeps its drawback.
- **Gin Mill + Bootlegger's Truck:** turn 1 marks 2 Attack cards in 5 to miss, so the Truck often fires on turn 1.

**Tier 1 readings, 2026-12-03** (`yard/notes/balance-bots.notes.md`). Picked/offered by the volume bot's fitted run scorer, then by the lookahead bot P4, then the lookahead's value of taking the card over skipping it (HP as the boss probe ends, mean ± standard error):

| Card | Scorer | Lookahead | Take − skip |
|---|---|---|---|
| Inside Job | 0/49 | 7/22 | −3.0 ± 2.5 |
| Paper Trail | 0/43 | 5/18 | +0.2 ± 3.4 |
| Stakeout | 0/107 | 10/55 | −1.3 ± 1.8 |
| Deduce | 0/108 | 9/61 | −0.2 ± 1.7 |
| Ahead of the Story | 0/56 | 1/33 | −2.2 ± 3.1 |
| Follow the Trail | 0/50 | 3/32 | −1.3 ± 2.1 |
| Peephole | 1/113 | 5/64 | −5.1 ± 1.8 |
| Con Artist | 1/60 | 0/28 | −2.9 ± 2.3 |
| Double Dealing | 3/52 | 1/31 | −0.1 ± 0.1 |
| Lucky Break | 0/51 | 4/23 | −0.1 ± 1.7 |
| Crime Scene | 61/61 | 22/25 | +2.2 ± 2.3 |
| Rumor Mill | 46/46 | 4/20 | −3.6 ± 2.7 |
| Cold Feet | 62/63 | 2/25 | −7.6 ± 3.1 |
| Throw Him Out | 46/50 | 15/30 | +10.2 ± 2.7 |
| Double Cross | 34/38 | 9/24 | +5.2 ± 2.2 |
| Haymaker | 100/108 | 9/51 | +6.3 ± 1.4 |
| Every Angle | 49/54 | 12/27 | +12.5 ± 3.4 |
| Telegraphed | 30/35 | 5/17 | +2.2 ± 2.9 |
| Second Opinion | 1/39 | 2/17 | −3.0 ± 1.8 |
| Beat Him to It | 37/43 | 4/22 | −1.7 ± 3.6 |

- No card forced in or forced out changes the Act 1 win rate on paired seeds: not at T2's 96% (200 and 300 pairs, every 95% interval spans 0, the widest shift 1.5 points), and not under a weak player that wins 72%. A bot that spends its off-duty days wins Act 1 96% on Regular and 94% on Hard, so a single card cannot move it.
- So none meets "the lookahead never wants it and forcing it in lowers the win rate" yet. The closest: **Peephole** (the lookahead's most negative never-picked card; forced in under the weak player, HP at the boss −0.9 [−1.8, 0.1]), then **Con Artist**, **Ahead of the Story** and **Double Dealing** (the lookahead takes each at most 1 time in 28). Among the scorer's auto-picks, the lookahead rejects **Cold Feet**, as "Most likely dead" above expects, and **Rumor Mill**.
- **Lucky Break** is no auto-pick (above's 0.85 line): 0 of 51 for the scorer, 4 of 23 for the lookahead.
- **From the fork matrix** (`yard/notes/forks.md`, 200 paired dev runs a configuration). **Bourbon** is no auto-pick: forced in, it gains 0.0 points of Act 1 wins under T2 and 0.5 [−0.5, 1.5] under the weaker policy, under rule 84's penalties and again under the bill and each of its Fork 3 arms (both since replaced, §16, §17). Of the seven "Paired:" cards, T2 plays **Pick the Lock** in 93 to 100% of the times it becomes Paired, **Ace in the Hole** 83%, **Double Cross** 68%, **Squeeze** 57 to 60% and **Inside Man** 41 to 47%; **Marked Bill** is spent 64 to 68% of the time, which is its Spent: text at work; **Sleeve Card** is spent in 71 to 80% of its Paired instances, so its "Paired: gain 8 Block instead" is the one Paired text the bots seldom use.

## 14. Counts

Counted by a script over this file's tables, which reads each row's rarity, type, symbols and tags.

**Reward cards: 100.**

| Group | Common | Uncommon | Rare | Total | Symbols | Home symbol | Wild |
|---|---|---|---|---|---|---|---|
| Bruiser | 4 | 6 | 3 | 13 | 19 | 9 boot (47%) | 1 |
| Legwork | 4 | 6 | 3 | 13 | 19 | 8 lens (42%) | 2 |
| Grifter | 4 | 6 | 3 | 13 | 19 | 8 lips (42%) | 2 |
| Fixer | 4 | 6 | 3 | 13 | 20 | 9 key (45%) | 2 |
| Scholar | 4 | 6 | 3 | 13 | 23 | 10 book (43%) | 3 |
| Bridges | 0 | 10 | 0 | 10 | 20 | both homes on each | 0 |
| Neutral (8 drinks) | 10 | 10 | 5 | 25 | 29 | none | 8 |
| **All** | **30** | **50** | **20** | **100** | **149** | | **18** |

- Symbols per card: 149 / 100 = **1.49** (plan: 1.5). Wild: 18 of 149 = **12.1%** (plan: about 12%), on 17 cards.
- Symbol totals: boot 22, lens 23, lips 29, key 28, book 29, wild 18. Boot and lens run lowest because Bruiser and Legwork's strong cards carry one symbol; the starter deck's 3 boots and 3 lenses make up for it.
- Types: 60 Skills, 22 Attacks, 18 Habits. Drinks: 8 (Bourbon, Needle Beer, Coffee Royale, Applejack, Rotgut, Bathtub Gin, Sacramental Wine, Absinthe); every one is Drink 1 or 2 (lint 3).
- Pocket: 3 cards, all Fixer (lint 9 allows 4).
- Game-changing uncommons: 21 of 50 (plan: at least a third, 17).
- Sample cards kept: all 25 of part 1 §6.2; Grease Palm's upgrade changed (§0).

**Relics: 56.**

| Job | Common | Fence | Uncommon | Rare | Boss | Total |
|---|---|---|---|---|---|---|
| Archetype (4 each) | 10 | | 5 | 5 | | 20 |
| Drinking | 4 | | 3 | 1 | | 8 |
| Case and neutral | 4 | | 7 | 2 | | 13 |
| Fence-only | | 5 | | | | 5 |
| Boss | | | | | 10 | 10 |
| **All** | **18** | **5** | **15** | **8** | **10** | **56** |

Commons and Fence-only together make the plan's 23 commons. Per archetype: Bruiser 2/1/1 (common/uncommon/rare), Legwork 2/1/1, Grifter 2/1/1, Fixer 2/1/1, Scholar 2/1/1. Sample relics kept: all 10; Gin Mill's text changed (§0) and Iron Liver's for the bill (§16).

**Junk: 3** (Bruise, Hangover, Chalked Palm).

**Vocabulary: 37 numbered entries** in §10: 7 counts, 3 conditions, 9 operations or operation extensions, the Spent: text, 11 hooks or hook extensions, and 5 static modifiers plus one entry of 6 one-rule statics. One-off pieces: 4 cards (plan allows 5) and 7 relics.

## 15. Declined

The three critics made 59 findings (sameness 15, balance 20 counting sub-items, buildable 24 counting each one-line item). 58 are applied in the tables and §10 above, eight of them with a different fix than the critic proposed (entries 2 to 7); one is declined. Each exception is listed with its reason, and entry 8 records one change of this revision's own that follows from them.

**Declined outright**
1. **Hair of the Dog's text (balance 17).** The critic would let Drunk drop while it is above 2, because an elite can hand the relic to a case deck unchosen. Declined: drinking is optional, a spent drink adds no Drunk (rule 10), and a deck that holds the relic simply plays two drinks a fight or none. The fight-long cost of a third drink is the relic's whole point; with the proposed text it is the base rules plus 1 energy a drink. **Superseded 2026-12-03:** pilot 1 lost a run to the lock the critic feared, an elite's Hair of the Dog with Gin Mill, and the bill rewrote the relic so that Drunk always drops (§8.2, §16).

**Applied with a different fix**
2. **Case Board (buildable 3).** The problem, a window read after the draw empties it, is fixed. Its proposed text, end-of-turn Block per window card, is declined in favour of the sameness critic's rule change (a third spend), because the set already pays Block for too many archetype events; it is built as a live static (V33) since buildable 2 showed an end-of-turn trigger cannot add a spend.
3. **Telegraphed (balance 10).** The proposed "Deal 2 damage once for each card in your window" keeps Paper Trail's template at a lower number. The sameness critic's threshold gives a different shape, so it is used.
4. **Rainy Day Fund and Thermos (balance 4).** The unbounded Block is fixed by capping Thermos's carry at 3 instead of adding `Amount.max` for one card. The cap bounds every card that reads energy, now and later.
5. **Breath Mints (balance 8, sameness second tier).** The balance text ("lose 1 Drunk while 2 or more") nudges a number. The sameness critic's binge reset is used, moved to the end of the turn: at the start of the turn it would erase Gin Mill's new turn-1 drawback. **Superseded 2026-12-03:** under the bill the reset erased every bill for nothing, so Breath Mints now drops Drunk by 1 after a dry turn (§16).
6. **Beat Him to It (balance 17).** Cost 0 would make a free cantrip. Replaced outright instead: "Take 2 boxes off the rival's meter. Draw 2 cards.", a fair draw where no rival plays.
7. **Marked Deck (balance 5), The Fix Is In (balance 11) and Snap Judgment (balance 12).** Their number fixes are moot: the sameness critic's findings 2 and 6 replace all three cards outright.
8. **Black Coffee and the draft's `loseDrunk` operation (no critic).** With Breath Mints moved to `setDrunk`, Black Coffee became `loseDrunk`'s only user, so it uses `setDrunk` too ("Your Drunk becomes 0.") and the entry is deleted. From Drunk 4 or 3 it returned the same spends as before (under the bill it clears the coming bill instead, §16), and its upgrade draws 3 at cost 1 instead of 2 at cost 0, which was a free card-positive draw. (The bill's critics later cut its draw to 1, §16.)

## 16. The bill (2026-12-03)

The owner's drinking direction (BRIEF §5.1) replaced Drunk's spend penalty with the bill: part 1 rules 165 to 172, read as the next turn starts, 20% Blur for each drawn card and 25% Reeling for each point of Drunk above 2. Part 1 §11.8 lists the rules. This file changed as follows, and every card and relic kept its name and id.

**Cards.** One card's text changed, Black Coffee's, after the critics (below): "Your Drunk becomes 0. Draw 1 card. Exhaust.", upgraded "Your Drunk becomes 0. Scry 2. Draw 1 card. Exhaust.". The notes and skip-whens of the 8 drinks, Black Coffee, Dutch Courage and Mean Drunk now read the bill, not lost spends. Black Coffee still earns its slot: once a fight, for a play and 1 energy, it clears the coming bill or makes room under the cap for a second round, and it replaces itself.

**Relics.** One job each, and no relic switches another off, because an elite gives its relic unchosen.

| Relic | Job | What it does with the bill |
|---|---|---|
| Hip Flask | Unchanged | One drink a fight stays off the bill |
| Swizzle Stick, Bar Tab | Unchanged | Pay on the drinking turn; Bar Tab's card is never Blurred |
| Breath Mints | Pace | A dry turn drops Drunk by 1 more |
| Iron Liver | Blur, played | A Blurred card is played for 1 more energy |
| Rosa's Tab | Blur, spent: an upside | Blurred cards spend as wilds |
| Hair of the Dog | Reeling, cured | A drink while Reeling ends it and draws 1 clear card; the drink adds to the next bill |
| Bootlegger's Truck | Reeling, paid: an upside | A miss deals 10 to every enemy and draws 2 clear cards |
| Gin Mill | Text kept | Every encounter opens on a bill of 2, then 1 |

**Checks against the ruling.**
- *Nothing erases the bill for nothing.* Iron Liver charges energy. Rosa's Tab takes away the choice of which cards are played and turns a card's symbols into one wild. Hair of the Dog's cure adds Drunk and leaves the Blur. Breath Mints needs a dry turn and leaves the first bill whole. Hip Flask works once a fight. Black Coffee works once a fight and costs 1 energy over a card that only replaces itself.
- *No state without a way out.* No relic stops Drunk dropping, the cap stays 4, and Blur and Reeling end with the turn. Under Gin Mill, a player who stops drinking has no bill from turn 3.
- *No line where drinking past 2 is free every turn.* At Drunk 4 every turn, about 2 cards in 5 come up Blurred and half the turns' first Attacks miss. Rosa's Tab and Iron Liver soften the Blur and still charge for it, and with both the energy tax and Reeling remain (§13). The two converters make a binge pay only where they are built to, Rosa's Tab in a case deck and the Truck against two or more enemies, and each leaves part of the bill: the Truck the Blur, Rosa's Tab the Reeling and any third Blurred card.
- *Two relics turn a cost into an upside.* Rosa's Tab makes Blurred cards wild spends and Bootlegger's Truck makes a miss a sweep and 2 clear cards, so a case deck, and a fighter facing two or more enemies, each have a reason to drink to 4 on purpose.
- *No always-pick drinking relic.* Each one is dead in a deck that does not drink, and Iron Liver, Rosa's Tab, Hair of the Dog and the Truck do nothing below Drunk 3.
- *Every keyword has a numbered rule:* bill (part 1 rule 165), Blurred (166, 167), Reeling and misses (169, 170).

**Vocabulary.** V2 gains a drink filter (Breath Mints). V8 and V23 lose Rosa's Tab. V34c is now `blurredSpendWild` (Rosa's Tab) and V34d `blurPlayable` (Iron Liver), replacing `drunkBoost` and `drunkStays`. New V35 `cardMissed` (Bootlegger's Truck), V36 `endReeling` and V37 `reeling` (Hair of the Dog). `addDrunk` takes a negative n in a passive (Breath Mints). Part 1 §8 deletes `drunkThreshold`.

**Counts** are unchanged: 100 reward cards with 8 drinks, 56 relics with 8 drinking relics, and the same rarities.

**The bill's critics (2026-12-03).** Three critics read the bill (a balance reading, a new player's reading of the rules, and the owner's fit). What changed, by finding:
- *Bootlegger's Truck paid only against 3 or more enemies.* A point of bill costs about 1 Blurred card (5 draws at 20%) and a quarter of a miss, and the Truck turned only the quarter miss into 10 per enemy, so against one enemy a binge stayed a loss and the "drinks to 4 on purpose" note was false. It now also draws 2 cards, clear because they are drawn mid-turn (rule 168), so a binge pays against two or more enemies. Its note and Bruiser's intro say so.
- *Hair of the Dog was dead.* Saving the cheap punch on 0.75 Reeling turns a binge was worth about 4 damage a night, less than Brass Knuckles. It now draws 1 card when it cures, and fires only when it cures (V37), so at most once a turn.
- *Black Coffee erased a night for nothing:* at "Draw 2" it was Case File's rate with the reset free. It now draws 1, and its upgrade scries 2 before that draw instead of drawing more.
- *Rosa's Tab's timing* said a spent card turns wild at step 4, after Hunch at step 3 had read its symbols. V34c now turns it wild from step 1.
- *Hair of the Dog against the Truck:* V36 had ended Reeling "as if a card had missed", which a builder could read as firing the Truck. V36 and rule 170 now say an effect ends Reeling with no miss.
- *Rules a reader could not settle:* which start-of-turn draws are rolled (rules 13, 168), Junk coming up Blurred (rule 166), when "Whenever you play" effects happen (rule 173), what a Blurred card still is (rule 174), and a forecast that left out Breath Mints, dying enemies, hidden intents, the encounter's end and the second bill of the night (rule 172). Part 1 §11.8 lists them.
- *Notes that claimed too much:* Iron Liver + Bourbon (the whole hand is not played), Mean Drunk (the binge also costs about 3 Blurred cards), Absinthe (the cap stops it on a bill-2 turn), Gin Mill (Hip Flask or Black Coffee makes room on turn 1), and §12's keeping relics (Bellboy's Tip's card is drawn and rolled).

Declined, with the reason:
- *Hair of the Dog as "the leftmost Blurred card in your hand is no longer Blurred" (owner-fit critic).* At a bill of 1 a single Drink 1 card both re-creates the bill and clears it: with at most 1 Blurred card on 74% of turns (5 cards at 20%), drinking past 2 would be free most turns. It would also do Iron Liver's job, making a Blurred card playable.
- *Reeling that grows with the bill, "your first N Attack cards miss" (owner-fit critic), and moving the chances from Blur to Reeling (balance critic).* Both change the maintainer's ruling (items 2, 4 and 8), so neither is made here. Fork 3 now measures the damage a miss costs per Reeling turn and lists 1000/5000 as an alternative.
- *BRIEF §5.1 still says a Blurred card "can still be spent"* and the wiki's glossary does not catch "bill", "Blur" or "missed". Both are outside parts 1 and 4 and go to the maintainer and the run that rebuilds the wiki.

## 17. Drinking's third design (2026-12-04)

The owner's numbers (BRIEF §5.3) replaced the bill: part 1 rules 165 to 172, read as the next turn starts, a miss on each Attack card and dead symbols on each card, 20/0 at Drunk 3 up to 80/80 at 10, and he refuses a drink at 10. Part 1 §11.17 lists the rules and their edges. Every card and relic kept its name and id.

**Relics and cards that named Blurred, Reeling or the bill**, each with its old words and its new:

| Piece | Old words | New words | What it does with the new costs |
|---|---|---|---|
| Iron Liver | You may play a Blurred card for 1 more energy. | Attack cards that will miss cost 1 more energy and hit. | The miss, paid in energy |
| Hair of the Dog | Whenever you play a Drink card, if you are Reeling, you are no longer Reeling and draw 1 card. | Whenever you play a Drink card, the leftmost card in your hand with dead symbols gets them back. | Dead symbols, cured by drinking on |
| Rosa's Tab | Blurred cards can be spent, and each Blurred card you spend shows 1 wild in place of its symbols. | Cards with dead symbols can be spent, and each shows 1 wild. | Dead symbols made an upside |
| Bootlegger's Truck | Whenever an Attack card misses, deal 10 damage to all enemies and draw 2 cards. | Whenever an Attack card misses, deal 5 damage to all enemies. | A miss made an upside, each miss now, not once a turn |
| Gin Mill | ... your Drunk becomes 4. | ... your Drunk becomes 5. | Three turns read, 40/20, 20/20, 20/0 |
| Rotgut | Gain 1 energy, plus 1 for each Drunk you have. Drink 2. | Gain 2 energy. Drink 2. | The cap of 10 would have let it pay 10 |
| Breath Mints | At the end of your turn, if you played no Drink card this turn, your Drunk drops by 1. | Kept | A dry turn takes a step off the chances |
| Black Coffee | Your Drunk becomes 0. Draw 1 card. Exhaust. | Kept | Clears the coming turns; this turn's marks stay |
| Hip Flask, Swizzle Stick, Bar Tab | Kept | Kept | Bar Tab's card is never marked (rule 169) |
| Mean Drunk, Dutch Courage | Kept | Kept | Dutch Courage reads up to 10 now; Mean Drunk stops at 4 Grit |

**Drink cards sized to the new costs** (game2-drink item 2). The owner: "they're cards that don't always give you energy. They often do ... drink cards can be more powerful than otherwise would be because of the drawback." Each is sized above a plain card of its cost by about what its Drink costs a player already at 2: one drink there makes the next turn read 3 (each Attack drawn misses on 20%), about a quarter of an energy to the expert's leaf; Drink 2 makes it read 4 and then 3, about an energy. So one drink a turn is free, a second is cheap, and a habit of two climbs a step a turn into the misses and dead symbols.

| Card | Old words | New words | Why |
|---|---|---|---|
| Needle Beer | Deal 5 damage. Gain 1 energy. Drink. | Deal 7 damage. Drink. | The burst drink, with no energy: a Jab and a little for one Drunk (at 8, taken on 80% of the expert's offers) |
| Applejack | Gain 1 energy. Gain 4 Block. Drink. | Gain 7 Block. Drink. | The defensive drink, with no energy: a Duck and an energy's worth for one Drunk |
| Rotgut | Gain 1 energy, plus 1 for each Drunk you have. Drink 2. | Gain 2 energy. If your Drunk is 3 or more, gain 2 energy. Drink 2. | The binge's drink: it pays the player already past the free line; the old words paid up to 10 at the new cap |
| Coffee Royale | Gain 1 energy. Scry 3. Drink. | Gain 1 energy. Scry 3. Draw 1 card. Drink. | Taken on 2% of the expert's offers: it now replaces itself |
| Sacramental Wine | Gain 1 energy. Fill 1. Drink 2. Exhaust. | Gain 1 energy. Fill 2. Drink 2. Exhaust. | Under a plain card of its cost at Fill 1, and taken on 3% of offers |
| Shot of Rye, Bourbon, Bathtub Gin, Absinthe | Kept | Kept | Six of the nine give energy; Needle Beer, Applejack and Absinthe do not |

**The drink an enemy pours** (game2-drink item 3). The Jungle Buzzard's Swig now also passes you the bottle: a temporary Sneaky Pete (part 1 rule 144; rarity special, never a reward), "Gain 2 energy. Drink 2. Exhaust.", with lips. Every run meets the Jungle under the Viaduct on its midpoint day. It is a choice and not a tax: drink it for 2 energy on the turn you need them, and the next turns read 2 more; or spend its lips on *Not a bull*, the talk that sends the Buzzards off; or let it go to the discard pile.

**Checks against the ruling.**
- *Nothing erases a cost for nothing.* Iron Liver charges an energy a miss. Hair of the Dog cures one card a drink, and each drink is read the next turn, so the night rolls on and the misses with it. Rosa's Tab turns a dead card into one wild, worth less than a two-symbol card. The Truck pays only for misses, against several enemies. Breath Mints needs a dry turn and leaves the first turn read whole; Hip Flask works once a fight; Black Coffee once a fight for a play and an energy.
- *No state without a way out.* No relic stops Drunk dropping, the cap is 10 and you refuse a drink there, and every mark ends with the turn. Under Gin Mill a player who stops drinking reads nothing from turn 4.
- *Every keyword has a numbered rule:* miss (part 1 rules 165 to 167), dead symbols (168), the refusal (81), the debuff and the forecast (172).

**Vocabulary.** V34c is now `deadSpendWild` (Rosa's Tab) and V34d `missPaid` (Iron Liver); V36 is `restoreSymbols` (Hair of the Dog); V37 `reeling` is retired; V35 `cardMissed` fires once for each card that misses.

