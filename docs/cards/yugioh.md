# Yu-Gi-Oh!

Two duelists, 8000 life points each, five decks of 40 cards from the years around 2005. **A face-down card asks its owner when it could answer. If it lets the moment pass, the other side may guess what it is waiting for.**

## The rules

- You win when the other side has no life points left, or must draw from an empty deck. You begin with 5 cards. Nobody draws or attacks on the first turn.
- **Your turn.** Draw 1 card. Then, in any order: summon or set 1 monster, play spells, set cards face-down, turn monsters, use what they can do. The first attack opens the battle. After it only attacks and quick cards go on; anything else you do closes it. End the turn with at most 6 cards in hand.
- **Monsters** come in attack, or face-down in defence. Level 5 and 6 cost a tribute, level 7 and up cost 2. A monster changes how it stands once a turn, not on the turn it came.
- **An attack** compares ATK with ATK, or with DEF when the target stands in defence. The lower one falls. Between two in attack its side loses the difference; against defence only an attacker that is too weak costs its side. With no monster in the way the whole ATK hits the player.
- **A face-down spell or trap works from the turn after it was set.** When a monster attacks, when one is summoned, when a card is played, when a turn ends, or when the card itself is about to be hit, its owner is asked: answer with this, with that, or let it happen. The question comes only when a card there can answer, and it holds the numbers. An answer can be answered; the last one works first.
- **Guess.** What a face-down card has let pass is known to both sides: on theirs it is written, on your own it is told when you point at it. Once on your turn, also in the middle of the battle, point at one of theirs that has let an attack or a summon pass and say what it answers: an attack, a summon, or neither. Right: it is destroyed. Wrong: you lose 1500, it stays hidden, and both sides know what it is not.
- **Silence says nothing.** The other side is never told whether you had a card to answer with. Our bot sees no hidden card: it deals the hidden ones anew each time it thinks, and goes by what your cards let pass.
- A card that says "1 monster" asks which one.

**The bots.** Regular sees to the end of the turn it is in, takes every face-down card for nothing and attacks into it, and answers at the first chance that does any good. Hard first looks for a win this turn that nothing you may hold could stop, and takes it; else it looks three turns on, weighs what a face-down card may be, names it when it is fairly sure, and saves an answer for something worse. It does not end its turn dead to what lies open on your side if a move can stop that, and before it ends one it lays down a monster through which a lot of life would come, if lying it gives away no more (`lies_down`). Nor does it bring one up into attack that could do nothing there but be struck like that, or by the next one out of their hand where nobody stands yet (`stands_open`). That search (`win.py`) skips a turn whose cards cannot add up to the damage: a new card that does damage or brings a monster out goes into its `reach`. What a position is worth and what a hidden card is likely to be were learned from its own matches; when cards or decks change, `scripts/table/duel_learn.py` learns them again.

**A visiting AI** gets whole turns to choose from (`guide.py`): what Hard would begin with, each played to its end, turns built move by move, which may stop after any of them, and turns the quick player might make. Each is dealt again and again, made, answered and played on, and `judge.py` says who then stands better. A line that ends the turn dead to what lies open is left out, and a win for sure comes first. A card that only draws goes before everything else but that (`GIFTS`).

## What a turn asks of you

Which of their cards to walk into, and with what. A weak attack first may draw the trap that waited for the strong one. Every answer is spent once, so the question is whether something worse is still to come; and a card that waits can be guessed at, so waiting has its price. The other way round: is the card that let 1900 go by a trap saved for something bigger, a card for summons, or a spell laid down for show?

## The decks

| Deck | What it wants |
|---|---|
| Warriors | Many cheap fighters that bring and raise each other, two no trap touches, and two traps that wait for a summon |
| Goat Control | Four sheep to hide behind, trades that leave it a card ahead, and Thousand-Eyes Restrict to swallow the one big monster |
| Monarchs | A small monster, or one of theirs, given up for a king that breaks something as it lands, again and again |
| Burn | Few may attack while everything they own costs them life points, and two Solar Flare Dragons that guard each other |
| Dragons | Blue-Eyes fetched by a stone, thrown away for cards, and back again: out of the hand, out of the graveyard, or in the way of an attack on a Decoy |

