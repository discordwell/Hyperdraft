# Nine Fires

The name is the owner's (2026-12-22: "Nine Fires is a good name."). In the code its id is `hearthstone`, the game it grew out of.

Two heroes, nine classes, thirty cards each. Mana is not given: you burn your own cards for it.

Rules `src/engine/hearthstone_core.py`, cards and decks `src/cards/hearth/`, port and bots `src/ai/hearthstone/`, seat at the table `src/table/games/hearthstone.py`.

## The rules

**The hearth.** Every hero has one. Its fire gives 1 mana a turn. Once a turn you do one of two things with it:

- **Burn** a card from your hand. It becomes a **stone**: 1 mana, now and every turn. A hearth holds nine.
- **Take back** a stone. The card returns to your hand, and its mana is gone.

A card gets 1 cheaper with every turn it lies in the hearth, and stays that cheap when it is taken back.

What you burn also does something:

- **Ember**: happens when the card is burned, at no cost.
- **Glow**: works for as long as the card is a stone.
- **Trap**: burned face down, never played. It springs once, on the enemy's turn, and stays as an ordinary stone.
- **Melt**: a stone is destroyed.
- **Dim 2**: two of your stones give no mana next turn.

**A turn.** Draw two cards. Then, in any order: burn a card or take one back, play cards, use your hero power once, attack with each minion and with your hero if it has Attack. Mana that is left over is lost.

**Fighting.** Two that fight deal their Attack to each other. A minion cannot attack in the turn it arrives. Your side holds six minions, your hand ten cards; a card drawn into a full hand is lost.

**Winning.** Heroes have 30 life. Bring the other one to 0. Armor is lost before life. When your deck is empty each draw takes back your oldest stone instead. With no stone left it hurts: 1, then 2, then 3.

**The start.** The one who begins holds four cards. The other holds six and has 1 more mana in the first turn. Each may put back any of them once and draw as many others.

**Words on the cards.** Taunt: must be attacked first. Rush: can attack minions at once. Charge: can attack anything at once. Shield: the first damage does nothing. Lifesteal: damage it deals heals your hero. Poison: destroys any minion it hurts. Stealth: cannot be attacked or chosen until it attacks. Windfury: attacks twice. Freeze: misses its next attack.

## What a turn asks of you

What can I do without? The card you burn is gone from your hand for good reason or bad: a cheap one with an Ember works now; a large one starts to get cheaper; a Glow helps every turn. Taking one back costs you a mana every turn from then on, and the burn you did not make. And which of these comes first, since an Ember or the new mana can change what you play.

## What the board shows

- Both hearths as the cards that lie in them, each with what it costs if it is taken back, its Glow, and whether it is dimmed. A trap of the enemy's is a stone face down, with what it can still be: a trap that would have sprung since it was laid is not named. One that has sprung and was set again is known.
- Mana left, mana next turn, whether the hearth has been used this turn.
- Both heroes with life, Armor, Attack, weapon (Attack and uses left), and power (cost, used or not).
- Every minion with its Attack and health now, its words, whether it can attack.
- The enemy's hand as a number, and those of its cards you have seen.
- Both decks as a number, and what the next draw from an empty one takes: stones, then life. Both graveyards.
- At each hero, the most that what stands on the other side can deal to it in that side's turn, with the Taunts before it killed first. At yours, beside it, what one card lying open in their hearth adds: taken back, paid for with that turn's mana, and with no chance in it.
- In a preview: the move as it goes when no hidden trap springs, and beside it each trap that still could, with what it would do to the one that moves.
- A question a card asks, and among what.

## How each deck is played

One page a deck in `src/table/guides/hearthstone/`: the plan, what to keep, the lines, the traps, what beats it. An AI that sits down with the deck reads the same pages.
