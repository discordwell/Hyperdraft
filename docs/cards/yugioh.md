# Yu-Gi-Oh!

Two duelists, 8000 life points each, five decks of 40 cards from the years around 2005. **A face-down card asks its owner when it could answer. If it lets the moment pass, the other side may guess what it is waiting for.**

## The rules

- You win when the other side has no life points left, or must draw from an empty deck. You begin with 5 cards. Nobody draws or attacks on the first turn.
- **Your turn.** Draw 1 card. Then, in any order: summon or set 1 monster, play spells, set cards face-down, turn monsters, use what they can do. The first attack opens the battle. After it only attacks and quick cards go on; anything else you do closes it. End the turn with at most 6 cards in hand.
- **Monsters** come in attack, or face-down in defence. Level 5 and 6 cost a tribute, level 7 and up cost 2. A monster changes how it stands once a turn, not on the turn it came.
- **An attack** compares ATK with ATK, or with DEF when the target stands in defence. The lower one falls. Between two in attack its side loses the difference; against defence only an attacker that is too weak costs its side. With no monster in the way the whole ATK hits the player.
- **A face-down spell or trap works from the turn after it was set.** When a monster attacks, when one is summoned, when a card is played, when a turn ends, or when the card itself is about to be hit, its owner is asked: answer with this, with that, or let it happen. The question comes only when a card there can answer, and it holds the numbers. An answer can be answered; the last one works first.
- **Guess.** What a face-down card has let pass is written on it for both sides to read. Once on your turn, also in the middle of the battle, point at one of theirs that has let an attack or a summon pass and say what it answers: an attack, a summon, or neither. Right: it is destroyed. Wrong: you lose 1500, it stays hidden, and both sides know what it is not.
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

The first match is Warriors against Goat Control.

## What the board must show

- **The question**, at the moment it is asked: what is happening, both numbers, what falls and who loses how much if you let it, and your cards that can answer. Nothing else moves until it is settled. A card that is raised shows what comes of it when nothing more follows, also while a second could still go on top; the second, once it is raised, shows both together. (`moment`, `moment.clash`, `chain`; `foresee`)
- **Every face-down card**: whose, whether it works yet, what it has let pass, what a wrong guess has ruled out, and that it may now be guessed at, for how much. (`cards[id].live`, `let_pass`, `ruled_out`, `guess.at`, `guess.cost`; the `guess` moves have the card as their source and the three answers as `modes`)
- **Every attack before it is made**: which falls and what it costs, or a question mark when the target is face-down. (`clashes`)
- How each monster stands, its numbers now beside the printed ones, whether it can still attack and if not, why. Before a card is put down: that it ends the battle for those who could still attack, and that a monster comes too late to attack. (`stands`, `atk`, `def`, `printed`, `ready`, `why_not`, `ends_battle`, `no_attack`)
- **What stands to be lost in battle**: the most each side's monsters can take from the other's life as the table stands, beside that life, and before a move is made what it would become. Red with a skull when it is all of it. (`can_lose`; `src/engine/yugioh_strike.py`)
- Where the next card from the hand will lie: face-up always left of face-down. (`next`)
- What holds what: an equip or trap and its monster, a swallowed monster and its eater. (`held_by`, `holds`)
- Their cards nobody has seen yet, with the signs of what they answer: what a face-down card may still be. (`unseen`)
- Both graveyards, open at a touch: half the cards reach into them.

## Where it lives

`src/engine/yugioh_core.py` the rules, `src/cards/yugioh/core_cards.py` the cards, `core_decks.py` the decks, `src/ai/yugioh/` the port and the bot, `src/table/games/yugioh.py` the board. `tests/table/test_yugioh_cards.py` plays every card the decks hold and checks what it did.

The page is `frontend/src/table/games/yugioh/`: `layout.ts` is the court's camera (desk and phone), `Slab.tsx` what stands on it, `Field.tsx` the rows and where things are put, `Asked.tsx` the question and the cards to pick from, `Fight.tsx` the two numbers, `Blow.tsx` and `Shards.tsx` what each monster and card does when it strikes or breaks, `Rises.tsx` what lifts or sinks a whole row (`lift.ts`: which, in what order, when). `src/wiki/yugioh.py` is the wiki; `terms.json` (the words explained on a card) is made from its glossary, and `tests/table/test_yugioh_rules.py` plays what the wiki says.