The first match is Warriors against Dragons.

## What the board must show

- **The question**, at the moment it is asked: what is happening, both numbers, what falls and who loses how much if you let it, and your cards that can answer. Nothing else moves until it is settled. A card that is raised shows what comes of it when nothing more follows, also while a second could still go on top; the second, once it is raised, shows both together. (`moment`, `moment.clash`, `chain`; `foresee`)
- **Every face-down card**: whose, whether it works yet, what it has let pass, what a wrong guess has ruled out, and that it may now be guessed at, for how much. (`cards[id].live`, `let_pass`, `ruled_out`, `guess.at`, `guess.cost`; the `guess` moves have the card as their source and the three answers as `modes`)
- **Every attack before it is made**: which falls and what it costs, or a question mark when the target is face-down. (`clashes`)
- How each monster stands, its numbers now beside the printed ones, whether it can still attack and if not, why. Before a card is put down: that it ends the battle for those who could still attack, or for one it would set free, and why a monster could not attack this turn. (`stands`, `atk`, `def`, `printed`, `ready`, `why_not`, `ends_battle`, `no_attack`)
- **What stands to be lost in battle**: the most each side's monsters can take from the other's life as the table stands, beside that life, and before a move is made what it would become. Red with a skull when it is all of it. (`can_lose`; `src/engine/yugioh_strike.py`)
- Where the next card from the hand will lie: face-up always left of face-down. (`next`)
- What holds what: an equip or trap and its monster, a swallowed monster and its eater. (`held_by`, `holds`)
- Their cards nobody has seen yet, with the signs of what they answer: what a face-down card may still be. (`unseen`)
- Both graveyards, open at a touch: half the cards reach into them.
- A card speaks to whoever plays it. One of theirs is told to the reader: "You gain 1000 at the start of each of your turns." (`told_across`)

## Where it lives

`src/engine/yugioh_core.py` the rules, `src/cards/yugioh/core_cards.py` the cards, `core_decks.py` the decks, `src/ai/yugioh/` the port and the bot, `src/table/games/yugioh.py` the board. `tests/table/test_yugioh_cards.py` plays every card the decks hold and checks what it did.

