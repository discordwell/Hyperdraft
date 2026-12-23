# The two players for a game on the new engine

A game on the new engine says how a card is played, has acts of its own in a turn, and may have the deck chosen from a collection. Both players run on it as they are. From `yard/`, a row a run, Hard:

The strongest player:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "strongest --bot t2 --max-steps 5000 --ahead 4,4,600" --seeds dev --runs 30 --out strongest.jsonl

The one with habits, the same player with a person's habits laid on top:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "habits --bot t2 --max-steps 5000 --ahead 4,4,600" --seeds dev --runs 30 --out habits.jsonl

`--commit SHA` in place of `--tree` plays a build. `--ahead 4,4,600` looks one turn further in a fight.

**Who chooses the cards** is one flag more, the same for both players:

| The game | Add | Because |
| --- | --- | --- |
| has an ordinary deck | `--draft trials` | With the look it won 46 of 60 on Delve! 8f1029360, the look alone 33. `--draft deck` won 39 where trials won 45 (Delve! d2778e9ff, p 0.18). |
| has its deck chosen from a collection, and the player knows what its cards are worth | nothing | On Pelagic 97090fa6a, with the look, the own choice won 15 of 18 and `--draft deck` 13 (p 0.63), at three times the cost. |
| has its deck chosen from a collection, and nobody has weighed its cards yet | `--draft deck` | **A guess.** It asks nothing of a card's worth, but nobody has played it on such a game, and beside the look it has shown no gain anywhere. |

Without the look `--draft deck` won 71 of 120 on two games with an ordinary deck, `--draft trials` 68 of the same and the player's own choice 31. On Pelagic, without the look, it won 36 of 60 against 27 (p 0.12). `../TRIAL-DRAFT.md` says how both work.

**What a run costs**, in processor seconds on Pelagic, about 20 fights: 210 with neither the look nor `--draft deck`, 590 with the draft, 1,000 with the look, 3,000 with both. A card reward takes 3 to 15 of them without the look.

- For a quick reading leave out `--ahead 4,4,600`.
- Once the player knows the game's cards, play the same seeds without the draft.
- Try `--route bold` too. On Pelagic the bold road won 28 of 30 against 20. Nobody has played it beside `--draft deck`.
- A run is given up after 60 minutes by the clock. On a busy machine add `--limit 600`.

**Unproven until it plays:**

- That either player finds the ways and acts that matter among real cards. Only made-up games have shown it.
- The habits with the look and a draft by trials. Whole runs went through; nobody has counted wins.
- Cards in a shop, removals and upgrades: the trials are not asked about them.
