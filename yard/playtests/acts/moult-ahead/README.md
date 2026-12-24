# A strong test player for Moult

It won 26 of 40 whole runs on Hard on 8af1c3afe4, and 24 of 40 on f2b15f751d, where the game's own player (`knows`) won 2 of 20. A run takes a minute and a half.

    node --disable-warning=ExperimentalWarning play.ts BUILD/yard 2000003+7*40 7 out.jsonl best

`BUILD/yard` is the `yard` folder of the build to play, with its packages in place. The starts are FIRST+STEP*COUNT, then come the workers and the file the rows go to. A start already in the file is passed over. `knows` in place of `best` plays the game's own player, and an object such as `{"net":"n1.net","road":"knows"}` changes single settings of `player.ts`.

- **In a fight** it finds the best lines of the turn and plays them on for three turns, each time with everything it cannot see dealt again. A small net (`n1.net`), taught on fights of other starts, says what the end of a turn is worth.
- **Between fights** it takes cards, relics and upgrades by what each was worth in 1,429 fights with random decks (`book.json`, `n4.net`). It walks the map as the game's own player does.
- **It sees only what a player sees.** Of 831 decisions none changed when everything hidden was dealt again three times. The same test on a copy that does look found it out.
- **What it plays badly:** Loy in four shells, and The King's Tongue on builds where a test player is dealt other orders than the page shows.
- **On a newer build** it knows the cards and foes of f2b15f751d by name (`ids.json`). A new card or foe is unknown to it, so with many of those the net and the book have to be made anew.