The page is `frontend/src/table/games/yugioh/`: `layout.ts` is the court's camera (desk and phone), `Slab.tsx` what stands on it, `Field.tsx` the rows and where things are put, `Asked.tsx` the question and the cards to pick from, `Fight.tsx` the two numbers, `Blow.tsx` when each monster strikes and `strokes.ts` what that looks like (blade, claws, fangs, fire, wave, wind, star, cannon, drawn frame by frame), `strike.ts` the clock of a blow and what it does to the two bodies, `stage.ts` where a life stands that is struck at, `Shards.tsx` how whatever leaves the court goes and `pieces.ts` how a stone comes apart by what struck it, `gather.ts` one that is made of others, `towers.ts` the great arrivals and the last blow (`finishes`), `Turns.tsx` the light and the slab across the canal, `Rises.tsx` what lifts or sinks a whole row (`lift.ts`: which, in what order, when). `src/wiki/yugioh.py` is the wiki; `terms.json` (the words explained on a card) is made from its glossary, and `tests/table/test_yugioh_rules.py` plays what the wiki says.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** Dragons are the weakest, 43 ±8 of 100, and a strong player gets nothing out of them; Burn is the best and the easiest, 56 ±8. Great turns are as rare as in Magic (0.7 a match).
- **Goat Control's list, 29 December 2026.** Four new players of two rounds sat with cards they could not play. Counted (`scripts/table/duel_lists.py`): a card is dead in a turn in which nothing can be done with it. Of 100 card-turns in the hand 24 were dead on Hard and 29 on Regular; Warriors and Monarchs have 11 to 15, Burn 5, Dragons 29 and 38. A third of Goat Control's were two cards: Metamorphosis (dead half of its turns) and Chaos Sorcerer (three quarters).
  Out: one of three Metamorphosis, Chaos Sorcerer, one of two Sakuretsu Armor. In: Exiled Force, Mystic Tomato, Monster Reborn. One monster for a LIGHT and a DARK one is left, and one DARK monster more to feed him.

  | wins of 100, Goat Control against | Burn | Warriors | Monarchs | Dragons | all | dead cards |
  |---|---|---|---|---|---|---|
  | Regular, before (6,499 matches) | 36 ±2 | 41 ±2 | 53 ±2 | 52 ±2 | 45 ±1 | 28.9 ±0.6 |
  | Regular, after (7,157) | 39 ±2 | 44 ±2 | 51 ±2 | 52 ±2 | 46 ±1 | 23.4 ±0.5 |
  | Hard, before (1,120) | 49 ±5 | 48 ±6 | 49 ±6 | 61 ±6 | 52 ±3 | 23.9 ±1.6 |
  | Hard, after (1,525) | 54 ±4 | 50 ±5 | 52 ±5 | 58 ±5 | 54 ±3 | 20.5 ±1.6 |

  After: on deals no choice was made by. It was the second list that went to that proof; the first is under "Tried". Burn over Goat Control is 46 ±4 on Hard and 61 ±2 on Regular now; the 37 and 68 told before stood on fewer matches, for right before the change it was 51 ±5 and 64 ±2.
  Counted again by somebody else on other deals, the same day: Regular (11,386 matches) Burn 37 ±2, Warriors 42 ±2, Monarchs 52 ±2, Dragons 52 ±2, dead 23.4 ±0.4, before 28.4 ±0.4; Hard (1,288) Burn 56 ±5, Warriors 48 ±5, Monarchs 50 ±5, Dragons 52 ±5, all 51 ±3, dead 18.8 ±1.2. The old list on Hard (1,237): 45, 50, 41, 52, each ±5.5, all 47 ±3, dead 25.6 ±1.5.
  The price: Thousand-Eyes Restrict comes in 32 ±3 of 100 matches on Hard, before 44 ±3 (Regular 38 and 49). Black Luster Soldier comes as often as before, in 20 (Regular 23).
- **What else was asked of that count, and needs no change.** Burn's locks: a deck of four own turns and more never gets one attack in 0 to 3 of 100 matches, and is held back five turns on end in 0 to 4; an answer to spells and traps lay in hand or on the field in 1 (Dragons) to 28 (Monarchs) of 100 such turns. A match of four turns with one monster or none in it: under 1 of 100 for Goat Control.
- **The next to look at are Dragons:** 43 to 45 of 100 on both levels, and the most dead cards of all. With no card that lay dead for two turns they win 64 ±5 of 100 on Regular, with four 32 ±3.
- **Hard hardly believes in a face-down Raigeki Break.** The card is in Goat Control, but the learned files do not know it, so Hard holds it for about ten times less likely than Bottomless Trap Hole. After every change of a deck run `scripts/table/duel_learn.py` again, and let the new files play the old ones.
- **No deck holds Pot of Greed, on purpose.** There is no choice in it: Hard played it on the first turn from 99 of 100 first hands, and it is worth about ten matches of 100 to any deck.
- **You can guess only at a card that has let something pass, and a wrong guess costs 1500.** When every face-down card could be guessed at each turn for 1000, it was done by reflex, three times a match, and right 47 times of 100.
- **Hard sometimes leaves its field empty although it holds a monster, and that is right.** Stealth Bird held back won 73 of 100 and laid 60, Goblin Attack Force 18 and 6 (240 matches a move). So no rule "lay one on an empty field".
- **Judge the decks only with the table's Hard, 300 tries.** The more the computer thinks, the less Burn wins: 70 of 100 with the quick player, 64 with 60 tries, 51 with 300.
- **There are two sets of rules files with cards of the same names.** The table runs on `yugioh_core.py` and `yugioh_strike.py` in `src/engine/`, with `core_cards.py` and `core_decks.py`. `yugioh_turn.py`, `yugioh_combat.py` and `ygo_optimized.py` serve only the old sessions: a card mended there changes nothing at the table.
- **Three new players, 28 December 2026:** what they ran into and what became of it is in [hands/yugioh.md](hands/yugioh.md), what their six matches showed of the balance in [hands/yugioh.balance.md](hands/yugioh.balance.md). No number was changed for it.
- **A card that has been fired still lies on the field until its chain is done** (`d.spent`). Whatever takes cards off the field has to pass it by: Raiza put a fired trap back on the deck, and it was drawn again.
- **On a phone held sideways whatever opens ends over the buttons (`--yg-line`) and leaves both lives on the left free.** What a choice costs is written there and nowhere else.
- **Its music** (`games/yugioh/music.ts`) is seven to the bar, 3 and 2 and 2, on E with a low second and a high third. Each scene differs by who plays and how fast, but dusk (they are 2000 ahead) by one note: G♯ sinks to G in everything. It has a time of its own inside the bars the player lays (`PACE`), so it can hurry; a new match starts it at ease. The drum is on E, the bowls of the turns are D, A and B♭: keep the bowls out of the music, for they tell whose turn it is.
- **Look for a wrong press with a mouse that comes there in steps.** The strip that jumped under the pointer never showed as long as the press went straight to its target.

