# The two players for a game on the new engine

A game on the new engine says how a card is played, has acts of its own in a turn, and may have the deck chosen from a collection. Both players run on it as they are. From `yard/`, a row a run, Hard:

The strongest player:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "strongest --bot t2 --max-steps 5000 --ahead 4,4,600" --draft deck --seeds dev --runs 30 --out strongest.jsonl

The one with habits, the same player with a person's habits laid on top:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "habits --bot t2 --max-steps 5000 --ahead 4,4,600" --draft deck --seeds dev --runs 30 --out habits.jsonl

`--commit SHA` in place of `--tree` plays a build.

**What the parts are.** `--ahead 4,4,600` looks one turn further in a fight. `--draft deck` takes a card only where trial fights with it go better than without, and swaps cards between fights (`../TRIAL-DRAFT.md`). It asks nothing of the game's own worths of cards, so it is the draft for a game that has none yet.

**What they cost**, in processor seconds, on Pelagic, the longest game so far (about 20 fights): COSTS A card reward is 3 to 15 of them without the look.

- For a quick reading leave out `--ahead 4,4,600`: about a fifth of the time.
- Once the game's cards have worths of their own, play the same seeds with `--draft own` too. PAIR
- Without `--limit` a run is given up after 60 minutes of the clock. On a busy machine write `--limit 600`.

**Unproven until it plays:**

- That either player finds the ways and acts that matter in real cards. Only made-up games have shown it.
- `--draft deck` where the collection is large. On Pelagic it won 36 of 60 against 27 by the own choice, without the look (p 0.12).
- The habits with the look and this draft together: they have played whole runs, and nobody has counted wins.
- How good a card in a shop is, or what to remove or upgrade: the trials are not asked.
