# The two players for a game on the new engine

A game on the new engine says how a card is played, has acts of its own in a turn, and may have the deck chosen from a collection. Both players run on it as they are. From `yard/`, a row a run, Hard:

The strongest player:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "strongest --bot t2 --max-steps 5000 --ahead 4,4,600" --draft deck --seeds dev --runs 30 --out strongest.jsonl

The one with habits, the same player with a person's habits laid on top:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "habits --bot t2 --max-steps 5000 --ahead 4,4,600" --draft deck --seeds dev --runs 30 --out habits.jsonl

`--commit SHA` in place of `--tree` plays a build.

**What the parts are.** `--ahead 4,4,600` looks one turn further in a fight. `--draft deck` takes a card only where trial fights with it go better than without, and swaps cards between fights (`../TRIAL-DRAFT.md`). It asks nothing of a card's worth, so it is the draft for a game whose cards nobody has weighed yet. On two games with an ordinary deck it won 71 of 120, the player's own choice 31.

**What a run costs**, in processor seconds on Pelagic, about 20 fights: 210 with neither part, 590 with the draft, 1,000 with the look, 2,800 with both. A card reward takes 3 to 15 of them without the look.

- For a quick reading leave out `--ahead 4,4,600`.
- Once the player knows the game's cards, play the same seeds with `--draft own`. On Pelagic, with the look, the own choice won 13 of 16 and this draft 11, at three times the cost.
- Try `--route bold` too. On Pelagic the bold road won 28 of 30 against 20. Nobody has played it beside this draft.
- A run is given up after 60 minutes by the clock. On a busy machine add `--limit 600`.

**Unproven until it plays:**

- That either player finds the ways and acts that matter among real cards. Only made-up games have shown it.
- The draft where a deck is chosen from a collection. On Pelagic, without the look, it won 36 of 60 against 27 (p 0.12).
- The habits with the look and this draft. Whole runs went through; nobody has counted wins.
- Cards in a shop, removals and upgrades: the trials are not asked about them.