- **A stone comes apart the way it was struck** (`wounds` in `strike.ts`, `pieces.ts`): cut in two, torn into strips, charred, burst. A new way to strike needs three things: its drawing in `strokes.ts`, how its pieces fly (`FLIGHTS`), and its sound.
- **What matters most happens in the middle, and nothing lies over it** (29 December 2026, two pairs of eyes: the greatest blows fell half out of the picture at the left edge). A life that is struck at comes out into the middle of its own side for as long as that lasts (`stage.ts`; `court.life` is where it stands now, `court.lair` where it is at home), also while an attacker that may strike at it is only held. It is drawn over whatever strikes it. The numbers of a fight stand at the outer edges of the two (`Fight.tsx`), the light where they touch and not on a face.
- **The last blow is dealt by whoever is seen dealing it**: the painting stands beside the life as tall as the court, rears back and strikes (`strikesLast` in `element.ts`); its stone is not seen meanwhile. A great arrival is the painting until it falls into its hollow, and then the stone (`towers`).
- **The first hand can be read** (`FirstHand.tsx`; decided by the coordinator, 29 December 2026). Once the coin has said who begins, the five cards come up with their name and what they do in words, side by side, on an upright phone one under the other. They go down with the first card that is taken up, straight out of there, or with any press beside them. Until they lie there "Begin" stands in the place of the big button, whoever begins: it only lays them down, and "End turn" comes 0.8 s after it. Where the other side begins it waits for that press, and does not wait once every card of the hand has been in a first hand on this browser before.
- **Whoever loses a fight falls on the blow, whatever the blow sets off.** The rules carry the beaten off only once Don Zaloog or a Warrior Lady has been answered; the page is told at once (`_fallen`, `_falls_first` in `src/table/games/yugioh.py`), and the question is asked over the shards.
- **Whoever loses the match is seen to break** (`defeat.ts`): the leader of the deck stands behind the life for the last blow, cracks with it and flies apart as it reaches 0; also where a card takes the last of it (`loser` on the beat `burn`). Before the last page the broken 0 goes home, so that nothing shines through the word.
- **"Your turn 4 cost you the most"** (`dearest` in `src/table/games/yugioh.py`; counted by the other lead, 29 December 2026: 188 lost matches, all five decks; the page names a turn in 52, the dearest itself in 47 (79 to 96 of 100), it or one within 5 wins of 100 in 49 (84 to 98), worth nothing in 3. The measure alone names 78, right within 5 in 73. Two are silent because the better answer would have come to nothing against what they held, three because something hidden stood in its way, and 21 because "Better" ended the turn no better in anything one sees: life, what stands on the field with attack and defence, cards in hand (`seen_better`). In 9 of those 21 it left one more card lying face-down, or more, which does not count there) is a pale stone set down beside the slab of the last page, under the two lives on an upright phone, over the blows on one held sideways; where it stands there is only floor or slab without it. Played again, a turn shows its chains and answers like any other of theirs, and asks nothing; going from the last page to that turn and back changes no life (`useTaken`).
- **What is chosen out of a deck or a graveyard says what it does** (`Tray` in `Asked.tsx`): up to four cards (three on an upright phone) stand one under the other with their words beside them, as in the first hand; of more the one a finger has touched says it, and under a mouse the frame's panel. The plate that turns a monster stands beside it, where nobody stands if there is such a side, so that no attack goes over it.
- **A question lies over your hand**, never on the river where the face-down cards are that it may ask for, and waits until a great one of yours has landed. A card that asks for several, one after another, keeps its tray open and says how many it still wants (`left`).
- **An attack that they let go on lands as soon as one that nobody could answer** (`goesOn: 'yours'`, a test in `beat.test.ts`). They stir only where it really takes them time.
- **A finger on a card means that card** (`useMeant` in `Field.tsx`): with a trap up whose one place was shown already, the first touch on any monster laid it down. And the browser moves a tap onto a button 10 px away, unless what was touched has a look of its own while it is pressed.
- **On a phone every card of the hand has its name, and comes up the same way** (the rise is on `.yg-held`, inside the card: the frame lets a card rise only as far as it covers no place, and one under its own places did not rise at all).
- **A card of theirs that you answer lies in its hollow until it is struck there** (`isUp` in `held.ts`). Held up at the same time it was seen twice, and the second one hung there unharmed.
- **A preview stays until its blow has come**: whoever has come to the table meanwhile was not meant by it (`wasThere` in `Slab.tsx`). Four sheep arrived cracked and lived.
- **An element whose opacity is animated is flat**: the slab that turns over showed "Your turn" in a mirror until the fading was put on what holds it.

