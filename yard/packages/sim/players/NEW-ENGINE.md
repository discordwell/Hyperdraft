# The two players for a game on the new engine

A game on the new engine says how a card is played, has acts of its own in a turn, and may have the deck chosen from a collection. Both players run on it without a setting of its own. From `yard/`, a row a run:

The strongest player:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "strongest --bot t2 --max-steps 5000 --ahead 4,4,600" --draft deck --seeds dev --runs 30 --out strongest.jsonl

The one with habits, the same player with a person's habits laid on top:

    node packages/sim/bin/play-build.ts --tree --game GAME --player "habits --bot t2 --max-steps 5000 --ahead 4,4,600" --draft deck --seeds dev --runs 30 --out habits.jsonl

`--commit SHA` in place of `--tree` plays a build. Leave out `--ahead 4,4,600` for a quick look.
