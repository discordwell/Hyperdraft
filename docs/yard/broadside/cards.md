# What a card must be

Rules for the pool, held from the first list of cards on. They come from what the owner said on 2026-12-22 (`docs/yard/BRIEF.md` 5.94, 5.95) and from what the toys taught.

1. **Every card is a piece of a combination that may never come.** Alone it is fair. Stacked, it is absurd. It grows with something a deck can raise
   (hexes slid, crashes, shots this turn, foes that aim at you), and it does not say which other card raises it. Not all of it doubles.
2. **An offer makes a player think "I might be able to draft this kind of deck".** Of any three cards offered, one should point somewhere the deck has not been.
3. **One job each, and no other card has it.** The job is written beside the card. No pair differs by a cost and a number.
4. **Cards that change how a deck plays are at every rarity**, commons too. Basics carry an interaction.
5. **Moving is never a card's only job**, and neither is being hit less. Position multiplies.
6. **An upgrade changes what multiplies**: a count, a reach, a direction, a condition gone. Never a bump beside the point.
7. **A keyword is one word for one thing** and is never also spelled out.
8. **Passing pays nothing.** (The owner, 2026-12-22: "Skip is already a meaningful choice in a normal deck builder because adding a card that's kind of mid is a cost.") So a middling card has to cost something: the hand is small, the deck comes round, and a dead draw is felt. A part for the ship, offered beside the cards, is a different thing and stays.

`python3 yard/tools/pool/check_pool.py <pool.json>` says where a list is flat: near copies, a number and a keyword, repeated jobs, wants that nothing supplies. Run it on every list of cards, the first one too. It advises.

## And a foe

**Every foe's plan is on its body.** Turn signals say where it goes next, brake lights that it stops, an open gun side what it will sweep. Before a new foe
is accepted, cover the words: if a stranger cannot say what it does next from how it looks, it is drawn again. This is the rule the world was chosen for.

## What the other toys leave to this pool

From **Kick** (`yard/design/broadside/freeo/`), each for a job the driving fight does not have yet:

- **Headway**: hits harder for each space slid this turn. The long, risky course is the loud one.
- **Harpoon**: pulls you and what it hits together, and hooks things that cannot move. It bends a course round something.
- **Spinner**: turns a driver right round, and her painted course and her honks with her.
- **Iron Stern**: your crashes hurt only the other, twice. A course may end in somebody.
- **Buttress**: the shove you swallow goes into your next honk. Being pushed is ammunition.
- **Great Gun**: stays in hand and grows each turn. A side kept full and silent is a real price.
- A foe rule: **down the barrel**. A driver who aims at you is hit double, so the best place is the dangerous one.
- A foe rule: **the torpedo**. It follows you; shoot it, shove it, or put something in its way.

From **Crossfire** (`yard/design/broadside/crossfire/`):

- One small turn of a foe's hull moves her course and everything she hits, so **Swing**, free, is the best card in the starter deck.
- **Flare**: every driver takes new aim at a place you choose. The card to laugh at; it must be thrown from where you lie, or it wins standing still.
- Each driver's plan has its own colour, and End turn says what the turn will cost.