**Tried, and did not work**

- More tries for Hard: 1,200 against 150, 49 of 100. A tree over its own next moves 44, looking six turns ahead and not three 51 (240 matches).
- A judge that knows which two decks play: it foretold the winner better and won 49 (320 matches).
- Raigeki Break in Burn, to help Goat Control: on Regular Goat went from 31 to 36 against it, on Hard Warriors then won 66 of 163 against Burn.
- A third Nobleman of Crossout in Goat Control: 38 to 41 against Burn, and Warriors against it from 54 to 61.
- Goat Control, first list of 29 December: out Metamorphosis, Chaos Sorcerer, Sakuretsu Armor, Raigeki Break, in Exiled Force, Mystic Tomato, a second Cannon Soldier, a third Blade Knight. It frees the hand as well, but on fresh deals Warriors won 61 ±2 of 100 against it on Regular, and all four together went from 52 ±3 to 48 ±3 on Hard: monsters alone do not make up for two answers.
- Feeding the chaos monsters: a Spy, a Tomato, a Warrior Lady or an Airknight more takes 1 to 3 points off the 81 of 100 turns in which they lie dead. One of the two less does it. Two Gravekeeper's Spies cost Goat Control about 5 points against Burn on Regular.
- Taking from Burn to help Goat Control on Regular (Stealth Bird 3.6 ±2.5 and Gravity Bind 3.5 ±2.6 tell most): not done, Burn won only 38 ±9 against Warriors on Hard.
- Book of Moon out of Goat Control: Regular plays it badly (-3.1 ±1.9), but two new players made a great turn with it.
- Swapping single cards and counting a small trial: one card is worth 1 to 3 points, so a hundred matches show nothing. Dragons against Monarchs stayed near 33 in eight versions of the list.
