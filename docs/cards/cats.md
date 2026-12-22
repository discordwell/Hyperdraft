# Cats

Two houses, forty cats, ten rounds. You lead a cat to a place in the room, the other side answers with a cat, and whoever wins takes both home. The house worth more at the end wins. A match takes three or four minutes.

Rules: `src/engine/cat_house.py`. Cats, heads and decks: `src/cards/cats/house.py`. Port and bots: `src/ai/cat_house/`, on the ladder as `src/ai/cats/registry.py`. Table: `src/table/games/cats.py`.

## The three places

Each house has all three. A cat you win lies on your side of the place that was at stake, and stays there.

| Place | What it gives |
|---|---|
| **Couch** | Every cat on it makes all your cats 1 better. No points. |
| **Sunbeam** | 2 points a cat. Always. |
| **Bowl** | 3 points a cat, for up to 4 cats. With one more, everybody there is sick, and each costs you 1 point until there are few enough again. |

## A round

1. **One side leads**: a cat, and the place it is played for.
2. **The other answers** with a cat.
3. **The bigger number wins.** A tie goes to the lead. The winner takes both cats home to that place.

Then the other side leads. So a turn is always: answer their cat, then lead one of yours. (The Prima Donna and Greg can change who leads. When both would, she does.)

You start with five cats and get five more after round 5. Every cat you hold will be played, so what you keep for last matters.

A cat's number is what is printed on it, plus 1 for each cat on your couch, plus what its breed, its power and the last trick's gift add. The number on the screen is always the whole of it.

Winning is not always good. A trick for the bowl that you cannot help winning makes you sick, and the better your couch, the harder it is to lose on purpose.

## The four breeds

| Breed | Always |
|---|---|
| **Sleek** | 2 better when it leads. |
| **Fluffy** | Too heavy to take: when it loses, it lies down in its owner's house, at the place at stake. |
| **Scrappy** | When it leads, the **smaller** number wins. |
| **Sneaky** | Leads under a blanket. The other side sees the place and not the cat, until it has answered. |

## The cats

Every cat has one power that no other cat has: how it fights, where it lies down, what it does there, or what it does to the house it lands in. A cat works for the house it lies in, whoever played it. So a good one can be stolen, and a bad one (the Yowling Stranger, Hairball, Eclipse) is best lost to the other side.

Where a power says "you may" or "take one", the winner chooses.

## The six houses

A deck is fourteen different cats and a head, whose rule holds all match.

| House | Its head | What it wants |
|---|---|---|
| **Couch Empire** | Karen the Dignified Calico: Each cat on your couch makes the others 2 better, not 1. | Fill the couch early and win everything after. |
| **Naptime Tyrants** | Sir Reginald Loafington: Nothing goes wrong in the sunbeam: your cats lie down in yours even when they lose. | Pile them up in the sunbeam, where nothing can go wrong. |
| **Snack Rush** | Princess Mayhem the Third: Your bowl holds 7. | Eat more than anybody should. |
| **Shadow Cats** | Gary the One-Eyed Tabby: You always see their hand. | You see every cat they hold. They see a blanket. |
| **Greg's Diary** | Greg: After you lose a trick you lead the next, and that cat is 2 better. | Lose well, then win big. |
| **Naptime Denial** | The 3 a.m. Zoomies: Nobody naps: their sunbeam is worth 1 a cat. | Their house is the one that suffers. |

## What the board must show

- The room, with both houses' cats lying where they lie, each known by sight; how many cats each place counts, and what each place is worth now.
- For each side: the score, how much better its cats are (the couch), how many cats its bowl holds and how close it is, whether it is sick.
- The cat that leads, the place it leads for, its number, and whether the bigger or the smaller number wins. A blanket when it leads unseen.
- On each cat in your hand while you answer: its number now, and whether it wins. While you lead: its number, which changes with the place you hold it over.
- Over a place, before you let go: what goes where and what both scores become (`preview`).
- The head of each house with its rule, and a gift waiting for the next cat ("3 better").
- Their hand, as far as you see it (always, with Gary at the head).
- Whose lead it is, the round out of ten, and that a new hand comes after the fifth.
